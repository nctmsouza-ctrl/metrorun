# El borde de abajo de los gorros de lana quedó horneado en negro (sombra y pelo de la cabeza vieja) y se veía como una línea dentada en la frente:
# lo repinta con la lana de al lado. Uso, una vez por persona: python tools/cabezas/gorro_borde.py boris tito …; después npm run trajes p_boris, y así de a uno.
# Con jockey: gladys:atras, que repinta solo la mitad de atrás (manchas del pelo viejo) y no toca la visera.
# Con pañuelo: rosalba:panuelo, que repinta con su tela lo que quedó negro (el revés y el canto, que al subirlo a la nariz asoman).
# Con claro: nelson:claro, para lana casi blanca que se quema a la luz: la baja a un blanco sucio y aplasta los filos blancos del doblez.
# Con todo: manchas oscuras en cualquier parte de la copa. Con ala: yulimar:ala, además las blancas y las descoloridas (el roce horneado del canto). Con marco: daniela:marco, las del marco claro de las antiparras.
# Con capucha: vecina:capucha, las manchas negras de los pliegues viejos (la capucha se alisa en cortes.js y quedaban pintadas donde ya no hay pliegue).
# Necesita numpy, scipy y pillow. (El de Nacho se arregló con una versión anterior, que buscaba el amarillo.)
import io, json, os, struct, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

TIPO = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
LARGO = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
OSCURO = 0.62   # parte del brillo típico del gorro bajo la que un punto se repinta
CLARO = 128     # brillo típico (0 a 255) al que baja la lana clara
BAJO = 0.955    # solo de esta altura para abajo (0 a 1 en la persona): los pliegues de arriba quedan
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'modelos', 'trajes')


def lee(j, b, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = TIPO[a['componentType']]; k = LARGO[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride') or np.dtype(t).itemsize * k
    q = np.stack([np.frombuffer(b, t, k, o + s * n) for n in range(a['count'])]) if k > 1 else np.frombuffer(b, t, a['count'], o)
    return q / float(np.iinfo(t).max) if a.get('normalized') else q


def pinta(quien):
    quien, atras = (quien.split(':') + [''])[:2]; pano = atras == 'panuelo'; claro = atras == 'claro'; ala = atras == 'ala'; capu = atras == 'capucha'; todo = atras == 'todo' or ala; marco = atras == 'marco'; atras = atras == 'atras'; bajo = 0.972 if atras else BAJO
    f = os.path.join(DIR, 'p_%s.glb' % quien); d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + n]); b = bytearray(d[28 + n:]); p = j['meshes'][0]['primitives'][0]
    P = lee(j, b, p['attributes']['POSITION']); U = lee(j, b, p['attributes']['TEXCOORD_0']); I = lee(j, b, p['indices']).reshape(-1, 3).astype(int)
    P = (P - P.min(0)) / (P.max(0) - P.min(0))
    # piezas sueltas de la malla: la copa es la de más arriba (sin contar el botón ni el pelo, que baja más); el doblez, las que la rodean a la altura de su borde
    llave = {}; r = np.array([llave.setdefault(tuple(q), i) for i, q in enumerate(np.round(P * 2e4).astype(int))]); T = r[I]; e = np.concatenate([T[:, :2], T[:, 1:]])
    c = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(P), len(P))), directed=False)[1]; ct = c[T[:, 0]]
    if marco: # el aro de las antiparras: rodea los ojos por delante
        n = [k for k in np.unique(ct) if (ct == k).sum() == 440]; gorro = np.isin(ct, n); assert gorro.any(), quien; Q = P[I[gorro]].reshape(-1, 3); a, z = Q.min(0), Q.max(0); copa = None
    elif pano: # la pieza ancha que rodea el cuello y llega a la nariz
        gorro = np.isin(ct, [k for k in np.unique(ct) if (ct == k).sum() == 896 and np.ptp(P[I[ct == k], 0]) > .3 and .86 < P[I[ct == k], 1].max() < .92]); assert gorro.any(), quien; Q = P[I[gorro]].reshape(-1, 3); a, z = Q.min(0), Q.max(0); copa = None
    elif capu: # la pieza grande que envuelve la cabeza y baja al cuello
        q = [k for k in np.unique(ct) if 900 < (ct == k).sum() < 1800 and P[I[ct == k], 1].max() > .97 and P[I[ct == k], 1].min() < .85]; assert len(q) == 1, (quien, q); gorro = ct == q[0]; Q = P[I[gorro]].reshape(-1, 3); a, z = Q.min(0), Q.max(0); copa = None
    else: copa = max((k for k in np.unique(ct) if (ct == k).sum() > 300 and P[I[ct == k], 1].max() > .985), key=lambda k: P[I[ct == k], 1].min())
    if copa is not None: Q = P[I[ct == copa]].reshape(-1, 3); a, z = Q.min(0), Q.max(0); gorro = ct == copa
    for k in np.unique(ct):
        h = ct == k; q = P[I[h]].reshape(-1, 3); m, x = q.min(0), q.max(0)
        if copa is not None and k != copa and h.sum() > 300 and abs(m[1] - a[1]) < 0.01 and x[1] < a[1] + 0.05 and x[0] - m[0] > (z[0] - a[0]) * 0.95: gorro |= h
    v = j['bufferViews'][j['images'][0]['bufferView']]; o = v.get('byteOffset', 0)
    A = np.asarray(Image.open(io.BytesIO(bytes(b[o:o + v['byteLength']]))).convert('RGB')).astype(float); H, W = A.shape[:2]
    M = np.zeros((H, W), bool); Y = np.ones((H, W)); G = np.ones((H, W), bool)
    medio = (a[2] + z[2]) / 2 # la cara mira hacia el lado de z menor
    for t in I[gorro]:
        q = U[t] * [W, H]; x0, y0 = np.floor(q.min(0)).astype(int); x1, y1 = np.ceil(q.max(0)).astype(int)
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); D = (q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (q[1, 1] - q[0, 1])
        if abs(D) < 1e-9: continue
        w1 = ((gx + .5 - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (gy + .5 - q[0, 1])) / D
        w2 = ((q[1, 0] - q[0, 0]) * (gy + .5 - q[0, 1]) - (gx + .5 - q[0, 0]) * (q[1, 1] - q[0, 1])) / D
        m = (w1 >= -.02) & (w2 >= -.02) & (w1 + w2 <= 1.02) & (gx >= 0) & (gy >= 0) & (gx < W) & (gy < H)
        M[gy[m], gx[m]] = True; Y[gy[m], gx[m]] = (P[t[0], 1] * (1 - w1 - w2) + P[t[1], 1] * w1 + P[t[2], 1] * w2)[m]
        if atras: G[gy[m], gx[m]] = P[t, 2].mean() > medio
    luz = A.mean(2)
    if pano: tipica = np.percentile(luz[M], 88); mal = M & (luz < tipica * .5)
    elif todo or marco: tipica = np.percentile(luz[M], 60); mal = M & (luz < tipica * .72)
    if capu: tipica = np.percentile(luz[M], 60); mal = M & (nd.gaussian_filter(luz * M, 2) / np.maximum(nd.gaussian_filter(M.astype(float), 2), .05) < tipica * .8)
    if ala: # el azul se mide contra el rojo: lo gastado es más gris que la tela
        tinte = nd.gaussian_filter(A[..., 2], 2) / np.maximum(nd.gaussian_filter(A[..., 0], 2), 1); suave = nd.gaussian_filter(luz * M, 3) / np.maximum(nd.gaussian_filter(M.astype(float), 3), .05)
        t = np.median(tinte[M]); l = np.median(suave[M])
        mal |= M & ((suave > l * 1.18) | (luz > l * 1.35) | ((tinte < 1 + (t - 1) * .7) if t > 1.05 else False))
    if not (pano or todo or marco or capu): tipica = np.median(luz[M & (Y > bajo)]); mal = M & G & (Y < bajo) & (luz < tipica * (.7 if atras else OSCURO))
    bien = M & (luz > tipica * (.7 if pano else .85 if todo or marco or capu else .8))
    if ala: bien &= ~nd.binary_dilation(mal, iterations=2)
    R = np.zeros_like(A); hay = np.zeros((H, W))
    for s in (3, 8, 24): # primero la lana más cercana
        w = nd.gaussian_filter(bien.astype(float), s); g = np.clip(w * 20, 0, 1) * (1 - hay); hay += g
        R += np.stack([nd.gaussian_filter(A[..., k] * bien, s) for k in range(3)], 2) / np.maximum(w, 1e-6)[..., None] * g[..., None]
    R += (1 - hay)[..., None] * A[bien].mean(0)
    grano = np.random.default_rng(7).normal(0, 1, (H, W)); R *= 1 + 0.10 * nd.gaussian_filter(grano, 0.7)[..., None] / 0.4
    k = nd.gaussian_filter(nd.binary_dilation(mal, iterations=1).astype(float), 0.8); S = A * (1 - k[..., None]) + R * k[..., None]
    if claro:
        med = np.median(luz[M]); l = np.maximum(luz, 1); tope = med * 1.12 # sobre el tope el brillo sube solo un cuarto
        S = A * np.where(l > tope, (tope + (l - tope) * .25) / l, 1)[..., None] * min(1, CLARO / med)
    S = np.where(nd.binary_dilation(M, iterations=3)[..., None], S, A)
    w = io.BytesIO(); Image.fromarray(np.clip(S, 0, 255).astype(np.uint8)).save(w, 'WEBP', quality=94, method=6); w = w.getvalue()
    print(quien, 'triángulos', gorro.sum(), 'puntos', M.sum(), 'repintados', mal.sum(), 'imagen', v['byteLength'], len(w))
    while len(b) % 4: b.append(0) # la imagen va al final del búfer: nada más cambia de lugar
    v['byteOffset'] = len(b); v['byteLength'] = len(w); b += w
    while len(b) % 4: b.append(0)
    j['buffers'][0]['byteLength'] = len(b); J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
    open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(b)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(b), b'BIN\0') + bytes(b))


if __name__ == '__main__':
    for quien in sys.argv[1:]: pinta(quien)
