# Metrorunners · tools/blender/trajes/chaqueta_cantante.py — la chaqueta de la vocación cantante, de tela.
# Venía horneada como material liso (el juego reconoce la tela por lo mate: gente-trama.js, TRAMA_CLASE.voc) y con las sombras de los tirantes viejos pintadas encima: parecía plástico inflado.
#  · modelo: la aspereza de la chaqueta sube a la de tela, así recibe el hilo; · color de los cuatro niveles: un tono por zona (cuerpo, canesú, franjas), y de la pintura vieja quedan solo pliegues y costuras.
# Uso, después de hornear los colores y de piel_limpia.py: python tools/blender/trajes/chaqueta_cantante.py   y luego npm run modelos p_cantante y npm run trajes c_cantante. Se puede repetir.
import io, json, os, struct, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cuerpo as C
from cubrenuca import RAIZ, sueltas

TONOS = {1: ("#7a3064", "#918b7e"), 2: ("#742059", "#989285"), 3: ("#4d1d43", "#6d6a63"), 4: ("#7a205f", "#a8a294")}   # cuerpo y canesú de cada nivel; el cuerpo, en el matiz que tiñe el color del jugador (acento, js/config-tonos.js) y no tan oscuro que no se note
MUGRE = {1: 0.30, 2: 0.26, 3: 0.32, 4: 0.12}
MATE = 0.93
ruta = os.path.join(RAIZ, "modelos", "p_cantante.glb"); G = C.lee(ruta); P, T = G["P"].astype(float), G["T"]; r, _ = sueltas(P, T); dom = np.array(G["huesos"])[G["J"][np.arange(len(P)), G["W"].argmax(1)]]
piezas = [k for k in np.unique(r) if (r == k).sum() > 500 and P[r == k, 2].min() > 0.7 and 1.2 < P[r == k, 2].max() < 1.34 and not (dom[r == k] == "pack").any()]; assert len(piezas) == 3, piezas   # torso y dos mangas
mio = np.isin(r[T[:, 0]], piezas); caja, ss = C._caja, C._ss


def crece(A, s, libre, pasos):
    """extiende A desde s hacia lo que no usa nadie: los bordes no se mezclan con otra pieza"""
    A = A.copy(); s = s.copy()
    for _ in range(pasos):
        suma, c = np.zeros_like(A), np.zeros(s.shape, np.float32)
        for e in ((0, 1), (0, -1), (1, 0), (-1, 0)): q = np.roll(s, e, (0, 1)); suma += np.roll(A, e, (0, 1)) * q[..., None]; c += q
        n = libre & ~s & (c > 0); A[n] = suma[n] / c[n][:, None]; s |= n
    return A, s


def zonas(R):
    A, ok = C.raster(dict(G, T=T[mio]), R); _, otros = C.raster(dict(G, T=T[~mio]), R); return A, ok, ~otros


R = 2048; A, ok, libre = zonas(R); X, Y, Z = A[..., 0], A[..., 1], A[..., 2]; base = C.imagen(G, 0)
if base.shape[0] != R: k = R // base.shape[0]; base = base.repeat(k, 0).repeat(k, 1)
cob = np.maximum(caja(ok.astype(np.float32), 2), 1e-3); F = caja(base * ok[..., None], 2) / cob[..., None]; H, S, V = C._hsv(np.clip(F, 0, 1))
claro = ok & (S < 0.27); cinta = claro & (F[..., 2] > F[..., 0] + 0.004) & (Z < 1.18) & (np.abs(X) > 0.13)   # la cinta gris del remiendo es fría; el canesú y las franjas, cálidos
blanco = np.clip(caja((claro & ~cinta).astype(np.float32), 2) / cob, 0, 1); blanco = ss(0.35, 0.65, blanco) * ok; remiendo = ss(0.35, 0.65, caja(cinta.astype(np.float32), 2) / cob) * ok
bw = (np.clip(base, 0, 1) ** 2.2) @ np.array([0.2126, 0.7152, 0.0722], np.float32)
def media(a, w, n): return caja(a * w, n) / np.maximum(caja(w.astype(np.float32), n), 1e-3)
det = np.ones_like(bw)
for w in (ok & (blanco > 0.5), ok & (blanco <= 0.5) & (remiendo < 0.5)):   # cada zona contra sí misma: si no, el borde entre dos colores sale con halo
    cerca, lejos = media(bw, w, 6), media(bw, w, 34); q = np.clip(bw / np.maximum(cerca, 1e-3), 0.80, 1.16) * np.clip((cerca / np.maximum(lejos, 1e-3)) ** 0.35, 0.86, 1.10); det[w] = q[w]
sombra = ss(0.045, 0.06, np.abs(X)) * ss(0.14, 0.125, np.abs(X)) * ss(0.0, 0.03, Y) * ss(0.98, 1.02, Z); det = 1 + (det - 1) * (0.75 - 0.65 * sombra)   # ahí quedaba la sombra de los tirantes viejos
rng = np.random.default_rng(11); ru = np.zeros_like(Z)
for n, a in ((9, 0.6), (31, 0.4)): g = rng.random((n, n)).astype(np.float32); ru += a * g[(X * n * 2.1 + Z * n * 0.7).astype(int) % n, (Z * n * 1.9 + Y * n * 1.3).astype(int) % n]
uso = 0.86 + 0.28 * caja(ru, 6); mugre = np.clip(0.10 + 0.9 * ss(0.50, 0.72, caja(ru, 10)) * (0.35 + 0.65 * ss(1.12, 0.86, Z)), 0, 1)   # roce y mugre: más abajo y en los antebrazos
torso = C.raster(dict(G, T=T[r[T[:, 0]] == max(piezas, key=lambda k: (r == k).sum())]), R)[1]; punto = ss(1.275, 1.29, Z) * torso; pretina = ss(0.945, 0.935, Z) * torso   # de punto: el cuello un poco más oscuro, la pretina casi negra (detrás asoma el pantalón)
for n, (cuerpo, canesu) in TONOS.items():
    f = os.path.join(RAIZ, "modelos", "trajes", "c_cantante_%d.webp" % n); L = np.asarray(Image.open(f).convert("RGB")).astype(np.float32) / 255; lin = L ** 2.2
    c = C.hx(cuerpo) * (1 - 0.28 * punto[..., None]); c = c + (C.hx(canesu) - c) * blanco[..., None]; c = c + (C.hx("#2b2429") - c) * pretina[..., None]; c = c * (det * uso)[..., None]; c = c + (C.hx("#3f362c") - c) * (mugre * MUGRE[n])[..., None]; c = c + (lin - c) * remiendo[..., None]
    out = np.where(ok[..., None], c, lin); out, _ = crece(out, ok, libre, 8); Image.fromarray((np.clip(out, 0, 1) ** (1 / 2.2) * 255 + 0.5).astype(np.uint8)).save(f, quality=92, method=6); print(f)

b = bytearray(open(ruta, "rb").read()); l = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + l]); e = j["meshes"][0]["extras"]
if not e.get("chaqueta"):   # el modelo, una sola vez
    im = j["images"][2]; v = j["bufferViews"][im["bufferView"]]; s = 28 + l + v.get("byteOffset", 0); M = np.asarray(Image.open(io.BytesIO(bytes(b[s:s + v["byteLength"]]))).convert("RGB")).astype(np.float32) / 255; W = M.shape[0]; assert v["byteOffset"] + v["byteLength"] <= len(b)
    _, k, lib = zonas(W); B = M.copy(); g = M[..., 1]; B[..., 1] = np.clip(MATE + (g - np.median(g[k])) * 0.15, 0.89, 0.97); B[..., 2] = 0; B, k = crece(B, k, lib, 6); N = np.where(k[..., None], B, M)
    o = io.BytesIO(); Image.fromarray((np.clip(N, 0, 1) * 255 + 0.5).astype(np.uint8)).save(o, "WEBP" if "webp" in im["mimeType"] else "JPEG", quality=93)
    d = o.getvalue()
    if len(d) <= v["byteLength"]: b[s:s + len(d)] = d
    else:
        while len(b) % 4: b += b"\0"
        v["byteOffset"] = len(b) - 28 - l; b += d; b += b"\0" * (-len(b) % 4)
    v["byteLength"] = len(d); j["buffers"][0]["byteLength"] = len(b) - 28 - l; e["chaqueta"] = 1; t = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode(); t += b" " * (-len(t) % 4); z = b[28 + l:]
    open(ruta, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(z)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(z), 0x004E4942) + bytes(z)); print(ruta, "listo", len(d))
