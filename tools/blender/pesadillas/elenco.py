# Metrorunners · tools/blender/pesadillas/elenco.py — el elenco: cada cara con su edad, huesos, piel, pelo y pinta. Cada una es una persona distinta.
# CARAS[i](i, origen) arma la cabeza i. Las comparten todas las Pesadillas de forma humana: el juego elige cuáles muestra cada individuo.
from caras import *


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


CARAS = [viejo, oficinista, senora, joven, ahogada, maestro]
