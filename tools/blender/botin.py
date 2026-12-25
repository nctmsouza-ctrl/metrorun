# Metrorunners · tools/blender/botin.py — el botín que se ve y se toma con la mano: cada objeto suelto (o_<id>) y los muebles vacíos donde se apoya (o_m_<clase>).
# Los objetos son los mismos de los íconos de la mochila (objetos.py), con textura; la munición va en su caja, porque una bala suelta de 2 cm no se ve.
# Uso: "...blender.exe" -b -P tools/blender/botin.py -- <nombre,nombre|todos> <carpeta .glb: modelos/botin> [carpeta para fotos de control]; luego npm run botin
# En metros, apoyado en z=0. Objetos centrados. Muebles: frente hacia -Y (en el juego, +z) y espalda plana; las repisas están en CONFIG.botin.suelo.muebles.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base_lib import *
import objetos as O
from armas import Arma, material
from mathutils import Matrix
import bmesh


# ---- objetos ----
class FO(F):
    """menos caras que en el ícono: un canto por caja, y los cilindros finos con menos lados"""
    def caja(s, c, tam, r=None, rot=None, seg=1): return super().caja(c, tam, 0 if min(tam) < 0.012 else r, rot, 1)
    def cil(s, a, b, ra, rb=None, tapas=True):
        n = s.seg; s.seg = 7 if max(ra, rb or 0) < 0.007 else 10 if max(ra, rb or 0) < 0.02 else 18; super().cil(a, b, ra, rb, tapas); s.seg = n; return s
    def esf(s, c, r, rot=None):
        n = s.seg; R = max(r if isinstance(r, tuple) else (r,)); s.seg = 6 if R < 0.0085 else 8 if R < 0.03 else 16; super().esf(c, r, rot); s.seg = n; return s
    def toro(s, c, R, r, rot=None, esc=(1, 1, 1), n=24, m=8): return super().toro(c, R, r, rot, esc, min(n, 18), min(m, 6))


class Objeto(Arma):
    def __missing__(s, k): s[k] = FO(16); return s[k]
    def gira(s, rot, mueve=(0, 0, 0)):
        """acuesta lo que en el ícono está parado"""
        M = Matrix.Translation(mueve) @ rot.to_matrix().to_4x4()
        for f in s.values(): bmesh.ops.transform(f.bm, matrix=M, verts=f.bm.verts)
    def cierra(s, mats={}):
        """mats: de qué está hecho cada color de este objeto (en el ícono todo era polímero)"""
        for i, (k, f) in enumerate(s.items()):
            t = isinstance(k, tuple); m = mats.get(k) or MAT_COMUN.get(k) if not t else None
            duro("p%d" % i, f, k[1] if t else M(k, m or material(k), False, "#2a231b", 0.32, 22.0)[1], r_fijo("arma"), liso=t and getattr(k[1], "liso", False), mat=m or material(k))


# de qué es cada color en los objetos de objetos.py: tela, cuero, cartón y madera no brillan como plástico
MAT_COMUN = {O.LATON: "laton", O.COBRE: "metal", "#a5835a": "pano", "#8a6a45": "pano", "#d9cfb4": "pano", "#d9ab3e": "laton", "#17191a": "goma", "#4f3524": "cuero", "#33231a": "cuero", "#5a4a34": "cuero", "#6e4a3a": "cuero", "#593a2d": "cuero"}
MATS = {"venda": {"#e6dfcb": "tela", "#b9b09a": "tela"}, "kit": {"#6b4a32": "cuero"}, "libros": {"#2f5d62": "pano", "#8a3b2a": "pano", "#b8923f": "pano", "#e6dfcb": "pano"},
        "conservas": {"#8a6a42": "madera", "#7a5c38": "madera", "#9a4a2c": "pano", "#4f7a4a": "pano", "#b8923f": "pano"}, "joyas": {"#3a2430": "tela", "#5a3346": "tela"},
        "polvora": {"#6b4a32": "pano", "#cfc6b0": "pano", "#3a3b3d": "pano"}, "hueso": {"#cdbf9f": "loza", "#b3a27f": "loza"}, "aislador": {"#7d3f26": "loza"}, "plastico": {"#c3ccc9": "plastico", "#dfe5e2": "plastico"},
        "careta": {"#23272a": "goma", "#8fb0a2": "vidrio"}, "herram": {"#a33a28": "pintura", "#7f2c1f": "pintura"}, "bencina": {"#8f3325": "pintura", "#7a2a1e": "pintura"}, "radiomil": {"#4d5a3c": "pintura"},
        "medkit": {O.BLANCO: "pintura"}, "energy": {"#3a3f45": "aluminio", "#e0b23a": "pintura"}, "cartucho": {"#4a4f55": "pintura"}, "antidoto": {"#4fae80": "vidrio", "#cfd9d6": "vidrio"}, "antibiot": {"#c8793a": "plastico"}}


CARTON, CARTON2, PAPEL = "#a5835a", "#8a6a45", "#d9cfb4"


def caja_balas(A, nx, ny, r, paso, alto, franja, vaina, sueltas, tapa=True):
    """caja de cartón abierta con las balas de culata hacia arriba, su tapa volcada atrás y tres sueltas adelante"""
    w, d = nx * paso + 0.012, ny * paso + 0.012; h = alto * 0.8; g = 0.0035
    for s in (-1, 1): A[CARTON].caja((s * (w / 2 - g / 2), 0, h / 2), (g, d, h), 0).caja((0, s * (d / 2 - g / 2), h / 2), (w, g, h), 0)
    A[CARTON2].caja((0, 0, h * 0.42), (w - 2 * g, d - 2 * g, h * 0.8), 0)
    A[franja].caja((0, -d / 2 - 0.0006, h * 0.5), (w * 0.98, 0.0016, h * 0.36), 0); A[PAPEL].caja((0, -d / 2 - 0.0012, h * 0.5), (w * 0.4, 0.002, h * 0.24), 0)
    if tapa: A[CARTON].caja((0, d / 2 + h * 0.42, h * 0.42), (w, h * 1.02, g), 0, RX(0.75))
    faltan = {(nx - 1, 0), (nx - 2, 0), (nx - 1, 1)}
    for i in range(nx):
        for j in range(ny):
            if (i, j) in faltan: continue
            x, y = (i - (nx - 1) / 2) * paso, (j - (ny - 1) / 2) * paso; z = h * 0.8
            A[vaina].cil((x, y, z), (x, y, alto), r); A[O.COBRE].cil((x, y, alto), (x, y, alto + 0.0006), r * 0.42)
    sueltas(A, w, d)


def echadas(r, h, punta, col=O.COBRE, vaina=O.LATON, cuello=1.0):
    """tres balas acostadas delante de la caja"""
    def f(A, w, d):
        for k, (dx, dy, a) in enumerate(((-0.3, 0.02, 0.5), (0.05, 0.03, 1.9), (0.32, 0.018, 2.7))):
            B = Objeto(); O.bala(B, 0, 0, r, h, punta, col, vaina, cuello); M = Matrix.Translation((w * dx, -d / 2 - dy, r)) @ RZ(a).to_matrix().to_4x4() @ RY(PI / 2).to_matrix().to_4x4()
            for c, q in B.items(): bmesh.ops.transform(q.bm, matrix=M, verts=q.bm.verts); A[c]._une(q.bm)
    return f


def cartuchos(col):
    def f(A, w, d):
        for dx, dy, a in ((-0.28, 0.028, 0.4), (0.2, 0.034, 2.2)):
            u = Vector((math.cos(a), math.sin(a), 0)); p = Vector((w * dx, -d / 2 - dy, 0.0115)); A[O.LATON].cil(p, p + u * 0.016, 0.0115); A[col].cil(p + u * 0.016, p + u * 0.064, 0.0108)
    return f


def b9(A): caja_balas(A, 7, 4, 0.0058, 0.0155, 0.042, "#3f5f78", O.LATON, echadas(0.0062, 0.022, 0.012))
def b38(A): caja_balas(A, 6, 4, 0.0066, 0.017, 0.048, "#6b6f73", O.LATON, echadas(0.0068, 0.032, 0.013, "#7d7f82"))
def b22(A): caja_balas(A, 8, 4, 0.0046, 0.0118, 0.032, "#5c7252", O.LATON, echadas(0.0045, 0.018, 0.011, "#8a8c90"))
def b556(A): caja_balas(A, 6, 4, 0.0062, 0.0165, 0.062, "#4d5a3c", O.LATON, echadas(0.006, 0.04, 0.019, cuello=0.62))
def b308(A): caja_balas(A, 5, 4, 0.0076, 0.0195, 0.072, "#8a5a34", O.LATON, echadas(0.0074, 0.046, 0.023, cuello=0.68))
def c12(A): caja_balas(A, 5, 4, 0.0118, 0.0265, 0.07, "#8c2f26", O.LATON, cartuchos("#9a2a22"))


def clavos(A):
    """tiras de clavos para clavadora dentro de su caja, y una encima"""
    w, d, h = 0.2, 0.12, 0.062; g = 0.004
    for s in (-1, 1): A[CARTON].caja((s * (w / 2 - g / 2), 0, h / 2), (g, d, h), 0).caja((0, s * (d / 2 - g / 2), h / 2), (w, g, h), 0)
    A[CARTON2].caja((0, 0, 0.012), (w - 2 * g, d - 2 * g, 0.022), 0); A["#c8962f"].caja((0, -d / 2 - 0.001, h * 0.5), (w * 0.96, 0.002, h * 0.4), 0)
    def tira(x0, y, z, n, a=0.0, paso=0.0085):
        c, s = math.cos(a), math.sin(a); P = lambda u, v: (x0 + u * c - v * s, y + u * s + v * c, z)
        for i in range(n):
            u = (i - (n - 1) / 2) * paso; A[O.ACERO].cil(P(u, -0.036), P(u, 0.036), 0.0024).cil(P(u, 0.036), P(u, 0.039), 0.005)
        for v in (-0.012, 0.016): A["#b08a3c"].caja(P(0, v), (n * paso, 0.007, 0.0065), 0, RZ(a))
    for k in range(2): tira(0, 0, 0.032 + k * 0.014, 14, 0, 0.0125)
    tira(0.01, 0.01, h + 0.005, 10, 0.32, 0.0125)


def acostado(fn, alto):
    def f(A): fn(A); A.gira(RX(PI / 2), (0, 0.16, alto))
    return f


def haz(fn_col, n, largo, r, punta, pluma):
    """atado de virotes acostado"""
    def f(A):
        R = random.Random(7)
        for i in range(n):
            fila = 0 if i < (n + 1) // 2 else 1; k = i if not fila else i - (n + 1) // 2; m = (n + 1) // 2 - fila
            x = (k - (m - 1) / 2) * r * 4.2; z = r * 2.4 + fila * r * 3.6; a = R.uniform(-0.03, 0.03); q = R.uniform(-0.012, 0.012); L2 = largo / 2
            P = lambda y: (x + a * y, y + q, z)
            A[fn_col].cil(P(-L2), P(L2 - punta), r); A[O.ACERO].cil(P(L2 - punta), P(L2), r * 2.1, 0.0005); A[pluma].cil(P(-L2 - 0.006), P(-L2 + 0.006), r * 1.2)
            for t in (0, 2.094, 4.189): t += R.uniform(0, 1); A[pluma if t < 2 else O.BLANCO].caja((x - a * L2 + math.cos(t) * r * 2, -L2 + 0.045 + q, z + math.sin(t) * r * 2), (r * 3, 0.055, 0.0016), 0, Euler((0, -t, 0)))
        for y in (-0.03, largo * 0.22): A["#4f3524"].caja((0, y, r * 4.2), (n * r * 2.5, 0.014, r * 8.2), 0.005)
    return f


virotes = haz("#2b2e33", 7, 0.36, 0.0045, 0.028, "#c9602a")

OBJ = {**O.OBJETOS, "b9": b9, "b38": b38, "b22": b22, "b556": b556, "b308": b308, "c12": c12, "clavos": clavos, "virotes": virotes}


def vest(A):
    """chaleco doblado en dos sobre la repisa, con las cintas colgando a los lados"""
    c, c2 = TE("#5a6048", 0.35), TE("#454a38", 0.35)
    cojin(A[c], (0, 0, 0.034), (0.36, 0.3, 0.066), 0.03, None, 3); cojin(A[c], (0.004, 0.008, 0.09), (0.342, 0.282, 0.062), 0.029, RZ(0.03), 3)
    for s in (-1, 1): cojin(A[c], (s * 0.115, 0.135, 0.07), (0.075, 0.09, 0.052), 0.024, None, 2); A[c2].caja((s * 0.115, 0.02, 0.123), (0.04, 0.27, 0.007), 0).caja((s * 0.183, 0, 0.065), (0.012, 0.09, 0.05), 0.004)
    for x in (-0.075, 0.075): A[c2].caja((x, -0.055, 0.135), (0.085, 0.11, 0.034), 0.01); A[O.NEGRO].caja((x, -0.09, 0.1535), (0.08, 0.034, 0.005), 0)
    A["#b9bdb4"].caja((0, 0.085, 0.1225), (0.13, 0.026, 0.004), 0)


def abrigo(A):
    """tres prendas dobladas y amarradas con una correa"""
    for k, (c, w, a) in enumerate((("#4a5a44", 0.33, 0.03), ("#6b4a32", 0.31, -0.05), ("#3f4d5c", 0.3, 0.04))):
        z = 0.031 + k * 0.05; T = TE(c, 0.4); cojin(A[T], (0, 0, z), (w, 0.24, 0.058), 0.028, RZ(a), 3); A[T].cil((-w / 2 + 0.03, -0.104, z - 0.004), (w / 2 - 0.03, -0.104, z - 0.004), 0.0265)
    cojin(A[TE("#a89a7c", 0.3)], (0.01, -0.01, 0.166), (0.14, 0.16, 0.024), 0.0115, RZ(-0.2), 2)
    A["#4f3524"].caja((-0.075, 0, 0.082), (0.022, 0.262, 0.168), 0.009); A[O.LATON].caja((-0.075, -0.134, 0.1), (0.032, 0.006, 0.026), 0)


OBJ["abrigo"] = abrigo
OBJ["vest"] = vest


# ---- muebles vacíos: nada encima que parezca botín y no se pueda tomar ----
BLANCO, VERDE = PI_("#d2d0c6", "#7a5a40", 0.7), M("#3f7a56", "pintura")


def patas(A, w, d, h, mat, g=0.035, y0=0.0):
    for sx in (-1, 1):
        for sy in (-1, 1): A[mat].caja((sx * (w / 2 - g / 2), y0 + sy * (d / 2 - g / 2), h / 2), (g, g, h)); A[GOMA].caja((sx * (w / 2 - g / 2), y0 + sy * (d / 2 - g / 2), 0.008), (g * 1.15, g * 1.15, 0.016))


def salud(A):
    """vitrina clínica de chapa blanca con las puertas abiertas; el vidrio de una ya no está"""
    w, d, h, g = 0.8, 0.36, 1.66, 0.018; FO_ = PI_("#bcbeb4", "#6e4630", 0.6)
    for s in (-1, 1): A[BLANCO].caja((s * (w - g) / 2, 0, h / 2 + 0.05), (g, d, h - 0.1))
    A[FO_].caja((0, d / 2 - 0.006, h / 2 + 0.05), (w - g, 0.012, h - 0.1)); A[BLANCO].caja((0, 0, h - 0.009), (w + 0.012, d + 0.012, g)).caja((0, 0, 0.11), (w - g, d, g)); patas(A, w - 0.02, d - 0.02, 0.11, INOX, 0.028)
    for z in (0.5, 0.86, 1.22): A[INOX].caja((0, 0.0, z), (w - 2 * g, d - 0.03, 0.012)).caja((0, -d / 2 + 0.02, z - 0.008), (w - 2 * g, 0.008, 0.028))
    A[VERDE].caja((0, -d / 2 - 0.004, h - 0.07), (0.1, 0.006, 0.034)).caja((0, -d / 2 - 0.004, h - 0.07), (0.034, 0.0064, 0.1)); A[BLANCO].caja((0, -d / 2, h - 0.07), (w, 0.012, 0.13))
    for s, a in ((1, 1.32), (-1, 1.75)):                                                                  # puertas con marco, abiertas hacia afuera
        px, py, W, z0, z1 = s * w / 2, -d / 2, w / 2 - 0.01, 0.12, h - 0.14; ux, uy = -s * math.cos(a), -math.sin(a); R = RZ(math.atan2(uy, ux))
        P = lambda u, z: (px + ux * u, py + uy * u, z)
        for u in (0.018, W - 0.018): A[BLANCO].caja(P(u, (z0 + z1) / 2), (0.036, 0.018, z1 - z0), 0, R)
        for z in (z0 + 0.018, z1 - 0.018, 0.62): A[BLANCO].caja(P(W / 2, z), (W - 0.03, 0.017, 0.036), 0, R)
        A[BLANCO].caja(P(W / 2, 0.37), (W - 0.05, 0.008, 0.48), 0, R); A[INOX].tubo([P(W - 0.018, 0.84), P(W - 0.018, 0.96)], 0.012)


def viveres(A):
    """góndola de almacén: chapa crema, repisas inclinadas apenas, rieles de precios"""
    w, d, h = 1.0, 0.42, 1.52; CR = PI_("#c9bf9f", "#6e4630", 0.8); RI = PI_("#8c3a2c", "#4a2a20", 0.5); X = 0.22
    for s in (-1, 1): A[CR].caja((X + s * (w / 2 - 0.02), d / 2 - 0.03, h / 2), (0.04, 0.055, h))
    A[CR].caja((X, d / 2 - 0.012, h / 2 + 0.06), (w - 0.06, 0.012, h - 0.14)); A[CR].caja((X, 0, 0.13), (w, d, 0.022)).caja((X, -d / 2 + 0.012, 0.06), (w, 0.02, 0.12))
    for z, p in ((0.5, 0.38), (0.86, 0.34), (1.22, 0.3)):
        y = d / 2 - 0.03 - p / 2; A[CR].caja((X, y, z - 0.008), (w - 0.02, p, 0.016)); A[RI].caja((X, y - p / 2 - 0.004, z - 0.006), (w - 0.02, 0.01, 0.036))
        for s in (-1, 1): A[CR].caja((X + s * (w / 2 - 0.03), y + 0.02, z - 0.035), (0.006, p * 0.8, 0.05))
        for i in range(4): A[LOZA].caja((X - 0.36 + i * 0.23 + 0.03 * (i % 2), y - p / 2 - 0.0095, z - 0.006), (0.055, 0.002, 0.026))
    A[RI].caja((X, d / 2 - 0.02, h + 0.02), (w, 0.04, 0.12))


def ropa(A):
    """mesón de tienda: tablero ancho y una repisa abajo"""
    w, d = 1.24, 0.46; T, P = MA("#9a7850", "x", 0.45), PI_("#33383a", "#6e4630", 0.6); X = 0.06
    A[T].caja((X, 0, 0.86), (w, d, 0.036)); A[T].caja((X, 0.02, 0.36), (w - 0.07, d - 0.08, 0.026))
    for sx in (-1, 1):
        x = X + sx * (w / 2 - 0.04)
        for sy in (-1, 1): A[P].caja((x, sy * (d / 2 - 0.03), 0.421), (0.04, 0.03, 0.842)); A[GOMA].caja((x, sy * (d / 2 - 0.03), 0.006), (0.05, 0.04, 0.012))
        A[P].caja((x, 0, 0.826), (0.036, d - 0.08, 0.03)).caja((x, 0, 0.335), (0.036, d - 0.08, 0.026))
    A[P].caja((X, d / 2 - 0.03, 0.826), (w - 0.1, 0.026, 0.03)).caja((X, d / 2 - 0.02, 0.6), (w - 0.1, 0.01, 0.03))


def oficina(A):
    """mueble bajo de oficina: cajón de carpetas vacío afuera a un lado, nicho al otro y repisa encima"""
    GR, GC = PI_("#6f7f78", "#6e4630", 0.6), PI_("#7d8d85", "#6e4630", 0.5); w, d, h = 0.92, 0.46, 0.76
    for x in (-w / 2 + 0.011, 0.0, w / 2 - 0.011): A[GR].caja((x, 0.01, h / 2 + 0.02), (0.022, d, h - 0.04))
    A[GR].caja((0, d / 2, h / 2 + 0.02), (w, 0.014, h - 0.04)); A[GC].caja((0, 0, h), (w + 0.02, d + 0.02, 0.026)); A[GR].caja((0, 0.01, 0.05), (w, d, 0.022)).caja((0.23, 0.01, 0.39), (0.44, d - 0.02, 0.016))
    for k, z in enumerate((0.21, 0.56)):                                                                  # cajones: el de arriba, a medio abrir
        y = -d / 2 - (0.0 if k == 0 else 0.26); A[GC].caja((-0.23, y, z), (0.42, 0.022, 0.32)); A[LATON].caja((-0.23, y - 0.014, z + 0.08), (0.11, 0.008, 0.04)); A[INOX].tubo([(-0.29, y - 0.012, z), (-0.29, y - 0.034, z), (-0.17, y - 0.034, z), (-0.17, y - 0.012, z)], 0.007)
        if k:
            for s in (-1, 1): A[GR].caja((-0.23 + s * 0.195, y + 0.23, z - 0.05), (0.01, 0.45, 0.2))
            A[GR].caja((-0.23, y + 0.23, z - 0.145), (0.39, 0.45, 0.01))
    for s in (-1, 1): A[GR].caja((s * (w / 2 - 0.03), d / 2 - 0.12, h + 0.2), (0.02, 0.22, 0.38))
    A[GC].caja((0, d / 2 - 0.12, h + 0.39), (w, 0.25, 0.022))


def electro(A):
    """banco de reparaciones: tablero gastado, repisa abajo y panel de ganchos vacío atrás"""
    w, d = 1.0, 0.5; GR = PI_("#4a5560", "#6e4630", 0.6); T = MA("#8a6e4a", "x", 0.55); PA = M("#7a6a50", "pano", b="#3a3024", k=0.6, esc=9)
    A[T].caja((0, 0, 0.8), (w, d, 0.036)); A[GR].caja((0, 0.03, 0.34), (w - 0.06, d - 0.1, 0.02)); patas(A, w - 0.03, d - 0.04, 0.782, GR, 0.04)
    A[GR].caja((0, d / 2 - 0.05, 0.765), (w - 0.08, 0.02, 0.05)).caja((0, -d / 2 + 0.045, 0.765), (w - 0.08, 0.02, 0.05))
    A[PA].caja((0, d / 2 - 0.02, 1.125), (w - 0.04, 0.014, 0.63))
    for s in (-1, 1): A[GR].caja((s * (w / 2 - 0.025), d / 2 - 0.022, 1.13), (0.03, 0.03, 0.64))
    A[GR].caja((0, d / 2 - 0.1, 1.24), (w - 0.1, 0.17, 0.016)); A[GR].caja((0, d / 2 - 0.022, 1.445), (w, 0.03, 0.03))
    for i in range(5): x = -0.36 + i * 0.18; A[INOX].tubo([(x, d / 2 - 0.03, 1.07), (x, d / 2 - 0.07, 1.06), (x, d / 2 - 0.075, 1.085)], 0.004)


def taller(A):
    """estante de fierro con tablas manchadas de aceite"""
    w, d, h = 0.86, 0.42, 1.5; FE = PI_("#39505c", "#6e4630", 0.9); T = M("#8a6a44", "maderax", b="#241c14", k=0.9, esc=5); X = 0.03
    for sx in (-1, 1):
        for sy in (-1, 1): A[FE].caja((X + sx * (w / 2 - 0.004), sy * (d / 2 - 0.02), h / 2), (0.008, 0.04, h)).caja((X + sx * (w / 2 - 0.022), sy * (d / 2 - 0.004), h / 2), (0.04, 0.008, h))
        A[FE].caja((X + sx * (w / 2 - 0.004), 0, 0.68), (0.005, 0.03, 1.02), 0, RX(sx * 0.38))
    for z in (0.16, 0.56, 0.96, 1.4):
        for y in (-0.135, 0.0, 0.135): A[T].caja((X, y, z), (w - 0.022, 0.128, 0.022))
        for s in (-1, 1): A[FE].caja((X, s * (d / 2 - 0.012), z - 0.012), (w - 0.01, 0.01, 0.045))


def casa(A):
    """cómoda de casa con el cajón de arriba afuera, vacío"""
    MD, MC = MA("#6a4a30", "x", 0.5), MA("#7c5a3a", "x", 0.45); w, d, h = 0.94, 0.42, 0.84
    for s in (-1, 1): A[MA("#6a4a30", "z", 0.5)].caja((s * (w / 2 - 0.013), 0.01, h / 2 + 0.03), (0.026, d, h - 0.06)); A[MD].caja((s * 0.4, -0.15, 0.03), (0.055, 0.055, 0.06)).caja((s * 0.4, 0.17, 0.03), (0.055, 0.055, 0.06))
    A[MD].caja((0, d / 2, h / 2 + 0.02), (w - 0.02, 0.014, h - 0.06)); A[MC].caja((0, 0, h), (w + 0.05, d + 0.04, 0.03), 0.012); A[MD].caja((0, 0.01, 0.07), (w - 0.04, d, 0.02))
    for z in (0.325, 0.575): A[MD].caja((0, 0.01, z), (w - 0.04, d - 0.02, 0.016))
    for k, (z, y) in enumerate(((0.2, 0.0), (0.45, 0.035), (0.7, 0.3))):
        Y = -d / 2 - y - 0.004; A[MC].caja((0, Y, z), (w - 0.06, 0.022, 0.225))
        for s in (-1, 1): A[LATON].cil((s * 0.24, Y - 0.01, z + 0.02), (s * 0.24, Y - 0.03, z + 0.02), 0.012, 0.018)
        if y:
            for s in (-1, 1): A[MD].caja((s * (w / 2 - 0.05), Y + 0.2, z - 0.02), (0.014, 0.39, 0.16))
            A[M("#a58a60", "maderax", b="#4a3a28", k=0.4)].caja((0, Y + 0.2, z - 0.097), (w - 0.1, 0.39, 0.01)); A[MD].caja((0, Y + 0.392, z - 0.02), (w - 0.1, 0.012, 0.16))
        A[M("#17120e", "tela")].caja((0, 0.17, z), (w - 0.06, 0.02, 0.2))


def tramos(f, c, tam, nx=5, nz=1):
    """una tabla con vértices en medio de sus caras: la sombra se calcula por vértice, y con solo las esquinas metidas en un rincón quedaba negra entera"""
    f.bm.faces.ensure_lookup_table(); n = len(f.bm.faces); f.caja(c, tam, 0); f.bm.faces.ensure_lookup_table(); G = set(f.bm.faces[n:])
    for eje, k in ((0, nx), (2, nz)):
        for i in range(1, k):
            co = [0, 0, 0]; co[eje] = c[eje] + (i / k - 0.5) * tam[eje]; no = [0, 0, 0]; no[eje] = 1
            g = list(G) + list({e for q in G for e in q.edges}) + list({v for q in G for v in q.verts}); viejas = set(f.bm.faces) - G
            bmesh.ops.bisect_plane(f.bm, geom=g, dist=1e-6, plane_co=co, plane_no=no); G = set(f.bm.faces) - viejas


def valores(A):
    """caja fuerte abierta y vacía: la puerta gruesa afuera, dos repisas adentro y el techo libre"""
    V, V2 = PI_("#3d4a45", "#6e4630", 0.5), PI_("#56635c", "#6e4630", 0.35); IN, RE = M("#94735a", "tela"), PI_("#a9aca2", "#6e4630", 0.4); w, d, h, g = 0.78, 0.5, 1.02, 0.05
    for s in (-1, 1): A[V].caja((s * (w - g) / 2, 0, h / 2 + 0.03), (g, d, h - 0.06), 0.008)
    for z in (0.085, h - 0.025): A[V].caja((0, 0, z), (w, d, g), 0.008)
    A[V].caja((0, d / 2 - 0.02, h / 2 + 0.03), (w - 0.02, 0.04, h - 0.08)); tramos(A[IN], (0, d / 2 - 0.045, h / 2 + 0.03), (w - 2 * g, 0.01, h - 0.16), 4, 6); tramos(A[IN], (0, -0.01, 0.114), (w - 2 * g, d - 0.08, 0.008))
    for s in (-1, 1):
        A[IN].caja((s * (w / 2 - g - 0.004), 0, h / 2 + 0.03), (0.008, d - 0.08, h - 0.16))
        for y in (-0.17, 0.17): A[GOMA].cil((s * 0.31, y, 0.0), (s * 0.31, y, 0.06), 0.032)
        for z in (0.24, 0.76): A[INOX].cil((s * (w / 2 - 0.025), -d / 2 - 0.004, z), (s * (w / 2 - 0.025), -d / 2 + 0.01, z), 0.014)
    for z in (0.4, 0.69): tramos(A[RE], (0, 0.02, z), (w - 2 * g, d - 0.12, 0.014)); A[RE].caja((0, -0.166, z - 0.008), (w - 2 * g, 0.01, 0.03))
    W, a = w - 2 * g - 0.01, 1.95; px, py = -w / 2 + 0.03, -d / 2 - 0.02; ux, uy = math.cos(-a), math.sin(-a); nx, ny = -uy, ux; R = RZ(-a)      # puerta: bisagra a un lado, abierta más de un cuarto de vuelta
    P = lambda u, n, z: (px + ux * u + nx * n, py + uy * u + ny * n, z); Z = h / 2 + 0.03
    A[V2].caja(P(W / 2, 0, Z), (W, 0.07, h - 0.13), 0.008, R); A[V].caja(P(W / 2, 0.045, Z), (W - 0.1, 0.03, h - 0.24), 0.006, R)                  # cara de adentro, con sus pasadores
    for z in (0.28, Z, 0.82): A[INOX].cil(P(W - 0.03, 0.042, z), P(W + 0.035, 0.042, z), 0.015)
    A[LATON].cil(P(W * 0.55, -0.034, Z + 0.13), P(W * 0.55, -0.062, Z + 0.13), 0.045); A[INOX].cil(P(W * 0.55, -0.034, Z - 0.06), P(W * 0.55, -0.075, Z - 0.06), 0.02)
    for k in range(3): q = k * 2.094; A[INOX].tubo([P(W * 0.55, -0.072, Z - 0.06), P(W * 0.55 + 0.1 * math.cos(q), -0.078, Z - 0.06 + 0.1 * math.sin(q))], 0.009)
    for z in (0.25, 0.85): A[INOX].cil((px, py + 0.015, z - 0.05), (px, py + 0.015, z + 0.05), 0.017)


def escuela(A):
    """estante bajo de sala de clases: madera clara, fondo de color y un par de tablas vencidas por el peso"""
    T, T2, FN = MA("#c4a274", "x", 0.4), MA("#b89464", "z", 0.4), PI_("#86aab0", "#8a6a44", 0.6); w, d, h, g = 0.98, 0.36, 1.2, 0.024
    for s in (-1, 1): A[T2].caja((s * (w - g) / 2, 0, h / 2), (g, d, h), 0.004)
    A[T].caja((0, 0, h + 0.012), (w + 0.03, d + 0.02, 0.026), 0.006); tramos(A[FN], (0, d / 2 - 0.006, h / 2 + 0.03), (w - g, 0.012, h - 0.07), 5, 6)
    A[T].caja((0, 0.012, 0.03), (w - 2 * g, d - 0.05, 0.06)); tramos(A[T], (0, 0, 0.071), (w - 2 * g, d - 0.02, 0.022))
    for z in (0.44, 0.82): tramos(A[T], (0, 0.004, z), (w - 2 * g, d - 0.03, 0.022)); A[FN].caja((0, -d / 2 + 0.014, z), (w - 2 * g, 0.006, 0.026))
    for s in (-1, 1):
        for z in (0.44, 0.82): A[INOX].caja((s * (w / 2 - g - 0.008), -0.09, z - 0.02), (0.016, 0.03, 0.014)).caja((s * (w / 2 - g - 0.008), 0.1, z - 0.02), (0.016, 0.03, 0.014))
    for i, c in enumerate(("#c0563c", "#d0a63c", "#4f8a5c", "#c8c0a8")): A[PI_(c, "#b8a888", 0.8)].caja((-0.33 + i * 0.22, -d / 2 + 0.0095, 0.82), (0.075, 0.004, 0.022))                       # papelitos de color, uno por niño


def militar(A):
    """cuatro cajones de munición verdes, vacíos y clavados, con dos tablones que hacen de repisa"""
    OL, OL2, T = PI_("#4c5638", "#7a5c3a", 0.8), PI_("#414a31", "#7a5c3a", 0.6), M("#8a7048", "maderax", b="#3a2c1c", k=0.7, esc=6); BL = M("#b9b290", "pintura")
    def cajon(x, z, a, w=0.33, d=0.36, h=0.33):
        R = RZ(a); G = lambda u, v, k: (x + u * math.cos(a) - v * math.sin(a), u * math.sin(a) + v * math.cos(a), z + k)
        A[OL].caja(G(0, 0, h / 2), (w - 0.02, d - 0.02, h - 0.01), 0.004, R)
        for k in (0.03, h - 0.03): A[OL2].caja(G(0, 0, k), (w, d, 0.045), 0.004, R)
        for s in (-1, 1): A[OL2].caja(G(s * (w / 2 - 0.02), -d / 2 + 0.004, h / 2), (0.035, 0.014, h - 0.1), 0, R); A[INOX].caja(G(s * 0.08, -d / 2 - 0.004, h - 0.045), (0.024, 0.01, 0.05), 0, R)
        A[BL].caja(G(0, -d / 2 + 0.0075, h / 2 + 0.03), (0.15, 0.006, 0.022), 0, R).caja(G(-0.02, -d / 2 + 0.0075, h / 2 - 0.015), (0.11, 0.006, 0.016), 0, R)
        A[GOMA].tubo([G(-0.05, -d / 2 + 0.002, h / 2 - 0.05), G(-0.03, -d / 2 - 0.02, h / 2 - 0.075), G(0.03, -d / 2 - 0.02, h / 2 - 0.075), G(0.05, -d / 2 + 0.002, h / 2 - 0.05)], 0.007)
    for x, a, b in ((-0.44, 0.03, -0.05), (0.44, -0.04, 0.02)): cajon(x, 0.0, a); cajon(x * 0.99, 0.355, b)
    for z in (0.3425, 0.6975):
        for y in (-0.095, 0.095): A[T].caja((0.01 * (1 if y > 0 else -1), y, z), (1.22, 0.183, 0.025), 0.003)


def suelto(A):
    """donde no hay muro: una lona estirada en el piso y un jabón de madera dado vuelta"""
    LO, LO2, T = TE("#5b6350", 0.5), TE("#4b5242", 0.5), M("#9a7a50", "maderax", b="#4a3826", k=0.7, esc=6)
    A[LO].caja((0, 0, 0.006), (1.28, 0.84, 0.012), 0.004, RZ(0.03)); A[LO2].caja((0.3, 0.02, 0.0125), (0.012, 0.8, 0.007), 0, RZ(0.03)).caja((-0.14, 0.0, 0.0125), (0.012, 0.8, 0.007), 0, RZ(0.03))
    x0, y0, w, d, h = -0.33, 0.12, 0.54, 0.38, 0.3; R = RZ(-0.08)
    for k in range(4): A[T].caja((x0, y0 - 0.1425 + k * 0.095, h - 0.008), (w, 0.088, 0.016), 0, R)
    for s in (-1, 1):
        for z in (0.07, 0.165, 0.255): A[T].caja((x0 - 0.0 + s * 0.015, y0 + s * (d / 2 - 0.007), z), (w, 0.014, 0.075), 0, R); A[T].caja((x0 + s * (w / 2 - 0.007), y0 - s * 0.021, z), (0.014, d - 0.03, 0.075), 0, R)


MUEBLES = {"salud": salud, "viveres": viveres, "ropa": ropa, "oficina": oficina, "electro": electro, "taller": taller, "casa": casa, "valores": valores, "escuela": escuela, "militar": militar, "suelto": suelto}

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    cual = argv[0].split(",") if argv else ["todos"]; sal = os.path.abspath(argv[1] if len(argv) > 1 else "modelos/botin"); foto = os.path.abspath(argv[2]) if len(argv) > 2 else ""
    os.makedirs(sal, exist_ok=True)
    for nombre, fn in [("o_" + k, f) for k, f in OBJ.items()] + [("o_m_" + k, f) for k, f in MUEBLES.items()]:
        if "todos" not in cual and nombre not in cual: continue
        bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear(); m = nombre.startswith("o_m_")
        L.TEXTURA = 1024 if m else 512; L.LADOS = {"color": 768 if m else 256, "relieve": 512 if m else 256, "material": 256 if m else 128}; L.BISEL = 0.006 if m else 0.0025; L.CALIDAD = 84
        L.HUESOS, L.ORDEN = {"hips": (None, (0, 0, 0)), "arma": (None, (0, 0, 0))}, ["hips", "arma"]
        A = Mueble() if m else Objeto(); fn(A); A.cierra(*([] if m else [MATS.get(nombre[2:], {})]))
        ruta = os.path.join(sal, nombre + ".glb"); datos = L.terminar(ruta, piel=False, alcance=(0.1 if nombre in ("o_m_valores", "o_m_escuela") else 0.25) if m else 0.05, desgaste=0.3 if m else 0.16)
        n = len(datos[3]) // 3; t = 3000 if m else 2000
        print("BOTIN %s: %d triangulos, %d KB%s" % (nombre, n, os.path.getsize(ruta) // 1024, "  SE PASA" if n > t else ""), flush=True)
        if foto: os.makedirs(foto, exist_ok=True); L.icono(datos[:4], os.path.join(foto, nombre + ".png"), res=(360, 360), desde=(0.5, -1.0, 0.6), margen=1.1)
