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


def venda(A):
    for (x, y, z, r) in ((-0.035, 0, 0.034, 0.034), (0.04, 0.012, 0.03, 0.03)):
        A["#e6dfcb"].cil((x, y - 0.035, z), (x, y + 0.035, z), r); A["#b9b09a"].cil((x, y - 0.0365, z), (x, y - 0.034, z), r * 0.62); A["#e6dfcb"].cil((x, y - 0.0385, z), (x, y - 0.036, z), r * 0.4)
    A["#e6dfcb"].caja((0.085, 0.012, 0.004), (0.09, 0.066, 0.004), 0.001)


def antidoto(A):
    A["#4fae80"].cil((0, 0, 0.004), (0, 0, 0.052), 0.024); A["#cfd9d6"].cil((0, 0, 0.052), (0, 0, 0.07), 0.024, 0.013).cil((0, 0, 0.07), (0, 0, 0.08), 0.013)
    A[ACERO].cil((0, 0, 0.08), (0, 0, 0.096), 0.0165); A[BLANCO].cil((0, 0, 0.016), (0, 0, 0.042), 0.0246)
    A[VERDE].caja((0, -0.0245, 0.029), (0.018, 0.003, 0.006), 0.001).caja((0, -0.0245, 0.029), (0.006, 0.003, 0.018), 0.001)
    A["#cfd9d6"].cil((-0.05, -0.045, 0.01), (0.04, -0.045, 0.01), 0.009); A[ACERO].cil((0.04, -0.045, 0.01), (0.085, -0.045, 0.01), 0.0016); A[NEGRO].cil((-0.072, -0.045, 0.01), (-0.05, -0.045, 0.01), 0.004).cil((-0.076, -0.045, 0.01), (-0.072, -0.045, 0.01), 0.011)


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


# ---- lo que solo sirve en PM-01 (CONFIG.inventario.valor)
def conservas(A):
    A["#8a6a42"].caja((0, 0, 0.03), (0.3, 0.2, 0.06), 0.004)
    for i in range(3):
        for j in range(2):
            x, y = -0.095 + i * 0.095, -0.047 + j * 0.094
            A[ACERO].cil((x, y, 0.01), (x, y, 0.125), 0.042).toro((x, y, 0.125), 0.041, 0.003, n=18, m=4)
            A[("#9a4a2c", "#4f7a4a", "#b8923f")[(i + j) % 3]].cil((x, y, 0.03), (x, y, 0.108), 0.0428)
    A["#7a5c38"].caja((0, -0.1, 0.035), (0.3, 0.008, 0.07), 0.002)


def abrigo(A):
    for k, (c, w) in enumerate((("#4a5a44", 0.3), ("#6b4a32", 0.29), ("#3f4d5c", 0.28))):
        z = 0.03 + k * 0.05
        A[c].caja((0, 0, z), (w, 0.22, 0.048), 0.022).cil((-w / 2 + 0.02, -0.105, z), (w / 2 - 0.02, -0.105, z), 0.024)
    A["#cfc6b0"].caja((0, -0.02, 0.152), (0.12, 0.15, 0.02), 0.009)
    for x in (-0.08, 0.08): A[NEGRO].caja((x, 0, 0.08), (0.018, 0.25, 0.165), 0.006)


def libros(A):
    for k, (c, r) in enumerate((("#2f5d62", 0.08), ("#8a3b2a", -0.1), ("#b8923f", 0.2))):
        z = 0.02 + k * 0.038
        A[c].caja((0, 0, z), (0.2, 0.14, 0.036), 0.003, RZ(r)); A["#e6dfcb"].caja((0.004 * math.cos(r), -0.004, z), (0.198, 0.144, 0.026), 0.001, RZ(r))


def antibiot(A):
    A["#c8793a"].cil((0, 0, 0), (0, 0, 0.085), 0.034); A[BLANCO].cil((0, 0, 0.085), (0, 0, 0.11), 0.037).cil((0, 0, 0.022), (0, 0, 0.066), 0.0346)
    A[VERDE].caja((0, -0.0348, 0.044), (0.026, 0.004, 0.008), 0.001).caja((0, -0.0348, 0.044), (0.008, 0.004, 0.026), 0.001)
    A["#cfd5d8"].caja((0.06, -0.035, 0.006), (0.075, 0.05, 0.005), 0.002, RZ(0.3))
    for i in range(3):
        for j in range(2): A["#e8e2d2"].esf((0.04 + i * 0.021 - j * 0.006, -0.051 + j * 0.024 + i * 0.006, 0.01), (0.008, 0.008, 0.005))


def joyas(A):
    ORO = "#d9ab3e"
    A["#3a2430"].caja((0, 0, 0.02), (0.15, 0.11, 0.04), 0.008)
    A["#5a3346"].caja((0, 0, 0.041), (0.13, 0.09, 0.006), 0.003)
    for (x, y) in ((-0.035, 0.012), (0.0, -0.02)): A[ORO].toro((x, y, 0.062), 0.018, 0.004, RX(PI / 2 - 0.3), n=20, m=6); A["#bfe3e6"].esf((x, y - 0.006, 0.083), 0.0075)
    for i in range(14):
        a = i * 0.36; A[ORO].esf((0.04 + math.cos(a) * 0.022, 0.005 + math.sin(a) * 0.032, 0.049), 0.0058)
    A["#9c2f3c"].esf((0.04, -0.034, 0.05), 0.009)


def disco(A):
    A[ACERO2].caja((0, 0, 0.012), (0.1, 0.146, 0.024), 0.004); A[ACERO].cil((0, 0.022, 0.024), (0, 0.022, 0.028), 0.042).cil((0, 0.022, 0.028), (0, 0.022, 0.032), 0.012)
    A[NEGRO].caja((0.022, -0.03, 0.027), (0.016, 0.06, 0.005), 0.002, RZ(0.5)); A["#2c6b48"].caja((-0.025, -0.052, 0.025), (0.034, 0.028, 0.003), 0.001)
    for (x, y) in ((-0.043, 0.066), (0.043, 0.066), (-0.043, -0.066), (0.043, -0.066)): A[NEGRO].cil((x, y, 0.023), (x, y, 0.026), 0.004)


def portatil(A):
    A["#4a4f55"].caja((0, -0.06, 0.008), (0.3, 0.2, 0.016), 0.005); A[NEGRO].caja((0, -0.04, 0.0165), (0.26, 0.1, 0.003), 0.001)
    R = RX(-0.3); A["#4a4f55"].caja((0, 0.07, 0.1), (0.3, 0.01, 0.2), 0.005, R); A["#16303a"].caja((0, 0.063, 0.1), (0.27, 0.004, 0.17), 0.001, R)
    A["#3b4045"].caja((0, -0.125, 0.0165), (0.08, 0.05, 0.002), 0.001)
    for i in range(4): A["#6a7076"].caja((0, -0.075 + i * 0.022, 0.0185), (0.24, 0.013, 0.003), 0.001)


def herram(A):
    R = "#a33a28"
    A[R].caja((0, 0, 0.07), (0.38, 0.17, 0.14), 0.01); A["#7f2c1f"].caja((0, 0, 0.145), (0.39, 0.18, 0.02), 0.006)
    A[ACERO2].tubo([(-0.1, 0, 0.15), (-0.1, 0, 0.2), (0.1, 0, 0.2), (0.1, 0, 0.15)], 0.011)
    for x in (-0.12, 0.12): A[ACERO].caja((x, -0.088, 0.125), (0.035, 0.01, 0.05), 0.003)
    A[ACERO].cil((-0.15, -0.05, 0.165), (0.13, -0.05, 0.165), 0.008).toro((0.145, -0.05, 0.165), 0.018, 0.006, None, (1, 1, 0.6), n=14, m=5)


def bencina(A):
    R = "#8f3325"
    A[R].caja((0, 0, 0.17), (0.26, 0.13, 0.34), 0.025)
    for s in (-1, 1): A["#7a2a1e"].caja((0, -0.066, 0.17), (0.018, 0.012, 0.3), 0.004, RY(s * 0.66))
    for x in (-0.045, 0, 0.045): A[R].tubo([(x - 0.05, 0, 0.34), (x - 0.045, 0, 0.375), (x + 0.045, 0, 0.375), (x + 0.05, 0, 0.34)], 0.008)
    A[ACERO2].cil((0.1, 0, 0.33), (0.125, 0, 0.385), 0.022); A[NEGRO].cil((0.125, 0, 0.385), (0.131, 0, 0.4), 0.026)


def radiomil(A):
    V = "#4d5a3c"
    A[V].caja((0, 0, 0.16), (0.27, 0.12, 0.32), 0.014); A["#39432d"].caja((0, -0.062, 0.235), (0.23, 0.01, 0.13), 0.004)
    A["#c8b26a"].caja((-0.05, -0.069, 0.26), (0.09, 0.005, 0.045), 0.002)
    for (x, z) in ((0.045, 0.265), (0.085, 0.265), (0.045, 0.21), (0.085, 0.21)): A[NEGRO].cil((x, -0.066, z), (x, -0.086, z), 0.014)
    for i in range(5): A[NEGRO].caja((0, -0.062, 0.06 + i * 0.018), (0.16, 0.006, 0.007), 0.001)
    A[NEGRO].cil((-0.11, 0.02, 0.32), (-0.11, 0.02, 0.5), 0.006, 0.004).tubo([(0.1, -0.02, 0.32), (0.17, -0.06, 0.28), (0.18, -0.06, 0.14), (0.15, -0.06, 0.07)], 0.007)


def pieza(A): # escuadra de refuerzo: dos planchas en ángulo con cartabones y pernos
    ox = ("ox", oxido(ACERO2, 0.5))
    A[ox].caja((0, 0, 0.012), (0.26, 0.2, 0.024), 0.004).caja((0, 0.09, 0.11), (0.26, 0.024, 0.2), 0.004)
    for x in (-0.08, 0.08): A[ox].caja((x, 0.045, 0.055), (0.018, 0.09, 0.09), 0.003)
    A["#c8962f"].caja((0, 0.076, 0.185), (0.2, 0.005, 0.03), 0.001)
    for x in (-0.1, 0, 0.1): A[ACERO].cil((x, -0.06, 0.024), (x, -0.06, 0.042), 0.017).cil((x, 0.078, 0.13), (x, 0.062, 0.13), 0.015)


def polvora(A): # tarro de pólvora con su tapa y un montoncito derramado
    A["#6b4a32"].cil((0, 0, 0), (0, 0, 0.1), 0.042); A[LATON].cil((0, 0, 0.1), (0, 0, 0.116), 0.044).cil((0, 0, 0.008), (0, 0, 0.016), 0.0432)
    A["#cfc6b0"].cil((0, 0, 0.032), (0, 0, 0.078), 0.0428); A[NEGRO].caja((0, -0.0425, 0.055), (0.03, 0.004, 0.022), 0.001)
    A["#3a3b3d"].cil((0.07, -0.045, 0), (0.07, -0.045, 0.022), 0.036, 0.004)


def rota(A): # pistola oxidada y partida: corredera corrida, sin cargador y una cacha salida
    ox = ("ox", oxido(ACERO2, 0.9)); ox2 = ("ox2", oxido("#4a4f55", 0.7))
    A[ox].caja((0.03, 0, 0.125), (0.19, 0.03, 0.034), 0.004); A[ACERO2].cil((-0.1, 0, 0.12), (-0.06, 0, 0.12), 0.008)
    A[ox2].caja((0.0, 0, 0.1), (0.17, 0.026, 0.02), 0.003).caja((0.065, 0, 0.05), (0.05, 0.028, 0.1), 0.005, RY(0.25))
    A[ox2].tubo([(0.035, 0, 0.09), (0.03, 0, 0.066), (-0.005, 0, 0.066), (-0.012, 0, 0.09)], 0.004)
    A["#5a3f2c"].caja((-0.03, -0.05, 0.006), (0.085, 0.045, 0.01), 0.004, RZ(0.5)); A[ACERO].cil((-0.09, -0.05, 0.005), (-0.06, -0.075, 0.005), 0.005)


def goma(A): # tira de caucho negro del Ahogado, enrollada y mojada, con un mechón
    A["#17191a"].toro((0, 0, 0.022), 0.055, 0.02, None, (1, 1, 1.1), n=28, m=8).toro((0.006, 0.004, 0.056), 0.046, 0.018, None, (1, 1, 1.1), n=28, m=8)
    A["#17191a"].tubo([(0.05, -0.02, 0.02), (0.09, -0.05, 0.018), (0.12, -0.035, 0.016)], 0.016); A["#5d7a68"].toro((0, 0, 0.04), 0.062, 0.004, None, (1, 1, 1), n=28, m=5)


def valvula(A): # válvula de bronce de su bomba: cuerpo, volante rojo y dos bocas con pernos
    A[LATON].cil((-0.085, 0, 0.05), (0.085, 0, 0.05), 0.026).esf((0, 0, 0.05), (0.044, 0.04, 0.044)).cil((0, 0, 0.08), (0, 0, 0.125), 0.014)
    for s in (-1, 1): A[ACERO2].cil((s * 0.085, 0, 0.05), (s * 0.1, 0, 0.05), 0.046); A[COBRE].cil((s * 0.07, 0, 0.05), (s * 0.085, 0, 0.05), 0.034)
    A["#9c3527"].toro((0, 0, 0.13), 0.048, 0.008, n=28, m=8).caja((0, 0, 0.13), (0.09, 0.01, 0.008), 0.002).caja((0, 0, 0.13), (0.01, 0.09, 0.008), 0.002)


def hueso(A): # dos placas de hueso del Ariete, astilladas, amarradas con cuero
    H, H2, C = "#cdbf9f", "#b3a27f", "#33231a"
    A[H].caja((0, 0.012, 0.03), (0.19, 0.085, 0.024), 0.011, Euler((0.12, 0.04, 0.22))).caja((0.085, 0.045, 0.034), (0.05, 0.05, 0.018), 0.007, Euler((0.2, 0.3, 0.75)))
    A[H2].caja((-0.012, -0.012, 0.06), (0.15, 0.07, 0.022), 0.01, Euler((-0.08, 0.06, -0.3))).cil((-0.075, 0.018, 0.062), (-0.125, 0.045, 0.05), 0.017, 0.002)
    A[C].caja((0.022, 0, 0.046), (0.018, 0.125, 0.062), 0.006, RZ(0.05)); A[ACERO2].cil((0.022, -0.066, 0.046), (0.022, -0.061, 0.046), 0.008)


def saco(A): # cuero de un saco de presión: un fuelle desinflado con su boca de fierro y una manguera cortada
    A["#6e4a3a"].esf((0, 0, 0.045), (0.09, 0.07, 0.045)); A["#593a2d"].toro((0, 0, 0.032), 0.074, 0.013, None, (1.1, 0.88, 1), n=28, m=8).toro((0, 0, 0.056), 0.066, 0.011, None, (1.1, 0.88, 1), n=28, m=8)
    A[ACERO2].cil((0.03, 0, 0.08), (0.042, 0, 0.115), 0.022).toro((0.042, 0, 0.115), 0.022, 0.005, RY(0.33), n=20, m=6)
    A[NEGRO].tubo([(0.042, 0, 0.112), (0.055, -0.01, 0.142), (0.095, -0.03, 0.138), (0.118, -0.045, 0.1)], 0.011)


def cobre(A): # rollo de alambre de cobre del Tendido, con una punta suelta
    for i, (r, z) in enumerate(((0.062, 0.01), (0.066, 0.024), (0.061, 0.038), (0.065, 0.052))): A[COBRE].toro((0.002 * (i % 2), 0, z), r, 0.0085, None, (1, 1, 1), n=32, m=7)
    A[COBRE].tubo([(0.06, -0.02, 0.052), (0.085, -0.055, 0.04), (0.125, -0.05, 0.022), (0.14, -0.02, 0.012)], 0.0075); A[NEGRO].caja((-0.062, 0, 0.031), (0.036, 0.022, 0.066), 0.006)


def aislador(A): # aislador de porcelana con sus campanas y el perno
    P = "#7d3f26"
    for i, r in enumerate((0.056, 0.05, 0.044)): A[P].cil((0, 0, 0.026 + i * 0.034), (0, 0, 0.042 + i * 0.034), r, r * 0.6)
    A[P].cil((0, 0, 0.02), (0, 0, 0.142), 0.027).esf((0, 0, 0.142), (0.027, 0.027, 0.014)); A[ACERO].cil((0, 0, 0), (0, 0, 0.024), 0.015).cil((0, 0, 0.004), (0, 0, 0.014), 0.024)
    A[COBRE].toro((0, 0, 0.122), 0.03, 0.0055, None, (1, 1, 1), n=24, m=6)


def plastico(A): # tira de plástico del Sudario, doblada y amarrada
    A["#c3ccc9"].caja((0, 0, 0.014), (0.17, 0.11, 0.024), 0.011, RZ(0.12)).caja((0.004, 0.004, 0.037), (0.155, 0.1, 0.02), 0.009, RZ(-0.08)); A["#dfe5e2"].caja((-0.004, 0, 0.056), (0.14, 0.09, 0.016), 0.007, RZ(0.05))
    A["#aab5b2"].caja((0.095, -0.05, 0.008), (0.07, 0.05, 0.006), 0.003, RZ(-0.5)); A["#5a4a34"].caja((0.012, 0, 0.034), (0.012, 0.118, 0.066), 0.005, RZ(0.04))


def careta(A): # máscara de gas de las que cuelgan del Sudario: goma, dos vidrios y el filtro
    G = "#23272a"
    A[G].esf((0, 0, 0.085), (0.066, 0.05, 0.08)).caja((0, 0.03, 0.12), (0.12, 0.02, 0.018), 0.006)
    for s in (-1, 1): A[ACERO2].cil((s * 0.029, -0.034, 0.104), (s * 0.034, -0.053, 0.106), 0.025); A["#8fb0a2"].cil((s * 0.034, -0.052, 0.106), (s * 0.0345, -0.056, 0.106), 0.02)
    A["#4d5a45"].cil((0, -0.044, 0.052), (0, -0.092, 0.036), 0.03); A[ACERO2].cil((0, -0.09, 0.0367), (0, -0.096, 0.0347), 0.026)


OBJETOS = {"hueso": hueso, "saco": saco, "cobre": cobre, "aislador": aislador, "plastico": plastico, "careta": careta, "goma": goma, "valvula": valvula, "polvora": polvora, "rota": rota, "pieza": pieza, "conservas": conservas, "abrigo": abrigo, "libros": libros, "antibiot": antibiot, "joyas": joyas, "disco": disco, "portatil": portatil, "herram": herram, "bencina": bencina, "radiomil": radiomil,
           "medkit": medkit, "venda": venda, "antidoto": antidoto, "energy": energy, "scrap": scrap, "circuit": circuit, "kit": kit, "cartucho": cartucho, "vest": vest, "plates": plates,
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
