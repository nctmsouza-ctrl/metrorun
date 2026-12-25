/* Metrorunners · js/juego/estanque.js — reglas de «Agua», en la Cámara de Bombeo 3 (el pozo: js/mundo/estanque.js; los números: CONFIG.estanque).
   El agua alcanza para dos piscinas a la mitad: cada compuerta pasa una unidad de una a la otra, y las balsas flotan con ella.
   Con la A llena se llega al sello y la B queda seca (rodete); con la A seca se arma la bomba y la balsa de la B lleva a la palanca.
   El Ahogado tapa una grieta con el cuerpo. Con la bomba armada escucha: hay que llegar a la palanca sin correr. Al partir la suelta, y el agua sube con él adentro.
   Arriba se pelea en la calle inundada: con agua es rápido y se pierde de vista; si alguien gira la llave, la calle se seca y él se arrastra con la cara abierta.
   Casi vencido vuelve a la grieta, y ya no la puede sostener: alguien se pone en su lugar. Después se escucha su radio y la sala vota qué hacer con él (e.destino).
   Sin pantalla ni guardado (eso está en estanque-vista.js y agua-vista.js): corre igual en Node. Script clásico: el orden de carga de index.html importa. */
"use strict";
const EQ_=CONFIG.estanque;
// dónde está cada punto de uso
const evDe=(u,v,y)=>({x:esqX(u),y,z:esqZ(v)});
const EV_P={compuertaA:evDe(19.4,6,EQ_.pasillo),compuertaB:evDe(24.6,21,EQ_.pasillo),sello:evDe(8,13,EQ_.pasillo+0.55),rodete:evDe(30,8,EQ_.fondo),
  bomba:evDe(5.4,8,EQ_.fondo),palanca:evDe(36,13,EQ_.pasillo+0.55),bitacora:evDe(36.4,3,EQ_.pasillo),premio:evDe(7,-2.4,0.15),llave:evDe(12.7,-2.2,0.15),
  grieta:evDe(EQ_.grieta.u,22.3,EQ_.fondo),radio:evDe(36.3,22.4,EQ_.fondo)};
const EQ_LADOS=["grieta","cierra"],EQ_ANTES={refugio:"grieta",colonia:"cierra"}; // EQ_ANTES: cómo se llamaban en las partidas de antes
const eqLado=d=>EQ_LADOS.includes(d)?d:Object.hasOwn(EQ_ANTES,d)?EQ_ANTES[d]:"";
// fase: 0 parada · 1 bomba armada · 2 huyendo del agua · 4 la pelea en la calle · 5 abajo otra vez, con él rendido · 3 terminada (el número es de las partidas guardadas)
// rota: El Ahogado ya soltó la grieta · bomba: partió antes de que él despertara · susto: 0 a 1, cuánto ha oído · calle: 0 a 1, cuánta agua hay arriba · vencido: ya no pelea
// en: quién está en la grieta · av: 0 a 1, cuánto se ha aguantado · oida: se escuchó su radio · destino: qué se hizo con él; las partidas viejas ya terminadas pueden no tenerlo
function nuevoEstanque(g){
  const e={fase:0,nivel:EQ_.nivelInicial,sello:false,leida:false,premio:false,rota:false,destino:"",av:0,oida:false,bomba:false,...g,votos:new Map(),votoT:0,solo:0,hay:false,susto:0,calle:0,queda:0,mira:false,vencido:false,cae:0,en:null,frase:0,lleva:new Set(),trabajos:new Map(),hundido:new Map(),balsa:null};
  if(e.fase===2||e.fase===4)e.fase=1;
  e.destino=e.fase===3?eqLado(e.destino):"";if(e.fase===3||e.fase===5)e.rota=true;
  if(e.fase===5){e.nivel=2;if(e.av<1)e.av=0;}else e.av=0;
  e.dijo=e.rota;
  if(e.fase===3)e.nivel=EQ_.nivelInicial;
  e.balsa=[EQ_.balsa[e.nivel],EQ_.balsa[2-e.nivel]];
  estanqueBalsas(e);
  return e;
}
const estanqueGuardado=e=>({fase:estanqueCorre(e)?1:e.fase,nivel:e.nivel,sello:e.sello,leida:e.leida,premio:e.premio,rota:e.rota,destino:e.fase===3?e.destino:"",av:e.fase===5&&e.av>=1?1:0,oida:e.fase===5&&e.oida,bomba:e.bomba});
const estanqueCorre=e=>e.fase===2||e.fase===4; // la grieta está abierta y el agua, arriba
const estanqueSeca=e=>e.fase===4&&e.calle<=EQ_.calle.seco; // la calle, en la pelea
// lo que se oye de más tapa lo único que importa ahí: con él escuchando, y con él rendido, no hay música ni radio
const estanqueCalla=(e,s)=>enPozo(s.x,s.z)&&s.y<-1&&(e.fase===1&&estanqueTapada(e)||e.fase===5);
const estanqueTapada=e=>!e.rota&&e.fase<2; // El Ahogado sigue apretado contra la grieta
const eqFoto=e=>({fase:e.fase,nivel:e.nivel,sello:e.sello,leida:e.leida,rota:e.rota,destino:e.destino,votos:[...e.votos],votoT:Math.ceil(e.votoT),av:Math.floor(e.av*50)/50,hay:e.hay,susto:Math.round(e.susto*10)/10,calle:Math.round(e.calle*40)/40,vencido:e.vencido,en:e.en,oida:e.oida,lleva:[...e.lleva],balsa:e.balsa.map(red2)});
// con la vía seca se abre el tramo inundado del túnel (tunel-l5.js). Es la misma caja para todas las salas
function viaPoner(e){const b=TUNEL.dique;if(b){b.y0=e.fase===3?-60:0;b.y1=b.y0+4;}}
// con él tapando la grieta llega agua a PM-01 todos los días: Catalina limpia mejor los cartuchos (taller.js)
const estanqueDon=(A,e)=>{A.agua=e.fase===3&&e.destino==="grieta";};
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
  if(e.fase===2&&s.y+1.3<h)s.vy=Math.max(s.vy,EQ_.huida.flota); // el agua te sube con ella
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
  if(que==="grieta"){
    if(e.fase!==5)return"ya";
    if(e.av<1){if(e.en!==null)return"ocupado";e.en=j.id;return[{t:"entra",j}];}
    if(!e.oida||e.destino||!EQ_LADOS.includes(dato)||e.votos.get(j.id)===dato)return[];
    const primero=!e.votos.size;if(primero)e.votoT=EQ_.llave.voto;
    e.votos.set(j.id,dato);return[{t:"voto",j,id:dato,primero}];
  }
  if(que==="radio"){if(e.fase!==5||e.av<1)return"ya";const antes=e.oida;e.oida=true;return[{t:"radio",j,antes}];}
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

// el agua y las balsas van hacia su nivel. Con él rendido, la B se llena de a poco mientras nadie tape la grieta
function estanqueFlota(e,dt){
  const sube=estanqueCorre(e),meta=sube?EQ_.huida.agua+0.25:null,fuga=e.fase===5&&e.en===null&&e.av<1?EQ_.aguanta.fuga:0;
  [0,1].forEach(i=>{const m=meta??EQ_.balsa[i?2-e.nivel:e.nivel]+(i?fuga:0),d=m-e.balsa[i],vel=sube?EQ_.huida.vel:e.fase===5&&i?(d>0?0.07:0.9):EQ_.velAgua;e.balsa[i]+=Math.sign(d)*Math.min(Math.abs(d),vel*dt);});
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

/* ---- con la bomba armada, escucha ---- */
const estanqueRompe=(e,ev,o)=>{e.fase=2;e.rota=true;e.bomba=!o.mal;e.susto=0;ev.push({t:"revienta",n:estanqueHorda(e),...o});};
function estanqueEscucha(e,dt,js,ev){
  const O=EQ_.oye,x=esqX(EQ_.grieta.u),z=esqZ(EQ_.grieta.v);let ruido=0;
  for(const j of js){const s=j.st;if(eqVivo(j)&&enPozo(s.x,s.z)&&s.y<-1&&Math.hypot(s.x-x,s.y-EQ_.fondo,s.z-z)<O.r&&Math.hypot(s.vx,s.vz)>O.corre)ruido=1;}
  e.susto=NOISES.some(n=>(n.type==="shot"||n.type==="golpe")&&enPozo(n.x,n.z))?1:clamp(e.susto+(ruido?dt/O.seg:-dt/O.calma),0,1);
  if(e.susto>=1)estanqueRompe(e,ev,{mal:true});
}
/* ---- la pelea en la calle ---- la llave la seca; soltarla la vuelve a llenar */
function estanqueCalle(e,dt,js,ev){
  const K=EQ_.llave,C=EQ_.calle,p=EV_P.llave,V=js.filter(j=>eqVivo(j)&&!enMetro(j)&&enPozo(j.st.x,j.st.z,K.cerca)),antes=estanqueSeca(e);
  e.hay=false;
  if(e.vencido){if((e.cae+=dt)>=C.baja){Object.assign(e,{fase:5,nivel:2,av:0,en:null,frase:0,oida:false,calle:0});ev.push({t:"rendido"});}return;}
  if(!V.length){if((e.solo+=dt)>=K.abandona){e.fase=1;ev.push({t:"apagada"});}return;}
  e.solo=0;e.hay=V.some(j=>Math.hypot(j.st.x-p.x,j.st.z-p.z)<K.r&&Math.abs(j.st.y-p.y)<2);
  if(e.hay){e.calle=Math.max(0,e.calle-dt/C.seca*(e.bomba?1:EQ_.oye.floja));e.queda=C.queda;if(!e.calle&&!e.mira){e.mira=true;ahoMira(ahogadoVivo());}}
  else if((e.queda-=dt)<=0)e.calle=Math.min(1,e.calle+dt/C.llena);
  if(e.calle>0.6)e.mira=false;
  if(antes!==estanqueSeca(e))ev.push({t:antes?"moja":"seca"});
}
/* ---- abajo, con él rendido ---- alguien se pone en la grieta; después, su radio y el voto */
function estanqueAguanta(e,dt,js,ev){
  const A=EQ_.aguanta,p=EV_P.grieta,j=js.find(k=>k.id===e.en);
  if(e.av<1){
    if(e.en!==null&&(!j||!eqVivo(j)||Math.hypot(j.st.x-p.x,j.st.z-p.z)>A.r||Math.abs(j.st.y-p.y)>1.6)){e.en=null;ev.push({t:"suelta"});}
    if(e.en===null){e.av=Math.max(0,e.av-dt/A.pierde);return;}
    e.av+=dt/A.seg;if(e.av>=A.frases[e.frase])ev.push({t:"frase",n:e.frase++});
    if(e.av>=1){e.av=1;e.en=null;ev.push({t:"releva"});}
    return;
  }
  for(const id of [...e.votos.keys()])if(!js.some(k=>k.id===id))e.votos.delete(id);
  const g=e.votos.size?votoGana(e.votos,js,(e.votoT-=dt)<=0,EQ_LADOS):"";if(!g)return;
  Object.assign(e,{destino:g,votoT:0,fase:3,nivel:EQ_.nivelInicial});e.votos.clear();ev.push({t:"andando",id:g});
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
    else estanqueRompe(e,ev,{j});
  }
  for(const id of [...e.lleva]){const j=js.find(k=>k.id===id);if(!j||!eqVivo(j)||!enPozo(j.st.x,j.st.z,3))e.lleva.delete(id);} // vuelve al fondo
  for(const j of js){
    const s=j.st,bajo=estanqueAguaEn(e,s.x,s.y,s.z);
    if(!eqVivo(j)||bajo===null||s.y+1.45>=bajo){e.hundido.delete(j.id);continue;}
    const t=(e.hundido.get(j.id)||0)+dt;
    if(t>=EQ_.ahogo.aire+EQ_.ahogo.cada){e.hundido.set(j.id,EQ_.ahogo.aire);ev.push({t:"ahogo",j});}else e.hundido.set(j.id,t);
  }
  if(e.rota&&!e.dijo){e.dijo=true;ev.push({t:"grieta"});}
  if(e.fase===1&&!e.rota)estanqueEscucha(e,dt,js,ev);
  if(e.fase===4)estanqueCalle(e,dt,js,ev);
  if(e.fase===5)estanqueAguanta(e,dt,js,ev);
  if(e.fase===2){
    const cerca=js.filter(j=>eqVivo(j)&&enPozo(j.st.x,j.st.z,14));
    if(!cerca.length){e.fase=1;ev.push({t:"apagada"});} // cayó o se fue: la bomba se corta y se puede partir de nuevo
    else if(cerca.some(j=>j.st.y>=0&&!enPozo(j.st.x,j.st.z,-0.6))){Object.assign(e,{fase:4,calle:1,queda:0,solo:0,mira:false,vencido:false,cae:0});ev.push({t:"afuera"});}
  }
  return ev;
}
