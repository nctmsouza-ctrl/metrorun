/* Metrorunners · js/core/arranque.js — utilidades base ($, aleatorio, clamp) y ajustes de movimiento (P).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const $=id=>document.getElementById(id);
let escenas, backpack;
// true en Node (sim/cargar-mundo.js): se construye el mapa con sus colisiones, pero sin pintar texturas ni armar mallas de la ciudad
const SIN_DIBUJO=window.CV_SIN_DIBUJO===true;
// El juego abre siempre el Maipú real. ?prueba: escena chica para las pruebas (suelo plano con las mismas coordenadas, sin Maipú ni modelos pesados);
// ?prueba=modelos,tunel le suma eso. PRUEBA: esa lista, o null en el juego de verdad (?prueba=real también lo es: enlaces y pruebas de antes)
const PRUEBA=(m=>{const L=m&&(m[1]||"").split(",");return L&&!L.includes("real")?L:null;})(/[?&]prueba(?:=([\w,]*))?(?=&|$)/.exec(location.search));
if(typeof THREE==="undefined"){
  $("err").style.display="flex";
  $("errmsg").textContent="No se cargó la librería 3D (Three.js). Revisa tu conexión y recarga.";
  throw new Error("Three.js no cargó");
}

/* ================= Ajustes de movimiento ================= */
const P_DEF=Object.assign({},CONFIG.movimiento);
const SLIDERS=[["runSpeed","Velocidad al correr (trote)",3,12,0.5],["sprintSpeed","Velocidad de sprint (Shift)",
6,18,0.5],["staDrain","Gasto de stamina al sprintar",4,50,1],["staRegen","Recuperación de stamina",
5,60,1],["accel","Aceleración en suelo",8,120,2],["friction","Frenado en suelo",8,120,2],["accelSprint",
"Empuje del sprint",3,60,1],["frenoSprint","Frenado desde el sprint",8,60,1],["turnSlow",
"Giro a baja velocidad",4,20,0.5],["turnFast","Giro a máxima velocidad",0.8,10,0.2],["turnLoss",
"Pérdida de velocidad al girar",0,1,0.05],["sprint","Bono de sprint (momentum)",0,0.6,0.02],
["skidMin","Velocidad mín. para derrapar",4,14,0.5],["skidDecel","Fuerza del derrape",10,70,
2],["airAccel","Control en el aire",5,80,1],["gravity","Gravedad",15,60,1],["jumpVel","Fuerza de salto",
6,18,0.5],["jumpCut","Salto corto al soltar",0.1,1,0.05],["coyote","Margen tras cornisa (s)",
0,0.3,0.01],["buffer","Memoria del salto (s)",0,0.3,0.01],["slideBoost","Impulso al deslizar",
1,2,0.05],["slideFric","Fricción al deslizar",1,20,0.5],["airBrake","Frenado en el aire hacia atrás",0,40,1],["fallGravity","Peso al caer",1,2,0.05],["wallSlide","Caída por la pared",
1,10,0.5],["camDist","Distancia de cámara",3,12,0.5],["sens","Sensibilidad de cámara",0.3,
2.5,0.1]];
const P=Object.assign({},P_DEF);
try{
  let sv=JSON.parse(localStorage.getItem("cv_P4")||"null");
  if(!sv){const v=JSON.parse(localStorage.getItem("cv_P3")||"null");if(v)sv={camDist:v.camDist,sens:v.sens};} // lo viejo guardaba todo y tapaba config.js: de ahí solo se conserva la cámara
  if(sv)for(const k in P_DEF)if(typeof sv[k]==="number")P[k]=sv[k];
}catch(e){}
// en red la física la fija el servidor: de lo que se guarda, solo cambian la cámara y la sensibilidad
function saveP(){ // solo lo que el jugador cambió: lo demás sigue a config.js
  if(PROBADOR.on)return;const v=enRed?{...red.Pmia,camDist:P.camDist,sens:P.sens}:P,o={};for(const k in P_DEF)if(v[k]!==P_DEF[k])o[k]=v[k];
  try{localStorage.setItem("cv_P4",JSON.stringify(o));}catch(e){}}
// partida en red: enRed lo prende js/core/red.js; efectosMudos calla partículas y sonidos al repetir pasos ya vistos
let enRed=false,efectosMudos=false,enPaso=false; // enPaso: dentro de redPaso
// la partida que creó este PC es la guardada: se guarda y se continúa. En la de otro no se toca lo guardado aquí
const redAjena=()=>enRed&&!red.mia;
function lerp(a,b,t){return a+(b-a)*t;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
let seed=20261207;
function rng(){
  seed|=0;
  seed=seed+0x6D2B79F5|0;
  let t=Math.imul(seed^seed>>>15,1|seed);
  t=t+Math.imul(t^t>>>7,61|t)^t;
  return((t^t>>>14)>>>0)/4294967296;
}
// Tres fuentes de azar, sin mezclarlas:
//   rng()     mapa: semilla fija, se consume solo al construir la ciudad
//   simRnd()  reglas del juego (IA, daño, botín, apariciones): semilla de la partida; igual en servidor y clientes
//   rr()      solo lo que se ve o se oye (partículas, lluvia, sonido, cámara): Math.random
const rr=(a,b)=>a+Math.random()*(b-a);
let simSeed=0;
function simSemilla(n){simSeed=n|0;}
function simRnd(){
  simSeed=simSeed+0x6D2B79F5|0;
  let t=Math.imul(simSeed^simSeed>>>15,1|simSeed);
  t=t+Math.imul(t^t>>>7,61|t)^t;
  return((t^t>>>14)>>>0)/4294967296;
}
const simRR=(a,b)=>a+simRnd()*(b-a);
simSemilla(CONFIG.simulacion.semilla||(Math.random()*4294967296));

