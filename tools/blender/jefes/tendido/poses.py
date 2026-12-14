# Poses del Tendido para mostrar la articulación: caminar, acecho, salto entre edificios y por la pared.
exec(open("/home/user/tendido/vistas.py").read().replace('if __name__ == "__main__" and args and args[0] != "lib":', 'if False:'))
from mathutils import Quaternion
def rot_entre(a, b): return a.normalized().rotation_difference(b.normalized())
def a_local(pose, w):
    r = pose.get("cuerpo", (0, 0, 0, 0, 0, 0)); R = Euler(r[:3]).to_matrix(); T = V(r[3:6]) if len(r) > 3 else V()
    return CEN + R.inverted() @ (V(w) - CEN - T)
def pierna(pose, k, tip, dir_m=None, polo=None, mundo=True):
    if mundo:
        R = Euler(pose.get("cuerpo", (0, 0, 0))[:3]).to_matrix(); tip = a_local(pose, tip)
        if dir_m is not None: dir_m = R.inverted() @ V(dir_m)
    hip, kn, an, ft = (V(H["f%d" % k][1]), V(H["t%d" % k][1]), V(H["m%d" % k][1]), V(PUNTA["m%d" % k]))
    Lf, Lt, Lm = (kn - hip).length, (an - kn).length, (ft - an).length; tip = V(tip)
    dm = (dir_m or (an - ft)).normalized(); an2 = tip + dm * Lm
    d = an2 - hip; dist = min(d.length, (Lf + Lt) * 0.999); dn = d.normalized(); an2 = hip + dn * dist
    pol = (polo or (V((hip.x - CEN.x, hip.y - CEN.y, 0)).normalized() * 0.3 + V((0, 0, 1)))); pol = (pol - dn * pol.dot(dn)).normalized()
    ca = (Lf * Lf + dist * dist - Lt * Lt) / (2 * Lf * dist); ang = math.acos(max(-1, min(1, ca)))
    kn2 = hip + (dn * math.cos(ang) + pol * math.sin(ang)) * Lf
    qf = rot_entre(kn - hip, kn2 - hip); qt = rot_entre(qf.to_matrix() @ (an - kn), an2 - kn2); qtw = qt @ qf
    qm = rot_entre(qtw.to_matrix() @ (ft - an), tip - an2)
    pose["f%d" % k] = tuple(qf.to_euler()); pose["t%d" % k] = tuple(qt.to_euler()) if False else tuple((qf.inverted() @ qt @ qf).to_euler())
    pose["m%d" % k] = tuple((qtw.inverted() @ qm @ qtw).to_euler())
def reposo(k): return V(PUNTA["m%d" % k])
def dirk(k): return PATAS[k][4]
POSES = {}
# caminar: trípode alterno (0,2 de un lado y 1,3 del otro arriba), cuerpo bajo y adelantado
p = {"cuerpo": (r_(4), 0, r_(-4), 0, 0.05, -0.12)}
for k in range(8):
    arriba = (k in (0, 2, 5, 7)); t = reposo(k) + V((0, 0.18 if arriba else -0.12, 0.28 if arriba else 0.0))
    pierna(p, k, t)
p["liniero"] = (r_(-8), 0, r_(10)); p["psR"] = (r_(-20), 0, r_(-10)); p["peR"] = (r_(-25), 0, 0); p["psL"] = (r_(10), 0, r_(8))
POSES["caminar"] = p
# acecho: se alza, patas delanteras arriba en abanico, pedipalpos abiertos
p = {"cuerpo": (r_(24), 0, 0, 0, -0.25, 0.3)}
for k in range(8):
    i = k % 4; d = dirk(k)
    if i == 3: t = V((d.x * 1.3, 0.9, 2.9))
    elif i == 2: t = V((d.x * 1.75, 1.1, 1.5))
    else: t = reposo(k) + V((0, -0.35, 0))
    pierna(p, k, t, dir_m=(V((0, 0, 1)) + d * 0.2) if i < 2 else (-d * 0.4 + V((0, -0.6, -0.5))))
p["cuello"] = (r_(18), 0, 0); p["cabeza"] = (r_(10), 0, 0); p["liniero"] = (r_(-30), 0, 0)
for n, s_ in (("R", 1), ("L", -1)): p["ps" + n] = (r_(-35), 0, r_(s_ * -25)); p["pe" + n] = (r_(-40), 0, r_(s_ * 10)); p["pw" + n] = (r_(-20), 0, 0)
POSES["acecho"] = p
# salto: en el aire, delanteras estiradas hacia el otro techo, traseras empujando atrás, medias recogidas
p = {"cuerpo": (r_(12), 0, 0, 0, 0, 0)}
for k in range(8):
    i = k % 4; d = dirk(k); hp = V(H["f%d" % k][1])
    if i == 3: t = hp + V((d.x * 0.7, 1.35, -0.25))
    elif i == 2: t = hp + V((d.x * 0.9, 0.55, -0.95))
    elif i == 1: t = hp + V((d.x * 0.85, -0.45, -1.0))
    else: t = hp + V((d.x * 0.55, -1.45, -0.4))
    pierna(p, k, t, dir_m=V((0, -0.3, 1)) if i >= 2 else V((0, 0.6, 0.8)), mundo=False)
p["cuello"] = (r_(-10), 0, 0); p["liniero"] = (r_(25), 0, 0)
for n in "RL": p["ps" + n] = (r_(-30), 0, 0); p["pe" + n] = (r_(-30), 0, 0)
POSES["salto"] = p
# pared: postura de caminar girada 90°: el vientre mira al muro y la cabeza hacia arriba
p = dict(POSES["caminar"]); p["cuerpo"] = (r_(90), 0, r_(12), 0, 0, 0.7); p["cuello"] = (r_(-15), 0, 0); p["cabeza"] = (r_(-10), 0, 0); p["liniero"] = (r_(-75), 0, r_(8))
for n in "RL": p["ps" + n] = (r_(60), 0, 0)
POSES["pared"] = p

def edif(loc, tam, col=(0.32, 0.31, 0.3)):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.scale = (tam[0] / 2, tam[1] / 2, tam[2] / 2)
    m = bpy.data.materials.new("e"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = 0.9; o.data.materials.append(m); return o
if __name__ == "__main__":
    q = args[0]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = escena((1300, 1000), int(os.environ.get("SMP", "20")))
    if q == "salto":
        carga_t(POSES[q], loc=(0, 0, 1.6)); edif((0, -3.6, 0.2), (3, 3, 3.6)); edif((0, 3.8, 0.0), (3, 3, 3.0))
        g, cam = 80, (0, 0, 2.6); o = 9.5
    elif q == "pared":
        b = carga_t(POSES[q]); edif((0, 1.95, 2.5), (7, 0.3, 7))
        g, cam = 200, (0, 0, 2.5); o = 5.6
    else:
        carga_t(POSES[q]); g, cam, o = (35 if q == "caminar" else 20), (0, 0, 1.3), 5.4
    luces(sc, r_(g) * 0.3); camara(sc, g, 12, float(os.environ.get("ALT", "4")), cam, orto=o); foto(sc, "%s/pose_%s.png" % (O, q))
