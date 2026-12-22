# Metrorunners · tools/blender/npc/gente.py — taller de la gente del lore: prendas, tocados, máscaras y equipo que se combinan por persona, con las piezas de personajes.py.
# Las personas (quién es cada una y qué lleva) están en runners.py, topos.py, comunidades.py y comunidades2.py. Afuera el aire está contaminado: todos llevan la cara tapada, sin neón y sin cliché.
# Uso (desde la raíz del repo): blender -b -P tools/blender/npc/gente.py -- <persona> <carpeta .glb> [lamina.png] [retrato.jpg]
#   deja p_<persona>.glb en modelos/trajes; luego: npm run trajes p_<persona>. En el juego: CONFIG.gente (js/config-gente.js)
import sys, os, math
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQ, os.path.dirname(AQ), os.path.join(os.path.dirname(AQ), "trajes")]
import refugio as RF
from refugio import *
from personaje_lib import r_abrigo, r_poncho
GENTE = {}   # nombre: (función, (semilla de las uñas de textura, lado), fuerza del cuerpo, textura)
REFLE = (*hexc(REFLEJO), "reflejo")


def persona(nombre, fuerza=0.8, tex=1024):
    def pone(fn): GENTE[nombre] = (fn, fuerza, tex); return fn
    return pone


def sucio(base, sem, color="#2c2822", k=0.6, *mas):
    """tela usada: tres manchas que cambian de lugar con cada persona"""
    s = lambda i: math.sin(sem * 12.9 + i * 4.7)
    return uso(base, suciedad((0.1 * s(1), 0.1, 1.0 + 0.09 * s(2)), 0.06, color, k, sem), suciedad((0.09 * s(3), -0.1, 1.08 + 0.08 * s(4)), 0.08, color, k * 0.8, sem + 3), *mas)


# ------------------------------------------------------------------ acabado: que se lea tela, cuero y metal usados, no plasticina
def pliegues(amp=0.005, fz=24, fxy=6, sem=0.0, giro=0.0, mascara=None, fino=0.35):
    """arrugas de tela de verdad: quiebres angostos en diagonal que nacen, se cruzan y mueren, con paños lisos entre medio (los de personaje_lib son rollos parejos)"""
    def f(p):
        v = Vector((p.x * 5 + sem, p.y * 5 - sem, p.z * 5)); a = giro + 1.1 * nz(v); x = p.x * math.cos(a) + p.z * math.sin(a); z = p.z * math.cos(a) - p.x * math.sin(a)
        q = Vector((x * fxy * 1.3 + sem, p.y * fxy * 1.3 + sem * 0.7, z * fz * 0.8)) + nvec(p * 9.0) * 0.35
        r = max(0.0, 1 - abs(nz(q)) * 3.0) ** 1.6; r2 = max(0.0, 1 - abs(nz(q * 1.9 + Vector((7.1, 3.3, 1.7)))) * 3.4) ** 2
        k = mascara(p) if mascara else 1.0; hay = ss(-0.22, 0.3, nz(v * 1.7 + Vector((2, 8, 4))) + 0.45 * (k - 0.75))   # dónde hay arrugas: siempre en los dobleces, a ratos en lo demás
        return amp * (0.5 * nz(v * 2.1) + hay * (1.0 * r + (0.3 + fino) * r2 - 0.35)) * min(1.25, 0.35 + 0.65 * k)
    return f


# material -> clase de trama que le pone el juego (js/juego/gente-trama.js), en el canal azul de la textura de material; lo que no está y no es metal va liso (5)
CLASE = {**dict.fromkeys(("tela", "pano", "tejido", "algodon", "lona", "nailon", "velcro", "elastico"), 0), **dict.fromkeys(("mezclilla", "gabardina"), 1), "lana": 2, "fieltro": 2, "cuero": 3, "piel": 4, "pelo": 6}
# rugosidad de lo usado: nada recién encerado
USADO = {"cuero": 0.68, "plastico": 0.6, "nailon": 0.82, "goma": 0.84, "metal": 0.42, "gabardina": 0.88, "nitrilo": 0.62, "silicona": 0.66, "pelo": 0.72, "piel": 0.78, "acetato": 0.42, "caucho": 0.84, "acero": 0.42, "laton": 0.45, "bronce": 0.48, "niquel": 0.42, "aluminio": 0.48}


def _usado(m, antes):
    tela = CLASE.get(m, 5) < 3
    def f(p, nh, base, k, rug, met, curv, ao):
        if antes: base, k, rug, met, nh = antes(p, nh, base, k, rug, met, curv, ao)
        g = nz(p * 13.0); h = nz(p * 55.0 + Vector((3, 1, 7))); w = ss(0.12, 0.5, curv) * (0.6 + 0.5 * h); hondo = ss(0.05, 0.45, -curv) + 0.6 * ss(0.75, 0.35, ao)
        if m == "piel": return mezcla(base, (0.55, 0.2, 0.15), 0.1 * max(0.0, g)), k * (1 + 0.05 * g + 0.05 * h), rug + 0.08 * h, met, nh + nvec(p * 420) * 0.03
        k *= 1 + 0.09 * g + 0.07 * h
        if tela: base = mezcla(base, (0.74, 0.72, 0.68), 0.26 * w)   # el roce destiñe los cantos y las crestas
        base = mezcla(base, (0.13, 0.115, 0.1), min(0.55, 0.4 * hondo)); rug = min(1.0, rug + 0.12 * hondo + 0.1 * abs(g))   # la mugre se junta en costuras y dobleces
        return base, k, rug, met, nh
    return f


def acabado():
    """se pone justo antes de hornear a una persona: no toca a las vocaciones ni a la gente de PM-01"""
    for m, r in USADO.items():
        if m in L.MATS: L.MATS[m] = (r, L.MATS[m][1])
    for m in L.MATS:
        if m not in ("luz", "lente", "vidrio", "ojo", "cristal", "reflejo"): L.MAT_FX[m] = _usado(m, L.MAT_FX.get(m))
    L.CLASE = {m: CLASE.get(m, 5) * 0.08 for m, v in L.MATS.items() if v[1] < 0.5}
    an = P.anillos; P.pliegues = pliegues
    P.anillos = lambda p, z, ancho, amp, fr=150.0, sem=0.0: 0.45 * an(p + nvec(p * 11.0) * 0.012, z, ancho, amp, fr * 0.8, sem)   # la tela apilada no va en rollos parejos


# ------------------------------------------------------------------ cabeza
RAPA = lambda p: 0.85 * ss(1.445, 1.462, p.z) * ss(0.045, 0.028, p.y) * ss(0.0835, 0.078, abs(p.x)) if p.y > -0.01 else 0.85 * ss(1.4, 1.425, p.z)   # pelo corto pintado: lo que asoma bajo un casco o un gorro


def respira(tipo, c="#2f3336", filtro="#4a4f54", eti="#c9a24a", correa="#2a2c30"):
    """máscaras: dos (dos cartuchos) · disco (discos planos) · uno (un filtro al frente) · tubo (cartuchos largos de demolición) · boca (sin filtro puesto)"""
    yg = dict(w=0.05, h=0.038, g=0.011, color=mezcla(c, "#ffffff", 0.08))
    if tipo in ("dos", "disco", "tubo"):
        q = {"dos": dict(R=0.029, L=0.026), "disco": dict(R=0.035, L=0.013, tipo="disco", estrias=0), "tubo": dict(R=0.026, L=0.042, tipo="prefiltro")}[tipo]
        return MASC.respirador(c, yg=yg, val=dict(R=0.0138, color=mezcla(c, "#ffffff", 0.12), lama="#1d1f22"), filtros=dict(color=filtro, fibra="#a8a292", etiqueta=eti, barra=mezcla(filtro, "#ffffff", 0.25), pos=(0.051, 0.098, 1.408), dir=(0.8, 0.56, -0.15), **q), correa=correa)
    tree, an, fr = MASC.respirador(c, yg=yg, correa=correa); a = Vector((0, fr + 0.001, 1.413)); M = MASC._marco(a, Vector((0, 1, -0.16)).normalized())
    if tipo == "uno":
        x, y = MASC.cartucho(0.034, 0.032, 0.014, 28, "rejilla"); MASC.monta("filtroU", x, y, M, MASC.color_cartucho(0.034, 0.032, filtro, barra=mezcla(filtro, "#ffffff", 0.25), etiqueta=eti, tipo="rejilla"), "plastico")
    else: duro("rosca", F(20).torno([(0.026, 0), (0.028, 0.004), (0.026, 0.012), (0.02, 0.012), (0.018, 0.004), (0, 0.003)], n=20, c=tuple(a), rot=M.to_euler()), lambda p, n: "#0e0f10" if math.hypot(p.x, p.z - a.z) < 0.019 else "#8d9399", r_fijo("head"), mat="plastico")


def panuelo_cara(color, sem=0.0):
    """pañuelo de tela amarrado sobre nariz y boca, con un filtro casero debajo que se nota"""
    f = F(); f.esf((0, 0.02, 1.405), (0.084, 0.088, 0.052)).esf((0, 0.085, 1.418), (0.036, 0.034, 0.034)).toro((0, -0.004, 1.352), 0.07, 0.02, RX(-0.1), (1, 1.12, 1.5)).esf((0, 0.07, 1.36), (0.045, 0.03, 0.035)).esf((0, -0.086, 1.42), (0.03, 0.02, 0.02))
    blando("panuelo", f, color, r_fijo("head"), tris=900, voxel=0.0042, suav=3, pliegue=pliegues(0.005, 40, 16, sem), mat="algodon", prio=1.4)


def antiparra(marco="#2a2d30", lente="#8a7a52", alto=0.0245, correa="#33373a", ancho=1.06, polvo=0.3, r=(0.0985, 0.117)):
    con = GAF.Contorno(ancho, alto, 1.476, n=4.0, caida=0.25, muesca=0.42, anar=0.2)
    GAF.monolente(con, marco, GAF.tinte(lente, 1.476, alto, polvo, ancho * 9), dl=0.0225, borde=0.007, vent=(0.14, 0.7, 0.1), tornillos=((-0.85, 1), (0.85, 1)))
    GAF.oreja("orejaG", con, 0.0225, marco, 1.09, largo=0.017, alto=0.02); GAF.correa("correaG", 1.22, 1.476, r[0], r[1], -0.012, 1.48, correa, ancho=0.021, d0=0.014)


def lentes(c="#3a332c", r=0.0205):
    f = F(5); [f.toro((s * 0.034, 0.101, 1.472), r, 0.0021, RX(PI / 2), n=18, m=4) for s in (-1, 1)]; f.tubo([(-0.013, 0.102, 1.475), (0, 0.106, 1.479), (0.013, 0.102, 1.475)], 0.002)
    for s in (-1, 1): f.tubo([(s * 0.055, 0.1, 1.474), (s * 0.08, 0.075, 1.477), (s * 0.0875, 0.005, 1.475)], 0.0019)
    duro("lentes", f, c, r_fijo("head"), liso=True, mat="plastico")


def gorro(c, vuelta=None, sem=0.0, alto=1.0):
    f = F().torno([(0, -0.01), (0.093, -0.01), (0.098, 0.0), (0.097, 0.035), (0.088, 0.075), (0.06, 0.102 * alto), (0.03, 0.112 * alto), (0, 0.114 * alto)], (0, -0.012, 1.512), 40, (1, 1.13), RX(0.06))
    blando("gorro", f, c, r_fijo("head"), tris=1100, voxel=0.0036, suav=2, pliegue=lambda p: 0.0022 * math.sin(math.atan2(p.y, p.x) * 34 + sem), mat="lana")
    duro("gorroV", F().toro((0, -0.012, 1.522), 0.0965, 0.0095, RX(0.06), (1, 1.13, 2.3), n=34, m=6), vuelta or mezcla(c, "#000000", 0.2), r_fijo("head"), liso=True, mat="lana")


def jockey(c, visera=None, atras=False, parche_=None):
    s = -1 if atras else 1
    f = F().torno([(0, -0.012), (0.092, -0.012), (0.095, 0.0), (0.094, 0.04), (0.08, 0.075), (0.045, 0.094), (0, 0.098)], (0, -0.012, 1.52), 36, (1, 1.13), RX(0.05))
    def col(p, n):
        a = math.atan2(p.x, p.y + 0.012); k = abs(((a / (PI / 3) + 0.5) % 1) - 0.5) * (PI / 3) * 0.09
        return costura(c, n, k, (math.cos(a), -math.sin(a), 0), p.z)   # seis gajos cosidos
    blando("jockey", f, col, r_fijo("head"), tris=900, voxel=0.0038, suav=2, mat="algodon"); duro("boton", F(10).esf((0, -0.016, 1.619), (0.008, 0.008, 0.005)), c, r_fijo("head"), liso=True)
    g = F().torno([(0.0, 0.0), (0.07, 0.0), (0.075, 0.003), (0.07, 0.006), (0, 0.006)], (0, s * 0.105 - 0.008, 1.511), 30, (1.05, 0.95), RX(-0.2 * s), deforma=lambda v: (v.x, v.y, v.z - 2.6 * v.x * v.x))
    duro("visera", g, visera or c, r_fijo("head"), mat="algodon")
    if parche_: duro("parcheJ", F(12).caja((0, 0.096, 1.556), (0.045, 0.006, 0.03), 0.003, RX(0.3)), parche_, r_fijo("head"))


def pescador(c, ala=None):
    f = F().torno([(0, -0.012), (0.092, -0.012), (0.12, -0.026), (0.142, -0.046), (0.144, -0.041), (0.122, -0.02), (0.096, -0.002), (0.09, 0.05), (0.078, 0.072), (0, 0.078)], (0, -0.012, 1.535), 36, (1, 1.1), RX(0.05))
    blando("sombrero", f, lambda p, n: costura(ala or c, n, math.hypot(p.x, p.y) - 0.128, (p.x, p.y, 0), math.atan2(p.x, p.y) * 0.12) if p.z < 1.522 else c, r_fijo("head"), tris=1300, voxel=0.0036, suav=2, pliegue=pliegues(0.003, 30, 9, 2), mat="algodon")


def capucha(c, borde=None, sem=8.0, amplia=1.0):
    borde = borde or mezcla(c, "#000000", 0.2); f = F(); k = amplia
    f.esf((0, -0.03, 1.5), (0.099 * k, 0.1 * k, 0.116)).esf((0, -0.05, 1.37), (0.086, 0.072, 0.07)).toro((0, 0.045, 1.478), 0.094, 0.013, RX(PI / 2 - 0.18), (k, 1.18, 1)).esf((0, -0.1, 1.44), (0.05, 0.05, 0.07)).toro((0, -0.014, 1.335), 0.072, 0.027, RX(-0.12), (1, 1.1, 1.45))
    for s in (-1, 1): f.esf((s * 0.087, 0.012, 1.45), (0.019, 0.058, 0.098)).esf((s * 0.055, 0.016, 1.553), (0.036, 0.052, 0.045))
    blando("capucha", f, lambda p, n: borde if (p.y > 0.05 and abs(p.z - 1.48) < 0.13) else (c(p, n) if callable(c) else c), r_fijo("head"), tris=1500, voxel=0.005, suav=4, pliegue=pliegues(0.004, 22, 12, sem), mat="algodon")


def casco(c, c2=None, foco=True, barbiquejo=True, vivo=None):
    """casco de obra: nervio al centro, alas, y linterna con elástico"""
    c2 = c2 or mezcla(c, "#000000", 0.25)
    f = F().torno([(0.106, -0.012), (0.112, 0.0), (0.1115, 0.028), (0.107, 0.056), (0.097, 0.083), (0.08, 0.106), (0.056, 0.123), (0.028, 0.132), (0, 0.135)], (0, -0.004, 1.5), 30, (1, 1.17))
    def ala(v):   # el borde se alarga adelante: la visera es parte del casco
        k = ss(0.02, 0.12, v.y) * ss(0.03, -0.002, v.z); return (v.x * (1 - 0.1 * k), v.y + 0.05 * k, v.z - 0.016 * k)
    f.torno([(0.1, -0.01), (0.118, -0.013), (0.119, -0.008), (0.1, -0.004)], (0, -0.004, 1.5), 32, (1, 1.17), deforma=ala)
    for x in (-0.034, 0, 0.034): f.loft([(x, 0.116 - abs(x) * 0.25, 1.563), (x, 0.076, 1.61 - abs(x) * 0.2), (x, 0, 1.6345 - abs(x) * 0.25), (x, -0.084, 1.61 - abs(x) * 0.2), (x, -0.124 + abs(x) * 0.25, 1.563)], (0.011, 0.012), 0.004, arriba=(1, 0, 0))
    def col(p, n):
        if vivo and abs(p.z - 1.522) < 0.007 and math.hypot(p.x, p.y) > 0.1: return REFLE
        r = noise.noise(p * 45); return mezcla(c, c2, 0.6 * ss(0.25, 0.5, r)) if p.y < 0.135 else c2
    duro("casco", f, col, r_fijo("head"), mat="plastico")
    if foco: frontal((0, 0.133, 1.543), 0.1105, 1.538)
    if barbiquejo:
        for s in (-1, 1): duro("barbiq", F(5).tubo([(s * 0.102, 0.01, 1.49), (s * 0.095, 0.02, 1.44), (s * 0.07, 0.035, 1.385), (s * 0.03, 0.05, 1.352)], 0.0034), "#23262a", r_fijo("head"), liso=True)


def frontal(c=(0, 0.108, 1.535), r=0.1, z=1.53, color="#2b2e31"):
    """linterna de cabeza: luz blanca, sin neón"""
    c = Vector(c); duro("elastico", F().toro((0, -0.006, z), r, 0.003, RX(0.05), (1, 1.15, 3.0), n=34, m=6), "#34383b", r_fijo("head"), liso=True)
    duro("foco", F(16).caja(tuple(c), (0.05, 0.026, 0.036), 0.007).cil(tuple(c + Vector((0, 0.008, 0))), tuple(c + Vector((0, 0.026, 0))), 0.019), color, r_fijo("head"), mat="plastico"); duro("focoLuz", F(14).esf(tuple(c + Vector((0, 0.026, 0))), (0.015, 0.004, 0.015)), LUZ, r_fijo("head"), liso=True)


def casco_bombero(c, escudo="#c9a24a", num=1, cubrenuca="#3a3530"):
    """casco de bombero: ala que cae atrás, cresta, escudo al frente y cubrenuca de tela"""
    f = F().torno([(0.104, -0.01), (0.128, -0.022), (0.146, -0.034), (0.148, -0.029), (0.13, -0.014), (0.113, 0.0), (0.109, 0.05), (0.09, 0.092), (0.055, 0.116), (0, 0.124)], (0, -0.008, 1.508), 40, (1, 1.16), deforma=lambda v: (v.x, v.y - (0.05 if v.y < -0.1 and v.z < 0 else 0) * min(1, (-v.y - 0.1) * 14), v.z - (0.018 if v.y < -0.1 and v.z < 0 else 0)))
    f.loft([(0, 0.1, 1.57), (0, 0.074, 1.612), (0, 0, 1.64), (0, -0.074, 1.62), (0, -0.115, 1.565)], [(0.012, 0.02), (0.016, 0.034), (0.017, 0.036), (0.016, 0.034), (0.012, 0.02)], 0.004, arriba=(1, 0, 0))
    def col(p, n):
        if abs(p.z - 1.523) < 0.006 and math.hypot(p.x, p.y / 1.16) > 0.1: return REFLE
        return mezcla(c, "#221d18", 0.55 * ss(0.15, 0.55, noise.noise(p * 30)))   # tizne
    duro("casco", f, col, r_fijo("head"), mat="plastico")
    duro("escudo", F(16).caja((0, 0.122, 1.57), (0.062, 0.008, 0.07), 0.004, RX(0.2)), lambda p, n: "#26282a" if abs(p.x) < 0.006 * num and abs(p.z - 1.572) < 0.017 and int((p.x + 0.05) / 0.006) % 2 else escudo, r_fijo("head"), mat="metal")
    f = F(); f.falda(1.33, 1.49, (0.125, 0.14), (0.1, 0.112), 1.25, 2 * PI - 1.25, 0.007, (9, 0.001, 0.006), cy=-0.012, perfil=0.8); blando("cubrenuca", f, cubrenuca, r_fijo("head"), tris=700, voxel=0.0042, suav=2, pliegue=pliegues(0.003, 25, 9, 1), mat="gabardina")


def trenza(c, lado=1, atras=False):
    f = F(10); s = lado; pts = [(0.0, -0.105, 1.44), (0.0, -0.135, 1.36), (0.004, -0.14, 1.28), (0.0, -0.145, 1.2), (0, -0.142, 1.13)] if atras else [(s * 0.05, -0.07, 1.42), (s * 0.085, -0.03, 1.36), (s * 0.1, 0.055, 1.29), (s * 0.098, 0.116, 1.21), (s * 0.094, 0.13, 1.13), (s * 0.09, 0.128, 1.07)]
    for i in range(17):
        k = i / 16 * (len(pts) - 1); a = min(int(k), len(pts) - 2); f.esf(tuple(Vector(pts[a]).lerp(Vector(pts[a + 1]), k - a) + Vector((0.006 * (-1) ** i, 0, 0))), (0.0165 - 0.0004 * i, 0.014, 0.017))
    blando("trenza", f, c, r_fijo("hair") if atras else r_torso, tris=700, voxel=0.0034, suav=1, mat="pelo", prio=1.2)


def cola(c, largo=1.0):
    f = F(); f.tubo([(0, -0.09, 1.52), (0, -0.135, 1.505), (0, -0.16, 1.45), (0.004, -0.156, 1.45 - 0.08 * largo), (0.007, -0.145, 1.45 - 0.15 * largo)], [0.026, 0.033, 0.031, 0.024, 0.01]); blando("cola", f, c, r_fijo("hair"), tris=320, voxel=0.004, suav=2, pliegue=lambda p: 0.004 * math.sin(math.atan2(p.x, p.y + 0.14) * 9), mat="pelo")


# ------------------------------------------------------------------ ropa
def acolchado(paso=26.0, amp=0.0085):
    return lambda p: (amp * (abs(math.sin((p.z - 0.9) * paso)) ** 0.6 - 0.5) + 0.002 * noise.noise(Vector((p.x * 40, p.y * 40, p.z * 12)))) * ss(0.885, 0.915, p.z) * ss(1.28, 1.24, p.z)


def piel_(c):   # el brazo va desnudo
    q = c(Vector((AX, 0.03, 0.85)), Vector((0, 1, 0))) if callable(c) else c; return isinstance(q, tuple) and q[-1] == "piel"


def chaqueta(c, c2=None, sem=1.0, w=0.168, fondo=0.112, cierre="cierre", mat=None, fem=False, puffer=False, cuello=0.024, mangas_=None, largo=0.0, capuchon=False, panza=1.0, mug="#2c2822", pinta=None, brazo=1.0, puno=0.009, abre=None, camisa=None, corta=0.0):
    """prenda de arriba completa. largo: m bajo la cadera (abrigo) · abre: ancho de la abertura al frente, con 'camisa' debajo · corta: altura hasta donde el brazo va desnudo o de otra tela (mangas_ = (tela, bajo))"""
    c2 = c2 or mezcla(c, "#000000", 0.22); kw = dict(mat=mat) if mat else {}; reg = r_torso
    def base(p, n):
        q = (pinta(p, n) if pinta else None) or (c2 if p.z > 1.268 else c)
        return mezcla(q, "#000000", 0.45 * ss(0.4, 0.05, abs(math.sin((p.z - 0.9) * 26)))) if puffer and isinstance(q, str) and 0.9 < p.z < 1.26 else q   # la costura de cada gajo queda en sombra
    if abre:
        an = lambda z: abre + 0.028 * ss(1.05, 1.27, z); base0 = base; base = abierta(base0, c2, camisa or "#7a766c", an, 0.0)
    if largo:
        def ext(f):
            for a0, a1, fa in ((12, 175.5, 1.0), (184.5, 348, 3.0)): f.falda(0.88 - largo, 0.9, (0.2 + largo * 0.06, 0.172 + largo * 0.06), (w * 0.97, fondo * 1.08), math.radians(a0), math.radians(a1), 0.015, (5, 0.003, 0.022), cy=-0.006, n=40, fase=fa + sem)
        kw.update(extra=ext, regla=r_abrigo, ruedo=0, nombre="abrigo"); reg = r_abrigo
    if fem: kw.update(busto=0.8, cintura=0.94 * panza)
    else: kw.update(pecho=0.75, cintura=1.02 * panza)
    if puffer: kw.update(plg=acolchado(), costuras=False)
    ch = torso(sucio(base, sem, mug), w, fondo, 0.87, cuello=cuello, capucha=capuchon or None, tris=4000 if largo else 3000, sem=sem, cadera=1.04, **kw)
    m = mangas_ or ((lambda p, n: mezcla(c, "#000000", 0.45 * ss(0.4, 0.05, abs(math.sin((p.z - 0.9) * 26))))) if puffer else c); r = tuple(x * brazo * (1.08 if puffer else 1) for x in ((0.051, 0.048, 0.042) if fem else (0.057, 0.054, 0.047)))
    mc = (lambda p, n: (m[0] if p.z < m[1] else c) if not callable(m[0]) else (m[0](p, n) if p.z < m[1] else c)) if isinstance(m, tuple) else (lambda p, n: (m(p, n) if callable(m) else m) if p.z > 0.785 or not puno else mezcla(m, "#000000", 0.25) if not callable(m) else m(p, n))
    desnudo = isinstance(m, tuple) and piel_(m[0])
    mangas(mc if desnudo else uso(mc, suciedad((AX, 0.03, 0.84), 0.055, mug, 0.6, sem + 8)), r=r, hombro=(0.054 if fem else 0.06) * brazo, sem=sem + 2, puno=0.0 if isinstance(m, tuple) else puno, liso=m[1] if desnudo else 0, **(dict(mat=mat) if mat else {}), **(dict(plg=acolchado()) if puffer else {}))
    if isinstance(m, tuple):   # vuelta de la manga arremangada
        for s in (-1, 1): blando("vuelta", F().toro((s * AX, 0.002, m[1]), r[1] * 0.98, 0.013, None, (1, 1, 1.7), n=20, m=8), c2, r_brazo, tris=240, voxel=0.004, suav=2, pliegue=pliegues(0.003, 50, 14, s))
    t = arbol([ch])
    if abre: orillas(t, an, c2, (0.89, 0.96, 1.03, 1.1, 1.17, 1.24))
    elif cierre == "cierre": RO.cremallera(t, 0.0, 0.9, 1.27, r_torso, cinta=mezcla(c2, "#000000", 0.4), diente="#a8a698")
    elif cierre == "botones": RO.botones(t, [(0, 0, z) for z in (1.22, 1.15, 1.08, 1.01, 0.94)], r_torso, r=0.0085, color="#26282b", nombre="botonC")
    elif cierre == "broches":   # broches de gancho de chaqueta de bombero, con la tapeta corrida
        for z in (1.2, 1.1, 1.0): q = toca(t, (0.028, 0, z), (0, 1, 0)); duro("gancho", F(8).caja(tuple(q + Vector((0, 0.006, 0))), (0.05, 0.01, 0.016), 0.003).toro(tuple(q + Vector((0.028, 0.009, 0))), 0.008, 0.0025, RX(PI / 2), n=12, m=5), "#a9a28c", r_torso, mat="metal")
    return t


def franjas(t, zs, c="#c8c23a", ancho=0.052, regla=r_torso, brazos=(1.05,)):
    """huincha reflectante con borde de color, alrededor del cuerpo y de los brazos"""
    def col(z, h): return lambda p, n: REFLE if abs(p.z - z) < h * 0.24 else c
    for z in zs: duro("huincha", banda(t, (0, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, ancho, 0.003, sep=0.002, n=40), col(z, ancho), regla)
    tm = arbol(partes("manga"))
    for s in (-1, 1):
        for z in brazos: duro("huinchaB", banda(tm, (s * AX, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, ancho * 0.85, 0.003, sep=0.002, n=16, rmax=0.13), col(z, ancho * 0.85), r_brazo)


def bolsillos(t, c, c2=None, z=0.98, x=0.105, w=0.08, h=0.085, regla=r_torso, broche="#8f8a70"):
    for s in (-1, 1): RO.bolsillo(t, (s * x, 0, z), (s * 0.25, 1, 0), regla, w, h, 0.013, c, c2 or mezcla(c, "#000000", 0.22), nombre="bolsilloG", broche=broche, pega=0.6)


def pierna(c, sem=1.0, r=1.04, bota="#3b332b", suela="#1a1816", cana=0.19, puntera=None, carga=None, rod=None, mat=None, mug="#2c2822", parche_=None, ancha=1.0, cordones=True, mat_bota=None, fem=False, pinta=None):
    marcas = [suciedad((LX, 0.045, 0.45), 0.085, mug, 0.6, sem), suciedad((-LX, 0.04, 0.4), 0.075, mug, 0.55, sem + 5)]
    if parche_: marcas.append(remiendo("f", -LX, 0.47, 0.045, 0.055, parche_, 0.08))
    pan = pantalon(uso(pinta or c, *marcas), r=r, sem=sem, cadera=1.06 if fem else 1.0, basta=ancha, doble=bool(carga), **(dict(mat=mat) if mat else {})); botas(bota, suela, cana=cana, puntera=puntera, cordones=cordones, **(dict(mat=mat_bota) if mat_bota else {})); tp = arbol([pan])
    if carga:
        for s in (-1, 1): RO.bolsillo(tp, (s * (LX + 0.02), -0.004, 0.61), (s, 0, 0), r_piernas, 0.088, 0.115, 0.016, carga, nombre="bolsilloC", broche="#6d7378", pega=0.5)
    if rod: rodilleras(rod)
    return tp


# ------------------------------------------------------------------ equipo
def cartuchera(t, c="#4a4538", z=1.03, n=4, mat="nailon"):
    """portacargadores al pecho, hecho de lona: tirantes cruzados y bolsillos con solapa"""
    duro("faja", banda(t, (0, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.075, 0.005, sep=0.003, n=36), mezcla(c, "#000000", 0.18), r_torso, mat=mat); tirantes(t, mezcla(c, "#000000", 0.3), 0.088, 0.032)
    for i in range(n):
        x = (i - (n - 1) / 2) * 0.062; RO.bolsillo(t, (x, 0, z), (x * 1.9, 1, 0), r_torso, 0.054, 0.1, 0.03, c, mezcla(c, "#000000", 0.2), nombre="cargador", broche="#23262a", pega=0.5, solapa=0.4)


def canana(t, c=CUERO, tiro="#8a2f26", a=(-0.115, 0, 1.262), b=(0.16, 0, 0.93)):
    """correa cruzada con cartuchos de escopeta"""
    correa_cruzada(t, a, b, c, 0.044, None); A, B = Vector(a), Vector(b); f = F(10); g = F(10); d = (B - A).normalized(); u = d.cross(Vector((0, 1, 0))).normalized()
    for i in range(9):
        q = A.lerp(B, 0.14 + 0.085 * i); q = toca(t, (q.x, 0, q.z), (0, 1, 0)) + Vector((0, 0.0155, 0)); f.cil(tuple(q - u * 0.012), tuple(q + u * 0.024), 0.0088); g.cil(tuple(q - u * 0.021), tuple(q - u * 0.012), 0.0095)
    duro("cartuchos", f, tiro, r_torso, liso=False, mat="plastico"); duro("culotes", g, "#b08a3c", r_torso, mat="metal")


def radio_pecho(t, x=-0.095, z=1.16, c="#26292c"):
    q = toca(t, (x, 0, z), (x * 2, 1, 0)); f = F(10); f.caja((q.x, q.y + 0.014, z), (0.046, 0.026, 0.078), 0.005).cil((q.x - 0.014, q.y + 0.014, z + 0.036), (q.x - 0.014, q.y + 0.012, z + 0.125), 0.0042)
    duro("radio", f, lambda p, n: "#6d7378" if p.y > q.y + 0.025 and z - 0.03 < p.z < z - 0.002 and int(p.z * 420) % 2 else c, r_torso, mat="plastico")


def mochila_(c, c2=None, w=0.26, h=0.34, rollo=None, y=-0.17, z=1.06):
    S.mochila(c, c2 or mezcla(c, "#000000", 0.3), w, h, y, z)
    if rollo:   # manta o colchoneta enrollada encima
        f = F(16); f.cil((-0.165, y, z + h / 2 + 0.045), (0.165, y, z + h / 2 + 0.045), 0.05)
        blando("rollo", f, lambda p, n: mezcla(rollo, "#000000", 0.35) if abs(p.x) > 0.163 and math.hypot(p.y - y, p.z - z - h / 2 - 0.045) * 190 % 2 < 0.8 else rollo, r_fijo("pack"), tris=700, voxel=0.005, suav=2, pliegue=pliegues(0.004, 14, 30, 2), mat="lana")
        duro("amarraR", F().toro((-0.09, y, z + h / 2 + 0.045), 0.053, 0.005, RY(PI / 2), n=20, m=5).toro((0.09, y, z + h / 2 + 0.045), 0.053, 0.005, RY(PI / 2), n=20, m=5), CUERO2, r_fijo("pack"), liso=True)


def tubo_aire(c="#c8b23a", w=0.075):
    """equipo de aire del bombero: espaldar, botella y manguera al pecho"""
    duro("espaldar", F().caja((0, -0.145, 1.07), (0.21, 0.03, 0.36), 0.012), "#25282b", r_fijo("pack"), mat="plastico")
    f = F().torno([(0, 0), (w * 0.55, 0.006), (w * 0.95, 0.03), (w, 0.06), (w, 0.32), (w * 0.8, 0.365), (w * 0.35, 0.385), (0.02, 0.39), (0.02, 0.42), (0, 0.422)], (0, -0.24, 0.87), 28); duro("botella", f, lambda p, n: REFLE if abs(p.z - 1.13) < 0.017 else "#3b3f42" if p.z > 1.235 or abs(p.z - 0.95) < 0.006 else mezcla(c, "#2a2620", 0.6 * ss(0.2, 0.5, noise.noise(p * 26))), r_fijo("pack"))
    duro("cinchos", F().toro((0, -0.24, 1.02), w + 0.003, 0.006, None, (1, 1, 2.6), n=28, m=5).toro((0, -0.24, 1.19), w + 0.003, 0.006, None, (1, 1, 2.6), n=28, m=5), "#1e2124", r_fijo("pack"), liso=True)
    duro("mangueraA", F(8).tubo([(0.02, -0.24, 1.28), (0.1, -0.2, 1.31), (0.155, -0.08, 1.29), (0.14, 0.06, 1.24), (0.11, 0.125, 1.14), (0.1, 0.125, 1.05)], 0.0085), "#1b1d1f", r_torso, liso=True, mat="goma"); duro("reloj", F(16).cil((0.1, 0.122, 1.035), (0.1, 0.142, 1.035), 0.022), lambda p, n: "#dcd8ca" if p.y > 0.139 else "#26292c", r_torso, mat="plastico")


def manta(c, c2, bajo=0.93, sem=2.0, raya_=0.055):
    """frazada con corte al medio que hace de poncho"""
    f = F(); f.falda(bajo, 1.31, (0.255, 0.205), (0.076, 0.076), 0, 2 * PI, 0.014, (8, 0.002, 0.016), cy=-0.008, perfil=0.34, irreg=0.012); f.toro((0, -0.006, 1.312), 0.071, 0.017, RX(-0.18), (1, 1.1, 1.3))
    def col(p, n): v = (p.z / raya_) % 1; return c2 if v < 0.16 or 0.3 < v < 0.38 else c
    return arbol([blando("manta", f, sucio(col, sem), r_poncho, tris=2600, voxel=0.0048, suav=3, pliegue=pliegues(0.005, 14, 9, sem), mat="lana")])


def bufanda(c, c2=None, sem=1.0, paso=0.03):
    """bufanda con las puntas al frente"""
    col = lambda p, n: (c2 if c2 and int((p.z + 0.25 * p.x) / paso) % 2 else c)
    f = F(); f.toro((0, -0.004, 1.338), 0.07, 0.024, RX(-0.1), (1, 1.12, 1.4)).toro((0, 0.004, 1.305), 0.079, 0.02, RX(-0.24), (1, 1.12, 1.3)); f.loft([(0.03, 0.095, 1.31), (0.038, 0.135, 1.25), (0.046, 0.146, 1.15), (0.05, 0.142, 1.05)], (0.06, 0.013), 0.005, arriba=(0, 1, 0))
    blando("bufanda", f, col, r_torso, tris=1100, voxel=0.0045, suav=3, pliegue=pliegues(0.004, 40, 12, sem), mat="lana")


def colgado(que, x=-0.2, y=0.02, c="#8d9399"):
    """algo en la cadera: hacha, llave, cantimplora, linterna, cuerda, bolso"""
    f = F(10); reg = r_fijo("hips")
    if que == "hacha": f.cil((x, y, 0.88), (x * 1.04, y + 0.01, 0.56), 0.0125).loft([(x, y - 0.02, 0.85), (x, y + 0.03, 0.85), (x, y + 0.095, 0.85)], [(0.026, 0.045), (0.018, 0.05), (0.004, 0.1)], 0.002); duro("hacha", f, lambda p, n: ("#c3c8ca" if p.y > y + 0.075 else c) if p.z > 0.79 and p.y > y + 0.014 or p.z > 0.89 else "#7a5a3a", reg)
    elif que == "llave": f.cil((x, y, 0.85), (x, y + 0.01, 0.62), 0.0105).toro((x, y + 0.01, 0.6), 0.022, 0.009, RY(PI / 2), n=16, m=6); duro("llave", f, c, reg, liso=True, mat="metal")
    elif que == "cantimplora": f.esf((x, y, 0.78), (0.03, 0.06, 0.068)).cil((x, y, 0.84), (x, y, 0.868), 0.016); duro("cantimplora", f, lambda p, n: "#23262a" if p.z > 0.846 else "#5d6447" if abs(p.z - 0.79) > 0.006 else CUERO2, reg, liso=True, mat="tela")
    elif que == "cuerda": f = F(); f.toro((x, y, 0.77), 0.062, 0.018, RY(PI / 2), n=22, m=6).toro((x * 1.07, y, 0.77), 0.05, 0.015, RY(PI / 2), n=22, m=6); duro("cuerda", f, lambda p, n: CUERDA if int(math.atan2(p.z - 0.77, p.y - y) * 9) % 2 else "#a8946c", reg, liso=True)
    elif que == "linterna": f.cil((x, y, 0.72), (x, y, 0.83), 0.016).cil((x, y, 0.83), (x, y, 0.862), 0.023); duro("linterna", f, "#2f3338", reg, mat="plastico")
    elif que == "bolso": f = F(); f.caja((x * 0.88, y - 0.1, 0.83), (0.1, 0.2, 0.19), 0.04); blando("bolso", f, uso(c, lambda p, k: mezcla(c, "#000000", 0.25) if p.z > 0.85 else None), reg, tris=520, voxel=0.006, suav=4, pliegue=pliegues(0.004, 18, 12, 9))


def bengalas(t, xs=(0.07, 0.09, 0.11), z=1.13, c="#a8402e"):
    f = F(10); g = F(10)
    for x in xs: q = toca(t, (x, 0, z), (x, 1, 0)) + Vector((0, 0.014, 0)); f.cil(tuple(q + Vector((0, 0, -0.06))), tuple(q + Vector((0, 0, 0.05))), 0.0092); g.cil(tuple(q + Vector((0, 0, 0.05))), tuple(q + Vector((0, 0, 0.064))), 0.0098)
    duro("bengalas", f, lambda p, n: "#e2ddcc" if abs(p.z - z + 0.015) < 0.014 else c, r_torso, mat="plastico"); duro("bengalaT", g, "#26292c", r_torso, mat="plastico")
    x = sum(xs) / len(xs); duro("bengalaC", parche(t, (x, 0, z - 0.02), (x, 1, 0), 0.075, 0.03, 0.004, 0.0245), "#2b2e31", r_torso, mat="nailon")


def codera(c, lados=(-1, 1), z=0.85, alto=0.13):
    """protección en el antebrazo: una canillera de fútbol o un trozo de tubo, amarrada"""
    tm = arbol(partes("manga"))
    for s in lados:
        duro("placaB", banda(tm, (s * AX, 0, z), (0, 0, 1), (s, 0.4, 0), -1.25, 1.25, alto, 0.008, sep=0.004, n=14, rmax=0.13), c, r_brazo, mat="plastico")
        for dz in (-0.035, 0.035): duro("amarraB", banda(tm, (s * AX, 0, z + dz), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.016, 0.003, sep=0.0135, n=18, rmax=0.13), "#26292c", r_brazo, mat="nailon")


def canillera(tp, c, lados=(-1, 1)):
    for s in lados:
        duro("canillera", banda(tp, (s * LX, 0, 0.3), (0, 0, 1), (0, 1, 0), -0.78, 0.78, 0.145, 0.008, sep=0.005, n=14, rmax=0.076), c, r_piernas, mat="plastico")
        for z in (0.25, 0.355): duro("amarraP", banda(tp, (s * LX, 0, z), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.018, 0.003, sep=0.0145, n=18, rmax=0.076), "#26292c", r_piernas, mat="nailon")


# ------------------------------------------------------------------ salida
def _corre(pt, d):
    for bm in (pt.bm, pt.alta):
        if bm is not None:
            for v in bm.verts: v.co += d


def asienta():
    """lo que va a la espalda queda apoyado en ella, y lo que rodea una pierna sigue solo a esa pierna"""
    es = [p for p in L.PARTES if p.nombre == "tubo" or set(p.regla(Vector((0, -0.2, 1.1)))) <= {"pack", "ant"}]
    if es:
        t = arbol(es); g = []   # desde la ropa hacia atrás: el primer bulto que se toca
        for p in partes("abrigo") + partes("tirante"):
            for v in p.bm.verts:
                if v.co.y > -0.02 or v.co.z > 1.27: continue
                h = t.ray_cast(v.co + Vector((0, 0.05, 0)), Vector((0, -1, 0)), 0.5)
                if h[0] is not None: g.append(v.co.y - h[0].y)
        d = sorted(g)[len(g) // 100] + 0.006 if g else 0; print("espalda", round(d, 4))
        if d > 0.008: [_corre(p, Vector((0, d, 0))) for p in es]
    for p in L.PARTES:
        x = sum(v.co.x for v in p.bm.verts) / max(1, len(p.bm.verts))
        if p.regla is r_piernas and abs(x) > 0.03: p.regla = lambda q, s=(1 if x > 0 else -1): r_piernas(Vector((s * max(0.001, s * q.x), q.y, q.z)))


def hace(nombre, sal, lam="", ret=""):
    import runners, topos, comunidades, comunidades2   # cada una se anota en GENTE
    import gente as G
    fn, fuerza, tex = G.GENTE[nombre]; G.acabado(); os.environ.setdefault("CV_TEXTURA", str(tex)); P.CUE += 0.006; n = sum(map(ord, nombre))
    k = fuerza; S.CUERPO.update({"f": k, "sh": round(0.03 * k, 4), "lg": round(0.014 * k, 4), "pie": round(0.08 * k, 4), "t": {h: [round(1 + (a - 1) * k, 4), round(1 + (b - 1) * k, 4)] for h, (a, b) in C.TRONCO.items()}, "m": {h: round(1 + (v - 1) * k * 0.7, 4) for h, v in C.MIEMBRO.items()}})
    S.SOBREVIVIENTES[nombre] = (lambda: (fn(), asienta()), ((7 + n % 3 * 2, 1, 7 + n % 2 * 2), 0.5))
    if lam or ret: os.environ["CV_GUARDA_TEXTURAS"] = "1"
    datos = S.cuerpo_glb(nombre, sal)
    if lam or ret:
        L.foto(datos, lam, retrato=ret or None); [os.remove(r) for r in datos[5]]
    print("== LISTO", nombre)


import cuerpo as C
if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] + ["", ""]; hace(a[0], os.path.abspath(a[1]), a[2] and os.path.abspath(a[2]), a[3] and os.path.abspath(a[3]))
