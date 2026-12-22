# Metrorunners · tools/blender/npc/runners.py — los cinco runners que mueren en la intro. Cada uno se reconoce por su oficio, con ropa propia: no son los trajes de los jugadores.
# Los une la credencial roja al cuello y la chaqueta gastada de tanto salir. Todos van a 2048: se ven de cerca en la cinemática.
from gente import *


@persona("elisa", 0.72, 2048)
def elisa():
    # 38 años, la que lidera: cortaviento naranja quemado abierto, trenza y bengalas al pecho. Su máscara trae la rosca vacía:
    # el cartucho del aro dorado es el que se saca y te entrega (lo pone el juego, intro-cine.js)
    PIEL, PELO, N, N2 = "#b57f5e", "#2b1c15", "#b5592b", "#83401f"
    cabeza(PIEL, PELO, ceno=0.45, cejas="#20150f", fem=True, iris="#4b3220", melena_kw=dict(n=64, vol=0.55, grosor=0.0125, frente=0.78, lados=-0.12, nuca=-0.5, sem=1.0))
    edad(0.4); trenza(PELO, atras=True); respira("boca", "#2b2e30")
    duro("cintillo", F().toro((0, -0.02, 1.54), 0.0955, 0.005, RX(0.12), (1, 1.12, 2.8), n=34, m=6), "#7d2f25", r_fijo("head"), liso=True, mat="tela")
    manos("#33363a", "#25282b", estilo="tecnico")
    tp = pierna("#2f3439", 3, r=0.95, bota="#8d877a", suela="#b5592b", cana=0.135, puntera="#5c574d", mat_bota="tela", fem=True, rod=None, parche_="#4a4038")
    franja(tp, "#8d9399", 0.24, 0.72, 0.016); canillera(tp, "#6d675c", (-1,))
    pin = lambda p, n: N2 if p.y < -0.02 and p.z > 1.2 else (REFLE if p.y < -0.03 and abs(p.z - 1.14) < 0.012 else None)
    t = chaqueta(N, N2, 4, 0.158, 0.104, fem=True, abre=0.045, camisa=lambda p, n: (*hexc("#54585a" if p.z > 1.0 else "#4a4e50"), "algodon"), pinta=pin, cuello=0.027, mat="gabardina", mug="#3a2a20")
    bengalas(t, (0.082, 0.102, 0.122), 1.1); radio_pecho(t, -0.1, 1.14); S.credencial(t, 0.0, 1.05); cinturon(t, 0.885, "#33363a", 0.034, METAL2)
    tirantes(t, "#26292c", 0.098, 0.028); mochila_("#3c4146", "#2b2f33", 0.2, 0.27, y=-0.155, z=1.09); colgado("cuerda", -0.2, 0.0)


@persona("manuel", 1.05, 2048)
def manuel():
    # Manuel Molina, 51: el que dejó andando el compresor. Overol azul de taller, barba cana, casco amarillo rayado, tenaza y cables
    A, A2 = "#3d5068", "#2c3b4e"
    cabeza("#b88663", None, corte=RAPA, ceno=0.5, cejas="#5b524a", barba=0.7, iris="#3a2a1c"); edad(0.8); casco("#c49a35", "#8a6a22"); antiparra("#33373c", "#5d6f4a", 0.026, "#c49a35", r=(0.116, 0.14))
    respira("tubo", "#33373b", "#4d5358", "#c9a24a"); manos("#8a6a45", "#6b4f33", estilo="obra")
    tp = pierna(A, 6, r=1.12, bota="#4a3524", puntera="#6d7378", carga=A2, rod="#33373b", mat="mezclilla", mug="#1c1a18", parche_="#5d5748")
    t = chaqueta(A, A2, 6, 0.184, 0.126, mangas_=(lambda p, n: (*hexc("#a8a294"), "algodon"), 0.95), panza=1.1, mat="mezclilla", mug="#1c1a18")
    bolsillos(t, A, A2, 1.12, 0.1, 0.075, 0.08); cinturon(t, 0.885, CUERO2, 0.05); reflejo_espalda(t, 1.16, 0.034, 70); S.credencial(t, 0.0, 1.03)
    for i, x in enumerate((-0.14, 0.13, 0.175)): RO.bolsillo(tp, (x * 0.6, 0, 0.81), (x, 0.09 - 0.13 * (i == 2), 0), r_fijo("hips"), 0.066, 0.1, 0.034, CUERO, CUERO2, nombre="bolsa", broche="#b08a3c", fuelle=False, mat="cuero", solapa=0.4, pega=0.35)
    colgado("llave", -0.215, 0.0); tirantes(t, "#2b2622", 0.1, 0.034)
    # a la espalda: caja de fierro con el generador chico y un rollo de cable
    duro("cajaG", F().caja((0, -0.215, 1.05), (0.3, 0.15, 0.32), 0.02), sucio(lambda p, n: "#26292c" if p.y < -0.285 and abs(p.x) < 0.1 and 0.97 < p.z < 1.1 and int(p.z * 130) % 2 else "#7a4a2c", 2, "#1d1a17"), r_fijo("pack"), mat="metal")
    f = F(); [f.toro((0, -0.302, 1.06), 0.082 - 0.012 * i, 0.0085, RX(PI / 2), n=26, m=6) for i in range(3)]; duro("cableG", f, "#1c1e20", r_fijo("pack"), liso=True, mat="goma"); duro("asaG", F(8).tubo([(-0.09, -0.215, 1.2), (-0.085, -0.215, 1.245), (0.085, -0.215, 1.245), (0.09, -0.215, 1.2)], 0.0095), "#8d9399", r_fijo("pack"), liso=True, mat="metal")


@persona("marin", 0.85, 2048)
def marin():
    # Rubén Marín, 44, médico: siempre salía al final. Parka verde petróleo larga, brazal claro con cruz verde, camilla de lona a la espalda
    V, V2, B = "#41605a", "#2e4642", "#cfcabb"
    cabeza("#8a5a40", "#15100d", ceno=0.15, cejas="#15100d", barba=0.35, iris="#2c1a12", melena_kw=dict(n=64, vol=0.3, grosor=0.0085, frente=0.95, lados=0.05, nuca=-0.25, sem=4.0)); edad(0.5); lentes("#26231f", 0.0215)
    respira("disco", "#8fa5a0", "#c9c4b5", None, "#d3d0c4"); manos("#7f9cae", estilo="nitrilo")
    pierna("#3b4043", 2, r=1.0, bota="#53585a", suela="#d2cfc4", cana=0.16, carga="#30353a", parche_="#4f5c58")
    def pin(p, n):   # canesú claro con la cruz verde atrás
        if p.z > 1.17 and p.z < 1.268: return B
        if p.y < -0.03 and max(abs(p.x), abs(p.z - 1.06)) < 0.058 and min(abs(p.x), abs(p.z - 1.06)) < 0.018: return "#4f9a74"
    t = chaqueta(V, V2, 9, 0.17, 0.114, largo=0.2, pinta=pin, cuello=0.028, mat="gabardina")
    bolsillos(t, V, V2, 0.78, 0.115, 0.095, 0.1, r_abrigo); cinturon(t, 0.9, "#2b2f31", 0.04, METAL2); emblema(t, (0.09, 0, 1.12), (0.2, 1, 0), 0.055, B, ("#4f9a74", CRUZ), r_torso, "rect"); S.credencial(t, -0.02, 1.03)
    tm = arbol(partes("manga")); duro("brazal", banda(tm, (-AX, 0, 1.03), (0, 0, 1), (-1, 0, 0), 0, 2 * PI, 0.07, 0.004, sep=0.003, n=20, rmax=0.13), lambda p, n: "#4f9a74" if p.x < -AX and max(abs(p.y), abs(p.z - 1.03)) < 0.022 and min(abs(p.y), abs(p.z - 1.03)) < 0.0075 else B, r_brazo, mat="algodon")
    correa_cruzada(t, (-0.115, 0, 1.262), (0.165, 0, 0.95), "#2f3a37", 0.036); colgado("bolso", 0.2, 0.05, "#c4bfae")
    tirantes(t, "#26302d", 0.09, 0.028); mochila_("#3a4a46", "#2a3633", 0.24, 0.27, z=1.04); f = F(14); f.cil((-0.24, -0.18, 1.225), (0.24, -0.18, 1.225), 0.052); blando("camillaL", f, LONA, r_fijo("pack"), tris=520, voxel=0.005, suav=2, pliegue=pliegues(0.004, 12, 30, 1))
    f = F(8); [f.cil((-0.3, -0.18 + d, 1.225 + d), (0.3, -0.18 + d, 1.225 + d), 0.0105) for d in (-0.012, 0.018)]; duro("camillaPalo", f, "#a8a698", r_fijo("pack"), mat="metal"); duro("amarrasC", F().toro((-0.12, -0.18, 1.225), 0.055, 0.006, RY(PI / 2), n=22, m=5).toro((0.12, -0.18, 1.225), 0.055, 0.006, RY(PI / 2), n=22, m=5), CUERO2, r_fijo("pack"), liso=True)


@persona("ariel", 0.74, 2048)
def ariel():
    # Ariel Villanueva, 27, grafitero: el de la flecha del portón. Polerón con capucha puesta, overol manchado hasta la cintura, rodillo largo y tarros
    P_, P2 = "#474a55", "#33363f"; M = ["#b8428a", "#d9d5c6", "#3f8f88", "#c9992f"]
    cabeza("#c69370", None, corte=RAPA, ceno=0.2, cejas="#241812", iris="#3f4f3a"); capucha(manchas(P_, M, 3.0, 0.4, esc=26.0), P2); respira("tubo", "#3b3e45", "#c9c4b5", "#b8428a", "#d9d5c6"); antiparra("#4a4d56", "#4f8f8a", 0.0275, "#d9d5c6", r=(0.108, 0.13))
    manos(manchas("#4a4d50", M, 9.0, 0.3, esc=34.0), estilo="pintor")
    tp = pierna("#8b8474", 7, r=1.0, bota="#3a3c42", suela="#d9d5c6", cana=0.15, puntera="#d9d5c6", mat_bota="tela", pinta=manchas("#8b8474", M, 2.0, 0.3, esc=15.0), ancha=1.08, mug="#4a4238")
    t = chaqueta(P_, P2, 5, 0.16, 0.108, mangas_=manchas(P_, M, 5.0, 0.42, esc=22.0), pinta=lambda p, n: (lambda q: None if q == P_ else q)(manchas(P_, M, 11.0, 0.42, esc=14.0)(p, n)), cierre="", capuchon=False)
    duro("canguro", parche(t, (0, 0, 0.965), (0, 1, 0), 0.2, 0.095, 0.006, 0.003, n=8, m=5), lambda p, n: costura(P2, n, 0.092 - abs(p.x), (-1 if p.x > 0 else 1, 0, 0), p.z), r_torso, mat="algodon")
    # las mangas del overol amarradas a la cintura
    f = F(); f.toro((0, 0, 0.885), 0.13, 0.021, None, (1.28, 0.95, 1.2), n=34, m=8).tubo([(0.0, 0.135, 0.885), (0.035, 0.15, 0.83), (0.045, 0.145, 0.73)], [0.02, 0.022, 0.026]).tubo([(0.0, 0.135, 0.885), (-0.035, 0.15, 0.82), (-0.055, 0.142, 0.7)], [0.02, 0.022, 0.026]).esf((0, 0.142, 0.885), (0.034, 0.022, 0.026))
    blando("amarrado", f, manchas("#8b8474", M, 6.0, 0.34, esc=20.0), r_fijo("hips"), tris=900, voxel=0.005, suav=3, pliegue=pliegues(0.006, 45, 24, 3), mat="algodon")
    S.credencial(t, 0.0, 1.11); correa_cruzada(t, (0.115, 0, 1.262), (-0.165, 0, 0.95), "#33363f", 0.034)
    # tubo con los planos y el rodillo de mango largo; tres tarros en la cadera
    f = F(18); f.cil((0.13, -0.17, 0.86), (-0.1, -0.185, 1.33), 0.043); duro("tuboP", f, lambda p, n: manchas("#6f6a5e", M, 8.0, 0.36, esc=20.0)(p, n) if 0.89 < p.z < 1.3 else "#26292c", r_fijo("pack"), mat="plastico")
    f = F(10); f.cil((-0.12, -0.17, 0.8), (0.12, -0.19, 1.45), 0.0105).tubo([(0.12, -0.19, 1.45), (0.135, -0.19, 1.49), (0.2, -0.19, 1.47), (0.2, -0.19, 1.53)], 0.0045); duro("mangoR", f, "#8a6a45", r_fijo("pack"), liso=True); f = F(16); f.cil((0.115, -0.19, 1.565), (0.235, -0.19, 1.505), 0.029); blando("rodillo", f, "#b8428a", r_fijo("pack"), tris=300, voxel=0.0045, suav=1, pliegue=pliegues(0.004, 90, 90, 1), mat="lana")
    f = F(14); g = F(12)
    for k, y in enumerate((-0.05, 0.01, 0.07)): f.cil((-0.205, y, 0.72), (-0.205, y, 0.83), 0.0265); g.cil((-0.205, y, 0.83), (-0.205, y, 0.853), 0.013)
    duro("tarros", f, lambda p, n: M[0] if p.y < -0.02 else M[2] if p.y < 0.04 else M[3], r_fijo("hips"), mat="metal"); duro("tarrosT", g, "#d9d5c6", r_fijo("hips"), mat="plastico")


@persona("giuliano", 0.9, 2048)
def giuliano():
    # Giuliano Donoso, 33: cantaba por la radio cuando venía de vuelta. Chaqueta de cuero con cuello de chiporro, jockey atrás, radio grande a la espalda
    K, K2, L_ = "#5a3b2a", "#402a1e", "#cbbf9f"
    cabeza("#d0a07c", "#3a2618", ceno=0.05, cejas="#3a2618", barba=0.45, iris="#4a5a3f", melena_kw=dict(n=50, vol=0.7, grosor=0.0115, frente=0.6, lados=-0.15, nuca=-0.6, largo=1.7, sem=6.0)); jockey("#5d2f35", "#43232a", atras=True)
    respira("dos", "#2f2b29", "#5d2f35", "#cbbf9f"); manos("#2b2420", estilo="fino")
    pierna("#3a4250", 8, r=0.98, bota="#33261e", cana=0.18, parche_="#5a5148", mat="mezclilla")
    t = chaqueta(K, K2, 8, 0.174, 0.116, abre=0.036, camisa=cuadros("#7a7468", "#8a3f3a", "#2c2a2a", 0.03), mat="cuero", cuello=0.02, mug="#1f1813")
    f = F(); f.toro((0, -0.012, 1.305), 0.085, 0.029, RX(-0.24), (1.05, 1.08, 1.35), n=36, m=10)
    for s in (-1, 1): f.tubo([(s * 0.075, 0.05, 1.3), (s * 0.072, 0.098, 1.25), (s * 0.06, 0.125, 1.19)], [0.027, 0.023, 0.011])
    blando("chiporro", f, L_, r_torso, tris=1200, voxel=0.0045, suav=1, pliegue=pliegues(0.005, 120, 120, 2), mat="lana")
    bolsillos(t, K, K2, 0.96, 0.115, 0.08, 0.075, broche="#b08a3c"); cinturon(t, 0.883, "#231a15", 0.036); S.credencial(t, 0.0, 1.08); tirantes(t, "#231a15", 0.095, 0.03)
    # radio de campaña con antena y audífonos al cuello
    def rad(p, n):
        if p.y < -0.262:
            if math.hypot(p.x + 0.055, p.z - 1.06) < 0.062: return "#17181a" if (int(p.x * 190) + int(p.z * 190)) % 2 else "#3a3a36"
            if 0.03 < p.x < 0.12 and 1.1 < p.z < 1.15: return "#cfc59a" if abs(p.x - 0.09) > 0.002 else "#8a2f26"
        return "#59604c"
    duro("radioG", F().caja((0, -0.205, 1.06), (0.3, 0.125, 0.27), 0.022), sucio(rad, 4, "#23211c"), r_fijo("pack"), mat="metal"); f = F(14); [f.cil((x, -0.262, z), (x, -0.282, z), 0.0155) for x, z in ((0.05, 1.045), (0.1, 1.045), (0.05, 0.985), (0.1, 0.985))]; duro("perillas", f, "#1f2123", r_fijo("pack"), mat="plastico")
    duro("antBase", F(10).cil((0.12, -0.2, 1.19), (0.12, -0.2, 1.23), 0.013), "#1f2123", r_fijo("ant")); duro("antena", F(6).cil((0.12, -0.2, 1.23), (0.12, -0.2, 1.66), 0.0042, 0.0026).esf((0.12, -0.2, 1.664), 0.0085), "#8d9399", r_fijo("ant"), liso=True)
    f = F(16)
    for s in (-1, 1): f.cil((s * 0.088, 0.055, 1.335), (s * 0.112, 0.062, 1.33), 0.032)
    duro("fonos", f, lambda p, n: "#5d2f35" if abs(p.x) > 0.106 else "#26292c", r_fijo("chest"), mat="plastico"); duro("fonosA", F(8).tubo([(s_ * 0.1, y, z) for s_, y, z in ((-1, 0.05, 1.36), (-0.95, -0.04, 1.378), (-0.5, -0.1, 1.385), (0.5, -0.1, 1.385), (0.95, -0.04, 1.378), (1, 0.05, 1.36))], 0.0062), "#26292c", r_fijo("chest"), liso=True, mat="plastico")
