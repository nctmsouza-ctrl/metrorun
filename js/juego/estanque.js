/* Metrorunners · js/juego/estanque.js — reglas de la Cámara de Bombeo 3 (el pozo: js/mundo/estanque.js; los números: CONFIG.estanque).
   El agua alcanza para dos piscinas a la mitad: cada compuerta pasa una unidad de una a la otra, y las balsas flotan con ella.
   Con la A llena se llega al sello y la B queda seca (rodete); con la A seca se arma la bomba y la balsa de la B lleva a la palanca.
   Al partir revienta la cañería y hay que salir antes de que el agua tape el pozo. El Ahogado estaba tapando una grieta con el cuerpo: ahí se suelta y sale a la calle.
   Arriba la sala vota adónde va el agua (e.destino) y alguien sostiene la llave de salida mientras los demás lo mantienen lejos.
   Sin pantalla ni guardado (eso está en estanque-vista.js): corre igual en Node. Script clásico: el orden de carga de index.html importa. */
"use strict";
const EQ_=CONFIG.estanque;
// dónde está cada punto de uso
const evDe=(u,v,y)=>({x:esqX(u),y,z:esqZ(v)});
const EV_P={compuertaA:evDe(19.4,6,EQ_.pasillo),compuertaB:evDe(24.6,21,EQ_.pasillo),sello:evDe(8,13,EQ_.pasillo+0.55),rodete:evDe(30,8,EQ_.fondo),
  bomba:evDe(5.4,8,EQ_.fondo),palanca:evDe(36,13,EQ_.pasillo+0.55),bitacora:evDe(36.4,3,EQ_.pasillo),premio:evDe(7,-2.4,0.15),llave:evDe(12.7,-2.2,0.15)};
const EQ_LADOS=["colonia","refugio"];
// fase: 0 parada · 1 bomba armada · 2 huyendo del agua · 4 arriba, sosteniendo la llave · 3 andando (la última: así estaba en las partidas guardadas)
// rota: El Ahogado ya soltó la grieta · destino: adónde se mandó el agua; las partidas que ya la tenían andando quedan sin destino y no deciden
function nuevoEstanque(g){
  const e={fase:0,nivel:EQ_.nivelInicial,sello:false,leida:false,premio:false,rota:false,destino:"",...g,votos:new Map(),votoT:0,av:0,nOla:0,solo:0,hay:false,traba:false,lleva:new Set(),trabajos:new Map(),hundido:new Map(),balsa:null};
  if(e.fase===2||e.fase===4)e.fase=1;
  if(e.fase===3)e.rota=true;else e.destino="";
  e.dijo=e.rota;
  if(e.fase===3)e.nivel=EQ_.nivelInicial;
  e.balsa=[EQ_.balsa[e.nivel],EQ_.balsa[2-e.nivel]];
  estanqueBalsas(e);
  return e;
}
const estanqueGuardado=e=>({fase:estanqueCorre(e)?1:e.fase,nivel:e.nivel,sello:e.sello,leida:e.leida,premio:e.premio,rota:e.rota,destino:e.fase===3?e.destino:""});
const estanqueCorre=e=>e.fase===2||e.fase===4; // la cañería reventó y el agua está arriba
const estanqueTapada=e=>!e.rota&&e.fase<2; // El Ahogado sigue apretado contra la grieta
const eqFoto=e=>({fase:e.fase,nivel:e.nivel,sello:e.sello,leida:e.leida,rota:e.rota,destino:e.destino,votos:[...e.votos],votoT:Math.ceil(e.votoT),av:Math.floor(e.av*50)/50,hay:e.hay,traba:e.traba,lleva:[...e.lleva],balsa:e.balsa.map(red2)});
// con la vía seca se abre el tramo inundado del túnel (tunel-l5.js). Es la misma caja para todas las salas
function viaPoner(e){const b=TUNEL.dique;if(b){b.y0=e.fase===3?-60:0;b.y1=b.y0+4;}}
// el agua que llega a PM-01: Catalina limpia mejor los cartuchos (taller.js)
const estanqueDon=(A,e)=>{A.agua=e.fase===3&&e.destino==="refugio";};
// las balsas chocan donde flotan
function estanqueBalsas(e){["a","b"].forEach((id,i)=>{const c=ESQ.balsas[id].caja;c.y1=e.balsa[i];c.y0=e.balsa[i]-0.45;});}
const estanqueAgua=(e,i)=>e.balsa[i]-0.25;
const estanqueVacia=(e,i)=>(i?2-e.nivel:e.nivel)===0&&e.balsa[i]<=EQ_.balsa[0]+0.02; // seca de verdad, no vaciándose
const estanqueRodete=e=>e.fase===0&&!e.lleva.size; // ¿sigue en el fondo de la B?
const enPozo=(x,z,m=0)=>x>EQ_.hoyo.x0-m&&x<EQ_.hoyo.x1+m&&z>EQ_.hoyo.z0-m&&z<EQ_.hoyo.z1+m;
// alto del agua sobre un punto, o null si ahí no hay
function estanqueAguaEn(e,x,y,z){
  if(!enPozo(x,z))return null;
  // al huir, apenas una piscina rebalsa el pasillo, el agua es una sola en todo el pozo
  const sobre=estanqueCorre(e)?Math.max(estanqueAgua(e,0),estanqueAgua(e,1)):EQ_.pasillo;
  if(sobre>EQ_.pasillo)return sobre;
  const u=x-EQ_.hoyo.x0,v=z-EQ_.hoyo.z0;
  if(v<4||v>23.5)return null;
  return u>2&&u<18?estanqueAgua(e,0):u>26&&u<42?estanqueAgua(e,1):null;
}
// en el agua se avanza lento, se cae despacio y con salto se sube. Devuelve true si la cabeza está bajo el agua
function estanqueNada(e,s,dt,salta){
  const h=estanqueAguaEn(e,s.x,s.y,s.z);
  if(h===null||s.y+0.5>h)return false;
  const k=Math.exp(-2.6*dt);s.vx*=k;s.vz*=k;
  s.vy=Math.max(s.vy,-1.4);
  if(salta&&s.y+1.15<h+0.4)s.vy=Math.max(s.vy,4.2);
  s.airJumps=Math.max(s.airJumps,1);
  return s.y+1.45<h;
}
const eqVivo=j=>j.st.hp>0&&!j.st.inmovil;

/* ---- usar: devuelve null si empezó un minijuego, la lista de lo que pasó, o el motivo por el que no se puede ---- */
function estanqueUsar(e,j,que,dato){
  if(e.trabajos.has(j.id))return"ocupado";
  const juego=(tipo)=>{e.trabajos.set(j.id,{que,juego:nuevoJuego(tipo,j.prog.voc,0),x:j.st.x,y:j.st.y,z:j.st.z});return null;};
  if(que==="compuertaA"||que==="compuertaB"){
    if(estanqueCorre(e))return"reventada";
    const n=e.nivel+(que==="compuertaA"?1:-1);
    if(n<0||n>2)return"tope";
    e.nivel=n;return[{t:"compuerta",j}];
  }
  if(que==="sello"){if(e.sello)return"ya";e.sello=true;return[{t:"sello",j}];}
  if(que==="rodete"){
    if(!estanqueRodete(e))return"ya";
    if(!estanqueVacia(e,1))return"agua";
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
  if(que==="llave"){
    if(e.fase!==4||e.destino||!EQ_LADOS.includes(dato)||e.votos.get(j.id)===dato)return[];
    const primero=!e.votos.size;if(primero)e.votoT=EQ_.llave.voto;
    e.votos.set(j.id,dato);return[{t:"voto",j,id:dato,primero}];
  }
  return"ya";
}
function estanqueHorda(e,cuantos=EQ_.horda.n){
  const H=EQ_.horda,h=EQ_.hoyo,cx=(h.x0+h.x1)/2,cz=(h.z0+h.z1)/2;
  const sitios=[[h.x0-9,cz],[h.x1+9,cz],[h.x0+8,h.z0-4],[h.x1-8,h.z0-4],[cx,h.z1+3],[cx,h.z0-4]];
  let n=0;
  for(let i=0;i<cuantos;i++){
    const [x,z]=sitios[i%sitios.length];
    const z_=spawnZombieAt(H.tipos[Math.floor(simRnd()*H.tipos.length)],x+simRR(-1,1),z+simRR(-0.6,0.6),{lvl:H.nivel});
    if(!z_)continue;
    z_.prov=z_.alert=20;z_.lastX=cx;z_.lastZ=h.z0-1;z_.home={x:cx,z:cz};z_.leash=60;n++;
  }
  return n;
}

// el agua y las balsas van hacia su nivel
function estanqueFlota(e,dt){
  const sube=estanqueCorre(e),meta=sube?EQ_.huida.agua+0.25:null,vel=sube?EQ_.huida.vel:EQ_.velAgua;
  [0,1].forEach(i=>{const m=meta??EQ_.balsa[i?2-e.nivel:e.nivel],d=m-e.balsa[i];e.balsa[i]+=Math.sign(d)*Math.min(Math.abs(d),vel*dt);});
  estanqueBalsas(e);
}
function estanqueRuido(L){
  const h=EQ_.hoyo,cx=(h.x0+h.x1)/2,cz=(h.z0+h.z1)/2;
  for(const ev of L){
    if(ev.t==="compuerta")emitNoise(cx,cz,EQ_.ruido,"world");
    else if(ev.t==="falla")emitNoise(ev.j.st.x,ev.j.st.z,EQ_.ruido,"world");
    else if(ev.t==="revienta")emitNoise(cx,cz,90,"world");
  }
}

/* ---- arriba: votar adónde va el agua y sostener la llave ---- */
function estanqueLlave(e,dt,js,ev){
  const K=EQ_.llave,V=js.filter(j=>eqVivo(j)&&!enMetro(j)&&enPozo(j.st.x,j.st.z,K.cerca)),p=EV_P.llave;
  e.hay=e.traba=false;
  if(!V.length){if((e.solo+=dt)>=K.abandona){e.fase=1;e.destino="";e.votos.clear();ev.push({t:"apagada"});}return;}
  e.solo=0;
  if(!e.destino){
    for(const id of [...e.votos.keys()])if(!js.some(j=>j.id===id))e.votos.delete(id);
    const g=e.votos.size?votoGana(e.votos,js,(e.votoT-=dt)<=0,EQ_LADOS):"";
    if(g){e.destino=g;e.votos.clear();e.votoT=0;ev.push({t:"destino",id:g});}
    return;
  }
  const D=EQ_.destino[e.destino],a=ahogadoVivo(),grupo=V.length>1;
  e.hay=V.some(j=>Math.hypot(j.st.x-p.x,j.st.z-p.z)<K.r&&Math.abs(j.st.y-p.y)<2);
  e.traba=grupo&&!!a&&!ahoOculto(a)&&Math.hypot(a.x-p.x,a.z-p.z)<K.traba;
  if(e.hay){if(!e.traba)e.av+=dt/D.seg;}else if(grupo)e.av=Math.max(0,e.av-dt/D.seg*K.baja);
  const o=D.olas[e.nOla];if(o&&e.av>o[0]){e.nOla++;estanqueHorda(e,o[1]);ev.push({t:"oleada"});}
  if(e.av>=1){e.fase=3;e.nivel=EQ_.nivelInicial;e.hay=e.traba=false;ev.push({t:"andando",id:e.destino});}
}
/* ---- un paso. flota=false: el agua ya la movió otro (el servidor, 60 veces por segundo) ---- */
function estanquePaso(e,dt,js=players,flota=true){
  const ev=[];
  if(flota)estanqueFlota(e,dt);
  for(const [id,w] of e.trabajos){
    const j=js.find(k=>k.id===id);
    if(!j||!eqVivo(j)||Math.hypot(j.st.x-w.x,j.st.z-w.z)>1.6||Math.abs(j.st.y-w.y)>1.5){e.trabajos.delete(id);if(j)ev.push({t:"corta",j});continue;}
    mjPaso(w.juego,dt);
    if(!w.juego.fin)continue;
    e.trabajos.delete(id);
    if(w.juego.fin!=="gana"){ev.push({t:"falla",j});continue;}
    if(w.que==="bomba"){e.fase=1;e.lleva.clear();ev.push({t:"armada",j});}
    else{e.fase=2;e.rota=true;const n=estanqueHorda(e);ev.push({t:"revienta",j,n});}
  }
  for(const id of [...e.lleva]){const j=js.find(k=>k.id===id);if(!j||!eqVivo(j)||!enPozo(j.st.x,j.st.z,3))e.lleva.delete(id);} // vuelve al fondo
  for(const j of js){
    const s=j.st,bajo=estanqueAguaEn(e,s.x,s.y,s.z);
    if(!eqVivo(j)||bajo===null||s.y+1.45>=bajo){e.hundido.delete(j.id);continue;}
    const t=(e.hundido.get(j.id)||0)+dt;
    if(t>=EQ_.ahogo.aire+EQ_.ahogo.cada){e.hundido.set(j.id,EQ_.ahogo.aire);ev.push({t:"ahogo",j});}else e.hundido.set(j.id,t);
  }
  if(e.rota&&!e.dijo){e.dijo=true;ev.push({t:"grieta"});}
  if(e.fase===4)estanqueLlave(e,dt,js,ev);
  if(e.fase===2){
    const cerca=js.filter(j=>eqVivo(j)&&enPozo(j.st.x,j.st.z,14));
    if(!cerca.length){e.fase=1;ev.push({t:"apagada"});} // cayó o se fue: la bomba se corta y se puede partir de nuevo
    else if(cerca.some(j=>j.st.y>=0&&!enPozo(j.st.x,j.st.z,-0.6))){Object.assign(e,{fase:4,av:0,nOla:0,solo:0,destino:""});e.votos.clear();ev.push({t:"afuera"});}
  }
  return ev;
}
