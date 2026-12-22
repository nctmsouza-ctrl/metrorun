# Metrorunners · tools/sonidos_libres.py — sonidos CC0 de freesound.org que completan los de Matías: quejido, machete, hacha y rifle .308.
# A diferencia de los de tools/sonidos.py, estos sí van en el repositorio: modelos/sonidos-libres/, con su CREDITOS.md. Los toca js/core/audio-muestras.js.
# Uso: python tools/sonidos_libres.py   (pide ffmpeg y numpy; baja las copias MP3 públicas de cada página, sin cuenta)
import json, os, urllib.request
import numpy as np
import sonidos as S
SR, SAL = S.SR, os.path.join(S.RAIZ, "modelos", "sonidos-libres")
URL = {k: "https://cdn.freesound.org/previews/" + v + "-hq.mp3" for k, v in {
    "sauer": "431/431834_6138164", "tajo": "504/504615_7704891", "espada": "411/411122_1424100", "melon": "539/539535_12023220", "gore": "641/641046_11537497",
    "hombre": "610/610998_1038806", "mujer1": "464/464675_7358035", "mujer2": "464/464674_7358035", "mujer3": "464/464673_7358035"}.items()}


def baja(k):
    q = urllib.request.Request(URL[k], headers={"User-Agent": "Mozilla/5.0"})
    return S.lee(urllib.request.urlopen(q, timeout=60).read())


def trozo(a, x, y): return a[int(x * SR):int(y * SR)]


def banda(a, f0=0, f1=1e9, ancho=0.35):   # deja pasar de f0 a f1 Hz, con bordes suaves (en octavas)
    F = np.fft.rfft(a, axis=0); l = np.log2(np.fft.rfftfreq(len(a), 1 / SR) + 1e-3); s = lambda x: 1 / (1 + np.exp(-x / (ancho / 3)))
    g = s(np.log2(f1) - l) * (s(l - np.log2(f0)) if f0 else 1); return np.fft.irfft(F * g[:, None], len(a), axis=0).astype(np.float32)


def tono(a, r):   # r menor que 1: más grave y más largo
    x = np.arange(0, len(a) - 1, r); return np.interp(x, np.arange(len(a)), a[:, 0])[:, None].astype(np.float32)


def suma(*L):
    n = max(len(a) for a, _ in L); r = np.zeros((n, 1), np.float32)
    for a, v in L: r[:len(a)] += a / (np.abs(a).max() + 1e-9) * v
    return r


def fin(a, db, sale): return S.bordes(S.nivela(a, db), 0.002, sale)


def golpe(f0, f1, d):   # cuerpo grave de un golpe
    t = np.arange(int(d * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-t * 14); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5 / d))[:, None].astype(np.float32)


def arma():
    B = {k: baja(k) for k in URL}; R = {}
    voz = lambda a: fin(banda(S.limpia(a, -30), 140, 3800), -16, 0.12)   # la máscara tapa los agudos
    R["quejidoHombre"] = [voz(trozo(B["hombre"], x, x + 0.75)) for x in (4.98, 7.14, 12.67, 16.22, 19.32, 21.85)]
    R["quejidoMujer"] = [voz(B[k]) for k in ("mujer1", "mujer2", "mujer3")]
    # machete: corte seco y agudo, corto
    R["machete"] = [fin(banda(trozo(B["tajo"], 0.14, 0.6), 250), -14, 0.12), fin(banda(trozo(B["espada"], 0.08, 0.5), 250), -14, 0.12), fin(banda(tono(trozo(B["tajo"], 0.14, 0.6), 1.14), 280), -14, 0.1)]
    # hacha: el tajo del melón más grave, con carne y un golpe de peso debajo
    R["hacha"] = [fin(suma((banda(tono(trozo(B["melon"], x, x + 0.4), 0.8), 0, 3200), 1), (banda(tono(trozo(B["gore"], 0, 0.5), 0.85), 0, 1800), 0.4), (golpe(125, 48, 0.3), 0.55)), -13, 0.18) for x in (6.18, 7.56, 8.74)]
    # .308: el tiro real, con la misma toma una octava más abajo y un golpe grave para que pese
    s = trozo(B["sauer"], 0.53, 2.4)
    R["rifle308"] = [fin(suma((s, 1), (banda(tono(s, 0.5), 0, 260)[:len(s)], 0.7), (golpe(95, 34, 0.45), 0.75)), -12, 0.9)]
    return R


if __name__ == "__main__":
    os.makedirs(SAL, exist_ok=True); S.SAL = SAL; R = arma()
    for k, L in R.items(): print("%s: %d · %.1f s" % S.escribe((k, L, 80)))
    json.dump({k: len(L) for k, L in R.items()}, open(os.path.join(SAL, "lista.json"), "w"), indent=0)
