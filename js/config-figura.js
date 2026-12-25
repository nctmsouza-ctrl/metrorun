/* Metrorunners · js/config-figura.js — el mismo traje para mujer y para hombre. Cada traje se modeló sobre un cuerpo (hace); el otro sale al cargar, sin modelos nuevos:
   js/juego/trajes-figura.js le aplica esta silueta al cuerpo y a sus piezas por igual, así nada se atraviesa. Las medidas son las de config-contextura.js, más
   busto: cm hacia adelante (negativo: lo aplana) · pelo: "saca" quita lo que cuelga del pelo; "cola" le pone la cola de la atleta, que asoma bajo el casco o la capucha.
   Script clásico: va después de config-tonos.js. Se carga también en Node: el servidor revisa qué trajes tienen los dos. */
"use strict";
CONFIG.figura=Object.fromEntries(Object.entries({
  //            hace  alto hombros pecho cintura cadera busto brazos piernas pelo
  atleta:     ["f", 1.03, 3.0, 1.10, 1.12, 0.87, -2.4, 1.20, 0.98, "saca"],
  ingeniero:  ["m", 0.97,-2.4, 0.90, 0.84, 1.05,  2.4, 0.84, 0.95, "cola"],
  medica:     ["f", 1.03, 3.0, 1.10, 1.12, 0.95, -2.0, 1.18, 1.06, ""],
  veterinario:["m", 0.97,-2.0, 0.91, 0.86, 1.05,  2.2, 0.86, 0.96, ""],
  grafitera:  ["f", 1.03, 2.8, 1.09, 1.11, 0.96, -2.0, 1.17, 1.06, "saca"],
  cantante:   ["f", 1.03, 2.8, 1.09, 1.11, 0.94, -2.2, 1.17, 1.06, "saca"]
}).map(([id,[hace,alto,hom,pecho,cint,cad,busto,bra,pier,pelo]])=>[id,{hace,alto,hom:hom/100,pecho,cint,cad,panza:0,busto:busto/100,bra,pier,encorva:0,cab:Math.pow(alto,-0.7),pelo}]));
