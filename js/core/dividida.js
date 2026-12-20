/* Metrorunners · js/core/dividida.js — pantalla dividida (dividida.html): cada mitad es una página del juego dentro de un marco,
   y un jugador más de la misma sala. ?dividida=teclado no ve el mando; ?dividida=mando lee el mando de la página de afuera
   y no recibe teclado ni mouse, no guarda nada (la partida guardada es de quien juega con teclado) y va sin sonido (sonaría doble).
   Script clásico y el primero de index.html: tiene que poner esto antes de que los demás escuchen la entrada. */
"use strict";
const DIVIDIDA=(()=>{const q=new URLSearchParams(location.search).get("dividida");return window.parent!==window&&(q==="teclado"||q==="mando")?q:"";})();
if(DIVIDIDA==="teclado"){
  try{Object.defineProperty(navigator,"getGamepads",{value:()=>[],configurable:true});}catch(e){}
  for(const ev of ["gamepadconnected","gamepaddisconnected"])addEventListener(ev,e=>e.stopImmediatePropagation(),true);
}else if(DIVIDIDA==="mando"){
  const afuera=window.parent; // la página de afuera tiene el foco de la ventana: ahí el navegador siempre entrega el mando
  try{Object.defineProperty(navigator,"getGamepads",{value:()=>{try{return afuera.navigator.getGamepads();}catch(e){return [];}},configurable:true});}catch(e){}
  for(const ev of ["keydown","keyup","mousedown","mouseup","click","wheel","contextmenu"])addEventListener(ev,e=>{if(e.isTrusted)e.stopImmediatePropagation();},true); // las teclas que inventa menu-mando.js sí pasan
  // el foco de la ventana vive en la izquierda: aquí se recuerda a qué botón llegó el mando, para que A y la cruceta sigan desde ahí
  let foco=null;addEventListener("focusin",e=>{foco?.classList.remove("div-foco");foco=e.target;foco.classList?.add("div-foco");},true); // .div-foco: se ve marcado aunque el foco esté en la otra mitad (css)
  const real=Object.getOwnPropertyDescriptor(Document.prototype,"activeElement").get;
  try{Object.defineProperty(document,"activeElement",{get(){const a=real.call(this);return (!a||a===this.body)&&foco?.isConnected?foco:a;},configurable:true});}catch(e){}
  try{for(const k of ["setItem","removeItem","clear"])Object.defineProperty(Storage.prototype,k,{value:()=>{},configurable:true});}catch(e){} // solo en este marco
}
// lo pregunta dividida.html para llevar a la otra mitad a la misma sala
window.divCodigo=()=>typeof red!=="undefined"&&typeof started!=="undefined"&&started&&red.codigo||"";
