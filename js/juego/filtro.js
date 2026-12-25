/* Metrorunners · js/juego/filtro.js — reglas de «El filtro prestado»: las bengalas del portón las prende Elisa, que ahora es una Pesadilla y sigue mostrando la salida. Antes de encontrarla: filtro-plaza.js.
     rastro  bengalas en la calle, de donde se la llevaron al subterráneo del Mercado, pasando por la puerta de PM-01
     abajo   Pesadillas medio ciegas que van donde hay ruido. Alguien se le acerca a Elisa de a poco, sin sostener nada, mientras los demás frenan lo que llega
     decide  entregó la llave: la sala vota dejarla ir o detenerla · vuelve: Rubén pregunta qué encontraron · hecha: la reja queda abierta
   No ataca primero a quien lleva su filtro. Si le disparan o hacen ruido cerca avisa, se defiende y se le pasa; si la matan peleando cuenta como detenerla.
   Sin pantalla ni guardado (filtro-vista.js): corre igual en el servidor. Números y lugares, en CONFIG.filtro. Script clásico: el orden de carga de index.html importa. */
"use strict";
const FIL_=CONFIG.filtro,FIL_F={rastro:0,abajo:1,decide:2,vuelve:3,hecha:4},FIL_LADOS=["ir","parar"],FIL_DICE=["verdad","no","nada"];
// g: lo guardado. Quien estaba abajo al cerrar el juego vuelve a encontrarla
function nuevoFiltro(g){
  g=g&&typeof g==="object"?g:{};
  const lado=FIL_LADOS.includes(g.destino)?g.destino:"",dijo=FIL_DICE.includes(g.dijo)?g.dijo:"";let fase=[2,3,4].includes(g.fase)?g.fase:0;
  if(fase>2&&!lado)fase=2;if(fase===4&&!dijo)fase=3;
  return{abierta:fase>0,fase,vista:fase>0||g.vista===true,destino:fase>2?lado:"",dijo:fase===4?dijo:"",calma:0,hay:false,traba:false,acc:"ronda",i:0,dir:1,furia:0,susto:0,tras:null,nOla:0,paso:0,solo:0,muerta:false,el:null,malos:[],votos:new Map(),votoT:0,brusco:false,brT:0,...fpzNueva({...g,fase})};
}
const filGuardado=p=>({fase:p.fase===1?0:p.fase,vista:p.vista,destino:p.destino,dijo:p.dijo,pl:p.pl===2?1:p.pl});
const filFoto=p=>({abierta:p.abierta,fase:p.fase,vista:p.vista,destino:p.destino,dijo:p.dijo,calma:Math.floor(p.calma*50)/50,hay:p.hay,traba:p.traba,brusco:p.brusco,acc:p.acc,pl:p.pl,pis:p.pis,apag:p.apag,noche:p.noche,listo:p.pl===3&&p.leT>=FPZ.lee.espera,votos:[...p.votos],votoT:Math.ceil(p.votoT)});
// se puede hacer con la torre ganada, el agua de vuelta y «La línea» hecha. El que ya había encontrado el rastro, sigue
const filAbre=(p,t,e,l)=>{p.abierta=TUNEL.on&&(p.fase>0||p.vista||p.pl>0||p.ensayo||t.fase===2&&t.vencido&&e.fase===3&&(!LIN_ON||l.fase===LIN_F.hecha));};
// la reja del túnel. Es la misma caja para todas las salas
function filReja(p){const b=TUNEL.reja;if(b){b.y0=p.fase===FIL_F.hecha?-60:0;b.y1=b.y0+CN_.via.alto;}}

/* ---- lugares ---- */
const FIL_RASTRO=(()=>{const L=[];for(let u=FIL_.desde;u<INT_TOTAL-30;u+=FIL_.cada){const q=introEn(u);L.push([q.x,q.z]);}return[...L,...FIL_.calle];})();
const filBoca=()=>{const [x,z]=msMundo(MSU.R[0],-4,2.7);return{x,z};};
let _filSale=null;const filSale=()=>_filSale||(_filSale=[...FIL_.salida.map(q=>msMer(...q)),msMundo(MSU.R[0],14,2.7),msMundo(MSU.R[0],2,2.7)]); // del rincón a la calle
const filDentro=s=>{const Z=CONFIG.mercadoSub.zona;return!s.pm&&s.y<-1.2&&s.x>Z.x0&&s.x<Z.x1&&s.z>Z.z0&&s.z<Z.z1;};
const filVivo=j=>j.st.hp>0&&!j.st.inmovil,filVa=s=>Math.hypot(s.vx,s.vz);
const filJunto=(p,j,r=FIL_.calma.r)=>{const e=p.el;return!!e&&filVivo(j)&&Math.hypot(j.st.x-e.x,j.st.z-e.z)<=r&&Math.abs(j.st.y-e.y)<2;};

/* ---- lo que hace cada uno ---- */
function filUsar(p,j,que,dato){
  if(!filVivo(j))return null;
  if(que==="pisa"||que==="prende"||que==="lista")return fpzUsar(p,j,que,dato);
  if(que==="voto"){
    if(p.fase!==FIL_F.decide||!FIL_LADOS.includes(dato)||p.votos.get(j.id)===dato||!filJunto(p,j,FIL_.calma.r+MIS_.cerca))return null;
    const primero=!p.votos.size;if(primero)p.votoT=FIL_.voto;
    p.votos.set(j.id,dato);return{t:"voto",j,id:dato,primero};
  }
  const R=CONFIG.ruben;
  if(que!=="ruben"||p.fase!==FIL_F.vuelve||!FIL_DICE.includes(dato)||!enMetro(j)||Math.hypot(j.st.x-R.x,j.st.z-R.z)>R.r+MIS_.cerca||Math.abs(j.st.y-R.y)>2.6)return null;
  p.dijo=dato;p.fase=FIL_F.hecha;return{t:"dice",j,id:dato};
}

/* ---- la gente de abajo ---- */
function filLimpia(p){for(const e of [p.el,...p.malos])if(e&&enemies.includes(e))removeEnemy(e);p.el=null;p.malos=[];Object.assign(p,{calma:0,hay:false,traba:false,acc:"ronda",furia:0,susto:0,nOla:0,i:0,dir:1});}
function filNace(p,[k,a,b],lvl){const [x,z]=msMer(a,b),e=spawnZombieAt(k,x,z,{lvl,forzar:true,y:MSU.F});e.leash=70;p.malos.push(e);return e;}
function filPuebla(p,js){
  const [x,z]=filSale()[0],lvl=conNivel(js);
  p.el=spawnZombieAt("elisa",x,z,{lvl,forzar:true,y:MSU.F});p.i=1;p.dir=1;p.acc=p.fase===FIL_F.decide?"quieta":"ronda";
  if(p.fase===FIL_F.abajo)for(const q of FIL_.malos)filNace(p,q,lvl);
}
// en grupo: llegan por el fondo hacia donde está ella
function filLlegan(p,n,js){
  const L=FIL_.llegan.filter(([,a,b])=>{const [x,z]=msMer(a,b);return distJugadores(x,z)>FIL_.lejos;});
  for(let i=0;i<n&&L.length;i++){const q=L[i%L.length],e=filNace(p,[q[0],q[1]+(i/L.length|0)*1.6,q[2]],conNivel(js));e.prov=e.alert=14;e.lastX=p.el.x;e.lastZ=p.el.z;}
  return L.length;
}
function filDecide(p,id,ev){p.destino=id;p.fase=FIL_F.vuelve;p.votos.clear();p.votoT=0;p.hay=p.traba=p.brusco=false;if(p.el){p.acc=id==="ir"?"va":"parar";p.el.eli.t=0;}ev.push({t:"destino",id});}
function filFuria(p,j){if(p.fase!==FIL_F.abajo)return;p.tras=j||p.tras;p.furia=FIL_.furia.dura;p.calma=Math.min(p.calma,0.2);if(!["aviso","defiende","zarpa"].includes(p.acc)&&p.el){p.acc="aviso";p.el.eli.t=0;}}

/* ---- un paso ---- devuelve lo que pasó */
function filPaso(p,dt,js){
  const F=FIL_F,ev=[];if(!p.abierta)return ev;
  if(p.fase===F.rastro&&!p.vista&&js.some(j=>!enMetro(j)&&Math.abs(j.st.y)<3&&FIL_RASTRO.some(q=>Math.hypot(q[0]-j.st.x,q[1]-j.st.z)<FIL_.pisa))){p.vista=true;ev.push({t:"rastro"});}
  fpzPaso(p,dt,js,ev);
  if(p.fase===F.hecha&&!p.el&&!p.malos.length)return ev;
  const D=js.filter(j=>filDentro(j.st)),V=D.filter(filVivo);
  p.solo=D.length?0:p.solo+dt;p.malos=conVivos(p.malos);
  if(p.muerta){p.muerta=false;p.el=null;p.vista=true;ev.push({t:"muere"});filDecide(p,"parar",ev);}
  if(p.el&&!enemies.includes(p.el))p.el=null;
  if(p.solo>FIL_.abandona){if(p.el||p.malos.length)filLimpia(p);if(p.fase===F.abajo)p.fase=F.rastro;return ev;}
  if(D.length&&!p.el&&p.fase<=F.decide&&p.pl===FIL_P.pasa){
    if(p.fase===F.rastro){p.fase=F.abajo;p.vista=true;ev.push({t:"baja"});}
    for(const e of p.malos)removeEnemy(e);p.malos=[];p.calma=0;p.nOla=0;filPuebla(p,js);
  }
  // cómo pisan, y cuánto ven las de abajo
  const P_=FIL_.pasos,M=FIL_.miope;
  if((p.paso-=dt)<=0){p.paso=P_.cada;for(const j of V){const v=filVa(j.st),r=v>P_.corre[0]?P_.corre[1]:v>P_.trota[0]?P_.trota[1]:0;if(r)emitNoise(j.st.x,j.st.z,r,"world");}}
  for(const e of p.malos){let m=1e9,q=null;for(const j of V){const d=Math.hypot(j.st.x-e.x,j.st.z-e.z);if(d<m){m=d;q=j.st;}}e.corta=e.prov>0?M.caza:!q?M.trote:q.sigilo?M.agachado:filVa(q)<P_.trota[0]?M.camina:M.trote;}
  if(!p.el)return ev;
  if(p.fase===F.abajo)filCalma(p,dt,js,V,ev);
  else if(p.fase===F.decide){
    for(const id of [...p.votos.keys()])if(!js.some(j=>j.id===id))p.votos.delete(id);
    const g=p.votos.size?votoGana(p.votos,js,(p.votoT-=dt)<=0,FIL_LADOS):"";if(g)filDecide(p,g,ev);
  }
  return ev;
}
function filCalma(p,dt,js,V,ev){
  const C=FIL_.calma,S=FIL_.susto,e=p.el;
  p.susto=Math.max(0,p.susto-dt/S.olvida);
  p.sordaT=(p.sordaT||0)-dt;
  for(const n of NOISES)if(n.type==="shot"&&!n.fil){ // cada tiro se cuenta una vez, y una ráfaga corta como uno
    n.fil=true;if(p.sordaT>0||Math.hypot(n.x-e.x,n.z-e.z)>n.r*S.oye)continue;
    p.sordaT=S.rafaga;p.calma=Math.max(0,p.calma-S.baja);if((p.susto+=1)>S.tope-0.6){p.susto=0;filFuria(p,null);}else ev.push({t:"susto"});
  }
  // no se sostiene nada: basta estar cerca, quieto o a paso lento, y acercarse a medida que ella se deja. Más rápido que eso, se echa atrás
  let d=99;for(const j of V)if(filJunto(p,j,C.r)&&filVa(j.st)<=C.quieto)d=Math.min(d,Math.hypot(j.st.x-e.x,j.st.z-e.z));
  const brava=p.furia>0,L=C.r-C.toca;p.hay=!brava&&d<99;
  p.traba=p.hay&&p.malos.some(m=>(m.prov>0||m.alert>0)&&Math.hypot(m.x-e.x,m.z-e.z)<C.traba&&Math.abs(m.y-e.y)<2);
  if(brava){p.brusco=false;return;}
  const antes=p.brusco;p.brusco=p.hay&&d<C.toca+L*(1-p.calma)-C.margen;
  if(p.brusco){p.calma=Math.max(0,p.calma-dt/C.seg);if(!antes&&!(p.brT>0)){p.brT=6;ev.push({t:"brusco"});}}
  else if(p.hay){if(!p.traba&&p.calma<(d<=C.toca+0.35?1:clamp(1-(d-C.toca)/L+C.deja,0,0.97)))p.calma+=dt/C.seg;}
  else p.calma=Math.max(0,p.calma-dt/C.seg*C.baja);
  p.brT-=dt;
  if(V.some(j=>filVa(j.st)>C.corre&&filJunto(p,j,6)))p.calma=Math.max(0,p.calma-dt*C.asusta);
  const o=FIL_.olas[p.nOla];
  if(o&&V.length>1&&p.calma>o[0]){p.nOla++;if(filLlegan(p,o[1],js))ev.push({t:"llegan"});}
  if(p.calma>=1){p.calma=1;p.fase=FIL_F.decide;p.hay=false;p.acc="quieta";e.eli.t=0;ev.push({t:"llave"});}
}

/* ---- Elisa ---- se mueve y pega con lo de las Pesadillas (pesadillas.js), pero no caza: solo hace lo que dice p.acc.
   Lleva su estado en e.eli y lo presta como e.pes mientras piensa: con e.pes puesto la dibujarían y la harían sangrar como a las demás */
Object.defineProperty(PES_T,"elisa",{value:{...FIL_.elisa,r:0.38,h:1.75,blanco:0.45,kb:0.3,debil:1.5,ver:20}}); // sin salir al recorrer la tabla: no se carga ni se dibuja como las demás
const filMas=(e,r)=>{let q=null,m=r;for(const j of players){if(!filDentro(j.st)||!filVivo(j))continue;const d=pesD(j.st,e);if(d<m){m=d;q=j;}}return q;};
const filEn=(p,e,acc)=>{p.acc=acc;e.eli.t=0;return 0;},filHacia=(e,q)=>q?Math.atan2(q.st.z-e.z,q.st.x-e.x):null;
const FIL_HACE={
  ronda(p,e,a,dt,C){
    if(filMas(e,FIL_.mira))return filEn(p,e,"mira");
    const [x,z]=filSale()[p.i];if(Math.hypot(x-e.x,z-e.z)<0.6)return filEn(p,e,"prende");
    if(a.t>40){p.i=0;p.dir=1;a.t=0;}
    return pesCamina(e,x,z,C.anda,dt);
  },
  prende(p,e,a,dt,C){if(a.t>C.prende){if(p.i+p.dir<0||p.i+p.dir>=FIL_.ronda)p.dir*=-1;p.i+=p.dir;filEn(p,e,"ronda");}return pesQuieta(e,dt);},
  mira(p,e,a,dt){const q=filMas(e,FIL_.mira+2);if(q)a.sin=0;else if((a.sin=(a.sin||0)+dt)>2){a.sin=0;return filEn(p,e,"ronda");}return pesQuieta(e,dt,filHacia(e,q));},
  aviso(p,e,a,dt){if(a.t>FIL_.furia.aviso)filEn(p,e,"defiende");return pesQuieta(e,dt,filHacia(e,filMas(e,30)));},
  defiende(p,e,a,dt,C){
    if((p.furia-=dt)<=0){p.furia=0;p.susto=0;p.tras=null;return filEn(p,e,"ronda");}
    const T=p.tras,q=T&&!T.npc&&players.includes(T)&&filVivo(T)&&filDentro(T.st)&&pesD(T.st,e)<14?T:filMas(e,25);if(!q)return pesQuieta(e,dt);
    if(pesD(q.st,e)<C.llega){if(e.cool<=0)filEn(p,e,"zarpa");return pesQuieta(e,dt,filHacia(e,q));}
    return pesCamina(e,q.st.x,q.st.z,C.vel,dt);
  },
  zarpa(p,e,a,dt,C){p.furia-=dt;const q=filMas(e,C.llega+0.5);if(a.t>C.zarpa){if(q)pesPega(e,q,C.dano,4);e.cool=C.pausa;filEn(p,e,"defiende");}return pesQuieta(e,dt,filHacia(e,q));},
  quieta:(p,e,a,dt)=>pesQuieta(e,dt,filHacia(e,filMas(e,12))),
  parar(p,e,a,dt){if(a.t>FIL_.para){p.el=null;e.hp=0;killEnemy(e,{npc:true});return 0;}return pesQuieta(e,dt);}, // se arrodilla y ahí se queda. No la mató nadie en particular
  va(p,e,a,dt,C){
    const L=filSale();if(a.t<=dt*1.5||a.va===undefined){a.va=0;let m=1e9;L.forEach(([x,z],i)=>{const d=Math.hypot(x-e.x,z-e.z);if(d<m){m=d;a.va=i;}});}
    const [x,z]=L[a.va];if(Math.hypot(x-e.x,z-e.z)<0.8&&++a.va>=L.length||a.t>140){p.el=null;removeEnemy(e);return 0;}
    return pesCamina(e,x,z,C.anda*1.6,dt);
  }
};
function filPiensa(e,dt){
  const p=MISR.filtro,a=e.pes=e.eli;a.t+=dt;e.flash-=dt;e.cool-=dt;e.prov=e.alert=0;if(e.stun>0)e.stun-=dt;
  const v=(p&&p.el===e&&!(e.stun>0)?FIL_HACE[p.acc](p,e,a,dt,PES_T.elisa):pesQuieta(e,dt))||0;e.pes=null;
  if(!enemies.includes(e))return;
  e.state=v>0.1?"chase":"wander";e.g.position.set(e.x,e.y+(e.air||0),e.z);zAnimate(e,dt,v);if(!SIN_DIBUJO)dibujarEnemigo(e);
}
function filPrepara(e){
  const C=PES_T.elisa;Object.assign(e,{jx:"elisa",r:C.r,h:C.h,blanco:C.blanco,kbRes:C.kb,vision:C.ver,announced:true,prisa:1});e.hp=e.max=Math.round(e.max*C.vida);
  e.eli={k:"elisa",acc:"anda",antes:"anda",t:0,n:1,pausa:0,v:0,ang:0,dir:0,lado:1,rodea:0,traba:0,parte:"cuerpo",x:[0,0],ya:null};
}
// ya entregó la llave: nadie decide por los demás disparándole
const filFuera=()=>!!MISR.filtro&&MISR.filtro.fase!==FIL_F.abajo;
JEFX.elisa={comun:true,sinPremio:true,prepara:filPrepara,piensa:filPiensa,golpe:(e,dmg,kb,zona,j)=>{const p=MISR.filtro;if(!p||p.el!==e||filFuera())return 0;filFuria(p,j);return zona?dmg*PES_T.elisa.debil:dmg;},
  muere(e){const p=MISR.filtro;if(p&&p.el===e&&p.fase===FIL_F.abajo)p.muerta=true;},apunta:()=>0,parte:()=>"cuerpo",oculto:filFuera,pruebaEn:null,
  modelo(){const g=new THREE.Group();g.rotation.order="YXZ";return{g,v:"elisa",jx:"elisa",atk:0,J:{},legs:[],arms:[]};},anima(){},impacto:()=>"hit",cae(){},caidos(){},borra(){},probar(){}}; // lo de dibujo, en filtro-vista.js

/* ---- para probarla sin jugar lo anterior ---- ?mision=elisa… (CON_PRUEBA, conductor.js) */
{
  const base={fase:7,trato:"cambio"},seca={fase:3,destino:"refugio"},rincon=()=>{const [x,z]=msMer(67.5,3.4);return[x,MSU.F+0.05,z,-Math.PI/2];};
  Object.assign(CON_PRUEBA,{
    elisa:[base,()=>{const q=filBoca();return[q.x,0.2,q.z,-Math.PI/2-0.46];},seca,{vista:true,pl:4}],"elisa-rastro":[base,()=>{return[50,0.2,-88,0];},seca,{pl:1}],
    "elisa-calma":[base,rincon,seca,{vista:true,pl:4}],"elisa-voto":[base,rincon,seca,{fase:2}],"elisa-ruben":[base,()=>[CONFIG.ruben.x,CONFIG.ruben.y+0.05,CONFIG.ruben.z+1.8,0],seca,{fase:3,destino:"ir"}]});
  CON_PRUEBAS.splice(0,CON_PRUEBAS.length,...Object.keys(CON_PRUEBA));
}
// cómo parte esta misión en los atajos; null en los que no la tocan
const conPruebaFiltro=que=>CON_PRUEBA[que]?.[3]?nuevoFiltro(CON_PRUEBA[que][3]):null;
