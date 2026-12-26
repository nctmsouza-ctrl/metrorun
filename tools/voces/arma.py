"""Metrorunners · tools/voces/arma.py — prepara las voces grabadas para el juego.
Entra: una carpeta con <id>.wav (una frase cada uno; los id los da `node tools/voces/guion.js`).
Sale:  modelos/voces/voces.bin, todas en un paquete (NO va al repositorio: es público) y js/juego/voces-boca.js (cuánto dura cada frase y cómo va la boca; ese sí).
Catalina se baja un poco de tono (tiene 46). Rubén ya es grave y rasposo: solo se le bajan los gritos, que se le van a agudo. A Nacho también, menos. A Hernán no: grita una sola vez y tiene que doler. Todos se apuran apenas: Matías no los quiere lentos.
Basta con las frases nuevas en la carpeta: las demás se conservan del voces.bin que ya esté en modelos/voces/, si su texto sigue igual.
Uso: python3 tools/voces/arma.py <carpeta de wav>     (necesita ffmpeg con rubberband, numpy y praat-parselmouth)"""
import json, os, re, subprocess, sys, unicodedata
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import parselmouth

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SALE = os.path.join(RAIZ, "modelos", "voces")
# tono: semitonos que se mueve · grita: Hz desde donde una frase cuenta como grito y se baja hasta `baja` semitonos · lps: letras por segundo a las que se lleva (nunca más de TOPE más rápido)
VOZ = {"ruben": dict(tono=0, grita=120, baja=4, lps=17.5), "catalina": dict(tono=-1.6, lps=16.5), "nacho": dict(tono=0, grita=240, baja=4, lps=17.5), "hernan": dict(tono=0, lps=17.0),
       **{q: dict(tono=0, lps=17.0) for q in ("elisa", "manuel", "marin", "ariel", "giuliano")}}  # los cinco de la cinemática gritan en plena pelea: no se les baja
TOPE, CADA, SR = 1.08, 0.04, 24000
ALFA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"  # abertura (8) x forma de los labios (8)


def clave(t):
    """la misma cuenta que vozClave() de js/juego/voces.js: sin las palabras que no tienen minúsculas (teclas, horas, PM-01)"""
    t = " ".join(p for p in t.replace("{hora}", "").split() if any(c.islower() for c in p))
    t = "".join(c for c in unicodedata.normalize("NFD", t.lower()) if c.isascii() and c.isalnum())
    h = 2166136261
    for c in t:
        h = ((h ^ ord(c)) * 16777619) & 0xFFFFFFFF
    return format(h, "08x")


def boca(wav):
    s = parselmouth.Sound(wav)
    x, sr = s.values[0], s.sampling_frequency
    n = int(len(x) / sr / CADA) + 1
    F = s.to_formant_burg(0.01, 5, 5200, 0.025, 50)
    P = s.to_pitch(0.01, 60, 500)
    e, f1, f2, son, bajo = (np.zeros(n) for _ in range(5))
    for i in range(n):
        t = i * CADA
        w = x[max(0, int((t - 0.02) * sr)):int((t + 0.02) * sr) + 1]
        e[i] = np.sqrt((w ** 2).mean()) if len(w) else 0
        if len(w) > 64:
            p = np.abs(np.fft.rfft(w * np.hanning(len(w)))) ** 2
            bajo[i] = p[:int(1000 * len(w) / sr)].sum() / (p.sum() + 1e-12)
        f1[i], f2[i] = F.get_value_at_time(1, t), F.get_value_at_time(2, t)
        son[i] = 0 if np.isnan(P.get_value_at_time(t)) else 1
    e /= np.percentile(e, 95) + 1e-9
    v = ((son > 0) & (e > 0.2)) | ((bajo > 0.6) & (e > 0.35))  # lo segundo: la vocal rasposa, que no tiene tono medible y tampoco es una ese
    lo, hi = np.nanpercentile(f1[v], [15, 90]) if v.any() else (350, 700)
    a2, b2 = np.nanpercentile(f2[v], [12, 88]) if v.any() else (1000, 2000)
    ab = np.clip((np.nan_to_num(f1, nan=lo) - lo) / max(80, hi - lo), 0, 1)
    a = np.where(v, np.clip(e, 0, 1) ** 0.6 * (0.32 + 0.68 * ab), np.where(e > 0.06, 0.14, 0))
    r = np.where(v, 1 - 2 * np.clip((np.nan_to_num(f2, nan=(a2 + b2) / 2) - a2) / max(300, b2 - a2), 0, 1), -0.2)
    k = np.array([0.22, 0.56, 0.22])
    a, r = np.convolve(a, k, "same"), np.convolve(r, k, "same")
    a[-1] = 0
    return "".join(ALFA[int(round(min(1, p) * 7)) * 8 + int(round((np.clip(q, -1, 1) + 1) * 3.5))] for p, q in zip(a, r))


def anteriores():
    """lo ya grabado: (clave, id) → la misma fila que devuelve una()"""
    bin_, js = os.path.join(SALE, "voces.bin"), os.path.join(RAIZ, "js", "juego", "voces-boca.js")
    if not (os.path.exists(bin_) and os.path.exists(js)):
        return {}
    with open(bin_, "rb") as o:
        d = o.read()
    n = int.from_bytes(d[:4], "little")
    indice, base = json.loads(d[4:4 + n]), 4 + n
    with open(js, encoding="utf-8") as o:
        filas = re.findall(r'"(\w{8})":\["([^"]+)",([\d.]+),"([^"]*)"\]', o.read())
    return {(k, i): (k, i, float(s), b, d[base + indice[i][0]:base + sum(indice[i])]) for k, i, s, b in filas if i in indice}


def una(f, carpeta):
    q, V = f["quien"], VOZ[f["quien"]]
    if "_grito_" in f["id"]:
        V = dict(V, grita=300, baja=4)  # los alaridos se van muy agudos
    ent = os.path.join(carpeta, f["id"] + ".wav")
    if not os.path.exists(ent):
        return None
    son = parselmouth.Sound(ent)
    dur, st = son.duration, V["tono"]
    if "grita" in V:
        hz = son.to_pitch(None, 50, 450).selected_array["frequency"]
        st -= min(V["baja"], max(0, 7.2 * np.log2(np.median(hz[hz > 0]) / V["grita"])))  # 60 % de lo que se pasa
    ritmo = min(TOPE, max(1.0, V["lps"] / (len(f["dice"]) / dur)))
    tono = 2 ** (st / 12)
    tmp = os.path.join(carpeta, "_" + f["id"] + ".wav")
    # el timbre baja con el tono (voz de más cuerpo); el volumen de todas queda parejo
    filtro = f"rubberband=tempo={ritmo:.4f}:pitch={tono:.4f}:formant=shifted,highpass=f=50,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120,aresample={SR}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-af", filtro, "-ac", "1", tmp], check=True)
    s = parselmouth.Sound(tmp)
    x = s.values[0]
    w = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same"))
    act = np.sqrt((x[w > w.max() * 0.1] ** 2).mean())
    g = min(0.13 / act, 0.94 / np.abs(x).max())
    parselmouth.Sound(x * g, SR).save(tmp, "WAV")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libopus", "-b:a", "40k", "-application", "audio", tmp + ".opus"], check=True)
    with open(tmp + ".opus", "rb") as o:
        opus = o.read()
    os.remove(tmp + ".opus")
    b = boca(tmp)
    os.remove(tmp)
    return clave(f["txt"]), f["id"], round(len(x) / SR, 2), b, opus


if __name__ == "__main__":
    G = json.loads(subprocess.check_output(["node", os.path.join(RAIZ, "tools", "voces", "guion.js"), "--json"]))
    os.makedirs(SALE, exist_ok=True)
    antes = anteriores()
    with ThreadPoolExecutor(4) as ex:
        R = list(ex.map(lambda f: una(f, sys.argv[1]) or antes.get((clave(f["txt"]), f["id"])), G))
    falta = [f["id"] for f, r in zip(G, R) if not r]
    ids = {f["id"] for f in G}
    R = [r for r in R if r] + [r for r in antes.values() if r[1] not in ids]  # las que guion.js ya no lista no se botan
    assert len({r[0] for r in R}) == len(R), "dos frases con la misma clave"
    indice, va = {}, 0
    for r in R:
        indice[r[1]] = [va, len(r[4])]
        va += len(r[4])
    cab = json.dumps(indice).encode()
    with open(os.path.join(SALE, "voces.bin"), "wb") as o:
        o.write(len(cab).to_bytes(4, "little") + cab + b"".join(r[4] for r in R))
    with open(os.path.join(RAIZ, "js", "juego", "voces-boca.js"), "w", encoding="utf-8", newline="\n") as o:
        o.write("/* Metrorunners · js/juego/voces-boca.js — lo escribe tools/voces/arma.py, no se toca a mano. Por frase: clave del texto → [grabación, segundos, la boca cada 40 ms].\n"
                "   Una letra es abertura (0 a 7) x 8 + labios (0 estirados, 7 redondos), en el orden de VOZ_ALFA (voces.js). Script clásico: va antes de voces.js. */\n\"use strict\";\nconst VOZ_T={\n")
        o.write(",\n".join(f'"{k}":["{i}",{d},"{b}"]' for k, i, d, b, _ in R) + "\n};\n")
    print(len(R), "frases,", round(sum(r[2] for r in R)), "s", "· sin grabar:" if falta else "", *falta)
