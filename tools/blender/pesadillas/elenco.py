# Metrorunners · tools/blender/pesadillas/elenco.py — el elenco: cada cara con su edad, huesos, piel, pelo y pinta. Cada una es una persona distinta.
# CARAS[i](i, origen) arma la cabeza i. Las comparten todas las Pesadillas de forma humana: el juego elige cuáles muestra cada individuo.
from vestir import *


def viejo(i, o):
    """jubilado flaco: pómulos, nariz larga que cae, orejas grandes, calvo con corona de canas, bigote y anteojos rotos"""
    K = cabeza_real(i, dict(sem=1.3, edad=1.25, flaco=1.5, nariz_larga=1.0, nariz_cae=1.0, caballete=0.8, orejas=1.0, pomulo=0.8, cuenca=1.0, cuelga=1.2, boca=0.30, torcida=0.8, abre_ojo=0.2, falta=0.4, cejas=1.0, pelo_c="#a39c90", piel=dict(a="#bda592", b="#97786a", rojo="#8d4a3e"), ojo="#c4bfae", iris="#7d8890"), o)
    pelo(K, "#8f897e", largo=0.034, n=32, ancho=0.02, peina=lambda p, n: (0, -1, -0.5), mascara=lambda T: rampa(0.868, 0.856, T[:, 2]) * rampa(0.098, 0.09, T[:, 1]), casco=120, sem=2, tramos=4)
    return K


def oficinista(i, o):
    """cuarentón gordo: papada, nariz ancha, barba de tres días, boca abierta de par en par"""
    K = cabeza_real(i, dict(sem=4.1, edad=0.55, gordo=1.1, nariz_ancha=1.2, labios=0.8, boca=0.52, torcida=0.9, abre_ojo=1.0, barba=0.75, pelo_c="#1c1613", piel=dict(a="#b0917c", b="#8a6655", frio="#6b6670"), mira=(0.1, 0.25), lengua=0.5), o)
    pelo(K, "#17120f", largo=0.045, n=44, ancho=0.025, peina=lambda p, n: (0.8, -0.5, 0.1), alto=0.006, sem=5, casco=240, cae=0.7, tramos=4)
    return K


def senora(i, o):
    """señora de sesenta: cara cuadrada, rizos teñidos, bolsas en los ojos, gruñe mostrando los dientes"""
    K = cabeza_real(i, dict(sem=7.7, mujer=0.9, edad=1.0, gordo=0.45, mandibula=0.9, cuelga=1.3, boca=0.22, **{"gruñe": 1.6}, torcida=0.8, abre_ojo=0.5, cejas=0.45, pelo_c="#4a2a1c", labio="#7a2030", piel=dict(a="#c0a698", b="#9a7a70"), bizco=1.5), o)
    pelo(K, "#5e2c1b", largo=0.085, n=52, ancho=0.032, peina=lambda p, n: (n.x, n.y * 0.4 - 0.4, 0.2), riza=1.5, cae=0.6, sem=8, casco=240, vuela=0.012, grosor=0.012, tramos=5)
    for s in (-1, 1): aro(0.011, 0.0018, tuple(K["M"]((s * 0.0735, 0.066, 0.771))), "#a98a3e", K["bn"], rot=(0, R_(90), 0), mat="cromo", n=12, m=4)
    return K


def joven(i, o):
    """cabro flaco con gorro de lana y audífonos: mejillas chupadas, cicatrices de acné, chivita"""
    K = cabeza_real(i, dict(sem=11.2, edad=0.2, flaco=1.2, menton=0.7, menton_largo=0.7, nariz_ancha=0.4, orejas=0.4, boca=0.40, torcida=0.6, corre=0.006, abre_ojo=0.7, cuenca=0.8, piel=dict(a="#a98e7b", b="#7d5d50", rojo="#8f3d36"), pelo_c="#16110e", mira=(-0.2, 0.0)), o)
    go = lambda T: rampa(0.0, 0.004, T[:, 2] - np.interp(T[:, 1], [-0.05, 0.05, 0.1, 0.16], [0.79, 0.815, 0.846, 0.862]))
    lin = lambda T: T[:, 2] - np.interp(T[:, 1], [-0.05, 0.05, 0.1, 0.16], [0.79, 0.815, 0.846, 0.862])
    def re(T): a = np.arctan2(T[:, 0], T[:, 1] - 0.05); v = rampa(0.034, 0.030, lin(T)); return 0.0022 * np.abs(np.sin(a * 34)) + 0.005 * v + 0.0015 * ruido(T, 60) - 0.004 * np.exp(-((lin(T) - 0.034) / 0.002) ** 2)
    def co(T): C = np.tile(rgb("#4b1f22"), (len(T), 1)); C = tinte(C, "#c2b8a4", rampa(0.052, 0.054, lin(T)) * rampa(0.066, 0.064, lin(T))); return tinte(C, "#140e0d", 0.6 * rampa(0.0, 0.4, ruido(T, 22)))
    casco_de(K, "gorro", go, lambda T: 0.006 + 0.012 * rampa(0.88, 0.93, T[:, 2]), co, 420, post=re)
    pelo(K, "#14100e", largo=0.035, n=26, ancho=0.016, peina=(0, -0.4, -1), mascara=lambda T: rampa(0.825, 0.815, T[:, 2]), casco=0, sem=4)
    f = F(8); f.tubo([tuple(K["J"]((x, 0.151, 0.722 - 0.002 * abs(x) / 0.01))) for x in (-0.012, 0, 0.012)], 0.008); L.blando("chiva", f, "#17110e", r_fijo(K["mand"]), tris=60, voxel=0.004, suav=1, mat="pelo", pliegue=L.pliegues(0.003, 60, 200))
    return K


def ahogada(i, o):
    """mujer joven: pelo negro largo y mojado pegado a la cara, piel azulada, mandíbula desencajada"""
    K = cabeza_real(i, dict(sem=15.4, mujer=1.0, edad=0.25, flaco=0.8, pomulo=0.7, boca=0.66, corre=-0.007, torcida=0.7, abre_ojo=1.3, ojera=1.0, piel=dict(a="#b4aca6", b="#8b868a", frio="#5d6a7c", rojo="#70434a"), labio="#42303c", iris="#a8a79a", pupila=0.35, ojo="#cfcabb", pelo_c="#0f0d0e"), o)
    pelo(K, "#100e10", largo=0.27, n=46, ancho=0.036, peina=lambda p, n: (n.x * 1.1 + (0.5 if p.x > o[0] else -0.5), n.y * 0.5, -0.6), cae=4.5, desorden=0.14, sem=9, casco=230, vuela=0.003, tramos=7, grosor=0.004)
    return K


def maestro(i, o):
    """obrero moreno de cara ancha: nariz quebrada, barba cerrada, rapado, un ojo cerrado de hinchado y la mejilla abierta hasta los dientes"""
    K = cabeza_real(i, dict(sem=19.9, edad=0.8, mandibula=1.3, nariz_ancha=1.6, caballete=-0.4, ceja=1.2, pomulo=0.8, labios=0.9, boca=0.36, torcida=1.1, barba=0.95, cejas=1.1, pelo_c="#120e0c", piel=dict(a="#8a6a55", b="#654638", frio="#57505a", rojo="#7a3229", mancha="#3a2a30"), ojo="#c9bd9c", iris="#2c211a", herida=((0.044, 0.125, 0.757), (0.0105, 0.03, 0.0095)),
        tira=[((-0.031, 0.163, 0.822), (0.018, 0.02, 0.014), (0, 0.011, 0)), ((-0.03, 0.163, 0.8265), (0.015, 0.016, 0.0034), (0, 0, -0.005)), ((-0.03, 0.162, 0.8125), (0.014, 0.016, 0.0042), (0, 0, 0.004)), ((0.0, 0.165, 0.805), (0.011, 0.02, 0.02), (0.005, 0, 0))], sin_ojo=(-1,)), o)
    pelo(K, "#14100e", largo=0.012, n=1, casco=300, sem=3, alto=0.004); return K


def anteojos(K, col="#1a1715", roto=0, tuerce=0.12, R=0.019):
    """marcos torcidos sobre la nariz; roto: qué lado perdió el cristal (-1, 1 o 0)"""
    M = K["M"]; bn = K["bn"]
    for s in (-1, 1): aro(R * ESC, 0.0017, tuple(M((s * 0.031, 0.1665 - 0.003 * s * tuerce * 8, 0.8195 + s * tuerce * 0.05))), col, bn, rot=(R_(90), 0, 0), mat="plastico", n=14, m=4, esc=(1, 0.82, 1)); tubo([M((s * 0.049, 0.163, 0.823 + s * tuerce * 0.05)), M((s * 0.068, 0.12, 0.825)), M((s * 0.073, 0.07, 0.822))], 0.0016, col, bn, n=3, lados=4, mat="plastico")
    tubo([M((-0.0135, 0.168, 0.822)), M((0, 0.1735, 0.825)), M((0.0135, 0.168, 0.822))], 0.0016, col, bn, n=3, lados=4, mat="plastico")


# ---- El Atrasado: gente de oficina que no alcanzó la micro
def gerente(i, o):
    """cincuentón ancho: frente enorme con el peinado que tapaba la calva parado para atrás, bolsas, papada, dientes apretados"""
    K = cabeza_real(i, dict(sem=23.4, edad=1.0, gordo=0.7, frente=0.9, craneo=0.8, nariz_ancha=0.8, nariz_larga=0.5, cuelga=0.9, boca=0.16, **{"gruñe": 2.2}, falta=0.05, abre_ojo=1.2, cejas=1.2, pelo_c="#3a322a", barba=0.35, piel=dict(a="#b89a86", b="#935f50", rojo="#9a3f35"), mira=(0.0, 0.1)), o)
    pelo(K, "#2f2822", largo=0.1, n=46, ancho=0.013, desorden=0.13, peina=lambda p, n: (0.25, -1, 0.35), mascara=lambda T: rampa(0.895, 0.9, T[:, 2]) * rampa(0.07, 0.05, np.abs(T[:, 0])), casco=0, cae=0.5, sem=6, tramos=4, vuela=0.012)
    pelo(K, "#2f2822", largo=0.03, n=26, ancho=0.02, peina=(0, -1, -0.4), mascara=lambda T: rampa(0.872, 0.862, T[:, 2]) * rampa(0.1, 0.09, T[:, 1]), casco=140, sem=7, tramos=3); return K


def secretaria(i, o):
    """treintona de pómulos altos: moño deshecho, pintura corrida bajo los ojos, rouge hasta el mentón, grita"""
    K = cabeza_real(i, dict(sem=27.1, mujer=1.0, edad=0.35, flaco=0.7, pomulo=1.1, nariz_larga=0.5, menton=0.4, labios=1.1, boca=0.62, corre=0.004, abre_ojo=1.1, ojera=1.6, cejas=0.9, pelo_c="#3c1f14", labio="#9a1f28", sangre=0.9, piel=dict(a="#c2a08e", b="#9c7262", rojo="#9a3a3e"), iris="#4a5a3c"), o)
    pelo(K, "#4a2415", largo=0.075, n=44, ancho=0.026, peina=lambda p, n: (0, -1, 0.35), cae=0.1, sem=11, casco=240, grosor=0.006, vuela=0.005, tramos=4)
    f = F(14); c = K["M"]((0.006, -0.055, 0.885)); f.esf(tuple(c), (0.036, 0.033, 0.034)); f.toro(tuple(c), 0.026, 0.014, rot=Euler((0.6, 0.3, 0))); L.blando("mono%d" % i, f, lambda p, n: mezcla("#4a2415", "#170b07", 0.5 + 0.7 * nz(V((p.x * 90, p.y * 200, p.z * 200)))), r_fijo(K["bn"]), tris=190, voxel=0.004, suav=2, mat="pelo", pliegue=L.pliegues(0.004, 60, 30))
    pelo(K, "#4a2415", largo=0.2, n=7, ancho=0.016, peina=lambda p, n: (n.x * 0.8, 0.5, -0.5), mascara=lambda T: rampa(0.06, 0.08, T[:, 1]), casco=0, cae=3, sem=4, tramos=6, vuela=0.004); return K


def practicante(i, o):
    """cabro de terno prestado: orejón, flequillo, frenillos, una mejilla mordida, ojos saltones"""
    K = cabeza_real(i, dict(sem=31.8, edad=0.05, flaco=0.5, orejas=1.6, menton=-0.5, nariz_larga=0.7, nariz_ancha=-0.3, boca=0.44, abre_ojo=1.5, cuenca=-0.4, cejas=0.6, falta=0.0, diente="#c9c0a4", pelo_c="#20150e", torcida=0.9, piel=dict(a="#c4a592", b="#a07a68", rojo="#a8443a"), iris="#3d2a1a", mira=(0.35, -0.1), herida=((0.046, 0.128, 0.764), (0.009, 0.03, 0.007))), o)
    pelo(K, "#241811", largo=0.07, n=50, ancho=0.022, peina=lambda p, n: (n.x * 0.5 + 0.35, 0.9 if p.y > o[1] + 0.02 else -0.6, 0.0), alto=-0.004, cae=1.3, sem=13, casco=250, tramos=5, grosor=0.008); return K


def contador(i, o):
    """cara de hacha: larga, chupada, bigote, anteojos con un cristal menos, la mandíbula descolgada hacia un lado"""
    K = cabeza_real(i, dict(sem=36.5, edad=0.9, flaco=1.7, menton=0.9, menton_largo=1.5, nariz_larga=1.2, caballete=1.2, pomulo=0.5, frente=0.5, craneo=-0.5, boca=0.7, corre=0.011, torcida=1.0, cuenca=1.2, falta=0.3, cejas=0.9, barba=0.5, pelo_c="#15110f", piel=dict(a="#a8a090", b="#7a7064", frio="#586070"), iris="#6b6a52", mira=(-0.15, 0.2)), o)
    pelo(K, "#14110f", largo=0.06, n=44, ancho=0.02, peina=lambda p, n: (-0.9, -0.5, 0.05), cae=0.4, sem=17, casco=240, tramos=4, grosor=0.005); anteojos(K, roto=1, tuerce=0.3)
    f = F(10); f.tubo([tuple(K["M"](q)) for q in ((-0.023, 0.153, 0.7605), (-0.01, 0.167, 0.7665), (0, 0.1705, 0.767), (0.01, 0.167, 0.7665), (0.023, 0.153, 0.7605))], [0.003, 0.006, 0.0055, 0.006, 0.003]); L.blando("bigote%d" % i, f, "#17120f", r_fijo(K["bn"]), tris=80, voxel=0.003, suav=1, mat="pelo", pliegue=L.pliegues(0.0025, 60, 220)); return K


# ---- El Balón: los que cargaban el gas. Cachetes inflados, a punto de soplar
SOPLA = [((s * 0.052, 0.125, 0.757), (0.022, 0.032, 0.019), (s * 0.02, 0.012, 0.002)) for s in (-1, 1)] + [((0, 0.13, 0.715), (0.04, 0.035, 0.016), (0, 0.006, -0.012))]
def gasfiter(i, o):
    """pelado de bigotón, cachetes como globos, venas en la frente"""
    K = cabeza_real(i, dict(sem=41.2, edad=0.7, gordo=1.5, nariz_ancha=1.5, nariz_larga=0.4, orejas=0.5, boca=0.2, labios=1.2, abre_ojo=1.7, cejas=1.2, pelo_c="#1b1411", piel=dict(a="#b98466", b="#95503f", rojo="#a83a30"), tira=SOPLA, barba=0.4, mira=(0.15, 0.15), falta=0.2), o)
    f = F(12); M = K["M"]
    for s in (-1, 1): f.tubo([tuple(M(q)) for q in ((0.0, 0.172, 0.7665), (s * 0.014, 0.170, 0.765), (s * 0.028, 0.158, 0.755), (s * 0.037, 0.153, 0.7375))], [0.0075, 0.0095, 0.0075, 0.002])
    L.blando("bigote%d" % i, f, lambda p, n: mezcla("#1d1511", "#070505", 0.5 + 0.7 * nz(V((p.x * 300, p.y * 80, p.z * 300)))), r_fijo(K["bn"]), tris=130, voxel=0.003, suav=1, mat="pelo", pliegue=L.pliegues(0.003, 50, 220)); pelo(K, "#17110e", largo=0.012, n=1, casco=220, sem=3, mascara=lambda T: rampa(0.865, 0.85, T[:, 2]) * rampa(0.09, 0.08, T[:, 1])); return K


def repartidor(i, o):
    """joven colorín de jockey al revés: pecas, un ojo reventado en sangre, infla un solo lado"""
    K = cabeza_real(i, dict(sem=45.9, edad=0.15, gordo=0.9, nariz_larga=0.3, menton=0.5, boca=0.5, corre=0.008, abre_ojo=1.4, cejas=0.9, pelo_c="#6a2f16", piel=dict(a="#cfa48c", b="#a96a56", rojo="#b0452f", mancha="#8a4a30"), tira=[SOPLA[0], SOPLA[2], ((-0.06, 0.12, 0.765), (0.024, 0.03, 0.022), (-0.012, 0.005, 0.004))], ojo="#a8493c", iris="#6a7a6a", mira=(-0.2, 0.2)), o)
    lin = lambda T: T[:, 2] - np.interp(T[:, 1], [-0.05, 0.0, 0.07, 0.12, 0.16], [0.79, 0.81, 0.845, 0.863, 0.868])
    casco_de(K, "jockey", lambda T: rampa(0.0, 0.004, lin(T)), lambda T: 0.007 + 0.012 * rampa(0.88, 0.93, T[:, 2]), lambda T: tinte(tinte(np.tile(rgb("#274a5c"), (len(T), 1)), "#c8bfa8", 0.9 * rampa(0.09, 0.095, T[:, 1]) * rampa(0.04, 0.035, np.abs(T[:, 0]))), "#15110f", 0.6 * rampa(0.0, 0.4, ruido(T, 22))), 340, mat="lona", post=lambda T: 0.0012 * ruido(T, 60) - 0.0015 * np.exp(-((np.abs(np.sin(np.arctan2(T[:, 0], T[:, 1] - 0.05) * 3))) / 0.06) ** 2))
    M = K["M"]; cinta("visera%d" % i, [tuple(M(q)) for q in ((0, -0.058, 0.815), (0, -0.085, 0.808), (0, -0.112, 0.792))], (0.125, 0.13, 0.085), lambda Q, N, h: np.tile(rgb("#203d4c"), (len(Q), 1)), r_fijo(K["bn"]), tris=120, arriba=(0, -0.3, 1), grosor=0.005, mat="lona")
    pelo(K, "#7a3518", largo=0.04, n=30, ancho=0.016, peina=(0, -0.3, -1), mascara=lambda T: rampa(0.83, 0.82, T[:, 2]), casco=0, sem=4); return K


def feriante(i, o):
    """señora de la feria: pañuelo amarrado, lunar, papada triple, chifla con los labios fruncidos"""
    K = cabeza_real(i, dict(sem=52.3, mujer=0.85, edad=0.9, gordo=1.7, nariz_ancha=0.9, boca=0.12, labios=2.0, abre_ojo=1.2, ojera=1.2, cejas=0.35, pelo_c="#2c211c", labio="#7c3438", piel=dict(a="#b8927c", b="#8f5d4c", rojo="#9c3d34"), tira=SOPLA + [((0, 0.165, 0.75), (0.016, 0.02, 0.012), (0, 0.009, 0))], iris="#3a2c20", mira=(0.0, 0.3)), o)
    lin = lambda T: T[:, 2] - np.interp(T[:, 1], [-0.06, 0.0, 0.05, 0.1, 0.16], [0.745, 0.765, 0.80, 0.857, 0.872])
    casco_de(K, "panuelo", lambda T: rampa(0.0, 0.004, lin(T)) * np.where((np.abs(T[:, 0]) > 0.066) & (T[:, 1] > 0.05) & (T[:, 2] < 0.835), 0, 1), lambda T: 0.006 + 0.004 * ruido(T, 20), lambda T: tinte(tinte(np.tile(rgb("#7a2f35"), (len(T), 1)), "#cdbf9c", 0.85 * rampa(0.35, 0.3, np.sqrt(((T[:, 0] * 45) % 1 - 0.5) ** 2 + ((T[:, 2] * 45 + T[:, 1] * 30) % 1 - 0.5) ** 2) * 1.5)), "#1c0f0f", 0.5 * rampa(0.0, 0.4, ruido(T, 18))), 420, mat="tela", post=lambda T: 0.003 * cresta(T, (20, 50, 30), (3, 1, 1)))
    pelo(K, "#2c211c", largo=0.06, n=14, ancho=0.014, peina=lambda p, n: (n.x, 0.6, -0.6), mascara=lambda T: rampa(0.095, 0.11, T[:, 1]), casco=0, cae=2, sem=4); return K


CARAS = [viejo, oficinista, senora, joven, ahogada, maestro]
# ---- La Camilla: los tres que esperan en la misma cama. El feliz, el viejo y el que no quiere mirar
RISA = [((s * 0.036, 0.145, 0.757), (0.024, 0.03, 0.013), (s * 0.013, -0.006, 0.013)) for s in (-1, 1)]
def feliz(i, o):
    """el que volvió a caminar: sonrisa imposible, ojos brillantes muy abiertos"""
    K = cabeza_real(i, dict(sem=81.2, edad=0.6, gordo=0.5, nariz_ancha=0.8, orejas=0.6, boca=0.12, labios=0.7, abre_ojo=2.1, ojera=0.9, cejas=0.9, pelo_c="#2c241e", ojo="#dcd3bd", iris="#4a3a26", mira=(0.0, 0.15), sangre=0.5, falta=0.1, diente="#c9ba92", piel=dict(a="#c09c86", b="#956a58", rojo="#a04a3e"), tira=RISA + [((s * 0.05, 0.13, 0.785), (0.022, 0.03, 0.018), (s * 0.004, 0.009, 0.006)) for s in (-1, 1)]), o)
    pelo(K, "#2c241e", largo=0.04, n=120, ancho=0.009, peina=(0.4, -0.8, 0.5), cae=0.4, casco=280, desorden=0.45, grosor=0.0035, sem=8, mascara=lambda T: rampa(0.1, 0.045, T[:, 1] - 0.4 * np.abs(T[:, 0]) + 0.02 * ruido(T, 60)) ); return K


def abuelo(i, o):
    """flaquísimo, boca hundida sin dientes, cejas blancas"""
    K = cabeza_real(i, dict(sem=86.6, edad=1.3, flaco=1.9, gordo=-0.6, nariz_larga=1.1, orejas=1.3, boca=0.75, labios=0.3, abre_ojo=0.9, ojera=1.6, cejas=1.0, pelo_c="#b5b0a5", ojo="#b9b5a6", iris="#8f9ba0", mira=(0.1, 0.3), sangre=0.2, falta=0.9, barba=0.5, piel=dict(a="#b9aa9e", b="#8b7670", frio="#6c6c78", rojo="#8f5450")), o)
    pelo(K, "#b3aea3", largo=0.05, n=34, ancho=0.011, peina=(0.2, -0.8, 0.1), cae=0.9, casco=170, desorden=0.6, sem=9, vuela=0.01, mascara=lambda T: rampa(0.885, 0.865, T[:, 2]) * rampa(0.085, 0.06, T[:, 1])); return K


def asustado(i, o): return cabeza_real(i, dict(sem=90.3, mujer=0.4, edad=0.2, boca=0.6, labios=0.8, abre_ojo=0.3, cejas=0.3, sangre=0.9, falta=0.05, diente="#cdbf9c", piel=dict(a="#bda9a0", b="#8d7278", frio="#656078", rojo="#8f4248"), tira=RISA), o)


CAMILLA = [feliz, abuelo, asustado]
# ---- El de Arriba: los que se quedaron en el entretecho. Boca desencajada hacia abajo, ojos de no haber visto luz
def maestro(i, o):
    """barba de semanas con yeso, frente partida"""
    K = cabeza_real(i, dict(sem=61.7, edad=0.6, flaco=1.4, gordo=-0.4, nariz_larga=0.6, menton=0.6, boca=1.15, abre_ojo=1.9, ojera=1.7, cejas=1.0, pelo_c="#4a4038", barba=1.3, ojo="#d9cfae", iris="#c9c2a0", mira=(0.0, 0.9), sangre=1.2, falta=0.35, piel=dict(a="#b3a596", b="#7d6b62", frio="#66646e", rojo="#7d3a34")), o)
    pelo(K, "#4d443a", largo=0.09, n=52, ancho=0.016, peina=(0, -1, -0.5), cae=1.4, casco=260, sem=5); return K


def vecina(i, o):
    """anciana de moño deshecho, sin dientes, mejillas hundidas"""
    K = cabeza_real(i, dict(sem=66.1, mujer=0.9, edad=1.2, flaco=1.8, gordo=-0.6, boca=1.3, labios=0.5, abre_ojo=1.6, ojera=1.9, cejas=0.2, pelo_c="#8f8a80", labio="#59353a", ojo="#c8bfa6", iris="#8d9296", mira=(0.1, 0.6), sangre=0.6, falta=0.8, piel=dict(a="#bcaea4", b="#8c7a76", frio="#6f6b7c", rojo="#85444a")), o)
    pelo(K, "#8d877c", largo=0.2, n=46, ancho=0.013, peina=lambda p, n: (n.x, -0.6, -0.8), cae=2.2, casco=240, desorden=0.5, sem=7, tramos=6, vuela=0.012); return K


def escolar(i, o):
    """joven rapado: la piel de media cabeza quedó pegada al yeso"""
    K = cabeza_real(i, dict(sem=69.9, edad=0.1, flaco=1.0, boca=1.05, corre=0.012, abre_ojo=2.0, ojera=1.5, cejas=0.8, pelo_c="#15110f", ojo="#b8483c", iris="#e0d9c0", mira=(-0.1, 0.8), sangre=1.5, herida=((0.05, 0.12, 0.765), (0.024, 0.035, 0.018)), piel=dict(a="#a8927f", b="#70584c", frio="#5e5a66", rojo="#84302c")), o)
    pelo(K, "#14100e", largo=0.012, n=1, casco=260, sem=6, mascara=lambda T: rampa(-0.005, 0.01, T[:, 0] + 0.012 * ruido(T, 40))); return K


TECHO = [maestro, vecina, escolar]
BALONES = [gasfiter, repartidor, feriante]
OFICINA = [gerente, secretaria, practicante, contador]
