# Cyber-Vet · tools/blender/personajes.py — las seis vocaciones, modeladas por script con el taller de personaje_lib.py.
# Uso (desde la raíz del repo; las carpetas con ruta completa):
#   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/personajes.py -- <vocación|todas> <carpeta .glb> [carpeta fotos] [carpeta retratos del HUD: img/retratos]
#   luego: npm run modelos   (empaqueta modelos/*.glb en modelos/modelos.js)
# Cada modelo sale en modelos/p_<vocación>.glb: una malla con pesos para los huesos del juego (las animaciones son las del juego).
# Colores mate, cinta reflectante y luz blanca (sin neón), emblema a la espalda. Frente = +Y, derecha del personaje = +X.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector, Euler, noise
import personaje_lib as L
from personaje_lib import F, blando, duro, banda, parche, arbol, pliegues, ss, mezcla, hexc, AX, LX, r_fijo, r_torso, r_piernas, r_bota, r_brazo, r_abrigo, r_poncho

PI = math.pi
HUESOS_PERSONA = dict(L.HUESOS)
REFLEJO, METAL, METAL2, CUERO, CUERO2, LONA, LONA2, CUERDA, NEGRO, BLANCO, LUZ = "#d5d9d6", "#8b9197", "#5f656b", "#6b4a32", "#4f3524", "#a8946c", "#8a7852", "#cdb98a", "#23262a", "#e4e6df", "#fff0bf"
LADOS = (("L", -1), ("R", 1))
RY = lambda a: Euler((0, a, 0))
RX = lambda a: Euler((a, 0, 0))


def toca(tree, c, d, lejos=0.5):
    """punto de la superficie mirando desde afuera: desde c + d*lejos hacia -d"""
    c, d = Vector(c), Vector(d).normalized(); h = tree.ray_cast(c + d * lejos, -d, lejos * 2)
    return h[0] if h[0] is not None else c


def partes(pref): return [p for p in L.PARTES if p.nombre.startswith(pref)]


# ------------------------------------------------------------------ cuerpo común
def cabeza(piel, pelo=None, ojos=True, cejas="#2a1d16"):
    f = F()
    f.esf((0, 0.0, 1.487), (0.081, 0.097, 0.106)).esf((0, 0.026, 1.412), (0.062, 0.068, 0.062)).esf((0, 0.062, 1.385), (0.03, 0.026, 0.02))   # cráneo, mandíbula, mentón
    f.esf((0, 0.094, 1.452), (0.013, 0.02, 0.024)).esf((0, 0.1, 1.44), (0.016, 0.014, 0.011))                                                # nariz
    f.esf((0, 0.078, 1.497), (0.058, 0.02, 0.013))                                                                                           # ceño
    for s in (-1, 1): f.esf((s * 0.081, -0.004, 1.462), (0.011, 0.02, 0.03)).esf((s * 0.044, 0.058, 1.445), (0.026, 0.028, 0.024))            # orejas, pómulos
    f.cap((0, -0.012, 1.25), (0, -0.002, 1.4), 0.052, 0.047)
    blando("cabeza", f, piel, r_torso, tris=1000, voxel=0.004, suav=5)
    if ojos:
        f = F(8)
        for s in (-1, 1): f.esf((s * 0.034, 0.0805, 1.474), (0.0155, 0.008, 0.0095))
        duro("ojosBlanco", f, "#d9d6cc", r_fijo("head"), liso=True)
        f = F(8)
        for s in (-1, 1): f.esf((s * 0.0335, 0.0855, 1.4735), (0.0082, 0.005, 0.0085))
        duro("ojos", f, "#15171a", r_fijo("head"), liso=True)
        f = F(6)
        for s in (-1, 1): f.esf((s * 0.034, 0.083, 1.4815), (0.0175, 0.0085, 0.0055), Euler((0.25, 0, 0)))   # párpado
        duro("parpados", f, mezcla(piel, "#000000", 0.18), r_fijo("head"), liso=True)
        f = F(6)
        for s in (-1, 1): f.esf((s * 0.035, 0.088, 1.493), (0.02, 0.007, 0.005), Euler((0, s * 0.18, 0)))
        duro("cejas", f, cejas, r_fijo("head"), liso=True)
    if pelo:
        f = F(); f.esf((0, -0.016, 1.5), (0.088, 0.098, 0.103)).esf((0, -0.05, 1.44), (0.075, 0.06, 0.07))
        blando("pelo", f, pelo, r_fijo("head"), tris=380, voxel=0.005, suav=3, pliegue=pliegues(0.004, 50, 30))


def manos(color, puno=None):
    for n, s in LADOS:
        f = F(12); x = s * AX
        f.esf((x, 0.012, 0.662), (0.024, 0.043, 0.047))
        for k in range(4):
            y = 0.045 - k * 0.021
            f.tubo([(x, y, 0.635), (x - s * 0.004, y + 0.004, 0.598), (x - s * 0.022, y + 0.002, 0.578)], [0.0125, 0.0115, 0.0105])
        f.tubo([(x - s * 0.006, 0.05, 0.672), (x - s * 0.016, 0.07, 0.642), (x - s * 0.024, 0.072, 0.615)], [0.015, 0.013, 0.0115])
        f.cap((x, 0.01, 0.69), (x, 0.008, 0.745), 0.036, 0.044)
        blando("mano" + n, f, color, r_brazo, tris=380, voxel=0.0035, suav=3)
        if puno:
            g = F(); g.toro((x, 0.008, 0.742), 0.043, 0.01, n=14, m=5)
            duro("puno" + n, g, puno, r_brazo, liso=True)


def mangas(color, r=(0.055, 0.049, 0.041), hombro=0.06, amp=0.007, tris=760, sem=0.0, plg=None):
    for n, s in LADOS:
        f = F(); x = s * AX
        f.esf((s * 0.196, 0, 1.2), (hombro, hombro * 0.95, hombro * 1.05))
        f.cap((s * 0.2, 0, 1.2), (x, -0.004, 0.96), r[0], r[1]).cap((x, -0.004, 0.96), (x, 0.008, 0.75), r[1], r[2])
        codo = lambda p: 0.5 + 0.9 * math.exp(-((p.z - 0.95) / 0.07) ** 2) + 0.7 * math.exp(-((p.z - 0.78) / 0.05) ** 2)
        blando("manga" + n, f, color, r_brazo, tris=tris, voxel=0.005, suav=5, pliegue=plg or pliegues(amp, 22, 6, sem + s * 3.7, mascara=codo))


def pantalon(color, r=1.0, amp=0.007, tris=2400, sem=0.0, largo=0.2, gluteo=1.0):
    f = F()
    f.esf((0, -0.006, 0.84), (0.152 * r, 0.106 * r, 0.1))
    for s in (-1, 1):
        x = s * LX
        f.esf((s * 0.072, -0.05 * gluteo, 0.8), (0.082 * r, 0.066 * r * gluteo, 0.085))
        f.cap((s * 0.084, 0.0, 0.755), (x, 0.006, 0.44), 0.084 * r, 0.06 * r).cap((x, 0.006, 0.44), (x, -0.004, largo), 0.058 * r, 0.05 * r)
        f.esf((x, -0.022, 0.33), (0.05 * r, 0.052 * r, 0.09)).esf((x, -0.004, largo + 0.03), (0.066 * r, 0.07 * r, 0.036))
    mk = lambda p: 0.45 + 0.9 * math.exp(-((p.z - 0.44) / 0.07) ** 2) + 1.1 * math.exp(-((p.z - largo - 0.05) / 0.06) ** 2) + 0.6 * math.exp(-((p.z - 0.74) / 0.05) ** 2)
    return blando("pantalon", f, color, r_piernas, tris=tris, voxel=0.006, suav=6, pliegue=pliegues(amp, 20, 5, sem, mascara=mk))


def botas(color, suela="#17191b", cana=0.21, puntera=None, cordones=True, borde=None):
    for n, s in LADOS:
        x = s * LX; f = F()
        f.esf((x, 0.05, 0.064), (0.054, 0.118, 0.05)).esf((x, 0.132, 0.058), (0.053, 0.058, 0.046)).esf((x, -0.04, 0.068), (0.052, 0.054, 0.056))
        f.caja((x, 0.048, 0.022), (0.112, 0.272, 0.044), 0.016).caja((x, -0.05, 0.03), (0.108, 0.085, 0.05), 0.014)
        f.cap((x, -0.008, 0.08), (x, -0.008, cana), 0.059, 0.066).toro((x, -0.008, cana), 0.062, 0.012, n=20, m=6)
        def col(p, nn, c=color, q=puntera, b=borde, h=cana):
            if p.z < 0.03: return suela
            return q if (q and p.y > 0.125 and p.z < 0.1) else (b if (b and p.z > h - 0.022) else c)
        blando("bota" + n, f, col, r_bota, tris=720, voxel=0.005, suav=3, pliegue=pliegues(0.003, 40, 12, s * 2.0, mascara=lambda p: ss(0.08, 0.13, p.z)))
        if cordones:
            g = F(6)
            for k in range(4): g.cil((x - 0.024, 0.048 - k * 0.003, 0.108 + k * 0.026), (x + 0.024, 0.048 - k * 0.003, 0.108 + k * 0.026), 0.005)
            duro("cordon" + n, g, mezcla(color, "#ffffff", 0.3), r_bota, liso=True)


def torso(color, sw=0.165, fondo=0.108, bajo=0.875, cuello=0.022, capucha=None, amp=0.006, tris=2600, sem=0.0, regla=r_torso, extra=None, plg=None, giro=0.3, nombre="chaqueta"):
    f = F()
    f.esf((0, 0, 1.12), (sw * 0.97, fondo, 0.15)).esf((0, -0.02, 1.25), (0.1, 0.075, 0.05))
    for s in (-1, 1):                                                                                   # trapecio: hombros caídos, no cuadrados
        f.cap((s * 0.04, -0.01, 1.268), (s * (sw - 0.03), -0.004, 1.207), 0.047, 0.057)
        f.esf((s * sw * 0.5, -fondo * 0.42, 1.12), (sw * 0.42, fondo * 0.55, 0.11))                      # omóplatos
    f.esf((0, fondo * 0.16, 1.14), (sw * 0.8, fondo * 0.9, 0.095))                                       # pecho
    f.esf((0, 0, 0.965), (sw * 0.86, fondo * 0.92, 0.13)).esf((0, 0, bajo + 0.015), (sw * 0.93, fondo * 1.0, 0.07))
    if cuello: f.toro((0, -0.008, 1.29), 0.064, cuello, RX(-0.22), (1, 1.08, 1.7))
    if capucha: f.esf((0, -0.105, 1.26), (0.105, 0.06, 0.085)).esf((0, -0.09, 1.3), (0.09, 0.05, 0.05))
    if extra: extra(f)
    mk = lambda p: 0.7 + 0.8 * math.exp(-((p.z - 0.94) / 0.06) ** 2) if p.z > 0.86 else 0.3
    return blando(nombre, f, color, regla, tris=tris, voxel=0.006, suav=5, pliegue=plg or pliegues(amp, 15, 5, sem, giro=giro, mascara=mk))


def cinturon(tree, z, color=CUERO2, ancho=0.04, hebilla=METAL, regla=r_torso):
    duro("cinturon", banda(tree, (0, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, ancho, 0.007, n=40), color, regla)
    if hebilla:
        p = toca(tree, (0, 0, z), (0, 1, 0)); duro("hebilla", F().caja((0, p.y + 0.012, z), (0.052, 0.012, ancho + 0.012), 0.004), hebilla, regla)


def cintas(tree, zs, color=REFLEJO, lados=(-1, 1), ancho=0.02):
    """cinta reflectante en los brazos"""
    for s in lados:
        for z in zs: duro("cinta", banda(tree, (s * AX, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, ancho, 0.003, sep=0.002, n=14, rmax=0.13), color, r_brazo)


def tobilleras(tree, z, color=REFLEJO, ancho=0.018):
    for s in (-1, 1): duro("tobillera", banda(tree, (s * LX, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, ancho, 0.003, sep=0.002, n=16, rmax=0.074), color, r_piernas)


def franja(tree, color, z0=0.24, z1=0.74, ancho=0.026):
    """franja a lo largo de la pierna, por el costado de afuera"""
    for s in (-1, 1):
        for (a, b) in ((z0, 0.42), (0.46, z1)):
            c = Vector((s * LX * 0.6, 0, (a + b) / 2)); h = (b - a) / 2; ang = math.atan2(h, 0.35)
            duro("franja", banda(tree, c, (0, 1, 0), (s, 0, 0), -ang * s, ang * s, ancho, 0.003, sep=0.002, n=10, rmax=0.36), color, r_piernas)


def reflejo_espalda(tree, z, ancho=0.022, a=62, color=REFLEJO, regla=r_torso):
    duro("reflejo", banda(tree, (0, 0, z), (0, 0, 1), (0, 1, 0), math.radians(180 - a), math.radians(180 + a), ancho, 0.003, n=18), color, regla)


def correa_cruzada(tree, a, b, color=CUERO, ancho=0.034):
    a, b = Vector(a), Vector(b); eje = (b - a).normalized().cross(Vector((0, 1, 0)))
    duro("correa", banda(tree, (a + b) / 2, eje, (0, 1, 0), 0, 2 * PI, ancho, 0.006, n=44), color, r_torso)


def tirantes(tree, color=CUERO2, x=0.085, ancho=0.03):
    """tirantes de mochila: por delante, sobre el hombro y hasta media espalda"""
    for s in (-1, 1): duro("tirante", banda(tree, (s * x, 0, 1.12), (1, 0, 0), (0, 1, 0), math.radians(-25), math.radians(205), ancho, 0.006, n=30), color, r_torso)


def mascara(col, filtro, rf=0.024):
    f = F(); f.esf((0, 0.072, 1.418), (0.058, 0.048, 0.05)).esf((0, 0.1, 1.412), (0.03, 0.022, 0.028))
    blando("mascara", f, col, r_fijo("head"), tris=300, voxel=0.005, suav=3)
    f = F(10)
    for s in (-1, 1): f.cil((s * 0.046, 0.088, 1.404), (s * 0.082, 0.118, 1.398), rf).torno([(rf * 0.7, 0), (rf * 0.35, 0.004), (0, 0.004)], (s * 0.082, 0.118, 1.398), 10, rot=Euler((-1.15, 0, -s * 0.85)))
    duro("filtros", f, filtro, r_fijo("head"))
    duro("elastico", F().toro((0, -0.004, 1.43), 0.086, 0.006, RX(0.15), (1, 1.17, 1), n=20, m=4), NEGRO, r_fijo("head"), liso=True)


def antiparras(col, vidrio="#5d7f8a"):
    f = F(12)
    for s in (-1, 1): f.cil((s * 0.036, 0.078, 1.478), (s * 0.036, 0.108, 1.478), 0.031)
    duro("antiparras", f, col, r_fijo("head"))
    f = F(10)
    for s in (-1, 1): f.esf((s * 0.036, 0.109, 1.478), (0.025, 0.006, 0.025))
    duro("vidrios", f, vidrio, r_fijo("head"), liso=True)
    duro("elastico2", F().toro((0, -0.002, 1.478), 0.085, 0.007, None, (1, 1.17, 1.6), n=20, m=4), NEGRO, r_fijo("head"), liso=True)


def rodilleras(col):
    f = F(10)
    for s in (-1, 1): f.esf((s * LX, 0.05, 0.435), (0.052, 0.032, 0.062)).esf((s * LX, 0.062, 0.435), (0.036, 0.026, 0.045))
    duro("rodilleras", f, col, r_piernas, liso=True)


def bolsillos_carga(col):
    f = F()
    for s in (-1, 1): f.caja((s * (LX + 0.066), 0.0, 0.6), (0.036, 0.09, 0.11), 0.012).caja((s * (LX + 0.082), 0.0, 0.64), (0.01, 0.094, 0.035), 0.004)
    duro("bolsillos", f, col, r_piernas)


def emblema(tree, c, d, tam=0.075, fondo=BLANCO, figura=None, regla=r_torso, forma="disco"):
    """emblema de la vocación: disco claro con una figura simple encima"""
    duro("emblema", parche(tree, c, d, tam, tam, 0.004, redondo=forma == "disco", n=6, m=6), fondo, regla)
    if figura:
        col, barras = figura
        for (w, h, g) in barras: duro("emblema2", parche(tree, c, d, tam * w, tam * h, 0.0045, sep=0.0045, n=2, m=2, giro=g), col, regla)


CRUZ = [(0.62, 0.2, 0), (0.2, 0.62, 0)]


# ------------------------------------------------------------------ vocaciones
def veterinario():
    T, T2, C, PAN = "#2c8a96", "#216b75", "#5b4a3a", "#a3552f"
    cabeza("#c79a76", "#3a2a1e")
    manos(CUERO, CUERO2)
    pantalon("#4a4038", sem=1.0, gluteo=0.8, tris=2000)
    botas("#3a2a20", "#1c1512")
    # abrigo largo: torso, cuello alto y faldón abierto adelante con caída de tela
    def ext(f):
        f.caja((0.045, 0.098, 1.09), (0.1, 0.02, 0.25), 0.009, Euler((0.05, 0, -0.06)))                  # tapeta cruzada
        f.falda(0.47, 0.9, (0.215, 0.185), (0.16, 0.118), math.radians(20), math.radians(340), 0.024, (9, 0.0, 0.026), cy=-0.008)
    def col(p, n):
        if p.z < 0.56: return mezcla(T, "#4a4038", 0.4 * ss(0.56, 0.47, p.z))                            # barro en el ruedo
        return T2 if (p.z > 1.262 and abs(p.x) < 0.11) else T
    abrigo = torso(col, 0.168, 0.11, 0.86, extra=ext, tris=3800, sem=4.0, regla=r_abrigo, nombre="abrigo")
    mangas(T, sem=2.0)
    ta = arbol([abrigo]); tm = arbol(partes("manga"))
    cinturon(ta, 0.895)
    reflejo_espalda(ta, 1.225)
    for z in (1.16, 1.07, 0.98):                                                                         # botones de la tapeta
        p = toca(ta, (0.085, 0, z), (0, 1, 0)); duro("boton", F(8).esf((0.085, p.y + 0.002, z), (0.011, 0.005, 0.011)), "#1d4f57", r_torso, liso=True)
    correa_cruzada(ta, (0.115, 0, 1.262), (-0.165, 0, 0.93))
    # bolso de cuero a la espalda con manta enrollada y el emblema (huella) en la tapa
    f = F(); f.caja((0, -0.17, 1.02), (0.27, 0.115, 0.22), 0.045).esf((0, -0.2, 0.99), (0.11, 0.045, 0.085))
    blando("bolso", f, CUERO, r_fijo("pack"), tris=480, voxel=0.006, suav=4, pliegue=pliegues(0.004, 18, 12, 9))
    duro("tapa", F().caja((0, -0.23, 1.065), (0.24, 0.016, 0.115), 0.006, RX(0.1)), CUERO2, r_fijo("pack"))
    duro("emblema", F(10).esf((0, -0.245, 1.065), (0.034, 0.006, 0.034)), BLANCO, r_fijo("pack"), liso=True)
    f = F(6)
    for (x, z) in ((-0.022, 1.088), (0, 1.098), (0.022, 1.088)): f.esf((x, -0.249, z), (0.008, 0.004, 0.009))
    f.esf((0, -0.25, 1.062), (0.016, 0.004, 0.013)); duro("huella", f, T2, r_fijo("pack"), liso=True)
    f = F(12); f.cil((-0.165, -0.167, 1.168), (0.165, -0.167, 1.168), 0.044)
    duro("manta", f, "#8a9a8f", r_fijo("pack"))
    f = F(); [f.toro((x, -0.167, 1.168), 0.045, 0.006, RY(PI / 2), n=14, m=5) for x in (-0.09, 0.09)]
    duro("amarras", f, CUERO2, r_fijo("pack"), liso=True)
    # manga de mordida acolchada en el antebrazo izquierdo
    f = F(); f.cap((-AX, -0.004, 0.925), (-AX, 0.006, 0.765), 0.07, 0.062)
    m = blando("mordida", f, CUERO, r_brazo, tris=400, voxel=0.005, suav=3, pliegue=lambda p: 0.004 * math.sin(p.z * 95) * math.sin(math.atan2(p.y, p.x + AX) * 6))
    for z in (0.9, 0.84, 0.785): duro("hebillas", banda(arbol([m]), (-AX, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.014, 0.004, n=14, rmax=0.15), CUERO2, r_brazo)
    cintas(tm, [0.8], lados=(1,))
    # sombrero de ala ancha y pañuelo sobre la cara
    def ala(p):
        r = math.hypot(p.x, p.y)
        return (p.x, p.y, p.z + (0.05 * (p.x / 0.2) ** 2 - 0.022 * (p.y / 0.22) ** 2) * ss(0.1, 0.2, r)) if r > 0.1 else (p.x, p.y, p.z + 0.012 * math.cos(p.x * 28) * ss(0.02, 0.06, p.z) - 0.01)
    f = F().torno([(0.1, -0.006), (0.2, -0.008), (0.214, -0.002), (0.2, 0.005), (0.116, 0.008), (0.108, 0.03), (0.1, 0.085), (0.088, 0.104), (0.05, 0.1), (0, 0.094)],
                  (0, -0.004, 1.548), 24, (1, 1.13), RX(0.06), ala)
    duro("sombrero", f, C, r_fijo("head"), liso=False)
    duro("cintillo", F().toro((0, -0.004, 1.572), 0.11, 0.011, RX(0.06), (1, 1.13, 1.4), n=24, m=5), T, r_fijo("head"), liso=True)
    f = F(); f.esf((0, 0.044, 1.428), (0.084, 0.068, 0.062)).esf((0, 0.052, 1.374), (0.056, 0.038, 0.05)).esf((0, -0.085, 1.42), (0.03, 0.03, 0.03)).esf((0.02, -0.1, 1.39), (0.014, 0.014, 0.035))
    f.toro((0, -0.006, 1.365), 0.066, 0.014, None, (1, 1.12, 1.6))
    blando("panuelo", f, PAN, r_fijo("head"), tris=480, voxel=0.005, suav=4, pliegue=pliegues(0.004, 45, 14, 3))
    # cadera: correa del perro enrollada, silbato y bolsito
    f = F(); f.toro((-0.218, 0, 0.765), 0.058, 0.013, RY(PI / 2), n=14, m=5).toro((-0.232, 0, 0.765), 0.045, 0.011, RY(PI / 2), n=14, m=5)
    duro("correaPerro", f, PAN, r_fijo("kit"), liso=True)
    duro("silbato", F(6).cap((-0.214, 0.012, 0.71), (-0.214, 0.012, 0.69), 0.011), METAL, r_fijo("kit"), liso=True)
    duro("bolsito", F().caja((0.14, 0.07, 0.815), (0.07, 0.05, 0.095), 0.016).caja((0.14, 0.094, 0.84), (0.072, 0.008, 0.04), 0.004), CUERO, r_fijo("hips"))


def atleta():
    O, O2, D = "#d9682a", "#b9521d", "#2a2e33"; PIEL = "#c98f6b"
    cabeza(PIEL, "#2b1d16")
    duro("cintillo", F().toro((0, -0.002, 1.535), 0.088, 0.012, RX(0.12), (1, 1.14, 1.5), n=22, m=5), O, r_fijo("head"), liso=True)
    f = F(); f.tubo([(0, -0.095, 1.52), (0, -0.135, 1.5), (0, -0.155, 1.44), (0.005, -0.15, 1.36)], [0.03, 0.034, 0.028, 0.012])        # cola de caballo
    blando("cola", f, "#2b1d16", r_fijo("hair"), tris=240, voxel=0.005, suav=3, pliegue=pliegues(0.004, 40, 30))
    mascara("#3a3f45", METAL2, 0.02)
    manos(D)
    pan = pantalon(D, r=0.9, amp=0.003, sem=2.0, tris=2000, largo=0.15)
    botas("#d8d4c8", O2, cana=0.135, puntera=O, borde=D)
    # chaleco de carrera ajustado, sin mangas, con cierre; brazos al aire y mangas de compresión en los antebrazos
    def col(p, n): return D if p.z < 0.905 or (abs(p.x) < 0.012 and p.y > 0) else O
    ch = torso(col, 0.148, 0.1, 0.88, cuello=0.016, amp=0.004, tris=2400, sem=5.0)
    mangas(lambda p, n: PIEL if p.z > 0.975 else D, r=(0.046, 0.042, 0.037), hombro=0.052, amp=0.002, tris=620)
    tt = arbol([ch]); tm = arbol(partes("manga")); tp = arbol([pan])
    franja(tp, O); tobilleras(tp, 0.21); cintas(tm, [0.79])
    duro("cinto", banda(tt, (0, 0, 0.9), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.028, 0.006, n=36), "#1c1f23", r_torso)
    reflejo_espalda(tt, 1.21, a=55)
    correa_cruzada(tt, (-0.11, 0, 1.262), (0.16, 0, 0.94), "#3a3f45", 0.03)
    emblema(tt, (0, 0, 1.0), (0, -1, 0), 0.07, BLANCO, (O, [(0.2, 0.7, 0.5), (0.2, 0.7, -0.5)]))
    # espalda: mochila chica de hidratación, carcaj con flechas y arco compuesto (hueso propio: pasa a la mano al usarlo)
    f = F(); f.caja((0, -0.14, 1.1), (0.2, 0.075, 0.24), 0.035)
    blando("mochila", f, "#3a3f45", r_fijo("pack"), tris=300, voxel=0.006, suav=3, pliegue=pliegues(0.003, 20, 14, 2))
    a, b = Vector((0.1, -0.165, 0.9)), Vector((0.165, -0.185, 1.25))
    f = F(12); f.cil(a, b, 0.036, 0.041); duro("carcaj", f, CUERO, r_fijo("pack"))
    duro("carcajAro", F().toro(b, 0.042, 0.006, (b - a).to_track_quat("Z", "Y").to_euler(), n=14, m=5).toro(a + (b - a) * 0.3, 0.039, 0.005, (b - a).to_track_quat("Z", "Y").to_euler(), n=14, m=5), CUERO2, r_fijo("pack"), liso=True)
    f = F(6); g = F(6); d = (b - a).normalized()
    for k, (dx, dy) in enumerate(((0.012, 0.01), (-0.014, 0.004), (0.002, -0.016))):
        q = b + Vector((dx, dy, 0)); f.cil(q - d * 0.05, q + d * 0.085, 0.005); g.esf(q + d * 0.075, (0.012, 0.004, 0.022))
    duro("flechas", f, "#7a5a3a", r_fijo("pack")); duro("plumas", g, O if True else BLANCO, r_fijo("pack"), liso=True)
    pts = []
    for i in range(11):
        t = -1 + i * 0.2; pts.append(Vector((-0.04 + t * 0.3 * 0.72 + (0.17 * t * t - 0.07) * 0.69, -0.215, 1.1 + t * 0.3 * 0.69 * 1.5 - (0.17 * t * t - 0.07) * 0.72)))
    f = F(8)
    for i in range(10): f.cil(pts[i], pts[i + 1], 0.012 + 0.004 * (1 - abs(i - 4.5) / 5))
    duro("arco", f, lambda p, n: O if abs(p.z - 1.1) > 0.3 else D, r_fijo("arcoE"), liso=True)
    f = F(4); f.cil(pts[0], pts[10], 0.003); duro("cuerdaArco", f, CUERDA, r_fijo("arcoE"))
    f = F(8); f.esf(pts[0], 0.022).esf(pts[10], 0.022); duro("poleas", f, METAL2, r_fijo("arcoE"), liso=True)
    # rollo de cuerda en la cadera
    f = F(); f.toro((-0.2, 0.005, 0.765), 0.062, 0.019, RY(PI / 2), n=16, m=6).toro((-0.218, 0.005, 0.765), 0.05, 0.016, RY(PI / 2), n=16, m=6)
    duro("cuerda", f, lambda p, n: CUERDA if int(math.atan2(p.z - 0.765, p.y - 0.005) * 9) % 2 else "#b7a273", r_fijo("kit"), liso=True)
    duro("mosqueton", F(6).toro((-0.2, 0.005, 0.84), 0.016, 0.004, RY(PI / 2), (1, 1, 1.5), n=10, m=4), METAL, r_fijo("kit"), liso=True)


def ingeniero():
    M, M2, G, G2 = "#c99a2e", "#a67c1f", "#4a4f55", "#383c41"
    cabeza("#b98562", None, ojos=False)
    manos("#7b5a36", "#5f4428")
    pan = pantalon(G, r=1.07, sem=3.0, tris=2200)
    botas("#2e2b28", "#191817", cana=0.2, puntera="#3d3934")
    rodilleras(G2); bolsillos_carga(G2)
    ch = torso(lambda p, n: M2 if p.z > 1.268 else M, 0.178, 0.12, 0.855, cuello=0.024, tris=2700, sem=6.0)
    mangas(M, r=(0.062, 0.056, 0.048), hombro=0.066, sem=4.0)
    tt = arbol([ch]); tm = arbol(partes("manga"))
    f = F()                                                                                              # bolsillos del pecho con tapa
    for s in (-1, 1):
        p = toca(tt, (s * 0.085, 0, 1.11), (0, 1, 0)); f.caja((s * 0.085, p.y + 0.004, 1.105), (0.085, 0.02, 0.08), 0.008).caja((s * 0.085, p.y + 0.014, 1.135), (0.09, 0.008, 0.03), 0.004)
    duro("bolsillosPecho", f, M2, r_torso)
    cinturon(tt, 0.875, CUERO2, 0.046)
    reflejo_espalda(tt, 1.2, 0.024, 70); reflejo_espalda(tt, 0.965, 0.024, 180)
    cintas(tm, [1.06, 0.8]); tirantes(tt, G2)
    # cinturón de herramientas: bolsas de cuero, martillo colgando
    f = F()
    for (x, y, w) in ((0.125, 0.075, 0.07), (-0.115, 0.08, 0.06), (0.16, -0.06, 0.06), (0.03, 0.118, 0.05)): f.caja((x, y, 0.815), (w, 0.05, 0.095), 0.014).caja((x, y + (0.027 if y > 0 else -0.027), 0.842), (w + 0.004, 0.008, 0.04), 0.004)
    duro("bolsas", f, CUERO, r_fijo("hips"))
    f = F(8); f.cil((0.176, 0.02, 0.84), (0.182, 0.03, 0.62), 0.011).caja((0.176, 0.02, 0.85), (0.032, 0.09, 0.034), 0.006)
    duro("martillo", f, lambda p, n: METAL if p.z > 0.825 else "#7a5a3a", r_fijo("hips"))
    # casco con visera, foco de luz blanca, antiparras y pañuelo
    f = F().torno([(0.105, -0.012), (0.112, 0.0), (0.108, 0.05), (0.09, 0.094), (0.055, 0.118), (0, 0.126)], (0, 0.0, 1.495), 20, (1, 1.2))
    f.caja((0, 0.118, 1.5), (0.17, 0.085, 0.012), 0.005, RX(-0.12)).caja((0, 0.0, 1.618), (0.03, 0.2, 0.014), 0.006)
    duro("casco", f, M, r_fijo("head"))
    duro("cascoAro", F().toro((0, 0, 1.492), 0.111, 0.007, None, (1, 1.2, 1), n=20, m=4), M2, r_fijo("head"), liso=True)
    f = F(10); f.caja((0, 0.118, 1.555), (0.058, 0.034, 0.046), 0.01).cil((0, 0.13, 1.555), (0, 0.146, 1.555), 0.024)
    duro("foco", f, G2, r_fijo("head")); duro("focoLuz", F(10).esf((0, 0.147, 1.555), (0.02, 0.005, 0.02)), LUZ, r_fijo("head"), liso=True)
    antiparras(G2)
    f = F(); f.esf((0, 0.044, 1.42), (0.078, 0.064, 0.054)).esf((0, 0.052, 1.375), (0.052, 0.036, 0.044)).toro((0, -0.006, 1.36), 0.066, 0.012, None, (1, 1.12, 1.6))
    blando("panuelo", f, "#6a5a48", r_fijo("head"), tris=420, voxel=0.005, suav=4, pliegue=pliegues(0.004, 45, 14, 3))
    # cajón de herramientas a la espalda, lona enrollada y antena
    f = F(); f.caja((0, -0.2, 1.06), (0.31, 0.16, 0.36), 0.03, seg=2); duro("cajon", f, G, r_fijo("pack"))
    f = F(); f.caja((0, -0.2, 1.205), (0.325, 0.172, 0.032), 0.01).caja((0, -0.2, 0.915), (0.325, 0.172, 0.032), 0.01); duro("cajonBorde", f, M, r_fijo("pack"))
    f = F(); f.caja((0, -0.284, 1.06), (0.25, 0.014, 0.24), 0.006).caja((-0.172, -0.2, 1.03), (0.03, 0.07, 0.2), 0.01)
    for x in (-0.1, 0.1): f.caja((x, -0.284, 1.2), (0.03, 0.02, 0.05), 0.005)
    duro("cajonTapa", f, G2, r_fijo("pack"))
    duro("emblema", F(10).esf((0, -0.293, 1.07), (0.036, 0.005, 0.036)), REFLEJO, r_fijo("pack"), liso=True)
    f = F(); f.caja((0, -0.297, 1.07), (0.042, 0.005, 0.012), 0.002, RY(0.785)).caja((0, -0.297, 1.07), (0.042, 0.005, 0.012), 0.002, RY(-0.785))
    duro("emblema2", f, M2, r_fijo("pack"))
    f = F(12); f.cil((-0.155, -0.2, 1.268), (0.155, -0.2, 1.268), 0.046); duro("lona", f, LONA2, r_fijo("pack"))
    f = F(); [f.toro((x, -0.2, 1.268), 0.047, 0.006, RY(PI / 2), n=14, m=5) for x in (-0.08, 0.08)]
    duro("amarras", f, CUERO2, r_fijo("pack"), liso=True)
    f = F(8); f.cil((0.124, -0.245, 1.22), (0.124, -0.245, 1.3), 0.014, 0.012); duro("antBase", f, G2, r_fijo("ant"))
    f = F(5); f.cil((0.124, -0.245, 1.3), (0.124, -0.245, 1.72), 0.0045, 0.003).esf((0.124, -0.245, 1.724), 0.011); duro("antena", f, lambda p, n: BLANCO if p.z > 1.71 else METAL, r_fijo("ant"), liso=True)
    # llave grande y linterna en la cadera
    f = F(8); f.cil((-0.208, 0, 0.84), (-0.208, 0.008, 0.63), 0.011).toro((-0.208, 0.008, 0.61), 0.022, 0.009, RY(PI / 2), n=12, m=5)
    duro("llave", f, METAL, r_fijo("kit"), liso=True)
    duro("linterna", F(8).cil((-0.2, 0.06, 0.74), (-0.2, 0.06, 0.84), 0.018).cil((-0.2, 0.06, 0.84), (-0.2, 0.06, 0.865), 0.024), "#2f3338", r_fijo("kit"))


def medica():
    V1, V2, P, P2 = "#2f8f63", "#226c4a", "#d8d6c8", "#bdbbad"
    cabeza("#d7a583", "#5a3420", cejas="#4a2c1c")
    manos("#8fb7d6")
    pan = pantalon("#3b5a4c", r=0.95, sem=5.0, tris=2200)
    botas("#e2e0d6", "#8f8d84", cana=0.19, cordones=True)
    rodilleras(P2)
    ch = torso(V1, 0.15, 0.1, 0.87, cuello=None, amp=0.005, tris=1500, sem=7.0)
    mangas(V1, r=(0.05, 0.046, 0.04), hombro=0.055, sem=6.0)
    tt = arbol([ch]); tm = arbol(partes("manga"))
    cinturon(tt, 0.885, P2, 0.034, METAL)
    cintas(tm, [0.8], V1 if False else REFLEJO)
    # capa corta clara (poncho) con capucha puesta
    f = F(); f.falda(0.93, 1.285, (0.262, 0.2), (0.08, 0.075), 0, 2 * PI, 0.024, (10, 0.0, 0.024), cy=-0.006, perfil=0.5)
    f.toro((0, -0.008, 1.285), 0.07, 0.024, RX(-0.2), (1, 1.1, 1.3))
    poncho = blando("poncho", f, lambda p, n: P2 if p.z < 0.95 else P, r_poncho, tris=2500, voxel=0.006, suav=4, pliegue=pliegues(0.004, 9, 9, 3))
    f = F(); f.esf((0, -0.03, 1.5), (0.099, 0.1, 0.116)).esf((0, -0.05, 1.37), (0.088, 0.075, 0.075)).toro((0, 0.045, 1.478), 0.094, 0.015, RX(PI / 2 - 0.18), (1, 1.18, 1))
    f.esf((0, -0.1, 1.44), (0.05, 0.05, 0.07))
    blando("capucha", f, lambda p, n: P2 if (p.y > 0.03 and abs(p.z - 1.48) < 0.13) else P, r_fijo("head"), tris=900, voxel=0.005, suav=4, pliegue=pliegues(0.004, 22, 12, 8))
    tp = arbol([poncho])
    emblema(tp, (0, 0, 1.1), (0, -1, 0.2), 0.13, P, (V1, CRUZ), r_poncho, "rect")                      # cruz verde en la espalda
    emblema(tp, (0.085, 0, 1.1), (0, 1, 0.2), 0.07, P, (V1, CRUZ), r_poncho, "rect")                   # y en el pecho
    # mascarilla con válvula
    f = F(); f.esf((0, 0.07, 1.42), (0.062, 0.05, 0.052)).esf((0, 0.1, 1.415), (0.034, 0.026, 0.032))
    blando("mascarilla", f, "#e9ecea", r_fijo("head"), tris=300, voxel=0.005, suav=3)
    duro("valvula", F(8).cil((0, 0.118, 1.412), (0, 0.136, 1.41), 0.017, 0.015), P2, r_fijo("head"))
    duro("elastico", F().toro((0, -0.004, 1.435), 0.086, 0.005, RX(0.1), (1, 1.12, 1), n=18, m=4), BLANCO, r_fijo("head"), liso=True)
    # mochila blanda con cruz, camilla enrollada arriba y botella de oxígeno con manguera a la mascarilla
    f = F(); f.caja((0, -0.2, 0.97), (0.25, 0.125, 0.27), 0.05).esf((0, -0.245, 0.93), (0.09, 0.03, 0.07))
    moch = blando("mochila", f, V2, r_fijo("pack"), tris=480, voxel=0.006, suav=4, pliegue=pliegues(0.004, 18, 12, 4))
    tmo = arbol([moch])
    emblema(tmo, (0, 0, 1.02), (0, -1, 0), 0.11, P, (V1, CRUZ), r_fijo("pack"), "rect")
    f = F(12); f.cil((-0.2, -0.2, 1.165), (0.2, -0.2, 1.165), 0.052); duro("camilla", f, LONA, r_fijo("pack"))
    f = F(6); f.cil((-0.235, -0.2, 1.165), (0.235, -0.2, 1.165), 0.012); duro("camillaPalo", f, METAL, r_fijo("pack"))
    f = F(); [f.toro((x, -0.2, 1.165), 0.053, 0.007, RY(PI / 2), n=14, m=5) for x in (-0.11, 0.11)]
    duro("amarras", f, CUERO2, r_fijo("pack"), liso=True)
    f = F().torno([(0, 0), (0.03, 0.004), (0.045, 0.02), (0.045, 0.21), (0.036, 0.245), (0.016, 0.262), (0.014, 0.29), (0, 0.292)], (0.172, -0.2, 0.85), 14)
    duro("oxigeno", f, lambda p, n: BLANCO if abs(p.z - 0.95) < 0.012 else (METAL if p.z > 1.105 else "#3f9e74"), r_fijo("pack"), liso=False)
    f = F(6); f.tubo([(0.172, -0.2, 1.14), (0.185, -0.15, 1.24), (0.14, -0.03, 1.33), (0.06, 0.085, 1.4)], 0.008)
    duro("manguera", f, "#cfd3d0", r_fijo("chest"), liso=True)
    # botiquín en la cadera
    f = F(); f.caja((-0.205, 0, 0.76), (0.07, 0.15, 0.13), 0.02); duro("botiquin", f, P, r_fijo("kit"))
    f = F(); f.caja((-0.243, 0, 0.76), (0.008, 0.024, 0.07), 0.002).caja((-0.243, 0, 0.76), (0.008, 0.07, 0.024), 0.002); duro("botiquinCruz", f, V1, r_fijo("kit"))


def manchas(base, S, sem=0.0, dens=0.3, zmax=9.0, zmin=-1.0):
    def c(p, n):
        if zmin < p.z < zmax and noise.noise(p * 17 + Vector((sem, 1.7, 0))) > dens:
            return S[min(len(S) - 1, int((noise.noise(p * 2.7 + Vector((0, sem, 4.2))) * 0.9 + 0.5) * len(S)))]
        return base(p, n) if callable(base) else base
    return c


def grafitera():
    M, M2, D, D2 = "#c2358f", "#9a2670", "#3a3d44", "#2b2e33"; S = ["#c2358f", "#e2e0d6", "#3aa6a0", "#e0b23a"]
    cabeza("#a87656", "#1e1a22")
    manos("#22252a")
    pan = pantalon("#2f3237", r=0.93, sem=6.0, gluteo=0.8, tris=1900)
    botas(M, "#e2e0d6", cana=0.17, puntera="#e2e0d6")
    # abrigo oscuro largo con capucha caída y manchas de pintura
    def ext(f): f.falda(0.45, 0.9, (0.202, 0.175), (0.156, 0.116), math.radians(18), math.radians(342), 0.024, (8, 0.0, 0.024), cy=-0.008, fase=1.0)
    ab = torso(manchas(lambda p, n: D2 if p.z < 0.475 else D, S, 3.0, 0.33, zmax=0.86), 0.156, 0.106, 0.86, capucha=True, extra=ext, tris=3700, sem=8.0, regla=r_abrigo, nombre="abrigo")
    mangas(manchas(D, S, 5.0, 0.38), r=(0.054, 0.05, 0.043), sem=8.0)
    ta = arbol([ab])
    cinturon(ta, 0.895, D2, 0.034, METAL2)
    reflejo_espalda(ta, 0.95, 0.02, 60)
    # gorro con vuelta y pompón, mechón, respirador de dos discos rosados
    f = F().torno([(0, -0.01), (0.094, -0.01), (0.1, 0.0), (0.099, 0.04), (0.084, 0.085), (0.048, 0.11), (0, 0.117)], (0, -0.006, 1.5), 18, (1, 1.17), RX(-0.1))
    blando("gorro", f, M, r_fijo("head"), tris=420, voxel=0.005, suav=2, pliegue=lambda p: 0.0025 * math.sin(math.atan2(p.y, p.x) * 26))
    duro("gorroVuelta", F().toro((0, -0.004, 1.512), 0.099, 0.017, RX(-0.1), (1, 1.17, 1.5), n=22, m=6), M2, r_fijo("head"), liso=True)
    f = F(); f.esf((0, -0.03, 1.635), 0.036); blando("pompon", f, "#e2e0d6", r_fijo("hair"), tris=160, voxel=0.005, suav=1, pliegue=pliegues(0.006, 90, 90, 1))
    f = F(); f.tubo([(-0.082, 0.02, 1.47), (-0.092, 0.05, 1.4), (-0.085, 0.06, 1.33)], [0.024, 0.02, 0.01]); blando("mechon", f, "#1e1a22", r_fijo("head"), tris=160, voxel=0.005, suav=2)
    mascara(D2, "#e58ac0", 0.034)
    # tanque de pintura a la espalda con manguera, correas, y latas en el cinturón
    f = F().torno([(0, 0), (0.05, 0.006), (0.08, 0.035), (0.082, 0.07), (0.082, 0.27), (0.07, 0.31), (0.035, 0.335), (0.02, 0.34), (0.02, 0.385), (0.026, 0.39), (0.026, 0.4), (0, 0.402)], (0, -0.2, 0.9), 16)
    def ct(p, n): return M if abs(p.z - 1.1) < 0.013 else ("#e2e0d6" if abs(p.z - 1.0) < 0.009 else (M2 if p.z > 1.285 else (METAL2 if p.z < 0.935 else METAL)))
    tq = duro("tanque", f, ct, r_fijo("pack"), liso=False)
    emblema(arbol([tq]), (0, 0, 1.165), (0, -1, 0), 0.06, "#e2e0d6", (M, [(0.55, 0.22, 0.6), (0.22, 0.55, 0.6)]), r_fijo("pack"))
    f = F(6); f.tubo([(0.02, -0.2, 1.29), (0.1, -0.19, 1.26), (0.16, -0.15, 1.1), (0.175, -0.08, 0.96), (0.165, -0.01, 0.9)], 0.01); duro("manguera", f, D2, r_fijo("pack"), liso=True)
    tirantes(ta, CUERO2, 0.075, 0.026)
    f = F(8); f.cil((0.165, -0.01, 0.9), (0.165, 0.03, 0.8), 0.012).cil((0.165, 0.03, 0.8), (0.165, 0.075, 0.795), 0.007); duro("pistola", f, METAL2, r_fijo("hips"))
    f = F(10); g = F(8)
    for k, (y, c) in enumerate(((-0.05, S[2]), (0.01, S[3]), (0.07, M))):
        f.cil((-0.205, y, 0.71), (-0.205, y, 0.825), 0.027); g.cil((-0.205, y, 0.825), (-0.205, y, 0.85), 0.013)
    duro("latas", f, lambda p, n: S[2] if p.y < -0.02 else (S[3] if p.y < 0.04 else M), r_fijo("kit")); duro("latasTapa", g, BLANCO, r_fijo("kit"))


def cantante():
    Fc, F2, D, D2, K = "#c2358f", "#8f2468", "#2c2f35", "#1f2226", "#d8d4c8"
    cabeza("#8f5f44", "#16131a", cejas="#120f14")
    manos(D2)
    pan = pantalon(D, r=0.96, sem=7.0, tris=2000, largo=0.3)
    botas("#2a2c30", K, cana=0.37, borde=K)
    franja(arbol([pan]), K, 0.4, 0.74)
    # chaqueta corta acolchada (gajos horizontales), cuello, puños y cintura acanalados
    gajo = lambda p: 0.009 * (abs(math.sin((p.z - 0.9) * 26)) - 0.45) * ss(0.9, 0.93, p.z) * ss(1.27, 1.24, p.z) + 0.0015 * math.sin(math.atan2(p.y, p.x) * 30) * (ss(0.925, 0.9, p.z) + ss(1.25, 1.27, p.z))
    ch = torso(lambda p, n: F2 if (p.z < 0.915 or p.z > 1.262) else Fc, 0.172, 0.118, 0.89, cuello=0.026, tris=2600, plg=gajo)
    gm = lambda p: 0.008 * (abs(math.sin((p.z - 0.9) * 26)) - 0.45) * ss(0.775, 0.8, p.z)
    mangas(lambda p, n: F2 if p.z < 0.782 else Fc, r=(0.068, 0.063, 0.05), hombro=0.074, plg=gm, tris=820)
    tt = arbol([ch])
    duro("cierre", parche(tt, (0, 0, 1.08), (0, 1, 0), 0.014, 0.33, 0.003, n=1, m=10), METAL, r_torso)
    # pelo alto recogido, audífonos grandes y máscara con rejilla
    f = F(); f.esf((0, -0.03, 1.63), (0.062, 0.062, 0.058)).esf((0, -0.03, 1.59), (0.04, 0.04, 0.03)); blando("mono", f, "#16131a", r_fijo("hair"), tris=260, voxel=0.005, suav=2, pliegue=pliegues(0.004, 60, 60))
    duro("monoCinta", F().toro((0, -0.03, 1.592), 0.04, 0.009, n=14, m=5), F2, r_fijo("hair"), liso=True)
    f = F()
    for i in range(12):
        a0, a1 = -1.45 + i * 2.9 / 12, -1.45 + (i + 1) * 2.9 / 12
        f.cil((math.sin(a0) * 0.108, -0.004, 1.478 + math.cos(a0) * 0.128), (math.sin(a1) * 0.108, -0.004, 1.478 + math.cos(a1) * 0.128), 0.011)
    f.seg = 8; duro("cintillo", f, D2, r_fijo("head"), liso=True)
    f = F(14)
    for s in (-1, 1): f.torno([(0.03, 0), (0.054, 0.006), (0.058, 0.03), (0.05, 0.046), (0, 0.05)], (s * 0.076, -0.004, 1.47), 14, rot=RY(s * PI / 2))
    duro("auriculares", f, D, r_fijo("head"))
    f = F(12)
    for s in (-1, 1): f.esf((s * 0.128, -0.004, 1.47), (0.006, 0.036, 0.036))
    duro("auricularDisco", f, Fc, r_fijo("head"), liso=True)
    f = F(); f.esf((0, 0.07, 1.418), (0.066, 0.05, 0.054)); blando("mascara", f, D, r_fijo("head"), tris=260, voxel=0.005, suav=3)
    duro("rejilla", F().caja((0, 0.118, 1.415), (0.056, 0.01, 0.03), 0.004), METAL, r_fijo("head"))
    # parlante a la espalda: caja ancha con dos conos, asa y luz blanca
    y = -0.215
    duro("parlante", F().caja((0, y, 1.07), (0.42, 0.16, 0.42), 0.035, seg=3), D, r_fijo("pack"))
    f = F(); f.caja((0, y - 0.078, 1.07), (0.37, 0.012, 0.37), 0.005); duro("parlanteFrente", f, D2, r_fijo("pack"))
    f = F(); [f.caja((s * 0.214, y, 1.07), (0.012, 0.1, 0.3), 0.004) for s in (-1, 1)]; duro("parlanteLado", f, Fc, r_fijo("pack"))
    cono = lambda R: [(R, 0), (R, 0.012), (R * 0.9, 0.016), (R * 0.78, 0.004), (R * 0.3, -0.012), (R * 0.28, 0.0), (0, 0.008)]
    f = F().torno(cono(0.105), (0, y - 0.084, 1.01), 18, rot=RX(PI / 2)).torno(cono(0.05), (0, y - 0.084, 1.19), 14, rot=RX(PI / 2))
    def cc(p, n, z0=None):
        for (zc, R) in ((1.01, 0.105), (1.19, 0.05)):
            r = math.hypot(p.x, p.z - zc)
            if r < R * 1.05: return Fc if r < R * 0.32 else (K if r > R * 0.84 else "#3b3f46")
        return D2
    duro("conos", f, cc, r_fijo("pack"), liso=False)
    f = F(6); f.tubo([(-0.1, y, 1.28), (-0.1, y, 1.325), (0.1, y, 1.325), (0.1, y, 1.28)], 0.012); duro("asa", f, METAL, r_fijo("pack"), liso=True)
    duro("luz", F(8).esf((0.16, y - 0.086, 1.24), (0.013, 0.006, 0.013)), LUZ, r_fijo("pack"), liso=True)
    duro("emblema", F(10).esf((-0.14, y - 0.086, 1.235), (0.028, 0.005, 0.028)), BLANCO, r_fijo("pack"), liso=True)
    f = F(); [f.caja((-0.14 + dx, y - 0.09, 1.235), (0.007, 0.005, h), 0.002) for dx, h in ((-0.012, 0.016), (0, 0.032), (0.012, 0.022))]; duro("emblema2", f, F2, r_fijo("pack"))
    tirantes(tt, D2, 0.09, 0.03)
    f = F(6); f.tubo([(0.12, -0.14, 1.24), (0.15, -0.07, 1.32), (0.12, -0.02, 1.41)], 0.006); duro("cable", f, D2, r_fijo("chest"), liso=True)
    # micrófono colgado en la cadera
    f = F(8); f.cil((-0.208, 0, 0.68), (-0.208, 0, 0.82), 0.014, 0.016).esf((-0.208, 0, 0.848), (0.03, 0.03, 0.034)); duro("microfono", f, lambda p, n: METAL if p.z > 0.818 else METAL2, r_fijo("kit"), liso=True)


# ------------------------------------------------------------------ perro del veterinario
V2 = 0.052
PATAS = [(-2 * V2, 3.3 * V2), (2 * V2, 3.3 * V2), (-2 * V2, -3.3 * V2), (2 * V2, -3.3 * V2)]   # igual que en js/juego/personajes.js (delanteras primero)
HUESOS_PERRO = {"body": (None, (0, 0, 0)), "head": ("body", (0, 7.2 * V2, 6.4 * V2)), "tail": ("body", (0, -5 * V2, 9 * V2))}
for i, (x, y) in enumerate(PATAS): HUESOS_PERRO["up%d" % i] = ("body", (x, y, 6 * V2)); HUESOS_PERRO["lo%d" % i] = ("up%d" % i, (x, y, 3 * V2))


def perro():
    """pastor con arnés del color del veterinario y luz blanca de trabajo. Huesos: cuerpo, cabeza, cola y 4 patas (arriba/abajo)."""
    P, P2, P3, T, T2 = "#8a6a48", "#4a3a2c", "#d9c3a0", "#2c8a96", "#216b75"
    pelo = pliegues(0.006, 60, 45, 2.0, fino=0.8)
    def r_cuerpo(p):
        t = ss(0.27, 0.37, p.y) * ss(0.36, 0.44, p.z); return {"head": t, "body": 1 - t} if t > 0 else {"body": 1.0}
    def manto(p, n):
        if p.z > 0.455 and abs(p.x) < 0.1 and p.y < 0.26: return P2                                  # manto oscuro del lomo
        return P3 if (p.z < 0.37 and p.y > 0.12) else P                                             # pecho claro
    f = F(); f.esf((0, 0, 0.43), (0.118, 0.33, 0.115)).esf((0, 0.19, 0.415), (0.116, 0.15, 0.135)).esf((0, -0.2, 0.43), (0.112, 0.13, 0.115))
    f.cap((0, 0.25, 0.47), (0, 0.365, 0.53), 0.08, 0.066)
    for s in (-1, 1): f.esf((s * 0.07, -0.19, 0.4), (0.062, 0.11, 0.105)).esf((s * 0.075, 0.17, 0.4), (0.055, 0.08, 0.1))
    cuerpo = blando("cuerpo", f, manto, r_cuerpo, tris=1500, voxel=0.007, suav=5, pliegue=pelo)
    f = F(); f.esf((0, 0.4, 0.52), (0.082, 0.092, 0.082)).cap((0, 0.46, 0.5), (0, 0.565, 0.488), 0.046, 0.033).esf((0, 0.43, 0.555), (0.07, 0.06, 0.05))
    for s in (-1, 1): f.tubo([(s * 0.052, 0.375, 0.575), (s * 0.058, 0.372, 0.64), (s * 0.06, 0.37, 0.69)], [0.03, 0.02, 0.006])
    def cara(p, n): return P3 if (p.y > 0.47 and p.z < 0.5) else (P2 if (p.z > 0.56 or (p.y > 0.47)) else P)
    blando("cabeza", f, cara, r_fijo("head"), tris=800, voxel=0.005, suav=4, pliegue=pliegues(0.003, 70, 50, 5.0))
    f = F(8); f.esf((0, 0.582, 0.492), (0.018, 0.014, 0.014))
    for s in (-1, 1): f.esf((s * 0.04, 0.475, 0.535), (0.011, 0.008, 0.01))
    duro("ojos", f, "#15171a", r_fijo("head"), liso=True)
    f = F(); f.tubo([(0, -0.27, 0.468), (0, -0.39, 0.57), (0, -0.49, 0.655)], [0.034, 0.032, 0.012])
    blando("cola", f, lambda p, n: P2 if p.y < -0.4 else P, r_fijo("tail"), tris=260, voxel=0.006, suav=3, pliegue=pelo)
    for i, (x, y) in enumerate(PATAS):
        tras = y < 0; f = F()
        f.cap((x, y, 0.36), (x, y + (0.0 if not tras else -0.02), 0.156), 0.052 if tras else 0.044, 0.032).cap((x, y + (0.0 if not tras else -0.02), 0.156), (x, y, 0.04), 0.03, 0.026)
        f.esf((x, y + 0.014, 0.028), (0.035, 0.046, 0.027))
        def rp(p, i=i): return L.cadena(p.z, ["lo%d" % i, ("up%d" % i, 0.156, 0.035), ("body", 0.34, 0.05)])
        blando("pata%d" % i, f, lambda p, n: P3 if p.z < 0.17 else P, rp, tris=360, voxel=0.005, suav=3, pliegue=pliegues(0.004, 60, 45, i))
    # arnés: dos cinchas, placa del lomo con asa, luz blanca y parches reflectantes
    tc = arbol([cuerpo])
    for y, w in ((0.16, 0.034), (-0.01, 0.03)): duro("cincha", banda(tc, (0, y, 0.43), (0, 1, 0), (0, 0, 1), 0, 2 * PI, w, 0.007, n=28, rmax=0.3), T, r_fijo("body"))
    top = toca(tc, (0, 0.075, 0.43), (0, 0, 1)).z
    duro("placa", F().caja((0, 0.075, top + 0.012), (0.075, 0.21, 0.018), 0.006), T2, r_fijo("body"))
    duro("asa", F(6).tubo([(0, 0.02, top + 0.02), (0, 0.03, top + 0.045), (0, 0.12, top + 0.045), (0, 0.13, top + 0.02)], 0.007), NEGRO, r_fijo("body"), liso=True)
    for s in (-1, 1):
        q = toca(tc, (0, 0.075, 0.44), (s, 0, 0)); duro("alforja", F().caja((q.x + s * 0.012, 0.075, 0.44), (0.026, 0.13, 0.09), 0.008), T2, r_fijo("body"))
        duro("reflejoP", F().caja((q.x + s * 0.027, 0.075, 0.45), (0.004, 0.08, 0.026), 0.001), REFLEJO, r_fijo("body"))
    duro("luzP", F(8).cil((0, 0.17, top + 0.02), (0, 0.2, top + 0.022), 0.014), LUZ, r_fijo("body"))
    duro("collar", banda(arbol([cuerpo]), (0, 0.31, 0.5), (0, 0.9, 0.45), (0, -0.45, 0.9), 0, 2 * PI, 0.022, 0.006, n=20, rmax=0.2), T, r_cuerpo)


VOCACIONES = {"perro": perro, "atleta": atleta, "ingeniero": ingeniero, "medica": medica, "veterinario": veterinario, "grafitera": grafitera, "cantante": cantante}

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    cual = argv[0] if argv else "todas"; sal = os.path.abspath(argv[1] if len(argv) > 1 else "modelos"); fotos = os.path.abspath(argv[2]) if len(argv) > 2 else ""
    retratos = os.path.abspath(argv[3]) if len(argv) > 3 else ""   # img/retratos: el retrato del HUD sale del mismo modelo
    ROL = {"atleta": "athlete", "ingeniero": "engineer", "medica": "medic", "veterinario": "vet", "grafitera": "artist", "cantante": "singer"}
    for nombre, fn in VOCACIONES.items():
        if cual not in ("todas", nombre): continue
        bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear()
        if nombre == "perro": L.HUESOS, L.ORDEN = HUESOS_PERRO, list(HUESOS_PERRO)
        else: L.HUESOS, L.ORDEN = HUESOS_PERSONA, list(HUESOS_PERSONA)
        fn()
        datos = L.terminar(os.path.join(sal, "p_" + nombre + ".glb"), mugre=0.0 if nombre == "perro" else 0.45)
        if fotos or (retratos and nombre in ROL):
            L.foto(datos, os.path.join(fotos, "blender-" + nombre + ".png") if fotos else "", retrato=os.path.join(retratos, ROL[nombre] + ".jpg") if (retratos and nombre in ROL) else None)
