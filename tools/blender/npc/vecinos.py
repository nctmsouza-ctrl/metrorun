# Metrorunners · tools/blender/npc/vecinos.py — los vecinos de PM-01: diez personas que viven en la estación sin ser encargadas de nada, con las prendas de gente.py.
# Adentro el aire es limpio: van a cara descubierta. Ropa de dos años de uso, nada de disfraz. Los niños se hornean con cuerpo de adulto y sus proporciones se dan al cargar.
# Uso: python3 tools/blender/npc/vecinos.py -- <eladio|norma|sonia|moises|cristian|herminia|renata|isidora|amaro|julieta> <carpeta .glb> [lamina.png]
import sys, os
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQ, os.path.dirname(AQ), os.path.join(os.path.dirname(AQ), "trajes")]
import gente as G
from gente import *


@G.persona("eladio", 0.75)
def eladio():   # Eladio Fuenzalida, 76, manejó micros 41 años: casi no ve. Chaleco tejido burdeo con el codo zurcido, camisa abrochada hasta arriba
    B, B2 = "#5f3036", "#472328"; cabeza("#c0906e", "#c9c6c0", ceno=0.15, cejas="#c4c0b8", iris="#9aa6a8", barba=0.1, melena_kw=dict(vol=0.25, grosor=0.0085, nuca=-0.35, lados=0.06, frente=1.35, n=40, sem=31.0)); edad(1.0); manos("#c0906e", estilo="fino")
    pierna("#4b4a45", 41, r=0.98, bota="#3a2a20", suela="#1a1614", cana=0.08, mat="gabardina")
    t = chaqueta(B, B2, 41, 0.166, 0.114, cierre="", mat="lana", abre=0.022, camisa="#b8bcb6", cuello=0.02, panza=1.04)
    RO.botones(t, [(0.03, 0, z) for z in (1.12, 1.05, 0.98, 0.92)], r_torso, r=0.008, color="#2a2320", mat="plastico", nombre="botonE")


@G.persona("norma", 0.9)
def norma():   # Norma Huerta, 63, tuvo el quiosco de la boca del metro: pelo teñido con dos años de raíz blanca, parka sin mangas y el banano donde guardaba el vuelto
    pelo = lambda p, n: mezcla("#bdb8ae", "#6e3324", ss(1.55, 1.51, p.z)); P1 = "#7d5a78"
    cabeza("#d0a07e", pelo, ceno=0.45, cejas="#5a4034", fem=True, iris="#3a2a1c", labios="#9a5a50", melena_kw=dict(n=60, vol=1.0, grosor=0.0115, frente=0.6, lados=-0.15, nuca=-0.4, largo=1.1, sem=32.0)); edad(0.85); manos("#d0a07e", estilo="fino")
    pierna("#3f4048", 42, r=1.05, bota="#6a5a50", suela="#cfc9ba", cana=0.07, mat_bota="tela", fem=True)
    t = chaqueta("#3f5560", "#2e3f48", 42, 0.178, 0.124, puffer=True, fem=True, mat="algodon", panza=1.1, mangas_=P1, cuello=0.028)
    duro("correaN", banda(t, (0, 0, 0.93), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.03, 0.004, sep=0.004, n=36), "#26282b", r_torso, mat="nailon")
    q = toca(t, (0.05, 0, 0.925), (0.1, 1, 0)); f = F(); f.caja((q.x, q.y + 0.03, 0.92), (0.19, 0.06, 0.095), 0.024); blando("banano", f, lambda p, n: "#8f8a78" if abs(p.z - 0.945) < 0.004 else "#8a3f30", r_torso, tris=420, voxel=0.0045, suav=2, pliegue=pliegues(0.003, 30, 12, 4), mat="nailon")


@G.persona("sonia", 0.8)
def sonia():   # Sonia Llanquileo, 52, costurera, sorda de nacimiento: delantal corto de mezclilla, huincha de medir al cuello y alfiletero en la muñeca
    C1 = "#8d8468"; cabeza("#b07a56", "#1d1613", ceno=0.1, cejas="#1d1613", fem=True, iris="#2b1a12", labios="#8f5548", melena_kw=dict(n=64, vol=0.4, grosor=0.011, frente=0.85, lados=-0.05, nuca=-0.3, sem=33.0)); trenza("#1d1613", 1); edad(0.55); manos("#b07a56", estilo="fino")
    pierna("#5a4a42", 43, r=1.02, bota="#4a3a30", cana=0.1, fem=True)
    t = chaqueta(C1, "#756c54", 43, 0.168, 0.114, fem=True, cierre="botones", mat="lana", cuello=0.018, panza=1.03, mangas_=(lambda p, n: (*hexc("#b07a56"), "piel"), 0.93))
    f = F(); f.falda(0.62, 0.97, (0.212, 0.165), (0.18, 0.15), math.radians(-65), math.radians(65), 0.007, (4, 0.003, 0.012), cy=0.0, n=30); blando("delantal", f, sucio("#46566a", 43), r_abrigo, tris=900, voxel=0.0045, suav=3, pliegue=pliegues(0.004, 20, 9, 43), mat="mezclilla"); cinturon(t, 0.935, "#38465a", 0.03)
    y = lambda x, z: toca(t, (x, 0, z), (0, 1, 0)).y + 0.007
    for s, z1 in ((-1, 0.99), (1, 1.05)): duro("huinchaM", F(6).loft([(s * 0.06, -0.02, 1.325), (s * 0.068, y(s * 0.068, 1.25), 1.25), (s * 0.07, y(s * 0.07, 1.15), 1.15), (s * 0.072, y(s * 0.072, z1), z1)], (0.016, 0.0022), 0.0006, arriba=(0, 1, 0)), lambda p, n: "#26241f" if int(p.z * 250) % 4 == 0 else "#d1b04a", r_torso, mat="plastico")
    duro("alfiletero", F(14).esf((-AX, 0.036, 0.75), (0.021, 0.013, 0.021)), "#8a2f2a", r_brazo, mat="tela")


@G.persona("moises", 0.95)
def moises():   # Moisés Aravena, 41, panadero: grande y con la ropa ya suelta, polera blanca gastada, buzo y una frazada en los hombros
    cabeza("#a9744f", "#1c1512", ceno=0.35, cejas="#1c1512", iris="#2f1f15", barba=0.9, melena_kw=dict(n=50, vol=0.45, grosor=0.01, frente=0.7, lados=-0.05, nuca=-0.3, sem=34.0)); edad(0.4); manos("#a9744f", estilo="fino")
    pierna("#474b52", 44, r=1.04, bota="#8d8878", suela="#c4bfae", cana=0.06, mat="algodon", mat_bota="tela")
    t = chaqueta("#b9b5a8", "#a5a195", 44, 0.184, 0.124, cierre="", mat="algodon", cuello=0.016, mangas_=(lambda p, n: (*hexc("#a9744f"), "piel"), 1.02))
    f = F(); f.falda(1.0, 1.31, (0.25, 0.195), (0.074, 0.076), 0.5, 2 * PI - 0.5, 0.014, (9, 0.002, 0.012), cy=-0.012, perfil=0.36); blando("frazada", f, sucio(lambda p, n: "#8a3f34" if (p.z / 0.06) % 1 < 0.2 else "#6a6f62", 44), r_poncho, tris=1500, voxel=0.0048, suav=3, pliegue=pliegues(0.005, 18, 11, 44), mat="lana")


@G.persona("amaro", 0.5)
def amaro():   # Amaro Fuenzalida, 7, nieto de Eladio: polerón mostaza heredado que le queda grande y calcetines de lana sin zapatos, para no hacer ruido
    cabeza("#c8987a", "#2a1c15", ceno=0.0, cejas="#2a1c15", iris="#3a2417", labios="#a8655a", melena_kw=dict(n=70, vol=0.95, grosor=0.011, frente=0.4, lados=-0.1, nuca=-0.35, largo=1.1, sem=35.0)); manos("#c8987a", estilo="fino")
    pierna("#4c5a70", 45, r=0.98, bota="#a35a3c", suela="#8a4a32", cana=0.11, cordones=False, mat="mezclilla", mat_bota="lana", parche_="#8a7a5a")
    chaqueta("#a37f34", "#86672a", 45, 0.176, 0.12, cierre="", mat="algodon", capuchon=True, puno=0.012, pinta=lambda p, n: "#c9c0a4" if abs(p.z - 1.1) < 0.02 else None)


@G.persona("renata", 0.55)
def renata():   # Renata Ibarra, 12: cortaviento de runner recortado con tijera, rodillas con cinta, cola tirante y la mascarilla siempre lista al cuello
    A, A2 = "#4a5b52", "#36443d"; cabeza("#b98563", "#1f1613", ceno=0.35, cejas="#1f1613", fem=True, iris="#2f1f15", labios="#9a5f52", melena_kw=dict(n=64, vol=0.35, grosor=0.0105, frente=0.9, lados=0.0, nuca=-0.3, sem=36.0)); cola("#1f1613", 1.15); manos("#b98563", estilo="fino")
    tp = pierna("#33363c", 46, r=0.96, bota="#6f6a5c", suela="#c4bfae", cana=0.11, mat="algodon", mat_bota="tela", fem=True)
    for s in (-1, 1): duro("cintaR", banda(tp, (s * LX, 0, 0.44), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.05, 0.003, sep=0.003, n=20, rmax=0.085), "#9a9c98", r_piernas, mat="nailon")
    t = chaqueta(A, A2, 46, 0.164, 0.11, mat="nailon", cuello=0.026); franjas(t, (1.06,), A2, 0.036); RF.colgada(t, "#3a3f42", "#8d9399", z=1.19)


@G.persona("herminia", 0.75)
def herminia():   # Herminia Catril, 81, la más vieja de la estación: moño blanco, chaleco celeste tejido por ella, pollera gruesa y chal
    moño = lambda f: f.esf((0, -0.115, 1.535), (0.042, 0.036, 0.04)).toro((0, -0.1, 1.53), 0.03, 0.011, RX(PI / 2 - 0.3))
    cabeza("#b98a6a", "#cfccc6", ceno=0.1, cejas="#a8a39b", fem=True, iris="#4a3526", labios="#93594e", melena_kw=dict(vol=0.8, grosor=0.0105, nuca=-0.3, lados=0.05, frente=0.8, sem=37.0, extra=moño)); edad(1.0); manos("#b98a6a", estilo="fino")
    pierna("#3a3638", 47, r=0.98, bota="#5a4238", cana=0.08, cordones=False, fem=True, mat_bota="tela")
    t = chaqueta("#7f98a3", "#677f8a", 47, 0.168, 0.118, fem=True, cierre="botones", mat="lana", cuello=0.018, panza=1.08)
    f = F(); f.falda(0.33, 0.93, (0.22, 0.195), (0.182, 0.15), 0, 2 * PI, 0.013, (10, 0.002, 0.016), cy=-0.002, perfil=0.75); blando("pollera", f, sucio("#54483f", 47), r_abrigo, tris=2300, voxel=0.0052, suav=3, pliegue=pliegues(0.005, 10, 16, 3), mat="lana")
    f = F(); f.falda(1.06, 1.31, (0.235, 0.185), (0.07, 0.074), 0.42, 2 * PI - 0.42, 0.014, (9, 0.002, 0.01), cy=-0.012, perfil=0.36); blando("chal", f, lambda p, n: "#8a8272" if (p.z * 60 % 1) > 0.3 else "#6f6859", r_poncho, tris=1500, voxel=0.0048, suav=3, pliegue=pliegues(0.004, 20, 11, 3), mat="lana")


@G.persona("cristian", 0.85)
def cristian():   # Cristián Sandoval, 35, iba a ser el sexto runner de esa noche y no salió: tenida de salir a medio poner, casaca abierta y las rodilleras puestas
    C1, C2 = "#59503f", "#40392c"; cabeza("#c08f6c", "#201813", ceno=0.6, cejas="#201813", iris="#33231a", barba=0.6, melena_kw=dict(n=52, vol=0.35, grosor=0.01, frente=0.8, lados=-0.1, nuca=-0.4, sem=38.0)); edad(0.3); manos("#c08f6c", estilo="fino")
    pierna("#3d4238", 48, r=1.02, bota="#4a3828", cana=0.18, carga="#32362e", rod="#26282a")
    t = chaqueta(C1, C2, 48, 0.176, 0.116, mat="lona", abre=0.05, camisa="#7d8286", cuello=0.026); cinturon(t, 0.885, "#33261c", 0.042); colgado("linterna", 0.215, 0.03)


@G.persona("isidora", 0.5)
def isidora():   # Isidora Aravena, 9, hija de Moisés: chaleco escolar azul que le quedó chico sobre polera a rayas, chasquilla y dos trenzas
    A, A2 = "#2f3f5a", "#243147"; cabeza("#b07d58", "#1c1410", ceno=0.2, cejas="#1c1410", fem=True, iris="#2f1f15", labios="#985c4e", melena_kw=dict(n=70, vol=0.45, grosor=0.0105, frente=0.35, lados=-0.05, nuca=-0.3, sem=39.0)); trenza("#1c1410", 1); trenza("#1c1410", -1); manos("#b07d58", estilo="fino")
    ray = lambda p, n: "#8f3f36" if (p.z / 0.045) % 1 < 0.4 else "#c4beae"
    pierna("#5a5f66", 49, r=0.97, bota="#33302e", cana=0.07, cordones=False, fem=True, mat="algodon", parche_="#7a5a4a"); chaqueta(A, A2, 49, 0.166, 0.112, fem=False, cierre="botones", mat="lana", mangas_=ray, cuello=0.016)


@G.persona("julieta", 0.45)
def julieta():   # Julieta Ibarra, 5, hermana de Renata: parka roja apagada con capucha a la espalda y botas de agua
    cabeza("#bd8a68", "#33221a", ceno=0.0, cejas="#33221a", fem=True, iris="#33231a", labios="#a4655a", melena_kw=dict(n=70, vol=0.7, grosor=0.011, frente=0.45, lados=-0.15, nuca=-0.45, largo=1.2, sem=40.0)); manos("#bd8a68", estilo="fino")
    pierna("#6a5f70", 50, r=1.0, bota="#a88a34", suela="#5a4a22", cana=0.22, cordones=False, mat="algodon", mat_bota="caucho", fem=True); chaqueta("#8a3d36", "#6b2e29", 50, 0.176, 0.124, puffer=True, mat="nailon", capuchon=True)


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] + [""]
    sys.modules.setdefault("vecinos", sys.modules["__main__"]); G.P.CUE += 0.008   # sin máscara el cuello se ve entero
    G.hace(a[0], os.path.abspath(a[1]), a[2] and os.path.abspath(a[2]))
