/* Metrorunners · js/juego/estanque.js — reglas de «Agua», en la Cámara de Bombeo 3 (el pozo: js/mundo/estanque.js; los números: CONFIG.estanque).
   La piscina B está seca porque El Ahogado, dormido de espaldas en el desagüe, es el tapón. El agua que queda está en la A.
   1  se baja a la B y se saca el rodete, que está al lado de él. Oye: correr o disparar le hace dar un manotazo.
   2  se monta en la bomba, en la sala del medio, y se tira la palanca. La presión lo arranca.
   La pelea y cómo se cierra el desagüe con su tapa están en estanque-camara.js; él, en jefe-ahogado-camara.js.
   Nadie queda nunca bajo el agua (estanqueNada): donde se pisa llega a la cintura, y en lo hondo se flota y la corriente lo saca a uno por una escalera, golpeado. Las criaturas que caen al agua no salen.
   Sin pantalla ni guardado (eso está en estanque-vista.js, estanque-camara-vista.js y agua-vista.js): corre igual en Node. Script clásico: el orden de carga de index.html importa. */
"use strict";
const EQ_=CONFIG.estanque;
// dónde está cada punto de uso
const evDe=(u,v,y)=>({x:esqX(u),y,z:esqZ(v)});
const EV_P={rodete:evDe(...EQ_.rodete,EQ_.fondo),bomba:evDe(21.6,13.35,EQ_.pasillo),palanca:evDe(24.55,10.6,EQ_.pasillo),bitacora:evDe(36.4,3,EQ_.pasillo),premio:evDe(7,-2.4,0.15),
  botonera:evDe(25.05,19.6,EQ_.pasillo),gancho:evDe(EQ_.grua.tapa[0]-0.5,EQ_.grua.tapa[1]-1.05,EQ_.pasillo),valvula:evDe(19.1,16.6,EQ_.pasillo),radio:evDe(24.5,16.9,EQ_.pasillo)};
const EQ_LADOS=["grieta","cierra"],EQ_ANTES={refugio:"grieta",colonia:"cierra"}; // EQ_ANTES: cómo se llamaban en las partidas de antes
const eqLado=d=>EQ_LADOS.includes(d)?d:Object.hasOwn(EQ_ANTES,d)?EQ_ANTES[d]:"";
// fase: 0 parada · 1 bomba armada · 2 la pelea en la cámara · 4 él se fue por el desagüe: hay que cerrarlo · 3 terminada (el número es de las partidas guardadas)
// nivel: cuánta agua tiene la A, de 0 a 2 (la B, el resto) · tira: s que faltan para que la presión lo arranque, con la palanca ya tirada · rota: el desagüe está abierto · susto: 0 a 1, cuánto ha oído · h: alto del agua en la pelea y después · at: quién sostiene qué · lo demás, en estanque-camara.js
function nuevoEstanque(g){
  const e={fase:0,leida:false,premio:false,destino:"",oida:false,...g,tira:0,herido:1,toca:false,rota:false,susto:0,solo:0,h:0,lleva:new Set(),trabajos:new Map(),hundido:new Map(),at:new Map(),balsa:null};
  if(e.fase===2)e.fase=1;
  if(e.fase===5)e.fase=4; // partidas de antes, con él ya rendido
  e.destino=e.fase===3?eqLado(e.destino):"";e.nivel=e.fase<2?2:EQ_.nivelFinal;
  e.balsa=[EQ_.balsa[e.nivel],EQ_.balsa[2-e.nivel]];camNueva(e);
  if(e.fase===4){e.rota=true;e.h=EQ_.tapon.empieza;e.balsa=[e.h+0.25,e.h+0.25];}
  estanqueBalsas(e);
  return e;
}
const estanqueGuardado=e=>({fase:e.fase===2?1:e.fase,nivel:e.nivel,leida:e.leida,premio:e.premio,destino:e.fase===3?e.destino:"",oida:e.oida});
const estanqueCorre=e=>e.fase===2||e.fase===4; // el agua es una sola en toda la cámara
// abajo, a su lado, lo que se oye de más tapa lo único que importa: no hay música ni radio
const estanqueCalla=(e,s)=>e.fase<2&&enPozo(s.x,s.z)&&s.y<EQ_.pasillo-0.8&&s.x>esqX(26);
const estanqueTapada=e=>e.fase<2; // El Ahogado sigue atascado en el desagüe
const eqFoto=e=>({fase:e.fase,nivel:e.nivel,leida:e.leida,tira:e.tira>0?1:0,rota:e.rota,destino:e.destino,susto:Math.round(e.susto*10)/10,oida:e.oida,lleva:[...e.lleva],balsa:e.balsa.map(red2),...camFoto(e)});
// con la vía seca se abre el tramo inundado del túnel (tunel-l5.js). Es la misma caja para todas las salas
function viaPoner(e){const b=TUNEL.dique;if(b){b.y0=e.fase===3?-60:0;b.y1=b.y0+4;}}
// con el desagüe cerrado llega agua a PM-01 todos los días: Catalina limpia mejor los cartuchos (taller.js)
const estanqueDon=(A,e)=>{A.agua=e.fase===3&&e.destino==="grieta";};
// las balsas chocan donde flotan
function estanqueBalsas(e){["a","b"].forEach((id,i)=>{const c=ESQ.balsas[id].caja;c.y1=e.balsa[i];c.y0=e.balsa[i]-0.45;});}
const estanqueAgua=(e,i)=>e.balsa[i]-0.25;
const estanqueRodete=e=>e.fase===0&&!e.lleva.size; // ¿sigue en el fondo de la B?
const enPozo=(x,z,m=0)=>x>EQ_.hoyo.x0-m&&x<EQ_.hoyo.x1+m&&z>EQ_.hoyo.z0-m&&z<EQ_.hoyo.z1+m;
// alto del agua sobre un punto, o null si ahí no hay
function estanqueAguaEn(e,x,y,z){
  if(!enPozo(x,z)||y>0)return null;
  const u=x-EQ_.hoyo.x0,v=z-EQ_.hoyo.z0,piscina=v>=4&&v<=23.5?u>2&&u<18?1:u>26&&u<42?2:0:0;
  if(piscina)return estanqueAgua(e,piscina-1);
  if(!estanqueCorre(e))return null;
  const h=estanqueAgua(e,1);return h>EQ_.pasillo?h:null; // sobre los pasillos, solo cuando los rebalsa
}
// los peldaños de fierro: [u, v, hacia dónde se sale arriba (du, dv), alto de arriba]. Los dos primeros sacan de cada piscina por el norte
const EV_PELD=[[14,4.35,0,-1,EQ_.pasillo],[30,4.35,0,-1,EQ_.pasillo],[36,10.62,0,1,EQ_.pasillo+0.55],[26.38,8.4,-1,0,EQ_.pasillo]];
const _evF={flota:false,dx:0,dz:0,hoyo:false};
// Hasta la cintura se camina, más lento. En lo hondo se flota con la cabeza afuera, y la corriente lo lleva a uno a los peldaños del norte o a la escalera del sur, la que le quede más cerca.
// Con el desagüe abierto, quien pasa cerca se va contra el muro y sale botado hacia la escalera. Devuelve _evF: si flota y si lo azotó el desagüe
function estanqueNada(e,s,dt){
  const F=_evF,C=EQ_.corriente;F.flota=F.hoyo=false;if(!enPozo(s.x,s.z)||s.y>0||s.inmovil&&s.y>EQ_.pasillo-0.5)return F;
  const u=s.x-EQ_.hoyo.x0,v=s.z-EQ_.hoyo.z0,h=estanqueAguaEn(e,s.x,s.y,s.z),hondo=h===null?0:h-s.y;
  for(const [pu,pv,du,dv,y1] of EV_PELD){
    if(Math.hypot(u-pu,v-pv)>0.62||s.y>y1+0.3||s.y<y1-6||s.onGround&&s.y>y1-0.4)continue;
    if(s.y<y1+0.05){s.vy=C.sube;s.vx=(esqX(pu)-s.x)*4+du*0.6;s.vz=(esqZ(pv)-s.z)*4+dv*0.6;}else{s.vx=du*4.5;s.vz=dv*4.5;s.vy=Math.max(s.vy,1);}
    return F;
  }
  if(hondo<0.12)return F;
  const G=ESQ.GRADAS*ESQ.PELD,w=u<22?u-18+G:26+G-u; // w: m de escalera recorridos
  if(v>21.55&&w>-0.3&&w<G+0.3){ // en la escalera el agua lo empuja a uno hacia arriba, peldaño a peldaño, hasta que da pie
    const y=Math.min(EQ_.pasillo,EQ_.fondo+((w+0.35)/ESQ.PELD+1)*(EQ_.pasillo-EQ_.fondo)/ESQ.GRADAS)+0.02;
    if(y<=h-0.85&&s.y<y+0.05&&(!s.onGround||hondo>C.hondo)){F.flota=true;s.y+=Math.min(y-s.y,6*dt);s.vy=0.6;s.vx=(u<22?1:-1)*C.vel;s.vz=clamp((22.7-v)*5,-2,2);return F;}
    if(v>21.95){if(s.onGround){const k=Math.exp(-C.lento*Math.min(1,hondo/C.hondo)*dt*4);s.vx*=k;s.vz*=k;}return F;}
  }
  if(hondo<=C.hondo){if(s.onGround){const k=Math.exp(-C.lento*hondo/C.hondo*dt*4);s.vx*=k;s.vz*=k;}return F;}
  F.flota=true;s.airJumps=0;s.sliding=false;s.vy=clamp((h-C.hondo-0.02-s.y)*6+0.5,-1.2,4);
  let tu,tv;
  if(e.rota&&u>C.hoyo.desde&&v>14&&h>EQ_.fondo+1.5){
    const D=EQ_.desague,du=D.u-u,dv=23-v,d=Math.hypot(du,dv);
    if(d<C.hoyo.r){F.hoyo=true;s.vx=-C.hoyo.bota;s.vz=-1.5;s.vy=4;return F;}
    tu=D.u;tv=23;
  }else if(v<13){const p=EV_PELD[u<22?0:1];tu=p[0];tv=p[1];}
  else{ // la escalera, a la altura del agua
    const q=clamp((h-1.4-EQ_.fondo)/((EQ_.pasillo-EQ_.fondo)/ESQ.GRADAS)-1.4,0,ESQ.GRADAS)*ESQ.PELD;
    tu=u<22?18-G+q:26+G-q;tv=v<21.5&&Math.abs(tu-u)>1?21.1:22.7;
  }
  const du=tu-u,dv=tv-v,d=Math.hypot(du,dv)||1; // la corriente manda; con las piernas se la tuerce apenas
  s.vx=du/d*C.vel+s.vx*0.3;s.vz=dv/d*C.vel+s.vz*0.3;
  return F;
}
const eqVivo=j=>j.st.hp>0&&!j.st.inmovil;

/* ---- usar: devuelve la lista de lo que pasó, o el motivo por el que no se puede ---- */
function estanqueUsar(e,j,que){
  if(que==="rodete"){
    if(!estanqueRodete(e))return"ya";
    if(pzLleva(j))return"manos";
    e.lleva.add(j.id);return[{t:"carga",j}];
  }
  if(que==="bomba"){
    if(e.fase)return"ya";
    if(!e.lleva.has(j.id))return"rodete";
    e.fase=1;e.lleva.clear();return[{t:"armada",j}];
  }
  if(que==="palanca"){
    if(e.fase===0)return"falta";
    if(e.fase>1||e.tira>0)return"ya";
    e.tira=EQ_.tira;return[{t:"tira",j}];
  }
  if(que==="radio"){if(e.fase!==3)return"ya";const antes=e.oida;e.oida=true;return[{t:"radio",j,antes}];}
  if(CAM_USOS.includes(que))return camUsar(e,j,que);
  return"ya";
}
// el agua y las balsas van hacia su nivel. En la pelea y después, las dos piscinas y los pasillos son una sola agua
function estanqueFlota(e,dt){
  const una=estanqueCorre(e);
  [0,1].forEach(i=>{const d=(una?e.h+0.25:EQ_.balsa[i?2-e.nivel:e.nivel])-e.balsa[i];e.balsa[i]+=Math.sign(d)*Math.min(Math.abs(d),(una?1.1:EQ_.velAgua)*dt);});
  estanqueBalsas(e);
}
function estanqueRuido(L){
  const h=EQ_.hoyo,cx=(h.x0+h.x1)/2,cz=(h.z0+h.z1)/2;
  for(const ev of L)if(ev.t==="revienta")emitNoise(cx,cz,90,"world");else if(ev.t==="tira"||ev.t==="azota")emitNoise(cx,cz,EQ_.ruido,"world");
}

/* ---- dormido en el desagüe, oye ---- llena el susto quien corre cerca de él, abajo en la B; un tiro o un golpe en el pozo, altiro. Con el susto lleno da el manotazo (jefe-ahogado-camara.js) ---- */
function estanqueEscucha(e,dt,js,ev){
  const O=EQ_.oye,x=esqX(EQ_.desague.u),z=esqZ(EQ_.desague.v);let ruido=0;
  for(const j of js){const s=j.st;if(eqVivo(j)&&enPozo(s.x,s.z)&&s.y<EQ_.pasillo-0.8&&Math.hypot(s.x-x,s.z-z)<O.r&&Math.hypot(s.vx,s.vz)>O.corre)ruido=1;}
  const antes=e.susto;e.susto=NOISES.some(n=>(n.type==="shot"||n.type==="golpe")&&enPozo(n.x,n.z))?1:clamp(e.susto+(ruido?dt/O.seg:-dt/O.calma),0,1);
  if(e.susto>=1&&antes<1||e.toca)ev.push({t:"oyo",toca:e.toca?1:0});
  e.toca=false; // le pegaron: también cuenta
}
// la criatura que cae a lo hondo no sale: se la lleva el agua. El Ahogado es del agua
function estanqueTraga(e,dt,ev){
  for(const z of enemies.slice()){
    if(z.aho||z.hp<=0||!enPozo(z.x,z.z))continue;const h=estanqueAguaEn(e,z.x,z.y,z.z);
    if(h===null||h-z.y<EQ_.traga.hondo){z.agua=0;continue;}
    if((z.agua=(z.agua||0)+dt)>EQ_.traga.seg){ev.push({t:"traga",x:red2(z.x),z:red2(z.z),h:red2(h)});removeEnemy(z);}
  }
}
/* ---- un paso. flota=false: el agua ya la movió otro (el servidor, 60 veces por segundo) ---- */
function estanquePaso(e,dt,js=players,flota=true){
  const ev=[];
  if(flota)estanqueFlota(e,dt);
  for(const id of [...e.lleva]){const j=js.find(k=>k.id===id);if(!j||j.ausente||!eqVivo(j)||!enPozo(j.st.x,j.st.z,3))e.lleva.delete(id);} // vuelve al fondo
  for(const j of js){ // la corriente golpea: contra los muros y, cerca del desagüe abierto, contra la boca
    const s=j.st,C=EQ_.corriente,h=eqVivo(j)?estanqueAguaEn(e,s.x,s.y,s.z):null;
    if(h===null||h-s.y<=C.hondo-0.1){e.hundido.delete(j.id);continue;}
    const w=e.hundido.get(j.id)||{t:C.cada-C.primero,hoyo:0};e.hundido.set(j.id,w);w.t+=dt;w.hoyo-=dt;
    if(w.t>=C.cada){w.t=0;ev.push({t:"ahogo",j,dano:C.dano});}
    if(w.hoyo<=0&&e.rota&&Math.hypot(EQ_.desague.u-(s.x-EQ_.hoyo.x0),23-(s.z-EQ_.hoyo.z0))<C.hoyo.r+0.5){w.hoyo=1.5;ev.push({t:"ahogo",j,dano:C.hoyo.dano,hoyo:1});}
  }
  if(e.fase<2&&!e.tira)estanqueEscucha(e,dt,js,ev);
  if(e.tira>0&&(e.tira-=dt)<=0){e.tira=0;e.susto=0;camParte(e);ev.push({t:"revienta"});}
  estanqueTraga(e,dt,ev);
  if(estanqueCorre(e))camPaso(e,dt,js,ev);
  return ev;
}
