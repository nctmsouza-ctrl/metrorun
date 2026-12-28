# Metrorunners · tools/blender/trajes/hacer.py — arma los trajes por nivel.
# blender -b -P tools/blender/trajes/hacer.py -- piezas <voc|todas> [niveles, p. ej. 1234]   → modelos/trajes/t_<voc>_<n>.glb (piezas con textura propia)
# blender -b -P tools/blender/trajes/hacer.py -- color  <voc|todas> [1 2 3 4]                 → modelos/trajes/c_<voc>_<nivel>.webp (ropa recoloreada)
# blender -b -P tools/blender/trajes/hacer.py -- hoja   <voc|todas> <carpeta> [niveles]        → render de frente y espalda, para comparar con prototipo/referencia
# Después: node tools/empaquetar-trajes.js. CV_TEXTURA=512 para probar rápido; CV_SIN_HORNEAR=1 solo malla.
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from niveles import *
import grafitera2, sisa
VOC["grafitera"] = grafitera2.grafitera
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); SAL = os.path.join(RAIZ, "modelos", "trajes")
GRUPO = {1: "1", 2: "2", 3: "3", 4: "4"}


def piezas(v, n):
    if v == "atleta":   # su receta v2 vive en atleta_v2.py y formas.py
        os.environ["REPO"] = RAIZ; import atleta_v2; return atleta_v2.hace(n, SAL)
    if v == "cantante":   # su receta v2 vive en cantante_v2.py y hacer_cantante.py
        import hacer_cantante; return hacer_cantante.piezas(n)
    bpy.ops.wm.read_factory_settings(use_empty=True); G = C.lee(os.path.join(RAIZ, "modelos", "p_%s.glb" % v))
    if v == "grafitera": G = dict(G, T=G["T"][~C.sobra(G["P"], G["T"], grafitera2.BORRA)])   # las piezas nuevas se apoyan en la ropa, no en los tirantes viejos
    L.TEXTURA = 0 if os.environ.get("CV_SIN_HORNEAR") else int(os.environ.get("CV_TEXTURA", "2048")); L.LADOS = {"color": L.TEXTURA, "relieve": L.TEXTURA, "material": L.TEXTURA // 2}; L.SEM, L.LADO = (3.0, 1.0, 7.0), 0.0
    empieza(v, n, G); e.G = G; mas(v); VOC[v](n); sisa.pon(v, n)
    ex = {"cuerpo": e.M, "cuelgan": e.cuelgan, "nivel": n, "color": "c_%s_%s" % (v, GRUPO[n])}
    if e.espalda: ex["espalda"] = e.espalda
    if v == "atleta": ex["sinHueso"] = ["arcoE"]   # el arco viejo de la espalda: esa arma ya no existe
    if v == "grafitera": ex["sinHueso"], ex["borra"] = ["coat"], grafitera2.BORRA   # el faldón viejo del abrigo: lo reemplaza el del traje, que se mueve con el viento
    if v == "medica": ex["borra"] = {"cajas": [[[-0.24, -0.22, 1.145], [0.24, -0.18, 1.185]], [[0.12, -0.215, 1.12], [0.2, -0.015, 1.345]], [[0.05, -0.04, 1.318], [0.15, 0.095, 1.41]]], "salva": []}   # vara y hachuela que atravesaban el hombro, y la manguera cortada que quedaba en la máscara
    if v == "ingeniero": ex["borra"] = {"cajas": [[[-0.032, 0.13, 1.52], [0.032, 0.162, 1.576]]], "salva": []}   # aro y vidrio del foco del casco base: el traje trae el suyo y se veían los dos. Su caja se queda de soporte
    if v == "veterinario": ex["borra"] = BORRA   # abrigo largo, esclavina, sombrero, pelo y manga del modelo base: los reemplaza el traje (vet.py)
    d = L.terminar(os.path.join(SAL, "t_%s_%d.glb" % (v, n)), extras=ex, mugre=(0.3 if n < 4 else 0.12) * (0.5 if v == "veterinario" else 1)); tr = sum(len(p.bm.faces) for p in L.PARTES)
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
            if v == "atleta": os.environ["REPO"] = RAIZ; import atleta_v2   # trae sus propias zonas de color (mangas oscuras en el nivel 3)
            G = C.lee(os.path.join(RAIZ, "modelos", "p_%s.glb" % v))
            for g in (a[2:] or "1234"):
                if v == "grafitera": grafitera2.pinta(G, int(g[-1]), os.path.join(SAL, "c_%s_%s.webp" % (v, g))); continue
                C.pinta(G, v, int(g[-1]), os.path.join(SAL, "c_%s_%s.webp" % (v, g)), salpica=v == "grafitera" and g != "4")
    elif que == "hoja":
        import hoja
        for v in vs: hoja.hace(v, a[3] if len(a) > 3 else "1234", a[2], SAL, RAIZ)
