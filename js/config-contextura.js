/* Metrorunners · js/config-contextura.js — la contextura de cada persona de CONFIG.gente: su silueta. Se aplica al cargar el cuerpo (js/juego/contextura.js), sin volver a hornear el modelo.
   Orden: alto (1 = el mismo de los jugadores) · hombros (cm que sale cada uno) · pecho · cintura · cadera (veces el ancho) · panza (cm hacia adelante) · brazos · piernas (veces el grosor) · encorva (rad) · busto (cm hacia adelante; negativo, lo aplana: la gente chica) · cae: cm que le bajan los hombros hacia afuera (0: la espalda cuadrada de los jugadores) · fino: cuánto se angosta el antebrazo hacia la muñeca (los que van arremangados) · nuca: medio ancho del cuello en cm (solo niños: además les achica la cabeza).
   Script clásico: va después de config-gente.js. Se carga también en Node: el alto mueve la zona de la cabeza al disparar (js/juego/humanos.js). */
"use strict";
CONFIG.contextura=Object.fromEntries(Object.entries({
  // runners
  eladio:  [0.96, 0.0,0.95,1.02,0.96, 1,0.86,0.86,0.16,0,3.2],
  norma:   [0.91,-0.8,1.04,1.18,1.18, 5,0.92,1.06,0.05,0,2.6],
  sonia:   [0.93, 0.0,1.02,1.04,1.12, 1,1.00,1.04,0.02,0,2.6,0.36],
  moises:  [1.02, 0.5,0.98,1.06,1.00, 3,0.92,0.94,0.10,0,2.6,0.34],
  herminia:[0.86,-1.0,1.02,1.14,1.16, 3,0.92,0.95,0.22,0,3.4],
  cristian:[1.02, 0.0,0.93,0.94,0.94, 0,0.88,0.94,0.05,0,2.4],
  renata:  [0.86,-3.0,0.84,0.94,0.86, 0,0.74,0.84,0,-1.2,3,0,4.7],
  isidora: [0.76,-3.6,0.84,1.04,0.88, 0.4,0.72,0.86,0,-2.2,3.2,0,4.6],
  amaro:   [0.70,-3.8,0.86,1.08,0.90, 0.8,0.74,0.88,0,-2.4,3.2,0,4.6],
  julieta: [0.62,-4.2,0.88,1.18,0.96, 1.6,0.78,0.95,0,-2.6,3.2,0,4.6],
  elisa:   [1.00, 0.0,1.00,0.94,1.02, 0,1.00,1.05,0],     // atlética
  manuel:  [0.95, 3.5,1.14,1.29,1.11, 7,1.26,1.12,0.02],  // bajo, ancho y con guata
  marin:   [1.07, 2.5,1.04,1.01,0.96, 0,1.00,0.94,0.02],  // alto y seco
  ariel:   [0.94,-1.0,0.90,0.95,0.96, 0,0.84,0.86,0.03],  // chico y flaco
  giuliano:[1.03, 4.5,1.13,1.01,0.96, 0,1.18,1.00,0],     // espalda ancha, cintura angosta
  // Los Topos
  segundo:   [0.96, 2.5,1.08,1.23,1.07, 5,1.12,1.02,0.05],
  jacqueline:[0.94,-0.5,1.03,1.10,1.18, 2,1.04,1.16,0],
  nahuel:    [0.98,-0.5,0.90,0.95,0.93, 0,0.84,0.86,0],
  ivonne:    [1.04, 0.0,0.97,0.92,1.00, 0,0.92,0.98,0],
  boris:     [1.08, 5.5,1.22,1.33,1.13, 8,1.32,1.18,0],
  abelina:   [0.89, 0.0,1.08,1.20,1.22, 5,1.10,1.12,0.10],
  rene:      [1.00, 5.0,1.18,1.15,1.05, 2,1.34,1.08,0.02],
  // Bomberos
  osvaldo: [1.05, 4.5,1.17,1.29,1.10, 8,1.20,1.10,0],
  yasna:   [0.96, 1.5,1.03,0.98,1.06, 0,1.10,1.14,0],
  benjamin:[1.05, 0.5,0.92,0.95,0.93, 0,0.86,0.88,0],
  gladys:  [0.91, 1.0,1.12,1.22,1.24, 5,1.16,1.18,0.03],
  wilner:  [1.08, 5.0,1.14,1.04,0.98, 0,1.24,1.06,0],
  tito:    [0.94, 0.0,0.95,1.11,1.00, 4.2,0.88,0.86,0.13],
  soledad: [0.99, 0.5,1.02,1.04,1.13, 1,1.02,1.12,0],
  rodrigo: [1.01, 4.5,1.13,1.01,0.99, 0,1.24,1.08,0],
  mireya:  [0.93, 1.5,1.18,1.30,1.28, 8,1.24,1.22,0.04],
  kevin:   [0.93, 0.5,0.97,1.05,1.01, 0,0.94,0.96,0],
  // Instituto
  marcela:  [1.03, 0.0,0.95,0.91,0.98, 0,0.90,0.92,0],
  cristobal:[1.06, 5.0,1.16,1.04,1.00, 0,1.28,1.14,0],
  hernan:   [0.95, 1.5,1.03,1.23,1.05, 6,0.98,0.94,0.09],
  antonia:  [0.93,-1.0,0.90,0.88,0.94, 0,0.84,0.92,0],
  bastian:  [1.02, 0.0,0.90,0.94,0.93, 0,0.83,0.85,0.04],
  daniela:  [0.97, 0.0,1.03,1.04,1.12, 1,1.00,1.06,0],
  patricio: [1.04, 1.5,1.03,1.23,1.07, 7,0.96,0.94,0.05],
  rosalba:  [0.94, 1.0,1.13,1.18,1.24, 4,1.20,1.22,0],
  yulimar:  [1.05, 0.5,1.00,0.90,1.10, 0,0.96,1.08,0],
  oscar:    [0.99, 0.0,0.93,1.06,0.98, 2,0.86,0.85,0.12],
  // Estadio
  ximena:   [1.01, 2.0,1.10,1.12,1.16, 3,1.12,1.14,0],
  maicol:   [0.97, 3.0,1.07,1.07,1.00, 0,1.12,0.98,0],
  lucho:    [0.92, 1.0,1.02,1.25,1.05, 6,1.02,0.94,0.10],
  yerko:    [1.09, 5.0,1.18,1.17,1.07, 2,1.26,1.16,0],
  camila:   [1.05, 1.5,1.00,0.92,1.02, 0,1.02,1.10,0],
  quispe:   [0.92, 2.5,1.10,1.15,1.06, 2,1.12,1.06,0],
  nelson:   [0.98, 3.0,1.16,1.37,1.15,10,1.14,1.06,0.03],
  deyanira: [1.02, 1.5,1.05,0.96,1.16, 0,1.08,1.20,0],
  franco:   [1.00, 0.0,0.92,0.96,0.94, 0,0.88,1.00,0],
  ruth:     [0.90, 0.5,1.10,1.20,1.20, 6,1.08,1.10,0.07]
}).map(([id,[alto,hom,pecho,cint,cad,panza,bra,pier,encorva,busto=0,cae=0,fino=0,nuca=0]])=>[id,{alto,hom:hom/100,pecho,cint,cad,panza:panza/100,bra,pier,encorva,busto:busto/100,cae:cae/100,fino,nuca:nuca/100,cab:Math.pow(alto,nuca?-0.45:-0.7)}]));
// la costura del hombro de quien tiene «cae» (m): de y a, desde dónde y hasta dónde hacia el cuello se esconde el borde de la manga; entra, baja y junta (veces, de adelante a atrás), cuánto; piel, hasta dónde llega a los lados la base del cuello; pulso, cuánto se oscurece el brazo desnudo al llegar a la mano; cuello, el de los niños: dónde está su centro hacia atrás (m), fondo contra ancho y cuánto se deja de lo que sobra, cuánto sube el cuello de la ropa (unidades del cuerpo) y ancho de la base (m)
CONFIG.contexturaSisa={de:0.02,a:0.055,entra:0.03,baja:0.022,junta:0.6,piel:0.075,pulso:0.3,cuello:{eje:0.022,hondo:1,deja:0.12,sube:1.4,base:0.045}};
