/* Metrorunners · js/juego/jefe-ariete-anim.js — cómo se mueve el Ariete. Tres capas, cada cuadro (arieteAnima, la llama zAnimate):
   1. Guion: cada acción (e.ari.acc) es una lista de poses con su hora (ARI_GUION): anticipación, golpe y recuperación. Al cambiar de acción,
      lo que sobra de la pose anterior se desvanece solo, sin saltos.
   2. Pies: plantados en el mundo (ariPies). Andando los manda la distancia recorrida; quieto o girando, da un paso cuando el pie le quedó lejos.
      La cadera baja lo necesario y las piernas se resuelven hacia los pies (piernaIK, personajes-anim.js).
   3. Peso: resortes que siguen a lo que pasa (arrancar, frenar, pisar, recibir tiros) y mueven cadera, melena y pistón.
   Poses en la medida del esqueleto (1 = 3,7 m del Ariete). Solo navegador. Script clásico: comparte el ámbito global con los demás js/. */
"use strict";
/* ---- poses ---- giros en radianes: miembro hacia adelante = x positivo; tronco hacia adelante = x negativo; girar a su izquierda = y positivo; el lado I es -x
   ca cadera [a la derecha, hacia abajo, adelante] · cr su giro · co columna · pe pecho · cu cuello · brazos h hombro y c codo · mu muñeca izquierda
   pI y pD dónde va cada pie [hacia afuera, adelante, punta afuera] · aI y aD [alto, talón arriba] · su [pie I, pie D]: 1 = suelto (no queda plantado) · pt pistón afuera ---- */
const ARI_N={ca:3,cr:3,co:3,pe:3,cu:3,hI:3,cI:1,mu:1,hD:3,cD:1,pI:3,pD:3,aI:2,aD:2,su:2,pt:1},ARI_I={};
let ARI_T=0;for(const k in ARI_N){ARI_I[k]=ARI_T;ARI_T+=ARI_N[k];}
const ARI_BASE={ca:[0,0.055,0],cr:[-0.05,0,0],co:[-0.1,0,0],pe:[-0.1,0,0],cu:[0.18,0,0],hI:[0.35,0,-0.3],cI:0.8,mu:0,hD:[0.15,0,0.34],cD:0.55,pI:[0.215,0.05,0.2],pD:[0.215,-0.06,0.25],aI:[0,0],aD:[0,0],su:[0,0],pt:0};
const ariArma=(o,b)=>{const v=b?b.slice():new Float64Array(ARI_T);for(const k in o){const q=o[k],i=ARI_I[k];if(Array.isArray(q))for(let n=0;n<q.length;n++)v[i+n]=q[n];else v[i]=q;}return v;};
const ARI_POSE={base:ariArma(ARI_BASE)};
{
  const D=(n,o,de="base")=>{ARI_POSE[n]=ariArma(o,ARI_POSE[de]);};
  D("ruge0",{ca:[0,0.17,-0.03],cr:[-0.22,0,0],co:[-0.32,0,0],pe:[-0.38,0,0],cu:[-0.3,0,0],hI:[0.75,0,0.15],cI:1.5,hD:[0.75,0,-0.1],cD:1.3,pI:[0.26,0.08,0.3],pD:[0.26,-0.05,0.3]});
  D("ruge",{ca:[0,0.07,0.03],cr:[0.1,0,0],co:[0.16,0,0],pe:[0.3,0,0],cu:[-0.42,0,0],hI:[0.15,0,-1.2],cI:0.85,hD:[0.15,0,1.2],cD:0.8,pI:[0.27,0.08,0.3],pD:[0.27,-0.05,0.3]});
  D("entra",{ca:[0,0.3,0.02],cr:[-0.35,0.15,0],co:[-0.4,0.1,0],pe:[-0.45,0.1,0],cu:[0.1,0,0],hI:[1.35,0,-0.2],cI:0.35,hD:[0.5,0,0.5],cD:0.5,pI:[0.22,0.2,0.2],pD:[0.22,-0.3,0.2],aD:[0,0.8]});
  // embestida
  D("apunta",{ca:[0,0.2,-0.05],cr:[-0.3,-0.12,0],co:[-0.35,-0.05,0],pe:[-0.28,-0.2,0],cu:[0.6,0.2,0],hI:[1.1,0,-0.1],cI:1.35,hD:[-0.75,0,0.35],cD:1.1,pI:[0.2,0.18,0.1],pD:[0.22,-0.26,0.25],aD:[0,0.35]});
  D("rasca1",{aD:[0.03,0.7],pD:[0.22,-0.06,0.1],ca:[-0.05,0.19,-0.05]},"apunta");
  D("rasca2",{aD:[0.004,0.9],pD:[0.22,-0.46,0.1],ca:[-0.05,0.22,0.01]},"apunta");
  D("agazapa",{ca:[0,0.27,-0.12],cr:[-0.42,-0.1,0],co:[-0.42,0,0],pe:[-0.3,-0.2,0],cu:[0.75,0.15,0],pD:[0.22,-0.34,0.15],aD:[0,0.6]},"apunta");
  D("carga",{ca:[0,0.11,0.06],cr:[-0.38,0.08,0],co:[-0.3,0.05,0],pe:[-0.24,0.12,0],cu:[0.7,-0.1,0],hI:[1.3,0,0.15],cI:1.5,hD:[-0.35,0,0.4],cD:1.25,pI:[0.17,0,0],pD:[0.17,0,0]});
  D("frena",{ca:[0,0.21,-0.17],cr:[0.22,0.35,0.06],co:[0.06,0.15,0],pe:[-0.05,0.1,0],cu:[0.1,-0.5,0],hI:[0.9,0,-0.75],cI:0.9,hD:[-0.3,0,0.95],cD:0.7,pI:[0.27,0.2,0.5],pD:[0.27,-0.03,0.6],aI:[0,-0.12],aD:[0,-0.1],su:[1,1]});
  D("frena2",{ca:[0,0.19,0.07],cr:[-0.28,0.25,0],co:[-0.25,0.1,0],pe:[-0.28,0.05,0],cu:[0.3,-0.3,0],hI:[0.6,0,-0.4],cI:0.6,hD:[0.45,0,0.5],cD:0.4,su:[0,0],aI:[0,0],aD:[0,0]},"frena");
  // martinete: los dos brazos suben el tope, se queda arriba y cae con todo el cuerpo
  D("mJunta",{ca:[0.04,0.19,-0.04],cr:[-0.25,-0.22,0],co:[-0.25,-0.15,0],pe:[-0.25,-0.25,0],cu:[0.45,0.35,0],hI:[0.75,0,0.35],cI:0.9,hD:[-0.35,0,0.3],cD:0.9,pI:[0.22,0.17,0.15],pD:[0.22,-0.17,0.3]});
  D("mAlza",{ca:[0.02,0.03,-0.06],cr:[0.12,0.22,0],co:[0.16,0.01,0],pe:[0.26,-0.08,0],cu:[0.05,0.1,0],hI:[2.11,-0.11,0.55],cI:0.21,hD:[2.32,0.02,-0.38],cD:0.16,pI:[0.22,0.17,0.15],pD:[0.22,-0.17,0.3],aI:[0,0.15]});
  D("mAlza2",{ca:[0.02,0.015,-0.09],cr:[0.18,0.16,0],co:[0.22,-0.04,0],pe:[0.34,-0.07,0],hI:[1.69,-0.12,0.55],cI:1,hD:[2.23,0.07,-0.44],cD:0.44,aI:[0,0.4],aD:[0,0.1]},"mAlza");
  D("mClava",{ca:[0,0.25,0.12],cr:[-0.5,0.07,0],co:[-0.48,0.05,0],pe:[-0.42,0.08,0],cu:[0.75,0,0],hI:[1.3,-0.04,0.53],cI:0.36,hD:[1.69,0,-0.25],cD:0.13,pI:[0.24,0.3,0.15],pD:[0.23,-0.22,0.3],aD:[0,0.5]});
  D("mClava2",{ca:[0,0.31,0.13],cr:[-0.44,0.04,0],co:[-0.51,0.05,0],pe:[-0.54,-0.01,0],cu:[0.5,0,0],hI:[0.7,-0.03,0.41],cI:1.16,hD:[1.8,0,-0.38],cD:0.13},"mClava");
  D("saca",{ca:[-0.03,0.2,-0.04],cr:[-0.22,-0.15,0.03],co:[-0.2,-0.1,0],pe:[-0.15,-0.2,0.05],cu:[0.4,0.2,0],hI:[0.55,0,-0.35],cI:0.7,hD:[0.55,0,0.25],cD:0.85,pI:[0.23,0.16,0.15],pD:[0.23,-0.15,0.3]});
  // pistonazo
  D("pArma",{ca:[0.03,0.14,-0.07],cr:[-0.08,-0.35,0],co:[-0.1,-0.3,0],pe:[-0.06,-0.42,0],cu:[0.15,0.9,0],hI:[1.05,0,-0.15],cI:0.75,hD:[-0.8,0,0.28],cD:1.75,pI:[0.2,0.24,0],pD:[0.23,-0.22,0.6]});
  D("pArma2",{ca:[0.04,0.17,-0.11],cr:[-0.02,-0.42,0],pe:[0,-0.55,0],cu:[0.15,1,0],hD:[-1.0,0,0.28],cD:1.95},"pArma");
  D("pGolpe",{ca:[0,0.2,0.16],cr:[-0.28,0.02,0],co:[-0.2,0.11,0],pe:[-0.17,0.34,0],cu:[0.4,-0.85,0],hI:[-0.55,0,-0.4],cI:1.1,hD:[1.33,0.03,0.19],cD:0.54,pI:[0.2,0.3,0],pD:[0.23,-0.3,0.4],aD:[0,0.6],pt:1});
  D("pRetro",{ca:[0.02,0.14,-0.05],cr:[-0.03,0.03,0.05],co:[0.02,0,0],pe:[0.16,-0.09,0.06],cu:[0.05,0.25,0],hI:[0.1,0,-0.6],cI:0.9,hD:[0.81,0,-0.17],cD:0.47,aD:[0,0],pt:0.75},"pGolpe");
  // escombro: el puño al suelo, tira, lo sube atrás con la cadera girada y lanza
  D("eBaja",{ca:[-0.03,0.34,0.08],cr:[-0.5,0,0],co:[-0.46,-0.04,0],pe:[-0.43,-0.1,0],cu:[0.6,0.2,0],hI:[1.54,0,0.45],cI:0.1,hD:[0.6,0,0.5],cD:0.7,pI:[0.27,0.16,0.35],pD:[0.27,-0.14,0.35]});
  D("eTira",{ca:[-0.03,0.36,0.02],cr:[-0.43,0.01,0.04],pe:[-0.48,-0.11,0.06],cu:[0.3,0.2,0],cI:0.32,co:[-0.48,-0.02,0],hI:[1.49,0,0.52]},"eBaja");
  D("eSube",{ca:[-0.06,0.1,-0.07],cr:[0.08,0.39,0],co:[0.1,0.23,0],pe:[0.2,0.4,0],cu:[0,-0.8,0],hI:[2.03,-0.09,0.41],cI:0.83,hD:[1.2,0,0.1],cD:0.4,pI:[0.22,-0.18,0.5],pD:[0.22,0.2,0]});
  D("eSube2",{ca:[-0.07,0.13,-0.11],cr:[0.11,0.48,0],pe:[0.26,0.48,0],cu:[0,-0.95,0],hI:[1.97,-0.05,0.26],cI:1.07,aD:[0,-0.2],co:[0.08,0.19,0]},"eSube");
  D("eLanza",{ca:[0.02,0.19,0.16],cr:[-0.22,-0.05,0],co:[-0.21,0.02,0],pe:[-0.34,-0.2,0],cu:[0.6,0.75,0],hI:[1.58,-0.02,0.52],cI:0.43,hD:[-0.4,0,0.5],cD:0.8,pI:[0.22,-0.26,0.4],pD:[0.22,0.28,0],aI:[0,0.7]});
  D("eLanza2",{ca:[0.03,0.23,0.15],cr:[-0.45,-0.35,0],pe:[-0.42,-0.5,0],hI:[0.5,0,0.45],cI:0.3},"eLanza");
  // muro de escudos
  D("muro",{ca:[0,0.16,0.03],cr:[-0.2,-0.3,0],co:[-0.18,-0.2,0],pe:[-0.1,-0.3,0],cu:[0.35,0.75,0],hI:[1.2,0,0.5],cI:1.4,hD:[0.3,0,0.3],cD:1.5,pI:[0.2,0.12,0],pD:[0.22,-0.14,0.4]});
  // agarre y lanzamiento
  D("gAbre",{ca:[0.04,0.17,-0.08],cr:[-0.12,0.3,0],co:[-0.12,0.25,0],pe:[-0.05,0.4,0],cu:[0.25,-0.85,0],hI:[-0.25,0,-0.95],cI:0.75,mu:-0.4,hD:[0.6,0,0.4],cD:1.1,pI:[0.22,-0.16,0.5],pD:[0.22,0.16,0]});
  D("gCierra",{ca:[-0.02,0.27,0.16],cr:[-0.38,-0.14,0],co:[-0.34,-0.08,0],pe:[-0.35,-0.15,0],cu:[0.75,0.6,0],hI:[1.66,0,0.25],cI:0.11,mu:0.2,hD:[-0.45,0,0.5],cD:0.9,pI:[0.22,-0.24,0.4],pD:[0.22,0.28,0],aI:[0,0.6]});
  D("sAlza",{ca:[-0.03,0.08,0],cr:[-0.05,-0.14,0],co:[-0.03,-0.13,0],pe:[0.02,-0.15,0],cu:[0.1,0.3,0],hI:[1.44,0,-0.09],cI:0.09,mu:0.3,hD:[-0.2,0,0.55],cD:0.8,pI:[0.23,0.05,0.2],pD:[0.23,0.08,0.2]});
  D("sCara",{cr:[-0.1,0.05,0],pe:[-0.08,0.1,0],cu:[0.1,0.15,0.1],hI:[1.28,-0.1,0.55],cI:0.66},"sAlza");
  D("sAtras",{ca:[-0.05,0.14,-0.1],cr:[0.1,0.39,0],co:[0.08,0.23,0],pe:[0.18,0.52,0],cu:[0.1,-0.85,0],hI:[1.36,-0.09,0.28],cI:1.58,pI:[0.22,-0.16,0.5],pD:[0.22,0.18,0]},"sAlza");
  // salto de demolición
  D("jBaja",{ca:[0,0.36,-0.05],cr:[-0.45,0,0],co:[-0.42,0,0],pe:[-0.35,0,0],cu:[0.85,0,0],hI:[-0.75,0,-0.35],cI:0.35,hD:[-0.75,0,0.35],cD:0.35,pI:[0.25,0.04,0.3],pD:[0.25,-0.04,0.3]});
  D("jBaja2",{ca:[0,0.4,-0.06],cr:[-0.52,0,0],hI:[-0.95,0,-0.35],hD:[-0.95,0,0.35]},"jBaja");
  D("jSale",{ca:[0,0,0.04],cr:[-0.08,0,0],co:[0.06,0,0],pe:[0.12,0,0],cu:[0.35,0,0],hI:[2.3,0,-0.35],cI:0.3,hD:[2.3,0,0.35],cD:0.3,pI:[0.16,-0.08,0],pD:[0.16,-0.12,0],aI:[0,1],aD:[0,1],su:[1,1]});
  D("jVuela",{ca:[0,0,0],cr:[-0.1,0,0],co:[0.05,0,0],pe:[0.18,0,0],cu:[0.2,0,0],hI:[2.5,0,0.25],cI:0.7,hD:[2.8,0,0],cD:0.6,pI:[0.17,0.1,0],pD:[0.17,-0.16,0],aI:[0.3,0.35],aD:[0.16,0.8],su:[1,1]});
  D("jCae",{ca:[0,0.06,0],cr:[-0.16,0.03,0],co:[-0.07,0.03,0],pe:[0.1,-0.01,0],cu:[0.4,0,0],hI:[2.4,0,0.25],cI:0.6,hD:[3.02,0.06,-0.34],cD:0.86,pI:[0.24,0.14,0.2],pD:[0.24,-0.06,0.2],aI:[0.02,0],aD:[0.02,0.2],su:[1,1]});
  D("jPisa",{ca:[0,0.38,0.06],cr:[-0.42,-0.12,0],co:[-0.35,-0.04,0],pe:[-0.5,-0.02,0],cu:[0.8,0,0],hI:[1.24,0,0],cI:0.58,hD:[1.58,0.01,-0.33],cD:0.15,pI:[0.28,0.16,0.3],pD:[0.28,-0.14,0.3],aD:[0,0.3]});
  // combo: gancho, revés y empujón con el escudo. Después queda doblado, sin guardia
  D("cArma",{ca:[-0.04,0.16,-0.07],cr:[-0.1,0.4,0],co:[-0.1,0.3,0],pe:[-0.05,0.45,0],cu:[0.2,-0.95,0],hI:[-0.35,0,-0.7],cI:1.5,hD:[0.8,0,0.2],cD:1.2,pI:[0.23,-0.18,0.5],pD:[0.22,0.16,0]});
  D("cGancho",{ca:[0.04,0.21,0.12],cr:[-0.28,-0.23,0],co:[-0.24,-0.14,0],pe:[-0.25,-0.32,0],cu:[0.5,0.9,0],hI:[0.97,0.01,-0.11],cI:0.62,hD:[-0.4,0,0.5],cD:1,pI:[0.23,-0.22,0.4],pD:[0.22,0.22,0],aI:[0,0.5]});
  D("cCruza",{ca:[0.06,0.19,0],cr:[-0.15,-0.5,0],co:[-0.15,-0.35,0],pe:[-0.1,-0.5,0],cu:[0.3,1.05,0],hI:[1.2,0,0.85],cI:1.5,hD:[-0.5,0,0.5],cD:1,pI:[0.22,0.1,0.1],pD:[0.23,-0.16,0.5]});
  D("cReves",{ca:[-0.04,0.2,0.1],cr:[-0.5,-0.06,0],co:[-0.29,-0.11,0],pe:[-0.1,-0.01,0],cu:[0.4,-0.7,0],hI:[1.35,0,0.18],cI:0.32,hD:[-0.3,0,0.7],cD:0.8,pI:[0.23,0.24,0.1],pD:[0.23,-0.24,0.4],aD:[0,0.5]});
  D("cJunta",{ca:[0,0.24,-0.12],cr:[-0.2,-0.25,0],co:[-0.25,-0.15,0],pe:[-0.2,-0.25,0],cu:[0.6,0.55,0],hI:[0.85,0,0.45],cI:1.9,hD:[0.5,0,0.2],cD:1.4,pI:[0.22,0.12,0],pD:[0.23,-0.2,0.4]});
  D("cEmpuja",{ca:[0,0.2,0.2],cr:[-0.39,-0.09,0],co:[-0.25,-0.1,0],pe:[-0.15,-0.2,0],cu:[0.65,0.35,0],hI:[1.2,0,0.34],cI:1.01,hD:[0.2,0,0.4],cD:0.9,pI:[0.22,0.34,0],pD:[0.23,-0.32,0.3],aD:[0,0.8]});
  D("cCansa",{ca:[0,0.27,0.08],cr:[-0.5,0,0.03],co:[-0.45,0,0],pe:[-0.4,0,0.05],cu:[-0.1,0.1,0],hI:[0.95,0,-0.2],cI:0.15,hD:[1.0,0,0.15],cD:0.15,pI:[0.25,0.22,0.25],pD:[0.25,-0.16,0.35],aD:[0,0.15]});
  // barrido: agachado, tope a la altura de la cintura de un jugador; la espalda gira atrasada y después alcanza al cuerpo
  D("bArma",{ca:[0.05,0.28,-0.02],cr:[-0.36,-0.22,0],co:[-0.34,-0.19,0],pe:[-0.21,-0.34,0],cu:[0.5,0.95,0],hI:[0.9,0,-0.6],cI:0.6,hD:[0.43,0,0.25],cD:0.45,pI:[0.28,0.12,0.2],pD:[0.28,-0.12,0.4]});
  D("bArma2",{ca:[0.06,0.31,-0.03],cr:[-0.23,-0.31,0],pe:[-0.14,-0.45,0],hD:[0.09,0.04,0.34],cD:0.58,co:[-0.26,-0.16,0]},"bArma");
  D("bBarre",{ca:[0,0.3,0.06],cr:[-0.43,0.11,0],co:[-0.36,0.1,0],pe:[-0.25,0.11,0],cu:[0.65,-0.1,0],hI:[-0.5,0,-0.9],cI:0.5,hD:[1.95,-0.07,0.12],cD:0.28,pI:[0.27,0.14,0.2],pD:[0.28,-0.14,0.2],aD:[0.02,0.4],su:[1,1],pt:1});
  D("bPasa",{ca:[-0.05,0.27,0.03],cr:[-0.31,0.33,0],co:[-0.29,0.28,0],pe:[-0.2,0.46,0],cu:[0.45,-0.5,0],hD:[1.42,0,0],cD:0.38,aD:[0,0],su:[0,0],pt:0.8},"bBarre");
  // remates nuevos: cuernos hacia arriba, los dos brazos clavados en el suelo y palmada que cierra las puertas
  D("kBaja",{ca:[0,0.27,0.1],cr:[-0.5,0,0],co:[-0.46,0,0],pe:[-0.42,0,0],cu:[-0.35,0,0],hI:[-0.5,0,-0.5],cI:0.9,hD:[-0.5,0,0.5],cD:0.9,pI:[0.24,0.28,0.15],pD:[0.24,-0.26,0.35],aD:[0,0.3]});
  D("kSube",{ca:[0,0.02,0.1],cr:[0.1,0,0],co:[0.2,0,0],pe:[0.34,0,0],cu:[0.7,0,0],hI:[-0.7,0,-0.95],cI:0.6,hD:[-0.7,0,0.95],cD:0.6,pI:[0.24,0.24,0.15],pD:[0.24,-0.24,0.35],aD:[0,0.45]});
  D("rAlza",{ca:[0,0.06,-0.07],cr:[0.12,0,0],co:[0.18,0,0],pe:[0.3,0,0],cu:[0.2,0,0],hI:[2.35,0,-0.25],cI:0.6,hD:[2.45,0,0.25],cD:0.5,pI:[0.25,0.12,0.25],pD:[0.25,-0.12,0.25]});
  D("rClava",{ca:[0,0.32,0.06],cr:[-0.44,0,0],co:[-0.4,0,0],pe:[-0.48,0,0],cu:[0.85,0,0],hI:[1.35,0,0.08],cI:0.35,hD:[1.5,0,-0.12],cD:0.15,pI:[0.28,0.16,0.3],pD:[0.28,-0.14,0.3]});
  D("rHunde",{ca:[0,0.37,0.08],pe:[-0.54,0,0],cu:[0.6,0,0],hI:[1.42,0,-0.1],cI:0.2,hD:[1.5,0,0.08]},"rClava");
  D("dAbre",{ca:[0,0.1,-0.06],cr:[0.06,0,0],co:[0.12,0,0],pe:[0.28,0,0],cu:[0.15,0,0],hI:[1.25,0,-1.15],cI:0.35,hD:[1.25,0,1.15],cD:0.35,pI:[0.25,0.1,0.25],pD:[0.25,-0.12,0.25]});
  D("dCierra",{ca:[0,0.2,0.1],cr:[-0.28,0,0],co:[-0.24,0,0],pe:[-0.26,0,0],cu:[0.45,0,0],hI:[1.45,0,0.32],cI:0.3,hD:[1.45,0,-0.3],cD:0.3,pI:[0.25,0.18,0.2],pD:[0.25,-0.2,0.3]});
  // golpes que recibe
  D("choca",{ca:[0,0.1,0.14],cr:[-0.1,0,0],co:[-0.1,0,0],pe:[0.1,0,0],cu:[-0.5,0,0],hI:[1.3,0,-0.3],cI:1.8,hD:[0.6,0,0.6],cD:1.6,pI:[0.22,0.14,0.2],pD:[0.22,-0.2,0.3]});
  D("rebota",{ca:[0.05,0.15,-0.2],cr:[0.28,0.1,0.08],co:[0.22,0.1,0],pe:[0.28,0.05,0.1],cu:[0.45,0,0.2],hI:[0.7,0,-1],cI:0.7,hD:[0.5,0,1.1],cD:0.6,pI:[0.26,-0.16,0.4],pD:[0.26,0.06,0.4]});
  D("rodilla",{ca:[0.03,0.335,-0.02],cr:[-0.22,0,0.04],co:[-0.35,0,0.04],pe:[-0.42,0,0.05],cu:[0.72,0.1,0.15],hI:[0.7,0,-0.05],cI:0.45,hD:[0.95,0,0.15],cD:0.08,pI:[0.22,0.27,0.2],pD:[0.19,-0.37,0.1],aD:[0,1.05],su:[0,1]});
  D("rodilla2",{ca:[0.01,0.345,0],cr:[-0.28,0,-0.03],pe:[-0.48,0,-0.05],cu:[0.62,-0.1,-0.15]},"rodilla");
  D("dolor",{ca:[0.04,0.13,0.13],cr:[0.05,0.2,0.1],co:[0.2,0.25,0.1],pe:[0.35,0.3,0.1],cu:[0.45,0.1,0],hI:[-0.4,0,-0.95],cI:1.2,hD:[-0.3,0,1],cD:1.1,pI:[0.22,0.28,0.2],pD:[0.22,0,0.3]});
  D("dolor2",{ca:[-0.03,0.2,0.16],cr:[-0.35,-0.2,-0.08],co:[-0.3,-0.15,0],pe:[-0.35,-0.2,-0.1],cu:[0.1,0,-0.2],hI:[0.8,0,-0.6],cI:0.6,hD:[0.5,0,0.7],cD:0.7,pI:[0.24,0.1,0.2],pD:[0.24,0.3,0.2]});
  // caída: de rodillas y después de frente
  D("xRodillas",{ca:[0,0.335,0.02],cr:[0.02,0,0],co:[-0.05,0,0.03],pe:[-0.1,0,0.04],cu:[-0.2,0,0.1],hI:[0.15,0,-0.2],cI:0.15,hD:[0.2,0,0.2],cD:0.08,pI:[0.2,-0.35,0],pD:[0.2,-0.37,0],aI:[0,1.2],aD:[0,1.2],su:[1,1]});
  D("xMira",{cr:[0.08,0,0],co:[0.05,0,0],pe:[0.08,0,0.05],cu:[0.35,0.15,0.05]},"xRodillas");
  D("xCede",{ca:[0,0.35,0.08],cr:[-0.3,0,0],co:[-0.2,0,0],pe:[-0.25,0,0],cu:[-0.55,0.1,0]},"xRodillas");
  D("xBruces",{ca:[0,0.5,0.44],cr:[-1.5,0.04,0],co:[0,0,0],pe:[0.02,0,0],cu:[0.1,0.5,0],hI:[2.2,0,-0.7],cI:0.5,hD:[0.15,0,0.35],cD:0.1,pI:[0.2,-0.24,0.2],pD:[0.18,-0.25,0.3],aI:[0,1.35],aD:[0,1.35]},"xRodillas");
  // su final (caceria-final.js): empuja la puerta con el hombro
  D("fHombro",{ca:[0.02,0.22,0.17],cr:[-0.42,-0.3,0],co:[-0.3,-0.18,0],pe:[-0.22,-0.28,0],cu:[0.35,0.4,0.1],hI:[1.35,0,0.5],cI:0.95,hD:[1.25,0,0.1],cD:0.7,pI:[0.22,0.3,0],pD:[0.24,-0.4,0.3],aD:[0,0.85]});
  D("fHombro2",{ca:[0.03,0.25,0.23],cr:[-0.48,-0.32,0],pe:[-0.27,-0.3,0],cu:[0.2,0.45,0.12],aD:[0,1]},"fHombro");
  D("xRebota",{ca:[0,0.46,0.46],cr:[-1.42,0.04,0],pe:[0.1,0,0]},"xBruces");
}

/* ---- guiones ---- [hora, pose, cómo llega]: "g" de golpe (parte lento y cae rápido), "f" frenando, "s" suave ---- */
const ARI_PASO={g:u=>Math.pow(u,1.8),f:u=>1-(1-u)**3,s:u=>u*u*(3-2*u)};
// avisa: hora del golpe. Lo de antes se lee en partes de ese tiempo y lo de después ("recupera") va en segundos
const ariCarrera=(T,L)=>L.map(([u,p,q])=>[u*T,p,q||"s"]);
const ARI_TRAS={
  martinete:[[0,"mClava"],[0.07,"mClava2","f"],[0.4,"mClava2"],[0.72,"saca"],[1.05,"base"]],
  piston:[[0,"pGolpe"],[0.05,"pGolpe"],[0.17,"pRetro","f"],[0.42,"pRetro"],[0.85,"base"]],
  arranca:[[0,"eLanza"],[0.14,"eLanza2","f"],[0.3,"eLanza2"],[0.75,"base"]],
  carga:[[0,"frena"],[0.08,"frena"],[0.38,"frena2"],[0.95,"base"]],
  muro:[[0,"muro"],[0.15,"cEmpuja","f"],[0.65,"base"]],
  agarre:[[0,"gCierra"],[0.18,"gCierra"],[0.4,"dolor2"],[0.8,"base"]],
  sostiene:[[0,"eLanza"],[0.14,"eLanza2","f"],[0.35,"eLanza2"],[0.85,"base"]],
  azota:[[0,"eLanza2"],[0.2,"eLanza2"],[0.75,"base"]],
  vuela:[[0,"jPisa"],[0.1,"jPisa"],[0.6,"cCansa"],[1.25,"base"]],
  combo:[[0,"cEmpuja"],[0.16,"cEmpuja"],[0.45,"cCansa"],[1.1,"cCansa"],[1.5,"base"]],
  cornea:[[0,"kSube"],[0.2,"kSube"],[0.55,"cCansa"],[1,"base"]],
  remata:[[0,"mClava"],[0.07,"mClava2","f"],[0.5,"mClava2"],[0.82,"saca"],[1.15,"base"]],
  rieles:[[0,"rHunde"],[0.2,"rHunde"],[0.8,"base"]],
  puertas:[[0,"dCierra"],[0.2,"dCierra"],[0.5,"cCansa"],[1,"base"]],
  barrido:[[0,"bBarre"],[0.16,"bPasa","f"],[0.4,"bPasa"],[0.95,"base"]]
};
// qué guion toca: [poses con hora, segundos, s en que se funde con lo que venía haciendo]
function ariGuion(a){
  const R=ariRitmo(a),t=a.t;
  switch(a.acc){
    case"entra":return[[[0,"entra"],[0.55,"entra"],[1.1,"ruge0","s"],[1.45,"ruge","f"],[2.5,"ruge","s"],[3.2,"base","s"]],t,0.05];
    case"furia":return[[[0,"base"],[0.35,"ruge0","f"],[0.55,"ruge","g"],[1.2,"ruge","s"],[1.6,"base","s"]],t,0.2];
    case"hunde":return[[[0,"base"],[0.3,"mAlza2","f"],[0.55,"mClava","g"]],t,0.15];
    case"apunta":return[[[0,"base"],[0.5,"apunta","s"]],t*R,0.3];
    case"planta":return[ariCarrera(ARI.embestida.aviso/R,[[0,"apunta"],[0.18,"rasca1"],[0.36,"rasca2","g"],[0.52,"rasca1"],[0.68,"rasca2","g"],[0.9,"agazapa","f"],[1,"agazapa"]]),t,0.12];
    case"carga":return[[[0,"carga"]],t,0.16];
    case"martinete":return[ariCarrera(ariCarga(a)/R,[[0,"base"],[0.26,"mJunta","f"],[0.64,"mAlza","s"],[0.8,"mAlza2","f"],[0.97,"mClava","g"]]),t,0.15];
    case"remata":return[ariCarrera(ARI.remata.aviso/R,[[0,"mClava2"],[0.22,"saca","s"],[0.66,"mAlza2","f"],[0.97,"mClava","g"]]),t,0.06];
    case"cornea":return[ariCarrera(ARI.cornada.aviso/R,[[0,"frena"],[0.55,"kBaja","f"],[0.76,"kBaja"],[0.98,"kSube","g"]]),t,0.12];
    case"rieles":{const T=ARI.rieles.aviso/R,E=ARI.rieles.entre;return[[[0,"base"],[T*0.5,"rAlza","f"],[T*0.78,"rAlza"],[T-0.02,"rClava","g"],[T+E*0.35,"rClava"],[T+E*0.65,"saca","s"],[T+E-0.02,"rHunde","g"]],t,0.15];}
    case"puertas":{const C=ARI.puertas,T=C.aviso/R;return[[[0,"base"],[T*0.6,"dAbre","f"],[T,"dAbre"],[T+C.cierra*0.9,"dCierra","g"]],t,0.15];}
    case"piston":return[ariCarrera(ARI.piston.aviso/R,[[0,"base"],[0.45,"pArma","f"],[0.74,"pArma2","s"],[0.97,"pGolpe","g"]]),t,0.12];
    case"arranca":return[ariCarrera(ARI.escombro.aviso/R,[[0,"base"],[0.28,"eBaja","f"],[0.42,"eTira","s"],[0.66,"eSube","s"],[0.78,"eSube2","f"],[0.97,"eLanza","g"]]),t,0.12];
    case"muro":return[[[0,"cJunta"],[0.14,"cJunta"],[0.3,"muro","f"]],t,0.14];
    case"agarre":return[ariCarrera(ARI.agarre.aviso/R,[[0,"muro"],[0.45,"gAbre","f"],[0.74,"gAbre","s"],[0.97,"gCierra","g"]]),t,0.12];
    case"sostiene":return[ariCarrera(ARI.agarre.sostiene,[[0,"gCierra"],[0.3,"sAlza","s"],[0.46,"sCara","s"],[0.68,"sCara","s"],[0.86,"sAtras","f"],[0.97,"eLanza","g"]]),t,0.1];
    case"azota":return[[[0,"sCara"],[0.28,"sAtras","f"],[0.45,"eBaja","g"],[0.62,"eTira"],[0.94,"sAlza","s"],[1,"sAtras","f"],[1.15,"eBaja","g"],[1.36,"eTira"],[1.8,"sCara","s"],[2.16,"sCara"],[2.3,"sAtras","f"],[2.42,"eLanza","g"],[2.56,"eLanza2","f"]],t,0.08]; // en la intro, con Manuel: dos azotes contra el suelo, a la cara y lo lanza (INT_AZOTE)
    case"salto":return[ariCarrera(ARI.salto.aviso/R,[[0,"base"],[0.5,"jBaja","f"],[0.78,"jBaja2","s"],[1,"jSale","g"]]),t,0.15];
    case"vuela":return[[[0,"jSale"],[0.12,"jSale"],[(a.vd||1)*0.45,"jVuela","s"],[(a.vd||1)*0.76,"jCae","s"],[(a.vd||1)-0.17,"jCae"],[(a.vd||1)-0.02,"jPisa","g"]],t,0.08];
    case"combo":{const C=ariCombo(a),[p,q,r]=C.map(v=>v/R);return[[[0,"base"],[p*0.58,"cArma","f"],[p-0.02,"cGancho","g"],[p+q*0.2,"cGancho"],[p+q*0.66,"cCruza","s"],[p+q-0.02,"cReves","g"],[p+q+r*0.2,"cReves"],[p+q+r*0.74,"cJunta","f"],[p+q+r-0.02,"cEmpuja","g"]],t,0.1];}
    case"barrido":{const T=ARI.barrido.aviso/R;return[[[0,"base"],[T*0.5,"bArma","f"],[T*0.86,"bArma2","s"],[T+0.1,"bBarre","g"]],t,0.14];}
    case"aturdido":return[[[0,"choca"],[0.06,"choca"],[0.26,"rebota","f"],[0.5,"rebota"],[0.85,"rodilla","g"],[1.6,"rodilla2","s"],[2.3,"rodilla","s"],[2.65,"cCansa","s"],[3.05,"base","s"]],t,0.04];
    case"tambalea":return[[[0,"base"],[0.1,"dolor","f"],[0.32,"dolor"],[0.62,"dolor2","s"],[0.95,"rodilla","g"],[1.45,"rodilla2","s"],[2,"base","s"]],t,0.05];
    case"suelta":return[[[0,"sCara"],[0.1,"dolor","f"],[0.35,"dolor"],[0.7,"dolor2","s"],[1.15,"base","s"]],t,0.05];
    case"recupera":return[ARI_TRAS[a.antes]||[[0,"base"]],t*(a.antes==="combo"?1:R),a.antes==="barrido"?0.14:0.06];
    case"toca":{const L=[[0,"base"]];for(const g of CFN.ariete.golpes)L.push([g-0.28,"pArma","f"],[g,"pGolpe","g"],[g+0.12,"pRetro","f"]);return[[...L,[CFN.ariete.toca,"fHombro","s"]],t,0.2];}
    case"forceja":{const u=t%1.1;return[[[0,"fHombro"],[0.5,"fHombro2","s"],[1.1,"fHombro","s"]],u,0.14];}
    case"reposa":return[[[0,"base"],[1.1,"xRodillas","s"],[2,"xMira","s"],[3.6,"xMira"],[4.6,"xCede","s"]],t,0.25];
    case"muere":if(a.antes==="reposa")return[[[0,"xCede"],[0.75,"xBruces","g"],[0.88,"xRebota","f"],[1.06,"xBruces","g"]],t,0.1];return[[[0,"base"],[0.12,"dolor","f"],[0.4,"dolor"],[0.9,"xRodillas","g"],[1.25,"xMira","s"],[1.85,"xMira"],[2.15,"xCede","s"],[2.7,"xBruces","g"],[2.82,"xRebota","f"],[3,"xBruces","g"]],t,0.08];
  }
  return[[[0,"base"]],t,0.35];
}
function ariMuestra(L,t,o){
  let i=0;while(i<L.length&&t>=L[i][0])i++;
  const q=ARI_POSE[L[Math.min(i,L.length-1)][1]];if(!i||i===L.length){o.set(q);return o;}
  const p=ARI_POSE[L[i-1][1]],k=ARI_PASO[L[i][2]||"s"]((t-L[i-1][0])/(L[i][0]-L[i-1][0]));
  for(let n=0;n<ARI_T;n++)o[n]=p[n]+(q[n]-p[n])*k;return o;
}

/* ---- resorte ---- f vueltas por segundo, z cuánto se frena ---- */
function ariResorte(r,meta,f,z,dt){
  for(let n=Math.max(1,Math.ceil(dt/0.02)),h=dt/n;n--;){const w=f*6.2832;r.v+=((meta-r.x)*w*w-2*z*w*r.v)*h;r.x+=r.v*h;}
  return r.x;
}

/* ---- pies ---- en metros del mundo. La marcha: largo del ciclo (dos pasos), parte del ciclo apoyado y cuánto levanta el pie ---- */
const ARI_MARCHA={anda:[4.7,0.62,0.5],carga:[8.6,0.36,1.0],muro:[3.2,0.66,0.28]};
function ariPies(e,dt,P,v,al){ // v: m/s, al: hacia dónde va. Devuelve cuál fue el que pisó
  const m=e.zm,s=e.sc,ry=e.g.rotation.y,c=Math.cos(ry),n=Math.sin(ry),pisa=[],sue=[0,1].map(i=>P[ARI_I.su+i]>0.5||e.air>0&&e.ari.acc==="vuela"),suelto=sue[0]&&sue[1];
  const casa=i=>{const k=ARI_I[i?"pD":"pI"],g=i?1:-1,x=P[k]*g*s,f=P[k+1]*s;return[e.x+c*x-n*f,e.z-n*x-c*f,ry-g*P[k+2]];};
  if(!m.pies||Math.hypot(m.pies[0].x-e.x,m.pies[0].z-e.z)>9)m.pies=[0,1].map(i=>{const h=casa(i);return{x:h[0],z:h[1],g:h[2],y:0,ta:0,on:true,u:0,de:h};});
  const F=m.pies,M=ARI_MARCHA[e.ari.acc],[largo,duty,alto]=M||ARI_MARCHA.anda,marcha=!!M&&!suelto&&v>0.6;
  if(marcha&&(!m.marcha||m.cual!==M)){ // echa a andar: parte el pie que ya iba en el aire, o el que quedó más atrás
    const atras=f=>(e.x-f.x)*Math.cos(al)+(e.z-f.z)*Math.sin(al),i=!F[0].on?0:!F[1].on?1:atras(F[1])>atras(F[0])?1:0;
    F.forEach((f,n)=>{f.u0=0;if(!f.on){f.de=[f.x,f.z,f.g];if(n===i)f.u0=Math.min(0.75,f.u);else f.on=true;}});
    m.cual=M;m.fase=((duty+F[i].u0*(1-duty)-i*0.5)%1+1)%1;
    const o=F[1-i],ph=(m.fase+(1-i)*0.5)%1;if(ph>duty){o.on=false;o.de=[o.x,o.z,o.g];o.u0=Math.min(0.85,(ph-duty)/(1-duty));} // corriendo, los dos van en el aire a ratos
  }
  if(!marcha&&m.marcha)for(const f of F)if(!f.on){f.de=[f.x,f.z,f.g];f.u=0;f.T=0.3;f.alto=0.2;}
  m.marcha=marcha;if(marcha)m.fase=(m.fase+v*dt/largo)%1;
  F.forEach((f,i)=>{
    const h=casa(i),ka=ARI_I[i?"aD":"aI"];let y=P[ka]*s,ta=P[ka+1];
    if(sue[i]){const k=1-Math.exp(-26*dt);f.x+=(h[0]-f.x)*k;f.z+=(h[1]-f.z)*k;f.g+=ariGiro(f.g,h[2])*k;f.on=true;f.u=0;}
    else if(marcha){
      const ph=(m.fase+i*0.5)%1;
      if(ph<duty){if(!f.on){f.on=true;pisa.push(i);}const q=ph/duty;ta=Math.max(0,q-0.72)*2.2;} // apoyado: quieto en el mundo; al final levanta el talón
      else{
        if(f.on){f.on=false;f.de=[f.x,f.z,f.g];f.u0=0;}
        const u=f.u=(ph-duty)/(1-duty),k=ariSuave((u-f.u0)/(1-f.u0)),lej=(1-u)*(1-duty)*largo+duty*largo/2,X=h[0]+Math.cos(al)*lej,Z=h[1]+Math.sin(al)*lej;
        f.x=lerp(f.de[0],X,k);f.z=lerp(f.de[1],Z,k);f.g=f.de[2]+ariGiro(f.de[2],h[2])*k;y=alto*Math.sin(Math.PI*Math.pow(u,0.8));ta=lerp(0.6,-0.3,ariSuave(u*1.2));
      }
    }else if(!f.on){
      f.u=Math.min(1,f.u+dt/f.T);const k=ariSuave(f.u);f.x=lerp(f.de[0],h[0],k);f.z=lerp(f.de[1],h[1],k);f.g=f.de[2]+ariGiro(f.de[2],h[2])*k;y+=f.alto*Math.sin(Math.PI*f.u);ta+=0.3*Math.sin(Math.PI*f.u);
      if(f.u>=1){f.on=true;pisa.push(i);}
    }
    f.y+=(y-f.y)*(1-Math.exp(-30*dt));f.ta+=(ta-f.ta)*(1-Math.exp(-22*dt));f.err=Math.hypot(h[0]-f.x,h[1]-f.z)+Math.abs(ariGiro(f.g,h[2]))*0.9;
  });
  if(!marcha&&!suelto){ // quieto: un pie a la vez va a donde le toca; si quedó muy lejos, más rápido
    const i=sue[0]?1:sue[1]||F[0].err>F[1].err?0:1,f=F[i];
    if(f.err>0.42&&f.on&&(F[1-i].on||f.err>1.5&&F[1-i].u>0.6)){f.on=false;f.u=0;f.de=[f.x,f.z,f.g];f.T=clamp(0.42-f.err*0.11,0.14,0.36);f.alto=clamp(f.err*0.3,0.12,0.45);}
  }
  return pisa;
}

/* ---- de la pose al esqueleto ---- */
const _apJ=new THREE.Vector3(),_apQ=new THREE.Quaternion(),_apQ2=new THREE.Quaternion(),_apQ3=new THREE.Quaternion(),_apE=new THREE.Euler(),_apP=[new THREE.Vector3(),new THREE.Vector3()];
function ariPosar(e,P){
  const m=e.zm,K=m.K,I=ARI_I,s=e.sc,ry=e.g.rotation.y,c=Math.cos(ry),n=Math.sin(ry),{hips,legL,legR}=K,L=31*V*0.998;
  const tres=(g,k)=>g.rotation.set(P[I[k]],P[I[k]+1],P[I[k]+2]);
  tres(hips,"cr");tres(K.spine,"co");tres(K.chest,"pe");tres(K.neck,"cu");tres(K.armL.sh,"hI");tres(K.armR.sh,"hD");
  K.armL.el.rotation.x=P[I.cI];K.armR.el.rotation.x=P[I.cD];K.armL.wr.rotation.x=P[I.mu];
  hips.position.set(P[I.ca],H0-P[I.ca+1],-P[I.ca+2]);hips.updateMatrix();_apQ.copy(hips.quaternion).invert();
  const y0=hips.position.y;let y=y0;
  [legL,legR].forEach((l,i)=>{ // tobillo: sube y se adelanta al levantar el talón sobre la punta
    const f=m.pies[i],dx=f.x-e.x,dz=f.z-e.z,t=Math.max(0,f.ta),g=f.g-ry,av=5*V*(1-Math.cos(t));
    _apP[i].set((dx*c-dz*n)/s-Math.sin(g)*av,4*V+f.y/s+5*V*Math.sin(t),(dx*n+dz*c)/s-Math.cos(g)*av);
    _apJ.copy(l.th.position).applyQuaternion(hips.quaternion);const a=_apP[i].x-hips.position.x-_apJ.x,b=_apP[i].z-hips.position.z-_apJ.z;
    y=Math.min(y,_apP[i].y+Math.sqrt(Math.max(0,L*L-a*a-b*b))-_apJ.y);
  });
  hips.position.y=Math.max(y,y0-0.16); // baja hasta que las dos piernas alcancen el suelo
  [legL,legR].forEach((l,i)=>{
    const f=m.pies[i];_apJ.copy(_apP[i]).sub(hips.position).applyQuaternion(_apQ).sub(l.th.position);
    const {X,Z,kn}=piernaIK(_apJ.x,_apJ.y,_apJ.z,clamp(_apJ.length(),0.16,L),l.th.rotation.x);
    l.th.rotation.set(X,0,Z);l.kn.rotation.x=-kn;
    l.an.quaternion.copy(_apQ2.copy(hips.quaternion).multiply(_apQ3.setFromEuler(l.th.rotation)).multiply(_apQ3.setFromEuler(l.kn.rotation)).invert()).multiply(_apQ3.setFromEuler(_apE.set(-f.ta,f.g-ry,0,"YXZ")));
  });
}

/* ---- cada cuadro ---- */
const ariEmpuje=(m,k,v)=>{if(m.res)m.res[k].v+=v;}; // golpe seco a un resorte
function ariMueve(e,dt){
  const a=e.ari,m=e.zm,I=ARI_I,t=performance.now()/1000,ry=e.g.rotation.y;
  if(!m.pose){m.pose=new Float64Array(ARI_T);m.sob=new Float64Array(ARI_T);m.n=-1;m.res={};for(const k of ["inc","lad","peso","cab","mel","pec","gir"])m.res[k]={x:0,v:0};m.ax=e.x;m.az=e.z;m.ary=ry;m.va=m.vl=m.vg=0;m.mar=0;m.fase=0;}
  // lo que de verdad se movió, adelante y al lado
  const dx=e.x-m.ax,dz=e.z-m.az,salta=Math.hypot(dx,dz)>4,h=Math.max(dt,1e-4);m.ax=e.x;m.az=e.z;
  const vx=salta?0:dx/h,vz=salta?0:dz/h,v=Math.hypot(vx,vz),f=-(vx*Math.sin(ry)+vz*Math.cos(ry)),l=vx*Math.cos(ry)-vz*Math.sin(ry),k1=1-Math.exp(-14*dt);
  const va=m.va,vl=m.vl;m.va+=(f-va)*k1;m.vl+=(l-vl)*k1;const acf=(m.va-va)/h,acl=(m.vl-vl)/h,vg=ariGiro(m.ary,ry)/h;m.ary=ry;m.vg+=(vg-m.vg)*k1;
  // guion, fundido con lo anterior
  const [L,tt,T]=ariGuion(a),S=m.sue||(m.sue=new Float64Array(ARI_T)),P=m.P||(m.P=new Float64Array(ARI_T));ariMuestra(L,tt,S);
  if(m.n!==a.n){for(let i=0;i<ARI_T;i++)m.sob[i]=m.n<0?0:m.pose[i]-S[i];m.n=a.n;m.ts=0;m.T=T;m.mudo=false;}
  m.ts+=dt;const w=1-ariSuave(m.ts/m.T);for(let i=0;i<ARI_T;i++)P[i]=m.pose[i]=S[i]+m.sob[i]*w;
  if(a.acc==="carga"&&a.t>0.25&&m.va<m.vmax*0.86){const k=ariSuave((m.vmax*0.86-m.va)/(m.vmax*0.4)),q=ARI_POSE.frena;for(let i=0;i<ARI_T;i++)P[i]=m.pose[i]=lerp(P[i],q[i],k);} // los últimos metros, derrapando
  m.vmax=a.acc==="carga"?Math.max(m.vmax||0,m.va):0;
  // pies
  const al=Math.atan2(vz,vx),pisa=ariPies(e,dt,P,e.air>0?0:v,al),R=m.res,corre=a.acc==="carga";
  for(const i of pisa)ariPisada(e,m.pies[i],corre?1.3:m.marcha?0.9:0.5);
  // paso: la cadera va hacia el pie que carga y sube encima de él; el pecho gira al revés que la cadera
  m.mar+=((m.marcha?1:0)-m.mar)*(1-Math.exp(-7*dt));const g=m.mar,fa=(m.fase-ARI_MARCHA[a.acc==="carga"||a.acc==="muro"?a.acc:"anda"][1]/2)*6.2832,ci=Math.cos(fa),si=Math.sin(fa),am=corre?0.6:1;
  P[I.ca]-=0.05*am*g*ci;P[I.ca+1]+=g*(corre?0.03:0.022)*(1-Math.cos(2*fa));P[I.cr+2]+=0.06*am*g*ci;P[I.cr+1]+=0.16*g*si;
  P[I.co+2]-=0.05*am*g*ci;P[I.co+1]-=0.14*g*si;P[I.pe+1]-=0.17*g*si;P[I.pe+2]-=0.03*g*ci;P[I.cu+1]+=0.15*g*si;
  if(a.acc!=="muro"){const b=Math.sin(fa-0.45);P[I.hI]+=0.42*g*b*(corre?0.4:1);P[I.hD]-=0.3*g*b*(corre?0.6:1);P[I.cI]+=0.18*g*Math.max(0,b);}else P[I.ca+2]+=0.04*g*Math.cos(2*fa);
  // pelvis: se queda con los pies cuando el cuerpo gira, y el torso va adelante
  const pg=clamp((ariGiro(ry,m.pies[0].g+P[I.pI+2]*-1)+ariGiro(ry,m.pies[1].g+P[I.pD+2]))*0.22,-0.4,0.4);P[I.cr+1]+=pg;P[I.co+1]-=pg*0.6;P[I.pe+1]-=pg*0.4;
  // peso
  const inc=ariResorte(R.inc,clamp(acf*0.014,-0.3,0.3),1.5,0.45,dt),lad=ariResorte(R.lad,clamp(acl*0.01-m.vg*Math.min(v,6)*0.012,-0.22,0.22),1.4,0.5,dt),peso=ariResorte(R.peso,0,3.2,0.38,dt),pec=ariResorte(R.pec,0,3.6,0.35,dt),gir=ariResorte(R.gir,clamp(m.vg*0.09,-0.35,0.35),1.8,0.45,dt);
  P[I.cr]-=inc*0.5;P[I.co]-=inc*0.4;P[I.cr+2]-=lad*0.6;P[I.co+2]-=lad*0.4;P[I.ca+1]+=clamp(peso,-0.05,0.12);P[I.co]-=peso*0.9;P[I.pe]-=peso*0.8-pec;
  P[I.hI+2]-=Math.abs(peso)*0.8;P[I.hD+2]+=Math.abs(peso)*0.8;P[I.hI+1]+=gir*0.5;P[I.hD]+=gir*0.25-inc*0.4;P[I.hI]-=gir*0.25+inc*0.4;
  P[I.cu]+=ariResorte(R.cab,-peso*1.5-inc*0.5,2.3,0.3,dt);
  // respira: más hondo mientras peor está
  const mal=clamp(1-e.hp/e.max,0,1),vivo=a.acc==="muere"?0:1,ri=1.5+mal*1.6;m.re=(m.re||0)+dt*ri;const re=Math.sin(m.re)*vivo*(1+mal*0.7)*(a.acc==="aturdido"||a.antes==="combo"&&a.acc==="recupera"?1.8:1);
  P[I.pe]+=re*0.028;P[I.co]+=re*0.012;P[I.hI+2]-=re*0.022;P[I.hD+2]+=re*0.022;P[I.cu]-=re*0.025;P[I.ca+1]-=re*0.004;m.resp=re;
  if(a.acc==="aturdido"&&a.t>0.6){P[I.cu+2]+=Math.sin(a.t*3.1)*0.2;P[I.cu+1]+=Math.sin(a.t*2.1)*0.25;P[I.co+2]+=Math.sin(a.t*2.6)*0.06;}
  const tiembla=a.acc==="furia"&&a.t>0.5&&a.t<1.3||a.acc==="entra"&&a.t>1.4&&a.t<2.5?1:a.acc==="sostiene"?0.6:a.acc==="planta"?0.35:a.acc==="martinete"&&P[I.hD]>2.5?0.5:0;
  if(tiembla){P[I.pe+1]+=Math.sin(t*41)*0.03*tiembla;P[I.cu+1]+=Math.sin(t*47)*0.04*tiembla;P[I.hD+2]+=Math.sin(t*53)*0.03*tiembla;}
  // te sigue con la cabeza mientras anda o espera
  if(a.acc==="anda"||a.acc==="muro"||a.acc==="agarre"){const q=ariGiro(ry,Math.atan2(-(st.x-e.x),-(st.z-e.z))),d=Math.hypot(st.x-e.x,st.z-e.z);m.mira=(m.mira||0)+((Math.abs(q)<1.9&&d<45?clamp(q,-0.8,0.8):0)-(m.mira||0))*(1-Math.exp(-4*dt));}
  else m.mira=(m.mira||0)*Math.exp(-5*dt);
  if(a.acc!=="muro")P[I.cu+1]+=m.mira*0.7;P[I.pe+1]+=m.mira*0.12;
  ariPosar(e,P);
  m.mel=ariResorte(R.mel,clamp(-acf*0.02-m.va*0.02,-0.5,0.5)-P[I.cu]*0.35+peso*1.5,1.7,0.16,dt); // la melena se queda atrás
  return P;
}
// un pie que llega al suelo: se oye, tiembla, levanta polvo ahí mismo y el cuerpo carga el peso
function ariPisada(e,f,k){
  arieteOye("pisada",f.x,f.z,0.3+0.8*k);ariRetumba(e,0.3*k,14+18*k);ariEmpuje(e.zm,"peso",0.42*k);if(!charcoPie(f.x,e.y+(e.air||0),f.z,0,0,1+k,0.45))puff(f.x,(e.air||0)+0.15,f.z,Math.round(3+5*k),0x8d867a,1.5+1.5*k,1+0.5*k);
}
