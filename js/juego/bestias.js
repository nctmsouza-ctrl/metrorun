/* Metrorunners · js/juego/bestias.js — La Prometida y El Portón en el juego: viven en el Templo, siempre. No salen de ahí ni aparecen por horario.
     ronda    ella da vueltas al Templo por un anillo (BES_RONDA); para, mira, hace un gesto y sigue. Lejos de todos solo se lleva la cuenta de dónde va. En ?jefe=bestias van los dos, uno frente al otro
     duerme   él pasa todo el juego dormido en el techo, a la vista desde lejos (bestia-techo.js, bestia-lejos.js)
     pelea    ella se despierta si alguien se le acerca o le dispara. Si todos se van, caen o se esconden, vuelve a su ronda y se cura
     nunca    durante la intro no existen. En «Señal» (senBesModo, senal.js) La Prometida sale a buscar al que entra, y El Portón despierta cuando suben. Las dos caen ahí, y no vuelven
     red      el servidor lleva la que manda (ciega) y a cada jugador le manda dónde va y qué hizo (besVer); su PC mueve otra igual con eso (bestias-vista.js). Jugando solo pasa por el mismo camino
   Cómo caminan: bestia-marcha.js y bestia-cuerpos.js. Cómo pelean: bestia-pelea.js y bestia-ataques.js. Por dónde: bestias-suelo.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
CONFIG.bestias={
  existe: 430, precarga: 600,  // m al Templo desde donde existen de verdad · y desde donde el navegador baja los modelos
  nota: 64, notaDos: 40,       // m a los que ataca al que se acerca · mientras la otra ya pelea
  suelta: 175, olvida: 10,     // m a los que lo deja ir, y s sin nadie a mano para volver a la ronda
  escondido: 30,               // s que aguanta a alguien metido bajo techo sin que le dispare
  cura: 0.02,                  // parte de la vida que recupera por s mientras ronda
  renace: 900,                 // s que demora en volver una que mataron
  nivelMin: 6, vidaPorJugador: 0.7, xpMul: 9,
  balas: 0.07, jefeBalas: 5, jefeCargadores: 3, balasCerca: 150, // cada cuánta vida perdida sueltan munición, cuánta (igual que el Ariete) y a cuántos m llega
  camina: [38, 75], para: [8, 12], // s que camina y s que se detiene
  callaFocos: 130,             // m alrededor de la pelea donde no salen más Pesadillas
  pruebaEn: { x: -728, y: 0.05, z: 30 } // ?jefe=zancuda, ?jefe=porton y ?jefe=bestias (las dos tranquilas)
};
const BEC=CONFIG.bestias,BES_K=["zancuda","porton"],BES_SOLO={};
const BES_ZONAS={};for(const k of BES_K)BES_ZONAS[k]=["cuerpo",...Object.keys(BES_HUESOS[k].luz),"mano"]; // número de zona que viaja con cada tiro
const BES_CEN={x:(BES_T.ronda.x0+BES_T.ronda.x1)/2,z:(BES_T.ronda.z0+BES_T.ronda.z1)/2};
const besSala=()=>{const w=redMundo||BES_SOLO;return w.bes||(w.bes={u:{zancuda:BES_VUELTA*0.06,porton:BES_VUELTA*0.56},vuelve:{}});};
const besPrueba=()=>redMundo?redMundo.prueba:typeof AVZ!=="undefined"&&AVZ.prueba||null;
const besViva=k=>enemies.find(e=>e.bes&&e.jx===k&&e.hp>0)||null;
const besPeleando=e=>!!e&&!!e.bes&&!!e.bes.P&&!e.bes.P.calmo;

/* ---- cada jugador, como lo ve la pelea ---- alturas sobre su propio piso ---- */
class BesJugador{
  constructor(j,alto=false){this.j=j;this.alto=alto;this.piso=0;this.cubierto=false;this.t=Math.random()*0.2;}
  get x(){return this.j.st.x;}get z(){return this.j.st.z;}get py(){return this.j.st.y;}get y(){return Math.max(0,this.j.st.y-this.piso);}
  get vx(){return this.j.st.vx;}set vx(v){this.j.st.vx=v;}get vz(){return this.j.st.vz;}set vz(v){this.j.st.vz=v;}get vy(){return this.j.st.vy;}set vy(v){this.j.st.vy=v;}
  get hp(){return jefSirve(this.j)?this.j.st.hp:0;}get inv(){const s=this.j.st;return s.invuln>0||s.dashT>0?1:0;}get suelo(){return this.j.st.onGround;}set suelo(v){this.j.st.onGround=v;}
  // cubierto: con techo encima, o parado en algo más alto que una terraza. alto: contra El Portón del techo, ahí es donde se pelea
  mide(dt){const s=this.j.st;this.piso=jefPiso(s);if((this.t-=dt)>0)return;this.t=0.2;this.cubierto=!this.alto&&this.piso-besSuelo(s.x,s.z)>4.5||rayHit(qBoxes(s.x-0.2,s.x+0.2,s.z-0.2,s.z+0.2),s.x,s.y+1.9,s.z,0,1,0,0,60)<59.5;}
  duele(P,d,x,z){const s=this.j.st,h=s.hp;danoDe({x,y:s.y,z});hurt(ariDano(P.e,d),this.j);return s.hp<h||s.invuln>0;}
  tira(x,z,v){const s=this.j.st;s.besT=0.3;s.besTira=[x,z,v];} // el tirón lo aplica cada paso del jugador (besMueve)
}
// parte de la física del jugador (fisica.js): lo que lo arrastra y lo que no lo deja pasar. Igual en su PC y en el servidor: así no se corrige a cada rato
function besMueve(s,dt){
  if((s.besT-=dt)<=0){s.besTira=s.besManos=null;return;}
  const T=s.besTira;if(T&&T[2]>0){const dx=T[0]-s.x,dz=T[1]-s.z,d=Math.hypot(dx,dz)||1,p=Math.min(d,T[2]*dt*(s.onGround?1:1.25)),x=s.x+dx/d*p,z=s.z+dz/d*p;if(!pointInBox(x,s.y+0.7,z,0.34)){s.x=x;s.z=z;}}
  if(s.besManos)for(const [x,z,R,y] of s.besManos){const dx=s.x-x,dz=s.z-z,d=Math.hypot(dx,dz);if(d>=R||s.y>y+6)continue;const k=d>0.01?1/d:1,X=x+dx*k*R,Z=z+dz*k*R;if(!pointInBox(X,s.y+0.7,Z,0.34)){s.x=X;s.z=Z;}}
}
// las manos apoyadas: columnas que no dejan pasar [x, z, radio, alto del piso]
const besManos=(b,k)=>b.pat.filter(P=>!(P.aire&&P.pos.y-b.suelo(P.pos.x,P.pos.z)>4)).map(P=>[P.fin.x,P.fin.z,b.fija?BES_ALTO.r:(P.tam||1)*(k==="zancuda"?2.1:5),P.pos.y]);

/* ---- nacer y rondar ---- */
function besNace(k,u,arriba=false){
  const [x,z]=arriba?[BES_ALTO.x,BES_ALTO.z]:besEn(u),[X,Z]=besEn(u+4),n=jefGente(),lvl=Math.max(BEC.nivelMin,...players.map(j=>j.prog.lvl)),e=spawnZombieAt(k,x,z,{lvl,forzar:true,bossName:BES[k].nombre});
  const de={},b=de.b=new Bestia(THREE,{},BES_CUERPO[k](BES_HUESOS[k].H),arriba?{ciega:true,suelo:besTecha,tapa:besTecha,libra:besAgarra,x,z,rumbo:BES_ALTO.rumbo}:{ciega:true,suelo:besSuelo,tapa:besTapa,libra:besLibra(k,de),x,z,rumbo:Math.atan2(-(X-x),-(Z-z))});if(arriba)besSube(b);
  const P=new BestiaPelea(b,k,{js:[],azar:simRnd,campo:arriba?BES_CAMPO_ALTO:BES_CAMPO});P.e=e;P.arriba=arriba;e.bes={P,b,ev:[],n:0,js:new Map(),sinNadie:0,techo:0,balas:0,ronda:{t:simRR(...BEC.camina),para:false}};
  const manda=q=>{e.bes.ev.push([++e.bes.n,Math.round(P.t*1000)/1000,...q]);};
  b.avisa=(n,a,...m)=>{const q=besEscribe(n,a,m);if(q)manda(q);};P.emite=(n,d)=>{const q=besEscribeE(n,d);if(q)manda(q);};
  besVida(e,n);const v=senBesVida(k);if(v<1){e.hp=P.vida=e.bes.balas=e.max*v;P.fase=v<=BES_COMUN.fases[1]?3:v<=BES_COMUN.fases[0]?2:1;}
  if(arriba)besEcha(e);else besSigue(e);besPone(e);return e;
}
function besVida(e,n=jefGente()){const k=e.hp/e.max||1;e.max=Math.round(BES[e.jx].vida*(1+BEC.vidaPorJugador*(n-1))*(1+CJ_.danoPorNivel*(e.lvl-1)));e.hp=e.max*k;const P=e.bes.P;P.max=e.max;P.vida=e.hp;for(const c in P.codos)P.codos[c].v=P.codos[c].roto?0:e.max*P.C.codo;e.bes.balas=e.hp;}
function besPone(e){const b=e.bes.b;e.x=b.x;e.z=b.z;e.y=besSuelo(b.x,b.z);e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=b.rumbo;}
// El Portón, arriba: se echa a dormir y ahí se queda
function besEcha(e){const P=e.bes.P;P.aquieta();e.prov=0;P.obj=null;P.calmo=()=>({});P.acuesta();P.cabY=0;}
// vuelve a la ronda (o empieza en ella)
function besSigue(e){const P=e.bes.P;e.prov=0;e.bes.sinNadie=e.bes.techo=0;P.obj=null;P.calmo=dt=>besRonda(e,dt);}
function besRonda(e,dt){
  const S=besSala(),{P,b,ronda:R}=e.bes,c=besCerca(b.x,b.z),o=enemies.find(q=>q!==e&&q.bes&&q.hp>0&&!q.bes.P.arriba),m={avance:0,giro:0};S.u[e.jx]=c.u;
  if(e.hp<e.max&&!senBesModo(e.jx)){e.hp=Math.min(e.max,e.hp+e.max*BEC.cura*dt);P.vida=e.hp;if(e.hp>=e.max){P.fase=1;e.bes.balas=e.hp;for(const k in P.codos)P.codos[k]={v:e.max*P.C.codo,roto:false};}}
  const V=senLlama(e.jx);if(V)return besVa(e,V,m);
  // a quién mira: al más cercano que tenga a la vista
  let j=null,d=165;for(const q of P.js){const l=P.dist(q);if(q.hp>0&&l<d&&!BES_CAMPO.tapia(b.x,b.z,q.x,q.z)){d=l;j=q;}}
  R.t-=dt;let av=1;
  if(besPeleando(o)){const f=besGiro(besCerca(o.bes.b.x,o.bes.b.z).u+BES_VUELTA/2-c.u);if(f<16){R.para=true;R.t=Math.max(R.t,2);j={x:o.bes.b.x,y:40,z:o.bes.b.z};}else if(R.t<3)R.para=false;} // al otro lado de donde pelea la otra
  else if(o){let g=besGiro(besCerca(o.bes.b.x,o.bes.b.z).u-c.u);if(g<0)g+=BES_VUELTA;av=1+clamp((g/BES_VUELTA-0.5)*1.6,-0.5,0.35);}
  if(R.t<=0){R.para=!R.para;R.t=simRR(...(R.para?BEC.para:BEC.camina));if(R.para)b.gesto(e.jx==="zancuda"?(simRnd()<0.6?"asoma":"grita"):simRnd()<0.6?"abre":"aplasta");}
  P.mira=j&&(R.para||d<110)?j:null;if(R.para)return m;
  const q=besEn(c.u+(c.d>14?14:26)),a=P.ang({x:q[0],z:q[1]});m.giro=clamp(-a*2.4,-1.5,1.5);m.avance=Math.abs(a)>1.3?0.2:av*(Math.abs(a)>0.7?0.6:1);m.prisa=1.5;return m;
}
// sale a buscar a los que entraron («Señal»): sigue el anillo por el lado más corto, se sale de él cerca del lugar y se queda de cara a la torre
function besVa(e,V,m){
  const {P,b,ronda:R}=e.bes,A=SEN_.antena,c=besCerca(b.x,b.z),f=besGiro(V.u-c.u),d=Math.hypot(V.x-b.x,V.z-b.z),llego=d<9||R.llego&&d<18;R.llego=llego;R.t=0;P.mira={x:A.x,y:A.y,z:A.z};
  if(llego){m.giro=clamp(-P.ang(A)*1.6,-1.2,1.2);return m;}
  const q=Math.abs(f)>34?besEn(c.u+Math.sign(f)*26):[V.x,V.z],a=P.ang({x:q[0],z:q[1]});m.giro=clamp(-a*2.4,-1.5,1.5);m.avance=Math.abs(a)>1.3?0.2:1.35*(Math.abs(a)>0.7?0.6:1);m.prisa=1.5;return m;
}
// se despierta contra j
function besAtaca(e,j){
  const P=e.bes.P;if(!P.calmo||P.fin||P.arriba)return;if(e.hp>=e.max)besVida(e);
  P.calmo=null;e.prov=1e9;e.bes.sinNadie=e.bes.techo=0;P.b.gestoA=null;P.obj=j;P.at="despierta";P.g=P.despierta(j);
  for(const c of CAMPS)if(Math.hypot(c.x-e.x,c.z-e.z)<BEC.callaFocos+c.radius){c.callaBes=true;for(const o of enemies.slice())if(o.camp===c&&!(o.prov>0)&&distJugadores(o.x,o.z)>28)removeEnemy(o);}
}
// foco que no suelta más Pesadillas mientras alguna pelea cerca (updCamps)
const besCalla=c=>c.solas||senCalla(c)||c.callaBes&&(enemies.some(e=>besPeleando(e)&&e.hp>0&&Math.hypot(c.x-e.x,c.z-e.z)<BEC.callaFocos+c.radius)?true:c.callaBes=false);

/* ---- un paso ---- */
function besPiensa(e,dt){
  if(introActiva(redMundo?redMundo.mis.intro:MISR.intro)){removeEnemy(e);return;}
  const {P,b,js}=e.bes,B=e.bes,alto=P.arriba;
  P.js.length=0;for(const j of players){if(j.st.pm||alto&&!senArriba(j.st))continue;const d=Math.hypot(j.st.x-b.x,j.st.z-b.z);if(d>BEC.suelta+60)continue;let q=js.get(j);if(!q)js.set(j,q=new BesJugador(j,alto));q.mide(dt);P.js.push(q);}
  if(js.size>P.js.length+4)for(const j of js.keys())if(!players.includes(j))js.delete(j);
  if(alto){const f=MISR.senal.fase;if(P.duerme&&f===SEN_F.porton){P.calmo=null;e.prov=1e9;P.at="despierta";P.g=P.amanece();}else if(!P.duerme&&!P.fin&&f<SEN_F.porton)besEcha(e);}
  else if(P.calmo){
    {const o=enemies.find(q=>q!==e&&besPeleando(q)&&q.hp>0),r=besPrueba()==="bestias"?0:o?BEC.notaDos:BEC.nota;if(!((B.pasa=(B.pasa||0)-dt)>0))for(const q of P.js)if(q.hp>0&&!q.cubierto&&P.dist(q)<r&&!(o&&o.bes.P.obj===q)&&!(q.j.st.invuln>1)&&!BES_CAMPO.cruza(b.x,b.z,q.x,q.z)){besAtaca(e,q);break;}}
  }else{
    const L=P.vivos().filter(q=>P.dist(q)<BEC.suelta);B.sinNadie=L.length?0:B.sinNadie+dt;B.techo=L.length&&L.every(q=>q.cubierto)?B.techo+dt:0;
    if(B.sinNadie>BEC.olvida||B.techo>BEC.escondido){P.aquieta();if(B.techo)B.pasa=25;besSigue(e);}
  }
  for(let r=dt;r>1e-6;){const h=Math.min(r,0.05);P.cuadro(h);r-=h;}
  while(B.ev.length&&(B.ev.length>400||B.ev[0][1]<P.t-3))B.ev.shift();
  const M=besManos(b,e.jx);for(const q of P.js)if(P.dist(q)<90&&!enRed){q.j.st.besManos=M;q.j.st.besT=Math.max(q.j.st.besT||0,0.3);}
  if(!besPeleando(e))e.prov=0;besPone(e);
  if(!SIN_DIBUJO){besLocal(e);e.flash-=dt;zAnimate(e,dt,b.v);dibujarEnemigo(e);}
}
// cuándo existen: con alguien cerca del Templo. Si no, solo avanza la cuenta de por dónde van
function besNoche(dt){
  const S=besSala(),pr=besPrueba();if(!MAIPU_REAL_ON||pr&&!JEFX[pr]?.bestia)return;
  if(pr&&!S.solas){S.solas=true;for(const c of CAMPS)if(Math.hypot(c.x-BES_CEN.x,c.z-BES_CEN.z)<260)c.solas=true;for(const e of enemies.slice())if(e.camp&&e.camp.solas)removeEnemy(e);} // en la prueba, solo ellas
  let d=1e9;for(const j of players)if(!j.st.pm)d=Math.min(d,Math.hypot(j.st.x-BES_CEN.x,j.st.z-BES_CEN.z));
  for(const k of BES_K){const M=senBesModo(k);let e=besViva(k);if(e&&(M==="no"||e.bes.P.arriba!==(M==="techo"))){removeEnemy(e);e=null;}if(S.vuelve[k]>0)S.vuelve[k]-=dt;if(e){if(d>BEC.existe+70)removeEnemy(e);}else S.u[k]=(S.u[k]+BES_CUERPO_V[k]*0.85*dt)%BES_VUELTA;}
  if(d>BEC.existe||!besSueloPaso(SIN_DIBUJO?3:5))return;
  if(pr&&S.pr!==pr){S.pr=pr;S.u.zancuda=BES_VUELTA*(pr==="porton"?0.42:0.93);S.u.porton=BES_VUELTA*(pr==="porton"?0.93:0.42);}
  for(const k of BES_K){const M=senBesModo(k);if(M!=="no"&&!besViva(k)&&(M||!(S.vuelve[k]>0))&&(SIN_DIBUJO||besLista(k)))besNace(k,S.u[k],M==="techo");}
}
const BES_CUERPO_V={zancuda:4.6,porton:5}; // m/s: lo mismo que paso.v de cada cuerpo

/* ---- el daño ---- */
function besGolpe(e,dmg,kb,zona,j){
  const P=e.bes.P;if(P.duerme)return 0;const Z=BES_ZONAS[e.jx],n=(kb||0)<=0.02?"cuerpo":Z[zona]||"cuerpo";e.bes.parte=n;P.vida=e.hp;e.bes.techo=0;
  if(P.calmo&&j&&j.st){let q=P.js.find(q=>q.j===j);if(!q&&!j.npc){q=new BesJugador(j);e.bes.js.set(j,q);q.mide(1);P.js.push(q);}if(q&&q.hp>0)besAtaca(e,q);}
  const r=P.dano(n,dmg,j);if(e.bes.balas-(e.hp-r)>=e.max*BEC.balas&&e.hp>r){e.bes.balas=e.hp-r;P.emite("balas",{});}
  return r;
}
function besMuere(e,j){const S=besSala();S.vuelve[e.jx]=besPrueba()?25:BEC.renace;S.u[e.jx]=besCerca(e.x,e.z).u;for(const q of players)q.st.besTira=q.st.besManos=null;senBesMuere(e,j);}

/* ---- lo que viaja ---- números cortos ---- */
const besR=v=>Math.round(v*100)/100;
function besEscribe(n,P,m){
  if(n==="p")return["p",P.i,besR(P.a_.x),besR(P.a_.z),besR(P.ra),besR(P.dur)];
  if(n==="m"){const M=m[0],B=M.barre;return["m",P.i,besR(M.sube),besR(M.fija),besR(M.cae),M.alto,besR(M.queda||0),M.peso||1,B?[B.T,B.antes||0,B.arco?1:0]:0,besR(P.a_.x),besR(P.a_.z)];}
  if(n==="f"){const q=P.man||!P.fi?P.a_:P.fi;return["f",P.i,besR(q.x),besR(q.z)];}
  if(n==="b"){const M=m[0],c=M.ce;return["b",P.i,besR(M.b0.x),besR(M.b0.z),besR(M.b1.x),besR(M.b1.z),c?besR(c.x):0,c?besR(c.z):0];}
  if(n==="u")return["u",P,...m];
  return P===undefined?[n]:[n,P]; // s (suelta), g (golpe en una zona), q (gesto)
}
function besEscribeE(n,d){
  if(n==="peligro")return["H",d.id,...d.ver.map(v=>typeof v==="number"?besR(v):v)];
  if(n==="quita")return["X",d.id||0,d.menos||0];
  if(["hiere","cae","revienta","cierra","sopla","grita","traga"].includes(n))return null; // el que mira los ve terminar solo
  const q=["E",n];if(d.x!==undefined)q.push(besR(d.x),besR(d.z),d.f||1);else q.push(d.T||d.n||d.k||d.zona||0);return q;
}
// [fase, banderas, codos rotos]: 1 pelea · 2 carga (se le puede cortar) · 4 apagada · 8 en el suelo · 16 dormido · 32 en el techo
function besEstado(P){let r=0,i=0;for(const k in P.codos){if(P.codos[k].roto)r|=1<<i;i++;}return[P.fase,(P.calmo?0:1)|(P.carga>0?2:0)|(P.apaga?4:0)|(P.caida?8:0)|(P.duerme?16:0)|(P.arriba?32:0),r];}
// por jugador: la primera vez, entera; después, dónde va y lo que hizo desde el último envío
function besVer(k,L,j){
  const V=j.besV||(j.besV=new Map()),e=L.find(e=>e.jx===k&&e.bes);if(!e){V.delete(k);return null;}
  const {P,b,ev,n}=e.bes,v=V.get(k),nuevo=!v||v.id!==e.id,o={i:e.id,t:Math.round(P.t*1000)/1000,f:b.foto(),s:besEstado(P)},E=ev.filter(q=>nuevo?q[1]>P.t-1.5&&q[2]!=="p"&&q[2]!=="E":q[0]>v.n).map(q=>q.slice(1));
  if(E.length)o.e=E;if(nuevo)o.c=b.completa();V.set(k,{id:e.id,n});return o;
}
const besModelo=k=>({g:new THREE.Group(),v:k,jx:k,atk:0,J:{},legs:[],arms:[]});
function besPrepara(e){Object.assign(e,{r:0.4,blanco:58,h:85,pisa:0,kbRes:1e-6,xpMul:BEC.xpMul,announced:true,jx:e.variant,grande:true,ver:BEC.existe+80,parte:"cuerpo"});if(!SIN_DIBUJO&&enRed)e.bes={red:true};}
// ¿le pega este tiro? {t, zona}. Lo sabe quien dispara: mira la que se ve en su pantalla. En el servidor, la que manda
function besRayo(e,ox,oy,oz,dx,dy,dz,max){
  const p=!SIN_DIBUJO&&typeof besMira==="function"?besMira(e.jx):e.bes&&e.bes.P;if(!p)return null;const q=besTiro(p,{x:ox,y:oy,z:oz},{x:dx,y:dy,z:dz},max);return q&&{t:q.t,zona:Math.max(0,BES_ZONAS[e.jx].indexOf(q.zona))};
}
// la mano más cercana, para los golpes cuerpo a cuerpo: {x, z, r}
function besMano(e,s){const p=!SIN_DIBUJO&&typeof besMira==="function"?besMira(e.jx):e.bes&&e.bes.P;let m=null,d=1e9;if(p)for(const [x,z,r,y] of besManos(p.b,e.jx)){const q=Math.hypot(x-s.x,z-s.z);if(q<d&&s.y<y+7){d=q;m={x,z,r};}}return m||{x:e.x,z:e.z,r:0.1};}
for(const k of BES_K)JEFX[k]={bestia:true,prepara:besPrepara,piensa:besPiensa,golpe:besGolpe,apunta:()=>0,parte:e=>e.bes.parte||"cuerpo",ver:(L,j)=>besVer(k,L,j),recibe:o=>besRecibe(k,o),muere:besMuere,modelo:()=>besModelo(k),
  rayo:besRayo,mano:besMano,zonaMano:BES_ZONAS[k].indexOf("mano"),oculto:()=>false,quieto:e=>!(e.prov>0),pruebaEn:BEC.pruebaEn,caidos:()=>{}};
JEFX.zancuda.noche=besNoche;
JEFX.bestias={bestia:true,oculto:()=>false,pruebaEn:BEC.pruebaEn,caidos:()=>{}}; // solo para la dirección ?jefe=bestias
