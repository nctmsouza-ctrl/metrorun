/* Metrorunners · js/core/bucle.js — gestor de escenas, mochila, teclas globales y bucle principal (va al final).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Bucle ================= */
let last=performance.now(),acc=0;const FIX=1/60;const PS={x:0,y:0,z:0},IP={x:0,y:0,z:0},_inp2={};
backpack=createMetroBackpack(st,hpMax,enMax,toast,{cambio:()=>inventario.refrescar(),usado:gestoPide});
backpack.begin();
function saveSession(){
  pjGuarda();
  if(typeof GS==="undefined"||!GS||redAjena()||cazPrueba()||rescPrueba()||typeof AVZ!=="undefined"&&AVZ.prueba)return; // la partida de otro no toca la guardada aquí
  const prev=GS.load()||{};
  GS.save({
    ...prev,
    scene:escenas?escenas.current:"superficie",
    metroZone:escenas?.metroBase?escenas.metroBase.zone:"surface",
    bag:backpack.exportState(),
    savedAt:Date.now()
  });
}
// bandeja: lo que se abre al lado (mueble, bulto o alijo); con ella el mundo no se detiene
function openBackpack(atBench=false,bandeja=null){
  if(st.inmovil||!started||paused||BM.on||introCine()||!$("invita").hidden)return;
  if(!inventario.abierto)sfx("mochila");
  paused=true;
  mouseL=false;
  for(const key in keys)keys[key]=false;
  for(const key in pressedK)delete pressedK[key];
  if(locked())document.exitPointerLock();
  inventario.abrir(atBench,bandeja);
}
function closeBackpack(){
  if(!inventario.abierto)return;
  inventario.cerrar();
  saveSession();
  paused=false;
  lockPtr();
}

$("backpackClose").addEventListener("click",closeBackpack);
addEventListener("keydown",e=>{
  if(e.repeat||!started)return;
  if(e.code==="KeyI"||(e.code==="Escape"&&inventario.abierto)){
    e.preventDefault();
    if(inventario.abierto)closeBackpack();else openBackpack();
  }else if(e.code==="KeyH"&&!paused&&!st.inmovil){
    if(backpack.use(!backpack.quantity("medkit")&&backpack.quantity("venda")?"venda":"medkit"))saveSession();
  }
});
escenas=createSceneManager({
  THREE,scene,player,dog,camera,st,respawnAt,toast,openBackpack,
  surfaceQueryBoxes:qBoxesSurface,
  surfaceUpdate(dt){
    updFX(dt);cierreMueve(dt);
    updLights(dt);
    updZone(dt);
    CICLO.aplicar(luzInt);updEntorno();
    if(typeof TORMENTA!=="undefined")TORMENTA.aplicar(dt*(INT.lento||1));
    introAmbiente();
    sudarioNiebla(dt);
    dueloVista(dt);
    if(typeof skyDome!=="undefined")skyDome.update(dt);
    updArq(dt);
    arbolesPaso(dt);pastoPaso();fachadasPaso(dt);utileriaPaso(dt);repetidosPaso(dt);
    updShadow(st.x,st.z);
  },
  onSave:saveSession
});
alijoInstalar();vestidorInstalar();conductorInstalar();enfermeriaInstalar();oficiosInstalar();vecinosInstalar();charlasInstalar();recibeInstalar();rescInstalar();zonasInstalar();piezasInstalar();zmInstalar();rachaInstalar();cierreInstalar();portonInstalar();pendInstalar();encInstalar();tableroInstalar();introInstalar();lineaInstalar();kimInstalar();bocaInstalar();filtroInstalar();senalInstalar();caceriaInstalar();calleInstalar();
pmInstalar(escenas);
// sin esto, la primera bajada congela el juego varios segundos
function prepararRefugio(){
  if(escenas.current!=="superficie")return;
  programas(escenas.metroScene,escenas.metroScene).then(()=>{prepararRefugio.listo=true;});
}
if(!SIN_DIBUJO&&MAIPU_REAL_ON)escDibuja();
if(!SIN_DIBUJO){acabadoCapas();acabadoPasos(AQM);acabadoPasos(TVM);acabadoBordes(scene);acabadoBordes(escenas.metroScene);}
window.__cv={
  escenas,backpack,metroBase:escenas.metroBase,saveSession,
  MAIPU_DATA,MAIPU_MAP,
  DUS,ALODM,updArq,setQuality,dog,st,prog,enemies,P,addXP,trySkill,AR,boxes,
  cam,players,simSemilla,addPlayer,removePlayer,spawnEnemy,scene,camera,legL,legR,FL,player,CJ,TJ,renderer,CAMPS,INTR,USE,FIRES,
  THREAT,perception:{emitNoise,enemyCanSee,NOISES},groups:{campAlert,updateCampGroups},
  red,otros,audio:{getAudioVol,isAudioMuted,setAudioVol,toggleMute,getMusicaVol,setMusicaVol,sfx,updAudio}
};
// salto y deslizamiento apretados que aún no vio la física: en monitores de más de 60 Hz hay cuadros sin paso de física,
// y la pulsación se guarda hasta el siguiente (antes se perdía)
let pendSalto=false,pendDesliza=false;
// las partes de cada cuadro, en orden: si una se cae queda anotada y las demás siguen (js/core/fallas.js)
const CUADRO_MUNDO=[["updCiclo",dt=>updCiclo(dt)],["updAvanzadas",dt=>updAvanzadas(dt)],["updEstanque",(dt,inp)=>updEstanque(dt,inp)],["updConductor",dt=>updConductor(dt)],["updLinea",dt=>updLinea(dt)],["updFiltro",dt=>updFiltro(dt)],["updSenal",dt=>updSenal(dt)],["updCaceria",dt=>updCaceria(dt)],["updRescates",dt=>updRescates(dt)],["updZonasPM",dt=>updZonasPM(dt)],["updVecinos",dt=>updVecinos(dt)],["updPend",dt=>updPend(dt)],["updEnc",dt=>updEnc(dt)],["updSalida",dt=>updSalida(dt)],["updMinijuego",dt=>updMinijuego(dt)],["updMisionesRed",()=>updMisionesRed()],["updHab",dt=>updHab(dt)],["updComunidades",dt=>updComunidades(dt)],["updDialogos",dt=>updDialogos(dt)],["updCalle",dt=>updCalle(dt)],["inventario.cuadro",dt=>inventario.cuadro(dt)]];
const CUADRO_VISTA=[["montaCuadro",dt=>montaCuadro(dt)],["animate",(dt,inp)=>animate(dt,inp)],["updOtros",dt=>updOtros(dt)],["senDespues",()=>senDespues()],["ctnDespues",dt=>ctnDespues(dt)],["updCamera",(dt,inp)=>updCamera(dt,inp)],["updRescEscena",(dt,inp)=>updRescEscena(dt,inp)],["updIntro",dt=>updIntro(dt)],["updOficio",dt=>updOficio(dt)],["VESTIDOR.upd",dt=>VESTIDOR.upd(dt)],["updTablero",dt=>updTablero(dt)],["updAhora",dt=>updAhora(dt)],["updLinterna",()=>updLinterna()],["updParts",dt=>updParts(dt*(INT.lento||1))],["updAmbient",dt=>updAmbient(dt)],["updAudio",dt=>{if(typeof updAudio==="function")updAudio(dt);}],["escenas.update",dt=>escenas.update(dt)],["updPopups",dt=>updPopups(dt)],["hud",dt=>hud(dt)],["updPuertas",dt=>updPuertas(dt)],["pesDibuja",()=>pesDibuja()],["clavado",dt=>CLAVO.anda(dt)],["ctnVuelve",()=>ctnVuelve()],["polDibuja",dt=>polDibuja(dt)]];
function frame(now){
  requestAnimationFrame(frame);prepPaso();
  // el navegador puede marcar el primer cuadro con una hora anterior a "last": sin el máximo, dt sale negativo y la animación explota
  let dt=Math.max(0,(now-last)/1000);last=now;if(dt>0.1)dt=0.1;
  const inp=readInput();
  if(PUERTA.entra)for(const k in inp)if(k!=="panelPressed")inp[k]=typeof inp[k]==="number"?0:false; // todavía en negro: nadie camina ni dispara a ciegas
  if(!started&&!enRed&&vistaPrevia.mundoDescansa()){vistaPrevia.cuadro(dt);return;} // el menú tapa el juego: nada de simular ni dibujar lo que no se ve
  cuida("minijuegoEntrada",minijuegoEntrada,inp);cuida("dlgEntrada",dlgEntrada,inp,dt);cuida("introEntrada",introEntrada,inp,dt);
  if(AR.pasoE)cuida("golpePaso",golpePaso,inp);
  if(started&&inp.panelPressed){togglePanel();}
  if(started&&$("invita").hidden&&inp.mapPressed&&!panel.classList.contains("on")){toggleBigMap();}
  if(started&&!paused&&inp.usePressed){cuida("usar",doUse);}
  if(started&&!paused&&inp.backpackPressed){openBackpack();}
  if(enRed){
    cuida("red",redCuadro,dt,inp);
    if(st.inmovil||torreOcupado(st)){AR.apunta=AR.apretado=false;AR.pide=0;if((inp.s4||inp.s5)&&!paused)habCaida(inp.s5?4:3);}
    else if(started&&!paused&&!red.caida&&!panel.classList.contains("on")){cuida("armasEntrada",armasEntrada,inp);cuida("habEntrada",habEntrada,inp);}
    if(!red.pausa)cuida("combate",updCombat,dt);
  }
  else if(started&&(!paused||inventario.sigue)){
    if(paused)for(const k in inp)inp[k]=typeof inp[k]==="number"?0:false; // saqueando: quieto, con el mundo andando
    acc+=dt;let first=true,n=0;
    pendSalto=pendSalto||inp.jumpPressed;pendDesliza=pendDesliza||inp.slidePressed;
    while(acc>=FIX&&n<6){
      PS.x=st.x;
      PS.y=st.y;
      PS.z=st.z;
      const i2=Object.assign(_inp2,inp);
      i2.jumpPressed=pendSalto;
      i2.slidePressed=pendDesliza;
      pendSalto=pendDesliza=false;
      if(!first)i2.reset=false;
      cuida("physics",()=>{if(!torreMover(st,FIX,i2,prog.voc))physics(FIX,i2);});
      first=false;
      acc-=FIX;
      n++;
    }
    if(n===6)acc=0;
    if(st.inmovil||torreOcupado(st)){AR.apunta=AR.apretado=false;AR.pide=0;if((inp.s4||inp.s5)&&!paused)habCaida(inp.s5?4:3);} // en el suelo o trepando se suelta el arma
    else if(!paused&&!panel.classList.contains("on")){cuida("armasEntrada",armasEntrada,inp);cuida("habEntrada",habEntrada,inp);}
    cuida("combate",updCombat,dt);
  }else pendSalto=pendDesliza=false;
  for(const [n,f] of CUADRO_MUNDO)cuida(n,f,dt,inp);
  {const al=(started&&!paused)||enRed?clamp(acc/FIX,0,1):1,jx=st.x-PS.x,jy=st.y-PS.y,jz=st.z-PS.z;
   if(jx*jx+jy*jy+jz*jz>9||PS.x===0&&PS.z===0){IP.x=st.x;IP.y=st.y;IP.z=st.z;}else{IP.x=PS.x+jx*al;IP.y=PS.y+jy*al;IP.z=PS.z+jz*al;}
   if(enRed){IP.x+=red.err.x;IP.y+=red.err.y;IP.z+=red.err.z;}}
  for(const [n,f] of CUADRO_VISTA)cuida(n,f,dt,inp);
  // mientras el menú se abre, el mundo se dibuja 1 de cada 8 cuadros para dejar cargados sus materiales; después descansa (inicio-escena.js)
  // y mientras se preparan los programas de la calle no se dibuja: esperarlos detendría la página
  const listo=mundoListo();
  const tapa=started&&puertaEntrada();
  if(started?tapa?PREP.post:listo||!introEspera():listo&&(!vistaPrevia.cubre||++vistaPrevia.salto%(PUERTA.falta?2:8)===0)){
    const ensaya=introEspera(); // si el tope del fundido o de la espera se cumplió con piezas sin estrenar, siguen entrando de a pocas
    if(started?tapa||ensaya||PUERTA.falta:vistaPrevia.cubre)cuida("dibujo",puertaDeAPocos,()=>ensaya?introEnsaya(()=>renderPost(dt)):renderPost(dt),tapa?CONFIG.mundo.entradaPaso:undefined);else cuida("dibujo",renderPost,dt);
  }
  vistaPrevia.cuadro(dt); // encima, el andén del menú
}
requestAnimationFrame(frame);
