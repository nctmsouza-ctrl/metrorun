/* Metrorunners · js/core/dividida.js — pantalla dividida (dividida.html): cada mitad es una página del juego dentro de un marco,
   y un jugador más de la misma sala. ?dividida=teclado no ve el mando; ?dividida=mando lee el mando de la página de afuera
   y no recibe teclado ni mouse, no guarda nada (la partida guardada es de quien juega con teclado) y va sin sonido (sonaría doble).
   Script clásico y el primero de index.html: tiene que poner esto antes de que los demás escuchen la entrada. */
"use strict";
// qué mitad es sale del nombre del marco: la dirección se pierde al recargar (al salir del probador la izquierda quedaba sin marca y leía el mando)
const DIVIDIDA=(()=>{if(window.parent===window)return"";const q=/^cv-(teclado|mando)$/.exec(window.name)?.[1]||new URLSearchParams(location.search).get("dividida");return q==="teclado"||q==="mando"?q:"";})();
// a dónde se recarga la página para volver al inicio sin dejar de ser esta mitad
const divInicio=()=>location.pathname+(DIVIDIDA?"?dividida="+DIVIDIDA:"");
if(DIVIDIDA==="teclado"){
  try{Object.defineProperty(navigator,"getGamepads",{value:()=>[],configurable:true});}catch(e){}
  for(const ev of ["gamepadconnected","gamepaddisconnected"])addEventListener(ev,e=>e.stopImmediatePropagation(),true);
}else if(DIVIDIDA==="mando"){
  const afuera=window.parent; // la página de afuera tiene el foco de la ventana: ahí el navegador siempre entrega el mando
  try{Object.defineProperty(navigator,"getGamepads",{value:()=>{try{return afuera.navigator.getGamepads();}catch(e){return [];}},configurable:true});}catch(e){}
  for(const ev of ["keydown","keyup","mousedown","mouseup","click","wheel","contextmenu"])addEventListener(ev,e=>{if(e.isTrusted)e.stopImmediatePropagation();},true); // las teclas que inventa menu-mando.js sí pasan
  // el foco de la ventana vive en la izquierda: aquí se recuerda a qué botón llegó el mando, para que A y la cruceta sigan desde ahí
  let foco=null;addEventListener("focusin",e=>{foco?.classList.remove("div-foco");foco=e.target;foco.classList?.add("div-foco");},true); // .div-foco: se ve marcado aunque el foco esté en la otra mitad (css)
  // enfocar de verdad le quitaría el teclado a la izquierda (soltaba las teclas apretadas cada vez que aquí se abría un menú): aquí solo se marca
  const marca=e=>{if(foco===e)return;const a=foco;foco?.classList.remove("div-foco");foco=e;a?.dispatchEvent(new FocusEvent("blur"));e?.classList.add("div-foco");e?.dispatchEvent(new FocusEvent("focus"));};
  HTMLElement.prototype.focus=function(){if(!this.disabled&&this.getClientRects().length)marca(this);};
  HTMLElement.prototype.blur=function(){if(foco===this)marca(null);};
  Element.prototype.requestPointerLock=()=>{}; // el mouse también es de la izquierda
  const real=Object.getOwnPropertyDescriptor(Document.prototype,"activeElement").get;
  try{Object.defineProperty(document,"activeElement",{get(){const a=real.call(this);return (!a||a===this.body)&&foco?.isConnected?foco:a;},configurable:true});}catch(e){}
  try{for(const k of ["setItem","removeItem","clear"])Object.defineProperty(Storage.prototype,k,{value:()=>{},configurable:true});}catch(e){} // solo en este marco
}
// lo pregunta dividida.html para llevar a la otra mitad a la misma sala
window.divCodigo=()=>typeof red!=="undefined"&&typeof started!=="undefined"&&started&&red.codigo||"";
