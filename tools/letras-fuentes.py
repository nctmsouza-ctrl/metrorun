"""Saca el contorno de las letras de fuentes libres y lo deja en js/mundo/letras-formas.js, para los letreros de los locales.
Uso: python3 -I tools/letras-fuentes.py <carpeta con los .woff2 de @fontsource, uno por fuente>
Cada letra: ancho y contornos (afuera en contra del reloj, hoyos a favor), en 1/400 de la altura de la mayúscula. Necesita fonttools y brotli."""
import glob, math, os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
MAY = "ABCDEFGHIJLMNOPQRSTUVYZ"
MIN = "abcdefghijlmnopqrstuvyz"
FUENTES = [("anton", MAY), ("archivo-black", MAY), ("alfa-slab-one", MAY), ("lobster", MAY + MIN), ("bebas-neue", MAY), ("righteous", MAY), ("permanent-marker", MAY), ("fjalla-one", MAY)]
D36 = "0123456789abcdefghijklmnopqrstuvwxyz"
def b36(n):
    n = max(0, min(1295, int(round(n)) + 200))
    return D36[n // 36] + D36[n % 36]
def curva(p, q, r, tol):
    "puntos de una curva cuadrática, los justos para que no se note el quiebre"
    d = math.hypot(p[0] - 2 * q[0] + r[0], p[1] - 2 * q[1] + r[1]) / 4
    n = max(1, math.ceil(math.sqrt(d / tol)))
    return [((1-t)**2*p[0]+2*(1-t)*t*q[0]+t*t*r[0], (1-t)**2*p[1]+2*(1-t)*t*q[1]+t*t*r[1]) for t in ((i+1)/n for i in range(n))]
def cubica(p, a, b, r, tol):
    d = max(math.hypot(p[0]-2*a[0]+b[0], p[1]-2*a[1]+b[1]), math.hypot(a[0]-2*b[0]+r[0], a[1]-2*b[1]+r[1])) * 0.75
    n = max(1, math.ceil(math.sqrt(d / tol)))
    return [tuple((1-t)**3*p[k]+3*(1-t)**2*t*a[k]+3*(1-t)*t*t*b[k]+t**3*r[k] for k in (0, 1)) for t in ((i+1)/n for i in range(n))]
def limpia(P, tol):
    "quita los puntos que casi están en la línea de sus vecinos (Douglas-Peucker sobre el contorno cerrado)"
    if P[0] == P[-1]: P = P[:-1]
    def dp(L):
        if len(L) < 3: return L
        (x0, y0), (x1, y1) = L[0], L[-1]; l = math.hypot(x1-x0, y1-y0) or 1e-9; m, j = 0, 0
        for i in range(1, len(L)-1):
            d = abs((x1-x0)*(y0-L[i][1])-(x0-L[i][0])*(y1-y0))/l if l > 1e-6 else math.hypot(L[i][0]-x0, L[i][1]-y0)
            if d > m: m, j = d, i
        return dp(L[:j+1])[:-1] + dp(L[j:]) if m > tol else [L[0], L[-1]]
    k = max(range(len(P)), key=lambda i: math.hypot(P[i][0]-P[0][0], P[i][1]-P[0][1]))
    return dp(P[:k+1])[:-1] + dp(P[k:] + [P[0]])[:-1]
area = lambda P: sum(P[i][0]*P[(i+1) % len(P)][1]-P[(i+1) % len(P)][0]*P[i][1] for i in range(len(P)))/2
def dentro(p, P):
    r = False
    for i in range(len(P)):
        a, b = P[i], P[i-1]
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]: r = not r
    return r
def letra(gs, nombre, k):
    pen = DecomposingRecordingPen(gs); gs[nombre].draw(pen); C, P, tol = [], [], 2.2 / k
    for op, a in pen.value:
        if op == "moveTo": P = [a[0]]
        elif op == "lineTo": P.append(a[0])
        elif op == "qCurveTo":
            q = list(a)
            for i in range(len(q)-1):
                r = q[i+1] if i == len(q)-2 else ((q[i][0]+q[i+1][0])/2, (q[i][1]+q[i+1][1])/2); P += curva(P[-1], q[i], r, tol)
        elif op == "curveTo": P += cubica(P[-1], a[0], a[1], a[2], tol)
        elif op in ("closePath", "endPath") and len(P) > 2:
            L = limpia([(x*k, y*k) for x, y in P], 1.8)
            if len(L) > 2 and abs(area(L)) > 90: C.append(L)
    out = []
    for i, L in enumerate(C):
        hoyo = sum(dentro(L[0], M) for j, M in enumerate(C) if j != i) % 2
        out.append((hoyo, L if (area(L) > 0) != bool(hoyo) else L[::-1]))
    # cada hoyo va detrás de su contorno
    fin = []
    for h, L in out:
        if not h: fin.append("+" + "".join(b36(x)+b36(y) for x, y in L)); fin += ["-" + "".join(b36(x)+b36(y) for x, y in M) for g, M in out if g and dentro(M[0], L)]
    return b36(gs[nombre].width*k) + "".join(fin), sum(len(L) for _, L in out)
def main(car):
    o = ['/* Metrorunners · js/mundo/letras-formas.js — GENERADO por tools/letras-fuentes.py. No editar a mano.\n   Contornos de letras de fuentes libres: Anton, Archivo Black, Alfa Slab One, Lobster, Bebas Neue, Righteous y Fjalla One (OFL 1.1), Permanent Marker (Apache 2.0). Los usa letrasPone (letreros.js). */', '"use strict";', 'const LETF={};']
    for f, chars in FUENTES:
        t = TTFont(glob.glob(os.path.join(car, f"*{f}*", "package", "files", f"{f}-latin-400-normal.woff2"))[0]); gs, cm = t.getGlyphSet(), t.getBestCmap()
        from fontTools.pens.boundsPen import BoundsPen
        b = BoundsPen(gs); gs[cm[ord("H")]].draw(b); k = 400 / b.bounds[3]; tot = 0; L = []
        for c in chars: s, n = letra(gs, cm[ord(c)], k); tot += n; L.append(c + s)
        o.append(f'LETF["{f}"]=['); lin = ""
        for s in L:
            if len(lin) + len(s) > 1700: o.append(lin); lin = ""
            lin += f'"{s}",'
        o.append(lin + "];"); print(f, "puntos por letra", round(tot/len(chars), 1))
    open("js/mundo/letras-formas.js", "w").write("\n".join(o) + "\n"); print(os.path.getsize("js/mundo/letras-formas.js"))
main(sys.argv[1])
