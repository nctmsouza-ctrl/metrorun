/* Metrorunners · js/core/red-comun.js — lo que comparten el servidor de la partida y el navegador: vocaciones, formato de los mensajes
   y el paso de simulación de un jugador. Se carga también en Node (sim/cargar-mundo.js): aquí no va nada de pantalla.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const RED_VERSION=142; // subirlo si cambia el formato de los mensajes
// vocaciones del menú. rol y desc: qué hace en el equipo, en dos palabras y en una línea. Artista se juega por una de sus dos ramas: lo que se guarda y viaja por la red es el id de la rama.
const VOCACIONES=[
  {id:"atleta",nombre:"Atleta",color:"#d9682a",icono:"img/retratos/athlete.jpg",rol:"Velocidad",desc:"Corre más que nadie, embiste y tiende cables para el equipo."},
  {id:"ingeniero",nombre:"Ingeniero",color:"#d6a83c",icono:"img/retratos/engineer.jpg",rol:"Defensa",desc:"Pone torretas, protege al equipo y vuela con su gancho."},
  {id:"medica",nombre:"Médica",color:"#4fae80",icono:"img/retratos/medic.jpg",rol:"Curación",desc:"Cura a distancia, limpia el aire y levanta a los caídos."},
  {id:"veterinario",nombre:"Veterinario",color:"#3fa5b1",icono:"img/retratos/vet.jpg",rol:"Rastreo",desc:"Su perro muerde, levanta a los caídos y guía en las cacerías."},
  {id:"artista",nombre:"Artista",rol:"Distracción",color:"#cf4f9f",ramas:[
    {id:"grafitera",nombre:"Grafitera",color:"#cf4f9f",icono:"img/retratos/artist.jpg",rol:"Cegar",desc:"Ciega con pintura, frena a tiros y pinta refugios."},
    {id:"cantante",nombre:"Músico",color:"#a77bd0",icono:"img/retratos/singer.jpg",rol:"Atraer",desc:"Empuja con sonido, atrae a la horda y apura las recargas."}
  ],icono:"img/retratos/artist.jpg"}
];
for(const v of VOCACIONES)for(const r of v.ramas||[])r.padre=v;
// datos de una vocación jugable; null si no existe ("artista" a secas, de partidas viejas, es grafitera)
function vocInfo(id){
  if(id==="artista")id="grafitera";
  for(const v of VOCACIONES){if(v.ramas){const r=v.ramas.find(q=>q.id===id);if(r)return r;}else if(v.id===id)return v;}
  return SOBREV.get(id)||null; // todavía sin vocación
}
const jugadorNombre=j=>j.nombre||"Jugador "+j.id;
/* ---- comandos: lo que el jugador aprieta en un paso de 1/60 s ----
   [número, ix, iz, botones, giro de cámara, usar, de qué momento son las criaturas que veía (s del servidor; cuerpos-solidos.js)]   usar: 0 nada · n botón E del punto USE[n-1] · -n botón Q del mismo · PU_BASE o más: puerta (puertas.js) */
const RED_BOT={salto:1,saltoSost:2,desliza:4,deslizaSost:8,sprint:16,fp:32,reinicio:64,apunta:128,sigilo:256,camina:512,recarga:1024,tapado:2048};
const _rinp={};
// valores que deciden el movimiento: el servidor se los manda a su dueño y el navegador los compara con lo que predijo
const RED_FIS=["x","y","z","vx","vy","vz","face","coyote","buffer","airJumps","dashes","dashT","dashCd","slideT","wallT","wallNx","wallNz",
"flipT","flipDur","flipAxis","flipDir","lead","jt","jside","sta","staDelay","mom","skidT","skidDir","cutA","plantT","plantDir","cutCool","aimT",
"trF","trU","trH","trX","trY","trZ","trG","trA","trN","huT","huD","huK", // trepar la Torre: torre-mover.js
"peso","regen","viT","agT","marT", // red-ciclo.js · agT: agarrado por el Ariete · marT: mareado por La Camilla
"tiZ","tiU","tiD","inT","quT","camT","plT","plN","adT","maT","puT","noT","baT","gaR",...GAN_ST]; // habilidades.js: tirolesa (cuál, avance, sentido), correr sin cansarse (huida y Señal), espera del quiebre, camuflaje, placa (segundos y golpes que le quedan), urgencia, marcha, arma a punto, no me botan y balas de pintura · gancho.js: espera y viaje
const RED_FIS_B=["onGround","sliding","wallTouch","rising","jlock","exh","sprinting","sigilo","inmovil","pm","camina","arrastra"]; // arrastra: caído, pero puede moverse por el suelo · pm: está en el refugio PM-01
// lo que necesita el cuerpo de otro jugador para verse y animarse
const RED_VER=["x","y","z","vx","vy","vz","face","sq","flipT","flipDur","flipAxis","flipDir","lead","jt","jside","skidT","cutA","plantT","plantDir","dashT","aimT","trF","trA","camT","plN","adT","maT","puT","noT","baT","gaF","gaX","gaY","gaZ","recT","viT","tiZ","agT"]; // recT: s que lleva recargando, para que los demás le vean la mano en el cargador
const RED_VER_B=["onGround","sliding","wallTouch","sprinting","sigilo","inmovil","pm","camina","arrastra"];
const red5=v=>Math.round((v||0)*1e5)/1e5;
function redLeer(s,num,log){let b=0;log.forEach((k,i)=>{if(s[k])b|=1<<i;});const a=num.map(k=>red5(s[k]));a.push(b);return a;}
function redPoner(s,num,log,a){num.forEach((k,i)=>{s[k]=a[i];});const b=a[num.length];log.forEach((k,i)=>{s[k]=!!(b&1<<i);});s.trepa=s.trF>0?s.trA:null;}
function redComandoValido(c){
  return Array.isArray(c)&&(c.length===6||c.length===7)&&c.every(Number.isFinite)&&Number.isInteger(c[0])&&Math.abs(c[1])<=1&&Math.abs(c[2])<=1&&
    Number.isInteger(c[3])&&c[3]>=0&&c[3]<4096&&Math.abs(c[4])<1e6&&Number.isInteger(c[5])&&(Math.abs(c[5])<=USE.length||trepaComando(c[5])||c[5]===EMBESTIDA||c[5]===CUERDA||c[5]===QUIEBRE||c[5]===MONTA_SUBE||c[5]===MONTA_PEGA||ganchoComando(c[5])||c[5]>=PM_USO&&c[5]<PM_USO+PMR.pasos.length||puertaComandoValido(c[5]));
}
// a dónde lleva un punto de uso (ascensor, puerta): null si no mueve a nadie (por ejemplo, si solo da un aviso).
// Sin corriente en la Torre, ["hueco", piso]: se trepa (torre-mover.js).
function redDestino(n){
  const u=USE[Math.abs(n)-1],f=u&&(n>0?u.fn:u.alt);
  if(!f||u.sinRed||u.propia||u.pm!==undefined)return null; // propia: solo le pasa al jugador de ese PC
  tpCaptura=[];
  try{f();return tpCaptura.hueco>=0?["hueco",tpCaptura.hueco]:tpCaptura[0]||null;}finally{tpCaptura=null;}
}
// un paso del jugador "j" con el comando "c": idéntico en servidor y navegador, para que la predicción acierte
function redPaso(j,c,dt){
  enPaso=true;cajasRefugio=j.st.pm?PMR.cajas:null;
  try{redPasoYa(j,c,dt);}finally{enPaso=false;cajasRefugio=null;}
}
function redPasoYa(j,c,dt){
  const s=j.st,b=c[3];
  j.cam.yaw=c[4];j.solT=c[6]||0;j.fp=!!(b&RED_BOT.fp);
  if(c[5]>=PU_BASE){if(!puertaComando(s,c[5]))j.puMal=((c[5]-PU_BASE)>>2)+1;} // rechazada: se le recuerda cómo está
  else if(trepaComando(c[5])){const n=c[5]-TREPA_SUBE,baja=n&1;if(baja||!misionCarga(j))trepaEmpezar(s,baja?-1:1,n>>1);}
  else if(c[5]>=PM_USO){const a=pmDestino(s,c[5]-PM_USO);if(a){pmPoner(s,a);cajasRefugio=s.pm?PMR.cajas:null;}}
  else if(c[5]===EMBESTIDA){if((j.vocacion||prog.voc)==="atleta")cargaSalta(s,c[4]);}
  else if(c[5]===CUERDA){if(!misionCarga(j))cuerdaEmpezar(s);}
  else if(c[5]===QUIEBRE){if((j.vocacion||prog.voc)==="atleta"&&habTiene("extra",j.prog))quiebreSalta(s,c[4],c[1],c[2]);}
  else if(c[5]===MONTA_SUBE)j.monPide=true;
  else if(c[5]===MONTA_PEGA)j.monPega=true;
  else if(ganchoComando(c[5])){if((j.vocacion||prog.voc)==="ingeniero"&&habTiene("definitiva",j.prog)&&!misionCarga(j))ganchoTira(s,...ganchoLee(c[5]));}
  else if(c[5]&&!s.pm){
    const u=USE[Math.abs(c[5])-1];
    const d=u&&Math.hypot(u.x-s.x,u.z-s.z)<u.r+1&&Math.abs(u.y-s.y)<(u.height||3)+0.1?redDestino(c[5]):null;
    if(d&&d[0]==="hueco")huecoEmpezar(s,d[1],misionCarga(j));
    else if(d)ponerEn(s,d[0],d[1],d[2],d[3]);
  }
  _rinp.ix=c[1];_rinp.iz=c[2];
  _rinp.jumpPressed=!!(b&RED_BOT.salto);_rinp.jumpHeld=!!(b&RED_BOT.saltoSost);
  _rinp.slidePressed=!!(b&RED_BOT.desliza);_rinp.slideHeld=!!(b&RED_BOT.deslizaSost);
  _rinp.sprintHeld=!!(b&RED_BOT.sprint);_rinp.sigilo=!!(b&RED_BOT.sigilo);_rinp.camina=!!(b&RED_BOT.camina);_rinp.reset=!!(b&RED_BOT.reinicio)&&!s.inmovil&&!(j.sala?j.sala.mundo.duelo:enRed&&red.duelo);
  if(b&RED_BOT.apunta)s.aimT=0.15;else if(s.aimT>0)s.aimT=Math.max(0,s.aimT-dt); // disparando o apuntando, el cuerpo mira hacia la cámara
  if(b&RED_BOT.tapado&&!j.sala?.mundo.duelo&&(j.tapado=(j.tapado||0)+dt)<CONFIG.red.tapado)s.invuln=Math.max(s.invuln||0,1); // recién entró y todavía ve negro (puertaEntrada): nadie lo golpea
  s.recT=b&RED_BOT.recarga&&!s.inmovil?(s.recT||0)+dt:0;
  if(torreMover(s,dt,_rinp,j.vocacion||prog.voc))return;
  physics(dt,_rinp,j);
  if(MISR.estanque&&!s.pm)estanqueNada(MISR.estanque,s,dt);
  if(b&RED_BOT.apunta)s.face=c[4];
  // jugando solo, estas dos cosas las hace el dibujo (camara.js, personajes-anim.js); en red van por paso para que no dependan del monitor
  if(s.flipT>0)s.flipT-=dt;
  if(s.wallTouch&&!s.onGround){
    let d=Math.atan2(s.wallNx,s.wallNz)-s.face;
    while(d>Math.PI)d-=6.283;
    while(d<-Math.PI)d+=6.283;
    s.face+=d*Math.min(1,12*dt);
  }
}
// aplastamiento al saltar y caer (mismo resorte que animate): en el servidor, para que los demás lo vean
function redResorte(s,dt){s.sqv+=(1-s.sq)*180*dt;s.sqv*=Math.max(0,1-14*dt);s.sq+=s.sqv*dt;}
// avisos de lo que un jugador hace con las manos (js/juego/red-gestos.js): el servidor solo los reparte
const redGestosValidos=k=>Array.isArray(k)&&k.length<=8&&k.every(a=>Array.isArray(a)&&a.length>=1&&a.length<=5&&a.every(v=>Number.isInteger(v)&&v>=0&&v<1000)&&a[0]>=1&&a[0]<=11);
// punto de aparición número n, al lado del inicio y sin caer dentro de algo
function redAparicion(n,p=CJ_.inicio){
  const d=CONFIG.red.separacion;
  for(let k=n;k<n+12;k++){
    const x=p.x+(k%2?1:-1)*Math.ceil(k/2)*d;
    if(!qBoxes(x-1,x+1,p.z-1,p.z+1).some(b=>overlaps(b,x,p.y+0.02,p.z)))return {x,y:p.y,z:p.z};
  }
  return p;
}
// resumen de las cajas de colisión: si el mapa del navegador y el del servidor difieren, no se puede jugar juntos
function redHuella(){
  let h=2166136261;
  for(const L of [boxes,PMR.cajas||[]])for(const b of L)if(!b.movil)for(const v of [b.x0,b.x1,b.y0,b.y1,b.z0,b.z1]){h^=Math.round(v*1000);h=Math.imul(h,16777619);}
  return boxes.length+":"+(PMR.cajas||[]).length+":"+(h>>>0);
}
