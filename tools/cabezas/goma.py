# La goma de la máscara de las vocaciones venía sin su clase de material (salía como piel) y su aro de adentro asomaba en triángulos claros a los lados de la nariz: se empareja el tono y se le pone la clase «liso».
# Uso, una vez por persona: python tools/cabezas/goma.py vecina trabajador elisa; después node tools/empaquetar-trajes.js p_vecina. y así de a uno. Necesita numpy, scipy y pillow.
import io, json, os, struct, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from franjas import raster
from gorro_borde import DIR, lee, coo_matrix, connected_components
LISO, ASPERO = 102, 215 # azul y verde de la textura de aspereza, como en las demás máscaras


def goma(quien):
    f = os.path.join(DIR, 'p_%s.glb' % quien); d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = bytearray(d[28 + n:]); p = j['meshes'][0]['primitives'][0]
    P = lee(j, b, p['attributes']['POSITION']).astype(float); U = lee(j, b, p['attributes']['TEXCOORD_0']).astype(float); I = lee(j, b, p['indices']).reshape(-1, 3).astype(int); ac = j['accessors'][p['attributes']['POSITION']]; mi, ma = np.array(ac['min']), np.array(ac['max'])
    if P.max() <= 1.01: P = mi + P * (ma - mi) # vienen de 0 a 1 en cada eje
    ll = {}; r = np.array([ll.setdefault(tuple(q), i) for i, q in enumerate(np.round(P * 1e4).astype(int))]); T = r[I]; e = np.concatenate([T[:, :2], T[:, 1:]]); ct = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(P), len(P))), directed=False)[1][T[:, 0]]
    h = [h for h in (np.flatnonzero(ct == k) for k in np.unique(ct)) if len(h) in (400, 264) and 1.25 < P[I[h]][..., 1].mean() < 1.5 and P[I[h]][..., 2].min() < -.095]
    if len(h) != 2: print(quien, 'sin goma', [len(x) for x in h]); return
    h = np.concatenate(h) # la goma y el aro de adentro, más claro, que la atravesaba junto a la nariz
    for k in (0, 2): # color · aspereza y clase
        v = j['bufferViews'][j['images'][k]['bufferView']]; o = v.get('byteOffset', 0); A = np.asarray(Image.open(io.BytesIO(bytes(b[o:o + v['byteLength']]))).convert('RGB')).astype(float); H, W = A.shape[:2]; M, _ = raster(U, I[h], np.zeros((len(h), 3)), H, W)
        if k == 0:
            su = nd.gaussian_filter(np.where(M, A.mean(2), 0), 7) / np.maximum(nd.gaussian_filter(M.astype(float), 7), 1e-3); m = np.median(A[M], 0); fino = np.clip(A.mean(2) - su, -4, 4)
            R = m * (1 + .22 * np.tanh((su - m.mean()) / m.mean()))[..., None] + fino[..., None]
        else: R = A.copy(); R[..., 1] = np.maximum(A[..., 1], ASPERO); R[..., 2] = LISO
        w = io.BytesIO(); Image.fromarray(np.clip(np.where(M[..., None], R, A), 0, 255).astype(np.uint8)).save(w, 'WEBP', quality=94, method=6, lossless=k == 2); w = w.getvalue(); print(quien, k, H, 'imagen', v['byteLength'], len(w))
        while len(b) % 4: b.append(0) # la imagen va al final del búfer: nada más cambia de lugar
        v['byteOffset'] = len(b); v['byteLength'] = len(w); b += w; j['images'][k]['mimeType'] = 'image/webp'
    while len(b) % 4: b.append(0)
    j['buffers'][0]['byteLength'] = len(b); J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(b)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(b), b'BIN\0') + bytes(b))


if __name__ == '__main__':
    for quien in sys.argv[1:]: goma(quien)
