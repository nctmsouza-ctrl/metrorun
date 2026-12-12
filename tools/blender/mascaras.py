# Metrorunners · tools/blender/mascaras.py — máscaras de gas y respiradores de cada vocación (personajes v8). Lo llama personajes.py.
import math
from mathutils import Vector, Euler, noise
import personaje_lib as L
from personaje_lib import F, blando, duro, rigido, r_fijo, ss, mezcla, hexc


def mascara(voc):
    """arma las piezas de la vocación 'voc' sobre la cabeza (medidas de modelado, antes del ajuste CV_CABEZA)"""
    fn = VOC.get(voc)
    if fn: fn()


VOC = {}
