# Franjas y líneas que venían pintadas a pocos puntos y se veían con dientes: la franja de los cascos, la banda de color de los filtros y la raya de la máscara de goma.
# Las franjas se repintan siguiendo la forma: a cada altura (en el casco) o a cada distancia de la tapa (en el filtro) va el color más común de esa vuelta. La raya de la goma se borra.
# Uso, una vez por persona: python tools/cabezas/franjas.py osvaldo tito …; después node tools/empaquetar-trajes.js p_osvaldo. y así de a uno (~4 s). Necesita numpy, scipy y pillow.
import io, json, os, struct, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from gorro_borde import DIR, lee, coo_matrix, connected_components


def raster(U, I, val, H, W): # el valor de cada vértice, llevado a cada punto de la textura
    M = np.zeros((H, W), bool); V = np.zeros((H, W))
    for t, w3 in zip(I, val):
        q = U[t] * [W, H]; x0, y0 = np.floor(q.min(0)).astype(int); x1, y1 = np.ceil(q.max(0)).astype(int); gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        D = (q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (q[1, 1] - q[0, 1])
        if abs(D) < 1e-9: continue
        a = ((gx + .5 - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (gy + .5 - q[0, 1])) / D; b = ((q[1, 0] - q[0, 0]) * (gy + .5 - q[0, 1]) - (gx + .5 - q[0, 0]) * (q[1, 1] - q[0, 1])) / D
        # tres puntos de margen: lo que toma el borde al achicarse la textura
        lim = 3 / max(1, np.sqrt(abs(D))); m = (a >= -lim) & (b >= -lim) & (a + b <= 1 + lim) & (gx >= 0) & (gy >= 0) & (gx < W) & (gy < H); d = m & ((a >= 0) & (b >= 0) & (a + b <= 1) | ~M[np.clip(gy, 0, H - 1), np.clip(gx, 0, W - 1)])
        V[gy[d], gx[d]] = (w3[0] * (1 - a - b) + w3[1] * a + w3[2] * b)[d]; M[gy[d], gx[d]] = True
    return M, V


def perfil(A, M, V, paso): # el color más común a cada valor de V, y ese perfil llevado de vuelta a cada punto
    k = np.round(V[M] / paso).astype(int); lo = k.min(); n = k.max() - lo + 1; T = np.zeros((n, 3)); hay = np.zeros(n, bool)
    for i in range(n):
        c = A[M][k == lo + i] if (k == lo + i).any() else None
        if c is not None and len(c) > 5: T[i] = np.median(c, 0); hay[i] = True
    ix = np.arange(n); T = np.stack([np.interp(ix, ix[hay], T[hay, c]) for c in range(3)], 1); f = V / paso - lo
    return np.stack([np.interp(f, ix, T[:, c]) for c in range(3)], 2), T, lo


def pinta(quien):
    f = os.path.join(DIR, 'p_%s.glb' % quien); d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = bytearray(d[28 + n:]); p = j['meshes'][0]['primitives'][0]
    P = lee(j, b, p['attributes']['POSITION']).astype(float); U = lee(j, b, p['attributes']['TEXCOORD_0']).astype(float); I = lee(j, b, p['indices']).reshape(-1, 3).astype(int); ac = j['accessors'][p['attributes']['POSITION']]; mi, ma = np.array(ac['min']), np.array(ac['max']); P = mi + P * (ma - mi) # en metros: el archivo las trae de 0 a 1 en cada eje
    ll = {}; r = np.array([ll.setdefault(tuple(q), i) for i, q in enumerate(np.round(P * 1e4).astype(int))]); T = r[I]; e = np.concatenate([T[:, :2], T[:, 1:]]); ct = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(P), len(P))), directed=False)[1][T[:, 0]]
    v = j['bufferViews'][j['images'][0]['bufferView']]; o = v.get('byteOffset', 0); A = np.asarray(Image.open(io.BytesIO(bytes(b[o:o + v['byteLength']]))).convert('RGB')).astype(float); H, W = A.shape[:2]; S = A.copy(); hizo = []; grano = 1 + .05 * nd.gaussian_filter(np.random.default_rng(7).normal(0, 1, (H, W)), .8)[..., None] / .35
    N = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]
    for k in np.unique(ct):
        h = np.flatnonzero(ct == k); q = P[I[h]].reshape(-1, 3); a, z = q.min(0), q.max(0); nv = len(np.unique(I[h]))
        if len(h) == 180 and 1.25 < q[:, 1].mean() < 1.5: # un filtro
            t = T[h]; c = [x for x in np.unique(t) if (t == x).sum() == 18]
            if not c: continue
            fi = min(c, key=lambda x: P[x, 2]); g = h[(T[h] == fi).any(1)]; eje = N[g].mean(0); eje /= np.linalg.norm(eje); la = h[abs(N[h] @ eje) < .5]
            if not len(la): continue
            M, V = raster(U, I[la], P[I[la]] @ eje, H, W); R, _, _ = perfil(A, M, V, .0005); S[M] = (R * grano)[M]; hizo.append('filtro')
        elif len(h) == 400 and 270 <= nv <= 300 and 1.25 < q[:, 1].mean() < 1.5 and a[2] < -.1: # la goma de la máscara
            M, _ = raster(U, I[h], np.zeros((len(h), 3)), H, W); L = A.mean(2); su = lambda X, s, m: nd.gaussian_filter(X * m, s) / np.maximum(nd.gaussian_filter(m.astype(float), s), 1e-3)
            mal = M & (su(L, 1, M) < su(L, 9, M) * .93); mal = nd.binary_dilation(mal, iterations=2) & M; bi = M & ~mal; w = np.clip(nd.gaussian_filter(bi.astype(float), 3) * 8, 0, 1)[..., None]
            R = np.stack([su(A[..., c], 3, bi) for c in range(3)], 2) * w + np.stack([su(A[..., c], 12, bi) for c in range(3)], 2) * (1 - w); m = nd.gaussian_filter(mal.astype(float), 1)[..., None]; S = np.where(M[..., None], A * (1 - m) + R * m, S); hizo.append('goma %d%%' % (100 * mal.sum() / M.sum()))
        elif nv > 300 and z[1] > 1.5 and z[0] - a[0] > .2 and .1 < z[1] - a[1] < .2 and quien in CASCOS: # un casco
            y0, y1 = CASCOS[quien]; ce = P[I[h]].mean(1) - [(a[0] + z[0]) / 2, a[1], (a[2] + z[2]) / 2]; h = h[(N[h] * ce).sum(1) > 0] # solo la cara de afuera: el revés es oscuro
            # cada trozo de la textura por separado: los vecinos son otra parte del casco
            nu = np.unique(I[h]); lu = {}; ru = np.array([lu.setdefault(tuple(q), x) for x, q in enumerate(np.round(U * 1e5).astype(int))]); Tu = ru[I[h]]; eu = np.concatenate([Tu[:, :2], Tu[:, 1:]]); cu = connected_components(coo_matrix((np.ones(len(eu)), (eu[:, 0], eu[:, 1])), shape=(len(P), len(P))), directed=False)[1][Tu[:, 0]]
            for c0 in np.unique(cu):
                M, V = raster(U, I[h[cu == c0]], P[I[h[cu == c0]], 1], H, W); yy, xx = np.nonzero(M)
                if len(yy) < 30: continue
                c1 = np.s_[max(0, yy.min() - 40):yy.max() + 40, max(0, xx.min() - 40):xx.max() + 40]; m0, V0, A0, S0, gr = M[c1], V[c1], A[c1], S[c1], grano[c1]; ix = nd.distance_transform_edt(~m0, return_distances=False, return_indices=True); Vl = V0[tuple(ix)] # afuera del trozo sigue el valor del borde, para que la pendiente no salte
                su = lambda X, s, m: nd.gaussian_filter(X * m, s) / np.maximum(nd.gaussian_filter(m.astype(float), s), 1e-4); g = A0.mean(2); cerca = m0 & (V0 > y0 - .009) & (V0 < y1 + .009)
                gl = nd.gaussian_filter(g[tuple(ix)] if (~m0).any() else g, .8); mal = m0 & (gl - nd.grey_opening(gl, 11) > np.median(g[m0]) * .1); mal = nd.binary_dilation(mal, iterations=2) & m0; bi = m0 & ~mal & ~cerca # las rayas claras sueltas
                if bi.sum() < 20: continue
                F = np.zeros_like(A0); falta = np.ones(m0.shape)
                for s1 in (5, 14, 40): w = np.clip(nd.gaussian_filter(bi.astype(float), s1) * 12, 0, 1) * falta; F += np.stack([su(A0[..., c], s1, bi) for c in range(3)], 2) * w[..., None]; falta -= w
                F += falta[..., None] * np.median(A0[bi], 0); m = nd.gaussian_filter((mal | cerca).astype(float), 1)[..., None]; R = A0 * (1 - m) + F * gr * m
                d = np.maximum(np.hypot(*np.gradient(nd.gaussian_filter(Vl, 1))) * 1.1, .0008); bl = np.clip((Vl - y0) / d + .5, 0, 1) * np.clip((y1 - Vl) / d + .5, 0, 1); R = R * (1 - bl[..., None]) + BLANCO * gr * bl[..., None]
                S[c1] = np.where(m0[..., None], R, S0)
            hizo.append('casco')
    w = io.BytesIO(); Image.fromarray(np.clip(S, 0, 255).astype(np.uint8)).save(w, 'WEBP', quality=94, method=6); w = w.getvalue(); print(quien, H, hizo, 'imagen', v['byteLength'], len(w))
    if not hizo: return
    while len(b) % 4: b.append(0) # la imagen va al final del búfer: nada más cambia de lugar
    v['byteOffset'] = len(b); v['byteLength'] = len(w); b += w
    while len(b) % 4: b.append(0)
    j['buffers'][0]['byteLength'] = len(b); J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(b)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(b), b'BIN\0') + bytes(b))


BLANCO = np.array([196, 198, 200.]) # la cinta reflectante, algo sucia
CASCOS = {'osvaldo': (1.5025, 1.5145), 'wilner': (1.5025, 1.5145), 'segundo': (1.5005, 1.5135)} # con franja: entre qué alturas va, en metros
if __name__ == '__main__':
    for quien in sys.argv[1:]: pinta(quien)
