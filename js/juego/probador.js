/* Metrorunners · js/juego/probador.js — PROBADOR: una salida a la plaza sin enemigos ni aire que se gaste, para mirar y mover los trajes de los seis
   personajes antes de ganarlos. N / B (con Shift, al revés) o los botones de abajo cambian de personaje y de traje. No guarda nada: ni nivel, ni
   vocación, ni mochila. Para salir se recarga la página, que vuelve a la pantalla de inicio. ?probador en la dirección entra directo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const PROB_VOC=["atleta","ingeniero","medica","veterinario","grafitera","cantante"];
function probadorEntrar(voc=esSobreviviente(prog.voc)?"atleta":prog.voc,n=4){
  if(started||enRed)return Promise.resolve();
  PROBADOR.on=true; // desde aquí nada se guarda (estado.js) ni aparecen enemigos (combate.js)
  CICLO.ponerHora(CONFIG.trajes.horaProbador);
  startGame(false);
  P.camDist=CONFIG.trajes.camProbador; // más cerca, para mirar el traje; la rueda la aleja
  ciclo.on=AVZ.on=EV.on=false;
  $("probador").hidden=false;$("stage").classList.add("probando");
  return probadorPone(voc,n);
}
function probadorPone(voc,n){
  PROBADOR.n=n=(n+3)%4+1;
  if(prog.voc!==voc||!PROBADOR.armas){
    PROBADOR.armas=true;elegirVocacion(voc);backpack.begin();
    for(const id of [...armasDe(voc),"pistol"])if(ARMAS[id].mun)backpack.add(ARMAS[id].mun,90);
  }
  const C=CONFIG.trajes,t=$("probTraje");
  $("probVoc").textContent=C.nombres[voc][0];t.textContent=C.nombres[voc][n]+" · nivel "+C.niveles[n-1];
  const carga=trajePone(CUERPO,trajeCodigo(n,tonoDe(voc,n,PROBADOR.tonos[voc])));t.classList.add("cargando");
  probTono(voc,n,tonoDe(voc,n,PROBADOR.tonos[voc]));
  return carga.then(()=>{if(trajeNivel(CUERPO.trajeQ)===PROBADOR.n)t.classList.remove("cargando");});
}
PROBADOR.tonos=Object.fromEntries(PROB_VOC.map(v=>[v,[0,0,0,0]])); // aquí los colores tampoco se guardan
const probTono=tonoTira($("probTono"),t=>{PROBADOR.tonos[prog.voc][PROBADOR.n-1]=t;trajePone(CUERPO,trajeCodigo(PROBADOR.n,t));});
const probadorVoc=d=>probadorPone(PROB_VOC[(PROB_VOC.indexOf(prog.voc)+d+6)%6],PROBADOR.n),probadorTraje=d=>probadorPone(prog.voc,PROBADOR.n+d);
for(const [id,f,d] of [["probVocA",probadorVoc,-1],["probVocS",probadorVoc,1],["probTrajeA",probadorTraje,-1],["probTrajeS",probadorTraje,1]])
  $(id).addEventListener("click",()=>{f(d);$(id).blur();});
$("irProbador").addEventListener("click",()=>{if(red.ws)return;progVolver();probadorEntrar();}); // el botón está en la elección de vocación, que parte en nivel 1
$("probSalir").addEventListener("click",()=>{location.href=location.pathname;});
addEventListener("keydown",e=>{
  if(!PROBADOR.on||e.repeat||paused)return;
  if(e.code==="KeyN")probadorVoc(e.shiftKey?-1:1);else if(e.code==="KeyB")probadorTraje(e.shiftKey?-1:1);
});
if(/[?&]probador\b/.test(location.search))setTimeout(()=>probadorEntrar(),0);
