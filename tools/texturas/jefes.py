# Grano fino de la piel de los jefes -> img/tex/jefes/detalle.webp, que lee js/juego/jefes-piel.js. Hecho por codigo: no usa fotos.
# Tres alturas en una imagen que se repite: R piel (surcos y poros) - G plastico y tela arrugada - B hueso y fierro (picaduras y rayas)
# Uso: python tools/texturas/jefes.py
import numpy as np, os
from PIL import Image
S = 512; R = np.random.default_rng(7); O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'img', 'tex', 'jefes'); os.makedirs(O, exist_ok=True)
fx = np.fft.fftfreq(S)[:, None] * S; fy = np.fft.fftfreq(S)[None] * S
def ruido(f, an=.45, ex=1.0, ey=1.0):
    q = np.hypot(fx * ex, fy * ey); z = np.fft.ifft2(np.fft.fft2(R.standard_normal((S, S))) * np.exp(-((q - f) / (f * an)) ** 2)).real; return z / z.std()
def celdas(n, w=0.0):  # Worley sobre una grilla que se repite: devuelve F1 y F2-F1
    J = R.random((n, n, 2)); y, x = np.mgrid[0:S, 0:S] / S * n; x = x + w * ruido(9); y = y + w * ruido(9); cx, cy = np.floor(x).astype(int), np.floor(y).astype(int); D = []
    for a in (-1, 0, 1):
        for b in (-1, 0, 1): q = J[(cy + a) % n, (cx + b) % n]; D.append(np.hypot(cx + b + q[..., 0] - x, cy + a + q[..., 1] - y))
    D = np.sort(np.array(D), 0); return D[0], D[1] - D[0]
s = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
n01 = lambda h: np.clip((h - np.percentile(h, .5)) / (np.percentile(h, 99.5) - np.percentile(h, .5)), 0, 1)
g, c = celdas(22, .25); p, q = celdas(58, .12); por = s(.24, .06, p) * (ruido(20) > -.1); ruido(16)
cre = lambda f, k, **o: np.clip(1 - np.abs(ruido(f, **o)) * k, 0, 1); arr = cre(5, 1.3) ** 2 + .6 * cre(11, 1.4) ** 2 + .35 * cre(26, 1.5) ** 2 + .05 * ruido(90)
d, _ = celdas(34, .2); ray = sum(s(1.9, 2.6, ruido(60, ex=e, ey=1 / e)) for e in (.06, 14)); hue = .5 * s(.12, .4, d) + .16 * ruido(30) + .1 * ruido(110) - .5 * ray
piel = .3 * ruido(9) + .26 * ruido(24, ex=1.5, ey=.8) + .16 * ruido(55) + .3 * s(0, .55, c) + .12 * s(0, .4, q) - .55 * por   # bultos blandos, arrugas finas y poros: con las celdas marcadas todo parecía cuero partido
Image.fromarray((np.stack([n01(piel), n01(arr), n01(hue)], 2) * 255).astype('uint8')).save(os.path.join(O, 'detalle.webp'), quality=88, method=6)
