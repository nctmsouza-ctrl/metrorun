from piezas import pauld, frontcloth, cuelga, r_cadena, ribbon, hose
R90 = math.radians(90)

def raya(c1, c2, a, u, n, largo, lado=Vector((0, 1, 0))):
    """bandas de peligro en diagonal, apagadas"""
    a = Vector(a); u = Vector(u).normalized(); l = lado.cross(u)
    def f(p, _n): return hexc(c1) if int(math.floor(((p - a).dot(u) + 0.6 * (p - a).dot(l)) / largo * n)) % 2 == 0 else hexc(c2)
    return f

def escudo_pinta(base, z0, z1):
    """escudo antidisturbios: policarbonato ahumado y rayado, ventana más oscura arriba, franja de cinta gastada abajo"""
    def f(p, n):
        v = (p.z - z0) / max(1e-4, z1 - z0); c = hexc(base)
        if 0.66 < v < 0.86 and abs(p.x) % 0.5 < 0.5: c = mezcla(c, "#14171a", 0.55)
        if 0.08 < v < 0.2: c = mezcla(c, "#a5592a" if int((p.x * 0.7 + p.z) * 22) % 2 else "#1b1b1c", 0.8 * ss(-0.3, 0.2, nz(p * 25)))
        c = mezcla(c, "#7c8085", 0.25 * ss(0.62, 0.8, nz(Vector((p.x * 80 + p.z * 200, p.y * 50, p.z * 30)))))
        return c
    return f

def cadena(pts, r=0.022, grosor=0.007, col=ACERO, bn="chest"):
    """cadena de eslabones a lo largo de una curva"""
    Q = curva(pts, 10); L_ = sum((Q[i + 1] - Q[i]).length for i in range(len(Q) - 1)); paso = r * 1.55; n = int(L_ / paso); k = 0; acc = 0.0; i = 0
    for j in range(n):
        d = j * paso
        while i < len(Q) - 2 and acc + (Q[i + 1] - Q[i]).length < d: acc += (Q[i + 1] - Q[i]).length; i += 1
        t = (Q[i + 1] - Q[i]); u = (d - acc) / max(1e-6, t.length); p = Q[i] + t * u; q = Vector((0, 0, 1)).rotation_difference(t.normalized()).to_euler()
        e_ = Euler((q.x, q.y, q.z)); e_.rotate_axis("Z", (j % 2) * R90); e_.rotate_axis("X", R90)
        tor(r * 0.62, grosor, tuple(p), col, bn, rot=tuple(e_), esc=(1, 1.6, 1), mat="chapa")

def arma():
    # ---------------- cabeza: casco de desactivación hundido entre los hombros, rendija de visor y respirador doble
    cy2(0.21, 0.09, (0, -0.01, 1.255), ESC2, "chest", r2=0.17, bev=0.02, mat="pintura")            # gola de acero
    tor(0.175, 0.035, (0, -0.01, 1.30), LONA2, "chest", mat="lona")                                  # cuello acolchado
    domo((0, 0.035, 1.32), 0.155, 0.17, 0.215, ESC2, "neck", mat="pintura", cresta=0.012, labio=0.016)  # casco
    box((0, 0.165, 1.43), (0.2, 0.06, 0.045), ESC, "neck", bev=0.014, curva=3.0, mat="pintura")      # ceja del casco
    box((0, 0.188, 1.395), (0.17, 0.02, 0.026), "#2a1f12", "neck", bev=0.006, curva=3.0, mat="plastico")   # rendija del visor (vidrio ámbar oscuro)
    box((0, 0.196, 1.395), (0.13, 0.012, 0.009), "#c78a35", "neck", bev=0.002, curva=3.0, mat="plastico")
    box((0, 0.19, 1.335), (0.13, 0.08, 0.075), GOMA, "neck", bev=0.025, mat="goma")                  # respirador
    for sx in (1, -1):
        cy2(0.042, 0.065, (sx * 0.095, 0.2, 1.32), ACERO, "neck", rot=(R90 * 0.75, 0, sx * -0.55), bev=0.008, mat="chapa")
        cy2(0.034, 0.012, (sx * 0.112, 0.227, 1.327), NAR, "neck", rot=(R90 * 0.75, 0, sx * -0.55), bev=0.003, mat="pintura")
        tube([(sx * 0.1, 0.17, 1.29), (sx * 0.2, 0.14, 1.25), (sx * 0.27, -0.05, 1.3), (sx * 0.2, -0.28, 1.32)], 0.022, GOMA, "chest", mat="goma")
    rv([(sx * 0.135, 0.12, 1.385) for sx in (1, -1)], "neck", 0.009)

    # ---------------- peto: dos escudos antidisturbios soldados en V, con flejes oxidados y remaches
    fy = lambda u: 1.0
    a = concha("chest", 0.98, 1.23, -1.35, 0.18, escudo_pinta(ESC, 0.98, 1.23), g=0.024, sep=0.012, mat="plastico", nu=12, nv=8, bulto=lambda u, v: 0.01 * math.sin(v * math.pi))
    b = concha("chest", 0.94, 1.20, -0.18, 1.35, escudo_pinta(ESC, 0.94, 1.20), g=0.024, sep=0.042, mat="plastico", nu=12, nv=8, bulto=lambda u, v: 0.01 * math.sin(v * math.pi))
    for o in (a, b):
        franja(o, 0.0, 0.0, GOMA, g=0.006)
    franja(a, 0.975, 0.995, GOMA, g=0.008, mat="goma"); franja(a, 1.21, 1.23, GOMA, g=0.008, mat="goma")
    franja(b, 0.94, 0.96, GOMA, g=0.008, mat="goma"); franja(b, 1.18, 1.20, GOMA, g=0.008, mat="goma")
    f1 = franja(b, 1.04, 1.08, OXI, g=0.008, mat="chapa", u0=0.0, u1=0.85); f2 = franja(a, 1.12, 1.16, OXI, g=0.008, mat="chapa", u0=0.15, u1=1.0)
    remaches(b, [(u, 0.42) for u in (0.08, 0.3, 0.52, 0.74)], "chest", 0.011); remaches(a, [(u, 0.66) for u in (0.3, 0.52, 0.74, 0.92)], "chest", 0.011)
    # vientre: chaleco de lona acolchada y cinturón de carga con hebilla de placa
    concha("spine", 0.82, 0.99, -1.5, 1.5, LONA2, g=0.016, sep=0.004, mat="lona", nu=14, nv=5, bulto=lambda u, v: 0.008 * abs(math.sin(u * math.pi * 7)))
    cinta("hips", 0.80, col="#2a1d14", ancho=0.075, mat="cuero", grosor=0.01, rmax=0.5)
    box((0, frente(0, 0.80, 0.1, 0.08) + 0.02, 0.80), (0.16, 0.025, 0.1), ACERO, "hips", bev=0.008, mat="chapa", panel=True)
    cadena([(-0.36, 0.14, 1.22), (-0.2, 0.27, 1.03), (0.1, 0.27, 0.9), (0.32, 0.2, 0.82)], r=0.03, grosor=0.008)

    # ---------------- hombros: escudos doblados sobre el hombro, el izquierdo en tres capas
    for sd in (1, -1):
        bn = "sh" + ("R" if sd > 0 else "L"); x = sd * (e.SX + 0.05)
        capas = 3 if sd < 0 else 2
        for k in range(capas):
            domo((x + sd * 0.02 * k, 0, 1.30 - 0.075 * k), 0.2 - 0.012 * k, 0.215 - 0.01 * k, 0.11, ESC if k == 0 else ESC2, bn, rot=(0, sd * math.radians(22 + 10 * k), 0), mat="plastico" if k == 0 else "pintura", cresta=0.02 if k == 0 else 0, labio=0.018)
        tor(0.19, 0.008, (x, 0, 1.305), GOMA, bn, rot=(0, sd * math.radians(22), 0), esc=(1, 1.1, 1), mat="goma")
        box((x + sd * 0.05, 0.0, 1.405), (0.06, 0.24, 0.025), OXI, bn, rot=(0, sd * math.radians(22), 0), bev=0.006, mat="chapa")
        rv([(x + sd * 0.05, yy, 1.42) for yy in (-0.08, 0.08)], bn, 0.01)
    box((-(e.SX + 0.16), 0.0, 1.22), (0.02, 0.2, 0.05), raya(NAR, NEG, (0, -0.1, 1.2), (0, 1, 0), 6, 0.2, Vector((1, 0, 0))), "shL", rot=(0, -math.radians(55), 0), bev=0.004, mat="pintura")

    # ---------------- brazo derecho: el ariete (tope hidráulico de vagón de metro)
    xr = e.SX + 0.0; zc = 0.955
    for zz in (1.08, 1.0): cinta("shR", zz, col=OXI, ancho=0.04, mat="chapa", grosor=0.008, rmax=0.3)
    cy2(0.115, 0.13, (xr, 0, zc), ACERO, "elR", rot=(0, R90, 0), bev=0.02, mat="chapa")             # codo
    cy2(0.06, 0.16, (xr, 0, zc), GOMA, "elR", rot=(0, R90, 0), bev=0.01, mat="goma")
    cy2(0.16, 0.34, (xr, 0.01, 0.76), ACERO, "elR", r2=0.145, bev=0.025, mat="chapa")             # carcasa del pistón (traga la mano)
    for zz in (0.88, 0.80, 0.70): tor(0.158 + (0.88 - zz) * 0.05, 0.012, (xr, 0.01, zz), OXI, "elR", mat="chapa")
    rv([(xr + math.sin(t) * 0.17, 0.01 + math.cos(t) * 0.17, 0.86) for t in (0.5, 1.6, 2.7, 3.8, 4.9, 6.0)], "elR", 0.009, d=(0, 1, 0))
    cy2(0.20, 0.035, (xr, 0.01, 0.585), raya(NAR, NEG, (xr, 0, 0.585), (1, 0, 0), 10, 0.4), "elR", bev=0.006, mat="pintura")   # anillo de peligro
    cy2(0.21, 0.07, (xr, 0.01, 0.535), ACERO, "elR", bev=0.02, mat="chapa")                        # plato del tope
    cy2(0.17, 0.035, (xr, 0.01, 0.49), GOMA, "elR", bev=0.012, mat="goma")                          # goma de choque
    for sx, sy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        if (sx, sy) == (-1, 0): continue
        x0, y0 = xr + sx * 0.175, 0.01 + sy * 0.175
        cy2(0.026, 0.22, (x0, y0, 0.70), ACERO, "elR", bev=0.006, mat="chapa"); cy2(0.015, 0.16, (x0, y0, 0.55 + 0.04), CROMO, "elR", bev=0.003, mat="cromo")
    tube([(xr + 0.12, -0.08, 0.86), (xr + 0.2, -0.16, 1.0), (xr + 0.08, -0.3, 1.18), (0.22, -0.36, 1.2)], 0.024, GOMA, "elR", mat="goma")

    # ---------------- brazo izquierdo: guantelete de chapa y puño blindado
    xl = -(e.SX)
    for zz in (1.08,): cinta("shL", zz, col=OXI, ancho=0.04, mat="chapa", grosor=0.008, rmax=0.3)
    concha("elL", 0.70, 0.93, -2.6, 2.6, ACERO, g=0.02, sep=0.006, mat="chapa", nu=14, nv=5, rmax=0.35)
    box((xl, 0.03, 0.615), (0.17, 0.19, 0.16), ACERO, "wrL", bev=0.045, mat="chapa")
    box((xl, 0.12, 0.62), (0.15, 0.04, 0.05), OXI, "wrL", bev=0.012, mat="chapa")
    for k in range(4): box((xl - 0.054 + k * 0.036, 0.135, 0.585), (0.03, 0.035, 0.035), ACERO, "wrL", bev=0.01, mat="chapa")
    # escudo grande atado al antebrazo, por fuera
    o = concha("elL", 0.52, 1.0, -2.5, -0.9, escudo_pinta(ESC, 0.52, 1.0), g=0.026, sep=0.05, mat="plastico", nu=8, nv=8, rmax=0.4, alisa=6, recto=True)
    franja(o, 0.52, 0.545, GOMA, g=0.01, mat="goma"); franja(o, 0.975, 1.0, GOMA, g=0.01, mat="goma"); franja(o, 0.75, 0.79, OXI, g=0.01, mat="chapa")
    remaches(o, [(u, v) for u in (0.2, 0.8) for v in (0.48, 0.52)], "elL", 0.011)

    # ---------------- espalda: dos tanques del compresor en su bastidor, con cinta de peligro
    for sx in (1, -1):
        cy2(0.105, 0.46, (sx * 0.13, -0.36, 1.12), "#7c5130", "chest", bev=0.05, mat="pintura")
        tor(0.106, 0.008, (sx * 0.13, -0.36, 1.25), OXI, "chest", mat="chapa"); tor(0.106, 0.008, (sx * 0.13, -0.36, 0.99), OXI, "chest", mat="chapa")
        cy2(0.03, 0.05, (sx * 0.13, -0.36, 1.375), ACERO, "chest", bev=0.008, mat="chapa")
    box((0, -0.27, 1.12), (0.48, 0.05, 0.5), ESC2, "chest", bev=0.015, mat="pintura")
    box((0, -0.36, 1.32), (0.5, 0.06, 0.04), raya(NAR, NEG, (-0.25, -0.36, 1.32), (1, 0, 0), 9, 0.5), "chest", bev=0.006, mat="pintura")

    # ---------------- piernas: rodilleras, espinilleras de escudo y punteras de acero
    for sd in (1, -1):
        b = "R" if sd > 0 else "L"; x = eje("kn" + b, 0.42, 0.03)[0]; yf = frente(x, 0.44, 0.08, 0.08)
        sph((x, yf + 0.02, 0.44), (0.095, 0.05, 0.1), ESC, "kn" + b, mat="plastico"); tor(0.08, 0.008, (x, yf + 0.04, 0.44), GOMA, "kn" + b, rot=(R90, 0, 0), esc=(1, 1.2, 1), mat="goma")
        o = concha("kn" + b, 0.14, 0.38, -2.5, 2.5, ESC2, g=0.02, sep=0.006, mat="pintura", nu=14, nv=6); franja(o, 0.36, 0.38, OXI, g=0.006, mat="chapa"); remaches(o, [(0.2, 0.8), (0.8, 0.8), (0.2, 0.25), (0.8, 0.25)], "kn" + b, 0.009)
        o = concha("th" + b, 0.50, 0.74, sd * 0.2 - 0.9, sd * 0.2 + 0.9, ESC, g=0.02, sep=0.01, mat="plastico", nu=9, nv=6); franja(o, 0.72, 0.74, GOMA, g=0.006, mat="goma")
        xa, ya, ra = eje("an" + b, 0.07, 0.04); yt = frente(xa, 0.05, 0.12, 0.05)
        box((xa, yt - 0.05, 0.06), (0.17, 0.13, 0.09), ACERO, "to" + b, bev=0.035, mat="chapa"); box((xa, yt - 0.05, 0.11), (0.15, 0.1, 0.02), OXI, "to" + b, bev=0.006, mat="chapa")
        o = concha("kn" + b, 0.15, 0.37, math.pi - 1.3, math.pi + 1.3, ESC2, g=0.018, sep=0.006, mat="pintura", nu=9, nv=5, rmax=0.35); franja(o, 0.35, 0.37, OXI, g=0.006, mat="chapa")
        concha("an" + b, 0.06, 0.17, -2.9, 2.9, ESC2, g=0.016, sep=0.006, mat="pintura", nu=12, nv=4)
        cinta("th" + b, 0.66, col="#2a1d14", ancho=0.035, mat="cuero", grosor=0.006, rmax=0.35)
    o = concha("hips", 0.56, 0.78, -0.55, 0.55, escudo_pinta(ESC2, 0.56, 0.78), g=0.02, sep=0.03, mat="plastico", nu=8, nv=6, rmax=0.5); franja(o, 0.56, 0.58, GOMA, g=0.008, mat="goma"); remaches(o, [(0.15, 0.85), (0.85, 0.85)], "hips", 0.01)
    for sx in (1, -1):
        ribbon([(sx * 0.30, 0.10, 0.80), (sx * 0.33, 0.13, 0.62), (sx * 0.34, 0.14, 0.45), (sx * 0.35, 0.13, 0.32)], 0.09, "#4a4733", "hips", "lona%s" % ("R" if sx > 0 else "L"), mat="lona")
    for zz in (1.395,): pass
    box((0, 0.02, 1.54), (0.045, 0.30, 0.03), NAR, "neck", bev=0.006, curva=0.0, mat="pintura")
