/* Metrorunners · js/juego/radio.js — avisos por radio: una ventanita abajo a la izquierda, de a uno.
   radio() es la única entrada. Lo que dice Rubén llega con `voz` (su evento): radioAbrir() le prende el holograma (ruben-radio.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const RADIO={el:$("radio"),quien:$("radioQuien"),dicho:$("radioDicho"),falta:$("radioFalta"),cola:[],va:null,t:0,n:0};
// frase: lo que se dice (si falta, va el titular). Los rojos son urgentes: cortan al que esté hablando y pasan primero
function radio(titular,frase,col="#7ae8ff",quien="PM-01",voz=""){
  if(!frase&&!titular)return; // sin texto no hay aviso: uno vacío botaba el dibujo de cada cuadro
  if(typeof reseSolo==="function"&&reseSolo(quien,[titular,frase,col,quien,voz]))return; // al lado de Catalina y su paciente solo se oye a ella: lo demás espera
  const m={texto:frase||titular,col,quien,voz,urge:col==="#ff5060"},C=RADIO.cola;
  if(RADIO.va?.texto===m.texto||C.some(q=>q.texto===m.texto))return;
  if(typeof aguaMuda==="function"&&aguaMuda()||typeof bocaMuda==="function"&&bocaMuda()){C.push(m);return;} // con El Ahogado escuchando no entra la radio: espera (agua-vista.js)
  if(!m.urge&&charlaMuda()){C.push(m);return;} // conversando con alguien, la radio espera (charlas.js)
  if(m.urge){charlaCorta();
    const i=C.findIndex(q=>!q.urge);C.splice(i<0?C.length:i,0,m);
    if(!RADIO.va?.urge){const a=RADIO.va,oida=a&&RADIO.t*CONFIG.radio.letras>=a.texto.length;radioAbrir(C.shift());if(a&&(a.voz||a.quien!=="PM-01"&&!oida))C.splice(C.filter(q=>q.urge).length,0,a);} // lo de Rubén que se corta, se repite después; lo de los demás, si no se alcanzó a leer entero
  }else{C.push(m);if(!RADIO.va)radioAbrir(C.shift());}
  if(C.length>CONFIG.radio.cola){const i=C.findIndex(q=>!q.urge&&!q.voz);C.splice(i<0?C.findIndex(q=>!q.urge):i,1);} // sobra: se pierde el más viejo que no urge; los de Rubén, al final
}
// lo que contesta alguien a quien le acabas de hablar: va altiro, y lo que se corta sin alcanzar a leerse sigue después. Lo urgente no se corta
function radioContesta(texto,col,quien){
  const a=RADIO.va,oida=a&&RADIO.t*CONFIG.radio.letras>=a.texto.length,C=RADIO.cola=RADIO.cola.filter(q=>q.quien!==quien),m={texto,col,quien,voz:"",urge:false},tras=()=>C.filter(q=>q.urge).length;
  if(a?.texto===texto)return;
  if(a?.urge){C.splice(tras(),0,m);return;}
  radioAbrir(m);if(a&&a.quien!==quien&&!oida)C.splice(tras(),0,a);
}
function radioAbrir(m){
  RADIO.va=m;RADIO.t=0;RADIO.n=-1;RADIO.el.hidden=!m;vozParte(m); // la voz y la boca (voces.js)
  if(!m){hintEl.classList.remove("sobre");rubenHolo(null);return;}
  RADIO.quien.textContent=m.quien;RADIO.el.dataset.tono=m.urge?"peligro":"";
  const aqui=m.quien==="RUBÉN"?rubenAqui():typeof oficioEnPersona==="function"&&(oficioEnPersona(m.quien)||vecinoDe(m.quien))?1:0;RADIO.el.dataset.modo=aqui?"persona":""; // en PM-01 hablan en persona: ni radio ni holograma
  hintEl.classList.toggle("sobre",!!aqui); // lo que dice va al centro abajo: el aviso de «E ·» sube para no taparlo
  if(aqui===2)RADIO.quien.textContent="RUBÉN · DESDE LA GUARDIA";
  radioLetras(0);if(!aqui)sfx("radio");rubenHolo(aqui?null:m);
}
// lo que falta por decir ocupa su lugar sin verse: la ventanita no cambia de tamaño al escribir
function radioLetras(n){
  if(n===RADIO.n)return;
  RADIO.n=n;RADIO.dicho.textContent=RADIO.va.texto.slice(0,n);RADIO.falta.textContent=RADIO.va.texto.slice(n);
}
function updRadio(dt){
  updVoces();const m=RADIO.va,R=CONFIG.radio;if(!m)return;
  if(rubenYaNo(m.texto)){radioAbrir(RADIO.cola.shift()||null);return;}
  RADIO.t+=dt;
  const L=m.texto.length,fin=Math.max(L/R.letras+clamp(L/R.lectura,R.minimo,R.maximo),rubenDura(m.voz),vozDura(m));
  radioLetras(Math.min(L,Math.floor(RADIO.t*R.letras)));
  RADIO.el.style.opacity=clamp((fin-RADIO.t)/0.4,0,1);
  if(RADIO.t>=fin)radioAbrir(typeof aguaMuda==="function"&&aguaMuda()||typeof bocaMuda==="function"&&bocaMuda()||charlaMuda()?null:RADIO.cola.shift()||null);
}
