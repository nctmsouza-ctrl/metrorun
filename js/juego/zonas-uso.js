/* Metrorunners · js/juego/zonas-uso.js — qué hacen las zonas nuevas de PM-01 según su nivel (números en CONFIG.zonas):
     habitaciones  descansar en una litera: el filtro se gasta más lento por un rato. Es de cada jugador y vive en su PC, como todo su aire. No la lleva nadie: se mejora desde el alijo
     anden         don Washington sale en el tren por un bidón de bencina y vuelve solo con suministros para el alijo
   Lo de la sala va con el alijo: A.habitaciones y A.anden (niveles, desde 0) y A.viaje (s que le faltan al tren).
   En red corre en el servidor; sin servidor, aquí mismo (zonas-vista.js). Sin pantalla ni sonido. Script clásico: el orden de carga de index.html importa. */
"use strict";
const ZUSO=["habitaciones","anden"]; // su nivel va en el alijo con el mismo nombre
const zonaDe=(A,z,k)=>ZON_[z][k][A[z]||0];   // el valor de este nivel
// lo guardado con el alijo, sin nada que no valga
function zonasUsoGuardado(A,g){
  for(const z of ZUSO)A[z]=Number.isInteger(g?.[z])?clamp(g[z],0,ZON_[z].cuesta.length-1):0;
  A.viaje=Number.isFinite(g?.viaje)?clamp(g.viaje,0,zonaDe(A,"anden","espera")):0;
}
// suma al alijo lo que quepa; sacarlo y guardarlo no paga experiencia. Devuelve lo que entró
function alijoEntra(A,da){
  const r={};
  for(const id in da){
    const kg=cicloKilos(id),n=kg?Math.min(da[id],Math.floor((alijoTope(A)-alijoKilos(A)+1e-6)/kg)):da[id];
    if(n>0){A.stock[id]=(A.stock[id]||0)+n;A.sacado+=alijoXP(id,n);r[id]=n;}
  }
  return r;
}
const trenPuede=A=>hayOficio(A,"maquinista")&&!(A.viaje>0);
// manda el tren; j ya está al lado. Devuelve lo que pasó, o null
function trenManda(A,j){
  if(!trenPuede(A)||!alijoGasta(A,ZON_.anden.pide))return null;
  A.viaje=zonaDe(A,"anden","espera");return{t:"manda",j};
}
// el reloj de la sala: a saltos, para no mandar el alijo por la red en cada paso. Devuelve: tren (volvió)
function zonasReloj(p,A,dt){
  const ev=[];if((p.tic=(p.tic||0)+dt)<ZON_.tic)return ev;
  p.tic-=ZON_.tic;
  if(A.viaje>0&&!(A.viaje=Math.max(0,A.viaje-ZON_.tic)))ev.push({t:"tren",da:alijoEntra(A,zonaDe(A,"anden","trae"))});
  return ev;
}
// don Washington vive en PM-01 desde que termina «Último turno»
function zonaDon(A,fase){if(fase===CON_FASE.hecha&&!hayOficio(A,"maquinista"))A.gente.push("maquinista");}
/* ---- descanso: d = {t: s que quedan, k: cuánto se gasta el filtro} ---- */
const nuevoDescanso=()=>({t:0,k:1});
function descansa(d,A){d.t=zonaDe(A,"habitaciones","dura");d.k=zonaDe(A,"habitaciones","aire");}
// un paso: solo se gasta afuera. Devuelve por cuánto se multiplica el gasto del filtro
function descansoPaso(d,dt,afuera){if(d.t>0&&afuera)d.t=Math.max(0,d.t-dt);return d.t>0?d.k:1;}
