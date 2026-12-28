# Metrorunners · tools/blender/trajes/correa_ingeniero.py — INGENIERO: la correa de la antiparra terminaba en el aire, sobre el borde del casco. Aquí su punta baja hasta la hebilla del costado de la antiparra.
# Cambia modelos/p_ingeniero.glb (solo posición; una vez, lo deja marcado).   Uso: python tools/blender/trajes/correa_ingeniero.py   y luego npm run modelos p_ingeniero
import json, os, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cuerpo as C
from cubrenuca import RAIZ, sueltas

ruta = os.path.join(RAIZ, "modelos", "p_ingeniero.glb"); b = bytearray(open(ruta, "rb").read()); l = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + l]); e = j["meshes"][0]["extras"]
if e.get("correa"): sys.exit("ya estaba")
G = C.lee(ruta); P = G["P"].astype(float); r, _ = sueltas(P, G["T"]); k = next(k for k in set(r) if np.allclose(P[r == k].min(0), [-0.124, -0.150, 1.456], atol=0.002) and np.allclose(P[r == k].max(0), [0.124, 0.041, 1.540], atol=0.002))
DE, A, B = -0.03, 0.037, 0.081   # desde dónde se estira, dónde terminaba y dónde está la hebilla (y, m)
S = np.where((r == k) & (P[:, 1] > DE))[0]; p = P[S]; t = (p[:, 1] - DE) / (A - DE); s = np.sign(p[:, 0]); Q = np.c_[p[:, 0] - s * 0.0275 * np.clip(t, 0, 1.2) ** 3 + s * 0.003 * np.sin(np.clip(t, 0, 1) * np.pi), DE + t * (B - DE), p[:, 2] - 0.0075 * t - 0.007 * np.sin(np.clip(t, 0, 1) * np.pi)]
a = j["accessors"][j["meshes"][0]["primitives"][0]["attributes"]["POSITION"]]; o = 28 + l + j["bufferViews"][a["bufferView"]].get("byteOffset", 0); lo, hi = np.array(a["min"]), np.array(a["max"]); g = np.clip(np.round((np.c_[Q[:, 0], Q[:, 2], -Q[:, 1]] - lo) / (hi - lo) * 65535), 0, 65535).astype("<u2")
for i, x in zip(S, g): b[o + i * 6:o + i * 6 + 6] = x.tobytes()
e["correa"] = 1; t = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode(); t += b" " * (-len(t) % 4); z = b[28 + l:]
open(ruta, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(z)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(z), 0x004E4942) + bytes(z)); print("correa:", len(S), "puntos", Q[s > 0].min(0).round(3), Q[s > 0].max(0).round(3))
