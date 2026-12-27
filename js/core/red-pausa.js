/* Metrorunners · js/core/red-pausa.js — detener la partida cuando se juega solo: con Ajustes, el mapa o la mochila abiertos, al apretar Esc y al cambiar de ventana. Con compañeros el mundo sigue.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
// red.fuera: la ventana del juego no está a la vista · red.debe: falta abrir Ajustes, "esc" o "fuera". Queda debiendo en la cinemática, durante un corte o mientras carga, y se abre apenas se puede
// (saqueando o en el alijo el mundo sigue). Se le avisa al servidor apenas cambia: con la página escondida el navegador no corre cuadros, así que se revisa también cuando llega la lista, al entrar y al reconectar
function redPausa(){
  const pausa=red.jugadores.length>0&&redSolo()&&(red.fuera||paused&&!inventario.sigue);
  if(pausa!==red.pausa&&red.ws&&red.ws.readyState===1){red.pausa=pausa;red.ws.send(JSON.stringify({t:"c",c:[],z:pausa?1:0}));ZR.reloj=null;}
  return red.pausa;
}
// abre Ajustes si se debe. Lo llama también cada cuadro (redCuadro)
function redDebe(){
  if(!red.debe||!started||red.caida||paused||introCine())return;
  const abre=red.debe==="esc"||enRed&&redSolo();if(!abre&&red.fuera)return; // con compañeros no se abre; pero si se van antes de que vuelva, sí
  red.debe="";if(abre)togglePanel();
}
function redFuera(si){
  if(red.fuera===si)return;
  red.fuera=si;if(si&&!red.debe&&!paused)red.debe="fuera";else if(!si&&!started)red.debe=""; // volvió antes de que terminara de cargar
  redDebe();if(enRed&&!red.caida)redPausa();
}
document.addEventListener("visibilitychange",()=>redFuera(document.hidden));
addEventListener("blur",()=>{if(window===top&&!document.hasFocus())redFuera(true);}); // en pantalla dividida cada mitad pierde el foco cuando la otra lo toma
addEventListener("focus",()=>redFuera(document.hidden));
// Esc jugando: el navegador se queda con la tecla y solo suelta el mouse. Sin esto no se abría nada y la partida seguía con el mouse suelto
document.addEventListener("pointerlockchange",()=>{
  if(document.pointerLockElement){red.debe="";return;} // volvió a tomar el mouse: sigue jugando
  if(!started||paused||LOCK.pide||$("err").style.display==="flex")return; // LOCK.pide: es el aviso atrasado de una ventana que ya se cerró (hud.js)
  red.debe="esc";redDebe();if(enRed&&!red.caida)redPausa();
});
