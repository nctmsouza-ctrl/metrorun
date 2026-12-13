# Metrorunners · tools/blender/trajes/niveles.py — qué lleva cada traje: 6 figuras × 4 niveles (1 básico, 2 robusto, 3 chatarra, 4 élite).
# Posiciones, tamaños y colores del prototipo aprobado por Matías (prototipo/v10x.py). Lo que cambia respecto de él, y por qué:
# - antebrazos, rodilleras y placas se centran en el brazo o la pierna de verdad (en el prototipo quedaban medio hundidos en la ropa)
# - nada va pegado a las manos (soplete, micrófono, pistola): ahí va el arma del juego. El soplete cuelga de la cadera y las mangueras llegan al antebrazo
# - la señal de tránsito va por fuera del antebrazo: con el arma tomada queda mirando al frente
from piezas import *
from piezas import _pano, _lim
LADOS = (1, -1)


def ambos(f, *a, **k):
    for sd in LADOS: f(sd, *a, **k)


def mas(v):
    """lo que la figura lleva en todos los niveles"""
    if v == "atleta":   # arco recurvo a la espalda (hueso arcoE: se esconde cuando el arco está en la mano)
        P = [mv("arcoE", p) for p in ((0.10, -0.17, 1.72), (0.175, -0.17, 1.62), (0.265, -0.17, 1.43), (0.30, -0.17, 1.24), (0.26, -0.17, 1.03), (0.17, -0.17, 0.84), (0.08, -0.17, 0.74))]
        tube(P, 0.011, "#4a3424", "arcoE", mat="madera", n=4); tube([P[0], P[-1]], 0.002, "#d8d2c0", "arcoE", mat="soga", lados=4)
        for i in (1, 5): cy2(0.016, 0.06, P[i], "#2a2a2a", "arcoE", bev=0.004, mat="goma")
        a, b = Vector(P[3]), Vector(P[2]); d = (b - a).normalized(); pieza(F(10).cil(a - d * 0.05, a + d * 0.05, 0.0155), "#2b1e15", "arcoE", "cuero")
    if v == "ingeniero":
        x, y, z = mv("hips", (0.175, 0.09, 0.80)); cy2(0.011, 0.22, (x, y, z), "#9aa0a6", "hips", metal=1); tor(0.025, 0.009, (x, y, 0.675), "#9aa0a6", "hips", rot=(R90, 0, 0), metal=1); cy2(0.03, 0.04, (x, y, 0.925), "#5a3f2b", "hips")
        lbind((0, 0.15, 1.565), "head", 0.02)
    if v == "medica":
        tb = (0, math.radians(-8), 0); cy2(0.072, 0.52, mv("chest", (0.11, -0.20, 1.22)), "#7c9686", "pack", rot=tb, bev=0.03, mat="pintura", prio=1.1); cy2(0.03, 0.06, mv("chest", (0.145, -0.20, 1.50)), "#3a3d42", "pack", metal=1); cy2(0.012, 0.05, mv("chest", (0.145, -0.20, 1.55)), "#c9cdc9", "pack", metal=1)
        c = Vector(mv("chest", (0.11, -0.20, 1.22)))
        for dz in (-0.15, 0.13): tor(0.074, 0.006, (c.x - math.sin(math.radians(8)) * dz, c.y, c.z + dz), "#2a2c30", "pack", rot=tb, mat="goma")
        sph((0.145 * 1.17, -0.20 * 1.13 + 0.03, 1.515), (0.012, 0.012, 0.012), "#e4e0d6", "pack", seg=10)   # manómetro
    if v == "veterinario" and e.nivel != 3:   # (en el nivel 3 la reemplaza la manga de mordida)
        x, y, r = eje("elL", 0.82, 0.05); r = min(0.08, max(0.066, r + 0.006)); cy2(r, 0.30, (x, y, 0.80), "#3b2618", "elL", bev=0.012, r2=r + 0.004, prio=1.1)
        for zz in (0.71, 0.80, 0.89): cy2(r + 0.006, 0.02, (x, y, zz), "#1c130d", "elL", bev=0.003); box((x - r - 0.006, y, zz), (0.006, 0.022, 0.024), "#9a9ea2", "elL", bev=0.0015, mat="cromo")
    if v == "cantante":
        c = mv("chest", (0, -0.24, 1.2)); box(c, (0.36 * 1.17, 0.15, 0.46), "#26282c", "pack", bev=0.03, prio=0.9); box((c[0], c[1], 1.43), (0.37 * 1.17, 0.155, 0.014), "#c84ea6", "pack", bev=0.004, mat="pintura")
        for sx in (-1, 1): spk2(sx * 0.1, c[1] - 0.078, 1.27); spk2(sx * 0.1, c[1] - 0.078, 1.09)
        for sx in (-1, 1):
            for zz in (0.99, 1.405): sph((sx * 0.2, c[1] - 0.066, zz), (0.02, 0.02, 0.02), STEEL, "pack", mat="cromo", seg=8)


def spk2(x, y, z, r=0.072):   # parlantes de la caja, hacia atrás
    R = (R90, 0, 0); tor(r, 0.007, (x, y, z), "#3a3d42", "pack", rot=R, mat="cromo"); sph((x, y + 0.004, z), (r * 0.94, 0.012, r * 0.94), "#17181a", "pack", seg=14, mat="tela"); sph((x, y - 0.004, z), (r * 0.4, 0.014, r * 0.4), "#55585e", "pack", seg=10, mat="polimero")


def latas(xs, cols, y=None, r=0.028, z=0.80, bn="hips"):
    """latas de pintura en el cinturón, con su trabilla"""
    for x, c in zip(xs, cols):
        yy = max(y or 0, frente(x, z, 0.04, 0.1) + r * 0.8); cy2(r, 0.11, (x, yy, z), "#b9bcc0", bn, metal=.8); cy2(r * 0.72, 0.025, (x, yy, z + 0.065), c, bn, mat="plastico"); cy2(r + 0.002, 0.03, (x, yy, z - 0.012), c, bn, bev=0, mat="pintura"); cy2(r + 0.004, 0.012, (x, yy, z + 0.025), "#2a211b", bn, bev=0, mat="cuero")


# ------------------------------------------------------------------ ATLETA · Corredor, Mensajero, Rompefilas, Relámpago
def atleta(n):
    A, LX = e.A, 0.079 + e.LG
    if n == 1:
        tails(A, 2, 0.9)
        for i in range(3): r = (0, math.radians(8 + i * 4), 0); cy2(0.004, 0.34, (0.10 + i * 0.022, -0.225, 1.47), "#8a6a44", "pack", rot=r, bev=0, mat="madera"); box((0.125 + i * 0.03, -0.225, 1.61), (0.004, 0.03, 0.05), A, "pack", rot=r, bev=0, mat="pintura")
        y = frente(0, 1.08, 0.13, 0.09) + 0.004; box((0, y, 1.08), (0.15, 0.007, 0.1), BONE, "chest", bev=0.003, curva=1.2, mat="lona", prio=1.3); box((0, y + 0.004, 1.115), (0.15, 0.006, 0.018), A, "chest", bev=0.002, curva=1.2, mat="lona")   # pechera de corredor
        for sx in LADOS:
            for zz in (1.122, 1.04): sph((sx * 0.067, y + 0.0, zz), (0.004, 0.003, 0.004), "#b9bcc0", "chest", seg=6, mat="cromo")
            b = "kn" + lado(sx); x = eje(b, 0.46, 0.03)[0]
            for dx, s in ((0.0, 1), (0.016, 1)): y2 = frente(x, 0.46, 0.05, 0.07) + 0.002; obox((x - 0.03 + dx, y2, 0.5), (x + 0.03 + dx, y2, 0.42), 0.014, 0.005, A, b, mat="lona")   # vendas
            cinta("el" + lado(sx), 0.80, A, ancho=0.016, mat="lona")
    if n == 2:
        pauld(-1, e.V, "round", DK, .95); ambos(fguard, DK, A); ambos(knee, DK, A); collar(A, .084, .024, 1.30); tails(A, 2, 1.0)
        # bolso de mensajero cruzado y radio en la correa
        x = costado(1, 0.74) + 0.045; box((x, -0.01, 0.73), (0.10, 0.2, 0.2), "#4a4d45", "hips", bev=0.026, mat="lona", prio=1.1); box((x + 0.012, -0.01, 0.775), (0.095, 0.207, 0.115), "#4a4d45", "hips", bev=0.014, mat="lona"); box((x + 0.058, -0.01, 0.73), (0.008, 0.05, 0.035), A, "hips", bev=0.003, mat="lona")
        for dy in (-0.06, 0.05): box((x + 0.061, dy, 0.725), (0.005, 0.02, 0.06), "#2a211b", "hips", bev=0.0015, mat="cuero"); box((x + 0.064, dy, 0.712), (0.004, 0.026, 0.018), "#9a9ea2", "hips", bev=0.0015, mat="cromo")
        correa((0.17, 0.09, 0.88), (-0.12, 0, 1.28), 0.042, "#33352f", "chest", "nailon")
        y = frente(-0.085, 1.2, 0.05, 0.08) + 0.018; box((-0.085, y, 1.2), (0.05, 0.03, 0.085), "#2a2c30", "chest", bev=0.008); cy2(0.004, 0.14, (-0.07, y, 1.3), "#1b1b1c", "chest", bev=0); box((-0.085, y + 0.014, 1.185), (0.036, 0.006, 0.036), "#17181a", "chest", bev=0.002, mat="tela"); lbind((-0.098, y + 0.016, 1.228), "chest", 0.005)
        for sd in LADOS:
            for zz in (0.36, 0.31, 0.26): cinta("kn" + lado(sd), zz, A if zz == 0.31 else BONE, ancho=0.014, mat="lona")
    if n == 3:
        T = "#17171a"
        for sd in LADOS:
            b = lado(sd); pauld3(sd, T, STEEL, None, 1.22); spikes((sd * (e.SX + 0.02), 0, 1.262), 0.085, 5, "sh" + b, a0=sd * 20, a1=sd * 160, r=0.013, h=0.055); plate((sd * (e.SX + 0.03), 0.122, 1.2), "sh" + b, "#d9b23a" if sd > 0 else "#d8d4c6", rot=(0, sd * math.radians(14), 0))
            for k in range(7): a = math.radians(-60 + 20 * k); box((sd * (e.SX + 0.012) + sd * 0.01, 0.12 * math.sin(a), 1.262 + 0.03 * math.cos(a) - 0.012), (0.15, 0.012, 0.01), "#101012", "sh" + b, rot=(-a, sd * math.radians(16), 0), bev=0.002, mat="goma", prio=0.7)   # dibujo del neumático
            knee(sd, T, STEEL); shin(sd, STEEL, A)
            for zz in (0.37, 0.3, 0.23): tor(0.07, 0.006, (eje("kn" + b, zz, 0.02)[0], eje("kn" + b, zz, 0.02)[1], zz), T, "kn" + b)
            x, y = tasset(sd, STEEL, T)
            if sd > 0: plate((x, y + 0.02, 0.71), "thR", "#d8d4c6", rot=(math.radians(-5), 0, 0))
        gorget(T, 0.11, 0.075); chest(STEEL, T, A); yh = max(e.FY + 0.01, frente(0, 0.885, 0.2, 0.03) + 0.008); hazard((-0.13, yh, 0.885), (0.13, yh, 0.885), 6, 0.03, "spine")
        x, y, r = eje("elR", 0.84, 0.06)   # resorte en el antebrazo
        tube([(x + (r + 0.012) * math.cos(a), y + (r + 0.012) * math.sin(a), 0.765 + 0.15 * i / 40) for i, a in ((i, i * PI2 / 10) for i in range(41))], 0.0065, "#8a9098", "elR", mat="cromo", n=1, lados=5)
        for zz in (0.758, 0.922): cy2(r + 0.016, 0.016, (x, y, zz), STEEL, "elR", bev=0.003)
        escudo()
        tails(A, 3, 1.1)
    if n == 4:
        CB = "#1c1d20"; ych = frente(0, 1.17, 0.2, 0.1) + 0.012
        for sd in LADOS:
            b = lado(sd); x = sd * (e.SX + 0.02)
            sph((x + sd * 0.03, 0, 1.2), (0.125, 0.115, 0.045), BONE, "sh" + b, rot=(0, sd * math.radians(30), 0), seg=20); sph((x + sd * 0.01, 0, 1.245), (0.11, 0.105, 0.045), A, "sh" + b, rot=(0, sd * math.radians(22), 0), seg=20, prio=1.15); rv([(x + dx, 0.1, 1.232 - sd * dx * 0.4) for dx in (-0.04, 0.045)], "sh" + b, 0.0055, d=(0, 0.8, 0.5))
            box((x + sd * 0.03, -0.03, 1.31), (0.012, 0.16, 0.07), A, "sh" + b, rot=(math.radians(-20), 0, 0), bev=0.005); lbind((x, 0.106, 1.235), "sh" + b, 0.008); cinta("sh" + b, 1.11, ancho=0.024, mat="nailon", hebilla=0.35 * sd)
            box((sd * 0.075, max(e.FY + 0.002, ych), 1.175), (0.15, 0.05, 0.12), A, "chest", rot=(0, sd * math.radians(-20), 0), bev=0.02, curva=1.5, prio=1.3); yl = max(e.FY + 0.002, ych) + 0.026; lightbar((sd * 0.014, yl, 1.105), (sd * 0.135, yl - 0.012, 1.212), "chest", 0.0055)
            fguard(sd, A, BONE); knee(sd, A, BONE); xs, ys = shin(sd, A, BONE); tasset(sd, A, BONE, w=0.1, x=sd * LX)
            box((xs, -frente(xs, 0.3, 0.02, 0.15, d=(0, -1, 0)) - 0.04, 0.3), (0.012, 0.11, 0.2), A, "kn" + b, rot=(math.radians(20), 0, 0), bev=0.005)   # aleta de la pantorrilla
            tube([(xs, -0.075, 0.2), (xs, -0.17, 0.13), (xs, -0.14, 0.035), (xs, -0.03, 0.014)], 0.009, "#b9bcc0", "an" + b, metal=1, lados=8)   # talón de resorte
            ribbon([(sd * 0.06, -0.15, 1.32), (sd * 0.24, -0.215, 1.2), (sd * 0.33, -0.235, 0.98), (sd * 0.37, -0.215, 0.72)], 0.065, A, "chest", "bufanda" + b, n=5)
        for i in range(3): z = 1.045 - i * 0.06; y = max(e.FY - 0.012 - i * 0.008, frente(0, z, 0.13, 0.05) + 0.008); box((0, y, z), (0.2 - i * 0.03, 0.045, 0.07), CB, "spine", bev=0.014, curva=0.9); box((0, y + 0.021, z + 0.03), (0.19 - i * 0.03, 0.01, 0.007), A, "spine", bev=0.002, curva=0.9)
        lbind((0, max(e.FY, ych) + 0.03, 1.095), "chest", 0.014); gorget(CB, 0.1, 0.06); exo("#8a9096", CB, arms=False)
        box((0, -0.03, 1.665), (0.014, 0.22, 0.075), A, "head", rot=(math.radians(-14), 0, 0), bev=0.006); lbind((0.0, 0.125, 1.535), "head", 0.01)


def escudo():
    """señal de tránsito con flecha, abulonada por fuera del antebrazo izquierdo (hueso propio: en primera persona no se dibuja)"""
    x, y, r = eje("elL", 0.86, 0.04); L.HUESOS["escL"] = ("elL", L.HUESOS["elL"][1]); L.ORDEN[:] = list(L.HUESOS); g = math.radians(62); n = Vector((-math.sin(g), math.cos(g), 0)); c = Vector((x, y, 0.85)) + n * (r + 0.045); R = (0, math.radians(45), 0)
    ini = len(L.PARTES); rr = 0.02
    box((0, 0, 0), (0.285, 0.012, 0.285), "#1b1b1c", "escL", rot=R, bev=0.004, mat="chapa"); box((0, 0.011, 0), (0.258, 0.012, 0.258), "#c9a22e", "escL", rot=R, bev=0.004, mat="pintura", prio=1.3)
    for a, b in (((0, 0, -0.08), (0, 0, 0.075)), ((-0.058, 0, 0.022), (0.003, 0, 0.086)), ((0.058, 0, 0.022), (-0.003, 0, 0.086))): obox((a[0], 0.0185, a[2]), (b[0], 0.0185, b[2]), 0.03, 0.005, "#1b1b1c", "escL", bev=0.001, mat="pintura")
    rv([(dx, 0.019, dz) for dx, dz in ((0.155, 0), (-0.155, 0), (0, 0.155), (0, -0.155))], "escL", 0.008); box((0, -rr, 0.05), (0.09, 0.03, 0.022), STEEL, "escL", bev=0.003); box((0, -rr, -0.05), (0.09, 0.03, 0.022), STEEL, "escL", bev=0.003)
    M = Matrix.Translation(c) @ Matrix.Rotation(g, 4, "Z"); Mi = M.inverted()
    for p in L.PARTES[ini:]:
        p.bm.transform(M); p.bm.normal_update()
    for zz in (0.80, 0.90): cinta("elL", zz, ancho=0.022, mat="cuero")


# ------------------------------------------------------------------ INGENIERO · Maestro, Capataz, Soldador, Exo-Grúa
def ingeniero(n):
    A, LX = e.A, 0.079 + e.LG
    if n == 2:
        for sd in LADOS: pauld(sd, e.V, "box", "#d9dcd6"); fguard(sd, LEA)
        collar(DK, .089, .026, 1.30); thigh(-1, LEA); back_w("a_bombeo", -1)
    if n == 3:
        for sd in LADOS:
            b = lado(sd); pauld3(sd, STEEL, RUB, None, 1.05, "box"); x0 = sd * (e.SX + 0.012); rv([(x0 + dx, 0.101, 1.25 - sd * dx * 0.25) for dx in (-0.06, 0, 0.06)], "sh" + b); box((x0, 0.0, 1.287), (0.05, 0.205, 0.012), A, "sh" + b, rot=(0, sd * math.radians(14), 0), bev=0.003)
            x, y, r = eje("el" + b, 0.83, 0.07); r = max(0.074, min(0.084, r + 0.008)); cy2(r, 0.21, (x, y, 0.83), "#6b4a2e", "el" + b, bev=0.012, r2=r + 0.006, prio=1.1); tor(r + 0.004, 0.012, (x, y, 0.935), "#4a3020", "el" + b)   # manguito de cuero
            for zz in (0.76, 0.88): cy2(r + 0.006, 0.016, (x, y, zz), "#2b1e15", "el" + b, bev=0.002)
            knee(sd, RUB, STEEL); shin(sd, STEEL, A); tasset(sd, STEEL, RUB, w=0.1, x=sd * (LX + 0.065))
        gorget(RUB); frontcloth("#553722", 1.25, 0.48, 0.105, 0.2, "spine", wrap=0.06)
        for sd in LADOS: correa((sd * 0.09, 0, 1.235), (sd * 0.075, 0, 1.33), 0.028, "#3a2518", "chest", hebilla=False); cinta("spine", 0.97, "#3a2518", ancho=0.03, a0=sd * 0.95, a1=sd * 2.9, cx=0.0, rmax=0.3)
        y = e.FY + 0.03; box((0, y, 0.95), (0.19, 0.012, 0.1), "#3f2819", "spine", bev=0.005); box((0, y + 0.004, 0.985), (0.195, 0.012, 0.034), "#3f2819", "spine", bev=0.004); rv([(sd * 0.085, y + 0.011, 0.985) for sd in LADOS] + [(sd * 0.085, frente(sd * 0.085, 1.21, 0.02, 0.02) + 0.022, 1.21) for sd in LADOS], "spine"); cy2(0.005, 0.1, (0.05, y + 0.012, 1.0), "#b9bcc0", "spine", metal=1, bev=0); cy2(0.006, 0.09, (0.03, y + 0.012, 1.0), "#c9a22e", "spine", bev=0, mat="plastico")
        # careta de soldar levantada, con vidrio y bisagras
        R = (math.radians(-62), 0, 0); sph((0, 0.09, 1.655), (0.095, 0.03, 0.085), "#202022", "head", rot=R, seg=20, prio=1.1); box((0, 0.112, 1.69), (0.104, 0.014, 0.046), "#16181a", "head", rot=R, bev=0.004, mat="polimero"); box((0, 0.116, 1.697), (0.09, 0.010, 0.034), "#2f5a48", "head", rot=R, bev=0.002, mat="lente")
        for sd in LADOS: cy2(0.02, 0.02, (sd * 0.118, 0.03, 1.585), "#8a9098", "head", rot=(0, R90, 0), metal=1); obox((sd * 0.122, 0.035, 1.585), (sd * 0.098, 0.075, 1.65), 0.016, 0.006, "#2a2c30", "head", bev=0.0015)
        # dos cilindros a la espalda; el soplete cuelga de la cadera
        for x, r, h, z, c in ((0.14, 0.058, 0.44, 1.08, "#6a7f8f"), (0.258, 0.045, 0.36, 1.04, "#b9962e")):
            cy2(r, h, (x, -0.275, z), c, "pack", bev=0.024, mat="pintura", prio=1.1); cy2(r * 0.36, 0.05, (x, -0.275, z + h / 2 + 0.02), "#b7892b", "pack", metal=1); cy2(r * 0.5, 0.012, (x, -0.275, z + h / 2 + 0.045), "#5a3520", "pack", mat="pintura")
            for dz in (-0.12, 0.1): tor(r + 0.002, 0.005, (x, -0.275, z + dz), "#2a2c30", "pack", mat="goma")
        obox((0.06, -0.262, 1.1), (0.31, -0.262, 1.1), 0.03, 0.012, "#2a2c30", "pack"); xs = costado(1, 0.72) + 0.03
        cy2(0.011, 0.2, (xs, 0.03, 0.70), "#b7892b", "hips", metal=1); cy2(0.017, 0.06, (xs, 0.03, 0.80), "#2a2c30", "hips"); cone(0.014, 0.03, (xs, 0.03, 0.588), "#b7892b", "hips", rot=(math.pi, 0, 0)); box((xs - 0.012, 0.03, 0.765), (0.03, 0.05, 0.05), "#3a2518", "hips", bev=0.006)
        hose([(0.14, -0.275, 1.35), (0.26, -0.22, 1.28), (0.335, -0.14, 1.0), (xs + 0.03, 0.0, 0.88), (xs, 0.03, 0.83)], 0.008, RUB, "pack", fin="hips"); back_w("a_bombeo", -1)
    if n == 4:
        for sd in LADOS: pauld3(sd, A, "#d9dcd6", None, 1.15, "box"); fguard(sd, A, "#d9dcd6"); knee(sd, A, "#d9dcd6"); xs, ys = shin(sd, A, "#d9dcd6"); tasset(sd, A, "#d9dcd6"); detalle_grua(sd, xs, ys)
        gorget(DK, 0.1, 0.06); y = chest(A, "#d9dcd6", None); lbind((0.085, y + 0.026, 1.19), "chest"); lbind((-0.085, y + 0.026, 1.19), "chest"); exo("#8a9096", "#d6aa35")
        yh = max(e.FY + 0.01, frente(0, 0.88, 0.2, 0.03) + 0.008); hazard((-0.135, yh, 0.88), (0.135, yh, 0.88), 8, 0.035, "spine")
        box((0, -0.27, 1.12), (0.34, 0.14, 0.40), "#3a3d42", "pack", bev=0.03); box((0, -0.345, 1.12), (0.26, 0.02, 0.3), A, "pack", bev=0.006, prio=1.1)
        for i in range(5): box((0, -0.357, 1.2 - i * 0.032), (0.17, 0.008, 0.014), "#1b1b1c", "pack", bev=0.002, mat="polimero")   # rejilla del motor
        hazard((-0.12, -0.357, 1.005), (0.12, -0.357, 1.005), 8, 0.03, "pack", 0.006); rv([(sx * 0.115, -0.357, zz) for sx in LADOS for zz in (0.985, 1.255)], "pack", d=(0, -1, 0))
        # jaula antivuelco y pluma de grúa con cable y gancho
        tube([(-0.26, -0.15, 1.26), (-0.28, -0.16, 1.6), (0, -0.175, 1.74), (0.28, -0.16, 1.6), (0.26, -0.15, 1.26)], 0.016, A, "pack", mat="pintura", n=5); lbind((0, -0.158, 1.758), "pack", 0.02)
        for sd in LADOS: obox((sd * 0.26, -0.15, 1.28), (sd * 0.14, -0.22, 1.2), 0.026, 0.026, A, "pack"); sph((sd * 0.262, -0.15, 1.3), (0.023, 0.023, 0.02), "#2a2c30", "pack", seg=10)
        obox((-0.14, -0.33, 1.2), (-0.37, -0.33, 1.72), 0.05, 0.05, A, "pack", bev=0.008); hazard((-0.2, -0.302, 1.335), (-0.31, -0.302, 1.585), 5, 0.05, "pack", 0.008); obox((-0.37, -0.33, 1.72), (-0.47, -0.2, 1.75), 0.035, 0.035, A, "pack", bev=0.006)
        for p in ((-0.37, -0.33, 1.72), (-0.14, -0.33, 1.2)): cy2(0.035, 0.064, p, "#3a3d42", "pack", rot=(R90, 0, 0)); cy2(0.014, 0.074, p, "#b9bcc0", "pack", rot=(R90, 0, 0), metal=1)
        tube([(-0.17, -0.365, 1.25), (-0.345, -0.365, 1.66)], 0.011, "#b9bcc0", "pack", metal=1); cy2(0.022, 0.03, (-0.47, -0.2, 1.742), "#3a3d42", "pack", rot=(0, R90, 0))
        P = [(-0.47, -0.2, 1.735), (-0.47, -0.2, 1.67), (-0.47, -0.2, 1.605), (-0.47, -0.2, 1.50)]; hs = cuelga("gancho", "pack", P, rig=0.02, am=0.97, g=1.0, tope=1.1, choca=0); rg = r_cadena(hs, P); tube(P[:3] + [(-0.47, -0.2, 1.57)], 0.003, "#1b1b1c", "pack", regla=rg, lados=5); fijo = r_fijo(hs[2])
        cy2(0.013, 0.03, (-0.47, -0.2, 1.565), A, "pack", mat="pintura", regla=fijo); tube([(-0.47, -0.2, 1.552), (-0.47, -0.2, 1.53), (-0.445, -0.2, 1.51), (-0.455, -0.2, 1.482), (-0.485, -0.2, 1.486), (-0.495, -0.2, 1.508)], 0.0075, "#b9bcc0", "pack", metal=1, regla=fijo, n=3)
        back_w("a_bombeo", 1)


def detalle_grua(sd, xs, ys):
    b = lado(sd); x = sd * (e.SX + 0.012); hazard((x - 0.08, 0.112, 1.21 + sd * 0.02), (x + 0.08, 0.112, 1.21 - sd * 0.02), 6, 0.025, "sh" + b, 0.008)
    rv([(x + dx, 0.11, 1.262 - sd * dx * 0.25) for dx in (-0.06, 0, 0.06)], "sh" + b); cy2(0.026, 0.05, (sd * (e.SX + 0.01), 0.07, 1.315), "#2a2c30", "sh" + b, rot=(R90, 0, 0)); lbind((sd * (e.SX + 0.01), 0.093, 1.315), "sh" + b, 0.018); box((sd * (e.SX + 0.01), 0.06, 1.288), (0.02, 0.03, 0.03), "#2a2c30", "sh" + b, bev=0.004)
    ex, ey, er = eje("el" + b, 0.85, 0.04); xp = ex + sd * 0.052; cy2(0.014, 0.17, (xp, 0.06, 0.85), "#b9bcc0", "el" + b, metal=1); cy2(0.022, 0.07, (xp, 0.06, 0.80), A_(), "el" + b, mat="pintura")   # pistón del antebrazo
    xl = sd * (0.079 + e.LG); yt = -frente(xl, 0.55, 0.04, 0.1, d=(0, -1, 0)) - 0.022; r = (math.radians(-6), 0, 0); cy2(0.014, 0.17, (xl, yt, 0.57), "#b9bcc0", "th" + b, rot=r, metal=1); cy2(0.023, 0.08, (xl, yt - 0.004, 0.52), A_(), "th" + b, rot=r, mat="pintura"); cinta("th" + b, 0.53, ancho=0.02, mat="nailon")
    hazard((xs - 0.048, ys + 0.022, 0.222), (xs + 0.048, ys + 0.022, 0.222), 4, 0.026, "kn" + b, 0.006)


A_ = lambda: e.A


# ------------------------------------------------------------------ MÉDICA · Paramédica, Rescatista, Trauma, Cirujana de campo
def medica(n):
    A = e.A
    if n == 2:
        for sd in LADOS: pauld(sd, e.V, "round", "#2e8f5c", .95); knee(sd, e.V); pouch(sd * 0.15, 0.80, e.V, y=0.10)
        thigh(1, e.V)
    if n == 3:
        for sd in LADOS:
            pauld3(sd, BONE, "#2e8f5c", None, 1.0); knee(sd, BONE, "#2e8f5c"); shin(sd, BONE, "#2e8f5c"); fguard(sd, BONE, "#2e8f5c"); thigh(sd, BONE); pouch(sd * 0.15, 0.80, BONE, y=0.10)
            cy2(0.014, 1.05, (sd * 0.1, -0.30, 1.12), "#b9bcc0", "pack", rot=(0, math.radians(sd * 14), 0), metal=.9)   # camilla plegada: dos varas y la lona
            for k in (-1, 1): q = math.radians(sd * 14); cy2(0.018, 0.09, (sd * 0.1 + math.sin(q) * k * 0.48, -0.30, 1.12 + math.cos(q) * k * 0.48), "#1d1d1f", "pack", rot=(0, q, 0))
        box((0, -0.292, 1.12), (0.17, 0.034, 0.62), "#c8622a", "pack", bev=0.012, mat="lona", prio=1.1)
        for zz in (0.92, 1.12, 1.32): box((0, -0.292, zz), (0.178, 0.04, 0.026), "#2a211b", "pack", bev=0.003, mat="nailon"); box((0.03, -0.314, zz), (0.034, 0.006, 0.034), "#9a9ea2", "pack", bev=0.002, mat="cromo")
    if n == 4:
        for sd in LADOS:
            b = lado(sd); pauld3(sd, BONE, A, None, 1.12); fguard(sd, BONE, A); knee(sd, BONE, A); shin(sd, BONE, A); thigh(sd, BONE); cy2(0.055, 0.5, (sd * 0.085, -0.27, 1.2), "#7c9686", "pack", bev=0.024, mat="pintura", prio=1.1); cy2(0.026, 0.05, (sd * 0.085, -0.27, 1.475), "#3a3d42", "pack", metal=1)
            for dz in (-0.14, 0.12): tor(0.057, 0.005, (sd * 0.085, -0.27, 1.2 + dz), "#2a2c30", "pack", mat="goma")
            if sd < 0: lbind((sd * (e.SX + 0.02), 0.118, 1.232), "sh" + b, 0.008)
            tube([(sd * 0.085, -0.27, 1.50), (sd * 0.15, -0.16, 1.49), (sd * 0.165, -0.04, 1.46), (sd * 0.1, 0.1, 1.42)], 0.008, "#cfd3cf", "head", mat="goma", regla=lambda p: _cuello(p))   # del tanque a la máscara
            pouch_suero(sd)
        x = e.SX + 0.02; y = 0.121; box((x, y, 1.245), (0.022, 0.008, 0.07), A, "shR", rot=(math.radians(-22), 0, 0), bev=0.002); box((x, y, 1.245), (0.07, 0.008, 0.022), A, "shR", rot=(math.radians(-22), 0, 0), bev=0.002)
        gorget(BONE, 0.112, 0.085, 1.325); tor(0.113, 0.008, (0, 0, 1.36), A, "chest", mat="pintura"); cape(BONE, z0=1.0, z1=0.3, w0=0.2, w1=0.4, y0=-0.13, flare=0.07, borde=A)
        # estandarte de punto de reunión: vara fija y paño que flamea
        cy2(0.008, 0.95, (-0.2, -0.29, 1.3), "#b9bcc0", "pack", bev=0, metal=1); cy2(0.005, 0.22, (-0.30, -0.29, 1.745), "#b9bcc0", "pack", rot=(0, R90, 0), bev=0, metal=1); sph((-0.2, -0.29, 1.78), (0.013, 0.013, 0.013), "#b9bcc0", "pack", seg=10, mat="cromo")
        P = [(-0.31, -0.29, 1.742 - 0.0625 * i) for i in range(5)]; rg = r_cadena(cuelga("estand", "pack", P, rig=0.16, am=0.93, tope=0.9, viento=1.0, choca=0), P)
        def pano(p, m):
            q = (p.x + 0.31, p.z - 1.625); cruz = (abs(q[0]) < 0.024 and abs(q[1]) < 0.075) or (abs(q[1]) < 0.024 and abs(q[0]) < 0.075); return hexc(A) if cruz else mezcla(BONE, "#6b6250", 0.35 * ss(0.1, 0.5, nz(p * 9)) + 0.3 * ss(1.53, 1.49, p.z))
        pieza(_pano2((-0.41, -0.21), (1.745, 1.492), -0.29, 8, 10), pano, "pack", "lona", liso=True, prio=1.2, regla=rg)
        lbind((0.0, 0.133, 1.585), "head", 0.014); lbind((-0.05, 0.125, 1.58), "head", 0.007); lbind((0.05, 0.125, 1.58), "head", 0.007); box((0, 0.118, 1.582), (0.13, 0.016, 0.03), "#2a2c30", "head", bev=0.005, curva=3)


def _cuello(p): t = ss(-0.2, -0.06, p.y); return _lim({"head": t, "pack": 1 - t})


def _pano2(xs, zs, y, nu, nv):
    return _pano(lambda i, j: Vector((xs[0] + (xs[1] - xs[0]) * i / nu, y + 0.006 * math.sin(i * 0.9 + j * 0.5), zs[0] + (zs[1] - zs[0]) * j / nv)), nu, nv, Vector((0, 0.004, 0)))


def pouch_suero(sd):
    """bolsa de suero colgada del cinturón: se balancea"""
    x = sd * 0.16; y = max(0.11, frente(x, 0.74, 0.06, 0.1) + 0.02); P = [(x, y, 0.85), (x, y, 0.795), (x, y, 0.69)]; hs = cuelga("suero" + lado(sd), "hips", P, rig=0.05, am=0.95, tope=0.9); rg = r_cadena(hs, P); f = r_fijo(hs[1])
    tube([P[0], P[1]], 0.003, "#cfd3cf", "hips", mat="goma", regla=rg, lados=5); box((x, y, 0.74), (0.064, 0.03, 0.1), "#cfe3df", "hips", bev=0.014, mat="silicona", regla=f, prio=1.1); box((x, y + 0.0155, 0.735), (0.04, 0.003, 0.045), BONE, "hips", bev=0.001, mat="lona", regla=f); box((x, y, 0.793), (0.05, 0.012, 0.01), "#3fa76c", "hips", bev=0.002, mat="plastico", regla=f)


# ------------------------------------------------------------------ VETERINARIO · Arriero, Baqueano, Domador, Jefe de jauría
def veterinario(n):
    if n == 2:
        for sd in LADOS: pauld(sd, e.V, "round", "#2b1e15", 1.05); knee(sd, e.V)
        fguard(1, e.V); back_w("a_cerrojo", 1)
    if n == 3:
        J = "#8a7350"
        for sd in LADOS: b = lado(sd); pauld3(sd, LEA, STEEL, None, 1.18); spikes((sd * (e.SX + 0.02), 0, 1.262), 0.08, 4, "sh" + b, a0=sd * 30, a1=sd * 150, r=0.012, h=0.045); knee(sd, LEA, STEEL); shin(sd, STEEL, LEA); tasset(sd, LEA, "#2b1e15")
        cy2(0.108, 0.05, (0, 0.0, 1.325), "#2b1e15", "chest", bev=0.01); spikes((0, 0, 1.325), 0.118, 9, "chest", r=0.013, h=0.05, a0=-110, a1=110); x, y, r = fguard(1, LEA, "#2b1e15"); cy2(0.070, 0.04, (x, y, 0.752), "#2b1e15", "elR", bev=0.006); spikes((x, y, 0.752), 0.076, 7, "elR", r=0.009, h=0.032)
        frontcloth("#4a3020", 1.1, 0.8, 0.14, 0.125, "spine", wrap=0.05); rv([(dx, max(e.FY + 0.012 - 0.05 * (dx / 0.14) ** 2, frente(dx, zz, 0.02, 0.02) + 0.008) + 0.013, zz) for dx in (-0.09, -0.03, 0.03, 0.09) for zz in (1.05, 0.97, 0.89)], "spine", 0.008)
        x, y, r = eje("elL", 0.83, 0.08); r = max(0.085, r + 0.014)   # manga de mordida de yute, con correas y marcas de colmillo
        def yute(p, m): a = math.atan2(p.y - y, p.x - x); t = 0.5 + 0.5 * math.sin(a * 46) * math.sin(p.z * 900); return mezcla(J, "#4a3a22", 0.4 * t + 0.5 * ss(0.3, 0.6, nz(p * 22)))
        cy2(r - 0.004, 0.33, (x, y, 0.83), yute, "elL", bev=0.02, r2=r + 0.003, mat="soga", prio=1.3)
        for zz in (0.72, 0.83, 0.94): cy2(r + 0.006, 0.022, (x, y, zz), "#3a2a1c", "elL", bev=0.003); box((x - r * 0.5 - 0.004, y + r * 0.87, zz), (0.03, 0.008, 0.03), "#9a9ea2", "elL", rot=(0, 0, math.radians(30)), bev=0.002, mat="cromo")
        for i in range(3): obox((x - 0.04 + i * 0.03, y + r + 0.001, 0.905), (x - 0.02 + i * 0.03, y + r - 0.001, 0.78), 0.005, 0.006, "#2a1d12", "elL", bev=0, mat="cuero")
        lazo(); cadena(); back_w("a_cerrojo", 1)
    if n == 4:
        for sd in LADOS: pauld3(sd, LEA, BONE, None, 1.12); knee(sd, LEA, BONE); shin(sd, LEA, BONE)
        fguard(1, LEA, BONE); x, y, r = eje("elL", 0.9, 0.02); cy2(max(0.078, r + 0.016), 0.02, (x, y, 0.955), BONE, "elL", bev=0.004); cy2(max(0.074, r + 0.012), 0.02, (x, y, 0.655), BONE, "elL", bev=0.004)
        # manto de piel sobre los hombros (mechones) y capa larga
        for k, (R, r, z, c) in enumerate(((0.212, 0.05, 1.275, "#5f4f3f"), (0.17, 0.045, 1.31, "#7a6853"), (0.125, 0.04, 1.34, "#8c7a63"))): pelaje(R, r, z, c, k)
        cape("#1f6f7a", z0=1.28, z1=0.3, w0=0.2, w1=0.38, flare=0.09)
        for i in range(3): x = -0.05 + i * 0.05; box((x, frente(x, 1.05, 0.02, 0.06) + 0.008, 1.05 - i * 0.012), (0.022, 0.014, 0.07), BONE, "chest", bev=0.005, mat="pintura")
        Q = [(math.sin(a) * 0.15, math.cos(a) * 0.14 + 0.02, 1.235 - 0.05 * math.cos(a)) for a in (-0.9, -0.45, 0, 0.45, 0.9)]   # colmillos en un cordón
        Q = [(x, max(y, frente(x, z, 0.02, 0.02) + 0.01), z) for x, y, z in Q]; tube(Q, 0.004, "#3a2518", "chest", lados=5)
        for x, y, z in Q[1:4]: cone(0.009, 0.045, (x, y + 0.004, z - 0.024), BONE, "chest", rot=(math.pi, 0, 0)); L.PARTES[-1].mat = "espuma"
        back_w("a_cerrojo", 1)


def pelaje(R, r, z, col, k):
    f = F(); t = bmesh.new(); n, m = 30, 8; vs = []
    for i in range(n):
        a = i * PI2 / n
        for j in range(m): b = j * PI2 / m; q = r * (1 + 0.16 * nz(Vector((math.cos(a) * 5, math.sin(a) * 5, j * 1.3 + k * 7)))); ext = 0.018 * (i % 2) if j in (5, 6, 7) else 0; s = R + q * math.cos(b) + ext; vs.append(t.verts.new((s * math.cos(a), s * math.sin(a) * 0.92 - 0.02, z + q * math.sin(b) - ext * 1.4)))
    for i in range(n):
        for j in range(m): t.faces.new((vs[i * m + j], vs[((i + 1) % n) * m + j], vs[((i + 1) % n) * m + (j + 1) % m], vs[i * m + (j + 1) % m]))
    f._une(t); c1, c2 = hexc(col), mezcla(col, "#2a2018", 0.6); pieza(f, lambda p, m: mezcla(c1, c2, ss(-0.1, 0.5, nz(Vector((p.x * 34, p.y * 34, p.z * 60))))), "chest", "piel2", liso=True, prio=1.1, regla=_manto)


def _manto(p): t = 0.35 * ss(0.17, 0.26, abs(p.x)); return _lim({"chest": 1 - t, "sh" + ("L" if p.x < 0 else "R"): t})


def lazo():
    """vara de captura: la vara va fija y el lazo de la punta se mece"""
    q = math.radians(-18); cy2(0.009, 1.05, (-0.1, -0.30, 1.16), "#8a6a44", "pack", rot=(0, q, 0), bev=0, mat="madera")
    for k in (-0.5, 0.2, 0.46): cy2(0.0125, 0.04, (-0.1 + math.sin(q) * k, -0.30, 1.16 + math.cos(q) * k), "#2b1e15", "pack", rot=(0, q, 0), bev=0.002)
    P = [(-0.262, -0.30, 1.66), (-0.265, -0.30, 1.71), (-0.268, -0.30, 1.77)]; rg = r_cadena(cuelga("lazo", "pack", P, rig=0.3, am=0.9, g=0.3, tope=0.6, choca=0), P); tor(0.06, 0.007, (-0.265, -0.30, 1.71), "#c9c2ae", "pack", rot=(R90, 0, 0), mat="soga", regla=rg)


def cadena():
    x0, y0 = 0.15, max(0.12, frente(0.15, 0.78, 0.04, 0.06) + 0.012); P = [(x0, y0, 0.80 - 0.05 * i) for i in range(5)]; hs = cuelga("cadena", "hips", P, rig=0.02, am=0.96, tope=1.3); rg = r_cadena(hs, P)
    for i in range(7): c = (x0, y0, 0.785 - i * 0.028); h = hs[min(3, int((0.80 - c[2]) / 0.05))]; tor(0.0155, 0.0042, c, "#8a8f96", "hips", rot=(R90, 0, R90 * (i % 2)), metal=1, esc=(0.72, 1.12, 1), regla=r_fijo(h))
    tor(0.02, 0.005, (x0, y0, 0.585), "#b9bcc0", "hips", rot=(R90, 0, 0), metal=1, regla=r_fijo(hs[3]))


# ------------------------------------------------------------------ GRAFITERA · Rayadora, Brigadista, Muralista, Leyenda
def grafitera(n):
    A, T = e.A, "#46aebb"; C5 = ["#c8379a", T, "#e6e3de", "#d9b23a", "#c8379a"]
    if n == 1:   # dos latas al cinto, por detrás (de frente queda igual al prototipo, que no llevaba nada)
        for x, c in ((-0.04, A), (0.04, T)): cy2(0.028, 0.11, (x, -0.185, 0.80), "#b9bcc0", "hips", metal=.8); cy2(0.02, 0.025, (x, -0.185, 0.865), c, "hips", mat="plastico"); cy2(0.03, 0.03, (x, -0.185, 0.788), c, "hips", bev=0, mat="pintura"); box((x, -0.165, 0.825), (0.064, 0.05, 0.014), "#2a211b", "hips", bev=0.002, mat="cuero")
    if n == 2: pauld(1, e.V, "round", DK, .95); knee(1, DK, e.V); knee(-1, DK, T); collar("#3a3c41", .092, .03, 1.305); fguard(1, DK, e.V); latas([-0.10, -0.025, 0.05], C5, 0.135)
    if n == 3:
        for sd in LADOS: pauld3(sd, STEEL, RUB, A if sd < 0 else None, 1.0); fguard(sd, STEEL, RUB); knee(sd, RUB, STEEL); shin(sd, STEEL, A); tasset(sd, STEEL, RUB)
        gorget(RUB); q = math.radians(22); cy2(0.011, 1.15, (-0.07, -0.27, 1.12), "#8a6a44", "pack", rot=(0, q, 0), bev=0, mat="madera"); c = (0.155, -0.27, 1.69); cy2(0.035, 0.2, c, A, "pack", rot=(0, math.radians(112), 0), bev=0.006, mat="lona", prio=1.1)   # rodillo
        u = Vector((math.sin(math.radians(112)), 0, math.cos(math.radians(112))))
        for k in (-1, 1): cy2(0.026, 0.012, tuple(Vector(c) + u * k * 0.106), "#2a2c30", "pack", rot=(0, math.radians(112), 0), bev=0.002)
        x = -costado(-1, 0.72) - 0.03; y = 0.05; L_ = [(x, y, 0.86), (x, y, 0.80), (x, y, 0.64)]; hs = cuelga("balde", "hips", L_, rig=0.06, am=0.94, tope=0.6); fj = r_fijo(hs[1])   # balde con su asa
        cy2(0.054, 0.12, (x, y, 0.70), "#9aa0a6", "hips", bev=0.003, metal=.9, r2=0.065, regla=fj, prio=1.1); cy2(0.058, 0.008, (x, y, 0.7615), A, "hips", bev=0, mat="pintura", regla=fj); tor(0.065, 0.004, (x, y, 0.76), "#b9bcc0", "hips", metal=1, regla=fj); tube([(x, y - 0.064, 0.755), (x, y - 0.045, 0.82), (x, y, 0.845), (x, y + 0.045, 0.82), (x, y + 0.064, 0.755)], 0.003, "#b9bcc0", "hips", metal=1, regla=fj, lados=5)
        for a in (0.3, 1.1, 2.0): obox((x + math.cos(a) * 0.067, y + math.sin(a) * 0.067, 0.76), (x + math.cos(a) * 0.061, y + math.sin(a) * 0.061, 0.70 - 0.02 * a), 0.012, 0.004, A, "hips", bev=0.001, mat="pintura", regla=fj)   # chorreo
        latas([0.0, 0.07, 0.14], C5, e.FY)
    if n == 4:
        for sd in LADOS:
            b = lado(sd); c = A if sd > 0 else T; pauld3(sd, c, DK, None, 1.14)
            for i in range(3): sph((sd * (e.SX + 0.02) + (-0.05 + i * 0.05), 0.115 - 0.01 * abs(i - 1), 1.165 - 0.012 * (i % 2)), (0.011, 0.009, 0.03 + 0.012 * i), c, "sh" + b, mat="pintura", seg=8)   # chorreo
            knee(sd, DK, c); shin(sd, DK, c); fguard(sd, DK, c); cy2(0.058, 0.44, (sd * 0.09, -0.275, 1.14), c, "pack", bev=0.024, mat="pintura", prio=1.1); cy2(0.022, 0.045, (sd * 0.09, -0.275, 1.385), "#b9bcc0", "pack", metal=1)
            for dz in (-0.12, 0.1): tor(0.06, 0.005, (sd * 0.09, -0.275, 1.14 + dz), "#2a2c30", "pack", mat="goma")
        cape(A, z0=1.3, z1=0.42, w0=0.16, w1=0.42, flare=0.12); x, y, r = eje("elR", 0.88, 0.02)
        hose([(0.09, -0.275, 1.40), (0.2, -0.23, 1.42), (0.33, -0.12, 1.2), (x + 0.09, -0.02, 0.98), (x + r + 0.012, 0.0, 0.87)], 0.008, RUB, "pack", fin="elR", tope=3.0); box((x + r + 0.012, 0, 0.86), (0.022, 0.03, 0.03), "#b9bcc0", "elR", bev=0.004, mat="cromo")
        Q = correa((-0.14, 0, 1.26), (0.15, 0, 0.9), 0.06, "#3a2a1c", "chest", hebilla=False)   # bandolera de latas
        for i, c in enumerate(C5):
            t = (i + 0.6) / 5.6 * 8; k = min(7, int(t)); p = Q[k].lerp(Q[k + 1], t - k); R = (0, math.radians(39), 0); bn = "chest"; y = p.y + 0.022
            cy2(0.021, 0.075, (p.x, y, p.z), "#b9bcc0", bn, rot=R, metal=.8); cy2(0.022, 0.026, (p.x, y, p.z), c, bn, rot=R, bev=0, mat="pintura"); cy2(0.016, 0.02, (p.x + 0.03, y, p.z + 0.037), c, bn, rot=R, mat="plastico"); cy2(0.0245, 0.01, (p.x - 0.012, y, p.z - 0.015), "#2a211b", bn, rot=R, bev=0, mat="cuero")
        latas([-0.105, -0.035, 0.035, 0.105], C5, e.FY, r=0.026)


# ------------------------------------------------------------------ CANTANTE · Telonera, Vocalista, Gira, Estelar
def cantante(n):
    A, K, M = e.A, "#1b1c1f", "#c84ea6"
    if n == 2:
        for sd in LADOS: pauld(sd, e.V, "round", M); fguard(sd, M); knee(sd, DK, M)
        thigh(1, DK)
    if n == 3:   # cajas de gira: negro con cantoneras de acero
        for sd in LADOS:
            b = lado(sd); pauld(sd, K, "box", STEEL, 1.08); fguard(sd, K, STEEL); knee(sd, K, STEEL); shin(sd, K, STEEL); tasset(sd, K, STEEL); x = sd * (e.SX + 0.012)
            for dy in (-0.093, 0.093):
                for dx in (-0.082, 0.082): sph((x + dx, dy, 1.268 - sd * dx * 0.25), (0.019, 0.019, 0.019), STEEL, "sh" + b, mat="cromo", seg=10)
        y = chest(K, STEEL, A, w=0.3, h=0.2, z=1.02, abd=False)
        for sx in LADOS:
            for zz in (0.985, 1.112): sph((sx * 0.142, y + 0.004, zz), (0.018, 0.018, 0.018), STEEL, "chest", mat="cromo", seg=10)
        x = costado(1, 0.74) + 0.022; P = [(x, 0.03, 0.84), (x + 0.005, 0.03, 0.77), (x + 0.005, 0.03, 0.64)]; hs = cuelga("cable", "hips", P, rig=0.08, am=0.93, tope=0.7); fj = r_fijo(hs[1])   # rollo de cable al cinto
        for k, t in enumerate((0, 10, 22)): tor(0.062 - 0.004 * k, 0.0105, (x + 0.012 * k, 0.03, 0.72), RUB, "hips", rot=(0, R90, math.radians(t)), regla=fj)
        box((x + 0.012, 0.03, 0.785), (0.05, 0.022, 0.03), "#2a211b", "hips", bev=0.004, mat="cuero", regla=fj); tube([P[0], P[1]], 0.005, "#9a9ea2", "hips", mat="cromo", regla=r_fijo(hs[0]), lados=6)
    if n == 4:
        for sd in LADOS:
            b = lado(sd); x = sd * (e.SX + 0.012); pauld(sd, BONE, "box", A, 1.1); rv([(x + sd * 0.01 + dx, 0.106, 1.25 - sd * dx * 0.25) for dx in (-0.05, 0.05)], "sh" + b); lightbar((x - 0.07, 0.116, 1.218 + sd * 0.0175), (x + 0.07, 0.116, 1.218 - sd * 0.0175), "sh" + b, 0.005)
            fguard(sd, A, BONE); knee(sd, BONE, A); shin(sd, BONE, A); tasset(sd, BONE, A, w=0.1, x=sd * (0.079 + e.LG)); yl = [max(e.FY + 0.0, frente(sd * xx, zz, 0.03, 0.03) + 0.016) for xx, zz in ((0.035, 1.14), (0.125, 1.25))]; lightbar((sd * 0.035, yl[0], 1.14), (sd * 0.125, yl[1], 1.25), "chest")
        chest(BONE, A, None, w=0.27, h=0.18, z=1.03, abd=True)
        pts = []   # muro de sonido: abanico de parlantes detrás de la cabeza
        for th in (-78, -48, -18, 18, 48, 78): t = math.radians(th); p = (math.sin(t) * 0.42, -0.31, 1.3 + math.cos(t) * 0.42); pts.append(p); spk(p, 0.085 if abs(th) < 60 else 0.07, "pack")
        tube([(p[0], p[1] - 0.036, p[2]) for p in pts], 0.012, "#b9bcc0", "pack", metal=1)
        for sd in LADOS: obox((sd * 0.16, -0.30, 1.25), (sd * 0.3, -0.335, 1.55), 0.02, 0.02, "#b9bcc0", "pack", metal=1); obox((sd * 0.1, -0.31, 1.40), (sd * 0.13, -0.335, 1.68), 0.016, 0.016, "#b9bcc0", "pack", metal=1)
        cape(A, z0=1.3, z1=0.34, w0=0.17, w1=0.46, flare=0.12); tor(0.085, 0.012, (0, 0.0, 1.335), BONE, "chest", mat="pintura"); lbind((0, 0.097, 1.33), "chest", 0.009)


VOC = {"atleta": atleta, "ingeniero": ingeniero, "medica": medica, "veterinario": veterinario, "grafitera": grafitera, "cantante": cantante}
