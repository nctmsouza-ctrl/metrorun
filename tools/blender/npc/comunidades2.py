# Metrorunners · tools/blender/npc/comunidades2.py — las otras cuatro personas de cada comunidad armada, hasta completar diez. Mismos colores por grupo que comunidades.py.
from comunidades import *


# ------------------------------------------------------------------ Bomberos
@persona("soledad", 0.8)
def soledad():   # Soledad Paillal, 44, la de la ambulancia: overol azul oscuro arremangado, brazal claro con cruz verde y el maletín
    A, A2 = "#2f3d4d", "#212c39"; cabeza("#a9714f", "#1b1310", ceno=0.35, cejas="#1b1310", fem=True, iris="#2f1f15", melena_kw=dict(n=64, vol=0.5, grosor=0.012, frente=0.8, lados=-0.12, nuca=-0.5, sem=11.0)); cola("#1b1310", 1.0); edad(0.45); respira("disco", "#8fa5a0", "#c9c4b5", None, "#d3d0c4"); manos("#7f9cae", estilo="nitrilo")
    tp = pierna(A, 21, r=1.03, bota="#26282a", cana=0.2, carga=A2, fem=True); franja(tp, LIMA, 0.24, 0.72, 0.018); t = chaqueta(A, A2, 21, 0.166, 0.114, fem=True, mangas_=(lambda p, n: (*hexc("#a9714f"), "piel"), 0.95), mat="gabardina"); franjas(t, (1.0,), LIMA, 0.045, brazos=()); cinturon(t, 0.885, "#26282a", 0.04)
    tm = arbol(partes("manga")); duro("brazal", banda(tm, (-AX, 0, 1.05), (0, 0, 1), (-1, 0, 0), 0, 2 * PI, 0.07, 0.004, sep=0.003, n=20, rmax=0.13), lambda p, n: "#4f9a74" if p.x < -AX and max(abs(p.y), abs(p.z - 1.05)) < 0.022 and min(abs(p.y), abs(p.z - 1.05)) < 0.0075 else "#cfcabb", r_brazo, mat="algodon"); correa_cruzada(t, (-0.115, 0, 1.262), (0.165, 0, 0.94), "#8a4a34", 0.04); colgado("bolso", 0.205, 0.05, "#a0503a"); radio_pecho(t, 0.1, 1.17)


@persona("rodrigo", 1.0)
def rodrigo():   # Rodrigo Tapia, 40, rescate en altura: arnés sobre polera roja gastada, casco claro y cuerdas a los dos lados
    R, R2 = "#8a3a2e", "#642a21"; cabeza("#cf9c7b", None, corte=RAPA, ceno=0.4, cejas="#3a261b", barba=0.75, iris="#4a5a4a"); casco("#c9c4b0", "#6d6a60"); respira("dos", "#2f3336", "#5b5f62", "#a9a63a"); manos("#6b5a44", "#4a3d2c", estilo="obra")
    pierna("#4a4d46", 22, r=1.08, bota="#5a4632", cana=0.17, carga="#3a3d37", rod="#26282a", mug="#3a3026"); t = chaqueta(R, R2, 22, 0.182, 0.12, cierre="cierre", mat="algodon", cuello=0.02); tirantes(t, "#a08a3a", 0.09, 0.04); cinturon(t, 0.89, "#a08a3a", 0.055); codera("#26282a", z=0.86); colgado("cuerda", -0.215, 0.0); colgado("cuerda", 0.215, 0.0); duro("mosqueton", F(8).toro(tuple(toca(t, (0, 0, 1.06), (0, 1, 0)) + Vector((0, 0.012, 0))), 0.024, 0.0045, RX(PI / 2), (0.7, 1, 1.25), n=18, m=6), "#a9a28c", r_torso, mat="metal")


@persona("mireya", 0.95)
def mireya():   # Mireya Vargas, 57, la cocina del cuartel: chaleco grueso verde, delantal de lona y pañuelo
    V, V2 = "#51614c", "#3a4737"; cabeza("#c98f6c", "#6d6660", ceno=0.3, cejas="#4a413a", fem=True, iris="#3a2a1c", melena_kw=dict(n=52, vol=0.8, grosor=0.012, frente=0.5, lados=-0.25, nuca=-0.6, largo=1.5, sem=12.0)); edad(0.8); panuelo_cara(cuadros("#a03a2c", "#cfc8b4", "#5a2a22", 0.016), 9); manos("#8a7a5a", estilo="cuero")
    pierna("#4a3f3a", 23, r=1.08, bota="#33291f", cana=0.22, fem=True, mug="#2c2822"); t = chaqueta(V, V2, 23, 0.176, 0.124, fem=True, cierre="botones", mat="lana", panza=1.14, cuello=0.03); f = F(); f.falda(0.6, 1.0, (0.215, 0.168), (0.182, 0.156), math.radians(-65), math.radians(65), 0.007, (4, 0.003, 0.012), cy=0.0, n=30)
    blando("delantal", f, sucio("#a39a80", 23, "#4a3a2a"), r_abrigo, tris=900, voxel=0.0045, suav=3, pliegue=pliegues(0.004, 20, 9, 23), mat="lona"); cinturon(t, 0.93, "#6b4f35", 0.036); canana(t, "#5a4632", "#a03a2c"); colgado("cantimplora", -0.21, 0.02)


@persona("kevin", 0.75)
def kevin():   # Kevin Muñoz, 24, aspirante: chaquetón amarillo que le queda grande, capucha de incendio y antiparras
    Y, Y2 = "#a8903a", "#7d6b2b"; cabeza("#d9ae8d", None, corte=RAPA, ceno=0.15, cejas="#4a3020", iris="#4f5a5f"); capucha("#33353a", "#26282a", 13); antiparra("#26282a", "#8a5a34", 0.026, Y2, r=(0.107, 0.13)); respira("uno", "#2f3336", "#6d7378", "#a03a2c"); manos("#8a6a45", "#6b4f33", estilo="obra")
    pierna("#3a3b3d", 24, r=1.08, bota="#1f2022", cana=0.27, cordones=False, puntera="#6d7378", mat_bota="caucho", mug="#1b1815"); t = cotona_bombero(Y, Y2, 24, 0.178, brazo=1.1); cinturon(t, 0.89, "#33353a", 0.04); colgado("linterna", 0.22, 0.04); colgado("hacha", -0.225, 0.0, "#33353a")


# ------------------------------------------------------------------ Instituto
@persona("patricio", 0.85)
def patricio():   # Patricio Lillo, 45, profesor de música: chaqueta de cotelé café, bufanda azul y la funda del violín a la espalda
    C_, C2 = "#7a5a3e", "#573f2b"; cabeza("#d2a07e", "#4a3a30", ceno=0.1, cejas="#3a2b22", barba=0.7, iris="#4a5a4a", melena_kw=dict(n=56, vol=0.9, grosor=0.012, frente=0.62, lados=-0.15, nuca=-0.6, largo=1.4, sem=13.0)); lentes("#2b2623"); respira("uno", "#3a3532", "#5a6a8a", "#c9ccc8"); bufanda(AZUL, "#8d8a7c", 8, 0.03); manos("#4a3a2f", estilo="fino")
    pierna("#3f4654", 25, r=0.99, bota="#4a3324", cana=0.17, parche_="#6a5a48"); t = chaqueta(C_, C2, 25, 0.168, 0.112, cierre="botones", mat="gabardina", largo=0.1, abre=None); bolsillos(t, C_, C2, 0.9, 0.115, 0.09, 0.08, r_abrigo); codera(C2, z=0.93, alto=0.07); tirantes(t, "#2b2623", 0.09, 0.028)
    f = F(); f.loft([(0.12, -0.2, 0.92), (0.07, -0.215, 1.0), (0.0, -0.215, 1.12), (-0.07, -0.21, 1.24), (-0.13, -0.2, 1.36)], (0.12, 0.07), 0.03, arriba=(0, 1, 0)); duro("funda", f, "#26221f", r_fijo("pack"), mat="cuero")


@persona("rosalba", 0.9)
def rosalba():   # Rosalba Quilodrán, 36, la del comedor: blusa clara, cofia tejida, delantal azul y bolsa de pan
    cabeza("#b67d5a", "#1f1512", ceno=0.25, cejas="#1f1512", fem=True, iris="#2f1f15", melena_kw=dict(n=48, vol=0.4, grosor=0.012, frente=0.5, lados=-0.3, nuca=-0.6, largo=1.2, sem=14.0)); gorro("#c9c5b8", "#aaa698", 9); panuelo_cara("#6f7f93", 10); manos("#a8a27a", estilo="nitrilo")
    pierna("#4d525c", 26, r=1.05, bota="#c4bfae", suela="#8a8578", cana=0.14, mat_bota="caucho", cordones=False, fem=True); t = chaqueta("#b9b7ad", "#96948a", 26, 0.172, 0.118, fem=True, cierre="", mangas_=(lambda p, n: (*hexc("#b67d5a"), "piel"), 0.97), mat="algodon", cuello=0.018, panza=1.06)
    f = F(); f.falda(0.58, 1.17, (0.21, 0.155), (0.166, 0.136), math.radians(-63), math.radians(63), 0.007, (4, 0.002, 0.01), cy=0.0, n=30); blando("delantal", f, sucio(AZUL, 26, "#5a4a3a"), r_abrigo, tris=900, voxel=0.0045, suav=3, pliegue=pliegues(0.003, 20, 9, 26), mat="lona"); tirantes(t, AZUL2, 0.085, 0.026); cinturon(t, 0.93, AZUL2, 0.034); colgado("bolso", 0.21, 0.05, "#a3946d")


@persona("yulimar", 0.7)
def yulimar():   # Yulimar Rondón, 30, venezolana, profesora de biología: chaleco de terreno, sombrero y mochila de muestras
    K_, K2 = "#6d7458", "#525843"; cabeza("#8f5d40", "#1a120f", ceno=0.2, cejas="#1a120f", fem=True, iris="#2b1a12", melena_kw=dict(n=60, vol=1.0, grosor=0.0125, frente=0.5, lados=-0.3, nuca=-0.65, largo=1.5, sem=15.0)); pescador(AZUL, AZUL2); respira("dos", "#3a4a45", "#8a8f98", "#7a9a6a"); manos("#4a4d42", estilo="tecnico")
    pierna("#7d745f", 27, r=0.98, bota="#5a4632", cana=0.18, carga="#655d4b", fem=True, mat="algodon"); t = chaqueta(K_, K2, 27, 0.158, 0.108, fem=True, mangas_="#8a94a3", abre=0.03, camisa="#8a94a3", mat="gabardina"); bolsillos(t, K_, K2, 1.12, 0.09, 0.065, 0.07); bolsillos(t, K_, K2, 0.97, 0.1, 0.08, 0.08); tirantes(t, "#33291f", 0.1, 0.028); mochila_("#4a5a44", "#36422f", 0.24, 0.3, "#8a4a3a"); colgado("cantimplora", -0.2, 0.02)


@persona("oscar", 0.85)
def oscar():   # Óscar Nilo, 67, portero: abrigo gris largo, jockey azul, linterna y la libreta de quién entra
    G, G2 = "#5d6268", "#43474c"; cabeza("#c99878", "#b9b4ab", ceno=0.45, cejas="#a8a299", barba=0.5, iris="#4a5a5f", melena_kw=dict(n=44, vol=0.3, grosor=0.01, frente=0.6, lados=-0.1, nuca=-0.45, sem=16.0)); edad(1.0); jockey(AZUL, AZUL2); respira("tubo", "#3a3d40", "#4a5a7a", "#c9ccc8"); bufanda("#6e6250", "#524838", 5); manos("#33302c", estilo="cuero")
    pierna("#33363c", 28, r=1.0, bota="#26201c", cana=0.17); t = chaqueta(G, G2, 28, 0.172, 0.118, largo=0.32, cierre="botones", mat="lana", cuello=0.032); bolsillos(t, G, G2, 0.78, 0.12, 0.1, 0.1, r_abrigo); cinturon(t, 0.9, "#26201c", 0.04); colgado("linterna", 0.22, 0.04); radio_pecho(t, 0.1, 1.15)


# ------------------------------------------------------------------ Estadio
@persona("nelson", 1.05)
def nelson():   # Nelson Pavez, 50, utilero: overol burdeo, gorro crema y el saco de mallas a la espalda
    cabeza("#a87352", None, corte=RAPA, ceno=0.3, cejas="#3a2c24", barba=0.85, iris="#2f1f15"); edad(0.6); gorro(CRE, "#a39a80", 7); respira("disco", "#4a4240", BUR, None); manos("#8a7350", "#6b5638", estilo="obra")
    pierna(BUR, 29, r=1.1, bota="#3a2d23", cana=0.18, carga=BUR2, parche_="#8a7a5a"); t = chaqueta(BUR, BUR2, 29, 0.186, 0.13, mangas_="#a39a80", mat="gabardina", panza=1.12); cinturon(t, 0.885, "#5a4632", 0.05); tirantes(t, "#5a4632", 0.09, 0.036); colgado("llave", -0.23)
    f = F(); f.esf((0, -0.235, 1.1), (0.17, 0.1, 0.18)).esf((0.02, -0.22, 1.26), (0.09, 0.07, 0.07)); blando("saco", f, lambda p, n: "#5a5648" if (p.x * 34 + p.z * 34) % 1 < 0.16 or (p.x * 34 - p.z * 34) % 1 < 0.16 else "#b5ad95", r_fijo("pack"), tris=900, voxel=0.006, suav=3, pliegue=pliegues(0.008, 26, 18, 29), mat="lona")


@persona("deyanira", 0.8)
def deyanira():   # Deyanira Cuesta, 34, colombiana, kinesióloga del club: buzo crema con franja burdeo, brazal con cruz verde y vendas
    cabeza("#5f3d2b", "#120d0b", ceno=0.15, cejas="#120d0b", fem=True, iris="#1c110c", melena_kw=dict(n=70, vol=0.35, grosor=0.009, frente=0.9, lados=0.0, nuca=-0.3, sem=17.0)); cola("#120d0b", 1.1); respira("dos", "#4a4d50", CRE, "#4f9a74"); manos("#7f9cae", estilo="nitrilo")
    tp = pierna(CRE, 30, r=1.03, bota=BUR, suela=CRE, cana=0.13, mat_bota="tela", fem=True, mug="#4f3c28"); franja(tp, BUR, 0.24, 0.74, 0.024); t = chaqueta(CRE, "#a39a80", 30, 0.162, 0.11, fem=True, mat="algodon", mangas_=lambda p, n: BUR if p.z > 1.13 else CRE, pinta=lambda p, n: BUR if p.z > 1.19 else None, mug="#4f3c28")
    tm = arbol(partes("manga")); duro("brazal", banda(tm, (-AX, 0, 1.02), (0, 0, 1), (-1, 0, 0), 0, 2 * PI, 0.065, 0.004, sep=0.003, n=20, rmax=0.13), lambda p, n: "#4f9a74" if p.x < -AX and max(abs(p.y), abs(p.z - 1.02)) < 0.021 and min(abs(p.y), abs(p.z - 1.02)) < 0.0075 else "#e0dccd", r_brazo, mat="algodon"); correa_cruzada(t, (0.115, 0, 1.262), (-0.165, 0, 0.94), "#33302e", 0.04); colgado("bolso", -0.205, 0.05, BUR); cinturon(t, 0.88, "#33302e", 0.036)


@persona("franco", 0.65)
def franco():   # Franco Ibacache, 23, de la juvenil: polerón burdeo con capucha puesta, pantalón corto sobre calzas y canilleras
    cabeza("#d8a685", None, corte=RAPA, ceno=0.3, cejas="#2b1d16", iris="#3f4f3a"); capucha(BUR, BUR2, 21); respira("tubo", "#33302e", CRE, "#a8842f"); manos("#a8842f", "#6e5520", estilo="cuero")
    tp = pierna("#26282c", 31, r=0.97, bota="#a8842f", suela="#26282c", cana=0.13, mat_bota="tela", pinta=lambda p, n: CRE if p.z > 0.56 else "#26282c"); canillera(tp, BUR); t = chaqueta(BUR, BUR2, 31, 0.162, 0.108, cierre="", mat="algodon", pinta=lambda p, n: "#a8842f" if abs(p.x - p.z + 1.1) < 0.03 else None); cartuchera(t, "#33302e", 1.0, 3); codera("#33302e", (1,)); colgado("linterna", 0.2, 0.03)


@persona("ruth", 0.95)
def ruth():   # Ruth Alarcón, 55, boletera del estadio: parka crema acolchada, bufanda burdeo, lentes y la pistola de bengalas al pecho
    cabeza("#dbae90", "#8a4a34", ceno=0.5, cejas="#5a3525", fem=True, iris="#4a5a5f", melena_kw=dict(n=54, vol=0.9, grosor=0.0125, frente=0.6, lados=-0.2, nuca=-0.5, largo=1.2, sem=18.0)); edad(0.8); lentes(BUR, 0.0215); respira("disco", "#8a857a", BUR, None); bufanda(BUR, CRE, 6, 0.032); manos("#4d1d24", estilo="fino")
    pierna("#4a4a50", 32, r=1.05, bota="#4a3324", cana=0.23, cordones=False, fem=True); t = chaqueta("#b3a88c", "#8d8369", 32, 0.176, 0.124, puffer=True, fem=True, mat="algodon", panza=1.08, mug="#4f3c28"); cinturon(t, 0.89, "#4a3324", 0.042); bengalas(t, (0.075, 0.095, 0.115), 1.12); radio_pecho(t, -0.1, 1.14); colgado("bolso", 0.21, 0.05, "#5a4632")
