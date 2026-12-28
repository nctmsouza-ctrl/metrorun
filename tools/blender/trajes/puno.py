"""Puño tejido de las chaquetas (cantante, grafitera, ingeniero, médica y veterinario). El modelo base cierra la manga en una bola de 9 cm y el guante, que mide la mitad, salía de la punta.
Aquí la tela se recoge sobre la muñeca y cae apenas sobre un puño con canaletas que ciñe el guante. El puño es malla nueva (deforma.agrega) y toma el color de la propia manga, así cambia con cada nivel.
Una vez por cuerpo, al final de todas las recetas; luego npm run modelos p_X y lo tapado de los cuatro niveles.
Uso: python3 tools/blender/trajes/puno.py grafitera [entrada.glb salida.glb]"""
import os
import sys
import numpy as np
from PIL import Image
from deforma import Cuerpo, ss
VOC = sys.argv.pop(1); M = Cuerpo(VOC, "puno"); P = M.P; antes = P.copy()
AX, AY = 0.2045, 0.007                 # centro del guante en la muñeca
ARRIBA, ABAJO = 0.756, 0.717           # el puño, de alto a bajo
RX, RY = 0.0285, 0.0325                # radios del puño abajo; arriba abre 4 mm
CAN, VUELTA = 20, 60                  # canaletas y puntos por vuelta
TEX = [np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "modelos", "trajes", "c_%s_%d.webp" % (VOC, n))).convert("RGB"), float) for n in (1, 2, 3, 4)]
VP, VN, VU, VT, VW = [], [], [], [], []; nv = 0
for s in (1, -1):
    m = M.pieza(lambda a, b: b[2] > 1.15 and a[2] < 0.76 and (a[0] > 0.04 if s > 0 else b[0] < -0.04) and max(abs(a[0]), abs(b[0])) < 0.28 and b[2] < 1.26)
    # la tela: baja con su ancho, da la vuelta sobre el puño y la bola queda guardada adentro
    i = np.nonzero(m & (P[:, 2] < 0.79))[0]; x, y, z = P[i, 0] * s - AX, P[i, 1] - AY, P[i, 2]; r = np.hypot(x, y); t = np.arctan2(y, x)
    ro = 1 / np.hypot(np.cos(t) / (RX + 0.004), np.sin(t) / (RY + 0.004)); k = 1 - ss(0.751, 0.774, z)
    nr = np.minimum(r, r + (ro + 0.0015 - r) * k); d = 1 - ss(0.738, 0.751, z); nr = nr * (1 - d) + np.minimum(nr, ro - 0.007) * d; f = nr / np.maximum(r, 1e-6)
    P[i, 0] = s * (AX + x * f); P[i, 1] = AY + y * f; P[i, 2] = np.where(z < 0.751, 0.751 - (0.751 - z) * 0.25, z)
    # de dónde saca el color: el retazo parejo que más se parece al color de la manga a la luz en los cuatro niveles, ida y vuelta para no cruzar costuras de la textura
    T = M.T[m[M.T[:, 0]]]; c = antes[T].mean(1); U = M.vista(M.j["meshes"][0]["primitives"][0]["attributes"]["TEXCOORD_0"]) / 65535.0
    e = U[T]; ar = np.abs((e[:, 1, 0] - e[:, 0, 0]) * (e[:, 2, 1] - e[:, 0, 1]) - (e[:, 1, 1] - e[:, 0, 1]) * (e[:, 2, 0] - e[:, 0, 0])); la = np.sqrt(ar) * 0.30; cu = e.mean(1)
    col = np.concatenate([[t[tuple(np.clip((cu[:, ::-1] * t.shape[0]).astype(int) + d, 0, t.shape[0] - 1).T)] for d in ((0, 0), (4, 4), (-4, 4), (4, -4), (-4, -4))] for t in TEX], 2); me = col.mean(0); va = col.std(0).sum(1)
    cerca = (c[:, 2] > 0.76) & (c[:, 2] < 0.92); meta = np.quantile(me[cerca], 0.75, axis=0); g = np.nonzero((c[:, 2] > 0.722) & (c[:, 2] < 0.92) & (ar > np.quantile(ar[cerca], 0.5)))[0]
    q = g[(np.abs(me[g] - meta).sum(1) + va[g]).argmin()]; cu, la = cu[q], la[q]
    if s > 0: der = cu, la
    elif VOC == "veterinario": cu, la = der   # su manga izquierda va bajo el brazal de cuero y ahí la textura salió gris
    print(VOC, s, "retazo uv", cu.round(4), "lado %.4f" % la)
    # el puño: filas (alto, radio extra, cuánto se marca la canaleta)
    F = [(ARRIBA + 0.002, 0.0015, 0.3), (ARRIBA - 0.004, 0.004, 1), (0.744, 0.0034, 1), (0.731, 0.0014, 1), (ABAJO + 0.002, 0.0, 0.9), (ABAJO, -0.0012, 0.5), (ABAJO + 0.003, -0.0045, 0)]
    a = np.linspace(0, 2 * np.pi, VUELTA + 1); on = 0.5 + 0.5 * np.cos(a * CAN); A = []
    for h, ex, g in F: ex2 = ex - 0.0024 * g * (1 - on); A.append(np.c_[s * (AX + np.cos(a) * (RX + ex2)), AY + np.sin(a) * (RY + ex2), np.full_like(a, h)])
    A = np.array(A); nf, na = A.shape[:2]; tri = []
    for b in range(nf - 1):
        for w in range(na - 1): v = b * na + w; tri += [(v, v + na, v + 1), (v + 1, v + na, v + na + 1)] if s > 0 else [(v, v + 1, v + na), (v + 1, v + na + 1, v + na)]
    Q = A.reshape(-1, 3); tri = np.array(tri); fn = np.cross(Q[tri[:, 1]] - Q[tri[:, 0]], Q[tri[:, 2]] - Q[tri[:, 0]]); N = np.zeros_like(Q)
    for w in range(3): np.add.at(N, tri[:, w], fn)
    N = N.reshape(A.shape); N[:, 0] += N[:, -1]; N[:, -1] = N[:, 0]; N = N.reshape(-1, 3); N /= np.linalg.norm(N, axis=1)[:, None]
    va = np.abs((a / (2 * np.pi) * 8) % 2 - 1); vh = np.array([(ARRIBA - h) / (ARRIBA - ABAJO) for h, _, _ in F]); uv = np.stack([np.broadcast_to(cu[0] + (va - 0.5) * la, (nf, na)), np.broadcast_to(cu[1] + (vh[:, None] - 0.5) * la, (nf, na))], 2).reshape(-1, 2)
    wr = 0.5 * (1 - ss(0.712, 0.754, Q[:, 2])) ** 1.5; print("muñeca", wr.mean().round(3));   # bajo 0.25 de promedio: con más, manos.js la cree parte del guante viejo y la saca
    VP.append(Q); VN.append(N); VU.append(uv); VT.append(tri + nv); VW.append((s, wr)); nv += len(Q)
M.gira(np.linalg.norm(P - antes, axis=1) > 2e-4, antes)
cero = [np.zeros(len(w)) for _, w in VW]; pes = {"elR": np.r_[1 - VW[0][1], cero[1]], "wrR": np.r_[VW[0][1], cero[1]], "elL": np.r_[cero[0], 1 - VW[1][1]], "wrL": np.r_[cero[0], VW[1][1]]}
P = np.concatenate(VP); out = np.einsum("ij,ij->i", np.concatenate(VN)[:VUELTA], P[:VUELTA] - np.array([AX, AY, 0])); print("normales hacia afuera:", (out > 0).mean())
M.agrega(P, np.concatenate(VN), np.concatenate(VU), np.concatenate(VT), pes)
