# Metrorunners · tools/cabezas/cuencas.py — las fotos de piel traen pintada la sombra de las cuencas y restos de cejas: con la luz del juego quedaban como manchas pardas sobre los párpados.
# Aplana solo lo suave (la sombra) hacia el tono de la piel de alrededor; poros, venas y arrugas quedan. Correr UNA vez después de pieles.py.
# Uso: python3 tools/cabezas/cuencas.py [cuánto, 0 a 1]
import sys, os, io, re, base64, glob
import numpy as np
from PIL import Image, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "modelos", "trajes"); Q = float(sys.argv[1]) if len(sys.argv) > 1 else 0.8
def borra(a, s):  # desenfoque de un arreglo de 0 a 255
    f = lambda c: np.asarray(Image.fromarray(np.clip(c, 0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(s))).astype("float32")
    return f(a) if a.ndim == 2 else np.dstack([f(a[..., k]) for k in range(3)])
for p in sorted(glob.glob(os.path.join(R, "piel_*.js"))):
    s = open(p).read(); m = re.search(r"data:image/webp;base64,([^\"]+)", s); im = Image.open(io.BytesIO(base64.b64decode(m[1]))).convert("RGB")
    a = np.asarray(im).astype("float32"); h, w = a.shape[:2]; y, x = np.mgrid[:h, :w]
    k = np.zeros((h, w), "float32")
    for cy in (0.445, 0.555): k = np.maximum(k, np.clip(1.6 - 1.6 * (((x / w - 0.535) / 0.072) ** 2 + ((y / h - cy) / 0.047) ** 2), 0, 1))
    k = borra(k * 255, 5) / 255; fuera = (k < 0.02) & (abs(x / w - 0.54) < 0.16) & (abs(y / h - 0.5) < 0.14); g = fuera * 255.0
    piel = borra(a * fuera[..., None], 45) / np.maximum(borra(g, 45)[..., None] / 255, 0.02); suave = np.maximum(borra(a, 7), 8)
    o = a * (1 + (k * Q)[..., None] * (np.clip(piel / suave, 0.85, 2.2) - 1))
    b = io.BytesIO(); Image.fromarray(np.clip(o, 0, 255).astype("uint8")).save(b, "WEBP", quality=88, method=6)
    open(p, "w").write(s[:m.start(1)] + base64.b64encode(b.getvalue()).decode() + s[m.end(1):]); print(os.path.basename(p), len(m[1]) // 1365, "->", len(b.getvalue()) // 1024, "KB")
