# Metrorunners · tools/blender/objetos.py — íconos de la mochila: cada objeto se modela por script y se renderiza solo, con fondo transparente.
# Uso (desde la raíz del repo; carpeta con ruta completa):
#   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/objetos.py -- <objeto|todos> <carpeta de íconos: img/objetos>
# Sale img/objetos/<id>.png (128×128), con los mismos ids de js/backpack.js y CONFIG.municion. Los íconos de las armas los hace armas.py.
# Sin marcas: todo es genérico.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector, Euler
import personaje_lib as L
from personaje_lib import F
from armas import Arma, RX, RY, PI, oxido

LATON, COBRE, ACERO, ACERO2, NEGRO, BLANCO, VERDE = "#b8923f", "#b06a3c", "#8b9197", "#5f656b", "#24272b", "#e4e6df", "#2f8f63"
RZ = lambda a: Euler((0, 0, a))


def bala(A, x, y, r, h, punta, col=COBRE, vaina=LATON, cuello=1.0):
    A[vaina].cil((x, y, 0), (x, y, h), r).cil((x, y, 0), (x, y, r * 0.35), r * 1.08)
    if cuello < 1: A[vaina].cil((x, y, h), (x, y, h + r * 0.9), r, r * cuello)
    z = h + (r * 0.9 if cuello < 1 else 0); rr = r * cuello * 0.96
    A[col].cil((x, y, z), (x, y, z + punta * 0.55), rr, rr * 0.8).esf((x, y, z + punta * 0.55), (rr * 0.8, rr * 0.8, punta * 0.45))


def medkit(A):
    A[BLANCO].caja((0, 0, 0.075), (0.24, 0.1, 0.15), 0.02)
    A[ACERO2].caja((0, 0, 0.075), (0.245, 0.104, 0.012), 0.003)
    A[VERDE].caja((0, -0.052, 0.075), (0.075, 0.008, 0.024), 0.002).caja((0, -0.052, 0.075), (0.024, 0.008, 0.075), 0.002)
    A[ACERO].tubo([(-0.045, 0, 0.15), (-0.045, 0, 0.175), (0.045, 0, 0.175), (0.045, 0, 0.15)], 0.007)
    for s in (-1, 1): A[ACERO].caja((s * 0.08, -0.053, 0.1), (0.022, 0.008, 0.03), 0.003)


def energy(A):
    A["#3a3f45"].cil((0, 0, 0.004), (0, 0, 0.118), 0.031)
    A[ACERO].cil((0, 0, 0), (0, 0, 0.006), 0.029, 0.031).cil((0, 0, 0.118), (0, 0, 0.126), 0.031, 0.026).toro((0, 0, 0.127), 0.025, 0.003, n=16, m=4)
    A["#e0b23a"].cil((0, 0, 0.04), (0, 0, 0.085), 0.0318)
    A["#24272b"].caja((0, -0.031, 0.062), (0.014, 0.004, 0.034), 0.001, RZ(0)).caja((0.006, -0.031, 0.07), (0.012, 0.004, 0.012), 0.001).caja((-0.006, -0.031, 0.054), (0.012, 0.004, 0.012), 0.001)
    A[ACERO2].caja((0.006, 0, 0.128), (0.016, 0.01, 0.002), 0.0008)


def scrap(A):
    ox = ("ox", oxido(ACERO2, 0.9)); ox2 = ("ox2", oxido("#70757b", 0.6))
    A[ox].toro((0, 0, 0.012), 0.05, 0.014, None, (1, 1, 0.8), n=20, m=6)
    for i in range(10):
        a = i * PI / 5; A[ox].caja((math.cos(a) * 0.068, math.sin(a) * 0.068, 0.012), (0.02, 0.018, 0.02), 0.003, RZ(a))
    A[ox2].cil((0.06, -0.05, 0.03), (-0.05, -0.09, 0.03), 0.016).caja((-0.03, 0.07, 0.02), (0.11, 0.05, 0.006), 0.002, Euler((0.25, 0.1, 0.5)))
    A[ACERO].cil((0.07, 0.05, 0.0), (0.07, 0.05, 0.05), 0.008).cil((0.07, 0.05, 0.05), (0.07, 0.05, 0.06), 0.015)
    A[ox2].caja((-0.085, -0.02, 0.012), (0.03, 0.03, 0.024), 0.004, RZ(0.4))


def circuit(A):
    A["#2c6b48"].caja((0, 0, 0.004), (0.16, 0.11, 0.008), 0.003)
    A[NEGRO].caja((-0.03, 0.01, 0.014), (0.045, 0.045, 0.012), 0.002).caja((0.045, -0.025, 0.012), (0.03, 0.02, 0.008), 0.002).caja((0.04, 0.03, 0.012), (0.022, 0.014, 0.008), 0.002)
    A[LATON].caja((0, -0.052, 0.006), (0.1, 0.008, 0.006), 0.001)
    for i in range(6): A[LATON].caja((-0.062 + i * 0.012, 0.045, 0.01), (0.005, 0.012, 0.004), 0.001)
    for (x, y, c) in ((0.065, 0.005, "#3a6ea5"), (-0.065, -0.03, "#3a3f45"), (0.012, -0.028, "#a3552f")): A[c].cil((x, y, 0.008), (x, y, 0.03), 0.008)
    A[ACERO].caja((-0.03, 0.01, 0.021), (0.03, 0.03, 0.002), 0.0005)
    for (x, y) in ((-0.072, 0.047), (0.072, 0.047), (-0.072, -0.047), (0.072, -0.047)): A[ACERO].cil((x, y, 0.004), (x, y, 0.0095), 0.004)


def kit(A):
    A["#4f3524"].caja((0, 0, 0.012), (0.2, 0.12, 0.024), 0.008)
    A["#6b4a32"].caja((0, 0, 0.026), (0.2, 0.03, 0.006), 0.002)
    A[ACERO].loft([(-0.07, -0.04, 0.034), (-0.01, 0.01, 0.034), (0.04, 0.05, 0.034)], (0.012, 0.005), 0.002).toro((0.055, 0.062, 0.034), 0.016, 0.006, None, (1, 1, 0.6), n=14, m=5)
    A["#d9682a"].cil((-0.075, 0.04, 0.036), (-0.03, 0.01, 0.036), 0.011)
    A[ACERO2].cil((-0.03, 0.01, 0.036), (0.06, -0.05, 0.036), 0.0045)
    A[BLANCO].cil((0.07, 0.0, 0.03), (0.07, 0.0, 0.042), 0.02); A[NEGRO].caja((0.07, 0.005, 0.043), (0.003, 0.016, 0.002), 0.0005)


def cartucho(A):
    A["#4a4f55"].cil((0, 0, 0), (0, 0, 0.06), 0.055).cil((0, 0, 0.06), (0, 0, 0.072), 0.055, 0.04)
    for i in range(4): A["#383c41"].toro((0, 0, 0.01 + i * 0.013), 0.055, 0.003, n=22, m=4)
    A[ACERO].cil((0, 0, 0.072), (0, 0, 0.095), 0.022).toro((0, 0, 0.08), 0.022, 0.003, n=14, m=4).toro((0, 0, 0.088), 0.022, 0.003, n=14, m=4)
    A[BLANCO].cil((0, 0, 0.022), (0, 0, 0.046), 0.0558)
    A["#2c8a96"].cil((0, 0, 0.03), (0, 0, 0.038), 0.0562)
    A[NEGRO].cil((0, 0, -0.002), (0, 0, 0.001), 0.045)


def _chaleco(A, col, col2, placas):
    f = F(); f.esf((0, 0, 0.2), (0.17, 0.1, 0.2)).esf((0, 0, 0.08), (0.16, 0.095, 0.1))
    for s in (-1, 1): f.cap((s * 0.09, 0, 0.33), (s * 0.1, 0, 0.4), 0.04, 0.035)
    L.blando("cuerpo", f, col, None, tris=900, voxel=0.008, suav=4, pliegue=L.pliegues(0.004, 18, 8, 2.0))
    t = L.arbol()
    for z in (0.1, 0.2): L.duro("cinta", L.banda(t, (0, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.03, 0.006, n=30), col2, None)
    if placas:
        A[col2].caja((0, -0.098, 0.22), (0.2, 0.03, 0.2), 0.02).caja((0, 0.098, 0.22), (0.2, 0.03, 0.22), 0.02)
        A[ACERO2].caja((0, -0.115, 0.26), (0.09, 0.006, 0.03), 0.002)
    else:
        for s in (-1, 1): A[col2].caja((s * 0.07, -0.1, 0.13), (0.07, 0.03, 0.08), 0.01).caja((s * 0.07, -0.116, 0.16), (0.072, 0.006, 0.03), 0.002)
    A["#d5d9d6"].caja((0, -0.1 - (0.016 if placas else 0), 0.31 if not placas else 0.335), (0.12, 0.004, 0.014), 0.001)


def vest(A): _chaleco(A, "#5a6048", "#454a38", False)
def plates(A): _chaleco(A, "#3a3f45", "#2b2e33", True)


def b9(A):
    for (x, y) in ((-0.014, 0), (0.014, 0.004), (0, -0.02)): bala(A, x, y, 0.0048, 0.019, 0.011)
    bala(A, 0.03, -0.025, 0.0048, 0.019, 0.011)


def b556(A):
    for (x, y) in ((-0.012, 0), (0.012, 0.004), (0, -0.018)): bala(A, x, y, 0.0047, 0.036, 0.018, cuello=0.62)


def b308(A):
    for (x, y) in ((-0.014, 0), (0.014, 0.004), (0, -0.02)): bala(A, x, y, 0.006, 0.042, 0.022, cuello=0.68)


def c12(A):
    for (x, y) in ((-0.024, 0), (0.024, 0.004), (0, -0.034)):
        A[LATON].cil((x, y, 0), (x, y, 0.016), 0.0105).cil((x, y, 0), (x, y, 0.003), 0.0115)
        A["#9a2a22"].cil((x, y, 0.016), (x, y, 0.062), 0.0102).cil((x, y, 0.062), (x, y, 0.066), 0.0102, 0.008)
        A["#7a211b"].cil((x, y, 0.066), (x, y, 0.0665), 0.008)


def flechas(A):
    for k, (dx, a) in enumerate(((-0.05, -0.16), (0, 0.0), (0.05, 0.17))):
        R = RY(a); t = lambda z, dx=dx, a=a: (dx + math.sin(a) * z, k * 0.008, math.cos(a) * z)
        A["#7a5a3a"].cil(t(0.02), t(0.3), 0.006)
        A[ACERO].cil(t(0.3), t(0.35), 0.013, 0.0005)
        for s in (-1, 1): A["#d9682a"].caja(tuple(Vector(t(0.06)) + Vector((s * 0.014 * math.cos(a), 0, -s * 0.014 * math.sin(a)))), (0.026, 0.003, 0.07), 0.001, R)
        A[BLANCO].caja(t(0.06), (0.003, 0.028, 0.07), 0.001, R)
    A["#4f3524"].toro((0, 0.008, 0.17), 0.034, 0.008, None, (1, 0.5, 1.4), n=16, m=4)


def clavos(A):
    for i in range(9):
        x = -0.04 + i * 0.01
        A[ACERO].cil((x, 0, 0.004), (x, 0, 0.07), 0.0022).cil((x, 0, 0.07), (x, 0, 0.073), 0.0048).cil((x, 0, 0.004), (x, 0, -0.006), 0.0022, 0.0002)
    A["#b08a3c"].caja((0, 0, 0.05), (0.094, 0.006, 0.006), 0.001).caja((0, 0, 0.025), (0.094, 0.006, 0.006), 0.001)


def dardos(A):
    for (x, c) in ((-0.03, "#d86a3a"), (-0.008, "#3f9e74")):
        A[ACERO].cil((x, 0, 0.07), (x, 0, 0.11), 0.0016, 0.0004)
        A["#cfd3d0"].cil((x, 0, 0.022), (x, 0, 0.07), 0.006)
        A[c].cil((x, 0, 0.0), (x, 0, 0.024), 0.009, 0.005).cil((x, 0, 0.036), (x, 0, 0.056), 0.0063)
    A[ACERO].cil((0.03, 0, 0.0), (0.03, 0, 0.062), 0.012).esf((0.03, 0, 0.0), (0.012, 0.012, 0.008)).cil((0.03, 0, 0.062), (0.03, 0, 0.074), 0.012, 0.005).cil((0.03, 0, 0.074), (0.03, 0, 0.086), 0.005)


def pintura(A):
    A["#3a3d44"].cil((0, 0, 0), (0, 0, 0.05), 0.045, 0.05)
    A["#2b2e33"].toro((0, 0, 0.05), 0.05, 0.004, n=20, m=4)
    import random; rnd = random.Random(4)
    for i in range(16):
        a = rnd.random() * 6.28; r = rnd.random() ** 0.5 * 0.036
        A[("#c2358f", "#3aa6a0", "#e0b23a", "#e2e0d6")[i % 4]].esf((math.cos(a) * r, math.sin(a) * r, 0.05 + rnd.random() * 0.012), 0.0095)
    for (x, y, c) in ((0.075, -0.02, "#3aa6a0"), (0.066, 0.03, "#c2358f"), (-0.07, -0.03, "#e0b23a")): A[c].esf((x, y, 0.0095), 0.0095)


def b38(A):
    for (x, y) in ((-0.016, 0), (0.016, 0.004), (0, -0.024)): bala(A, x, y, 0.0056, 0.029, 0.012, "#7d7f82")


def b22(A):
    for (x, y) in ((-0.015, 0), (-0.003, 0.006), (0.009, 0.001), (-0.009, -0.013), (0.004, -0.014)): bala(A, x, y, 0.0033, 0.0155, 0.011, "#8a8c90")


def virotes(A):
    for k, (dx, a) in enumerate(((-0.045, -0.2), (0, 0.0), (0.045, 0.2))):
        R = RY(a); t = lambda z, dx=dx, a=a: (dx + math.sin(a) * z, k * 0.01, math.cos(a) * z)
        A["#2b2e33"].cil(t(0), t(0.19), 0.0062); A[ACERO].cil(t(0.19), t(0.232), 0.0125, 0.0005); A["#d9682a"].cil(t(-0.006), t(0.008), 0.0072)
        for s in (-1, 1): A["#d9682a"].caja(tuple(Vector(t(0.042)) + Vector((s * 0.014 * math.cos(a), 0, -s * 0.014 * math.sin(a)))), (0.02, 0.003, 0.052), 0.001, R)


def beng12(A):
    for (x, y) in ((-0.026, 0), (0.026, 0.004), (0, -0.036)):
        A[LATON].cil((x, y, 0), (x, y, 0.014), 0.0118).cil((x, y, 0), (x, y, 0.003), 0.013)
        A["#d4622a"].cil((x, y, 0.014), (x, y, 0.06), 0.0114); A["#e0d6bc"].cil((x, y, 0.03), (x, y, 0.042), 0.0116)
        A["#2b2e33"].cil((x, y, 0.06), (x, y, 0.064), 0.0114, 0.009)


OBJETOS = {"medkit": medkit, "energy": energy, "scrap": scrap, "circuit": circuit, "kit": kit, "cartucho": cartucho, "vest": vest, "plates": plates,
           "b9": b9, "c12": c12, "b556": b556, "b308": b308, "flechas": flechas, "clavos": clavos, "dardos": dardos, "pintura": pintura,
           "b38": b38, "b22": b22, "virotes": virotes, "beng12": beng12}

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    cual = argv[0] if argv else "todos"; sal = os.path.abspath(argv[1] if len(argv) > 1 else "img/objetos")
    tmp = os.path.join(bpy.app.tempdir, "objeto.glb")
    for nombre, fn in OBJETOS.items():
        if cual not in ("todos", nombre): continue
        bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear()
        A = Arma(); fn(A); A.cierra()
        datos = L.terminar(tmp, piel=False, alcance=0.05, desgaste=0.25)
        L.icono(datos, os.path.join(sal, nombre + ".png"), res=(128, 128), desde=(0.55, -1.0, 0.62), margen=1.14)
