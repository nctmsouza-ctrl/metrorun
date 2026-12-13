/* Metrorunners · js/juego/radio.js — avisos por radio: una ventanita abajo a la izquierda, de a uno.
   radio() es la única entrada: cuando haya voces grabadas, se enchufan en radioAbrir().
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const RADIO={el:$("radio"),quien:$("radioQuien"),dicho:$("radioDicho"),falta:$("radioFalta"),cola:[],va:null,t:0,n:0};
// frase: lo que se dice (si falta, va el titular). Los rojos son urgentes: cortan al que esté hablando y pasan primero
function radio(titular,frase,col="#7ae8ff",quien="PM-01"){
  const m={texto:frase||titular,col,quien,urge:col==="#ff5060"},C=RADIO.cola;
  if(RADIO.va?.texto===m.texto||C.some(q=>q.texto===m.texto))return;
  if(m.urge){
    const i=C.findIndex(q=>!q.urge);C.splice(i<0?C.length:i,0,m);
    if(!RADIO.va?.urge)radioAbrir(C.shift());
  }else{C.push(m);if(!RADIO.va)radioAbrir(C.shift());}
  if(C.length>CONFIG.radio.cola)C.splice(C.findIndex(q=>!q.urge),1); // sobra: se pierde el más viejo que no urge
}
function radioAbrir(m){
  RADIO.va=m;RADIO.t=0;RADIO.n=-1;RADIO.el.hidden=!m;
  if(!m)return;
  RADIO.quien.textContent=m.quien;RADIO.el.dataset.tono=m.urge?"peligro":"";
  radioLetras(0);sfx("radio");
}
// lo que falta por decir ocupa su lugar sin verse: la ventanita no cambia de tamaño al escribir
function radioLetras(n){
  if(n===RADIO.n)return;
  RADIO.n=n;RADIO.dicho.textContent=RADIO.va.texto.slice(0,n);RADIO.falta.textContent=RADIO.va.texto.slice(n);
}
function updRadio(dt){
  const m=RADIO.va,R=CONFIG.radio;if(!m)return;
  RADIO.t+=dt;
  const L=m.texto.length,fin=L/R.letras+clamp(L/R.lectura,R.minimo,R.maximo);
  radioLetras(Math.min(L,Math.floor(RADIO.t*R.letras)));
  RADIO.el.style.opacity=clamp((fin-RADIO.t)/0.4,0,1);
  if(RADIO.t>=fin)radioAbrir(RADIO.cola.shift()||null);
}
