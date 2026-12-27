# Metrorunners · tools/sonidos.py — prepara los audios que Matías deja en "sonidos mobs/" (ElevenLabs) para que el juego los toque (js/core/audio-muestras.js).
# Recorta silencios, separa pisadas y golpes, empareja el volumen y deja los ambientes en loop sin salto. Sale en modelos/sonidos/, fuera del repositorio.
# Uso: python tools/sonidos.py [ambientes]   (con «ambientes», solo rehace los siete de fondo; pide ffmpeg y numpy; demora menos de un minuto). Los originales no se tocan.
import glob, io, json, os, subprocess, sys, zipfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
SR, RAIZ = 48000, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EN, SAL = os.path.join(RAIZ, "sonidos mobs"), os.path.join(RAIZ, "modelos", "sonidos")
# nombre en el juego: (principio del archivo, modo, opciones)
#   uno: entero o de a a b segundos · golpes: hasta n golpes sueltos de largo d · trozos: n pedazos de d s con fundido · loop: ambiente en estéreo
FX = {
    "pistola": ("9mm pistol gunshot out", "uno", dict(b=1.9)), "pistolaTunel": ("9mm pistol gunshot ins", "uno", dict(a=1.2, b=2.8)),
    "fusil": ("Assault rifle", "uno", dict(a=0.13, b=1.2)), "escopeta": ("Pump action", "uno", dict(a=2.56, b=3.9)), "bombea": ("Pump action", "uno", dict(a=1.2, b=1.95)),  # de la ráfaga, el último tiro
    "cargaSaca": ("Gun reload", "uno", dict(a=1.48, b=2.1)), "cargaMete": ("Gun reload", "uno", dict(a=2.94, b=3.19)), "cargaCierra": ("Gun reload", "uno", dict(a=3.19, b=3.8)),
    "vainas": ("Brass shell", "uno", dict(a=0.38, b=2.2)), "balaMuro": ("Bullet impacts on concrete", "uno", dict(b=1.3)), "balaMetal": ("Bullet impacts on metal", "uno", dict(b=1.2)),
    "fierroCarne": ("Iron pipe hitting flesh", "uno", dict(b=0.9)), "fierroMetal": ("Iron pipe hitting metal", "uno", dict(b=1.2)), "trepaMuro": ("Creature climbing", "uno", dict(a=1.4)), "arrastra": ("Enormous body", "trozos", dict(n=4, d=1.8, a=0.6, b=7.2)),
    "pisaGigante": ("Giant creature footsteps", "golpes", dict(n=4, d=1.15)), "muereGigante": ("Giant monster death", "uno", {}), "rugido": ("Huge monster roar", "uno", {}),
    "embiste": ("Huge creature charging", "uno", dict(b=6.5)), "gutural": ("MOB GUTURAL", "uno", {}), "pisaMob": ("MOB STEP", "uno", dict(b=1.3)), "forzada": ("Metal door", "uno", dict(a=1.2, b=4.0)),
    "compuerta": ("Heavy steel hatch", "uno", {}), "radio": ("Old radio", "uno", dict(a=3.3, b=4.9)), "mochila": ("Opening a canvas", "uno", dict(b=3.7)), "electrico": ("Organic electric", "trozos", dict(n=4, d=1.1, a=0.7, b=5.2)),
    "botiquin": ("Picking up a medkit", "uno", {}), "metalito": ("Picking up a small", "uno", dict(b=1.2)), "gritoCoro": ("Piercing scream", "uno", {}),
    "bengalaPrende": ("Road flare", "uno", dict(b=2.4)), "bengalaArde": ("Road flare", "trozos", dict(n=4, d=1.1, a=4, b=13)), "gorgoteo": ("Water gurgling", "trozos", dict(n=4, d=1.4, a=0.1, b=5.9)),
}
LOOP = {"dia": "1. Abandoned", "noche": "2. Abandoned", "niebla": "3. Toxic", "tunel": "Dark subway", "interior": "Empty abandoned", "tormenta": "Sandstorm", "refugio": "Underground subway"}
# del zip: ya vienen cortados y con variantes _01, _02…
ZIP = {"respira": "08a", "agitado": "08b", "filtroAgotado": "09", "filtroNuevo": "10", "desliza": "12", "dobleSalto": "13a", "caida": "13b", "dash": "14", "corazon": "15",
       **{f"paso_{s}_{r}": f"11_paso_{s}_{r}" for s in ("concreto", "baldosa", "vidrio", "tierra", "metal") for r in ("caminar", "correr")}}


def lee(que, canales=1):
    dato = que if isinstance(que, bytes) else None
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", "-" if dato else que, "-ac", str(canales), "-ar", str(SR), "-f", "f32le", "-"], input=dato, capture_output=True)
    if r.returncode: raise SystemExit("ffmpeg no pudo leer " + (que if not dato else "un audio del zip") + ": " + r.stderr.decode(errors="ignore")[:200])
    return np.frombuffer(r.stdout, np.float32).reshape(-1, canales).copy()


def fuerza(a, v=0.05):   # volumen por ventanas de v s
    n = int(SR * v); k = max(1, len(a) // n); b = a[:k * n] if len(a) >= n else np.pad(a, ((0, n - len(a)), (0, 0)))
    return np.sqrt((b.reshape(k, -1) ** 2).mean(1)) + 1e-7


def limpia(a, corte=-42):   # saca el silencio de las puntas
    e = fuerza(a, 0.01); i = np.nonzero(20 * np.log10(e / e.max()) > corte)[0]; n = int(SR * 0.01)
    return a[max(0, i[0] * n - n // 2):(i[-1] + 2) * n]


def nivela(a, db, pico=0.89):   # mismo volumen para todos, con tope suave: ninguno se quiebra
    a = a * (10 ** (db / 20) / fuerza(a).max()); m = np.abs(a).max()
    return a if m <= pico else np.sign(a) * np.where(np.abs(a) > pico * 0.7, pico * (0.7 + 0.3 * np.tanh((np.abs(a) / pico - 0.7) / 0.3)), np.abs(a))


def bordes(a, entra=0.004, sale=0.06):
    a = a.copy(); n, m = min(len(a) // 3, int(SR * entra)), min(len(a) // 2, int(SR * sale))
    a[:n] *= np.linspace(0, 1, n)[:, None]; a[-m:] *= np.linspace(1, 0, m)[:, None] ** 2; return a


def golpes(a, n, d):
    e = fuerza(a, 0.02); L, t = [], 0
    while t < len(e):
        if e[t] > e.max() * 0.32 and (t < 4 or e[t] > e[max(0, t - 6):max(1, t - 2)].mean() * 2.2): L.append(t); t += int(0.55 / 0.02)
        else: t += 1
    L = [t for t in L if (t + d * 50) <= len(e)][:n]
    return [a[max(0, int((t - 1) * 0.02 * SR)):int((t * 0.02 + d) * SR)] for t in L]


def fx(k):
    pre, modo, o = FX[k]; F = sorted(glob.glob(os.path.join(EN, pre + "*"))); vistos, L = set(), []
    if not F: raise SystemExit(f"falta el audio de {k}: «{pre}…»")
    for f in F:
        b = open(f, "rb").read()
        if b in vistos: continue   # dos descargas del mismo
        vistos.add(b); a = lee(f); x, y = o.get("a", 0), o.get("b", len(a) / SR)
        if modo == "uno": L.append(limpia(a[int(x * SR):int(y * SR)]))
        elif modo == "golpes": L += golpes(a, o["n"], o["d"])
        else: L += [bordes(a[int(t * SR):int((t + o["d"]) * SR)], 0.05, 0.25) for t in np.linspace(x, y - o["d"], o["n"])]
    corto = o.get("b") or modo == "golpes"
    return k, [bordes(nivela(a, -14), 0.004, 0.25 if corto else 0.06) for a in L], 72


def deZip(k):
    with zipfile.ZipFile(glob.glob(os.path.join(EN, "*.zip"))[0]) as z:
        L = [z.read(n) for n in sorted(z.namelist()) if n.startswith(ZIP[k] + "_") and n.endswith(".wav")]
    return k, [bordes(nivela(limpia(lee(b), -50), -16), 0.003, 0.04) for b in L], 72


def parejo(a, sobre=4, v=4096):   # un ambiente es solo fondo: lo que sobresale (un golpe, una sirena, una gota) no tiene dueño en el mapa y se repite en cada vuelta. Cada tono baja hasta `sobre` dB de su nivel de siempre
    h = v // 4; w = np.hanning(v + 1)[:-1]; m = len(a); n = -(-m // h)   # vueltas completas: el loop sigue sin salto
    i = (np.arange(n)[:, None] * h + np.arange(v)) % m; F = np.fft.rfft(a[i] * w[None, :, None], axis=1); P = (np.abs(F) ** 2).sum(2)
    borra = lambda M, r, eje: sum(np.roll(M, q, eje) for q in range(-r, r + 1)) / (2 * r + 1)
    N = borra(borra(P, 3, 1), 2, 0) + 1e-12; g = np.minimum(1, np.sqrt(np.quantile(N, 0.4, axis=0) * 10 ** (sobre / 10) / N)); g = borra(g, 1, 0)
    s, u = np.zeros((m, a.shape[1])), np.zeros(m); T = np.fft.irfft(F * g[:, :, None], v, axis=1) * w[None, :, None]
    for q in range(n): np.add.at(s, i[q], T[q]); np.add.at(u, i[q], w ** 2)
    return s / u[:, None]


def loop(k):
    F = glob.glob(os.path.join(EN, LOOP[k] + "*"))
    if not F: raise SystemExit(f"falta el ambiente {k}")
    a = lee(F[0], 2)[int(0.3 * SR):-int(0.3 * SR)]; n = 2 * SR; t = np.linspace(0, np.pi / 2, n)[:, None]
    a = np.concatenate([a[-n:] * np.cos(t) + a[:n] * np.sin(t), a[n:-n]])   # la cola se funde con el comienzo
    a *= 10 ** (-24 / 20) / np.sqrt((a ** 2).mean()); return "amb_" + k, [np.tanh(parejo(a))], 96   # el nivel, antes: sin los golpes, el fondo queda igual de fuerte que siempre


def escribe(r):
    k, L, kb = r
    for i, a in enumerate(L):
        p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(a.shape[1]), "-i", "-", "-c:a", "libopus", "-b:a", f"{kb}k", os.path.join(SAL, f"{k}_{i + 1}.opus")], input=a.astype(np.float32).tobytes(), capture_output=True)
        if p.returncode: raise SystemExit(p.stderr.decode(errors="ignore")[:300])
    return k, len(L), sum(len(a) for a in L) / SR


if __name__ == "__main__":
    os.makedirs(SAL, exist_ok=True)
    solo = sys.argv[1:] == ["ambientes"]; hay = os.path.join(SAL, "lista.json"); antes = json.load(open(hay)) if solo and os.path.exists(hay) else {}
    with ThreadPoolExecutor(6) as ex: R = list(ex.map(lambda q: escribe(q[0](q[1])), ([] if solo else [(fx, k) for k in FX] + [(deZip, k) for k in ZIP]) + [(loop, k) for k in LOOP]))
    json.dump({**antes, **{k: n for k, n, _ in R}}, open(os.path.join(SAL, "lista.json"), "w"), indent=0)
    for k, n, s in R: print(f"{k:24}{n:3} · {s:5.1f} s" + ("  ← VACÍO" if not n else ""))
