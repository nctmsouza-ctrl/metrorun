# Metrorunners · tools/sonidos_combate.py — sonidos CC0 del combate cuerpo a cuerpo con las criaturas: balazo en carne, golpe fuerte, hueso, quejido y muerte, cuerpo que cae y golpe que se recibe.
# Quedan en modelos/sonidos-libres/ con los de sonidos_libres.py (origen y autores en CREDITOS.md). Los toca js/core/audio-muestras.js.
# Uso: python tools/sonidos_combate.py <carpeta con los originales>   (pide ffmpeg y numpy). Nombres esperados: carne_1..3, piso_1, hueso_1, puno_1..5, sordo_1..5 (ogg)
# Las voces de las criaturas salen de los quejidos que ya están en el repositorio (unfa, CC0), mucho más graves, ásperas y con un cuerpo una octava abajo.
import json, os, sys
import numpy as np
import sonidos as S
import sonidos_libres as L
SR, SAL = S.SR, L.SAL
rng = np.random.default_rng(7)


def desliza(a, r0, r1):   # cambia el tono de r0 a r1 a lo largo del sonido
    n = len(a); m = int(n / ((r0 + r1) / 2)); x = np.cumsum(np.linspace(r0, r1, m)); x = x[x < n - 1]
    return np.interp(x, np.arange(n), a[:, 0])[:, None].astype(np.float32)


def bestia(a, r0, r1, aspero):   # voz humana a voz de criatura
    a = a / (np.abs(a).max() + 1e-9); v, h = desliza(a, r0, r1), desliza(a, r0 * 0.5, r1 * 0.5)[: int(len(a) / r1 * 1.3)]
    n = max(len(v), len(h)); t = np.arange(n) / SR; v, h = (np.pad(q, ((0, n - len(q)), (0, 0))) for q in (v, h))
    tiembla = 1 - aspero * 0.5 * (1 + np.sin(2 * np.pi * (31 * t + 0.6 * np.sin(2 * np.pi * 7 * t))))   # garganta que vibra
    aire = L.banda(rng.standard_normal((n, 1)).astype(np.float32), 300, 1900) * S.fuerza(v, 0.01).max() * np.abs(L.banda(np.abs(v), 0, 25))
    return L.banda(np.tanh(2.6 * (v + 1.1 * h) * tiembla[:, None]) + 0.5 * aire, 70, 2600)


def arma(D):
    b = lambda n: S.lee(os.path.join(D, n + ".ogg")); q = lambda i: S.lee(os.path.join(SAL, f"quejidoHombre_{i}.opus")); R = {}
    # balazo: palmada mojada corta, con un golpe seco debajo
    R["carneBala"] = [L.fin(L.suma((L.banda(L.trozo(b(f"carne_{i}"), 0, 0.2), 180, 7000), 1), (L.trozo(b(f"puno_{i}"), 0, 0.16), 0.45)), -13, 0.08) for i in (1, 2, 3)]
    # golpe fuerte: puño pesado, carne más grave y peso
    R["carneFuerte"] = [L.fin(L.suma((L.tono(b(f"puno_{i + 2}"), 0.8)[: int(0.5 * SR)], 1), (L.tono(b(f"carne_{i}"), 0.78), 0.7), (L.golpe(120, 42, 0.26), 0.7)), -11, 0.15) for i in (1, 2, 3)]
    R["hueso"] = [L.fin(L.suma((L.banda(L.tono(b("hueso_1"), r), 90, 6500), 1), (L.golpe(140, 50, 0.2), 0.45)), -12, 0.12) for r in (0.86, 1, 1.12)]
    R["dolorMob"] = [L.fin(L.trozo(S.limpia(bestia(q(i), 0.74, 0.62, 0.45), -34), 0, 0.68), -15, 0.25) for i in (1, 2, 4, 5)]
    R["muereMob"] = [L.fin(L.trozo(S.limpia(bestia(q(i), 0.62, 0.34, 0.6), -36), 0, 1.7), -14, 0.7) for i in (3, 6, 4)]
    R["cuerpoCae"] = [L.fin(L.suma((L.banda(L.tono(b("piso_1"), r), 220, 5000), 1), (L.tono(b(f"sordo_{i}"), 0.8 * r), 0.7), (L.golpe(92, 40, 0.24), 0.35)), -12, 0.2) for i, r in ((1, 1), (3, 0.88), (4, 1.08))]
    R["golpeRecibe"] = [L.fin(L.suma((L.banda(L.tono(b(f"puno_{i}"), 0.8), 190, 3200), 1), (L.banda(L.tono(b(f"sordo_{i}"), 0.8), 0, 1500), 0.55), (L.golpe(112, 38, 0.28), 0.5)), -11, 0.2) for i in (1, 3, 5)]
    return R


if __name__ == "__main__":
    S.SAL = SAL; R = arma(sys.argv[1]); f = os.path.join(SAL, "lista.json"); T = json.load(open(f))
    for k, a in R.items(): print("%s: %d · %.1f s" % S.escribe((k, a, 72))); T[k] = len(a)
    json.dump(T, open(f, "w"), indent=0)
