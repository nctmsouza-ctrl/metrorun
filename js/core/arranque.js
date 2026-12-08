/* Cyber-Vet · js/core/arranque.js — utilidades base ($, aleatorio, clamp), detección táctil y ajustes de movimiento (P).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const $=id=>document.getElementById(id);
let campaign, backpack;
const TOUCHDEV=(window.matchMedia&&matchMedia("(pointer:coarse)").matches)||(("ontouchstart" in window)&&navigator.maxTouchPoints>0)||/[?&]touch\b/.test(location.search);
if(typeof THREE==="undefined"){$("err").style.display="flex";$("errmsg").textContent="No se cargó la librería 3D (Three.js). Revisa tu conexión y recarga.";throw new Error("Three.js no cargó");}

/* ================= Ajustes de movimiento ================= */
const P_DEF={runSpeed:6.5,sprintSpeed:10.5,staDrain:16,staRegen:22,accel:26,friction:34,turnSlow:11,turnFast:2.6,turnLoss:0.45,sprint:0.3,skidMin:7.5,skidDecel:30,airAccel:28,gravity:32,jumpVel:11.5,jumpCut:0.45,coyote:0.12,buffer:0.12,slideBoost:1.35,slideFric:5,dashSpeed:22,wallSlide:3.5,camDist:6.5,sens:1};
const SLIDERS=[["runSpeed","Velocidad al correr (trote)",3,12,0.5],["sprintSpeed","Velocidad de sprint (Shift)",6,18,0.5],["staDrain","Gasto de stamina al sprintar",4,50,1],["staRegen","Recuperación de stamina",5,60,1],["accel","Aceleración en suelo",8,120,2],["friction","Frenado en suelo",8,120,2],["turnSlow","Giro a baja velocidad",4,20,0.5],["turnFast","Giro a máxima velocidad",0.8,10,0.2],["turnLoss","Pérdida de velocidad al girar",0,1,0.05],["sprint","Bono de sprint (momentum)",0,0.6,0.02],["skidMin","Velocidad mín. para derrapar",4,14,0.5],["skidDecel","Fuerza del derrape",10,70,2],["airAccel","Control en el aire",5,80,1],["gravity","Gravedad",15,60,1],["jumpVel","Fuerza de salto",6,18,0.5],["jumpCut","Salto corto al soltar",0.1,1,0.05],["coyote","Margen tras cornisa (s)",0,0.3,0.01],["buffer","Memoria del salto (s)",0,0.3,0.01],["slideBoost","Impulso al deslizar",1,2,0.05],["slideFric","Fricción al deslizar",1,20,0.5],["wallSlide","Caída por la pared",1,10,0.5],["camDist","Distancia de cámara",3,12,0.5],["sens","Sensibilidad de cámara",0.3,2.5,0.1]];
const P=Object.assign({},P_DEF);
try{const sv=JSON.parse(localStorage.getItem("cv_P3")||"null");if(sv)for(const k in P_DEF)if(typeof sv[k]==="number")P[k]=sv[k];}catch(e){}
function saveP(){try{localStorage.setItem("cv_P3",JSON.stringify(P));}catch(e){}}
function lerp(a,b,t){return a+(b-a)*t;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
let seed=20261207;function rng(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
const rr=(a,b)=>a+Math.random()*(b-a);

