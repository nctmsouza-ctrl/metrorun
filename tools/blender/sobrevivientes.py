# Metrorunners · tools/blender/sobrevivientes.py — quien eres antes de elegir vocación: la vecina y el trabajador, hechos con las mismas piezas de personajes.py.
# Llevan puesto lo que Elisa les dejó en la intro: su filtro (aro dorado y la calcomanía de su hija) y la credencial de runner. Sin neón.
# Uso (desde la raíz del repo): blender -b -P tools/blender/sobrevivientes.py -- <vecina|trabajador> <carpeta .glb> [carpeta retratos] [lamina.jpg]
#   deja p_<cuál>.glb en modelos/trajes; luego: npm run trajes <cuál>. La primera persona usa estos mismos brazos
# extras.cuerpo: cuánto se ensancha en el juego, la misma cuenta de los trajes (js/juego/trajes.js).
import sys, os, math
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQ, os.path.join(AQ, "trajes")]
import personajes as P
from personajes import *
import cuerpo as C

FUERZA = 0.8
CUERPO = {"f": FUERZA, "sh": round(0.03 * FUERZA, 4), "lg": round(0.014 * FUERZA, 4), "pie": round(0.08 * FUERZA, 4),
          "t": {k: [round(1 + (a - 1) * FUERZA, 4), round(1 + (b - 1) * FUERZA, 4)] for k, (a, b) in C.TRONCO.items()}, "m": {k: round(1 + (v - 1) * FUERZA * 0.7, 4) for k, v in C.MIEMBRO.items()}}


def filtro_elias():
    """un solo filtro grande al frente, aro dorado y la calcomanía rosada de su hija"""
    tree, an, fr = MASC.respirador("#2b2e30", yg=dict(w=0.05, h=0.042, g=0.01, color="#24272a"), correa="#3a3d40", metal="#8d9399")
    c = Vector((0, fr + 0.001, 1.413)); d = Vector((0, 1, -0.16)).normalized(); M = MASC._marco(c, d); R, Lg = 0.036, 0.034
    x, y = MASC.cartucho(R, Lg, 0.014, 28, "rejilla"); MASC.monta("filtroE", x, y, M, MASC.color_cartucho(R, Lg, "#33383a", barra="#565d60", etiqueta="#c9a24a", tipo="rejilla"), "plastico")
    q = M @ Vector((0.0, R + 0.0012, Lg * 0.5)); duro("calco", F().caja(tuple(q), (0.024, 0.017, 0.0022), 0.0006), "#d86a8a", r_fijo("head"), mat="plastico")


def credencial(t, x=0.0, z=1.095, cuello=0.0):
    """la credencial de runner de Elisa, colgada al cuello"""
    y = toca(t, (x, 0, z), (0, 1, 0)).y + 0.01
    for s in (-1, 1):
        pts = [(s * (0.062 + cuello), 0.02, 1.312)] + [tuple(toca(t, (s * k + x * (1 - k / 0.06), 0, zz), (0, 1, 0)) + Vector((0, 0.005, 0))) for k, zz in ((0.052, 1.262), (0.038, 1.215), (0.02, 1.165))] + [(x, y, z + 0.043)]
        duro("cinta", F(6).tubo(pts, 0.0035), "#a33a2c", r_torso, liso=True)
    def col(p, n):
        u, v = p.x - x, p.z - z
        if v > 0.02: return "#a33a2c"
        if -0.018 < u < 0.002 and -0.022 < v < 0.012: return "#5c6468"
        return "#2a2d30" if 0.006 < u < 0.019 and int((v + 0.05) * 160) % 2 else "#dcd8ca"
    duro("credencial", F().caja((x, y, z), (0.052, 0.005, 0.076), 0.002), col, r_torso, mat="plastico")


def mochila(c, c2, w=0.25, h=0.33, y=-0.165, z=1.07):
    f = F(); f.caja((0, y, z), (w, 0.12, h), 0.045).esf((0, y - 0.05, z - 0.06), (w * 0.37, 0.04, 0.09))
    def col(p, n):
        if p.y < y - 0.03:
            d = abs(math.hypot(p.x, max(0.0, p.z - z - 0.02)) - w * 0.36)
            if d < 0.004 and p.z > z: return (*hexc("#8a8f92"), "metal")
            if p.z < z - 0.01: return raya(c2, min(w * 0.36 - abs(p.x), p.z - (z - h * 0.42), z - 0.015 - p.z), 0.002)
        return c
    blando("mochila", f, uso(col, suciedad((0.05, y - 0.06, z - 0.12), 0.08, "#33302a", 0.5, 2.0)), r_fijo("pack"), tris=700, voxel=0.006, suav=4, pliegue=pliegues(0.004, 18, 12, 4))
    duro("asa", F(6).tubo([(-0.03, y, z + h / 2 - 0.005), (-0.025, y, z + h / 2 + 0.025), (0.025, y, z + h / 2 + 0.025), (0.03, y, z + h / 2 - 0.005)], 0.007), c2, r_fijo("pack"), liso=True)


def vecina():
    PIEL, PELO = "#b98562", "#2a1c17"; J, J2, H, H2 = "#566173", "#444e5e", "#8b857a", "#6f6a61"
    cabeza(PIEL, None, ceno=0.3, cejas="#231a15", fem=True, iris="#5a3d24", corte=lambda p: ss(1.518, 1.536, p.z - 0.2 * abs(p.x))); filtro_elias()
    for s in (-1, 1):   # dos mechones que se le escapan de la capucha
        f = F(8); f.tubo([(s * 0.024, 0.068, 1.556), (s * 0.056, 0.076, 1.525), (s * 0.074, 0.062, 1.482), (s * 0.078, 0.052, 1.435), (s * 0.07, 0.052, 1.392)], [0.008, 0.012, 0.0125, 0.0105, 0.005]).tubo([(s * 0.03, 0.062, 1.558), (s * 0.066, 0.064, 1.52), (s * 0.082, 0.048, 1.47), (s * 0.082, 0.04, 1.42)], [0.008, 0.011, 0.011, 0.005])
        blando("mechon", f, PELO, r_fijo("head"), tris=220, voxel=0.003, suav=2, mat="pelo", prio=1.2)
    f = F(); f.esf((0, -0.03, 1.5), (0.099, 0.1, 0.116)).esf((0, -0.05, 1.37), (0.086, 0.072, 0.07)).toro((0, 0.045, 1.478), 0.094, 0.013, RX(PI / 2 - 0.18), (1, 1.18, 1)).esf((0, -0.1, 1.44), (0.05, 0.05, 0.07)).toro((0, -0.014, 1.335), 0.072, 0.027, RX(-0.12), (1, 1.1, 1.45))
    for k in (-1, 1): f.esf((k * 0.087, 0.012, 1.45), (0.019, 0.058, 0.098)).esf((k * 0.055, 0.016, 1.553), (0.036, 0.052, 0.045))   # los lados, hasta el borde: sin esto asomaban las orejas
    blando("capucha", f, lambda p, n: H2 if (p.y > 0.05 and abs(p.z - 1.48) < 0.13) else H, r_fijo("head"), tris=1500, voxel=0.005, suav=4, pliegue=pliegues(0.004, 22, 12, 8))
    manos("#4a4642", "#3a3734", estilo="fino")
    pan = pantalon(uso("#3b414b", rotura("f", (LX - 0.026, 0.462), (LX + 0.028, 0.45), 0.011, PIEL), suciedad((-LX, 0.045, 0.45), 0.08, "#5a4a3a", 0.6, 1.0), suciedad((LX, 0.03, 0.3), 0.07, "#4f4336", 0.6, 3.0)), r=0.98, sem=2.0, cadera=1.02)
    botas("#a9a395", "#d3cec0", cana=0.135, puntera="#d3cec0", mat="tela")
    def ancho(z): return 0.052 + 0.03 * ss(1.1, 0.9, z)
    def col(p, n):   # chaqueta de mezclilla abierta sobre el polerón
        s = 1 if p.x > 0 else -1; b = ancho(p.z)
        if p.y > 0.02 and abs(p.x) < b:
            if p.z > 0.93 and p.z < 1.04: # bolsillo canguro
                return costura(costura(H, n, p.z - 1.03, (0, 0, 1), p.x, hilo="#5f5a52"), n, abs(p.x) - 0.05 - (1.04 - p.z) * 0.25, (s, 0, 0), p.z, hilo="#5f5a52")
            return canto(H, n, b - abs(p.x), (-s, 0, 0), 0.007, 1.0, 0.6)
        if p.z < 0.905: return J2
        c = J
        if p.y > 0.02: c = costura(c, n, abs(p.x) - b - 0.014, (s, 0, 0), p.z, hilo="#c39a5a"); c = costura(c, n, p.z - 1.205, (0, 0, 1), p.x, hilo="#c39a5a")
        return c
    ch = torso(uso(col, suciedad((0.11, 0.09, 0.98), 0.07, "#3a332b", 0.55, 6.0), suciedad((-0.08, -0.1, 1.1), 0.08, "#3a332b", 0.5, 4.0), remiendo("b", 0.085, 1.0, 0.04, 0.04, "#7a6a55", 0.2)), 0.16, 0.107, 0.88, cuello=0.025, tris=3400, sem=5.0, busto=0.75, cintura=0.93)
    mangas(uso(lambda p, n: H2 if p.z < 0.785 else J, remiendo("r", 0.0, 0.955, 0.03, 0.04, "#7a6a55", 0.1)), r=(0.052, 0.049, 0.043), hombro=0.054, sem=4.0, puno=0.009)
    t = arbol([ch]); tp = arbol([pan])
    for s in (-1, 1):   # borde de la chaqueta con volumen, cuello de mezclilla y cordón del polerón
        pts = [tuple(toca(t, (s * (ancho(z) + 0.003), 0, z), (0, 1, 0)) + Vector((0, 0.002, 0))) for z in (0.9, 0.95, 1.0, 1.05, 1.1, 1.15, 1.2, 1.24)]
        duro("canto", F(8).tubo(pts, 0.0065), J2, r_torso, liso=True)
        pts = [tuple(toca(t, (s * k, 0, z), (0, 1, 0)) + Vector((0, 0.004, 0))) for k, z in ((0.03, 1.27), (0.031, 1.22), (0.028, 1.17), (0.03, 1.14 - 0.02 * s))]
        duro("cordon", F(6).tubo(pts, 0.0028), "#c9c2b2", r_torso, liso=True)
        RO.bolsillo(t, (s * 0.118, 0, 0.985), (s * 0.45, 1, 0), r_torso, 0.066, 0.07, 0.009, J, J2, nombre="bolsilloP", broche="#b08a3c", pega=0.6)
    tirantes(t, "#33373a", 0.098, 0.032); mochila("#4b5148", "#3a3f39", w=0.235); credencial(t, 0.0, 1.085)
    duro("huincha", banda(tp, (-LX, 0, 0.4), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.03, 0.002, sep=0.0015, n=20, rmax=0.09), "#8f959a", r_piernas, mat="plastico")


def trabajador():
    PIEL = "#a8744f"; O, O2, G = "#6a6a4e", "#54543f", "#4b4640"
    cabeza(PIEL, "#1d1613", ceno=0.7, barba=0.75, cejas="#1d1613", melena_kw=dict(vol=0.15, grosor=0.008, nuca=-0.35, lados=-0.02, frente=0.9)); filtro_elias()
    manos("#8a6a45", "#6b4f33", estilo="obra")
    pan = pantalon(uso(G, suciedad((LX, 0.045, 0.45), 0.08, "#2e2822", 0.65, 1.0), remiendo("f", -LX, 0.46, 0.045, 0.055, "#5f5a50", 0.05)), r=1.1, sem=3.0, doble=True)
    botas("#4a382a", "#1c1815", cana=0.2, puntera="#5c4836"); tp = arbol([pan])
    for s in (-1, 1): RO.bolsillo(tp, (s * (LX + 0.02), -0.004, 0.61), (s, 0, 0), r_piernas, 0.088, 0.115, 0.017, G, nombre="bolsilloC", broche="#6d7378", pega=0.5)
    ch = torso(uso(lambda p, n: O2 if p.z > 1.268 or p.z < 0.89 else O, suciedad((0.07, 0.11, 1.0), 0.07, "#2e2a20", 0.6, 6.0), suciedad((-0.06, -0.1, 1.05), 0.09, "#2e2a20", 0.5, 7.0), remiendo("f", -0.105, 1.0, 0.035, 0.04, "#7d7a5c", -0.15)), 0.18, 0.12, 0.85, cuello=0.026, tris=3200, sem=6.0, pecho=0.8)
    mangas(uso(lambda p, n: O2 if p.z < 0.78 else O, suciedad((-AX, 0.04, 0.87), 0.06, "#2e2a20", 0.6, 8.0)), r=(0.06, 0.057, 0.05), hombro=0.062, sem=4.0, puno=0.009)
    t = arbol([ch]); tm = arbol(partes("manga"))
    for s in (-1, 1): RO.bolsillo(t, (s * 0.1, 0, 1.12), (s * 0.2, 1, 0), r_torso, 0.078, 0.086, 0.012, O, O2, nombre="bolsilloP", broche="#8f8a70", pega=0.6); RO.bolsillo(t, (s * 0.1, 0, 0.955), (s * 0.3, 1, 0), r_torso, 0.09, 0.09, 0.013, O, O2, nombre="bolsilloB", broche="#8f8a70", pega=0.6)
    RO.cremallera(t, 0.0, 0.885, 1.25, r_torso, cinta="#33332a", diente="#a8a698"); reflejo_espalda(t, 1.17, 0.036, 70); cintas(tm, [1.06])
    f = F(); f.toro((0, -0.006, 1.335), 0.066, 0.022, RX(-0.1), (1, 1.1, 1.6)).toro((0, 0.0, 1.312), 0.071, 0.017, RX(-0.24), (1, 1.12, 1.4)).esf((0.012, 0.082, 1.295), (0.036, 0.018, 0.034))
    def cb(p, n): return "#6f4638" if int((p.z + 0.35 * p.y) * 210) % 5 == 0 else "#8a5b48"
    blando("panuelo", f, cb, r_fijo("chest"), tris=560, voxel=0.0045, suav=3, pliegue=pliegues(0.005, 45, 14, 3))
    f = F().torno([(0, -0.01), (0.087, -0.01), (0.092, 0.0), (0.092, 0.045), (0.082, 0.085), (0.056, 0.11), (0, 0.118)], (0, -0.01, 1.518), 26, (1, 1.16), RX(0.16))
    blando("gorro", f, "#3d4247", r_fijo("head"), tris=900, voxel=0.004, suav=2, pliegue=lambda p: 0.0026 * math.sin(math.atan2(p.y, p.x) * 30)); duro("gorroV", F().toro((0, -0.008, 1.527), 0.0905, 0.0085, RX(0.16), (1, 1.16, 2.6), n=26, m=6), "#33383c", r_fijo("head"), liso=True)
    correa_cruzada(t, (-0.115, 0, 1.272), (0.165, 0, 0.92), "#3b2f26", 0.036); credencial(arbol([ch] + partes("correa")), -0.03, 1.02)
    f = F(); f.caja((0.17, -0.1, 0.86), (0.1, 0.2, 0.19), 0.04); blando("bolso", f, uso("#5b4a38", lambda p, c: "#46382a" if p.z > 0.875 else None), r_fijo("hips"), tris=520, voxel=0.006, suav=4, pliegue=pliegues(0.004, 18, 12, 9))


SOBREVIVIENTES = {"vecina": (vecina, ((7, 1, 7), 0.5)), "trabajador": (trabajador, ((11, 1, 7), 0.5))}


def cuerpo_glb(nombre, sal):
    fn, (sem, lado) = SOBREVIVIENTES[nombre]; bpy.ops.wm.read_factory_settings(use_empty=True); L.PARTES.clear(); L.TEXTURA = int(os.environ.get("CV_TEXTURA", "2048"))
    L.HUESOS, L.ORDEN = dict(HUESOS_PERSONA), list(HUESOS_PERSONA); L.SEM, L.LADO = sem, lado; fn(); piv = Vector((0, -0.005, 1.335))
    for pt in L.PARTES:   # el mismo tamaño de cabeza que las vocaciones (personajes.py)
        if not set(pt.regla(Vector((0, 0, 1.5)))) <= {"head", "hair", "neck"}: continue
        if callable(pt.color): pt.color = (lambda p, n, c=pt.color: c(piv + (p - piv + Vector((0, 0, P.CUE))) / P.CAB if p.z > 1.345 else p, n))
        for bm in (pt.bm, pt.alta):
            if bm is None: continue
            for v in bm.verts:
                t = ss(1.3, 1.36, v.co.z)
                if t > 0: v.co = piv + (v.co - piv) * (1 + (P.CAB - 1) * t) - Vector((0, 0, P.CUE * t))
    return L.terminar(os.path.join(sal, "p_%s.glb" % nombre), mugre=0.5, extras={"agarre": [round(c, 5) for c in AG_D], "agarreI": [round(c, 5) for c in AG_I], "agarreR": AG_R, "cuerpo": CUERPO})


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]; cual, sal = a[0], os.path.abspath(a[1])
    fotos = len(a) > 3 or len(a) > 2 and a[2] != "-"
    if fotos: os.environ["CV_GUARDA_TEXTURAS"] = "1"
    datos = cuerpo_glb(cual, sal)
    if fotos:
        L.foto(datos, os.path.abspath(a[3]) if len(a) > 3 else "", retrato=os.path.join(os.path.abspath(a[2]), cual + ".jpg") if a[2] != "-" else None)
        for r in datos[5]: os.remove(r)
        del os.environ["CV_GUARDA_TEXTURAS"]
    print("== LISTO", cual)
