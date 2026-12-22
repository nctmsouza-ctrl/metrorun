# Metrorunners · tools/blender/npc/comunidades.py — las tres comunidades armadas, diez personas cada una (las otras cuatro, en comunidades2.py). Cada grupo se reconoce de lejos por lo que tenía a mano en su refugio:
#   Bomberos (cuartel de 5 de Abril): chaquetas de incendio color arena o negro con huincha · Instituto (Esquina Blanca): azul marino de uniforme, buzo y cotonas ·
#   Estadio (municipal): burdeo y crema de camarín, protecciones de cancha en los brazos. Sin logos ni marcas.
from gente import *
ARENA, ARENA2, LIMA = "#a08a5c", "#786642", "#a9a63a"
AZUL, AZUL2 = "#2f3d5a", "#212c42"
BUR, BUR2, CRE = "#6e2a33", "#4d1d24", "#cfc5a8"


def cotona_bombero(c, c2, sem, w=0.182, fem=False, **k):
    t = chaqueta(c, c2, sem, w, 0.12, cierre="broches", fem=fem, mat="gabardina", mug="#1b1815", cuello=0.03, largo=0.1, **k); franjas(t, (0.98, 1.12), LIMA, 0.05); return t


# ------------------------------------------------------------------ Bomberos
@persona("osvaldo", 1.0)
def osvaldo():   # Osvaldo Riquelme, 58, capitán: treinta años en el cuartel
    cabeza("#c49673", None, corte=RAPA, ceno=0.6, cejas="#8a857d", barba=0.5, iris="#4a4a3a"); edad(0.9); casco_bombero("#cfc8b4", "#c9a24a", 1, ARENA2); respira("uno", "#2b2d2f", "#5b5f62", "#a9a63a"); manos("#8a6a45", "#6b4f33", estilo="obra")
    pierna(ARENA, 3, r=1.07, bota="#1f2022", cana=0.27, cordones=False, puntera="#6d7378", carga=ARENA2, mat_bota="caucho", mug="#1b1815"); t = cotona_bombero(ARENA, ARENA2, 3); cinturon(t, 0.89, "#26282a", 0.05); radio_pecho(t, -0.1, 1.2); colgado("hacha", -0.225, 0.0, "#a03a2c"); colgado("linterna", 0.22, 0.04)


@persona("yasna", 0.85)
def yasna():   # Yasna Carvajal, 31, maquinista del carro: equipo de aire a la espalda
    N, N2 = "#3a3b3d", "#28292b"; cabeza("#b88060", "#2a1a14", ceno=0.5, cejas="#22150f", fem=True, iris="#3f2a1c", melena_kw=dict(n=60, vol=0.45, grosor=0.012, frente=0.8, lados=-0.12, nuca=-0.5, sem=2.0)); trenza("#2a1a14", -1); antiparra("#26282a", "#a08a4a", 0.027, LIMA); respira("dos", "#25272a", "#a9a63a", "#e4e6df"); manos("#4a4640", estilo="obra")
    pierna(N, 7, r=1.06, bota="#1f2022", cana=0.27, cordones=False, puntera="#6d7378", mat_bota="caucho", carga=N2, fem=True); t = cotona_bombero(N, N2, 7, 0.168, True); tirantes(t, "#1c1e20", 0.095, 0.036); tubo_aire("#b9a23a"); cinturon(t, 0.89, "#a08a3a", 0.036)


@persona("benjamin", 0.78)
def benjamin():   # Benjamín Toro, 22, voluntario: polera azul de guardia, suspensores y el pantalón de incendio
    cabeza("#d6ac8a", "#6a452c", ceno=0.0, cejas="#523522", iris="#4f6a5a", melena_kw=dict(n=54, vol=0.8, grosor=0.0115, frente=0.62, lados=0.05, nuca=-0.3, sem=7.0)); respira("disco", "#4a4e52", "#b9b4a4", None); manos("#8a6a45", "#6b4f33", estilo="obra")
    tp = pierna(ARENA, 11, r=1.16, bota="#1f2022", cana=0.27, cordones=False, puntera="#6d7378", carga=ARENA2, mat_bota="caucho", mug="#1b1815", rod="#3a3b3d"); duro("huinchaP", banda(tp, (LX, 0, 0.33), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.05, 0.003, sep=0.002, n=18, rmax=0.074), lambda p, n: REFLE if abs(p.z - 0.33) < 0.012 else LIMA, r_piernas)
    t = chaqueta("#33476a", "#26364f", 11, 0.166, 0.11, cierre="", mangas_=(lambda p, n: (*hexc("#d6ac8a"), "piel"), 1.05), mat="algodon", cuello=0.014, brazo=0.95)
    for s in (-1, 1): duro("suspensor", banda(t, (s * 0.082, 0, 1.1), (1, 0, 0), (0, 1, 0), math.radians(-62), math.radians(242), 0.036, 0.005, n=34), "#a03a2c", r_torso, mat="nailon")
    cinturon(t, 0.885, "#26282a", 0.044); radio_pecho(t, -0.082, 1.12); colgado("hacha", 0.22, 0.0, "#a03a2c")


@persona("gladys", 0.95)
def gladys():   # Gladys Huenchumán, 49, vecina que organiza la guardia: chaqueta vieja negra, frazada al hombro y jockey
    cabeza("#a5704f", "#2a211d", ceno=0.45, cejas="#241a15", fem=True, iris="#2f1f15", melena_kw=dict(n=50, vol=0.6, grosor=0.012, frente=0.5, lados=-0.3, nuca=-0.7, largo=1.6, sem=4.0)); edad(0.6); jockey("#a03a2c", "#7a2c22", parche_="#cfc8b4"); panuelo_cara("#4f5a48", 4); manos("#5f5648", estilo="cuero")
    pierna("#4a4c50", 4, r=1.06, bota="#4a382a", cana=0.18, fem=True, parche_="#6a5a48", mat="mezclilla"); t = chaqueta("#46433f", "#2f2d2b", 4, 0.174, 0.12, cierre="broches", fem=True, mat="gabardina", panza=1.1); franjas(t, (1.0,), "#a08a3a", 0.05); canana(t, tiro="#2f5a4a"); colgado("bolso", 0.2, 0.05, "#6b5a40"); radio_pecho(t, -0.105, 1.14)


@persona("wilner", 0.95)
def wilner():   # Wilner Joseph, 35, haitiano, mecánico de los carros: overol azul, casco negro
    A, A2 = "#3a4f63", "#293a4a"; cabeza("#4f3223", None, corte=RAPA, ceno=0.3, cejas="#0f0b09", iris="#1c110c", barba=0.4); casco_bombero("#33353a", "#cfc8b4", 2, "#2a2c2e"); antiparra("#33353a", "#5a6a6a", 0.026, "#cfc8b4", r=(0.108, 0.128)); respira("tubo", "#303336", "#a9a63a", "#26282a"); manos("#6b5a44", "#4a3d2c", estilo="obra")
    pierna(A, 9, r=1.08, bota="#2b2724", puntera="#6d7378", carga=A2, rod="#33353a", mug="#171513"); t = chaqueta(A, A2, 9, 0.18, 0.118, mangas_=(lambda p, n: (*hexc("#4f3223"), "piel"), 0.96), mug="#171513"); bolsillos(t, A, A2, 1.12, 0.1, 0.075, 0.08); franjas(t, (0.99,), LIMA, 0.046, brazos=()); cinturon(t, 0.885, CUERO2, 0.05); colgado("llave", -0.22); colgado("cuerda", 0.21, 0.0)


@persona("tito", 0.8)
def tito():   # Humberto «Tito» Lagos, 66, bombero honorario: chaqueta de incendio antigua, larga, y gorro tejido
    R, R2 = "#5a3a2c", "#40291f"; cabeza("#cf9f80", None, corte=RAPA, ceno=0.25, cejas="#b5b0a8", barba=0.7, iris="#4a5a5f"); edad(1.0); gorro("#3a4250", "#2b323d", 2); lentes("#26231f", 0.0215); respira("uno", "#3a3532", "#cfc8b4", "#a03a2c"); manos("#6b4f35", estilo="cuero")
    pierna("#3f403e", 6, r=1.0, bota="#2b2320", cana=0.2, parche_="#5a5148"); t = chaqueta(R, R2, 6, 0.176, 0.12, cierre="broches", largo=0.24, mat="gabardina", mug="#1b1512", cuello=0.03); bolsillos(t, R, R2, 0.8, 0.118, 0.1, 0.1, r_abrigo, "#b08a3c"); cinturon(t, 0.9, "#26201c", 0.046); emblema(t, (0.095, 0, 1.13), (0.2, 1, 0), 0.05, "#c9a24a", ("#5a3a2c", [(0.5, 0.14, 0.78), (0.5, 0.14, -0.78)])); colgado("cantimplora", 0.215, 0.02)


# ------------------------------------------------------------------ Instituto
@persona("marcela", 0.78)
def marcela():   # Marcela Fuentes, 53, inspectora general: abrigo azul largo, lentes y el manojo de llaves
    cabeza("#d2a283", "#7a4a34", ceno=0.6, cejas="#5a3525", fem=True, iris="#4a3a2a", melena_kw=dict(n=56, vol=0.85, grosor=0.012, frente=0.68, lados=-0.2, nuca=-0.62, largo=1.5, sem=3.0)); edad(0.7); lentes("#5a2a2a"); respira("disco", "#8a9094", "#c9c4b5", None, "#d3d0c4"); manos("#3a2f2a", estilo="fino")
    pierna("#3a3c42", 3, r=0.98, bota="#2b211c", cana=0.24, cordones=False, fem=True); t = chaqueta(AZUL, AZUL2, 3, 0.162, 0.11, fem=True, largo=0.3, cierre="botones", mat="lana", cuello=0.03); bufanda("#7d7566", "#5f584c", 2); cinturon(t, 0.9, AZUL2, 0.036); bolsillos(t, AZUL, AZUL2, 0.78, 0.115, 0.09, 0.1, r_abrigo)
    f = F(8); f.toro((-0.2, 0.05, 0.835), 0.024, 0.0028, RY(PI / 2), n=20, m=5); [f.caja((-0.203, 0.028 + 0.011 * i, 0.79 + 0.004 * (i % 2)), (0.003, 0.008, 0.05), 0.001) for i in range(5)]; duro("llaves", f, "#a9a28c", r_fijo("hips"), mat="metal")


@persona("cristobal", 1.05)
def cristobal():   # Cristóbal Araya, 38, profesor de educación física: buzo azul con franja clara, silbato, espinilleras
    B, B2, L_ = "#35507a", "#263a59", "#c9ccc8"; cabeza("#b07a58", "#17110e", ceno=0.35, cejas="#17110e", barba=0.6, iris="#2f1f15", melena_kw=dict(n=64, vol=0.2, grosor=0.0085, frente=0.95, lados=0.1, nuca=-0.2, sem=5.0)); antiparra("#26292d", "#6a7a8a", 0.023, "#c9ccc8", 1.12); respira("dos", "#2f3336", "#35507a", "#c9ccc8"); manos("#2b2e31", estilo="tecnico")
    tp = pierna(B, 5, r=1.05, bota="#c9ccc8", suela="#4a4d50", cana=0.13, mat_bota="tela", ancha=1.05); franja(tp, L_, 0.24, 0.74, 0.024); canillera(tp, "#a9a698")
    lado_ = lambda p, n: L_ if abs(p.x) > AX and abs(p.y - 0.004) < 0.011 else B
    t = chaqueta(B, B2, 5, 0.182, 0.122, mangas_=lado_, pinta=lambda p, n: L_ if 1.16 < p.z < 1.18 else B2 if p.z > 1.18 else None, mat="algodon"); cartuchera(t, "#4a4a42", 1.01, 3); codera("#a9a698", (-1,))
    duro("cordonS", F(6).tubo([(-0.06, 0.03, 1.31), (-0.035, 0.115, 1.22), (0, 0.142, 1.13), (0.035, 0.115, 1.22), (0.06, 0.03, 1.31)], 0.0032), "#a03a2c", r_torso, liso=True); q = toca(t, (0, 0, 1.115), (0, 1, 0)); duro("silbato", F(12).cil((-0.008, q.y + 0.014, 1.112), (0.008, q.y + 0.014, 1.112), 0.012).caja((0, q.y + 0.026, 1.119), (0.013, 0.026, 0.009), 0.002), "#c3c8ca", r_torso, mat="metal")


@persona("hernan", 0.9)
def hernan():   # Hernán Cayul, 61, auxiliar: cotona gris, gorro y el martillo de toda la vida
    G, G2 = "#7d8286", "#5b6064"; cabeza("#a87453", None, corte=RAPA, ceno=0.3, cejas="#8d877f", barba=0.35, iris="#2f1f15"); edad(1.0); jockey(AZUL, AZUL2); panuelo_cara(cuadros("#8d8a7c", "#5a6a7a", "#3a4048", 0.018), 7); manos("#8a7350", "#6b5638", estilo="obra")
    pierna("#4a463f", 8, r=1.04, bota="#3a2d23", cana=0.19, carga="#3d3a34", parche_="#6d6758"); t = chaqueta(G, G2, 8, 0.176, 0.122, largo=0.18, cierre="botones", mat="algodon", panza=1.08); bolsillos(t, G, G2, 0.82, 0.118, 0.1, 0.1, r_abrigo); bolsillos(t, G, G2, 1.13, 0.095, 0.07, 0.075); canana(t, CUERO, "#3a5a7a"); colgado("llave", -0.22); colgado("bolso", 0.21, 0.04, "#5a4a38")


@persona("antonia", 0.65)
def antonia():   # Antonia Vera, 21, salió del instituto hace tres años y volvió por su hermano: polerón, mochila llena y pelo corto
    P_, P2 = "#8a8f98", "#696e78"; cabeza("#e0b595", "#7a2f35", ceno=0.1, cejas="#4a2a22", fem=True, iris="#4f6a6a", melena_kw=dict(n=50, vol=1.0, grosor=0.012, frente=0.5, lados=-0.2, nuca=-0.4, largo=1.2, sem=8.0)); respira("uno", "#3a3f45", "#5a6a8a", "#c9ccc8"); manos("#3f434a", estilo="tecnico")
    pierna("#33405a", 2, r=0.94, bota="#7a2f35", suela="#d3d0c4", cana=0.15, puntera="#d3d0c4", mat_bota="tela", fem=True, mat="mezclilla", parche_="#a03a2c")
    t = chaqueta(AZUL, AZUL2, 2, 0.156, 0.105, fem=True, abre=0.05, camisa=P_, mangas_=lambda p, n: CRE if p.z > 1.0 and False else AZUL, mat="gabardina"); f = F(); f.esf((0, -0.1, 1.27), (0.105, 0.055, 0.075)).toro((0, -0.01, 1.305), 0.084, 0.026, RX(-0.3), (1, 1.1, 1.3)); blando("capuchaC", f, P_, r_torso, tris=700, voxel=0.005, suav=3, pliegue=pliegues(0.005, 24, 14, 2), mat="algodon")
    tirantes(t, "#4a3a55", 0.1, 0.034); mochila_("#5a4a68", "#40344c", 0.27, 0.36, "#8d8a5c"); emblema(t, (-0.1, 0, 1.13), (-0.25, 1, 0), 0.045, "#c9a24a", (AZUL, [(0.6, 0.16, 0), (0.16, 0.6, 0)]), forma="rect"); codera("#c9ccc8", (1,))


@persona("bastian", 0.72)
def bastian():   # Bastián Vera, 20, hermano de Antonia: chaqueta deportiva del liceo, capucha y vendas en los brazos
    cabeza("#dcae8e", None, corte=RAPA, ceno=0.25, cejas="#4a2a22", iris="#4f6a6a"); capucha("#4d525c", "#3a3e47", 5); antiparra("#33373d", "#7a5a6a", 0.024, "#8a8f98", r=(0.107, 0.13)); respira("dos", "#33373a", "#8a8f98", "#a03a2c"); manos("#2f3236", estilo="tecnico")
    tp = pierna("#6d675a", 13, r=1.0, bota="#3a4a6a", suela="#d3d0c4", cana=0.14, puntera="#d3d0c4", mat_bota="tela", ancha=1.1, carga="#575246"); venda = lambda p, n: "#cfc8b6" if int((p.z + p.y * 0.3) * 80) % 2 else "#b5ad99"
    t = chaqueta(AZUL, AZUL2, 13, 0.164, 0.11, mangas_=(venda, 0.94), pinta=lambda p, n: CRE if p.y < -0.03 and abs(p.z - 1.1) < 0.012 or p.z < 0.905 else None, mat="nailon"); correa_cruzada(t, (0.115, 0, 1.262), (-0.165, 0, 0.94), "#2b2e31", 0.04); colgado("bolso", -0.2, 0.05, "#3a4a6a"); radio_pecho(t, 0.1, 1.05)


@persona("daniela", 0.75)
def daniela():   # Daniela Rossel, 42, profesora de química: delantal blanco sucio sobre chaleco, antiparras y tubo de botellas
    B, B2 = "#c4c2b8", "#a19f94"; cabeza("#c08c6a", "#1f1613", ceno=0.3, cejas="#1f1613", fem=True, iris="#3a2a1c", melena_kw=dict(n=60, vol=0.5, grosor=0.012, frente=0.8, lados=-0.1, nuca=-0.45, sem=6.0)); cola("#1f1613", 0.9); edad(0.4); antiparra("#c9ccc8", "#7a9a9a", 0.027, "#4a5a7a", 1.02); respira("disco", "#3a4a55", "#a9708a", None); manos("#7a8a55", estilo="nitrilo")
    pierna("#3f4550", 10, r=0.97, bota="#33291f", cana=0.22, fem=True); t = chaqueta(B, B2, 10, 0.16, 0.11, fem=True, largo=0.3, abre=0.045, camisa=lambda p, n: (*hexc(AZUL), "lana"), mat="algodon", mug="#5a4a3a"); bolsillos(t, B, B2, 0.79, 0.12, 0.09, 0.1, r_abrigo); correa_cruzada(t, (-0.115, 0, 1.262), (0.165, 0, 0.93), "#4a4538", 0.05)
    f = F(12); g = F(10); A, Z = Vector((-0.115, 0, 1.262)), Vector((0.165, 0, 0.93))
    for i in range(4): q = A.lerp(Z, 0.24 + 0.16 * i); q = toca(t, (q.x, 0, q.z), (0, 1, 0)) + Vector((0, 0.02, 0)); f.cil(tuple(q + Vector((0, 0, -0.03))), tuple(q + Vector((0, 0, 0.022))), 0.0145); g.cil(tuple(q + Vector((0, 0, 0.022))), tuple(q + Vector((0, 0, 0.04))), 0.008)
    duro("frascos", f, lambda p, n: "#7a5226" if int(p.x * 30 + 20) % 2 else "#4f6a55", r_torso, mat="plastico"); duro("frascosT", g, "#26282a", r_torso, mat="plastico")


# ------------------------------------------------------------------ Estadio
@persona("ximena", 0.9)
def ximena():   # Ximena Bravo, 45, la que manda en las graderías: parka burdeo acolchada y cartuchera
    cabeza("#b8805f", "#1c1412", ceno=0.75, cejas="#1c1412", fem=True, iris="#2f1f15", melena_kw=dict(n=64, vol=0.5, grosor=0.012, frente=0.82, lados=-0.1, nuca=-0.45, sem=9.0)); cola("#1c1412", 1.2); edad(0.5); respira("dos", "#2b2527", BUR, CRE); manos("#2b2426", estilo="cuero")
    pierna("#3a3634", 4, r=1.04, bota="#2b211c", cana=0.23, carga="#2e2b29", rod="#4a4240", fem=True); t = chaqueta(BUR, BUR2, 4, 0.17, 0.118, puffer=True, fem=True, mat="nailon", cuello=0.034); cartuchera(t, "#4f4a3c", 1.0, 4); cinturon(t, 0.88, "#26201e", 0.046); radio_pecho(t, -0.1, 1.16); colgado("linterna", 0.21, 0.03)


@persona("maicol", 0.85)
def maicol():   # Maicol Retamal, 27, de la barra: chaqueta deportiva burdeo y crema, bufanda y cabeza rapada
    cabeza("#c4926e", None, corte=lambda p: 0.6 * ss(1.5, 1.525, p.z + (0.05 if p.y < 0.02 else 0)), ceno=0.6, cejas="#2a1c15", iris="#3a2a1c", barba=0.3); antiparra("#26201e", "#a85a3a", 0.022, BUR, 1.12); respira("dos", "#2f2b2b", "#8d897c", BUR); bufanda(BUR, CRE, 3, 0.034); manos("#33302e", estilo="tecnico")
    tp = pierna("#2f2c2e", 9, r=1.03, bota=CRE, suela="#4d1d24", cana=0.13, mat_bota="tela", ancha=1.06); franja(tp, CRE, 0.24, 0.74, 0.02); canillera(tp, CRE)
    t = chaqueta(BUR, BUR2, 9, 0.172, 0.114, pinta=lambda p, n: CRE if 1.08 < p.z < 1.15 else None, mangas_=lambda p, n: CRE if 1.08 < p.z < 1.13 else BUR, mat="algodon"); codera(CRE, (-1, 1)); correa_cruzada(t, (-0.115, 0, 1.262), (0.165, 0, 0.94), "#26201e", 0.036); colgado("bolso", 0.2, 0.05, "#4a3a34")


@persona("lucho", 0.88)
def lucho():   # Luis «Lucho» Pizarro, 62, canchero: sombrero de ala, botas de agua y cortaviento verde pasto
    V, V2 = "#5a6a4a", "#434f37"; cabeza("#b17a56", "#a8a298", ceno=0.35, cejas="#9a938a", barba=0.75, iris="#3a2a1c", melena_kw=dict(n=50, vol=0.3, grosor=0.01, frente=0.8, lados=-0.1, nuca=-0.5, sem=2.0)); edad(1.0); pescador("#8a8262", "#756d50"); respira("tubo", "#3a3a35", "#6e2a33", CRE); manos("#8c7a56", "#6f6044", estilo="obra")
    pierna("#4f4a42", 12, r=1.04, bota="#3f4a3a", suela="#23281f", cana=0.3, cordones=False, mat_bota="plastico", mug="#4f3c28"); t = chaqueta(V, V2, 12, 0.178, 0.124, mat="gabardina", panza=1.1, cuello=0.03, mug="#4f3c28", largo=0.08); bolsillos(t, V, V2, 0.97, 0.11, 0.09, 0.09); canana(t, CUERO2, BUR); colgado("cuerda", -0.215, 0.0); colgado("cantimplora", 0.21, 0.03)


@persona("yerko", 1.2)
def yerko():   # Yerko Salinas, 33, arquero suplente y guardia: polerón crema sin mangas sobre camiseta, protecciones de cancha en hombros y brazos
    cabeza("#8a5a40", "#17100d", ceno=0.55, cejas="#17100d", barba=0.8, iris="#24160f", melena_kw=dict(n=70, vol=0.35, grosor=0.0085, frente=0.95, lados=0.12, nuca=-0.15, sem=3.0)); respira("tubo", "#26282a", CRE, BUR); manos("#4a4240", estilo="tecnico")
    tp = pierna("#4a4744", 6, r=1.14, bota="#26201e", cana=0.2, carga="#3a3835", rod=CRE); canillera(tp, BUR); t = chaqueta(CRE, "#a39a80", 6, 0.19, 0.13, cierre="", mangas_=BUR, mat="algodon", capuchon=True, brazo=1.08); codera(CRE, z=0.86, alto=0.15)
    tm = arbol(partes("manga"))
    for s in (-1, 1):   # hombreras: dos láminas de espuma forrada
        for k, (z, R) in enumerate(((1.2, 0.082), (1.14, 0.078))): duro("hombrera", F(18).casquete((s * (AX + 0.004), -0.002, z - 0.03), (R, R * 1.04, R * 0.95), z0=0.12), BUR if k == 0 else "#26201e", r_brazo, mat="nailon")
    cartuchera(t, "#33302e", 1.02, 3); cinturon(t, 0.88, "#26201e", 0.05)


@persona("camila", 0.75)
def camila():   # Camila Ñanco, 29, arquera del club: camiseta mostaza, guantes grandes, trenza y espinilleras
    M, M2 = "#a8842f", "#7d6122"; cabeza("#a9714f", "#17100d", ceno=0.35, cejas="#17100d", fem=True, iris="#2b1a12", melena_kw=dict(n=64, vol=0.45, grosor=0.012, frente=0.82, lados=-0.12, nuca=-0.5, sem=4.0)); trenza("#17100d", 1); duro("cintillo", F().toro((0, -0.02, 1.54), 0.0965, 0.005, RX(0.12), (1, 1.12, 2.8), n=34, m=6), BUR, r_fijo("head"), liso=True, mat="tela"); respira("uno", "#2b2d2f", BUR, CRE); manos("#a39a80", "#6e2a33", estilo="cuero")
    tp = pierna("#2f2c2e", 14, r=1.0, bota="#26201e", suela=CRE, cana=0.13, mat_bota="tela", fem=True); canillera(tp, CRE); duro("mediaR", banda(tp, (LX, 0, 0.4), (0, 0, 1), (0, 1, 0), 0, 2 * PI, 0.03, 0.003, sep=0.002, n=18, rmax=0.074), BUR, r_piernas)
    t = chaqueta(M, M2, 14, 0.158, 0.106, fem=True, cierre="", mat="nailon", pinta=lambda p, n: BUR if abs(p.x) > 0.115 or p.z > 1.26 else None, mangas_=lambda p, n: BUR if p.z > 1.1 else M); codera("#33302e", z=0.87); correa_cruzada(t, (0.115, 0, 1.262), (-0.165, 0, 0.94), "#33302e", 0.036); colgado("bolso", -0.2, 0.05, "#5a4a3a")


@persona("quispe", 0.8)
def quispe():   # Efraín Quispe, 36, aimara, vendía en la puerta del estadio: chaleco de bolsillos, manta al hombro y mochila con su rollo
    cabeza("#9a6545", "#14100e", ceno=0.2, cejas="#14100e", iris="#24160f", melena_kw=dict(n=56, vol=0.5, grosor=0.011, frente=0.6, lados=-0.05, nuca=-0.4, sem=6.0)); jockey(CRE, BUR); panuelo_cara("#7a3a2e", 8); manos("#6b5a44", estilo="cuero")
    pierna("#575a5c", 15, r=1.0, bota="#4a382a", cana=0.18, carga="#484b4d", mat="algodon"); C_, C2 = "#8a7a55", "#6b5e40"; t = chaqueta(C_, C2, 15, 0.168, 0.112, mangas_=cuadros("#5a4a3a", "#8d8a7c", "#6e2a33", 0.03), abre=0.02, camisa="#5a4a3a", mat="algodon")
    bolsillos(t, C_, C2, 1.13, 0.095, 0.07, 0.07); bolsillos(t, C_, C2, 0.975, 0.105, 0.09, 0.095); tirantes(t, "#3a2f28", 0.1, 0.03); mochila_("#5f4a3a", "#43342a", 0.28, 0.36, "#8a4a35"); colgado("cantimplora", 0.21, 0.02)
