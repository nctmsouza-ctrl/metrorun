/* Cyber-Vet · js/core/entrada.js — teclado, mouse y mando.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Entrada ================= */
const keys={},pressedK={};
const TCH={mx:0,mz:0,jump:false,jumpP:false,slide:false,slideP:false,sprint:false,fire:false,s2:false,s3:false,s4:false};
const GAMEKEYS=["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS","KeyD","ShiftLeft","ShiftRight","KeyC","Digit1","Digit2","Digit3","Digit4"];
addEventListener("keydown",e=>{
  if(e.target?.tagName==="TEXTAREA"||campaign?.active()&&!$("backpack").hidden)return;
  if(GAMEKEYS.includes(e.code))e.preventDefault();
  if(e.code==="KeyT"&&!e.repeat){togglePanel();return;}
  if(e.code==="KeyV"&&!e.repeat){setFP(!FP);return;}
  if(e.code==="KeyQ"&&!e.repeat){if(useCur&&useCur.alt)useCur.alt();return;}
  if(e.code==="KeyE"&&!e.repeat){if(campaign?.active()&&paused)return;if(useCur)useCur.fn();else toast("NADA CERCA PARA USAR");return;}
  if(!keys[e.code])pressedK[e.code]=true;keys[e.code]=true;});
addEventListener("keyup",e=>{keys[e.code]=false;});
addEventListener("blur",()=>{for(const k in keys)keys[k]=false;mouseL=false;});
let mouseL=false,mouseDrag=false;
const locked=()=>document.pointerLockElement===canvas;
canvas.addEventListener("mousedown",e=>{if(locked()){if(e.button===0)mouseL=true;if(e.button===2)pressedK.Mouse2=true;}else mouseDrag=true;});
addEventListener("mouseup",()=>{mouseL=false;mouseDrag=false;});
canvas.addEventListener("contextmenu",e=>e.preventDefault());
addEventListener("mousemove",e=>{if(locked()||mouseDrag){cam.yaw-=e.movementX*0.0028*P.sens;cam.pitch=clamp(cam.pitch+e.movementY*0.0028*P.sens,PMIN(),PMAX());}});
let gpPrev=[];
function readInput(){
  const inp={ix:0,iz:0,jumpPressed:false,jumpHeld:false,slidePressed:false,slideHeld:false,sprintHeld:false,reset:false,cx:0,cy:0,s1:false,s2:false,s3:false,s4:false};
  inp.ix=(keys.KeyD?1:0)-(keys.KeyA?1:0);inp.iz=(keys.KeyW?1:0)-(keys.KeyS?1:0);
  inp.jumpHeld=!!keys.Space;inp.jumpPressed=!!pressedK.Space;inp.slideHeld=!!keys.KeyC;inp.slidePressed=!!pressedK.KeyC;
  inp.sprintHeld=!!(keys.ShiftLeft||keys.ShiftRight);inp.reset=!!pressedK.KeyR;
  inp.cx=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0));inp.cy=((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0));
  inp.s1=!!keys.Digit1||mouseL;inp.s2=!!(pressedK.Digit2||pressedK.Mouse2);inp.s3=!!pressedK.Digit3;inp.s4=!!pressedK.Digit4;
  for(const k in pressedK)delete pressedK[k];
  if(TOUCHDEV){if(Math.hypot(TCH.mx,TCH.mz)>0.04){inp.ix=TCH.mx;inp.iz=TCH.mz;}if(TCH.jump)inp.jumpHeld=true;if(TCH.jumpP)inp.jumpPressed=true;if(TCH.slide)inp.slideHeld=true;if(TCH.slideP)inp.slidePressed=true;
    if(TCH.sprint)inp.sprintHeld=true;if(TCH.fire)inp.s1=true;if(TCH.s2)inp.s2=true;if(TCH.s3)inp.s3=true;if(TCH.s4)inp.s4=true;TCH.jumpP=TCH.slideP=TCH.s2=TCH.s3=TCH.s4=false;}
  try{const pads=navigator.getGamepads?navigator.getGamepads():[];let gp=null;for(const p of pads)if(p){gp=p;break;}
    if(gp){const dz=v=>Math.abs(v)<0.16?0:v;const ax=dz(gp.axes[0]||0),ay=dz(gp.axes[1]||0);
      if(Math.abs(ax)>Math.abs(inp.ix)||Math.abs(ay)>Math.abs(inp.iz)){inp.ix=ax;inp.iz=-ay;}
      inp.cx+=-dz(gp.axes[2]||0)*1.4;inp.cy+=dz(gp.axes[3]||0);
      const b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed);const edge=i=>b(i)&&!gpPrev[i];
      if(b(0))inp.jumpHeld=true;if(edge(0))inp.jumpPressed=true;if(b(1))inp.slideHeld=true;if(edge(1))inp.slidePressed=true;
      if(b(2)||b(5)||b(10))inp.sprintHeld=true;if(edge(9))inp.reset=true;
      if(b(7))inp.s1=true;if(edge(6))inp.s2=true;if(edge(3))inp.s3=true;if(edge(4))inp.s4=true;
      gpPrev=gp.buttons.map(x=>x.pressed);}}catch(e){}
  return inp;}

