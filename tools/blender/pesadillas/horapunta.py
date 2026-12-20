# LA HORA PUNTA — una mujer de 13 m que creció con todos los que no alcanzaron a bajarse. Duerme de pie, la cara blanca inclinada y el pelo negro cayendo sobre el pecho;
# detrás de la cabeza, un halo de pasamanos con sus manillas. El manto es gente apretada, casi negra; los brazos, gente pálida. En el pecho, dos hojas de puerta de metro
# se abren y dejan ver su corazón: tres luces de cabina prendidas. Sin letras ni número.
import json, os
from multitud import *
from gente import SALE, PEGA
import caras as CA
HU = {"base": (None, (0, -0.8, 0.9)), "tr0": ("base", (0, -1.4, 2.4)), "tr1": ("tr0", (0, -1.5, 4.4)), "tr2": ("tr1", (0, -1.2, 6.4)), "tr3": ("tr2", (0, -0.6, 8.3)), "cr1": ("tr3", (0, 0.1, 9.3)), "cr2": ("cr1", (0, 0.75, 10.35)),
      "cab": ("tr1", (0, 0.2, 6.5)), "hal": ("cr1", (0, 0.1, 11.0))}
PU = {"cr2": (0, 1.5, 12.3), "cab": (0, 1.5, 6.5), "hal": (0, 0.1, 13.6)}
for s, n in ((-1, "L"), (1, "R")):
    HU["sh" + n] = ("tr2", (s * 1.9, -0.5, 7.7)); HU["el" + n] = ("sh" + n, (s * 4.0, 0.2, 5.6)); HU["wr" + n] = ("el" + n, (s * 4.1, 2.2, 3.4)); HU["de" + n] = ("wr" + n, (s * 4.0, 2.9, 2.2)); PU["de" + n] = (s * 3.9, 3.6, 0.8)
    HU["pu" + n] = ("cab", (s * 1.14, 0.42, 6.75)); PU["pu" + n] = (0, 0.42, 6.75)   # las hojas del pecho, con la bisagra afuera
    HU["pe" + n] = ("cr2", (s * 0.95, 0.95, 10.9)); HU["pa" + n] = ("pe" + n, (s * 1.5, 1.2, 8.7)); HU["pi" + n] = ("pa" + n, (s * 1.75, 1.0, 6.6)); PU["pi" + n] = (s * 1.9, 1.2, 4.3)   # el pelo, en tres tramos por lado
L.MATS.update({"cara": (0.44, 0.225), "pintura": (0.5, 0.225), "plastico": (0.36, 0.225), "goma": (0.6, 0.225)})   # 0,225: cera, pintura y fierro lisos, sin el grano de piel de jefes-piel.js
CARA_M = Matrix.Translation(V(HU["cr2"][1])) @ Euler((R_(-17), R_(5), R_(4))).to_matrix().to_4x4() @ Matrix.Scale(11.0, 4); J_CAB = V([float(x) for x in D_["j_m"][D_["nombres"].index("head")]])
HU["man"] = ("cr2", tuple(CARA_M @ ((V([float(x) for x in CA.GOZNE]) - J_CAB) * ESC))); PU["man"] = (0, 2.4, 9.9)
LUZ = ((-0.6, 6.25, 0.3), (0.6, 6.25, 0.3), (0.0, 7.25, 0.34))   # las tres luces, cada una con su hueso: al romperse, el juego la achica y queda el hoyo
for k, (x, z, r) in enumerate(LUZ): HU["lu%d" % k] = ("cab", (x, -0.12, z)); PU["lu%d" % k] = (x, 0.1, z)
for k in range(6): a = R_(30 + 60 * k); HU["fa%d" % k] = ("base", (math.sin(a) * 2.0, -0.8 + math.cos(a) * 2.2, 0.8)); PU["fa%d" % k] = (math.sin(a) * 4.2, -0.8 + math.cos(a) * 4.4, 0.3)
# grupos de gente que se mueven por su cuenta: hueso del tronco, altura, hacia dónde miran (grados, 0 = adelante)
GR = [("tr0", 2.4, 40), ("tr0", 2.6, -50), ("tr1", 4.0, 85), ("tr1", 4.2, -90), ("tr1", 4.6, 150), ("tr2", 6.4, 125), ("tr2", 6.6, -125), ("tr0", 2.2, 95), ("tr0", 2.4, -100), ("tr1", 4.4, -150)]
TRIS = 0.95; TEX = 2048; MUGRE = 0.1
EJE = [(0.6, 0, 3.1, 2.9), (1.6, -0.8, 2.65, 2.1), (3.0, -1.35, 2.15, 1.6), (4.6, -1.45, 1.9, 1.42), (6.2, -1.25, 2.0, 1.42), (7.5, -0.9, 2.2, 1.3), (8.4, -0.45, 1.6, 1.05), (9.2, 0.05, 0.95, 0.8), (10.1, 0.55, 0.72, 0.66)]   # altura, y, medio ancho, medio fondo
def en_eje(z):
    for a, b in zip(EJE, EJE[1:]):
        if z <= b[0]: t = max(0, (z - a[0]) / (b[0] - a[0])); return [a[i] + (b[i] - a[i]) * t for i in range(1, 4)]
    return list(EJE[-1][1:])
def en_borde(z, g, q=1.0): y, w, d = en_eje(z); a = R_(g); return V((math.sin(a) * w * q, y + math.cos(a) * d * q, z)), V((math.sin(a) / w, math.cos(a) / d, 0)).normalized()
for k, (pa, z, g) in enumerate(GR): p, n = en_borde(z, g, 0.8); HU["g%d" % k] = (pa, tuple(p)); PU["g%d" % k] = tuple(p + n * 1.3 + V((0, 0, 0.3)))
TRONCO = ["base", "tr0", "tr1", "tr2", "tr3", "cr1", "cr2"]
GIRA = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0)))   # de los ejes de Blender a los del juego


def gris(C): return (C @ np.array((0.3, 0.55, 0.15)))[:, None]
def manto(C, P):
    """casi negro y frío, con los cuerpos apenas insinuados; abajo, polvo del túnel"""
    g = gris(C); a = np.clip(0.26 + g * 0.8, 0, 1) ** 1.5 * np.array((0.40, 0.39, 0.47)) + np.array((0.018, 0.016, 0.024)); return a + (g * np.array((0.50, 0.45, 0.39)) - a) * (0.7 * rampa(2.3, 0.2, P[:, 2] + 0.5 * ruido(P, 1.3)))[:, None]
def palido(C, P):
    """los brazos: piel de cera que sale del manto oscuro"""
    g = gris(C); a = np.clip(0.5 + g * 0.42, 0, 1) * (0.9 + 0.1 * rampa(-0.3, 0.3, ruido(P, 2.2)))[:, None] * np.array((0.80, 0.71, 0.64)); return a + (manto(C, P) - a) * rampa(6.6, 7.7, P[:, 2] + 0.5 * ruido(P, 1.6))[:, None]


PUESTOS = []   # dónde va cada persona del modelo aparte: [cuál, huesos y pesos, lugar, giro, tamaño, hacia dónde da, 1 si es pálida]
def puesto(q, i, p, arriba, frente, n, regla, bn, k=1.3, desde="spine-3"):
    """anota una persona: p es el punto de la masa donde va su cintura (o la articulación que se pida)"""
    c_ = SALE[i % len(SALE)] if q == "sale" else PEGA[i % len(PEGA)]; _, J, _ = gente(q, c_); x, y, z = ejes(arriba, frente); G = Matrix((x, y, z)).transposed(); o = V(p) - G @ V(J[desde] - J["pelvis"]) * k
    w = sorted((regla(V(p)) if regla else {bn: 1.0}).items(), key=lambda a: -a[1])[:2]; t = sum(a[1] for a in w); g = (GIRA @ G @ GIRA.transposed()).to_quaternion(); n = V(n).normalized()
    PUESTOS.append([i % len(SALE) if q == "sale" else len(SALE) + i % len(PEGA), w[0][0], round(w[0][1] / t, 2), w[1][0] if len(w) > 1 else w[0][0]] + [round(v, 3) for v in (o.x, o.z, -o.y, g.x, g.y, g.z, g.w, k, n.x, n.z, -n.y)] + [int(abs(p[0]) > 2.7 and p[2] > 1.6 and p[1] > -0.6 and str(bn)[:2] in ("el", "de"))])


def brazo(a, d, largo, bn, i, regla=None, r=0.085, abre=0.5): d = V(d).normalized(); puesto("sale", i, V(a) - d * 0.3, d, (random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(0.2, 1)), d, regla, bn, 1.15 * min(1.1, largo + 0.15))
def rostro(c, d, bn, i, regla=None, esc=1.0, pelo=True, n_=7): puesto("sale", i + 2, V(c) - V(d).normalized() * 0.12, (random.uniform(-0.4, 0.4), 0.25, 1), d, d, regla, bn, 1.25, "head")


def pasajero(z, g, bn, i, regla=None, q=0.92, sale=0.55, brazos=2, sube=0.9, suelta=None):
    """de la cintura para arriba, saliendo de la masa con los brazos estirados"""
    p, n = en_borde(z, g, q) if not isinstance(z, V) else (z, V(g).normalized()); d = (n + V((random.uniform(-0.3, 0.3), random.uniform(-0.3, 0.3), sube + random.uniform(-0.5, 0.3)))).normalized(); puesto("sale", i, p + d * (sale - 0.42), d, n - d * 0.2 if n.dot(d) < 0.98 else V((0, 0, -1)), n, regla, bn)


def apretado(p, n, i, bn, regla, q=1.0):
    """aplastado contra los demás: de espalda o de cara, medio hundido en la masa"""
    n = V(n); u = V((random.uniform(-0.7, 0.7), random.uniform(-0.7, 0.7), random.uniform(0.0, 1))); puesto("pega", i, V(p) + n * 0.06, u - n * u.dot(n), n if i % 3 else -n, n, regla, bn)


def cara():
    """la cara dormida, tallada como cera, con dos hilos negros que le bajan de los ojos; la mandíbula tiene hueso propio"""
    n0 = len(L.PARTES); K = CA.cabeza_real(0, dict(sem=21.7, mujer=0.95, edad=0.12, flaco=0.75, pomulo=0.8, boca=0.05, labios=1.2, abre_ojo=-1.3, sin_ojo=(-1, 1), ojera=1.3, cejas=0.35, torcida=0.5, pelo_c="#15100f", labio="#5a2a34", sangre=0.0, falta=0.0, prio=1.9,
                          piel=dict(a="#e0d3c6", b="#bfa698", frio="#8d8a9a", rojo="#a2685f", mancha="#75627c", sucio=0.1)), (0, 0, 0), tris=4200)
    T = K["T"]; x, z = np.abs(T[:, 0]), T[:, 2]; on = 0.0012 * ruido(T, (3, 3, 60), (2, 1, 1)); ll = np.exp(-((x - 0.031 - 0.07 * (0.812 - z) - on) / 0.0017) ** 2) * rampa(0.815, 0.809, z) * rampa(0.70, 0.75, z) * (T[:, 1] > 0.09); ll = np.maximum(ll, 0.7 * np.exp(-((x - 0.024 - on) / 0.0011) ** 2) * rampa(0.812, 0.807, z) * rampa(0.755, 0.78, z) * (T[:, 1] > 0.09)); K["piel"].C[:] = tinte(K["piel"].C, "#150c10", 0.92 * ll)
    CA.pelo(K, "#14100f", largo=0.115, n=104, ancho=0.0165, peina=lambda p, n: (p.x * 9, -0.35, -0.5), cae=1.0, riza=0.02, casco=520, desorden=0.12, sem=4, grosor=0.007)
    traslada(n0, CARA_M); cam = {"x_c0": "cr2", "x_m0": "man"}
    for p in L.PARTES[n0:]: p.regla = (lambda q, r0=p.regla: {cam[h]: w for h, w in r0(q).items()})


def cabellera():
    """mechones largos que caen por los lados de la cara y enmarcan las puertas del pecho"""
    col = lambda p, n: mezcla("#1d1718", "#060506", 0.5 + 0.9 * nz(V((p.x * 11, p.y * 11, p.z * 0.7)))); random.seed(9)
    for s, n in ((-1, "L"), (1, "R")):
        rg = r_auto(["pe" + n, "pa" + n, "pi" + n], 0.5)
        HB = []
        for k in range(70):
            u = (k + 0.5) / 70; j = lambda a: random.uniform(-a, a); fin = random.uniform(3.4, 6.4) + 1.4 * abs(u - 0.4); P = [(s * (0.12 + 0.25 * u), 0.95 - 0.9 * u, 11.78 - 0.1 * u), (s * (0.82 + 0.12 * u) + j(0.05), 1.2 - 1.3 * u, 11.15 + j(0.1)), (s * (1.0 + 0.22 * u) + j(0.1), 1.3 - 1.35 * u, 10.1)]
            P += [(s * (1.25 + 0.75 * u) + j(0.16), 1.4 - 1.0 * u + j(0.12), 8.5), (s * (1.4 + 0.8 * u) + j(0.2), 1.15 - 0.55 * u + j(0.14), 6.9), (s * (1.5 + 0.8 * u) + j(0.35), 1.2 - 0.6 * u + j(0.2), fin)]; w = random.uniform(0.025, 0.07)
            HB.append((P, w, 0.022 + 0.25 * w, 2, (s * 0.5, 0.8, 0)))
        hebras(HB, col, rg, "pelo", m=4, punta=4.0, prio=1.0)   # muchas hebras finas: los mechones anchos se leían como tablones
    random.seed(9); [random.random() for _ in range(528)]   # deja el azar como estaba: la gente sigue en su puesto


def halo():
    """aureola de pasamanos: dos aros, rayos de largo disparejo y manillas colgando, como una Virgen hecha con el carro"""
    c = P_("hal"); giro = Euler((R90 - R_(8), 0, 0)).to_matrix(); en = lambda a, r, y=0.0: c + giro @ V((math.sin(a) * r, math.cos(a) * r, -y)); oro = lambda p, n: mezcla(pasamano(p, n), "#b59a5a", 0.45 * ss(-0.1, 0.3, nz(p * 3)))
    for R, r in ((1.95, 0.05), (2.35, 0.075)): tubo([en(k / 40 * 6.2832, R) for k in range(41)], r, oro, "hal", mat="plastico", n=1, lados=7)
    for k in range(26):
        a = (k + 0.5) / 26 * 6.2832
        if abs(a - math.pi) < 0.75: continue   # abajo van los hombros
        lar = (3.05, 2.62)[k % 2] + random.uniform(-0.12, 0.12); tubo([en(a, 1.95), en(a, 2.4), en(a + random.uniform(-0.02, 0.02), lar)], 0.034, oro, "hal", mat="plastico", n=1, lados=5)
        if k % 2: p = en(a, lar); tubo([p, p + V((0, 0.02, -0.2))], 0.022, "#1b1a1b", "hal", mat="goma", n=1, lados=4); aro(0.1, 0.022, tuple(p + V((0, 0.02, -0.3))), "#26221f", "hal", rot=(R90, 0, 0.3 * k), mat="goma", n=9, m=4)


def hojas():
    """las puertas del pecho: pintura crema saltada, ventana con luz sucia detrás, goma negra al medio"""
    def vid(p, n):   # vidrio empañado: luz al centro, mugre en los cantos y chorreos que bajan
        x = abs(abs(p.x) - 0.6) / 0.36; z = abs(p.z - 7.15) / 0.93; bo = ss(0.45, 1.0, max(x, z) + 0.12 * nz(p * 4)); ch = ss(0.05, 0.4, nz(V((p.x * 13, 3.0, p.z * 0.8)))); c = mezcla("#c08a42", "#7a4a1e", ss(-0.4, 0.5, nz(p * 1.4) + 0.4 * (7.15 - p.z)))
        return mezcla(mezcla(c, "#3a2210", 0.65 * ch), "#120a07", 0.92 * bo)
    for s, n in ((-1, "L"), (1, "R")):
        b = "pu" + n; x0 = s * 0.6; q = dict(sem=7 + s, r=0.04); y = 0.42
        placa((x0, y, 5.72), (1.08, 0.16, 1.05), "#b7ac90", b, tris=110, canal=0.26, **q); placa((x0, y, 8.2), (1.08, 0.16, 0.3), "#b7ac90", b, tris=70, **q)
        for e_ in (-1, 1): placa((x0 + e_ * 0.44, y, 7.15), (0.2, 0.16, 1.9), "#b7ac90", b, tris=80, **q)
        pieza(F(1).caja((x0, y - 0.02, 7.15), (0.72, 0.04, 1.86)) if hasattr(F, "caja") else F(6).esf((x0, y - 0.02, 7.15), (0.4, 0.03, 0.98)), vid, b, "luz"); tubo([(s * 0.03, y, 5.2), (s * 0.03, y, 8.34)], 0.045, "#121112", b, mat="goma", n=1, lados=6); tubo([(s * 0.22, y + 0.1, 5.9), (s * 0.22, y + 0.22, 6.1), (s * 0.22, y + 0.22, 7.0), (s * 0.22, y + 0.1, 7.2)], 0.035, pasamano, b, mat="plastico", n=2, lados=6)


def arma():
    random.seed(12); rt = r_auto(["base", "tr0", "tr1", "tr2", "tr3", "cr1"], 0.55); f = F(26)
    for z, y, w, d in EJE: f.esf((0, y, z), (w, d, 1.2 if z < 8 else 0.8)); [f.esf((s * w * 0.6, y - 0.1, z + 0.3 * s), (w * 0.5, d * 0.95, 1.0 if z < 8 else 0.6)) for s in (-1, 1)]
    for k in range(34):   # pliegues largos del manto: cuerpos en fila, de los hombros al suelo
        g = k / 34 * 360 + random.uniform(-4, 4)
        if abs((g + 180) % 360 - 180) < 40: zs = (4.7, 3.4, 2.2, 1.1)
        else: zs = (7.9, 6.3, 4.4, 2.6, 1.1)
        P = [en_borde(z, g + 5 * math.sin(z * 1.3 + k), 1.0)[0] for z in zs]; f.tubo(P, [0.16] + [0.24 + 0.1 * (k % 3) for _ in zs[2:]] + [0.42])
    def hueco(p):
        k = math.exp(-((p.x / 1.35) ** 4 + ((p.z - 6.75) / 1.65) ** 4)) * ss(-0.9, 0.1, p.y); return p - V((0, 1.5 * k, 0))
    multitud("masa", amolda(f, 0.09, 7, hueco), 5000, rt, 0.78, 1.3, lambda p: abs(p[0]) < 1.35 and abs(p[2] - 6.75) < 1.6 and p[1] > -1.9, 1, tinta=manto)
    bx_ = amolda(F(16).esf((0, -0.95, 6.75), (1.5, 0.3, 1.8)), 0.08); Q, N = datos(bx_); parte("fondo", bx_, 160, np.tile(rgb("#0d0708"), (len(Q), 1)), rt, "tela")
    cara(); cabellera(); halo(); hojas()
    # faldón: los de abajo, arrastrados
    for k in range(6):
        a, b = P_("fa%d" % k), V(PU["fa%d" % k]); d = (b - a).normalized(); l = V((-d.y, d.x, 0)); g = F(18); g.tubo([a - d * 0.8 + V((0, 0, 0.1)), a.lerp(b, 0.5), b], [1.15, 0.75, 0.3])
        for j in (-1, 0, 1): g.tubo([a + l * j * 0.7, a.lerp(b, 0.6) + l * j * 0.95 + V((0, 0, -0.1)), b + l * j * 1.0 + d * 0.2 + V((0, 0, -0.05))], [0.5, 0.34, 0.14])
        rf = r_auto(["base", "fa%d" % k], 0.4); multitud("faldon%d" % k, amolda(g, 0.07, 8, lambda p: V((p.x, p.y, max(p.z, 0.03)))), 430, rf, 0.75, 1.2, sem=k + 5, tinta=manto)
        for j in (-1, 1): brazo(b + l * j * 0.6 + V((0, 0, 0.12)), d + l * j * 0.4 + V((0, 0, 0.1)), 0.8, "fa%d" % k, k * 2 + j + 1); pasajero(a.lerp(b, 0.62) + l * j * 0.45 + V((0, 0, 0.3)), d + V((0, 0, 0.6)), "fa%d" % k, k + j + 2, sale=0.4, brazos=1)
    # el corazón: tres luces de cabina en un marco de fierro
    for s in (-1, 1): placa((s * 1.2, 0.2, 6.75), (0.2, 0.42, 3.2), "#8b949a", "cab", sem=3, tris=90, r=0.05)
    for z in (5.1, 8.42): placa((0, 0.2, z), (2.5, 0.42, 0.2), "#8b949a", "cab", sem=4, tris=90, r=0.05)
    box((0, -0.75, 6.8), (2.1, 0.12, 2.6), "#0b0a0b", "cab", mat="goma", seg=1, bev=0.04)
    for k_, (x, z, r) in enumerate(LUZ):
        pieza(F().torno([(0.0, -0.12), (r * 0.7, -0.08), (r, 0.1), (r * 1.2, 0.24), (r * 1.32, 0.24), (r * 1.15, 0.0), (r * 0.6, -0.18), (0, -0.2)], c=(x, -0.2, z), n=18, rot=Euler((-R90, 0, 0))), pasamano, "cab", "plastico", liso=True); pieza(F(14).esf((x, -0.1, z), (r * 0.86, 0.15, r * 0.86)), "#f0d6a0", "lu%d" % k_, "luz", liso=True, prio=2)
        for j in range(3): tubo([(x + (j - 1) * 0.16, -0.35, z - 0.35), (x + (j - 1) * 0.3, -0.5, z - 0.8), (x * 0.5 + (j - 1) * 0.2, -0.55, z - 1.1)], 0.03, "#141213", "cab", mat="goma", n=2, lados=4)
    # pasamanos como costillas y la escalera de fierros de la espalda, por donde se le trepa
    for z in (5.0, 5.9, 6.8, 7.6):
        for s in (-1, 1): P = [en_borde(z + 0.12 * k, s * (62 + 24 * k), 1.07)[0] for k in range(5)]; tubo([P[0] * 0.9 + V((0, 0, z * 0.1))] + P + [P[-1] * 0.92 + V((0, 0, z * 0.08))], 0.055, pasamano, "tr1", mat="plastico", n=2, lados=6, regla=rt)
    for s in (-1, 1): tubo([en_borde(z, 180 + s * 13, 1.24)[0] + V((0, -0.08, 0)) for z in (1.2, 2.6, 4.2, 5.8, 7.4, 8.3)], 0.06, pasamano, "tr1", mat="plastico", n=2, lados=6, regla=rt)
    for k in range(12): z = 1.4 + k * 0.58; a, b = en_borde(z, 167, 1.24)[0], en_borde(z, 193, 1.24)[0]; tubo([a + V((0, -0.08, 0)), b + V((0, -0.08, 0.05 * (-1) ** k))], 0.045, pasamano if k % 4 else fierro, "tr1", mat="plastico", n=1, lados=5, regla=rt)
    # la gente: grupos con hueso propio y otros sueltos por el tronco
    for k, (pa, z, g) in enumerate(GR):
        rg = r_auto([pa, "g%d" % k], 0.3); pasajero(z, g, "g%d" % k, k, q=0.95, sale=0.75); pasajero(z - 0.7, g + 14, "g%d" % k, k + 3, q=0.97, sale=0.55); pasajero(z + 0.65, g - 13, "g%d" % k, k + 5, q=0.95, sale=0.6, brazos=1)
    for k in range(96):   # la multitud del manto: más apretada abajo, casi nadie arriba
        u = (k * 0.618 + 0.3) % 1; z = 0.9 + 6.6 * u ** 1.5; g = (k * 137.5 + 50) % 360; f_ = abs((g + 180) % 360 - 180)
        if (f_ < 46 and z > 4.3) or 166 < g < 194: continue
        (pasajero(z, g, "tr1", k, rt, q=0.98, sale=0.4) if k % 5 == 0 else apretado(*en_borde(z, g, 1.0), k, "tr1", rt))
    # los dos brazos grandes: una cadena de cuerpos abrazados, con una mano de cinco personas
    for s, n in ((-1, "L"), (1, "R")):
        sh, el, wr, de = (P_(b + n) for b in ("sh", "el", "wr", "de")); ra = r_auto(["tr2", "sh" + n, "el" + n, "wr" + n, "de" + n], 0.3); g = F(18); C_ = [sh + V((-s * 0.7, 0, 0.1)), sh, sh.lerp(el, 0.5) + V((s * 0.15, 0, 0.15)), el, el.lerp(wr, 0.5), wr]; g.tubo(C_, [0.9, 0.74, 0.5, 0.46, 0.38, 0.36])
        for k in range(9): t = (k + 0.5) / 9; p = (sh.lerp(el, t * 2) if t < 0.5 else el.lerp(wr, t * 2 - 1)); d = ((el - sh) if t < 0.5 else (wr - el)).normalized(); u = d.orthogonal().normalized(); a = k * 2.2; o = (u * math.cos(a) + d.cross(u) * math.sin(a)); g.tubo([p - d * 0.45 + o * 0.24, p + o * 0.4, p + d * 0.45 + o * 0.24], [0.15, 0.2, 0.15])
        for j in range(5): x = (j - 2) * 0.34; b = wr + V((x * 0.8, 0.35 - abs(x) * 0.2, -0.45)); c = de + V((x * 1.5, 0.35 - abs(x) * 0.35, 0.0)); e_ = V(PU["de" + n]) + V((x * 1.55, 0.25 - abs(x) * 0.6, 0.1 + abs(x) * 0.3)); g.tubo([wr, b, c, e_], [0.34, 0.2, 0.15, 0.06])
        multitud("brazo" + n, amolda(g, 0.06), 1700, ra, 0.62, 1.0, sem=30 + s, tinta=palido)
        for k in range(26):
            t = (k + 0.5) / 26; p = (sh.lerp(el, t * 2) if t < 0.5 else el.lerp(wr, t * 2 - 1)); d = ((el - sh) if t < 0.5 else (wr - el)).normalized(); u = d.orthogonal().normalized(); a = k * 2.4; o = (u * math.cos(a) + d.cross(u) * math.sin(a)); (pasajero(p + o * 0.36, o + d * 0.4, "el" + n, k + (s > 0) * 3, ra, sale=0.3, brazos=1) if k % 3 == 0 else apretado(p + o * 0.42, o, k + (s > 0) * 5, "el" + n, ra))
        for j in range(5): x = (j - 2) * 0.34; e_ = V(PU["de" + n]) + V((x * 1.55, 0.25 - abs(x) * 0.6, 0.1 + abs(x) * 0.3)); rostro(de + V((x * 1.5, 0.58 - abs(x) * 0.35, 0.05)), (x * 0.3, 1, 0.2), "de" + n, j + 1); brazo(e_ + V((0, 0, 0.1)), (x * 0.4, 0.15, -1), 0.5, "de" + n, j, r=0.07)
        for k in (0, 1): p = el.lerp(wr, 0.3 + 0.4 * k); aro(0.5, 0.045, tuple(p), pasamano, "el" + n, rot=tuple(hacia(wr - el)), mat="plastico", n=14, m=5)
    s_ = "/* generado por tools/blender/pesadillas/horapunta.py: no editar. Dónde va cada persona sobre La Hora Punta: cuál, hueso, peso, otro hueso, lugar, giro, tamaño y hacia dónde da. */\n\"use strict\";\nconst HORA_GENTE=" + json.dumps(PUESTOS, separators=(",", ":")).replace("],[", "],\n[") + ";\n"
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "js", "juego", "pesadillas-horapunta-gente.js"), "w", encoding="utf8", newline="\n").write(s_); print("== puestos", len(PUESTOS))
