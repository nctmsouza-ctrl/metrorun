# EL SUDARIO — un gigante encorvado que se puso encima el plástico de la cuarentena: cuerpo de enfermo estirado, costillar abierto como boca
# y, donde iría la cara, las máscaras antigás de los que se tragó, todavía mirando. Dos bracitos sujetan el sudario desde adentro.
# Se agranda 5 veces. Los huesos son los mismos de SUD_HUESOS en js/juego/jefe-sudario-vista.js: las poses no cambian.
# Cada máscara y cada diente es una pieza suelta: sudReparte (en ese archivo) les da hueso propio por tamaño y lugar.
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


def cuerpo():
    """la malla humana estirada: hombros caídos, cintura de enfermo, brazos hasta el suelo con dedos de araña y el pecho abierto"""
    art = {"pelvis": (0, -0.05, 0.97), "spine-3": (0, -0.05, 1.08), "spine-2": (0, -0.03, 1.22), "spine-1": (0, 0.03, 1.41), "neck": (0, 0.13, 1.62), "head": (0, 0.27, 1.77)}; HD = {}
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        HD[l] = V((s * 0.07, 0.22, -1)).normalized()
        art.update({l + "-shoulder": (s * 0.245, 0.05, 1.585), l + "-elbow": HU["el" + n][1], l + "-hand": HU["wr" + n][1], l + "-hand-dir": t3(HD[l]), l + "-hand-dorso": (s * 0.75, 0.6, 0.1), l + "-mano": 1.65, l + "-upper-leg": (s * 0.12, -0.03, 0.92), l + "-knee": HU["kn" + n][1], l + "-ankle": HU["an" + n][1], l + "-pie": (s * 0.15, 1, 0)})
    P, J = postura("m", art, {"l": (0.16, 0.08), "r": (0.16, 0.08)}, grueso=0.86, brazo=0.92, nudo=0.035); Z = J["zona"]; P = P.copy(); t = Z == "t"
    P[:, 0] *= 1 - 0.26 * np.exp(-((P[:, 2] - 1.16) / 0.1) ** 2) * t
    for l in "lr":   # los dedos, casi el doble de largos
        d = np.array(HD[l]); o = np.array(J[l + "-hand"]); m = np.isin(Z, [l + "d%d" % k for k in range(1, 6)] + [l + "m"]); u = (P - o) @ d; P += (np.maximum(0, u - 0.125) * 0.95 * m)[:, None] * d
    L_ = {"l": "L", "r": "R"}; pa = {"s": ["sh"], "e": ["el"], "m": ["wr"], "d": ["wr"], "u": ["th"], "k": ["kn", "an", "to"]}
    p0 = r_zonas(P, Z, lambda z: ["hips", "spine", "chest", "neck"] if z == "t" else [b + L_[z[0]] for b in pa[z[1]]], 0.05, funde=12)
    f = F(16); f.tubo([(0, 0.07, 1.58), (0, 0.16, 1.67), (0, 0.25, 1.76), (0, 0.32, 1.83)], [0.085, 0.066, 0.058, 0.07])   # cuello largo, echado adelante
    for k in range(6):
        a = k * 1.047 + 0.3; f.tubo([(0.066 * math.sin(a + i * 0.2) * g, 0.07 + 0.083 * i + 0.04 * math.cos(a) * g, 1.6 + 0.077 * i + 0.05 * math.cos(a) * -g) for i, g in enumerate((1.25, 1, 0.9, 1.0))], [0.022, 0.016, 0.014, 0.016])   # tendones
    f.esf(t3(CAB + V((0, -0.015, 0))), (0.105, 0.1, 0.105)); f.esf((0, -0.05, 1.5), (0.15, 0.1, 0.13))   # cráneo, detrás de las máscaras, y joroba
    for s in (1, -1):
        f.tubo([(s * 0.04, 0.1, 1.64), (s * 0.15, 0.04, 1.62), (s * 0.25, 0.05, 1.6)], [0.05, 0.042, 0.055]); f.tubo([(s * 0.05, 0.17, 1.56), (s * 0.15, 0.15, 1.575), (s * 0.25, 0.09, 1.6)], [0.017, 0.016, 0.024])   # trapecio y clavícula
    f.esf((0, 0.09, 1.42), (0.135, 0.09, 0.17)); br = lambda l: np.isin(Z, [l + q for q in "sem"] + [l + "d%d" % q for q in range(1, 6)]); vivo = T0[:, 2] < 0.665
    cu = r_auto(["chest", "neck", "head"], 0.05)
    def peso(p):
        k = ss(1.58, 1.68, p.z) * ss(0.2, 0.12, abs(p.x))
        if k <= 0: return p0(p)
        o = {b: w * (1 - k) for b, w in p0(p).items()}
        for b, w in cu(p).items(): o[b] = o.get(b, 0) + w * k
        return _lim({b: w for b, w in o.items() if w > 0.004})
    pellejo("cuerpo", P, vivo & ~br("l") & ~br("r"), f, 6600, solo(peso, ("hips", "spine", "chest", "neck", "head", "sh", "th", "kn", "an", "to")), 0.005)
    for s, l, n in ((-1, "l", "L"), (1, "r", "R")):
        f = F(16); f.esf((s * 0.255, 0.06, 1.575), (0.062, 0.062, 0.07)); sh, el, wr = (V(HU[b + n][1]) for b in ("sh", "el", "wr"))
        f.tubo([(s * 0.185, 0.04, 1.6), (s * 0.255, 0.058, 1.578), t3(sh.lerp(el, 0.2)), t3(sh.lerp(el, 0.42)), t3(sh.lerp(el, 0.62))], [0.05, 0.066, 0.058, 0.046, 0.036])   # deltoides: sin él la bola del hombro y el brazo eran dos trozos sueltos y al estirarse se veía el hueco
        for k in range(5): a = k * 1.257; o = V((math.cos(a), math.sin(a), 0)); f.tubo([t3(V((s * 0.215, 0.05, 1.6)) + o * 0.04), t3(sh.lerp(el, 0.16) + o * 0.05), t3(sh.lerp(el, 0.5) + o * 0.026)], [0.014, 0.02, 0.008])   # sus fibras
        for k in range(4): a = k * 1.57 + 0.4; o = V((math.cos(a), math.sin(a), 0)) * 0.027; f.tubo([t3(el + o * 1.2), t3(el.lerp(wr, 0.4) + o * 1.2), t3(wr + o * 0.8 + V((0, 0, 0.03)))], [0.011, 0.014, 0.008])
        pellejo("brazo" + n, P, br(l), f, 2300, solo(peso, ("sh" + n, "el" + n, "wr" + n)), 0.004)
        g = F(14); B = [V(HU[b + n][1]) for b in ("bs", "be", "bw")]; g.tubo([t3(B[0] - V((0, 0.05, -0.02))), t3(B[0]), t3(B[1]), t3(B[2])], [0.03, 0.027, 0.02, 0.0165]); g.esf(t3(B[1]), 0.023)   # bracitos, la mano cerrada sobre la tela
        comun.mano(g, B[2], (s * 0.45, -0.5, -0.75), (s * 0.5, 0.8, -0.1), -s, esc=0.85, dedos=1.35, cierra=0.45); bra = funde(g, 0.0034, 5); Q, N = datos(bra); d, ve, gr = piel_esculpe(Q * 1.6, N, 4.0 + s, venas=2.0, flaco=2.2); pon(bra, Q + N * (d / 1.6)[:, None])
        C = tinte(piel_color(Q * 1.3, N, 4.0, ve, gr, **PIEL), "#3f3547", 0.7 * rampa(1.14, 1.03, Q[:, 2])); parte("bracito" + n, bra, 900, np.clip(C, 0, 1), r_auto(["bs" + n, "be" + n, "bw" + n], 0.02), "mojada", 1.1, rayo=0.015)


def pellejo(nom, P, usa, f, tris, peso, vox):
    bm, _ = malla(P, QUADS, usa); bmesh.ops.holes_fill(bm, edges=[q for q in bm.edges if q.is_boundary], sides=0); bm = afina(bm, 1)
    me = bpy.data.meshes.new("u"); bm.to_mesh(me); f.bm.from_mesh(me); bpy.data.meshes.remove(me); bm = funde(f, vox, 4); tr = nom == "cuerpo"
    Q, N = datos(bm); S = Q * 1.7; d, ve, g = piel_esculpe(S, N, 3.0, venas=2.6, flaco=2.6); x, z = np.abs(Q[:, 0]), Q[:, 2]; fr = rampa(-0.1, 0.3, N[:, 1])
    to = tr * rampa(1.2, 1.26, z) * rampa(1.6, 1.54, z); cz = z - 0.35 * x * np.sign(N[:, 1]); cos = np.sin(cz * 2 * math.pi / 0.052); co = to * rampa(0.03, 0.07, x) * rampa(0.27, 0.2, x)   # costillas
    es = tr * np.exp(-(Q[:, 0] / 0.022) ** 2) * rampa(0.0, -0.5, N[:, 1]) * rampa(0.98, 1.05, z) * (0.4 + 0.6 * np.sin(z * 2 * math.pi / 0.056))   # espinazo
    an_ = 0.052 * np.clip(1 - ((z - 1.385) / 0.185) ** 2, 0, 1) ** 0.6 * (1 + 0.22 * ruido(Q, 22)); bo = tr * fr * (an_ > 0.004) * rampa(1.3, 0.75, x / np.maximum(an_, 0.004)); la = tr * fr * np.exp(-((x - an_ - 0.012) / 0.012) ** 2) * rampa(0.2, 0.12, np.abs(z - 1.385))   # la boca del pecho y sus labios
    fi = cresta(Q + 0.01 * ruido(Q, 9)[:, None], (34, 34, 7), (2, 2, 1), 2.0, 1.5) * (1 - to); d = d / 1.7 + 0.0085 * co * cos * (1 - bo) + 0.016 * es + 0.0028 * (fi - 0.3) + 0.011 * la - 0.004 * bo * ruido(Q, 30)
    Q2 = Q + N * d[:, None]; Q2[:, 1] -= 0.085 * bo; pon(bm, Q2)
    C = piel_color(Q * 1.1, N, 3.0, ve, g, **PIEL); C = tinte(C, "#4a4450", 0.6 * co * rampa(0.1, -0.8, cos)); C = tinte(C, "#cfcab4", 0.45 * np.maximum(co * rampa(0.2, 0.9, cos), 0.5 * rampa(0.6, 1, fi)))
    C = tinte(C, "#35303c", 0.8 * rampa(0.6, 0.1, z + 0.12 * ruido(Q, 6))) if nom != "cuerpo" else tinte(C, "#2f2c30", 0.75 * rampa(0.5, 0.02, z + 0.12 * ruido(Q, 6)))   # manos y pies negros, como con el frío
    C = tinte(C, "#6b7a42", 0.35 * rampa(0.12, 0.42, ruido(Q, (15, 15, 2.5), (5, 1, 1)))); C = tinte(C, "#7c2f2c", 0.85 * la); C = tinte(C, "#2a0c0f", np.clip(bo * 1.15, 0, 1)); parte(nom, bm, tris, np.clip(C, 0, 1), peso, "mojada", 1.2, rayo=0.02)


def fauces():
    """las costillas cortadas, hacia adentro, como dientes de planta carnívora. Piezas sueltas: el juego las abre y las cierra"""
    t = next(p for p in L.PARTES if p.nombre == "cuerpo").datos.t
    for k in range(8):
        z = 1.5 - k * 0.034
        for s in (1, -1):
            w = 0.052 * max(0.1, 1 - ((z - 1.385) / 0.185) ** 2) ** 0.6; h = t.ray_cast(V((s * (w + 0.014), 0.6, z)), V((0, -1, 0))); y = max(0.168, (h[0].y if h[0] else 0.18) - 0.004); j = 0.5 + 0.5 * nz(V((k * 3.1, s * 2.0, 1)))
            A = [V((s * (w + 0.016), y, z)), V((s * (w + 0.006), y + 0.03 + 0.01 * j, z - 0.006)), V((s * (w * 0.45), y + 0.04 + 0.008 * j, z - 0.016)), V((s * w * 0.06, y + 0.026, z - 0.026 - 0.012 * j))]
            hebras([([t3(q) for q in A], 0.0115, 0.0095, 2, (0, 0, 1))], lambda p, n, a=A[0]: mezcla(hueso(p, n), "#4a1512", 0.85 * ss(0.03, 0.008, (p - a).length)), r_fijo("chest"), "hueso", m=7, punta=1.6, prio=1.3)   # directo: al reducirlo desde una malla fina quedaba astillado


def mascaras():
    for k, (yaw, pit) in enumerate(MIRA):
        d = V((math.sin(yaw) * math.cos(pit), math.cos(yaw) * math.cos(pit), math.sin(pit))); u = (V((0, 0, 1)) - d * d.z).normalized(); gi = 0.35 * nz(V((k * 2.3, 1.5, 0.2))); la = d.cross(u); u, la = u * math.cos(gi) + la * math.sin(gi), la * math.cos(gi) - u * math.sin(gi)
        M = Matrix((la, d, u)).transposed(); M = M if M.determinant() > 0 else Matrix((-la, d, u)).transposed(); c = CAB + d * 0.128; W = lambda x, y, z: t3(c + M @ V((x, y, z))); E = M.to_euler(); col = ("#2f3337", "#4c5a3c", "#7a6642", "#2b2b2c", "#85867a")[k % 5]; e_ = 0.94 + 0.1 * nz(V((k, 7.7, 1.1)))
        f = F(16); f.esf(W(0, -0.012, 0.004), (0.05 * e_, 0.036, 0.06 * e_), E); f.esf(W(0, 0.008, -0.026), (0.034, 0.032, 0.03), E); f.tubo([W(0, 0.01, -0.026), W(0, 0.045, -0.034)], [0.026, 0.021])   # cara de goma y boquilla
        for s in (1, -1): f.toro(W(s * 0.0245, 0.019, 0.016), 0.0185, 0.0062, (M @ Matrix.Rotation(R_(90), 3, "X") @ Matrix.Rotation(R_(s * 16), 3, "Y")).to_euler(), (1, 1, 1), n=24, m=10); f.tubo([W(s * 0.03, 0.012, -0.03), W(s * 0.048, 0.0, -0.034)], [0.014, 0.012])
        f.tubo([W(0, 0.024, 0.06), W(0, 0.027, 0.03), W(0, 0.034, 0.0)], [0.005, 0.0055, 0.007])
        bm = funde(f, 0.0026, 3); Q, N = datos(bm); q = (Q - np.array(c)) @ np.array(M); R = np.stack([np.hypot(np.abs(q[:, 0]) - 0.0245, q[:, 2] - 0.016)], 1)[:, 0]; oj = (R < 0.0145) * rampa(0.0, 0.012, q[:, 1])
        rib = np.sin(q[:, 2] * 620) * rampa(0.03, 0.04, np.abs(q[:, 0])); pon(bm, Q + N * (0.0011 * rib + 0.0005 * ruido(Q, 70) + 0.0004 * (cresta(Q, (60, 60, 90), (k, 1, 1)) - 0.3) - 0.006 * oj)[:, None]); C = np.tile(rgb(col), (len(Q), 1)); C = tinte(C, "#a39d8a", 0.28 * rampa(0.0, 0.4, ruido(Q, 30, (k, 0, 2)))); C = tinte(C, "#12100f", 0.45 * rampa(0.0, 0.4, ruido(Q, 19, (k, 4, 2))))
        C = tinte(C, "#5b2a1c", 0.35 * rampa(0.2, 0.5, ruido(Q, (36, 36, 9), (k, 1, 7)))); C = tinte(C, "#080808", 0.95 * oj); parte("masc%d" % k, bm, 540, np.clip(C, 0, 1), r_fijo("head"), "hule", 1.6, rayo=0.01)
        for s in (1, -1):
            ce = V(W(s * 0.0245, 0.0165, 0.016)); pieza(F(10).esf(t3(ce), (0.0165, 0.0095, 0.0165), E), lambda p, n, k=k, ce=ce: mezcla(mezcla("#d3e070", "#4d5c26", ss(0.002, 0.0155, (p - ce).length)), "#17180f", 0.5 * ss(0.12, 0.35, nz(p * 26 + V((1, k, 0))))), "head", "vidrio", liso=True, prio=1.2)   # la luz nace al centro del ojo y se apaga hacia el aro
            aro(0.0172, 0.0032, W(s * 0.0245, 0.0215, 0.016), lambda p, n: mezcla("#8d8a7e", "#4a2c1a", ss(0.0, 0.35, nz(p * 60))), "head", rot=(M @ Matrix.Rotation(R_(90), 3, "X") @ Matrix.Rotation(R_(s * 16), 3, "Y")).to_euler(), mat="aro", n=14, m=3)
        a, b = V(W(0, 0.036, -0.032)), V(W(0, 0.084, -0.046)); ej = (b - a).normalized(); Rq = ej.to_track_quat("Z", "Y").to_euler(); fc = ("#6f6a35", "#5d6256", "#7b7a70")[k % 3]
        L.rigido("filtro", F(18).torno([(0, 0), (0.021, 0), (0.0225, 0.004), (0.0225, 0.01), (0.027, 0.012), (0.0285, 0.016), (0.0275, 0.02), (0.0285, 0.024), (0.0275, 0.028), (0.0285, 0.032), (0.0275, 0.038), (0.025, 0.042), (0.021, 0.042), (0.02, 0.038), (0, 0.038)], c=t3(a), n=18, rot=Rq),
                 lambda p, n, fc=fc, ej=ej: mezcla(mezcla(fc, "#2c2a22", ss(-0.1, 0.4, nz(p * 35))), "#6b3a1e", 0.9 * ss(0.1, 0.3, nz(p * 28 + V((4, 1, 2))))) if n.dot(ej) < 0.8 else (0.02, 0.02, 0.02), r_fijo("head"), tris=150, mat="filtro")
        if k in (1, 2, 5, 6, 8, 9):   # mangueras que cuelgan como trenzas
            o = V(W(0, 0.074, -0.046)); P = [o, o + V((d.x * 0.06, 0.05 + d.y * 0.02, -0.05)), o + V((d.x * 0.1, 0.05, -0.2)), o + V((d.x * 0.12, 0.02, -0.42)), o + V((d.x * 0.1, 0.0, -0.66))]; Q_ = [V(q) for q in curva([t3(p) for p in P], 6)]; n = 5; ld = len(Q_) - 1; Pn = [Q_[round(i * ld / n)] for i in range(n + 1)]
            hs = cuelga("pelo%d" % k, "head", [t3(p) for p in Pn], rig=0.12, am=0.85, g=0.8, tope=2.2); tubo([t3(p) for p in P], 0.0125 if k < 5 else 0.0095, lambda p, n: mezcla(mezcla(mezcla("#3a3b38", "#191919", 0.5 + 0.8 * nz(p * 16)), "#080808", 0.8 * ss(0.2, 0.8, math.sin(p.z * 420))), "#75643f", 0.5 * ss(0.15, 0.4, nz(p * 23 + V((3, 3, 1))))), None, mat="hule", n=5, lados=7, regla=r_cadena(hs, Pn))


def paño(nom, padre, pt, us, N_, nu, nv, tris, color, mat, roto, ar, fija=0.08, grosor=0.006, n=1, **k):
    """tela con cadenas: la misma forma en reposo para los huesos y para la malla; los pesos salen de en qué parte (u, v) del paño está cada punto"""
    cad = [cuelga(nom + "abcdefgh"[c], padre, [t3(pt(u, i / N_)) for i in range(N_ + 1)]) for c, u in enumerate(us)]; G, UV = [], []
    for j in range(nv + 1):
        for i in range(nu + 1): u, v = us[0] + (us[-1] - us[0]) * i / nu, j / nv; G.append(t3(pt(u, v, True))); UV.append((u, v))
    me = bpy.data.meshes.new("v"); me.from_pydata(G, [], [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]); bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me); bm.normal_update()
    c = np.mean(G, 0); h = [q for q in bm.faces if abs(q.calc_center_median().z - c[2]) < 0.2]
    if sum(q.normal.dot(q.calc_center_median() - V((0, 0.1, q.calc_center_median().z))) for q in h) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    kd = KDTree(len(G)); [kd.insert(V(q), i) for i, q in enumerate(G)]; kd.balance(); UV = np.array(UV)
    def uv(p): q = kd.find_n(p, 3); w = np.array([1 / (d + 1e-4) for _, _, d in q]); return (UV[[i for _, i, _ in q]] * w[:, None]).sum(0) / w.sum()
    def regla(p):
        u, v = uv(V(p)); s = max(0.0, v * N_ - 0.5); i = min(N_ - 1, int(s)); q = ss(0, 1, s - i) if i < N_ - 1 else 0.0
        c = max(0, min(len(us) - 2, sum(1 for x in us[1:-1] if u > x))); t = ss(0, 1, (u - us[c]) / (us[c + 1] - us[c])); a, b = cad[c], cad[c + 1]; o = {a[i]: (1 - t) * (1 - q), b[i]: t * (1 - q)}
        if q > 0: o[a[i + 1]] = (1 - t) * q; o[b[i + 1]] = t * q
        kf = ss(fija, 0.0, v); o = {h: w * (1 - kf) for h, w in o.items()}; o[padre] = o.get(padre, 0) + kf; return _lim({h: w for h, w in o.items() if w > 0.004})
    uva = lambda Q: np.array([uv(V(q)) for q in Q]); rompe(bm, lambda Q: roto(Q, uva(Q))); orilla(bm, 2); dobladillo(bm, grosor)
    return prenda(nom, bm, tris, lambda P, N, h: color(P, N, h, uva(P)), regla, mat, 1.0, n=n, **k)


def telas():
    an = lambda u, w: math.pi + u * w
    def pt(u, v, fino=False, R0=0.3, R1=0.6, sem=0.0, ab=(2.45, 1.95), corto=0.0):
        a = an(u, ab[0] + (ab[1] - ab[0]) * ss(0.05, 0.35, v)); L_ = 1.66 - corto + 0.1 * max(0, -math.cos(a)) - 0.16 * abs(nz(V((u * 4 + sem, 0, 0)))); k = ss(0, 0.13, v); z = 1.735 - 0.12 * k - (L_ - 0.12) * max(0, v - 0.05) / 0.95; arr = max(0.0, 0.03 - z); z = max(0.016, z)   # sube al cuello, monta en los hombros y cae hasta arrastrar
        r = (0.13 + (R0 - 0.13) * k + (R1 - R0) * max(0, v - 0.1) ** 0.85) * (1 if fino is False else 1) + arr * 1.6; pl = (0.05 * math.sin(a * 11 + v * 2 + sem) + 0.02 * math.sin(a * 23 + 1 + sem)) * min(1, v * 1.6) ** 1.2
        if fino: pl += (0.012 * math.sin(a * 41 + 5 * v) + 0.02 * nz(V((u * 9, v * 5, sem)))) * (0.35 + v) + 0.012 * k * math.sin(a * 19) * (1 - v)
        r += pl; return V((math.sin(a) * r, math.cos(a) * r * 0.85 + 0.09 * (1 - k) - 0.08 * k, z + (0.008 * math.sin(a * 17) if fino and z < 0.05 else 0)))
    def ruedo(U, sem, hondo): c = np.stack([U[:, 0], 0 * U[:, 0], 0 * U[:, 0] + sem], 1); return 1.0 - hondo * (0.5 + 0.9 * ruido(c, 5) + 0.5 * ruido(c, 17) + 0.25 * ruido(c, 43))
    def roto(Q, U):
        u, v = U[:, 0], U[:, 1]; raj = cresta(np.stack([u, 0 * u, 0 * u], 1) + 0.02 * ruido(Q, 7)[:, None], (7, 1, 1), (3, 2, 1), 7, 1) - 0.45 - 1.2 * rampa(0.7, 0.35, v + 0.2 * ruido(Q, 3)); hoy = ruido(Q, (6, 6, 3.4), (4, 1, 8)) - 0.5 - 0.3 * rampa(0.4, 0.15, v); return np.max([v - ruedo(U, 1.0, 0.13), raj, hoy], 0)
    lam = tela_usada("#bfc1ad", "#767865", 4.0, 0.22, barro=0.5, gasta="#ecebda")
    def plastico(P, N, h, U):
        u, v = U[:, 0], U[:, 1]; C = lam(P, N, h); C = tinte(C, "#3b3a2c", 0.65 * rampa(0.05, 0.4, ruido(P, (16, 16, 1.8), (2, 5, 1)))); C = tinte(C, "#6d7a3a", 0.5 * rampa(0.1, 0.45, ruido(P, (7, 7, 2.5), (8, 1, 3))) * rampa(0.3, 0.8, v))   # chorreos y hongo
        hu = ((u * 4.2 + 0.05 * ruido(P, 3)) % 1.0); ho = ((v * 5.3 + 0.03 * ruido(P, 4) + 0.4 * np.floor(u * 4.2)) % 1.0); co = np.maximum(np.exp(-((hu - 0.5) / 0.012) ** 2), np.exp(-((ho - 0.5) / 0.018) ** 2)); ci = np.maximum(rampa(0.062, 0.05, np.abs(hu - 0.5)), rampa(0.075, 0.06, np.abs(ho - 0.5))) * (ruido(P, 2.6, (7, 7, 7)) > -0.05)
        C = tinte(C, "#8d8560", 0.75 * ci); return tinte(C, "#23221b", 0.8 * co * (np.sin((P[:, 2] + P[:, 0]) * 260) > -0.35))   # láminas pegadas con cinta y cosidas con alambre
    paño("sudario", "chest", pt, [-1.0, -0.6, -0.25, 0.25, 0.6, 1.0], 4, 150, 96, 6600, plastico, "lamina", roto, 1, trama=1.3, sem=4, rayo=0.02)
    lon = tela_usada("#4a4439", "#1c1a17", 7.0, 0.8, barro=0.6, gasta="#857a66")
    paño("lonai", "chest", lambda u, v, fino=False: pt(u, v, fino, 0.22, 0.47, 5.0, (2.0, 1.75), 0.38), [-1.0, -0.5, 0.0, 0.5, 1.0], 3, 90, 60, 2000, lambda P, N, h, U: lon(P, N, h), "lona", lambda Q, U: np.maximum(U[:, 1] - ruedo(U, 6.0, 0.3), ruido(Q, (9, 9, 4), (2, 2, 2)) - 0.45 - 0.3 * rampa(0.4, 0.1, U[:, 1])), 1, sem=7)
    def cap(u, v, fino=False):   # capucha: nace en la frente, abraza el racimo por arriba y cae por detrás del cuello
        a = an(u, 1.95 - 0.25 * v); b = ss(0, 0.45, v); r = 0.035 + 0.135 * math.sin(b * 1.57) + 0.07 * max(0, v - 0.45); z = 1.995 - 0.11 * b ** 1.5 - 0.34 * max(0, v - 0.3); pl = (0.013 * math.sin(a * 9 + 1) + (0.007 * math.sin(a * 23 + 3 * v) + 0.012 * nz(V((u * 5, v * 4, 2))) if fino else 0)) * (0.3 + v)
        return V((math.sin(a) * (r + pl), 0.325 + math.cos(a) * (r + pl) * 1.02 - 0.1 * max(0, v - 0.3), z))
    paño("capucha", "head", cap, [-1.0, 0.0, 1.0], 2, 70, 44, 1900, plastico, "lamina", lambda Q, U: np.maximum(U[:, 1] - ruedo(U, 3.0, 0.16), ruido(Q, 9, (1, 6, 2)) - 0.5), 1, fija=0.62, trama=1.1, sem=2, rayo=0.012)


def fierros():
    """fierros de construcción que le entraron por la espalda y no salieron, y alambre en los antebrazos"""
    for x, z, dx, dz in ((0.07, 1.52, 0.12, 0.3), (-0.09, 1.44, -0.16, 0.24), (0.02, 1.34, 0.06, 0.36), (-0.03, 1.6, -0.05, 0.3), (0.12, 1.38, 0.2, 0.14)):
        a = V((x, -0.02, z)); b = a + V((dx * 0.7, -0.2, dz * 0.6)); c = b + V((dx * 0.5, -0.05, dz * 0.6)); tubo([t3(a), t3(b), t3(c)], 0.0095, fierro_ox, "chest", mat="fierro", n=4, lados=6)
    for s, n in ((1, "R"), (-1, "L")):
        el, wr = V(HU["el" + n][1]), V(HU["wr" + n][1]); ej = (wr - el).normalized(); u = ej.orthogonal().normalized(); w = ej.cross(u); sg = [t3(el.lerp(wr, 0.42 + 0.4 * i / 40) + (u * math.cos(i * 0.72) + w * math.sin(i * 0.72)) * (0.047 - 0.012 * i / 40)) for i in range(41)]; tubo(sg, 0.0042, fierro_ox, "el" + n, mat="fierro", n=1, lados=4)


def arma():
    EX["cuelgan"] = comun.e.cuelgan; cuerpo(); fauces(); mascaras(); telas(); fierros()
    for p in L.PARTES: print("%-12s %5d" % (p.nombre, sum(len(q.verts) - 2 for q in p.bm.faces)))


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    comun.hacer("sudario", arma, tex=2048, huesos=HU, punta=PU, foto=a[0] if a else None, sal=os.environ.get("SAL") or os.path.join(AQUI, "..", "..", "..", "modelos", "trajes", "t_sudario.glb"), extras=EX)
