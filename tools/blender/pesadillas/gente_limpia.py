# LA GENTE — quita el camuflaje: la ropa quedó horneada con arrugas en ondas y manchas de sangre seca que, repetidas por cientos, parecen uniforme.
# Alisa solo la tela (la piel se reconoce por su rugosidad), apaga las manchas y baja el relieve de las ondas. No necesita Blender.
# Uso, una sola vez después de "hacer.py -- gente": python3 tools/blender/pesadillas/gente_limpia.py, y luego "npm run trajes t_p_gente"
import io, json, os, struct
import numpy as np
from PIL import Image
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "modelos", "trajes", "t_p_gente.glb")


def suave(x, r):
    """tres pasadas de promedio de radio r, a un cuarto de tamaño: casi una campana"""
    h, w = x.shape; y = np.asarray(Image.fromarray(x.astype(np.float32)).resize((w // 4, h // 4), Image.BOX), np.float64)
    for _ in range(3):
        for _ in range(2): p = np.cumsum(np.pad(y, ((r + 1, r), (0, 0)), "edge"), 0); y = ((p[2 * r + 1:] - p[:-2 * r - 1]) / (2 * r + 1)).T
    return np.asarray(Image.fromarray(y.astype(np.float32)).resize((w, h), Image.BILINEAR))


def borra(a, m, s):
    """desenfoque que no mezcla con lo que está fuera de la máscara"""
    r = max(1, round(s / 4)); d = np.maximum(suave(m, r), 1e-5); return np.stack([suave(a[..., c] * m, r) / d for c in range(3)], -1)


def limpia(col, nor, rug):
    c = np.asarray(col, np.float32); r = np.asarray(rug.resize(col.size), np.float32)[..., 0] / 255; n = np.asarray(nor.resize(col.size), np.float32)
    piel = np.clip((r - 0.05) / 0.05, 0, 1) * (1 - np.clip((r - 0.2) / 0.1, 0, 1)); hay = (c.max(-1) > 14).astype(np.float32)
    rojo = np.clip((c[..., 0] - np.maximum(c[..., 1], c[..., 2]) - 10) / 25, 0, 1)   # la sangre seca; la ropa que es roja entera vuelve sola, porque no tiene otra cosa al lado
    tela = hay * (1 - piel); base = borra(c, tela * (1 - 0.85 * rojo) + 1e-3 * tela, 13); lum = c.mean(-1, keepdims=True); media = borra(np.repeat(lum, 3, -1), tela + 1e-6, 14)
    nueva = base * np.clip(1 + 0.3 * (lum / np.maximum(media, 6) - 1), 0.75, 1.25); t = tela[..., None]
    return Image.fromarray(np.clip(c * (1 - t) + nueva * t, 0, 255).astype(np.uint8)), Image.fromarray(np.clip(n * (1 - t) + (n * 0.45 + np.array([128, 128, 255]) * 0.55) * t, 0, 255).astype(np.uint8)).resize(nor.size)


def main():
    b = open(G, "rb").read(); l = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + l]); B = b[28 + l:]
    if j["asset"].get("extras", {}).get("limpia"): raise SystemExit("ya está limpia")
    V = j["bufferViews"]; D = [B[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]] for v in V]; I = [im["bufferView"] for im in j["images"]]
    col, nor, rug = (Image.open(io.BytesIO(D[i])).convert("RGB") for i in I); col, nor = limpia(col, nor, rug)
    for i, im, k in ((0, col, dict(format="WEBP", quality=92)), (1, nor, dict(format="JPEG", quality=92))): o = io.BytesIO(); im.save(o, **k); D[I[i]] = o.getvalue()
    n = b""
    for v, d in zip(V, D): v["byteOffset"] = len(n); v["byteLength"] = len(d); n += d + b"\0" * (-len(d) % 4)
    j["buffers"][0]["byteLength"] = len(n); j["asset"].setdefault("extras", {})["limpia"] = 1; t = json.dumps(j, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4)
    open(G, "wb").write(struct.pack("<4sII", b"glTF", 2, 28 + len(t) + len(n)) + struct.pack("<I4s", len(t), b"JSON") + t + struct.pack("<I4s", len(n), b"BIN\0") + n); print("limpia", len(b), "->", 28 + len(t) + len(n))


if __name__ == "__main__": main()
