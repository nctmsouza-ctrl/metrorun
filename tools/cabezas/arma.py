# Metrorunners · tools/cabezas/arma.py — LA cabeza de la gente: malla y formas de MakeHuman (CC0; tools/blender/base/LICENCIA.txt), en un solo archivo que el juego deforma para cada persona.
# Uso: python3 tools/cabezas/arma.py <carpeta makehuman/data del repositorio de MakeHuman>   ->  modelos/trajes/cabeza.js (lo lee js/juego/cabeza.js)
# Solo lee texto. Coordenadas de salida: cabeza de modelado del juego (x derecha, h arriba, d adelante; ojos 1,4735), la misma contra la que se hicieron pelos, gorros y máscaras (base_humana.py).
import sys, os, json, base64
import numpy as np

MH = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
OJO_Z, NARIZ, MENTON_Z, CORONILLA_Z, NUCA_Y, CRANEO_X, CARA_Y = 1.4735, (0.0985, 1.447), 1.367, 1.592, -0.101, 0.0805, 0.086
V, T, F, g = [], [], [], ""
for l in open(os.path.join(MH, "3dobjs", "base.obj")):
    p = l.split()
    if not p: continue
    if p[0] == "v": V.append([float(q) for q in p[1:4]])
    elif p[0] == "vt": T.append([float(q) for q in p[1:3]])
    elif p[0] == "g": g = p[1]
    elif p[0] == "f": F.append((g, [tuple(int(q) - 1 for q in x.split("/")[:2]) for x in p[1:]]))
V, T = np.array(V), np.array(T); N = len(V); G = {}
for g, f in F: G.setdefault(g, set()).update(a for a, b in f)
G = {k: sorted(v) for k, v in G.items()}


def tgt(n):
    D = np.zeros((N, 3))
    for l in open(os.path.join(MH, "targets", n + ".target"), errors="replace"):
        p = l.split()
        if p and not l.startswith("#"): D[int(p[0])] = [float(q) for q in p[1:4]]
    return D


conv = lambda a: np.stack([-a[:, 0], a[:, 2], a[:, 1]], 1) * 0.1       # decímetros, y arriba -> metros, z arriba, x derecha
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
CEN = lambda W: (W[G["joint-l-eye"]].mean(0) + W[G["joint-r-eye"]].mean(0)) / 2


class Mapa:
    """de la cabeza joven de MakeHuman a las medidas del juego: la misma cuenta que base_humana.cabeza_bm, pero la nariz sobresale lo que mide de verdad"""
    def __init__(s, W):
        B = np.array(G["body"]); P = W[B]; oj = CEN(W); s.o = oj; c = np.abs(P[:, 0]) < 0.004
        z = P[c][:, 2]; y = P[c][:, 1]; zz = np.arange(oj[2] - 0.15, oj[2] + 0.03, 0.001); pf = np.array([y[np.abs(z - k) < 0.004].max() if (np.abs(z - k) < 0.004).any() else -1 for k in zz])
        i = pf.argmax(); zn, yn = zz[i], pf[i]; zm = zz[(pf > yn - 0.055) & (zz < zn)].min(); cab = P[P[:, 2] > oj[2] - 0.06]; zc = cab[:, 2].max(); ynu = cab[cab[:, 2] > oj[2] - 0.03][:, 1].min()
        xo = np.abs(cab[cab[:, 2] > oj[2] + 0.025][:, 0]).max(); yc = pf[((zm + 0.012 < zz) & (zz < zn - 0.022)) | ((oj[2] + 0.012 < zz) & (zz < oj[2] + 0.022))].mean()
        s.zs = [zm - 1, zm, zn, oj[2], zc, zc + 1]; s.zd = [MENTON_Z - 1, MENTON_Z, NARIZ[1], OJO_Z, CORONILLA_Z, CORONILLA_Z + 1]; s.yc = yc
        s.ky = (CARA_Y - NUCA_Y) / (yc - ynu); s.kx = CRANEO_X / xo; s.kn = (NARIZ[0] - CARA_Y) / ((yn - yc) * s.ky); print("mapa ky %.3f kx %.3f kn %.3f nariz %.1f mm" % (s.ky, s.kx, s.kn, (yn - yc) * 1000))
    def __call__(s, p, kn=0.82, cuello=True):
        y = (p[:, 1] - s.yc) * s.ky; e = 0.004; y = np.where(y > 0, y * kn + (1 - kn) * e * (1 - np.exp(-np.maximum(y, 0) / e)), y) + CARA_Y     # sin quiebre donde empieza la nariz
        x = p[:, 0] * s.kx; a = np.abs(x); x = np.where(a > CRANEO_X - 0.002, np.sign(x) * (CRANEO_X - 0.002 + (a - CRANEO_X + 0.002) * 0.8), x)
        z = np.mean([np.interp(p[:, 2] + d, s.zs, s.zd) for d in np.linspace(-0.004, 0.004, 9)], 0); q = np.stack([x, y, z], 1)
        if not cuello: return q                                     # el pelo cuelga por fuera del cuello
        # cuello: bajo la mandíbula se ciñe al cilindro que cabe en los cuellos de la ropa
        r = 0.055; w = ss(1.395, 1.34, z); cy = -0.016 + 0.01 * (z - 1.25) / 0.155; e = np.hypot(x / (r * 1.1), (y - cy) / (r * 1.12)); k = np.where((e > 1) & (y < 0.03 + 0.3 * (z - 1.3)), 1 + (1 / np.maximum(e, 1) - 1) * w, 1)
        q[:, 0] = x * k; q[:, 1] = cy + (y - cy) * k; return q


W = {k: conv(V + tgt("macrodetails/caucasian-%s-young" % n)) for k, n in (("f", "female"), ("m", "male"))}; M = {k: Mapa(W[k]) for k in W}; B0 = {k: M[k](W[k]) for k in W}
# caras que se usan. tipo de cada punto: 0 piel · 1 dentro de la boca · 2 pestaña de arriba · 3 dientes de arriba · 4 dientes de abajo · 5 lengua · 6 piel fuera de la foto de la cabeza (base del cuello) · 7 pestaña de abajo
L, z0 = [], np.minimum(B0["f"][:, 2], B0["m"][:, 2]); uv = lambda f: np.mean([T[b] for a, b in f], 0)
for g, f in F:
    if g == "body":
        if np.mean([z0[a] for a, b in f]) < 1.238 or np.mean([W["m"][a][2] for a, b in f]) < W["m"][:, 2].max() - 0.37 or max(abs(W["m"][a][0]) for a, b in f) > 0.17: continue
        u, v = uv(f)
        if u < 0.16 and 0.54 < v < 0.64: continue                       # el saco detrás del ojo no se ve
        L.append((1 if u > 0.7 and v < 0.14 else 0 if u > 0.64 and 0.14 < v < 0.83 else 6, f))
    elif g in ("helper-l-eyelashes-1", "helper-r-eyelashes-1", "helper-l-eyelashes-2", "helper-r-eyelashes-2", "helper-upper-teeth", "helper-lower-teeth", "helper-tongue"):
        L.append(({"1": 7, "2": 2}[g[-1]] if "lashes" in g else 3 if "upper" in g else 4 if "lower" in g else 5, f))
usa = sorted({a for t, f in L for a, b in f} | set(G["helper-l-eye"]) | set(G["helper-r-eye"])); ix = {a: i for i, a in enumerate(usa)}
ve, vp, vu, vt, I = {}, [], [], [], []
for t, f in L:
    q = []
    for a, b in f:
        k = (a, b, t)
        if k not in ve: ve[k] = len(vp); vp.append(ix[a]); vu.append(T[b]); vt.append(t)
        q.append(ve[k])
    P = [B0["m"][usa[vp[i]]] for i in q]; d1 = np.linalg.norm(P[0] - P[2]); d2 = np.linalg.norm(P[1] - P[3])
    I += [q[0], q[1], q[2], q[0], q[2], q[3]] if d1 <= d2 else [q[0], q[1], q[3], q[1], q[2], q[3]]      # corta por la diagonal corta: sin dientes de sierra en labios y nariz
vu = np.array(vu)
pes = {}                                                    # pestañas: a lo ancho queda el dibujo; a lo largo, de la raíz (0) a la punta (1)
for i, t in enumerate(vt):
    if t in (2, 7): a = usa[vp[i]]; p = W["m"][a]; c = W["m"][G["joint-l-eye" if p[0] < 0 else "joint-r-eye"]].mean(0); pes[i] = ((t, p[0] < 0), p[0], np.linalg.norm(p - c))
for i, (k, x, d) in pes.items(): vu[i, 1] = np.clip((d - min(e for q, u, e in pes.values() if q == k and abs(u - x) < 0.0025)) / 0.0055, 0, 1)
print(len(usa), "puntos", len(vp), "vértices", len(I) // 3, "triángulos", np.bincount(vt))

# formas: nombre corto -> archivos que se suman
par = lambda c, n, k: [c + "/l-" + n + "-" + k, c + "/r-" + n + "-" + k]
FO = {}
for n in ("scale-horiz", "scale-vert", "scale-depth", "hump", "greek", "volume", "nostrils-width", "point-width", "flaring", "width1", "width2"): FO["nariz-" + n] = {"-": ["nose/nose-" + n + "-decr"], "+": ["nose/nose-" + n + "-incr"]}
FO["nariz-punta"] = {"-": ["nose/nose-point-down"], "+": ["nose/nose-point-up"]}; FO["nariz-base"] = {"-": ["nose/nose-base-down"], "+": ["nose/nose-base-up"]}; FO["nariz-curva"] = {"-": ["nose/nose-curve-concave"], "+": ["nose/nose-curve-convex"]}
for n in ("scale-horiz", "scale-vert", "upperlip-volume", "lowerlip-volume", "upperlip-height", "lowerlip-height", "cupidsbow", "philtrum-volume"): FO["boca-" + n] = {"-": ["mouth/mouth-" + n + "-decr"], "+": ["mouth/mouth-" + n + "-incr"]}
FO["boca-puntas"] = {"-": ["mouth/mouth-angles-down"], "+": ["mouth/mouth-angles-up"]}; FO["boca-surco"] = {"-": ["mouth/mouth-laugh-lines-out"], "+": ["mouth/mouth-laugh-lines-in"]}
for n in ("round", "square", "oval", "rectangular", "triangular", "invertedtriangular", "diamond"): FO["cab-" + n] = {"+": ["head/head-" + n]}
FO["cab-grasa"] = {"-": ["head/head-fat-decr"], "+": ["head/head-fat-incr"]}
for n in ("width", "height", "prominent", "bones", "cleft", "prognathism"): FO["menton-" + n] = {"-": ["chin/chin-" + n + "-decr"], "+": ["chin/chin-" + n + "-incr"]}
for n in ("bones", "volume", "inner"): FO["pomulo-" + n] = {"-": par("cheek", "cheek-" + n, "decr"), "+": par("cheek", "cheek-" + n, "incr")}
for n in ("height1", "height2", "height3", "scale", "bag"): FO["ojo-" + n] = {"-": par("eyes", "eye-" + n, "decr"), "+": par("eyes", "eye-" + n, "incr")}
FO["ojo-puntas"] = {"-": par("eyes", "eye-corner2", "down"), "+": par("eyes", "eye-corner2", "up")}; FO["ojo-epicanto"] = {"-": par("eyes", "eye-epicanthus", "out"), "+": par("eyes", "eye-epicanthus", "in")}
FO["ojo-pliegue"] = {"-": par("eyes", "eye-eyefold", "down"), "+": par("eyes", "eye-eyefold", "up")}; FO["ojo-hondo"] = {"-": par("eyes", "eye-push1", "out"), "+": par("eyes", "eye-push1", "in")}
FO["ceja-alto"] = {"-": ["eyebrows/eyebrows-trans-down"], "+": ["eyebrows/eyebrows-trans-up"]}; FO["ceja-angulo"] = {"-": ["eyebrows/eyebrows-angle-down"], "+": ["eyebrows/eyebrows-angle-up"]}; FO["ceja-hueso"] = {"-": ["eyebrows/eyebrows-trans-backward"], "+": ["eyebrows/eyebrows-trans-forward"]}
FO["frente-sien"] = {"-": ["forehead/forehead-temple-decr"], "+": ["forehead/forehead-temple-incr"]}; FO["frente-nubia"] = {"-": ["forehead/forehead-nubian-decr"], "+": ["forehead/forehead-nubian-incr"]}
for n in ("scale", "wing", "lobe"): FO["oreja-" + n] = {"-": par("ears", "ear-" + n, "decr"), "+": par("ears", "ear-" + n, "incr")}
for f in sorted(os.listdir(os.path.join(MH, "targets", "asym"))):
    if f.endswith("-l.target") and not f.startswith(("asymm-breast", "asymm-trunk", "asym-ear")): FO["asi-" + f.split("-")[1] + ("-" + f.split("-")[2] if f.count("-") > 2 else "")] = {"-": ["asym/" + f[:-9] + "-r"], "+": ["asym/" + f[:-7]]}
ex = "expression/units/caucasian/"; FO["x-cierra"] = {"+": [ex + "eye-left-closure", ex + "eye-right-closure"]}; FO["x-abre"] = {"+": [ex + "mouth-open"]}; FO["x-junta"] = {"+": [ex + "mouth-pursing"]}; FO["x-ancha"] = {"+": [ex + "mouth-retraction"]}

out, S = {}, {k: B0[k][usa] for k in B0}; bl = bytearray()
def mete(a): o = len(bl); bl.extend(a.tobytes()); bl.extend(b"\0" * (-len(bl) % 4)); return o
def forma(D, tope=0.00004):
    k = np.nonzero(np.abs(D).max(1) > tope)[0]
    if not len(k): return None
    d = np.round(D[k] * 1e5).astype(np.int16); return [mete(k.astype(np.uint16)), mete(d), len(k)]
med = {k: M[k] for k in M}
for n, q in FO.items():
    r = {}
    for s, fs in q.items():
        D = sum(tgt(f) for f in fs); A = [(med[k](W[k] + conv(D)) - B0[k])[usa] for k in "fm"]; r[s] = forma((A[0] + A[1]) / 2)
    out[n] = r
# años y origen: cuánto se aparta cada cabeza de la joven del mismo sexo, calzada en los ojos (el cuerpo entero cambia de alto)
for k, s in (("f", "female"), ("m", "male")):
    for n, a in (("viejo", "caucasian-%s-old"), ("asi", "asian-%s-young"), ("afr", "african-%s-young"), ("asi-viejo", "asian-%s-old"), ("afr-viejo", "african-%s-old")):
        U = conv(V + tgt("macrodetails/" + a % s)); U += CEN(W[k]) - CEN(U); D = (M[k](U) - B0[k])[usa]
        D *= (1 - 0.55 * ss(1.375, 1.33, S[k][:, 2]) * 1.0)[:, None] * ss(1.25, 1.36, S[k][:, 2])[:, None]     # la base del cuello queda donde la espera la ropa
        out[n + "-" + k] = {"+": forma(D, 0.0001)}
# niñez: la cabeza de niño de MakeHuman, agrandada hasta medir de los ojos a la coronilla lo mismo que la adulta (el tamaño final lo pone la contextura)
for k, s in (("f", "female"), ("m", "male")):
    u = "macrodetails/universal-%s-%s-averagemuscle-averageweight"; Y = conv(V + tgt("macrodetails/caucasian-%s-young" % s) + tgt(u % (s, "young"))); B = np.array(G["body"])
    alto = lambda W: W[B][:, 2].max() - CEN(W)[2]
    for n, e in (("child", "nino"), ("baby", "bebe")):
        U = conv(V + tgt("macrodetails/caucasian-%s-%s" % (s, n)) + tgt(u % (s, n))); t = alto(Y) / alto(U); print(k, n, "escala", round(t, 3))
        D = (M[k]((U - CEN(U)) * t + CEN(W[k])) - M[k](Y - CEN(Y) + CEN(W[k])))[usa] * ss(1.27, 1.375, S[k][:, 2])[:, None]
        out[e + "-" + k] = {"+": forma(D, 0.0001)}
o = np.array([0, 0, 1.45])
H = dict(np=len(usa), nv=len(vp), nt=len(I) // 3, f=mete(np.round((S["f"] - o) * 2e4).astype(np.int16)), m=mete(np.round((S["m"] - o) * 2e4).astype(np.int16)), vp=mete(np.array(vp, np.uint16)), uv=mete(np.round(vu * 65535).astype(np.uint16)),
         tipo=mete(np.array(vt, np.uint8)), I=mete(np.array(I, np.uint16)), ojos=[mete(np.array([ix[a] for a in G["helper-%s-eye" % s]], np.uint16)) for s in "rl"], nojo=len(G["helper-l-eye"]), formas=out)
b = base64.b64encode(bytes(bl)).decode(); os.makedirs(os.path.join(R, "modelos", "trajes"), exist_ok=True)
open(os.path.join(R, "modelos", "trajes", "cabeza.js"), "w").write('/* Metrorunners · modelos/trajes/cabeza.js — hecho por tools/cabezas/arma.py; no editar. Cabeza y formas de MakeHuman (CC0). */\n"use strict";\nconst CABEZA_DATOS=' + json.dumps(H, separators=(",", ":")) + ',CABEZA_BIN="' + b + '";\n')
print(len(FO), "formas", len(b) // 1024, "KB")
for k in "fm": P = S[k]; i = P[:, 1].argmax(); print(k, P.min(0).round(4), P.max(0).round(4), "nariz", P[i].round(4))
