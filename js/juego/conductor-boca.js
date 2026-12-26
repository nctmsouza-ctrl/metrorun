/* Metrorunners · js/juego/conductor-boca.js — cómo abre «Último turno» (misión 5), antes de bajar al túnel (conductor.js), y lo que Rubén cuenta al final:
     aire      el aire de PM-01 entra por la boca sur del metro, en la plaza, y algo la está tapando
     pelea     La Hora Punta. El timbre de cierre de puertas de la boca la hace abrir el pecho: uno toca y los demás le dan a las luces
     porton    no muere: casi vencida vuelve a la boca y se queda sujetándola con las dos manos, para que nadie la cierre. El mismo timbre le dice que ya puede soltar
     silencio  se va, vuelve el aire y por primera vez no se oye nada. Después, alguien golpea los rieles
     pasa      queda abierto el túnel
   La verdad: con la vía libre y la zapata puesta, Rubén pide que vayan antes de prender el tren y lo cuenta sin que nadie lo obligue (p.ver).
   Lleva p.bo dentro del estado de «Último turno»; mientras dura es hora punta. Sin pantalla ni guardado (conductor-boca-vista.js): corre igual en el servidor.
   Script clásico: va después de filtro-plaza.js y de pesadillas-horapunta.js. */
"use strict";
CONFIG.boca={
  hora:18.6,
  lugar:{x:39,z:-37.2},                          // la entrada del pabellón sur
  sale:{x:36,z:-14},cerca:44,                    // por dónde sale ella · m de la boca a los que empieza
  zona:{x:36,z:-18,r:105},abandona:25,           // más lejos que esto no hay nadie peleando · s para que se deshaga
  timbre:{x:32.6,z:-35.2,r:2.4,cada:26,abre:5.5},// s entre dos toques en la pelea · s que se queda con el pecho abierto
  rinde:0.08,                                    // vida con que deja de pelear
  sujeta:{x:39,z:-29.6,vel:3.4,espera:4},        // dónde se planta a sujetar la boca · s ahí antes de que el timbre sirva
  suelta:9,silencio:6.5,                         // s que demora en irse · s de silencio antes de los golpes
  cuenta:[126,100,74,46],                        // m del túnel en que don Washington va contando
  verdad:68                                      // s que dura lo que cuenta Rubén
};
const BTU=CONFIG.boca,CON_B={aire:0,pelea:1,porton:2,silencio:3,pasa:4};
PES_ACC.push("vuelve","sujeta","suelta"); // al final: en red viajan por su número
// g: lo guardado. La pelea vuelve a empezar; lo que ya había pasado de aquí no vuelve atrás
const bocNueva=g=>({bo:g.fase>=CON_FASE.tunel?4:g.bo===2||g.bo===3||g.bo===4?g.bo===2?2:4:0,hor:false,jefa:null,timT:0,boT:0,boLejos:0,cu:0,ver:g.fase===CON_FASE.hecha||g.ver===1?1:0,verT:0});
const bocGuardado=p=>({bo:p.bo===CON_B.pelea?0:p.bo,ver:p.ver});
const bocFoto=p=>({bo:p.bo,hor:p.hor,tim:p.timT>0?1:0,ver:p.ver,verT:p.verT>0?1:0});
// la que se está jugando en este mundo; null en las pruebas de jefes
const bocDe=()=>{const p=redMundo?redMundo.prueba?null:redMundo.mis&&redMundo.mis.conductor:typeof AVZ!=="undefined"&&AVZ.prueba?null:MISR.conductor;return p&&TUNEL.on?p:null;};
const bocAbierta=p=>p.abierta&&p.bo===CON_B.pasa; // ya se puede entrar al túnel
const bocZona=s=>!s.pm&&Math.hypot(s.x-BTU.zona.x,s.z-BTU.zona.z)<BTU.zona.r;
const bocVivo=j=>j.st.hp>0&&!j.st.inmovil;
const bocJefaLista=p=>!!p.jefa&&p.jefa.pes.acc==="sujeta"&&p.jefa.pes.t>=BTU.sujeta.espera;

/* ---- La Hora Punta, en la misión ---- */
function bocTrae(p,x,z){
  for(const e of enemies.slice())if(e.jx==="horapunta")removeEnemy(e);
  const e=spawnZombieAt("horapunta",x,z,{lvl:Math.max(5,...players.map(j=>j.prog.lvl)),forzar:true});if(!e)return null;
  e.pes.turno=p;e.home={x:BTU.sale.x,z:BTU.sale.z};e.leash=60;return p.jefa=e;
}
function bocSuelta(p){if(p.jefa&&enemies.includes(p.jefa)){for(const o of enemies.slice())if(o.owner===p.jefa)removeEnemy(o);removeEnemy(p.jefa);}p.jefa=null;p.timT=0;}
// cuánto le duele (PES_ES.horapunta.golpe). Aquí no se muere: a lo último deja de pelear
function bocGolpe(e,a,da){
  const p=a.turno;if(p.bo!==CON_B.pelea)return 0;const min=e.max*BTU.rinde;if(e.hp-da>min)return da;
  const q=Math.max(0,e.hp-min);p.bo=CON_B.porton;p.ev=(p.ev||[]).concat({t:"cede"});
  for(const j of [...a.sube.keys()])horSuelta(e,a,j,6);for(const o of enemies.slice())if(o.owner===e)removeEnemy(o);
  pesPoner(e,"vuelve");return q;
}
Object.assign(PES_HACE.horapunta,{
  vuelve(e,a,dt){const Q=BTU.sujeta,d=Math.hypot(Q.x-e.x,Q.z-e.z);if(d<0.9||a.t>30){e.x=Q.x;e.z=Q.z;pesPoner(e,"sujeta");return 0;}return pesCamina(e,Q.x,Q.z,Q.vel,dt);},
  sujeta(e,a,dt){return pesQuieta(e,dt,-Math.PI/2,0.9);}, // de cara a la boca, de espaldas a la calle
  suelta(e,a,dt){pesQuieta(e,dt);if(a.t>=BTU.suelta)removeEnemy(e);return 0;}
});
// se deja de mover, pero no se le trepa nadie ni empieza otro ataque
const HOR_QUIETA=["vuelve","sujeta","suelta"];
{const S=PES_ES.horapunta,paso=S.paso,golpe=S.golpe;
  S.paso=(e,C,a,dt)=>{if(!HOR_QUIETA.includes(a.acc))paso(e,C,a,dt);};
  S.golpe=(e,a,dmg,z,j,C)=>{const q=HOR_QUIETA.includes(a.acc)?0:golpe(e,a,dmg,z,j,C);return a.turno?bocGolpe(e,a,q):q;};}

/* ---- usar ---- */
function bocUsar(p,j,que){
  if(que==="timbre"){
    const T=BTU.timbre,s=j.st,B=CON_B,e=p.jefa;if(!p.abierta||s.pm||Math.hypot(s.x-T.x,s.z-T.z)>T.r+MIS_.cerca)return null;
    if(p.bo===B.pelea&&e&&p.timT<=0&&e.pes.acc!=="sale"){
      p.timT=T.cada;for(const q of [...e.pes.sube.keys()])horSuelta(e,e.pes,q,6);
      pesPoner(e,"resaca");e.pes.t=PES_T.horapunta.resaca-T.abre;e.pes.seg=0;e.lastX=s.x;e.lastZ=s.z;return{t:"timbre",j}; // se le abre el pecho, y ya sabe quién lo tocó
    }
    if(p.bo===B.porton&&bocJefaLista(p)){p.bo=B.silencio;p.boT=0;pesPoner(e,"suelta");p.jefa=null;return{t:"cierre",j};}
    return null;
  }
  if(que==="verdad"){if(p.fase!==CON_FASE.refugio||!conListo(p)||p.ver||p.verT>0||!conCerca(j,{...CONFIG.ruben,pm:true},MIS_.cerca))return null;p.verT=0.01;return{t:"verdad",j};}
  return null;
}

/* ---- un paso ---- lo llama conPaso */
function bocPaso(p,dt,js,ev){
  const B=CON_B,Z=js.filter(j=>bocZona(j.st)),V=Z.filter(bocVivo);
  if(p.ev){ev.push(...p.ev);p.ev=null;}
  if(p.verT>0&&!p.ver&&(p.verT+=dt)>=BTU.verdad){p.ver=1;p.verT=0;ev.push({t:"confeso"});}
  if(p.bo===B.pasa){p.hor=false;return;}
  p.boLejos=Z.length?0:p.boLejos+dt;p.timT=Math.max(0,p.timT-dt);if(p.jefa&&!enemies.includes(p.jefa))p.jefa=null;
  if(p.bo===B.silencio){p.boT+=dt;if(p.boT>=BTU.suelta+BTU.silencio){p.bo=B.pasa;p.hor=false;ev.push({t:"golpes"});}return;} // aunque se vayan
  if(!p.abierta||p.boLejos>BTU.abandona){if(p.jefa)bocSuelta(p);if(p.bo===B.pelea)p.bo=B.aire;p.hor=false;return;}
  if(Z.length)p.hor=true;
  const cerca=V.some(j=>Math.hypot(j.st.x-BTU.lugar.x,j.st.z-BTU.lugar.z)<BTU.cerca);
  if(p.bo===B.aire){if(cerca&&bocTrae(p,BTU.sale.x,BTU.sale.z)){p.bo=B.pelea;ev.push({t:"jefa"});}}
  else if(p.bo===B.pelea){if(!p.jefa&&cerca)bocTrae(p,BTU.sale.x,BTU.sale.z);}
  else if(p.bo===B.porton){
    if(!p.jefa&&cerca){const e=bocTrae(p,BTU.sujeta.x,BTU.sujeta.z);if(e){e.hp=e.max*BTU.rinde;pesPoner(e,"sujeta");}}
    const a=p.jefa&&p.jefa.pes;if(a&&a.acc==="sujeta"&&a.t>=BTU.sujeta.espera&&!a.dijo){a.dijo=true;ev.push({t:"sujeta"});}
  }
}
// las horas punta de siempre: antes de esta misión se la ve solo de lejos, y mientras dura no sale otra
{const paso=JEFX.horapunta.noche;JEFX.horapunta.noche=dt=>{
  const p=bocDe();if(p){
    if(p.jefa||p.hor)return;
    if(p.bo<CON_B.pasa)for(const e of enemies)if(e.jx==="horapunta"&&e.pes.acc!=="hunde"&&e.pes.acc!=="sale"&&distJugadores(e.x,e.z)<52)pesPoner(e,"hunde");
  }
  paso(dt);
};}

/* ---- para probarla sin jugar lo anterior ---- ?mision=turno-aire… (CON_PRUEBA, conductor.js) */
{
  const seca={fase:3,destino:"grieta"},A=CN_.anden;
  Object.assign(CON_PRUEBA,{"turno-aire":[{abierta:true},()=>[58,0.2,-24,Math.PI/2],seca],"turno-porton":[{abierta:true,bo:2},()=>[44,0.2,-14,0],seca],"turno-verdad":[{fase:5,derr:[1,1,1],puesta:true},[A.x,A.y+0.05,-97,0]]});
  CON_PRUEBAS.splice(0,CON_PRUEBAS.length,...Object.keys(CON_PRUEBA));
}
