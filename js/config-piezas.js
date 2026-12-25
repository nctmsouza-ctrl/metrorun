/* Metrorunners · js/config-piezas.js — las piezas con nombre que suben de nivel una zona de PM-01 y las misiones que las piden (reglas en js/juego/piezas.js).
   Regla: la mejora no pide montones de material, pide una o dos cosas concretas. Se encuentran, se cargan con las dos manos y quedan puestas a la vista en la zona.
   Por ahora, solo el taller de Nacho; las demás zonas siguen pagando con el alijo (config-zonas.js).
   lista: kg (van al peso de quien la lleva) · vel: a cuánto se camina con ella, sin correr ni deslizarse · asa: [medio ancho, alto] de sus agarraderas, en m · baja: m que cuelga más abajo que un bulto normal ·
     puesta: dónde queda en PM-01 [x,y,z,giro] · lugares: dónde puede estar; se sortea uno por partida. pista: lo que dice el papel que se encuentra en cualquiera de los otros
   Los lugares cumplen lo mismo que los puntos de config-zonas.js (tests/zonas.js). Script clásico: va justo después de config-zonas.js. */
"use strict";
CONFIG.piezas={
  r:2, vacio:"bitacora",                      // m para tomarla · lo que hay donde no estaba
  ruido:16, cadaRuido:5,                   // al caminar con una pieza algo suena: a cuántos m se oye y cada cuántos s
  lista:{
    prensa:{nombre:"PRENSA",la:"la prensa",prop:"prensa",kg:38,vel:0.62,asa:[0.21,0.3],baja:0.2,puesta:[56,-5.95,-45.45,-Math.PI/2],lugares:[
      {nombre:"TALLER DEL SUR",en:"el taller del sur, donde encontraron a Nacho",x:44.05,y:0.2,z:95.55,giro:1.57,ola:5,tipos:["apretados","atrasado","atrasado"],sale:[[66.2,93.4],[13.8,90.6],[61.8,101.4]]},
      {nombre:"FERRETERÍA DEL PONIENTE",en:"la ferretería del poniente",x:-118.5,y:0.15,z:-82.3,giro:0,ola:5,tipos:["atrasado","apretados","atrasado"],sale:[[-136.5,-80.6],[-127.3,-71.4],[-130.1,-90.2]]},
      {nombre:"FERRETERÍA DEL ORIENTE",en:"la ferretería del oriente",x:189.8,y:0.15,z:-110,giro:-1.57,ola:5,tipos:["apretados","atrasado","atrasado"],sale:[[175.7,-110],[180.1,-99.6],[178.9,-122.4]]}]},
    generador:{nombre:"GENERADOR",la:"el generador",prop:"genchico",kg:32,vel:0.66,asa:[0.31,0.3],baja:0.1,puesta:[51.35,-6.85,-45.1,Math.PI/2],lugares:[
      {nombre:"TEATRO",en:"la boletería del teatro",x:47.4,y:0.2,z:-186.15,giro:0,ola:0}]},
    torno:{nombre:"TORNO",la:"el torno",prop:"torno",kg:35,vel:0.64,asa:[0.35,0.1],baja:0,puesta:[56.05,-5.95,-44.72,-Math.PI/2],lugares:[
      {nombre:"BANCO",en:"la bóveda del banco: lo tenían embargado",x:212.04,y:0.15,z:-131.53,giro:3.14,ola:4,sale:[[203,-151.4],[222.2,-143],[197.4,-147]]},
      {nombre:"FERRETERÍA DEL NORPONIENTE",en:"la ferretería del norponiente",x:-155.3,y:0.15,z:-154.6,giro:1.57,ola:5,sale:[[-138.8,-159.4],[-146.8,-167.4],[-170,-159.4]]},
      {nombre:"FERRETERÍA DEL SURPONIENTE",en:"la ferretería del surponiente",x:-83.1,y:0.15,z:64.7,giro:0,ola:5,sale:[[-77.9,80.8],[-102.7,66.4],[-89.1,52]]}]},
    miras:{nombre:"CAJA DE MIRAS",la:"la caja de miras",prop:"miras",kg:18,vel:0.78,asa:[0.29,0.17],baja:0,puesta:[55.95,-5.95,-43.39,Math.PI],lugares:[
      {nombre:"JUZGADO",en:"el juzgado",x:370.95,y:0.2,z:-179.75,giro:3.14,ola:0}]}
  }
};
/* pasos nuevos de una misión:  trae: encontrar la pieza, cargarla hasta PM-01 y ponerla en el banco. Con la última, la zona sube sola (sube): no se paga nada más
   dice: al levantarla · nada: al llegar donde no está (se le agrega dónde) · puesta: al dejarla en el banco */
CONFIG.zonas.misiones.taller=[
  {de:"mecanico",nombre:"Fuerza bruta",sube:true,
    pide:"¿Querí balas? Necesito una prensa. Vi una en tres partes, pero queda una sola: el taller donde me encontraron, o una de las dos ferreterías. Y luz propia: hay un generador en el teatro. Pesan, así que uno carga y los demás cuidan.",
    pasos:[
      {t:"trae",pieza:"prensa",dice:"¡Esa misma! Con las dos manos y sin correr. Si se pone fea la cosa, déjenla en el suelo y disparen.",nada:"Ahí no era. Lean el papel: se la llevaron a ",puesta:"¡Mira qué preciosura! Ya, falta el generador. Está en la boletería del teatro. Pruébenlo allá mismo, no me traigan un cacho."},
      {t:"aguanta",nombre:"PRENDER EL GENERADOR",prop:"genchico",x:47.4,y:0.2,z:-186.15,giro:0,r:14,dura:50,olas:[["apretados","atrasado","atrasado","apretados","atrasado"],["atrasado","apretados","manoteo","atrasado","apretados","atrasado"],["apretados","atrasado","atrasado","apretados","manoteo","atrasado","apretados","atrasado"]],sale:[[31.8,-191.4],[55.8,-198.6],[31.8,-202.2]],
        dice:"¡Escúchalo, escúchalo! Ya, pero que no se lo coman.",listo:"¡Parejito! Apáguenlo y tráiganlo, que yo despejo el banco."},
      {t:"trae",pieza:"generador",dice:"Despacio con la escalera del metro. Si se cae, lloro."}],
    fin:"Prensa y corriente propia. Ahora sí: tráiganme pólvora y salen balas todo el día.",da:{polvora:6,scrap:10}},
  {de:"mecanico",nombre:"Medio milímetro",sube:true,
    pide:"Para miras y silenciadores hay que medir fino. Necesito un torno chico: o está embargado en el banco, o en una de las ferreterías del poniente. Y en el juzgado guardan una caja con miras. Yo no dije nada.",
    pasos:[
      {t:"trae",pieza:"torno",dice:"¡Un torno! Mi tío vendió el suyo para operarse. No me lo golpeen.",nada:"Ahí no era. Lean el papel: el torno quedó en ",puesta:"Quedó nivelado. Falta la caja del juzgado: hay que cortarla, y el corte se escucha en todo Maipú."},
      {t:"aguanta",nombre:"CORTAR LA CAJA DE EVIDENCIAS",prop:"cajafuerte",queda:true,x:370.95,y:0.2,z:-179.02,giro:3.14,r:14,dura:60,n:6,sale:[[391.4,-170.6],[391,-163],[405,-181.8]],
        dice:"Despacio con el disco. ¡Despacio! Ya, dale no más.",listo:"¡Se abrió! Saquen la caja de las miras y vuelvan calladitos."},
      {t:"trae",pieza:"miras",dice:"Eso es vidrio del bueno. Si suena a roto, no quiero saber."}],
    fin:"Mi tío lloraría si viera esto. Pásenme sus fierros y les pongo mira.",da:{polvora:8,vest:1}}
];
