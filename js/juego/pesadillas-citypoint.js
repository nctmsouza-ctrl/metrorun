/* Metrorunners · js/juego/pesadillas-citypoint.js — el escuadrón de City Point: cinco Pesadillas hechas para pasillos de 2,4 m y puertas de una hoja (cuerpo y sonido, en pesadillas-citypoint-vista.js).
   Aquí, lo que comparten. El cuerpo y las reglas de cada una van aparte: pesadillas-pliegue.js, pesadillas-tabique.js, pesadillas-ovillo.js, pesadillas-cortina.js y pesadillas-abrazo.js.
   Corre igual jugando solo y en el servidor. Script clásico: va después de pesadillas-grandes.js (usa su caja girada). */
"use strict";
Object.assign(PES.tope,{ovillo:1,pliegue:2,tabique:1,cortina:1,abrazo:1});Object.assign(PES.prueba,{ovillo:1,pliegue:2,tabique:1,cortina:1,abrazo:1});
PES_ACC.push("enrolla","rueda","abre","cierra","expuesto","dolida","raspa","corre","empellon","embiste","arrasa","tumba","tumbado","levanta","susurra","roza"); // susurra y roza ya no se usan: quedan para no correr los números
for(const k of ["expuesto","dolida","tumbado","levanta"])PES_CALMA.add(k);

const CP_FRENTE=e=>-e.g.rotation.y-Math.PI/2; // hacia dónde mira
// alto y ancho que reciben los tiros según cómo está; lo calculan el servidor y cada pantalla, cada uno por su cuenta
function cpMide(e){
  const a=e.pes,C=PES_T[a.k];
  if(a.k==="ovillo")oviMide(e,C);
  else if(a.k==="pliegue")pliMide(e,C);
  else if(a.k==="tabique")tabMide(e,C);
  else if(a.k==="cortina")corMide(e,C);
  else if(a.k==="abrazo")abrMide(e,C);
}
