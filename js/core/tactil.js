/* Cyber-Vet · js/core/tactil.js — controles táctiles.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Controles táctiles ================= */
function goFull(){try{const d=document.documentElement,r=d.requestFullscreen?d.requestFullscreen({navigationUI:"hide"}):d.webkitRequestFullscreen?d.webkitRequestFullscreen():null;
  const lk=()=>{try{const p=screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape");if(p&&p.catch)p.catch(()=>{});}catch(e){}};if(r&&r.then)r.then(lk,()=>{});else lk();}catch(e){}}
function fitTouch(){if(!TOUCHDEV)return;const w=stage.clientWidth,h=stage.clientHeight;if(w<10||h<10)return;const H0=400,W0=Math.round(H0*w/h/2)*2;if(W0!==RW||H0!==RH)setRes(W0,H0);}
if(TOUCHDEV){document.body.classList.add("touch");$("start").querySelector(".go").textContent="TOCA PARA JUGAR";
  $("help").style.display="none";fitTouch();addEventListener("resize",()=>setTimeout(fitTouch,120));addEventListener("orientationchange",()=>setTimeout(fitTouch,300));
  document.addEventListener("gesturestart",e=>e.preventDefault());document.addEventListener("dblclick",e=>e.preventDefault());
  const look=$("tlook"),joy=$("tjoy"),knob=$("tknob");let jId=null,jx=0,jy=0;const lk={};
  const emPx=()=>parseFloat(getComputedStyle(stage).fontSize)||7;
  look.addEventListener("pointerdown",e=>{e.preventDefault();initAudio();const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    if(x<r.width*0.42&&jId===null){jId=e.pointerId;jx=x;jy=y;joy.style.left=x+"px";joy.style.top=y+"px";joy.classList.add("on");knob.style.transform="";}
    else lk[e.pointerId]={x:e.clientX,y:e.clientY};try{look.setPointerCapture(e.pointerId);}catch(_){}});
  look.addEventListener("pointermove",e=>{e.preventDefault();if(e.pointerId===jId){const r=stage.getBoundingClientRect(),R0=emPx()*6.5;let dx=e.clientX-r.left-jx,dy=e.clientY-r.top-jy;const l=Math.hypot(dx,dy);if(l>R0){dx*=R0/l;dy*=R0/l;}
      knob.style.transform="translate("+dx+"px,"+dy+"px)";const m=Math.min(1,l/R0),mm=Math.max(0,(m-0.12)/0.88);TCH.mx=l>0?dx/l*mm:0;TCH.mz=l>0?-dy/l*mm:0;return;}
    const p=lk[e.pointerId];if(!p)return;const W=stage.clientWidth||800,ks=5.2/W*(P.sens||1);cam.yaw-=(e.clientX-p.x)*ks;cam.pitch=clamp(cam.pitch+(e.clientY-p.y)*ks*0.8,PMIN(),PMAX());p.x=e.clientX;p.y=e.clientY;});
  const endP=e=>{if(e.pointerId===jId){jId=null;TCH.mx=TCH.mz=0;knob.style.transform="";joy.classList.remove("on");joy.style.left="";joy.style.top="";}delete lk[e.pointerId];};
  look.addEventListener("pointerup",endP);look.addEventListener("pointercancel",endP);look.addEventListener("lostpointercapture",endP);
  const hold=(id,on,off)=>{const el=$(id);el.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();initAudio();try{el.setPointerCapture(e.pointerId);}catch(_){}el.classList.add("on");on();});
    const up=e=>{el.classList.remove("on");if(off)off();};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("lostpointercapture",up);};
  hold("tbJ",()=>{TCH.jump=true;TCH.jumpP=true;},()=>{TCH.jump=false;});
  hold("tbS",()=>{TCH.slide=true;TCH.slideP=true;},()=>{TCH.slide=false;});
  hold("tbF",()=>{TCH.fire=true;},()=>{TCH.fire=false;});
  hold("tbU",()=>{if(useCur)useCur.fn();});
  $("tbR").addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();TCH.sprint=!TCH.sprint;$("tbR").classList.toggle("on",TCH.sprint);});
  $("tbR").addEventListener("pointerup",e=>{$("tbR").classList.toggle("on",TCH.sprint);});
  $("tbV").addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();setFP(!FP);});
  $("tbM").addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();toggleBigMap();});
  skEl.forEach((S,i)=>{const el=S.d;el.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();initAudio();if(i===0)TCH.fire=true;else TCH["s"+(i+1)]=true;try{el.setPointerCapture(e.pointerId);}catch(_){}});
    const up=()=>{if(i===0)TCH.fire=false;};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);});
  hintEl.style.pointerEvents="none";
  // mapa grande: arrastrar con el dedo y pellizcar para zoom
  const bt={};bmCv.style.touchAction="none";
  bmCv.addEventListener("pointerdown",e=>{bt[e.pointerId]={x:e.clientX,y:e.clientY};try{bmCv.setPointerCapture(e.pointerId);}catch(_){}});
  bmCv.addEventListener("pointermove",e=>{const p=bt[e.pointerId];if(!p)return;const ids=Object.keys(bt);
    if(ids.length===1){const S=bmScale()/(window.devicePixelRatio||1);BM.ox-=(e.clientX-p.x)/S;BM.oz-=(e.clientY-p.y)/S;}
    else{const o=bt[ids.find(k=>k!=String(e.pointerId))];const d0=Math.hypot(p.x-o.x,p.y-o.y),d1=Math.hypot(e.clientX-o.x,e.clientY-o.y);if(d0>20)BM.zoom=Math.max(0.6,Math.min(8,BM.zoom*d1/d0));}
    p.x=e.clientX;p.y=e.clientY;});
  const bEnd=e=>{delete bt[e.pointerId];};bmCv.addEventListener("pointerup",bEnd);bmCv.addEventListener("pointercancel",bEnd);
  $("bmh").textContent="MAPA · cerrar  |  arrastrar · mover  |  pellizcar · zoom";}
