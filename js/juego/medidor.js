/* Metrorunners · js/juego/medidor.js — F3: FPS y milisegundos por cuadro, arriba a la derecha. Apagado por defecto; recuerda si lo dejaste encendido.
   "peor" es el cuadro más lento del último medio segundo: ahí se notan los tirones que el promedio esconde. */
"use strict";
(function(){
  if(typeof document==="undefined"||!document.body)return;
  const CLAVE="metrorunners.medidor";
  let caja=null,n=0,desde=0,ant=0,peor=0,id=0;
  function cuadro(t){
    id=requestAnimationFrame(cuadro);
    if(ant){n++;peor=Math.max(peor,t-ant);}
    else desde=t;
    ant=t;
    if(n&&t-desde>=500){
      const ms=(t-desde)/n;
      caja.textContent=Math.round(1000/ms)+" FPS · "+ms.toFixed(1)+" ms · peor "+peor.toFixed(1);
      n=0;peor=0;desde=t;
    }
  }
  function poner(si){
    if(si===!!caja)return;
    if(si){
      caja=document.createElement("div");
      caja.id="medidor";
      caja.style.cssText="position:fixed;top:6px;right:8px;z-index:9999;pointer-events:none;padding:2px 7px;background:rgba(0,0,0,.45);color:#cfd6d2;font:12px/1.4 Consolas,monospace;font-variant-numeric:tabular-nums";
      caja.textContent="midiendo…";
      document.body.appendChild(caja);
      n=ant=peor=0;id=requestAnimationFrame(cuadro);
    }else{cancelAnimationFrame(id);caja.remove();caja=null;}
    try{localStorage.setItem(CLAVE,si?"1":"0");}catch(e){}
  }
  addEventListener("keydown",e=>{if(e.code!=="F3")return;e.preventDefault();if(!e.repeat)poner(!caja);});
  let si=false;try{si=localStorage.getItem(CLAVE)==="1";}catch(e){}
  if(si)poner(true);
})();
