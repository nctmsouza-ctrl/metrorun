/* Metrorunners · js/juego/intro.js — reglas de «El filtro», la intro de una partida nueva:
     espera   la sala está abierta y quien la creó todavía no aprieta Jugar: todos en el suelo
     cine     (con su propio reloj: introHora) cinco runners salieron a buscarlos: Elisa les da su filtro y los otros cuatro sostienen la línea. Cada jefe mata a uno (introCaeEn)
     huida    a correr del Templo al portón de PM-01, con los cinco jefes detrás (intro-jefes.js) y Pesadillas al paso; de los cinco no queda nadie.
              Los guía el dron de Rubén (intro-dron.js). El que cae vuelve al último tramo que pasó, las veces que haga falta: p.punto y p.caidas
     hecha    todos adentro, o se la saltaron: la ciudad despierta y los jugadores son los únicos runners que quedan (p.unico): habrá que reclutar más
     llegada  ya en PM-01, antes de la primera salida (p.lleg, INT_LL): colgar las credenciales de los cinco, darle a la rueda del ventilador, que era el turno de Elisa, y buscar un
              traje en el vestidor. La compuerta espera a que termine; quien ya lo jugó puede pedir saltarlo. Lo que se ve y se dice, en recibe-pm01.js
   En la cinemática nadie pierde vida. Mientras dura no sale nada más a la calle. Corre igual jugando solo y en el servidor (red-misiones.js); lo que se ve, en
   intro-vista.js; números, en CONFIG.intro. Se guardan p.unico y en qué va la llegada. Script clásico: el orden de carga de index.html importa. */
"use strict";
const INT_=CONFIG.intro,INT_F={no:0,espera:1,cine:2,huida:3,hecha:4},INT_HP=1e6,INT_LL={no:0,cuelga:1,turno:2,traje:3,hecha:4}; // INT_HP: a los jefes no se los mata, se les escapa
// g: lo guardado. Una partida de antes, que ya pasó la intro, no vuelve a hacer la llegada
const introLlegaLee=g=>{const n=(x,m,d)=>Number.isFinite(x)?clamp(x,0,m):d,u=!!(g&&typeof g==="object"&&(g.unico||g.familia));return{lleg:Math.floor(n(g?.lleg,4,u?4:0)),cred:Math.floor(n(g?.cred,5,u&&!g.lleg?5:0)),gira:n(g?.gira,1,0),lt:99,quien:0};};
const nuevaIntro=g=>({...introLlegaLee(g),fase:0,fue:false,t:0,unico:!!(g&&typeof g==="object"&&(g.unico||g.familia)),votos:new Map(),malos:[],tras:null,punto:new Map(),caidas:new Map(),grupo:0,turno:0,espera:0});
/* ---- el reloj de la escena ---- p.t son segundos de verdad; todo lo que pasa en la cinemática va por la hora de la escena, que se frena donde CONFIG.intro.reloj lo dice.
   Es la misma cuenta en el servidor y en cada PC: por eso los jefes también se congelan */
const INT_RELOJ=(()=>{const R=INT_.reloj,L=[[0,R.de,1]];let T=0,t=R.de;const va=(a,v)=>{L[L.length-1][2]=v;T+=(a-t)/v;t=a;L.push([T,t,1]);};for(const [a,b,v] of R.lentos){va(a,1);va(b,v);}va(INT_.cine,1);return L;})();
const INT_DURA=INT_RELOJ[INT_RELOJ.length-1][0]; // s de verdad que dura
const introTramo=T=>{let i=0;while(i<INT_RELOJ.length-1&&T>=INT_RELOJ[i+1][0])i++;return INT_RELOJ[i];};
const introHora=T=>{const [a,t,v]=introTramo(T);return t+(T-a)*v;},introRitmo=T=>introTramo(T)[2]; // hora de la escena · a qué velocidad va
const introT=t=>{let i=0;while(i<INT_RELOJ.length-2&&t>=INT_RELOJ[i+1][1])i++;const [a,b,v]=INT_RELOJ[i];return a+(t-b)/v;}; // al revés: a qué segundo de verdad es esa hora
const introActiva=p=>!!p&&p.fase>0&&p.fase<INT_F.hecha;
function introAbre(p){if(!TUNEL.on)return;p.fase=INT_F.espera;p.fue=true;p.t=0;} // TUNEL.on: es el mapa real
// dónde despierta el número n: uno al lado del otro
function introLugar(n){const C=INT_.despierta,l=(n%2?1:-1)*Math.ceil(n/2)*C.paso;const x=C.x+Math.cos(C.giro)*l,z=C.z-Math.sin(C.giro)*l;return{x,y:groundYAt(x,z,0.5),z,giro:C.giro};}
const introFoto=p=>({fase:p.fase,t:p.fase===INT_F.cine?Math.floor(p.t):0,unico:p.unico,votos:p.votos.size,caidas:[...p.caidas],...introLlegaFoto(p)});
const introLlegaFoto=p=>({lleg:p.lleg,cred:p.cred,gira:Math.round(p.gira*50)/50,quien:p.quien,salto:!!p.salto,votan:p.lleg>0&&p.lleg<4?p.votos.size:0,habla:p.lleg===INT_LL.cuelga&&p.lt<INT_.llega.habla});
/* ---- la ruta ---- en metros desde donde despiertan */
const INT_LARGO=INT_.ruta.reduce((L,q,i,R)=>{L.push(i?L[i-1]+Math.hypot(q[0]-R[i-1][0],q[1]-R[i-1][1]):0);return L;},[]),INT_TOTAL=INT_LARGO[INT_LARGO.length-1];
// cuántos metros lleva: el punto de la ruta más cercano, vaya por donde vaya
function introVa_m(x,z){
  let m=1e9,r=0;const R=INT_.ruta;
  for(let i=1;i<R.length;i++){const [ax,az]=R[i-1],bx=R[i][0]-ax,bz=R[i][1]-az,k=clamp(((x-ax)*bx+(z-az)*bz)/(bx*bx+bz*bz),0,1),d=Math.hypot(ax+bx*k-x,az+bz*k-z);if(d<m){m=d;r=INT_LARGO[i-1]+k*(INT_LARGO[i]-INT_LARGO[i-1]);}}
  return r;
}
// el punto a u metros, corrido "lado" veces el ancho: {x, z, a: hacia dónde sigue la ruta (atan2)}
function introEn(u,lado=0){
  const R=INT_.ruta;let i=1;while(i<R.length-1&&u>INT_LARGO[i])i++;
  const p=R[i-1],q=R[i],k=clamp((u-INT_LARGO[i-1])/(INT_LARGO[i]-INT_LARGO[i-1]),0,1),a=Math.atan2(q[1]-p[1],q[0]-p[0]),w0=lerp(p[2],q[2],k),w=w0*lado;
  return{x:lerp(p[0],q[0],k)-Math.sin(a)*w,z:lerp(p[1],q[1],k)+Math.cos(a)*w,a,w:w0};
}
const INT_TRAMO=Array.from({length:Math.floor((INT_TOTAL-12)/INT_.tramo)},(_,i)=>(i+1)*INT_.tramo); // a cuántos metros está cada punto al que se vuelve
// dónde está parado el runner que mata ese jefe: {x, z, t: s del golpe, a: hacia dónde queda, desde los jugadores}
function introCaeEn(k){
  const Q=INT_.caen[k],C=INT_.despierta;if(Q.ang===undefined){const e=introElias(Q.t);return{x:e.x,z:e.z,t:Q.t,a:Math.atan2(e.z-C.z,e.x-C.x)};}
  const a=introEn(0).a+Math.PI+Q.ang;return{x:C.x+Math.cos(a)*Q.r,z:C.z+Math.sin(a)*Q.r,t:Q.t,a};
}
// dónde está Elisa a los t segundos de la escena, desde que se para; al final la arrastran
function introElias(t){
  const R=INT_.elias,C=INT_.despierta,i=clamp(R.findIndex(q=>q[0]>t),1,R.length-1),p=R[i-1],q=R[t>=R[R.length-1][0]?R.length-1:i],u=clamp((t-p[0])/(q[0]-p[0]||1),0,1),k=u*u*(3-2*u),f=lerp(p[1],q[1],k),l=lerp(p[2],q[2],k);
  return{x:C.x-Math.sin(C.giro)*f+Math.cos(C.giro)*l,z:C.z-Math.cos(C.giro)*f-Math.sin(C.giro)*l};
}
const introYaw=a=>-a-Math.PI/2; // de atan2 a cómo gira un personaje
// cayó en la huida (la llama hurt, y el que se queda sin aire): vuelve entero al último tramo que pasó
function introCae(j){
  const p=MISR.intro;if(!p||p.fase!==INT_F.huida||!j||j.npc||!j.st||enMetro(j))return false;
  const u=INT_TRAMO[p.punto.get(j.id)-1]||0,q=u?introEn(u):introLugar(0),s=j.st;
  ponerEn(s,q.x,groundYAt(q.x,q.z,0.5)+0.02,q.z,u?introYaw(q.a):q.giro);s.hp=hpMax(j.prog);s.sta=100;s.exh=false;s.invuln=2.5;s.agT=0;
  p.caidas.set(j.id,(p.caidas.get(j.id)||0)+1);introRetrocede(p,u);return true;
}
// "parte": quien creó la sala apretó Jugar · "salta": "escena" o "todo". Se salta cuando lo piden todos
function introUsar(p,j,que,dato,js){
  if(que==="parte"){if(p.fase===INT_F.espera&&j===js[0]){p.fase=INT_F.cine;p.t=0;}}
  else if(que==="salta"&&(p.fase===INT_F.cine&&(dato==="escena"||dato==="todo")||p.fase===INT_F.huida&&dato==="todo"&&(p.caidas.get(j.id)||0)>=INT_.ayuda))p.votos.set(j.id,dato);
  else if(que==="cuelga"){if(p.lleg===INT_LL.cuelga&&p.lt>=INT_.llega.habla&&p.cred<5){p.cred++;p.quien=j.id;if(p.cred>=5){p.lleg=INT_LL.turno;p.lt=0;p.votos.clear();}}} // una por una
  else if(que==="gira"){if(p.lleg===INT_LL.turno&&(j.giraT??-9)<p.lt-0.35){j.giraT=p.lt;p.gira=Math.min(1,p.gira+0.5/INT_.llega.gira);if(p.gira>=1){p.lleg=INT_LL.traje;p.lt=0;for(const q of js)delete q.giraT;}}} // cada medio segundo con la rueda en la mano; entre dos, la mitad
  else if(que==="sigue"){if(p.lleg>0&&p.lleg<INT_LL.hecha)p.votos.set(j.id,"sigue");}
  else if(que==="aire"&&j.ahoga!==(p.caidas.get(j.id)||0)){j.ahoga=p.caidas.get(j.id)||0;introCae(j);} // se le acabó (el aire lo lleva su PC)
}
function introLimpia(p){for(const e of p.malos)if(enemies.includes(e))removeEnemy(e);p.malos=[];p.tras=null;}
function introTermina(p){introLimpia(p);p.votos.clear();p.fase=INT_F.hecha;p.unico=true;p.t=0;Object.assign(p,{lleg:INT_LL.cuelga,cred:0,gira:0,lt:0,quien:0});for(const j of players)if(j.st.hp>0)j.st.hp=hpMax(j.prog);}
// las que cierran el cerco, por todos lados menos por donde se huye
function introCerco(p){
  const C=INT_.despierta,Q=INT_.cerco.quienes;p.r=INT_.cerco.de;
  Q.forEach((k,i)=>{for(let n=0;n<10;n++){
    const a=introEn(0).a+0.75+(i+0.5+n*0.06)/Q.length*4.78,r=p.r+(i%3)*3-n*1.5,e=spawnZombieAt(k,C.x+Math.cos(a)*r,C.z+Math.sin(a)*r,{lvl:1});
    if(!e)continue;
    Object.assign(e,{intro:"cerco",ang:a,lejos:(i%3)*1.6});p.malos.push(e);break;
  }});
  introJefes(p);
}
/* ---- la llegada ---- un paso. v: la vida de la gente (vecinos.js): mientras dura, cada uno está donde lo necesita la escena (CONFIG.intro.llega.gente) */
function introLlegaPaso(p,dt,js,v){
  if(p.lleg<1||p.lleg===INT_LL.hecha&&!p.junta)return;p.lt+=dt;
  if(p.lleg<INT_LL.hecha){
    for(const k of p.votos.keys())if(!js.some(j=>j.id===k))p.votos.delete(k);
    const pide=p.votos.size>0&&p.votos.size>=js.filter(j=>!j.ausente).length;
    if(pide||p.lleg===INT_LL.traje&&js.every(j=>j.ausente||!esSobreviviente(j.prog.voc))){p.cred=5;p.gira=1;p.lleg=INT_LL.hecha;p.salto=pide;p.lt=pide?INT_.llega.queda:0;p.votos.clear();}
  }
  if(!v)return;
  const G=INT_.llega.gente[Math.min(p.lleg,3)-1],fin=p.lleg===INT_LL.hecha&&p.lt>=INT_.llega.queda;p.junta=!fin;
  for(const id in G){const q=v.g[id],[en,k]=G[id];if(!q||q.muere)continue;
    if(fin){if(q.en===en&&q.k===k)q.sale=q.min=v.dia+(0.05+0.3*Math.random())/24;continue;} // cada uno vuelve a lo suyo, a su tiempo
    if(q.en!==en||q.k!==k){q.en=en;q.k=k;v.foto=null;}q.sale=q.min=v.dia+0.2;}
}
const introFuera=js=>js.filter(j=>!enMetro(j));
// un paso. Devuelve "todo" si se la saltaron entera: hay que llevarlos al refugio
function introPaso(p,dt,js){
  if((p.fase===INT_F.espera||p.fase===INT_F.cine)&&!p.malos.length)introCerco(p); // ya están en su lugar, quietos: armar sus cuerpos en el primer cuadro de la escena lo trababa
  if(p.fase===INT_F.espera)return"";
  p.t+=dt;
  for(const e of p.malos)if(e.intro)e.hp=e.max;
  for(const k of p.votos.keys())if(!js.some(j=>j.id===k))p.votos.delete(k);
  const F=introFuera(js),pide=p.votos.size>0&&p.votos.size>=(p.fase===INT_F.cine?js:F).filter(j=>!j.ausente).length;
  if(pide&&[...p.votos.values()].every(v=>v==="todo")){introTermina(p);return"todo";}
  if(p.fase===INT_F.cine){
    p.r=lerp(INT_.cerco.de,INT_.cerco.a,clamp(introHora(p.t)/INT_.cine,0,1));
    if(pide||p.t>=INT_DURA){p.fase=INT_F.huida;p.t=0;p.votos.clear();p.espera=INT_.ataques.espera;p.zarpa=4;p.grupo=0;p.turno=0;p.punto.clear();p.caidas.clear();for(const j of js)j.ahoga=-1;}
    return"";
  }
  for(const j of F){const u=introVa_m(j.st.x,j.st.z);j.intU=u;j.st.inT=Math.max(j.st.inT||0,1.5);let n=p.punto.get(j.id)||0;while(n<INT_TRAMO.length&&u>INT_TRAMO[n]-3){n++;if(j.st.hp>0)j.st.hp=Math.min(hpMax(j.prog),j.st.hp+INT_.cura);}p.punto.set(j.id,n);}
  p.tras=F.reduce((a,j)=>!a||j.intU<a.intU?j:a,null); // los jefes van por el último
  if(!F.length||p.t>INT_.tope){introTermina(p);return"";}
  introGrupos(p,F);introDirige(p,F,dt);
  return"";
}
const INT_COME={apretados:"azote",atrasado:"maletin",manoteo:"manotea",balon:"panza",sirena:"toma"}; // con qué gesto muerde cada una
/* ---- lo que hacen las Pesadillas y los jefes de la intro (los llama pensarEnemigos en vez de su cabeza de siempre) ---- */
function introPiensa(e,dt){
  const p=e.sen?MISR.senal?.hui:MISR.intro;e.prov=e.alert=5;if(!p||!p.r)return;if(p.fase===INT_F.cine)dt*=introRitmo(p.t);
  if(e.intro==="jefe"){introJefe(e,p,dt);return;}
  if(e.intro==="techo"){introAzotea(e,p,dt);return;}
  const C=INT_.despierta,r=p.r+e.lejos;e.pes.t+=dt;
  if(p.fase===INT_F.espera){e.g.position.set(e.x,e.y+(e.air||0),e.z);if(!SIN_DIBUJO)dibujarEnemigo(e);return;}
  const M=INT_.comen,s=p.fase===INT_F.cine?introHora(p.t):INT_.cine;
  if(s>=M.de){ // se le tiran encima a Elisa y ya no la sueltan
    const q=introElias(s),i=p.malos.indexOf(e),d=M.junto*(i%2?1:1.9),x=q.x+Math.cos(e.ang)*d,z=q.z+Math.sin(e.ang)*d,v=pesCamina(e,x,z,M.vel,dt,Math.atan2(q.z-e.z,q.x-e.x))||0;
    if(Math.hypot(x-e.x,z-e.z)<1.6&&e.pes.t>M.cada+(i%3)*0.15)pesPoner(e,INT_COME[e.pes.k]||"anda");
    e.g.position.set(e.x,e.y+(e.air||0),e.z);zAnimate(e,dt,v);if(!SIN_DIBUJO)dibujarEnemigo(e);return;
  }
  const v=pesCamina(e,C.x+Math.cos(e.ang)*r,C.z+Math.sin(e.ang)*r,INT_.cerco.vel,dt,Math.atan2(C.z-e.z,C.x-e.x))||0;
  e.g.position.set(e.x,e.y+(e.air||0),e.z);zAnimate(e,dt,v);if(!SIN_DIBUJO)dibujarEnemigo(e);
}
