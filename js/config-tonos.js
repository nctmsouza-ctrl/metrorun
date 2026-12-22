/* Metrorunners · js/config-tonos.js — los colores que se pueden elegir para cada traje (js/juego/trajes-color.js). El color cambia solo la parte teñida del traje:
   cuero, acero, piel y telas neutras quedan igual. El primero es siempre el color de fábrica. No borrar ni reordenar: se guarda y se manda por red su número.
   Script clásico: va después de config.js. Se carga también en Node: el servidor revisa que el color exista. */
"use strict";
Object.assign(CONFIG.trajes,{
  tonos:[["Original",null],["Óxido","#a8452c"],["Mostaza","#c9982f"],["Oliva","#76803c"],["Petróleo","#2b7f8a"],["Azul","#3f68a8"],["Ciruela","#7b4a86"],["Rosa viejo","#c06a86"],["Hueso","#d8d1bf"],["Carbón","#4a4d54"]],
  tonosNo:{medica:[1]},   // la cruz de la médica toma el color del traje, y nunca es roja
  /* dónde está el color de fábrica de cada vocación, para reconocerlo en la textura. tono: matiz (0 a 1) · ancho: cuánto se aleja a cada lado · borde: transición ·
     sat: [desde, hasta] saturación en que empieza a contar como teñido · pleno: saturación del color puro · luz: brillo del color puro */
  acento:{
    atleta:     {tono:0.075,ancho:0.050,borde:0.02,sat:[0.50,0.62],pleno:0.80,luz:0.85},
    ingeniero:  {tono:0.125,ancho:0.030,borde:0.02,sat:[0.35,0.50],pleno:0.75,luz:0.85},
    medica:     {tono:0.425,ancho:0.080,borde:0.03,sat:[0.08,0.20],pleno:0.65,luz:0.55},
    veterinario:{tono:0.520,ancho:0.060,borde:0.03,sat:[0.12,0.25],pleno:0.70,luz:0.60},
    grafitera:  {tono:0.880,ancho:0.080,borde:0.03,sat:[0.15,0.30],pleno:0.70,luz:0.80},
    cantante:   {tono:0.880,ancho:0.080,borde:0.03,sat:[0.12,0.25],pleno:0.70,luz:0.80}
  }
});
