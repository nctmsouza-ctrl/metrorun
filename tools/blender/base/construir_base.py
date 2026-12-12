# Metrorunners · tools/blender/base/construir_base.py — arma humano.npz (derivado compacto) a partir de la malla base de MakeHuman (CC0).
# Uso (solo si se quiere rehacer; humano.npz ya viene en el repo):  python construir_base.py <carpeta con base.obj y los .target>
# Lee los archivos como texto (no ejecuta nada de ellos). Deja: la piel del cuerpo (grupo 'body', sin 'helper-*' ni 'joint-*'),
# en dos variantes (f: caucasian-female-young, m: caucasian-male-young) y el centro de cada articulación ('joint-*').
import sys, os, glob
import numpy as np

d = sys.argv[1]
V, caras, juntas, grupo = [], [], {}, None
with open(glob.glob(os.path.join(d, "*base.obj"))[0], encoding="utf-8", errors="replace") as fh:
    for ln in fh:
        if ln.startswith("v "):
            p = ln.split(); V.append((float(p[1]), float(p[2]), float(p[3])))
        elif ln.startswith("g "): grupo = ln.split()[1]
        elif ln.startswith("f "):
            ix = [int(t.split("/")[0]) - 1 for t in ln.split()[1:]]
            if grupo == "body": caras.append(ix)
            elif grupo and grupo.startswith("joint-"): juntas.setdefault(grupo[6:], set()).update(ix)
V = np.array(V, np.float64)


def target(nombre):
    out = V.copy()
    with open(os.path.join(d, nombre + ".target"), encoding="utf-8", errors="replace") as fh:
        for ln in fh:
            if ln.startswith("#") or not ln.strip(): continue
            p = ln.split(); out[int(p[0])] += (float(p[1]), float(p[2]), float(p[3]))
    return out


usados = sorted({i for c in caras for i in c}); mapa = {v: k for k, v in enumerate(usados)}
F4 = np.array([[mapa[i] for i in (c + [c[-1]])[:4]] for c in caras], np.int32)   # cuadriláteros (un triángulo repite su último vértice)
datos = {"caras": F4, "juntas": np.array(sorted(juntas))}
for k, t in (("f", "caucasian-female-young"), ("m", "caucasian-male-young")):
    W = target(t)
    # MakeHuman: decímetros, Y arriba, Z al frente  ->  metros, Z arriba, Y al frente (X igual: +X = izquierda del personaje en MakeHuman; se espeja)
    conv = lambda a: np.stack([-a[:, 0], a[:, 2], a[:, 1]], 1) * 0.1
    datos["v_" + k] = conv(W[usados]).astype(np.float32)
    datos["j_" + k] = conv(np.array([W[sorted(juntas[j])].mean(0) for j in sorted(juntas)])).astype(np.float32)
np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)), "humano.npz"), **datos)
print(len(usados), "vértices,", len(F4), "caras,", len(juntas), "articulaciones")
for k in "fm":
    v = datos["v_" + k]; print(k, "min", v.min(0), "max", v.max(0))
    for j, p in zip(datos["juntas"], datos["j_" + k]):
        if j in ("head", "head-2", "neck", "l-eye", "r-eye", "mouth", "jaw", "l-shoulder", "r-shoulder", "l-elbow", "l-hand", "pelvis", "l-upper-leg", "l-knee", "l-ankle", "ground", "l-clavicle", "spine-1", "spine-2", "spine-3"): print("  ", j, np.round(p, 4))
