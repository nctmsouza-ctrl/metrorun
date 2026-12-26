# Metrorunners · tools/blender/npc/refugio.py — la gente que vive en PM-01: Catalina, Nacho, don Washington y Hernán, el herido (Rosa y Elba quedan solo de archivo), con las piezas de personajes.py.
# El mismo filtro que los runners: estilizados, un solo traje, telas de verdad (algodón, lana, mezclilla, gabardina) y nada de disfraz ni cliché.
# Adentro el aire es limpio: van a cara descubierta y con la mascarilla colgada al cuello. Colores mate y gastados, sin neón; la cruz es verde.
# Uso (desde la raíz del repo): blender -b -P tools/blender/npc/refugio.py -- <catalina|nacho|rosa|elba|washington|herido> <carpeta .glb> [- lamina.png]
#   deja p_<cuál>.glb en modelos/trajes; luego: npm run trajes p_<cuál>. En el juego: "cuerpo" en CONFIG.oficios (js/juego/sobrevivientes.js: CUERPOS_PM)
import sys, os, math
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.dirname(AQ), os.path.join(os.path.dirname(AQ), "trajes")]
import sobrevivientes as S
from sobrevivientes import *


def colgada(t, color="#3a3f42", filtro="#8d9399", z=1.2, x=0.0):
    """mascarilla de medio rostro colgando sobre el pecho, con su cinta alrededor del cuello"""
    y = toca(t, (x, 0, z), (0, 1, 0)).y
    f = F(14); f.esf((x, y + 0.018, z), (0.042, 0.026, 0.036)).esf((x, y + 0.036, z - 0.008), (0.018, 0.012, 0.016)); duro("mascara", f, color, r_torso, mat="plastico")
    f = F(16)
    for s in (-1, 1): f.cil((x + s * 0.03, y + 0.02, z - 0.012), (x + s * 0.056, y + 0.034, z - 0.022), 0.021)
    duro("filtros", f, filtro, r_torso, mat="plastico")
    for s in (-1, 1):
        pts = [(s * 0.066, 0.015, 1.315)] + [tuple(toca(t, (s * k + x, 0, zz), (0, 1, 0)) + Vector((0, 0.005, 0))) for k, zz in ((0.06, 1.275), (0.052, z + 0.045))] + [(x + s * 0.036, y + 0.016, z + 0.012)]
        duro("cinta", F(6).tubo(pts, 0.0032), "#23262a", r_torso, liso=True)


def edad(k, canas=None):
    """años en la cara ya hecha: líneas de la frente, patas de gallo, surcos junto a la boca y ojeras. k: cuánto (0 a 1)"""
    pt = partes("cabeza")[-1]; base = pt.color
    def col(p, n):
        c = base(p, n)
        if p.y < 0.03 or p.z < 1.38: return c
        x, z = abs(p.x), p.z; m = 0.0
        for zz in (1.516, 1.525, 1.534): m = max(m, ss(0.0016, 0.0004, abs(z - zz - 0.0016 * math.sin(p.x * 95))) * ss(0.046, 0.026, x))
        a = 0.0135 + (1.449 - z) * 0.52; m = max(m, 1.25 * ss(0.0022, 0.0005, abs(x - a)) * ss(1.449, 1.443, z) * ss(1.404, 1.413, z))
        for g in (-0.3, 0.05, 0.4): m = max(m, 0.8 * ss(0.0014, 0.0004, abs(z - 1.4735 - g * (x - 0.047))) * ss(0.05, 0.053, x) * ss(0.07, 0.06, x))
        e = math.hypot((x - 0.034) / 0.019, (z - 1.4605) / 0.0042); m = max(m, 0.7 * ss(0.35, 0.0, abs(e - 1)) * (z < 1.4605))
        return mezcla(c, "#4a2a20", min(0.62, 0.55 * k * m)) if m > 0 else c
    pt.color = col


def panuelo(color, vuelo=0.0):
    """pañuelo al cuello: tapa el largo del cuello"""
    f = F(); f.toro((0, -0.004, 1.332), 0.064, 0.021, RX(-0.1), (1, 1.1, 1.6)).toro((0, 0.0, 1.308), 0.07, 0.017, RX(-0.22), (1, 1.12, 1.4)).esf((0.014, 0.082, 1.294), (0.032, 0.017, 0.03))
    blando("panuelo", f, color, r_fijo("chest"), tris=560, voxel=0.0045, suav=3, pliegue=pliegues(0.005, 45, 14, 3 + vuelo))


def abierta(c, borde, camisa, ancho, bajo, extra=None):
    """color de una prenda abierta al frente: en el centro se ve lo de abajo, con su canto"""
    def col(p, n):
        s = 1 if p.x > 0 else -1; b = ancho(p.z)
        if p.y > 0.02 and abs(p.x) < b: return canto(camisa(p, n) if callable(camisa) else camisa, n, b - abs(p.x), (-s, 0, 0), 0.007, 1.0, 0.6)
        q = c(p, n) if callable(c) else c
        if p.y > 0.02: q = costura(q, n, abs(p.x) - b - 0.012, (s, 0, 0), p.z)
        return borde if p.z < bajo else (extra(p, n, q) if extra else q)
    return col


def orillas(t, ancho, color, zs, r=0.0062, regla=r_torso):
    for s in (-1, 1): duro("orilla", F(8).tubo([tuple(toca(t, (s * (ancho(z) + 0.003), 0, z), (0, 1, 0)) + Vector((0, 0.002, 0))) for z in zs], r), color, regla, liso=True)


def cuadros(a, b, c, paso=0.034):
    """tela a cuadros tejida: franjas que se cruzan"""
    def col(p, n):
        u = (math.atan2(p.x, p.y) * 0.14 if abs(p.x) < 0.17 else math.atan2(p.y, p.x) * 0.05) / paso % 1; v = p.z / paso % 1
        k = (u < 0.42) + (v < 0.42); return c if u > 0.68 and u < 0.74 or v > 0.68 and v < 0.74 else (a if k == 0 else mezcla(a, b, 0.5) if k == 1 else b)
    return col


def catalina():
    # enfermera, no disfraz de doctora: ambo de algodón, chaleco de lana abierto encima y el pelo corto natural con canas en las sienes.
    # Lo que la distingue de lejos: el fonendo, la cruz verde chica y un cartucho de filtro en el bolsillo (ella ve el aire)
    PIEL, T, T2, LN, LN2 = "#6b4531", "#4a706b", "#39595a", "#8c867a", "#6f6a60"
    pelo = lambda p, n: mezcla("#0f0b09", "#7d7872", 0.3 * ss(0.055, 0.085, abs(p.x)) * ss(1.52, 1.46, p.z))
    cabeza(PIEL, pelo, ceno=0.25, cejas="#17100d", fem=True, iris="#2c1a12", labios="#7a3f3a", melena_kw=dict(n=64, vol=0.55, grosor=0.0105, frente=0.78, lados=0.02, nuca=-0.28, sem=2.0))
    edad(0.35)
    for s in (-1, 1): duro("aro", F(10).esf((s * 0.084, 0.006, 1.432), 0.0035), "#b08a3c", r_fijo("head"), liso=True, mat="metal")
    manos(PIEL, estilo="fino")
    pantalon(uso(T, suciedad((-LX, 0.045, 0.4), 0.08, "#2d3d38", 0.5, 1.0)), r=1.04, sem=2.0, cadera=1.06, mat="algodon"); botas("#3f4448", "#d2cfc4", cana=0.06, cordones=True, mat="tela")
    ancho = lambda z: 0.022 + 0.026 * ss(1.16, 0.92, z)
    esc = lambda p, n: (*hexc(PIEL), "piel") if p.z > 1.232 and abs(p.x) < (p.z - 1.222) * 0.8 else (*hexc(T), "algodon")
    ch = torso(uso(abierta(LN, LN2, esc, ancho, 0.905), suciedad((0.1, 0.09, 0.98), 0.06, "#6a5a4e", 0.5, 6.0), suciedad((-0.08, 0.1, 1.05), 0.05, "#5d594f", 0.5, 4.0)), 0.162, 0.11, 0.86, cuello=0.018, tris=3300, sem=5.0, busto=0.85, cintura=0.97, cadera=1.06, mat="lana")
    mangas(uso(lambda p, n: LN2 if p.z < 0.8 else LN, suciedad((AX, 0.03, 0.82), 0.05, "#6a5a4e", 0.5, 8.0)), r=(0.055, 0.051, 0.045), hombro=0.056, sem=4.0, puno=0.012, mat="lana")
    t = arbol([ch]); orillas(t, ancho, LN2, (0.9, 0.96, 1.02, 1.08, 1.14, 1.2, 1.25), r=0.0075)
    # bolsillos del chaleco: en uno el cartucho de filtro que está limpiando, en el otro dos lápices
    for s in (-1, 1): RO.bolsillo(t, (s * 0.1, 0, 0.94), (s * 0.2, 1, 0), r_torso, 0.075, 0.08, 0.012, LN2, LN2, nombre="bolsilloC", solapa=0.0, fuelle=False, hilo="#5a564e", mat="lana", pega=0.6)
    q = toca(t, (-0.1, 0, 0.975), (-0.2, 1, 0)) + Vector((0, 0.012, 0)); duro("cartuchoC", F(16).cil(tuple(q + Vector((0, 0, -0.02))), tuple(q + Vector((0, 0, 0.03))), 0.024), lambda p, n: "#c9a24a" if p.z > q.z + 0.022 else "#33383a", r_torso, liso=True, mat="plastico")
    for k, c in ((0.0, "#2f5a7a"), (0.014, "#8a3a30")):
        q = toca(t, (0.092 + k, 0, 0.96), (0.2, 1, 0)); duro("lapiz", F(8).cil(tuple(q + Vector((0, 0.01, -0.02))), tuple(q + Vector((0, 0.01, 0.045))), 0.004), c, r_torso, liso=True, mat="plastico")
    emblema(t, (-0.11, 0, 1.17), (-0.25, 1, 0.1), 0.04, "#d8d4c6", ("#2f8f63", CRUZ), r_torso, "rect")
    # credencial del centro médico con su cinta, y el fonendo al cuello
    y = lambda x, z: toca(t, (x, 0, z), (0, 1, 0)).y + 0.009
    duro("cinta", F(6).tubo([(-0.06, 0.02, 1.312), (-0.05, y(-0.05, 1.22), 1.22), (-0.03, y(-0.03, 1.15), 1.15), (0.0, y(0.0, 1.1), 1.1), (0.03, y(0.03, 1.15), 1.15), (0.05, y(0.05, 1.22), 1.22), (0.06, 0.02, 1.312)], 0.0034), "#2f6f5a", r_torso, liso=True)
    q = Vector((0, y(0, 1.08) + 0.002, 1.075)); duro("tarjeta", F().caja(tuple(q), (0.036, 0.003, 0.05), 0.003), lambda p, n: "#e6e2d6" if p.z < q.z + 0.012 else "#2f6f5a", r_torso, mat="plastico")
    pts = [(-0.05, y(-0.05, 1.13), 1.13), (-0.066, y(-0.066, 1.2), 1.2), (-0.07, 0.03, 1.3), (-0.045, -0.055, 1.325), (0.045, -0.055, 1.325), (0.07, 0.03, 1.3), (0.062, y(0.062, 1.2), 1.2), (0.052, y(0.052, 1.12), 1.12), (0.056, y(0.056, 1.06), 1.06)]
    duro("fonendo", F(8).tubo(pts, 0.0048), "#2b2f33", r_torso, liso=True, mat="plastico"); q = Vector(pts[-1]); duro("campana", F(16).cil(tuple(q + Vector((0, -0.003, -0.012))), tuple(q + Vector((0, 0.009, -0.012))), 0.017), "#aab0b3", r_torso, liso=True, mat="metal")
    # la mascarilla no va al cuello: con el fonendo no cabe, y ella la deja en la vitrina


def nacho():
    # mecánico joven: overol de mezclilla abierto hasta el pecho sobre una polera, mangas arremangadas y gorro de lana.
    # Sin antiparras en la frente ni martillo al cinto: lo dicen las manos con grasa, el huaipe en el bolsillo y la mugre del overol
    PIEL, M, M2 = "#a9724d", "#465663", "#35424d"
    cabeza(PIEL, "#15110f", ceno=0.0, barba=0.25, cejas="#15110f", iris="#2f1d14", melena_kw=dict(vol=0.6, grosor=0.011, nuca=-0.45, lados=-0.08, frente=0.55, sem=3.0))
    # gorro de lana con la vuelta doblada, echado para atrás: deja ver el pelo de la frente
    f = F().torno([(0, -0.004), (0.094, -0.004), (0.097, 0.012), (0.098, 0.03), (0.093, 0.032), (0.09, 0.06), (0.072, 0.092), (0.04, 0.108), (0, 0.112)], (0, -0.035, 1.532), 40, (1, 1.12), RX(-0.5))
    blando("gorro", f, lambda p, n: "#6f5626" if p.z < 1.566 - 0.45 * p.y else "#87692f", r_fijo("head"), tris=1300, voxel=0.0036, suav=2, mat="lana")
    panuelo(lambda p, n: (*hexc("#3a3d40"), "algodon"))
    manos("#8a6a45", "#6b4f33", estilo="obra")
    gr = lambda x, z, r, k: suciedad((x, 0.1, z), r, "#1e1c1a", 0.75, k)
    pan = pantalon(uso(M, suciedad((LX, 0.05, 0.5), 0.09, "#1f1e1c", 0.75, 1.0), suciedad((-LX, 0.045, 0.62), 0.06, "#1f1e1c", 0.7, 5.0), remiendo("f", -LX, 0.45, 0.045, 0.055, "#6a5a48", 0.05)), r=1.06, sem=3.0, doble=True, mat="mezclilla")
    botas("#4a382a", "#1c1815", cana=0.2, puntera="#6d7378"); tp = arbol([pan])
    for s in (-1, 1): RO.bolsillo(tp, (s * (LX + 0.02), -0.004, 0.6), (s, 0, 0), r_piernas, 0.088, 0.115, 0.016, M, nombre="bolsilloC", broche="#8f959a", pega=0.5, mat="mezclilla")
    # el huaipe colgando del bolsillo de atrás
    f = F(); f.caja((0.075, -0.115, 0.79), (0.05, 0.012, 0.11), 0.01, Euler((0, 0, 0.25))); blando("huaipe", f, lambda p, n: "#8a3a30" if int(p.z * 160) % 3 else "#b9a58a", r_fijo("hips"), tris=300, voxel=0.004, suav=2, pliegue=pliegues(0.004, 60, 14, 2), mat="algodon")
    P1 = "#9c968a"
    ancho = lambda z: 0.012 + 0.075 * ss(1.02, 1.27, z)
    ch = torso(uso(abierta(M, M2, lambda p, n: (*hexc(PIEL), "piel") if p.z > 1.262 else (*hexc(P1), "algodon"), ancho, 0.0), gr(0.07, 1.02, 0.06, 6.0), gr(-0.09, 1.1, 0.05, 7.0), remiendo("b", 0.05, 1.05, 0.05, 0.04, "#6a5a48", 0.1)), 0.166, 0.108, 0.86, cuello=0.022, tris=3200, sem=6.0, pecho=0.7, mat="mezclilla")
    mangas(uso(lambda p, n: (*hexc(PIEL), "piel") if p.z < 0.9 else M2 if p.z < 0.945 else M, suciedad((AX, 0.03, 0.84), 0.05, "#2a2320", 0.6, 8.0)), r=(0.054, 0.05, 0.041), hombro=0.058, sem=4.0, mat="mezclilla")
    for s in (-1, 1): blando("vuelta", F().toro((s * AX, 0.002, 0.925), 0.049, 0.014, None, (1, 1, 1.7), n=20, m=8), M2, r_brazo, tris=260, voxel=0.004, suav=2, pliegue=pliegues(0.003, 50, 14, s), mat="mezclilla")
    t = arbol([ch]); RO.cremallera(t, 0.0, 0.88, 1.03, r_torso, cinta="#23282c", diente="#a8a698"); cinturon(t, 0.89, "#4f3524", 0.044)
    for s in (-1, 1): RO.bolsillo(t, (s * 0.105, 0, 1.12), (s * 0.25, 1, 0), r_torso, 0.07, 0.075, 0.011, M, M2, nombre="bolsilloP", broche="#8f959a", pega=0.6, mat="mezclilla")
    # un lápiz de carpintero y un destornillador en el bolsillo del pecho
    q = toca(t, (0.105, 0, 1.15), (0.25, 1, 0)); duro("lapiz", F(6).cil(tuple(q + Vector((0, 0.008, -0.02))), tuple(q + Vector((0, 0.008, 0.04))), 0.0045), "#c9a24a", r_torso, liso=True, mat="plastico")
    q = toca(t, (0.085, 0, 1.15), (0.25, 1, 0)); duro("mango", F(8).cil(tuple(q + Vector((0, 0.008, 0.0))), tuple(q + Vector((0, 0.008, 0.045))), 0.007), "#b5452f", r_torso, liso=True, mat="plastico")
    colgada(t, "#33383a", "#c9a24a", z=1.185)


def rosa():
    PIEL, C, C2, D = "#c49272", "#6e3f45", "#573238", "#c3b797"
    cabeza(PIEL, "#a9a6a0", ceno=0.1, cejas="#7d7770", fem=True, iris="#4a3020", labios="#9c5a50", melena_kw=dict(vol=0.9, grosor=0.011, nuca=-0.3, lados=0.05, frente=0.72, sem=2.0, extra=lambda f: f.esf((0, -0.115, 1.535), (0.042, 0.036, 0.04)).toro((0, -0.1, 1.53), 0.03, 0.011, RX(PI / 2 - 0.3))))
    edad(1.0); panuelo("#8f8a78", 2.0)
    # lentes redondos de marco fino
    f = F(8); [f.toro((s * 0.034, 0.101, 1.471), 0.021, 0.0019, RX(PI / 2), n=22, m=5) for s in (-1, 1)]; f.tubo([(-0.013, 0.102, 1.474), (0, 0.106, 1.478), (0.013, 0.102, 1.474)], 0.0018)
    for s in (-1, 1): f.tubo([(s * 0.055, 0.1, 1.473), (s * 0.08, 0.075, 1.476), (s * 0.0875, 0.005, 1.474)], 0.0017)
    duro("lentes", f, "#6f5a34", r_fijo("head"), liso=True, mat="metal")
    manos(PIEL, estilo="fino")
    pan = pantalon("#3a3638", r=1.0, sem=2.0, cadera=1.1); botas("#4b3c34", "#231d1a", cana=0.09, cordones=False)
    ancho = lambda z: 0.05 + 0.02 * ss(1.15, 0.95, z)
    bl = lambda p, n: PIEL if p.z > 1.262 and abs(p.x) < 0.04 else "#b9b0a2"
    ch = torso(uso(abierta(lambda p, n: C if math.sin(p.z * 520) > -0.3 else C2, C2, bl, ancho, 0.0), remiendo("b", 0.06, 1.04, 0.04, 0.04, "#8a7a5c", 0.15)), 0.178, 0.124, 0.87, cuello=0.018, tris=3000, sem=5.0, busto=1.0, cintura=1.12, cadera=1.12)
    mangas(lambda p, n: C2 if p.z < 0.8 else (C if math.sin(p.z * 520) > -0.3 else C2), r=(0.058, 0.054, 0.046), hombro=0.058, sem=4.0, puno=0.01)
    # pollera larga y delantal con bolsillo
    f = F(); f.falda(0.36, 0.9, (0.225, 0.2), (0.176, 0.134), 0, 2 * PI, 0.013, (10, 0.002, 0.016), cy=-0.002, perfil=0.75)
    blando("pollera", f, uso(lambda p, n: costura("#4a4a52", n, p.z - 0.385, (0, 0, 1), math.atan2(p.x, p.y) * 0.2, lados=(1,)), suciedad((-0.15, 0.12, 0.45), 0.1, "#2f2c2c", 0.5, 3.0)), r_abrigo, tris=2300, voxel=0.0052, suav=3, pliegue=pliegues(0.005, 10, 16, 3))
    def flor(p, n):   # flores chicas y gastadas, estampadas
        a = math.atan2(p.x, p.y) * 0.17; u, v = a / 0.045, p.z / 0.045; i, j = math.floor(u), math.floor(v + 0.5 * (math.floor(u) % 2)); w = v + 0.5 * (i % 2); d = math.hypot(u - i - 0.5, w - j - 0.5)
        return "#9a6a3a" if d < 0.09 else ("#a8584e" if (i + j) % 2 else "#64788a") if d < 0.2 + 0.05 * math.sin(5 * math.atan2(w - j - 0.5, u - i - 0.5)) else D
    f = F(); f.falda(0.47, 0.955, (0.24, 0.216), (0.186, 0.146), -1.12, 1.12, 0.009, (7, 0.001, 0.01), cy=-0.002, perfil=0.75)
    blando("delantal", f, uso(flor, suciedad((0.06, 0.2, 0.7), 0.08, "#7a5236", 0.5, 4.0), suciedad((-0.08, 0.2, 0.6), 0.07, "#6d5a42", 0.5, 9.0)), r_abrigo, tris=1300, voxel=0.0046, suav=3, pliegue=pliegues(0.004, 12, 14, 7))
    t = arbol([ch]); duro("peto", parche(t, (0, 0, 1.055), (0, 1, 0), 0.19, 0.19, 0.005, 0.005, n=10, m=10), flor, r_torso)
    duro("pretinaD", banda(t, (0, 0, 0.945), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.026, 0.005, sep=0.006, n=36), "#a89a78", r_torso)
    for s in (-1, 1): duro("tiraD", F(6).tubo([tuple(toca(t, (s * 0.086, 0, 1.14), (0, 1, 0)) + Vector((0, 0.008, 0))), tuple(toca(t, (s * 0.08, 0, 1.21), (0, 1, 0)) + Vector((0, 0.006, 0))), (s * 0.075, 0.03, 1.3), (s * 0.04, -0.055, 1.325), (0, -0.068, 1.325)], 0.0055), "#a89a78", r_torso, liso=True)
    f = F(); f.falda(1.08, 1.31, (0.235, 0.185), (0.07, 0.074), 0.42, 2 * PI - 0.42, 0.014, (9, 0.002, 0.01), cy=-0.012, perfil=0.36)   # chal
    blando("chal", f, lambda p, n: "#8b8a72" if (p.z * 60 % 1) > 0.3 else "#767660", r_poncho, tris=1500, voxel=0.0048, suav=3, pliegue=pliegues(0.004, 20, 11, 3))


def elba():
    PIEL, CH, CH2 = "#a87452", "#5d6248", "#4a4f3a"
    cabeza(PIEL, "#4b4038", ceno=0.35, cejas="#3a2f28", fem=True, iris="#3a2a1c", labios="#8a4f44", melena_kw=dict(vol=0.7, grosor=0.011, nuca=-0.45, lados=-0.1, frente=0.75))
    edad(0.75); panuelo(lambda p, n: "#a8803c" if int((p.z + 0.3 * p.x) * 190) % 4 else "#6e4f2a", 1.0)
    # trenza sobre el hombro y chupalla de ala ancha
    f = F(10); pts = [(0.05, -0.07, 1.42), (0.085, -0.03, 1.36), (0.1, 0.05, 1.29), (0.098, 0.108, 1.21), (0.094, 0.122, 1.13), (0.09, 0.12, 1.06)]
    for i in range(16):
        k = i / 15 * (len(pts) - 1); a = min(int(k), len(pts) - 2); q = Vector(pts[a]).lerp(Vector(pts[a + 1]), k - a); f.esf(tuple(q + Vector((0.006 * (-1) ** i, 0, 0))), (0.0165 - 0.0004 * i, 0.014, 0.017))
    blando("trenza", f, "#4b4038", r_torso, tris=700, voxel=0.0034, suav=1, mat="pelo", prio=1.2); duro("amarra", F().toro((0.09, 0.12, 1.055), 0.011, 0.004, n=12, m=6), "#8a3a30", r_torso, liso=True)
    paja = lambda p, n: mezcla("#b59a62", "#8a7040", 0.55 * (math.sin(math.hypot(p.x, p.y + 0.01) * 900) > 0.2) + 0.25 * (math.sin(math.atan2(p.x, p.y) * 90) > 0.5))
    f = F().torno([(0, -0.012), (0.092, -0.012), (0.135, -0.014), (0.182, -0.026), (0.184, -0.021), (0.137, -0.007), (0.096, -0.002), (0.091, 0.035), (0.078, 0.08), (0.05, 0.1), (0, 0.104)], (0, -0.012, 1.55), 40, (1, 1.12), RX(0.1))
    duro("chupalla", f, paja, r_fijo("head"), mat="tela"); duro("huinchaS", F().toro((0, -0.013, 1.562), 0.0945, 0.007, RX(0.1), (1, 1.12, 1.9), n=30, m=6), "#5a3a30", r_fijo("head"), liso=True)
    manos("#8c7a56", "#6f6044", estilo="obra")
    pan = pantalon(uso("#4a5566", suciedad((LX, 0.045, 0.46), 0.1, "#4f3c28", 0.8, 1.0), suciedad((-LX, 0.045, 0.45), 0.1, "#4f3c28", 0.8, 5.0)), r=1.04, sem=2.0, cadera=1.08)
    botas("#3f4a3a", "#23281f", cana=0.27, cordones=False, borde="#2e362b", mat="plastico")
    cam = cuadros("#8a4a40", "#c2b8a2", "#3a3a40")
    ancho = lambda z: 0.048 + 0.025 * ss(1.1, 0.9, z)
    ch = torso(uso(abierta(CH, CH2, lambda p, n: PIEL if p.z > 1.255 and abs(p.x) < (p.z - 1.24) * 0.9 else cam(p, n), ancho, 0.0), suciedad((0.1, 0.1, 0.96), 0.06, "#4f3c28", 0.6, 6.0)), 0.168, 0.112, 0.87, cuello=0.024, tris=3200, sem=5.0, busto=0.9, cintura=1.03, cadera=1.06)
    mangas(uso(lambda p, n: cam(p, n), suciedad((AX, 0.03, 0.82), 0.06, "#4f3c28", 0.6, 8.0)), r=(0.054, 0.05, 0.043), hombro=0.055, sem=4.0, puno=0.009)
    t = arbol([ch]); orillas(t, ancho, CH2, (0.89, 0.95, 1.01, 1.07, 1.13, 1.19, 1.24)); RO.botones(t, [(0, 0, z) for z in (1.2, 1.14, 1.08, 1.02, 0.96)], r_torso, r=0.006, color="#d8d2c0", mat="plastico", nombre="botonC")
    for s in (-1, 1): RO.bolsillo(t, (s * 0.108, 0, 1.11), (s * 0.25, 1, 0), r_torso, 0.064, 0.066, 0.011, CH, CH2, nombre="bolsilloP", broche="#8f8a70", pega=0.6)
    # tijeras de podar y bolsa de semillas al cinto
    cinturon(t, 0.885, "#5b4028", 0.036); f = F(); f.esf((-0.175, 0.03, 0.8), (0.05, 0.062, 0.07)).toro((-0.175, 0.03, 0.862), 0.026, 0.009, None, (1, 1.3, 1)); blando("semillas", f, "#a8946c", r_fijo("hips"), tris=420, voxel=0.0048, suav=2, pliegue=pliegues(0.005, 40, 14, 4))
    f = F(8); f.caja((0.175, 0.03, 0.835), (0.026, 0.05, 0.1), 0.008); duro("fundaT", f, "#4f3524", r_fijo("hips"), mat="cuero"); f = F(8); [f.tubo([(0.176, 0.03 + s * 0.006, 0.87), (0.178, 0.03 + s * 0.022, 0.915), (0.178, 0.03 + s * 0.016, 0.965)], 0.0062) for s in (-1, 1)]; duro("tijeras", f, "#8a3a30", r_fijo("hips"), liso=True, mat="plastico")
    colgada(t, "#4a4f3a", "#8d9399", z=1.175, x=-0.02)


def washington():
    # maquinista jubilado de la Línea 5: chaqueta de trabajo azul con la franja reflectante atrás, chaleco de lana gris y camisa celeste.
    # Sin gorra de conductor ni reloj de cadena: lo dicen el llavero al cinto, la espalda encorvada y el bigote cano
    PIEL, A, A2 = "#b98a68", "#2f3b52", "#242e41"
    cabeza(PIEL, "#8f8c88", ceno=0.3, cejas="#77736e", iris="#3a2a1c", barba=0.12, melena_kw=dict(vol=0.25, grosor=0.0085, nuca=-0.4, lados=-0.05, frente=0.95, n=40))
    edad(0.85)
    f = F(10); [f.tubo([(s * 0.002, 0.099, 1.4305), (s * 0.013, 0.097, 1.429), (s * 0.025, 0.087, 1.4235), (s * 0.031, 0.077, 1.416)], [0.0048, 0.006, 0.0052, 0.003]) for s in (-1, 1)]; blando("bigote", f, "#a19d97", r_fijo("head"), tris=340, voxel=0.0022, suav=1, mat="pelo", prio=1.5)
    manos(PIEL, estilo="fino")
    pan = pantalon(uso("#3a3934", suciedad((LX, 0.045, 0.42), 0.08, "#4a4640", 0.5, 1.0)), r=1.02, sem=3.0, cadera=1.04, mat="gabardina"); botas("#231f1d", "#141210", cana=0.1)
    ancho = lambda z: 0.012 + 0.055 * ss(1.04, 1.26, z)
    def camisa(p, n):
        if p.z > 1.235 and abs(p.x) < 0.028 + (p.z - 1.235) * 1.2: return (*hexc("#a9b8c4"), "algodon")   # cuello de la camisa
        return (*hexc("#6e6a62"), "lana") if p.z > 0.9 else (*hexc("#5e5a53"), "lana")
    ch = torso(uso(abierta(A, A2, camisa, ancho, 0.0), suciedad((0.09, 0.1, 0.98), 0.06, "#55524a", 0.5, 6.0), remiendo("f", -0.115, 0.99, 0.035, 0.035, "#4a566c", 0.1)), 0.176, 0.12, 0.85, cuello=0.02, tris=3300, sem=6.0, pecho=0.7, cintura=1.08, cadera=1.05, mat="gabardina")
    mangas(uso(lambda p, n: A2 if p.z < 0.785 else A, suciedad((-AX, 0.04, 0.9), 0.05, "#55524a", 0.5, 8.0)), r=(0.058, 0.054, 0.047), hombro=0.06, sem=4.0, puno=0.008, mat="gabardina")
    t = arbol([ch]); orillas(t, ancho, A2, (1.02, 1.08, 1.13, 1.18, 1.23, 1.26))
    for s in (-1, 1): duro("solapa", parche(t, (s * 0.075, 0, 1.17), (s * 0.15, 1, 0), 0.044, 0.13, 0.005, 0.003, giro=s * 0.3), A2, r_torso, mat="gabardina")
    RO.botones(t, [(0.067, 0, z) for z in (1.03, 0.97, 0.91)], r_torso, r=0.008, color="#1c1e22", mat="plastico", nombre="botonU"); reflejo_espalda(t, 1.12, 0.036, 70)
    for s in (-1, 1): RO.bolsillo(t, (s * 0.11, 0, 0.93), (s * 0.2, 1, 0), r_torso, 0.08, 0.085, 0.013, A, A2, nombre="bolsilloW", broche="#1c1e22", pega=0.6, mat="gabardina")
    # el llavero de las cabinas al cinto, y la mascarilla
    f = F(8); f.toro((-0.18, 0.05, 0.835), 0.02, 0.0024, RY(PI / 2), n=18, m=5); [f.caja((-0.182, 0.035 + 0.013 * i, 0.795 + 0.004 * (i % 2)), (0.003, 0.009, 0.045), 0.001) for i in range(3)]; duro("llaves", f, "#a9a28c", r_fijo("hips"), mat="metal")
    colgada(t, "#33383a", "#8d9399", z=1.2)


def herido():
    # Hernán, el que Catalina encontró arriba de City Point: camisa a cuadros, chaleco de lana y jeans, con la pierna derecha rota bajo la rodilla.
    # Va a cara descubierta: la mascarilla de oxígeno, las tablillas y el cilindro los pone el juego (js/juego/hernan-vista.js)
    PIEL, LN, LN2, SAN = "#b07f5f", "#5f4a3c", "#46362c", "#3f0d0b"
    cabeza(PIEL, "#4a433d", ceno=0.55, cejas="#3a322c", iris="#3a2a1c", barba=0.55, melena_kw=dict(vol=0.35, grosor=0.0095, nuca=-0.35, lados=0.0, frente=0.8, n=46, sem=6.0))
    edad(0.65); manos(PIEL, estilo="fino")
    pan = pantalon(uso("#3f4c5c", suciedad((-LX, 0.045, 0.44), 0.09, "#4a4038", 0.7, 2.0), suciedad((LX, 0.05, 0.33), 0.075, SAN, 0.95, 4.0), suciedad((LX, -0.03, 0.26), 0.07, SAN, 0.9, 9.0)), r=1.04, sem=4.0, cadera=1.03, mat="mezclilla")
    botas("#4a3626", "#1f1a16", cana=0.12)
    cam = cuadros("#7a8792", "#a9a698", "#4a3a3a", 0.03); ancho = lambda z: 0.012 + 0.06 * ss(1.06, 1.26, z)
    def camisa(p, n):
        if p.z > 1.262 and abs(p.x) < (p.z - 1.25) * 1.1: return PIEL
        return (*hexc(cam(p, n)) , "algodon") if isinstance(cam(p, n), str) else cam(p, n)
    ch = torso(uso(abierta(LN, LN2, camisa, ancho, 0.0), suciedad((0.1, 0.1, 0.99), 0.075, SAN, 0.7, 6.0), suciedad((-0.08, 0.1, 1.08), 0.06, "#2c2822", 0.6, 3.0)), 0.174, 0.12, 0.87, cuello=0.022, tris=3300, sem=7.0, pecho=0.7, cintura=1.06, cadera=1.04, mat="lana")
    mangas(uso(lambda p, n: cam(p, n), suciedad((AX, 0.03, 0.82), 0.06, SAN, 0.75, 8.0), suciedad((-AX, 0.03, 0.86), 0.06, "#2c2822", 0.6, 5.0)), r=(0.055, 0.051, 0.044), hombro=0.058, sem=4.0, puno=0.009, mat="algodon")
    t = arbol([ch]); orillas(t, ancho, LN2, (0.89, 0.95, 1.01, 1.07, 1.13, 1.19, 1.25)); RO.botones(t, [(0.0, 0, z) for z in (1.08, 1.02, 0.96)], r_torso, r=0.0075, color="#26211c", mat="plastico", nombre="botonH")
    cinturon(t, 0.885, "#33261c", 0.034)


# telas reales: el detalle fino de cada una al hornear (rugosidad, metal y su trama)
def _fx_algodon(p, nh, base, k, rug, met, curv, ao):   # tejido plano fino: trama y urdimbre, y canto algo blanqueado
    return mezcla(base, (0.8, 0.8, 0.78), 0.18 * ss(0.12, 0.6, curv)), k * (1 + 0.05 * math.sin(p.z * 2300) * math.sin((p.x + p.y) * 2300) + 0.05 * nz(p * 140)), rug, met, nh + nvec(p * 520) * 0.04
def _fx_lana(p, nh, base, k, rug, met, curv, ao):      # punto de lana: columnas de puntos y pelusa
    return base, k * (0.94 + 0.2 * abs(math.sin(p.z * 900)) * abs(math.sin((p.x + p.y) * 700)) + 0.08 * nz(p * 200)), rug, met, nh + nvec(p * 330) * 0.16
def _fx_mezclilla(p, nh, base, k, rug, met, curv, ao): # sarga en diagonal, desteñida en los cantos
    return mezcla(base, (0.62, 0.66, 0.7), 0.3 * ss(0.1, 0.6, curv)), k * (1 + 0.08 * math.sin((p.x + p.z * 1.6) * 2400) + 0.07 * nz(p * 160)), rug, met, nh + nvec(p * 380) * 0.07
def _fx_gabardina(p, nh, base, k, rug, met, curv, ao): # sarga apretada de uniforme: brilla un poco donde se roza
    return base, k * (1 + 0.04 * math.sin((p.x - p.z * 1.4) * 3200) + 0.05 * nz(p * 90)), rug - 0.12 * ss(0.1, 0.5, curv), met, nh + nvec(p * 600) * 0.03
nz, nvec = noise.noise, noise.noise_vector
L.MATS.update({"algodon": (0.9, 0.0), "lana": (0.95, 0.0), "mezclilla": (0.85, 0.0), "gabardina": (0.72, 0.0)})
L.MAT_FX.update({"algodon": _fx_algodon, "lana": _fx_lana, "mezclilla": _fx_mezclilla, "gabardina": _fx_gabardina})


from personajes import CRUZ
S.SOBREVIVIENTES.update({"catalina": (catalina, ((7, 1, 7), 0.5)), "nacho": (nacho, ((11, 1, 7), 0.5)), "rosa": (rosa, ((7, 1, 9), 0.5)), "elba": (elba, ((9, 1, 7), 0.5)), "washington": (washington, ((11, 1, 9), 0.5)), "herido": (herido, ((9, 1, 9), 0.5))})

if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]; cual, sal = a[0], os.path.abspath(a[1]); lam = os.path.abspath(a[3]) if len(a) > 3 else ""
    if lam: os.environ["CV_GUARDA_TEXTURAS"] = "1"
    P.CUE += 0.014   # sin capucha ni máscara el cuello se ve entero: la cabeza va un poco más abajo
    datos = S.cuerpo_glb(cual, sal)
    if lam:
        L.foto(datos, lam)
        for r in datos[5]: os.remove(r)
    print("== LISTO", cual)
