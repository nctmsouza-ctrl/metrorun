# LA HORA PUNTA — una ola de cientos de pasajeros fundidos, 12 m de alto, que rompe hacia adelante. Adentro, en el hueco de la ola, la nariz rota de un carro del
# metro con tres luces de cabina todavía prendidas. Brazos que salen por todos lados, pasamanos como costillas y dos brazos enormes hechos de gente. Sin letras ni número.
from comun import *
HU = {"base": (None, (0, -0.8, 0.9)), "tr0": ("base", (0, -1.5, 2.4)), "tr1": ("tr0", (0, -1.6, 4.4)), "tr2": ("tr1", (0, -1.3, 6.4)), "tr3": ("tr2", (0, -0.7, 8.4)), "cr1": ("tr3", (0, 0.5, 10.1)), "cr2": ("cr1", (0, 2.2, 10.9)),
      "cab": ("tr1", (0, 0.2, 6.5)), "lab": ("tr1", (0, 0.6, 5.0))}
PU = {"cr2": (0, 4.3, 10.3), "cab": (0, 1.5, 6.5), "lab": (0, 2.2, 4.7)}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("tr2", (s * 1.9, -0.5, 7.7)); HU["el" + n] = ("sh" + n, (s * 4.0, 0.2, 5.6)); HU["wr" + n] = ("el" + n, (s * 4.1, 2.2, 3.4)); HU["de" + n] = ("wr" + n, (s * 4.0, 2.9, 2.2)); PU["de" + n] = (s * 3.9, 3.3, 1.1)
LUZ = ((-0.6, 6.25, 0.3), (0.6, 6.25, 0.3), (0.0, 7.25, 0.34))   # las tres luces, cada una con su hueso: al romperse, el juego la achica y queda el hoyo
for k, (x, z, r) in enumerate(LUZ): HU["lu%d" % k] = ("cab", (x, -0.12, z)); PU["lu%d" % k] = (x, 0.1, z)
for k in range(6): a = R_(30 + 60 * k); HU["fa%d" % k] = ("base", (math.sin(a) * 2.0, -0.8 + math.cos(a) * 2.2, 0.8)); PU["fa%d" % k] = (math.sin(a) * 4.2, -0.8 + math.cos(a) * 4.4, 0.3)
# grupos de gente que se mueven por su cuenta: hueso del tronco, altura, hacia dónde miran (grados, 0 = adelante)
GR = [("tr0", 2.6, 60), ("tr0", 2.8, -70), ("tr1", 4.3, 95), ("tr1", 4.5, -100), ("tr1", 4.6, 178), ("tr2", 6.6, 130), ("tr2", 6.8, -130), ("tr3", 8.8, 100), ("tr3", 8.9, -95), ("tr3", 8.9, 180)]
TRIS = 0.95; TEX = 2048; MUGRE = 0.16
EJE = [(0.6, 0, 3.1, 2.9), (1.6, -0.8, 2.75, 2.15), (3.0, -1.5, 2.5, 1.75), (4.6, -1.7, 2.35, 1.6), (6.2, -1.5, 2.25, 1.5), (7.8, -1.0, 2.15, 1.35), (9.2, -0.2, 1.95, 1.15), (10.2, 0.9, 1.65, 0.85)]   # altura, y, medio ancho, medio fondo
def en_eje(z):
    for a, b in zip(EJE, EJE[1:]):
        if z <= b[0]: t = max(0, (z - a[0]) / (b[0] - a[0])); return [a[i] + (b[i] - a[i]) * t for i in range(1, 4)]
    return list(EJE[-1][1:])
def en_borde(z, g, q=1.0): y, w, d = en_eje(z); a = R_(g); return V((math.sin(a) * w * q, y + math.cos(a) * d * q, z)), V((math.sin(a) / w, math.cos(a) / d, 0)).normalized()
for k, (pa, z, g) in enumerate(GR): p, n = en_borde(z, g, 0.8); HU["g%d" % k] = (pa, tuple(p)); PU["g%d" % k] = tuple(p + n * 1.3 + V((0, 0, 0.3)))
TRONCO = ["base", "tr0", "tr1", "tr2", "tr3", "cr1", "cr2"]
ROPA = [("#6f8296", "#3d4856"), ("#a2763f", "#5c4226"), ("#5f7d6d", "#33443b"), ("#8f4c44", "#4f2827"), ("#b5aa94", "#6d6453"), ("#4d5680", "#2a2f49"), ("#94928f", "#545250"), ("#75597f", "#3f3145"), ("#c9c3b4", "#7b7468"), ("#3c3f45", "#222428")]
PIEL = [carne(sem=3), carne("#a08a78", "#5e4a48", sem=5), carne("#8a7264", "#4b3a3a", sem=8), carne("#b7aaa0", "#776669", sem=11)]


def masa(p, n):   # gente apretada hasta volverse una sola cosa: paños de ropa, piel entre medio y hendiduras casi negras
    i = int((nz(p * 0.75 + V((3, 7, 1))) + 1) * 6.5) % 8; c = mezcla(mezcla(*ROPA[i], 0.5 + 0.5 * nz(p * 4)), "#1d1918", 0.12); v = nz(p * 1.7 + V((9, 2, 4)))
    c = mezcla(c, PIEL[i % 4](p, n), ss(0.2, 0.3, v)); c = mezcla(c, "#170a0c", 0.85 * ss(0.07, 0.0, abs(nz(p * 1.3 + V((1, 5, 8)))))); c = mezcla(c, "#3a0f12", 0.7 * ss(0.24, 0.4, nz(p * 2.6 + V((6, 1, 2))))); return mezcla(c, "#211c18", 0.8 * ss(1.5, 0.1, p.z))


def cadena(P, R, col, bn, mat, regla=None, m=5, plano=1.0, u=None, punta=True, prio=1.0):
    """miembro barato: anillos de m lados con radio propio; plano: cuánto se aplasta en la otra dirección"""
    P = [V(q) for q in P]; f = F(); bm = f.bm; A = []; u = V(u) if u else None
    for i, q in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = t.orthogonal().normalized() if u is None else (u - t * u.dot(t)).normalized(); v = t.cross(u); A.append([bm.verts.new(q + u * math.cos(a) * R[i] + v * math.sin(a) * R[i] * plano) for a in (k * 2 * math.pi / m for k in range(m))])
    for a, b in zip(A, A[1:]):
        for k in range(m): bm.faces.new((a[k], a[(k + 1) % m], b[(k + 1) % m], b[k]))
    if punta: bm.faces.new(A[-1])
    pieza(f, col, bn, mat, liso=True, regla=regla, prio=prio)


PELO = ("#15120f", "#4a3420", "#6d6860", "#1a1a20", "#2c1d14")
E_ = 1.3   # la gente, un poco más grande que de verdad: a 12 m de alto, si no, no se lee
def brazo(a, d, largo, bn, i, regla=None, r=0.085, abre=0.5):
    """brazo que sale de la masa y busca de dónde agarrarse: manga, antebrazo y dedos"""
    a = V(a); largo *= E_; r *= E_; d = V(d).normalized(); lat = d.cross(V((0, 0, 1))); lat = lat.normalized() if lat.length > 0.1 else V((1, 0, 0)); k = random.uniform(-0.35, 0.35); e_ = a + d * largo * 0.5 + lat * k * largo * 0.5 + V((0, 0, -0.06 * largo)); w = a + d * largo + lat * k * 0.1 + V((0, 0, random.uniform(0.0, 0.25) * largo))
    q = (w - e_).normalized(); tl, pl = ROPA[i % 10], PIEL[i % 4]; corta = random.random() < 0.35; m = a.lerp(e_, 0.55) if corta else e_.lerp(w, 0.45)
    def col(p, n): return pl(p, n) if (p - m).dot(d if corta else q) > 0 else mezcla(*tl, 0.5 + 0.5 * nz(p * 5))
    cadena([a - d * 0.12, e_, w, w + q * 0.09 * E_], [r * 1.1, r * 0.86, r * 0.55, r * 0.72], col, bn, "tela", regla)
    for j in (-1, 0, 1): cadena([w + q * 0.07 * E_ + lat * j * r * 0.4, w + (q + lat * j * abre - V((0, 0, 0.25))).normalized() * 0.3 * E_], [r * 0.36, r * 0.1], pl, bn, "carne", regla, m=3, punta=False)
    return w


def rostro(c, d, bn, i, regla=None, esc=1.0, pelo=True, n_=7):
    """cabeza barata: cráneo, cuencas y boca pintadas y hundidas"""
    esc *= E_; d = V(d).normalized(); Q = d.to_track_quat("Y", "Z").to_matrix() @ Euler((random.uniform(-0.35, 0.5), random.uniform(-0.6, 0.6), 0)).to_matrix(); Qi = Q.inverted(); c = V(c); col = PIEL[i % 4]; f = F(n_).esf(c, (0.125 * esc, 0.15 * esc, 0.185 * esc), Q.to_euler())
    for v in f.bm.verts:
        q = Qi @ (v.co - c) / esc
        if q.y > 0.03 and q.z < -0.05: q.x *= 0.78; q.z -= 0.035
        if q.y > 0.09 and abs(q.z - 0.02) < 0.05: q.y -= 0.03
        v.co = c + Q @ q * esc
    def pinta(p, n):
        q = Qi @ (p - c) / esc; b = col(p, n); b = mezcla(b, PELO[i % 5], 0.92 * ss(0.0, 0.025, q.z * 0.8 - q.y * 0.75 - 0.03 + 0.02 * nz(p * 14))) if pelo else b
        if q.y > 0:
            for x in (-0.05, 0.05): b = mezcla(b, "#120a0c", 0.95 * ss(1.2, 0.6, math.hypot((q.x - x) / 0.036, (q.z - 0.025) / 0.032)))
            b = mezcla(b, "#170508", 0.95 * ss(1.15, 0.7, math.hypot(q.x / 0.042, (q.z + 0.1) / 0.055)))
        return b
    pieza(f, pinta, bn, "carne", liso=True, regla=regla, prio=1.8)


def torso(p, d, u, bn, i, regla=None, l=0.62):
    """espalda o pecho: cintura, costillas y hombros"""
    p, d = V(p), V(d).normalized(); l *= E_; a, b = ROPA[i % 10]; ray = i % 5 == 1; ej = V(u)
    def col(q, n): c = mezcla(a, b, ss(-0.3, 0.45, nz(q * 3 + V((i, 2 * i, 1))))); c = mezcla(c, b, 0.7 * (math.sin((q - p).dot(d) * 42) > 0.2)) if ray else c; return mezcla(c, "#1c0d0e", 0.75 * ss(0.14, 0.28, nz(q * 2.6 + V((3 * i, 1, i)))))
    cadena([p - d * l * 0.45, p, p + d * l * 0.42, p + d * l * 0.6], [0.2 * E_, 0.22 * E_, 0.265 * E_, 0.11 * E_], col, bn, "tela", regla, m=6, plano=0.62, u=ej, prio=1.3); return p + d * l * 0.6


def pasajero(z, g, bn, i, regla=None, q=0.92, sale=0.55, brazos=2, sube=0.35):
    """de la cintura para arriba, saliendo de la masa"""
    p, n = en_borde(z, g, q) if not isinstance(z, V) else (z, V(g).normalized()); d = (n + V((0, 0, sube + random.uniform(-0.3, 0.2)))).normalized(); lat = V((0, 0, 1)).cross(d).normalized(); c = torso(p + d * (sale - 0.2), d, lat, bn, i, regla)
    rostro(c + d * 0.17 * E_, (n + V((0, 0, random.uniform(-0.4, 0.3)))), bn, i, regla)
    for j in ((1, -1)[:brazos]): brazo(c + lat * j * 0.2 * E_ - d * 0.12 * E_, n + lat * j * random.uniform(0.1, 0.7) + V((0, 0, random.uniform(-0.5, 0.9))), random.uniform(0.7, 0.95), bn, i, regla)


def apretado(p, n, i, bn, regla, q=1.0):
    """aplastado contra los demás: la espalda o el pecho pegado a la masa y la cabeza asomada"""
    u = V((random.uniform(-0.7, 0.7), random.uniform(-0.7, 0.7), random.uniform(0.3, 1))); u = (u - n * u.dot(n)).normalized(); l = n.cross(u); c = torso(p + n * 0.1, u, l, bn, i, regla, 0.75); rostro(c + u * 0.15 * E_ + n * 0.06, n + u * random.uniform(-0.2, 0.6), bn, i, regla, pelo=i % 4 != 0, n_=7)
    if i % 2: brazo(c - u * 0.15 * E_ + l * 0.22 * E_, l * 0.7 + n * 0.8 + u * random.uniform(-0.6, 0.5), 0.75, bn, i, regla)


def arma():
    random.seed(12); rt = r_auto(TRONCO, 0.55); f = F(26)
    for z, y, w, d in EJE: f.esf((0, y, z), (w, d, 1.35)); [f.esf((s * w * 0.62, y - 0.1, z + 0.3 * s), (w * 0.5, d * 0.95, 1.1)) for s in (-1, 1)]
    f.tubo([(0, 0.6, 10.2), (0, 1.8, 10.8), (0, 3.0, 10.75), (0, 3.9, 10.2)], [1.0, 0.86, 0.62, 0.34])
    for s in (-1, 1): f.tubo([(s * 1.0, 0.5, 9.9), (s * 1.1, 1.6, 10.45), (s * 0.95, 2.7, 10.3), (s * 0.7, 3.4, 9.75)], [0.75, 0.62, 0.45, 0.25]); f.tubo([(s * 2.0, 0.2, 8.9), (s * 2.05, 0.7, 7.2), (s * 1.9, 0.8, 5.6), (s * 1.3, 1.2, 4.9), (0, 1.5, 4.7)], [0.5, 0.5, 0.48, 0.5, 0.55])
    for k in range(46):   # cuerpos que se adivinan debajo: espaldas, hombros y rodillas
        z = random.uniform(0.7, 9.4); g = random.uniform(0, 360)
        if abs((g + 180) % 360 - 180) < 45 and z > 4.2: continue
        p, n = en_borde(z, g); u = V((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))); u = (u - n * u.dot(n)).normalized(); f.tubo([p - u * 0.5 - n * 0.1, p + n * 0.12, p + u * 0.5 - n * 0.1], [0.24, 0.34, 0.22])
    def hueco(p):
        k = math.exp(-((p.x / 1.5) ** 4 + ((p.z - 6.75) / 1.55) ** 4)) * ss(-0.9, 0.1, p.y); return p - V((0, 1.5 * k, 0))
    def colm(p, n): return mezcla(masa(p, n), "#0d0708", 0.92 * math.exp(-((p.x / 1.55) ** 4 + ((p.z - 6.75) / 1.6) ** 4)) * ss(0.9, 0.0, p.y) * (p.y > -1.6))
    L.blando("masa", f, colm, rt, tris=4800, voxel=0.085, suav=2, mat="tela", post=hueco, pliegue=L.pliegues(0.07, 2.2, 1.2))
    # faldón: los de abajo, arrastrados
    for k in range(6):
        a, b = P_("fa%d" % k), V(PU["fa%d" % k]); d = (b - a).normalized(); l = V((-d.y, d.x, 0)); g = F(18); g.tubo([a - d * 0.8 + V((0, 0, 0.1)), a.lerp(b, 0.5), b], [1.15, 0.75, 0.3])
        for j in (-1, 0, 1): g.tubo([a + l * j * 0.7, a.lerp(b, 0.6) + l * j * 0.95 + V((0, 0, -0.1)), b + l * j * 1.0 + d * 0.2 + V((0, 0, -0.05))], [0.5, 0.34, 0.14])
        rf = r_auto(["base", "fa%d" % k], 0.4); L.blando("faldon%d" % k, g, masa, rf, tris=430, voxel=0.07, suav=2, mat="tela", post=lambda p: V((p.x, p.y, max(p.z, 0.03))))
        for j in (-1, 1): brazo(b + l * j * 0.6 + V((0, 0, 0.12)), d + l * j * 0.4 + V((0, 0, 0.1)), 0.8, "fa%d" % k, k * 2 + j + 1); pasajero(a.lerp(b, 0.62) + l * j * 0.45 + V((0, 0, 0.3)), d + V((0, 0, 0.6)), "fa%d" % k, k + j + 2, sale=0.4, brazos=1)
    # la nariz del carro, incrustada: marco, vidrio roto y las tres luces
    lat_ = lambda a, b, sem: (lambda p, n: mezcla(mezcla(mezcla(a, b, ss(-0.3, 0.4, nz(p * 1.8 + V((sem, 1, 2))))), "#5a2f1c", 0.85 * ss(0.1, 0.3, nz(V((p.x * 3, p.y * 3, p.z))))), "#17110f", 0.7 * ss(0.28, 0.45, nz(p * 2.2 + V((5, sem, 1))))))
    A, B = lat_("#8b949a", "#565d62", 1), lat_("#3f5c74", "#263a4b", 4); bx = lambda *a, **k: box(*a, **{"seg": 1, "bev": 0.04, "mat": "pintura", **k})
    for s in (-1, 1): bx((s * 1.12, -0.05, 6.75), (0.26, 0.5, 2.3), A, "cab", rot=(0.04, s * 0.1, -s * 0.25)); bx((s * 0.62, -0.28, 7.2), (0.08, 0.1, 1.2), A, "cab", rot=(0, s * 0.35, 0))
    bx((0, 0.0, 7.95), (2.2, 0.5, 0.3), B, "cab", rot=(0.15, 0.05, 0)); bx((0, 0.06, 5.68), (2.3, 0.52, 0.42), B, "cab", rot=(-0.1, -0.06, 0)); bx((0, -0.75, 6.8), (2.1, 0.12, 2.2), "#0b0a0b", "cab", mat="goma")
    for k_, (x, z, r) in enumerate(LUZ):
        pieza(F().torno([(0.0, -0.12), (r * 0.7, -0.08), (r, 0.1), (r * 1.2, 0.24), (r * 1.32, 0.24), (r * 1.15, 0.0), (r * 0.6, -0.18), (0, -0.2)], c=(x, -0.2, z), n=18, rot=Euler((-R90, 0, 0))), tubo_metro, "cab", "cromo", liso=True); pieza(F(14).esf((x, -0.1, z), (r * 0.86, 0.15, r * 0.86)), "#f0d6a0", "lu%d" % k_, "luz", liso=True, prio=2)
        for j in range(3): tubo([(x + (j - 1) * 0.16, -0.35, z - 0.35), (x + (j - 1) * 0.3, -0.5, z - 0.8), (x * 0.5 + (j - 1) * 0.2, -0.55, z - 1.1)], 0.03, "#141213", "cab", mat="goma", n=2, lados=4)
    for k in range(7): x = -1.0 + k * 0.33; pieza(F(4).cil((x, 0.08, 7.84), (x + random.uniform(-0.1, 0.1), 0.02, 7.84 - random.uniform(0.15, 0.5)), 0.1, 0.01), "#6d7c80", "cab", "vidrio")
    # la reja de abajo: pasamanos que suben como dientes y se abren con el labio
    g = F(18); g.tubo([(-1.5, 0.7, 5.2), (-0.8, 1.35, 4.85), (0, 1.6, 4.75), (0.8, 1.35, 4.85), (1.5, 0.7, 5.2)], [0.4, 0.46, 0.5, 0.46, 0.4]); L.blando("labio", g, masa, r_auto(["tr1", "lab"], 0.35), tris=900, voxel=0.06, suav=2, mat="tela", pliegue=L.pliegues(0.04, 3, 1.5))
    for k in range(8): x = (k - 3.5) * 0.36; y = 1.55 - 0.28 * x * x; l = 1.35 + 0.3 * math.cos(x * 1.4) + random.uniform(-0.2, 0.2); tubo([(x * 1.05, y, 4.7), (x * 1.02, y + 0.12, 5.2), (x * 0.92 + random.uniform(-0.08, 0.08), y - 0.1, 5.1 + l)], 0.05, tubo_metro, "lab", mat="cromo", n=2, lados=6)
    for k in range(4): x = (k - 1.5) * 0.65; brazo(V((x, 1.5 - 0.2 * x * x, 5.0)), (x * 0.2, 0.5, 0.75), 1.0, "lab", k + 3); rostro((x + 0.28, 1.85 - 0.25 * x * x, 4.72), (x * 0.4, 1, -0.1), "lab", k)
    # la cresta: brazos que se estiran hacia adelante como la espuma, y pasamanos arrancados
    rc = r_auto(["tr3", "cr1", "cr2"], 0.4)
    for k in range(9): t = k / 8; a = (k * 2.4) % 2.4 - 1.2; w = 1.35 - 0.95 * t; apretado(V((math.sin(a) * w, 0.2 + t * 2.9, 10.5 + 0.35 * math.sin(t * 2.6) - 0.4 * t * t + math.cos(a) * (0.75 - 0.3 * t))), V((math.sin(a), 0.1, math.cos(a))).normalized(), k + 2, "cr1", rc)
    for k in range(24):
        t = (k + 0.5) / 24; a = ((k * 1.7) % 2.7) - 1.35; y = 0.3 + t * 3.6; w = 1.5 - 1.1 * t; z = 10.9 + 0.75 * math.sin(t * 2.6) * 0.6 - 0.45 * t * t; p = V((math.sin(a) * w, y, z - 0.75 + math.cos(a) * 0.75)); brazo(p, (math.sin(a) * 0.5, 0.9 + 0.5 * t, 0.55 - 0.9 * t + random.uniform(-0.2, 0.3)), random.uniform(0.7, 1.05), "cr2", k, rc)
    for k in range(7): t = (k + 0.5) / 7; x = (-1) ** k * (0.75 - 0.4 * t); pasajero(V((x, 1.0 + t * 2.7, 10.95 + 0.2 * math.sin(t * 3) - 0.5 * t * t)), V((x * 0.7, 0.8, 0.5)), "cr2", k + 4, rc, sale=0.45, brazos=1)
    for k in range(6): x = (k - 2.5) * 0.42; tubo([(x, 1.6, 10.6), (x * 1.15, 3.2, 10.7 - abs(x) * 0.2), (x * 1.1, 4.3, 10.0 - abs(x) * 0.3), (x * 0.95, 4.5 - abs(x) * 0.3, 9.3)], 0.05, tubo_metro, "cr2", mat="cromo", n=3, lados=6, regla=rc); aro(0.1, 0.02, (x * 0.95, 4.5 - abs(x) * 0.3, 9.2), "#1b1a1b", "cr2", rot=(R90, 0, 0.4 * k), mat="goma", n=8, m=4)
    # pasamanos como costillas y la escalera de fierros de la espalda, por donde se le trepa
    for z in (2.4, 3.9, 5.4, 7.0, 8.4):
        for s in (-1, 1): P = [en_borde(z + 0.12 * k, s * (62 + 24 * k), 1.07)[0] for k in range(5)]; tubo([P[0] * 0.9 + V((0, 0, z * 0.1))] + P + [P[-1] * 0.92 + V((0, 0, z * 0.08))], 0.055, tubo_metro, "tr1", mat="cromo", n=2, lados=6, regla=rt)
    for s in (-1, 1): tubo([en_borde(z, 180 + s * 13, 1.1)[0] + V((0, -0.08, 0)) for z in (1.2, 2.6, 4.2, 5.8, 7.4, 8.8)], 0.06, tubo_metro, "tr1", mat="cromo", n=2, lados=6, regla=rt)
    for k in range(13): z = 1.4 + k * 0.58; a, b = en_borde(z, 167, 1.1)[0], en_borde(z, 193, 1.1)[0]; tubo([a + V((0, -0.08, 0)), b + V((0, -0.08, 0.05 * (-1) ** k))], 0.045, tubo_metro if k % 4 else fierro, "tr1", mat="cromo", n=1, lados=5, regla=rt)
    # la gente: grupos con hueso propio y otros sueltos por el tronco
    for k, (pa, z, g) in enumerate(GR):
        rg = r_auto([pa, "g%d" % k], 0.3); pasajero(z, g, "g%d" % k, k, q=0.95, sale=0.75); pasajero(z - 0.7, g + 14, "g%d" % k, k + 3, q=0.97, sale=0.55); pasajero(z + 0.65, g - 13, "g%d" % k, k + 5, q=0.95, sale=0.6, brazos=1)
    for k in range(20):
        z = 1.5 + 7.6 * ((k * 0.618) % 1); g = (k * 137.5) % 360
        if abs((g + 180) % 360 - 180) < 48 and z > 4: g += 120
        if abs(g % 360 - 180) < 22: g += 45
        pasajero(z, g, "tr1", k, rt, q=0.98, sale=0.4, brazos=1 + k % 2)
    for k in range(64):   # y la multitud aplastada que tapa la masa
        z = 0.9 + 8.7 * ((k * 0.618 + 0.3) % 1); g = (k * 137.5 + 50) % 360; f_ = abs((g + 180) % 360 - 180)
        if f_ < (52 if z > 4.1 else 0): continue
        if 168 < g < 192 and z < 9: continue
        apretado(*en_borde(z, g, 1.0), k, "tr1", rt)
    for k in range(22):
        z = 1.0 + 8.2 * ((k * 0.414) % 1); g = (k * 99.3) % 360
        if abs((g + 180) % 360 - 180) < 40 and z > 4: g += 90
        p, n = en_borde(z, g, 0.98); brazo(p, n + V((0, 0, random.uniform(-0.6, 0.8))), random.uniform(0.6, 0.95), "tr1", k, rt)
    # los dos brazos grandes: una cadena de cuerpos abrazados, con una mano de cinco personas
    for s, n in ((-1, "L"), (1, "R")):
        sh, el, wr, de = (P_(b + n) for b in ("sh", "el", "wr", "de")); ra = r_auto(["tr2", "sh" + n, "el" + n, "wr" + n, "de" + n], 0.3); g = F(18); C_ = [sh + V((-s * 0.7, 0, 0.1)), sh, sh.lerp(el, 0.5) + V((s * 0.15, 0, 0.15)), el, el.lerp(wr, 0.5), wr]; g.tubo(C_, [0.95, 0.85, 0.66, 0.6, 0.52, 0.5])
        for k in range(9): t = (k + 0.5) / 9; p = (sh.lerp(el, t * 2) if t < 0.5 else el.lerp(wr, t * 2 - 1)); d = ((el - sh) if t < 0.5 else (wr - el)).normalized(); u = d.orthogonal().normalized(); a = k * 2.2; o = (u * math.cos(a) + d.cross(u) * math.sin(a)); g.tubo([p - d * 0.45 + o * 0.35, p + o * 0.58, p + d * 0.45 + o * 0.35], [0.2, 0.27, 0.2])
        for j in range(5): x = (j - 2) * 0.34; b = wr + V((x * 0.8, 0.35 - abs(x) * 0.2, -0.45)); c = de + V((x * 1.5, 0.35 - abs(x) * 0.35, 0.0)); e_ = V(PU["de" + n]) + V((x * 1.55, 0.25 - abs(x) * 0.6, 0.1 + abs(x) * 0.3)); g.tubo([wr, b, c, e_], [0.42, 0.27, 0.21, 0.12])
        L.blando("brazo" + n, g, masa, ra, tris=1450, voxel=0.06, suav=2, mat="tela", pliegue=L.pliegues(0.045, 3, 1.4))
        for k in range(9):
            t = (k + 0.5) / 9; p = (sh.lerp(el, t * 2) if t < 0.5 else el.lerp(wr, t * 2 - 1)); d = ((el - sh) if t < 0.5 else (wr - el)).normalized(); u = d.orthogonal().normalized(); a = k * 2.4; o = (u * math.cos(a) + d.cross(u) * math.sin(a)); (pasajero(p + o * 0.5, o + d * 0.4, "el" + n, k + (s > 0) * 3, ra, sale=0.3, brazos=1) if k % 3 == 0 else apretado(p + o * 0.56, o, k + (s > 0) * 5, "el" + n, ra))
        for j in range(5): x = (j - 2) * 0.34; e_ = V(PU["de" + n]) + V((x * 1.55, 0.25 - abs(x) * 0.6, 0.1 + abs(x) * 0.3)); rostro(de + V((x * 1.5, 0.58 - abs(x) * 0.35, 0.05)), (x * 0.3, 1, 0.2), "de" + n, j + 1); brazo(e_ + V((0, 0, 0.1)), (x * 0.4, 0.15, -1), 0.5, "de" + n, j, r=0.07)
        for k in (0, 1): p = el.lerp(wr, 0.3 + 0.4 * k); aro(0.62, 0.05, tuple(p), tubo_metro, "el" + n, rot=tuple(hacia(wr - el)), mat="cromo", n=14, m=5)
