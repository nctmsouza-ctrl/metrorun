"""Qué partes del cuerpo tapa siempre cada traje, para que nada atraviese la ropa.
Con las posturas de tools/trajes-posturas.js mide, triángulo por triángulo del cuerpo, si se ve alguna vez y si alguna vez asoma a través de una pieza. Por cada vértice
guarda 4 bits en modelos/trajes/c_<voc>_<n>.tapa: el más alto, tapado (un triángulo no se dibuja si sus tres puntas lo tienen); los otros tres, cuánto se hunde (0 a 7, por 4 mm).
tools/empaquetar-trajes.js lo agrega al archivo de color y js/juego/trajes.js (_trajeTapado) lo aplica. Rehacer cada vez que cambien las piezas de un traje.
Necesita: pip install numpy embreex
Uso: python3 tools/trajes-tapado.py <carpeta de posturas> <vocación><nivel>...      (mide y escribe)
     python3 tools/trajes-tapado.py --suma <carpeta, sacada con --con> ...          (otra vuelta sobre lo ya escrito)
     python3 tools/trajes-tapado.py --mide <carpeta> <vocación><nivel>...           (solo mide: cm² que asoman en la peor postura)"""
import base64, json, os, sys
import numpy as np
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh

SAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "modelos", "trajes")
TELAS = ("capa", "abrigo", "poncho", "cinta", "panuelo", "delantal", "ci", "cola", "del")   # lo que flota deja ver lo que hay debajo: no cuenta como tapa
i = np.arange(28) + .5; ph = np.arccos(1 - 2 * i / 28); th = np.pi * (1 + 5 ** .5) * i
MIRA = np.c_[np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)].astype(np.float32)   # desde dónde se puede mirar
f32 = lambda a: a.astype(np.float32)

def lee(s, t): return np.frombuffer(base64.b64decode(s), t)
def escena(P): s = rtcs.EmbreeScene(); TriangleMesh(s, f32(P)); return s

PUNTOS = np.array([[1, 1, 1], [8, 1, 1], [1, 8, 1], [1, 1, 8]], float); PUNTOS /= PUNTOS.sum(1, keepdims=True)   # dónde se mira cada triángulo: el centro y cerca de cada punta

def sueltas(J):
    """a qué pieza suelta del cuerpo pertenece cada triángulo (unidos por puntos en común)"""
    ic = lee(J["ic"], np.uint32).reshape(-1, 3).astype(int); C = lee(J["out"][0], np.float32).reshape(-1, 3); _, pt = np.unique(np.round(C * 1e5).astype(int), axis=0, return_inverse=True); t = pt.ravel()[ic]; r = np.arange(t.max() + 1)
    while True:
        o = r.copy(); m = r[t].min(1)
        for c in range(3): np.minimum.at(r, t[:, c], m)
        r = r[r]
        if (o == r).all(): return ic, C, r[t[:, 0]]

def prenda(J):
    """la túnica de la médica es parte del cuerpo, pero tapa como una pieza: sus triángulos (la tela que cruza el pecho de lado a lado), y los de lo chico que lleva encima (cruz, botones). None si no hay"""
    ic, C, k = sueltas(J); m = k == np.bincount(k[(np.abs(C[ic].mean(1) - (0, 1.1, -.17)) < (.08, .05, .06)).all(1)]).argmax(); q = C[ic[m]].reshape(-1, 3)
    return (m, np.bincount(k)[k] < 300) if np.ptp(q[:, 0]) > .45 and q[:, 1].min() > .9 and q[:, 1].max() < 1.45 else None

def encima(J, ic, m, chico):
    """vértices de la chaqueta que en reposo están justo debajo de la túnica o asoman apenas por encima (junto al cuello): se quitan, la túnica cubre ese lugar"""
    C = lee(J["out"][0], np.float32).reshape(-1, 3); P = C[ic]; n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; s = escena(P[m]); H = np.array(J["hc"])[lee(J["dc"], np.uint8)]
    q = ~m & ~chico & np.isin(H[ic], ("chest", "spine", "shL", "shR", "neck")).all(1) & np.isin(H[ic], ("chest", "spine", "neck")).any(1) & (P[:, :, 1].min(1) > 1.08)
    for w in PUNTOS:
        o = np.einsum("a,iab->ib", w, P); d = np.zeros(len(ic), bool)
        for sg in (1, -1):
            r = s.run(f32(o + n * sg * 2e-4), f32(n * sg), dists=np.full(len(ic), .045 if sg > 0 else .03, np.float32), query="INTERSECT", output=1); a = r["primID"] >= 0; a[a] = (n[m][r["primID"][a]] * n[a]).sum(1) > .3; d |= a
        q &= d
    return np.unique(ic[q])

def brazo_entero(J, c):
    """el brazo de la médica se ve entre la manga corta y el guante, y pegado al cuerpo queda bajo el ruedo de la túnica: la medida lo toma por tela que asoma y lo hundía hasta 28 mm (brazo flaco y roto).
    Del ruedo de la manga para abajo no se hunde, y el antebrazo no se quita más que bajo su pieza"""
    H = np.array(J["hc"])[lee(J["dc"], np.uint8)]; y = lee(J["out"][0], np.float32).reshape(-1, 3)[:, 1]; hombro = np.isin(H, ("shL", "shR"))
    c = c.copy(); c[(hombro | np.isin(H, ("elL", "elR"))) & (y < 1.1)] &= 8; c[hombro & (y < 1.07)] = 0; return c

def puno(J):
    """vértices del puño tejido (tools/blender/trajes/puno.py): piezas sueltas que caben enteras en la muñeca. Ciñe el guante: no se hunde ni se quita"""
    ic, C, k = sueltas(J); y = C[ic][:, :, 1]; r = np.arange(k.max() + 1); lo, hi = np.full(len(r), 9.), np.zeros(len(r)); np.minimum.at(lo, k, y.min(1)); np.maximum.at(hi, k, y.max(1))
    return np.unique(ic[(lo[k] > .71) & (hi[k] < .765) & (np.bincount(k)[k] > 300)])

def mide(J, tela=None):
    """tela: triángulos del cuerpo que cuentan como pieza. Devuelve vis, asoma y hondo (cuánto asoma, m) por postura y triángulo del cuerpo; area en reposo; cubre: una pieza lo tapa entero en reposo"""
    ic = lee(J["ic"], np.uint32).reshape(-1, 3).astype(int); it = lee(J["it"], np.uint32).reshape(-1, 3).astype(int)
    if tela is not None: ic, manto = ic[~tela], ic[tela]
    nc = len(ic); dt = lee(J["dt"], np.uint8); fija = ~np.array([J["ht"][k].startswith(TELAS) for k in dt[it[:, 0]]])
    if tela is not None: fija = np.r_[fija, np.ones(len(manto), bool)]
    vis, asoma, hondo = [], [], []
    for k in range(len(J["nom"])):
        C = lee(J["out"][2 * k], np.float32).reshape(-1, 3); T = lee(J["out"][2 * k + 1], np.float32).reshape(-1, 3)
        P = np.concatenate([C[ic], T[it]] + ([C[manto]] if tela is not None else [])); n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); ar = np.linalg.norm(n, axis=1) / 2; n /= np.maximum(ar * 2, 1e-12)[:, None]
        nn = n[:nc]; tapa = escena(np.concatenate([P[:nc], P[nc:][fija]])); piezas = escena(P[nc:]); v = np.zeros(nc, bool); ve_, fu = [], []
        for w in PUNTOS:
            m = np.einsum("a,iab->ib", w, P[:nc]); u = np.zeros(nc, bool)
            for d in MIRA:
                q = np.nonzero((nn @ d > .15) & ~u)[0]
                if len(q): u[q[np.asarray(tapa.run(f32(m[q] + nn[q] * 6e-4), np.tile(d, (len(q), 1)), query="OCCLUDED")) < 0]] = True
            ve_.append(u); fu.append(np.asarray(piezas.run(f32(m + nn * 2e-4), f32(nn), dists=np.full(nc, .045, np.float32), query="OCCLUDED")) >= 0)
        m = P[:nc].mean(1); v = np.any(ve_, 0)
        r = piezas.run(f32(m - nn * 2e-4), f32(-nn), dists=np.full(nc, .04, np.float32), query="INTERSECT", output=1); id_ = r["primID"]; a = (id_ >= 0) & (r["tfar"] < .04)
        a[a] = (n[nc:][id_[a]] * nn[a]).sum(1) > .3   # pasó la cara de afuera de la pieza
        if k == 0: area, cubre, roza = ar[:nc], np.all(fu, 0), fu[0]
        a &= ve_[0] & ~fu[0] & roza; vis.append(v); asoma.append(a); hondo.append(np.where(a, r["tfar"], 0))
    return ic, np.array(vis), np.array(asoma), np.array(hondo), area, cubre

def peor(asoma, area): return max((a * area).sum() for a in asoma[1:]) * 1e4

def tapado(J, antes=None, tela=None):
    ic, vis, asoma, hondo, area, cubre = mide(J, tela); C = lee(J["out"][0], np.float32).reshape(-1, 3); nv = len(C)
    alguna = (vis & ~asoma)[1:].any(0) | ~cubre; esc = np.zeros(nv, bool); esc[ic[~alguna]] = True   # se ve sin asomar en alguna postura, o no lo tapa una pieza: se queda
    peso = np.bincount(ic.ravel(), np.repeat((asoma * area).sum(0), 3), nv)
    for t in np.nonzero(alguna)[0]:
        if esc[ic[t]].all(): esc[ic[t][np.argmin(peso[ic[t]])]] = False
    quita = esc[ic].all(1); _, pt = np.unique(np.round(C * 1e5).astype(int), axis=0, return_inverse=True); pt = pt.ravel()   # los que están en el mismo punto se hunden juntos
    h = np.zeros(pt.max() + 1); q = asoma[1:].any(0) & ~quita
    for c in range(3): np.maximum.at(h, pt[ic[q, c]], hondo[1:].max(0)[q] + .004)
    T = pt[ic[~quita]]
    for _ in range(2):   # el hundido termina de a poco
        g = np.zeros_like(h); w = np.zeros_like(h)
        for a, b in ((0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2)): np.add.at(g, T[:, a], h[T[:, b]]); np.add.at(w, T[:, a], 1)
        h = np.maximum(h, .7 * g / np.maximum(w, 1))
    cod = np.clip(np.ceil(h[pt] / .004 - .25), 0, 7).astype(np.uint8) | esc.astype(np.uint8) << 3
    mano = np.array([h[:2] in ("wr", "dL", "dR") for h in J["hc"]])[lee(J["dc"], np.uint8)]; cod[mano] = 0; cab = np.array([h == "head" for h in J["hc"]])[lee(J["dc"], np.uint8)]   # la mano se posa en el arma y en el cuerpo: no se toca. La nuca solo se hunde en la primera vuelta: más, se deforma
    if antes is not None: cod[cab] &= 8
    if antes is not None: cod = (cod | antes) & 8 | np.minimum(7, (cod & 7) + (antes & 7))   # segunda vuelta: lo que aún asoma se hunde más
    return cod.astype(np.uint8), peor(asoma, area), int(quita.sum()), len(ic)

if __name__ == "__main__":
    solo, suma = "--mide" in sys.argv, "--suma" in sys.argv; D, *F = [a for a in sys.argv[1:] if a[:2] != "--"]
    for f in F:
        J = json.load(open(os.path.join(D, f + ".json"))); ruta = os.path.join(SAL, f"c_{f[:-1]}_{f[-1]}.tapa")
        if solo:
            ic, vis, asoma, hondo, area, cubre = mide(J, (prenda(J) or [None])[0] if f.startswith("medica") else None); k = 1 + int(np.argmax([(a * area).sum() for a in asoma[1:]])); H = np.array(J["hc"])[lee(J["dc"], np.uint8)[ic[:, 0]]]
            print(f"{f}: asoman {peor(asoma, area):.0f} cm² en la peor postura ({J['nom'][k]}):", " ".join(f"{h} {(area * asoma[k] * (H == h)).sum() * 1e4:.0f}" for h in np.unique(H[asoma[k]])))
            continue
        nv = len(lee(J["dc"], np.uint8)); b = np.fromfile(ruta, np.uint8) if suma else None
        b = np.c_[b & 15, b >> 4].ravel()[:nv] if suma else None; c, p, n, t = tapado(J, b); m = prenda(J) if f.startswith("medica") else None
        if m is not None:   # otra pasada con la túnica como tapa: la chaqueta de abajo no asoma por ella. A la túnica no se le quita ni se le hunde nada: al levantar el brazo quedaría rota
            m, chico = m; c2, p2, _, _ = tapado(J, b, m); ic = lee(J["ic"], np.uint32).reshape(-1, 3).astype(int); q = np.ones(nv, bool); q[ic[m | chico].ravel()] = False; c[q] = (c[q] | c2[q]) & 8 | np.maximum(c[q] & 7, c2[q] & 7); c[ic[m].ravel()] = 0; p = max(p, p2)
            c[encima(J, ic, m, chico)] |= 8
            c = brazo_entero(J, c)
        c[puno(J)] = 0; c = np.r_[c, np.zeros(nv % 2, np.uint8)]
        (c[::2] | c[1::2] << 4).astype(np.uint8).tofile(ruta); print(f"{f}: asomaban {p:.0f} cm² · se quitan {n} de {t} triángulos")
