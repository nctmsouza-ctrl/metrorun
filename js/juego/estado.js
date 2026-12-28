/* Metrorunners · js/juego/estado.js — progreso guardado y estado del jugador.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Progreso (se guarda) ================= */
// voc: al empezar, un sobreviviente (js/juego/menu.js); después, la vocación que se elige con Rubén (vocacion-ruben.js)
const prog={lvl:1,xp:0,kills:0,voc:PR.vocLocal(),nombre:"",traje:null,tonos:null,sal:{r:0,m:0,n:0,g:0},sexo:null,base:null,trajes:{},cha:null}; // cha: lo que ya conversó con la gente de PM-01 (charlas.js) · sal: salidas (salida.js), r seguidas con vida · m la mejor racha · n en total · g: hasta cuál ya se recibió lo de la compuerta; se cambia entero, nunca por dentro · tonos: el color elegido para cada traje (trajes-color.js) · traje: el elegido (1 a 4, js/juego/trajes.js); null: siempre el último ganado · sexo, base y trajes: trajes-progreso.js
const salLimpia=v=>{const n=k=>Number.isInteger(v?.[k])?Math.max(0,Math.min(v[k],1e6)):0;return{r:Math.min(n("r"),CONFIG.volver.racha.topeMax),m:n("m"),n:n("n"),g:n("g")};};
// v: {s: frases ya dichas, de la más vieja a la más nueva · t: {persona: [cuántos temas, en qué salida fue el último]} · m: lo que le contestó a alguien y se recuerda}
const chaLimpia=v=>{const T={};for(const [k,q] of Object.entries(v?.t||{}))if(Array.isArray(q)&&Number.isInteger(q[0])&&Number.isInteger(q[1]))T[k]=[Math.max(0,Math.min(q[0],99)),q[1]];const L=x=>Array.isArray(x)?x.filter(q=>typeof q==="string"&&q.length<40).slice(-900):[];return{s:L(v?.s),t:T,m:L(v?.m)};};
const PROBADOR={on:false,n:0}; // js/juego/probador.js: mientras está encendido no se guarda nada
try{
  const s=JSON.parse(localStorage.getItem("cv_prog")||"null");
  if(s&&s.lvl>=1){
    prog.lvl=Math.min(CONFIG.jugador.nivelMax,s.lvl|0);
    prog.xp=s.xp|0;
    prog.kills=s.kills|0;
    prog.nombre=nombreLimpio(s.nombre);
    if(Number.isInteger(s.traje)&&s.traje>=1&&s.traje<=4)prog.traje=s.traje;
    prog.tonos=tonosLimpio(s.tonos);
    prog.sal=salLimpia(s.sal);
    Object.assign(prog,{sexo:s.sexo,base:s.base,trajes:s.trajes,cha:chaLimpia(s.cha)});
  }
}catch(e){}
trajesMigra(prog);
// progAparte: el progreso del personaje actual mientras se elige en el menú, o en un duelo o prueba (no se pisa)
let progAparte=null;
function saveProg(){if(PROBADOR.on)return;try{localStorage.setItem("cv_prog",JSON.stringify(progAparte||prog));}catch(e){}if(typeof pjGuarda==="function")pjGuarda();} // el servidor carga este archivo sin la lista de personajes
// un personaje nuevo parte en nivel 1; progVolver: se arrepintió y volvió al menú
function progNuevo(){if(!progAparte)progAparte={...prog};Object.assign(prog,progCero());st.hp=hpMax();st.en=enMax();}
function progVolver(){if(!progAparte)return;Object.assign(prog,progAparte);progAparte=null;st.hp=hpMax();st.en=enMax();}
// partida nueva: reemplaza a la guardada, que queda copiada en cv_gs_antes. El personaje es aparte (personajes-guardados.js)
function partidaNueva(){
  try{const g=localStorage.getItem(GS.key);if(g)localStorage.setItem("cv_gs_antes",g);}catch(e){}
  progAparte=null;prog.cha=null;GS.clear();saveProg(); // y la gente de PM-01 vuelve a presentarse
}
const GS={version:1,key:"cv_gs_v1",
  save(d){if(PROBADOR.on||introNoGuarda()||luzPide()||conPide()||calPide())return false;try{localStorage.setItem(this.key,JSON.stringify(Object.assign({v:this.version},d)));return true;}catch(e){return false;}},
  load(){try{const d=JSON.parse(localStorage.getItem(this.key)||"null");return d&&d.v===this.version?d:null;}catch(e){return null;}},
  clear(){try{localStorage.removeItem(this.key);}catch(e){}}};
const CJ_=CONFIG.jugador;
const need=l=>Math.round((CJ_.xpBase+CJ_.xpPorNivel*l)*(CJ_.xpPeso[0]+CJ_.xpPeso[1]*l));
const hpMax=(pg=prog)=>CJ_.vidaBase+CJ_.vidaPorNivel*(pg.lvl-1);
const enMax=(pg=prog)=>CJ_.energiaBase+CJ_.energiaPorNivel*(pg.lvl-1);
const dmgMul=()=>1+CJ_.danoPorNivel*(prog.lvl-1);

/* ================= Estado del jugador ================= */
const R=0.26,H=1.56,STEP=0.45,EPS=1e-4;
const nuevoEstado=()=>({x:CJ_.inicio.x,y:CJ_.inicio.y,z:CJ_.inicio.z,vx:0,vz:0,vy:0,onGround:false,coyote:0,
buffer:0,airJumps:1,dashes:1,dashT:0,dashCd:0,sliding:false,camina:false,sigilo:false,slideT:0,wallT:0,wallNx:0,wallNz:0,
wallTouch:false,rising:false,trepa:null,trF:0,trU:0,trH:0,trX:0,trY:0,trZ:0,trG:0,trA:0,huT:0,huD:0,huK:0,face:0,sq:1,sqv:0,shake:0,phase:0,bank:0,lean:0,aimT:0,flipT:0,
lead:1,jt:0,jside:0,jlock:false,flipDur:0.55,flipAxis:0,flipDir:1,sta:100,exh:false,staDelay:0,
sprinting:false,mom:0,skidT:0,skidDir:0,turnV:0,acc:0,pface:0,phv:0,
  hp:100,en:100,invuln:0,peso:0,regen:1,inmovil:false,pm:false,viT:0,agT:0,marT:0,tiZ:0,tiU:0,tiD:0,inT:0,quT:0,camT:0,plT:0,plN:0,adT:0,maT:0,puT:0,noT:0,noM:0,baT:0,recT:0,gaR:0,gaF:0,gaX:0,gaY:0,gaZ:0,gaA:0,gaB:0,gaC:0,cd:[0,0,0,0,0]});
const st=nuevoEstado();
const alturaTiro=s=>s.sliding?0.75:s.sigilo?CONFIG.sigilo.tiro:1.38; // m sobre los pies desde donde sale el disparo
const cam={yaw:-0.55,pitch:0.3,fx:CJ_.inicio.x,fy:1.3,fz:CJ_.inicio.z,fov:CONFIG.mundo.campoVision,dist:6.5};
st.hp=hpMax();st.en=enMax();
/* ================= Lista de jugadores (máx. CONFIG.jugador.maxJugadores) =================
   players[0] es siempre el jugador de este PC y envuelve los globales de siempre (st, cam, prog, player, dog):
   el código que solo dibuja o muestra HUD puede seguir usándolos. La simulación (física, IA, daño) recibe el jugador "j".
   fp = vista en primera persona (cambia un poco el movimiento en el suelo). */
const players=[];
players.push({
  id:0,local:true,st,cam,prog,
  cuerpo:typeof player!=="undefined"?player:null,
  perro:typeof dog!=="undefined"?dog:null,
  get fp(){return typeof FP!=="undefined"&&FP;}
});
let _jid=1;
// un jugador suelto (sin meterlo en players[]): así cada sala del servidor lleva su propia lista
function crearJugador(id){
  const j={id,local:false,st:nuevoEstado(),cam:{yaw:-0.55,pitch:0.3},prog:{lvl:1,xp:0,kills:0,trajes:{}},cuerpo:null,perro:null,fp:false,armadura:0};
  j.st.hp=hpMax(j.prog);j.st.en=enMax(j.prog);
  return j;
}
function addPlayer(){
  if(players.length>=CJ_.maxJugadores)return null;
  const j=crearJugador(_jid++);
  players.push(j);
  return j;
}
function removePlayer(j){const i=players.indexOf(j);if(i>0)players.splice(i,1);return i>0;}
const armaduraDe=j=>j.local?((typeof backpack!=="undefined"&&backpack?.armor)||0):(j.armadura||0);
// distancia horizontal al jugador más cercano
function distJugadores(x,z){let d=Infinity;for(const j of players)d=Math.min(d,Math.hypot(x-j.st.x,z-j.st.z));return d;}
function overlaps(b,px,py,pz,h=H){return px+R>b.x0&&px-R<b.x1&&pz+R>b.z0&&pz-R<b.z1&&py+h>b.y0+EPS&&py<b.y1-EPS;}
function toward(vx,vz,tx,tz,step){
  const dx=tx-vx,dz=tz-vz,l=Math.hypot(dx,dz);
  if(l<=step)return[tx,tz];
  return[vx+dx/l*step,vz+dz/l*step];
}
function respawnAt(x,y,z,yaw=-0.55,j=players[0]){
  const st=j.st,cam=j.cam;
  st.x=x;
  st.y=y;
  st.z=z;
  st.vx=st.vz=st.vy=0;
  st.sliding=false;
  st.dashT=0;
  st.sta=100;
  st.exh=false;
  st.jt=0;
  st.jlock=false;
  st.flipT=0;
  torreSuelta(st);
  st.pm=false; // en red, al refugio se llega por pmPoner (red-ciclo.js)
  cam.yaw=yaw;
  st.face=yaw;
}
function respawn(j=players[0]){if(j.local&&j.st.hp<=0&&typeof caerEnCombate==="function"&&caerEnCombate())return;
  if(!j.local)j.caidas=(j.caidas||0)+1; // en el servidor
  if(j.local&&typeof escenas!=="undefined"&&escenas)escenas.respawn();else{const p=redMundo?.prueba?JEFX[redMundo.prueba]?.pruebaEn||ARI.pruebaEn:CJ_.inicio;respawnAt(p.x,p.y,p.z,undefined,j);}}

