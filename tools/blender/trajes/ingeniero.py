# Metrorunners · tools/blender/trajes/ingeniero.py — los 4 trajes del Ingeniero, retocados (v2): Maestro, Capataz, Soldador, Exo-Grúa.
# Reemplaza a ingeniero() y a la parte "ingeniero" de mas() en niveles.py. Usa las formas de taller.py y piezas.py sin cambiarlas.
# Tela que flota (convención del hilo de viento): cadenas de cuelga() llamadas cinta, panuelo, abrigoa..d, delantala..c.
# Reglas de este retoque: nada atraviesa el cuerpo ni otra pieza, cada cosa cuelga de algo (correa, gancho, hebilla), nada en las manos.
from piezas import *
from piezas import _lim
LADOS = (1, -1)
AMB, AMB2, CUE, CUE2, NEG, GRIS, CROMO, REFL = "#d6aa35", "#b98a1f", "#5c3d27", "#3a2518", "#1d1d1f", "#3a3d42", "#b9bcc0", "#d9dcd6"
# cuerpo del ingeniero: robusto pero sin brazos de globo (hombro y brazo menos inflados que el resto de las figuras)
CUERPO = {"t": {"hips": (1.09, 1.09), "spine": (1.11, 1.10), "chest": (1.15, 1.11), "pack": (1.15, 1.11), "coat": (1.11, 1.09), "kit": (1.11, 1.09), "neck": (1.12, 1.10), "ant": (1.15, 1.11), "arcoE": (1.15, 1.11)},
          "m": {"sh": 1.13, "el": 1.05, "wr": 1.05, "th": 1.17, "kn": 1.16, "an": 1.22, "to": 1.20}}
C.PROPIO["ingeniero"] = CUERPO


def _k(p): return (round(p.x, 5), round(p.y, 5), round(p.z, 5))


def tela(nombre, padre, pt, us, N, nu, nv, col, mat="lona", grosor=0.006, prio=0.62, u0=-1.0, u1=1.0, fija=0.06, nor=None):
    """paño que flota: pt(u, v) en reposo (v 0 arriba, 1 ruedo) · us: en qué u va cada cadena (de borde a borde) · N huesos por cadena.
    La fila de arriba pesa 100 % en el hueso padre. Dos caras; nor(u, v) = hacia dónde se engruesa."""
    cad = [cuelga(nombre + "abcdefgh"[c], padre, [pt(u, i / N) for i in range(N + 1)]) for c, u in enumerate(us)]
    f = F(); bm = f.bm; UV = {}; G = [[[None] * (nu + 1) for _ in range(nv + 1)] for _ in (0, 1)]
    for k in (0, 1):
        for j in range(nv + 1):
            for i in range(nu + 1):
                u, v = u0 + (u1 - u0) * i / nu, j / nv; p = pt(u, v) + (nor(u, v) if nor else Vector((0, 1, 0))) * (grosor * k); UV[_k(p)] = (u, v); G[k][j][i] = bm.verts.new(p)
    for k in (0, 1):
        for j in range(nv):
            for i in range(nu): q = (G[k][j][i], G[k][j][i + 1], G[k][j + 1][i + 1], G[k][j + 1][i]); bm.faces.new(q if k else q[::-1])
    for a, b in [(G[0][j], G[1][j]) for j in (0, nv)] + [([G[0][j][i] for j in range(nv + 1)], [G[1][j][i] for j in range(nv + 1)]) for i in (0, nu)]:
        for i in range(len(a) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    def regla(p):
        u, v = UV.get(_k(p), (0.0, 0.5)); s = max(0.0, v * N - 0.5); i = min(N - 1, int(s)); q = ss(0, 1, s - i) if i < N - 1 else 0.0
        c = max(0, min(len(us) - 2, sum(1 for x in us[1:-1] if u > x))); t = ss(0, 1, (u - us[c]) / (us[c + 1] - us[c])); a, b = cad[c], cad[c + 1]
        o = {a[i]: (1 - t) * (1 - q), b[i]: t * (1 - q)}
        if q > 0: o[a[i + 1]] = (1 - t) * q; o[b[i + 1]] = t * q
        kf = ss(fija, 0.0, v); o = {h: w * (1 - kf) for h, w in o.items()}; o[padre] = o.get(padre, 0) + kf; return _lim(o)
    return pieza(f, col, padre, mat, liso=True, prio=prio, regla=regla)


def _radio(arb, ang, zs, rmax=0.45):
    """hasta dónde llega el cuerpo desde el eje vertical en la dirección ang (0 = frente, + derecha), lo más ancho entre las alturas zs"""
    d = Vector((math.sin(ang), math.cos(ang), 0)); r = 0.08
    for z in zs:
        h = arb.ray_cast(Vector((0, 0, z)) + d * rmax, -d, rmax)
        if h[0] is not None: r = max(r, rmax - h[3])
    return r


def _tronco():
    T = e.T[np.isin(e.dom[e.T], ["hips", "spine", "thL", "thR", "coat"]).all(1)]; return BVHTree.FromPolygons([tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in T], all_triangles=True)


def _tela_lona(col, z_ruedo, reflejo=None, pesp="#f2ead8"):
    """lona de trabajo: ruedo más oscuro y gastado, doble pespunte, franja reflectante opcional (z0, z1)"""
    c1, c2 = hexc(col), mezcla(col, "#1a1714", 0.55)
    def pinta(p, n):
        d = p.z - z_ruedo
        if reflejo and reflejo[0] < p.z < reflejo[1]: return (*mezcla(REFL, "#8a8d88", 0.25 * ss(0.3, 0.7, nz(p * 40))), "reflejo")
        if reflejo and (abs(p.z - reflejo[0]) < 0.003 or abs(p.z - reflejo[1]) < 0.003): return mezcla(col, "#1a1714", 0.7)
        for q in (0.014, 0.021):
            if abs(d - q) < 0.0012 and math.sin((p.x - p.y) * 800) > -0.3: return mezcla(col, pesp, 0.55)
        return mezcla(c1, c2, min(0.8, 0.7 * ss(0.05, 0.0, d - 0.012 + 0.03 * nz(p * 16)) + 0.3 * ss(0.15, 0.5, nz(p * 5.5 + Vector((3, 1, 9)))) + 0.12 * ss(0.3, 0.6, nz(Vector((p.x * 60, p.y * 60, p.z * 7))))))
    return pinta


def _cuero(col, z0, z1, w0, w1):
    """cuero grueso de soldador: canto oscuro, pespunte claro, quemaduras y brillo gastado"""
    def pinta(p, n):
        v = (p.z - z0) / (z1 - z0); w = w0 + (w1 - w0) * max(0, min(1, v)); d = min((1 - abs(p.x) / max(w, 1e-3)) * w, (1 - v) * (z0 - z1), v * (z0 - z1) + 0.02)
        if 0.011 < d < 0.0135 and math.sin((p.x + p.z) * 650) > -0.1: return (*hexc("#c9ac7c"), "lona")
        if d < 0.006: return mezcla(col, "#120c08", 0.55)
        q = ss(0.52, 0.6, nz(p * 22 + Vector((5, 2, 7))))   # chispazos
        return mezcla(mezcla(col, "#1b120c", 0.45 * ss(0.1, 0.5, nz(p * 8)) + 0.25 * ss(0.15, 0.5, nz(Vector((p.x * 40, p.y, p.z * 5))))), "#0c0806", 0.8 * q)
    return pinta


# ------------------------------------------------------------------ lo que lleva en todos los niveles
def comun(n):
    # llave ajustable en su argolla (cadera derecha, por delante del brazo)
    x, y, z = mv("hips", (0.175, 0.09, 0.80)); y = max(y, frente(x, 0.80, 0.03, 0.2) + 0.014)
    tor(0.02, 0.005, (x, y - 0.004, 0.868), CROMO, "hips", rot=(R90, 0, 0), metal=1); box((x, y - 0.012, 0.888), (0.03, 0.01, 0.04), CUE2, "hips", bev=0.003)
    cy2(0.0095, 0.19, (x, y, 0.775), "#9aa0a6", "hips", metal=1, bev=0.003); box((x, y, 0.873), (0.03, 0.014, 0.034), "#9aa0a6", "hips", bev=0.004, metal=1); box((x + 0.012, y, 0.893), (0.012, 0.014, 0.022), "#9aa0a6", "hips", bev=0.003, metal=1)
    tor(0.019, 0.007, (x, y, 0.668), "#9aa0a6", "hips", rot=(R90, 0, 0), metal=1); cy2(0.0115, 0.06, (x, y, 0.74), AMB2, "hips", bev=0.004, mat="goma")
    # huincha de medir al otro lado de la hebilla
    xh = -0.075; yh = frente(xh, 0.855, 0.05, 0.05) + 0.02; box((xh, yh, 0.855), (0.058, 0.03, 0.058), AMB, "hips", bev=0.012, mat="plastico"); box((xh, yh + 0.016, 0.855), (0.03, 0.004, 0.03), NEG, "hips", bev=0.004, mat="goma"); box((xh + 0.031, yh, 0.838), (0.01, 0.016, 0.012), CROMO, "hips", bev=0.002, mat="cromo")
    # foco del casco con su aro y elástico
    lbind((0, 0.15, 1.565), "head", 0.021); box((0, 0.136, 1.565), (0.07, 0.02, 0.05), NEG, "head", bev=0.008, mat="polimero", prio=0.8)
    # nuca cubierta: paño del forro del casco (ya no se ve el cuello pelado por detrás)
    sph((0, -0.05, 1.40), (0.09, 0.052, 0.075), _tela_lona("#34363a", 1.30), "neck", seg=14, mat="lona", prio=0.8)
    # radio en la correa del pecho, con cable en espiral hasta la mochila
    xr = -0.085; yr = frente(xr, 1.17, 0.04, 0.08) + 0.02; box((xr, yr, 1.17), (0.048, 0.026, 0.085), "#26282c", "chest", bev=0.008, mat="polimero"); cy2(0.006, 0.06, (xr - 0.014, yr, 1.24), NEG, "chest", bev=0.002, mat="goma"); cy2(0.008, 0.012, (xr + 0.012, yr, 1.218), AMB, "chest", bev=0.003, mat="plastico")
    for i in range(4): box((xr, yr + 0.0135, 1.185 - i * 0.012), (0.03, 0.003, 0.005), "#101012", "chest", bev=0.001, mat="goma")
    P = [(xr - 0.012, yr - 0.01, 1.125), (xr - 0.05, yr - 0.02, 1.10), (-0.17, 0.06, 1.13), (-0.2, -0.05, 1.19)]; Q = curva(P, 8); esp = [q + Vector((math.cos(i * 2.4), math.sin(i * 2.4) * 0.4, math.sin(i * 2.4))) * 0.006 for i, q in enumerate(Q)]
    esp = [Vector((q.x, max(q.y, frente(q.x, q.z, 0.01, 0.01) + 0.008) if q.y > 0 else q.y, q.z)) for q in esp]; tube(esp, 0.003, NEG, "chest", mat="goma", n=1, lados=3)
    # banderín de la pértiga (antena): la cinta de peligro del maestro, flota con el viento
    a = e.P[e.dom == "ant"]; tip = a[a[:, 2].argmax()]; tx, ty, tz = float(tip[0]), float(tip[1]), float(tip[2]) - 0.02
    def ban(p, nn): return (*hexc(REFL), "reflejo") if int((ty - p.y) / 0.038) % 2 else hexc("#d9682a")
    ribbon([(tx, ty - 0.004, tz), (tx, ty - 0.06, tz - 0.012), (tx, ty - 0.12, tz - 0.035), (tx, ty - 0.175, tz - 0.07)], 0.05, ban, "ant", "cinta", cara=(1, 0, 0), n=4); cy2(0.006, 0.06, (tx, ty, tz - 0.005), NEG, "ant", bev=0.002, mat="goma")


def trapo(x=0.105):
    """paño de limpieza colgando del bolsillo de atrás"""
    yb = -frente(x, 0.80, 0.05, 0.06, d=(0, -1, 0)) - 0.016
    def pin(p, nn): return mezcla(mezcla("#8a3b2e", "#2a1a14", 0.6 * ss(0.1, 0.5, nz(p * 25))), "#d8cfbd", 0.5 if (abs(p.z * 55 % 1 - 0.5) < 0.09 or abs(p.x * 55 % 1 - 0.5) < 0.09) else 0)
    ribbon([(x, yb, 0.845), (x + 0.004, yb - 0.014, 0.79), (x + 0.01, yb - 0.02, 0.73), (x + 0.012, yb - 0.02, 0.665)], 0.07, pin, "hips", "panuelo", mat="lona", cara=(0, 1, 0), n=4); box((x, yb + 0.004, 0.852), (0.08, 0.012, 0.016), CUE2, "hips", bev=0.004)


def rodillera(sd, casco=AMB, base=NEG):
    """rodillera de trabajo: almohadilla de goma, casco duro acanalado y dos correas"""
    bn = "kn" + lado(sd); x = eje(bn, 0.40, 0.03)[0]; yf = max(0.055, frente(x, 0.44, 0.05, 0.1) + 0.004)
    box((x, yf - 0.012, 0.44), (0.125, 0.05, 0.15), base, bn, bev=0.02, curva=3.0, mat="goma", prio=1.05); sph((x, yf + 0.008, 0.447), (0.05, 0.026, 0.06), casco, bn, seg=16, mat="plastico", prio=1.15)
    box((x, yf + 0.031, 0.447), (0.016, 0.01, 0.085), mezcla(casco, "#000000", 0.4), bn, bev=0.004, mat="plastico"); rv([(x + dx, yf + 0.024, 0.447 + dz) for dx in (-0.03, 0.03) for dz in (-0.03, 0.03)], bn, 0.0045)
    for zz in (0.395, 0.49): cinta(bn, zz, ancho=0.022, mat="nailon", hebilla=sd * 1.9)


def hombrera(sd, col, bajo, franja=None, s=1.0, mat=None):
    """hombrera articulada: casco cuadrado de cantos redondos, lámina inferior, nervio, remaches y correa al brazo (silueta cuadrada del ingeniero)"""
    bn = "sh" + lado(sd); x = sd * (e.SX + 0.006); R = sd * math.radians(13)
    box((x + sd * 0.04, 0, 1.165), (0.085 * s, 0.17 * s, 0.085), bajo, bn, rot=(0, sd * math.radians(38), 0), bev=0.016, mat=mat_de(bajo) if bajo != REFL else "plastico", prio=1.0)
    box((x + sd * 0.002, 0, 1.24), (0.16 * s, 0.19 * s, 0.05), col, bn, rot=(0, R, 0), bev=0.018, mat=mat, prio=1.2); box((x + sd * 0.004, 0, 1.266), (0.04 * s, 0.196 * s, 0.012), franja or mezcla(col, "#000000", 0.35), bn, rot=(0, R, 0), bev=0.003, mat="plastico" if franja == REFL else mat)
    box((x + sd * 0.012, 0, 1.212), (0.17 * s, 0.198 * s, 0.014), NEG, bn, rot=(0, R, 0), bev=0.004, mat="goma")
    for d in (1, -1): rv([(x + dx * s, d * 0.1 * s, 1.238 - sd * dx * 0.23) for dx in (-0.05, 0.05)], bn, 0.006, d=(0, d, 0.15))
    cinta(bn, 1.09, ancho=0.024, hebilla=0.35 * sd, mat="cuero")


def antebrazo(sd, col, canto=NEG, mat=None):
    """guarda de antebrazo con canto de goma arriba, nervio por fuera y dos correas con hebilla. Regla del agarre: radio máximo 6,5 cm,
    termina 4 cm antes de la muñeca y sin reborde en la punta"""
    bn = "el" + lado(sd); x, y, r = eje(bn, 0.89, 0.02); print('   antebrazo r', round(r, 4)); r = min(0.065, max(0.054, r + 0.006)); x2, y2, r2 = eje(bn, 0.79, 0.02); r2 = min(0.06, max(0.048, r2 + 0.006)); x, y = (x + x2) / 2, (y + y2) / 2
    cy2(r2, 0.15, (x, y, 0.835), col, bn, r2=r, bev=0.006, mat=mat, prio=1.15); cy2(r + 0.003, 0.014, (x, y, 0.903), canto, bn, bev=0.003, mat="goma")
    box((x + sd * (r - 0.006), y, 0.84), (0.016, 0.044, 0.11), mezcla(col, "#000000", 0.3), bn, bev=0.005, mat=mat)
    for zz in (0.872, 0.805): rr = r2 + (r - r2) * (zz - 0.76) / 0.15; cy2(rr + 0.0025, 0.013, (x, y, zz), "#26211d", bn, bev=0.001, mat="cuero"); box((x - sd * (rr + 0.003), y, zz), (0.005, 0.018, 0.018), "#9aa0a6", bn, bev=0.0015, mat="cromo")
    return x, y, r


def cuello(col, R=0.092, r=0.024, z=1.298):
    """cuello alto enrollado (queda bajo la máscara)"""
    tor(R, r, (0, -0.006, z), col, "chest", mat="lona", esc=(1.12, 1.0, 1))


# ------------------------------------------------------------------ INGENIERO · Maestro, Capataz, Soldador, Exo-Grúa
def ingeniero(n):
    A, LX = e.A, 0.079 + e.LG; comun(n)
    if n == 1: maestro()
    if n == 2: capataz()
    if n == 3: soldador()
    if n == 4: exogrua()


def arnes(col="#2b2d31", anilla=True):
    """arnés de trabajo: dos tirantes al frente con pasador, banda al pecho con hebilla y perneras; atrás lo tapa la mochila"""
    for sd in LADOS:
        correa((sd * 0.105, 0, 0.93), (sd * 0.085, 0, 1.262), 0.034, col, "chest", mat="nailon", hebilla=False)
        yy = frente(sd * 0.1, 1.0, 0.02, 0.02) + 0.014; box((sd * 0.1, yy, 1.0), (0.044, 0.008, 0.03), "#9aa0a6", "spine", bev=0.002, mat="cromo")
        b = "th" + lado(sd); cinta(b, 0.69, col, ancho=0.03, mat="nailon", hebilla=sd * 0.9)
    cinta("chest", 1.085, col, ancho=0.03, mat="nailon", a0=-0.75, a1=0.75, cx=0.0, rmax=0.3); y = frente(0, 1.085, 0.04, 0.03) + 0.014; box((0, y, 1.085), (0.05, 0.012, 0.04), "#9aa0a6", "chest", bev=0.003, mat="cromo"); box((0, y + 0.006, 1.085), (0.026, 0.006, 0.02), AMB, "chest", bev=0.002, mat="plastico")
    if anilla: tor(0.02, 0.0045, (0, y + 0.004, 1.045), CROMO, "chest", rot=(R90, 0, 0), metal=1)


def maestro():
    """nivel 1 (traje con el que se parte): ropa de obra con arnés, rodilleras, rollo de herramientas y paño al cinto"""
    arnes(anilla=False); trapo()
    for sd in LADOS: rodillera(sd)
    # rollo de herramientas de lona atrás, a la izquierda, con sus dos correas y mangos asomando
    x = -0.1; yb = -frente(x, 0.80, 0.08, 0.08, d=(0, -1, 0)) - 0.03; cy2(0.034, 0.15, (x, yb, 0.80), "#6b5a3c", "hips", rot=(0, R90, 0), bev=0.01, mat="lona")
    for dx in (-0.045, 0.045): cy2(0.036, 0.016, (x + dx, yb, 0.80), CUE2, "hips", rot=(0, R90, 0), bev=0.002); box((x + dx, yb - 0.036, 0.80), (0.018, 0.006, 0.02), "#9aa0a6", "hips", bev=0.0015, mat="cromo")
    for i, c in enumerate((AMB, "#4f6f8a", NEG)): cy2(0.008, 0.045, (x - 0.09 - i * 0.0, yb + (i - 1) * 0.02, 0.80), c, "hips", rot=(0, R90, 0), bev=0.003, mat="plastico")
    # guante de repuesto y mosquetón al cinto (frente derecho)
    xm = 0.085; ym = frente(xm, 0.84, 0.03, 0.03) + 0.012; tor(0.017, 0.004, (xm, ym, 0.835), CROMO, "hips", rot=(R90, 0, 0), esc=(1, 1.5, 1), metal=1)
    # lápiz de carpintero y nivel de bolsillo en el pecho derecho
    yp = frente(0.105, 1.15, 0.04, 0.05) + 0.01; box((0.105, yp, 1.15), (0.07, 0.01, 0.06), "#b98a1f", "chest", bev=0.004, mat="lona", prio=1.05); cy2(0.0045, 0.07, (0.085, yp + 0.008, 1.175), "#b7421f", "chest", bev=0.001, mat="madera"); box((0.115, yp + 0.008, 1.172), (0.016, 0.008, 0.06), "#9aa0a6", "chest", bev=0.002, mat="aluminio"); box((0.115, yp + 0.013, 1.176), (0.01, 0.003, 0.018), "#b7d86a", "chest", bev=0.001, mat="plastico")


def faldon(col=AMB2):
    """faldón del abrigo de capataz: cae por detrás desde el cinto hasta media pierna, con tajo al centro (cuatro cadenas: abrigoa..d)"""
    arb = _tronco(); a0, a1 = math.radians(112), math.radians(248); z0, z1 = 0.845, 0.50; zs = [0.84, 0.80, 0.76, 0.72, 0.68, 0.62, 0.56]
    def R(a): return max(_radio(arb, a + da, zs) for da in (-0.12, 0, 0.12)) + 0.022
    cache = {}
    def pt(u, v):
        a = a0 + (a1 - a0) * (u + 1) / 2; r = cache.setdefault(round(a, 4), R(a)); tajo = 0.012 * v * (1 if u >= 0 else -1) * ss(0.25, 0.0, abs(u)); r = r * (1 + 0.07 * v) - 0.02 + (0.011 * math.sin(u * 10 + 1) + 0.006 * math.sin(u * 23)) * (0.25 + v)
        return Vector((math.sin(a) * r + tajo, math.cos(a) * r, z0 + (z1 - z0) * v - 0.012 * ss(0.5, 1.0, abs(u)) * v))
    def nor(u, v): a = a0 + (a1 - a0) * (u + 1) / 2; return Vector((math.sin(a), math.cos(a), 0)) * -1
    pin = _tela_lona(col, z1, reflejo=(z1 + 0.05, z1 + 0.085))
    tela("abrigo", "hips", pt, (-0.8, -0.27, 0.27, 0.8), 4, 16, 10, pin, grosor=0.006, nor=nor)
    f = banda(arb, (0, 0, 0.862), (0, 0, 1), (0, 1, 0), a0 - 0.05, a1 + 0.05, 0.04, 0.008, 0.02, n=14, rmax=0.4); pieza(f, mezcla(col, "#1a1714", 0.35), "hips", "lona", liso=True, prio=0.9)   # pretina: tapa la costura del faldón


def capataz():
    """nivel 2: abrigo largo de capataz, hombreras cuadradas, guardas de cuero, cuello alto, arnés con cabo de vida y funda al muslo"""
    faldon(); arnes(); cuello("#2a2c30")
    for sd in LADOS: hombrera(sd, "#2f3136", NEG, AMB, mat="polimero"); antebrazo(sd, LEA, mat="cuero"); rodillera(sd)
    thigh(-1, LEA)
    # cabo de vida: mosquetón grande colgado de la anilla del pecho (cadena propia: no es tela)
    y = frente(0, 1.045, 0.04, 0.03) + 0.02; P = [(0.0, y, 1.03), (0.012, y + 0.012, 0.985), (0.02, y + 0.014, 0.94), (0.024, y + 0.012, 0.895)]; hs = cuelga("cabo", "chest", P, rig=0.2, am=0.9, g=1.0, tope=0.9, choca=1); rg = r_cadena(hs, P)
    tube(P, 0.0065, "#c9a23f", "chest", mat="soga", regla=rg, n=3, lados=6); fj = r_fijo(hs[2]); tor(0.02, 0.005, (0.026, y + 0.012, 0.872), CROMO, "chest", rot=(R90, 0, 0), esc=(1, 1.7, 1), metal=1, regla=fj); box((0.024, y + 0.012, 0.9), (0.014, 0.012, 0.02), NEG, "chest", bev=0.003, mat="goma", regla=fj)
    back_w("a_bombeo", -1)


def careta(ang=60):
    """careta de soldar levantada sobre el casco: escudo curvo con ventana, banda de cabeza y perillas en las sienes"""
    piv = Vector((0, 0.02, 1.545)); M = Matrix.Translation(piv) @ Matrix.Rotation(math.radians(ang), 4, "X") @ Matrix.Translation(-piv); r = 0.168; nu, nv = 12, 7; f = F(); bm = f.bm; G = []
    for k in (0, 1):
        g = []
        for j in range(nv + 1):
            v = j / nv; z = 1.585 - 0.275 * v; fila = []
            for i in range(nu + 1):
                u = i / nu * 2 - 1; a = u * math.radians(58) * (1 - 0.38 * v * v); rr = (r + 0.008 * k) * (1 - 0.1 * v * v); fila.append(bm.verts.new(M @ Vector((math.sin(a) * rr, math.cos(a) * rr * 1.0, z - 0.03 * abs(u) ** 2 * (1 - v)))))
            g.append(fila)
        G.append(g)
    for k in (0, 1):
        for j in range(nv):
            for i in range(nu): q = (G[k][j][i], G[k][j][i + 1], G[k][j + 1][i + 1], G[k][j + 1][i]); bm.faces.new(q[::-1] if k else q)
    for a, b in [(G[0][j], G[1][j]) for j in (0, nv)] + [([G[0][j][i] for j in range(nv + 1)], [G[1][j][i] for j in range(nv + 1)]) for i in (0, nu)]:
        for i in range(len(a) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); pieza(f, "#232325", "head", "polimero", liso=True, prio=1.1)
    def T(p): return tuple(M @ Vector(p))
    rot = (math.radians(ang), 0, 0); box(T((0, r + 0.006, 1.50)), (0.125, 0.016, 0.062), "#141516", "head", rot=rot, bev=0.005, mat="polimero"); box(T((0, r + 0.013, 1.50)), (0.104, 0.008, 0.044), "#2f5a48", "head", rot=rot, bev=0.002, mat="lente")
    rv([T((sx * 0.07, r + 0.004, zz)) for sx in LADOS for zz in (1.455, 1.545)], "head", 0.005, d=M.to_3x3() @ Vector((0, 1, 0))); box(T((0, r + 0.004, 1.36)), (0.06, 0.01, 0.03), AMB, "head", rot=rot, bev=0.003, mat="pintura")
    for sd in LADOS:
        cy2(0.021, 0.022, (sd * 0.137, 0.02, 1.545), "#8a9098", "head", rot=(0, R90, 0), metal=1); cy2(0.012, 0.03, (sd * 0.14, 0.02, 1.545), NEG, "head", rot=(0, R90, 0), bev=0.003, mat="goma")
        obox((sd * 0.134, 0.02, 1.545), T((sd * 0.158, 0.05, 1.5)), 0.022, 0.006, "#2a2c30", "head", bev=0.002)


def soldador():
    """nivel 3: delantal de cuero (peto fijo + faldón que flota), mangas y polainas de cuero, careta levantada, equipo de oxicorte a la espalda"""
    A = e.A; col = "#553722"; z0, zc, z1, w0, wc, w1 = 1.235, 0.90, 0.47, 0.10, 0.165, 0.205
    # peto: pegado al pecho, sigue al torso
    nu, nv = 10, 9; y0 = e.FY + 0.012
    def pb(i, j): u, v = i / nu * 2 - 1, j / nv; z = z0 + (zc - z0) * v; x = u * (w0 + (wc - w0) * v); return Vector((x, frente(x, z, 0.03, 0.03) + 0.009, z))
    Pg = [[pb(i, j) for i in range(nu + 1)] for j in range(nv + 1)]
    from piezas import _pano
    pieza(_pano(lambda i, j: Pg[j][i], nu, nv, Vector((0, 0.011, 0))), _cuero(col, z0, zc - 0.05, w0, wc), "spine", "cuero", liso=True, prio=1.05, regla=lambda p: _lim({"chest": ss(0.96, 1.07, p.z), "spine": 1 - ss(0.96, 1.07, p.z)}))
    # faldón del delantal: cuelga del cinto, separado de las piernas (tres cadenas: delantala..c)
    ymax = {}
    def yf(x): k = round(x, 3); return ymax.setdefault(k, max(frente(x, zz, 0.03, 0.03) for zz in (0.88, 0.8, 0.72, 0.64, 0.56, 0.5)))
    def pt(u, v): x = u * (wc + (w1 - wc) * v); return Vector((x, yf(x) + 0.016 + 0.03 * v - 0.02 * u * u * (1 - v) + 0.006 * math.sin(u * 7 + 2) * v, zc + (z1 - zc) * v + 0.012 * u * u * v))
    tela("delantal", "hips", pt, (-0.75, 0.0, 0.75), 4, 12, 12, _cuero(col, zc + 0.05, z1, wc, w1), mat="cuero", grosor=0.009, prio=1.0)
    # cinto ancho por encima del delantal, con hebilla, y tirantes cruzados que suben al cuello
    cinta("spine", 0.925, CUE2, ancho=0.05, cx=0.0, rmax=0.36, a0=-1.9, a1=1.9, sep=0.014, grosor=0.006); yb = max(frente(0, 0.925, 0.06, 0.04), pt(0, 0).y) + 0.03; box((0, yb, 0.925), (0.07, 0.01, 0.062), "#9aa0a6", "spine", bev=0.004, mat="cromo"); box((0, yb + 0.004, 0.925), (0.04, 0.008, 0.036), CUE2, "spine", bev=0.003)
    for sd in LADOS:
        correa((sd * 0.085, 0, 1.225), (sd * 0.075, 0, 1.30), 0.03, CUE2, "chest", hebilla=False); rv([(sd * 0.085, frente(sd * 0.085, 1.215, 0.02, 0.02) + 0.024, 1.215)], "chest", 0.008)
        b = lado(sd)
        # hombrera de cuero con placa de acero remachada (protege del chisporroteo)
        hombrera(sd, CUE, CUE2, STEEL, s=1.0, mat="cuero"); xh = sd * (e.SX + 0.006); box((xh, 0, 1.268), (0.09, 0.15, 0.012), STEEL, "sh" + b, rot=(0, sd * math.radians(13), 0), bev=0.004, mat="chapa", prio=1.3)
        # guante largo de soldador: manguito acampanado hacia el codo, con ribete y costura
        x, y, r = eje("el" + b, 0.85, 0.06); r = max(0.05, min(0.058, r + 0.006)); cy2(r, 0.175, (x, y, 0.8425), "#6b4a2e", "el" + b, bev=0.008, r2=0.064, prio=1.1); cy2(0.065, 0.014, (x, y, 0.922), "#4a3020", "el" + b, bev=0.004)
        box((x + sd * (r + 0.004), y, 0.845), (0.006, 0.014, 0.14), "#c9ac7c", "el" + b, bev=0.001, mat="lona", rot=(0, sd * -0.045, 0))
        # polaina de cuero sobre la bota con tres hebillas, y rodillera de acero
        k = "kn" + b; xk, yk, rk = eje(k, 0.25, 0.05); rk = max(0.07, min(0.09, rk + 0.01)); cy2(rk + 0.006, 0.2, (xk, yk, 0.245), CUE, k, bev=0.012, r2=rk, prio=1.05)
        for zz in (0.19, 0.25, 0.31): rr = rk + 0.006 * (1 - (zz - 0.145) / 0.2); cy2(rr + 0.003, 0.016, (xk, yk, zz), CUE2, k, bev=0.002); box((xk + sd * (rr + 0.006), yk, zz), (0.006, 0.022, 0.022), "#9aa0a6", k, bev=0.0015, mat="cromo")
        rodillera(sd, STEEL, CUE2)
    cuello("#3a2518"); careta()
    # equipo de oxicorte: dos cilindros en su bastidor, reguladores con relojes, mangueras gemelas hasta el soplete (cuelga del cinto)
    yc = -0.275; cil = ((0.14, 0.058, 0.44, 1.08, "#6a7f8f"), (0.258, 0.045, 0.36, 1.04, "#b9962e"))
    for x, r, h, z, c in cil:
        cy2(r, h, (x, yc, z), c, "pack", bev=0.024, mat="pintura", prio=1.1); cy2(r * 0.42, 0.04, (x, yc, z + h / 2 + 0.012), "#b7892b", "pack", metal=1); cy2(r * 0.3, 0.05, (x, yc, z + h / 2 + 0.04), "#b7892b", "pack", metal=1)
        box((x, yc - 0.03, z + h / 2 + 0.04), (0.03, 0.05, 0.03), "#b7892b", "pack", bev=0.005, metal=1)   # regulador
        for dx in (-0.024, 0.024): cy2(0.019, 0.014, (x + dx, yc - 0.058, z + h / 2 + 0.05), "#2a2c30", "pack", rot=(R90, 0, 0), bev=0.003); cy2(0.015, 0.016, (x + dx, yc - 0.06, z + h / 2 + 0.05), "#e4e0d6", "pack", rot=(R90, 0, 0), bev=0.001, mat="plastico")
        tor(r * 0.5, 0.006, (x, yc, z + h / 2 + 0.07), "#5a3520", "pack", mat="pintura")   # volante de la válvula
        for dz in (-0.13, 0.1): tor(r + 0.003, 0.006, (x, yc, z + dz), "#2a2c30", "pack", mat="goma")
    for zz in (1.17, 0.95): obox((0.07, yc + 0.012, zz), (0.31, yc + 0.012, zz), 0.03, 0.1, "#2a2c30", "pack", bev=0.006); obox((0.08, yc - 0.062, zz), (0.2, yc - 0.062, zz), 0.022, 0.006, "#8a9098", "pack", bev=0.002, metal=1)
    box((0.195, yc, 0.845), (0.27, 0.13, 0.02), "#2a2c30", "pack", bev=0.006); tube([(0.33, yc + 0.03, 0.86), (0.345, yc + 0.03, 1.1), (0.33, yc + 0.03, 1.26), (0.2, yc + 0.04, 1.33)], 0.009, "#8a9098", "pack", metal=1)   # base y asa del bastidor
    xs = max(costado(1, 0.72), 0.16) + 0.035; ys = -0.06
    box((xs - 0.014, ys, 0.80), (0.03, 0.06, 0.07), CUE2, "hips", bev=0.008); tor(0.02, 0.005, (xs + 0.004, ys, 0.80), CROMO, "hips", metal=1)   # argolla del soplete
    cy2(0.0105, 0.2, (xs + 0.004, ys, 0.72), "#b7892b", "hips", metal=1); cy2(0.017, 0.07, (xs + 0.004, ys, 0.835), "#2a2c30", "hips", bev=0.005); tube([(xs + 0.004, ys, 0.62), (xs + 0.004, ys + 0.012, 0.595), (xs + 0.004, ys + 0.035, 0.585)], 0.008, "#b7892b", "hips", metal=1, n=3); cone(0.011, 0.024, (xs + 0.004, ys + 0.045, 0.583), "#b7892b", "hips", rot=(-R90, 0, 0))
    for dx in (-0.014, 0.014): cy2(0.007, 0.012, (xs + 0.004 + dx, ys, 0.80 + 0.012), "#5a3520" if dx < 0 else "#4f6f8a", "hips", rot=(0, R90, 0), bev=0.002, mat="pintura")
    for i, (cx, cc) in enumerate(((0.14, "#22262a"), (0.258, "#6e5a22"))):
        o = i * 0.014; hose([(cx, yc - 0.03, 1.08 + 0.26 - i * 0.04), (cx + 0.07, yc - 0.06, 1.2), (0.34 + o, -0.2, 1.0), (xs + 0.05 + o, ys - 0.04, 0.9), (xs + 0.006, ys + o - 0.007, 0.875)], 0.0075, cc, "pack", fin="hips", nombre="man%d" % i)
    # carcaj de electrodos y piqueta al muslo izquierdo
    b = "thL"; yq = eje(b, 0.62, 0.04)[1]; xq = -(costado(-1, 0.62) + 0.03); cy2(0.026, 0.2, (xq, yq + 0.01, 0.63), CUE, b, bev=0.008); tor(0.027, 0.005, (xq, yq + 0.01, 0.725), CUE2, b)
    for i in range(5): a = i * 1.257; cy2(0.0035, 0.09, (xq + math.cos(a) * 0.012, yq + 0.01 + math.sin(a) * 0.012, 0.755 + 0.008 * (i % 2)), "#9aa0a6", b, bev=0, metal=1)
    for zz in (0.67, 0.585): cinta(b, zz, ancho=0.02, mat="cuero")
    trapo(-0.105); back_w("a_bombeo", -1)


def exogrua():
    """nivel 4: exoesqueleto de carga con jaula antivuelco, pluma con huinche, cable y gancho, contrapeso, baliza y franjas de peligro"""
    A = e.A; W = REFL
    for sd in LADOS:
        hombrera(sd, A, W, NEG, 1.12, mat="pintura"); antebrazo(sd, A, W, mat="pintura"); rodillera(sd, A, NEG); xs, ys = shin(sd, A, NEG); xt, yt = tasset(sd, A, NEG); hazard((xt - 0.05, yt + 0.021, 0.632), (xt + 0.05, yt + 0.021, 0.632), 4, 0.03, "th" + lado(sd), 0.006); detalle(sd)
    gorget(DK, 0.1, 0.06); y = chest(A, W, None); lbind((0.085, y + 0.026, 1.19), "chest"); lbind((-0.085, y + 0.026, 1.19), "chest"); exo("#8a9096", AMB); pistones()
    yh = max(e.FY + 0.01, frente(0, 0.88, 0.2, 0.03) + 0.008); hazard((-0.135, yh, 0.88), (0.135, yh, 0.88), 8, 0.035, "spine")
    # motor a la espalda: caja, tapa con rejilla, escape, contrapeso de tres planchas
    box((0, -0.27, 1.12), (0.34, 0.14, 0.40), GRIS, "pack", bev=0.03); box((0, -0.345, 1.14), (0.26, 0.02, 0.26), A, "pack", bev=0.006, mat="pintura", prio=1.1)
    for i in range(6): box((0, -0.357, 1.225 - i * 0.03), (0.19, 0.008, 0.012), "#1b1b1c", "pack", bev=0.002, mat="polimero")
    hazard((-0.12, -0.357, 0.985), (0.12, -0.357, 0.985), 8, 0.03, "pack", 0.006); rv([(sx * 0.115, -0.357, zz) for sx in LADOS for zz in (1.03, 1.255)], "pack", d=(0, -1, 0))
    for i in range(3): box((0, -0.275, 0.9 - i * 0.0), (0.3 - i * 0.03, 0.12 + i * 0.012, 0.03), STEEL, "pack", bev=0.006, mat="chapa") if i == 0 else box((0, -0.285 - i * 0.004, 0.9 - i * 0.032), (0.3 - i * 0.04, 0.1, 0.028), STEEL, "pack", bev=0.006, mat="chapa")
    tube([(0.15, -0.3, 1.25), (0.2, -0.32, 1.33), (0.2, -0.33, 1.42)], 0.016, "#55585e", "pack", metal=1, n=3); cy2(0.022, 0.07, (0.2, -0.33, 1.44), "#2a2c30", "pack", bev=0.006, mat="chapa")   # escape
    # jaula antivuelco con travesaño, focos de trabajo y baliza
    arco = [(-0.26, -0.15, 1.26), (-0.275, -0.16, 1.52), (-0.2, -0.17, 1.72), (0, -0.175, 1.775), (0.2, -0.17, 1.72), (0.275, -0.16, 1.52), (0.26, -0.15, 1.26)]
    tube(arco, 0.017, A, "pack", mat="pintura", n=5); tube([(-0.262, -0.3, 1.26), (-0.27, -0.27, 1.5), (-0.2, -0.17, 1.72)], 0.013, A, "pack", mat="pintura", n=4); tube([(0.262, -0.3, 1.26), (0.27, -0.27, 1.5), (0.2, -0.17, 1.72)], 0.013, A, "pack", mat="pintura", n=4)
    for sd in LADOS: obox((sd * 0.26, -0.15, 1.28), (sd * 0.15, -0.22, 1.2), 0.03, 0.03, A, "pack", mat="pintura"); cy2(0.024, 0.03, (sd * 0.262, -0.15, 1.275), "#2a2c30", "pack", bev=0.006); lbind((sd * 0.2, -0.15, 1.725), "pack", 0.02); box((sd * 0.2, -0.172, 1.725), (0.05, 0.03, 0.05), NEG, "pack", bev=0.008, mat="polimero")
    cy2(0.024, 0.02, (0, -0.175, 1.798), NEG, "pack", bev=0.004, mat="polimero"); cy2(0.02, 0.04, (0, -0.175, 1.826), "#d9822a", "pack", bev=0.012, mat="plastico"); pieza(F(8).esf((0, -0.175, 1.826), (0.009, 0.009, 0.012)), "#ffffff", "pack", "luz", liso=True, prio=0.5)
    # pluma: brazo de cajón con franjas, pistón hidráulico, huinche con cable hasta la polea y gancho que cuelga
    b0, b1, b2 = Vector((-0.14, -0.33, 1.2)), Vector((-0.37, -0.33, 1.72)), Vector((-0.47, -0.2, 1.75))
    obox(b0, b1, 0.052, 0.052, A, "pack", bev=0.008, mat="pintura"); hazard((-0.2, -0.302, 1.335), (-0.31, -0.302, 1.585), 5, 0.05, "pack", 0.008); hazard((-0.2, -0.358, 1.335), (-0.31, -0.358, 1.585), 5, 0.05, "pack", 0.008); obox(b1, b2, 0.036, 0.036, A, "pack", bev=0.006, mat="pintura")
    for p in (b1, b0): cy2(0.036, 0.066, tuple(p), GRIS, "pack", rot=(R90, 0, 0)); cy2(0.014, 0.078, tuple(p), CROMO, "pack", rot=(R90, 0, 0), metal=1)
    pa, pb = Vector((-0.06, -0.365, 1.2)), Vector((-0.3, -0.365, 1.6)); pm = pa.lerp(pb, 0.55); obox(pa, pm, 0.028, 0.028, GRIS, "pack", bev=0.008); tube([tuple(pm), tuple(pb)], 0.009, CROMO, "pack", metal=1); cy2(0.014, 0.03, tuple(pb), GRIS, "pack", rot=(R90, 0, 0), bev=0.003); cy2(0.016, 0.03, tuple(pa), GRIS, "pack", rot=(R90, 0, 0), bev=0.003)
    cy2(0.038, 0.07, (-0.05, -0.33, 1.34), GRIS, "pack", rot=(0, R90, 0), bev=0.006); cy2(0.03, 0.05, (-0.05, -0.33, 1.34), "#55585e", "pack", rot=(0, R90, 0), bev=0.002, mat="soga")   # huinche (tambor con cable)
    for sx in (-0.088, -0.012): cy2(0.046, 0.008, (sx, -0.33, 1.34), A, "pack", rot=(0, R90, 0), bev=0.002, mat="pintura")
    tube([(-0.05, -0.33, 1.37), (-0.2, -0.33, 1.52), tuple(b1 + Vector((0, 0, 0.038))), tuple(b2 + Vector((0, 0, 0.022)))], 0.003, "#1b1b1c", "pack", lados=4, n=2)
    cy2(0.024, 0.03, (-0.47, -0.2, 1.742), GRIS, "pack", rot=(0, R90, 0)); cy2(0.008, 0.036, (-0.47, -0.2, 1.742), CROMO, "pack", rot=(0, R90, 0), metal=1)
    P = [(-0.47, -0.2, 1.72), (-0.47, -0.2, 1.655), (-0.47, -0.2, 1.59), (-0.47, -0.2, 1.47)]; hs = cuelga("gancho", "pack", P, rig=0.02, am=0.97, g=1.0, tope=1.1, choca=0); rg = r_cadena(hs, P); tube(P[:3] + [(-0.47, -0.2, 1.56)], 0.003, "#1b1b1c", "pack", regla=rg, lados=5); fijo = r_fijo(hs[2])
    box((-0.47, -0.2, 1.548), (0.034, 0.026, 0.04), A, "pack", bev=0.006, mat="pintura", regla=fijo); cy2(0.014, 0.03, (-0.47, -0.2, 1.552), GRIS, "pack", rot=(R90, 0, 0), bev=0.003, regla=fijo)
    tube([(-0.47, -0.2, 1.53), (-0.47, -0.2, 1.508), (-0.445, -0.2, 1.488), (-0.455, -0.2, 1.46), (-0.485, -0.2, 1.464), (-0.495, -0.2, 1.486)], 0.0078, CROMO, "pack", metal=1, regla=fijo, n=3)
    yb = -frente(0, 0.79, 0.2, 0.1, d=(0, -1, 0)) - 0.02; box((0, yb, 0.79), (0.3, 0.034, 0.15), A, "hips", rot=(0, 0, math.pi), bev=0.012, curva=1.6, panel=True, mat="pintura", prio=1.15); hazard((-0.11, yb - 0.02, 0.735), (0.11, yb - 0.02, 0.735), 6, 0.028, "hips", 0.006)
    back_w("a_bombeo", 1)


def detalle(sd):
    b = lado(sd); x = sd * (e.SX + 0.006); hazard((x - 0.07, 0.106, 1.215 + sd * 0.016), (x + 0.07, 0.106, 1.215 - sd * 0.016), 6, 0.024, "sh" + b, 0.008)
    cy2(0.03, 0.05, (sd * (e.SX + 0.0), -0.115, 1.235), GRIS, "sh" + b, rot=(R90, 0, 0), bev=0.006); cy2(0.012, 0.06, (sd * (e.SX + 0.0), -0.115, 1.235), CROMO, "sh" + b, rot=(R90, 0, 0), metal=1)   # actuador del hombro, por detrás


def pistones():
    """pistones hidráulicos del exoesqueleto por detrás de muslo y pierna, con su manguera"""
    for sd in LADOS:
        b = lado(sd); x = sd * max(0.079 + e.LG + 0.092, costado(sd, 0.6) + 0.014)
        obox((x, -0.045, 0.76), (x, -0.05, 0.6), 0.024, 0.024, GRIS, "th" + b, bev=0.006); tube([(x, -0.05, 0.6), (x - sd * 0.008, -0.04, 0.5)], 0.007, CROMO, "th" + b, metal=1)
        tube([(x + sd * 0.016, -0.03, 0.78), (x + sd * 0.022, -0.06, 0.7), (x + sd * 0.016, -0.05, 0.62)], 0.005, NEG, "th" + b, mat="goma", n=3, lados=5)
