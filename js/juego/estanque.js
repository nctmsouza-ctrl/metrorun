/* Metrorunners · js/juego/estanque.js — reglas de «Agua», en la Cámara de Bombeo 3 (el pozo: js/mundo/estanque.js; los números: CONFIG.estanque).
   El agua alcanza para dos piscinas a la mitad: cada compuerta pasa una unidad de una a la otra, y las balsas flotan con ella.
   Con la A llena se llega al sello y la B queda seca (rodete); con la A seca se arma la bomba y la balsa de la B lleva a la palanca.
   El agua se va por el desagüe del muro sur de la B, y El Ahogado está atascado ahí, de espaldas: es el tapón. Con la bomba armada escucha: hay que llegar a la palanca sin correr.
   Al partir, la presión lo arranca. La pelea y cómo se cierra el desagüe con su tapa están en estanque-camara.js; él, en jefe-ahogado-camara.js.
   Nadie queda nunca bajo el agua (estanqueNada): donde se pisa llega a la cintura, y en lo hondo se flota y la corriente lo saca a uno por una escalera, golpeado.
   Sin pantalla ni guardado (eso está en estanque-vista.js, estanque-camara-vista.js y agua-vista.js): corre igual en Node. Script clásico: el orden de carga de index.html importa. */
"use strict";
const EQ_=CONFIG.estanque;
// dónde está cada punto de uso
const evDe=(u,v,y)=>({x:esqX(u),y,z:esqZ(v)});
const EV_P={compuertaA:evDe(19.4,6,EQ_.pasillo),compuertaB:evDe(24.6,21,EQ_.pasillo),sello:evDe(8,13,EQ_.pasillo+0.55),rodete:evDe(30,8,EQ_.fondo),
  bomba:evDe(5.4,8,EQ_.fondo),palanca:evDe(36,13,EQ_.pasillo+0.55),bitacora:evDe(36.4,3,EQ_.pasillo),premio:evDe(7,-2.4,0.15),
  botonera:evDe(25.1,16,EQ_.pasillo),gancho:evDe(EQ_.grua.tapa[0]+0.75,EQ_.grua.tapa[1]-0.45,EQ_.pasillo+0.55),valvulaA:evDe(19.4,6,EQ_.pasillo),valvulaB:evDe(24.6,21,EQ_.pasillo),radio:evDe(37.2,11.7,EQ_.pasillo+0.55)};
const EQ_LADOS=["grieta","cierra"],EQ_ANTES={refugio:"grieta",colonia:"cierra"}; // EQ_ANTES: cómo se llamaban en las partidas de antes
const eqLado=d=>EQ_LADOS.includes(d)?d:Object.hasOwn(EQ_ANTES,d)?EQ_ANTES[d]:"";
// fase: 0 parada · 1 bomba armada · 2 la pelea en la cámara · 4 él se fue por el desagüe: hay que cerrarlo · 3 terminada (el número es de las partidas guardadas)
// rota: el desagüe está abierto · bomba: partió antes de que él despertara · susto: 0 a 1, cuánto ha oído · h: alto del agua en la pelea y después · at: quién sostiene qué · lo demás, en estanque-camara.js
function nuevoEstanque(g){
  const e={fase:0,nivel:EQ_.nivelInicial,sello:false,leida:false,premio:false,destino:"",oida:false,bomba:false,...g,rota:false,susto:0,solo:0,h:0,lleva:new Set(),trabajos:new Map(),hundido:new Map(),at:new Map(),balsa:null};
  if(e.fase===2)e.fase=1;
  if(e.fase===5)e.fase=4; // partidas de antes, con él ya rendido
  e.destino=e.fase===3?eqLado(e.destino):"";if(e.fase===3)e.nivel=EQ_.nivelInicial;
  e.balsa=[EQ_.balsa[e.nivel],EQ_.balsa[2-e.nivel]];camNueva(e);
  if(e.fase===4){e.nivel=1;e.rota=true;e.h=EQ_.tapon.empieza;e.balsa=[e.h+0.25,e.h+0.25];}
  estanqueBalsas(e);
  return e;
}
const estanqueGuardado=e=>({fase:e.fase===2?1:e.fase,nivel:e.nivel,sello:e.sello,leida:e.leida,premio:e.premio,destino:e.fase===3?e.destino:"",oida:e.oida,bomba:e.bomba});
const estanqueCorre=e=>e.fase===2||e.fase===4; // el agua es una sola en toda la cámara
// lo que se oye de más tapa lo único que importa ahí: con él escuchando no hay música ni radio
const estanqueCalla=(e,s)=>enPozo(s.x,s.z)&&s.y<-1&&e.fase===1;
const estanqueTapada=e=>e.fase<2; // El Ahogado sigue atascado en el desagüe
const eqFoto=e=>({fase:e.fase,nivel:e.nivel,sello:e.sello,leida:e.leida,rota:e.rota,destino:e.destino,susto:Math.round(e.susto*10)/10,oida:e.oida,lleva:[...e.lleva],balsa:e.balsa.map(red2),...camFoto(e)});
// con la vía seca se abre el tramo inundado del túnel (tunel-l5.js). Es la misma caja para todas las salas
function viaPoner(e){const b=TUNEL.dique;if(b){b.y0=e.fase===3?-60:0;b.y1=b.y0+4;}}
// con el desagüe cerrado llega agua a PM-01 todos los días: Catalina limpia mejor los cartuchos (taller.js)
const estanqueDon=(A,e)=>{A.agua=e.fase===3&&e.destino==="grieta";};
// las balsas chocan donde flotan
function estanqueBalsas(e){["a","b"].forEach((id,i)=>{const c=ESQ.balsas[id].caja;c.y1=e.balsa[i];c.y0=e.balsa[i]-0.45;});}
const estanqueAgua=(e,i)=>e.balsa[i]-0.25;
const estanqueVacia=(e,i)=>(i?2-e.nivel:e.nivel)===0&&e.balsa[i]<=EQ_.balsa[0]+0.02; // seca de verdad, no vaciándose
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

/* ---- usar: devuelve null si empezó un minijuego, la lista de lo que pasó, o el motivo por el que no se puede ---- */
function estanqueUsar(e,j,que,dato){
  if(e.trabajos.has(j.id))return"ocupado";
  const juego=(tipo)=>{if([...e.trabajos.values()].some(w=>w.que===que))return"alguien";e.trabajos.set(j.id,{que,juego:nuevoJuego(tipo,j.prog.voc,0),x:j.st.x,y:j.st.y,z:j.st.z});return null;};
  if(que==="compuertaA"||que==="compuertaB"){
    if(estanqueCorre(e))return"reventada";
    const n=e.nivel+(que==="compuertaA"?1:-1);
    if(n<0||n>2)return"tope";
    e.nivel=n;return[{t:"compuerta",j,cual:que}];
  }
  if(que==="sello"){if(e.sello)return"ya";e.sello=true;return[{t:"sello",j}];}
  if(que==="rodete"){
    if(!estanqueRodete(e))return"ya";
    if(!estanqueVacia(e,1))return"agua";
    if(pzLleva(j))return"manos";
    e.lleva.add(j.id);return[{t:"carga",j}];
  }
  if(que==="bomba"){
    if(e.fase)return"ya";
    if(!estanqueVacia(e,0))return"agua";
    if(!e.lleva.has(j.id))return"rodete";
    if(!e.sello)return"sello";
    return juego("diales");
  }
  if(que==="palanca"){
    if(e.fase===0)return"falta";
    if(e.fase>1)return"ya";
    return juego("letras");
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
  for(const ev of L){
    if(ev.t==="compuerta"||ev.t==="azota")emitNoise(cx,cz,EQ_.ruido,"world");
    else if(ev.t==="falla")emitNoise(ev.j.st.x,ev.j.st.z,EQ_.ruido,"world");
    else if(ev.t==="revienta")emitNoise(cx,cz,90,"world");
  }
}

/* ---- con la bomba armada, escucha ---- */
const estanqueRompe=(e,js,ev,o)=>{trabajosCorta(e.trabajos,js,ev);e.bomba=!o.mal;e.susto=0;camParte(e);ev.push({t:"revienta",...o});};
function estanqueEscucha(e,dt,js,ev){
  const O=EQ_.oye,x=esqX(EQ_.desague.u),z=esqZ(EQ_.desague.v);let ruido=0;
  for(const j of js){const s=j.st;if(eqVivo(j)&&enPozo(s.x,s.z)&&s.y<-1&&Math.hypot(s.x-x,s.y-EQ_.fondo,s.z-z)<O.r&&Math.hypot(s.vx,s.vz)>O.corre)ruido=1;}
  e.susto=NOISES.some(n=>(n.type==="shot"||n.type==="golpe")&&enPozo(n.x,n.z))?1:clamp(e.susto+(ruido?dt/O.seg:-dt/O.calma),0,1);
  if(e.susto>=1)estanqueRompe(e,js,ev,{mal:true});
}
/* ---- un paso. flota=false: el agua ya la movió otro (el servidor, 60 veces por segundo) ---- */
function estanquePaso(e,dt,js=players,flota=true){
  const ev=[];
  if(flota)estanqueFlota(e,dt);
  for(const [id,w] of e.trabajos){
    const j=js.find(k=>k.id===id);
    if(!j||j.ausente||!eqVivo(j)||Math.hypot(j.st.x-w.x,j.st.z-w.z)>1.6||Math.abs(j.st.y-w.y)>1.5){e.trabajos.delete(id);if(j)ev.push({t:"corta",j});continue;}
    mjPaso(w.juego,dt);
    if(!w.juego.fin)continue;
    e.trabajos.delete(id);
    if(w.juego.fin!=="gana"){ev.push({t:"falla",j});continue;}
    if(w.que==="bomba"){e.fase=1;e.lleva.clear();ev.push({t:"armada",j});}
    else estanqueRompe(e,js,ev,{j});
  }
  for(const id of [...e.lleva]){const j=js.find(k=>k.id===id);if(!j||j.ausente||!eqVivo(j)||!enPozo(j.st.x,j.st.z,3))e.lleva.delete(id);} // vuelve al fondo
  for(const j of js){ // la corriente golpea: contra los muros y, cerca del desagüe abierto, contra la boca
    const s=j.st,C=EQ_.corriente,h=eqVivo(j)?estanqueAguaEn(e,s.x,s.y,s.z):null;
    if(h===null||h-s.y<=C.hondo-0.1){e.hundido.delete(j.id);continue;}
    const w=e.hundido.get(j.id)||{t:C.cada-C.primero,hoyo:0};e.hundido.set(j.id,w);w.t+=dt;w.hoyo-=dt;
    if(w.t>=C.cada){w.t=0;ev.push({t:"ahogo",j,dano:C.dano});}
    if(w.hoyo<=0&&e.rota&&Math.hypot(EQ_.desague.u-(s.x-EQ_.hoyo.x0),23-(s.z-EQ_.hoyo.z0))<C.hoyo.r+0.5){w.hoyo=1.5;ev.push({t:"ahogo",j,dano:C.hoyo.dano,hoyo:1});}
  }
  if(e.fase===1)estanqueEscucha(e,dt,js,ev);
  if(estanqueCorre(e))camPaso(e,dt,js,ev);
  return ev;
}
