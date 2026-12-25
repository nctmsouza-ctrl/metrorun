"""Íconos de las habilidades: escribe img/habilidades/<vocación>-<ranura>.svg (64×64).
Uso: python tools/iconos/habilidades.py [hoja.png]   (con un nombre, además dibuja todos juntos con PIL para revisarlos)
Reglas: mismo contorno oscuro de 3, luz arriba a la izquierda, tres tonos (papel, color de la vocación y su sombra) y a lo más un acento."""
import math, os, re, sys
O, PAPEL, SOMBRA, ACERO, FIERRO, OCRE, VERDE = '#12130f', '#ece6d6', '#b9b3a2', '#8d979a', '#535d60', '#e0b23a', '#3f9e6a'
VOC = {'atleta': ('#d9682a', '#91401a'), 'ingeniero': ('#d6a83c', '#8c6a20'), 'medica': ('#4fae80', '#2c6b4e'),
       'veterinario': ('#3fa5b1', '#23656e'), 'grafitera': ('#c2358f', '#7a1f5a'), 'cantante': ('#a77bd0', '#674589')}

def f(d, col, borde=3): return ('f', d, col, borde)          # figura rellena con contorno
def t(d, col, w, borde=3): return ('t', d, col, w, borde)     # trazo con contorno
def circ(x, y, r, ry=None):
    ry = ry or r; k = .5523
    return f'M{x-r} {y}C{x-r} {y-ry*k} {x-r*k} {y-ry} {x} {y-ry}C{x+r*k} {y-ry} {x+r} {y-ry*k} {x+r} {y}C{x+r} {y+ry*k} {x+r*k} {y+ry} {x} {y+ry}C{x-r*k} {y+ry} {x-r} {y+ry*k} {x-r} {y}Z'
def arco(x, y, r, a, b, n=10):
    P = [(x+r*math.cos(math.radians(a+(b-a)*i/n)), y+r*math.sin(math.radians(a+(b-a)*i/n))) for i in range(n+1)]
    return 'M' + 'L'.join(f'{p:.1f} {q:.1f}' for p, q in P)
def caja(x, y, w, h): return f'M{x} {y}L{x+w} {y}L{x+w} {y+h}L{x} {y+h}Z'
def mover(d, x=0, y=0, k=1, espejo=False):
    n = [0]
    def g(m):
        v = float(m.group()); i = n[0]; n[0] += 1
        return f'{(-v if espejo and not i % 2 else v)*k+(y if i % 2 else x):.1f} '
    return re.sub(r'-?\d+\.?\d*', g, d)
def persona(col, cabeza, trazos, w=6): return [('g', [t(d, col, w) for d in trazos] + [f(circ(*cabeza, 5.2), col)])]
def cruz(x, y, r, col=VERDE): e = r*.36; return f(f'M{x-e} {y-r}L{x+e} {y-r}L{x+e} {y-e}L{x+r} {y-e}L{x+r} {y+e}L{x+e} {y+e}L{x+e} {y+r}L{x-e} {y+r}L{x-e} {y+e}L{x-r} {y+e}L{x-r} {y-e}L{x-e} {y-e}Z', col, 2)
RAYO = 'M4 -14L-9 3L-1 3L-4 14L9 -4L1 -4Z'
def golpe(x, y, r, n=8, col=OCRE):
    P = [(x+(r if i % 2 == 0 else r*.45)*math.cos(math.pi*i/n), y+(r if i % 2 == 0 else r*.45)*math.sin(math.pi*i/n)) for i in range(2*n)]
    return f('M'+'L'.join(f'{p:.1f} {q:.1f}' for p, q in P)+'Z', col)
def pata(x, y, k, col): return [('g', [f(mover(circ(*c), x, y, k), col, 2.4) for c in ((0, 3.4, 5, 4), (-6, -2, 2.1, 2.8), (-2.2, -5.4, 2.1, 2.8), (2.2, -5.4, 2.1, 2.8), (6, -2, 2.1, 2.8))])]
def perro(x, y, k, c, s):  # cabeza de frente, orejas paradas
    m = lambda d, e=False: mover(d, x, y, k, e)
    return [f(m('M-13 -19L-2 -10L-11 0Z'), s), f(m('M13 -19L2 -10L11 0Z'), s), f(m('M-11 -14L-5 -10L-9 -5Z'), O, 0), f(m('M11 -14L5 -10L9 -5Z'), O, 0), f(m('M-11 -8C-5 -14 5 -14 11 -8C13 0 10 6 6 13C3 16 -3 16 -6 13C-10 6 -13 0 -11 -8Z'), c),
            f(m('M-4.5 3C-2 1 2 1 4.5 3C5 9 3 13 0 13C-3 13 -5 9 -4.5 3Z'), PAPEL, 0), f(m(circ(0, 5, 2.8, 2)), O, 0), f(m(circ(-5.4, -2.6, 1.7)), O, 0), f(m(circ(5.4, -2.6, 1.7)), O, 0)]
def parlante(x, y, w, h, c, s): # caja con dos conos
    q = min(w*.34, h*.27)
    return [f(caja(x, y, w, h), FIERRO), f(circ(x+w/2, y+h-q-3, q), c, 2.4), f(circ(x+w/2, y+h-q-3, q*.42), O, 0), f(circ(x+w/2, y+q*.75+2, q*.52), c, 2.4)]

def iconos(v, c, s):
    if v == 'atleta': return {
        'tactica': [t('M4 25L15 25M3 34L12 34M5 43L11 43', SOMBRA, 2.6, 2), golpe(50, 29, 13)] + persona(c, (33, 15), ['M29 24L21 40', 'M30 26L43 30L38 36', 'M28 26L17 25L12 33', 'M21 40L32 45L30 57', 'M21 40L14 49L5 50'], 6.5),
        'comodidad': [t('M3 13L61 27', SOMBRA, 2.8, 2.6)] + persona(c, (26, 33), ['M32 22L33 37', 'M33 37L28 47', 'M28 47L38 51L36 59', 'M28 47L17 49L11 56'], 6) + [f(circ(32, 20, 6.5), OCRE), f(circ(32, 20, 2), O, 0), t('M46 36L56 38M44 43L52 45', SOMBRA, 2.4, 2)],
        'definitiva': [t('M32 7L32 25', PAPEL, 5), f('M29 22C20 14 8 26 8 44C8 55 13 56 19 54C27 51 29 46 29 38Z', c), f('M35 22C44 14 56 26 56 44C56 55 51 56 45 54C37 51 35 46 35 38Z', c), f('M24 45C22 49 18 51 13 51C18 55 28 51 28 40Z', s, 0), f('M50 45C49 49 47 51 43 51C50 54 54 50 53 41Z', s, 0), f(mover(RAYO, 32, 38, 1.15), OCRE)],
        'extra': [t('M34 9C46 12 53 20 54 31', PAPEL, 3, 2.4), f('M47 30L61 30L54 41Z', PAPEL, 2.4), t('M38 20L44 12M46 24L54 17', SOMBRA, 2.4, 2)] + persona(c, (17, 17), ['M20 26L29 42', 'M20 28L31 25L37 31', 'M18 28L9 34L13 42', 'M29 42L42 44L46 56', 'M29 42L20 49L10 56'], 6.5)}
    if v == 'ingeniero': return {
        'tactica': [t('M28 36L15 57M28 36L41 57M28 36L28 55', ACERO, 4.4), f(caja(14, 20, 26, 17), c), f('M14 31L40 31L40 37L14 37Z', s, 0), f(caja(40, 24, 9, 6), ACERO), f(caja(20, 11, 11, 9), FIERRO), t('M53 27L62 27', PAPEL, 2.6, 2.4), t('M52 17L60 13M52 37L60 41', OCRE, 2.6, 2.4)],
        'comodidad': [f('M20 20L42 14L42 24L46 54L24 60L20 34Z', c), f('M24 50L45 44L46 54L24 60Z', s, 0), t('M25 31L39 27M26 38L40 34', O, 2, 0), f('M22 19L22 12L37 6L42 8L42 14Z', PAPEL), t('M22 13L36 8', OCRE, 2.4, 0), t('M8 46C3 32 7 18 14 11', PAPEL, 3.2, 2.4), f('M8 5L20 6L15 17Z', PAPEL, 2.4), t('M50 20L57 16M52 30L60 30M51 39L58 43', OCRE, 2.6, 2.4)],
        'definitiva': [('g', [t(circ(32, 48, 27, 10), c, 3.2), t(circ(32, 48, 15, 5), s, 2.6)]), f('M35 3L17 29L28 29L23 49L47 23L35 23L43 3Z', PAPEL), t('M12 26L7 33L13 35L8 42', OCRE, 2.6, 2.4), t('M52 24L58 30L52 34L58 41', OCRE, 2.6, 2.4)],
        'extra': [t('M14 4L14 60M50 4L50 60', s, 4.4, 2.6), f('M8 8L56 8L54 23L10 23Z', ACERO), f('M10 26L54 26L52 40L12 40Z', c), f('M12 43L52 43L48 57L16 57Z', ACERO), f('M10 18L54.5 18L54 23L10 23ZM11.4 35.5L52.6 35.5L52 40L12 40ZM14.6 52.5L49.4 52.5L48 57L16 57Z', FIERRO, 0)] + [f(circ(x, y, 1.9), O, 0) for x, y in ((14, 13), (50, 13), (16, 31), (48, 31), (18, 48), (46, 48))] + [t('M27 11L33 16L30 21', O, 2, 0)]}
    if v == 'medica': return {
        'tactica': [f('M55 4L60 9L49 20L44 15Z', c), f('M46 8L56 18L52 22L42 12Z', s, 2.4), f('M41 15L49 23L27 45L19 37Z', PAPEL), f('M33 23L41 31L27 45L19 37Z', c, 0), t('M23 41L6 58', ACERO, 2.6, 2.6), cruz(49, 47, 10.5)],
        'comodidad': [f(caja(17, 26, 30, 31), PAPEL), f(caja(40, 27.5, 5.5, 28), SOMBRA, 0), t('M21 33L43 33M21 38L43 38', FIERRO, 2, 0), f(caja(21, 18, 22, 8), FIERRO), cruz(32, 48, 6.5), t('M23 13C18 9 28 7 23 2M32 13C27 9 37 7 32 2M41 13C36 9 46 7 41 2', c, 2.8, 2.4), t('M4 37L13 37M4 46L13 46', SOMBRA, 2.6, 2), f('M9 33L15 37L9 41Z', SOMBRA, 2), t('M51 37L60 37M51 46L60 46', c, 2.6, 2)],
        'definitiva': [f('M32 56C8 39 5 30 5 22C5 8 24 5 32 18C40 5 59 8 59 22C59 30 56 39 32 56Z', c), f('M56 25C54 33 47 40 32 52C50 43 59 33 56 25Z', s, 0), t('M5 32L20 32L25 22L32 42L38 27L41 32L59 32', PAPEL, 3.6)],
        'extra': [t('M3 22L16 22M2 32L12 32M4 42L14 42', SOMBRA, 2.8, 2)] + persona(c, (39, 14), ['M35 23L27 39', 'M36 25L48 31L55 25', 'M34 25L23 25L18 33', 'M27 39L38 45L36 58', 'M27 39L20 49L9 50'], 6.5) + [cruz(52, 47, 9.5)]}
    if v == 'veterinario': return {
        'tactica': perro(23, 40, 1.22, c, c) + [('g', [t(circ(50, 14, 8), OCRE, 3), t('M50 2L50 9M50 19L50 26M38 14L45 14M55 14L62 14', OCRE, 3)])],
        'comodidad': pata(14, 51, 1.05, c) + pata(27, 35, 1.05, c) + pata(15, 19, .95, s) + [f(caja(38, 12, 21, 15), OCRE), f('M38 12L42 5L55 5L59 12Z', '#b08a28'), f(caja(46, 15, 5, 5), O, 0), t('M40 43L47 35', PAPEL, 3), f('M51 31L49 40L42 34Z', PAPEL, 2)],
        'definitiva': perro(12, 22, .74, s, s) + perro(52, 22, .74, s, s) + perro(32, 40, 1.2, c, c),
        'extra': perro(24, 24, 1.05, c, c) + [t('M6 55L38 55', PAPEL, 7), f(circ(48, 53, 6), PAPEL), f('M47 6L60 21L52 21L52 38L42 38L42 21L34 21Z', OCRE)]}
    if v == 'grafitera': return {
        'tactica': [f('M30 5C34 14 39 8 41 16C50 10 53 15 48 23C61 22 62 30 52 33C62 40 55 47 47 43C48 56 40 58 36 49C32 61 22 60 24 48C13 54 6 47 16 39C2 38 3 29 14 28C5 19 12 12 22 19C21 9 26 3 30 5Z', c), f(circ(55, 10, 3.4), c, 2.4), f(circ(8, 55, 3), c, 2.4), f(circ(32, 33, 13.5), PAPEL), f('M20 38C26 44 38 44 44 38C42 45 37 46.5 32 46.5C27 46.5 22 45 20 38Z', SOMBRA, 0), t('M25 28L30 33M30 28L25 33M35 28L40 33M40 28L35 33', O, 2.8, 0)],
        'comodidad': [f('M4 32L26 10L26 22L42 22L42 42L26 42L26 54Z', c), f('M26 42L42 42L42 36L12 36Z', s, 0), t('M31 44L31 52M37 44L37 49', c, 3, 2.4), f(caja(48, 30, 12, 27), PAPEL), f(caja(48, 39, 12, 9), c, 0), f(caja(50, 23, 8, 7), ACERO), t('M47 22L45 17M51 17L51 12M56 18L59 13', SOMBRA, 2.2, 2)],
        'definitiva': [f(caja(4, 8, 56, 42), '#2b3f55'), f(circ(43, 22, 8.5), OCRE, 0), f('M5.5 48.5L5.5 37L17 22L26 34L33 26L46 41L52 36L58.5 43L58.5 48.5Z', c, 0), f('M5.5 48.5L5.5 43L20 38L32 44L46 41L58.5 47L58.5 48.5Z', s, 0), t(caja(4, 8, 56, 42), PAPEL, 2.6, 2.6), t('M14 52L14 58M30 52L30 56M48 52L48 60', c, 2.8, 2.2)],
        'extra': [t('M4 14L60 14M4 30L60 30M4 46L60 46M20 14L20 30M44 14L44 30M32 30L32 46M12 30L12 46M52 30L52 46', FIERRO, 2.4, 0), f('M32 5C41 5 45 11 44 19C43 25 40 28 40 31C52 34 56 42 56 59L8 59C8 42 12 34 24 31C24 28 21 25 20 19C19 11 23 5 32 5Z', c), f('M32 5C41 5 45 11 44 19C43 25 40 28 40 31C52 34 56 42 56 59L40 59C42 46 38 38 33 34C37 27 36 12 32 5Z', s, 0), f('M20 20C24 15 30 19 28 24C26 28 22 26 20 20Z', '#3aa6a0', 0), f('M13 44C20 38 28 43 25 50C22 55 14 54 13 44Z', '#3aa6a0', 0), f('M37 40C43 37 49 42 47 48C44 52 38 49 37 40Z', OCRE, 0), f('M34 12C38 10 41 13 40 17C37 19 34 17 34 12Z', OCRE, 0)]}
    return {
        'tactica': [f('M4 24L13 24L27 11L27 53L13 40L4 40Z', c), f('M4 34L13 34L27 46L27 53L13 40L4 40Z', s, 0)] + [t(arco(24, 32, r, -a, a), col, 4.4) for r, a, col in ((13, 36, PAPEL), (23, 40, c), (33, 42, s))],
        'comodidad': parlante(21, 14, 22, 42, c, s) + [t(arco(24, 30, 15, 145, 215), PAPEL, 2.8, 2.4), t(arco(40, 30, 15, -35, 35), PAPEL, 2.8, 2.4), f('M2 44L10 49L2 54Z', OCRE, 2.4), f('M62 44L54 49L62 54Z', OCRE, 2.4), f('M27 1L37 1L32 8Z', OCRE, 2.4)],
        'definitiva': [t(f'M{32+20*math.cos(a):.1f} {24+20*math.sin(a):.1f}L{32+28*math.cos(a):.1f} {24+28*math.sin(a):.1f}', OCRE, 3, 2.4) for a in (math.radians(g) for g in (-170, -135, -45, -10, 25, 155))] + [f('M25 33L39 33L36 60L28 60Z', FIERRO), f(circ(32, 21, 13.5), PAPEL), t('M22 15L42 27M28 9L45 20M19 22L36 32M42 15L22 27M36 9L19 20M45 22L28 32', SOMBRA, 1.6, 0), f(caja(22, 31, 20, 6.5), c)],
        'extra': [f(circ(24, 38, 19, 17), c), f('M5 38C5 58 43 58 43 38C43 50 5 50 5 38Z', s, 0), f(circ(24, 32, 18, 11), PAPEL), t('M14 14L28 31M37 11L27 30', '#b08a28', 3.6), f(circ(28, 31, 3), OCRE, 2), f('M44 20L53 20L62 32L53 44L44 44L52 32Z', OCRE)]}

def svg(v, L):
    c, s = VOC[v]
    def una(e, capa=None):
        if e[0] == 'g': return ''.join(una(q, 0) for q in e[1]) + ''.join(una(q, 1) for q in e[1])  # primero todos los contornos: se lee como una pieza
        _, d, col, *r = e; d = re.sub(r'\s+(?=[A-Z]|$)', '', d)
        if e[0] == 'f':
            w = r[0]; borde = f'<path d="{d}" fill="{O}" stroke="{O}" stroke-width="{2*w:g}"/>' if w else ''
            return (borde if capa != 1 else '') + (f'<path d="{d}" fill="{col}"/>' if capa != 0 else '')
        w, b = r; return (f'<path d="{d}" fill="none" stroke="{O}" stroke-width="{w+2*b:g}"/>' if b and capa != 1 else '') + (f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w:g}"/>' if capa != 0 else '')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="a" cx=".35" cy=".2" r="1"><stop stop-color="{s}"/><stop offset="1" stop-color="#1b1d19"/></radialGradient></defs>'
            f'<path fill="url(#a)" d="M0 0h64v64H0z"/><g transform="translate(5.1 5.1) scale(.84)" stroke-linejoin="round" stroke-linecap="round">{"".join(una(e) for e in L)}</g><path fill="#fff" opacity=".07" d="M0 0h64L0 40z"/></svg>\n')

def puntos(d):
    L, act = [], None
    for k, n in re.findall(r'([MLCZ])([^MLCZ]*)', d):
        v = [float(q) for q in re.findall(r'-?\d+\.?\d*', n)]
        if k == 'M': act = [(v[0], v[1])]; L.append(act)
        elif k == 'Z': act.append(act[0])
        elif k == 'L': act += list(zip(v[::2], v[1::2]))
        else:
            x0, y0 = act[-1]; a, b, c, e, x, y = v
            act += [((1-u)**3*x0+3*u*(1-u)**2*a+3*u*u*(1-u)*c+u**3*x, (1-u)**3*y0+3*u*(1-u)**2*b+3*u*u*(1-u)*e+u**3*y) for u in (i/10 for i in range(1, 11))]
    return L
def hoja(T, sal):
    from PIL import Image, ImageDraw
    K = 8; H = Image.new('RGB', (6*170, 4*230), '#232725')
    for i, (v, I) in enumerate(T.items()):
        for j, L in enumerate(I.values()):
            s = VOC[v][1]; im = Image.new('RGB', (64*K, 64*K), tuple(int(int(s[q:q+2], 16)*.62+10) for q in (1, 3, 5))); g = ImageDraw.Draw(im); P = lambda l: [((x*.84+5.1)*K, (y*.84+5.1)*K) for x, y in l]
            def trazo(l, w, col):
                l = P(l); w = w*.84*K; g.line(l, fill=col, width=round(w))
                for x, y in l: g.ellipse((x-w/2, y-w/2, x+w/2, y+w/2), fill=col)
            def una(e, capa=None):
                if e[0] == 'g':
                    for q in (0, 1): [una(z, q) for z in e[1]]
                    return
                for q in (0, 1):
                    if capa is not None and q != capa: continue
                    for l in puntos(e[1]):
                        if e[0] == 't':
                            if q or e[4]: trazo(l, e[3]+(0 if q else 2*e[4]), e[2] if q else O)
                        elif q: g.polygon(P(l), fill=e[2])
                        elif e[3]: trazo(l, 2*e[3], O)
            for e in L: una(e)
            H.paste(im.resize((150, 150), 1), (i*170+10, j*230+10)); H.paste(im.resize((40, 40), 1), (i*170+65, j*230+170))
    H.save(sal)

if __name__ == '__main__':
    T = {v: iconos(v, *c) for v, c in VOC.items()}; D = os.path.join(os.path.dirname(__file__), '..', '..', 'img', 'habilidades'); os.makedirs(D, exist_ok=True)
    for v, I in T.items():
        for k, L in I.items(): open(os.path.join(D, f'{v}-{k}.svg'), 'w', encoding='utf-8', newline='\n').write(svg(v, L))
    if len(sys.argv) > 1: hoja(T, sys.argv[1])
