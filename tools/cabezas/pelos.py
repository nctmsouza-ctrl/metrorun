# Metrorunners · tools/cabezas/pelos.py — los cortes de pelo de la gente: láminas con foto de hebras de MakeHuman (CC0; tools/blender/base/LICENCIA.txt), calzadas en la cabeza de arma.py.
# Uso: python3 tools/cabezas/pelos.py <carpeta makehuman/data> <carpeta data/hair con los pelos oficiales> [corte ...]   ->  modelos/trajes/corte_<nombre>.js (los lee js/juego/cortes.js)
# Solo lee texto e imágenes. La foto queda en gris (el color lo pone cada persona) y con su transparencia.
import sys, os, io, json, base64
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import arma as A

DIR = sys.argv[2]; CORTES = sys.argv[3:] or sorted(os.listdir(DIR)); LADO = 1024; ABIERTOS = ("short02",); SUAVE = {"afro01": 0.09}
piel = np.array(sorted({A.vp[i] for i, t in enumerate(A.vt) if t == 0}))
for n in CORTES:
    ref, esc, fin = [], {}, False
    for l in open(os.path.join(DIR, n, n + ".mhclo"), errors="replace"):
        p = l.split()
        if not p or p[0].startswith("#"): continue
        if p[0] in ("x_scale", "y_scale", "z_scale"): esc["xyz".index(p[0][0])] = (int(p[1]), int(p[2]), float(p[3]))
        elif p[0] == "verts": fin = True
        elif fin and p[0].isdigit() and "-" not in p: ref.append([int(p[0])] * 3 + [1, 0, 0, 0, 0, 0] if len(p) == 1 else [int(q) for q in p[:3]] + [float(q) for q in p[3:9]])
        elif fin and p[0] == "delete_verts": break
    ref = np.array(ref); ib = ref[:, :3].astype(int); T, F = [], []
    for l in open(os.path.join(DIR, n, n + ".obj"), errors="replace"):
        p = l.split()
        if not p: continue
        if p[0] == "vt": T.append([float(q) for q in p[1:3]])
        elif p[0] == "f": F.append([tuple(int(q) - 1 for q in x.split("/")[:2]) for x in p[1:]])
    P = {}
    for k, sx in (("f", "female"), ("m", "male")):
        U = A.V + A.tgt("macrodetails/caucasian-%s-young" % sx); e = np.array([abs(U[esc[c][0]][c] - U[esc[c][1]][c]) / esc[c][2] for c in range(3)])
        q = (U[ib] * ref[:, 3:6, None]).sum(1) + ref[:, 6:9] * e; P[k] = A.M[k](A.conv(q), cuello=False)
    # la coronilla de algunos viene abierta: el borde del hueco se junta en un punto
    from collections import Counter
    e = Counter(tuple(sorted((f[j][0], f[(j + 1) % len(f)][0]))) for f in F for j in range(len(f))); q = (P["f"] + P["m"]) / 2; r = [v for k, c in e.items() if c == 1 for v in k if q[v][2] > 1.58 and abs(q[v][0]) < 0.03]
    if n in ABIERTOS and r:
        r = sorted(set(r)); print(n, "coronilla", len(r), np.ptp(q[r], 0).round(3))
        for k in P: P[k][r] = P[k][r].mean(0)
    ve, vp, vu, I = {}, [], [], []
    for f in F:
        q = []
        for v in f:
            if v not in ve: ve[v] = len(vp); vp.append(v[0]); vu.append(T[v[1]])
            q.append(ve[v])
        for j in range(1, len(q) - 1): I += [q[0], q[j], q[j + 1]]
    # de qué puntos de la piel cuelga cada uno: los cuatro más cercanos
    C = (A.S["f"][piel] + A.S["m"][piel]) / 2; m = (P["f"] + P["m"]) / 2; d = np.linalg.norm(m[:, None] - C[None], axis=2); c = np.argsort(d, 1)[:, :4]; w = 1 / (np.take_along_axis(d, c, 1) + 0.004) ** 2; w /= w.sum(1)[:, None]
    # la foto: brillo de cada hebra sobre el de su alrededor, para que tome cualquier color
    im = Image.open(os.path.join(DIR, n, [f for f in os.listdir(os.path.join(DIR, n)) if f.endswith("_diffuse.png")][0])).convert("RGBA").resize((LADO, LADO), Image.LANCZOS); a = np.asarray(im).astype(np.float32) / 255
    al = a[..., 3]; g = np.sqrt((a[..., :3] * (.35, .5, .15)).sum(2)); bl = lambda x, r: np.asarray(Image.fromarray(np.uint8(np.clip(x, 0, 1) * 255)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
    med = (g * al).sum() / al.sum(); cer = bl(g * al, 40) / np.maximum(bl(al, 40), 0.02); h = g / np.maximum(cer, 0.04) ; s = np.sqrt((((h - 1) ** 2) * al).sum() / al.sum()); h = 0.55 + (h - 1) * min(5, SUAVE.get(n, 0.19) / s) + 0.16 * np.clip(cer / med - 1, -1, 1)
    h = np.where(al > 0.02, h, 0.5); o = np.uint8(np.clip(np.stack([h, h, h, al], 2), 0, 1) * 255); b = io.BytesIO(); Image.fromarray(o, "RGBA").save(b, "WEBP", quality=72, alpha_quality=80, exact=True)
    # los triángulos donde la foto es transparente se botan; primero van los tupidos: con esos se calcula el nacimiento del pelo
    J = np.array(I).reshape(-1, 3); u = np.array(vu)[J]; tu = np.mean([al[np.clip(((1 - q[:, 1]) * LADO).astype(int), 0, LADO - 1), np.clip((q[:, 0] * LADO).astype(int), 0, LADO - 1)] for q in [(u * np.array(b)[None, :, None]).sum(1) for b in [(1/3, 1/3, 1/3), (.6, .2, .2), (.2, .6, .2), (.2, .2, .6), (.45, .45, .1), (.1, .45, .45), (.45, .1, .45), (.9, .05, .05), (.05, .9, .05), (.05, .05, .9)]]], 0)
    J, tu = J[tu > 0.02], tu[tu > 0.02]; J = J[np.argsort(tu < 0.8, kind="stable")]; I = J.ravel(); tup = int((tu >= 0.8).sum())
    bb = bytearray()
    def mete(x): q = len(bb); bb.extend(x.tobytes()); bb.extend(b"\0" * (-len(bb) % 4)); return q
    H = dict(tup=tup, n=len(m), nv=len(vp), ni=len(I), f=mete(np.round((P["f"] - A.o) * 5e4).clip(-32767, 32767).astype(np.int16)), m=mete(np.round((P["m"] - A.o) * 5e4).clip(-32767, 32767).astype(np.int16)), vp=mete(np.array(vp, np.uint16)), uv=mete(np.round(np.clip(np.array(vu), 0, 1) * 65535).astype(np.uint16)),
             I=mete(np.array(I, np.uint16)), de=mete(piel[c].astype(np.uint16)), pe=mete(np.round(w * 255).astype(np.uint8)))
    t = '/* Metrorunners · hecho por tools/cabezas/pelos.py; no editar. Pelo de MakeHuman (CC0). */\nCORTE(%s,%s,"%s","%s");\n' % (json.dumps(n), json.dumps(H, separators=(",", ":")), base64.b64encode(bytes(bb)).decode(), base64.b64encode(b.getvalue()).decode())
    open(os.path.join(A.R, "modelos", "trajes", "corte_" + n + ".js"), "w").write(t); print(n, len(vp), "vértices", len(I) // 3, "triángulos", len(t) // 1024, "KB", "contraste", round(float(s), 3), m.min(0).round(3), m.max(0).round(3))
