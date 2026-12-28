# Metrorunners · trajes-v2/atleta/atleta_v2.py — los 4 trajes del Atleta, versión 2 (Corredor, Mensajero, Rompefilas, Relámpago).
# Reemplaza a atleta() de tools/blender/trajes/niveles.py; usa el mismo taller, el mismo esqueleto y el mismo formato de salida (t_atleta_<n>.glb + c_atleta_<12|3|4>.webp).
# Qué cambia: las placas siguen la forma del brazo, la pierna y el torso (concha), nada flota ni atraviesa el cuerpo, las telas cuelgan en reposo por
# detrás con aire y llevan cadenas de huesos con los nombres de la convención de viento (cola*, cinta*), y hay más detalle (costuras, hebillas, dibujo de neumático).
# Uso:  REPO=/ruta/metrorun python3 atleta_v2.py <carpeta de salida> [niveles "1234"] [color]     (CV_TEXTURA=512 para probar rápido)
import os, sys
REPO = os.environ.get("REPO", "/work/repo"); sys.path.insert(0, os.path.join(REPO, "tools", "blender", "trajes")); sys.path.insert(0, os.path.join(REPO, "tools", "blender")); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import niveles, sisa
from formas import *
import realce as R
from personaje_lib import parche
from piezas import _lim
LADOS = (1, -1)
import cuerpo
# brazos menos inflados que el ensanchado común (como el ingeniero): con 1,30 los hombros del Corredor se veían hinchados y quebrados
cuerpo.PROPIO["atleta"] = {"t": cuerpo.TRONCO, "m": dict(cuerpo.MIEMBRO, sh=1.12, el=1.08, wr=1.05)}
PESO = (0.52, 0.72, 0.95)   # cuánto sigue al brazo cada lámina de la hombrera, de arriba abajo
CB, OLIVA, GRIS = "#1c1d20", "#4a4d45", "#3a3d42"


def sg(side, deg): return RAD(side * deg)


def r_pierna(b): return lambda p: _lim({"th" + b: ss(0.40, 0.46, p.z), "kn" + b: 1 - ss(0.40, 0.46, p.z)})


def r_tronco(p): return _lim(L.cadena(p.z, ["hips", ("spine", 0.855, 0.05), ("chest", 1.0125, 0.06)]))


# ------------------------------------------------------------------ piezas comunes del atleta
def colas(n=2, largo=0.34, col=None, lado_=-1):
    """cinta de la frente: nudo atrás, a la izquierda (lejos del carcaj), y puntas que cuelgan por detrás del hombro"""
    col = col or e.A; x0 = lado_ * 0.07; k = Vector((x0, -0.103, 1.548))
    sph(tuple(k), (0.019, 0.015, 0.017), col, "head", mat="lona", seg=10); sph((k.x - lado_ * 0.012, k.y - 0.008, k.z - 0.012), (0.012, 0.011, 0.014), col, "head", mat="lona", seg=8)
    for i in range(n):
        lg = largo * (1 - 0.22 * i); x = x0 + lado_ * (0.012 + 0.026 * i); P = [(k.x + lado_ * 0.004 * i, k.y - 0.012, k.z - 0.012)]
        for j in range(1, 5):
            z = k.z - 0.012 - lg * j / 4; xx = x + lado_ * 0.012 * j; P.append((xx, min(P[-1][1] - 0.006, detras(xx, z, 0.05, 0.05, 0.02)), z))
        tela(P, 0.03, col, "head", "cola%d" % i, n=4, w1=0.036)


def _siete(x, z, dig, w, h, t):
    """dígito de siete segmentos centrado en 0: True si (x, z) cae en un segmento"""
    S = {"0": "abcdef", "1": "bc", "7": "abc"}[dig]; hw, hh = w / 2, h / 2
    seg = {"a": (abs(z - hh) < t / 2 and abs(x) < hw), "d": (abs(z + hh) < t / 2 and abs(x) < hw), "g": (abs(z) < t / 2 and abs(x) < hw), "b": (abs(x - hw) < t / 2 and 0 < z < hh), "c": (abs(x - hw) < t / 2 and -hh < z < 0), "f": (abs(x + hw) < t / 2 and 0 < z < hh), "e": (abs(x + hw) < t / 2 and -hh < z < 0)}
    return any(seg[s] for s in S)


def dorsal(z=1.0, w=0.165, h=0.105):
    """dorsal de carrera prendido con alfileres: sigue la forma del abdomen"""
    f = parche(arb("spine"), (0, 0, z), (0, 1, 0), w, h, grosor=0.003, sep=0.003, n=10, m=6)
    def pinta(p, nrm):
        x, zz = p.x, p.z - z
        if zz > h * 0.27: return hexc(e.A)
        if abs(x) > w / 2 - 0.006 or abs(zz) > h / 2 - 0.005: return hexc("#cfcabb")
        for cx, dg in ((0.028, "0"), (-0.028, "7")):   # (x crece hacia la derecha del personaje: de frente se lee 07)
            if _siete(-(x - cx), zz + 0.014, dg, 0.026, 0.05, 0.008): return hexc("#1d1e21")
        return hexc(BONE)
    pieza(f, pinta, "spine", "lona", liso=True, prio=1.4, regla=r_tronco); t = arb("spine")
    for sx in LADOS:
        for dz in (-1, 1):
            hh = t.ray_cast(Vector((sx * (w / 2 - 0.012), 0.4, z + dz * (h / 2 - 0.012))), Vector((0, -1, 0)), 0.6)
            if hh[0] is not None: sph((hh[0].x, hh[0].y + 0.008, hh[0].z), (0.0045, 0.003, 0.0045), "#b9bcc0", "spine", seg=6, mat="cromo")


def kinesio(side, col):
    """cinta kinesiológica: dos tiras que rodean la rótula"""
    b = lado(side); x = eje("kn" + b, 0.44, 0.03)[0]; t = taller._miembro("th" + b)
    def r_pierna(b): return lambda p: _lim({"th" + b: ss(0.45, 0.51, p.z), "kn" + b: 1 - ss(0.45, 0.51, p.z)})
    for k, (dx, giro) in enumerate(((0.03, 0.42), (-0.03, -0.42))):
        f = parche(t, (x + dx, 0, 0.5), (0, 1, 0), 0.022, 0.19, grosor=0.0022, sep=0.0015, n=2, m=9, giro=giro); pieza(f, col, "kn" + b, "lona", liso=True, prio=0.9, regla=r_pierna(b))
    f = parche(t, (x, 0, 0.425), (0, 1, 0), 0.09, 0.022, grosor=0.0024, sep=0.002, n=6, m=2); pieza(f, col, "kn" + b, "lona", liso=True, prio=0.9)


def afuera(bn, z, dz=0.03):
    """hasta dónde llega el brazo hacia el costado a la altura z: es más angosto de lado que de frente, y el radio de eje() dejaba las cosas en el aire"""
    return float(np.percentile(np.abs(e.P[(e.dom == bn) & (np.abs(e.P[:, 2] - z) < dz), 0]), 97))


def brazalete(side, col):
    """banda de brazo con el aparato de ritmo: caja chica con pantalla apagada y botón"""
    bn = "sh" + lado(side); z = 1.075; x, y, r = eje(bn, z, 0.03); cinta(bn, z, col, ancho=0.05, mat="lona", grosor=0.003); xo = side * (afuera(bn, z) + 0.009)
    box((xo, y, z), (0.014, 0.05, 0.072), "#1b1c1f", bn, bev=0.005, mat="polimero", prio=1.2); box((xo + side * 0.0065, y, z + 0.004), (0.003, 0.038, 0.048), "#31404a", bn, bev=0.001, mat="plastico")
    sph((xo + side * 0.006, y, z - 0.027), (0.004, 0.004, 0.004), e.A, bn, seg=6, mat="polimero")


def rinonera(col=OLIVA):
    """cinturón de carrera: bolsillo chato a la izquierda, por delante de la cadera"""
    x, z = -0.105, 0.868; y = frente(x, z, 0.08, 0.04) + 0.016; box((x, y, z), (0.105, 0.03, 0.05), col, "hips", rot=(0, 0, RAD(-18)), bev=0.012, mat="lona", prio=1.1)
    box((x + 0.003, y + 0.0165, z + 0.012), (0.085, 0.004, 0.005), "#1b1c1f", "hips", rot=(0, 0, RAD(-18)), bev=0.001, mat="polimero"); box((x - 0.036, y + 0.03, z + 0.012), (0.012, 0.004, 0.008), e.A, "hips", rot=(0, 0, RAD(-18)), bev=0.001, mat="polimero")


def codera(side, col, z=0.80):
    bn = "el" + lado(side); cinta(bn, z, col, ancho=0.018, mat="lona", grosor=0.003); cinta(bn, z - 0.022, BONE, ancho=0.006, mat="lona", grosor=0.003)


def antebrazo(side, col, ribete, z0=0.755, z1=0.925, g=0.009, correas=True, mat=None, banda_=None):
    """protección de antebrazo: envuelve por fuera y deja libre la cara interna. Reglas comunes: radio máximo 6,5 cm, termina 4 cm antes de la muñeca
    y sin reborde en la punta (no estorba la mano ni el arma); el ribete va solo del lado del codo"""
    bn = "el" + lado(side); a0, a1 = sg(side, -48), sg(side, 228)
    o = concha(bn, z0, z1, a0, a1, col, g=g, sep=0.003, nu=16, nv=6, mat=mat, recto=True, rtope=0.064, bulto=lambda u, v: 0.003 * math.exp(-((u - 0.44) / 0.1) ** 2) * ss(0.0, 0.3, v))
    franja(o, z1 - 0.024, z1 - 0.002, ribete, g=0.004, nu=16, mat=mat if ribete == STEEL else "goma" if ribete in (DK, "#17171a") else "plastico")
    if banda_: franja(o, z0 + 0.052, z0 + 0.072, banda_[0], 0.04, 0.96, g=0.0045, nu=14, mat=banda_[1])
    if correas:
        for zz in (z0 + 0.04, z1 - 0.055): cinta(bn, zz, ancho=0.016, mat="nailon", grosor=0.003)
    return o


def rodillera(side, col, ribete=None, mat=None, dibujo=False):
    """rodillera: casco que sigue la rodilla con domo al centro; correa por detrás"""
    bn = "kn" + lado(side)
    def bulto(u, v):
        d = 0.016 * max(0.0, 1 - ((u - 0.5) / 0.42) ** 2 - ((v - 0.52) / 0.5) ** 2)
        if dibujo: d += 0.005 * (1 if (v * 5 + abs(u - 0.5) * 2.2) % 1.0 < 0.6 else 0)
        return d
    o = concha(bn, lambda u: 0.385 + 0.02 * abs(2 * u - 1) ** 2, lambda u: 0.515 - 0.022 * abs(2 * u - 1) ** 2, RAD(-66), RAD(66), col, g=0.012, sep=0.004, nu=13 if dibujo else 10, nv=12 if dibujo else 8, bulto=bulto, mat=mat, liso=not dibujo)
    if ribete: franja(o, lambda u: 0.494 - 0.02 * abs(2 * u - 1) ** 2, lambda u: 0.512 - 0.02 * abs(2 * u - 1) ** 2, ribete, 0.1, 0.9, g=0.004, mat="plastico")
    cinta(bn, 0.36, ancho=0.018, mat="nailon", grosor=0.003); return o   # bajo la articulación de la rodilla (z 0,42)


def canillera(side, col, ribete=None, mat=None, z0=0.185, z1=0.385, banda_=None):
    """canillera: placa dura con arista al centro; ribete arriba y dos correas"""
    bn = "kn" + lado(side)
    o = concha(bn, lambda u: z0 + 0.012 * abs(2 * u - 1) ** 2, lambda u: z1 - 0.02 * abs(2 * u - 1) ** 2, RAD(-76), RAD(76), col, g=0.011, sep=0.004, nu=13, nv=8, mat=mat, recto=True, bulto=lambda u, v: 0.007 * max(0.0, 1 - abs(u - 0.5) / 0.16))
    if ribete: franja(o, lambda u: z1 - 0.022 - 0.02 * abs(2 * u - 1) ** 2, lambda u: z1 - 0.003 - 0.02 * abs(2 * u - 1) ** 2, ribete, 0.04, 0.96, g=0.004, nu=12, mat="chapa" if ribete == STEEL else "plastico")
    if banda_: franja(o, lambda u: z0 + 0.1 - 0.035 * abs(2 * u - 1), lambda u: z0 + 0.122 - 0.035 * abs(2 * u - 1), banda_[0], 0.06, 0.94, g=0.003, nu=12, mat=banda_[1])
    for zz in (z0 + 0.05, z1 - 0.06): cinta(bn, zz, ancho=0.018, mat="nailon", grosor=0.003, hebilla=side * -1.9)
    return o


# ------------------------------------------------------------------ 1 · CORREDOR (traje inicial)
# lo que sujetaba la mochila en el cuerpo base: una sola correa, separada del hombro, y una franja suelta en la espalda. La reemplazan dos tirantes
BORRA = {"cajas": [[[-0.145, -0.11, 0.975], [0.147, 0.115, 1.297]], [[-0.11, -0.1, 1.187], [0.11, -0.066, 1.233]]], "salva": [[[-0.11, 0.08, 1.06], [0.11, 0.14, 1.2]], [[-0.095, -0.095, 0.96], [0.095, 0.095, 1.095]]]}


def mochila(n):
    """los dos tirantes de la mochila: pasan bajo los bidones, que quedan prendidos a ellos, y una cincha los une. Con peto terminan en su borde"""
    def ropa(hs):
        q = np.isin(e.dom[e.T], hs).all(1) & (e.G["P"][e.T][:, :, 2] < 1.31).all(1) & ~C.sobra(e.G["P"], e.T, [[-0.11, 0.08, 1.06], [0.11, 0.14, 1.2]]); return BVHTree.FromPolygons([tuple(p) for p in e.P], [tuple(int(i) for i in k) for k in e.T[q]], all_triangles=True)   # la ropa sin los bidones
    kx, ky = e.M["t"].get("pack", (1, 1)); K = dict(x=0.083, gira=-0.36, alisa=3, sep=0.0065, ancho=0.032, tree=ropa(["hips", "spine", "chest", "shL", "shR", "neck"]), gb=138, ancla=(0.076 * kx, -0.112 * ky, 1.2))
    if n < 3: tirantes_bolso("#2b2e33", gf=-30, cinta=1.076, talle=(ropa(["hips", "spine", "chest"]), r_ropa(("pack", "arcoE", "kit"))), **K)
    else: tirantes_bolso(*(("#2a211b", "cuero") if n == 3 else ("#2b2e33", "nailon")), gf=44, **K)


def corredor():
    A = e.A; colas(2, 0.36); dorsal(); rinonera(); brazalete(-1, GRIS)
    for sd in LADOS: kinesio(sd, A); codera(sd, A)
    # tobilleras reflectantes
    for sd in LADOS: cinta("kn" + lado(sd), 0.215, BONE, ancho=0.012, mat="reflejo", grosor=0.003)
    for k in range(4): cinta("elR", 0.775 + k * 0.034, BONE if k % 2 else "#cfc8b4", ancho=0.03, mat="lona", grosor=0.0028)   # venda del antebrazo de la cuerda
    cinta("thR", 0.66, GRIS, ancho=0.05, mat="lona", grosor=0.003); cinta("thR", 0.66, BONE, ancho=0.01, mat="reflejo", grosor=0.0045)
    # manguera de hidratación: del bidón izquierdo a la mochila, por encima del hombro
    M = [lomo(x, g, 0.0095) for x, g in ((-0.066, 30), (-0.070, 38), (-0.074, 48), (-0.080, 60), (-0.085, 72), (-0.088, 86), (-0.088, 100), (-0.086, 114), (-0.082, 126))]
    tube(M + [(-0.075, -0.135, 1.215), (-0.07, -0.16, 1.19)], 0.0045, "#9fb4bd", "chest", mat="silicona", lados=6); sph(M[0], (0.007, 0.007, 0.009), e.A, "chest", seg=8, mat="polimero")


# ------------------------------------------------------------------ 2 · MENSAJERO
def bolso(x, y, z, yaw=0.0):
    """bolso de mensajero: cuerpo de lona, tapa con dos correas y hebillas, franja de color"""
    A = e.A; R = (0, 0, yaw); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(yaw, 4, "Z"); P = lambda a, b, c: tuple(M @ Vector((a, b, c)))
    box(P(0, 0, 0), (0.085, 0.215, 0.17), OLIVA, "hips", rot=R, bev=0.03, mat="lona", prio=1.2)
    box(P(0.014, 0, 0.035), (0.075, 0.225, 0.11), "#3f423b", "hips", rot=R, bev=0.02, mat="lona", prio=1.1)   # tapa
    box(P(0.0525, 0, 0.0), (0.004, 0.19, 0.022), A, "hips", rot=R, bev=0.001, mat="lona")
    for dy in (-0.062, 0.062):
        box(P(0.054, dy, -0.012), (0.005, 0.022, 0.085), "#2a211b", "hips", rot=R, bev=0.0015, mat="cuero"); box(P(0.058, dy, -0.03), (0.004, 0.03, 0.02), "#9a9ea2", "hips", rot=R, bev=0.0015, mat="cromo")
    for dy in (-0.108, 0.108): box(P(-0.01, dy, 0.07), (0.03, 0.008, 0.035), "#9a9ea2", "hips", rot=R, bev=0.002, mat="cromo")   # argollas de la bandolera
    box(P(0.02, 0, 0.094), (0.05, 0.12, 0.012), "#33352f", "hips", rot=R, bev=0.004, mat="nailon")   # asa


def bandolera(ancho=0.044, col="#33352f"):
    """correa cruzada del hombro izquierdo a la cadera derecha: da la vuelta entera al torso"""
    S, H = Vector((-0.125, 0, 1.31)), Vector((0.175, 0, 0.87)); d = (H - S).normalized(); n = Vector((-d.z, 0, d.x)); c = (S + H) / 2 + n * 0.0
    f = banda(arb("chest", ("pack", "arcoE", "kit")), tuple(c), tuple(n), (0, 1, 0), 0.0, 2 * math.pi, ancho, 0.005, 0.004, n=56, rmax=0.45, alisa=3)   # por atrás pasa bajo la mochila (antes terminaba cortada en el aire)
    def pinta(p, nrm):
        s = (p - c).dot(n)
        return mezcla(col, "#d8d2c0", 0.5) if 0.6 < abs(s) / (ancho / 2) < 0.72 and math.sin((p.x + p.z) * 800) > -0.3 else hexc(col)
    pieza(f, pinta, "chest", "nailon", liso=True, prio=1.0, regla=r_ropa(("pack", "arcoE", "kit"))); return c, n, d


def radio_(c, n, d):
    """radio en la bandolera, sobre el pecho"""
    p = c - d * 0.105; y = frente(p.x, p.z, 0.05, 0.08) + 0.021; g = math.atan2(d.x, -d.z); R = (0, -g, 0); M = Matrix.Translation((p.x, y, p.z)) @ Matrix.Rotation(-g, 4, "Y"); P = lambda a, b, c_: tuple(M @ Vector((a, b, c_)))
    box(P(0, 0, 0), (0.05, 0.03, 0.09), "#2a2c30", "chest", rot=R, bev=0.008, prio=1.2); box(P(0, 0.0155, -0.012), (0.036, 0.004, 0.04), "#17181a", "chest", rot=R, bev=0.001, mat="tela")
    for k in range(4): box(P(0, 0.0185, -0.026 + k * 0.009), (0.03, 0.002, 0.003), "#2e3034", "chest", rot=R, bev=0, mat="polimero")
    cy2(0.0042, 0.13, P(0.014, 0, 0.105), "#1b1b1c", "chest", rot=R, bev=0.001, mat="goma"); cy2(0.007, 0.012, P(-0.012, 0, 0.05), e.A, "chest", rot=R, bev=0.002, mat="polimero"); lbind(P(0.014, 0.016, 0.03), "chest", 0.004)
    box(P(0, -0.012, 0.0), (0.056, 0.01, 0.03), "#1f2124", "chest", rot=R, bev=0.002, mat="nailon")


A_ = lambda: e.A


def mensajero():
    P = dict(a=DK, b=GRIS, v=A_(), mat="espuma", matb="polimero", mv="plastico", em="rayo"); t = R.cabeza_arbol()
    R.conjunto(P, 2, "muslo brazo pierna bota"); R.casco(P, 2, 50, 20, 4, t, dict(rejilla=(0.03, 0.07, -0.02, 0.05, 4))); R.cresta(A_(), t, 20, 150, 0.03, 0.026, mat="plastico"); R.cinto(P, 2)
    for sd in LADOS: R.codo(sd, P, 2)
    A = e.A; colas(2, 0.4); cuello(GRIS, z=1.3, R=0.092, h=0.07, ribete=A)
    c, n, d = bandolera(); radio_(c, n, d); x = costado(1, 0.78) + 0.05; bolso(x, -0.035, 0.775, RAD(-12))
    # hombreras de láminas que abrazan el hombro (antes eran platos: al mover el brazo se despegaban y se les veía el fondo). La del lado de la correa es la grande
    for sd in LADOS:
        R.hombro(sd, dict(P, a=A if sd < 0 else DK, b=DK if sd < 0 else GRIS, v=DK if sd < 0 else A, mv="polimero" if sd < 0 else "plastico"), 2, lam=2, s=0.82 if sd < 0 else 0.78, peso=PESO)
        m = concha("th" + lado(sd), lambda u: 0.57 + 0.025 * abs(2 * u - 1) ** 2, lambda u: 0.735 - 0.012 * abs(2 * u - 1) ** 2, sg(sd, -38), sg(sd, 52), DK, g=0.010, sep=0.004, nu=10, nv=7, mat="espuma", recto=True)   # muslera acolchada
        franja(m, 0.632, 0.652, A, 0.05, 0.95, g=0.003, nu=11, mat="plastico"); cinta("th" + lado(sd), 0.7, ancho=0.018, mat="nailon", grosor=0.003); cinta("th" + lado(sd), 0.6, ancho=0.018, mat="nailon", grosor=0.003)


# ------------------------------------------------------------------ 3 · ROMPEFILAS
def senal():
    """señal de tránsito con flecha, abulonada por fuera del antebrazo izquierdo (hueso propio escL: en primera persona no se dibuja)"""
    x, y, r = eje("elL", 0.85, 0.05); L.HUESOS["escL"] = ("elL", L.HUESOS["elL"][1]); L.ORDEN[:] = list(L.HUESOS); g = RAD(64); nrm = Vector((-math.sin(g), math.cos(g), 0)); c = Vector((x, y, 0.885)) + nrm * (r + 0.04)
    M = Matrix.Translation(c) @ Matrix.Rotation(g, 4, "Z"); Mi = M.inverted(); S = 0.148; cont = redondo([(0, S), (-S, 0), (0, -S), (S, 0)], 0.03, 4)
    def pinta(p, _n):
        q = Mi @ p; d = abs(q.x) + abs(q.z)
        if q.y < 0.001: return (*hexc("#6f757c"), "chapa")
        if 0.121 < d < 0.133: return hexc("#1b1b1c")
        flecha = (abs(q.x) < 0.015 and -0.068 < q.z < 0.026) or (0.013 < q.z < 0.076 and abs(q.x) < (0.076 - q.z) * 0.95)
        return hexc("#1b1b1c") if flecha else hexc("#d2a82c")
    lamina(cont, 0.009, M, pinta, "escL", bev=0.003, mat="pintura", prio=1.6)
    P = lambda a, b, c_: tuple(M @ Vector((a, b, c_)))
    for dz in (0.035, -0.045):   # dos rieles por detrás y sus soportes hasta el antebrazo
        obox(P(-0.085, -0.012, dz), P(0.085, -0.012, dz), 0.022, 0.012, STEEL, "escL", bev=0.003); box(P(0, -0.026, dz), (0.05, 0.026, 0.03), STEEL, "escL", rot=(0, 0, g), bev=0.004)
    rv([P(dx, 0.0045, dz) for dx in (-0.07, 0.07) for dz in (0.035, -0.045)], "escL", 0.0075, d=tuple(nrm)); rv([P(dx, 0.0045, dz) for dx, dz in ((0, 0.118), (0, -0.118), (0.118, 0), (-0.118, 0))], "escL", 0.006, d=tuple(nrm))


def pechera(col, mat, z0=1.065, z1=1.292, a=57, g=0.014, sep=0.006, pinta=None):
    """peto que sigue el pecho: escote en V, arista al centro y pectorales marcados"""
    z1f = lambda u: z1 - 0.055 * max(0.0, 1 - abs(2 * u - 1) / 0.42) ** 1.3; z0f = lambda u: z0 + 0.018 * abs(2 * u - 1) ** 2
    bul = lambda u, v: 0.005 * max(0.0, 1 - abs(u - 0.5) / 0.05) + 0.007 * math.exp(-((abs(u - 0.5) - 0.24) / 0.13) ** 2 - ((v - 0.5) / 0.3) ** 2)
    return concha("chest", z0f, z1f, RAD(-a), RAD(a), pinta or col, g=g, sep=sep, nu=17, nv=9, bulto=bul, mat=mat, prio=1.4)


def laminas(col, mat, n=3, z=1.058, alto=0.074, a=50, pinta=None, sep=0.013):
    """láminas del abdomen, cada una metida bajo la de arriba"""
    o = []
    for i in range(n):
        zt = z - i * (alto - 0.016); zf = lambda u, zt=zt: zt - alto + 0.012 * abs(2 * u - 1) ** 2
        o.append(concha("spine", zf, zt, RAD(-(a - 4 * i)), RAD(a - 4 * i), (pinta(i) if pinta else col), g=0.009, sep=sep - i * 0.0035, nu=13, nv=4, be=0.12, mat=mat, prio=1.1, bulto=lambda u, v: 0.004 * max(0.0, 1 - abs(u - 0.5) / 0.06)))
    return o


def faldon(side, col, mat, placa=None):
    """faldón: placa que sigue el muslo por fuera, colgada del cinturón con dos correas"""
    bn = "th" + lado(side); o = concha(bn, lambda u: 0.575 + 0.02 * abs(2 * u - 1) ** 2, 0.775, sg(side, 22), sg(side, 128), col, g=0.011, sep=0.012, nu=10, nv=7, mat=mat, prio=1.15)
    for u in (0.27, 0.73):
        p, d = o.pt(u, 0.93, 0.004); q = p + Vector((0, 0, 0.075)) - d * 0.012; obox(tuple(p - Vector((0, 0, 0.02))), tuple(q), 0.022, 0.006, "#2a211b", bn, bev=0.002, mat="cuero"); rv([tuple(p + d * 0.004)], bn, 0.006, d=tuple(d))
    franja(o, lambda u: 0.578 + 0.02 * abs(2 * u - 1) ** 2, lambda u: 0.6 + 0.02 * abs(2 * u - 1) ** 2, DK, 0.03, 0.97, g=0.004, mat="goma")
    if placa:
        p, d = o.pt(0.5, 0.5, 0.006); plate(tuple(p), bn, placa, rot=(0, 0, -math.atan2(d.x, d.y)))
    return o


def rompefilas():
    A, T = e.A, "#17171a"; colas(3, 0.42)
    for sd in LADOS:
        b = lado(sd); pt, Rm, c = neumatico(sd, T, 0.94, dentro=0.014)
        domo((sd * (e.SX + 0.02), 0, 1.142), 0.082, 0.104, 0.044, STEEL, "sh" + b, rot=(0, sg(sd, 38), 0), mat="chapa", prio=1.1)   # base de acero que asoma bajo el neumático
        for deg in (-78, -38, 38, 78): rv([tuple(pt(deg, sd * 1.02, -0.022))], "sh" + b, 0.0075, d=tuple(Rm @ Vector((sd, 0, 0))))
        for deg in (-40, 0, 40):   # púas: pernos con punta atornillados a la banda de rodado
            p = pt(deg, 0.0, 0.004); d = (p - c).normalized(); q = d.to_track_quat("Z", "Y")
            pieza(F(8).cil(p - d * 0.004, p + d * 0.01, 0.014), "#6f757c", "sh" + b, "chapa"); pieza(F().torno([(0.0095, 0.0), (0.006, 0.02), (0, 0.05)], c=tuple(p + d * 0.008), n=7, rot=q), "#b9bcc0", "sh" + b, "cromo", liso=True)
        cinta("sh" + b, 1.085, ancho=0.026, mat="cuero", hebilla=0.35 * sd)
        faldon(sd, STEEL, "chapa", "#d8d4c6" if sd > 0 else None)
    plate((-afuera("shL", 1.02, 0.04) - 0.006, eje("shL", 1.02)[1], 1.022), "shL", "#d9b23a", rot=(0, RAD(90), RAD(90))); cinta("shL", 1.022, ancho=0.022, mat="cuero")   # patente amarrada al brazo izquierdo: colgada del neumático quedaba en el aire al correr
    # torso
    def franja(p, nrm):   # brochazo naranja en diagonal sobre el acero
        s = p.x * 0.75 + (p.z - 1.17) * 0.66; return (*hexc(A), "pintura") if 0.012 < s < 0.05 and nz(p * 40) > -0.35 else hexc(STEEL)
    pe = pechera(STEEL, "chapa", pinta=franja); remaches(pe, [(0.08, 0.2), (0.92, 0.2), (0.08, 0.72), (0.92, 0.72)], "chest", 0.0065)
    def peligro(i):
        if i < 2: return STEEL
        return lambda p, nrm: (*(hexc("#d6aa35") if int(math.floor((p.x + (p.z - 0.9) * 0.7) / 0.034)) % 2 == 0 else hexc("#1b1b1c")), "pintura")
    la = laminas(STEEL, "chapa", pinta=peligro)
    for o in la[:2]: remaches(o, [(0.1, 0.5), (0.9, 0.5)], "spine", 0.0055)
    tor(0.094, 0.034, (0, -0.004, 1.318), T, "chest", mat="goma", esc=(1, 1.06, 0.9)); cy2(0.005, 0.03, (0.06, 0.1, 1.34), "#b9bcc0", "chest", rot=(RAD(-60), 0, RAD(-30)), bev=0.001, mat="cromo")   # cámara de neumático al cuello, con su válvula
    for zz in (1.215, 1.115):
        pieza(banda(arb("chest", ("pack", "arcoE", "kit")), (0, 0, zz), (0, 0, 1), (0, 1, 0), RAD(58), RAD(302), 0.028, 0.005, 0.003, n=36, rmax=0.32, alisa=3), "#2a211b", "chest", "cuero", liso=True, prio=0.9, regla=r_ropa(("pack", "arcoE", "kit")))   # por atrás pasan bajo la mochila (antes terminaban cortadas a su lado)
    # brazos: acero en los dos; el derecho lleva el resorte, el izquierdo la señal
    P = dict(a=STEEL, b=T, v=A, mat="chapa", matb="goma", mv="pintura", em="rayo", peligro=True); t = R.cabeza_arbol(); R.conjunto(P, 3, "brazo pierna bota"); R.cinto(P, 3, frente_=False)
    R.casco(dict(P, v="#6f757c", mv="chapa"), 3, 46, 8, -14, t, dict(nervios=(-0.02, 0.05, 3))); R.mejillas(dict(P, v="#6f757c", b=STEEL, matb="chapa", mv="chapa"), tree=t); R.cresta(T, t, 8, 165, 0.036, 0.04, mat="goma", forma=lambda q: 0.75 + 0.25 * (int(q * 14) % 2))
    for sd in LADOS: R.orejera(sd, 0.03, "#6f757c", STEEL, t, mat="chapa", sale=0.014); R.codo(sd, dict(P, b=STEEL, matb="chapa"), 3)
    x, y, r = eje("elR", 0.84, 0.06); rr = min(0.061, r + 0.016)
    tube([(x + rr * math.cos(a), y + rr * math.sin(a), 0.79 + 0.1 * i / 44) for i, a in ((i, i * PI2 / 11) for i in range(45))], 0.0042, "#8a9098", "elR", mat="cromo", n=1, lados=5)
    senal()


# ------------------------------------------------------------------ 4 · RELÁMPAGO
def bufanda():
    """bufanda de carrera: vuelta al cuello con pico al frente y dos puntas largas que cuelgan por la espalda (cinta1, cinta2)"""
    A = e.A; cuello(A, z=1.312, R=0.092, h=0.072, pico=0.03, ribete=None, vueltas=2.0)
    for i, (x0, lg, w) in enumerate(((-0.062, 0.6, 0.06), (-0.112, 0.44, 0.052))):
        z0 = 1.325 - i * 0.012; P = cuelga_recta(x0, z0, z0 - lg, n=6, dx=-0.03 - 0.02 * i, aire=0.024 + 0.008 * i, y0=-0.108)
        tela(P, w, A, "chest", "cinta%da" % (i + 1), n=5 if i == 0 else 4, w1=w * 1.12, ribete="#4a3222" if i == 0 else None, corte=0.6)   # ribete oscuro: el claro se quemaba al sol
    sph((-0.085, -0.104, 1.322), (0.04, 0.02, 0.024), A, "chest", mat="lona", seg=10)   # nudo


def lumbar(col, jc):
    """columna corta del exoesqueleto, apoyada en la espalda desde la mochila hasta el sacro, con un brazo a cada cadera (antes eran siete bloques en fila, a 5 cm del cuerpo y sin nada que los uniera)"""
    t = arb("chest", ("pack", "arcoE", "kit", "hair")); y = lambda x, z: (lambda h: h[0].y if h[0] is not None else -0.09)(t.ray_cast(Vector((x, -0.4, z)), Vector((0, 1, 0)), 0.45))
    ZV = [0.972, 0.930, 0.888, 0.846, 0.804]; Y = [min(y(dx, z + dz) for dx in (-0.02, 0, 0.02) for dz in (-0.015, 0, 0.015)) for z in ZV]; Y = [min(Y[i], (Y[max(0, i - 1)] + Y[min(4, i + 1)]) / 2) for i in range(5)]
    tube([(0, -0.118, 1.0)] + [(0, a - 0.008, z) for a, z in zip(Y, ZV)], 0.011, "#1b1c1f", "spine", mat="goma", lados=8, regla=r_tronco)
    for i, (a, z) in enumerate(zip(Y, ZV)):
        w = 0.074 - 0.006 * abs(i - 1); inc = math.atan2(Y[min(4, i + 1)] - Y[max(0, i - 1)], ZV[max(0, i - 1)] - ZV[min(4, i + 1)])
        box((0, a - 0.013, z), (w, 0.026, 0.034), col, "spine", rot=(inc, 0, 0), bev=0.007, mat="aluminio", regla=r_tronco, prio=1.1); box((0, a - 0.027, z), (w * 0.5, 0.008, 0.016), jc, "spine", rot=(inc, 0, 0), bev=0.003, mat="polimero", regla=r_tronco)
    for sd in LADOS:   # de la última vértebra a la articulación de la cadera, por encima del glúteo
        x1 = sd * max(0.079 + e.LG + 0.092, costado(sd, 0.6) + 0.014); P = [(sd * 0.03, Y[3] - 0.012, 0.846)]
        for k in range(1, 7):
            g = RAD(180 - 90 * k / 7) ; d = Vector((sd * math.sin(g), math.cos(g), 0)); z = 0.846 - 0.040 * k / 7; h = t.ray_cast(Vector((0, 0, z)) + d * 0.4, -d, 0.4); r = 0.4 - h[3] if h[0] is not None else 0.17; P.append(tuple(Vector((0, 0, z)) + d * (r + 0.013)))
        tube(P + [(x1 - sd * 0.006, -0.012, 0.802)], 0.0085, "#b9bcc0", "hips", metal=1, lados=8); a = Vector(P[3]); d = (Vector(P[4]) - Vector(P[2])).normalized(); obox(a - d * 0.026, a + d * 0.026, 0.026, 0.024, jc, "hips", bev=0.005, mat="polimero")


def carcaj():
    """dos amarras que sujetan el carcaj a la mochila: antes iba suelto a su lado"""
    kx, ky = e.M["t"].get("pack", (1, 1)); m = lambda x, y, z: (x * kx, y * ky, z)   # donde queda la espalda en el cuerpo ya ensanchado
    for z in (1.055, 1.17):
        x, y = 0.12 + 0.184 * (z - 1.005), -0.171 - 0.057 * (z - 1.005); c = Vector(m(x, y, z)); r = 0.0405 * max(kx, ky) + 0.004
        tor(r, 0.004, tuple(c), "#3a3d43", "pack", rot=(0.057, 0.184, 0), esc=(1, 1, 3.0), mat="nailon", prio=1.2); obox(m(0.086, -0.150, z - 0.004), tuple(c + Vector((-0.028, 0.014, 0))), 0.026, 0.012, "#3a3d43", "pack", bev=0.002, mat="nailon")
        box((c.x + 0.006, c.y - r - 0.004, z), (0.034, 0.008, 0.028), "#8d9196", "pack", rot=(0, 0.184, 0), bev=0.002, mat="cromo")


def relampago():
    A = e.A; bufanda(); PE = dict(a=A, b=CB, v=BONE, mat="esmalte", matb="polimero", em="rayo"); t = R.cabeza_arbol()
    R.casco(PE, 4, 40, 4, -26, t, dict(galon=[(0.02, 0.016, 0.3, CB), (0.0, 0.006, 0.3, BONE)])); R.cresta(CB, t, 25, 185, 0.018, 0.06, mat="polimero", forma=lambda q: 0.15 + 0.85 * ss(0, 0.8, q)); R.mejillas(PE, tree=t); R.cinto(PE, 4)
    for sd in LADOS: R.orejera(sd, 0.032, CB, A, t, mat="polimero", luz=True, sale=0.014)
    for sd in LADOS:
        b = lado(sd); x = sd * (e.SX + 0.016)
        R.hombro(sd, dict(PE, b=BONE, matb="plastico"), 4, lam=3, s=0.86, peso=PESO)
        R.conjunto(PE, 4, "brazo codo pierna bota", (sd,)); o = R.tubo("kn" + b, 0.36, 0.382, -14, 14, CB, g=0.004, sep=0.014, nu=6, nv=4); p_, d_ = o.pt(0.5, 0.5, 0.002); lbind(tuple(p_), "kn" + b, 0.006, d=tuple(d_))
        # muslera delantera
        bn = "th" + b; fu = (lambda u: u) if sd > 0 else (lambda u: 1 - u); V_ = lambda u: 0.085 * abs(fu(u) - 0.4) / 0.6
        m = concha(bn, lambda u: 0.555 + 0.03 * abs(2 * u - 1) ** 2, lambda u: 0.745 - 0.015 * abs(2 * u - 1) ** 2, sg(sd, -42), sg(sd, 70), A, g=0.011, sep=0.004, nu=12, nv=8, mat="plastico", recto=True, bulto=lambda u, v: 0.005 * max(0.0, 1 - abs(u - 0.4 if sd > 0 else u - 0.6) / 0.1))
        franja(m, lambda u: 0.615 + V_(0.04 + 0.92 * u), lambda u: 0.645 + V_(0.04 + 0.92 * u), CB, 0.04, 0.96, g=0.003, nu=13, mat="polimero"); franja(m, lambda u: 0.598 + V_(0.04 + 0.92 * u), lambda u: 0.609 + V_(0.04 + 0.92 * u), BONE, 0.04, 0.96, g=0.003, nu=13, mat="plastico")
        cinta(bn, 0.69, ancho=0.02, mat="nailon", grosor=0.003); cinta(bn, 0.6, ancho=0.02, mat="nailon", grosor=0.003)
        # aleta de la pantorrilla: nace de una placa trasera
        kn = "kn" + b; xs = eje(kn, 0.3, 0.05)[0]; concha(kn, 0.2, 0.375, RAD(180 - 52), RAD(180 + 52), CB, g=0.009, sep=0.004, nu=8, nv=6, mat="polimero"); yb = detras(xs, 0.3, 0.03, 0.12, 0.008)
        M = Matrix.Translation((xs, yb, 0.3)) @ Matrix(((0, 1, 0, 0), (-1, 0, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)))   # x local = hacia atrás, y local = grosor
        lamina(redondo([(-0.012, 0.075), (0.05, 0.085), (0.085, 0.045), (0.04, -0.04), (-0.012, -0.085)], 0.012, 3), 0.012, M, A, kn, bev=0.004, mat="plastico", prio=1.1)
        # ballesta del talón
        pieza(F().loft(curva([(xs, yb + 0.002, 0.2), (xs, yb - 0.085, 0.125), (xs, yb - 0.06, 0.04), (xs, yb + 0.05, 0.013)], 5), (0.04, 0.007), 0.002, arriba=(0, 1, 0)), "#3a3d42", "an" + b, "polimero", liso=True); box((xs, yb + 0.004, 0.195), (0.05, 0.02, 0.03), CB, "an" + b, bev=0.005)
    # torso: coraza negra con galones naranjas en V y luces blancas
    pe = pechera(CB, "polimero", g=0.012)
    for sd in LADOS:
        u0, u1 = (0.53, 0.97) if sd > 0 else (0.03, 0.47); fu = (lambda u: u) if sd > 0 else (lambda u: 1 - u)   # 0 en el centro, 1 afuera
        o = franja(pe, lambda u, fu=fu: 1.108 + 0.085 * fu(u), lambda u, fu=fu: 1.19 + 0.085 * fu(u), A, u0, u1, g=0.007, nu=9, nv=4, be=0.1, mat="plastico", prio=1.3, bn="chest")
        Q = [o.pt(fu(t), 0.0, 0.004)[0] - Vector((0, 0, 0.013)) for t in (0.1, 0.36, 0.62, 0.88)]
        for a, c_ in zip(Q, Q[1:]): lightbar(tuple(a.lerp(c_, 0.06)), tuple(a.lerp(c_, 0.94)), "chest", 0.0045)
    p_, d_ = pe.pt(0.5, 0.12, 0.004); lbind(tuple(p_), "chest", 0.012)
    for i, o in enumerate(laminas(CB, "polimero")): franja(o, 0.28, 0.72, A, 0.4, 0.6, g=0.003, nu=5, mat="plastico", bn="spine") if False else None
    for zz in (1.2, 1.11):
        for a0, a1 in ((58, 128), (232, 302)): cinta("chest", zz, ancho=0.026, mat="nailon", a0=RAD(a0), a1=RAD(a1), cx=0.0, rmax=0.32)
    exo("#8a9096", CB, arms=False, columna=False); lumbar("#8a9096", CB); lbind((0.0, 0.125, 1.535), "head", 0.009)


def atleta(n): mochila(n); (None, corredor, mensajero, rompefilas, relampago)[n](); carcaj()


niveles.VOC["atleta"] = atleta
_recetas = C.recetas


def recetas(v, nivel, H, S, V, X, Y, Z):
    """igual que antes, pero en el nivel 3 las mangas siguen oscuras (antes el tinte de chatarra las dejaba color piel)"""
    o = _recetas(v, nivel, H, S, V, X, Y, Z)
    if v == "atleta" and nivel == 3:
        ax = np.abs(X); piel = (H > 10) & (H < 40) & (S > 0.3) & (S < 0.75) & (V > 0.35); o.append((piel & (ax > 0.13) & (Z > 0.8) & (Z < 1.4), "#2c2e33", 0.8))
        o.append(((ax > 0.165) & (Z > 0.70) & (Z < 1.27), "#2c2e33", 0.8))
    return o


C.recetas = recetas
GRUPO = {1: "1", 2: "2", 3: "3", 4: "4"}


def hace(n, SAL):
    v = "atleta"; bpy.ops.wm.read_factory_settings(use_empty=True); G = C.lee(os.path.join(REPO, "modelos", "p_%s.glb" % v)); G = dict(G, T=G["T"][~C.sobra(G["P"], G["T"], BORRA)]); empieza(v, n, G); niveles.mas(v); atleta(n); sisa.pon(v, n)
    L.TEXTURA = 0 if os.environ.get("CV_SIN_HORNEAR") else int(os.environ.get("CV_TEXTURA", "2048")); L.LADOS = {"color": L.TEXTURA, "relieve": L.TEXTURA, "material": L.TEXTURA // 2}; L.SEM, L.LADO = (3.0, 1.0, 7.0), 0.0
    ex = {"cuerpo": e.M, "cuelgan": e.cuelgan, "nivel": n, "color": "c_%s_%s" % (v, GRUPO[n]), "sinHueso": ["arcoE"], "borra": BORRA}   # el arco viejo de la espalda: esa arma ya no existe
    L.terminar(os.path.join(SAL, "t_%s_%d.glb" % (v, n)), extras=ex, mugre=0.3 if n < 4 else 0.12); print("## atleta %d · %d triángulos · %d huesos · cuelgan %s" % (n, sum(len(p.bm.faces) for p in L.PARTES), len(L.ORDEN), [c["h"][0] for c in e.cuelgan]))


if __name__ == "__main__":
    a = sys.argv[1:]; SAL = os.path.abspath(a[0]); os.makedirs(SAL, exist_ok=True)
    if len(a) > 2 and a[2] == "color":
        G = C.lee(os.path.join(REPO, "modelos", "p_atleta.glb"))
        for g in "1234": C.pinta(G, "atleta", int(g[-1]), os.path.join(SAL, "c_atleta_%s.webp" % g))
    else:
        for n in (a[1] if len(a) > 1 else "1234"): hace(int(n), SAL)
