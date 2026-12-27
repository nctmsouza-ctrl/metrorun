"""Arma img/tex/follaje/ramas.webp (color y recorte) y ramas-relieve.webp (hacia dónde mira cada hoja): 16 ramas hechas con hojas, ramitas y
pastos fotografiados de Poly Haven (CC0; ver img/tex/follaje/CREDITOS.md). Cada hoja va suelta, de atrás hacia adelante: la de atrás, más oscura.
Uso: python tools/texturas/follaje.py <carpeta con las imágenes 2k de Poly Haven, una carpeta por modelo> [hoja de revisión.jpg]
Celdas (4 × 4 de 512; la usa js/mundo/follaje.js): 0 y 1 plátano · 2 plátano seco · 3 y 4 quillay · 5 pimiento que cuelga · 6 y 7 cedro ·
8 y 9 (juntas) hoja de palma · 10 pasto · 11 pasto seco · 12 maleza de hoja ancha · 13 enredadera que cuelga · 14 ramitas secas · 15 cedro seco"""
import sys, os, math, random
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS = None
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(__file__), '../../img/tex/follaje')
C, SS = 512, 2  # lado de la celda y sobremuestreo
R = random.Random(71)

def foto(m, f='diff', a='alpha'):
    d = os.path.join(SRC, m); L = os.listdir(d)
    c = [x for x in L if f in x and ('dry' in x) == ('dry' in f)][0]; al = [x for x in L if a in x][0]
    c = Image.open(os.path.join(d, c)).convert('RGB'); al = Image.open(os.path.join(d, al)).convert('L').resize(c.size)
    return np.dstack([np.asarray(c), np.asarray(al)])

def pieza(F, caja, abre=0, gira=0, borde=0):
    """recorta (en cuatrocientosavos del lado) y deja solo el pedazo más grande; abre: puntos que se comen para soltar lo que no es hoja"""
    S = F.shape[0] / 400; x0, y0, x1, y1 = [int(v * S) for v in caja]
    q = F[max(0, y0):y1, max(0, x0):x1].copy(); m = q[..., 3] > 110
    n = nd.binary_erosion(m, iterations=int(abre * S / 5)) if abre else m
    l, k = nd.label(n)
    if k > 1: n = l == 1 + np.argmax(nd.sum(n, l, range(1, k + 1)))
    if abre: n = nd.binary_dilation(n, iterations=int(abre * S / 5) + 2) & m
    q[..., 3] = np.where(n, q[..., 3], 0)
    # el color se estira hacia afuera del recorte: sin esto el borde sale negro o blanco al achicar
    q[..., :3] = estira(q[..., :3], nd.binary_erosion(n, iterations=borde) if borde else q[..., 3] > 200)
    if borde: q[..., 3] = np.where(nd.binary_erosion(n, iterations=borde), q[..., 3], 0) # contorno negro del escáner
    ys, xs = np.where(n); im = Image.fromarray(q[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    return im.rotate(gira, expand=True, resample=Image.BICUBIC) if gira else im

def estira(c, m):
    if not m.any(): return c
    i = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); return c[i[0], i[1]]

class Celda:
    """lienzo de w × h celdas: color sumado de atrás hacia adelante y normal por hoja"""
    def __init__(s, w=1, h=1):
        s.W, s.H = w * C * SS, h * C * SS
        s.c = np.zeros((s.H, s.W, 3), np.float32); s.a = np.zeros((s.H, s.W), np.float32)
        s.n = np.zeros((s.H, s.W, 2), np.float32)
    def pon(s, im, base, ang, largo, luz=1, tono=(1, 1, 1), incl=(0, 0), ancho=1, pie=(0.5, 1), sombra=0.35, curva=0.5):
        """im con su pie en `pie` (fracción) puesto en base (x, y de 0 a 1), creciendo hacia ang (0 = arriba, en grados, reloj), largo en fracción de celda"""
        L = largo * s.H; k = L / im.height; w, h = max(2, int(im.width * k * ancho)), max(2, int(L))
        q = im.resize((w, h), Image.LANCZOS); D = int(math.hypot(w, h)) * 2 + 4
        t = Image.new('RGBA', (D, D)); t.paste(q, (int(D / 2 - pie[0] * w), int(D / 2 - pie[1] * h)))
        t = np.asarray(t.rotate(-ang, resample=Image.BICUBIC)).astype(np.float32)
        x, y = int(base[0] * s.W - D / 2), int(base[1] * s.H - D / 2)
        X0, Y0, X1, Y1 = max(0, x), max(0, y), min(s.W, x + D), min(s.H, y + D)
        if X1 <= X0 or Y1 <= Y0: return
        t = t[Y0 - y:Y1 - y, X0 - x:X1 - x]; a = t[..., 3:4] / 255; r = (slice(Y0, Y1), slice(X0, X1))
        if sombra: # lo que queda debajo se oscurece alrededor de la hoja
            b = nd.uniform_filter(a[..., 0], int(s.W * 0.022)); b = nd.shift(b, (s.W * 0.008, 0), order=0); s.c[r] *= 1 - sombra * b[..., None]
        s.c[r] = s.c[r] * (1 - a) + np.clip(t[..., :3] * luz * np.array(tono, np.float32), 0, 255) * a
        # la hoja es una canal: cada mitad mira hacia su lado
        yy, xx = np.mgrid[Y0:Y1, X0:X1]; g = math.radians(ang); u = ((xx - base[0] * s.W) * math.cos(g) + (yy - base[1] * s.H) * math.sin(g)) / max(4, w / 2)
        u = np.clip(u, -1, 1) * curva; n = np.dstack([incl[0] + u * math.cos(g), incl[1] - u * math.sin(g)]).astype(np.float32)
        s.n[r] = s.n[r] * (1 - a) + n * a; s.a[r] = np.maximum(s.a[r], a[..., 0])
    def saca(s):
        n = np.dstack([s.n, np.ones(s.a.shape, np.float32)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
        c = estira(np.clip(s.c, 0, 255).astype(np.uint8), s.a > 0.6); n = estira(((n * 0.5 + 0.5) * 255).astype(np.uint8), s.a > 0.6)
        g = c.mean(2, keepdims=True); c = np.clip(g + (c - g) * 0.8 + 5, 0, 255).astype(np.uint8)  # el polvo le quita color
        t = (s.W // SS, s.H // SS); f = lambda q: np.asarray(Image.fromarray(q).resize(t, Image.BOX))
        a = f((s.a * 255).astype(np.uint8)).copy(); a[:4] = a[-4:] = 0; a[:, :4] = a[:, -4:] = 0  # sin margen, de lejos se cuela la celda vecina
        return np.dstack([f(c), a]), f(n)

def ju(a, b): return R.uniform(a, b)
def cj(L): return R.choice(L)

# ---- piezas ----
nt, nts, s1, s3 = foto('nettle_plant'), foto('nettle_plant', 'dry_diff'), foto('shrub_01'), foto('shrub_03')
P_NT = [(145, 250, 236, 384), (8, 20, 74, 94), (138, 62, 214, 138), (198, 152, 266, 230), (12, 222, 84, 290), (320, 242, 394, 296)]
G_NT = [0, 90, 60, -35, 90, -60]
lobu = [pieza(nt, b, 3, g) for b, g in zip(P_NT, G_NT)]
lobs = [pieza(nts, b, 3, g) for b, g in zip(P_NT, G_NT)]
ovas = [pieza(s1, b, 3) for b in [(175, 5, 276, 142), (85, 160, 190, 312), (283, 155, 374, 284), (295, 48, 358, 138)]]
amar = [pieza(s1, b, 3) for b in [(22, 32, 82, 114), (12, 232, 108, 358)]] + [pieza(s3, b, 3) for b in [(12, 125, 126, 248), (190, 240, 300, 362)]]
se = foto('searsia_lucida')
cuer = [pieza(se, b, 2, g) for b, g in [((18, 28, 78, 82), -40), ((85, 26, 137, 68), 60), ((108, 53, 180, 97), 75), ((200, 8, 238, 84), 0), ((10, 80, 72, 154), -20), ((70, 90, 132, 160), -25), ((143, 88, 202, 150), 40)]]
vara = [pieza(se, b) for b in [(6, 142, 122, 396), (114, 192, 190, 396), (190, 262, 233, 396)]]
ja = foto('jacaranda_tree'); jac = [pieza(ja, b) for b in [(60, 8, 400, 192), (0, 128, 176, 282), (108, 232, 400, 398)]]
fi = foto('fir_tree_01'); pino = [pieza(fi, b) for b in [(72, 12, 172, 130), (258, 8, 380, 152), (122, 158, 258, 314), (250, 176, 388, 336)]]
g2, g2s, g1, g1s = foto('grass_medium_02'), foto('grass_medium_02', 'dry_diff'), foto('grass_medium_01'), foto('grass_medium_01', 'dry_diff')
H_G = [(10, 3, 64, 388), (56, 63, 124, 392), (142, 88, 166, 294), (182, 18, 247, 308), (218, 176, 257, 324), (266, 63, 332, 360), (338, 3, 394, 399)]
hoja, hojas = [pieza(g2, b, borde=3) for b in H_G], [pieza(g2s, b, borde=3) for b in H_G]
T_G = [(80, 293, 192, 354), (94, 340, 202, 399), (232, 340, 314, 399), (8, 345, 80, 399)]
mano, manos = [pieza(g1, b) for b in T_G], [pieza(g1s, b) for b in T_G]
we = foto('weed_plant_02'); anch = [pieza(we, b, 4, g) for b, g in [((96, 2, 272, 112), 90), ((104, 122, 260, 178), -90), ((58, 192, 262, 308), -90), ((138, 304, 362, 398), -90)]]

# ---- ramas ----
def ramo(H, n, largo, tono, col=(0.26, 0.2, 0.15), abre=62, W=vara, dens=1):
    """rama que entra por abajo al centro y se abre: ramitas de foto y hojas en sus puntas, las de atrás más oscuras"""
    c = Celda(); P = []
    for i in range(5):
        a = -abre + i * abre / 2 + ju(-9, 9); L = ju(0.78, 0.92) * (1 - abs(a) / 210); c.pon(cj(W), (0.5, 0.995), a, L, 0.62, sombra=0, curva=0.2)
        for k in range(9): t = 0.22 + k / 8 * 0.78; P.append((0.5 + math.sin(math.radians(a)) * L * t, 0.995 - math.cos(math.radians(a)) * L * t, a, t))
    for i in range(n):
        q = i / n; x, y, a, t = cj(P); r = ju(0, 0.15); g = ju(0, 6.3); x += math.cos(g) * r; y += math.sin(g) * r * 0.9
        ang = a + ju(-75, 75); L = ju(*largo); ex, ey = x + math.sin(math.radians(ang)) * L, y - math.cos(math.radians(ang)) * L
        if not (0.03 < ex < 0.97 and 0.03 < ey < 0.98 and 0.03 < x < 0.97): continue
        v = ju(0.86, 1.14); T = cj(tono); c.pon(cj(H), (x, y), ang, L, (0.46 + 0.5 * q) * v, T, (ju(-0.55, 0.55), ju(-0.35, 0.6)), ju(0.72, 1.05))
    return c

VERDE = [(0.92, 0.98, 0.86), (1.02, 1, 0.8), (0.84, 0.95, 0.88), (1.1, 1.02, 0.74)]
def platano(): return ramo(lobu + lobu + ovas, 230, (0.1, 0.165), [(t[0] * 0.98, t[1] * 0.97, t[2] * 1.15) for t in VERDE])
def platano_seco(): return ramo(lobs + amar + lobs, 130, (0.1, 0.16), [(1.0, 0.92, 0.85), (1.1, 0.98, 0.9), (0.85, 0.78, 0.75)])
def quillay(): return ramo(cuer, 470, (0.062, 0.1), [(0.74, 0.8, 0.66), (0.82, 0.86, 0.66), (0.66, 0.75, 0.66)], abre=66)
def pimiento():
    c = Celda()
    for i in range(30):
        q = i / 30; x = ju(0.14, 0.86); y = ju(0.02, 0.5) * (0.5 + q); c.pon(cj([jac[0].rotate(90, expand=True), jac[2].rotate(-90, expand=True)]), (x, y), 180 + ju(-13, 13), ju(0.36, 0.47), 0.5 + 0.55 * q, (0.86, 0.95, 0.76), (ju(-0.4, 0.4), ju(-0.4, 0.3)), ju(0.42, 0.6), pie=(0.5, 1))
    for i in range(7): x = 0.16 + i * 0.113; c.pon(cj(vara), (x, 0.0), 180 + ju(-6, 6), ju(0.3, 0.6), 0.5, ancho=0.3, sombra=0)
    return c
def cedro(seco=False):
    """rama plana: eje al medio, ramas de a pares que se acortan hacia la punta, y ramitas de foto sobre cada una"""
    c = Celda(); T = (1.2, 0.86, 0.62) if seco else (0.86, 0.98, 0.92); piezas = []
    for i in range(11):
        t = i / 11; y = 0.99 - t * 0.86; L = 0.47 * (1 - t) ** 0.72 + 0.05
        for s in (-1, 1):
            a = s * (62 - 22 * t) + ju(-6, 6); n = max(1, int(L / 0.042))
            for k in range(n):
                u = k / n * L * 0.9; x, z = 0.5 + math.sin(math.radians(a)) * u, y - math.cos(math.radians(a)) * u
                if seco and R.random() < 0.6: continue
                piezas.append((x, z, a + ju(-20, 20), ju(0.13, 0.19), 0.45 + 0.6 * (u / 0.47) + 0.12 * R.random()))
    piezas.sort(key=lambda p: p[4]); c.pon(vara[1], (0.5, 1), 0, 0.95, 0.55, ancho=0.32, sombra=0)
    for x, z, a, L, luz in piezas:
        ex, ez = x + math.sin(math.radians(a)) * L, z - math.cos(math.radians(a)) * L
        if 0.01 < ex < 0.99 and ez > 0.01: c.pon(cj(pino), (x, z), a, L, luz * (1.0 if seco else 0.95), T, (ju(-0.3, 0.3), ju(-0.1, 0.5)), sombra=0.2, curva=0.35)
    if not seco: c.pon(pino[2], (0.5, 0.24), 0, 0.22, 1, T, sombra=0.2)
    return c
def palma():
    """de izquierda (pie) a derecha (punta): hojuelas largas y angostas a los dos lados del nervio"""
    c = Celda(2, 1); n = 92
    for i in range(n):
        t = i / n; x = 0.05 + t * 0.87; y = 0.5 - math.sin(t * 2.6) * 0.03; L = (0.47 * math.sin(math.pi * min(1, 0.16 + t * 0.92)) ** 0.6 + 0.03)
        for s in (-1, 1): c.pon(cj([hoja[0], hoja[2], hoja[5], hoja[6]]), (x, y), 90 + s * (62 - 34 * t) + ju(-5, 5), L * ju(0.88, 1.06), ju(0.66, 1.02), cj([(0.98, 1, 0.78), (0.9, 0.98, 0.82), (1.12, 1.02, 0.7)]), (ju(-0.2, 0.2), ju(-0.2, 0.2) - s * 0.3), 1.1, sombra=0.16)
    for i in range(24): t = i / 24; c.pon(hojas[2], (0.0 + t * 0.92, 0.5 - math.sin(t * 2.6) * 0.03), 90, 0.12, 0.85, ancho=1.1 - 0.7 * t, sombra=0.2)
    return c
def pasto(H, M, tono, n=54):
    c = Celda()
    for i in range(n):
        q = i / n; x = 0.5 + ju(-0.27, 0.27); a = (x - 0.5) * 95 + ju(-17, 17); L = ju(0.4, 0.93) * (1 - abs(x - 0.5) * 0.9); c.pon(cj(H), (x, 1.0), a, L, 0.5 + 0.55 * q, cj(tono), (ju(-0.4, 0.4), ju(-0.2, 0.4)), ju(0.75, 1.3), sombra=0.18)
    for i in range(9): c.pon(cj(M), (ju(0.24, 0.76), 1.01), ju(-10, 10), ju(0.17, 0.3), ju(0.7, 1), cj(tono), (0, 0.3), sombra=0.2)
    return c
def maleza():
    c = Celda()
    for i in range(20): q = i / 20; x = 0.5 + ju(-0.13, 0.13); a = ju(-72, 72); c.pon(cj(anch), (x, 1), a, ju(0.42, 0.66) * (1 - abs(a) / 220), 0.55 + 0.5 * q, cj(VERDE), (ju(-0.4, 0.4), ju(-0.1, 0.5)), ju(0.62, 0.85), sombra=0.35)
    for i in range(26): q = i / 26; c.pon(cj(lobu), (ju(0.3, 0.7), ju(0.35, 0.95)), ju(-80, 80), ju(0.12, 0.2), 0.7 + 0.35 * q, cj(VERDE), (ju(-0.4, 0.4), ju(-0.1, 0.5)))
    for i in range(6): c.pon(cj(vara), (ju(0.42, 0.58), 1), ju(-22, 22), ju(0.6, 0.92), 0.8, (1.15, 1, 0.75), ancho=0.5, sombra=0.1)
    return c
def hiedra():
    c = Celda(); G = [(ju(0.08, 0.92), ju(0.45, 0.97)) for _ in range(13)]
    for x, L in G: c.pon(cj(vara), (x, 0), 180 + ju(-4, 4), L, 0.55, ancho=0.3, sombra=0)
    for i in range(300):
        q = i / 300; x, L = cj(G); y = ju(0, 1) ** 1.15 * L; x += ju(-0.055, 0.055)
        if 0.05 < x < 0.95: c.pon(cj(lobu + ovas), (x, y), 180 + ju(-70, 70), ju(0.06, 0.105), 0.45 + 0.6 * q, cj([(0.8, 0.88, 0.8), (0.95, 0.95, 0.7), (1.1, 0.85, 0.6)] if i % 9 == 0 else VERDE), (ju(-0.5, 0.5), ju(-0.1, 0.6)))
    return c
def ramitas():
    c = Celda()
    for i in range(17): a = ju(-64, 64); c.pon(cj(vara[:2]), (0.5 + a * 0.0012, 1), a, ju(0.55, 0.96) * (1 - abs(a) / 300), ju(0.75, 1.15), (1.05, 1, 0.94), ancho=ju(0.7, 1.2), sombra=0.1, curva=0.2)
    return c

def pasto_verde(): return pasto(hoja, mano, [(0.85, 0.95, 0.72), (1, 1, 0.75), (0.75, 0.88, 0.7)])
def pasto_seco(): return pasto(hojas + hojas[:3], manos, [(0.85, 0.82, 0.72), (0.95, 0.92, 0.8), (0.72, 0.68, 0.6)])
def cedro_seco(): return cedro(True)
CELDAS = list(zip([0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15], [platano, platano, platano_seco, quillay, quillay, pimiento, cedro, cedro, palma, pasto_verde, pasto_seco, maleza, hiedra, ramitas, cedro_seco]))
def una(i): R.seed(71 + CELDAS[i][0]); return CELDAS[i][1]().saca()

SUELTAS = lobs + lobs + amar + ovas[2:]
HOJA_T = [(1.05, 0.95, 0.82), (0.85, 0.76, 0.68), (1.25, 1.1, 0.85), (0.7, 0.64, 0.6), (1.1, 0.86, 0.66)]
def suelo(donde, n, palos=0):
    """hojas caídas vistas desde arriba; donde() da el punto de cada una"""
    c = Celda()
    for i in range(palos): c.pon(cj(vara), donde(), ju(0, 360), ju(0.12, 0.4), ju(0.5, 0.8), (1, 0.95, 0.88), ancho=0.5, sombra=0.25)
    for i in range(n):
        q = i / n; x, y = donde(); c.pon(cj(SUELTAS), (x, y), ju(0, 360), ju(0.034, 0.062), (0.55 + 0.5 * q) * ju(0.85, 1.15), cj(HOJA_T), (ju(-0.6, 0.6), ju(-0.6, 0.6)), ju(0.5, 1), pie=(0.5, 0.5), sombra=0.4)
    return c
def redondo(f): 
    def d(): g = ju(0, 6.3); r = 0.46 * ju(0, 1) ** f; return 0.5 + math.cos(g) * r, 0.5 + math.sin(g) * r * 0.95
    return d
def orilla(): return ju(0.04, 0.96), 0.95 - 0.8 * ju(0, 1) ** 2.6
SUELO = [lambda: suelo(redondo(0.6), 75, 2), lambda: suelo(redondo(0.95), 420, 5), lambda: suelo(orilla, 380, 6), lambda: suelo(redondo(0.7), 60, 26)]
def uno_suelo(i): R.seed(171 + i); return SUELO[i]().saca()[0]
def hojarasca(P):
    """hojarasca.webp (2 × 2 de 512): 0 regadas · 1 montón · 2 contra la solera (lo tupido, abajo) · 3 ramitas y hojas"""
    A = np.zeros((2 * C, 2 * C, 4), np.uint8)
    for k, a in enumerate(P.map(uno_suelo, range(4))): A[k // 2 * C:(k // 2 + 1) * C, k % 2 * C:(k % 2 + 1) * C] = a
    Image.fromarray(A).save(os.path.join(OUT, 'hojarasca.webp'), quality=86, alpha_quality=90, method=6, exact=True)

def cortezas():
    """corteza.jpg: cuatro columnas de 512 × 1024 que se repiten: 0 plátano · 1 rugosa · 2 cedro · 3 palma. corteza-relieve.jpg, igual"""
    A, N = Image.new('RGB', (2048, 1024)), Image.new('RGB', (2048, 1024))
    for i, m in enumerate(['bark_platanus', 'japanese_zelkova_bark', 'pine_bark', 'palm_bark']):
        d = os.path.join(SRC, m)
        for f, D in (('diff', A), ('nor_gl', N)):
            im = Image.open(os.path.join(d, f'{m}_{f}_1k.jpg')).convert('RGB'); D.paste(im.resize((512, 1024), Image.LANCZOS), (i * 512, 0))
    A.save(os.path.join(OUT, 'corteza.jpg'), quality=86); N.resize((1024, 512), Image.LANCZOS).save(os.path.join(OUT, 'corteza-relieve.jpg'), quality=88)

def main():
    A, N = np.zeros((4 * C, 4 * C, 4), np.uint8), np.zeros((4 * C, 4 * C, 3), np.uint8)
    with Pool() as P: hechas = P.map(una, range(len(CELDAS))); hojarasca(P)
    for (k, _), (a, n) in zip(CELDAS, hechas):
        y, x = k // 4 * C, k % 4 * C; A[y:y + a.shape[0], x:x + a.shape[1]] = a; N[y:y + a.shape[0], x:x + a.shape[1]] = n
        m = a[..., 3] > 128; print(k, 'cubre %.2f' % m.mean(), 'color', a[m][:, :3].mean(0).astype(int))
    os.makedirs(OUT, exist_ok=True)
    Image.fromarray(A).save(os.path.join(OUT, 'ramas.webp'), quality=86, alpha_quality=90, method=6, exact=True)
    Image.fromarray(N).resize((2 * C, 2 * C), Image.BOX).save(os.path.join(OUT, 'ramas-relieve.webp'), quality=84, method=6)
    cortezas()
    if len(sys.argv) > 2: b = Image.new('RGB', (4 * C, 4 * C), (150, 160, 175)); b.paste(Image.fromarray(A[..., :3]), (0, 0), Image.fromarray(A[..., 3])); b.save(sys.argv[2], quality=88)
if __name__ == '__main__': main()
