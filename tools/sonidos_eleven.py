# Metrorunners · tools/sonidos_eleven.py — prepara lo grabado con ElevenLabs (criaturas, pisadas y música) para js/core/audio-muestras.js.
# Baja el tono de lo que sale agudo, corta las caminatas en pisadas sueltas, empareja lo que se oye (no lo que mide) y arma un solo paquete.
# Uso: python tools/sonidos_eleven.py <carpeta con los originales>   (pide ffmpeg y numpy; cerca de medio minuto)
#   Originales: <voz|caza|ataca|dolor|muere>_<criatura>_N.mp3 · pisa_<piso>_N.mp3 (caminatas de 9 s) · mus_<acecho|pulso|choque>_N.mp3 (90 s). Un número más es una variante más.
# Sale en modelos/sonidos-eleven/, fuera del repositorio, que es público: sonidos.bin = [largo del índice, 4 bytes][índice {nombre: [[desde, largo], …]}][los .opus seguidos], y mus_*.opus.
import glob, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import sonidos as S
SR, SAL = S.SR, os.path.join(S.RAIZ, "modelos", "sonidos-eleven")
# tono de cada criatura (menos de 1: más grave) y Hz desde donde se apaga: a Matías le molesta lo agudo
VOZ = {"apretados": (0.86, 5000), "atrasado": (0.92, 5000), "balon": (0.9, 4500), "sirena": (0.72, 4000), "dearriba": (0.88, 5000), "jauria": (0.9, 4500), "polillas": (0.7, 3200), "manoteo": (0.75, 3000)}
TOPE = 520      # Hz: si la nota más fuerte de una voz queda sobre esto, se baja hasta ahí (nunca más de 5 semitonos extra)
FUERA = {"ataca_manoteo_4"}   # salió casi en silencio
PASOS, PASO_S = 24, 0.36      # pisadas por piso y s de cada una


def espectro(a):
    n = 1 << int(np.ceil(np.log2(max(len(a), 2)))); return np.fft.rfft(a, n, axis=0), np.fft.rfftfreq(n, 1 / SR), n


def filtra(a, bajo, alto):   # corta suave por los dos lados
    X, F, n = espectro(a); g = 1 / np.sqrt(1 + (bajo / np.maximum(F, 1)) ** 4) / np.sqrt(1 + (F / alto) ** 6)
    return np.fft.irfft(X * g[:, None], n, axis=0)[:len(a)].astype(np.float32)


def tono(a, k):   # más grave y más largo, como una cinta lenta
    x = np.arange(0, len(a) - 1, k); return np.stack([np.interp(x, np.arange(len(a)), c) for c in a.T], 1).astype(np.float32)


def nota(a):   # la frecuencia más fuerte, sin contar el retumbe
    X, F, _ = espectro(a[:, :1]); P = np.convolve(np.abs(X[:, 0]) ** 2, np.ones(9), "same"); P[F < 90] = 0; return F[P.argmax()]


def oido(a, v=8):   # cuánto se oye: la media de sus v tramos de 50 ms más fuertes, con la curva A del oído
    X, F, n = espectro(a); f = np.maximum(F, 1) ** 2
    A = 1.2589 * 148693636 * f ** 2 / ((f + 424.36) * np.sqrt((f + 11599.29) * (f + 544496.41)) * (f + 148693636)); e = S.fuerza(np.fft.irfft(X * A[:, None], n, axis=0)[:len(a)])
    return np.sqrt((np.sort(e)[-v:] ** 2).sum() / v)


def empareja(a, db, sube=10, v=8):   # mismo volumen al oído; lo muy grave no sube más de "sube" sobre el volumen real
    g = min(10 ** (db / 20) / oido(a, v), 10 ** ((db + sube) / 20) / S.fuerza(a).max()); return S.nivela(a, 20 * np.log10(S.fuerza(a).max() * g))


def voz(f):
    k = os.path.basename(f)[:-4]; que, quien, _ = k.split("_"); t, alto = VOZ[quien]; a = filtra(S.lee(f), 60, 20000)
    if quien not in ("polillas", "manoteo"): t *= max(0.75, min(1, TOPE / (nota(a) * t)))
    a = S.limpia(filtra(tono(a, t), 60, alto), -38); e = S.fuerza(a, 0.02); a = a[max(0, int(np.argmax(e > e.max() * 0.09)) - 2) * SR // 50:]   # parte cuando de verdad empieza
    return f"{que}_{quien}", [S.bordes(empareja(a, -19 if quien == "manoteo" else -22), 0.01, 0.15)]


def pisa(piso, F):   # de las caminatas, las pisadas más parecidas entre sí en fuerza y en brillo
    L, brillo = [], lambda a: float(np.log((np.diff(a[:, 0]) ** 2).sum() / (a ** 2).sum()))
    for f in F:
        a = filtra(S.lee(f), 50, 9000); e = S.fuerza(a, 0.01); u = np.percentile(e, 97) * 0.3; t, n = 0, int(PASO_S * 100)
        while t < len(e) - n:
            if e[t] > u and e[t] > 1.8 * e[max(0, t - 6):max(1, t - 1)].mean():
                p = t + int(e[t:t + 18].argmax()); i = max(0, t - 1); L.append((float(e[p]), a[i * SR // 100:(i + n) * SR // 100])); t += 34
            else: t += 1
    L = [(np.log(e), brillo(a), a) for e, a in L]; m, b = np.median([q[0] for q in L]), np.median([q[1] for q in L]); L.sort(key=lambda q: abs(q[0] - m) + 0.5 * abs(q[1] - b))
    return f"pisa_{piso}", [S.bordes(empareja(a, -20, 6, 1), 0.002, 0.26) for *_, a in L[:PASOS]]


def musica(f):   # sin silencio en las puntas; más fuerte mientras más peligro. El juego funde una con otra
    a = S.lee(f, 2); e = S.fuerza(a, 0.25); i = np.nonzero(e > np.median(e) * 0.25)[0]; a = filtra(a[i[0] * SR // 4:(i[-1] + 1) * SR // 4], 28, 15000)
    a = a * 10 ** ({"acecho": -20, "pulso": -18, "choque": -15.5}[os.path.basename(f).split("_")[1]] / 20) / np.sqrt((a ** 2).mean()); return S.bordes(np.tanh(a), 0.02, 0.05)


def opus(a, kb): return subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", str(a.shape[1]), "-i", "-", "-c:a", "libopus", "-b:a", f"{kb}k", "-f", "ogg", "-"], input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout


if __name__ == "__main__":
    os.makedirs(SAL, exist_ok=True); T = sorted(glob.glob(os.path.join(sys.argv[1], "*.mp3")), key=lambda f: (f.rsplit("_", 1)[0], int(re.search(r"(\d+)\.mp3$", f)[1])))
    T = [f for f in T if os.path.basename(f)[:-4] not in FUERA]; de = lambda p: [f for f in T if os.path.basename(f).startswith(p)]
    pisos = sorted({os.path.basename(f).split("_")[1] for f in de("pisa_")})
    with ThreadPoolExecutor(4) as ex:
        R = list(ex.map(voz, [f for f in T if not re.match("pisa_|mus_", os.path.basename(f))])) + list(ex.map(lambda p: pisa(p, de(f"pisa_{p}_")), pisos)); D = {}
        for k, L in R: D.setdefault(k, []).extend(L)
        junta = [(k, a) for k, L in D.items() for a in L]; O = list(ex.map(lambda q: opus(q[1], 56), junta))
        M = de("mus_"); P = list(ex.map(lambda f: opus(musica(f), 112), M))
    I, va = {}, 0
    for (k, _), o in zip(junta, O): I.setdefault(k, []).append([va, len(o)]); va += len(o)
    for f, o in zip(M, P):
        k, n = os.path.basename(f)[:-4].rsplit("_", 1); I[k] = I.get(k, 0) + 1
        with open(os.path.join(SAL, f"{k}_{I[k]}.opus"), "wb") as s: s.write(o)
    cab = json.dumps(I).encode()
    with open(os.path.join(SAL, "sonidos.bin"), "wb") as s: s.write(len(cab).to_bytes(4, "little") + cab + b"".join(O))
    for k, L in D.items(): print(f"{k:18}{len(L):3} · {sum(len(a) for a in L) / SR:5.1f} s")
    print(f"{len(junta)} sonidos, {(va + 4 + len(cab)) / 1e6:.1f} MB · {len(M)} temas, {sum(map(len, P)) / 1e6:.1f} MB")
