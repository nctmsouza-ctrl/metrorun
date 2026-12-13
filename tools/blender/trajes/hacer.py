# Metrorunners · tools/blender/trajes/hacer.py — arma los trajes por nivel.
# blender -b -P tools/blender/trajes/hacer.py -- piezas <voc|todas> [niveles, p. ej. 1234]   → modelos/trajes/t_<voc>_<n>.glb (piezas con textura propia)
# blender -b -P tools/blender/trajes/hacer.py -- color  <voc|todas> [12 3 4]                  → modelos/trajes/c_<voc>_<12|3|4>.webp (ropa recoloreada)
# blender -b -P tools/blender/trajes/hacer.py -- hoja   <voc|todas> <carpeta> [niveles]        → render de frente y espalda, para comparar con prototipo/referencia
# Después: node tools/empaquetar-trajes.js. CV_TEXTURA=512 para probar rápido; CV_SIN_HORNEAR=1 solo malla.
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from niveles import *
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); SAL = os.path.join(RAIZ, "modelos", "trajes")
GRUPO = {1: "12", 2: "12", 3: "3", 4: "4"}


def piezas(v, n):
    bpy.ops.wm.read_factory_settings(use_empty=True); G = C.lee(os.path.join(RAIZ, "modelos", "p_%s.glb" % v)); empieza(v, n, G); mas(v); VOC[v](n)
    L.TEXTURA = 0 if os.environ.get("CV_SIN_HORNEAR") else int(os.environ.get("CV_TEXTURA", "1024")); L.LADOS = {"color": L.TEXTURA, "relieve": L.TEXTURA, "material": L.TEXTURA // 2}; L.SEM, L.LADO = (3.0, 1.0, 7.0), 0.0
    ex = {"cuerpo": e.M, "cuelgan": e.cuelgan, "nivel": n, "color": "c_%s_%s" % (v, GRUPO[n])}
    if e.espalda: ex["espalda"] = e.espalda
    if v == "veterinario": ex["borra"] = [[-0.36, 0.60, -0.13], [-0.12, 1.06, 0.14]]   # la manga original del antebrazo: la reemplaza la del traje (piezas sueltas que caben en esta caja)
    d = L.terminar(os.path.join(SAL, "t_%s_%d.glb" % (v, n)), extras=ex, mugre=0.3 if n < 4 else 0.12); tr = sum(len(p.bm.faces) for p in L.PARTES)
    if os.environ.get("CV_DETALLE"):
        from collections import Counter
        c = Counter(); [c.update({(p.mat, len(p.bm.faces)): 1}) for p in L.PARTES]; print(sorted(((k[1] * q, q, k) for k, q in c.items()), reverse=True)[:14])
    print("## %s %d · %d triángulos · %d huesos" % (v, n, tr, len(L.ORDEN)))


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]; que, quien = a[0], a[1]; os.makedirs(SAL, exist_ok=True); vs = list(VOC) if quien == "todas" else quien.split(",")
    if que == "piezas":
        for v in vs:
            for n in (a[2] if len(a) > 2 else "1234"): piezas(v, int(n))
    elif que == "color":
        for v in vs:
            G = C.lee(os.path.join(RAIZ, "modelos", "p_%s.glb" % v))
            for g in (a[2:] or ("12", "3", "4")): C.pinta(G, v, int(g[-1]), os.path.join(SAL, "c_%s_%s.webp" % (v, g)), salpica=v == "grafitera" and g != "4")
    elif que == "hoja":
        import hoja
        for v in vs: hoja.hace(v, a[3] if len(a) > 3 else "1234", a[2], SAL, RAIZ)
