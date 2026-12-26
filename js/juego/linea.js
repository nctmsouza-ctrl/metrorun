/* Metrorunners · js/juego/linea.js — reglas de «La línea», la misión 3: el cable que Los linieros no alcanzaron a unir va por los techos del mall chico hasta PM-01.
     espera  Nacho aguarda junto al interruptor de la calle. Al hablarle se hace de noche y se empieza
     une     dos empalmes en los techos. Solo se pueden unir con la línea CORTADA: alguien la sostiene cortada abajo. Si la suelta, el que está uniendo recibe la descarga
     pelea   El Tendido, en el techo largo. Con la línea viva está cargado y casi no le duele; cortada pierde los rayos y se le abre la cara, pero va a buscar a quien la corta.
             Cortarla justo cuando se carga lo deja mirando el interruptor
     cuelga  no muere: vuelve al tramo roto y sostiene las dos puntas. Con la línea cortada se le saca una y se amarra a su poste, después la otra, y al medio se empalman
             con las manos. El cable queda sostenido por los postes y el nudo, no por alguien
     decide  su radio, y quien tenga la mano en el interruptor resuelve: la corriente con él en la línea, o bajarlo primero · luz: once segundos · hecha
   Abajo corta una persona o Nacho. Nacho se asusta si se le acercan y la suelta; mientras alguien trabaja en ese tramo, no. A Nacho nadie lo ataca.
   Sin pantalla ni guardado (linea-vista.js): corre igual en el servidor. Script clásico: el orden de carga de index.html importa (va antes de tablero.js). */
"use strict";
CONFIG.linea={
  interruptor:{x:2.2,y:0.15,z:-69.8,r:1.5,caja:[1.3,-69.8]},     // donde se para quien corta · caja: el tablero
  nacho:{x:2.5,z:-68.2,giro:1.57},                               // donde espera; al cortar se pone en el interruptor
  escala:{x:-11.5,z:-68,xTecho:-13.3,zTecho:-68,giro:Math.PI/2,techo:9.6},
  empalmes:[{x:-15.5,y:9.6,z:-71.9,r:1.5},{x:-34.6,y:12.5,z:-80,r:1.5}],
  hueco:{x:-66,y:10.15,z:-85.9,r:1.4},                           // el tramo roto, entre dos postes
  puntas:[{x:-64.35,y:10.15,z:-85.9,r:0.95},{x:-67.65,y:10.15,z:-85.9,r:0.95},{x:-66,y:10.15,z:-85.9,r:0.9}], // dónde se amarra cada punta y, al medio, dónde se empalman
  suyo:{x:-66,y:10.15,z:-82.3},                                  // donde las sostiene él
  cae:{x:-61,y:10.15,z:-81.5},                                   // donde queda tendido después · su radio, al lado
  radio:{x:-63.6,y:10.15,z:-83.6,r:1.8},
  gradas:[[-21.8,-20.2,-71.6,-70.2,9.6,10.6],[-21.8,-20.2,-73,-71.6,9.6,11.6],[-38.3,-36.7,-82,-80.6,10.15,11.4]], // para pasar de un techo a otro: cajas de clima
  zona:{x0:-110,x1:40,z0:-130,z1:-20},                           // fuera de aquí la misión espera
  cerca:75,abandona:25,                                          // s sin nadie en la zona: se guarda lo hecho y el jefe se va
  hora:21.8,
  une:[8,10],                                                    // s por empalme, sostenido
  descarga:{dano:18,pausa:1.2},                                  // si vuelve la corriente mientras se une
  quieto:0.7,                                                    // m/s con que se suelta lo que se sostiene
  nachoT:{toma:1.2,vuelve:5,miedo:4,calma:6,r:9,jefe:26},        // s que tarda en cortar · en volver después de soltar · en asustarse y en calmarse · m a los que asusta una criatura, y el jefe
  olas:{lvl:0,tipos:["atrasado","apretados","atrasado"],calle:[[13,-92],[-5,-98],[13,-46],[-7,-42],[20,-74]],techo:[[-60,10.2,-80],[-52,10.2,-84],[-70,10.2,-79]],
    empalme:[[[0.35,2,0]],[[0.2,2,1],[0.65,3,1]]],               // por empalme: [avance, cuántas en la calle, cuántas en el techo]
    pelea:24,enPelea:2,aguanta:[[0.12,3],[0.5,4]]},              // s entre las que llegan abajo durante la pelea · las que llegan mientras se arregla el tramo roto
  pelea:{viva:0.4,cortada:1.25,rinde:0.08,caza:8,sueltaR:20},    // por cuánto se multiplica el daño que recibe · vida con que se rinde · s cortada antes de ir por quien la corta
  aguanta:{seg:[7,7,10],frases:[0.12,0.5,0.8],dano:7,pierde:20}, // s en amarrar cada punta y en empalmarlas · daño por segundo si vuelve la corriente · s en perderse lo que quedó a medias
  luz:11,cae11:3,                                                // s con Maipú entero encendido
  xp:800,cobre:{cobre:6,aislador:1},fuerte:0.75                  // al bajarlo · con él en la línea, un arma rota rinde más al reparar (se divide por esto)
};
const LIN_=CONFIG.linea,LIN_F={espera:0,une:1,pelea:2,cuelga:3,decide:4,luz:5,hecha:6},LIN_LADOS=["linea","baja"];
const LIN_ON=typeof MAIPU_REAL_ON!=="undefined"&&MAIPU_REAL_ON&&typeof mrPumay==="function";
if(LIN_ON){for(const [x0,x1,z0,z1,y0,y1] of LIN_.gradas)addBox((x0+x1)/2,y0,(z0+z1)/2,x1-x0,y1-y0,z1-z0,"b");addBox(LIN_.interruptor.caja[0],0.1,LIN_.interruptor.caja[1],0.5,1.5,0.9,"b");}
// g: lo guardado. Lo que quedó a medias parte del último empalme; la pelea, desde el principio
function nuevaLinea(g){
  g=g&&typeof g==="object"?g:{};let fase=[1,2,3,4,6].includes(g.fase)?g.fase:0;const lado=LIN_LADOS.includes(g.destino)?g.destino:"";
  if(fase===6&&!lado)fase=4;
  return{abierta:fase>0,fase,n:fase>1?2:fase===1&&g.n===1?1:0,destino:fase===6?lado:"",oida:fase===6||fase===4&&g.oida===true,av:fase>3?1:0,cortada:false,mano:null,nacho:false,nt:0,miedo:0,firme:false,luz:0,cae:0,noche:false,vencido:false,
    un:[0,0],une:new Map(),pu:[0,0,0],at:new Map(),frase:0,corteT:0,va:false,vaR:0,ola:0,pel:0,malos:[],e:null,solo:0,pica:0};
}
const linGuardado=p=>({fase:p.fase===5?6:p.fase,n:p.n,destino:p.destino,oida:p.oida});
const linFoto=p=>({abierta:p.abierta,fase:p.fase,n:p.n,destino:p.destino,oida:p.oida,av:Math.floor(p.av*50)/50,cortada:p.cortada,mano:p.mano,nacho:p.nacho,miedo:Math.round(p.miedo*10)/10,firme:p.firme,luz:Math.ceil(p.luz*2)/2,noche:p.noche,un:p.un.map(v=>Math.floor(v*50)/50),une:[...p.une.keys()],pu:p.pu.map(v=>Math.floor(v*50)/50),at:[...p.at]});
// con el agua de vuelta y Nacho en la base. El que ya la empezó, sigue
const linAbre=(p,e,A)=>{p.abierta=LIN_ON&&(p.fase>0||e.fase===3&&hayOficio(A,"mecanico"));};
const lineaDon=(A,p)=>{A.linea=p.fase===LIN_F.hecha&&p.destino==="linea";};

const LIN_ESCALA=1; // el lugar de su escala en TREPAS (torre-mover.js)

/* ---- lugares y gente ---- */
const linVivo=j=>j.st.hp>0&&!j.st.inmovil&&!enMetro(j),linEn=(j,q,r=q.r)=>Math.hypot(j.st.x-q.x,j.st.z-q.z)<=r&&Math.abs(j.st.y-q.y)<1.6,linVa=s=>Math.hypot(s.vx,s.vz);
const linZona=(s,m=0)=>{const Z=LIN_.zona;return s.x>Z.x0-m&&s.x<Z.x1+m&&s.z>Z.z0-m&&s.z<Z.z1+m;};
const linTecho=()=>{const Q=LIN_.suyo;return tenTechos().findIndex(t=>Q.x>t.x0&&Q.x<t.x1&&Q.z>t.z0&&Q.z<t.z1&&Math.abs(t.y-Q.y)<0.5);};
// la que se está jugando en este mundo; null en las pruebas de jefes
const linDe=()=>redMundo?redMundo.prueba?null:redMundo.mis&&redMundo.mis.linea:enRed||typeof LIN==="undefined"||AVZ.prueba?null:LIN.p;
// hasta terminarla, El Tendido se ve solo de lejos (tendidoNoche). Si lo bajaron, no vuelve
const linEspera=()=>{const p=linDe();return!!p&&LIN_ON&&p.fase<LIN_F.hecha;},LIN_SEVA=7; // s tendido después de que lo bajan: se levanta y se va
const LIN_LEJOS=[95,72]; // m a los que aparece y a los que se va

/* ---- lo que hace cada uno ---- */
function linUsar(p,j,que,dato){
  if(que==="suelta"){if(p.mano===j.id)p.mano=null;p.une.delete(j.id);p.at.delete(j.id);return null;}
  if(!p.abierta||!linVivo(j)||pzLleva(j)&&["corta","une","hueco"].includes(que))return null; // con una pieza del taller en las manos, no
  const F=LIN_F,I=LIN_.interruptor,m=MIS_.cerca;
  if(que==="nacho"){if(p.fase!==F.espera||!linEn(j,I,I.r+2.5+m))return null;p.fase=F.une;p.nt=LIN_.nachoT.toma;return{t:"parte",j};}
  if(que==="corta"){if(p.fase<F.une||p.fase>F.cuelga||p.mano!==null||!linEn(j,I,I.r+m))return null;p.mano=j.id;return{t:"toma",j};}
  if(que==="une"){
    if(p.fase!==F.une||dato!==p.n||!linEn(j,LIN_.empalmes[dato],LIN_.empalmes[dato].r+m))return null;
    if(!p.une.has(j.id))p.une.set(j.id,0);return null;
  }
  if(que==="hueco"){ // dato: 0 y 1, amarrar esa punta a su poste; 2, empalmarlas. En cada una trabaja una persona
    if(p.fase!==F.cuelga||!linListo(p)||![0,1,2].includes(dato)||!linPuede(p,dato)||!linEn(j,LIN_.puntas[dato],LIN_.puntas[dato].r+m)||[...p.at].some(([id,k])=>k===dato&&id!==j.id))return null;
    if(p.at.get(j.id)===dato)return null;p.at.set(j.id,dato);return{t:"entra",j,n:dato};
  }
  if(que==="radio"){if(p.fase!==F.decide||!linEn(j,LIN_.radio,LIN_.radio.r+m))return null;const antes=p.oida;p.oida=true;return{t:"radio",j,antes};}
  if(que==="lado"){
    if(p.fase!==F.decide||!p.oida||!LIN_LADOS.includes(dato)||!linEn(j,I,I.r+m))return null;
    p.destino=dato;p.fase=F.luz;p.luz=LIN_.luz;p.cae=dato==="baja"?LIN_.cae11:0;return{t:"destino",j,id:dato};
  }
  return null;
}
// las puntas, en cualquier orden; el empalme, con las dos amarradas
const linPuede=(p,k)=>p.pu[k]<1&&(k<2||p.pu[0]>=1&&p.pu[1]>=1);
// él ya está en su lugar, con las puntas
const linListo=p=>!!p.e&&p.e.ten.acc==="sostiene";

/* ---- las que llegan ---- */
function linLlegan(p,js,calle,techo=0){
  const O=LIN_.olas,I=LIN_.interruptor,lvl=conNivel(js),pone=(L,n,y)=>{
    const V=L.filter(q=>distJugadores(q[0],q.at(-1))>11);let k=0;
    for(;k<n&&V.length;k++){const q=V[(k+p.ola)%V.length],e=spawnZombieAt(O.tipos[k%O.tipos.length],q[0]+(k/V.length|0)*1.3,q.at(-1),{lvl,forzar:true,...(y?{y:q[1]}:{})});if(!e)continue;
      e.prov=e.alert=22;e.leash=90;e.lastX=y?e.x:I.x;e.lastZ=y?LIN_.empalmes[1].z:I.z;p.malos.push(e);}
    p.ola++;return k;};
  const extra=Math.max(0,js.length-1)>>1;return pone(O.calle,calle+extra)+(techo?pone(O.techo,techo,true):0);
}
/* ---- El Tendido, en la misión ---- */
function linTrae(p,acc){
  const T=tenTechos(),k=linTecho(),t=T[k],Q=acc==="sostiene"?LIN_.suyo:LIN_.cae;if(!t)return;
  for(const e of enemies.slice())if(e.ten&&e!==p.e)removeEnemy(e);
  const e=p.e=tendidoNace(Q.x,Q.z),a=e.ten;a.linea=p;a.k=k;a.sup=1;a.arriba=1;a.B={x:Q.x,y:t.y,z:Q.z};e.g.rotation.y=0;
  if(acc)tenPoner(e,acc);
  else{const c=linBorde(t);a.lado=3;a.sup=2;a.B=c;tenTramo(e,"corona",{a:{x:LIN_.suyo.x,y:t.y,z:LIN_.suyo.z},T:TEN.corona*2.2,sup:1});tenPoner(e,"nace");} // sube desde el callejón, donde estaba colgado
  if(p.fase>LIN_F.pelea)e.hp=e.max*LIN_.pelea.rinde;
  tenCuerpo(e);
}
// el techo que da a la calle del interruptor
const linCalle=()=>{const E=LIN_.escala;return tenTechos().findIndex(t=>E.xTecho>t.x0&&E.xTecho<t.x1&&E.zTecho>t.z0&&E.zTecho<t.z1);};
const linBorde=t=>tenEnMuro(t,3,LIN_.suyo.x,t.z0,t.y-2.4);
function linLimpia(p){for(const e of [p.e,...p.malos])if(e&&enemies.includes(e))removeEnemy(e);p.e=null;p.malos=[];p.mano=null;p.une.clear();p.at.clear();p.pu=[0,0,0];p.nacho=p.cortada=p.va=false;p.corteT=p.miedo=0;p.vencido=false;}
// cuánto le duele (tendidoGolpe). No muere: casi vencido, vuelve a su lugar
function linGolpe(e,da){
  const p=e.ten.linea,R=LIN_.pelea;if(p.fase!==LIN_F.pelea||p.vencido)return 0;
  da*=p.cortada?R.cortada:R.viva;const min=e.max*R.rinde;
  if(e.hp-da>min)return da;
  p.vencido=true;tenSuelta(e,null);return Math.max(0,e.hp-min);
}
// lo que hace por la misión y no por su cuenta: ir por quien le corta la corriente y, ya rendido, volver a su lugar. true: ya se movió (tendidoPiensa)
function linLleva(e,dt){
  const a=e.ten,p=a.linea,Q=LIN_.suyo;
  if(p.fase<LIN_F.cuelga){
    if(!p.va||a.acc!=="anda"||a.sup===2)return false;
    const E=LIN_.escala,k=linCalle();if(a.sup===1&&a.k===k&&Math.hypot(a.B.x-E.xTecho+1.5,a.B.z-E.zTecho)<6)return false; // ya se asomó: desde ahí ataca
    a.vuT=0;if(p.vaR!==a.n){p.vaR=a.n;tenRutaA(e,k,E.xTecho-1.5,E.zTecho);}
    if(tenSigue(e,dt))p.vaR=0;return true;
  }
  if(a.acc==="tendido")return true;
  if(a.acc==="sostiene"){ariEncara(e,-Math.PI/2,2.4,dt);return true;}
  a.vuT=(a.vuT||0)+dt;
  const lejos=Math.hypot(a.B.x-Q.x,a.B.z-Q.z);
  if(a.vuT>14||a.sup===1&&a.k===linTecho()&&lejos<1.2){const t=tenTechos()[linTecho()];a.tr=null;Object.assign(a,{sup:1,k:t.i,arriba:1,ruta:[],B:{x:Q.x,y:t.y,z:Q.z}});tenPoner(e,"sostiene");return true;}
  if(TEN_TRANSITO.includes(a.acc)||a.sup===2)return false;
  if(a.acc!=="anda")tenPoner(e,"anda");
  if(!a.ruta.length)tenRutaA(e,linTecho(),Q.x,Q.z);
  tenSigue(e,dt);return true;
}
// de pie en su techo y sin corriente encima, va por quien se la corta: se asoma al borde que da a la calle
function linCaza(p,dt){
  const R=LIN_.pelea;p.corteT=p.cortada?p.corteT+dt:0;
  if(!p.cortada){p.va=false;return;}
  if(p.corteT>=R.caza&&!p.va){p.va=linCalle()>=0;p.vaR=0;}
}

/* ---- un paso ---- devuelve lo que pasó */
function linPaso(p,dt,js){
  const F=LIN_F,ev=[];if(!p.abierta)return ev;
  const Z=js.filter(j=>!enMetro(j)&&linZona(j.st)),V=Z.filter(linVivo),en=p.fase>F.espera&&p.fase<F.hecha;
  p.solo=Z.length?0:p.solo+dt;p.malos=conVivos(p.malos);
  if(p.e&&!enemies.includes(p.e))p.e=null;
  if(p.fase===F.hecha||!en){p.noche=false;if(p.e){if(p.destino==="linea"&&p.e.ten.acc!=="seva"){p.e.ten.linea=null;tenPoner(p.e,"seva");p.e=null;}else if(p.destino==="baja"&&(p.solo>LIN_.abandona||p.e.ten.t>LIN_SEVA&&p.e.ten.acc==="tendido")){p.e.ten.linea=null;tenPoner(p.e,"seva");p.e=null;ev.push({t:"seva"});}}return ev;}
  if(p.solo>LIN_.abandona&&p.fase!==F.luz){if(p.noche)linLimpia(p);p.noche=false;return ev;}
  if(Z.length)p.noche=true;if(!Z.length&&p.fase!==F.luz)return ev;
  linCorte(p,dt,js,V,ev);
  if(p.fase===F.une)linUne(p,dt,js,V,ev);
  else if(p.fase===F.pelea)linPelea(p,dt,js,V,ev);
  else if(p.fase===F.cuelga)linAguanta(p,dt,js,V,ev);
  else if(p.fase===F.decide){if(!p.e)linTrae(p,"tendido");}
  else if(p.fase===F.luz){
    if(p.cae>0){if((p.cae-=dt)<=0)ev.push({t:"luz"});return ev;} // primero lo bajan
    if(p.luz===LIN_.luz&&p.destino==="linea"){ev.push({t:"luz"});if(p.e){const t=tenTechos()[linTecho()];Object.assign(p.e.ten,{B:{x:LIN_.suyo.x,y:t.y,z:LIN_.suyo.z}});tenPoner(p.e,"sostiene");}}
    if((p.luz-=dt)<=0){p.luz=0;p.fase=F.hecha;p.noche=false;(redMundo?redMundo.ten||(redMundo.ten={}):TEN_SOLO).ya=true;ev.push({t:"hecha",id:p.destino});}
  }
  return ev;
}
// quién tiene cortada la línea: una persona, o Nacho
function linCorte(p,dt,js,V,ev){
  const N=LIN_.nachoT,I=LIN_.interruptor,F=LIN_F,antes=p.cortada,m=p.mano!==null&&V.find(j=>j.id===p.mano);
  if(p.mano!==null&&(!m||!linEn(m,I)||linVa(m.st)>LIN_.quieto*2))p.mano=null;
  if(p.fase>F.cuelga){p.cortada=true;p.nacho=true;return;}
  const e=p.e,jefe=p.fase===F.pelea&&e&&Math.hypot(e.x-I.x,e.z-I.z)<N.jefe,cerca=jefe||enemies.some(q=>q!==e&&q.hp>0&&(q.prov>0||q.alert>0)&&Math.hypot(q.x-I.x,q.z-I.z)<N.r&&Math.abs((q.y||0)-I.y)<3);
  p.firme=p.fase===F.cuelga&&p.at.size>0; // esta vez no la suelta
  if(p.mano!==null){p.nacho=false;p.miedo=0;p.nt=N.toma;}
  else if(p.nacho){
    const m0=p.miedo;p.miedo=clamp(p.miedo+(cerca?dt/N.miedo:-dt/N.calma),0,1);
    if(p.firme){if(m0<0.3&&p.miedo>=0.3)ev.push({t:"firme"});p.miedo=Math.min(p.miedo,0.95);}
    else if(p.miedo>=1){p.nacho=false;p.nt=N.vuelve;ev.push({t:"asusta",jefe});}
    else if(m0<0.3&&p.miedo>=0.3)ev.push({t:"miedo"});
  }else{
    p.miedo=cerca?p.miedo:Math.max(0,p.miedo-dt/N.calma*2);
    if((p.nt-=dt)<=0&&(!cerca||p.firme)){p.nacho=true;p.miedo=0;}
  }
  p.cortada=p.mano!==null||p.nacho;if(antes===p.cortada)return;
  ev.push({t:p.cortada?"cortada":"viva",mano:p.mano!==null||undefined});
  // justo cuando se estaba cargando: se queda mirando el interruptor
  if(p.cortada&&p.fase===F.pelea&&e&&["carga","rueda","postes","pisa"].includes(e.ten.acc)){tenPoner(e,"duda");ev.push({t:"duda"});}
}
function linPica(p,j,ev,dano){hurt(dano,j);if(j.st.hp>0&&!j.st.inmovil){j.st.vz+=5;j.st.vy=Math.max(j.st.vy,3);}ev.push({t:"pica",j});}
function linUne(p,dt,js,V,ev){
  const q=LIN_.empalmes[p.n],T=LIN_.une[p.n],O=LIN_.olas.empalme[p.n];p.pica-=dt;
  for(const id of [...p.une.keys()]){const j=V.find(j=>j.id===id);if(!j||!linEn(j,q)||linVa(j.st)>LIN_.quieto*2)p.une.delete(id);
    else if(!p.cortada){p.une.delete(id);if(p.pica<=0){p.pica=LIN_.descarga.pausa;p.un[p.n]=Math.max(0,p.un[p.n]-0.15);linPica(p,j,ev,LIN_.descarga.dano);}}}
  if(!p.une.size)return;
  const antes=p.un[p.n];p.un[p.n]=Math.min(1,antes+dt/T);
  for(const [u,c,t] of O)if(antes<u&&p.un[p.n]>=u&&p.pel<p.n*4+O.findIndex(o=>o[0]===u)+1){p.pel=p.n*4+O.findIndex(o=>o[0]===u)+1;linLlegan(p,js,c,t);ev.push({t:"llegan",n:p.n});}
  if(p.un[p.n]<1)return;
  p.une.clear();ev.push({t:"unido",n:p.n});p.n++;
  if(p.n>1){p.fase=LIN_F.pelea;p.pel=LIN_.olas.pelea;p.vencido=false;}
}
function linPelea(p,dt,js,V,ev){
  if(!p.e){if(p.n>1&&V.length){linTrae(p,"");ev.push({t:"viene"});}return;}
  if(p.vencido){p.fase=LIN_F.cuelga;p.av=0;p.frase=0;p.pel=0;p.pu=[0,0,0];p.at.clear();p.va=false;ev.push({t:"rendido"});return;}
  if((p.pel-=dt)<=0){p.pel=LIN_.olas.pelea;if(p.malos.length<4)linLlegan(p,js,LIN_.olas.enPelea+(p.mano!==null?1:0));}
  linCaza(p,dt);
}
function linAguanta(p,dt,js,V,ev){
  const A=LIN_.aguanta;if(!p.e)linTrae(p,"sostiene");
  for(const [id,k] of [...p.at]){const j=V.find(q=>q.id===id);if(!j||!linEn(j,LIN_.puntas[k],LIN_.puntas[k].r+0.4)||linVa(j.st)>LIN_.quieto*2)p.at.delete(id);}
  for(const k of [0,1,2])if(p.pu[k]>0&&p.pu[k]<1&&![...p.at.values()].includes(k))p.pu[k]=Math.max(0,p.pu[k]-dt/A.pierde); // lo amarrado, amarrado queda
  if(!p.cortada&&p.at.size){if((p.pica-=dt)<=0){p.pica=1;for(const id of p.at.keys()){const j=V.find(q=>q.id===id);hurt(A.dano,j);ev.push({t:"quema",j});}}}
  else for(const [id,k] of [...p.at]){p.pu[k]=Math.min(1,p.pu[k]+dt/A.seg[k]);if(p.pu[k]>=1){p.at.delete(id);if(k<2)ev.push({t:"amarra",n:k,quedan:2-p.pu.slice(0,2).filter(v=>v>=1).length});}}
  const T=A.seg.reduce((a,b)=>a+b);p.av=p.pu.reduce((a,v,k)=>a+v*A.seg[k],0)/T;
  while(p.frase<A.frases.length&&p.av>=A.frases[p.frase])ev.push({t:"frase",n:p.frase++});
  LIN_.olas.aguanta.forEach(([u,n],i)=>{if(p.av>=u&&p.pel<=i){p.pel=i+1;linLlegan(p,js,n);}});
  if(p.pu[2]<1)return;
  p.av=1;p.at.clear();p.fase=LIN_F.decide;p.oida=false;const e=p.e,t=tenTechos()[linTecho()];Object.assign(e.ten,{B:{x:LIN_.cae.x,y:t.y,z:LIN_.cae.z}});tenPoner(e,"tendido");ev.push({t:"releva"});
}

/* ---- para probarla sin jugar lo anterior ---- ?mision=linea… (CON_PRUEBA, conductor.js). El noveno dato es cómo parte */
{
  const agua={fase:3,destino:"cierra"},I=LIN_.interruptor,E=LIN_.empalmes,H=LIN_.hueco,abajo=[I.x+4,I.y+0.05,I.z,Math.PI/2],pon=(en,g)=>[{},en,agua,,,,,,g];
  Object.assign(CON_PRUEBA,{linea:pon(abajo,{}),"linea-techo":pon([E[1].x+2,E[1].y+0.05,E[1].z,Math.PI/2],{fase:1,n:1}),"linea-pelea":pon([-52,10.2,-81,Math.PI/2],{fase:2}),
    "linea-aguanta":pon([H.x+4,H.y+0.05,H.z+2,Math.PI/2],{fase:3}),"linea-radio":pon([H.x+4,H.y+0.05,H.z+2,Math.PI/2],{fase:4}),"linea-luz":pon(abajo,{fase:4,oida:true})});
  CON_PRUEBAS.splice(0,CON_PRUEBAS.length,...Object.keys(CON_PRUEBA));
}
// con Nacho ya en la base
function conPruebaLinea(que,A){const g=CON_PRUEBA[que]?.[8];if(!g)return CON_PRUEBA[que]?.[3]?nuevaLinea({fase:6,destino:"baja"}):null; // en los de más adelante, ya está hecha
  if(A){A.gente=A.gente||[];if(!hayOficio(A,"mecanico"))A.gente.push("mecanico");}return nuevaLinea(g);}
// al bajarlo queda su cobre en el alijo
function linPaga(A,lado){if(lado==="baja")for(const [id,n] of Object.entries(LIN_.cobre)){A.stock[id]=(A.stock[id]||0)+n;A.sacado+=alijoXP(id,n);}}
