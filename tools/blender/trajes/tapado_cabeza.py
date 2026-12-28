# Metrorunners · tools/blender/trajes/tapado_cabeza.py — repasa los .tapa de tools/trajes-tapado.py en la cabeza. Aquella cuenta hunde lo que asoma bajo una pieza hasta 28 mm,
# y las correas y la máscara tienen 2 mm de grueso: quedaban quebradas en punta. Lo del rostro que no es piel ni ropa (piezas de menos de 350 puntos) ya no se hunde,
# la piel se hunde 8 mm a lo más, y el cuello se dibuja completo desde 1,31 m (se veía un hueco entre el mentón y el collar del ingeniero). Se puede repetir sin problema.
# Uso, después de trajes-tapado.py: python tools/blender/trajes/tapado_cabeza.py ingeniero1 ingeniero2 ...   y luego npm run trajes c_ingeniero
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cuerpo as C
from cubrenuca import RAIZ, sueltas

for a in sys.argv[1:]:
    voc, n = a[:-1], a[-1]; G = C.lee(os.path.join(RAIZ, "modelos", "p_%s.glb" % voc)); P = G["P"]; r, _ = sueltas(P, G["T"]); H = np.array(G["huesos"]); nv = len(P)
    dom = H[G["J"][np.arange(nv), G["W"].argmax(1)]]; ruta = os.path.join(RAIZ, "modelos", "trajes", "c_%s_%s.tapa" % (voc, n)); b = np.fromfile(ruta, np.uint8); f = np.c_[b & 15, b >> 4].ravel()[:nv].copy(); antes = f.copy()
    raices, cuantos = np.unique(r, return_counts=True); num = dict(zip(raices, cuantos)); total = np.array([num[k] for k in r])
    piel = max((k for k in raices if P[r == k, 2].max() > 1.55 and P[r == k, 2].min() < 1.3 and num[k] < 3000), key=num.get); es = r == piel
    chica = (dom == "head") & (total < 350) & ~es; f[chica] &= 8
    f[es] = (f[es] & 8) | np.minimum(f[es] & 7, 2); f[es & (P[:, 2] > 1.31) & (P[:, 2] < 1.40)] &= 7
    q = np.r_[f, np.zeros(len(b) * 2 - nv, np.uint8)].reshape(-1, 2); (q[:, 0] | q[:, 1] << 4).astype(np.uint8).tofile(ruta); print(a, "puntos cambiados", int((f != antes).sum()))
