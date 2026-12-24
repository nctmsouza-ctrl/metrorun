# Metrorunners · tools/sonidos_lugar.py — pasos según el piso, la voz de cada criatura y la música del peligro. Todo CC0 o hecho aquí con números; quedan en modelos/sonidos-libres/ (CREDITOS.md).
# Uso: python tools/sonidos_lugar.py <carpeta con los .ogg de Kenney Impact Sounds> [pasos|voces|musica]   (pide ffmpeg y numpy). Los tocan js/core/audio-pasos.js, js/juego/pesadillas-vista.js y js/core/musica.js.
# Las voces parten de los quejidos que ya están en el repositorio (unfa, CC0), muy bajados: ninguna grita agudo.
import json, os, sys
import numpy as np
import sonidos as S
import sonidos_libres as L
import sonidos_combate as C
SR, SAL = S.SR, L.SAL
rng = np.random.default_rng(11)
K = lambda n, i: S.lee(os.path.join(sys.argv[1], f"{n}_{i:03d}.ogg"))
Q = lambda i: S.lee(os.path.join(SAL, f"quejidoHombre_{i}.opus"))
ruido = lambda s: rng.standard_normal((int(s * SR), 1)).astype(np.float32)
seg = lambda s: np.arange(int(s * SR)) / SR


def pone(r, a, t, v=1, vuelta=False):   # suma a en r desde el segundo t; vuelta: lo que pasa del final sigue al principio (para que el loop calce)
    i = int(t * SR); a = a / (np.abs(a).max() + 1e-9) * v
    if vuelta: np.add.at(r, (np.arange(i, i + len(a)) % len(r)), a)
    else: a = a[: max(0, len(r) - i)]; r[i:i + len(a)] += a
    return r


# ---------------- pasos ----------------
def pasos():
    R, n = {}, range(5); g = lambda a, s: L.trozo(S.limpia(a, -40), 0, s)
    R["pisa_asfalto"] = [L.fin(L.suma((L.banda(g(K("footstep_concrete", i), 0.3), 60, 5200), 1), (L.banda(g(K("footstep_snow", i), 0.2), 900, 6000), 0.45), (L.golpe(95, 48, 0.12), 0.35)), -17, 0.08) for i in n]
    R["pisa_baldosa"] = [L.fin(L.suma((L.banda(L.tono(g(K("footstep_concrete", i), 0.35), 1.22), 140, 11000), 1), (L.banda(L.tono(g(K("impact_wood_light", i), 0.07), 1.7), 1400, 7000), 0.75), (L.golpe(140, 80, 0.06), 0.3)), -17, 0.08) for i in n]
    R["pisa_hormigon"] = [L.fin(L.suma((L.banda(L.tono(g(K("footstep_concrete", i), 0.3), 0.86), 60, 4200), 1), (L.golpe(90, 45, 0.14), 0.45)), -17, 0.09) for i in n]
    R["pisa_pasto"] = [L.fin(L.suma((L.banda(g(K("footstep_grass", i), 0.35), 700, 9000), 1), (L.banda(g(K("footstep_grass", i), 0.35), 90, 700), 0.35), (L.golpe(80, 45, 0.1), 0.15)), -18, 0.1) for i in n]
    R["pisa_tierra"] = [L.fin(L.suma((L.banda(L.tono(g(K("footstep_snow", i), 0.35), 0.8), 250, 4200), 1.2), (L.banda(g(K("footstep_grass", (i + 2) % 5), 0.3), 100, 2600), 0.6), (L.golpe(85, 42, 0.13), 0.4)), -17, 0.1) for i in n]
    R["pisa_madera"] = [L.fin(L.suma((L.banda(g(K("footstep_wood", i), 0.4), 70, 6000), 1), (L.golpe(150, 85, 0.16), 0.5)), -17, 0.1) for i in n]
    R["pisa_metal"] = [L.fin(L.suma((L.banda(L.tono(g(K("impact_metal_light", i), 0.35), 0.62), 180, 4200), 0.55), (L.banda(g(K("footstep_concrete", i), 0.3), 60, 5000), 1), (L.golpe(170, 95, 0.14), 0.4)), -17, 0.12) for i in n]
    R["pisa_alfombra"] = [L.fin(L.suma((L.banda(g(K("footstep_carpet", i), 0.35), 50, 1300), 1), (L.golpe(80, 45, 0.12), 0.4)), -20, 0.1) for i in n]
    R["pisa_balasto"] = [L.fin(L.suma((L.banda(L.tono(g(K("footstep_snow", i), 0.4), 1.1), 500, 9000), 1), (L.banda(L.tono(g(K("impact_mining", i), 0.2), 1.3), 500, 6000), 0.5), (L.banda(L.tono(g(K("impact_mining", (i + 3) % 5), 0.16), 1.6), 700, 7000), 0.3), (L.golpe(90, 50, 0.1), 0.3)), -17, 0.12) for i in n]
    return R


# ---------------- una voz por criatura: voz_ (ronda) y caza_ (te vio) ----------------
def tiembla(n, f, k, j=0.25):   # vibra a f Hz, algo irregular
    t = np.arange(n) / SR; return (1 - k * 0.5 * (1 + np.sin(2 * np.pi * f * t + 2.2 * np.sin(2 * np.pi * f * j * 0.37 * t))))[:, None]


def grano(s, f, d, a, b):   # chasquidos sueltos: f por segundo, de d s, entre a y b Hz
    r = np.zeros((int(s * SR), 1), np.float32); t = 0
    while t < s - d: pone(r, L.banda(ruido(d), a, b) * np.exp(-seg(d) * 5 / d)[:, None], t, rng.uniform(0.3, 1)); t += rng.exponential(1 / f)
    return r


def forma(a, *P):   # envolvente por puntos (0 a 1 del largo, volumen)
    x = np.linspace(0, 1, len(a)); return a * np.interp(x, [p[0] for p in P], [p[1] for p in P])[:, None]


def garganta(s, f0, f1, formantes, aspero=0.3, aire=0.2):   # voz hecha con pulsos y cavidades
    n = int(s * SR); t = np.arange(n) / SR; paseo = np.interp(t, np.linspace(0, s, 9), rng.uniform(-0.06, 0.06, 9)); f = np.linspace(f0, f1, n) * (1 + paseo + aspero * 0.25 * np.sin(2 * np.pi * 23 * t))
    p = np.cumsum(f) / SR; y = ((p % 1) ** 3 - 0.25)[:, None].astype(np.float32) + aire * ruido(s)[:n]
    return sum(L.banda(y, q * 0.82, q * 1.22) * v for q, v in formantes)


def voces():
    R = {}; b = C.bestia; g = lambda a, s, db=-15, sale=0.3: L.fin(L.banda(a[: int(s * SR)], 45, 2800), db, sale)
    # Apretados: varias gargantas apretadas en un solo cuerpo, nunca a la vez
    def coro(o, r, s):
        x = np.zeros((int(s * SR), 1), np.float32)
        for k, i in enumerate(o): pone(x, S.limpia(b(Q(i), r * (0.86 + 0.13 * k), r * (0.72 + 0.1 * k), 0.35), -34), 0.17 * k, 1 - 0.15 * k)
        return x
    R["voz_apretados"] = [g(coro(o, 0.62, 1.5), 1.5) for o in ((1, 4, 6), (5, 2, 3), (6, 1, 2))]; R["caza_apretados"] = [g(coro(o, 0.8, 1.2), 1.2, -13) for o in ((3, 5, 1, 4), (2, 6, 4, 1))]
    # Atrasado: jadeo de quien corre a tomar la micro, seco y con ritmo
    def jadeo(n, p, f):
        x = np.zeros((int((n * p + 0.4) * SR), 1), np.float32)
        for i in range(n):
            pone(x, forma(L.banda(ruido(p * 0.42), 350, 1500), (0, 0), (0.3, 1), (1, 0)), i * p, 0.55)
            pone(x, forma(garganta(p * 0.5, f * 1.1, f * 0.85, ((430, 1), (980, 0.5)), 0.5, 0.7), (0, 0), (0.15, 1), (1, 0)), i * p + p * 0.45, 0.9)
        return x
    R["voz_atrasado"] = [g(jadeo(3, p, f), 2) for p, f in ((0.5, 88), (0.56, 80), (0.46, 94))]; R["caza_atrasado"] = [g(jadeo(5, 0.24, f), 1.6, -13) for f in (112, 104)]
    # Balón: gas y panza, muy abajo
    def panza(s, f):
        x = forma(garganta(s, f, f * 0.7, ((150, 1), (310, 0.6)), 0.2, 0.1), (0, 0), (0.2, 1), (0.7, 0.8), (1, 0)); t = 0.05
        while t < s - 0.25: q = seg(0.16); h = rng.uniform(70, 150); pone(x, (np.sin(2 * np.pi * (h * q + h * 1.6 * q * q)) * np.sin(np.pi * q / 0.16))[:, None], t, rng.uniform(0.3, 0.8)); t += rng.uniform(0.09, 0.24)
        return x
    R["voz_balon"] = [g(panza(s, f), s, -14) for s, f in ((1.6, 46), (1.9, 41), (1.4, 50))]; R["caza_balon"] = [g(np.tanh(2 * panza(1.5, f) / 0.9), 1.5, -12) for f in (62, 56)]
    # Sirena: un lamento largo que sube y baja como la alarma, grave
    def lamento(s, f, k):
        n = int(s * SR); t = np.arange(n) / SR; c = f * (1 + k * np.sin(np.pi * t / s)); p = np.cumsum(c) / SR; v = sum(np.sin(2 * np.pi * p * h * d) / h ** 1.3 for h in range(1, 7) for d in (1, 1.012, 0.991))[:, None].astype(np.float32)
        return forma(L.banda(v, 90, 900) + 0.25 * L.banda(ruido(s)[:n], 300, 1100) * np.abs(v).max(), (0, 0), (0.25, 0.8), (0.55, 1), (1, 0))
    R["voz_sirena"] = [g(lamento(s, f, k), s, -16, 0.6) for s, f, k in ((2.4, 118, 0.3), (2.8, 105, 0.38), (2.2, 126, 0.24))]; R["caza_sirena"] = [g(np.tanh(1.8 * lamento(1.7, f, 0.7) / 2.5), 1.7, -13, 0.4) for f in (140, 128)]
    # El de arriba: garganta que cruje, clics de insecto grande contra el techo
    crujido = lambda s, f: grano(s, f, 0.02, 500, 2600) + 0.55 * forma(garganta(s, 34, 26, ((520, 1), (1300, 0.5)), 0.1, 0.05), (0, 0), (0.1, 1), (1, 0.1)) / 0.5
    R["voz_dearriba"] = [g(crujido(s, f), s, -17) for s, f in ((1.1, 16), (1.4, 12), (0.9, 22))]; R["caza_dearriba"] = [g(crujido(0.9, 38) + 0.8 * np.pad(b(Q(i), 0.95, 0.6, 0.8)[: int(0.8 * SR)], ((0, max(0, int(0.9 * SR) - min(int(0.8 * SR), len(b(Q(i), 0.95, 0.6, 0.8))))), (0, 0)))[: int(0.9 * SR)], 0.9, -14) for i in (2, 5)]
    # Jauría: gruñido de perro, dientes juntos
    perro = lambda s, f, k: forma(garganta(s, f, f * 0.9, ((130, 0.7), (400, 1), (850, 0.9), (1500, 0.4)), 0.5, 0.5) * tiembla(int(s * SR), 27, k), (0, 0), (0.25, 1), (0.8, 0.9), (1, 0))
    R["voz_jauria"] = [g(perro(s, f, 0.85), s, -16) for s, f in ((1.2, 82), (1.5, 74), (1, 90))]
    def ladra(f):
        x = perro(0.9, f, 0.7) * 0.5
        for t in (0.35, 0.6): pone(x, forma(np.tanh(3 * garganta(0.2, f * 2.1, f * 1.3, ((420, 1), (900, 0.8)), 0.3, 0.5)), (0, 0), (0.12, 1), (1, 0)), t, 1)
        return x
    R["caza_jauria"] = [g(ladra(f), 0.9, -13, 0.12) for f in (92, 84)]
    # Polillas: aleteo de papel, sin garganta
    alas = lambda s, f: forma(L.banda(ruido(s), 220, 2400) * tiembla(int(s * SR), f, 1, 0.9) ** 2 + 0.4 * L.banda(ruido(s), 90, 300) * tiembla(int(s * SR), f * 0.5, 1), (0, 0), (0.3, 1), (0.6, 0.6), (0.8, 1), (1, 0))
    R["voz_polillas"] = [g(alas(s, f), s, -19) for s, f in ((1.6, 21), (2, 17), (1.4, 26))]; R["caza_polillas"] = [g(alas(1.2, f), 1.2, -15) for f in (34, 30)]
    # Manoteo: dedos que tamborilean y rasguñan
    def dedos(n, p):
        x = np.zeros((int((n * p + 0.5) * SR), 1), np.float32)
        for i in range(n): pone(x, L.banda(L.tono(K("impact_soft_medium", i % 5), 1.1), 90, 2200)[: int(0.12 * SR)], i * p + rng.uniform(0, 0.02), rng.uniform(0.5, 1))
        return pone(x, forma(L.banda(ruido(0.35), 500, 2400) * tiembla(int(0.35 * SR), 46, 0.9), (0, 0), (0.5, 1), (1, 0)), n * p, 0.3)
    R["voz_manoteo"] = [g(dedos(n, p), 1.3, -17, 0.1) for n, p in ((4, 0.11), (5, 0.13), (4, 0.09))]; R["caza_manoteo"] = [g(dedos(9, 0.06), 1, -14, 0.1), g(dedos(11, 0.05), 1, -14, 0.1)]
    return R


# ---------------- música del peligro: tres capas del mismo largo que suenan juntas. El motivo es el "ta-tán" de las ruedas del metro en las juntas del riel ----------------
BPM = 84; T4 = 60 / BPM; COMPASES = 8; LARGO = T4 * 4 * COMPASES


def sala(a, s=2.6, corte=1800):   # cola larga y oscura, que da la vuelta al loop
    h = L.banda(ruido(s), 60, corte)[:, 0] * np.exp(-seg(s) * 5 / s); n = len(a); H = np.zeros(n); H[: min(n, len(h))] = h[:n]
    y = np.fft.irfft(np.fft.rfft(a[:, 0]) * np.fft.rfft(H), n); return (y / (np.abs(y).max() + 1e-9) * np.abs(a).max())[:, None].astype(np.float32)


def musica():
    n = int(LARGO * SR); t = np.arange(n) / SR; cero = lambda: np.zeros((n, 1), np.float32); entero = lambda f: round(f * LARGO) / LARGO   # frecuencias que cierran justo en el loop
    ola = lambda c, d=0: 0.5 - 0.5 * np.cos(2 * np.pi * (c * t / LARGO + d)); RE = 36.71
    def cuerda(f, d, h=9): return sum(np.sin(2 * np.pi * entero(f * q * k) * t + rng.uniform(0, 6)) / k ** 1.25 for k in range(1, h) for q in (1, 1 + d, 1 - d))
    # 1. acecho: bajo quieto, una segunda menor que asoma y se va, fierro lejano
    a = (cuerda(RE, 0.004, 14) * 0.2 + cuerda(RE * 2, 0.003, 9) * 0.5 * (0.55 + 0.45 * ola(2)) + cuerda(RE * 3, 0.003, 7) * 0.36 * ola(1) + cuerda(RE * 4 * 1.0595, 0.003, 5) * 0.3 * ola(2, 0.5) ** 2)[:, None].astype(np.float32); a /= np.abs(a).max()
    m = cero()
    for k, (c, r) in enumerate(((1.5, 0.3), (4.25, 0.22), (6.5, 0.36))): pone(m, L.banda(L.tono(K("impact_metal_heavy", k), r), 60, 900), c * 4 * T4, 0.8, True)
    acecho = L.banda(a * 0.7 + sala(m, 4, 1100) * 0.5, 30, 1500)
    # 2. pulso: el riel. Dos golpes por eje, un bajo que insiste
    p, r = cero(), cero(); eje = L.banda(L.tono(K("impact_metal_medium", 1), 0.33), 60, 700)[: int(0.35 * SR)]
    for c in range(COMPASES):
        for q in range(4):
            x = (c * 4 + q) * T4; pone(p, L.golpe(98, 52, 0.26), x, 0.8 if q in (0, 2) else 0.55, True); pone(p, L.golpe(98, 52, 0.2), x + T4 * 0.25, 0.75 if q in (0, 2) else 0.3, True)
            if q in (0, 2): pone(r, eje, x, 0.5, True); pone(r, eje, x + T4 * 0.25, 0.36, True)
        for e in range(8):
            f = RE * 2 * (1.0595 if e in (3, 6) else 1.1892 if c % 4 == 3 and e > 5 else 1); s = seg(T4 * 0.46); y = sum(np.sin(2 * np.pi * f * k * s) / k for k in range(1, 9)) * np.exp(-s * 6)
            pone(p, L.banda(y[:, None].astype(np.float32), 60, 900), (c * 4 + e * 0.5) * T4, 0.62 + 0.12 * (e % 4 == 0), True)
    pulso = p + r * 1.1 + sala(r) * 0.35
    # 3. choque: tambores graves, fierro en contratiempo y un bajo raspado
    d, f = cero(), cero(); tam = lambda i, r: L.suma((L.banda(L.tono(K("impact_soft_heavy", i % 5), r), 60, 1800), 1), (L.golpe(118, 54, 0.36), 0.7))
    for c in range(COMPASES):
        for i, (q, v) in enumerate(((0, 1), (0.75, 0.6), (1.5, 0.85), (2.25, 0.55), (2.5, 0.8), (3.25, 0.5), (3.5, 0.65)) + (((3.75, 0.8),) if c % 2 else ())): pone(d, tam(i + c, 0.55 if q in (0, 1.5, 2.5) else 0.75), (c * 4 + q) * T4, v, True)
        for q in (1, 3): pone(f, L.banda(L.tono(K("impact_plate_heavy", (c + q) % 5), 0.5), 120, 2000)[: int(0.6 * SR)], (c * 4 + q) * T4, 0.6, True)
        for q, k in ((0, 1), (1.5, 1), (2.5, 1.0595), (3.5, 1.1892 if c % 4 == 3 else 1)):
            s = seg(T4 * 0.8); y = np.tanh(3 * sum(np.sin(2 * np.pi * RE * k * h * s * u) / h for h in range(1, 12) for u in (1, 1.006))) * np.exp(-s * 3); pone(f, L.banda(y[:, None].astype(np.float32), 55, 1300), (c * 4 + q) * T4, 0.7, True)
    choque = d + f * 0.8 + sala(d + f, 1.6) * 0.25
    return {k: [S.nivela(v, db)] for k, v, db in (("mus_acecho", acecho, -17), ("mus_pulso", pulso, -15), ("mus_choque", choque, -14))}


if __name__ == "__main__":
    S.SAL = SAL; f = os.path.join(SAL, "lista.json"); T = json.load(open(f)); que = sys.argv[2:] or ["pasos", "voces", "musica"]
    for q in que:
        for k, a in {"pasos": pasos, "voces": voces, "musica": musica}[q]().items(): print("%s: %d · %.1f s" % S.escribe((k, a, 64 if q == "pasos" else 48 if q == "voces" else 72))); T[k] = len(a)
    json.dump(T, open(f, "w"), indent=0)
