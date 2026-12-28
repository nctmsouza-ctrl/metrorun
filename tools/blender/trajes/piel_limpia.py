# Metrorunners · tools/blender/trajes/piel_limpia.py — la piel de las vocaciones, sin manchas. Dos fallas del modelo base:
#  · el relleno de la textura de materiales alrededor de la piel era de tela; en las puntas se mezclaba con ella y dejaba manchitas café en triángulo (las seis);
#  · el pelo pintado sobre la frente, con el borde roto, que el dibujo tomaba por plástico y brillaba (PINTADO): pasa a cuero cabelludo, piel algo más oscura.
# En la MÉDICA además hunde los trozos de capucha que cruzaban la frente y baja unos milímetros la coronilla, que asomaba por la costura; encima van hebras (js/juego/pelo-jugables.js, tipo «frente»).
# Uso, después de hornear los colores: python tools/blender/trajes/piel_limpia.py cantante ...   y luego npm run modelos p_cantante y npm run trajes c_cantante. Se puede repetir.
import io, json, os, struct, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cuerpo as C
from cubrenuca import RAIZ, sueltas

PINTADO = ("medica", "cantante")
for voc in sys.argv[1:]:
    ruta = os.path.join(RAIZ, "modelos", "p_%s.glb" % voc); G = C.lee(ruta); P, T = G["P"].astype(float), G["T"]; r, _ = sueltas(P, T); uv = G["uv"].astype(float); uv = uv / 65535 if uv.max() > 1.5 else uv
    piel = max((k for k in set(r) if P[r == k, 2].max() > 1.55 and P[r == k, 2].min() < 1.3 and (r == k).sum() < 2000), key=lambda k: (r == k).sum()); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

    W = 2048; alto = np.zeros((W, W)); ad = np.zeros((W, W)); hay = np.zeros((W, W), bool)   # qué lugar de la cabeza le toca a cada punto de la textura
    for t in T[r[T[:, 0]] == piel]:
        if P[t, 2].max() < 1.49: continue
        q = uv[t] * W; lo = np.floor(q.min(0)).astype(int) - 2; hi = np.ceil(q.max(0)).astype(int) + 3; x, y = np.meshgrid(np.arange(lo[0], hi[0]) + .5, np.arange(lo[1], hi[1]) + .5); D = (q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (q[1, 1] - q[0, 1])
        if abs(D) < 1e-9: continue
        a = ((x - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (y - q[0, 1])) / D; b = ((q[1, 0] - q[0, 0]) * (y - q[0, 1]) - (x - q[0, 0]) * (q[1, 1] - q[0, 1])) / D; m = (a > -.12) & (b > -.12) & (a + b < 1.12)
        f, c = y[m].astype(int) % W, x[m].astype(int) % W; w = np.c_[1 - a[m] - b[m], a[m], b[m]]; alto[f, c] = w @ P[t, 2]; ad[f, c] = w @ P[t, 1]; hay[f, c] = True
    def cubre(W, cuales):
        """qué puntos de una textura de lado W usan esos triángulos"""
        m = Image.new("L", (W, W), 0); d = ImageDraw.Draw(m)
        for t in T[cuales]: d.polygon([tuple(x) for x in uv[t] * W], fill=1)
        return np.asarray(m) > 0
    def orilla(A, pasos):
        """el relleno alrededor de la piel era de tela: en las puntas se mezclaba con ella y dejaba manchas. Se rellena con el color de la piel vecina"""
        W = A.shape[0]; de = r[T[:, 0]] == piel; libre = ~cubre(W, ~de); s = cubre(W, de); A = A.astype(float)
        for _ in range(pasos):
            suma = np.zeros_like(A); c = np.zeros(s.shape)
            for e in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)): q = np.roll(s, e, (0, 1)); suma += np.roll(A, e, (0, 1)) * q[..., None]; c += q
            n_ = libre & ~s & (c > 0); A[n_] = suma[n_] / c[n_][:, None]; s = s | n_
        return A
    for n in "1234":
        f = os.path.join(RAIZ, "modelos", "trajes", "c_%s_%s.webp" % (voc, n)); im = Image.open(f).convert("RGB"); A = np.asarray(im).astype(float); B = np.asarray(im.filter(ImageFilter.GaussianBlur(3))).astype(float); L = B.mean(2)
        ref = np.median(A[hay & (alto > 1.505) & (alto < 1.525) & (ad > 0.05)], axis=0); k = ss(1.535, 1.556, alto); fino = (ref.mean() > 80) * np.random.default_rng(3).normal(0, 2.5, (W, W, 1))
        nuevo = ref * (1 - (0.34 if ref.mean() > 80 else 0.06) * k[..., None]) + fino; w = (voc in PINTADO) * hay * np.maximum(ss(1.524, 1.534, alto), ss(0.80, 0.62, L / ref.mean()) * ss(1.497, 1.503, alto) * (ad > -0.02))   # desde ahí arriba, y las manchas sueltas de la frente
        Image.fromarray(np.clip(orilla(A * (1 - w[..., None]) + nuevo * w[..., None], 10), 0, 255).astype(np.uint8)).save(f, quality=92, method=6); print(f, int((w > 0.5).sum()), "puntos", ref.round())

    b = bytearray(open(ruta, "rb").read()); l = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + l]); e = j["meshes"][0]["extras"]
    if not e.get("frente"):   # el modelo, una sola vez
        if voc == "medica":
            S = np.where((r == piel) & (P[:, 2] > 1.52))[0]; w = ss(1.52, 1.55, P[S, 2]) * ss(0.055, 0.03, P[S, 1]); O = np.array([0, -0.012, 1.492]); d = P[S] - O; Q = O + d * (1 - 0.011 * w / np.linalg.norm(d, axis=1))[:, None]
            # el borde interior de la capucha cruzaba la frente por menos de un milímetro y dejaba manchas en punta: lo que queda a ras de la piel se hunde
            from mathutils import Vector
            from mathutils.bvhtree import BVHTree
            X = P.copy(); X[S] = Q; arbol = BVHTree.FromPolygons([tuple(p) for p in X], [tuple(int(i) for i in t) for t in T[r[T[:, 0]] == piel]]); capu = max((k for k in set(r) if P[r == k, 2].max() > 1.6), key=lambda k: (r == k).sum()); hunde = []
            for i in np.where((r == capu) & (P[:, 1] > 0.03) & (P[:, 2] > 1.49))[0]:
                c, n, _, d = arbol.find_nearest(Vector(P[i])); s = (Vector(P[i]) - c).dot(n)
                if -0.004 < s < 0.0022: X[i] = np.array(c - n * 0.004); hunde.append(i)
            S = np.r_[S, np.array(hunde, int)]; Q = X[S]; print("capucha a ras de la piel:", len(hunde), "puntos")
            a = j["accessors"][j["meshes"][0]["primitives"][0]["attributes"]["POSITION"]]; v = j["bufferViews"][a["bufferView"]]; s = 28 + l + v.get("byteOffset", 0); lo, hi = np.array(a["min"]), np.array(a["max"]); g = np.clip(np.round((np.c_[Q[:, 0], Q[:, 2], -Q[:, 1]] - lo) / (hi - lo) * 65535), 0, 65535).astype("<u2")
            for i, x in zip(S, g): b[s + i * 6:s + i * 6 + 6] = x.tobytes()
        k = j["materials"][0]["pbrMetallicRoughness"]["metallicRoughnessTexture"]["index"]; im = j["images"][j["textures"][k].get("source", k)]; v = j["bufferViews"][im["bufferView"]]; s = 28 + l + v.get("byteOffset", 0)
        f = io.BytesIO(); Image.fromarray(np.clip(orilla(np.asarray(Image.open(io.BytesIO(bytes(b[s:s + v["byteLength"]]))).convert("RGB")), 8), 0, 255).astype(np.uint8)).save(f, "WEBP" if "webp" in im["mimeType"] else "JPEG", quality=93)
        while len(b) % 4: b += b"\0"
        v["byteOffset"] = len(b) - 28 - l; v["byteLength"] = len(f.getvalue()); b += f.getvalue(); b += b"\0" * (-len(b) % 4); j["buffers"][0]["byteLength"] = len(b) - 28 - l
        e["frente"] = 1; t = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode(); t += b" " * (-len(t) % 4); z = b[28 + l:]
        open(ruta, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(z)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(z), 0x004E4942) + bytes(z)); print(ruta, "listo")

    # la aspereza de la cara, pareja: donde bajaba apenas (139 en vez de 148), el dibujo dejaba de tomarla por piel y quedaba una gota café (la frente de la atleta)
    b = bytearray(open(ruta, "rb").read()); l = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + l]); k = j["materials"][0]["pbrMetallicRoughness"]["metallicRoughnessTexture"]["index"]; im = j["images"][j["textures"][k].get("source", k)]; v = j["bufferViews"][im["bufferView"]]; s = 28 + l + v.get("byteOffset", 0)
    A = np.asarray(Image.open(io.BytesIO(bytes(b[s:s + v["byteLength"]]))).convert("RGB")).copy(); m = cubre(A.shape[0], (r[T[:, 0]] == piel) & (P[T, 2].min(1) > 1.42)); med = int(np.median(A[m][:, 1])); malos = m & ((A[..., 1] < med - 3) | (A[..., 2] > 4)); print(voc, "aspereza", med, "fuera de lugar", int(malos.sum()), "de", int(m.sum()), "mínima", int(A[m][:, 1].min()))
    if malos.sum() > 0.002 * m.sum() and not j["meshes"][0]["extras"].get("aspera"):
        A[..., 1][m] = np.maximum(A[..., 1][m], med - 2); A[..., 0][m] = 0; A[..., 2][m] = 0; f = io.BytesIO(); Image.fromarray(A).save(f, "WEBP" if "webp" in im["mimeType"] else "JPEG", quality=93)
        while len(b) % 4: b += b"\0"
        v["byteOffset"] = len(b) - 28 - l; v["byteLength"] = len(f.getvalue()); b += f.getvalue(); b += b"\0" * (-len(b) % 4); j["buffers"][0]["byteLength"] = len(b) - 28 - l; j["meshes"][0]["extras"]["aspera"] = 1
        t = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode(); t += b" " * (-len(t) % 4); z = b[28 + l:]; open(ruta, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(z)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(z), 0x004E4942) + bytes(z)); print(ruta, "aspereza pareja")
