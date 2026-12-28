# Madera de las armas: con la luz del juego el nogal salía salmón y liso. Baja el tono, le quita rojo y marca la veta que ya trae la textura.
# Uso, una sola vez por arma recién horneada: python tools/madera.py a_cerrojo …; después npm run modelos a_cerrojo. Necesita numpy, scipy y pillow.
import io, json, os, struct, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "modelos")


def nogal(A):
    a = A.astype(np.float32) / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a.max(2); mn = a.min(2); s = (mx - mn) / (mx + 1e-4); h = (g - b) / (mx - mn + 1e-4) # 0 rojo, 1 amarillo
    m = (r > g) & (g > b) & (s > .33) & (h > .22) & (h < .60) & (mx > .10)
    m = nd.binary_opening(nd.binary_closing(m, iterations=4), iterations=3) # la empuñadura va grabada a cuadritos: se cierra antes; lab, n = nd.label(m); tam = np.bincount(lab.ravel()); tam[0] = 0; m = nd.binary_dilation((tam > 3000)[lab], iterations=3) # solo tablas enteras, no manchas de óxido
    l = a @ np.float32([.3, .59, .11]); p = m.astype(np.float32); base = nd.gaussian_filter(l * p, 14) / (nd.gaussian_filter(p, 14) + 1e-4); veta = l / (base + 1e-3) - 1
    k = .66 * np.clip(1 + 1.9 * veta, .35, 1.75); gris = l[..., None]; c = (gris + (a - gris) * .80) * np.float32([.98, 1.03, 1.0]) * (k / np.clip(1 + veta, .3, 3))[..., None]
    w = nd.gaussian_filter(p, 1.2)[..., None]; return np.uint8(np.clip(a + (c - a) * w, 0, 1) * 255 + .5), m.mean()


for q in sys.argv[1:]:
    f = os.path.join(DIR, q + ".glb"); b = open(f, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]
    mat = j["materials"][0]; e = mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]; x = j["textures"][e]; im = x.get("source", x.get("extensions", {}).get("EXT_texture_webp", {}).get("source")); vi = j["images"][im]["bufferView"]
    P = [B[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]] for v in j["bufferViews"]]; I = Image.open(io.BytesIO(P[vi])); A, parte = nogal(np.array(I.convert("RGB")))
    if mat.get("extras", {}).get("nogal"): print(q, "ya estaba"); continue
    s = io.BytesIO(); Image.fromarray(A).save(s, "WEBP", quality=90, method=6); P[vi] = s.getvalue(); mat.setdefault("extras", {})["nogal"] = 1
    o = b""
    for v, d in zip(j["bufferViews"], P): o += b"\0" * (-len(o) % 4); v["byteOffset"] = len(o); v["byteLength"] = len(d); o += d
    o += b"\0" * (-len(o) % 4); j["buffers"][0]["byteLength"] = len(o); t = json.dumps(j, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4)
    open(f, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(o)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(o), 0x004E4942) + o); print(q, "madera %.0f%%" % (parte * 100), len(b), "->", os.path.getsize(f))
