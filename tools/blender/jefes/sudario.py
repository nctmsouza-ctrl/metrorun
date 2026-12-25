# EL SUDARIO, lo duro: las diez máscaras antigás del racimo, con sus filtros, y las mangueras que cuelgan como trenzas a los lados de la boca del pecho.
# La carne, las costillas y el plástico están en t_sudario_carne (tools/blender/jefes/sudario-carne/LEEME.md). Se agranda 5 veces; los huesos son los mismos de SUD_HUESOS (js/juego/jefe-sudario-vista.js).
# Cada máscara es una pieza suelta: sudReparte (en ese archivo) le da hueso propio por tamaño y lugar.
# blender -b -P tools/blender/jefes/sudario.py -- [foto.png]   y después: node tools/blender/jefes/limpiar.js modelos/trajes/t_sudario.glb && npm run trajes t_sudario     (TEX=256: prueba rápida)
import sys, os
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, "..", "pesadillas"))
import comun
from vestir import *
from piezas import _lim, cuelga, r_cadena
L.MATS.update({"mojada": (0.46, 0.0), "lamina": (0.27, 0.12), "hule": (0.44, 0.225), "vidrio": (0.08, 0.225), "filtro": (0.4, 0.225), "hueso": (0.55, 0.225), "aro": (0.4, 0.7), "pintura": (0.42, 0.225), "fierro": (0.66, 0.6)}); L.BRILLO["vidrio"] = 0.45   # lamina: la marca de metal 0.12 le dice a jefes-piel.js que es plástico
HU = {"hips": (None, (0, -0.02, 0.98)), "spine": ("hips", (0, 0.0, 1.18)), "chest": ("spine", (0, 0.07, 1.46)), "neck": ("chest", (0, 0.2, 1.70)), "head": ("neck", (0, 0.30, 1.80))}
for s, n in ((1, "R"), (-1, "L")):
    HU["th" + n] = ("hips", (s * 0.13, -0.02, 0.95)); HU["kn" + n] = ("th" + n, (s * 0.17, 0.14, 0.52)); HU["an" + n] = ("kn" + n, (s * 0.16, -0.06, 0.12)); HU["to" + n] = ("an" + n, (s * 0.16, 0.06, 0.03))
    HU["sh" + n] = ("chest", (s * 0.25, 0.06, 1.60)); HU["el" + n] = ("sh" + n, (s * 0.43, 0.12, 1.14)); HU["wr" + n] = ("el" + n, (s * 0.50, 0.22, 0.62))
    HU["bs" + n] = ("chest", (s * 0.11, 0.17, 1.40)); HU["be" + n] = ("bs" + n, (s * 0.2, 0.25, 1.24)); HU["bw" + n] = ("be" + n, (s * 0.24, 0.2, 1.1))
PU = {"head": (0, 0.36, 1.9), "toR": (0.16, 0.18, 0.02), "toL": (-0.16, 0.18, 0.02), "wrR": (0.54, 0.34, 0.1), "wrL": (-0.54, 0.34, 0.1), "bwR": (0.26, 0.16, 1.02), "bwL": (-0.26, 0.16, 1.02)}
PIEL = dict(a="#b4b19b", b="#857f6e", frio="#5d6868", rojo="#6e4a48", mancha="#43394a", sucio=0.35)
EX = {"cuelgan": [], "jefe": "sudario"}
CAB = V((0, 0.34, 1.86)); MIRA = [(0.0, 0.25), (0.6, 0.15), (-0.6, 0.15), (1.2, 0.05), (-1.2, 0.05), (0.35, -0.25), (-0.35, -0.25), (0.0, 0.62), (0.9, -0.35), (-0.9, -0.35)]   # como SUD_CARA
t3 = lambda q: tuple(float(c) for c in q)


def fierro_ox(p, n): return mezcla(mezcla("#5f5a52", "#34302c", 0.5 + 0.5 * nz(p * 20)), "#74401f", 0.9 * ss(-0.05, 0.25, nz(p * 14 + V((2, 1, 5)))))


def mascaras():
    for k, (yaw, pit) in enumerate(MIRA):
        d = V((math.sin(yaw) * math.cos(pit), math.cos(yaw) * math.cos(pit), math.sin(pit))); u = (V((0, 0, 1)) - d * d.z).normalized(); gi = 0.35 * nz(V((k * 2.3, 1.5, 0.2))); la = d.cross(u); u, la = u * math.cos(gi) + la * math.sin(gi), la * math.cos(gi) - u * math.sin(gi)
        M = Matrix((la, d, u)).transposed(); M = M if M.determinant() > 0 else Matrix((-la, d, u)).transposed(); c = CAB + d * 0.128; W = lambda x, y, z: t3(c + M @ V((x, y, z))); E = M.to_euler(); col = ("#d2cbb8", "#a9aa9b", "#ddd6c2", "#96958f", "#bfb8a6")[k % 5]; e_ = 0.94 + 0.1 * nz(V((k, 7.7, 1.1)))
        f = F(16); f.esf(W(0, -0.012, 0.004), (0.05 * e_, 0.036, 0.06 * e_), E); f.esf(W(0, 0.008, -0.026), (0.034, 0.032, 0.03), E); f.tubo([W(0, 0.01, -0.026), W(0, 0.045, -0.034)], [0.026, 0.021])   # cara de goma y boquilla
        for s in (1, -1): f.toro(W(s * 0.0245, 0.019, 0.016), 0.0185, 0.0062, (M @ Matrix.Rotation(R_(90), 3, "X") @ Matrix.Rotation(R_(s * 16), 3, "Y")).to_euler(), (1, 1, 1), n=24, m=10); f.tubo([W(s * 0.03, 0.012, -0.03), W(s * 0.048, 0.0, -0.034)], [0.014, 0.012])
        f.tubo([W(0, 0.024, 0.06), W(0, 0.027, 0.03), W(0, 0.034, 0.0)], [0.005, 0.0055, 0.007])
        bm = funde(f, 0.0026, 3); Q, N = datos(bm); q = (Q - np.array(c)) @ np.array(M); R = np.stack([np.hypot(np.abs(q[:, 0]) - 0.0245, q[:, 2] - 0.016)], 1)[:, 0]; oj = (R < 0.0145) * rampa(0.0, 0.012, q[:, 1])
        rib = np.sin(q[:, 2] * 620) * rampa(0.03, 0.04, np.abs(q[:, 0])); pon(bm, Q + N * (0.0011 * rib + 0.0005 * ruido(Q, 70) + 0.0004 * (cresta(Q, (60, 60, 90), (k, 1, 1)) - 0.3) - 0.006 * oj)[:, None]); C = np.tile(rgb(col), (len(Q), 1)); C = tinte(C, "#a39d8a", 0.28 * rampa(0.0, 0.4, ruido(Q, 30, (k, 0, 2)))); C = tinte(C, "#2a2622", 0.35 * rampa(0.0, 0.4, ruido(Q, 19, (k, 4, 2))))
        C = tinte(C, "#5b2a1c", 0.35 * rampa(0.2, 0.5, ruido(Q, (36, 36, 9), (k, 1, 7)))); C = tinte(C, "#080808", 0.95 * oj); parte("masc%d" % k, bm, 540, np.clip(C, 0, 1), r_fijo("head"), "hule", 1.6, rayo=0.01)
        for s in (1, -1):
            ce = V(W(s * 0.0245, 0.0165, 0.016)); pieza(F(10).esf(t3(ce), (0.0165, 0.0095, 0.0165), E), lambda p, n, k=k, ce=ce: mezcla(mezcla("#d3e070", "#4d5c26", ss(0.002, 0.0155, (p - ce).length)), "#17180f", 0.5 * ss(0.12, 0.35, nz(p * 26 + V((1, k, 0))))), "head", "vidrio", liso=True, prio=1.2)   # la luz nace al centro del ojo y se apaga hacia el aro
            aro(0.0172, 0.0032, W(s * 0.0245, 0.0215, 0.016), lambda p, n: mezcla("#8d8a7e", "#4a2c1a", ss(0.0, 0.35, nz(p * 60))), "head", rot=(M @ Matrix.Rotation(R_(90), 3, "X") @ Matrix.Rotation(R_(s * 16), 3, "Y")).to_euler(), mat="aro", n=14, m=3)
        a, b = V(W(0, 0.036, -0.032)), V(W(0, 0.084, -0.046)); ej = (b - a).normalized(); Rq = ej.to_track_quat("Z", "Y").to_euler(); fc = ("#8d8a72", "#77796c", "#8f8d80")[k % 3]
        L.rigido("filtro", F(18).torno([(0, 0), (0.021, 0), (0.0225, 0.004), (0.0225, 0.01), (0.027, 0.012), (0.0285, 0.016), (0.0275, 0.02), (0.0285, 0.024), (0.0275, 0.028), (0.0285, 0.032), (0.0275, 0.038), (0.025, 0.042), (0.021, 0.042), (0.02, 0.038), (0, 0.038)], c=t3(a), n=18, rot=Rq),
                 lambda p, n, fc=fc, ej=ej: mezcla(mezcla(fc, "#2c2a22", ss(-0.1, 0.4, nz(p * 35))), "#6b3a1e", 0.45 * ss(0.1, 0.3, nz(p * 28 + V((4, 1, 2))))) if n.dot(ej) < 0.8 else (0.02, 0.02, 0.02), r_fijo("head"), tris=150, mat="filtro")
        if k in (1, 2, 5, 6, 8, 9):   # mangueras que cuelgan como trenzas
            o = V(W(0, 0.074, -0.046)); sg = 1 if k in (1, 5, 8) else -1; xf = {1: 0.215, 2: 0.2, 5: 0.165, 6: 0.18, 8: 0.255, 9: 0.27}[k]; la_ = {1: 0.36, 2: 0.48, 5: 0.52, 6: 0.38, 8: 0.42, 9: 0.55}[k]; P = [o, o + V((sg * 0.03, 0.035, -0.02)), V((sg * (xf * 0.93), o.y + 0.02, o.z - 0.15)), V((sg * xf, o.y - 0.03, o.z - la_ * 0.62)), V((sg * (xf * 0.97), o.y - 0.045, o.z - la_))]; Q_ = [V(q) for q in curva([t3(p) for p in P], 6)]; n = 5; ld = len(Q_) - 1; Pn = [Q_[round(i * ld / n)] for i in range(n + 1)]
            hs = cuelga("pelo%d" % k, "head", [t3(p) for p in Pn], rig=0.12, am=0.85, g=0.8, tope=2.2); tubo([t3(p) for p in P], 0.0088 if k < 5 else 0.0070, lambda p, n: mezcla(mezcla(mezcla("#3a3b38", "#191919", 0.5 + 0.8 * nz(p * 16)), "#080808", 0.8 * ss(0.2, 0.8, math.sin(p.z * 420))), "#75643f", 0.5 * ss(0.15, 0.4, nz(p * 23 + V((3, 3, 1))))), None, mat="hule", n=5, lados=7, regla=r_cadena(hs, Pn))


def arma():
    EX["cuelgan"] = comun.e.cuelgan; mascaras()
    for p in L.PARTES: print("%-12s %5d" % (p.nombre, sum(len(q.verts) - 2 for q in p.bm.faces)))


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    comun.hacer("sudario", arma, tex=2048, huesos=HU, punta=PU, foto=a[0] if a else None, sal=os.environ.get("SAL") or os.path.join(AQUI, "..", "..", "..", "modelos", "trajes", "t_sudario.glb"), extras=EX)
