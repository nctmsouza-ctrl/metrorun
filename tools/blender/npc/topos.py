# Metrorunners · tools/blender/npc/topos.py — Los Topos: seis de los que viven en el túnel de la Línea 5 y cuidan la zapata que les da luz.
# Gente de turno y vecinos que bajaron el primer día. Polvo gris de balasto encima, linterna en la frente y ropa de vía recortada y vuelta a coser.
from gente import *
POLVO = "#77726a"


@persona("segundo", 0.95)
def segundo():   # Segundo Maldonado, 57, cuadrilla de vía: el que habla en la entrada
    N, N2 = "#a85a30", "#7d4223"
    cabeza("#a9765a", None, corte=RAPA, ceno=0.5, cejas="#6b625a", barba=0.8, iris="#33241a"); edad(1.0); casco("#b9b4a4", "#7d786a", vivo=True); respira("dos", "#36393b", "#6a675e", "#a85a30"); manos("#7d6a4c", "#5b4a33", estilo="obra")
    pierna("#4f5149", 3, r=1.08, bota="#3a2d23", puntera="#6d7378", carga="#42443d", rod="#2b2d2f", mug=POLVO)
    t = chaqueta(N, N2, 3, 0.182, 0.124, cierre="broches", panza=1.08, mug=POLVO, largo=0.0); franjas(t, (1.0, 1.13), "#8f8a3c"); cinturon(t, 0.885, CUERO2, 0.046); radio_pecho(t, -0.1, 1.19); colgado("llave", -0.215); colgado("linterna", 0.21, 0.03)


@persona("jacqueline", 0.78)
def jacqueline():   # Jacqueline Soto, 41, boletera: frazada a rayas con corte al medio, escopeta de su abuelo
    cabeza("#c08a68", "#3a231a", ceno=0.4, cejas="#2b1a13", fem=True, iris="#4a3020", melena_kw=dict(n=52, vol=0.8, grosor=0.012, frente=0.6, lados=-0.25, nuca=-0.8, largo=2.4, sem=2.0)); edad(0.4); frontal(); panuelo_cara(cuadros("#5a4a4c", "#7d6a66", "#2f2a2c", 0.02), 2)
    manos("#4a4440", estilo="fino"); pierna("#3f4650", 5, r=0.98, bota="#4a3a30", cana=0.17, mug=POLVO, fem=True, mat="mezclilla", parche_="#6a5a48")
    chaqueta("#4c4a50", "#38363c", 5, 0.158, 0.106, fem=True, cierre="", mat="lana", mug=POLVO); t = manta("#6f4a3a", "#b8a988", 0.95, 5); canana(t); colgado("cantimplora", -0.21, 0.02)


@persona("nahuel", 0.7)
def nahuel():   # Nahuel Curín, 24, el que corre los recados por el ducto: polerón, rodilleras y cuerda
    cabeza("#a06d4e", None, corte=RAPA, ceno=0.1, cejas="#17100d", iris="#2b1a12"); capucha("#5a5f55", "#474b43"); frontal((0, 0.112, 1.55), 0.108, 1.545); respira("uno", "#2f3336", "#5b5f58", "#a85a30"); manos("#3a3d3f", estilo="tecnico")
    tp = pierna("#5b5346", 8, r=0.98, bota="#2c2e31", suela="#a8a698", cana=0.13, mat_bota="tela", rod="#a85a30", mug=POLVO); canillera(tp, "#8d8a80")
    t = chaqueta("#5a5f55", "#474b43", 8, 0.16, 0.106, cierre="", mug=POLVO, mat="algodon"); codera("#8d8a80"); duro("canguro", parche(t, (0, 0, 0.965), (0, 1, 0), 0.19, 0.09, 0.006, 0.003, n=8, m=5), "#4d5149", r_torso, mat="algodon")
    correa_cruzada(t, (-0.115, 0, 1.262), (0.165, 0, 0.94), "#8f8a3c", 0.03); f = F(); [f.toro((-0.01 + 0.012 * i, -0.13 - 0.012 * i, 1.09), 0.125, 0.0125, Euler((PI / 2, 0.5, 0)), (1, 1.25, 1), n=34, m=6) for i in range(3)]; duro("cuerdaE", f, lambda p, n: CUERDA if int(math.atan2(p.x, p.z - 1.09) * 22) % 2 else "#a8946c", r_fijo("pack"), liso=True)


@persona("ivonne", 0.8)
def ivonne():   # Ivonne Paredes, 34, señalera: chaleco naranja sobre chaleco de lana, trenza y banderín
    N = "#b0622f"; cabeza("#d3a685", "#5a3a26", ceno=0.35, cejas="#4a2f1f", fem=True, iris="#5a6a4a", melena_kw=dict(n=64, vol=0.5, grosor=0.0125, frente=0.78, lados=-0.14, nuca=-0.5, sem=5.0)); trenza("#5a3a26", 1); frontal(); respira("disco", "#3b3f42", "#a59f90", None); manos("#6a5a44", "#4a3d2c", estilo="obra")
    pierna("#474c4e", 11, r=1.0, bota="#33291f", carga="#3b4042", fem=True, mug=POLVO)
    ch = lambda p, n: REFLE if min(abs(abs(p.x) - 0.09), abs(p.z - 0.98)) < 0.011 else ("#8f8a3c" if min(abs(abs(p.x) - 0.09), abs(p.z - 0.98)) < 0.022 else None)
    t = chaqueta(N, "#84471f", 11, 0.166, 0.112, fem=True, pinta=ch, abre=0.03, camisa="#6d7370", mangas_="#6d7370", mug=POLVO); cinturon(t, 0.885, "#2b2622", 0.036); radio_pecho(t, -0.1, 1.17); colgado("linterna", -0.205, 0.03)
    f = F(8); f.cil((0.21, -0.03, 0.6), (0.21, -0.03, 0.9), 0.008); duro("palo", f, "#8a6a45", r_fijo("hips"), liso=True); f = F(12); f.cil((0.21, -0.03, 0.62), (0.21, -0.03, 0.78), 0.02); blando("banderin", f, "#a03a2c", r_fijo("hips"), tris=240, voxel=0.004, suav=2, pliegue=pliegues(0.005, 60, 12, 1), mat="algodon")


@persona("boris", 1.25)
def boris():   # Boris Cárcamo, 47, ex guardia de andén: parka negra acolchada, enorme, con coderas de tubo
    cabeza("#c9997a", None, corte=RAPA, ceno=0.8, cejas="#2b211c", barba=0.6, iris="#4a4a44"); edad(0.5); gorro("#5b3a34", "#472c28", 3); frontal((0, 0.116, 1.545), 0.105, 1.538); respira("tubo", "#292c2f", "#5b5f62", "#8f8a3c"); manos("#26282a", estilo="cuero")
    pierna("#33363a", 4, r=1.16, bota="#1f2123", cana=0.23, carga="#292c30", rod="#4b5054", mug=POLVO)
    t = chaqueta("#4d5046", "#373a32", 4, 0.19, 0.132, puffer=True, mat="nailon", panza=1.14, mug=POLVO); cartuchera(t, "#2f3234", 1.02, 4); codera("#7d786a", z=0.86, alto=0.15); cinturon(t, 0.88, "#1f1c1a", 0.05); colgado("linterna", -0.225, 0.03)


@persona("abelina", 0.85)
def abelina():   # Abelina Rojas, 63, la que cocina abajo: abrigo largo de lana, chal y gorro tejido
    cabeza("#b17f5f", "#a39d95", ceno=0.35, cejas="#8a837a", fem=True, iris="#3a2a1c", melena_kw=dict(n=50, vol=0.5, grosor=0.011, frente=0.5, lados=-0.3, nuca=-0.7, largo=1.5, sem=3.0)); edad(1.0); gorro("#7a4a4a", "#5f3838", 6); lentes("#5a4a34", 0.021); panuelo_cara("#8a8271", 5); manos("#5a5248", estilo="fino")
    pierna("#3d3a3c", 9, r=1.02, bota="#3f342c", cana=0.2, cordones=False, fem=True, mug=POLVO)
    t = chaqueta("#5b5a48", "#454436", 9, 0.174, 0.122, fem=True, largo=0.26, cierre="botones", mat="lana", panza=1.12, mug=POLVO); bolsillos(t, "#5b5a48", "#454436", 0.79, 0.12, 0.1, 0.1, r_abrigo)
    f = F(); f.falda(1.06, 1.31, (0.24, 0.19), (0.072, 0.076), 0.4, 2 * PI - 0.4, 0.015, (9, 0.002, 0.012), cy=-0.012, perfil=0.36); blando("chal", f, lambda p, n: "#8b7a5a" if (p.z * 55 % 1) > 0.35 else "#6f6047", r_poncho, tris=1500, voxel=0.0048, suav=3, pliegue=pliegues(0.004, 20, 11, 3), mat="lana"); colgado("bolso", 0.2, 0.05, "#6a5a44")


@persona("rene", 1.05)
def rene():   # René Astudillo, 52, soldador de rieles: delantal de cuero, careta subida y tubos de oxicorte a la espalda
    cabeza("#b98462", None, corte=RAPA, ceno=0.45, cejas="#57504a", barba=0.8, iris="#3a2a1c"); edad(0.7); gorro("#6d5a34", "#544526", 4); antiparra("#33302a", "#2f4a35", 0.026, "#5a4a34"); respira("disco", "#4a4640", "#8a5a34", None); manos("#8a6a45", "#5f4830", estilo="obra")
    pierna("#54504a", 16, r=1.1, bota="#3a2d23", cana=0.2, puntera="#6d7378", rod="#5f4830", mug="#171513"); t = chaqueta("#5a6670", "#424c54", 16, 0.184, 0.126, mat="mezclilla", panza=1.1, mug="#171513", largo=0.06)
    f = F(); f.falda(0.6, 1.2, (0.212, 0.162), (0.178, 0.146), math.radians(-62), math.radians(62), 0.007, (4, 0.002, 0.01), cy=0.0, n=30); blando("delantal", f, sucio("#7a5230", 16, "#231a14"), r_abrigo, tris=900, voxel=0.0045, suav=3, pliegue=pliegues(0.003, 20, 9, 16), mat="cuero"); tirantes(t, "#5f4830", 0.085, 0.03); cinturon(t, 0.9, "#4a3524", 0.045); colgado("llave", -0.23)
    for s, c in ((-1, "#7a2f28"), (1, "#3f5f4a")): duro("tubo", F(16).cil((s * 0.056, -0.2, 0.93), (s * 0.056, -0.2, 1.2), 0.046).esf((s * 0.056, -0.2, 1.2), (0.046, 0.046, 0.034)).cil((s * 0.056, -0.2, 1.22), (s * 0.056, -0.2, 1.265), 0.012), c, r_torso, mat="metal")
