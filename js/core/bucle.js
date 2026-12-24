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
    if(backpack.use("medkit"))saveSession();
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
    updShadow(st.x,st.z);
  },
  onSave:saveSession
});
alijoInstalar();oficioInstalar(escenas.get("metro-pm01").interactables);conductorInstalar();enfermeriaInstalar();oficiosInstalar();rescInstalar();zonasInstalar();pendInstalar();tableroInstalar();introInstalar();filtroInstalar();senalInstalar();caceriaInstalar();calleInstalar();
pmInstalar(escenas);
// deja compilando los materiales de una escena, con el personaje y sus luces adentro. El programa depende de cuántas luces hay: sin ellas se
// compila todo de nuevo para una cuenta que no existe, y el juego se pega unos 10 s (pasaba al cargar una Pesadilla estando en PM-01)
// lo que espera sus imágenes (matPiel) queda fuera: compilado sin ellas, habría que hacerlo otra vez al llegar
function conListos(S,f){const L=[];S.traverse(o=>{const m=o.material;if(m&&!Array.isArray(m)&&!m.visible){L.push([o,m]);o.material=undefined;}});try{return f();}finally{for(const [o,m] of L)o.material=m;}}
function compilarEn(S){
  const L=[player,pluces,dog].filter(o=>o.parent!==S),antes=L.map(o=>o.parent),rt=renderer.getRenderTarget();
  for(const o of L)S.add(o);
  renderer.setRenderTarget(rtS);conListos(S,()=>renderer.compile(S,camera));renderer.setRenderTarget(rt);
  L.forEach((o,i)=>antes[i]&&antes[i].add(o));
}
// sin esto, la primera bajada congela el juego varios segundos
function prepararRefugio(){
  if(escenas.current!=="superficie")return;
  compilarEn(escenas.metroScene);prepararRefugio.listo=true;
}
if(!SIN_DIBUJO){acabadoCapas();acabadoPasos(AQM);acabadoPasos(TVM);acabadoBordes(scene);acabadoBordes(escenas.metroScene);}
window.__cv={
  escenas,backpack,metroBase:escenas.metroBase,saveSession,
  MAIPU_DATA,MAIPU_MAP,
  DUS,ALODM,updArq,setQuality,dog,st,prog,enemies,P,addXP,trySkill,AR,boxes,
  cam,players,simSemilla,addPlayer,removePlayer,spawnEnemy,scene,camera,legL,legR,FL,player,CJ,TJ,renderer,CAMPS,INTR,USE,ANX,FIRES,
  BEAMS,MR,THREAT,perception:{emitNoise,enemyCanSee,NOISES},groups:{campAlert,updateCampGroups},
  red,otros,audio:{getAudioVol,isAudioMuted,setAudioVol,toggleMute,getMusicaVol,setMusicaVol,sfx,updAudio}
};
// salto y deslizamiento apretados que aún no vio la física: en monitores de más de 60 Hz hay cuadros sin paso de física,
// y la pulsación se guarda hasta el siguiente (antes se perdía)
let pendSalto=false,pendDesliza=false;
function frame(now){
  requestAnimationFrame(frame);tarjetaPaso();
  // el navegador puede marcar el primer cuadro con una hora anterior a "last": sin el máximo, dt sale negativo y la animación explota
  let dt=Math.max(0,(now-last)/1000);last=now;if(dt>0.1)dt=0.1;
  const inp=readInput();
  if(!started&&!enRed&&vistaPrevia.mundoDescansa()){vistaPrevia.cuadro(dt);return;} // el menú tapa el juego: nada de simular ni dibujar lo que no se ve
  minijuegoEntrada(inp);dlgEntrada(inp,dt);introEntrada(inp,dt);
  if(started&&inp.panelPressed){togglePanel();}
  if(started&&$("invita").hidden&&inp.mapPressed&&!panel.classList.contains("on")){toggleBigMap();}
  if(started&&!paused&&inp.usePressed){doUse();}
  if(started&&!paused&&inp.backpackPressed){openBackpack();}
  if(enRed){
    redCuadro(dt,inp);
    if(st.inmovil||torreOcupado(st)){AR.apunta=AR.tensando=AR.apretado=false;AR.pide=0;if(inp.s4&&!paused)habCaida();}
    else if(started&&!paused&&!red.caida&&!panel.classList.contains("on")){armasEntrada(inp);habEntrada(inp);}
    if(!red.pausa)updCombat(dt);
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
      if(!torreMover(st,FIX,i2,prog.voc))physics(FIX,i2);
      first=false;
      acc-=FIX;
      n++;
    }
    if(n===6)acc=0;
    if(st.inmovil||torreOcupado(st)){AR.apunta=AR.tensando=AR.apretado=false;AR.pide=0;if(inp.s4&&!paused)habCaida();} // en el suelo o trepando se suelta el arma
    else if(!paused&&!panel.classList.contains("on")){armasEntrada(inp);habEntrada(inp);}
    updCombat(dt);
  }else pendSalto=pendDesliza=false;
  updCiclo(dt);
  updAvanzadas(dt);updEstanque(dt,inp);updConductor(dt);updFiltro(dt);updSenal(dt);updCaceria(dt);updRescates(dt);updZonasPM(dt);updPend(dt);updSalida(dt);updMinijuego(dt);updMisionesRed();updHab(dt);updComunidades(dt);updDialogos(dt);updCalle(dt);inventario.cuadro(dt);
  {const al=(started&&!paused)||enRed?clamp(acc/FIX,0,1):1,jx=st.x-PS.x,jy=st.y-PS.y,jz=st.z-PS.z;
   if(jx*jx+jy*jy+jz*jz>9||PS.x===0&&PS.z===0){IP.x=st.x;IP.y=st.y;IP.z=st.z;}else{IP.x=PS.x+jx*al;IP.y=PS.y+jy*al;IP.z=PS.z+jz*al;}
   if(enRed){IP.x+=red.err.x;IP.y+=red.err.y;IP.z+=red.err.z;}}
  animate(dt,inp);updOtros(dt);updCamera(dt,inp);updRescEscena(dt,inp);updIntro(dt);updOficio(dt);updTablero(dt);updLinterna();updParts(dt*(INT.lento||1));updAmbient(dt);if(typeof updAudio==="function")updAudio(dt);escenas.update(dt);updPopups(dt);hud(dt);updPuertas(dt);
  pesDibuja();polDibuja(dt);
  // mientras el menú se abre, el mundo se dibuja 1 de cada 8 cuadros para dejar cargados sus materiales; después descansa (inicio-escena.js)
  if(started||!vistaPrevia.cubre||++vistaPrevia.salto%8===0)renderPost(dt);
  vistaPrevia.cuadro(dt); // encima, el andén del menú
}
requestAnimationFrame(frame);
