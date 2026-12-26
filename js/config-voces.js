/* Metrorunners · js/config-voces.js — cómo habla la gente: boca, gestos y voz grabada (js/juego/voces.js y habla.js). Script clásico: va después de config-caras.js. */
"use strict";
CONFIG.habla={
  abre:0.017,                // m que baja la mandíbula con la boca abierta del todo
  // la voz grabada (modelos/voces/, no va en el repositorio). false: solo texto, y la boca y los gestos siguen igual
  voz:true,vol:1.05,         // volumen al lado de la persona
  cerca:3.5,piso:0.3,        // m hasta donde se oye entera · lo menos que baja con la distancia (si su texto se lee, se tiene que oír)
  radio:{vol:0.95,hp:330,lp:3400,sucia:2.2,ruido:0.010}, // por radio: de qué a qué frecuencia pasa, cuánto satura y cuánto sopla de fondo
  cine:{piso:0.6,oye:[1500,11000]}, // en la cinemática: lo menos que baja con la distancia · Hz hasta donde se oye la voz con el oído tapado, del todo y nada
  eco:0.12,                  // cuánto del eco del lugar lleva quien habla en persona
  fondo:0.5,                 // a cuánto baja el ambiente mientras alguien habla
  cola:0.45,                 // s que queda el texto después de la última palabra
  letras:15,                 // letras por segundo de quien habla sin grabación: solo mueve la boca
  guarda:14,                 // grabaciones que se tienen abiertas a la vez
  // cómo mueve las manos cada uno. amp: cuánto · golpe: cuánto marca con cada sílaba fuerte · cab: cuánto mueve la cabeza · usa: sus gestos (HABLA_G, habla.js), se cambia en cada oración
  gente:{
    medica:{amp:0.62,golpe:0.10,cab:0.07,usa:["cuenta","nada","pecho","cuenta","palma"]},      // Catalina: poco y exacto, con una mano
    mecanico:{amp:1,golpe:0.24,cab:0.13,usa:["abre","punta","cuenta","hombros","abre","pecho"]}, // Nacho: las dos manos y el cuerpo entero
    otro:{amp:0.7,golpe:0.13,cab:0.09,usa:["palma","nada","abre","cuenta"]}
  }
};
