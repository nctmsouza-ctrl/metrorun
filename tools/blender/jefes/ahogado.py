# EL AHOGADO, lo duro — la tapa de alcantarilla que le cierra la cara (por dentro, aureola), la bomba que lleva metida en el lomo y sus caños.
# La carne, el velo de piel, la cola con las piernas, la bolsa de agua y el pelo se esculpen aparte, en ahogado-carne/ (LEEME.md). Comparten esqueleto: ahogado-huesos.json. Las manos son las de manos_jefes.py.
# Alguien que el agua se llevó y estiró. Se alza sobre los brazos como una ola y arrastra las piernas muertas dentro de su propia piel. La tapa le cierra la cara; cuando la abre se para detrás de su cabeza como la aureola de un santo, y se ve que duerme.
# blender -b -P tools/blender/jefes/ahogado.py -- [foto.png]   y después: node tools/blender/jefes/limpiar.js modelos/trajes/t_ahogado.glb && npm run trajes t_ahogado     (TEX=256: prueba rápida)
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, "..", "pesadillas"))
import comun
from vestir import *
L.MATS.update({"agua": (0.12, 0.225), "pintura": (0.42, 0.225), "bronce": (0.44, 0.52)})
t3 = lambda q: tuple(float(c) for c in q)
DAT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ahogado-huesos.json"))); g_ = lambda q: V((q[0], -q[2], q[1])); HU = {k: (q[0], t3(g_(q[1:]))) for k, q in DAT["hu"].items()}
CA = DAT["cara"]; EX, NT, UT = (g_(q).normalized() for q in CA["r"]); CC = g_(CA["c"]); G_ = lambda x, y, z: CC + (EX * x + NT * y + UT * z) * CA["esc"]   # la cabeza: derecha, frente y arriba
RT_ = 0.3; GOZ = V(HU["tapa"][1]); CT = GOZ - UT * (RT_ + 0.01)   # tapa: radio, bisagra y centro
MT = Matrix((EX, UT, NT)).transposed()   # (x, arriba, afuera)
if MT.determinant() < 0: MT = Matrix((-EX, UT, NT)).transposed()
W = lambda x, y, z=0.0: CT + MT @ V((x, y, z))
PB, NB = g_(DAT["bomba"][0]), g_(DAT["bomba"][1]).normalized(); CANOS = [(g_(p), g_(d).normalized(), r) for p, d, r in DAT["canos"]]
PU = {"tapa": t3(CT)}


def bronce(p, n):
    c = mezcla(mezcla("#8a6f3c", "#4c3d24", ss(-0.25, 0.4, nz(p * 9))), "#3f7566", 0.85 * ss(0.02, 0.35, nz(p * 7 + V((2, 1, 5))) + 0.3 * nz(p * 34)))   # bronce de santo con cardenillo
    return mezcla(c, "#171512", 0.5 * ss(0.2, 0.6, nz(p * 18 + V((7, 0, 3)))))
def oro(p, n): return mezcla(mezcla("#c39a4c", "#7a5a28", ss(-0.3, 0.4, nz(p * 12))), "#35574c", 0.7 * ss(0.15, 0.45, nz(p * 8 + V((1, 4, 2))) + 0.25 * nz(p * 40)))


def tapa():
    """por fuera, tapa de alcantarilla; por dentro, aureola: rayos dorados y cuentas. Es lo que se ve cuando la abre"""
    tq = "tapa"; E_ = MT.to_euler(); n = 40; bm = F(n).torno([(0.0, 0.006), (RT_ * 0.94, -0.004), (RT_, -0.012), (RT_ + 0.006, 0.008), (RT_ * 0.97, 0.024), (0.0, 0.03)], c=t3(CT), n=n, rot=E_)
    L.rigido("tapa", bm, lambda p, nn: bronce(p, nn) if nn.dot(NT) > -0.2 else oro(p, nn), r_fijo(tq), tris=560, mat="bronce")
    for r, g, z in ((RT_ * 0.98, 0.013, 0.006), (RT_ * 0.66, 0.0065, 0.032), (RT_ * 0.33, 0.0065, 0.032)): aro(r, g, t3(W(0, 0, z)), bronce, tq, rot=E_, mat="bronce", n=48 if r > 0.1 else 24, m=6)
    for k in range(16):   # afuera: dibujo de fierro fundido
        a = k * math.pi / 8 + 0.1; tubo([t3(W(math.cos(a) * r, math.sin(a) * r, 0.031)) for r in (RT_ * 0.36, RT_ * 0.63)], 0.007, bronce, tq, mat="bronce", n=1, lados=4)
        b = a + 0.2; tubo([t3(W(math.cos(b) * r, math.sin(b) * r, 0.028)) for r in (RT_ * 0.7, RT_ * 0.92)], 0.008, bronce, tq, mat="bronce", n=1, lados=4)
    for k in range(24):   # botones de la fundición, en dos vueltas
        a = k * math.pi / 6 + (0.13 if k < 12 else 0.4); r = RT_ * (0.2 if k < 8 else 0.5 if k < 12 else 0.81); a = a if k >= 12 else k * math.pi / 4 if k < 8 else (k - 8) * math.pi / 2 + 0.3
        pieza(F(6).cil(V(W(math.cos(a) * r, math.sin(a) * r, 0.026)), V(W(math.cos(a) * r, math.sin(a) * r, 0.04)), 0.0125, 0.008), bronce, tq, "bronce", liso=True)
    for k in range(32):   # adentro y hacia afuera del borde: los rayos, uno largo y uno corto
        a = k * math.pi / 16; lar = RT_ * (1.42 if k % 4 == 0 else 1.24 if k % 2 == 0 else 1.12); d = lambda r, z: t3(W(math.cos(a) * r, math.sin(a) * r, z)); pieza(F(5).cil(V(d(RT_ * 0.45, -0.004)), V(d(RT_ * 0.97, -0.014)), 0.004, 0.0085), oro, tq, "bronce", liso=True); pieza(F(5).cil(V(d(RT_ * 0.97, -0.014)), V(d(lar, -0.006)), 0.0085, 0.002), oro, tq, "bronce", liso=True)
    aro(RT_ * 0.45, 0.007, t3(W(0, 0, -0.004)), oro, tq, rot=E_, mat="bronce", n=28, m=5)
    for s in (1, -1): tubo([t3(W(s * 0.05, RT_ * 0.98, 0.004))] + [t3(G_(s * x, y, z)) for x, y, z in ((0.24, 0.95, 1.16), (0.26, 0.35, 1.40), (0.26, -0.45, 1.36), (0.24, -1.05, 0.86))], 0.009, bronce, "head", mat="bronce", n=4, lados=6)   # los rieles por donde la tapa corre hasta la nuca, pegados al cráneo


def bomba():
    """corazón de bronce y vidrio hundido en la espalda: voluta de caracol y ampolla de agua"""
    c, n = PB + NB * 0.075, NB; R = n.to_track_quat("Z", "Y"); RE = R.to_euler(); Q_ = lambda x, y, z: c + R @ V((x, y, z)); P = []; m = 30
    for i in range(m + 1): u = i / m; a = u * 6.9; r = 0.175 - 0.065 * u; P.append((t3(Q_(math.cos(a) * r, math.sin(a) * r, 0.01 + 0.03 * u)), 0.058 * (1 - 0.6 * u) + 0.012))
    f = F(16); f.tubo([p for p, _ in P], [r for _, r in P]); fo = F(); fo.bm.free(); fo.bm = funde(f, 0.006, 6); L.rigido("voluta", fo, bronce, r_fijo("chest"), tris=1000, mat="bronce")
    pieza(F(20).esf(t3(Q_(0, 0, 0.035)), (0.095, 0.095, 0.08), rot=RE), lambda p, nn: mezcla(mezcla("#1b4a48", "#6fae9a", ss(-0.2, 0.5, nz(p * 11) + 0.5 * nn.dot(n) - 0.3)), "#cfe0c8", 0.5 * ss(0.4, 0.7, nz(p * 30))), "chest", "agua", liso=True)
    for k in range(6): a = k * 1.047; tubo([t3(Q_(math.cos(a) * 0.105, math.sin(a) * 0.105, 0.02)), t3(Q_(math.cos(a) * 0.08, math.sin(a) * 0.08, 0.1)), t3(Q_(0, 0, 0.128))], 0.008, bronce, "chest", mat="bronce", n=2, lados=5)   # jaula del vidrio
    for p, d, r in CANOS:   # los caños salen de la bomba y se entierran en las mangas de carne del lomo
        s = 1 if p.x > 0 else -1; a = c + n * 0.03 + (p - c).normalized() * 0.15; r *= 0.62
        tubo([t3(a), t3(a.lerp(p, 0.35) + n * 0.13), t3(p + d * 0.17 + n * 0.02), t3(p + d * 0.05), t3(p - d * 0.05)], r, bronce, "chest", mat="bronce", n=5, lados=9); aro(r * 1.3, r * 0.4, t3(p + d * 0.085), bronce, "chest", rot=hacia(d), mat="bronce", n=12, m=4)


def arma():
    tapa(); bomba()
    for p in L.PARTES: print("%-12s %5d" % (p.nombre, sum(len(q.verts) - 2 for q in p.bm.faces)))


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    print("AHO_HUESOS", {h: [pa, *[round(c, 3) for c in comun.a_juego(p)]] for h, (pa, p) in HU.items()})
    comun.hacer("ahogado", arma, tex=1024, huesos=HU, punta=PU, foto=a[0] if a else None, sal=os.environ.get("SAL") or os.path.join(AQUI, "..", "..", "..", "modelos", "trajes", "t_ahogado.glb"), extras={"cuelgan": [], "jefe": "ahogado"})
