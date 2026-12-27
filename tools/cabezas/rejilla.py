# De qué punto de su textura sacan el negro del fondo y el color de la rejilla los filtros de las máscaras: en la tapa pintada de cada filtro busca el negro más parejo y un punto liso del color del aro.
# Los que no tienen negro son de paño (llevan un 1 al final) y quedan sin rejilla. Escribe js/juego/rejilla.js. Se corre otra vez si se rehornea una persona: python tools/cabezas/rejilla.py. Necesita numpy, scipy y pillow.
import glob, io, json, os, struct
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from gorro_borde import DIR, lee, coo_matrix, connected_components

S = {}; V = {}
for f in sorted(glob.glob(os.path.join(DIR, 'p_*.glb'))):
    d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]; p = j['meshes'][0]['primitives'][0]
    P = lee(j, b, p['attributes']['POSITION']).astype(float); U = lee(j, b, p['attributes']['TEXCOORD_0']).astype(float); I = lee(j, b, p['indices']).reshape(-1, 3).astype(int)
    P = (P - P.min(0)) / np.ptp(P, 0) * [1, 1, 1]
    ll = {}; r = np.array([ll.setdefault(tuple(q), i) for i, q in enumerate(np.round(P * 2e4).astype(int))]); T = r[I]; e = np.concatenate([T[:, :2], T[:, 1:]])
    ct = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(P), len(P))), directed=False)[1][T[:, 0]]
    m = j['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']; bv = j['bufferViews'][j['images'][next(iter(j['textures'][m].get('extensions', {}).values()), j['textures'][m])['source']]['bufferView']]
    A = np.asarray(Image.open(io.BytesIO(b[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')).astype(float); G = A.mean(2); H, W = G.shape
    t = j['textures'][j['materials'][p['material']]['pbrMetallicRoughness']['metallicRoughnessTexture']['index']]; bv = j['bufferViews'][j['images'][next(iter(t.get('extensions', {}).values()), t)['source']]['bufferView']]
    R = np.asarray(Image.open(io.BytesIO(b[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')).astype(int); R = nd.maximum_filter(np.maximum(abs(R[:, :, 2] - 102) - 7, 0), 5); h2, w2 = R.shape # el azul dice qué material es (gente-trama.js): cerca de 102 es liso; los demás llevan trama
    t = j['textures'][j['materials'][p['material']]['normalTexture']['index']]; bv = j['bufferViews'][j['images'][next(iter(t.get('extensions', {}).values()), t)['source']]['bufferView']]
    N = Image.open(io.BytesIO(b[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB').resize((w2, h2), Image.BILINEAR); N = abs(np.asarray(N).astype(int)[:, :, :2] - 128).max(2) # y sin relieve: con un solo punto el relieve no sabe para dónde mira y sale grano
    R = R + nd.maximum_filter(np.maximum(N - 3, 0), 3)
    lo = nd.uniform_filter(G, 3); di = nd.maximum_filter(G, 3) - nd.minimum_filter(G, 3)
    for k in np.unique(ct):
        h = np.flatnonzero(ct == k); q = P[I[h]].reshape(-1, 3)
        if len(np.unique(I[h])) in range(40, 52) and abs(q[:, 0].mean() - .5) < .02 and .83 < q[:, 1].mean() < .89 and q[:, 2].mean() < .3 and np.ptp(q[:, 1]) < .03: # la válvula del medio: su gris liso y el negro de sus ranuras
            c = [(lambda o: (G[int(o[1] * H) % H, int(o[0] * W) % W], *o, int(R[int(o[1] * h2) % h2, int(o[0] * w2) % w2])))(w @ U[I[x]]) for x in h for w in np.random.default_rng(1).dirichlet([1, 1, 1], 60)]
            me = np.percentile([x[0] for x in c], 65); li = min(x[3] for x in c); a, d = min((x for x in c if x[3] <= li), key=lambda x: abs(x[0] - me)), min(c, key=lambda x: x[0] + min(20, x[3])); V[os.path.basename(f)[2:-4]] = [round(float(x), 5) for x in (*a[1:3], *d[1:3])]; print('valvula', os.path.basename(f), int(a[0]), int(d[0]), a[3])
        if len(h) != 180 or not .80 < q[:, 1].mean() < .90: continue
        # la tapa de adelante es el abanico con el centro más al frente
        t = T[h]; c = [x for x in np.unique(t) if (t == x).sum() == 18]
        c = [x for x in c if np.ptp(P[t[(t == x).any(1)]].reshape(-1, 3), 0).max() > 0]
        if not c: continue
        fi = min(c, key=lambda x: P[x, 2]); g = h[(T[h] == fi).any(1)]; ne = []; cl = []
        for x in g:
            u = U[I[x]]; i = int(np.flatnonzero(T[x] == fi)[0]); a, y, z = u[i], u[(i + 1) % 3], u[(i + 2) % 3]
            for s in np.linspace(.3, .97, 24):
                for w in np.linspace(.1, .9, 7):
                    o = a + s * (y * (1 - w) + z * w - a); X, Y = int(o[0] * W) % W, int(o[1] * H) % H
                    if s < .8: ne.append((lo[Y, X] + di[Y, X] * .5 + min(12, R[int(o[1] * h2) % h2, int(o[0] * w2) % w2] * .4), *o))
                    if s > .9: cl.append((lo[Y, X], *o, int(R[int(o[1] * h2) % h2, int(o[0] * w2) % w2])))
        bo = set(T[g].ravel()) - {fi} # y el bisel que sigue a la tapa
        for x in h:
            if fi in T[x] or not bo & set(T[x]): continue
            for w in np.random.default_rng(1).dirichlet([1, 1, 1], 60): o = w @ U[I[x]]; X, Y = int(o[0] * W) % W, int(o[1] * H) % H; cl.append((lo[Y, X], *o, int(R[int(o[1] * h2) % h2, int(o[0] * w2) % w2])))
        # el aro: de los puntos lisos, el del color más común
        me = np.median([q[0] for q in cl]); as_ = min(q[3] for q in cl); q = min((q for q in cl if q[3] <= as_), key=lambda q: abs(q[0] - me)); o = min(ne)
        S.setdefault(os.path.basename(f)[2:-4], [round(float(x), 5) for x in (*o[1:], *q[1:3])] + [int(o[0]), int(q[0]), q[3]])
        if min(ne)[0] > 60: m2 = sorted(ne)[len(ne) // 2]; S[os.path.basename(f)[2:-4]][:2] = [round(float(x), 5) for x in m2[1:]] # de paño: el color del medio
for k, v in S.items(): print(k, v)
open(os.path.join(DIR, '..', '..', 'js', 'juego', 'rejilla.js'), 'w').write('"use strict";\n/* hecho por tools/cabezas/rejilla.py: de qué punto de su textura sacan el negro del fondo y el color de la rejilla los filtros de cada máscara */\nconst REJILLA_UV=' + json.dumps({k: v[:4] + ([1] if v[4] > 60 else []) for k, v in S.items()}, separators=(',', ':')) + ',\n  VALVULA_UV=' + json.dumps(V, separators=(',', ':')) + ';\n')
