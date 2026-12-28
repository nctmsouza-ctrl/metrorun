# Metrorunners · tools/blender/trajes/vet.py — VETERINARIO, silueta propia (ya no sombrero de ala ancha ni abrigo largo): guía canino de faena.
# Capucha de faena, chaqueta corta de lona encerada con canesú oscuro, arnés de manejo con argolla, manga de mordida ceñida al antebrazo y zahones de cuero.
# Del modelo base (modelos/p_veterinario.glb, que no se toca) el juego saca el abrigo, la esclavina, el sombrero, el pelo y la manga vieja: extras.borra (BORRA).
# Telas con viento (convención del hilo de viento): panuelo1a/panuelo2a, capaa..capae (los zahones van fijos al muslo). El resto de las cadenas conserva sus números.
from piezas import *
from piezas import _pano, _lim
import personajes as PJ
from ropa import costura, puntadas, arrugas, canto
from personaje_lib import blando
import realce as R
from formas import tirantes_bolso


def ambos(f, *a, **k):
    for sd in (1, -1): f(sd, *a, **k)

BORRA = {"cajas": [[[-0.295, -0.2085, 0.44], [0.295, 0.20, 1.335]], [[-0.25, -0.29, 1.355], [0.25, 0.28, 1.68]]],
         "salva": [[[0.125, -0.075, 0.55], [0.275, 0.085, 1.26]], [[-0.27, -0.075, 0.60], [-0.125, 0.12, 1.26]], [[-0.12, 0.0, 1.33], [0.12, 0.16, 1.52]]]}
PET = {1: ("#2c8a96", "#174851"), 2: ("#2c8a96", "#174851"), 3: ("#1f5760", "#12343a"), 4: ("#14323a", "#0d2227")}   # tela y canesú/capucha por nivel (igual que el recolor de las mangas)
CREMA, CU, CU2, HUESO, YUTE = "#d9cdb2", "#5c3d27", "#2b1e15", "#e4e0d6", "#8a7350"
L.MATS.update({"encerado": (0.62, 0.0)})


def _fx_encerado(p, nh, base, k, rug, met, curv, ao):   # lona encerada: trama fina, cantos y pliegues desteñidos, brillo parejo de cera
    g = nz(p * 30); k *= 1 + 0.035 * math.sin(p.x * 2300 + p.y * 900) * math.sin(p.z * 2300) + 0.07 * nz(p * 8) + 0.04 * g
    base = mezcla(base, (0.62, 0.66, 0.64), 0.2 * ss(0.18, 0.55, curv + 0.25 * g)); return base, k, rug + 0.1 * g, met, nh + nvec(p * 320) * 0.035


L.MAT_FX["encerado"] = _fx_encerado


# ------------------------------------------------------------------ cuerpo sin las prendas viejas
def limpia():
    """quita del cuerpo de apoyo lo que el traje reemplaza: correas y piezas se apoyan en la ropa nueva"""
    G = e.G; q = C.sobra(G["P"], G["T"], BORRA); va = np.zeros(len(e.P), bool); va[G["T"][q].ravel()] = True; va[G["T"][~q].ravel()] = False
    e.T = G["T"][~q]; e.dom = e.dom.copy(); e.dom[va] = ""; e.miembros = {}; apoya()


def apoya():
    """árbol de apoyo: cuerpo que queda + piezas del traje hechas hasta ahora"""
    vs, ts = [tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in e.T]
    for p in L.PARTES:
        b = len(vs); vs.extend(tuple(v.co) for v in p.bm.verts); ts.extend(tuple(b + v.index for v in fc.verts) for fc in p.bm.faces)
    e.arbol = BVHTree.FromPolygons(vs, ts, all_triangles=True); e.apoyadas = list(L.PARTES); e.miembros.pop("tronco", None)


def _sx(z):
    """cuánto se ensancha el tronco a la altura z (x, y)"""
    w = L.cadena(z, L.TORSO); t = e.M["t"]; return sum(k * t.get(h, (1, 1))[0] for h, k in w.items()), sum(k * t.get(h, (1, 1))[1] for h, k in w.items())


def ancha(desde):
    """lleva al cuerpo robusto las prendas modeladas sobre el cuerpo base (las hechas desde la parte número 'desde')"""
    for p in L.PARTES[desde:]:
        for bm in (p.bm, p.alta):
            if bm is None: continue
            for v in bm.verts: a, b = _sx(v.co.z); v.co.x *= a; v.co.y *= b
            bm.normal_update()


# ------------------------------------------------------------------ chaqueta de faena
def chaqueta(n):
    T1, T2 = PET[n]; bajo = 0.838
    def col(p, m):
        c = T1; s = 1 if p.x > 0 else -1
        d = p.z - (1.235 - 0.16 * abs(p.x))                                                                              # canesú oscuro: hombros y cuello
        if d > 0: c = T2
        if abs(d) < 0.03: c = costura(c, m, d, (-s * 0.16, 0, 1), p.x, lados=(1,))
        if p.y > 0.04 and bajo < p.z < 1.30:                                                                             # tapeta cruzada con broches
            d = p.x - 0.045 + (p.z - 1.08) * 0.05; c = canto(c, m, -d, (-1, 0, -0.05), 0.004); c = puntadas(c, m, -d - 0.012, (-1, 0, -0.05), p.z)
        if p.z < bajo + 0.05: c = mezcla(c, T2, ss(bajo + 0.05, bajo + 0.043, p.z))                                      # ribete del ruedo
        if p.y > 0.03 and 0.93 < p.z < 1.03 and 0.07 < abs(p.x) < 0.165:                                                # bolsillos de parche con tapa
            dx = min(abs(p.x) - 0.07, 0.165 - abs(p.x)); dz = min(p.z - 0.93, 1.03 - p.z); d = min(dx, dz)
            c = canto(c, m, d, (0, 0, 1) if dz < dx else (s * (1 if abs(p.x) > 0.118 else -1), 0, 0), 0.003, osc=0.3); c = puntadas(c, m, d - 0.007, (0, 0, 1), p.x + p.z)
            c = canto(c, m, p.z - 0.995, (0, 0, -1), 0.003, osc=0.4) if dx > 0.004 else c
        if p.z < 0.9: c = mezcla(c, "#4a4038", 0.3 * ss(0.9, 0.8, p.z) * ss(0.2, 0.6, nz(p * 9 + Vector((2, 5, 1)))))   # barro de faena
        return c
    i = len(L.PARTES)
    PJ.torso(col, 0.168, 0.11, bajo, cuello=0.021, tris=2300, sem=4.0, nombre="chaqueta", ruedo=0.012, pecho=0.75, cintura=1.16, cadera=1.2, mat="encerado", amp=0.0065)
    ancha(i)


# ------------------------------------------------------------------ capucha de faena y cuello
def _capu(p): t = ss(1.345, 1.41, p.z); return _lim({"head": t, "chest": 1 - t})


def capucha(n, ribete=None):
    T1, T2 = PET[n]; cy, cz = -0.028, 1.475; RX_, RZ_, YB, YF = 0.131, 0.162, 0.168, 0.062; g = 0.02
    out = [(math.sqrt(max(0.0, 1 - (1 - i / 14) ** 2)), -YB * (1 - i / 14)) for i in range(15)] + [(1 - 0.06 * (j / 4) ** 2, YF * j / 4) for j in range(1, 5)]
    inn = [(r * (1 - g / RX_), z * (1 - g / YB) if z < 0 else z) for r, z in out][::-1]
    def forma(q):   # (x, -arriba, adelante) en radios: visera que avanza arriba, pico caído atrás, boca más angosta bajo el mentón
        up = -q.y; ad = q.z; x = q.x * RX_ * (1 - 0.1 * ss(0.2, -1.0, up) * ss(-0.05, 0.06, ad)); z = up * RZ_ * (1.0 if up > 0 else 0.86)
        y = ad + 0.036 * ss(0.1, 1.0, up) * ss(-0.02, 0.06, ad) - 0.03 * ss(0.3, 1.0, -ad / YB) * ss(0.2, 0.9, up) - 0.02 * ss(0.0, -1.0, up) * ss(0.0, 0.06, ad)
        return Vector((x, -z, y))
    f = F(); f.torno(out + inn, c=(0, cy, cz), n=26, rot=Euler((-R90, 0, 0)), deforma=forma)
    f.cap((0, -0.03, 1.375), (0, -0.02, 1.30), 0.1, 0.105)                                                                   # la capucha baja por la nuca y se mete en el protector de cuello
    pl = L.pliegues(0.0045, 16, 9, 2.0, giro=0.5)
    def col(p, m):
        c = T2; arrugas(m, p, 0.5, fz=70.0, fxy=30.0, sem=6.0)
        if p.z > 1.40:
            if p.y < 0.03 or p.z > 1.58: c = costura(c, m, p.x, (1, 0, 0), p.y + p.z, lados=(-1, 1))                       # costura del medio
            yb = cy + YF + 0.036 * ss(0.1, 1.0, (p.z - cz) / RZ_) - 0.02 * ss(0.0, -1.0, (p.z - cz) / RZ_ / 0.86); d = yb - p.y  # ribete de la boca
            if d < 0.016: c = mezcla(ribete or T1, "#000000", 0.1) if ribete else c; c = c if d < 0.004 else puntadas(c, m, d - 0.0125, (0, -1, 0), p.x + p.z)
            elif d < 0.02: c = canto(c, m, 0.018 - d, (0, 1, 0), 0.003)
        return c
    blando("capucha", f, col, _capu, tris=1400, voxel=0.0055, suav=3, pliegue=pl, mat="encerado", prio=1.1)
    # protector de cuello acolchado: tronco de cono ovalado, más bajo adelante, con ribete y costuras de acolchado
    z0, z1, g2 = 1.262, 1.362, 0.013; perf = [(0.118, z0), (0.112, z0 + 0.03), (0.113, z1 - 0.012), (0.118, z1), (0.118 - g2 * 0.5, z1 + 0.004), (0.118 - g2, z1), (0.112 - g2, z0 + 0.03), (0.118 - g2, z0)]
    def inclina(q): k = (q.z - z0) / (z1 - z0); return Vector((q.x * (1.17 + 0.05 * k), q.y * (1.0 + 0.05 * k) - 0.012 - 0.012 * k, q.z - 0.028 * ss(-0.02, 0.12, q.y) * k - 0.012 * ss(0.0, 0.12, q.y)))
    def ccue(p, m):
        a = math.atan2(p.x, p.y); c = mezcla(T2, "#000000", 0.18); k = (p.z - z0) / (z1 - z0)
        if k > 0.8: return mezcla(T1 if not ribete else ribete, "#000000", 0.15)
        c = costura(c, m, ((a * 5.5 + 0.5) % 1.0 - 0.5) * 0.02, (math.cos(a), -math.sin(a), 0), p.z, hilo=None, prof=0.8)   # canales del acolchado
        return canto(c, m, 0.78 - k, (0, 0, -1), 0.05)
    pieza(F().torno(perf, n=28, deforma=inclina), ccue, "chest", "encerado", liso=True, prio=1.15, regla=_capu)
    for s in (-1, 1): box((s * 0.014, 0.112, 1.287), (0.014, 0.008, 0.02), "#9a9ea2", "chest", bev=0.002, mat="cromo", prio=0.8)   # broches del frente
    gorro(n)


def gorro(n):
    """gorro de faena entero bajo la capucha (copa de seis paños, cinta, visera) y el pelo que asoma en las sienes y la nuca: antes solo había visera y se veía pelado"""
    T1, T2 = PET[n]; c = Vector((0, -0.010, 1.503)); r = (0.1005, 0.110, 0.1065); oscuro = mezcla(T2, "#000000", 0.25)
    perf = [(math.cos(math.radians(a)), math.sin(math.radians(a))) for a in (14, 22, 32, 44, 56, 68, 80)] + [(0, 1.0)]; perf = [(0.93 * perf[0][0], perf[0][1])] + perf
    def copa(q): return Vector((q.x * r[0], q.y * r[1], q.z * r[2]))
    def paño(p, m):
        a = math.atan2(p.x, p.y - c.y); h = p.z - c.z
        if h < 0.049: return canto(mezcla(CREMA, "#6b6250", 0.25) if n != 3 else mezcla(CU, "#000000", 0.2), m, 0.049 - h, (0, 0, 1), 0.003)          # cinta del gorro
        d = ((a / (PI2 / 6)) % 1.0 - 0.5) * PI2 / 6 * max(0.01, math.hypot(p.x, p.y - c.y)); return costura(mezcla(T1, T2, 0.35), m, d, (math.cos(a), -math.sin(a), 0), h, lados=(-1, 1))
    pieza(F().torno(perf, c=c, n=24, deforma=copa), paño, "head", "encerado", liso=True, prio=1.3); sph((0, c.y, c.z + r[2]), (0.009, 0.009, 0.004), oscuro, "head", seg=10, mat="encerado")
    def vis(q): t = ss(-0.2, 1.0, q.y); return Vector((q.x * 0.086 * (1 - 0.12 * t), q.y * 0.082, q.z * 0.008 - 0.020 * (q.x ** 2) - 0.016 * t))
    pieza(F().torno([(0, -0.5), (0.97, -0.5), (1.0, -0.2), (1.0, 0.2), (0.97, 0.5), (0, 0.5)], c=(0, 0.096, 1.541), n=24, deforma=vis), oscuro, "head", "encerado", prio=1.2)   # visera curva: nace de la cinta
    pelo = lambda p, m: mezcla("#2a1c13", "#4a3323", 0.5 + 0.5 * math.sin(math.atan2(p.x, p.y - c.y) * 70 + 3 * nz(p * 30)))
    lamina((0, -0.010, 1.492), (0.0915, 0.105, 0.12), 138, 402, -24, 18, 0.007, pelo, "head", nu=20, nv=5, mat="piel2", prio=1.1)


def apoya_tronco():
    """árbol solo con el tronco vestido (sin brazos ni mochila): el cinturón y el arnés no rodean los brazos"""
    q = np.isin(e.dom[e.T], ["hips", "spine", "chest", "thL", "thR"]).all(1); vs, ts = [tuple(p) for p in e.P], [tuple(int(i) for i in t) for t in e.T[q]]
    for p in L.PARTES:
        if p.nombre == "chaqueta": b = len(vs); vs.extend(tuple(v.co) for v in p.bm.verts); ts.extend(tuple(b + v.index for v in fc.verts) for fc in p.bm.faces)
    e.tronco = BVHTree.FromPolygons(vs, ts, all_triangles=True)


def faja(z, ancho, col, mat="cuero", grosor=0.005, a0=0.0, a1=PI2, sep=0.002, prio=0.95):
    """correa alrededor del tronco, pegada a la chaqueta"""
    return pieza(L.banda(e.tronco, (0, 0, z), (0, 0, 1), (0, 1, 0), a0, a1, ancho, grosor, sep, n=44 if a1 - a0 > 4 else 16, rmax=0.3), col, "chest", mat, prio=prio, regla=L.r_torso)


def yf(x, z): return frente(x, z, 0.02, 0.02)


# ------------------------------------------------------------------ arnés de manejo, cinturón y avíos
def arnes(n, completo=True):
    zc = 1.115; y = yf(0, zc) + 0.012
    faja(zc, 0.03, CU, a0=0.35, a1=PI2 - 0.35)                                                    # cincha del pecho: llega a la argolla por los dos lados
    for s in ((-1, 1) if completo else (1,)): correa((s * 0.105, 0, 1.262), (s * 0.02, 0, zc + 0.02), 0.03, CU, hebilla=s > 0)
    if n < 4:                                                                                     # el bolso cuelga de los hombros; en el 4 lo tapa la capa
        for s in (-1, 1): tirantes_bolso(CU, "cuero", x=0.07, gira=-0.42, alisa=1, ancho=0.03, gf=46 if completo or s > 0 else -4, tree=e.tronco, hebilla=None, lados=(s,), regla=L.r_torso)
    if completo: correa((0, 0, zc - 0.022), (0, 0, 0.925), 0.028, CU, bn="spine", hebilla=False)
    tor(0.027, 0.0055, (0, y, zc), "#b9bcc0", "chest", rot=(R90, 0, 0), metal=1, prio=0.8)       # argolla de manejo
    for s in (-1, 1): rv([(s * 0.062, yf(s * 0.062, zc) + 0.008, zc + dz) for dz in (-0.008, 0.008)], "chest", 0.0045)
    x = -0.085; cy2(0.0075, 0.045, (x, yf(x, zc) + 0.014, zc - 0.03), "#b9bcc0", "chest", bev=0.002, metal=1); tube([(x, yf(x, zc) + 0.009, zc - 0.005), (x, yf(x, zc) + 0.012, zc - 0.012)], 0.0022, "#d8d2c0", "chest", mat="soga", lados=5)   # silbato


def cinturon(n, hebilla="#9a9ea2"):
    z = 0.905; faja(z, 0.046, CU2, grosor=0.006); y = yf(0, z) + 0.008
    box((0, y + 0.004, z), (0.062, 0.008, 0.056), hebilla, "spine", bev=0.004, mat="cromo", panel=True, prio=0.8); box((0, y + 0.007, z), (0.008, 0.008, 0.05), "#6a6e72", "spine", bev=0.002, mat="cromo")
    for x in (-0.07, 0.07, -0.165, 0.165): box((x, yf(x, z) + 0.008, z), (0.014, 0.006, 0.052), CU, "spine", bev=0.002, mat="cuero")   # pasadores
    pouch(-0.128, 0.835, CU, (0.085, 0.045, 0.1)); rv([(-0.128, yf(-0.128, 0.835) + 0.06, 0.868)], "hips", 0.005)
    # correa de paseo enrollada en la cadera derecha, con su mosquetón
    x, zz = 0.13, 0.80; y = max(yf(x, zz), yf(x, zz + 0.04)) + 0.014
    for i, r in enumerate((0.05, 0.043, 0.036)): tor(r, 0.0075, (x, y + i * 0.004, zz - i * 0.003), "#b08a52" if i != 1 else "#9c7846", "hips", rot=(R90, 0, 0), mat="soga", esc=(1, 1, 1.25))
    box((x, y + 0.004, zz + 0.062), (0.022, 0.012, 0.05), CU, "hips", bev=0.003, mat="cuero"); tor(0.013, 0.0035, (x + 0.02, y + 0.012, zz - 0.045), "#b9bcc0", "hips", rot=(R90, 0, 0), metal=1, esc=(0.7, 1, 1.3))
    if n >= 2:   # dardos de sedante en el cinto, lado izquierdo atrás del bolsillo
        for i in range(3):
            x = -0.205 + 0.0 * i; yy = 0.055 - i * 0.03; cy2(0.0085, 0.075, (x - 0.012, yy, 0.86), "#c9cdc9", "hips", bev=0.002, mat="cromo"); cy2(0.0095, 0.02, (x - 0.012, yy, 0.905), "#b3402e" if i != 1 else CREMA, "hips", bev=0.003, mat="espuma")


def panuelo():
    """pañuelo crema anudado al cuello: el nudo va fijo y las dos puntas vuelan"""
    x, z = 0.088, 1.262; y = yf(x, z) + 0.012
    for k, (dx, lg) in enumerate(((0.012, 0.2), (0.05, 0.155))):
        P = [(x + dx * t, 0, z - 0.012 - lg * t) for t in (0, 0.33, 0.66, 1.0)]; P = [(a, max(y, yf(a, c) + 0.016) + 0.012 * t, c) for (a, b, c), t in zip(P, (0, 0.33, 0.66, 1.0))]
        ribbon(P, 0.046 - 0.01 * k, CREMA if k == 0 else "#cdbf9f", "chest", "panuelo%da" % (k + 1), n=4)


# ------------------------------------------------------------------ manga de mordida, ceñida al brazo
def _eje(bn, za, zb):
    a, b = eje(bn, za, 0.025, 70), eje(bn, zb, 0.025, 70); return lambda z: tuple(a[i] + (b[i] - a[i]) * (za - z) / (za - zb) for i in range(3))


RMAX = 0.0645   # el juego pide antebrazos de hasta 6,5 cm de radio, que terminen 4 cm antes de la muñeca y sin rebordes en la punta (si no, tapan la mano y el arma)


def manga(bn="elL", z0=0.756, z1=0.948, col=CU, grueso=0.006, rollos=5, yute=False, canto_=CU2):
    """manga de mordida ceñida: acolchado bajo que sigue el eje y el grosor del brazo; correas y pespuntes van pintados y horneados (no suman radio)"""
    ej = _eje(bn, z1 - 0.03, z0 + 0.03); N = rollos * 6; perf = []; tope = RMAX if bn[:2] == "el" else 0.09
    def rad(z): t = (z - z0) / (z1 - z0); b = abs(math.sin(math.pi * rollos * t)) ** 0.45; return min(tope * (0.94 + 0.06 * ss(0.0, 0.5, t)), ej(z)[2] + 0.003 + grueso * (0.55 + 0.45 * b) * ss(-0.02, 0.1, t) * ss(1.0, 0.95, t))
    perf = [(rad(z0 + (z1 - z0) * i / N), z0 + (z1 - z0) * i / N) for i in range(N + 1)]
    def tuerce(q): c = ej(q.z); return Vector((q.x + c[0], q.y + c[1], q.z))
    def pinta(p, m):
        t = (p.z - z0) / (z1 - z0); b = abs(math.sin(math.pi * rollos * t)); c0 = ej(p.z); a = math.atan2(p.y - c0[1], p.x - c0[0])
        for k in (0.2, 0.8):   # correas con hebilla
            d = abs(t - k) * (z1 - z0)
            if d < 0.011: return (*hexc("#9a9ea2"), "cromo") if abs(a - (math.pi if bn[-1] == "L" else 0.0)) < 0.25 or abs(a + math.pi) < 0.25 and bn[-1] == "L" else canto(mezcla(canto_, "#000000", 0.2 * (d > 0.008)), m, 0.011 - d, (0, 0, 1 if t < k else -1), 0.003)
        if yute: c = mezcla(YUTE, "#4a3a22", 0.35 * (0.5 + 0.5 * math.sin(a * 60) * math.sin(p.z * 1100)) + 0.45 * ss(0.3, 0.6, nz(p * 22)))
        else: c = mezcla(col, "#1a120c", 0.35 * ss(0.2, 0.6, nz(p * 14)))
        c = costura(c, m, (b ** 2) * 0.012, (0, 0, 1), a * 0.06, hilo=None) if b < 0.5 else c                  # surco entre rollos
        if b > 0.35 and abs(((a * 7) % 1.0) - 0.5) < 0.04: c = mezcla(c, "#d9cba6", 0.55)                       # pespunte del acolchado
        d = abs(nz(Vector((a * 2.2, p.z * 55, 3.0)))); return mezcla(c, "#120b07", 0.8) if d < 0.035 and p.y > c0[1] and 0.25 < t < 0.75 else c   # rasguños de colmillo
    pieza(F().torno(perf, n=16, deforma=tuerce), pinta, bn, "soga" if yute else "cuero", liso=True, prio=1.3)


def brazal(side, col=CU, canto_=CU2):
    """protección del antebrazo derecho: cuero moldeado, mismo tope de radio"""
    manga("el" + lado(side), 0.758, 0.93, col, 0.0045, 2, canto_=canto_)


# ------------------------------------------------------------------ láminas curvas (hombreras), zahones, peto
def lamina(c, r, a0, a1, b0, b1, g, col, bn, rot=None, nu=10, nv=4, mat=None, prio=1.15):
    """trozo de elipsoide con grosor: a = vuelta (0 = +x local), b = altura; ángulos en grados"""
    M = Euler(rot).to_matrix() if rot else Matrix.Identity(3); c = Vector(c); f = F(); bm = f.bm
    def pt(i, j, k):
        a = math.radians(a0 + (a1 - a0) * i / nu); b = math.radians(b0 + (b1 - b0) * j / nv); d = Vector((math.cos(b) * math.cos(a), math.cos(b) * math.sin(a), math.sin(b)))
        return c + M @ Vector((d.x * (r[0] + k * g), d.y * (r[1] + k * g), d.z * (r[2] + k * g)))
    G = [[[bm.verts.new(pt(i, j, k)) for i in range(nu + 1)] for j in range(nv + 1)] for k in (0, 1)]
    for k in (0, 1):
        for j in range(nv):
            for i in range(nu): q = (G[k][j][i], G[k][j][i + 1], G[k][j + 1][i + 1], G[k][j + 1][i]); bm.faces.new(q if k else q[::-1])
    for a, b in [(G[0][j], G[1][j]) for j in (0, nv)] + [([G[0][j][i] for j in range(nv + 1)], [G[1][j][i] for j in range(nv + 1)]) for i in (0, nu)]:
        for i in range(len(a) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return pieza(f, col, bn, mat or mat_de(col), liso=True, prio=prio)


def hombrera(side, col, canto_=None, n=3, s=1.0, puas=False, mat=None):
    """hombrera de láminas montadas: la de arriba descansa en el hombro y las otras bajan por el brazo; correa a la axila"""
    bn = "sh" + lado(side); x0 = side * (e.SX + 0.006); rot = (0, 0, 0 if side > 0 else math.pi)
    for k in range(n - 1, -1, -1):
        r = ((0.094 + 0.007 * k) * s, (0.102 + 0.006 * k) * s, (0.07 + 0.012 * k) * s); c = (x0 + side * 0.004 * k, 0, 1.213 - 0.03 * k)
        b0, b1 = (22, 86) if k == 0 else (-8 - 14 * k, 34 - 6 * k)
        if canto_: lamina((c[0], c[1], c[2] - 0.004), (r[0] + 0.003, r[1] + 0.003, r[2]), -98, 98, b0 - 5, b0 + 6, 0.006, canto_, bn, rot, nv=1, mat="chapa" if canto_ == STEEL else None, prio=1.1)
        lamina(c, r, -95, 95, b0, b1, 0.008, col, bn, rot, mat=mat, prio=1.2 + 0.05 * (n - k))
        for a in (-70, 70):
            q = math.radians(a); b = math.radians(b0 + 9); rv([(c[0] + side * (r[0] + 0.008) * math.cos(b) * math.cos(q), (r[1] + 0.008) * math.cos(b) * math.sin(q), c[2] + (r[2] + 0.008) * math.sin(b))], bn, 0.0055, d=(side * math.cos(q), math.sin(q), 0.3))
    if puas: spikes((x0 + side * 0.01, 0, 1.262), 0.07 * s, 4, bn, a0=side * 35, a1=side * 145, r=0.011, h=0.04)
    cinta(bn, 1.105, ancho=0.022, hebilla=0.35 * side, mat="cuero")


def zahon(k, side, z1, col, ribete=None, w=0.082):
    """zahón de cuero: abrochado al cinturón y fijo al muslo (va con la pierna, no cuelga de la cadera); pespunte y ribete"""
    z0 = 0.872; x0 = side * (0.079 + e.LG + 0.022); nu = 6; nv = max(8, int((z0 - z1) / 0.032) + 1); N = 4
    def pt(i, j):
        u, v = i / nu * 2 - 1, j / nv; z = z0 + (z1 - z0) * v; x = x0 + u * w * (1 - 0.2 * v) + side * 0.012 * v; esq = 0.03 * ss(0.8, 1.0, v) * ss(0.6, 1.0, abs(u))
        return Vector((x, frente(x, z, 0.03, 0.03) + 0.013 + 0.003 * math.sin(u * 4 + v * 7), z + esq))
    P = [[pt(i, j) for i in range(nu + 1)] for j in range(nv + 1)]
    for j in range(1, nv + 1):   # cae derecho: nunca vuelve hacia la pierna
        for i in range(nu + 1): P[j][i].y = max(P[j][i].y, P[j - 1][i].y - 0.006)
    f = _pano(lambda i, j: P[j][i], nu, nv, Vector((0, 0.008, 0))); mu = "th" + lado(side)
    def regla(p): t = ss(z0 - 0.012, z0 - 0.05, p.z); return _lim({"hips": 1 - t, mu: t})
    def pinta(p, m):
        v = (z0 - p.z) / (z0 - z1); u = (p.x - x0 - side * 0.012 * v) / (w * (1 - 0.2 * v)); d = min((1 - abs(u)) * w, (1 - v) * (z0 - z1))
        if ribete and d < 0.012: return hexc(ribete)
        if 0.016 < d < 0.0185 and math.sin((p.x + p.z) * 620) > -0.1: return (*hexc("#c9ac7c"), "lona")
        c = mezcla(col, "#1b120c", 0.45 * ss(0.1, 0.5, nz(p * 9)) + 0.3 * ss(0.2, 0.55, nz(Vector((p.x * 45, p.y, p.z * 6)))))
        return mezcla(c, "#8a8562", 0.35 * ss(0.75, 1.0, v) * ss(0.1, 0.5, nz(p * 30)))   # polvo en el ruedo
    pieza(f, pinta, "hips", "cuero", liso=True, prio=1.05, regla=regla)
    for dx in (-0.04, 0.04): xx = x0 + dx; box((xx, P[0][nu // 2].y + 0.003, z0 + 0.012), (0.02, 0.012, 0.05), CU2, "hips", bev=0.002, mat="cuero"); rv([(xx, P[0][nu // 2].y + 0.012, z0 - 0.004)], "hips", 0.0055)
    return x0


def peto():
    """peto de cuero tachonado, pegado a la chaqueta: placa del pecho y placa del vientre montada debajo"""
    def cuero(z0, z1, w):
        def c(p, m):
            d = min(p.z - z0, z1 - p.z, w / 2 - abs(p.x)); k = mezcla("#4a3020", "#1b120c", 0.45 * ss(0.1, 0.5, nz(p * 9)))
            if 0.012 < d < 0.0145 and math.sin((p.x + p.z) * 640) > -0.1: return (*hexc("#c9ac7c"), "lona")
            return mezcla(k, "#0f0a07", 0.6) if d < 0.005 else k
        return c
    for z, h, w, bn in ((0.985, 0.13, 0.25, "spine"), (1.135, 0.2, 0.3, "chest")):
        pieza(L.parche(e.tronco, (0, 0, z), (0, 1, 0), w, h, grosor=0.012, sep=0.004, n=12, m=8), cuero(z - h / 2, z + h / 2, w), bn, "cuero", liso=True, prio=1.25)
    apoya()
    rv([(x, yf(x, z) + 0.002, z) for x in (-0.115, -0.06, 0.06, 0.115) for z in (1.065, 1.135, 1.205)] + [(x, yf(x, z) + 0.002, z) for x in (-0.09, -0.03, 0.03, 0.09) for z in (0.945, 1.0)], "chest", 0.0075)


def collar_puas():
    """collar de púas ceñido al protector de cuello"""
    def anillo(q): return Vector((q.x * 1.2, q.y * 1.03 - 0.02, q.z - 0.02 * ss(-0.02, 0.12, q.y)))
    pieza(F().torno([(0.117, 1.298), (0.121, 1.302), (0.121, 1.332), (0.117, 1.336)], n=28, deforma=anillo), CU2, "chest", "cuero", prio=1.25, regla=_capu)
    for i in range(11):
        a = math.radians(-125 + 25 * i); q = anillo(Vector((math.sin(a) * 0.123, math.cos(a) * 0.123, 1.317))); cone(0.011, 0.04, q, "#b9bcc0", "chest", rot=(math.radians(-90), 0, -a))
    q = anillo(Vector((0, 0.124, 1.317))); box(q, (0.03, 0.008, 0.034), "#9a9ea2", "chest", bev=0.002, mat="cromo")


def lazo():
    """vara de captura: la vara va fija y el lazo de la punta se mece"""
    q = math.radians(-18); cy2(0.009, 1.05, (-0.1, -0.30, 1.16), "#8a6a44", "pack", rot=(0, q, 0), bev=0, mat="madera")
    for k in (-0.5, 0.2, 0.46): cy2(0.0125, 0.04, (-0.1 + math.sin(q) * k, -0.30, 1.16 + math.cos(q) * k), CU2, "pack", rot=(0, q, 0), bev=0.002)
    P = [(-0.262, -0.30, 1.66), (-0.265, -0.30, 1.71), (-0.268, -0.30, 1.77)]; rg = r_cadena(cuelga("lazo", "pack", P, rig=0.3, am=0.9, g=0.3, tope=0.6, choca=0), P); tor(0.06, 0.007, (-0.265, -0.30, 1.71), "#c9c2ae", "pack", rot=(R90, 0, 0), mat="soga", regla=rg)


def cadena(x0=0.2):
    y0 = -0.02; P = [(x0, y0, 0.86 - 0.05 * i) for i in range(5)]; hs = cuelga("cadena", "hips", P, rig=0.02, am=0.96, tope=1.3)
    for i in range(7): c = (x0, y0, 0.845 - i * 0.028); h = hs[min(3, int((0.86 - c[2]) / 0.05))]; tor(0.0155, 0.0042, c, "#8a8f96", "hips", rot=(0, R90, R90 * (i % 2)), metal=1, esc=(0.72, 1.12, 1), regla=r_fijo(h))
    tor(0.02, 0.005, (x0, y0, 0.645), "#b9bcc0", "hips", rot=(0, R90, 0), metal=1, regla=r_fijo(hs[3]))


# ------------------------------------------------------------------ manto de piel y capa (jefe de jauría)
def _manto(p): t = 0.35 * ss(0.19, 0.28, abs(p.x)) * ss(1.3, 1.2, p.z); return _lim({"chest": 1 - t, "sh" + ("L" if p.x < 0 else "R"): t})


def manto():
    """piel sobre los hombros: mechones modelados y horneados, más larga sobre el hombro izquierdo"""
    f = F(); f.toro((0, -0.02, 1.292), 0.15, 0.05, Euler((-0.16, 0, 0)), (1.3, 0.98, 0.9), n=28)
    for s in (-1, 1): f.esf((s * 0.215, -0.01, 1.262), (0.098, 0.118, 0.06), Euler((0, s * 0.45, 0)))
    f.esf((0, -0.15, 1.27), (0.2, 0.07, 0.075)); f.cap((-0.13, 0.115, 1.26), (-0.165, 0.125, 1.1), 0.05, 0.03); f.esf((-0.25, 0.0, 1.2), (0.06, 0.1, 0.06))
    def pelo(p): q = Vector((p.x * 38, p.y * 38, p.z * 11)); return 0.013 * (max(0.0, 1 - abs(nz(q)) * 2.0) ** 1.5) + 0.006 * nz(Vector((p.x * 90, p.y * 90, p.z * 30))) - 0.004
    def col(p, m):
        t = ss(-0.15, 0.5, nz(Vector((p.x * 36, p.y * 36, p.z * 70)))); c = mezcla("#7a6853", "#3a2c20", 0.75 * t); c = mezcla(c, "#b3a184", 0.5 * ss(0.25, 0.6, nz(p * 13 + Vector((4, 1, 2))))); return mezcla(c, "#241a12", 0.6 * ss(1.24, 1.17, p.z) * ss(0.0, -0.1, p.y))
    blando("manto", f, col, _manto, tris=1500, voxel=0.0058, suav=2, pliegue=pelo, mat="piel2", prio=1.2)


def capa(col, borde=CREMA, z0=1.3, z1=0.3, w0=0.215, w1=0.37):
    """capa larga: nace bajo la piel de los hombros, pasa por sobre el bolso y cae en pliegues. Cinco cadenas de cuatro huesos."""
    nu, nv, N = 12, 27, 4; US = (-0.9, -0.45, 0.0, 0.45, 0.9); fuera = lambda x, z: frente(x, z, 0.03, 0.03, d=(0, -1, 0))
    def pt(u, v):
        x = u * (w0 + (w1 - w0) * v ** 0.8); z = z0 + (z1 - z0) * v
        y = -0.105 - 0.2 * ss(0.0, 0.2, v) * (1 - 0.72 * u * u) - 0.07 * v + 0.085 * abs(u) ** 2.5 + 0.03 * math.sin(u * 15.5 + 0.6) * ss(0.1, 0.6, v) + 0.012 * math.sin(u * 7 + v * 5) * v
        return Vector((x, min(y, -fuera(x, z) - 0.014), z + 0.014 * nz(Vector((u * 9, 3, 1))) * v))
    f = _pano(lambda i, j: pt(i / nu * 2 - 1, j / nv), nu, nv, Vector((0, 0.007, 0))); cad = [cuelga("capa" + "abcde"[c], "chest", [pt(u, 0.05 + 0.95 * i / N) for i in range(N + 1)]) for c, u in enumerate(US)]
    def regla(p):
        v = max(0.0, min(1.0, (p.z - z0) / (z1 - z0))); u = max(-0.9, min(0.9, p.x / (w0 + (w1 - w0) * v ** 0.8))); s = max(0.0, (v - 0.05) / 0.95 * N - 0.5); i = min(N - 1, int(s)); q = ss(0, 1, s - i) if i < N - 1 else 0
        c = min(3, int((u + 0.9) / 0.45)); t = (u - US[c]) / 0.45; o = {}
        for cc, w in ((c, 1 - t), (c + 1, t)):
            o[cad[cc][i]] = o.get(cad[cc][i], 0) + w * (1 - q)
            if q > 0: o[cad[cc][i + 1]] = w * q
        k = ss(0.06, 0.0, v); o = {h: w * (1 - k) for h, w in o.items()}; o["chest"] = o.get("chest", 0) + k; return _lim(o)
    c1, c2 = hexc(col), mezcla(col, "#1a1714", 0.55)
    def pinta(p, n):
        v = (p.z - z0) / (z1 - z0); w = w0 + (w1 - w0) * max(v, 0) ** 0.8; ca = (1 - abs(p.x) / max(w, 1e-3)) * w; ab = (1 - v) * (z0 - z1); d = min(ca, ab)
        if 0.022 < d < 0.05: return mezcla(borde, "#6b6250", 0.3 * ss(0.2, 0.6, nz(p * 20)))                    # franja crema del canto
        if d < 0.006 and nz(p * 40) > 0.15: return mezcla(col, "#0a0a0a", 0.6)
        r = math.hypot(p.x, (p.z - 0.86) * 0.9)                                                                   # huella de la jauría en la espalda
        if p.y < -0.2 and (r < 0.05 or any(math.hypot(p.x - dx, p.z - 0.86 - dz) < 0.021 for dx, dz in ((-0.062, 0.05), (-0.022, 0.082), (0.022, 0.082), (0.062, 0.05)))): return mezcla(borde, col, 0.25 + 0.3 * ss(0.2, 0.6, nz(p * 30)))
        return mezcla(c1, c2, 0.3 * ss(0.2, 0.0, ab) + 0.06 * ss(0.15, 0.5, nz(p * 5.5 + Vector((3, 1, 9)))))   # limpia: sin manchones (se leían como tela apolillada)
    pieza(f, pinta, "chest", "encerado", liso=True, prio=0.62, regla=regla)


def collar_dientes():
    Q = [(math.sin(a) * 0.16, 0, 1.2 - 0.045 * math.cos(a)) for a in (-0.95, -0.5, 0, 0.5, 0.95)]; Q = [(x, yf(x, z) + 0.01, z) for x, y, z in Q]; tube(Q, 0.004, CU2, "chest", lados=5)
    for i, (x, y, z) in enumerate(curva(Q, 2)[1:-1]): cone(0.008 + 0.002 * (i % 2), 0.036 + 0.012 * (i % 2), (x, y + 0.004, z - 0.02), HUESO, "chest", rot=(math.pi, 0, 0)); L.PARTES[-1].mat = "espuma"


def arbol_cabeza():
    """árbol de la cabeza con su capucha puesta"""
    return R.cabeza_arbol([p for p in L.PARTES if p.nombre == "capucha"])


def banda_capucha(t, col, canto_, mat="cuero", ancho=15):
    """frontal remachado sobre la boca de la capucha, de sien a sien"""
    for s in (1, -1):
        a0, a1 = (2, 100) if s > 0 else (-100, -2); w = (lambda u: u) if s > 0 else (lambda u: 1 - u)
        R.gorra(a0, a1, lambda u, w=w: 62 - 46 * ss(0.15, 0.9, w(u)), lambda u, w=w: 62 + ancho - 40 * ss(0.15, 0.9, w(u)), R.dis(col, canto_, borde=0.005, surco=0, pernos=False, tachas=True, mv=mat), t, mat=mat, g=0.007, sep=0.003, nu=13, nv=5, prio=1.3)


def oreja(sd):
    """oreja de lobo sobre la capucha: cuero peludo por fuera, claro por dentro"""
    t = arbol_cabeza(); d = Vector((sd * 0.56, -0.05, 0.83)).normalized(); h = t.ray_cast(Vector(R.CAB) + d * 0.3, -d, 0.3); c = h[0] - d * 0.012; ax = Vector((sd * 0.30, -0.10, 0.95)).normalized(); fr = (Vector((sd * 0.35, 1, 0)) - ax * Vector((sd * 0.35, 1, 0)).dot(ax)).normalized(); la = ax.cross(fr); f = F(); bm = f.bm; an = []; n = 12
    for k, (z, w, g_) in enumerate(((0.0, 0.042, 0.020), (0.03, 0.040, 0.019), (0.065, 0.027, 0.013), (0.092, 0.012, 0.007), (0.106, 0.002, 0.002))):
        an.append([bm.verts.new(c + ax * z + la * (math.cos(PI2 * i / n) * w) + fr * (math.sin(PI2 * i / n) * g_ - (0.016 * (1 - abs(math.cos(PI2 * i / n))) if math.sin(PI2 * i / n) > 0 and k < 4 else 0))) for i in range(n)])
    for a, b in zip(an, an[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(an[0][::-1]); bm.faces.new(an[-1])
    def col(p, m):
        q = p - c; x = q.dot(la) / 0.04; y = q.dot(fr); z = q.dot(ax)
        if y > -0.004 and abs(x) < 0.72 * (1 - z / 0.12) and z > 0.008: return mezcla("#b3a184", "#6b5236", ss(0.4, 0.0, abs(x)))
        return mezcla("#6b5a46", "#2e231a", 0.6 * ss(-0.3, 0.5, nz(p * 40)) + 0.4 * ss(0.07, 0.1, z))
    pieza(f, col, "head", "piel2", liso=True, prio=1.3)


def lomo():
    """piel de lobo sobre la capucha: melena del ceño a la nuca y colmillos en el borde"""
    t = arbol_cabeza()
    for s in (1, -1):
        w = (lambda u: 1 - u) if s < 0 else (lambda u: u); a0, a1 = (0, 178) if s > 0 else (-178, 0)
        def pel(L_, p, m): k = nz(Vector((p.x * 60, p.y * 25, p.z * 60))); inclina_(m, L_[4], 0.9 * k); return mezcla(mezcla("#7a6853", "#2e231a", 0.5 + 0.9 * k), "#b3a184", 0.5 * ss(0.3, 0.6, nz(p * 26)))
        pel.dibujo = True
        R.gorra(a0, a1, lambda u, w=w: 60 - 12 * ss(0.3, 1.0, w(u)) - 5 * math.sin(w(u) * 34) ** 2, 89, pel, t, mat="piel2", g=0.012, sep=0.002, nu=17, nv=8, prio=1.2)
        for i, a in enumerate((9, 24, 40, 56)):
            a = math.radians(a * s); b = math.radians(60 - 0.1 * abs(math.degrees(a))); d = Vector((math.sin(a) * math.cos(b), math.cos(a) * math.cos(b), math.sin(b))); h = t.ray_cast(Vector(R.CAB) + d * 0.3, -d, 0.3)
            if h[0] is not None: cone(0.0075, 0.034 - 0.004 * i, tuple(h[0] + d * 0.008 - Vector((0, 0, 0.012))), HUESO, "head", rot=(math.radians(160), 0, 0)); L.PARTES[-1].mat = "espuma"


from ropa import inclina as inclina_


# ------------------------------------------------------------------ los cuatro trajes: Arriero, Baqueano, Domador, Jefe de jauría
def veterinario(n):
    T1, T2 = PET[n]; limpia(); chaqueta(n); capucha(n, ribete=CREMA if n == 4 else None); apoya(); apoya_tronco()
    arnes(n, completo=n >= 2); cinturon(n, hebilla=HUESO if n == 4 else "#9a9ea2"); apoya()
    if n == 1: manga(); panuelo()
    if n == 2:
        manga(); panuelo(); brazal(1)
        P = dict(a=CU, b="#4a3020", v=CU2, mat="cuero", matb="cuero", mv="cuero", em="huella", ec=CREMA, cuero=True); R.conjunto(P, 2, "hombro codo pierna bota"); t = arbol_cabeza()
        R.cresta(CU, t, 62, 170, 0.045, 0.010, mat="cuero", forma=lambda q: 1.0); banda_capucha(t, CU, CU2)   # correajes de cuero sobre la capucha
        for k, sd in enumerate((-1, 1)): zahon(k + 1, sd, 0.56, "#4a3020")
        back_w("a_cerrojo", 1)
    if n == 3:
        P = dict(a=CU, b=STEEL, v="#6f757c", mat="cuero", matb="chapa", mv="chapa", em="huella", ec=HUESO, cuero=True, tachas=True); R.conjunto(P, 3, "hombro codo pierna bota", s=1.12); t = arbol_cabeza()
        R.peto(P, 3, z0=1.06, tree=e.tronco, dibujo=dict(rejilla=None)); R.vientre(P, 3, tree=e.tronco); apoya(); arnes(3, completo=False); collar_puas()
        banda_capucha(t, STEEL, "#6f757c", mat="chapa", ancho=20); R.cresta(STEEL, t, 62, 175, 0.05, 0.010, mat="chapa", forma=lambda q: 1.0)
        for a in (68, 88, 108, 128, 148): d = Vector((0, math.cos(math.radians(a)), math.sin(math.radians(a)))); h = t.ray_cast(Vector(R.CAB) + d * 0.3, -d, 0.3); cone(0.012, 0.045, tuple(h[0] + d * 0.026), "#b9bcc0", "head", rot=(-math.radians(90 - a), 0, 0))
        manga(yute=True, rollos=4); manga("shL", 0.99, 1.1, yute=True, grueso=0.011, rollos=2)
        for sd in (-1, 1): spikes((sd * (e.SX + 0.02), 0, 1.268), 0.075, 4, "sh" + lado(sd), a0=sd * 35, a1=sd * 145, r=0.012, h=0.045)
        brazal(1, CU, STEEL)
        for k, sd in enumerate((-1, 1)): zahon(k + 1, sd, 0.54, "#4a3020", STEEL)
        lazo(); cadena(); back_w("a_cerrojo", 1)
    if n == 4:
        manga(col="#3b2618", canto_=HUESO)
        P = dict(a="#1f5f6b", b="#3b2618", v=HUESO, mat="esmalte", matb="cuero", mv="espuma", em="huella", ec=HUESO); R.conjunto(P, 4, "hombro codo pierna bota", s=1.2); R.peto(P, 4, z0=1.06, tree=e.tronco); R.vientre(P, 4, tree=e.tronco); lomo()
        for sd in (-1, 1): oreja(sd)
        brazal(1, CU, HUESO); manto(); apoya(); capa(T1); collar_dientes()
        for k, sd in enumerate((-1, 1)): zahon(k + 1, sd, 0.545, "#3b2618", CREMA)
        back_w("a_cerrojo", 1)
