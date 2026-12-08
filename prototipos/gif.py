# Arma el GIF a partir de los cuadros PNG. Uso: python gif.py <carpeta> <salida.gif> <fps> [ancho=800]
import sys, os
from PIL import Image
d, outp, fps = sys.argv[1], sys.argv[2], float(sys.argv[3])
W = int(sys.argv[4]) if len(sys.argv) > 4 else 800
files = sorted(f for f in os.listdir(d) if f[0].isdigit() and f.endswith('.png'))
frames = []
for f in files:
    im = Image.open(os.path.join(d, f)).convert('RGB')
    im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    frames.append(im)
# paleta común (más estable que una por cuadro) tomada de varios cuadros
probe = Image.new('RGB', (W, frames[0].height * 4))
for k, idx in enumerate([0, len(frames) // 4, len(frames) // 2, 3 * len(frames) // 4]):
    probe.paste(frames[idx], (0, k * frames[0].height))
pal = probe.quantize(colors=255, method=Image.MEDIANCUT)
q = [f.quantize(palette=pal, dither=Image.FLOYDSTEINBERG) for f in frames]
q[0].save(outp, save_all=True, append_images=q[1:], duration=round(1000 / fps), loop=0, optimize=True)
print(outp, len(q), 'cuadros', round(os.path.getsize(outp) / 1e6, 1), 'MB')
