/* Metrorunners · js/juego/tramos.js — las misiones largas, en dos salidas: Agua, Último turno y Señal. Con la primera mitad hecha se ofrece volver a PM-01, y la segunda se toma en otra salida.
   No quita escenas ni obliga: el que quiere, sigue de largo. No guarda nada propio: en qué mitad va sale del estado de cada misión, que ya se guardaba por partes.
     Agua          la bomba armada / la palanca, la pelea y el desagüe
     Último turno  la boca del metro, el túnel y don Washington en PM-01 / el derrumbe, el andén y la zapata
     Señal         La Prometida y su anillo / el mirador, El Portón, la antena y la vuelta
   Una sola llave, CONFIG.tramos.on. tramoParte corre también en el servidor; lo demás solo lo piden los textos del navegador. Script clásico: va antes de tablero.js. */
"use strict";
const TRM_=CONFIG.tramos,TRAMOS={}; // TRAMOS: por misión, "ofrece" (recién hecha la primera mitad, y todavía no se vuelve) o "sigue" (ya volvieron, o siguieron de largo). Solo de esta sesión
// recién terminada la primera mitad, sin haber empezado la segunda
const TRM_CORTE={estanque:m=>m.estanque.fase===1,conductor:m=>m.conductor.fase===CON_FASE.refugio&&m.conductor.derr[0]<=0,senal:m=>m.senal.fase===SEN_F.sube&&m.senal.ani===1};
const TRM_ANTES={estanque:m=>m.estanque.fase===0,conductor:m=>m.conductor.fase<CON_FASE.refugio,senal:m=>m.senal.fase===SEN_F.novia||m.senal.fase===SEN_F.sube&&m.senal.ani!==1};
// 1 o 2: qué salida es. 0 si la misión se hace en una
const tramoParte=(id,m)=>!TRM_.on||!TRM_ANTES[id]?0:TRM_ANTES[id](m)?1:2;
const tramoOfrece=(id,m)=>TRM_.on&&TRAMOS[id]==="ofrece"&&TRM_CORTE[id](m);
// el nombre en el tablero, el mapa y la calle
const tramoNombre=(id,m,n)=>{const p=tramoParte(id,m);return p?n+(p===1||tramoOfrece(id,m)?", salida 1 de 2":", salida 2 de 2"):n;};
const tramoPide=(id,m,t)=>tramoParte(id,m)===2?TRM_.de[id].pide:t;
// la orden mientras se ofrece volver; vacía si no toca
const tramoDice=(id,m)=>{if(!tramoOfrece(id,m))return"";const T=TRM_.de[id];return T.ya+" Avance guardado. Vuelvan a PM-01"+(T.sigue?", o "+T.sigue+" si les sobra aire.":" y sigan en otra salida.");};
// lo que se lee al volver, en el cierre de la salida: [qué quedó hecho, qué falta]; null si nada
const tramoHecho=id=>[TRM_.de[id].ya.replace(/\.$/,""),TRM_.de[id].cierre+", en otra salida"];
const tramoCierre=m=>{const id=Object.keys(TRM_CORTE).find(k=>tramoOfrece(k,m));return id?tramoHecho(id):null;};
const tramoNuevo=()=>{for(const id in TRAMOS)delete TRAMOS[id];};
// un paso, en el navegador. donde: el punto de cada misión · s: el jugador · pm: está en PM-01. Devuelve la que se acaba de cerrar al volver, o ""
function tramoPaso(m,donde,s,pm){
  let cierra="";if(!TRM_.on)return cierra;
  for(const id in TRM_CORTE){
    if(!TRM_CORTE[id](m)){if(TRAMOS[id]==="ofrece")TRAMOS[id]="sigue";continue;}
    if(!TRAMOS[id])TRAMOS[id]=!pm&&(id==="conductor"?conDentro(s):donde[id]&&Math.hypot(donde[id].x-s.x,donde[id].z-s.z)<TRM_.r)?"ofrece":"sigue"; // al abrir la partida, o si la hizo otro lejos, ya es la segunda
    else if(TRAMOS[id]==="ofrece"&&pm){TRAMOS[id]="sigue";cierra=id;}
  }
  return cierra;
}
