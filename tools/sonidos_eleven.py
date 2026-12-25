# Metrorunners · tools/sonidos_eleven.py — prepara lo grabado con ElevenLabs (criaturas, pisadas, música, armas y golpes) para js/core/audio-muestras.js.
# Baja el tono de lo que sale agudo, corta las caminatas en pisadas sueltas, empareja lo que se oye (no lo que mide) y arma un solo paquete.
# Uso: python tools/sonidos_eleven.py <carpeta con los originales> [otra carpeta…]   (pide ffmpeg y numpy; cerca de medio minuto)
#   Originales: <voz|caza|ataca|dolor|muere>_<criatura>_N.mp3 · pisa_<piso>_N.mp3 (caminatas de 9 s) · mus_<acecho|pulso|choque>_N.mp3 (90 s) · <sonido de ARMA>_N.mp3. Un número más es una variante más.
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
# armas y golpes: [volumen en dB, largo en s, s que se guardan antes del golpe, Hz desde donde se apaga, tono]. Van por su nombre o por el principio del nombre
ARMA = {
    "tiro_": (-13, 0.8, 0.008, 11000, 1), "tiro_bombeo": (-12, 1.1, 0.008, 9000, 0.94), "tiro_recortada": (-12, 1.25, 0.008, 9000, 0.9), "tiro_cerrojo": (-12, 1.7, 0.008, 10000, 0.92), "tiro_revolver": (-13, 1, 0.008, 10000, 0.94),
    "tiro_subfusil": (-13, 0.42, 0.008, 11000, 1), "tiro_carabina": (-14, 0.4, 0.008, 9000, 1), "tiro_clavadora": (-14, 0.2, 0.008, 7000, 0.92), "tiro_sordo": (-14, 0.3, 0.008, 7000, 1), "tiro_dardos": (-14, 0.4, 0.008, 7000, 0.95), "tiro_marcadora": (-14, 0.3, 0.008, 7000, 1),
    "corta_": (-15, 0.4, 0.16, 7500, 0.96), "larga_": (-14, 0.45, 0.16, 7000, 0.9), "cartucho": (-15, 0.3, 0.1, 7000, 0.92), "bombea": (-14, 0.55, 0.3, 7000, 0.92), "cerrojo": (-14, 0.6, 0.4, 7500, 0.94),
    "tambor": (-15, 0.45, 0.2, 7000, 0.94), "seco": (-16, 0.2, 0.03, 7000, 0.94), "vainas": (-16, 0.6, 0.02, 7500, 0.94), "saca_": (-16, 0.6, 0.35, 7000, 0.94),
    "aire_leve": (-16, 0.4, 0.14, 5000, 1), "aire_pesado": (-15, 0.6, 0.24, 3500, 0.9),
    "pega_": (-13, 0.5, 0.02, 7000, 0.96), "pega_almadena": (-12, 0.8, 0.02, 6000, 0.92), "pega_machete": (-14, 0.4, 0.02, 6000, 0.95), "duro": (-14, 0.55, 0.015, 7000, 0.94), "duro_pesado": (-13, 0.8, 0.015, 6000, 0.94),
    "carneBala": (-13, 0.3, 0.008, 7000, 1), "carneFuerte": (-11, 0.5, 0.01, 6000, 0.96), "hueso": (-12, 0.5, 0.03, 6500, 0.92), "cuerpoCae": (-12, 0.7, 0.06, 5000, 0.95), "golpeRecibe": (-11, 0.5, 0.015, 4500, 0.96),
    "balaMuro": (-14, 0.5, 0.008, 8000, 1), "balaSuelo": (-14, 0.4, 0.008, 6500, 0.95), "balaMetal": (-14, 0.5, 0.008, 6500, 0.94),
    "cae_": (-14, 1.4, 0.15, 7000, 1), "cae_molotov": (-12, 1.5, 0.3, 7000, 0.95), "estalla_": (-11, 1.9, 0.03, 9000, 0.95),
}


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


def arma(k, F):   # parte justo en el golpe, para que suene cuando se aprieta; bota las tomas casi mudas y los disparos que traen dos tiros
    db, largo, pre, alto, t = ARMA[max((p for p in ARMA if k.startswith(p)), key=len)]; L = []
    for f in F:
        a = tono(filtra(S.lee(f), 35, 20000), t); a = filtra(a, 35, alto); e = S.fuerza(a, 0.01); m = e.max(); p = int(e.argmax()); i = max(0, p - int(pre * 100) - 1)
        i += int(np.argmax(e[i:p + 1] > m * (0.35 if pre < 0.05 else 0.1))); a = a[max(0, i * SR // 100 - SR // 250):][:int(largo * SR)]
        q = e[p + 7:p + 45]; doble = k.startswith("tiro_") and any(q[j] > m * 0.4 and q[j] > 2.2 * q[max(0, j - 4):j].mean() for j in range(2, len(q)))
        L.append((np.abs(S.lee(f)).max() < 0.045, doble, os.path.basename(f), a))
    sanos = [q for q in L if not q[0] and not q[1]]; sanos = sanos if len(sanos) >= 3 else sorted(L, key=lambda q: (q[0], q[1]))[:3]
    if len(sanos) < len(L): print("fuera:", *[q[2][:-4] for q in L if not any(q is z for z in sanos)])
    def nivel(a): return S.nivela(a, db + 0.5 * (20 * np.log10(S.fuerza(a).max() / oido(a, 2)) - 5))   # mitad lo que mide, mitad lo que se oye
    return k, [S.bordes(nivel(q[3]), 0.002, 0.5 * len(q[3]) / SR) for q in sanos]


def musica(f):   # sin silencio en las puntas; más fuerte mientras más peligro. El juego funde una con otra
    a = S.lee(f, 2); e = S.fuerza(a, 0.25); i = np.nonzero(e > np.median(e) * 0.25)[0]; a = filtra(a[i[0] * SR // 4:(i[-1] + 1) * SR // 4], 28, 15000)
    a = a * 10 ** ({"acecho": -20, "pulso": -18, "choque": -15.5}[os.path.basename(f).split("_")[1]] / 20) / np.sqrt((a ** 2).mean()); return S.bordes(np.tanh(a), 0.02, 0.05)


def opus(a, kb): return subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", str(a.shape[1]), "-i", "-", "-c:a", "libopus", "-b:a", f"{kb}k", "-f", "ogg", "-"], input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout


if __name__ == "__main__":
    os.makedirs(SAL, exist_ok=True); T = sorted([f for d in sys.argv[1:] for f in glob.glob(os.path.join(d, "*.mp3"))], key=lambda f: (f.rsplit("_", 1)[0], int(re.search(r"(\d+)\.mp3$", f)[1])))
    T = [f for f in T if os.path.basename(f)[:-4] not in FUERA]; de = lambda p: [f for f in T if os.path.basename(f).startswith(p)]
    base = lambda f: os.path.basename(f).rsplit("_", 1)[0]; A = {}
    for f in T:
        if any(base(f).startswith(p) for p in ARMA): A.setdefault(base(f), []).append(f)
    pisos = sorted({os.path.basename(f).split("_")[1] for f in de("pisa_")})
    with ThreadPoolExecutor(4) as ex:
        R = list(ex.map(voz, [f for f in T if not re.match("pisa_|mus_", os.path.basename(f)) and base(f) not in A])) + list(ex.map(lambda p: pisa(p, de(f"pisa_{p}_")), pisos)) + list(ex.map(lambda k: arma(k, A[k]), A)); D = {}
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
