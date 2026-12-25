/* Metrorunners · js/juego/jefe-ahogado.js — reglas del AHOGADO, abominación de 6 m que vive en las alcantarillas de la avenida, frente a la oficina del agua (maipu-smapa.js).
   Alguien a quien el agua estiró: flaco, pálido, con el pelo hasta el suelo. Una tapa de alcantarilla le cierra la cara y, abierta, es su aureola; en la espalda, la bomba que lo mueve.
   Mientras dura «Agua» está en La Colonia (AHO_POZO): tapa una grieta, nada en el pozo que se llena y pelea en la calle, sin morir (estanque.js). Después, si se quedó tapando, sube por aquí.
   Sale cuando alguien se acerca y vuelve abajo cuando se van. Corre igual jugando solo y en el servidor (allá dentro de redEnMundo).
   tapas     antes de salir la tapa tiembla y burbujea (1,6 s): encima de ella no hay que estar
   galope    corre en cuatro patas sobre los nudillos; de cerca da un zarpazo (abanico que avisa) y de lejos embiste en línea: si choca un muro queda aturdido
   succión   abre la tapa (la cara: daño ×3) y traga aire: arrastra hacia él. Después vomita agua negra que gasta el filtro ×2,5 al pisarla
   arrastre  agarra al que tenga encima, corre a la alcantarilla más cercana y se hunde con él. Se le suelta pegándole a la boca, que es lo único que asoma
   bomba     la de la espalda se rompe a balazos: lo aturde y ya no puede tragar ni vomitar
   Desde la fase 2 encadena, brotan columnas bajo cada jugador (racimo) e inunda el suelo: hay que subirse a algo (jefe-fases.js).
   Los ataques de agua y los remates que cambian están en jefe-ahogado-agua.js.
   Se mete por una alcantarilla y sale por otra cerca del más solo. Números en CONFIG.jefeAhogado; cuerpo y sonido en jefe-ahogado-vista.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
CONFIG.jefeAhogado={ nombre: "EL AHOGADO", centro: { x: -78, z: 175 }, despierta: 105, suelta: 150, zona: { x0: -180, x1: 20, z0: 85, z1: 275 },
    tapas: [[-114, 171], [-6, 155], [-58, 247], [-70, 103], [-98, 247], [-34, 131], [-30, 183], [-142, 171]], // alcantarillas: lugares abiertos alrededor del pozo
    vida: 4800, vidaPorJugador: 0.75, nivelMin: 3, xpMul: 2.5, esc: 3, radio: 1.8, blanco: 2.4, alto: 5.2,
    vel: { galope: 6.6, furia: 1.25 }, giro: 2.8, arranque: 7,
    dano: { tapa: 0.3, boca: 3.5, bomba: 2.5, cuerpo: 0.8, fuego: 1 }, bombaVida: 0.08, sueltaVida: 0.012, furia: 0.66,
    asoma: { aviso: 1.4, radio: 3.6, dano: 18, sale: 1.1 }, hunde: 1.1, abajo: 2.2, cambia: [18, 28], pausa: [0.6, 1.3], recupera: 0.9, revienta: 2.2, seva: 1.4,
    zarpazo: { alcance: 6.4, aviso: 0.57, abre: 1.6, dano: 20, empuje: 9 },
    embiste: { min: 9, max: 26, aviso: 0.78, vel: 19, ancho: 2.3, dano: 25, aturde: 1.7 },
    succion: { radio: 17, aviso: 1.05, dura: 2.2, fuerza: 6.5, boca: 3, dano: 16 },
    vomito: { largo: 13, abre: 0.9, aviso: 0.45, dura: 1.1, charco: 9, radio: 3.2, aire: 2.5, dano: 4 },
    arrastre: { alcance: 4.2, aviso: 0.67, lleva: 1.1, tapaLejos: 40, ahoga: 4, dano: 6, aire: 6 },
    marea: { min: 6, max: 24, aviso: 1, largo: 22, ancho: 4, vel: 13, alto: 1.3, dano: 22 },
    geiser: { max: 26, junta: 0.5, n: 4, masFuria: 2, cada: 0.45, aviso: 0.72, adelanta: 0.25, radio: 1.75, alto: 6, sube: 9, dano: 16 },
    reves: { alcance: 6.6, aviso: 0.45, abre: 1.6, dano: 18, empuje: 9 }, palma: { aviso: 0.75, llega: 3, max: 13, vel: 9, alto: 0.7, dano: 18 },
    nada: { vel: 5, hondo: 3.4, r: 2.6, cada: [3.5, 5.5], tira: 6, dano: 7 }, // en el pozo que se llena. hondo: m bajo el agua · r: m a los que alcanza una pierna · tira: m/s hacia abajo
    bucea: { vel: 11, dura: 2.5, aviso: 0.85 }, chorro: { aviso: 0.55, dura: 1.3, largo: 16, barre: 2, dano: 20 },
    pruebaEn: { x: -160, y: 0.05, z: 224 } }; // ?jefe=ahogado
// en el Maipú real: la avenida al sur de la oficina del agua. zona: hasta donde persigue; al norte parte la del Sudario (z -36) y no se pisan
const AHO_REAL=CONFIG.estanque.hoyo===CONFIG.estanque.real.hoyo;
if(AHO_REAL)Object.assign(CONFIG.jefeAhogado,{centro:{x:205,z:4},despierta:60,suelta:115,zona:{x0:120,x1:292,z0:-36,z1:66},
  tapas:[[151,2],[172,18],[194,-6],[218,16],[222,-12],[246,4],[270,14],[244,42]],pruebaEn:{x:166,y:0.2,z:0}});
const AHO=CONFIG.jefeAhogado,AHO_POZO=AHO_REAL?CONFIG.estanque.real.jefe:AHO; // AHO_POZO: por dónde sale mientras dura la misión de la Cámara de Bombeo
const AHO_ACC=["bajo","asoma","sale","anda","zarpa","zarpazo","apunta","embiste","aturdido","abre","succiona","vomita","agarra","arrastra","ahoga","hunde","revienta","recupera","seva","alza","geiser","reves","palma","bucea","chorro","grieta","suelta","nada","cansado","mira","vuelve"];
const AHO_SOLO={}; // lo que en red guarda cada sala (w.aho)
const AHO_AGUA=[]; // charcos de agua negra vivos (los pone ZA.vomito, también en cada navegador)
const ahogadoVivo=()=>enemies.find(e=>e.aho&&e.hp>0)||null;
const ahoOculto=e=>{const a=e.aho;return a.acc==="bajo"||a.acc==="asoma"||a.acc==="nada"||(a.acc==="hunde"||a.acc==="bucea")&&a.t>AHO.hunde*0.6||a.acc==="seva"&&a.t>AHO.seva*0.5;};
// la Cámara de Bombeo de esta partida; null en las pruebas de este jefe y en el navegador de quien juega en red (allá manda el servidor)
const ahoPozo=()=>redMundo?redMundo.prueba?null:redMundo.mis.estanque:enRed||typeof EV==="undefined"||!EV.on||AVZ.prueba?null:EV.e;
const AHO_ABAJO=["grieta","suelta","nada","cansado"]; // en el pozo (ahoTapando): ni pelea ni avisos
const ahoQuieto=e=>!!e.aho&&(AHO_ABAJO.includes(e.aho.acc)||e.aho.acc==="vuelve");
// «Agua»: con la calle seca se arrastra con la cara abierta (1); con agua es rápido (-1); en cualquier otra pelea, 0
const ahoSuelo=()=>{const P=ahoPozo();return!P||P.fase!==4?0:estanqueSeca(P)?1:-1;};
const ahoArriba=j=>!(j.st.y<-1&&enPozo(j.st.x,j.st.z)); // a los que están dentro del pozo no los alcanza desde la calle
const ahoBoca=a=>a.seco||a.acc==="mira"||a.acc==="abre"&&a.t>0.3||a.acc==="succiona"||a.acc==="vomita"||a.acc==="chorro"||a.acc==="alza"&&a.t>0.3||a.acc==="ahoga";
const ahoLugar=e=>e&&e.aho&&e.aho.lugar||AHO; // {centro, zona, tapas}: su calle, La Colonia durante la Cámara de Bombeo, o su guarida en una cacería (caceria.js)
const ahoTapa=(i,e)=>{const t=ahoLugar(e).tapas[i];return{x:t[0],z:t[1]};};
// cuántas veces más filtro se gasta en ese punto (aire.js): agua negra, o hundido con él
function ahogadoAire(x,y,z){
  let k=1;for(const c of AHO_AGUA)if(y<c.y+1.2&&Math.hypot(x-c.x,z-c.z)<c.r)k=Math.max(k,AHO.vomito.aire);
  for(const e of enemies)if(e.aho&&e.aho.acc==="ahoga"&&e.aho.preso&&Math.hypot(e.x-x,e.z-z)<2.5)k=Math.max(k,AHO.arrastre.aire);
  return k;
}

/* ---- cuándo sale ---- */
const ahoCerca=(L,r,C=AHO.centro)=>L.filter(j=>!j.st.pm&&Math.hypot(j.st.x-C.x,j.st.z-C.z)<r);
function ahogadoNoche(dt){ // (no depende de la hora: vive abajo y sube cuando hay alguien)
  const S=redMundo?(redMundo.aho||(redMundo.aho={})):AHO_SOLO,e=ahogadoVivo(),prueba=redMundo?redMundo.prueba==="ahogado":typeof AVZ!=="undefined"&&AVZ.prueba==="ahogado";
  S.espera=Math.max(0,(S.espera||0)-dt);if(!prueba&&cazTiene("ahogado"))return; // en una cacería sale cuando lo encuentran
  if(e||!redMundo&&!prueba&&typeof EV!=="undefined"&&!EV.listo)return; // al cargar, espera a saber cómo está la Cámara
  const P=ahoPozo(),G=P&&P.fase!==3?AHO_POZO:AHO,D=P&&P.fase===3&&P.destino==="grieta"?EQ_.destino.grieta:null; // si se quedó tapando, anda suelto por las alcantarillas: vuelve antes y sale desde más lejos
  if(P&&(P.fase===3&&P.destino==="cierra"||P.fase===4&&P.vencido))return; // descansa, o ya va bajando
  if(P&&(estanqueTapada(P)||P.fase===2||P.fase===5)){if(ahoCerca(players,G.despierta,G.centro).length)ahogadoTapa();return;}
  if(S.espera>0&&P?.fase!==4||!ahoCerca(players,prueba?200:G.despierta+(D?D.mas:0),G.centro).length)return;
  if(!prueba&&(!cazLibre()||enemies.some(q=>q.sud&&q.hp>0&&Math.hypot(q.x-G.centro.x,q.z-G.centro.z)<G.despierta)))return; // la calle es de la carrera de «Señal», o anda ahí El Sudario
  if(ahogadoLlega(G))S.espera=prueba?15:D?D.vuelve:240; // muerto, vuelve a los 4 minutos
}
function ahogadoNace(p){
  const lvl=Math.max(AHO.nivelMin,...players.map(j=>j.prog.lvl)),n=jefGente();
  const e=spawnZombieAt("ahogado",p.x,p.z,{lvl,forzar:true,bossName:AHO.nombre});
  e.hp=e.max=Math.round(AHO.vida*(1+AHO.vidaPorJugador*(n-1))*(1+CJ_.danoPorNivel*(lvl-1)));
  e.aho.bv=e.max*AHO.bombaVida;
  return e;
}
function ahogadoLlega(G=AHO){const i=ahoTapaPara(null,players.filter(j=>!j.st.pm),G),[x,z]=G.tapas[i],e=ahogadoNace({x,z});if(G!==AHO)e.aho.lugar=G;e.prov=1e9;ahoAsoma(e,i);return e;}
// en el fondo de la piscina B: con el pecho contra la rotura del muro sur, nadando si el agua ya sube, o sin fuerzas a un lado
function ahogadoTapa(){
  const G=EQ_.grieta,f=ahoPozo()?.fase,can=f===5&&ahoPozo().av<1,[u,v]=can?G.cansa:[G.u,G.v],e=ahogadoNace({x:esqX(u),z:esqZ(v)});
  if(AHO_POZO!==AHO)e.aho.lugar=AHO_POZO;e.y=EQ_.fondo;e.prov=0;e.g.rotation.y=-Math.PI;ahoPoner(e,can?"cansado":f===2?"nada":"grieta");return e;
}
function ahoTapando(e,dt){
  const a=e.aho,P=ahoPozo(),G=EQ_.grieta;e.prov=0;
  if(a.acc==="vuelve"){if(a.t>=AHO.hunde+1.6){removeEnemy(e);return;}}
  else if(a.acc==="nada"){ahoNada(e,P,dt);if(!P||P.fase!==2){e.y=0;ahoPoner(e,"bajo");}}
  else if(a.acc==="suelta"){ // se mete por la grieta, y vuelve con el agua
    const k=Math.min(1,a.t/G.suelta);e.z=esqZ(G.v+4.5*k*k);
    if(k>=1){(redMundo?redMundo.aho||(redMundo.aho={}):AHO_SOLO).espera=60;if(P&&P.fase===2){e.z=esqZ(20);ahoPoner(e,"nada");}else{e.y=0;ahoPoner(e,"bajo");}}
  }else{
    if(!ahoCerca(players,AHO_POZO.suelta,AHO_POZO.centro).length){removeEnemy(e);return;}
    if(!P||P.fase===4||P.fase<3&&!estanqueTapada(P)){if(P)P.rota=true;ahoPoner(e,"suelta");}
    else{ // tapa mientras le toca; rendido, hasta que lo relevan; con la llave cerrada, descansa donde quedó
      const cansa=P.fase===5?P.av<1:P.fase===3&&P.destino==="cierra",k=1-Math.exp(-1.6*dt);
      if(cansa!==(a.acc==="cansado"))ahoPoner(e,cansa?"cansado":"grieta");
      if(!cansa){e.x+=(esqX(G.u)-e.x)*k;e.z+=(esqZ(G.v)-e.z)*k;}
    }
  }
  e.g.position.set(e.x,e.y,e.z);zAnimate(e,dt,a.acc==="nada"?AHO.nada.vel:0);if(!SIN_DIBUJO)dibujarEnemigo(e);
}
// el agua sube con él adentro: va por debajo de quien tenga más cerca, y de tanto en tanto le tira una pierna
function ahoNada(e,P,dt){
  const a=e.aho,N=AHO.nada,h=P?Math.max(estanqueAgua(P,0),estanqueAgua(P,1)):EQ_.fondo,libre=h>EQ_.pasillo+1.5;let j=null,d=1e3;
  for(const q of players){const l=Math.hypot(q.st.x-e.x,q.st.z-e.z);if(ahoSirve(q)&&enPozo(q.st.x,q.st.z)&&q.st.y<h&&l<d){d=l;j=q;}}
  e.y=Math.max(libre?EQ_.pasillo:EQ_.fondo,h-N.hondo);
  if(!j)return;
  const w=Math.atan2(j.st.z-e.z,j.st.x-e.x),lado=d<4?w+1.2:w; // de cerca da vueltas
  e.x=clamp(e.x+Math.cos(lado)*N.vel*dt,esqX(libre?2:28),esqX(libre?42:40));e.z=clamp(e.z+Math.sin(lado)*N.vel*dt,esqZ(libre?2.5:6),esqZ(21.5));
  e.g.rotation.y=-lado-Math.PI/2;
  if((a.tira=(a.tira??N.cada[0])-dt)<=0&&d<N.r&&j.st.y<h-0.4){a.tira=simRR(...N.cada);j.st.vy=-N.tira;hurt(ariDano(e,N.dano),j);if(!SIN_DIBUJO)ahoOye(e,"burbujas",2);}
}
// alguien cerró la llave hasta el fondo: se queda mirándola. Si está hundido o con alguien en la mano, no la ve
function ahoMira(e){
  if(!e||ahoOculto(e)||ahoQuieto(e)||e.aho.preso)return;
  e.aho.meta=null;ahoPoner(e,"mira");
}
// la alcantarilla por la que sale: cerca del más solo, pero no debajo de nadie
function ahoTapaPara(e,L,G=ahoLugar(e)){
  let j=null,md=-1;for(const q of L){let d=1e3;for(const o of L)if(o!==q)d=Math.min(d,Math.hypot(o.st.x-q.st.x,o.st.z-q.st.z));if(d>md){md=d;j=q;}}
  let b=0,bd=1e9;G.tapas.forEach((t,i)=>{const dj=j?Math.hypot(t[0]-j.st.x,t[1]-j.st.z):0,cerca=L.some(q=>Math.hypot(t[0]-q.st.x,t[1]-q.st.z)<7),s=Math.abs(dj-15)+(cerca?60:0)+(e&&i===e.aho.tapa?40:0);if(s<bd){bd=s;b=i;}});
  return b;
}
function ahogadoModelo(){const g=new THREE.Group();g.rotation.order="YXZ";const zm={g,v:"ahogado",jx:"ahogado",atk:0,J:{},legs:[],arms:[]};if(!SIN_DIBUJO)ahogadoViste(zm);return zm;}
function ahogadoPrepara(e){
  Object.assign(e,{r:AHO.radio,blanco:AHO.blanco,h:AHO.alto,pisa:1,giro:AHO.giro,arranque:AHO.arranque,kbRes:1e-6,xpMul:AHO.xpMul,announced:true,jx:"ahogado"});
  e.aho={acc:"bajo",antes:"",t:0,n:1,tapa:0,bomba:true,bv:1,pausa:1.2,cambia:simRR(...AHO.cambia),ult:"",v:0,lado:0,preso:null,presoId:0,boca:0,dir:0,dos:0,vr:0,vars:{},sube:AHO.asoma.aviso,furia:false,parte:"cuerpo",meta:null,fase:1,sueloT:4,brota:false,inunda:false};
}
function ahoPoner(e,acc){const a=e.aho;a.antes=a.acc;a.acc=acc;a.t=a.v=0;a.n++;if(acc!=="arrastra"&&acc!=="ahoga")a.preso=null;a.presoId=a.preso?a.preso.id??1:0;if(!SIN_DIBUJO)ahogadoSuena(e);}
// i: alcantarilla por la que sale; -1, donde esté (viene buceando)
function ahoAsoma(e,i,aviso=AHO.asoma.aviso){const a=e.aho,p=i<0?{x:e.x,z:e.z}:ahoTapa(i,e);if(i>=0)a.tapa=i;a.sube=aviso;e.x=p.x;e.z=p.z;ZA.tapa(e,{x:p.x,z:p.z,r:AHO.asoma.radio,wind:aviso,dmg:ariDano(e,AHO.asoma.dano)});ahoPoner(e,"asoma");}

/* ---- dónde le duele ---- zona: 0 cuerpo · 1 tapa (boca si está abierta) · 2 bomba ---- */
// [zona, hueso, x, y, z, radio] en el modelo (1 = 3 m), las mismas piezas de tools/blender/jefes/ahogado.py
const AHO_PUNTOS=[[1,"head",0,1.11,-1.02,0.22],[2,"chest",0,1.42,0.22,0.21]];
const _ahP=new THREE.Vector3();
function ahogadoApunta(e,ox,oy,oz,dx,dy,dz){
  const H=e.zm.K&&e.zm.K.h;if(!H)return 0;let zona=0,md=1;
  for(const [n,h,x,y,z,r] of AHO_PUNTOS){
    const o=AHO_ORI[h];H[h].localToWorld(_ahP.set(x-o[0],y-o[1],z-o[2]));
    const px=_ahP.x-ox,py=_ahP.y-oy,pz=_ahP.z-oz,t=px*dx+py*dy+pz*dz;if(t<=0)continue;
    const k=Math.hypot(px-dx*t,py-dy*t,pz-dz*t)/(r*e.sc);if(k<md){md=k;zona=n;}
  }
  return zona;
}
// frente: 1 de frente, -1 por la espalda
function ahoFrente(e,j){const dx=j.st.x-e.x,dz=j.st.z-e.z,d=Math.hypot(dx,dz)||1e-6;return-(dx*Math.sin(e.g.rotation.y)+dz*Math.cos(e.g.rotation.y))/d;}
function ahogadoParte(e,kb,zona,j){
  if((kb||0)<=0.02)return"fuego";
  const a=e.aho,fr=ahoFrente(e,j);
  if(zona===1&&fr>-0.2)return ahoBoca(a)?"boca":"tapa";
  if(zona===2&&fr<0.3&&a.bomba)return"bomba";
  return a.acc==="ahoga"?"tapa":"cuerpo"; // hundido solo asoma la cabeza
}
function ahogadoGolpe(e,dmg,kb,zona,j){
  const a=e.aho,P=ahoPozo();if(ahoOculto(e))return 0;
  if(ahoQuieto(e)){if(P&&a.acc==="grieta")P.susto=P.fase===1?2:Math.min(0.9,P.susto+0.3);return 0;} // solo le importa la grieta: mueve la cabeza y sigue
  const p=a.parte=ahogadoParte(e,kb,zona,j);
  if(p==="bomba"&&(a.bv-=dmg)<=0){a.bomba=false;if(!SIN_DIBUJO)ahogadoRevienta(e);cazRompe(e);ahoSuelta(e,null);ahoPoner(e,"revienta");}
  if((p==="boca"||p==="tapa")&&a.preso&&a.preso!==j&&(a.boca+=dmg*(p==="boca"?1:0.5))>=e.max*AHO.sueltaVida)ahoSuelta(e,"hunde");
  const da=cazTope(e,dmg*AHO.dano[p]),min=P&&P.fase!==3&&P.fase!==5?e.max*EQ_.calle.rinde:0;
  if(!min||e.hp-da>min)return da;
  // en «Agua» no muere: casi vencido deja de pelear y vuelve a la grieta
  ahoSuelta(e,null);if(P.fase===4){P.vencido=true;P.cae=0;ahoPoner(e,"vuelve");}else ahoPoner(e,"seva");
  return Math.max(0,e.hp-min);
}

/* ---- marcas (ZA) ---- */
{
  const {add,mesh,marker,kill,hit,pd,G,Y,banda}=ZA._;
  // la tapa tiembla: el que esté encima al salir vuela
  ZA.tapa=(e,o)=>{const M=marker(o.x,o.z,o.r,0x6a8a5a);
    return add({step(){if(!enemies.includes(e))return false;const k=Math.min(1,this.t/o.wind);M[0].material.opacity=0.06+0.24*k;M[1].scale.setScalar(o.r*(1.2-0.2*k)+Math.sin(this.t*40)*0.05);
      if(!SIN_DIBUJO&&Math.random()<0.5)puff(o.x+simRR(-1,1)*0.2,0.2,o.z,1,0x4a5a40,1.5,1.5);
      if(this.t<o.wind)return true;
      for(const j of players){const st=j.st;if(pd(j,o.x,o.z)>o.r||st.y>2||!hit(o.dmg,j,o.x,o.z))continue;const d=pd(j,o.x,o.z)||1;st.vx+=(st.x-o.x)/d*8;st.vz+=(st.z-o.z)/d*8;if(st.hp>0)st.vy=Math.max(st.vy,8);}
      return false;},end(){for(const m of M)kill(m);}});};
  // zarpazo: medio círculo al frente que se llena
  ZA.zarpa=(e,o)=>{const D=mesh(new THREE.CircleGeometry(1,24,-o.abre/2,o.abre).rotateX(-Math.PI/2),0x8aa070,0.1),R=mesh(new THREE.RingGeometry(0.9,1,24,1,-o.abre/2,o.abre).rotateX(-Math.PI/2),0x8aa070,0.5,true),ya=new Set();
    for(const m of [D,R]){m.position.set(o.x,Y,o.z);m.rotation.y=-o.a;m.scale.setScalar(o.r);}
    return add({step(){if(!enemies.includes(e))return false;const k=Math.min(1,this.t/o.wind);D.material.opacity=0.06+0.3*k;
      if(this.t<o.wind)return true;
      for(const j of players){const st=j.st,d=pd(j,o.x,o.z),g=Math.atan2(st.z-o.z,st.x-o.x)-o.a,ga=Math.atan2(Math.sin(g),Math.cos(g));
        if(ya.has(j)||d>o.r||Math.abs(ga)>o.abre/2+0.15||st.y>2.4||!hit(o.dmg,j,o.x,o.z))continue;ya.add(j);st.vx+=Math.cos(o.a)*o.push;st.vz+=Math.sin(o.a)*o.push;}
      return false;},end(){kill(D);kill(R);}});};
  ZA.embiste=(e,o)=>{const B=banda(o,0x8aa070);return add({step(){if(!enemies.includes(e))return false;B.llena(Math.min(1,this.t/o.wind));return this.t<o.wind+0.1;},end(){for(const m of B.M)kill(m);}});};
  // traga aire: arrastra hacia la boca; el que llega se lleva un mordisco
  ZA.succiona=(e,o)=>{const R=[],ya=new Set();
    return add({owner:e,step(dt){if(!enemies.includes(e)||e.aho.acc!=="succiona"&&e.aho.acc!=="abre")return false;
      if(this.t>o.wind){for(const j of players){const st=j.st,d=pd(j,e.x,e.z);if(d>o.r||d<0.5||st.dashT>0||st.agT>0)continue;const ux=(e.x-st.x)/d,uz=(e.z-st.z)/d,v=o.f*(1-d/o.r*0.5)*dt,nx=st.x+ux*v,nz=st.z+uz*v;
          if(!pointInBox(nx,st.y+0.9,nz,0.35)){st.x=nx;st.z=nz;}
          if(d<o.boca&&!ya.has(j)&&hit(o.dmg,j,e.x,e.z)){ya.add(j);infecta(j,"jefe");st.vx-=ux*6;st.vz-=uz*6;}}}
      if(Math.floor(this.t/0.3)!==Math.floor((this.t-dt)/0.3)){const r=mesh(G.ring,0x6a8a5a,0.5,true);r.position.set(e.x,Y,e.z);r.userData.t=0;R.push(r);}
      for(const r of R){r.userData.t+=dt;const s=Math.max(0.3,o.r*(1-r.userData.t/1));r.scale.setScalar(s);r.material.opacity=0.5*(s>0.3?1:0);}
      return this.t<o.wind+o.dura;},end(){for(const r of R)kill(r);}});};
  // agua negra en abanico: deja charcos que gastan el filtro y queman de a poco
  ZA.vomito=(e,o)=>{const D=mesh(new THREE.CircleGeometry(1,24,-o.abre/2,o.abre).rotateX(-Math.PI/2),0x3a4a2a,0.1);D.position.set(o.x,Y,o.z);D.rotation.y=-o.a;D.scale.setScalar(o.largo);const C=[];let tick=0,ya=false;
    return add({step(dt){
      const k=Math.min(1,this.t/o.wind);D.material.opacity=0.05+0.25*k*(this.t<o.wind+o.dura?1:0);
      if(this.t>=o.wind&&!ya){ya=true;for(let i=0;i<4;i++){const g=o.a+(i/3-0.5)*o.abre*0.8,d=o.largo*(0.35+0.2*(i%2)+0.25*(i>1)),x=o.x+Math.cos(g)*d,z=o.z+Math.sin(g)*d;
        const c={x,z,y:groundYAt(x,z),r:o.r,m:mesh(G.disc,0x2a3420,0.55)};c.m.position.set(x,c.y+Y+0.01,z);c.m.scale.setScalar(o.r);C.push(c);AHO_AGUA.push(c);}}
      if((tick-=dt)<=0&&ya){tick=0.5;for(const j of players)if(C.some(c=>pd(j,c.x,c.z)<c.r&&j.st.y<c.y+1.2))hit(o.dmg,j);}
      const f=this.t>o.wind+o.charco-1?Math.max(0,o.wind+o.charco-this.t):1;for(const c of C)c.m.material.opacity=0.55*f;
      return this.t<o.wind+o.charco;
    },end(){kill(D);for(const c of C){kill(c.m);const i=AHO_AGUA.indexOf(c);if(i>=0)AHO_AGUA.splice(i,1);}}});};
}

/* ---- pensar ---- */
const ahoSirve=j=>j.st.hp>0&&!j.st.inmovil&&!j.st.pm;
const ahoVel=a=>AHO.vel.galope*(a.furia?AHO.vel.furia:1)*(a.bomba?1:0.85)*(a.seco?EQ_.calle.lento:a.moja?EQ_.calle.mojado:1);
function ahoElige(e,j,d){
  const a=e.aho,st=j.st,ve=!tapado(e.x,2,e.z,st.x,st.y+1,st.z),L=[],mete=(k,n)=>{if(n>0&&(!a.seco||k==="zarpa"||k==="abre"))L.push([k,k===a.ult?n*0.3:n]);};
  mete("zarpa",d<AHO.zarpazo.alcance-0.5&&st.y<2.5?4:0);
  mete("agarra",d<AHO.arrastre.alcance&&st.y<2.2&&players.filter(ahoSirve).length>0?(players.length>1?2.5:1.5):0);
  mete("embiste",ve&&d>AHO.embiste.min&&d<AHO.embiste.max?2.5:0);
  mete("abre",a.bomba&&d<AHO.succion.radio-3&&d>4?2:0);
  mete("alza",ve&&d>AHO.marea.min&&d<AHO.marea.max?2:0);
  mete("geiser",d>4&&d<AHO.geiser.max?1.8:0);
  mete("brota",a.fase>1&&d<JEF.racimo.alcance?1+0.5*jefCerca(e,JEF.racimo.alcance).length:0);
  mete("inunda",a.fase>1&&a.sueloT<=0&&d<JEF.suelo.radio+1?3:0);
  if(!L.length)return null;
  let n=simRnd()*L.reduce((s,q)=>s+q[1],0);for(const [k,w] of L)if((n-=w)<=0)return k;
  return L[0][0];
}
function ahoEmpieza(e,k,j){
  const a=e.aho,st=j.st;a.ult=k;e.obj=j;a.pausa=simRR(...AHO.pausa);
  if(AHO_EMPIEZA[k])AHO_EMPIEZA[k](e,j);
  else if(k==="zarpa"){ariVariante(a,k,3);ahoZarpa(e,"zarpa",st,AHO.zarpazo);}
  else if(k==="embiste"&&ariVariante(a,k,2))ahoPoner(e,"bucea");
  else if(k==="embiste"){const C=AHO.embiste;a.dir=ariAdelanta(e,st,0.4);const [l]=ariBarre(e,a.dir,C.max+4);a.largo=l;ZA.embiste(e,{x:e.x,z:e.z,a:a.dir,len:l,w:C.ancho,wind:C.aviso});ahoPoner(e,"apunta");}
  else if(k==="abre"){const C=AHO.succion;a.dir=Math.atan2(st.z-e.z,st.x-e.x);ZA.succiona(e,{r:C.radio,wind:C.aviso,dura:C.dura,f:C.fuerza,boca:C.boca,dmg:ariDano(e,C.dano)});ahoPoner(e,"abre");}
  else{a.dir=Math.atan2(st.z-e.z,st.x-e.x);ahoPoner(e,"agarra");}
}
function ahoAgarra(e){const C=AHO.arrastre,c=Math.cos(a_dir(e)),s=Math.sin(a_dir(e));
  return players.filter(p=>{const st=p.st,dx=st.x-e.x,dz=st.z-e.z,d=Math.hypot(dx,dz);return ahoSirve(p)&&!(st.trF>0)&&st.dashT<=0&&st.invuln<=0&&st.y<2.4&&d<C.alcance+0.6&&(dx*c+dz*s)/(d||1)>-0.2;})
    .sort((p,q)=>Math.hypot(p.st.x-e.x,p.st.z-e.z)-Math.hypot(q.st.x-e.x,q.st.z-e.z))[0]||null;}
const a_dir=e=>e.aho.dir;
// la tapa más cercana a la que puede correr con la presa
function ahoTapaCerca(e){let b=-1,bd=AHO.arrastre.tapaLejos;ahoLugar(e).tapas.forEach((t,i)=>{const d=Math.hypot(t[0]-e.x,t[1]-e.z);if(d<bd){bd=d;b=i;}});return b;}
function ahoLleva(e){const a=e.aho,st=a.preso.st,c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y),hu=a.acc==="ahoga";st.x=e.x-s*(hu?0.6:1.8);st.z=e.z-c*(hu?0.6:1.8);st.y=e.y+(hu?-0.6:1.2);st.vx=st.vy=st.vz=0;st.agT=0.12;st.onGround=false;}
function ahoSuelta(e,acc){
  const a=e.aho,q=a.preso;
  if(q&&players.includes(q)&&q.st.hp>0&&!q.st.inmovil){const st=q.st,b=simRnd()*6.283;Object.assign(st,{agT:0,x:e.x+Math.cos(b)*2.4,z:e.z+Math.sin(b)*2.4,y:e.y+0.5,vx:Math.cos(b)*7,vz:Math.sin(b)*7,vy:9,rising:false,zafa:false});st.invuln=Math.max(st.invuln,0.8);}
  a.preso=null;a.presoId=0;if(acc)ahoPoner(e,acc);
}
function ahogadoPiensa(e,dt){
  const a=e.aho,{zona:Z,centro:O,suelta:lejos=AHO.suelta}=ahoLugar(e);a.t+=dt;e.flash-=dt;e.stun=0;e.kx=e.kz=0;if(ahoQuieto(e)){ahoTapando(e,dt);return;}if(ahoPozo()?.fase===5&&!a.caza){removeEnemy(e);return;}e.prov=10;{const s=ahoSuelo();a.seco=s>0;a.moja=s<0;}
  a.fase=Math.max(a.fase,jefFase(e));a.sueloT-=dt;if(!a.furia&&e.hp<e.max*AHO.furia)a.furia=true;
  if(!ahoOculto(e)&&!a.seco)a.cambia-=dt*(a.moja?EQ_.calle.hunde:1); // en lo seco no tiene por dónde irse
  const L=players.filter(j=>ahoSirve(j)&&j.st.x>Z.x0&&j.st.x<Z.x1&&j.st.z>Z.z0&&j.st.z<Z.z1&&ahoArriba(j));
  let j=null,bd=1e9;for(const q of L){const d=Math.hypot(q.st.x-e.x,q.st.z-e.z)*(q===e.obj?0.75:1);if(d<bd){bd=d;j=q;}}
  const st=j&&j.st,d=j?Math.hypot(st.x-e.x,st.z-e.z):0;let mv=0;
  if(!a.huye&&!ahoCerca(players,lejos,O).length&&!["bajo","hunde","bucea","seva","ahoga","arrastra"].includes(a.acc)){ahoPoner(e,"seva");}
  if(a.huye&&a.acc==="bajo"){cazHuyo(e);return;}
  if(a.huye&&a.acc!=="hunde")mv=cazCorre(e,dt);
  else switch(a.acc){
    case"bajo":if(a.t>=AHO.abajo){if(!ahoCerca(players,lejos,O).length){removeEnemy(e);return;}if(players.some(ahoArriba))ahoAsoma(e,ahoTapaPara(e,L.length?L:players));}break;
    case"asoma":if(j)e.g.rotation.y=-Math.atan2(st.z-e.z,st.x-e.x)-Math.PI/2;if(a.t>=a.sube)ahoPoner(e,"sale");break;
    case"sale":if(a.t>=AHO.asoma.sale){a.cambia=simRR(...AHO.cambia);a.pausa=0.4;ahoPoner(e,"anda");}break;
    case"anda":{
      if(!j){a.v=0;break;}
      e.obj=j;a.pausa-=dt*jefRitmo(e,a.fase);
      if(a.seco)a.meta=null;else if(a.cambia<=0){const i=ahoTapaCerca(e);a.cambia=99;if(i>=0){a.tapa=i;a.meta=ahoTapa(i,e);a.tm=0;}else{ahoPoner(e,"hunde");break;}} // se va por la alcantarilla más cercana
      if(a.meta){const t=a.meta;a.tm+=dt;if(Math.hypot(t.x-e.x,t.z-e.z)<1.5||a.tm>8){if(a.tm<=8){e.x=t.x;e.z=t.z;}a.meta=null;ahoPoner(e,"hunde");break;}mv=ariCamina(e,t.x,t.z,ahoVel(a)*1.1,dt);break;}
      const k=a.pausa<=0&&ahoElige(e,j,d);if(k){ahoEmpieza(e,k,j);break;}
      if(d>3)mv=ariCamina(e,st.x,st.z,ahoVel(a)*(d<8?0.6:1),dt);else{a.v=0;ariEncara(e,Math.atan2(st.z-e.z,st.x-e.x),AHO.giro,dt);}
      break;
    }
    case"zarpa":ariEncara(e,a.dir,4,dt);if(a.t>=AHO.zarpazo.aviso)ahoPoner(e,"zarpazo");break;
    case"zarpazo":if(a.t>=0.45)ahoRemata(e,j);break;
    case"apunta":ariEncara(e,a.dir,4,dt);if(a.t>=AHO.embiste.aviso){a.x0=e.x;a.z0=e.z;a.ya=new Set();ahoPoner(e,"embiste");}break;
    case"embiste":{
      const C=AHO.embiste,c=Math.cos(a.dir),s=Math.sin(a.dir),dd=C.vel*dt,choca=ariPaso(e,c*dd,s*dd)<dd*0.5;mv=C.vel;
      for(const q of players){const qs=q.st;if(a.ya.has(q)||Math.hypot(qs.x-e.x,qs.z-e.z)>C.ancho+1||qs.y>2.6||qs.dashT>0||qs.invuln>0)continue;a.ya.add(q);hurt(ariDano(e,C.dano),q);const f=trajeFrena(q);qs.vx+=(c*10-s*6)*f;qs.vz+=(s*10+c*6)*f;qs.vy=Math.max(qs.vy,5);}
      if(choca){ahoPoner(e,"aturdido");if(!SIN_DIBUJO)ariRetumba(e,0.5,30);}else if(Math.hypot(e.x-a.x0,e.z-a.z0)>=a.largo)ahoPoner(e,"recupera");
      break;
    }
    case"abre":if(a.t>=AHO.succion.aviso)ahoPoner(e,"succiona");break;
    case"succiona":if(j)ariEncara(e,Math.atan2(st.z-e.z,st.x-e.x),1.5,dt);if(a.t>=AHO.succion.dura)ahoEscupe(e,j);break;
    case"vomita":ariEncara(e,a.dir,3,dt);if(a.t>=AHO.vomito.aviso+AHO.vomito.dura)ahoPoner(e,"recupera");break;
    case"agarra":ariEncara(e,a.dir,4,dt);if(a.t>=AHO.arrastre.aviso){const q=ahoAgarra(e),i=ahoTapaCerca(e);if(!q){ahoPoner(e,"recupera");break;}
      a.preso=q;a.boca=0;if(i>=0)a.tapa=i;a.meta=i>=0?ahoTapa(i,e):null;q.st.zafa=false;ahoPoner(e,"arrastra");hurt(ariDano(e,AHO.arrastre.dano),q);if(q.st.hp>0)ahoLleva(e);}break;
    case"arrastra":case"ahoga":{
      const q=a.preso,s=q&&q.st,C=AHO.arrastre;
      if(!s||!players.includes(q)||!ahoSirve(q)){if(s)s.agT=0;a.preso=null;ahoPoner(e,a.acc==="ahoga"?"hunde":"recupera");break;}
      if(s.zafa){s.zafa=false;if((q.vocacion||q.prog.voc)==="atleta"){ahoSuelta(e,a.acc==="ahoga"?"hunde":"recupera");break;}}
      if(a.acc==="arrastra"){const t=a.meta;if(t)mv=ariCamina(e,t.x,t.z,ahoVel(a)*0.9,dt);ahoLleva(e);const ll=t&&Math.hypot(t.x-e.x,t.z-e.z)<1.6;
        if(ll||a.t>(t?C.lleva*3:C.lleva)){if(ll){e.x=t.x;e.z=t.z;}a.meta=null;a.pica=0;ahoPoner(e,"ahoga");}break;} // si no alcanza la alcantarilla, se hunde en el barro ahí mismo
      ahoLleva(e);if((a.pica+=dt)>=1){a.pica=0;hurt(ariDano(e,C.dano),q);if(!ahoSirve(q))break;}
      if(a.t>=C.ahoga)ahoSuelta(e,"hunde");
      break;
    }
    case"mira":ariEncara(e,Math.atan2(EV_P.llave.z-e.z,EV_P.llave.x-e.x),5,dt);if(a.t>=EQ_.calle.mira)ahoPoner(e,"anda");break;
    case"hunde":if(a.t>=AHO.hunde)ahoPoner(e,"bajo");break;
    case"revienta":if(a.t>=AHO.revienta)ahoPoner(e,"anda");break;
    case"aturdido":if(a.t>=AHO.embiste.aturde)ahoPoner(e,"recupera");break;
    case"seva":if(a.t>=AHO.seva){removeEnemy(e);return;}break;
    default:if(AHO_SIGUE[a.acc])mv=AHO_SIGUE[a.acc](e,dt,j)||0;else if(!jefCadena(e,a,a.fase,j,ahoElige,ahoEmpieza)&&a.t>=AHO.recupera*jefDescanso(a)){a.seg=0;ahoPoner(e,"anda");} // recupera
  }
  cuerpoJefe(e,dt);e.g.position.set(e.x,e.y,e.z);a.v=["anda","arrastra","bucea"].includes(a.acc)?a.v:0;
  zAnimate(e,dt,mv);if(!SIN_DIBUJO)dibujarEnemigo(e);
}

/* ---- red: [id, n, acción, de qué viene, tapa, bomba, a quién tiene] ---- */
function ahogadoVer(L,j){
  const V=j.ahoV||(j.ahoV=new Map()),o=[],ya=new Set();
  for(const e of L){if(!e.aho)continue;const a=e.aho,q=[e.id,a.n,AHO_ACC.indexOf(a.acc),AHO_ACC.indexOf(a.antes),a.tapa,a.bomba?1:0,a.presoId],k=q.join();ya.add(e.id);if(V.get(e.id)!==k){V.set(e.id,k);o.push(q);}}
  for(const id of V.keys())if(!ya.has(id))V.delete(id);
  return o.length?o:undefined;
}
function ahogadoRecibe(L){
  for(const [id,n,acc,antes,tapa,bomba,preso] of L){
    const e=ZR.porId.get(id),a=e&&e.aho;if(!a)continue;
    if(a.bomba&&!bomba&&a.llego)ahogadoRevienta(e);a.llego=true; // si ya venía rota (en su guarida), no revienta de nuevo
    if(a.n!==n){Object.assign(a,{antes:AHO_ACC[antes],acc:AHO_ACC[acc],t:0,n});ahogadoSuena(e);}
    Object.assign(a,{tapa,bomba:!!bomba,presoId:preso,preso:preso?otros.get(preso)||players[0]:null});
  }
}
JEFX.ahogado={prepara:ahogadoPrepara,piensa:ahogadoPiensa,golpe:ahogadoGolpe,apunta:ahogadoApunta,parte:ahogadoParte,ver:ahogadoVer,recibe:ahogadoRecibe,noche:ahogadoNoche,aire:ahogadoAire,quieto:ahoQuieto,modelo:ahogadoModelo,pruebaEn:AHO.pruebaEn,oculto:ahoOculto,muere:e=>cazMuere(e)};
