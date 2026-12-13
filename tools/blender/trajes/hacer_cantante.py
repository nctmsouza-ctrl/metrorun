# Metrorunners · tools/blender/trajes/hacer_cantante.py — arma los trajes retocados de la Cantante (cantante_v2.py).
# Va en tools/blender/trajes/ junto a hacer.py. Con Blender: blender -b -P hacer_cantante.py -- piezas [1234] · color · lamina <carpeta> [1234]
# Con el módulo de Python (pip install bpy): python3 hacer_cantante.py piezas 1234
# Sale a modelos/trajes/ (t_cantante_<n>.glb y c_cantante_<12|3|4>.webp) o a la carpeta de CV_SALIDA. Después: node tools/empaquetar-trajes.js
import bpy, math, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); TR = os.environ.get("CV_TRAJES", AQUI); sys.path.insert(0, TR); sys.path.insert(0, AQUI)
import hacer as H
import cantante_v2 as V
from cantante_v2 import *
SAL = os.environ.get("CV_SALIDA", H.SAL); V_ = "cantante"


def piezas(n):
    bpy.ops.wm.read_factory_settings(use_empty=True); G = C.lee(os.path.join(H.RAIZ, "modelos", "p_cantante.glb"))
    G0 = dict(G); G0["T"] = G["T"][~C.sobra(G["P"], G["T"], V.BORRA)]   # el cuerpo sin su parlante: las piezas se apoyan en la espalda de verdad
    empieza(V_, n, G0); VOC[V_](n)
    L.TEXTURA = 0 if os.environ.get("CV_SIN_HORNEAR") else int(os.environ.get("CV_TEXTURA", "1024")); L.LADOS = {"color": L.TEXTURA, "relieve": min(1024, L.TEXTURA), "material": min(512, L.TEXTURA // 2)}; L.SEM, L.LADO = (3.0, 1.0, 7.0), 0.0
    ex = {"cuerpo": e.M, "cuelgan": e.cuelgan, "nivel": n, "color": "c_cantante_%s" % H.GRUPO[n], "borra": V.BORRA}
    L.terminar(os.path.join(SAL, "t_cantante_%d.glb" % n), extras=ex, mugre=0.3 if n < 4 else 0.1); tr = sum(len(p.bm.faces) for p in L.PARTES)
    print("## cantante %d · %d triángulos de piezas + %d de cuerpo · %d huesos · cadenas: %s" % (n, tr, len(G0["T"]), len(L.ORDEN), " ".join(c["h"][0][:-1] for c in e.cuelgan)))


if __name__ == "__main__":
    import hoja
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]; os.makedirs(SAL, exist_ok=True)
    if a[0] == "piezas":
        for n in (a[1] if len(a) > 1 else "1234"): piezas(int(n))
    elif a[0] == "color":
        G = C.lee(os.path.join(H.RAIZ, "modelos", "p_cantante.glb"))
        for g in (a[1:] or ("12", "3", "4")): C.pinta(G, V_, int(g[-1]), os.path.join(SAL, "c_cantante_%s.webp" % g))
    elif a[0] == "lamina":
        import lamina
        lamina.hace(a[2] if len(a) > 2 else "1234", a[1], SAL, H.RAIZ)
