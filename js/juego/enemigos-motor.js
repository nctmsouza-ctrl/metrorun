/* Metrorunners · js/juego/enemigos-motor.js — lo que comparten todos los enemigos: de dónde sale su cuerpo, sus medidas, quién lo anima y cómo cae.
   El Ariete y el Sudario tienen sus propias funciones; todo lo demás (Pesadillas, jefes y gente) entra por la tabla JEFX (jefe-tendido.js).
   Corre también en el servidor, sin dibujo. Script clásico: el orden de carga de index.html importa. */
"use strict";
const Z_MEDIDA={ariete:[3.1,3.7],sudario:[2.7,5],tendido:[5,3.6],ahogado:[5,3]}; // [velocidad en m/s, tamaño]; las Pesadillas traen las suyas (CONFIG.pesadillas)
const zInfo=v=>{const z=Z_MEDIDA[v]||[2.6,1];return{speed:z[0],sc:z[1],h:1.8};};
const zModel=v=>v==="ariete"?arieteModelo():v==="sudario"?sudarioModelo():JEFX[v].modelo();
const zAttack=e=>{if(e.zm)e.zm.atk=0.5;};
function zAnimate(e,dt,speed){
  if(e.zm.frena>0&&e.pes&&!SIN_DIBUJO){const q=pegaTiempo(e,dt);if(enRed)e.pes.t+=dt-q;dt=q;} // un golpe fuerte la deja clavada un instante (pegada-vista.js)
  if(!SIN_DIBUJO)GOLPE.repone(e);
  if(SIN_DIBUJO)e.zm.atk=Math.max(0,e.zm.atk-dt);
  else if(e.ari)arieteAnima(e,dt,speed);
  else if(e.sud)sudarioAnima(e,dt);
  else if(e.jx)JEFX[e.jx].anima(e,dt,speed);
  if(!SIN_DIBUJO)GOLPE.empuja(e,dt);
}
function zCorpse(e){
  if(!e.zm||SIN_DIBUJO)return;
  if(!GOLPE.remata(e))GOLPE.endereza(e);
  if(e.ari)arieteCae(e);else if(e.sud)sudarioCae(e);else if(e.jx)JEFX[e.jx].cae(e);
}
function updCorpses(dt){if(SIN_DIBUJO)return;arieteCaidos(dt);sudarioCaidos(dt);for(const n in JEFX)JEFX[n].caidos(dt);}
