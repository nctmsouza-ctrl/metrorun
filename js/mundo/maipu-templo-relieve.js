/* Metrorunners · js/mundo/maipu-templo-relieve.js — el terreno del Templo Votivo (Maipú real): desde el acceso (x -548, al nivel de 5 de Abril) baja
   hacia el poniente, 1,3 m hasta el templo y unos 3,4 hasta la calle de atrás. Los datos son de un levantamiento de terreno de 2025
   (TopoExport); más al poniente sigue bajando hasta los 4 m. El templo y sus columnatas quedan a plomo en una meseta. Script clásico. */
"use strict";
const tvLinea=(P,v)=>{if(v<=P[0][0])return P[0][1];for(let i=0;i+1<P.length;i++)if(v<=P[i+1][0])return lerp(P[i][1],P[i+1][1],(v-P[i][0])/(P[i+1][0]-P[i][0]));return P[P.length-1][1];};
const TVR_N=[[-1250,-4.4],[-1000,-3.9],[-912,-3.4],[-864,-2.5],[-810,-1.9],[-764,-1.4],[-700,-0.8],[-620,-0.25],[-548,0]], // a los lados del templo
  TVR_T=[[-1250,-4.4],[-1000,-3.9],[-912,-3.4],[-878,-1.3],[-764,-1.3],[-620,-0.25],[-548,0]];                          // en su eje
function temploRelieve(){const X=[...new Set([...TVR_N,...TVR_T].map(p=>p[0]))].sort((a,b)=>a-b);
  relZona("templo",X,[-812,-106,-66,112,152,678],(x,z)=>{const k=tvLinea([[-106,0],[-66,1],[112,1],[152,0]],z);return lerp(tvLinea(TVR_N,x),tvLinea(TVR_T,x),k);});}
