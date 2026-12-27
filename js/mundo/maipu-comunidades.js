/* Metrorunners · js/mundo/maipu-comunidades.js — las tres comunidades humanas atrincheradas del Maipú real y sus parapetos.
   Cada una ocupa un edificio que sirve de refugio (muros gruesos, pocas entradas, buena vista):
     bomberos   el cuartel de 5 de Abril: dos pisos de hormigón, portón y patio cerrado
     instituto  los cuatro bloques de Esquina Blanca: galerías altas y patio cubierto
     estadio    las graderías y la tribuna del estadio municipal: campo abierto para ver venir a cualquiera
   Aquí se eligen los puestos de guardia (pegados a un muro, mirando hacia afuera) y se arma un parapeto de sacos con choque delante
   de cada uno. Las reglas de la gente (patrullas, combate) van en js/juego/humanos.js. Corre igual en el navegador y en el servidor.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
CONFIG.humanos={
  armaYa:40, // m: a quien está más cerca se le arma el cuerpo apenas aparece; el resto, de a uno por cuadro
  activar: 300, dormir: 380,      // m entre la comunidad y el jugador más cercano: despierta / se guarda
  vida: 150, vidaPorNivel: 0.2,   // vida a nivel 1 y cuánto sube por nivel (fracción)
  vision: 62, fov: 1.35, oido: 1, // m, medio ángulo (rad) y multiplicador del radio de los ruidos
  reaccion: [0.45, 0.95],         // s desde que ve a alguien hasta el primer tiro
  vel: { camina: 1.6, cauto: 2.6, corre: 5.2 },
  acierto: 0.34,                  // a la distancia ideal, quieto y de pie; baja con la distancia, si el blanco corre o si están bajo fuego
  danoPorNivel: 0.07,
  retirada: 0.32,                 // fracción de vida con que un herido se repliega a curarse
  cura: 0.02,                     // fracción de la vida por segundo, escondido
  respawn: [70, 110],             // s hasta que la comunidad repone a un caído (si nadie está cerca)
  alcanceRadio: 90,               // m: hasta dónde se avisan por radio los de la misma comunidad
  armas: { // dano por bala a nivel 1 · cad: s entre balas · rafaga: balas por ráfaga · ideal: distancia cómoda · perd: perdigones
    fusil:    { dano: 9,  cad: 0.12, rafaga: [3, 6], alcance: 75,  ideal: [16, 38], cargador: 30, recarga: 2.4 },
    subfusil: { dano: 6,  cad: 0.08, rafaga: [4, 8], alcance: 42,  ideal: [7, 18],  cargador: 30, recarga: 2.0 },
    bombeo:   { dano: 5,  cad: 0.95, rafaga: [1, 1], alcance: 24,  ideal: [3, 11],  cargador: 6,  recarga: 3.2, perd: 6 },
    cerrojo:  { dano: 34, cad: 1.7,  rafaga: [1, 1], alcance: 120, ideal: [35, 80], cargador: 5,  recarga: 3.0 },
    pistol:   { dano: 7,  cad: 0.3,  rafaga: [2, 4], alcance: 36,  ideal: [6, 18],  cargador: 15, recarga: 1.6 }
  },
  comunidades: [
    { id: "bomberos", x: -314, z: 59, r: 26, lvl: 8, guardias: 6, patrullas: [5, 4], ronda: [45, 130],
      armas: ["fusil", "bombeo", "subfusil", "fusil", "pistol"] },
    { id: "instituto", x: 462, z: 77, r: 44, lvl: 10, guardias: 8, patrullas: [6, 4], ronda: [60, 150],
      armas: ["fusil", "cerrojo", "subfusil", "fusil", "bombeo"] },
    { id: "estadio", x: 775, z: -352, r: 52, lvl: 12, guardias: 8, patrullas: [6, 5], ronda: [65, 160],
      armas: ["fusil", "fusil", "cerrojo", "subfusil", "bombeo"] }
  ]
};
const COMUNIDADES=[]; // lo que se calcula al armar el mundo: puestos de guardia con su parapeto
// ¿cabe una persona de pie en (x,z)? y: alto del suelo
function comLibre(x,z,y){
  for(const b of qBoxes(x-0.5,x+0.5,z-0.5,z+0.5))if(b.y1>y+0.3&&b.y0<y+1.8&&x>b.x0-0.45&&x<b.x1+0.45&&z>b.z0-0.45&&z<b.z1+0.45)return false;
  return true;
}
// metros libres desde (x,z) en la dirección (dx,dz), a la altura de los ojos, hasta "max"
function comLargo(x,z,y,dx,dz,max){for(let t=1;t<=max;t+=1)if(!comLibre(x+dx*t,z+dz*t,y))return t-1;return max;}
// alto del suelo, como groundYAt (combate.js todavía no está cargado cuando se arma el mundo)
function comSuelo(x,z){if(typeof enHondo==="function"&&enHondo(x,z))return pisoHondo(x,z,1.1);let y=0;for(const b of qBoxes(x,x,z,z))if(b.tag==="f"&&b.y1<=1.8&&b.y1>y&&b.x0<=x&&b.x1>=x&&b.z0<=z&&b.z1>=z)y=b.y1;return y;} // justo el punto: qBoxes trae todo el cuadro de la grilla, y cerca de una solera la basura y los muebles quedaban flotando 15 cm
function comunidadesConstruir(){
  for(const C of CONFIG.humanos.comunidades){
    const y0=comSuelo(C.x,C.z),cand=[];
    for(const k of [0.6,0.85,1.05,1.3])for(let i=0;i<32;i++){
      const a=i/32*6.2832,x=C.x+Math.cos(a)*C.r*k,z=C.z+Math.sin(a)*C.r*k,y=comSuelo(x,z);
      if(Math.abs(y-y0)>1.2||!comLibre(x,z,y)||centroCivico(x,z))continue;
      const ox=Math.cos(a),oz=Math.sin(a),afuera=comLargo(x,z,y,ox,oz,14),atras=comLargo(x,z,y,-ox,-oz,7);
      if(afuera<6)continue; // tiene que ver hacia afuera
      cand.push({x,z,y,f:a,k:afuera*0.4+(atras<6?6-atras:0)*1.2-Math.abs(k-0.9)*3});
    }
    cand.sort((p,q)=>q.k-p.k);
    const P=[];
    for(const c of cand){if(P.length>=C.guardias)break;if(P.every(p=>Math.hypot(p.x-c.x,p.z-c.z)>8))P.push(c);}
    // parapeto de sacos 1,2 m delante de cada puesto, de través: el guardia se agacha detrás
    for(const p of P){
      const ox=Math.cos(p.f),oz=Math.sin(p.f),cx=p.x+ox*1.2,cz=p.z+oz*1.2,L=2.6,tx=-oz*L/2,tz=ox*L/2;
      if(!comLibre(cx,cz,p.y)||!comLibre(cx+tx,cz+tz,p.y)||!comLibre(cx-tx,cz-tz,p.y)){p.saco=false;continue;}
      p.saco=true;
      sandbagRow(cx-tx,cz-tz,cx+tx,cz+tz,3); // con su choque (1,14 m): igual en el navegador y en el servidor
    }
    COMUNIDADES.push({cfg:C,puestos:P.map(p=>({x:p.x,z:p.z,f:p.f,saco:p.saco}))});
  }
}
