/* Metrorunners · js/juego/topos.js — qué se hace con Los Topos en «Último turno» (reglas). La zapata que pide don Washington está conectada: es la luz de su campamento.
     quita    se la llevan peleando, a escondidas o porque así votó la sala: el campamento y el túnel quedan a oscuras y Los Topos, hostiles
     cambio   se conversa en la entrada, sin tiros cerca, y se paga con el alijo: ellos se alumbran con otra cosa, el túnel queda con luz y no atacan
   Decide toda la sala (votoGana, avanzadas.js). Dispararle a uno rompe el trato, también después. Es solo de esta misión: no es una alianza.
   p.trato: "" (sin decidir), "quita" o "cambio"; se guarda con la misión, no con el personaje. Una partida que ya tenía la zapata puesta no decide de nuevo.
   Corre igual jugando solo y en el servidor. Lo que se ve, en topos-vista.js; números, en CONFIG.conductor.trato. Script clásico: va antes de conductor.js. */
"use strict";
const TOPO_LADOS=["cambio","quita"];
const topoNuevo=()=>({trato:"",votos:new Map(),votoT:0,tiro:0,calma:false,alto:false,rompio:null});
const topoFoto=p=>({trato:p.trato,campo:p.campo,calma:p.calma,votos:[...p.votos],votoT:Math.ceil(p.votoT)});
const _topoP=()=>redMundo?redMundo.mis.conductor:MISR.conductor;
// ¿Los Topos dejan tranquilo a j? Antes de decidir, hasta la entrada del campamento; con trato, siempre
function conPaz(j){const p=_topoP();const a=p&&p.fase===CON_FASE.refugio?andPaz(p):null;if(a!==null)return a;return!!p&&p.fase>=CON_FASE.refugio&&(p.trato==="cambio"||!p.trato&&conD(j.st)<CN_.trato.linea);}
// j le pegó a uno
function conRompe(e){
  const p=_topoP();if(!p||p.fase<CON_FASE.refugio||p.trato==="quita"||!p.topos.includes(e))return;
  if(p.fase===CON_FASE.refugio&&andGolpe(p))return;
  p.rompio=p.trato==="cambio"?"trato":"nada";p.trato="quita";p.votos.clear();
}
// ¿se quedaron sin luz?
const topoOscuro=p=>p.trato==="quita"&&(p.puesta||p.lleva!==null||!!p.pieza);
// ¿todavía se puede decidir?
const topoHabla=p=>p.fase===CON_FASE.refugio&&!p.trato&&!p.puesta&&p.lleva===null&&!p.pieza&&!!p.campo;
// si se cerró la llave de la Cámara 3 se quedaron sin agua: piden más. Si en el andén dejaron ir a los suyos, la mitad
const topoSed=()=>MISR.estanque?.destino==="cierra",topoCobra=()=>{const k=(topoSed()?EQ_.destino.cierra.topos:1)*(_topoP()?.deja?0.5:1);return k===1?CN_.trato.pide:Object.fromEntries(Object.entries(CN_.trato.pide).map(([id,n])=>[id,Math.ceil(n*k)]));};
const topoFalta=A=>Object.fromEntries(Object.entries(topoCobra()).map(([id,n])=>[id,n-(A?.stock[id]||0)]).filter(([,n])=>n>0));
function topoVoto(p,j,id,A){
  if(!TOPO_LADOS.includes(id))return null;
  if(id==="cambio"){if(!p.calma)return{t:"espera",j};const f=topoFalta(A);if(Object.keys(f).length)return{t:"falta",j,f};}
  if(p.votos.get(j.id)===id)return null;
  const primero=!p.votos.size;if(primero)p.votoT=CN_.trato.seg;
  p.votos.set(j.id,id);return{t:"voto",j,id,primero};
}
// alguien toma la zapata. Sin haber decidido, es un robo. Devuelve true si con esto se les apaga la luz
function topoSaca(p){if(!p.trato){p.trato="quita";p.votos.clear();}return p.trato==="quita"&&!p.pieza;}
// después de resuelto, cada vez que alguien vuelve al túnel
function topoVuelta(p,js,lejos){
  if(!p.trato)return;
  if(p.campo){if(p.solo>CN_.abandona){conLimpia(p);p.campo=false;}return;}
  const q=p.trato==="quita";if(lejos>(q?CN_.tren.d-CN_.ve:CN_.campo.ve)){p.campo=true;conTopos(p,q?TUNEL.vuelta:TUNEL.campo,js);}
}
function topoPaso(p,dt,js,V,A,ev){
  const T=CN_.trato,x=conX(0),z=conZ(T.d),g=p.campo&&p.topos.length?humComunidad(humW(),TUNEL.ci).gr[0]:null;
  p.tiro=NOISES.some(n=>n.type==="shot"&&Math.hypot(n.x-x,n.z-z)<T.oye)?T.calma:Math.max(0,p.tiro-dt);
  p.calma=!!g&&!p.tiro&&g.est!=="combate";
  if(p.rompio){ev.push({t:"rompe",trato:p.rompio==="trato"});p.rompio=null;}
  if(!p.campo)p.alto=false;
  if(!topoHabla(p)){p.votos.clear();return;}
  if(!p.alto&&p.calma&&V.some(j=>conD(j.st)>T.alto)){p.alto=true;ev.push({t:"alto"});}
  if(!p.votos.size)return;
  for(const id of [...p.votos.keys()])if(!js.some(j=>j.id===id))p.votos.delete(id);
  const s=votoGana(p.votos,js,(p.votoT-=dt)<=0,TOPO_LADOS);if(!s)return;
  p.votos.clear();p.votoT=0;
  if(s==="cambio"){
    if(!A||!alijoGasta(A,topoCobra())){ev.push({t:"falta",f:topoFalta(A)});return;}
    if(g){g.est="calma";g.obj=null;}for(const e of p.topos)Object.assign(e.hu,{visto:null,mo:null,cub:null});
  }
  p.trato=s;ev.push({t:"trato",id:s});
}
