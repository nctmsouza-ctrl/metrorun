/* Metrorunners · js/core/entrada.js — teclado, mouse y mando.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Entrada ================= */
const keys={},pressedK={};
const GAMEKEYS=["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS",
"KeyD","KeyR","KeyX","KeyG","ShiftLeft","ShiftRight","KeyC",CONFIG.sigilo.tecla,"Digit1",...Object.values(CONFIG.habilidades.teclas)];
addEventListener("keydown",e=>{
  if(!started||!$("invita").hidden||e.target?.tagName==="TEXTAREA"||e.target?.type==="text"||!$("backpack").hidden)return;
  if(e.code==="Escape"&&!e.repeat&&typeof panel!=="undefined"&&panel.classList.contains("on")){e.preventDefault();togglePanel();return;}
  if(e.code!=="KeyT"&&panel.classList.contains("on"))return; // flechas, espacio y Enter mueven la ventana de Ajustes
  if(GAMEKEYS.includes(e.code))e.preventDefault();
  if(e.code==="KeyT"&&!e.repeat){togglePanel();return;}
  if(e.code==="KeyV"&&!e.repeat){setFP(!FP);return;}
  if(paused&&Object.values(CONFIG.habilidades.teclas).includes(e.code))return;
  if(e.code==="KeyQ"&&!e.repeat&&useCur&&useCur.alt){if(enRed)redUsarTecla(-1);else{useCur.alt();sfx("interact");}return;} // BAJAR en el ascensor; lejos de ahí, habilidad
  if(e.code==="KeyE"&&!e.repeat){keys.KeyE=true;doUse();return;}
  if(e.code==="KeyY"&&!e.repeat&&!paused){munPasa();return;}
  if(!keys[e.code])pressedK[e.code]=true;keys[e.code]=true;});
addEventListener("keyup",e=>{keys[e.code]=false;});
addEventListener("blur",()=>{for(const k in keys)keys[k]=false;mouseL=mouseR=false;mouseDrag=false;});
let mouseL=false,mouseR=false,mouseDrag=false; // mouseR: clic derecho sostenido, apunta
const locked=()=>document.pointerLockElement===canvas;
canvas.addEventListener("mousedown",e=>{
  if(locked()){
    if(e.button===0)mouseL=true;
    if(e.button===2)mouseR=true;
  }else mouseDrag=true;
});
addEventListener("mouseup",e=>{if(e.button===2)mouseR=false;else{mouseL=false;mouseDrag=false;}});
canvas.addEventListener("contextmenu",e=>e.preventDefault());
addEventListener("mousemove",e=>{
  if(locked()||mouseDrag){
    const mx=clamp(e.movementX||0,-120,120),my=clamp(e.movementY||0,-120,120);
    const sn=0.0028*P.sens*(1-AR.ap*(AR.mira?0.72:0.4)); // apuntando, la mira se mueve más fino
    cam.yaw-=mx*sn;
    cam.pitch=clamp(cam.pitch+my*sn,PMIN(),PMAX());
  }
});
canvas.addEventListener("wheel",e=>{
  if(typeof started==="undefined"||!started||paused||BM.on||panel.classList.contains("on")||!$("backpack").hidden)return;
  e.preventDefault();
  const dir=Math.sign(e.deltaY);
  if(!dir)return;
  if(dir<0){
    if(!FP){
      const next=P.camDist-0.5;
      if(next<2.45){setFP(true);}
      else{P.camDist=clamp(Math.round(next*2)/2,2.5,12);saveP();}
    }
  }else{
    if(FP){setFP(false);P.camDist=2.5;saveP();}
    else{P.camDist=clamp(Math.round((P.camDist+0.5)*2)/2,2.5,12);saveP();}
  }
  if(typeof inputs!=="undefined"&&inputs.camDist){
    inputs.camDist[0].value=P.camDist;
    inputs.camDist[1].textContent=String(P.camDist);
  }
},{passive:false});
let gpPrev=[],gpId=null;
let postura=0,_sprAntes=false; // 0 normal · 1 caminar · 2 agachado. Cada toque pasa a la siguiente
function doUse(){if(paused||CIC.cerca)return; // al lado de un caído, mantener E es levantarlo
if(useCur&&useCur.monta){useCur.fn();return;}if(monVe)return;
tocaUso(useCur);if(enRed&&useCur)redUsarTecla(1);else if(useCur){useCur.fn();if(!useCur.puerta&&!useCur.mudo&&typeof sfx==="function")sfx("interact");}else if(!avanzadaSoltar()&&!pzSoltar())toast("NADA CERCA PARA USAR");}
addEventListener("gamepadconnected",e=>{gpId=e.gamepad.index;gpPrev=[];if(typeof toast==="function"&&started)toast("MANDO CONECTADO · "+(e.gamepad.id||"XBOX"),"#7ae8ff");});
addEventListener("gamepaddisconnected",e=>{if(e.gamepad.index===gpId){gpId=null;gpPrev=[];if(typeof toast==="function"&&started)toast("MANDO DESCONECTADO","#ffb347");}});
function readInput(){
  const inp={
    ix:0,iz:0,jumpPressed:false,jumpHeld:false,slidePressed:false,slideHeld:false,sprintHeld:false,camina:false,sigilo:false,
    reset:false,cx:0,cy:0,s1:false,s2:false,s3:false,s4:false,s5:false,usePressed:false,backpackPressed:false,mapPressed:false,panelPressed:false,ap:false,recarga:false,cambia:false,lanzable:false
  };
  inp.ix=(keys.KeyD?1:0)-(keys.KeyA?1:0);inp.iz=(keys.KeyW?1:0)-(keys.KeyS?1:0);
  inp.jumpHeld=!!keys.Space;inp.jumpPressed=!!pressedK.Space;inp.slideHeld=!!keys.KeyC;inp.slidePressed=!!pressedK.KeyC;
  inp.sprintHeld=!!(keys.ShiftLeft||keys.ShiftRight);let toque=!!pressedK[CONFIG.sigilo.tecla];inp.reset=false;
  inp.cx=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0));inp.cy=((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0));
  inp.s1=!!keys.Digit1||mouseL;{const T=CONFIG.habilidades.teclas;inp.s2=!!pressedK[T.tactica];inp.s3=!!pressedK[T.comodidad];inp.s4=!!pressedK[T.definitiva];inp.s5=!!pressedK[T.extra];}
  if(!locked())mouseR=false;
  inp.ap=mouseR;inp.recarga=!!pressedK.KeyR;inp.cambia=!!pressedK.KeyX;inp.lanzable=!!pressedK.KeyG;
  for(const k in pressedK)delete pressedK[k];
  try{
    const pads=navigator.getGamepads?navigator.getGamepads():[];
    let gp=null;
    if(gpId!=null&&pads[gpId])gp=pads[gpId];
    if(!gp)for(const p of pads)if(p){gp=p;break;}
    if(gp){
      if(gpId!==gp.index){gpId=gp.index;gpPrev=[];}
      const dz=v=>{v=Number(v)||0;return Math.abs(v)<0.16?0:(Math.abs(v)-0.16)/0.84*Math.sign(v);};
      const ax=dz(gp.axes[0]),ay=dz(gp.axes[1]);
      if(Math.hypot(ax,ay)>0){inp.ix=ax;inp.iz=-ay;}
      inp.cx+=-dz(gp.axes[2])*1.4;inp.cy+=dz(gp.axes[3]);
      const b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed),edge=i=>b(i)&&!gpPrev[i];
      if(b(0))inp.jumpHeld=true;if(edge(0))inp.jumpPressed=true;
      if(b(1))inp.slideHeld=true;if(edge(1)){if(Math.hypot(st.vx,st.vz)>4)inp.slidePressed=true;else toque=true;} // corriendo desliza; quieto o a paso lento, cambia la postura
      if(b(2)||b(10))inp.sprintHeld=true;if(edge(5)&&started&&!paused)setFP(!FP); // RB: primera o tercera persona, como la V
      if(edge(12))inp.usePressed=true;if(edge(13))inp.backpackPressed=true;
      if(edge(8))inp.mapPressed=true;if(edge(9))inp.panelPressed=true;
      if(b(7))inp.s1=true;if(b(6))inp.ap=true;if(edge(4))inp.s2=true;if(edge(15))inp.cambia=2; /* 2: pasa también por los lanzables */ if(edge(11))inp.recarga=true;if(edge(14))inp.s3=true;if(edge(3))inp.s4=true;
      gpPrev=gp.buttons.map(x=>x.pressed);
    }else{gpId=null;gpPrev=[];}
  }catch(e){}
  if(!started||paused)toque=false;
  if(toque)postura=(postura+1)%3;
  else if(inp.jumpPressed||inp.slidePressed||inp.sprintHeld&&!_sprAntes||st.inmovil||st.trepa!=null)postura=0;
  _sprAntes=inp.sprintHeld;inp.camina=postura===1;inp.sigilo=postura===2||pzAgacha();pzpGuia(inp);derGuia(inp);
  return inp;}

