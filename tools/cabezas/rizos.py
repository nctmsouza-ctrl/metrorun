# El casquete de afro01 traía ruido parejo y de cerca era una mancha negra: se le pintan rizos con luz y sombra. En las láminas del contorno se pinta solo la base tupida; los rizos sueltos quedan como estaban.
# Uso, después de pelos.py afro01: python tools/cabezas/rizos.py. Necesita numpy, scipy y pillow.
import base64, io, json, os, re
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'modelos', 'trajes', 'corte_afro01.js')
BASE = (0.60, 0.80, 0.90)  # hasta el primero llegan los casquetes; entre los otros dos los rizos sueltos pasan a base tupida
BORDE = 0.0           # altura (m) desde la punta de más abajo hasta donde se conservan las láminas del contorno
RADIO = (4.0, 8.5)   # de cada rizo, en puntos de la foto (1 punto: 0,75 mm)
N = 17000

t = open(F).read(); i = t.rindex('","') + 3; f = t.rindex('"')
A = np.asarray(Image.open(io.BytesIO(base64.b64decode(t[i:f]))).convert('RGBA')).astype(np.float32) / 255; L = A.shape[0]; H = L
r = np.random.default_rng(11); S = 3; im = Image.new('L', (L * S, H * S), 40); d = ImageDraw.Draw(im)
grupo = nd.gaussian_filter(r.normal(0, 1, (H, L)), 9); grupo /= grupo.std()  # mechones: unos rizos quedan hundidos y otros salen
C = np.stack([r.uniform(0, L, N), r.uniform(0, H, N)], 1); g = grupo[C[:, 1].astype(int), C[:, 0].astype(int)]
for k in np.argsort(g + r.normal(0, .5, N)):  # de los hundidos a los de encima
    (x, y), R = C[k], r.uniform(*RADIO); a0 = r.uniform(0, 6.28); v = r.uniform(1.3, 2.4); s = r.choice((-1, 1)); e = r.uniform(.55, 1); gi = r.uniform(0, 3.14)
    w = np.linspace(0, v * 6.28, int(v * 14)); q = R * (1 - .55 * w / w[-1]); X = np.cos(a0 + s * w) * q; Y = np.sin(a0 + s * w) * q * e
    P = np.stack([x + X * np.cos(gi) - Y * np.sin(gi), y + X * np.sin(gi) + Y * np.cos(gi)], 1); b = np.clip(.80 + .24 * g[k] + r.normal(0, .06), .2, 1)
    d.line([tuple(p) for p in P * S], fill=10, width=8)  # la sombra que lo separa del de abajo
    for j in range(len(P) - 1): d.line([tuple(P[j] * S), tuple(P[j + 1] * S)], fill=int(255 * np.clip(b * (1 + .55 * np.sin(j * .45 + a0)), .06, 1)), width=4)
n = np.asarray(im.resize((L, H), Image.LANCZOS)).astype(np.float32) / 255
y = np.arange(L)[:, None, None] / L; k = np.where(y < BASE[0], 1, np.clip((y - BASE[1]) / (BASE[2] - BASE[1]), 0, 1)); A = A.copy(); A[..., :3] = np.where(A[..., 3:] > .02, n[..., None] * k + A[..., :3] * (1 - k), .4)
# las láminas del contorno salen hacia afuera: bajo un gorro quedaban aplastadas encima de los rizos, lisas y negras. Solo quedan las de más abajo, que hacen el borde
m = re.search(r'CORTE\("afro01",(\{.*?\}),"', t); K = json.loads(m[1]); bi = base64.b64decode(t[m.end():i - 3]); lee = lambda k, n, q: np.frombuffer(bi, q, n, K[k])
uv = lee('uv', K['nv'] * 2, np.uint16).reshape(-1, 2) / 65535; z = lee('f', K['n'] * 3, np.int16).reshape(-1, 3)[lee('vp', K['nv'], np.uint16), 2] / 5e4
I = lee('I', K['ni'], np.uint16).reshape(-1, 3); saca = ((1 - uv[I, 1]).mean(1) > BASE[0]) & (z[I].mean(1) > z.min() + BORDE); tup = int((~saca[:K['tup']]).sum())
bi = bytearray(bi); J = I[~saca].ravel(); bi[K['I']:K['I'] + J.nbytes] = J.tobytes(); print('láminas fuera:', int(saca.sum()))
t2 = t[:m.start(1)] + json.dumps(dict(K, ni=len(J), tup=tup), separators=(',', ':')) + ',"' + base64.b64encode(bytes(bi)).decode() + '","'
w = io.BytesIO(); Image.fromarray(np.uint8(np.clip(A, 0, 1) * 255), 'RGBA').save(w, 'WEBP', quality=72, alpha_quality=80, exact=True)
open(F, 'w').write(t2 + base64.b64encode(w.getvalue()).decode() + t[f:]); print(len(t) // 1024, 'KB antes', (i + len(w.getvalue()) * 4 // 3) // 1024, 'KB ahora')
