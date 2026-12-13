/* Metrorunners · js/juego/minijuegos.js — reglas de los minijuegos cortos con que se arregla una avanzada.
   cables: une cada cable con el borne del mismo color · diales: detén la aguja en la marca · letras: aprieta la secuencia antes de que se acabe el tiempo.
   Las teclas llegan como números (0 a 7), así sirven igual teclado, mando y red. Sin pantalla: se ve en minijuegos-vista.js; los números, en CONFIG.avanzadas.juegos. */
"use strict";
const MJ_=CONFIG.avanzadas.juegos;
const mjMarca=g=>{g.ini=simRnd();g.ang=(g.ini+0.35+simRnd()*0.3)%1;g.gira=-(g.gira||-1);}; // la marca nueva nunca parte bajo la aguja
function nuevoJuego(tipo,voc,largo){
  const C=MJ_[tipo],afin=C.afin.includes(voc),g={tipo,afin,t:0,seg:(largo?C.seg*largo/C.largo:C.seg)*(afin?MJ_.afinTiempo:1),
    perdona:MJ_.perdona+(afin?1:0),n:0,total:largo||C.largo,fin:null,fallas:0};
  if(tipo==="letras")g.sec=Array.from({length:g.total},()=>Math.floor(simRnd()*8));
  else if(tipo==="cables"){g.bornes=[...Array(g.total).keys()];for(let i=g.total-1;i>0;i--){const k=Math.floor(simRnd()*(i+1));[g.bornes[i],g.bornes[k]]=[g.bornes[k],g.bornes[i]];}}
  else{g.ancho=C.ancho*(afin?1.25:1);mjMarca(g);}
  return g;
}
const mjEnMarca=g=>((g.ang-g.ini)%1+1)%1<g.ancho;
// una tecla: devuelve "bien", "roce" (error perdonado), "gana" o "falla"; null si el juego ya terminó
function mjTecla(g,k){
  if(g.fin)return null;
  const bien=g.tipo==="letras"?g.sec[g.n]===k:g.tipo==="cables"?g.bornes[k]===g.n:mjEnMarca(g);
  if(!bien){g.fallas++;if(g.perdona-->0){g.t+=MJ_.castigo;return"roce";}g.fin="falla";return"falla";}
  if(++g.n>=g.total){g.fin="gana";return"gana";}
  if(g.tipo==="diales")mjMarca(g);
  return"bien";
}
function mjPaso(g,dt){
  if(g.fin)return;
  if(g.tipo==="diales")g.ang=((g.ang+g.gira*MJ_.diales.vel*(1+g.n*MJ_.diales.acelera)*dt)%1+1)%1;
  if((g.t+=dt)>=g.seg)g.fin="falla";
}
