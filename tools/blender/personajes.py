# Cyber-Vet · tools/blender/personajes.py — las seis vocaciones, modeladas por script con el taller de personaje_lib.py.
# Uso (desde la raíz del repo; las carpetas con ruta completa):
#   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P tools/blender/personajes.py -- <vocación|todas> <carpeta .glb> [carpeta fotos] [carpeta retratos del HUD: img/retratos]
#   manos y mangas de la primera persona (modelos/m_<vocación>.glb): ... personajes.py -- manos <carpeta .glb> [vocación]
#   luego: npm run modelos   (empaqueta modelos/*.glb en modelos/modelos.js)
# Cada modelo sale en modelos/p_<vocación>.glb: una malla con pesos para los huesos del juego (las animaciones son las del juego).
# Colores mate, cinta reflectante y luz blanca (sin neón), emblema a la espalda. Frente = +Y, derecha del personaje = +X.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Euler, noise
import personaje_lib as L
import ropa as RO
from ropa import costura, canto, inclina, arrugas, puntadas
import gafas as GAF, mascaras as MASC   # accesorios de la cara (v8): gafas y máscaras por vocación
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
def raya(c, d, w=0.0024, hilo=True):
    """costura pintada en la textura: d = distancia (m) del punto a la línea. Surco oscuro y, a los lados, el pespunte más claro."""
    d = abs(d)
    if d < w: return mezcla(c, "#000000", 0.5)
    if hilo and d < w * 2.5: return mezcla(c, "#ffffff", 0.09)
    return c


def pespunte(c, d, t, a=0.008, hilo="#e2d2ac"):
    """costura a la vista: puntadas claras a 'a' metros del borde (d = distancia al borde, t = avance a lo largo)"""
    return mezcla(c, hilo, 0.65) if (abs(d - a) < 0.0016 and int(t * 190) % 2) else c


def cremallera(c, p, x0=0.0, z0=0.9, z1=1.27, w=0.0075):
    """cierre de dientes metálicos pintado por el frente"""
    if p.y > 0 and z0 < p.z < z1 and abs(p.x - x0) < w:
        t = math.sin(p.z * 1100) > -0.2
        return (*hexc("#9aa0a6" if t else "#3a3d42"), "metal")
    return c


def anillos(p, z, ancho, amp, fr=150.0, sem=0.0):
    """pliegues de compresión (tela apilada) alrededor de la altura z"""
    q = Vector((p.x * 9, p.y * 9, p.z * 4 + sem))   # anillos desparejos: cada pliegue arranca y muere a distinta altura alrededor de la pierna (parejos parecían un resorte)
    return amp * (0.55 + 0.6 * noise.noise(q * 1.7 + Vector((4, 2, 9)))) * math.exp(-((p.z - z) / ancho) ** 2) * math.sin(p.z * fr + 4.2 * noise.noise(q))


# ---- desgaste propio de cada personaje (no simétrico): se envuelve el color de una prenda con marcas puestas a mano
def uso(base, *marcas):
    """color de una prenda + sus marcas de uso. Cada marca recibe (punto, color actual) y devuelve el color nuevo o None."""
    def c(p, n):
        col = base(p, n) if callable(base) else base; mat = None
        if isinstance(col, tuple) and len(col) == 4: mat = col[3]; col = col[:3]
        for m in marcas:
            r = m(p, col)
            if r is None: continue
            if isinstance(r, tuple) and len(r) == 4: mat = r[3]; r = r[:3]
            col = r
        return (*hexc(col), mat) if mat else col
    return c


def suciedad(c, r, color, f=0.6, sem=0.0):
    """mancha de borde irregular (barro, grasa, sangre seca) alrededor del punto c"""
    c = Vector(c)
    def m(p, col):
        d = (p - c).length / r
        if d > 1.5: return None
        d += 0.45 * noise.noise(p * 24.0 + Vector((sem, 3.0, 1.0))) + 0.15 * noise.noise(p * 90.0 + Vector((1.0, sem, 2.0)))
        return mezcla(col, color, f * ss(1.0, 0.5, d)) if d < 1 else None
    return m


def _cara(lado, p):
    """coordenadas (u, v) sobre una cara de la prenda: f frente, b espalda, l/r costado de afuera del brazo izquierdo/derecho"""
    if lado == "f": return (p.x, p.z) if p.y > 0.0 else None
    if lado == "b": return (p.x, p.z) if p.y < 0.0 else None
    if lado == "l": return (p.y, p.z) if p.x < -AX else None
    return (p.y, p.z) if p.x > AX else None


def remiendo(lado, u0, v0, w, h, color, giro=0.0, hilo="#d8c8a0", mat=None):
    """parche cosido a mano: rectángulo algo torcido con su pespunte de puntadas desparejas (hilo=None: cinta pegada, sin costura)"""
    cg, sg = math.cos(giro), math.sin(giro)
    def m(p, col):
        q = _cara(lado, p)
        if q is None: return None
        du, dv = q[0] - u0, q[1] - v0; du, dv = du * cg + dv * sg, -du * sg + dv * cg
        if abs(du) > w or abs(dv) > h: return None
        d = min(w - abs(du), h - abs(dv)); t = (du if (h - abs(dv)) < (w - abs(du)) else dv)
        cc = mezcla(color, "#000000", 0.12 * noise.noise(p * 60.0))
        if hilo and abs(d - 0.0042 - 0.001 * noise.noise(p * 130.0)) < 0.0013 and math.sin(t * 720 + 2.0 * noise.noise(p * 40.0)) > -0.1: cc = hilo
        elif d < 0.0012: cc = mezcla(color, "#000000", 0.45)
        return (*hexc(cc), mat) if mat else cc
    return m


def rotura(lado, a, b, ancho, fondo):
    """desgarro: tajo de borde tembloroso que deja ver lo de abajo, con hilachas claras en el borde"""
    ax, az = a; bx, bz = b; L2 = (bx - ax) ** 2 + (bz - az) ** 2
    def m(p, col):
        q = _cara(lado, p)
        if q is None: return None
        t = max(0.0, min(1.0, ((q[0] - ax) * (bx - ax) + (q[1] - az) * (bz - az)) / L2))
        d = math.hypot(q[0] - ax - (bx - ax) * t, q[1] - az - (bz - az) * t) / (ancho * (0.55 + 0.45 * math.sin(t * PI))) + 0.35 * noise.noise(p * 70.0)
        if d < 0.55: return fondo
        if d < 1.0: return mezcla(col, "#e6dfcc", 0.65) if noise.noise(p * 380.0) > -0.15 else mezcla(col, "#000000", 0.3)
        return None
    return m


# CV_OJOS: "gafas" = lentes o visor en todas las vocaciones (los ojos apenas se insinúan detrás) · "pintados" = ojos pintados en la textura, sin gafas (salvo el ingeniero)
# "mixto" (por defecto) = gafas donde el oficio las pide (atleta, ingeniero, veterinario, grafitera) y ojos pintados en la médica y la cantante
OJOS = os.environ.get("CV_OJOS", "mixto")
def gaf(nombre): return OJOS == "gafas" or (OJOS == "mixto" and nombre in ("atleta", "ingeniero", "veterinario", "grafitera"))
CAB = float(os.environ.get("CV_CABEZA", "1.05"))
CUE = float(os.environ.get("CV_CUELLO", "0.018"))   # cuánto baja la cabeza (m): cuello más corto   # tamaño de la cabeza (y de todo lo que va en ella) respecto del modelado


def cabeza(piel, pelo=None, ojos=True, cejas="#2a1d16", iris="#4a3020", labios=None, fem=False, barba=0.0, ceno=0.0, corte=None, melena_kw=None):
    """cabeza estilizada: cráneo redondo, mejillas llenas, nariz corta y ancha, cuello grueso. Los ojos NO son esferas con blanco (se veían de muñeco):
    van pintados en la textura sobre un párpado apenas abultado: almendra oscura, párpado de arriba grueso, sin blanco a la vista."""
    labios = labios or mezcla(piel, "#8a3a34", 0.5 if fem else 0.3)
    f = F(20)
    f.esf((0, -0.006, 1.492), (0.081, 0.095, 0.1)).esf((0, 0.032, 1.456), (0.068, 0.064, 0.062))            # cráneo y cara media
    f.esf((0, 0.03, 1.414), (0.058 if fem else 0.063, 0.062, 0.054)).esf((0, 0.064, 1.386), (0.027 if fem else 0.033, 0.023, 0.021))   # mandíbula y mentón
    for s in (-1, 1):
        f.cap((s * 0.062, 0.0, 1.428), (s * 0.025, 0.062, 1.384), 0.021, 0.017)                              # línea de la mandíbula
        f.esf((s * 0.044, 0.056, 1.446), (0.028, 0.024, 0.024))                                               # mejilla llena (antes: pómulo afilado)
        f.esf((s * 0.034, 0.0815, 1.5005 - ceno * 0.003), (0.032, 0.0135, 0.0105), Euler((0, s * (0.1 + ceno * 0.22), 0)))   # arco de la ceja
        f.esf((s * 0.034, 0.0705, 1.4735), (0.0185, 0.0125, 0.0105))                                          # párpado: bulto apenas marcado donde va el ojo pintado
        f.esf((s * 0.0135, 0.0925, 1.4405), (0.0098, 0.0095, 0.008))                                          # aleta de la nariz
        f.esf((s * 0.0835, -0.006, 1.464), (0.0075, 0.019, 0.03), Euler((0, 0, -s * 0.4))).esf((s * 0.0815, -0.001, 1.44), (0.007, 0.0095, 0.012))   # oreja y lóbulo
    f.cap((0, 0.086, 1.492), (0, 0.096, 1.455), 0.0125, 0.014).esf((0, 0.0985, 1.447), (0.0145, 0.012, 0.012))   # nariz corta: puente ancho y punta redonda
    f.esf((0, 0.0875, 1.4115), (0.023, 0.0115, 0.0072)).esf((0, 0.0865, 1.4005), (0.0195, 0.0115, 0.008))    # labios
    f.cap((0, -0.016, 1.25), (0, -0.006, 1.405), 0.058, 0.053)                                               # cuello grueso
    sombra = mezcla(piel, "#2a1410", 0.55); ir = hexc(iris)
    def tez(p, n):
        c = hexc(piel)
        if p.y > 0.03:
            d = (p.x / 0.024) ** 2 + ((p.z - 1.406) / 0.0115) ** 2
            if p.y > 0.07 and d < 1: c = mezcla(c, labios, 0.85 * ss(1, 0.55, d))
            if p.y > 0.075 and abs(p.z - 1.4062) < 0.0011 and abs(p.x) < 0.019: c = mezcla(c, "#2a1210", 0.45)   # comisura
            for s in (-1, 1):
                dd = math.hypot((p.x - s * 0.046) / 0.034, (p.z - 1.438) / 0.028)
                if dd < 1: c = mezcla(c, "#b8483a", 0.16 * (1 - dd) ** 1.5)                                  # color en las mejillas
                dd = math.hypot((p.x - s * 0.034) / 0.03, (p.z - 1.476) / 0.019)
                if p.y > 0.055 and dd < 1.3: c = mezcla(c, sombra, 0.3 * ss(1.3, 0.45, dd))                  # cuenca del ojo: sombra ancha y suave
            dd = math.hypot(p.x / 0.02, (p.z - 1.447) / 0.022)
            if p.y > 0.085 and dd < 1: c = mezcla(c, "#b5503e", 0.18 * (1 - dd))                             # nariz más cálida
            if abs(p.x) < 0.012 and 1.43 < p.z < 1.437 and p.y > 0.09: c = mezcla(c, sombra, 0.3)            # bajo la nariz
            if ojos and p.y > 0.05:
                for s in (-1, 1):   # ceja pintada sobre el arco: gruesa hacia la nariz, fina hacia la sien, apenas fruncida (mirada firme, no triste)
                    u = (abs(p.x) - 0.011) / 0.05
                    if 0 <= u <= 1:
                        zc = 1.4985 - ceno * 0.005 * (1 - u) + 0.0115 * u - 0.0085 * u * u; th = 0.0046 * (1 - 0.62 * u) * min(1.0, u * 9 + 0.35)
                        d = abs(p.z - zc) / th
                        if d < 1: c = mezcla(c, cejas, (0.95 - 0.3 * max(0.0, noise.noise(Vector((p.x * 900, p.z * 260, 0))))) * ss(1.0, 0.6, d))
            if ojos and p.y > 0.06:
                for s in (-1, 1):   # ojo pintado: almendra con la punta de afuera algo más alta; arriba la corta un párpado grueso
                    dx = (p.x - s * 0.034) * s; dz = p.z - 1.4735 - dx * 0.1
                    hz = 0.0046 if dz > 0 else 0.0062
                    e = (dx / 0.0148) ** 2 + (dz / hz) ** 2
                    if dz > 0 and e < 2.6 and abs(dx) < 0.0175 and dz < 0.0046 * math.sqrt(max(0.0, 1 - (dx / 0.0175) ** 2)) + 0.0042 and e >= 1:
                        c = mezcla(c, "#1a0e0c", 0.9 if dz < 0.0046 * math.sqrt(max(0.0, 1 - (dx / 0.0165) ** 2)) + 0.0026 else 0.3)   # párpado de arriba: línea gruesa y, encima, el pliegue
                    elif e < 1:
                        r = math.hypot(dx + 0.0008, dz + 0.0004) / 0.0064
                        if math.hypot(dx - 0.0024, dz - 0.0022) < 0.0011: c = hexc("#cfd4d6")                 # brillo chico
                        elif r < 0.42: c = hexc("#060607")
                        elif r < 1: c = mezcla(ir, "#000000", 0.45 + 0.25 * r)
                        else: c = mezcla(mezcla("#8f867d", sombra, 0.45), "#1a0e0c", 0.5 * ss(0.0, 0.004, dz))   # casi nada de blanco, y en sombra
                    elif e < 1.5 and dz < 0: c = mezcla(c, "#3a2024", 0.4 * ss(1.5, 1.0, e))                # borde de abajo y ojera corta
        if abs(p.x) > 0.072 and p.z > 1.43: c = mezcla(c, "#b5503e", 0.2)                                     # orejas
        c = mezcla(c, sombra, 0.14 * ss(1.4, 1.36, p.z))                                                     # bajo la mandíbula
        if barba and p.z < 1.44 and p.y > -0.01 and p.z > 1.36:
            c = mezcla(c, cejas, barba * (0.55 + 0.45 * noise.noise(p * 420)) * ss(1.445, 1.42, p.z) * ss(-0.01, 0.03, p.y))
        if corte and p.z > 1.44 and p.y < 0.07:   # pelo rapado pintado sobre el cráneo
            t = corte(p)
            if t > 0: c = mezcla(c, pelo or cejas, t * (0.7 + 0.3 * noise.noise(p * 500)))
        return c
    blando("cabeza", f, tez, r_torso, tris=1700, voxel=0.003, suav=5, prio=3.0 if ojos else 2.0)
    if pelo: melena(pelo, **(melena_kw or {}))


def lente(tinte, claro="#dfe9ee", ojo=0.0, zc=1.474, alto=0.022):
    """color de un lente: tinte oscuro que aclara hacia arriba (refleja el cielo), una franja de brillo en diagonal y, apenas, la sombra de los ojos detrás"""
    def c(p, n):
        t = max(0.0, min(1.0, (p.z - zc) / alto * 0.5 + 0.5)); col = mezcla(mezcla(tinte, "#000000", 0.45), mezcla(tinte, claro, 0.35), t ** 1.5)
        u = (p.x * 0.75 + (p.z - zc)) * 60
        col = mezcla(col, claro, 0.5 * max(0.0, 1 - abs(u - 0.9) / 0.32) + 0.22 * max(0.0, 1 - abs(u - 1.75) / 0.14))    # dos franjas de brillo
        if ojo:
            for s in (-1, 1):
                d = math.hypot((p.x - s * 0.034) / 0.014, (p.z - zc) / 0.007)
                if d < 1.3: col = mezcla(col, "#050506", ojo * ss(1.3, 0.5, d))
        return (*hexc(col), "lente")
    return c


def visera(rx, ry, cy, zc, alto, amax=1.25, grosor=0.004, muesca=0.4, n=28, m=6, curva=0.12, caida=0.35):
    """pantalla curva que envuelve la cara de sien a sien (visor de una pieza): alto = media altura al centro, se angosta hacia las sienes,
    muesca = cuánto sube el borde de abajo sobre la nariz. Devuelve un F (cáscara con grosor)."""
    f = F(); bm = f.bm; G = []
    for cara in (0, 1):
        g = []
        for i in range(n + 1):
            a = -amax + 2 * amax * i / n; fila = []; k = 1 - caida * (abs(a) / amax) ** 2; nar = muesca * math.exp(-(a / 0.22) ** 2)
            for j in range(m + 1):
                v = -1 + 2 * j / m; z = zc + alto * k * (v if v > 0 else v * (1 - nar)); e = 1 - curva * v * v + (grosor / rx if cara else 0)
                fila.append(bm.verts.new((math.sin(a) * rx * e, cy + math.cos(a) * ry * e, z)))
            g.append(fila)
        G.append(g)
    I, O = G
    for i in range(n):
        for j in range(m):
            bm.faces.new((O[i][j], O[i + 1][j], O[i + 1][j + 1], O[i][j + 1])); bm.faces.new((I[i][j + 1], I[i + 1][j + 1], I[i + 1][j], I[i][j]))
        bm.faces.new((I[i][0], I[i + 1][0], O[i + 1][0], O[i][0])); bm.faces.new((O[i][m], O[i + 1][m], I[i + 1][m], I[i][m]))
    for j in range(m):
        bm.faces.new((O[0][j], O[0][j + 1], I[0][j + 1], I[0][j])); bm.faces.new((I[n][j], I[n][j + 1], O[n][j + 1], O[n][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return f


def correa_gafas(z, color, ancho=0.011, incl=0.0, grosor=0.0045, hebilla=None):
    """elástico de las gafas: rodea la cabeza a la altura z, por sobre el pelo o el gorro"""
    duro("elastico2", F().toro((0, -0.006, z), 0.0875, grosor, RX(incl), (1, 1.16, ancho / grosor), n=26, m=5), color, r_fijo("head"), liso=True, mat="goma")
    if hebilla:
        f = F()
        for s in (-1, 1): f.caja((s * 0.0915, 0.012, z), (0.006, 0.02, ancho * 2.2), 0.002)
        duro("hebillaG", f, hebilla, r_fijo("head"), mat="metal")


def gafas_redondas(marco, tinte, r=0.027, mat="cuero", aro=METAL2, correa=NEGRO, puente=None, ojo=0.3, z=1.474, y0=0.066, y1=0.107, abre=0.2, lado=True):
    """dos copas redondas con aro, lente con tinte y protección lateral (soldador, aviador): cada copa mira un poco hacia afuera"""
    f = F(14); g = F(16); h = F(14)
    for s in (-1, 1):
        d = Vector((s * math.sin(abre), math.cos(abre), 0)); a = Vector((s * 0.035, y0, z)); b = a + d * (y1 - y0)
        f.cil(a, b, r * 1.12, r)                                                                              # copa
        rot = d.to_track_quat("Z", "Y").to_euler()
        g.toro(b, r, 0.0042, rot, n=18, m=5)                                                                  # aro
        h.torno([(r * 0.93, 0), (r * 0.6, 0.0026), (0, 0.0034)], b - d * 0.001, 16, rot=rot)                    # lente apenas curvo
        if lado: f.caja(a + Vector((s * 0.03, -0.018, 0)), (0.012, 0.05, r * 1.5), 0.005, Euler((0, 0, -s * 0.5)))   # protección lateral hacia la sien
    f.caja((0, y1 - 0.016, z + 0.003), (0.022, 0.012, 0.014), 0.004)                                          # puente sobre la nariz
    duro("antiparras", f, marco, r_fijo("head"), mat=mat)
    duro("aroG", g, puente or aro, r_fijo("head"), liso=True, mat="metal")
    duro("vidrios", h, lente(tinte, ojo=0.0), r_fijo("head"), liso=True, mat="lente", prio=2.2)
    correa_gafas(z + 0.004, correa, hebilla=aro)


def gafas_visor(marco, tinte, alto=0.02, z=1.476, mat="plastico", correa=NEGRO, ojo=0.35, muesca=0.45, amax=1.2, grueso=0.008, ry=0.112, rx=0.089, rendija=None, vent=False, claro="#dfe9ee"):
    """visor de una pieza (deportivo, de seguridad, de nieve o de escenario): marco blando alrededor y pantalla curva con tinte.
    rendija = alto de la franja de lente si el resto de la pantalla es opaca (visor de escenario)."""
    cy = -0.004
    fr = visera(rx, ry, cy, z, alto + grueso, amax + 0.07, 0.007, muesca * 0.8, caida=0.3, curva=0.0)
    def cmarco(p, n):
        if vent and p.z > z + alto + 0.002 and abs(p.x) < 0.06 and int((p.x + 0.2) * 190) % 2: return (*hexc("#0c0d0f"), "goma")   # ranuras de ventilación
        return marco(p, n) if callable(marco) else marco
    blando("visorMarco", fr, cmarco, r_fijo("head"), tris=520, voxel=0.0032, suav=2, mat=mat, prio=1.5)
    le = visera(rx + 0.0105, ry + 0.0105, cy, z, alto, amax, 0.003, muesca, caida=0.3, curva=0.05)   # la pantalla va por delante del marco, que asoma alrededor
    base = lente(tinte, claro=claro, ojo=ojo, zc=z, alto=alto)
    def clente(p, n):
        if rendija and abs(p.z - z - 0.001) > rendija: return (*hexc(marco(p, n) if callable(marco) else marco)[:3], mat)
        return base(p, n)
    duro("vidrios", le, clente, r_fijo("head"), liso=True, mat="lente", prio=2.2)
    correa_gafas(z + 0.002, correa, ancho=0.014)


def melena(color, n=44, frente=0.62, nuca=-0.55, lados=-0.12, largo=1.0, grosor=0.0125, vol=1.0, sem=0.0, nombre="pelo", hueso="head", extra=None, tris=1500):
    """pelo en mechones: salen de la coronilla y bajan por el cráneo hasta la línea del pelo (frente, lados, nuca: ángulos sobre el horizonte)."""
    C = Vector((0, -0.012, 1.492)); R = (0.0835, 0.0985, 0.1065)
    def sup(d, mas): return Vector((C.x + d.x * (R[0] + mas), C.y + d.y * (R[1] + mas), C.z + d.z * (R[2] + mas)))
    cor = Vector((0.1, -0.3, 1)).normalized(); f = F(8)
    f.esf((0, -0.017, 1.497), (0.0865, 0.0975, 0.1035)).esf((0, -0.05, 1.445), (0.074, 0.058, 0.066))
    for i in range(n):
        az = 2 * PI * (i + 0.5 * math.sin(i * 12.9 + sem)) / n; cf = math.cos(az)
        el = (lados + (frente - lados) * cf ** 2) if cf > 0 else (lados + (nuca - lados) * cf ** 2)
        el += 0.07 * math.sin(i * 7.3 + sem)
        fin = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))
        capa = 0.004 * (i % 3)   # tres capas: unos mechones montan sobre otros
        pts = [sup(cor.slerp(fin, t * (1 - 0.05 * (i % 3))), 0.002 + capa * math.sin(t * PI) + vol * (0.006 * math.sin(t * PI) + 0.002 * math.sin(i * 3.1))) for t in (0.0, 0.3, 0.62, 0.86, 1.0)]
        if largo > 1 and cf < 0.55: pts.append(pts[-1] + Vector((fin.x * 0.012 + 0.006 * math.sin(i * 5.1), fin.y * 0.012, -0.045 * (largo - 1) * (0.75 + 0.25 * math.sin(i * 2.3)))))
        g = grosor * (0.8 + 0.16 * math.sin(i * 4.7)); f.tubo(pts, [g * k for k in (0.9, 1.0, 1.0, 0.92, 0.78, 0.5)][:len(pts)])   # mechones gruesos de punta roma: la punta fina se rompía en astillas al reducir la malla
    if extra: extra(f)
    return blando(nombre, f, color, r_fijo(hueso), tris=tris, voxel=0.0028, suav=3, mat="pelo", prio=1.4)


# Agarre: dónde queda el arma dentro de cada mano, en la postura de armado (brazo colgando). El juego lee estos números del .glb (extras.agarre).
# Mano derecha: empuñadura de pistola. El origen del arma queda en AG_D; el cañón sigue al antebrazo (hacia abajo con el brazo colgando)
# y el lomo del arma mira al frente: punto del arma (x, y, z) -> mano (AG_D.x + x, AG_D.y + z, AG_D.z - y).
# Mano izquierda: guardamano. Una barra a lo largo de Y (el cañón) descansa en la palma; AG_I es el centro de esa barra y AG_R su radio.
AG_D = (AX - 0.028, 0.043, 0.6465)
AG_I = (-AX + 0.037, 0.012, 0.651)
AG_R = 0.024


def manos(color, puno=None, mat=None, unas=None):
    """manos en postura de agarre: la derecha rodea una empuñadura de pistola con el índice estirado junto al gatillo y el pulgar por el otro lado;
    la izquierda hace una C abierta para tomar el guardamano por debajo, con el pulgar hacia adelante."""
    for n, s in LADOS:
        f = F(10); x = s * AX
        f.caja((x, 0.012, 0.668), (0.026, 0.08, 0.068), 0.011)                                               # palma
        f.esf((x - s * 0.004, 0.036, 0.676), (0.013, 0.021, 0.024))                                          # base del pulgar
        f.esf((x - s * 0.002, -0.016, 0.672), (0.012, 0.016, 0.026))                                         # canto de la mano
        R = [0.0092, 0.0088, 0.0082, 0.0075, 0.0068]
        for k in range(4):
            y = 0.045 - k * 0.0218; Lk = (0.95, 1.0, 0.95, 0.8)[k]; kn = (x + s * 0.002, y, 0.642 - (0, 0, 0.002, 0.006)[k])
            if s > 0 and k == 0:   # índice estirado a lo largo del armazón, junto al gatillo
                pts = [kn, (x - 0.004, 0.052, 0.615), (x - 0.008, 0.059, 0.592), (x - 0.014, 0.063, 0.576)]
            elif s > 0:            # los otros tres rodean la empuñadura por delante y cierran sobre la cacha izquierda
                pts = [kn, (x - 0.012, y, 0.627), (x - 0.036, y, 0.6255), (x - 0.053, y, 0.637 + 0.004 * (1 - Lk) * 5), (x - 0.054, y, 0.637 + 0.019 * Lk)]
            else:                  # mano izquierda: C abierta alrededor del guardamano
                c = (x + 0.037, 0.651); Rb = AG_R + 0.009
                pts = [(x + 0.006, y, 0.640)] + [(c[0] - Rb * math.cos(math.radians(a)), y + 0.004 * (a / 175.0) * (1.5 - k), c[1] - Rb * math.sin(math.radians(a))) for a in (65, 110, 150 * Lk + 150 * (1 - Lk) * 0.9, 110 + 65 * Lk)]
            f.tubo(pts, R[:len(pts)])
            f.esf((kn[0] + s * 0.003, y, kn[2] + 0.003), 0.0102)                                              # nudillo
            for q in pts[1:-1]: f.esf(q, 0.0088)                                                              # falanges
        if s > 0: pul = [(x - 0.004, 0.046, 0.688), (x - 0.026, 0.058, 0.694), (x - 0.048, 0.058, 0.678), (x - 0.053, 0.057, 0.652)]   # pulgar: por detrás de la empuñadura y adelante por la cacha izquierda
        else: pul = [(x + 0.004, 0.047, 0.688), (x + 0.02, 0.066, 0.69), (x + 0.036, 0.088, 0.686), (x + 0.044, 0.104, 0.682)]        # pulgar hacia adelante sobre el guardamano
        f.tubo(pul, [0.0125, 0.011, 0.0096, 0.0085]); f.esf(pul[1], 0.0115)
        f.cap((x, 0.01, 0.7), (x, 0.008, 0.745), 0.026, 0.031)
        if puno: f.toro((x, 0.008, 0.742), 0.031, 0.0075, n=16, m=6)
        def col(p, nn, c=color, q=puno):
            if callable(c): c = c(p, nn)
            if q and p.z > 0.728: return q
            if q and abs(p.z - 0.705) < 0.0022: return mezcla(c, "#000000", 0.45)                            # costura del guante
            return c
        blando("mano" + n, f, col, r_brazo, tris=900, voxel=0.0021, suav=2, mat=mat, prio=1.8)


def mangas(color, r=(0.049, 0.047, 0.041), hombro=0.052, amp=0.007, tris=920, sem=0.0, plg=None, puno=0.0, mat=None, musculo=1.0, muneca=0.8, costura=True):
    for n, s in LADOS:
        f = F(); x = s * AX
        f.esf((s * 0.186, -0.004, 1.188), (hombro * 0.9, hombro * 1.0, hombro * 1.08))                        # deltoides: más alto que ancho, cae sobre el brazo
        # perfil del brazo: hombro, bíceps, se afina sobre el codo, vientre del antebrazo y muñeca fina
        f.tubo([(s * 0.197, -0.002, 1.2), (s * 0.202, 0.002, 1.125), (s * 0.204, 0.003, 1.04), (x, -0.006, 0.962), (x, 0.0, 0.915), (x, 0.005, 0.85), (x, 0.008, 0.79), (x, 0.008, 0.75)],
               [r[0] * 0.95, r[0] * (1.0 + 0.06 * musculo), r[0] * 0.9, r[1] * 0.86, r[1] * (0.98 + 0.06 * musculo), r[1] * 0.9, r[2] * (0.1 + 0.9 * muneca) , r[2] * muneca])
        f.esf((s * 0.203, 0.017, 1.105), (r[0] * 0.72, r[0] * 0.7, 0.062 * musculo))                         # bíceps
        f.esf((s * 0.207, -0.02, 1.085), (r[0] * 0.66, r[0] * 0.62, 0.07 * musculo))                         # tríceps
        f.esf((x + s * 0.008, 0.008, 0.905), (r[1] * 0.72, r[1] * 0.78, 0.058))                              # vientre del antebrazo
        f.esf((x, -0.024, 0.958), r[1] * 0.6)                                                                # punta del codo
        if puno: f.toro((x, 0.008, 0.758), r[2] * muneca + 0.004, puno, n=18, m=6)
        if puno and costura: f.toro((s * 0.176, 0, 1.2), hombro * 1.0, 0.005, RY(s * 1.35), n=18, m=5)   # costura del hombro
        codo = lambda p: 0.5 + 0.9 * math.exp(-((p.z - 0.95) / 0.07) ** 2) + 0.7 * math.exp(-((p.z - 0.78) / 0.05) ** 2)
        base = plg or pliegues(amp, 31, 8, sem + s * 3.7, giro=s * 0.35, mascara=codo)
        def espiral(p, s=s):   # la manga se retuerce: pliegues en diagonal que salen del codo hacia el hombro y la muñeca
            a = math.atan2(p.y, p.x - s * AX)
            return amp * 0.5 * math.sin(a * 2 + (p.z - 0.96) * 46 * (1 if p.z > 0.96 else -1) + s) * (math.exp(-((p.z - 1.05) / 0.07) ** 2) + 0.8 * math.exp(-((p.z - 0.86) / 0.06) ** 2))
        pl = (lambda p, b=base, s=s: b(p) + espiral(p) + anillos(p, 0.955, 0.045, amp * 0.6, 170, s) * ss(-0.03, 0.02, p.y) + anillos(p, 0.79, 0.035, amp * 0.7, 210, s + 2)) if amp > 0.003 else base
        def colm(p, nn, s=s):
            c = color(p, nn) if callable(color) else color; mt = None
            if isinstance(c, tuple) and len(c) == 4: mt = c[3]; c = c[:3]
            if mt == "piel" or not puno: return (*hexc(c), mt) if mt else c
            if amp > 0.003 and p.z > 0.8: arrugas(nn, p, 0.35 + 0.5 * codo(p), sem=sem + s, giro=s * 0.3)
            if (p.x - s * AX) * s < 0 and p.z > 0.8: c = RO.costura(c, nn, p.y + 0.004, (0, 1, 0), p.z, lados=(1,))      # costura de la manga, por dentro del brazo
            if p.z < 0.8:                                                                                              # puño: monta sobre la manga, pespunte doble y botón
                c = canto(c, nn, 0.781 - p.z, (0, 0, -1), 0.003, 0.9)
                if p.z < 0.776: c = RO.costura(c, nn, p.z - 0.762, (0, 0, 1), math.atan2(p.y, p.x - s * AX) * 0.045, 0.0012, lados=(-1, 1), prof=0.5)
            return (*hexc(c), mt) if mt else c
        blando("manga" + n, f, colm, r_brazo, tris=tris, voxel=0.0045, suav=3, pliegue=pl, mat=mat)


def pantalon(color, r=1.0, amp=0.007, tris=2700, sem=0.0, largo=0.2, gluteo=1.0, pretina=True, costuras=True, mat=None, cadera=1.0, basta=1.0, doble=False):
    f = F()
    f.esf((0, -0.006, 0.84), (0.15 * r * cadera, 0.104 * r, 0.1))
    if pretina: f.toro((0, -0.004, 0.905), 0.118, 0.0125, None, (1.22 * r, 0.84 * r, 1.5), n=28, m=6)
    for s in (-1, 1):
        x = s * LX
        f.esf((s * 0.072, -0.05 * gluteo, 0.8), (0.082 * r, 0.066 * r * gluteo, 0.085))
        # perfil de la pierna: muslo lleno arriba, se afina a la rodilla, pantorrilla atrás y tobillo fino
        f.tubo([(s * 0.087 * cadera, 0.0, 0.755), (s * 0.085, 0.008, 0.63), (s * 0.081, 0.009, 0.52), (x, 0.012, 0.445), (x, -0.002, 0.39), (x, -0.012, 0.33), (x, -0.007, 0.25), (x, -0.004, largo)],
               [0.09 * r, 0.082 * r, 0.067 * r, 0.056 * r, 0.053 * r, 0.058 * r, 0.047 * r, 0.043 * r])
        f.esf((s * 0.092, 0.022, 0.64), (0.05 * r, 0.056 * r, 0.115))                                        # cuádriceps: adelante y afuera
        f.esf((x, 0.03, 0.447), (0.037 * r, 0.03 * r, 0.043)).esf((x, -0.03, 0.345), (0.045 * r, 0.047 * r, 0.082))   # rótula y pantorrilla
        f.esf((x, -0.004, largo + 0.03), (0.064 * r * basta, 0.068 * r * basta, 0.036))                      # tela apilada sobre la bota
    mk = lambda p: 0.45 + 0.9 * math.exp(-((p.z - 0.44) / 0.07) ** 2) + 1.1 * math.exp(-((p.z - largo - 0.05) / 0.06) ** 2) + 0.6 * math.exp(-((p.z - 0.74) / 0.05) ** 2)
    base = pliegues(amp, 29, 7, sem, mascara=mk)
    def tiron(p):   # tensión: arrugas que irradian de la entrepierna por delante y de la corva por detrás
        d = 0.0
        if p.y > 0 and p.z > 0.56:
            r = math.hypot(abs(p.x), p.z - 0.765); d += amp * 0.75 * math.exp(-(r / 0.13) ** 2) * math.sin(math.atan2(p.z - 0.765, abs(p.x) + 1e-4) * 11 + sem)
        if p.y < 0.01:
            r = math.hypot(abs(p.x) - LX, p.z - 0.45); d += amp * 0.6 * math.exp(-(r / 0.07) ** 2) * math.sin((p.z - 0.45) * 150 + abs(p.x) * 40)
        return d
    pl = (lambda p: base(p) + tiron(p) + anillos(p, largo + 0.055, 0.055, amp * 0.85, 150, sem) + anillos(p, 0.44, 0.04, amp * 0.5, 170, sem + 4) * ss(0.03, -0.02, p.y) + anillos(p, 0.745, 0.03, amp * 0.5, 120, sem + 7) * ss(0.0, 0.05, p.y)) if amp > 0.004 else base
    def col(p, n):
        c = color(p, n) if callable(color) else color; mt = None
        if isinstance(c, tuple) and len(c) == 4: mt = c[3]; c = c[:3]
        if mt != "piel" and amp > 0.004: arrugas(n, p, 0.5 + 0.5 * mk(p), sem=sem)
        if not costuras or p.z > 0.925 or mt == "piel": return (*hexc(c), mt) if mt else c
        s = 1 if p.x > 0 else -1
        if abs(p.x) > LX: c = costura(c, n, p.y + 0.004, (0, 1, 0), p.z, lados=(-1, 1) if doble else (1,))     # costura del costado (doble pespunte en pantalón de trabajo)
        elif p.z < 0.7: c = costura(c, n, p.y - 0.002, (0, 1, 0), p.z, hilo=None)                              # entrepierna
        if p.z > 0.76 and p.y > 0.03:                                                                          # bragueta: tapeta que monta y su pespunte en J
            c = canto(c, n, 0.004 - p.x, (-1, 0, 0), 0.003, 0.7)
            dj = (0.03 - p.x) if p.z > 0.8 else (0.026 - math.hypot(p.x - 0.004, p.z - 0.8))
            if p.x > 0.004 and abs(dj) < 0.0011 and (p.z * 260) % 1 < 0.66: c = mezcla(c, "#d9cba6", 0.6)
        if p.y > 0.02 and 0.78 < p.z < 0.9 and abs(p.x) > 0.06:                                                # boca del bolsillo: canto de la vista + pespunte
            dd = (p.z - 0.9) + (abs(p.x) - 0.06) * 1.3; c = canto(c, n, dd, (s * 1.3, 0, 1), 0.003, 0.8); c = costura(c, n, dd - 0.007, (s * 1.3, 0, 1), p.z, 0.0011, prof=0.5, lados=())
            if abs(dd - 0.007) < 0.0011 and (p.z * 260) % 1 < 0.66: c = mezcla(c, "#d9cba6", 0.6)
        if p.y < -0.02 and 0.8 < p.z < 0.9: c = costura(c, n, p.z - 0.862 + abs(p.x) * 0.16, (0, 0, 1), p.x, lados=(-1,))   # canesú de atrás
        if p.y < -0.03 and abs(abs(p.x) - 0.075) < 0.05 and 0.74 < p.z < 0.845:                                # bolsillo de atrás: parche que monta, con pespunte
            dx, dz0, dz1 = 0.04 - abs(abs(p.x) - 0.075), p.z - 0.75 - abs(abs(p.x) - 0.075) * 0.25, 0.835 - p.z
            dd = min(dx, dz0, dz1); g = (s * (-1 if abs(p.x) > 0.075 else 1), 0, 0) if dd == dx else ((0, 0, 1) if dd == dz0 else (0, 0, -1))
            c = canto(c, n, dd, g, 0.0028, 0.8)
            if abs(dd - 0.0055) < 0.0011 and ((p.x + p.z) * 260) % 1 < 0.66 and dd != dz1: c = mezcla(c, "#d9cba6", 0.6)
        if pretina and p.z > 0.875: c = canto(c, n, p.z - 0.884, (0, 0, 1), 0.003, 0.8)                        # la pretina monta sobre el pantalón
        if p.z < largo + 0.05: c = costura(c, n, p.z - (largo + 0.02), (0, 0, 1), p.x + p.y, 0.0013, lados=(1,), prof=0.6)   # basta
        return (*hexc(c), mt) if mt else c
    return blando("pantalon", f, col, r_piernas, tris=tris, voxel=0.0048, suav=4, pliegue=pl, mat=mat)


def botas(color, suela="#17191b", cana=0.21, puntera=None, cordones=True, borde=None, mat=None):
    for n, s in LADOS:
        x = s * LX; f = F()
        # empeine que baja hacia una punta baja y más angosta (no una bola), talón marcado y tobillo más fino que la caña
        f.esf((x, 0.04, 0.062), (0.05, 0.1, 0.044)).esf((x, 0.115, 0.05), (0.047, 0.058, 0.033)).esf((x + s * 0.004, 0.152, 0.043), (0.04, 0.034, 0.025)).esf((x, -0.042, 0.068), (0.048, 0.05, 0.054))
        f.cap((x, 0.0, 0.115), (x, 0.085, 0.066), 0.045, 0.038)
        f.caja((x, 0.047, 0.018), (0.1, 0.266, 0.026), 0.012).caja((x + s * 0.003, 0.14, 0.018), (0.086, 0.09, 0.026), 0.012).caja((x, -0.052, 0.024), (0.098, 0.084, 0.044), 0.012)   # suela con ribete y taco
        f.tubo([(x, -0.008, 0.08), (x, -0.01, 0.125), (x, -0.008, cana)], [0.054, 0.05, 0.059]).toro((x, -0.008, cana), 0.057, 0.009, n=20, m=6)
        f.caja((x, 0.046, 0.122), (0.046, 0.026, 0.1), 0.011, RX(-0.5))                                      # lengüeta
        f.toro((x, 0.116, 0.054), 0.044, 0.005, RX(PI / 2 - 0.3), (1.0, 0.8, 1), n=18, m=5)                  # costura de la puntera
        f.tubo([(x, -0.076, cana - 0.02), (x, -0.086, cana + 0.012), (x, -0.07, cana + 0.014)], 0.006)       # tirador
        def col(p, nn, c=color, q=puntera, b=borde, h=cana, x=x, s=s):
            if callable(c): c = c(p, nn)
            if p.z < 0.031:   # suela: tacos marcados en el canto, entresuela más clara con su ranura
                taco = math.sin(p.y * 190) > -0.25
                if p.z < 0.02 and RO.hornea(nn): inclina(nn, (0, 1, 0), 1.3 * math.cos(p.y * 190) * (1 if abs(math.sin(p.y * 190) + 0.25) < 0.5 else 0))
                cs = suela if (p.z > 0.02 or taco) else mezcla(suela, "#000000", 0.6)
                if p.z > 0.02: cs = canto(mezcla(suela, "#ffffff", 0.07), nn, p.z - 0.0215, (0, 0, 1), 0.0016, 0.9, 0.5)
                return (*hexc(cs), "caucho")
            if p.z < 0.04:   # vira: tira cosida entre la suela y el cuero
                cv = mezcla(c, "#000000", 0.4); cv = canto(cv, nn, 0.0385 - p.z, (0, 0, -1), 0.0016, 0.9)
                if abs(p.z - 0.0345) < 0.0012 and (math.atan2(p.x - x, p.y - 0.04) * 16) % 1 < 0.6: cv = mezcla(cv, "#d9cba6", 0.75)
                return cv
            dp = p.y - 0.118 + (p.z - 0.05) * 0.35
            if q and dp > 0 and p.z < 0.105: c = q                                                                                              # puntera
            elif b and p.z > h - 0.022: c = b
            if abs(dp) < 0.012 and p.z < 0.105: c = costura(c, nn, dp + 0.005, (0, 1, 0.35), p.x, 0.0013, lados=(-1, 1), prof=0.6)          # doble pespunte de la puntera
            if p.y < -0.02 and p.z < 0.13: c = costura(c, nn, p.z - 0.105 - (p.y + 0.02) * 0.5, (0, -0.5, 1), p.x, 0.0013, lados=(1,), prof=0.6)   # contrafuerte del talón
            if p.z > h - 0.03: c = costura(c, nn, p.z - (h - 0.012), (0, 0, 1), math.atan2(p.x - x, p.y) * 0.05, 0.0012, lados=(-1,), prof=0.5)     # ribete de la caña
            if cordones and p.y > 0.0:   # ojetillos metálicos a los lados de la lengüeta
                for k in range(4):
                    for sx in (-1, 1):
                        r = math.hypot(p.x - (x + sx * 0.024), p.z - (0.1 + k * 0.026) - 0.004 * sx * 0)
                        if r < 0.0048 and abs(p.y - (0.062 - k * 0.012)) < 0.03:
                            if r < 0.0022: return (*hexc("#0b0a09"), "cuero")
                            inclina(nn, (p.x - (x + sx * 0.024), 0, p.z - (0.1 + k * 0.026)), 1.0 if r < 0.0035 else -1.0)
                            return (*hexc("#6a6e72"), "niquel")
            return c
        blando("bota" + n, f, col, r_bota, tris=980, voxel=0.004, suav=2, pliegue=pliegues(0.003, 40, 12, s * 2.0, mascara=lambda p: ss(0.08, 0.13, p.z)), mat=mat)
        if cordones:
            g = F(6)
            for k in range(4):
                z = 0.1 + k * 0.026; y = 0.062 - k * 0.012
                g.cil((x - 0.022, y, z), (x + 0.022, y - 0.008, z + 0.02), 0.0036).cil((x + 0.022, y, z), (x - 0.022, y - 0.008, z + 0.02), 0.0036)
            for sx in (-1, 1): g.esf((x + sx * 0.025, 0.03, 0.2), (0.006, 0.006, 0.006))
            duro("cordon" + n, g, mezcla(color(Vector((0, 0, 9)), None) if callable(color) else color, "#ffffff", 0.3), r_bota, liso=True)


def torso(color, sw=0.165, fondo=0.108, bajo=0.875, cuello=0.022, capucha=None, amp=0.006, tris=3000, sem=0.0, regla=r_torso, extra=None, plg=None, giro=0.3, nombre="chaqueta",
          busto=0.0, cintura=1.0, ruedo=0.011, costuras=True, mat=None, pecho=1.0, cadera=1.0, sisa=0.068, canesu=1.215, dobladillo=0.03):
    f = F()
    f.esf((0, 0.002, 1.14), (sw * 0.98, fondo, 0.132)).esf((0, -0.02, 1.25), (0.1, 0.075, 0.05))        # caja torácica
    for s in (-1, 1):                                                                                   # trapecio: sube hacia el cuello y cae al hombro
        f.cap((s * 0.036, -0.016, 1.284), (s * max(sw - 0.028, 0.15), -0.006, 1.196), 0.04, 0.052)
        f.esf((s * sw * 0.5, -fondo * 0.42, 1.12), (sw * 0.42, fondo * 0.55, 0.11))                      # omóplatos
        f.esf((s * sw * 0.7, -fondo * 0.22, 1.1), (sw * 0.3, fondo * 0.62, 0.1))                         # dorsales: la espalda se abre hacia la axila
        if busto: f.esf((s * sw * 0.4, fondo * 0.62, 1.128), (sw * 0.36, fondo * 0.5 * busto, 0.058))
        elif pecho: f.esf((s * sw * 0.43, fondo * 0.5 * pecho, 1.165), (sw * 0.45, fondo * 0.48, 0.066))   # pectorales
    f.esf((0, 0.007, 0.985), (sw * 0.77 * cintura, fondo * 0.85, 0.12)).esf((0, 0, bajo + 0.02), (sw * 0.9 * cadera, fondo * 1.0, 0.066))   # cintura marcada y cadera
    if ruedo: f.toro((0, 0, bajo + 0.002), 0.125, ruedo, None, (sw * 0.91 * cadera / 0.125, fondo * 1.01 / 0.125, 1.3), n=30, m=6)   # ruedo de la prenda
    if cuello: f.toro((0, -0.008, 1.29), 0.064, cuello, RX(-0.22), (1, 1.08, 1.7))
    if capucha: f.esf((0, -0.105, 1.26), (0.105, 0.06, 0.085)).esf((0, -0.09, 1.3), (0.09, 0.05, 0.05))
    if extra: extra(f)
    mk = lambda p: 0.7 + 0.8 * math.exp(-((p.z - 0.94) / 0.06) ** 2) if p.z > 0.86 else 0.3
    base = plg or pliegues(amp, 22, 7, sem, giro=giro, mascara=mk)
    def pl(p):   # arrugas que nacen en la axila y tela apilada sobre el cinturón
        d = base(p)
        if plg is None and amp > 0.003:
            ax = math.hypot(abs(p.x) - sw * 0.9, p.z - 1.14)
            d += amp * 0.85 * math.exp(-(ax / 0.085) ** 2) * math.sin(math.atan2(p.z - 1.14, abs(p.x) - sw * 0.9) * 9 + sem)
            if p.z < 1.12: d += amp * 0.5 * math.exp(-((p.z - 1.0) / 0.07) ** 2) * math.sin((p.z + abs(p.x) * 0.9) * 95 + sem) * ss(0.02, 0.09, abs(p.x))   # tirones en diagonal hacia la cintura
            d += anillos(p, bajo + 0.06, 0.035, amp * 0.5, 130, sem)
        return d
    def col(p, n):
        c = color(p, n) if callable(color) else color; mt = None
        if isinstance(c, tuple) and len(c) == 4: mt = c[3]; c = c[:3]
        if plg is None and amp > 0.003 and p.z > bajo: arrugas(n, p, 0.45 + 0.5 * mk(p), sem=sem + 3, giro=giro if p.x > 0 else -giro, fz=80.0)
        if not costuras or p.z < bajo - 0.01: return (*hexc(c), mt) if mt else c
        s = 1 if p.x > 0 else -1
        if abs(p.x) > sw * 0.55 and p.z < 1.13: c = costura(c, n, p.y + 0.006, (0, 1, 0), p.z)               # costado
        if p.z > 1.15 and abs(p.x) > 0.06: c = costura(c, n, p.y + 0.012 + (abs(p.x) - 0.06) * 0.1, (s * 0.1, 1, 0), p.x, lados=(-1,))   # hombro
        if sisa and abs(p.x) > sw * 0.7 and p.z > 1.09:                                                      # sisa: la manga va cosida al cuerpo
            ry, rz = p.y + 0.003, p.z - 1.185; c = costura(c, n, math.hypot(ry, rz) - sisa, (0, ry, rz), math.atan2(ry, rz) * sisa, lados=(1,))
        if canesu and p.y < -0.01 and p.z > 1.12: c = costura(c, n, p.z - canesu + 0.22 * abs(p.x), (s * 0.22, 0, 1), p.x, lados=(1,))   # canesú de la espalda
        if dobladillo and p.z < bajo + 0.06 and regla is r_torso: c = costura(c, n, p.z - (bajo + dobladillo), (0, 0, 1), math.atan2(p.x, p.y) * 0.13, 0.0014, lados=(1,), prof=0.7)
        return (*hexc(c), mt) if mt else c
    return blando(nombre, f, col, regla, tris=tris, voxel=0.0048, suav=3, pliegue=pl, mat=mat)


def cinturon(tree, z, color=CUERO2, ancho=0.04, hebilla=METAL, regla=r_torso):
    def cc(p, n):
        c = color; d = ancho / 2 - abs(p.z - z)
        if d < 0.0015 or abs(n.z) > 0.5: return mezcla(c, "#000000", 0.25)                                 # canto del cuero, más oscuro
        c = costura(c, n, d - 0.0045, (0, 0, 1 if p.z < z else -1), math.atan2(p.x, p.y) * 0.14, 0.0011, lados=(), prof=0.6)
        if abs(d - 0.0045) < 0.0011 and (math.atan2(p.x, p.y) * 0.14 * 250) % 1 < 0.62: c = mezcla(c, "#d9cba6", 0.7)
        return c
    duro("cinturon", banda(tree, (0, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, ancho, 0.007, n=36), cc, regla, mat="cuero")
    if hebilla:
        p = toca(tree, (0, 0, z), (0, 1, 0)); RO.hebilla((0, p.y + 0.009, z), (0, 1, 0), regla, 0.058, ancho + 0.016, hebilla, color)


def cintas(tree, zs, color=REFLEJO, lados=(-1, 1), ancho=0.034):
    """cinta reflectante en los brazos"""
    for s in lados:
        for z in zs: duro("cinta", banda(tree, (s * AX, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, ancho, 0.003, sep=0.002, n=14, rmax=0.13), color, r_brazo)


def tobilleras(tree, z, color=REFLEJO, ancho=0.03):
    for s in (-1, 1): duro("tobillera", banda(tree, (s * LX, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, ancho, 0.003, sep=0.002, n=16, rmax=0.074), color, r_piernas)


def franja(tree, color, z0=0.24, z1=0.74, ancho=0.026):
    """franja a lo largo de la pierna, por el costado de afuera"""
    for s in (-1, 1):
        for (a, b) in ((z0, 0.42), (0.46, z1)):
            if b - a < 0.05: continue
            c = Vector((s * LX * 0.6, 0, (a + b) / 2)); h = (b - a) / 2; ang = math.atan2(h, 0.35)
            duro("franja", banda(tree, c, (0, 1, 0), (s, 0, 0), -ang * s, ang * s, ancho, 0.003, sep=0.002, n=10, rmax=0.36), color, r_piernas)


def reflejo_espalda(tree, z, ancho=0.034, a=62, color=REFLEJO, regla=r_torso):
    duro("reflejo", banda(tree, (0, 0, z), (0, 0, 1), (0, 1, 0), math.radians(180 - a), math.radians(180 + a), ancho, 0.003, n=18), color, regla)


def _ccorrea(color, ancho, cruza, t_de):
    """color de una correa: canto más oscuro y una fila de pespunte junto a cada borde (cruza(p) = posición a lo ancho, t_de(p, n) = avance a lo largo)"""
    def c(p, n):
        u = cruza(p); d = ancho / 2 - abs(u)
        if d < 0.0012: return mezcla(color, "#000000", 0.3)
        return puntadas(color, n, d - 0.0042, cruza.g if u >= 0 else -cruza.g, t_de(p, n), 0.001)
    return c


def correa_cruzada(tree, a, b, color=CUERO, ancho=0.034, hebilla=METAL):
    a, b = Vector(a), Vector(b); dr = (b - a).normalized(); eje = dr.cross(Vector((0, 1, 0))); m = (a + b) / 2
    cruza = lambda p: (p - m).dot(eje)
    cruza.g = eje
    duro("correa", banda(tree, m, eje, (0, 1, 0), 0, 2 * PI, ancho, 0.006, n=44), _ccorrea(color, ancho, cruza, lambda p, n: (p - m).dot(dr) + p.y), r_torso)
    if hebilla:   # hebilla de ajuste a media correa, por delante
        q = toca(tree, m + dr * 0.05 + Vector((0, 0.3, 0)), (0, 1, 0)); RO.hebilla(q + Vector((0, 0.008, 0)), (0, 1, 0), r_torso, 0.04, ancho + 0.012, hebilla, color, nombre="hebillaCorrea", arriba=Vector((0, 1, 0)).cross(dr) * (1 if dr.x > 0 else -1), mat="niquel")


def tirantes(tree, color=CUERO2, x=0.085, ancho=0.03, ajuste="#26282b"):
    """tirantes de mochila: por delante, sobre el hombro y hasta media espalda, con pespunte y un pasador de ajuste en el pecho"""
    for s in (-1, 1):
        cruza = lambda p, s=s: p.x - s * x
        cruza.g = Vector((1, 0, 0))
        duro("tirante", banda(tree, (s * x, 0, 1.12), (1, 0, 0), (0, 1, 0), math.radians(-25), math.radians(205), ancho, 0.006, n=30), _ccorrea(color, ancho, cruza, lambda p, n: p.z if abs(n.z) < 0.6 else p.y), r_torso)
        if ajuste:
            q = toca(tree, (s * x, 0, 1.165), (0, 1, 0)); RO.hebilla(q + Vector((0, 0.009, 0)), (0, 1, 0), r_torso, 0.03, ancho + 0.012, ajuste, color, nombre="ajuste", arriba=(1, 0, 0), mat="polimero", matc=None)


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


def rodilleras(col, borde=None):
    """rodillera de concha dura: placa curva y baja pegada a la rodilla, nervio al centro y dos correas por detrás"""
    f = F(10)
    for s in (-1, 1):
        f.esf((s * LX, 0.034, 0.44), (0.05, 0.03, 0.066)).caja((s * LX, 0.052, 0.44), (0.05, 0.02, 0.085), 0.009)
        for z in (0.475, 0.405): f.toro((s * LX, 0.0, z), 0.058, 0.0065, None, (1, 1.05, 2.0), n=16, m=4)
    def c(p, n):
        if abs(p.z - 0.475) < 0.014 and p.y < 0.03 or abs(p.z - 0.405) < 0.014 and p.y < 0.03: return (*hexc("#2a2c2e"), "tela")   # correas
        if borde and p.y > 0.04 and abs(abs(p.x) - LX) < 0.026 and abs(p.z - 0.44) < 0.043: return borde
        return mezcla(col, "#000000", 0.25 * ss(0.4, 0.38, p.z))
    duro("rodilleras", f, c, r_piernas, liso=True, mat="plastico")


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
    T, T2, C, PAN = "#2c8a96", "#216b75", "#5b4a3a", "#d6cbae"
    cabeza("#c79a76", "#3a2a1e", ojos=False, barba=0.5, ceno=0.4, melena_kw=dict(vol=0.3, grosor=0.009, largo=1.5, nuca=-0.7))
    GAF.gafas("veterinario")
    manos(CUERO, CUERO2)
    pantalon(uso("#4a4038", suciedad((-LX, 0.045, 0.45), 0.075, "#2a221b", 0.7, 1.0), suciedad((LX + 0.02, 0.0, 0.62), 0.05, "#655a4e", 0.5, 2.0)), sem=1.0, gluteo=0.8, tris=2000)   # rodilla izquierda embarrada (se hinca junto al perro)
    botas("#3a2a20", "#1c1512")
    # abrigo largo: torso, cuello alto y faldón abierto adelante con caída de tela
    def ext(f):
        f.caja((0.045, 0.098, 1.09), (0.1, 0.02, 0.25), 0.009, Euler((0.05, 0, -0.06)))                  # tapeta cruzada
        for a0, a1, fa in ((20, 175.5, 0.0), (184.5, 340, 2.0)):                                            # dos paños: abierto adelante y con tajo atrás
            f.falda(0.47, 0.9, (0.215, 0.185), (0.16, 0.118), math.radians(a0), math.radians(a1), 0.015, (6, 0.003, 0.03), cy=-0.008, n=40, fase=fa)
    def col(p, n):
        if p.z < 0.56: return mezcla(T, "#4a4038", 0.4 * ss(0.56, 0.47, p.z))                            # barro en el ruedo
        c = T2 if (p.z > 1.262 and abs(p.x) < 0.11) else T
        if p.y > 0.05 and 0.9 < p.z < 1.25:                                                                 # tapeta cruzada: monta sobre el otro paño, con su pespunte
            d = p.x + (p.z - 1.08) * 0.06; c = canto(c, n, d, (1, 0, 0.06), 0.004); c = puntadas(c, n, d - 0.011, (1, 0, 0.06), p.z)
        if p.z < 0.9 and abs(p.z - 0.5) < 0.03: c = puntadas(c, n, p.z - 0.497, (0, 0, 1), math.atan2(p.x, p.y) * 0.19)   # dobladillo del faldón
        if p.z < 0.9: arrugas(n, p, 0.5, fz=30.0, fxy=60.0, amp=0.0013, sem=4.0)                              # el faldón cae en pliegues a lo largo
        return c
    abrigo = torso(uso(col, remiendo("b", -0.085, 0.63, 0.04, 0.05, "#3c7178", 0.15), suciedad((0.11, 0.12, 0.72), 0.085, "#2c3534", 0.6, 3.0), rotura("f", (-0.13, 0.5), (-0.112, 0.6), 0.012, "#1c1a18")), 0.168, 0.11, 0.86, extra=ext, tris=3300, sem=4.0, regla=r_abrigo, nombre="abrigo", ruedo=0, pecho=0, cuello=None)
    mangas(uso(T, remiendo("b", AX, 0.955, 0.03, 0.042, CUERO2, 0.1, mat="cuero")), sem=2.0, puno=0.008, hombro=0.03, r=(0.044, 0.047, 0.041), costura=False)   # (la esclavina tapa el hombro)
    f = F(); f.falda(1.115, 1.29, (0.278, 0.178), (0.082, 0.078), math.radians(14), math.radians(346), 0.015, (8, 0.002, 0.016), cy=-0.008, perfil=0.4, irreg=0.006)   # esclavina sobre los hombros
    for s in (-1, 1): f.esf((s * 0.168, -0.006, 1.2), (0.078, 0.082, 0.062))                              # la esclavina descansa sobre el hombro (antes la manga asomaba como un bulto)
    f.toro((0, -0.01, 1.288), 0.07, 0.017, RX(-0.3), (1.0, 1.1, 1.9))                                    # cuello alto vuelto
    for s in (-1, 1): f.caja((s * 0.05, 0.062, 1.262), (0.062, 0.014, 0.07), 0.006, Euler((0.5, s * 0.3, s * 0.55)))   # puntas del cuello
    def ccapa(p, n):
        c = T2 if p.z > 1.262 else "#174851"   # esclavina bien más oscura que el abrigo: hombros oscuros, cara clara (pañuelo), cuerpo medio
        d = (p.z - 1.115) - 0.012
        return raya(c, d, 0.0022) if p.z < 1.2 else c                                                       # pespunte del ruedo
    capa = blando("capa", f, ccapa, r_poncho, tris=1000, voxel=0.0048, suav=3, pliegue=pliegues(0.003, 12, 9, 5))
    ta = arbol([abrigo]); tm = arbol(partes("manga")); ta2 = arbol([abrigo, capa])
    cinturon(ta, 0.895)
    reflejo_espalda(ta2, 1.19, regla=r_poncho)
    RO.botones(ta, [(0.085 - (z - 1.08) * 0.06, 0, z) for z in (1.2, 1.115, 1.03, 0.945)], r_torso, r=0.0105, color="#c7a04a", mat="bronce")   # botones de bronce de la tapeta
    correa_cruzada(ta2, (0.115, 0, 1.272), (-0.165, 0, 0.93))
    # bolso de cuero a la espalda con manta enrollada y el emblema (huella) en la tapa
    f = F(); f.caja((0, -0.17, 1.02), (0.27, 0.115, 0.22), 0.045).esf((0, -0.2, 0.99), (0.11, 0.045, 0.085))
    blando("bolso", f, CUERO, r_fijo("pack"), tris=480, voxel=0.006, suav=4, pliegue=pliegues(0.004, 18, 12, 9))
    def ctapa(p, n):
        if abs(p.z - 1.109) < 0.0075 and abs(p.x) < 0.1 and p.y < -0.23: return (*hexc(REFLEJO), "reflejo")   # cinta reflectante en la tapa
        dx, dz = 0.12 - abs(p.x), 0.0575 - abs(p.z - 1.065); c = pespunte(CUERO2, min(dx, dz), p.x if dz < dx else p.z)
        if abs(abs(p.x) - 0.078) < 0.011 and p.y < -0.23:
            if abs(p.z - 1.03) < 0.011: return (*hexc(METAL), "metal") if (abs(abs(p.x) - 0.078) > 0.006 or abs(p.z - 1.03) > 0.006) else CUERO
            return mezcla(CUERO, "#000000", 0.25)
        return c
    duro("tapa", F().caja((0, -0.23, 1.065), (0.24, 0.016, 0.115), 0.006, RX(0.1)), ctapa, r_fijo("pack"))
    duro("emblema", F(10).esf((0, -0.245, 1.065), (0.034, 0.006, 0.034)), BLANCO, r_fijo("pack"), liso=True)
    f = F(6)
    for (x, z) in ((-0.022, 1.088), (0, 1.098), (0.022, 1.088)): f.esf((x, -0.249, z), (0.008, 0.004, 0.009))
    f.esf((0, -0.25, 1.062), (0.016, 0.004, 0.013)); duro("huella", f, T2, r_fijo("pack"), liso=True)
    f = F(12); f.cil((-0.165, -0.167, 1.168), (0.165, -0.167, 1.168), 0.044)
    duro("manta", f, lambda p, n: "#8a9a8f" if int(p.x * 40 + 20) % 3 else "#6b7c74", r_fijo("pack"))
    f = F(); [f.toro((x, -0.167, 1.168), 0.045, 0.006, RY(PI / 2), n=14, m=5) for x in (-0.09, 0.09)]
    duro("amarras", f, CUERO2, r_fijo("pack"), liso=True)
    # manga de mordida acolchada en el antebrazo izquierdo
    f = F(); f.cap((-AX, -0.004, 0.925), (-AX, 0.006, 0.765), 0.07, 0.062)
    m = blando("mordida", f, CUERO, r_brazo, tris=400, voxel=0.005, suav=3, pliegue=lambda p: 0.004 * math.sin(p.z * 95) * math.sin(math.atan2(p.y, p.x + AX) * 6))
    for z in (0.9, 0.84, 0.785): duro("hebillas", banda(arbol([m]), (-AX, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.014, 0.004, n=14, rmax=0.15), CUERO2, r_brazo)
    cintas(tm, [0.8], lados=(1,)); cintas(tm, [1.045], lados=(-1,))
    # sombrero de ala ancha y pañuelo sobre la cara
    def ala(p):
        r = math.hypot(p.x, p.y)
        return (p.x, p.y, p.z + (0.05 * (p.x / 0.2) ** 2 - 0.022 * (p.y / 0.22) ** 2) * ss(0.1, 0.2, r)) if r > 0.1 else (p.x, p.y, p.z + 0.012 * math.cos(p.x * 28) * ss(0.02, 0.06, p.z) - 0.01)
    f = F().torno([(0.1, -0.006), (0.2, -0.008), (0.214, -0.002), (0.2, 0.005), (0.116, 0.008), (0.108, 0.03), (0.1, 0.085), (0.088, 0.104), (0.05, 0.1), (0, 0.094)],
                  (0, -0.004, 1.548), 40, (1, 1.13), RX(0.06), ala)
    duro("sombrero", f, lambda p, n: raya(C, math.hypot(p.x, p.y / 1.13) - 0.2, 0.003, hilo=False), r_fijo("head"), liso=True, mat="cuero")
    duro("cintillo", F().toro((0, -0.004, 1.572), 0.11, 0.011, RX(0.06), (1, 1.13, 1.4), n=24, m=5), T, r_fijo("head"), liso=True)
    # pañuelo de arriero sobre nariz y boca: se tensa en el puente de la nariz, cae en punta sobre el pecho y se anuda en la nuca
    f = F(); f.esf((0, 0.03, 1.432), (0.076, 0.08, 0.055)).esf((0, 0.074, 1.436), (0.05, 0.047, 0.05)).esf((0, 0.094, 1.458), (0.024, 0.022, 0.02))   # la tela hace carpa de la nariz al mentón: no copia la boca
    f.esf((0, 0.036, 1.386), (0.07, 0.056, 0.046)).esf((0, 0.04, 1.345), (0.056, 0.036, 0.046)).esf((0.003, 0.052, 1.303), (0.036, 0.02, 0.042))   # punta que cuelga, algo ladeada
    f.toro((0, -0.008, 1.432), 0.074, 0.0125, RX(0.16), (1, 1.14, 1.5), n=26, m=6)                        # la banda rodea la cabeza bajo las orejas
    f.esf((0.006, -0.094, 1.418), (0.022, 0.02, 0.019))                                                   # nudo
    f.tubo([(0.01, -0.098, 1.415), (0.03, -0.112, 1.385), (0.036, -0.11, 1.34)], [0.012, 0.01, 0.005]).tubo([(0.0, -0.1, 1.41), (-0.016, -0.115, 1.375), (-0.014, -0.112, 1.345)], [0.012, 0.009, 0.005])   # dos puntas del nudo, distintas
    def cpan(p, n):
        c = hexc(PAN)
        if p.y > 0.02 and p.z < 1.4:                                                                      # dos listas claras paralelas al borde que cuelga, como un pañuelo de arriero
            e = (p.z - 1.262) - abs(p.x) * 1.5
            if 0.02 < e < 0.031 or 0.04 < e < 0.046: c = mezcla(c, T2, 0.9)
        if p.y > 0.04 and p.z > 1.44: c = mezcla(c, T2, 0.8 * ss(1.446, 1.452, p.z))                # dobladillo de arriba, más oscuro
        return mezcla(c, "#3a3028", 0.08 * max(0.0, noise.noise(p * 9.0 + Vector((4, 1, 8)))) + 0.2 * ss(1.33, 1.28, p.z))   # polvo: más sucio en la punta
    def ppan(p):   # la tela tira desde la nariz hacia las orejas y se arruga en la punta
        a = math.atan2(p.z - 1.45, math.hypot(p.x, max(0.0, 0.1 - p.y)) + 1e-4)
        return 0.0016 * math.sin(p.z * 210 + abs(p.x) * 55) * ss(0.02, 0.06, p.y) * ss(1.385, 1.4, p.z) * ss(1.462, 1.45, p.z) + 0.0014 * math.sin(abs(p.x) * 110 - p.z * 40) * ss(1.39, 1.34, p.z)
    blando("panuelo", f, cpan, r_fijo("head"), tris=760, voxel=0.0045, suav=8, pliegue=ppan, mat="pano")
    # cadera: correa del perro enrollada, silbato y bolsito
    f = F(); f.toro((-0.218, 0, 0.765), 0.058, 0.013, RY(PI / 2), n=14, m=5).toro((-0.232, 0, 0.765), 0.045, 0.011, RY(PI / 2), n=14, m=5)
    duro("correaPerro", f, PAN, r_fijo("kit"), liso=True)
    duro("silbato", F(6).cap((-0.214, 0.012, 0.71), (-0.214, 0.012, 0.69), 0.011), METAL, r_fijo("kit"), liso=True)
    RO.bolsillo(ta, (0.105, 0, 0.8), (0.55, 1, 0), r_fijo("hips"), 0.072, 0.095, 0.03, CUERO, CUERO2, nombre="bolsito", broche="#b08a3c", fuelle=False, mat="cuero", solapa=0.42, pega=0.35)


def atleta():
    O, O2, D = "#ee7422", "#c4571c", "#2a2e33"; PIEL = "#c98f6b"
    cabeza(PIEL, "#2b1d16", ojos=False, fem=True, ceno=0.2, melena_kw=dict(frente=0.7, grosor=0.011))
    GAF.gafas("atleta")
    duro("cintillo", F().toro((0, -0.026, 1.54), 0.089, 0.0048, RX(0.14), (1, 1.13, 3.2), n=26, m=5), O, r_fijo("head"), liso=True)   # cinta ancha y plana sobre el pelo
    f = F(); f.tubo([(0, -0.095, 1.52), (0, -0.14, 1.505), (0, -0.165, 1.44), (0.005, -0.162, 1.36), (0.008, -0.148, 1.285)], [0.03, 0.037, 0.034, 0.025, 0.01])        # cola de caballo larga
    blando("cola", f, "#2b1d16", r_fijo("hair"), tris=300, voxel=0.004, suav=2, pliegue=lambda p: 0.004 * math.sin(math.atan2(p.x, p.y + 0.14) * 9), mat="pelo")
    mascara("#3a3f45", METAL2, 0.02)
    manos(D, mat="goma")
    pan = pantalon(uso(lambda p, n: (raya(O, min(p.z - 0.2, 0.405 - p.z) - 0.008, 0.0025, hilo=False) if 0.2 < p.z < 0.405 else D), suciedad((LX, 0.05, 0.455), 0.05, "#6f747b", 0.6, 4.0), rotura("f", (LX - 0.022, 0.5), (LX + 0.024, 0.492), 0.007, PIEL), suciedad((-LX, -0.03, 0.3), 0.06, "#5a4634", 0.55, 14.0)), r=0.9, amp=0.003, sem=2.0, tris=2400, largo=0.15, pretina=False)   # calzas oscuras y medias de compresión naranjas
    botas("#d8d4c8", O2, cana=0.135, puntera=O, borde=D, mat="tela")
    # chaleco de carrera ajustado, sin mangas, con cierre; brazos al aire y mangas de compresión en los antebrazos
    def col(p, n):
        c = D if p.z < 0.905 or (abs(p.x) < 0.014 and p.y > 0) or (abs(p.x) > 0.105 and p.z < 1.1) else O    # paneles oscuros a los costados
        s = 1 if p.x > 0 else -1
        if p.y > 0 and abs(p.x) < 0.1: c = puntadas(c, n, abs(p.x) - 0.019, (s, 0, 0), p.z, hilo="#f0a868")
        if abs(p.x) > 0.09 and p.z < 1.12 and p.z > 0.905: c = costura(c, n, abs(p.x) - 0.105, (s, 0, 0), p.z, 0.0018, hilo="#f0a868", lados=(-1,))   # unión del panel del costado
        if abs(p.z - 1.02) < 0.06 and p.y > 0.03 and abs(abs(p.x) - 0.07) < 0.04:                              # bolsillos del pecho: boca con vivo
            dd = min(0.027 - abs(abs(p.x) - 0.07), p.z - 0.975, 1.065 - p.z)
            c = canto(c, n, dd, (0, 0, 1) if dd == p.z - 0.975 else ((0, 0, -1) if dd == 1.065 - p.z else (s * (-1 if abs(p.x) > 0.07 else 1), 0, 0)), 0.0025, 0.7)
        return c
    ch = torso(uso(col, suciedad((-0.09, 0.08, 0.99), 0.06, "#4a3424", 0.5, 5.0)), 0.148, 0.098, 0.88, cuello=0.016, amp=0.004, tris=2800, sem=5.0, busto=0.9, cintura=0.9, canesu=0)
    def cbr(p, n):
        if p.x < 0: return (*hexc("#d8d4c8" if (int((p.z + p.y * 0.3) * 90) % 2) else "#c4bfb2"), "tela") if p.z < 0.815 else (*hexc(PIEL), "piel")   # venda
        return (*hexc(PIEL), "piel") if p.z > 0.975 else (raya(D, p.z - 0.972, 0.003, hilo=False) if p.z > 0.96 else (O if abs(p.z - 0.9) < 0.006 else D))
    mangas(cbr, r=(0.044, 0.04, 0.035), hombro=0.05, amp=0.002, tris=760)
    tt = arbol([ch]); tm = arbol(partes("manga")); tp = arbol([pan])
    RO.cremallera(tt, 0.0, 0.905, 1.3, r_torso, cinta="#1f2226", diente="#2c3036", tirador=O2)   # cierre de dientes de resina oscura, tirador naranja
    franja(tp, O, 0.41, 0.74, ancho=0.05); tobilleras(tp, 0.21); cintas(tm, [0.79])
    f = F(10)
    for s in (-1, 1):
        q = toca(tt, (s * 0.078, 0, 1.13), (0, 1, 0)); f.cap((s * 0.078, q.y + 0.012, 1.085), (s * 0.078, q.y + 0.008, 1.16), 0.021, 0.019).cil((s * 0.078, q.y + 0.008, 1.175), (s * 0.078, q.y + 0.008, 1.195), 0.009)
    duro("botellas", f, lambda p, n: O2 if p.z > 1.172 else ("#3a3f45" if p.z < 1.115 else "#c9d4d2"), r_torso, liso=True, mat="plastico")
    duro("cinto", banda(tt, (0, 0, 0.9), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.028, 0.006, n=36), "#1c1f23", r_torso)
    reflejo_espalda(tt, 1.21, a=55)
    correa_cruzada(tt, (-0.11, 0, 1.262), (0.16, 0, 0.94), "#3a3f45", 0.03)
    emblema(tt, (0, 0, 1.0), (0, -1, 0), 0.07, BLANCO, (O, [(0.2, 0.7, 0.5), (0.2, 0.7, -0.5)]))
    # espalda: mochila chica de hidratación, carcaj con flechas y arco compuesto (hueso propio: pasa a la mano al usarlo)
    f = F(); f.caja((0, -0.14, 1.1), (0.2, 0.075, 0.24), 0.035)
    def cmo(p, n):
        c = "#3a3f45"
        if p.y < -0.15:
            if abs(p.z - 1.0) < 0.014 and abs(p.x) < 0.08: return (*hexc(REFLEJO), "reflejo")
            if abs(p.x) < 0.078 and 1.04 < p.z < 1.17:   # dorsal de carrera: rectángulo claro con el número 07
                for cx, segs in ((-0.03, "abcdef"), (0.03, "abc")):
                    u, v = p.x - cx, p.z - 1.105
                    for q in segs:
                        if q in "adg" and abs(v - {"a": 0.034, "d": -0.034, "g": 0.0}[q]) < 0.0055 and abs(u) < 0.0205: return "#22252a"
                        if q in "bcef" and abs(u - (0.015 if q in "bc" else -0.015)) < 0.0055 and (0 <= v < 0.034 if q in "bf" else -0.034 < v < 0): return "#22252a"
                return pespunte("#e9e6dc", min(0.078 - abs(p.x), p.z - 1.04, 1.17 - p.z), p.x + p.z, 0.006, "#b9521d")
            c = raya(c, min(0.085 - abs(p.x), p.z - 0.995, 1.21 - p.z) - 0.006, 0.0016)
        return c
    blando("mochila", f, cmo, r_fijo("pack"), tris=300, voxel=0.006, suav=3, pliegue=pliegues(0.003, 20, 14, 2))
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
    pan = pantalon(uso(G, remiendo("f", -0.088, 0.64, 0.036, 0.045, "#5d6570", -0.12), suciedad((0.09, 0.06, 0.6), 0.065, "#26221c", 0.65, 9.0)), r=1.07, sem=3.0, tris=2600)
    botas("#2e2b28", "#191817", cana=0.2, puntera="#3d3934")
    rodilleras(G2); tp = arbol([pan])
    for s in (-1, 1): RO.bolsillo(tp, (s * (LX + 0.02), -0.004, 0.61), (s, 0, 0), r_piernas, 0.088, 0.115, 0.017, G2, nombre="bolsilloCarga", broche="#6d7378", pega=0.5)   # bolsillos de carga con fuelle y solapa
    ch = torso(uso(lambda p, n: M2 if p.z > 1.268 else M, suciedad((0.07, 0.11, 1.0), 0.07, "#3a3022", 0.65, 6.0), suciedad((-0.1, 0.09, 1.17), 0.035, "#3a3022", 0.5, 7.0)), 0.178, 0.12, 0.855, cuello=0.024, tris=3000, sem=6.0, pecho=0.6)
    mangas(uso(M, suciedad((-AX, 0.04, 0.87), 0.06, "#3a3022", 0.6, 8.0), suciedad((AX, -0.03, 1.0), 0.04, "#6a5a2a", 0.5, 15.0)), r=(0.057, 0.054, 0.047), hombro=0.06, sem=4.0, puno=0.009)
    tt = arbol([ch]); tm = arbol(partes("manga"))
    for s in (-1, 1): RO.bolsillo(tt, (s * 0.108, 0, 1.1), (s * 0.2, 1, 0), r_torso, 0.076, 0.086, 0.011, M, M2, nombre="bolsilloPecho", broche="#8f8a70", pega=0.6)   # bolsillos del pecho con solapa y broche
    RO.cremallera(tt, 0.0, 0.905, 1.285, r_torso, cinta=mezcla(M2, "#000000", 0.45), diente="#b9b7a8")
    cinturon(tt, 0.875, CUERO2, 0.046)
    reflejo_espalda(tt, 1.2, 0.034, 70); reflejo_espalda(tt, 0.965, 0.038, 180); tobilleras(arbol([pan]), 0.3, ancho=0.034)
    cintas(tm, [1.06, 0.8]); tirantes(tt, G2, 0.05, 0.026)
    # cinturón de herramientas: bolsas de cuero, martillo colgando
    for i, (x, y, w) in enumerate(((0.125, 0.075, 0.07), (-0.115, 0.08, 0.06), (0.16, -0.06, 0.06), (0.045, 0.118, 0.05))):   # bolsas de cuero con solapa, pespunte y broche
        RO.bolsillo(tp, (x * 0.6, 0, 0.812), (x, y, 0), r_fijo("hips"), w, 0.092, 0.034, CUERO, CUERO2, nombre="bolsa", broche="#b08a3c", fuelle=False, mat="cuero", solapa=0.42, pega=0.35)
    f = F(8); f.cil((0.176, 0.02, 0.84), (0.182, 0.03, 0.62), 0.011).caja((0.176, 0.02, 0.85), (0.032, 0.09, 0.034), 0.006)
    duro("martillo", f, lambda p, n: METAL if p.z > 0.825 else "#7a5a3a", r_fijo("hips"))
    # casco con visera, foco de luz blanca, antiparras y pañuelo
    f = F().torno([(0.105, -0.012), (0.112, 0.0), (0.108, 0.05), (0.09, 0.094), (0.055, 0.118), (0, 0.126)], (0, 0.0, 1.495), 20, (1, 1.2))
    f.caja((0, 0.118, 1.5), (0.17, 0.085, 0.012), 0.005, RX(-0.12))
    f.tubo([(0, -0.128, 1.548), (0, -0.108, 1.588), (0, -0.066, 1.612), (0, 0, 1.621), (0, 0.066, 1.612), (0, 0.108, 1.588), (0, 0.126, 1.55)], [0.008, 0.012, 0.013, 0.013, 0.013, 0.012, 0.008])   # nervio que sigue la copa
    duro("casco", f, M, r_fijo("head"))
    duro("cascoAro", F().toro((0, 0, 1.492), 0.111, 0.007, None, (1, 1.2, 1), n=20, m=4), M2, r_fijo("head"), liso=True)
    f = F(10); f.caja((0, 0.118, 1.555), (0.058, 0.034, 0.046), 0.01).cil((0, 0.13, 1.555), (0, 0.146, 1.555), 0.024)
    duro("foco", f, G2, r_fijo("head")); duro("focoLuz", F(10).esf((0, 0.147, 1.555), (0.02, 0.005, 0.02)), LUZ, r_fijo("head"), liso=True)
    GAF.gafas("ingeniero")
    f = F(); f.esf((0, 0.044, 1.42), (0.078, 0.064, 0.054)).esf((0, 0.052, 1.375), (0.052, 0.036, 0.044)).toro((0, -0.006, 1.36), 0.066, 0.012, None, (1, 1.12, 1.6))
    blando("panuelo", f, "#6a5a48", r_fijo("head"), tris=420, voxel=0.005, suav=4, pliegue=pliegues(0.004, 45, 14, 3))
    # cajón de herramientas a la espalda, lona enrollada y antena
    f = F(); f.caja((0, -0.2, 1.06), (0.31, 0.16, 0.36), 0.03, seg=2); duro("cajon", f, G, r_fijo("pack"))
    f = F(); f.caja((0, -0.2, 1.205), (0.325, 0.172, 0.032), 0.01).caja((0, -0.2, 0.915), (0.325, 0.172, 0.032), 0.01); duro("cajonBorde", f, lambda p, n: "#26282b" if int((p.x + p.z * 0.9 + (0.2 if p.y > -0.2 else 0)) * 34) % 2 else M, r_fijo("pack"))
    f = F(); f.caja((0, -0.284, 1.06), (0.25, 0.014, 0.24), 0.006).caja((-0.172, -0.2, 1.03), (0.03, 0.07, 0.2), 0.01)
    for x in (-0.1, 0.1): f.caja((x, -0.284, 1.2), (0.03, 0.02, 0.05), 0.005)
    def ctp(p, n):
        if p.y < -0.288 and abs(p.x) < 0.13:
            for (rx, rz) in ((0.108, 1.165), (0.108, 0.955), (0.0, 1.165), (0.0, 0.955)):
                if math.hypot(abs(p.x) - rx, p.z - rz) < 0.0065: return (*hexc(METAL), "metal")           # remaches
            return raya(G2, min(0.125 - abs(p.x), 0.12 - abs(p.z - 1.06)) - 0.012, 0.002)
        return G2
    duro("cajonTapa", f, ctp, r_fijo("pack"))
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
    cabeza("#d7a583", None, ojos=False, cejas="#4a2c1c", fem=True, iris="#4f6a4a", corte=lambda p: ss(1.522, 1.54, p.z - 0.25 * abs(p.x - 0.012)))
    GAF.gafas("medica")
    manos("#8fb7d6", mat="goma")
    pan = pantalon(uso("#3b5a4c", suciedad((-LX, 0.03, 0.33), 0.07, "#2a2a22", 0.6, 12.0), suciedad((LX, 0.04, 0.62), 0.04, "#5a3a30", 0.5, 16.0)), r=0.95, sem=5.0, tris=2500)
    botas("#e2e0d6", "#8f8d84", cana=0.19, cordones=True)
    rodilleras("#55625b", "#6f7d75")
    ch = torso(V1, 0.15, 0.1, 0.87, cuello=None, amp=0.005, tris=1500, sem=7.0, busto=0.8, cintura=0.92)
    def cm(p, n):
        if p.x < 0 and 0.985 < p.z < 1.05:
            if p.x < -AX and (abs(p.z - 1.0175) < 0.006 and abs(p.y) < 0.02 or abs(p.y) < 0.006 and abs(p.z - 1.0175) < 0.02): return V1
            return raya(P, min(p.z - 0.985, 1.05 - p.z) - 0.004, 0.0015, hilo=False)
        return V1
    mangas(cm, r=(0.05, 0.046, 0.04), hombro=0.055, sem=6.0, puno=0.007)
    tt = arbol([ch]); tm = arbol(partes("manga"))
    cinturon(tt, 0.885, P2, 0.034, METAL)
    cintas(tm, [0.8], REFLEJO); tobilleras(arbol([pan]), 0.27)
    # capa corta clara (poncho) con capucha puesta
    def cpon(p, n):
        c = P; s = 1 if p.x > 0 else -1; arrugas(n, p, 0.35, fz=26.0, fxy=38.0, amp=0.001, sem=3.0)
        c = costura(c, n, p.z - 1.008, (0, 0, 1), math.atan2(p.x, p.y) * 0.2, 0.002, lados=(1,))          # dobladillo
        if p.y > 0.02:                                                                                      # tapeta del frente con broches
            c = canto(c, n, 0.017 - abs(p.x), (-s, 0, 0), 0.003, 0.8); c = puntadas(c, n, abs(p.x) - 0.011, (s, 0, 0), p.z)
        if p.z > 1.2: c = costura(c, n, abs(p.x) - 0.105 - (1.285 - p.z) * 0.55, (s, 0, 0.55), p.z, 0.002, lados=(-1,))   # costura del hombro (raglán)
        return c
    f = F(); f.falda(0.985, 1.285, (0.244, 0.186), (0.08, 0.075), 0, 2 * PI, 0.015, (9, 0.003, 0.016), cy=-0.006, perfil=0.33, irreg=0.007)
    f.toro((0, -0.008, 1.285), 0.07, 0.024, RX(-0.2), (1, 1.1, 1.3))
    poncho = blando("poncho", f, uso(cpon, suciedad((0.1, 0.13, 1.04), 0.05, "#8a5a48", 0.45, 10.0), suciedad((-0.05, -0.16, 1.03), 0.075, "#77756c", 0.5, 11.0), remiendo("f", -0.11, 1.09, 0.032, 0.028, "#a9bfae", 0.1)), r_poncho, tris=2500, voxel=0.0048, suav=3, pliegue=pliegues(0.0045, 16, 11, 3, giro=0.2))
    f = F(); f.esf((0, -0.03, 1.5), (0.099, 0.1, 0.116)).esf((0, -0.05, 1.37), (0.088, 0.075, 0.075)).toro((0, 0.045, 1.478), 0.094, 0.015, RX(PI / 2 - 0.18), (1, 1.18, 1))
    f.esf((0, -0.1, 1.44), (0.05, 0.05, 0.07))
    blando("capucha", f, lambda p, n: P2 if (p.y > 0.03 and abs(p.z - 1.48) < 0.13) else P, r_fijo("head"), tris=900, voxel=0.005, suav=4, pliegue=pliegues(0.004, 22, 12, 8))
    tp = arbol([poncho])
    RO.botones(tp, [(0, 0, z) for z in (1.215, 1.13, 1.045)], r_poncho, r=0.008, color="#cfd3cf", mat="plastico", nombre="broche")
    emblema(tp, (0, 0, 1.1), (0, -1, 0.2), 0.16, P, (V1, CRUZ), r_poncho, "rect")                      # cruz verde en la espalda
    emblema(tp, (0.085, 0, 1.1), (0, 1, 0.2), 0.07, P, (V1, CRUZ), r_poncho, "rect")                   # y en el pecho
    # mascarilla con válvula
    f = F(); f.esf((0, 0.07, 1.42), (0.062, 0.05, 0.052)).esf((0, 0.1, 1.415), (0.034, 0.026, 0.032))
    blando("mascarilla", f, "#e9ecea", r_fijo("head"), tris=300, voxel=0.005, suav=3)
    duro("valvula", F(8).cil((0, 0.118, 1.412), (0, 0.136, 1.41), 0.017, 0.015), P2, r_fijo("head"))
    duro("elastico", F().toro((0, -0.004, 1.435), 0.086, 0.005, RX(0.1), (1, 1.12, 1), n=18, m=4), BLANCO, r_fijo("head"), liso=True)
    # mochila blanda con cruz, camilla enrollada arriba y botella de oxígeno con manguera a la mascarilla
    f = F(); f.caja((0, -0.2, 0.97), (0.25, 0.125, 0.27), 0.05).esf((0, -0.245, 0.93), (0.09, 0.03, 0.07))
    def cmoch(p, n):
        c = V2
        if p.y < -0.22:
            d = abs(math.hypot(p.x, max(0.0, p.z - 1.02)) - 0.074) if p.z > 0.95 else 9
            if d < 0.0045: return (*hexc("#aab0b3" if math.sin((p.z + abs(p.x)) * 1000) > -0.2 else "#3a3d42"), "metal")   # cierre en arco
            c = raya(c, min(0.07 - abs(p.x), p.z - 0.86, 0.935 - p.z), 0.002) if p.z < 0.945 else c                         # bolsillo de abajo
        return c
    moch = blando("mochila", f, cmoch, r_fijo("pack"), tris=480, voxel=0.006, suav=4, pliegue=pliegues(0.004, 18, 12, 4))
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


def manchas(base, S, sem=0.0, dens=0.3, zmax=9.0, zmin=-1.0, esc=17.0):
    """manchas de pintura: esc baja = manchones grandes que se leen de lejos"""
    def c(p, n):
        if zmin < p.z < zmax and noise.noise(p * esc + Vector((sem, 1.7, 0))) > dens:
            return S[min(len(S) - 1, int((noise.noise(p * 2.7 + Vector((0, sem, 4.2))) * 0.9 + 0.5) * len(S)))]
        return base(p, n) if callable(base) else base
    return c


def brochazo(p, col):
    """pasada de rodillo clara en diagonal sobre el abrigo oscuro (pecho y espalda): se lee de lejos sin depender del color"""
    d = abs((p.z - 0.98) - 1.15 * p.x * (1 if p.y > 0 else -1)) + 0.022 * noise.noise(p * 28.0)
    if d < 0.05 and 0.6 < p.z < 1.26 and noise.noise(Vector((p.x * 30, p.y * 30, p.z * 160))) > -0.4: return mezcla(col, "#e2e0d6", 0.92)
    return None


def grafitera():
    M, M2, D, D2 = "#c2358f", "#9a2670", "#4b4e58", "#34373d"; S = ["#c2358f", "#e2e0d6", "#3aa6a0", "#e0b23a"]
    cabeza("#a87656", "#1e1a22", ojos=False, fem=True, iris="#6a4a2a", ceno=0.5, melena_kw=dict(vol=0.3, grosor=0.008, largo=2.2, nuca=-0.75, lados=-0.35))
    GAF.gafas("grafitera")
    manos(manchas("#22252a", S, 9.0, 0.25), mat="tela")
    pan = pantalon("#2f3237", r=0.93, sem=6.0, gluteo=0.8, tris=2200)
    botas(manchas(M, S, 11.0, 0.42), "#e2e0d6", cana=0.17, puntera="#e2e0d6")
    # abrigo oscuro largo con capucha caída y manchas de pintura
    def ext(f):
        for a0, a1, fa in ((18, 175.5, 1.0), (184.5, 342, 3.0)): f.falda(0.45, 0.9, (0.202, 0.175), (0.156, 0.116), math.radians(a0), math.radians(a1), 0.015, (5, 0.003, 0.03), cy=-0.008, n=40, fase=fa)
    ab = torso(uso(manchas(manchas(lambda p, n: D2 if p.z < 0.475 else D, S, 3.0, 0.33, zmax=0.86), S, 21.0, 0.3, esc=6.5), rotura("f", (0.14, 0.47), (0.122, 0.57), 0.012, "#15161a"), remiendo("b", 0.07, 0.7, 0.045, 0.04, "#5d6068", -0.2), brochazo), 0.156, 0.106, 0.86, capucha=True, extra=ext, tris=4200, sem=8.0, regla=r_abrigo, nombre="abrigo", ruedo=0, busto=0.7)
    mangas(uso(manchas(manchas(D, S, 5.0, 0.38), S, 21.0, 0.3, esc=6.5), remiendo("l", 0.0, 1.04, 0.032, 0.02, "#8d9094", 0.15, hilo=None, mat="plastico")), r=(0.047, 0.047, 0.042), sem=8.0, puno=0.008, hombro=0.041, costura=False)
    ta = arbol([ab])
    RO.cremallera(ta, 0.0, 0.915, 1.275, r_torso, cinta="#202226", diente="#8d9094", tirador=M)
    for s in (-1, 1): RO.bolsillo(ta, (s * 0.1, 0.02, 0.745), (s * 0.5, 1, 0), r_abrigo, 0.085, 0.1, 0.012, D2, "#2a2c31", nombre="bolsilloAbrigo", broche="#8d9094", pega=0.6)
    cinturon(ta, 0.895, D2, 0.034, METAL2)
    reflejo_espalda(ta, 0.95, 0.02, 60)
    # gorro con vuelta y pompón, mechón, respirador de dos discos rosados
    f = F().torno([(0, -0.01), (0.094, -0.01), (0.1, 0.0), (0.099, 0.04), (0.084, 0.085), (0.048, 0.11), (0, 0.117)], (0, -0.006, 1.5), 18, (1, 1.17), RX(-0.1))
    blando("gorro", f, M, r_fijo("head"), tris=420, voxel=0.005, suav=2, pliegue=lambda p: 0.0025 * math.sin(math.atan2(p.y, p.x) * 26))
    duro("gorroVuelta", F().toro((0, -0.004, 1.512), 0.099, 0.017, RX(-0.1), (1, 1.17, 1.5), n=22, m=6), M2, r_fijo("head"), liso=True)
    f = F(); f.esf((0, -0.03, 1.635), 0.036); blando("pompon", f, "#e2e0d6", r_fijo("hair"), tris=160, voxel=0.005, suav=1, pliegue=pliegues(0.006, 90, 90, 1))
    f = F(); f.tubo([(-0.082, 0.02, 1.47), (-0.092, 0.05, 1.4), (-0.085, 0.06, 1.33)], [0.024, 0.02, 0.01]); blando("mechon", f, "#1e1a22", r_fijo("head"), tris=160, voxel=0.005, suav=2, mat="pelo")
    mascara(D2, "#e58ac0", 0.034)
    # tanque de pintura a la espalda con manguera, correas, y latas en el cinturón
    f = F().torno([(0, 0), (0.05, 0.006), (0.08, 0.035), (0.082, 0.07), (0.082, 0.27), (0.07, 0.31), (0.035, 0.335), (0.02, 0.34), (0.02, 0.385), (0.026, 0.39), (0.026, 0.4), (0, 0.402)], (0, -0.2, 0.9), 16)
    def ct(p, n):
        a = math.atan2(p.x, -(p.y + 0.2))
        if p.z < 1.215 and math.sin(a * 11 + 1.0) > 0.25 and p.z > 1.2 - 0.13 * max(0.0, noise.noise(Vector((int(a * 11 / PI + 40) * 1.7, 2.0, 0.0))) + 0.35): return (*hexc(S[int(a * 11 / PI + 40) % 4]), "plastico")
        return ct0(p, n)
    def ct0(p, n): return M if abs(p.z - 1.1) < 0.013 else ("#e2e0d6" if abs(p.z - 1.0) < 0.009 else (M2 if p.z > 1.285 else (METAL2 if p.z < 0.935 else METAL)))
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
    Fc, F2, D, D2, K = "#dc3d9f", "#9c2873", "#2c2f35", "#1f2226", "#e2ded2"
    cabeza("#8f5f44", "#16131a", ojos=False, cejas="#120f14", fem=True, iris="#3a2a1c", melena_kw=dict(frente=0.75, lados=0.05, nuca=-0.3, grosor=0.011))
    GAF.gafas("cantante")
    manos(D2, mat="tela")
    pan = pantalon(uso(D, rotura("f", (-LX - 0.028, 0.452), (-LX + 0.03, 0.446), 0.009, "#8f5f44"), suciedad((LX, 0.04, 0.56), 0.05, "#4a4d55", 0.5, 17.0)), r=0.96, sem=7.0, tris=2400, largo=0.3)   # rodilla rota: se ve la piel
    botas("#2a2c30", K, cana=0.37, borde=K)
    franja(arbol([pan]), K, 0.4, 0.74)
    # chaqueta corta acolchada (gajos horizontales), cuello, puños y cintura acanalados
    gajo = lambda p: (0.0075 * (abs(math.sin((p.z - 0.9) * 26)) ** 0.6 - 0.5) + 0.0018 * noise.noise(Vector((p.x * 40, p.y * 40, p.z * 12)))) * ss(0.9, 0.93, p.z) * ss(1.27, 1.24, p.z) + 0.0015 * math.sin(math.atan2(p.y, p.x) * 30) * (ss(0.925, 0.9, p.z) + ss(1.25, 1.27, p.z))
    ch = torso(uso(lambda p, n: F2 if (p.z < 0.915 or p.z > 1.262) else (*hexc(K if p.z > 1.168 else Fc), "nailon"),   # canesú claro: arriba claro, medio rosado, piernas oscuras
                suciedad((-0.08, 0.11, 0.99), 0.055, "#6a2a52", 0.55, 13.0)), 0.163, 0.112, 0.89, cuello=0.026, tris=3000, plg=gajo, ruedo=0, costuras=False, pecho=0)
    gm = lambda p: (0.0065 * (abs(math.sin((p.z - 0.9) * 26)) ** 0.6 - 0.5) + 0.0018 * noise.noise(Vector((p.x * 40, p.y * 40, p.z * 12)))) * ss(0.775, 0.8, p.z)
    mangas(uso(lambda p, n: F2 if p.z < 0.782 else (K if (abs(p.x) > AX and 0.006 < abs(p.y) < 0.022 and p.z < 1.19) else (*hexc(K if p.z > 1.13 else Fc), "nailon")), remiendo("r", -0.004, 1.085, 0.036, 0.016, "#8d9094", 0.3, hilo=None, mat="plastico"), remiendo("r", 0.002, 1.08, 0.036, 0.016, "#84878b", -0.45, hilo=None, mat="plastico")), r=(0.052, 0.053, 0.046), hombro=0.046, plg=gm, tris=820, muneca=0.9)
    tt = arbol([ch])
    RO.cremallera(tt, 0.0, 0.925, 1.3, r_torso, cinta=D2, diente="#aeb3b7", tirador=K, sep=0.008)
    # pelo alto recogido y audífonos grandes
    f = F(); f.esf((0, -0.03, 1.63), (0.062, 0.062, 0.058)).esf((0, -0.03, 1.59), (0.04, 0.04, 0.03)); blando("mono", f, "#16131a", r_fijo("hair"), tris=300, voxel=0.004, suav=2, pliegue=lambda p: 0.004 * math.sin(math.atan2(p.x, p.y + 0.03) * 8 + p.z * 60), mat="pelo")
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
    # máscara de escenario: concha rígida con hocico corto, rejilla de micrófono al frente, ribete rosado y dos correas
    f = F(); f.esf((0, 0.066, 1.426), (0.066, 0.054, 0.052)).caja((0, 0.106, 1.412), (0.074, 0.034, 0.054), 0.014).cap((0, 0.094, 1.464), (0, 0.108, 1.43), 0.019, 0.026)
    for s in (-1, 1): f.caja((s * 0.05, 0.085, 1.408), (0.02, 0.03, 0.04), 0.008, Euler((0, 0, -s * 0.5)))   # mejillas en facetas
    def cmas(p, n):
        if p.y > 0.112 and abs(p.x) < 0.029 and abs(p.z - 1.412) < 0.02:                                  # malla de la rejilla
            return (*hexc("#15171a" if (math.sin(p.x * 1250) * math.sin(p.z * 1250) > 0.1) else "#a4a9ad"), "metal")
        if p.y > 0.1 and abs(p.x) < 0.0335 and abs(p.z - 1.412) < 0.0245: return (*hexc(Fc), "plastico")    # marco rosado
        if abs(abs(p.x) - 0.047) < 0.0022 and p.y > 0.07: return hexc("#0c0d0f")                           # junta entre la concha y las mejillas
        c = raya(D2, p.z - 1.444 + abs(p.x) * 0.12, 0.0016, hilo=False)
        return (*hexc(c) [:3], "plastico")
    blando("mascara", f, cmas, r_fijo("head"), tris=620, voxel=0.0036, suav=2, prio=1.6)
    f = F(6)
    for dz in (-0.012, 0.0, 0.012): f.caja((0, 0.1245, 1.412 + dz), (0.056, 0.005, 0.0045), 0.0015)
    for s in (-1, 1): f.cil((s * 0.058, 0.076, 1.4), (s * 0.058, 0.09, 1.396), 0.0075)                    # botones de las correas
    duro("rejilla", f, METAL, r_fijo("head"))
    f = F(); f.toro((0, -0.004, 1.438), 0.0865, 0.0055, RX(0.2), (1, 1.15, 1.3), n=20, m=4).toro((0, -0.004, 1.404), 0.083, 0.0055, RX(-0.12), (1, 1.15, 1.3), n=20, m=4)
    duro("elastico", f, K, r_fijo("head"), liso=True)
    # parlante a la espalda: caja ancha con dos conos, asa y luz blanca
    y = -0.215
    duro("parlante", F().caja((0, y, 1.07), (0.42, 0.16, 0.42), 0.035, seg=3), D, r_fijo("pack"))
    f = F(); f.caja((0, y - 0.078, 1.07), (0.37, 0.012, 0.37), 0.005); duro("parlanteFrente", f, lambda p, n: D2 if (int(p.x * 260 + 100) + int(p.z * 260)) % 2 else "#2e3238", r_fijo("pack"), mat="tela")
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
        r = 0.02 * noise.noise(p * 38)
        t = ss(0.44, 0.475, p.z + r) * ss(0.3, 0.24, p.y + r)                                         # manto oscuro del lomo, con borde de pelo
        c = mezcla(P, P2, t)
        return mezcla(c, P3, ss(0.385, 0.35, p.z + r) * ss(0.1, 0.15, p.y + r))                       # pecho claro
    f = F(); f.esf((0, 0, 0.43), (0.118, 0.33, 0.115)).esf((0, 0.19, 0.415), (0.116, 0.15, 0.135)).esf((0, -0.2, 0.43), (0.112, 0.13, 0.115))
    f.cap((0, 0.25, 0.47), (0, 0.365, 0.53), 0.08, 0.066)
    for s in (-1, 1): f.esf((s * 0.07, -0.19, 0.4), (0.062, 0.11, 0.105)).esf((s * 0.075, 0.17, 0.4), (0.055, 0.08, 0.1))
    cuerpo = blando("cuerpo", f, manto, r_cuerpo, mat="pelaje", tris=1500, voxel=0.007, suav=5, pliegue=pelo)
    f = F(); f.esf((0, 0.4, 0.52), (0.082, 0.092, 0.082)).cap((0, 0.46, 0.5), (0, 0.565, 0.488), 0.046, 0.033).esf((0, 0.43, 0.555), (0.07, 0.06, 0.05))
    for s in (-1, 1): f.tubo([(s * 0.052, 0.375, 0.575), (s * 0.058, 0.372, 0.64), (s * 0.06, 0.37, 0.69)], [0.03, 0.02, 0.006])
    def cara(p, n): return P3 if (p.y > 0.47 and p.z < 0.5) else (P2 if (p.z > 0.56 or (p.y > 0.47)) else P)
    blando("cabeza", f, cara, r_fijo("head"), mat="pelaje", tris=800, voxel=0.005, suav=4, pliegue=pliegues(0.003, 70, 50, 5.0))
    f = F(8); f.esf((0, 0.582, 0.492), (0.018, 0.014, 0.014))
    for s in (-1, 1): f.esf((s * 0.04, 0.475, 0.535), (0.011, 0.008, 0.01))
    duro("ojos", f, "#15171a", r_fijo("head"), liso=True)
    f = F(); f.tubo([(0, -0.27, 0.468), (0, -0.39, 0.57), (0, -0.49, 0.655)], [0.034, 0.032, 0.012])
    blando("cola", f, lambda p, n: P2 if p.y < -0.4 else P, r_fijo("tail"), mat="pelaje", tris=260, voxel=0.006, suav=3, pliegue=pelo)
    for i, (x, y) in enumerate(PATAS):
        tras = y < 0; f = F()
        f.cap((x, y, 0.36), (x, y + (0.0 if not tras else -0.02), 0.156), 0.052 if tras else 0.044, 0.032).cap((x, y + (0.0 if not tras else -0.02), 0.156), (x, y, 0.04), 0.03, 0.026)
        f.esf((x, y + 0.014, 0.028), (0.035, 0.046, 0.027))
        def rp(p, i=i): return L.cadena(p.z, ["lo%d" % i, ("up%d" % i, 0.156, 0.035), ("body", 0.34, 0.05)])
        blando("pata%d" % i, f, lambda p, n: mezcla(P, P3, ss(0.19, 0.15, p.z + 0.02 * noise.noise(p * 40))), rp, mat="pelaje", tris=360, voxel=0.005, suav=3, pliegue=pliegues(0.004, 60, 45, i))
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


# ------------------------------------------------------------------ manos y mangas de la primera persona
def manos_fp(nombre, fn, sal):
    """modelos/m_<vocación>.glb: los mismos antebrazos y guantes del personaje (misma textura horneada) puestos en postura de agarre.
    La derecha abraza la empuñadura en el origen del arma; la izquierda queda 0,3 m a la izquierda (el juego la lleva al guardamano de cada arma).
    extras.izq = índice donde empiezan los triángulos de la mano izquierda."""
    import bmesh
    from mathutils import Matrix
    bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear(); L.TEXTURA = int(os.environ.get("CV_TEXTURA_MANOS", "1024"))
    L.HUESOS, L.ORDEN = HUESOS_PERSONA, list(HUESOS_PERSONA)
    fn()
    E = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))   # del juego (x, y arriba, z atrás) a Blender
    def pose(s):
        if s > 0:   # derecha: la misma toma del personaje (el origen del arma en AG_D); el antebrazo sale hacia atrás, algo abajo y a la derecha
            c = Vector(AG_D); M = Matrix.Identity(3); a = Vector((0, 0, 1)); b = Vector((0.045, -0.07, 0.26)); off = Vector((0, 0, 0))
        else:       # izquierda: el guardamano descansa en la palma (el punto de apoyo queda 0,3 m a la izquierda del origen), antebrazo hacia la izquierda, abajo y atrás
            c = Vector((AG_I[0] - AG_R, AG_I[1], AG_I[2])); M = Matrix(((0, 0, -1), (1, 0, 0), (0, -1, 0))); a = Vector((-1, 0, 0)); b = Vector((-0.72, -0.5, 0.48)); off = Vector((-0.3, 0, 0))
        R = a.rotation_difference(b.normalized()).to_matrix()
        return E @ Matrix.Translation(off) @ (R @ M).to_4x4() @ Matrix.Translation(-c)
    queda = []
    for pt in L.PARTES:
        if pt.regla is not r_brazo or not len(pt.bm.verts): continue
        s = 1 if sum(v.co.x for v in pt.bm.verts) > 0 else -1
        bmesh.ops.delete(pt.bm, geom=[v for v in pt.bm.verts if v.co.z > 0.985], context="VERTS")   # hasta el codo
        if not len(pt.bm.faces): continue
        T = pose(s); Ti = T.inverted()
        pt.bm.transform(T)
        if pt.alta: pt.alta.transform(T)
        if callable(pt.color): pt.color = (lambda p, n, c=pt.color, Ti=Ti: c(Ti @ p, n))   # el color se pinta con las medidas del personaje
        pt.regla = r_fijo("arma"); pt.lado = s; queda.append(pt)
    queda.sort(key=lambda q: -q.lado)
    L.PARTES[:] = queda; L.HUESOS, L.ORDEN = {"arma": (None, (0, 0, 0))}, ["arma"]
    L.terminar(os.path.join(sal, "m_" + nombre + ".glb"), extras={"izq": 3 * sum(len(q.bm.faces) for q in queda if q.lado > 0)}, mugre=0.0)


VOCACIONES = {"perro": perro, "atleta": atleta, "ingeniero": ingeniero, "medica": medica, "veterinario": veterinario, "grafitera": grafitera, "cantante": cantante}

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    cual = argv[0] if argv else "todas"; sal = os.path.abspath(argv[1] if len(argv) > 1 else "modelos"); fotos = os.path.abspath(argv[2]) if len(argv) > 2 else ""
    retratos = os.path.abspath(argv[3]) if len(argv) > 3 else ""   # img/retratos: el retrato del HUD sale del mismo modelo
    ROL = {"atleta": "athlete", "ingeniero": "engineer", "medica": "medic", "veterinario": "vet", "grafitera": "artist", "cantante": "singer"}
    if cual == "manos":   # personajes.py -- manos <carpeta .glb> [vocación]: manos y mangas de la primera persona
        for nombre, fn in VOCACIONES.items():
            if nombre != "perro" and (len(argv) < 3 or argv[2] == nombre): manos_fp(nombre, fn, sal)
        sys.exit(0)
    for nombre, fn in VOCACIONES.items():
        if cual not in ("todas", nombre): continue
        bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear(); L.TEXTURA = int(os.environ.get("CV_TEXTURA", "2048"))
        if nombre == "perro": L.HUESOS, L.ORDEN = HUESOS_PERRO, list(HUESOS_PERRO)
        else: L.HUESOS, L.ORDEN = HUESOS_PERSONA, list(HUESOS_PERSONA)
        L.SEM, L.LADO = {"veterinario": ((3, 1, 7), -0.8), "atleta": ((11, 5, 2), 0.6), "ingeniero": ((6, 14, 9), 0.5), "medica": ((1, 8, 15), -0.5), "grafitera": ((17, 3, 4), 0.7), "cantante": ((9, 12, 6), -0.6)}.get(nombre, ((3, 1, 7), 0.0))
        fn()
        if os.environ.get("CV_SOLO") == "cabeza" and nombre != "perro":   # prueba rápida de accesorios: solo lo que va en la cabeza (toda la textura para ella)
            L.PARTES[:] = [pt for pt in L.PARTES if set(pt.regla(Vector((0, 0, 1.5)))) <= {"head", "hair", "neck"}]
        if nombre != "perro":   # tamaño de la cabeza (y de todo lo que va en ella)
            piv = Vector((0, -0.005, 1.335))
            for pt in L.PARTES:
                if not set(pt.regla(Vector((0, 0, 1.5)))) <= {"head", "hair", "neck"}: continue
                if callable(pt.color):   # las funciones de color pintan con las medidas originales: se les devuelve el punto sin achicar
                    pt.color = (lambda p, n, c=pt.color: c(piv + (p - piv + Vector((0, 0, CUE))) / CAB if p.z > 1.345 else p, n))
                for bm in (pt.bm, pt.alta):
                    if bm is None: continue
                    for v in bm.verts:
                        t = ss(1.3, 1.36, v.co.z)
                        if t > 0: v.co = piv + (v.co - piv) * (1 + (CAB - 1) * t) - Vector((0, 0, CUE * t))
        datos = L.terminar(os.path.join(sal, "p_" + nombre + ".glb"), mugre=0.0 if nombre == "perro" else 0.45,
                            extras=None if nombre == "perro" else {"agarre": [round(c, 5) for c in AG_D], "agarreI": [round(c, 5) for c in AG_I], "agarreR": AG_R})
        if fotos or (retratos and nombre in ROL):
            L.foto(datos, os.path.join(fotos, "blender-" + nombre + ".png") if fotos else "", retrato=os.path.join(retratos, ROL[nombre] + ".jpg") if (retratos and nombre in ROL) else None)
