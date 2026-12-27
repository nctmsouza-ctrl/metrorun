# El pelo largo y las colas traían una foto casi lisa y de cerca parecían de plástico: se les pintan hebras y mechones siguiendo la dirección del peinado de la propia foto.
# Uso, después de pelos.py y una sola vez por corte: python tools/cabezas/hebras.py long01 ponytail01. Necesita numpy, scipy y pillow.
import base64, io, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'modelos', 'trajes')
# grosor de la hebra en puntos de la foto, cuánto se recorre a cada lado (puntos) y cuánto pesa
CAPAS = ((0.45, 70, .72), (1.2, 90, .48), (4.0, 120, .28))
RECTO = {'long01'}  # la foto de la melena cae derecha: no hace falta buscar la dirección


def direccion(g, al):
    s = nd.gaussian_filter(g * al, 1); x, y = nd.sobel(s, 1), nd.sobel(s, 0); m = nd.binary_erosion(al > .5, iterations=5)
    J = [nd.gaussian_filter(q * m, 16) for q in (x * x, y * y, x * y)]; a = .5 * np.arctan2(2 * J[2], J[0] - J[1]) + np.pi / 2
    return np.cos(a), np.sin(a)


def peina(r, dx, dy, grosor, largo):
    n = nd.gaussian_filter(r.normal(0, 1, dx.shape), grosor); H, W = n.shape; Y, X = np.mgrid[0:H, 0:W].astype(float); s = n.copy(); p = np.ones_like(n)
    for lado in (1, -1):
        x, y = X.copy(), Y.copy(); ux, uy = dx * lado, dy * lado
        for k in range(largo):
            x += ux; y += uy; i, j = np.clip(y, 0, H - 1).astype(int), np.clip(x, 0, W - 1).astype(int); vx, vy = dx[i, j], dy[i, j]; g = np.sign(vx * ux + vy * uy); g[g == 0] = 1; ux, uy = vx * g, vy * g
            w = 1 - k / largo; s += w * nd.map_coordinates(n, (y, x), order=1, mode='nearest'); p += w
    s /= p; return s / s.std()


for corte in sys.argv[1:]:
    f = os.path.join(DIR, 'corte_%s.js' % corte); t = open(f).read(); i = t.rindex('","') + 3; j = t.rindex('"')
    A = np.asarray(Image.open(io.BytesIO(base64.b64decode(t[i:j]))).convert('RGBA')).astype(np.float32) / 255; g, al = A[..., :3].mean(2), A[..., 3]
    dx, dy = (np.zeros_like(g), np.ones_like(g)) if corte in RECTO else direccion(g, al); r = np.random.default_rng(5)
    h = sum(p * peina(r, dx, dy, a, l) for a, l, p in CAPAS); h /= h.std()
    v = np.clip(g * (1 + .27 * np.clip(h, -2.2, 2.4)), .08, 1); B = np.where(al[..., None] > .02, v[..., None], A[..., :3])
    w = io.BytesIO(); Image.fromarray(np.uint8(np.dstack([B, al]) * 255), 'RGBA').save(w, 'WEBP', quality=72, alpha_quality=80, exact=True)
    open(f, 'w').write(t[:i] + base64.b64encode(w.getvalue()).decode() + t[j:]); print(corte, len(t) // 1024, 'KB antes', (i + len(w.getvalue()) * 4 // 3) // 1024, 'KB ahora')
