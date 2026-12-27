/* Metrorunners · js/config-ojos.js — ojos, piel y tela de cerca: el color de ojos de cada persona y de cada cabeza de las Pesadillas, y cuánto se nota cada material.
   La usan js/juego/piel-ojos.js y tools/ojos.js. Colores como se ven en pantalla. Script clásico; va después de config-manos.js. */
"use strict";
CONFIG.ojos={
  // piel: viveza del color (1 = como viene en el modelo, menos = menos naranja) y cuánto se aclaran las más oscuras, luz que se cuela en rojo donde la sombra parte (r, g, b = hasta dónde da la vuelta), brillo de grasa, velo (cuánto del reflejo ancho de la luz queda sobre la piel) y rubor de la cara · tela: pelusa que brilla a contraluz por clase (tela, mezclilla, punto) y en las Pesadillas
  piel:{viveza:0.71,claro:1,vuelta:[0.22,0.12,0.08],fuerza:0.12,grasa:0.22,velo:0.45,rubor:0.1,pesadilla:0.6},tela:{pelusa:[0.45,0.25,0.8],pesadilla:0.45,hilo:0.16},
  // medidas de la cabeza sin contextura (m): separación al centro, media abertura a lo ancho, hacia arriba y hacia abajo, radio del iris; alto = altura del ojo según quién hizo el cuerpo
  forma:{x:0.0357,ancho:0.0165,arriba:0.0048,abajo:0.0066,iris:0.0066,bola:0.0135,cuello:1.335,alto:{gente:1.4568,sobreviviente:1.4628,pm:1.4488}},
  // parpadeo: segundos entre uno y otro, y cuánto dura · mira: cada cuántos segundos cambia de punto, y qué parte del tiempo es a quien lo ve
  parpadeo:[2.6,6.2,0.17],mira:{cada:2.3,ati:0.62,tope:[0.42,0.22]},
  brillo:1.3, // reflejo pequeño que da vida al ojo: se apaga con la luz del lugar
  gente:{ // iris
    eladio:"7d8a8c",norma:"3a2a1c",sonia:"24160f",moises:"2f1f15",herminia:"4a4038",cristian:"3a2a1c",renata:"2b1a12",isidora:"3a2618",amaro:"24160f",julieta:"4a3322",
    elisa:"4b3220",manuel:"3a2a1c",marin:"2c1a12",ariel:"3f4f3a",giuliano:"4a5a3f",segundo:"33241a",jacqueline:"4a3020",nahuel:"2b1a12",ivonne:"5a6a4a",boris:"4a4a44",abelina:"3a2a1c",
    rene:"3a2a1c",osvaldo:"4a4a3a",yasna:"3f2a1c",benjamin:"4f6a5a",gladys:"2f1f15",wilner:"1c110c",tito:"4a5a5f",marcela:"4a3a2a",cristobal:"2f1f15",hernan:"2f1f15",antonia:"4f6a6a",
    bastian:"4f6a6a",daniela:"3a2a1c",ximena:"2f1f15",maicol:"3a2a1c",lucho:"3a2a1c",yerko:"24160f",camila:"2b1a12",quispe:"24160f",soledad:"2f1f15",rodrigo:"4a5a4a",mireya:"3a2a1c",
    kevin:"4f5a5f",patricio:"4a5a4a",rosalba:"2f1f15",yulimar:"2b1a12",oscar:"4a5a5f",nelson:"2f1f15",deyanira:"1c110c",franco:"3f4f3a",ruth:"4a5a5f",
    catalina:"2c1a12",nacho:"2f1d14",washington:"3a2a1c",vecina:"5a3d24",trabajador:"4a3020",herido:"3a2a1c"},
  // por cabeza (x_c0, x_c1…): [blanco, iris, pupila (1 = dilatada), hacia dónde se le va la mirada (derecha, arriba), cuánto sigue a quien lo ve]
  criaturas:{
    apretados:[["b9b4a0","9a9b94",0.4,0,0,0.9],["b9b4a0","9a9b94",0.4,0,0,0.9],["b9b4a0","9a9b94",0.4,0,0,0.9],["b9b4a0","9a9b94",0.4,0,0,0.9]],
    atrasado:[["b9b4a0","5d6b70",0.7,0,0,1],["b9b4a0","8d9290",0.5,0,0.35,0.7],["c9c4b2","a9aaa2",0.25,0,0,1]],
    manoteo:[["b9b4a0","8d9290",0.5,0,0,1],["b9b4a0","5d5a4c",0.9,0.55,-0.05,0.4],["c9c4b2","a9aaa2",0.3,0,0,1]],
    sirena:[["cfc3b4","8f9aa0",0.95,0,0.8,0.15]],
    balon:[["b9b4a0","5b5a4c",0.95,0.15,0.15,0.8],["b06a5c","6a7a6a",0.95,-0.2,0.2,0.8],["b9b4a0","3a2c20",0.95,0,0.3,0.7]],
    camilla:[["dcd3bd","4a3a26",0.95,0,0.15,0.9],["b9b5a6","8f9ba0",0.95,0.1,0.3,0.5],["b9b4a0","5b5a4c",0.95,0,0,1]],
    dearriba:[["d9cfae","c9c2a0",0.95,0,0.9,0.2],["c8bfa6","8d9296",0.95,0.1,0.6,0.35],["b8483c","e0d9c0",0.95,-0.1,0.8,0.25]]}
};
