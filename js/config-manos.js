/* Metrorunners · js/config-manos.js — qué mano lleva cada quien: guante (modelos/mano_<guante>.glb, tools/blender/manos.py) y color.
   piel: a mano limpia, del color de su cara (OJOS_TABLA.piel partido por el claro del modelo, #d9cbc3). La usa js/juego/manos.js; quien no está aquí conserva las manos de su propio modelo. */
"use strict";
CONFIG.manos={
  agD:[0.175,0.615,-0.035],  // dónde queda la empuñadura del arma en la mano derecha (m, en la postura de reposo del modelo)
  guina:-0.35,               // giro de la mano derecha (rad): negativo, la muñeca queda detrás del arma y la palma en el lomo; positivo, la mano se pega al costado. Al cambiarla: tools/manos-agarres.js y manos_poses.py
  agI:[0.161,0.612,-0.012],  // y la barra que toma la izquierda (en espejo)
  cerca:0.6,                 // tamaño (m) con que se decide pasar a la mano liviana: más grande, aguanta detallada desde más lejos
  de:{
    eladio:["piel","#a88063"],norma:["piel","#b0846a"],sonia:["piel","#c98a67"],moises:["piel","#b98056"],herminia:["piel","#94694d"],cristian:["tecnico","#3a3d3f"],renata:["piel","#a87a5c"],isidora:["piel","#a87a5c"],amaro:["piel","#8f6243"],julieta:["piel","#b88d70"],
    veterinario:["cuero","#6b4a30"],atleta:["tecnico","#3a3f45"],ingeniero:["obra","#8a6540"],medica:["nitrilo","#8fb7d6"],grafitera:["pintor","#3c4046"],cantante:["fino","#2c2e33"],
    vecina:["fino","#4a4642"],trabajador:["obra","#8a6a45"],
    catalina:["piel","#704d37"],nacho:["obra","#8a6a45"],rosa:["piel","#c49272"],elba:["obra","#8c7a56"],washington:["piel","#be9877"],herido:["piel","#b58a6b"],
    elisa:["tecnico","#33363a"],manuel:["obra","#8a6a45"],marin:["nitrilo","#7f9cae"],ariel:["pintor","#4a4d50"],giuliano:["fino","#2b2420"],
    segundo:["obra","#7d6a4c"],jacqueline:["fino","#4a4440"],nahuel:["tecnico","#3a3d3f"],ivonne:["obra","#6a5a44"],boris:["cuero","#26282a"],abelina:["fino","#5a5248"],rene:["obra","#8a6a45"],
    osvaldo:["obra","#8a6a45"],yasna:["obra","#4a4640"],benjamin:["obra","#8a6a45"],gladys:["cuero","#5f5648"],wilner:["obra","#6b5a44"],tito:["cuero","#6b4f35"],
    soledad:["nitrilo","#7f9cae"],rodrigo:["obra","#6b5a44"],mireya:["cuero","#8a7a5a"],kevin:["obra","#8a6a45"],
    marcela:["fino","#3a2f2a"],cristobal:["tecnico","#2b2e31"],hernan:["obra","#8a7350"],antonia:["tecnico","#3f434a"],bastian:["tecnico","#2f3236"],daniela:["nitrilo","#7a8a55"],
    patricio:["fino","#4a3a2f"],rosalba:["nitrilo","#a8a27a"],yulimar:["tecnico","#4a4d42"],oscar:["cuero","#33302c"],
    ximena:["cuero","#2b2426"],maicol:["tecnico","#33302e"],lucho:["obra","#8c7a56"],yerko:["tecnico","#4a4240"],camila:["cuero","#a39a80"],quispe:["cuero","#6b5a44"],
    nelson:["obra","#8a7350"],deyanira:["nitrilo","#7f9cae"],franco:["cuero","#a8842f"],ruth:["fino","#4d1d24"]}};
