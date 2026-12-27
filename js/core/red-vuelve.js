/* Metrorunners · js/core/red-vuelve.js — se cortó la conexión en medio de la partida: se reintenta sola y se vuelve al mismo lugar, sin recargar.
   El servidor guarda el lugar CONFIG.red.vuelve segundos (corta y volver, en sim/partidas.js). Si no se puede, queda el aviso de siempre.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const VUELVE={llave:"",dir:"",hasta:0,callado:0,veces:0,reloj:null}; // llave: secreto que da el servidor al entrar · callado: segundos sin noticias · veces: las que volvió

// recién adentro. Un wifi que se va no avisa: sin noticias por un rato, se da por cortada. Se cuenta de a un segundo: si lo que se pegó fue esta página, no suma
function redVigila(dir,llave){
  Object.assign(VUELVE,{dir,llave:llave||"",callado:0});
  clearInterval(VUELVE.reloj);
  VUELVE.reloj=setInterval(()=>{
    if(!red.ws||red.caida||red.pausa){VUELVE.callado=0;return;}
    if(++VUELVE.callado>CONFIG.red.sinNoticias)redPierde();
  },1000);
}
const redSuelta=ws=>{ws.onopen=ws.onmessage=ws.onclose=null;if(ws.readyState<2)ws.close(4000);}; // 4000: no es que se vaya, así el servidor le guarda el lugar

function redPierde(){
  const ws=red.ws;red.ws=null;if(ws)redSuelta(ws);
  if(red.caida)return;
  red.caida=true;
  if(!VUELVE.llave||red.duelo){redSeFue();return;}
  VUELVE.hasta=performance.now()+CONFIG.red.vuelve*1000;
  $("redCaidaTxt").textContent="Reconectando…";$("redRecargar").hidden=true;
  setTimeout(()=>{if(red.caida)$("redCaida").hidden=false;},600); // un corte de un instante ni se alcanza a ver
  setTimeout(()=>{if(red.caida)$("redRecargar").hidden=false;},10000); // sin foco: quien venía saltando no aprieta el botón sin querer
  redIntenta();
}
function redIntenta(){
  let ws;
  const otra=()=>{redSuelta(ws);clearTimeout(tope);if(performance.now()>VUELVE.hasta)redSeFue();else setTimeout(redIntenta,1500);};
  const tope=setTimeout(()=>otra(),6000);
  try{ws=new WebSocket(VUELVE.dir);}catch(e){clearTimeout(tope);redSeFue();return;}
  ws.onopen=()=>ws.send(JSON.stringify({t:"volver",codigo:red.codigo,id:red.id,llave:VUELVE.llave}));
  ws.onclose=otra;
  ws.onmessage=e=>{
    const m=JSON.parse(e.data);
    if(m.t==="volvio"){clearTimeout(tope);ws.onmessage=e=>redOye(JSON.parse(e.data));ws.onclose=redPierde;redVuelve(ws,m);}
    else if(m.t==="error"){clearTimeout(tope);redSuelta(ws);redSeFue();} // el servidor se reinició o pasó el minuto
  };
}
// de vuelta: el servidor manda todo de nuevo, así que lo que había en pantalla se saca. Las zonas de fuego se quedan: esas no las repite
function redVuelve(ws,m){
  red.ws=ws;red.caida=red.pausa=false;red.ips=m.ips;red.pend.length=0;red.base=m.yo;red.usar=0;acc=0;
  red.err.x=red.err.y=red.err.z=0;
  VUELVE.callado=0;VUELVE.veces++;
  for(const e of enemies.slice())removeEnemy(e);
  ZR.porId.clear();
  ZR.reloj=null;ZR.golpes.length=ZR.tiros.length=ZR.zonas.length=0;
  PUE.sala=puertasNuevas();puertasNumerar();
  redPoner(st,RED_FIS,RED_FIS_B,m.yo);
  PS.x=st.x;PS.y=st.y;PS.z=st.z;
  if(m.hora)CICLO.sincroniza(...m.hora);
  if(m.noc)nocheVe(m.noc,true);
  $("redCaida").hidden=true;
}
function redSeFue(){
  clearInterval(VUELVE.reloj);
  $("redCaidaTxt").textContent="Se perdió la conexión";$("redRecargar").hidden=false;
  $("redCaida").hidden=false;$("redRecargar").focus();
  if(document.pointerLockElement)document.exitPointerLock();
}
