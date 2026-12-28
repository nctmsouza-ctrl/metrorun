/* Metrorunners · js/juego/recibe-pm01.js — la llegada a PM-01 después de «El filtro», en pantalla (las reglas, en introLlegaPaso de intro.js; dónde está cada uno, CONFIG.intro.llega):
     1 cuelga  la gente te espera frente al tablero. Rubén y Eladio hablan, algo golpea la compuerta, y tú cuelgas las credenciales de los cinco: cada una es de alguien que la llora
     2 turno   la rueda del ventilador, que a esa hora era de Elisa: manteniendo E, mientras Isidora cuenta cómo respira su papá
     3 traje   se busca en el vestidor; ninguno es nuevo
     4 hecha   salen todos a verte, y recién ahí Rubén habla de Catalina y se abre la compuerta
   Quien ya lo jugó en este navegador puede saltarlo en la compuerta (entre varios, cuando todos lo piden). Lo que dice Rubén está grabado; lo demás es escrito.
   Solo navegador. Script clásico: va después de vecinos-vista.js y antes de charlas.js. */
"use strict";
// g: la repisa con lo suyo · cola: lo que falta decir, [s de pausa, quién, qué] o [s, función] · lleg y cred: lo último que se vio · cuelga: la credencial que va en el aire · adios: todavía le están hablando con el traje puesto
const RCB={g:null,cola:[],pausa:0,lleg:-1,cred:0,gira:0,rueda:0,vel:0,cuelga:null,adios:false,sonia:false,velas:false,K:null};
const INT_ORDEN=["ingeniero","medica","grafitera","cantante","atleta"],REC_CLAVE="cv_llegada";
const recAhi=()=>INT.p.lleg>0&&INT.p.lleg<INT_LL.hecha;       // la compuerta espera
const introLlegando=()=>recAhi()||RCB.adios;                   // y nadie más se pone a conversar
const recVarios=()=>enRed&&red.jugadores.length>1;
const recVisto=()=>{try{return localStorage.getItem(REC_CLAVE)==="1";}catch(e){return false;}};
const REC_N={eladio:"ELADIO FUENZALIDA",norma:"NORMA HUERTA",sonia:"SONIA LLANQUILEO",moises:"MOISÉS ARAVENA",isidora:"ISIDORA ARAVENA",amaro:"AMARO FUENZALIDA",renata:"RENATA IBARRA",herminia:"HERMINIA CATRIL",cristian:"CRISTIÁN SANDOVAL",ruben:"RUBÉN"};
const REC_CUENTA=["Cero","Uno","Dos","Tres","Cuatro","Cinco","Seis"];
// lo que se dice al colgar cada una
const REC_DE={
  ingeniero:()=>recDice("norma","Manuel. Mi hermano chico. ... El compresor lo dejó andando él. Que nadie lo apague."),
  medica:()=>recDice("herminia","Marín me traía el agua y nunca me dio la espalda. Siempre salía al último, por si alguien se quedaba."),
  grafitera:()=>recDice("amaro","Él pintó la flecha del portón. Yo le sujeté el tarro."),
  cantante:()=>recSonia("Mi hijo cantaba cuando venía de vuelta. Yo ponía la mano en la radio para saber."),
  atleta:()=>recRenata()
};
// de quién era cada traje, en la ventana del vestidor (vocacion-ruben.js)
const REC_TRAJE={ingeniero:"Era de Manuel Molina.",medica:"Era de Rubén Marín.",grafitera:"Era de Ariel Villanueva.",cantante:"Era de Giuliano Donoso.",atleta:"Era de Elisa Catalán."};

/* ---- decir ---- */
function recDice(id,t){introRadio(t,id==="ruben"?"#ffcf8a":CHA_COL,REC_N[id]);}
function recGuion(L){RCB.cola=L.slice();RCB.pausa=0;}
// algo que alguien te dice de frente, en la ventana de conversar. op: respuestas. false: está muy lejos o no puede
function recCharla(id,L,op=[]){
  const o=VECV.o[id];if(!chaPuede(o)||chaCerca(o)>CHA_.lejos||CHA.d)return false;
  if(RADIO.va)radioAbrir(null);CHA.d={id,o,L,i:0,op,tema:null,k:null,t:0,fin:false,guion:true};o.cha=true;o.tm=0;if(id!=="sonia")chaDice();else chaPagina("");return true;
}
function recSonia(t){if(!recCharla("sonia",[t]))introRadio(t,CHA_COL,REC_N.sonia+" · EN SU LIBRETA");}
// quiere saberlo de quien estuvo ahí. Lo que le contestes se lo guarda (config-charlas-2.js: elisac y elisaq)
function recRenata(){
  const q="¿Elisa corrió, o se quedó?";
  if(!recCharla("renata",[q],[["Se quedó. Para que yo alcanzara.","Ya. ... Gracias por no arreglármelo.","renata.quedo"],["Alcanzó a correr.","...Bueno.","renata.corrio"]]))recDice("renata",q);
}
const recTuro=()=>recGuion([
  [1.2,"eladio","Cinco. ... Ya. Ahora sí los conté."],
  [1.6,"cristian","A esta hora Elisa le daba a la rueda del ventilador. Todos los días, sin que nadie se lo pidiera."],
  [0.5,"cristian","Hoy nadie le ha dado. "+(recVarios()?"Vayan ustedes":"Anda tú")+". Yo no la puedo tocar."],
  [0.3,()=>toast("LA RUEDA DEL VENTILADOR ESTÁ AL OTRO LADO DE LOS TORNIQUETES","#e8d9b0",true)]]);
const recTraje=()=>recGuion([
  [0.6,"isidora","Veintiuno. Con veintiuno se duerme."],
  [0.9,"moises","Gracias. ... Es raro que no sea ella."],
  [1.4,"norma","La comida está servida. Puse cinco tazones de más. Que nadie los saque todavía."],
  [1.8,()=>{RUBEN_RADIO.dichas.add("oficio_aqui");recDice("ruben",RUBEN_GUION.oficio_aqui.txt);}],
  [0.4,()=>toast("EL VESTIDOR ESTÁ DETRÁS DEL VENTILADOR","#e8d9b0",true)]]);
const recAdios=()=>recGuion([
  [1.6,"eladio","Ese paso es nuevo. ... Camine otro poco, para aprendérmelo."],
  [0.9,"ruben",INT_DESPIDE[0]()],
  [0.9,"cristian",recVarios()?"Antes salíamos siete. Hay que contar de nuevo.":"Antes salíamos siete. Quedan dos."],
  [0.8,"amaro","Caiga con la punta. Así no suena."],
  [1.0,"ruben",INT_DESPIDE[1]()],
  [0.2,()=>{RCB.adios=false;}]]);
function recHabla(dt){
  if(!RCB.cola.length||RADIO.va||CHA.d||paused)return;if((RCB.pausa+=dt)<RCB.cola[0][0])return;
  const [,q,t]=RCB.cola.shift();RCB.pausa=0;if(typeof q==="function")q();else if(q==="ruben"||VECV.o[q]?.K.player.visible)recDice(q,t);
}
// los que vienen detrás llegan hasta la compuerta: tres golpes, y se van
function recPortazo(k){
  const p=ESC_PUERTA;audEn(p,60,v=>{sfx("plaf",{v:0.7*v});tone(62,26,0.7,"sine",0.7*v*k);tone(140,44,0.14,"triangle",0.32*v*k);_noiseBurst(0.4,420,"lowpass",1,0.22*v*k,120);});
  st.shake=Math.max(st.shake||0,0.22*k*clamp(1.3-Math.hypot(st.x-p.x,st.z-p.z)/26,0.15,1));
}
const ESC_PUERTA={x:61.8,y:-5.6,z:-77.2};

/* ---- la repisa bajo el tablero ---- las dejan ahí al salir; quien vuelve saca la suya */
const REC_PX=1.66/1024,recGancho=i=>{const v=INT_ORDEN[i],n=introCaidos().findIndex(q=>q[0]===v);return[(40+n*159+72-512)*REC_PX,1.36+(300-(112+(n%2)*14)+26)*REC_PX,0.028,-(n%3-1)*0.035];};
function recArma(){
  if(RCB.g)return RCB.g;const T=introTablero(),[W,H,D,Z]=INT_.llega.repisa,g=RCB.g=new THREE.Group(),M=new THREE.MeshStandardMaterial({color:0x4d3a27,roughness:0.9}),K=new THREE.MeshStandardMaterial({color:0x8a2b22,roughness:0.9}),caja=(w,h,d,x,y,z)=>{const o=new THREE.Mesh(cajaBisel(w,h,d),M);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o;};
  const L=new THREE.Group();L.add(caja(W,0.028,D,0,H,Z),caja(W,0.03,0.02,0,H+0.33,0.055));for(const s of[-1,1])L.add(caja(0.03,H,D*0.8,s*(W/2-0.06),H/2,Z));juntarGrupo(L);g.add(L);
  g.velas=[];g.cred=INT_ORDEN.map((v,i)=>{
    const c=document.createElement("canvas"),C=c.getContext("2d");c.width=140;c.height=300;C.translate(70,0);const x=new THREE.CanvasTexture(c);x.anisotropy=8;x.colorSpace=INT.g.tabTex.colorSpace;
    const pinta=()=>{introCredPinta(C,v);x.needsUpdate=true;};pinta();const im=INT.g["ret_"+v];if(im&&!im.complete)im.addEventListener("load",pinta);
    // el mismo material del tablero, sin transparencias: no agrega un programa a la tarjeta. El cordón va aparte
    const m=new THREE.Mesh(new THREE.PlaneGeometry(140*REC_PX,300*REC_PX).translate(0,-176*REC_PX,0),new THREE.MeshStandardMaterial({map:x,roughness:0.9,emissive:0xffffff,emissiveMap:x,emissiveIntensity:0.18}));m.castShadow=true;g.add(m);
    for(const s of[-1,1]){const h=new THREE.Mesh(new THREE.BoxGeometry(5*REC_PX,31*REC_PX,0.003),K);h.position.set(s*8*REC_PX,-13*REC_PX,0);h.rotation.z=s*0.55;m.add(h);}
    const w=aniVela(0.07+0.012*((i*7)%4),i+3);w.position.set(recGancho(i)[0]+0.1,H+0.014,Z+D*0.3);g.add(w);g.velas.push(w);return m;});
  g.position.copy(T.position);g.rotation.y=T.rotation.y;escenas.metroScene.add(g);return g;
}
// la credencial i a medio camino: u 0, apoyada en la repisa; 1, en su gancho
function recPon(i,u){
  const m=RCB.g.cred[i],[x,y,z,r]=recGancho(i),[,H,,Z]=INT_.llega.repisa,y0=H+0.014+300*REC_PX*0.972;
  m.position.set(x,lerp(y0,y,u),lerp(0.078,z,u)+0.1*Math.sin(Math.PI*u));m.rotation.set(lerp(-0.23,0,u),0,lerp(0.02*(i%3-1),r,u)+0.05*Math.sin(Math.PI*u));
  if(u<=0)m.position.z=0.078;return m;
}
function recCuelga(){ // E en el tablero
  if(!recPuedeColgar())return;if(enRed)misionPide("intro","cuelga");else introUsar(INT.p,players[0],"cuelga",undefined,players);
}
const recPuedeColgar=()=>INT.p.lleg===INT_LL.cuelga&&INT.p.cred<5&&!RCB.cuelga&&!CHA.d&&(enRed?!INT.p.habla:INT.p.lt>=INT_.llega.habla)&&(!RADIO.va||RADIO.t*CONFIG.radio.letras>=RADIO.va.texto.length)&&!RCB.cola.length;
// alguien colgó la que sigue: la mano la toma de la repisa y la lleva al gancho
function recVaCredencial(i){
  INT.lleg=INT_LLEGA_FIN;const g=recArma(),K=!enRed||INT.p.quien===red.id?CUERPO:otros.get(INT.p.quien)?.K,V=TOC_.va+0.02,m=recPon(i,0),P=new THREE.Vector3(),N=new THREE.Vector3(),X=new THREE.Vector3();
  const c=RCB.cuelga={i,t:0,V,dura:V+1.9,m};
  if(K){const T=tocaPide(K,T=>{
    recPon(i,c.u||0);m.updateWorldMatrix(true,false);N.set(0,0,1).transformDirection(m.matrixWorld);X.set(1,0,0).transformDirection(m.matrixWorld);m.localToWorld(P.set(-0.1,-0.27,0.004)); // del canto izquierdo, a media altura: hasta el gancho no llega el brazo
    T.d.set(0,0.42,0).addScaledVector(X,0.72).addScaledVector(N,-0.55).normalize();T.n.copy(N).addScaledVector(T.d,-N.dot(T.d)).normalize();T.p.copy(P).addScaledVector(T.d,-0.03).addScaledVector(T.n,0.012);
  },{tipo:"palma",queda:2.05});if(T)T.dedos="pinza";}
}
function recCredenciales(dt){
  const g=RCB.g,c=RCB.cuelga;
  if(c){c.t+=dt;c.u=suave(clamp((c.t-c.V)/(c.dura-c.V-0.1),0,1));recPon(c.i,c.u);
    if(c.t>=c.dura&&!c.sono){c.sono=true;sfxEn("recoge",{x:g.position.x,y:g.position.y+1.6,z:g.position.z},20,0.6);}
    if(c.t>=c.dura+0.35){RCB.cuelga=null;INT.g.tabPinta();c.m.visible=false;REC_DE[INT_ORDEN[c.i]]();if(c.i===4)RCB.tras=recTuro;}
  }
}
const recColgada=v=>{const p=INT.p,i=INT_ORDEN.indexOf(v);return !p.lleg||p.lleg>1||i<p.cred&&!(RCB.cuelga&&RCB.cuelga.i===i)||!recAhi();}; // lo pregunta el tablero al pintarse

/* ---- la rueda del ventilador ---- */
let recUsa=null;
const recGira=()=>INT.p.lleg===INT_LL.turno&&useCur===recUsa&&!paused&&!st.inmovil&&!!(keys.KeyE||gpPrev[12]);
function recManilla(T){
  const R=VOB.rueda;R.updateMatrixWorld(true);R.localToWorld(T.p.set(0.24,0,0.17));T.d.set(0.93,-0.28,-0.2).normalize();T.n.set(0.26,0.95,0.1).addScaledVector(T.d,-(T.d.x*0.26+T.d.y*0.95+T.d.z*0.1)).normalize();T.p.addScaledVector(T.n,0.012);
}
function recRueda(dt){
  const p=INT.p,yo=recGira();if(!VOB.rueda||p.lleg!==INT_LL.turno&&RCB.vel<0.01){RCB.vel=0;return;}
  if(p.gira!==RCB.gira){const a=RCB.gira;RCB.gira=p.gira;RCB.rueda=0.9;
    if(p.lleg===INT_LL.turno)for(const [k,q,t] of[[0.05,"isidora","Mi papá va en treinta y uno."],[0.36,"isidora","Veintisiete. ... Más parejo, por favor."],[0.68,"isidora","Veinticuatro. Así. Así le daba ella."]])if(a<k&&p.gira>=k&&!CHA.d){RCB.cola.length=0;recDice(q,t);}}
  RCB.rueda-=dt;const va=yo||RCB.rueda>0;RCB.vel+=((va?1:0)-RCB.vel)*(1-Math.exp(-dt*(va?1.6:1.1)));VOB.rueda.rotation.z+=dt*2.3*RCB.vel;
  if(yo){if(!CUERPO.toca)tocaPide(CUERPO,recManilla,{tipo:"manilla",queda:0.2,sigue:recGira});
    if((RCB.pide=(RCB.pide||0)+dt)>0.5){RCB.pide=0;if(enRed)misionPide("intro","gira");else introUsar(p,players[0],"gira",undefined,players);}}
  else{RCB.pide=0.3;if(RCB.rueda>0){const o=_tocaQuien(VEV_.rueda[0],VEV_.rueda[2]+0.7,1.6);if(o&&!o.K.toca)tocaPide(o.K,recManilla,{tipo:"manilla",queda:0.2,sigue:()=>RCB.rueda>0});}}
}
const recFuerza=()=>RCB.vel; // cuánto mueve el aire (vecinosMueve)

/* ---- la compuerta ---- */
function recPuerta(){
  if(!recVisto()&&!INT.p.votan){toast(INT.p.lleg===INT_LL.traje?"SIN TRAJE NO · ESTÁ EN EL VESTIDOR":INT.p.lleg===INT_LL.turno?"TODAVÍA NO · FALTA DARLE AIRE A LA BASE":"TODAVÍA NO · TE ESPERAN EN EL TABLERO","#e8d9b0",true);return;}
  if(enRed)misionPide("intro","sigue");else introUsar(INT.p,players[0],"sigue",undefined,players);
  if(recVarios())toast("SE SALTA CUANDO TODOS LO PIDAN","#ffe2a8",true);
}
function recInstala(){
  const A=escenas.get("metro-pm01").interactables,T=INT_.tablero,s=Math.sin(T.giro),c=Math.cos(T.giro);
  A.push({get x(){return T.x+recGancho(Math.min(INT.p.cred,4))[0]*c+0.45*s;},get z(){return T.z-recGancho(Math.min(INT.p.cred,4))[0]*s+0.45*c;},y:T.y+0.3,r:1.15,height:2.5,propia:true,mudo:true,mano:false,mision:true,
    get txt(){const q=introCaidos().find(q=>q[0]===INT_ORDEN[Math.min(INT.p.cred,4)]);return"COLGAR LA CREDENCIAL DE "+q[1];},si:recPuedeColgar,fn:recCuelga});
  recUsa={x:VEV_.rueda[0]-0.05,y:VEV_.piso+0.3,z:VEV_.rueda[2]+0.55,r:1.35,height:2.5,propia:true,mudo:true,mano:false,mision:true,txt:"MANTENER · DARLE A LA RUEDA",si:()=>INT.p.lleg===INT_LL.turno,fn(){}};A.push(recUsa);
  const q=A.find(o=>o.id==="salir");if(!q)return;
  const fn=q.fn,tx=Object.getOwnPropertyDescriptor(q,"txt"),txt=tx.get||(()=>tx.value);
  Object.defineProperty(q,"txt",{get:()=>recAhi()?recVisto()||INT.p.votan?"COMPUERTA · Saltar la llegada":"COMPUERTA · Todavía no":txt(),configurable:true});
  Object.defineProperty(q,"propia",{get:()=>recAhi()});Object.defineProperty(q,"pm",{get:()=>recAhi()?undefined:1});q.fn=()=>recAhi()?recPuerta():fn();
}
// se guarda en qué va: si se cierra la página a medias, sigue ahí
function recGuarda(){if(!introNoGuarda()&&!redAjena()&&!red.duelo)GS.save({...(GS.load()||{}),intro:{unico:INT.p.unico,lleg:INT.p.lleg,cred:INT.p.cred,gira:INT.p.gira}});}

/* ---- un cuadro ---- (updIntro, solo dentro de la base) */
function updRecibe(dt){
  const p=INT.p;if(!p.unico||red.duelo)return;
  const g=recArma(),cerca=Math.hypot(camera.position.x-g.position.x,camera.position.z-g.position.z)<24;g.visible=cerca;
  if(p.lleg!==RCB.lleg){
    const de=RCB.lleg;RCB.lleg=p.lleg;
    if(de<0||p.lleg<de){RCB.cred=p.cred;RCB.gira=p.gira;RCB.cola=[];RCB.cuelga=RCB.tras=null;RCB.adios=RCB.sonia=false;RCB.velas=recAhi();g.cred.forEach((m,i)=>{m.visible=!recColgada(INT_ORDEN[i]);if(m.visible)recPon(i,0);});INT.g.tabPinta();
      if(p.lleg===INT_LL.turno)recTuro();else if(p.lleg===INT_LL.traje)recTraje();} // siguió una partida que quedó a medias
    else{
      if(p.lleg===INT_LL.traje)recTraje();
      if(p.lleg===INT_LL.hecha){
        try{localStorage.setItem(REC_CLAVE,"1");}catch(e){}
        if(p.salto){RCB.cola=[];RCB.tras=null;INT.lleg=INT_LLEGA_FIN;g.cred.forEach(m=>{m.visible=false;});if(RADIO.va)radioAbrir(RADIO.cola.shift()||null);INT.g.tabPinta();}
        else{RCB.adios=true;recAdios();}
      }
    }
    recGuarda();
  }
  if(p.cred>RCB.cred&&!RCB.cuelga){RCB.cred++;recVaCredencial(RCB.cred-1);recGuarda();}
  recCredenciales(dt);recRueda(dt);
  if(RCB.tras&&!RCB.cuelga&&!CHA.d&&!RADIO.va){const f=RCB.tras;RCB.tras=null;f();}
  if(p.lleg===INT_LL.traje&&!RCB.sonia&&!CHA.d&&!RADIO.va&&!RCB.cola.length&&VECV.o.sonia&&chaCerca(VECV.o.sonia)<2.6)RCB.sonia=recCharla("sonia",["Los lavé y les apreté las costuras. Ninguno es nuevo. Elija el que le pese menos."]);
  recHabla(dt);
  if(cerca)g.velas.forEach(v=>{const {f,l,fase}=v.userData,t=performance.now()/1000;f.visible=l.visible=RCB.velas;if(!RCB.velas)return;const q=0.86+0.09*Math.sin(t*7.3+fase)+0.05*Math.sin(t*17.1+fase*2);f.scale.set(1,q,1);l.material.opacity=0.6*q;});
}
// salió: lo que quedaba por decir se pierde, y las velas ya se apagaron cuando vuelva
function recFuera(){RCB.cola=[];RCB.tras=RCB.cuelga=null;RCB.adios=false;if(!recAhi())RCB.velas=false;}
