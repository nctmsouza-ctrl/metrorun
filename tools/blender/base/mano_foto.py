# Metrorunners · tools/blender/base/mano_foto.py — la piel de foto de la mano derecha (MakeHuman, CC0: LICENCIA.txt) -> mano_foto.npz, que usa manos.py.
# Uso (solo si se quiere rehacer; mano_foto.npz ya viene en el repo): python3 mano_foto.py <base.obj> <..._diffuse.png>
# Deja, por cada cara de humano.npz, dónde cae en la foto (uv de sus cuatro esquinas; nan si no es de la mano) y el recorte de la foto.
import sys, os
import numpy as np
from PIL import Image
T, F, g = [], [], None
for ln in open(sys.argv[1], encoding="utf-8", errors="replace"):
    if ln.startswith("vt "): T.append([float(x) for x in ln.split()[1:3]])
    elif ln.startswith("g "): g = ln.split()[1]
    elif ln.startswith("f ") and g == "body": q = [int(t.split("/")[1]) - 1 for t in ln.split()[1:]]; F.append((q + [q[-1]])[:4])
A = os.path.dirname(os.path.abspath(__file__)); D = np.load(os.path.join(A, "humano.npz")); V = D["v_m"]; J = D["j_m"]; nom = list(D["juntas"])
w, e = J[nom.index("r-hand")], J[nom.index("r-elbow")]; a = (w - e) / np.linalg.norm(w - e); c = V[D["caras"]].mean(1) - w
es = (c @ a > 0) & (np.linalg.norm(c, axis=1) < 0.26); F4 = D["caras"]
uv = np.array(T)[np.array(F)]; uv[:, :, 1] = 1 - uv[:, :, 1]
mano = np.zeros(len(F4), bool); mano[np.argmin(np.where(es, np.linalg.norm(V[F4].mean(1) - J[nom.index("r-finger-3-4")], axis=1), 9))] = True
for _ in range(200):                                              # solo lo que está unido a la punta del dedo: el muslo también queda cerca
    p = np.zeros(len(V), bool); p[F4[mano]] = True; q = es & p[F4].any(1)
    if (q == mano).all(): break
    mano = q
y = uv[:, :, 1].mean(1); mano &= y > np.median(y[mano]) - 0.12         # el borde del antebrazo está en otra parte de la foto
lo, hi = uv[mano].min((0, 1)), uv[mano].max((0, 1)); im = Image.open(sys.argv[2]).convert("RGB"); W, H = im.size
lo, hi = np.floor(lo * (W, H)) - 2, np.ceil(hi * (W, H)) + 2; uv = (uv * (W, H) - lo) / (hi - lo); uv[~mano] = np.nan
print("caras", mano.sum(), "recorte", hi - lo); np.savez_compressed(os.path.join(A, "mano_foto.npz"), uv=uv.astype(np.float32), img=np.asarray(im.crop((*map(int, lo), *map(int, hi)))))
