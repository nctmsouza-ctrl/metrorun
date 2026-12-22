# LAS POLILLAS DEL APAGÓN — la nube es de polillas de ceniza (se dibuja por código en js/juego/pesadillas-polillas.js);
# acá solo van las caras que la nube arma cuando toma forma de persona: gente que se quedó dormida en el apagón, pálida y con ceniza.
# Al estilo de los jefes (2026-12-21): cara a la vista, sin objetos. Malla rígida, el juego separa las tres caras por su lugar en la fila.
import caras as _C
from vestir import *
HU = {"raiz": (None, (0, 0, 1.0))}
LUG = fila_caras(range(3), HU, raiz="raiz")
PU = {}
TEX = 2048
CENIZA = dict(a="#cfc8be", b="#a49c94", frio="#8a8c98", rojo="#8c5a54", mancha="#6e6a68", sucio=0.55)


def dormida(i, c):
    K = _C.cabeza_real(i, dict(sem=12.4, mujer=1.0, edad=0.45, flaco=1.2, boca=0.35, abre_ojo=0.25, ojera=1.5, cejas=0.4, pelo_c="#1a1512", labio="#6b4a4e", iris="#7d8288", ojo="#cbbfb0", sangre=0.0, piel=CENIZA), c, tris=1700)
    _C.pelo(K, "#17120f", largo=0.16, n=36, ancho=0.02, peina=lambda p, n: (n.x * 0.4, -1, -0.6), cae=1.6, casco=300, desorden=0.25, sem=5, tramos=5, vuela=0.004)


def ciego(i, c):
    K = _C.cabeza_real(i, dict(sem=31.7, mujer=0.0, edad=0.7, flaco=1.5, boca=0.55, abre_ojo=1.6, ojera=1.8, cejas=0.3, pelo_c="#3a3530", labio="#5e4446", iris="#c9c6c0", ojo="#d8d2c6", sangre=0.0, piel=CENIZA), c, tris=1700)
    _C.pelo(K, "#4a443e", largo=0.01, n=1, casco=280, sem=9, alto=-0.006)


def grita(i, c):
    K = _C.cabeza_real(i, dict(sem=57.2, mujer=0.3, edad=0.25, flaco=1.3, boca=1.0, labios=1.1, abre_ojo=1.3, ojera=1.4, cejas=0.5, pelo_c="#15100d", labio="#5a3236", iris="#6d5a48", ojo="#cdbfae", sangre=0.2, piel=CENIZA), c, tris=1700)
    _C.pelo(K, "#15100d", largo=0.01, n=1, casco=300, sem=3, alto=0.008)


def arma():
    for i, c in enumerate(LUG): (dormida, ciego, grita)[i](i, c); print("cara", i)
