# Metrorunners · tools/blender/guantes.py — manos con guantes detallados, uno por vocación (personajes v8). Lo llama manos() de personajes.py.
# La mano sigue modelada en postura de agarre con las MISMAS líneas de dedos que antes (el juego reparte los huesos de los dedos por zona:
# js/juego/personajes-agarre.js, dedosPrepara): aquí solo cambia el volumen fino y lo que va encima.
# Marco de cada mano: x0 = lado * AX; u = (x - x0) * lado es "hacia el dorso" (u < 0: palma); y = frente (índice adelante); z = arriba (muñeca arriba).
import math
from mathutils import Vector, noise
import personaje_lib as L
from personaje_lib import F, blando, rigido, r_brazo, ss, mezcla, hexc, AX

NUD = (0.0098, 0.0055)   # centro de la protección de cada nudillo respecto del nudillo: hacia el dorso y hacia arriba
NUD_R = {"acolchado": (0.0046, 0.0086, 0.0145), "concha": (0.0062, 0.0096, 0.0128)}
ZC = 0.7095            # altura de la correa de la muñeca (baja, para que la manga no la corte)
AG_R = 0.024   # radio de la barra que toma la mano izquierda (igual que en personajes.py)
L.MATS.update({"nitrilo": (0.36, 0.0), "velcro": (0.97, 0.0), "malla": (0.88, 0.0)})


def _fx_nitrilo(loc, nh, base, k, rug, met, curv, ao):   # goma fina y tensa: brillo parejo, se aclara donde estira (nudillos) y oscurece en la arruga
    base = mezcla(base, "#ffffff", 0.16 * ss(0.05, 0.5, curv)); k = 0.72 + 0.28 * k
    return base, k, rug + 0.1 * max(0.0, noise.noise(loc * 60.0)), met, nh


def _fx_velcro(loc, nh, base, k, rug, met, curv, ao):
    return base, k * (1 + 0.1 * noise.noise(loc * 900.0)), rug, met, nh + noise.noise_vector(loc * 700.0) * 0.12


def _fx_malla(loc, nh, base, k, rug, met, curv, ao):   # tejido abierto del dorso: trama de puntos
    t = math.sin(loc.y * 2600) * math.sin(loc.z * 2600)
    return base, k * (1 + 0.16 * t), rug, met, nh + Vector((0, math.cos(loc.y * 2600), math.cos(loc.z * 2600))) * 0.09


L.MAT_FX.update({"nitrilo": _fx_nitrilo, "velcro": _fx_velcro, "malla": _fx_malla})

# estilo de cada oficio. hueso = cuánto se marcan falanges y articulaciones (un guante grueso las borra) · g = grosor del guante (escala los dedos) · nud = protección de nudillos ("acolchado", "concha", "costilla" o None)
# palma / yemas / dorso = (color, material) del refuerzo, o None · correa = (color, material, cierre: "hebilla" | "velcro" | "broche") · puno = "ribete" | "enrollado" | "elastico"
ESTILOS = {
    "cuero": dict(hueso=0.35, g=1.09, nud="acolchado", palma=("#4f3524", "cuero"), yemas=("#4f3524", "cuero"), dorso=None, correa=("#3d2a1c", "cuero", "hebilla"), puno="ribete", costuras=True, hilo="#d9c79c", arruga=0.0007),
    "obra": dict(hueso=0.55, g=1.06, nud="concha", palma=("#6a4a2c", "cuero"), yemas=("#6a4a2c", "cuero"), dorso=("#c99a2e", "tela"), correa=("#26282b", "nailon", "velcro"), puno="elastico", costuras=True, hilo="#e6d9b0", arruga=0.0006),
    "nitrilo": dict(hueso=1.0, g=0.93, nud=None, palma=None, yemas=None, dorso=None, correa=None, puno="enrollado", costuras=False, hilo=None, arruga=0.0011),
    "tecnico": dict(hueso=0.9, g=0.96, nud="costilla", palma=("#3d4249", "goma"), yemas=("#ee7422", "goma"), dorso=("#30353b", "malla"), correa=("#1c1f23", "nailon", "velcro"), puno="elastico", costuras=True, hilo="#8d939a", arruga=0.0005),
    "pintor": dict(hueso=0.5, g=1.04, nud="acolchado", palma=("#3a3d42", "goma"), yemas=("#3a3d42", "goma"), dorso=None, correa=("#18191c", "nailon", "velcro"), puno="ribete", costuras=True, hilo="#9aa0a6", arruga=0.0008),
    "fino": dict(hueso=0.85, g=0.95, nud="costilla", palma=None, yemas=None, dorso=None, correa=("#0f1012", "cuero", "broche"), puno="ribete", costuras=True, hilo="#4b4d55", arruga=0.0006),
}


def _dedos(s, g, ag_r):
    """líneas centrales de los cinco dedos de la mano de lado s (las mismas de v7) y su radio en cada punto"""
    x = s * AX; R = [0.0092 * g, 0.0088 * g, 0.0082 * g, 0.0075 * g, 0.0068 * g]; D = []
    for k in range(4):
        y = 0.045 - k * 0.0218; Lk = (0.95, 1.0, 0.95, 0.8)[k]; kn = (x + s * 0.002, y, 0.642 - (0, 0, 0.002, 0.006)[k])
        if s > 0 and k == 0: pts = [kn, (x - 0.004, 0.052, 0.615), (x - 0.008, 0.059, 0.592), (x - 0.014, 0.063, 0.576)]
        elif s > 0: pts = [kn, (x - 0.012, y, 0.627), (x - 0.036, y, 0.6255), (x - 0.053, y, 0.637 + 0.004 * (1 - Lk) * 5), (x - 0.054, y, 0.637 + 0.019 * Lk)]
        else:
            c = (x + 0.037, 0.651); Rb = ag_r + 0.009
            pts = [(x + 0.006, y, 0.640)] + [(c[0] - Rb * math.cos(math.radians(a)), y + 0.004 * (a / 175.0) * (1.5 - k), c[1] - Rb * math.sin(math.radians(a))) for a in (65, 110, 150 * Lk + 150 * (1 - Lk) * 0.9, 110 + 65 * Lk)]
        D.append(([Vector(p) for p in pts], R[:len(pts)], Vector(kn)))
    if s > 0: pul = [(x - 0.004, 0.046, 0.688), (x - 0.026, 0.058, 0.694), (x - 0.048, 0.058, 0.678), (x - 0.053, 0.057, 0.652)]
    else: pul = [(x + 0.004, 0.047, 0.688), (x + 0.02, 0.066, 0.69), (x + 0.036, 0.088, 0.686), (x + 0.044, 0.104, 0.682)]
    D.append(([Vector(p) for p in pul], [0.0125 * g, 0.011 * g, 0.0096 * g, 0.0085 * g], None))
    return D


def _cerca(D, p):
    """dedo más cercano al punto: (índice, distancia al eje / radio ahí, metros desde la base, metros hasta la punta, tramo, desvío lateral -1..1)"""
    mejor = None
    for k, (pts, rs, _) in enumerate(D):
        acc = 0.0; tot = sum((pts[i + 1] - pts[i]).length for i in range(len(pts) - 1))
        for i in range(len(pts) - 1):
            a, b = pts[i], pts[i + 1]; ab = b - a; l2 = ab.length_squared; t = max(0.0, min(1.0, (p - a).dot(ab) / l2)); q = a + ab * t
            d = (p - q).length; r = rs[i] + (rs[i + 1] - rs[i]) * t; e = d / r
            if mejor is None or e < mejor[1]: mejor = (k, e, acc + ab.length * t, tot - acc - ab.length * t, i + t, (p.y - q.y) / max(d, 1e-6))
            acc += ab.length
    return mejor


def manos(color, puno=None, mat=None, estilo="cuero", lados=(("L", -1), ("R", 1)), ag_r=AG_R, tris=1150):
    """manos enguantadas en postura de agarre: la derecha rodea una empuñadura de pistola con el índice estirado junto al gatillo;
    la izquierda hace una C abierta para tomar el guardamano. color = color base del guante (o función), puno = color del puño."""
    E = ESTILOS[estilo]; g = E["g"]; mat = mat or {"cuero": "cuero", "obra": "cuero", "nitrilo": "nitrilo", "tecnico": "nailon", "pintor": "tela", "fino": "cuero"}[estilo]
    for n, s in lados:
        f = F(12); x = s * AX; D = _dedos(s, g, ag_r)
        f.caja((x, 0.012, 0.668), (0.026 * g, 0.08, 0.068), 0.011)                                           # palma
        f.esf((x - s * 0.004, 0.036, 0.676), (0.013, 0.021, 0.024))                                          # base del pulgar
        f.esf((x - s * 0.002, -0.016, 0.672), (0.012, 0.016, 0.026))                                         # canto de la mano
        for k, (pts, rs, kn) in enumerate(D):
            # cada falange se afina al medio y engorda en la articulación: dedos con huesos, no salchichas
            P2, R2 = [pts[0]], [rs[0]]
            for i in range(len(pts) - 1):
                P2 += [(pts[i] + pts[i + 1]) / 2, pts[i + 1]]; R2 += [(rs[i] + rs[i + 1]) / 2 * (1 - 0.07 * E["hueso"]), rs[i + 1]]
            R2[-1] *= 0.94
            f.tubo(P2, R2)
            for i in range(1, len(pts) - 1): f.esf(pts[i], rs[i] * (1 + 0.07 * E["hueso"]))                                      # articulaciones
            if kn is not None:
                f.esf((kn.x + s * 0.003, kn.y, kn.z + 0.003), 0.0102 * g)                                     # nudillo
                if E["nud"] in ("acolchado", "concha"): f.esf((kn.x + s * NUD[0], kn.y, kn.z + NUD[1]), NUD_R[E["nud"]])   # almohadilla cosida (o tapa de goma moldeada) sobre cada nudillo
                elif E["nud"] == "costilla": f.cap((kn.x + s * 0.0105, kn.y, kn.z + 0.004), (kn.x + s * 0.012, kn.y * 0.9 + 0.001, kn.z + 0.04), 0.0034, 0.0026)   # nervios cosidos por el dorso
            else: f.esf(pts[1], rs[1] * 1.1)
        f.cap((x, 0.01, 0.7), (x, 0.008, 0.745), 0.026 * (0.5 + 0.5 * g), 0.031)
        if E["correa"]:
            f.toro((x, 0.0092, ZC), 0.0272 * (0.5 + 0.5 * g), 0.0026, None, (1, 1, 3.1), n=20, m=6)       # correa de la muñeca
            f.caja((x + s * 0.0292, 0.004, ZC), (0.0045, 0.03, 0.0185), 0.0017)                           # lengüeta de la correa sobre el dorso
        if E["puno"] == "enrollado": f.toro((x, 0.008, 0.7415), 0.0312, 0.0042, n=18, m=6)                    # borde enrollado del nitrilo
        elif E["puno"] == "elastico": f.toro((x, 0.008, 0.737), 0.0306, 0.0052, None, (1, 1, 1.9), n=18, m=6)
        else: f.toro((x, 0.008, 0.742), 0.031, 0.0068, n=18, m=6); f.toro((x, 0.008, 0.7325), 0.0302, 0.0026, n=18, m=6)   # puño con ribete doble

        def zonas(p, s=s, x=x, D=D):
            """qué hay en este punto del guante: ("dedo", info) · ("nudillo",) · ("dorso", borde) · ("palma", borde) · ("correa", ...) · ("puno",) · ("base",)"""
            u = (p.x - x) * s
            if p.z > 0.7285: return ("puno", p.z - 0.7285)
            if E["correa"] and abs(p.z - ZC) < 0.0085 and math.hypot(p.x - x, p.y - 0.0092) > 0.0262 * (0.5 + 0.5 * g):
                if u > 0.02 and abs(p.y - 0.004) < 0.0152: return ("lengua", min(0.0152 - abs(p.y - 0.004), 0.0085 - abs(p.z - ZC)))
                return ("correa", 0.0085 - abs(p.z - ZC))
            if p.z < 0.703:
                c = _cerca(D, p)
                if c[1] < 1.32 and (c[2] > 0.0075 or c[0] == 4): return ("dedo", c)
            if E["nud"] in ("acolchado", "concha") and u > 0.004:
                R = NUD_R[E["nud"]]; e = 9.0
                for k in range(4):
                    kn = D[k][2]; e = min(e, math.sqrt(((p.x - kn.x - s * NUD[0]) / R[0]) ** 2 + ((p.y - kn.y) / R[1]) ** 2 + ((p.z - kn.z - NUD[1]) / R[2]) ** 2))
                if e < 1.3: return ("nudillo", e)
            if E["dorso"] and u > 0.0085 * g and abs(p.z - 0.684) < 0.0172 and abs(p.y - 0.012) < 0.0332: return ("dorso", min(0.0172 - abs(p.z - 0.684), 0.0332 - abs(p.y - 0.012)))
            if E["palma"] and u < -0.0085 * g and abs(p.z - 0.672) < 0.0232 and abs(p.y - 0.012) < 0.0352: return ("palma", min(0.0232 - abs(p.z - 0.672), 0.0352 - abs(p.y - 0.012)))
            return ("base", u)

        def relieve(p, s=s, x=x):
            z = zonas(p); t = z[0]; d = 0.0; ar = E["arruga"]
            if t == "dedo":
                k, e, a, b, seg, lat = z[1]
                j = math.floor(seg + 0.5); fr = seg - j; art = 1 <= j <= len(D[k][0]) - 2                    # fr = 0 justo en una articulación
                if art: d -= 0.0007 * (0.5 + 0.5 * E["hueso"]) * math.exp(-(fr / 0.09) ** 2)                                            # pliegue de la articulación
                if art: d += ar * math.sin(seg * 60 + 2.0 * noise.noise(p * 90.0)) * math.exp(-(fr / 0.2) ** 2)       # arrugas finas junto a la articulación
                if E["costuras"]:
                    d -= 0.00045 * math.exp(-((abs(lat) - 0.74) / 0.07) ** 2)                                 # horquillas: la costura corre por los costados del dedo
                    if E["yemas"] and k < 4: d -= 0.0004 * math.exp(-((b - 0.0205) / 0.0012) ** 2)   # yema reforzada
            elif t == "nudillo": d -= 0.0006 * math.exp(-((z[1] - 1.08) / 0.09) ** 2)                           # surco alrededor de cada almohadilla
            elif t in ("dorso", "palma", "lengua"):
                d -= 0.0005 * math.exp(-((z[1] - 0.0028) / 0.0009) ** 2)                                      # surco del pespunte
                if t == "dorso" and E["nud"] != "costilla": d += 0.0005 * math.sin(p.y * 620) ** 2            # canalé del panel
            elif t == "correa": d -= 0.0004 * math.exp(-((z[1] - 0.002) / 0.0008) ** 2)
            elif t == "puno":
                if E["puno"] == "elastico": d += 0.0006 * math.sin(math.atan2(p.y - 0.008, p.x - x) * 34)     # canalé del elástico
            elif t == "base":
                d += ar * 1.2 * math.sin(p.z * 520 + 3.0 * noise.noise(p * 70.0)) * ss(0.697, 0.708, p.z) * ss(0.728, 0.72, p.z)   # arrugas de la muñeca
                if mat == "nitrilo": d += ar * 0.35 * noise.noise(p * 160.0)
            return d

        def col(p, nn, c0=color, q=puno, s=s, x=x):
            c = hexc(c0(p, nn) if callable(c0) else c0); m = mat
            if len(c) == 4: m = c[3]; c = c[:3]
            z = zonas(p); t = z[0]; hilo = E["hilo"]
            punt = lambda dist, av, a=0.0028: hilo and abs(dist - a) < 0.001 and math.sin(av * 1900) > -0.25   # puntadas a 'a' m del borde
            if t == "puno":
                c = hexc(q) if q else mezcla(c, "#000000", 0.18)
                if E["puno"] == "elastico": m = "tela"; c = mezcla(c, "#000000", 0.1 * (math.sin(math.atan2(p.y - 0.008, p.x - x) * 34) < 0))
                elif E["puno"] == "ribete" and punt(z[1], math.atan2(p.y - 0.008, p.x - x) * 0.03, 0.0024): c = hexc(hilo)
            elif t == "correa":
                c, m = hexc(E["correa"][0]), E["correa"][1]
                if punt(z[1], math.atan2(p.y - 0.008, p.x - x) * 0.028, 0.002): c = hexc(hilo)
            elif t == "lengua":
                c, m = hexc(E["correa"][0]), E["correa"][1]
                if E["correa"][2] == "velcro": c, m = mezcla(c, "#ffffff", 0.07), "velcro"
                if z[1] < 0.0011: c = mezcla(c, "#000000", 0.4)
                elif punt(z[1], p.y + p.z, 0.0026): c = hexc(hilo)
                if E["correa"][2] == "broche" and math.hypot(p.y - 0.004, p.z - ZC) < 0.0048:               # broche a presión
                    c, m = hexc("#8b9197" if math.hypot(p.y - 0.004, p.z - ZC) > 0.0022 else "#5f656b"), "metal"
            elif t == "dedo":
                k, e, a, b, seg, lat = z[1]
                if E["yemas"] and k < 4 and b < 0.0205: c, m = hexc(E["yemas"][0]), E["yemas"][1]
                elif E["palma"] and k == 4 and b < 0.03 and (p.x - x) * s < 0.004: c, m = hexc(E["palma"][0]), E["palma"][1]   # el refuerzo sube por el pulgar
                if E["costuras"]:
                    if abs(abs(lat) - 0.74) < 0.05: c = mezcla(c, "#000000", 0.4)
                    elif hilo and abs(abs(lat) - 0.6) < 0.045 and math.sin(a * 1900) > -0.25: c = mezcla(c, hilo, 0.8)
                    if E["yemas"] and k < 4 and abs(b - 0.0205) < 0.0007: c = mezcla(c, "#000000", 0.45)
                j = math.floor(seg + 0.5)
                if abs(seg - j) < 0.05 and 1 <= j <= len(D[k][0]) - 2: c = mezcla(c, "#000000", 0.16)
            elif t == "nudillo":
                if z[1] > 1.02: c = mezcla(c, "#000000", 0.4 * ss(1.3, 1.08, z[1]))                           # costura que la rodea
                elif E["nud"] == "concha": c, m = hexc("#2b2e33"), "goma"
                else: c = mezcla(c, "#000000", 0.14)
            elif t in ("dorso", "palma"):
                c, m = hexc(E[t][0]), E[t][1]
                if z[1] < 0.001: c = mezcla(c, "#000000", 0.45)
                elif punt(z[1], p.y + p.z): c = hexc(hilo)
                if t == "dorso" and m == "malla" and math.sin(p.y * 1300) * math.sin(p.z * 1300) > 0.55: c = mezcla(c, "#000000", 0.55)   # agujeros de ventilación
            else:
                if E["costuras"] and abs(p.z - 0.705) < 0.0011: c = mezcla(c, "#000000", 0.45)               # costura de la muñeca
                elif E["costuras"] and hilo and abs(p.z - 0.7075) < 0.0007 and math.sin(math.atan2(p.y - 0.008, p.x - x) * 80) > -0.25: c = mezcla(c, hilo, 0.8)
            return (*c[:3], m)

        blando("mano" + n, f, col, r_brazo, tris=tris, voxel=0.0016, suav=2, pliegue=relieve, mat=mat, prio=2.0)
        if E["correa"] and E["correa"][2] == "hebilla":   # hebilla de marco con su pasador, sobre la lengüeta
            c = Vector((x + s * 0.0322, 0.014, ZC)); h = F(8)
            for dy in (-0.0078, 0.0078): h.caja(c + Vector((0, dy, 0)), (0.0032, 0.003, 0.024), 0.001)
            for dz in (-0.0105, 0.0105): h.caja(c + Vector((0, 0, dz)), (0.0032, 0.0186, 0.003), 0.001)
            h.cil(c + Vector((s * 0.0006, -0.0078, 0)), c + Vector((s * 0.0006, 0.0085, 0)), 0.0011)
            rigido("hebillaM" + n, h, "#9a8a62", r_brazo, tris=90, mat="laton", prio=2.0)
