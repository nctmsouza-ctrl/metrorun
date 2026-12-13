# Metrorunners · tools/blender/base_lib.py — lo común del mobiliario de la base PM-01 (base.py y base2.py): materiales, formas mullidas y el horneado.
# Mismo método que torre.py: pocas caras y el detalle (cantos, óxido, veta, relieve) horneado en la textura. Las piezas salen sin esqueleto.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Euler, Vector, noise
import personaje_lib as L
from personaje_lib import mezcla, hexc, F, duro, r_fijo, ss
from armas import RX, RY, PI
from torre import FB, RZ

# ---- materiales propios: pintura que salta en los cantos y madera con la veta a lo largo de X o de Z ----
def _pintura(loc, nh, base, k, rug, met, curv, ao):
    w = ss(0.12, 0.5, curv) * (0.45 + 0.55 * noise.noise(loc * 38)); base = mezcla(base, (0.5, 0.51, 0.5), min(0.8, 0.8 * w))
    if ao < 0.72: base = mezcla(base, (0.23, 0.16, 0.11), min(0.45, (0.72 - ao) * (0.7 + 0.5 * noise.noise(loc * 17))))
    return base, k * (1 + 0.06 * noise.noise(loc * 31)), rug - 0.2 * w + 0.12 * max(0.0, noise.noise(loc * 9)), min(1.0, met + 0.75 * w), nh
def _veta(eje):
    def fx(loc, nh, base, k, rug, met, curv, ao):
        q = Vector((loc.x * (6 if eje == 0 else 64), loc.y * 64, loc.z * (6 if eje == 2 else 64))); v1 = noise.noise(q); v2 = noise.noise(q * 4.3); w = ss(0.1, 0.6, curv)
        return mezcla(base, (0.74, 0.6, 0.42), 0.4 * w), k * (1 + 0.2 * v1 + 0.09 * v2), rug + 0.2 * w - 0.1 * max(0.0, v1), met, nh + noise.noise_vector(q * 4.3) * 0.05
    return fx
L.MATS.update(pintura=(0.6, 0.1), maderax=L.MATS["madera"], maderaz=L.MATS["madera"], loza=(0.22, 0.0))
L.MAT_FX.update(pintura=_pintura, maderax=_veta(0), maderaz=_veta(2))

_M = {}
def M(col, mat="polimero", liso=False, b="#000000", k=0.0, esc=6.0):
    """color con su material; k > 0 lo mancha hacia b (mugre, óxido, humedad) con manchones de 1/esc metros"""
    c = (col, mat, liso, b, k, esc)
    if c not in _M:
        def f(p, n):
            if not k: return hexc(col)
            return mezcla(col, b, min(1.0, k * max(0.0, noise.noise(p * esc) + 0.5 * noise.noise(p * esc * 3.1) - 0.05) * 1.6))
        f.mat = mat; f.liso = liso; _M[c] = ("%s %s %s %s %s" % (col, mat, liso, b, k), f)
    return _M[c]
PI_ = lambda col, ox="#6e4630", k=0.7, esc=5.0: M(col, "pintura", b=ox, k=k, esc=esc)        # chapa pintada y oxidada
MA = lambda col, eje="x", k=0.5: M(col, {"x": "maderax", "y": "madera", "z": "maderaz"}[eje], b="#2c2018", k=k, esc=3.0)   # tabla
TE = lambda col, k=0.45, liso=True: M(col, "tela", liso, "#2a2620", k, 4.0)                 # tela usada
FIERRO, ACERO, INOX, GOMA, NEGRO = M("#3f4447", "metal", b="#6e4630", k=0.9, esc=9), M("#8b9197", "metal"), M("#aab4b6", "acero"), M("#1c1e20", "goma"), M("#1e2023", "polimero")
COBRE, LATON, LOZA, CARTON = M("#b0683a", "metal", b="#3f6a58", k=0.5, esc=14), M("#b08a3c", "laton"), M("#d9d2bf", "loza", b="#6a5a44", k=0.4), M("#9a7a52", "pano", b="#4a3a28", k=0.6)
def LUZ(col): return M(col, "luz")


def cojin(f, c, tam, r, rot=None, seg=2):
    """caja mullida (cojín, saco, colchón): cantos redondos de verdad, no pintados"""
    F.caja(f, c, tam, r, rot, seg); return f


class FM(FB):
    """como FB, pero los cilindros llevan más lados cuanto más gruesos (un tambor de 10 lados se nota)"""
    def cil(s, a, b, ra, rb=None, tapas=True):
        n = s.seg; s.seg = 10 if max(ra, rb or 0) < 0.06 else 14 if max(ra, rb or 0) < 0.15 else 20; F.cil(s, a, b, ra, rb, tapas); s.seg = n; return s


class Mueble(dict):
    """un F por material; al cerrar cada uno queda como pieza rígida (lisa si su material lo pide)"""
    def __missing__(s, k): s[k] = FM(10); return s[k]
    def cierra(s):
        for i, (k, f) in enumerate(s.items()): duro("p%d" % i, f, k[1], r_fijo("hips"), liso=k[1].liso, mat=k[1].mat)


def jarro(A, x, y, z, col="#5a6f7a", r=0.04, h=0.09):
    A[M(col, "loza", b="#2a2420", k=0.3, esc=30)].torno([(0, 0), (r, 0), (r * 1.06, h), (r * 0.9, h), (r * 0.86, 0.012), (0, 0.012)], (x, y, z), n=10)
    A[M(col, "loza")].toro((x + r * 1.5, y, z + h * 0.52), h * 0.3, 0.006, RX(PI / 2), n=8, m=4)


def lata(A, x, y, z, col, r=0.05, h=0.11):
    A[M(col, "pintura", b="#5a3a24", k=0.5, esc=25)].cil((x, y, z + 0.006), (x, y, z + h - 0.006), r)
    A[ACERO].cil((x, y, z), (x, y, z + 0.006), r * 1.03).cil((x, y, z + h - 0.006), (x, y, z + h), r * 1.03)


def tronco(A, a, b, r):
    def f(p, n, a=Vector(a), d=(Vector(b) - Vector(a)).normalized()):
        if abs(n.dot(d)) > 0.7:   # corte: anillos
            q = (p - a) - d * (p - a).dot(d); return mezcla("#c09a68", "#8a6a44", 0.5 + 0.5 * math.sin(q.length * 260)) + ("madera",)
        return mezcla("#4a3828", "#2e241c", max(0.0, noise.noise(p * 22))) + ("pano",)
    f.mat = "pano"; f.liso = False; A[("tronco%s" % (a,), f)].cil(a, b, r)



def reloj(A, x, y, z, r=0.05):
    """manómetro o medidor mirando al frente (-Y)"""
    A[NEGRO].cil((x, y, z), (x, y - 0.02, z), r); A[LOZA].cil((x, y - 0.02, z), (x, y - 0.024, z), r * 0.84); A[M("#9c3328", "polimero")].caja((x + r * 0.15, y - 0.026, z + r * 0.2), (r * 0.08, 0.002, r * 0.7), 0, RY(0.6))


def frasco(A, x, y, z, col="#b8843a", r=0.03, h=0.1, tapa="#1e2023"):
    A[M(col, "plastico", True, "#3a2a18", 0.25, 30)].torno([(0, 0), (r, 0), (r, h * 0.72), (r * 0.45, h * 0.9), (r * 0.45, h), (0, h)], (x, y, z), n=10); A[M(tapa, "polimero")].cil((x, y, z + h), (x, y, z + h + 0.012), r * 0.52)


def principal(piezas, grande, tope):
    """hornea las piezas pedidas: -- <pieza,pieza|todas> <carpeta .glb> [carpeta para fotos de control]"""
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    cual = argv[0].split(",") if argv else ["todas"]; sal = os.path.abspath(argv[1] if len(argv) > 1 else "modelos"); foto = os.path.abspath(argv[2]) if len(argv) > 2 else ""
    for nombre, fn in piezas.items():
        if "todas" not in cual and nombre not in cual: continue
        bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear()
        g = nombre in grande; L.TEXTURA = 1024 if g else 512; L.LADOS = {"color": 768 if g else 512, "relieve": 512 if g else 256, "material": 256}; L.BISEL = 0.007; L.CALIDAD = 82
        L.HUESOS, L.ORDEN = {"hips": (None, (0, 0, 0))}, ["hips"]
        A = Mueble(); fn(A); A.cierra()
        ruta = os.path.join(sal, "prop_" + nombre + ".glb"); datos = L.terminar(ruta, piel=False, alcance=0.25, desgaste=0.3)
        n = len(datos[3]) // 3; t = tope.get(nombre, 8000 if g else 4000)
        print("PROP %s: %d triangulos (tope %d), %d KB%s" % (nombre, n, t, os.path.getsize(ruta) // 1024, "  SE PASA" if n > t else ""))
        if foto: L.icono(datos[:4], os.path.join(foto, nombre + ".png"), res=(640, 640), desde=(0.5, -1.0, 0.45), margen=1.1)
