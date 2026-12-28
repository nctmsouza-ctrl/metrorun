/* Metrorunners · js/config-caras.js — la cara de cada persona: sus facciones, sus cejas, su barba y sus años. Se aplica al cargar el cuerpo (js/juego/caras.js), sin volver a hornear el modelo.
   Todas salen de las mismas dos cabezas (mujer y hombre), así que sin esto son la misma cara con otro color. En milímetros, salvo donde dice veces. Orden:
   sexo · años · nariz: veces el ancho, largo hacia adelante, caballete · mandíbula: ancho · mentón: adelante · pómulos: ancho · largo de la cara · labios: grosor
   · ojos: separación, veces el tamaño, caída de la punta de afuera · cejas: veces el grosor, arco · barba (0 a 1) · pecas o manchas (0 a 1) · color de cejas y barba.
   Persona nueva: una línea aquí. Script clásico; va después de config-ojos.js. */
"use strict";
CONFIG.caras={
  bigote:{hebras:2300,medio:0.034,largo:[0.010,0.017],ancho:0.00048,alza:0.0034,suelta:0.42,mechon:1300,sombra:0.35}, // hebras, hasta dónde llega a cada lado y medidas (m), cuánto se levanta de la piel, cuánto se cruzan, mechones y cuánto se aclara bajo la nariz
  nace:{hebras:900,hasta:0.011,largo:[0.004,0.009],ancho:0.00028,lado:{short04:{y:1.474,tupe:4,hebras:4500},short02:{y:1.476,tupe:4,hebras:3600,hasta:0.017,fondo:0.024}}}, // pelitos del nacimiento del pelo: cuántos, a cuánto del corte nacen los últimos, cuánto se meten bajo él y ancho (m) · lado: cortes que también lo llevan en la sien y la patilla, desde qué altura, cuánto más tupido, cuántos en total y a cuánto del corte (si la lámina va levantada) y desde qué fondo
  fleco:{sin:[],de:{short02:1,short01:0.55,long01:{l:1.3,n:1100,alto:[1.437,1.53],lado:[0.045,0.1,-0.035],tono:[1,1.4]}},puntas:{n:700,denso:300000,largo:[0.012,0.034],vuelve:0.012,mete:0.002,nino:0.4,atras:{n:1100,largo:[0.018,0.04],mete:0.002}},hebras:2100,entra:0.012,borde:3,junta:6,mechon:0.0055,punta:0.8,barre:0.55,alto:[1.512,1.6],largo:[0.014,0.031],ancho:0.0004,baja:0.0009,tono:[0.6,1.2]}, // hebras sueltas del flequillo: a quién no, en qué cortes y qué tan largas, cuántas, hasta cuánto más atrás nacen (m), cuánto más tupido abajo, de a cuántas se juntan, en qué ancho y cuánto se cierran en la punta, cuánto se doblan hacia un lado (puntas: las que cuelgan del mechón de adelante de la melena: cuántas, por m² de borde, largo, cuánto van hacia atrás y cuánto se separan), a qué altura nacen y medidas (m)
  patilla:{de:["short04","short02","short01"],hebras:2000,alto:[1.484,1.444],oreja:-0.005,ancho:[0.049,0.016,0.00021],largo:[0.004,0.008],atras:0.25,peina:1.5,raiz:1,monta:[0.52,0.6,0.007,0.0045,0.27],vello:{de:["ponytail01"],hebras:380,alto:[1.476,1.456],ancho:[0.02,0.009,0.00012],largo:[0.004,0.01],atras:0.35,peina:0,raiz:0}}, // patillas de los hombres: en qué cortes, cuántos pelos, de qué altura a cuál, dónde termina la oreja, ancho arriba, abajo y de cada pelo, largo (m) y cuánto se tienden hacia atrás, cuánto más arriba, donde siguen al pelo peinado (peina), cuánto se pintan las raíces en la piel · monta: en qué tramo de arriba y qué parte de los pelos nace sobre el filo del pelo, cuánto más arriba y cuánto afuera de la piel (m), y dónde empieza ese tramo
  orilla:{de:["long01"],hebras:[1400,1200],arriba:[1.43,0.2],alto:[1.47,1.565],hasta:0.012,medio:0.03,cae:[0.5,-0.9],abre:0.28,largo:[0.018,0.04],ancho:0.00032,alza:0.0016,tono:[0.8,1.4],tomado:{ponytail01:{hebras:[1500,0],largo:[0.006,0.026],alto:[1.49,1.565],ancho:0.0002,hasta:0.0045,abre:0.6,alza:0.0008}}}, // tomado: los cortes que se peinan hacia atrás · melenas: hebras largas en el nacimiento, sobre la frente. En qué cortes, cuántas en la piel y cuántas sobre el pelo, desde qué altura y hasta qué fondo van estas, entre qué alturas las primeras, a cuánto del borde nacen, en qué ancho se junta la luz de la partidura, cuánto suben en ella y caen en la sien, cuánto se desordenan, medidas (m) y tono
  sienes:{de:["short02","short01","ponytail01"],hacia:{ponytail01:[0.12,1]},hebras:1900,hasta:0.012,cae:1.4,peina:0.8,largo:[0.006,0.013],ancho:0.00029}, // las mismas en sienes y patillas: en qué cortes, hasta dónde pasan del filo, cuánto caen y medidas (m)
  nuca:{de:["long01"],hebras:900,junta:9,ancho:0.05,alto:[1.445,1.5],baja:0.022,grueso:0.0005}, // melenas: mechones que caen por la nuca. En qué cortes, cuántos pelos, de a cuántos, medio ancho que cubren, entre qué alturas nacen, cuánto varía su largo y grosor (m)
  coronilla:{veces:2,arista:0.009,desde:1.44,tope:0.012}, // melenas y colas: cuántas veces se parten las aristas largas de arriba, desde qué largo, desde qué altura y cuánto puede salir el punto nuevo (m)
  cejas:{hebras:520,fina:0.82,largo:[0.0055,0.0100],ancho:0.00036,alza:0.0007}, // hebras de las dos cejas, qué tan delgada puede ser la banda en que nacen (veces la normal), largo y ancho (m) y cuánto se despegan de la piel
  pestanas:{hebras:46,borde:[0.0016,0.0006],largo:1.15,ancho:0.0003,raiz:0.07,tramos:10}, // hebras por ojo, cuánto se adelantan y bajan para nacer en el filo del párpado (m), largo (1: toda la lámina, unos 6 mm), ancho en la raíz (m) y alto de la línea oscura
  pelo:{mechones:1000,ancho:[0.007,0.013],largo:[0.024,0.048],alza:0.0024,hunde:0.0010,alisa:4}, // hebras que cubren el pelo del modelo: cuántas, medidas (m), cuánto se despegan, y cuánto se achica y alisa el casco de abajo
  jugables:{de:{atleta:[[0.0065,1.6165,0.0084],[0.0052,1.5446,0.1105,"cola"]],cantante:[[-0.0034,1.6165,0.0101],[0.0021,1.6894,0.0139,"mono"]],grafitera:[[-0.005,1.6091,0.0041],[0.0074,1.6699,0.0333,"pompon","a9aba6"]],medica:[[-0.0025,1.4347,-0.1030,"frente"]]},color:{atleta:"17120f",cantante:"16131a",grafitera:"1e1a22",medica:"20160f"},centro:[0,1.492,0.012],corona:[0.1,1,0.3],canto:0.007,hueco:[17,9,0.011],hunde:{atleta:[-1,1.548,1.49,-0.058,-0.032]},casco:{hebras:1700,tapa:0.8,gruesa:2.2,partes:3,largo:[0.025,0.055],pasa:0.016,abre:0.45,alza:0.0032},frente:{hebras:3600,partes:4,largo:[0.03,0.055],pasa:0.02,ancho:0.0003,abre:0.75,alza:0.0014,corona:[0,-0.25,-1],desde:1.534,nace:0.014,atras:-0.03},cola:{hebras:380,partes:4,largo:[0.05,0.1],pasa:0.025,abre:0.14,alza:0.003},mono:{corona:[0.25,1,0.1],hebras:420,partes:4,largo:[0.03,0.06],pasa:0.006,abre:1.1,alza:0.005},pompon:{lana:1,suelta:3,hebras:1500,partes:2,largo:[0.009,0.013],abre:1.1,ancho:0.0019},junta:5,mechon:0.006,ancho:0.0007,tono:[0.6,1.7]}, // hebras sobre el pelo macizo de las vocaciones (pelo-jugables.js). de: un punto de cada parte, para encontrarla en la malla, qué es y su color si es otro · color · canto: cuánto se hunde el borde del casco (m) · hueco: hasta cuántas celdas (alto, ancho) y desde qué hondura (m) un vacío entre pelo se llena, con tapa hebras por celda, gruesa veces más anchas · hunde: mechón que se mete bajo la piel (lado, y, z) · centro de la cabeza y hacia dónde está la coronilla · cuántas, largo, cuánto pasan del borde, cuánto se desordenan y se levantan (m) · de a cuántas se juntan, en qué ancho, grosor y tono · lana: derechas hacia afuera
  orejas:{x:0.07,y:[1.43,1.525],z:[-0.05,0.008],min:0.0032,afloja:0.34}, // qué parte de la cabeza se parte más fino (m, en la cabeza de base), desde qué largo de canto y cuánto se acercan los puntos de antes al promedio de sus vecinos
  junta:0.92, // cuánto se cierran los labios en reposo
  pano:{sube:0.012,ancho:0.45,aire:0.007,cae:0.085,baja:0.007,ruedo:0.0024}, // pañuelo sobre la nariz: cuánto pasa de la punta (m), ancho de esa subida (rad), separación de la piel y hasta qué distancia del borde va pegado (más abajo cuelga suelto) · baja: cuánto cae el borde en los pómulos · ruedo: grueso del doblez del borde
  lentes:{grosor:0.0024,ancho:0.0012,sube:0.005,sale:0.016,tinte:0.06,reflejo:0.9}, // anteojos: grosor del alambre, cuánto más grande el aro, y cuánto pueden subir y adelantarse para apoyarse en la máscara (m); tinte: cuánto oscurece el cristal; reflejo: cuánto brilla
  rejilla:{rayos:"ariel benjamin ivonne marcela marin soledad daniela nelson ruth",barra:0.0019,alto:0.0022,hondo:0.0034}, // filtros de las máscaras: quiénes la llevan solo de rayos, ancho y relieve de cada barra y hondo del fondo (m). Los colores: tools/cabezas/rejilla.py
  // cae: a quién se le baja la vuelta del gorro para tapar el borde que asomaba debajo (m)
  // vuelta: a quién le falta el doblez del gorro de lana, con su alto, cuánto sale y cuánto se sube (m)
  gorroFino:{cae:{rene:0.004},labio:[72,0.0040],vuelta:{nacho:[0.034,0.0042,0.004]},parte:2,largo:0.0114,alisa:6,goma:[0.0125,0.022],capucha:0.0128,boca:10,vidrio:0.005,guarda:0.003,ruedo:{vuelta:2.15,filas:[[-0.003,-0.002],[-0.0025,0.003],[0.001,0.0055],[0.006,0.0055],[0.0105,0.0035],[0.0125,-0.002]]}}, // boca: cuánto se plancha el borde de las capuchas. vidrio: cuánto se mete el de las antiparras en su marco (m). guarda: a cuánto de la capucha queda el pelo. ruedo: el dobladillo, hasta qué ángulo baja y, de adentro hacia afuera, a qué distancia del borde va cada fila y cuánto se levanta. gorros, cascos y pañuelos: cuántas veces se parte cada triángulo (contorno redondo), desde qué largo de lado (m) y cuánto se planchan las abolladuras. capucha: su largo. goma: el de la máscara, sin y con capucha (ahí ya no queda margen de triángulos)
  gorro:0.023, // a cuánto del cráneo queda la copa de gorros y jockeys (m): menos es más ajustado
  charla:{ojos:0.5,luz:1.1,alcance:1.9,color:0xffe0c2,donde:[0.5,0.42,0.75],cerca:1.7,lejos:3}, // luz suave sobre la cara que se tiene al frente, en primera persona. ojos: cuánto más la mira a uno (0 a 0,6) · luz: fuerza · hasta dónde llega (m; corto, para que no aclare la pared) · de dónde viene (al lado, arriba, adelante, m) · desde qué distancia
  asimetria:0.45,globo:1,iris:0.47,abren:[0.74,0.90], // cuánto difiere un lado de la cara del otro · tamaño del globo del ojo y del iris (en radios) · entre cuánto y cuánto abren los párpados (en radios)
  piel:{relieve:1,brillo:0.62,base:0.58,foto:0.0008},   // cuánto se marcan arrugas y pliegues · aspereza de la cara (menos = más grasa) · base: la del cuello y las orejas
  // cabezas de cabeza.js: con ?sincabezas en la dirección se ven las de antes. Si se toca su material, pasar la cinemática en Windows antes de subirlo: Direct3D es mucho más delicado
  nueva:!(typeof location!=="undefined"&&/[?&]sincabezas\b/.test(location.search)),
  // la cabeza de cada quien (js/juego/cabeza.js): origen (asi y afr, de 0 a 1; lo que falta es europeo) y rasgos con su fuerza, casi siempre de -1 a 1. Los nombres están en tools/cabezas/arma.py
  cabeza:{
    eladio:"asi:.3 cab-rectangular:.5 cab-grasa:-.6 nariz-hump:.7 nariz-punta:-.5 ojo-bag:.8 ojo-hondo:.5 ojo-puntas:-.4 oreja-scale:.6 oreja-lobe:.7 boca-puntas:-.2",
    norma:"asi:.35 cab-round:.6 cab-grasa:.5 pomulo-volume:.5 ojo-bag:.6 nariz-volume:.3 boca-puntas:-.2 boca-surco:.3",
    sonia:"asi:.7 cab-diamond:.5 pomulo-bones:.6 cab-grasa:.1 ojo-epicanto:.2 nariz-flaring:.3",
    moises:"asi:.35 cab-square:.6 cab-round:.3 cab-grasa:.3 ojo-bag:.6 ojo-hondo:.4 nariz-volume:.5 ceja-hueso:.3",
    herminia:"asi:.75 cab-round:.7 cab-grasa:.1 pomulo-bones:.6 ojo-bag:.8 nariz-volume:.4 nariz-punta:-.4 boca-surco:.6 oreja-lobe:.6 ojo-puntas:-.3",
    cristian:"asi:.3 cab-diamond:.4 cab-grasa:-.4 ojo-bag:.4 ojo-hondo:.4 nariz-hump:.5 menton-prominent:.2 boca-puntas:-.3",
    renata:"nino-f:.62 asi:.3 cab-oval:.3 pomulo-bones:.2 oreja-wing:.2",
    isidora:"nino-f:1 asi:.35 cab-round:.2 pomulo-volume:.2 nariz-punta:.2",
    amaro:"nino-m:1 asi:.4 cab-round:.3 oreja-wing:.5 pomulo-volume:.2",
    julieta:"nino-f:.8 bebe-f:.3 asi:.25 cab-round:.3 pomulo-volume:.4",
    catalina:"asi:.35 afr:.25 cab-oval:.5 pomulo-bones:.4 nariz-flaring:.3 boca-lowerlip-volume:.3 ojo-bag:.3 cab-grasa:.15",
    nacho:"asi:.4 cab-rectangular:.4 nariz-hump:.4 ceja-hueso:.3 menton-width:-.2 oreja-wing:.4 cab-grasa:-.3",
    washington:"asi:.3 cab-rectangular:.5 cab-grasa:-.5 nariz-hump:.6 nariz-punta:-.5 ojo-bag:.7 ojo-puntas:-.4 boca-puntas:-.4 oreja-lobe:.5",
    herido:"asi:.35 cab-square:.4 nariz-hump:.4 ojo-bag:.5 cab-grasa:.2 boca-puntas:-.3",
    vecina:"asi:.35 cab-oval:.6 pomulo-volume:.3 nariz-punta:.3 boca-upperlip-volume:.2 ojo-height2:.2",
    trabajador:"asi:.4 cab-square:.7 menton-width:.4 nariz-hump:.3 ceja-hueso:.4 cab-grasa:.2",
    elisa:"asi:.2 cab-diamond:.5 pomulo-bones:.6 cab-grasa:-.3 nariz-hump:.2 ojo-hondo:.2",
    manuel:"asi:.35 cab-round:.6 cab-grasa:.7 nariz-volume:.5 menton-width:.4 ojo-bag:.5 boca-surco:.5",
    marin:"afr:.4 asi:.2 cab-rectangular:.7 cab-grasa:-.4 pomulo-bones:.4 menton-height:.3",
    ariel:"asi:.2 cab-triangular:.3 cab-invertedtriangular:.4 cab-grasa:-.5 oreja-wing:.6 nariz-punta:.3",
    giuliano:"cab-square:.5 menton-prominent:.5 menton-cleft:.6 nariz-greek:.5 ceja-hueso:.5",
    segundo:"asi:.55 cab-square:.5 nariz-hump:.7 nariz-punta:-.4 ojo-bag:.6 pomulo-bones:.4 boca-puntas:-.3",
    jacqueline:"asi:.35 cab-round:.6 cab-grasa:.4 boca-lowerlip-volume:.4 pomulo-volume:.5",
    nahuel:"asi:.75 cab-diamond:.4 pomulo-bones:.7 ojo-epicanto:.3 cab-grasa:-.1",
    ivonne:"cab-oval:.4 cab-rectangular:.3 cab-grasa:-.4 nariz-hump:.4 nariz-scale-vert:.3 ojo-hondo:.4",
    boris:"cab-square:1 menton-width:.7 cab-grasa:.4 ceja-hueso:.7 nariz-volume:.4 ojo-height2:-.4",
    abelina:"asi:.5 cab-round:.7 cab-grasa:.4 ojo-bag:.6 pomulo-volume:.4 nariz-flaring:.4 ojo-puntas:-.4",
    rene:"asi:.2 cab-rectangular:.5 nariz-hump:.9 nariz-scale-vert:.3 ojo-hondo:.4 boca-surco:.4",
    osvaldo:"asi:.15 cab-square:.7 ceja-hueso:.6 menton-width:.4 ojo-bag:.5 nariz-hump:.4 cab-grasa:.2",
    yasna:"asi:.6 cab-diamond:.4 pomulo-bones:.6 ojo-epicanto:.2 boca-lowerlip-volume:.3",
    benjamin:"cab-oval:.4 cab-grasa:-.5 nariz-punta:.4 oreja-wing:.5 menton-width:-.3",
    gladys:"asi:.5 cab-round:.8 cab-grasa:.6 pomulo-volume:.6 nariz-flaring:.4 ojo-height2:-.2",
    wilner:"afr:.95 cab-oval:.3 pomulo-bones:.4 frente-nubia:.3",
    tito:"cab-triangular:.3 cab-rectangular:.4 cab-grasa:-.7 nariz-hump:.7 nariz-punta:-.7 oreja-scale:.6 oreja-lobe:.7 ojo-bag:.8 ojo-hondo:.4",
    soledad:"asi:.65 cab-diamond:.5 pomulo-bones:.7 cab-grasa:.1 ojo-epicanto:.2 boca-puntas:-.2",
    rodrigo:"asi:.15 cab-square:.5 menton-prominent:.4 nariz-greek:.4 ceja-hueso:.3",
    mireya:"asi:.3 cab-square:.5 cab-grasa:.4 menton-width:.3 ojo-bag:.5 boca-puntas:-.4 ojo-pliegue:-.4",
    kevin:"asi:.25 cab-round:.4 oreja-wing:.5 nariz-punta:.4 cab-grasa:.1",
    marcela:"cab-oval:.6 cab-grasa:-.5 nariz-hump:.5 pomulo-bones:.5 ojo-pliegue:-.3 menton-height:.2",
    cristobal:"afr:.2 asi:.35 cab-diamond:.3 pomulo-bones:.4 menton-prominent:.3",
    hernan:"asi:.45 cab-round:.5 cab-grasa:.3 nariz-volume:.5 ojo-bag:.8 ojo-puntas:-.4 boca-surco:.5",
    antonia:"cab-invertedtriangular:.5 cab-oval:.3 nariz-punta:.5 ojo-height2:.3 boca-cupidsbow:.4 cab-grasa:-.2",
    bastian:"cab-oval:.5 cab-grasa:-.3 menton-width:-.3 ojo-height2:.2 nariz-curva:-.3",
    daniela:"asi:.3 cab-oval:.4 nariz-hump:.4 pomulo-bones:.3 ojo-bag:.2",
    patricio:"cab-rectangular:.7 cab-grasa:-.4 nariz-hump:.5 nariz-scale-vert:.4 frente-sien:-.4 oreja-scale:.3",
    rosalba:"asi:.7 cab-round:.7 cab-grasa:.3 pomulo-volume:.5 nariz-flaring:.3",
    yulimar:"afr:.6 asi:.15 cab-oval:.5 pomulo-bones:.5 nariz-greek:-.3",
    oscar:"cab-rectangular:.4 cab-grasa:-.4 nariz-punta:-.6 nariz-hump:.5 oreja-scale:.6 oreja-lobe:.6 ojo-bag:.7 ojo-hondo:.5 boca-puntas:-.4",
    ximena:"asi:.45 cab-square:.4 pomulo-bones:.6 menton-width:.2 ceja-hueso:.3 cab-grasa:-.2",
    maicol:"asi:.4 cab-triangular:.3 nariz-hump:.4 oreja-wing:.4 ceja-hueso:.3",
    lucho:"asi:.4 cab-round:.6 cab-grasa:.5 nariz-volume:.7 ojo-bag:.7 boca-surco:.6 oreja-lobe:.4",
    yerko:"asi:.35 cab-square:.8 menton-width:.6 ceja-hueso:.6 nariz-volume:.3 cab-grasa:.2",
    camila:"asi:.5 cab-diamond:.6 pomulo-bones:.6 cab-grasa:-.3 menton-prominent:.3",
    quispe:"asi:.95 cab-diamond:.3 pomulo-bones:.8 nariz-hump:.8 nariz-punta:-.3 ojo-epicanto:.4",
    nelson:"asi:.3 cab-round:.5 cab-square:.4 cab-grasa:.7 nariz-volume:.6 ojo-bag:.5",
    deyanira:"afr:1 cab-oval:.5 pomulo-volume:.4",
    franco:"cab-square:.4 menton-cleft:.4 nariz-greek:.4 cab-grasa:-.2",
    ruth:"cab-round:.4 cab-oval:.3 pomulo-volume:.4 ojo-bag:.5 nariz-punta:.2 boca-puntas:-.2 ojo-pliegue:-.3"},
  // el corte de pelo de cada quien (js/juego/cortes.js): short01…04, bob02, long01, ponytail01 o afro01 (otros de MakeHuman: tools/cabezas/pelos.py). pega:0 deja el flequillo suelto; canas: 0 a 1, en las sienes; largo: hasta qué altura llega la melena (m); espejo:1 lo peina para el otro lado. Sin línea queda como lo trae su modelo
  corte:{
    eladio:"short02",norma:"long01 largo:1.39 canas:.5",sonia:"ponytail01 canas:.35",moises:"short01",herminia:"ponytail01 canas:1",cristian:"short04",
    renata:"ponytail01",isidora:"long01 largo:1.33",amaro:"short02",julieta:"long01 largo:1.37",
    catalina:"ponytail01 canas:.2",nacho:"short04",washington:"short04",herido:"short01",vecina:"ponytail01",trabajador:"short01",
    elisa:"ponytail01",manuel:"short02",marin:"short01",ariel:"short02",giuliano:"short04",segundo:"short02",
    jacqueline:"long01 largo:1.39",nahuel:"short01",ivonne:"ponytail01",boris:"short04",abelina:"short02",rene:"short02",osvaldo:"short02",yasna:"ponytail01",benjamin:"short01",gladys:"ponytail01",tito:"short02",
    soledad:"ponytail01",rodrigo:"short01",mireya:"short02",kevin:"short01",marcela:"short02",cristobal:"short04",antonia:"short04",bastian:"short02",daniela:"ponytail01",patricio:"short04",
    rosalba:"ponytail01",yulimar:"afro01",oscar:"short02",ximena:"ponytail01",lucho:"short02",yerko:"short04",camila:"ponytail01",quispe:"short01",nelson:"short02",deyanira:"ponytail01",franco:"short01",ruth:"short01",
  },
  de:Object.fromEntries(Object.entries({
    // PM-01 y los que se rescatan
    eladio:     ["m",76, 1.16, 4.0, 2.0,-1.0,-0.5,-1.0, 3.0,-1.6,-0.2,0.86, 1.8, 1.50,-0.6,0.30,0.9,"b9b4aa"],
    norma:      ["f",63, 1.10, 1.0, 0.4, 2.5,-0.5, 2.5,-1.0,-0.6, 0.0,0.93, 1.2, 0.42, 1.7,0,0.4,"5a4034"],
    sonia:      ["f",52, 1.12, 0.5, 0.0, 1.0, 0.0, 3.0, 0.0, 0.4, 0.4,0.96, 0.0, 0.70, -0.2,0,0.3,"1b1512"],
    moises:     ["m",41, 1.18, 1.5, 0.6, 3.0, 0.5, 1.5, 1.0, 0.4, 0.0,0.94, 0.6, 1.45, -0.7,0.60,0.1,"1c1512"],
    herminia:   ["f",81, 1.18, 1.5, 0.0, 1.0,-1.5, 2.5,-1.0,-1.6, 0.2,0.88, 1.6, 0.34, 0.3,0,0.9,"c4beb4"],
    cristian:   ["m",35, 1.04, 2.0, 1.2,-0.5, 0.5, 0.5, 2.0, 0.2,-0.2,0.98, 0.2, 1.00, -1.0,0.55,0,"1d1512"],
    renata:     ["f",12, 0.95, 0.0, 0.0,-1.5,-0.5, 0.0, 0.0, 0.4, 0.2,1.06,-0.3, 0.60, -0.3,0,0.1,"4a3427"],
    isidora:    ["f",10, 0.95, 0.0, 0.0, 0.0,-0.5, 0.0, 0.0, 0.4, 0.2,1.06, 0.0, 0.42, 0.9,0,0.3,"57402f"],
    amaro:      ["m",10, 1.00, 0.0, 0.0, 0.0,-0.5, 0.0, 0.0, 0.4, 0.2,1.06, 0.0, 0.50, -0.2,0,0.2,"483326"],
    julieta:    ["f",10, 0.95, 0.0, 0.0, 0.0,-0.5, 0.0, 0.0, 0.4, 0.2,1.08, 0.0, 0.34, 1.0,0,0,"664a36"],
    catalina:   ["f",46, 1.22, 0.5,-1.0, 1.0, 0.5, 2.5, 0.0, 2.2, 0.8,1.04,-0.4, 1.00, 0.8,0,0.15,"17100d"],
    nacho:      ["m",29, 1.10, 1.0, 1.5,-1.0,-0.5, 0.5, 2.0, 0.4, 0.0,1.03, 0.3, 1.45, 0.0,0.45,0.1,"15110f"],
    washington: ["m",63, 1.24, 4.0, 2.5, 1.5, 0.5,-1.5, 4.0,-0.8,-0.6,0.90, 1.4, 1.30,-0.6,0.4,0.5,"77736e"],
    herido:     ["m",54, 1.16, 3.0, 2.0, 0.5, 0.0, 1.5, 3.0,-0.6, 0.2,0.94, 1.1, 1.35,-0.2,0.75,0.2,"3a322c"],
    vecina:     ["f",35, 0.94,-0.5, 0.0,-2.0, 0.0, 1.5,-1.0, 0.8, 0.6,1.06, 0.0, 0.85, 1.0,0,0.2,"231a15"],
    trabajador: ["m",42, 1.14, 2.0, 1.5, 4.0, 2.0, 1.0, 1.0,-0.2,-0.4,0.94, 0.4, 1.55,-0.4,0.8,0.1,"1d1613"],
    // runners
    elisa:      ["f",38, 0.92, 1.5, 1.2, 0.5, 1.0, 2.5, 1.0, 0.6, 0.2,1.04,-0.8, 1.10, 0.6,0,0.1,"20150f"],
    manuel:     ["m",51, 1.28, 2.5, 0.5, 5.0, 0.5, 1.0,-1.5,-0.4, 0.2,0.90, 1.0, 1.50,-0.2,0.8,0.3,"5b524a"],
    marin:      ["m",44, 1.18, 1.0, 0.0,-1.5, 1.0, 0.5, 5.0, 1.4, 0.4,0.98, 0.3, 1.00, 0.3,0.45,0,"15100d"],
    ariel:      ["m",27, 0.96, 0.5, 1.0,-3.5,-1.5,-0.5, 2.0, 0.6, 0.0,1.06, 0.0, 1.15, 0.6,0.15,0.1,"241812"],
    giuliano:   ["m",33, 0.92, 3.5, 2.8, 3.0, 2.5, 1.0, 2.5, 0.0,-0.8,0.98,-0.2, 1.40, 0.2,0.6,0,"3a2618"],
    // Los Topos
    segundo:    ["m",57, 1.26, 3.5, 2.0, 2.5, 0.0, 1.0, 1.0,-1.0,-0.4,0.88, 1.5, 1.40,-0.4,0.9,0.4,"6b625a"],
    jacqueline: ["f",41, 1.10, 0.0,-0.5, 2.5,-0.5, 2.0,-1.0, 1.2, 0.4,1.02, 0.4, 0.75, 1.4,0,0.2,"2b1a13"],
    nahuel:     ["m",24, 1.12, 0.0,-0.5,-1.5,-1.0, 3.5, 0.0, 0.6, 0.6,0.98,-0.8, 1.10, 0.0,0.05,0,"17100d"],
    ivonne:     ["f",34, 0.88, 2.5, 1.8,-2.0, 1.5, 1.5, 3.5,-0.2,-0.2,1.03,-0.2, 0.90, 0.8,0,0.7,"4a2f1f"],
    boris:      ["m",47, 1.24, 2.5, 1.0, 6.5, 2.0, 1.0,-1.0,-0.6,-0.8,0.86, 0.5, 1.60,-0.8,0.7,0.1,"2b211c"],
    abelina:    ["f",63, 1.24, 1.0,-0.5, 3.0,-1.0, 2.5,-2.0,-0.4, 0.4,0.92, 1.2, 0.65, 0.8,0,0.6,"8a837a"],
    rene:       ["m",52, 1.16, 3.0, 3.0, 4.0, 1.0, 1.5, 0.0,-0.8, 0.0,0.92, 0.6, 1.40,-0.4,0.85,0.4,"57504a"],
    // Bomberos
    osvaldo:    ["m",58, 1.20, 3.5, 2.2, 4.5, 2.0, 0.0, 1.0,-0.8,-0.6,0.90, 1.0, 1.65,-0.2,0.65,0.4,"8a857d"],
    yasna:      ["f",31, 1.08, 0.5, 0.5, 1.0, 0.5, 3.0, 0.0, 1.0, 0.4,1.02,-1.0, 1.15, 0.4,0,0,"22150f"],
    benjamin:   ["m",22, 0.90, 1.5, 1.0,-3.0,-1.0,-0.5, 3.0, 0.4,-0.4,1.06, 0.2, 1.05, 0.4,0.08,0.6,"523522"],
    gladys:     ["f",49, 1.26, 0.5,-0.8, 3.0, 0.0, 4.0,-1.5, 0.4, 0.8,0.92, 0.0, 0.85, 0.4,0,0.3,"241a15"],
    wilner:     ["m",35, 1.36, 0.5,-1.2, 2.5, 1.0, 2.0, 2.0, 3.0, 1.0,1.00, 0.2, 1.00, 0.4,0.5,0,"0f0b09"],
    tito:       ["m",66, 1.14, 5.0, 3.0,-2.0,-0.5,-2.5, 4.0,-1.6,-0.4,0.88, 1.8, 1.35,-0.4,0.75,0.8,"b5b0a8"],
    soledad:    ["f",44, 1.16, 0.5, 0.0, 1.5, 0.0, 3.5, 0.5, 0.4, 0.4,0.95,-0.4, 0.95, 0.6,0,0.2,"1b1310"],
    rodrigo:    ["m",40, 0.98, 2.5, 2.0, 3.0, 2.5, 0.5, 1.5,-0.2,-0.2,0.96, 0.0, 1.30, 0.0,0.8,0.1,"3a261b"],
    mireya:     ["f",57, 1.12, 1.0, 0.0, 5.0,-1.0, 1.5,-2.0,-0.2, 0.0,0.92, 1.0, 0.70, 1.0,0,0.4,"4a413a"],
    kevin:      ["m",24, 1.04, 0.0, 0.5, 0.0,-1.0, 0.0,-1.0, 0.6, 0.6,1.04, 0.0, 0.90, 0.4,0.10,0.7,"4a3020"],
    // Instituto
    marcela:    ["f",53, 0.90, 3.0, 2.2,-1.0, 1.0, 1.0, 3.0,-1.0,-0.4,0.94, 0.8, 0.70, 1.8,0,0.2,"5a3525"],
    cristobal:  ["m",38, 1.18, -0.5, 1.2, 1.0, 1.0, 2.5, -1.0, 1.0, 0.6,0.96,-0.3, 1.35, 0.0,0.6,0,"17110e"],
    hernan:     ["m",61, 1.28, 2.5, 0.5, 1.5,-0.5, 3.5, 0.0,-0.6, 0.6,0.86, 1.2, 1.30,-0.4,0.35,0.4,"8d877f"],
    antonia:    ["f",21, 0.88, 0.0, 0.0,-2.5,-0.5, 1.0, 0.0, 1.0, 0.4,1.10,-0.4, 0.95, 0.8,0,0.8,"4a2a22"],
    bastian:    ["m",20, 1.04, -1.0, 0.2, -3.5, -2.0, 0.0, 1.5, 0.6, 0.2,1.08,-0.2, 1.10, 0.4,0.05,0.7,"4a2a22"],
    daniela:    ["f",42, 1.02, 1.5, 1.4, 0.0, 0.5, 2.0, 1.5, 0.4,-0.2,1.00, 0.2, 1.10, 0.4,0,0.1,"1f1613"],
    patricio:   ["m",45, 1.02, 4.0, 2.4,-1.0,-1.0,-0.5, 3.5, 0.0,-0.6,0.96, 0.9, 1.25, 0.2,0.7,0.2,"3a2b22"],
    rosalba:    ["f",36, 1.18, 0.0,-0.4, 2.0,-0.5, 3.0,-1.0, 1.2, 0.8,0.98,-0.2, 0.80, 0.8,0,0.1,"1f1512"],
    yulimar:    ["f",30, 1.20, -1.5,2.0, 1.5, 0.0, 3.0, 0.5, 2.4, 0.4,1.06,-0.6, 1.05, 1.0,0,0.2,"1a120f"],
    oscar:      ["m",67, 1.18, 4.5, 1.5, 0.0, 0.0,-2.0, 2.5,-1.8, 0.0,0.86, 1.6, 1.45,-0.6,0.5,0.9,"a8a299"],
    // Estadio
    ximena:     ["f",45, 1.06, 2.0, 1.6, 2.0, 2.0, 3.0, 1.0, 0.2,-0.4,0.97,-0.8, 1.20, 0.0,0,0.1,"1c1412"],
    maicol:     ["m",27, 1.10, 1.5, 0.8, 0.5, 0.5, 1.5, 0.5, 0.6, 0.0,1.00,-0.2, 1.20,-0.2,0.35,0.1,"2a1c15"],
    lucho:      ["m",62, 1.22, 3.0, 1.8, 3.0,-1.0, 1.5,-0.5,-0.8, 0.4,0.88, 1.4, 1.35,-0.4,0.85,0.7,"9a938a"],
    yerko:      ["m",33, 1.24, 1.0, 0.0, 4.0, 2.5, 2.0, 1.5, 1.2, 0.2,0.95,-0.2, 1.40,-0.4,0.85,0,"17100d"],
    camila:     ["f",29, 1.02, 2.0, 0.0, -1.0, 2.5, 2.5, 0.5, 1.0, 0.6,1.00,-0.9, 1.05, 0.2,0,0.1,"17100d"],
    quispe:     ["m",36, 1.20, 2.5, 2.6, 0.5,-0.5, 4.5, 1.0, 0.8, 0.0,0.92,-0.6, 1.10, 0.0,0.12,0.1,"14100e"],
    nelson:     ["m",50, 1.30, 4.0, 1.0, 5.0, -2.0, 1.0, 0.5,-0.2, 0.0,0.91, 0.9, 1.35,-0.2,0.9,0.2,"3a2c24"],
    deyanira:   ["f",34, 1.28, 0.0,-1.0, 0.5, 0.5, 2.5, 0.5, 2.8, 0.8,1.04,-0.3, 0.95, 0.8,0,0,"120d0b"],
    franco:     ["m",23, 1.00, 1.0, 1.0,-1.0, 1.0, 0.5, 2.0, 0.6, 0.0,1.03, 0.0, 1.25, 0.2,0.20,0.1,"2b1d16"],
    ruth:       ["f",55, 0.96, 2.0, 1.0, 2.0,-0.5, 1.5, 0.0,-0.6, 0.0,0.95, 1.0, 0.70, 1.6,0,0.6,"5a3525"]
  }).map(([id,[sexo,edad,nA,nL,nP,mand,ment,pom,largo,lab,oS,oT,oC,cG,cA,barba,pecas,vello]])=>[id,{sexo,edad,nA,nL,nP,mand,ment,pom,largo,lab,oS,oT,oC,cG,cA,barba,pecas,vello}]))};
