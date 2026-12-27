# Metrorunners · tools/cabezas/pieles.py — las pieles de foto de la cabeza (MakeHuman, CC0: tools/blender/base/LICENCIA.txt), recortadas a la cabeza -> modelos/trajes/piel_<nombre>.js
# Uso: python3 tools/cabezas/pieles.py <carpeta con *_diffuse.png>   Nombre: sexo (f, m) + edad (joven, medio, viejo) + clara, media u oscura. Al final va el color medio de la mejilla: con él el juego la pasa al tono de cada persona.
import sys, os, io, base64
import numpy as np
from PIL import Image
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "modelos", "trajes")
U0, U1, V0, V1 = 0.64, 0.996, 0.146, 0.822        # recorte: el mismo de js/juego/cabeza.js (CABEZA.foto)
for s, fs in (("f", "female"), ("m", "male")):
    for e, fe in (("joven", "young"), ("medio", "middleage"), ("viejo", "old")):
        for t, ft in (("clara", "lightskinned_%s_diffuse"), ("media", "lightskinned_%s_diffuse" + ("3" if fe == "young" else "2")), ("oscura", "darkskinned_%s_diffuse")):
            im = Image.open(os.path.join(D, fe + "_" + ft % fs + ".png")).convert("RGB"); W, H = im.size
            q = im.crop((round(U0 * W), round((1 - V1) * H), round(U1 * W), round((1 - V0) * H))).resize((729, 1384), Image.LANCZOS); a = np.asarray(q); h, w = a.shape[:2]
            z = np.concatenate([a[int(h * y - 14):int(h * y + 14), int(w * .66 - 14):int(w * .66 + 14)].reshape(-1, 3) for y in (0.38, 0.62)]); c = np.median(z, 0)
            b = io.BytesIO(); q.save(b, "WEBP", quality=86, method=6); n = s + "_" + e + "_" + t
            open(os.path.join(R, "piel_" + n + ".js"), "w").write('"use strict";CABEZA_PIEL("%s",[%s],"data:image/webp;base64,%s");\n' % (n, ",".join("%.4f" % (x / 255) for x in c), base64.b64encode(b.getvalue()).decode())); print(n, q.size, len(b.getvalue()) // 1024, "KB", c)
