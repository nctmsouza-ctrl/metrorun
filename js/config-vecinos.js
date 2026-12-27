/* Metrorunners · js/config-vecinos.js — las diez personas que viven en PM-01: cómo es cada una, dónde hace su vida y qué necesita la comunidad para seguir viva.
   Todo el tiempo va en días del juego (CONFIG.cielo.diaMinutos) y solo corre mientras alguien juega. Reglas en js/juego/vecinos.js.
   Script clásico: va después de config-gente.js. Se carga también en Node. */
"use strict";
CONFIG.vecinos={
  // edad: nino, adulto, mayor · fragil: cuánto más rápido le hace mal [hambre, sed, aire] · de: a quién quiere (lo llora y lo busca) · gusta: lo que más hace · enfermo: con cuánto daño en los pulmones empieza
  gente:{
    eladio:  {nombre:"Eladio Fuenzalida",edad:"mayor", fragil:[1.1,1.2,1.2],de:["amaro","herminia"],gusta:{compuerta:2,cartas:1.5}},
    norma:   {nombre:"Norma Huerta",     edad:"adulto",fragil:[1,1,1],      de:["sonia"],gusta:{cocina:2.2}},
    sonia:   {nombre:"Sonia Llanquileo", edad:"adulto",fragil:[1,1,1],      de:["norma","isidora"],gusta:{costura:2.2}},
    moises:  {nombre:"Moisés Aravena",   edad:"adulto",fragil:[1,1,1.6],    de:["isidora"],gusta:{cocina:1.6},enfermo:0.5},
    isidora: {nombre:"Isidora Aravena",  edad:"nino",  fragil:[1.15,1.2,1.2],de:["moises","amaro"],gusta:{luche:1.3}},
    amaro:   {nombre:"Amaro Fuenzalida", edad:"nino",  fragil:[1.15,1.2,1.2],de:["eladio","isidora"],gusta:{luche:2}},
    renata:  {nombre:"Renata Ibarra",    edad:"nino",  fragil:[1.05,1.1,1.1],de:["julieta"],gusta:{tablero:2.2}},
    julieta: {nombre:"Julieta Ibarra",   edad:"nino",  fragil:[1.2,1.3,1.3],de:["renata"],gusta:{luche:1.2}},
    herminia:{nombre:"Herminia Catril",  edad:"mayor", fragil:[1.15,1.2,1.3],de:["eladio"],gusta:{cartas:1.6,costura:1.2}},
    cristian:{nombre:"Cristián Sandoval",edad:"adulto",fragil:[1,1,1],      de:[],gusta:{tablero:1.2,manivela:1.5}}
  },
  // lugares: cupo · da: qué necesidad calma y cuánto por hora · quien: edades que lo usan (todas si falta) · hora: [desde, hasta] · dura: [mín, máx] en horas del juego
  lugares:{
    cama:     {cupo:10,da:{sueno:0.13},dura:[3,6]},
    mesa:     {cupo:7, da:{hambre:0.9,gente:0.05},hora:[6.5,22.5],dura:[0.4,0.8]},
    cocina:   {cupo:2, da:{oficio:0.5,gente:0.1},quien:["adulto","mayor"],hora:[7,21],dura:[1,2]},
    costura:  {cupo:2, da:{oficio:0.5},quien:["adulto","mayor"],hora:[8,22],dura:[1,2.5]},
    cartas:   {cupo:4, da:{gente:0.6,oficio:0.15},hora:[9,23],dura:[0.8,1.8]},
    luche:    {cupo:4, da:{gente:0.4,oficio:0.7},quien:["nino"],hora:[7,21],dura:[0.6,1.5]},
    compuerta:{cupo:1, da:{oficio:0.45},quien:["adulto","mayor"],dura:[1,2.5]},
    tablero:  {cupo:3, da:{oficio:0.4},hora:[6.5,23],dura:[0.4,1]},
    rincon:   {cupo:10,da:{gente:0.15,oficio:0.1},hora:[6.5,24],dura:[0.3,0.8]}, // sentarse a mirar pasar el rato
    manivela: {cupo:1, da:{oficio:0.4},quien:["adulto","mayor"],dura:[0.8,1.5]}
  },
  sube:{sueno:0.052,hambre:0.075,gente:0.09,oficio:0.14}, // cuánto crece cada necesidad por hora
  elige:3,        // elige al azar, con peso, entre las tantas mejores opciones: así no parecen relojes
  empieza:{comida:30,agua:20,aire:1},
  caja:10,        // raciones que trae una caja de conservas (una ración: una persona, un día)
  goteo:7,        // personas que alcanza a dar de beber por día la cañería rota, hasta que se hace «Agua»
  agua:40,        // cuánto cabe guardado
  ventilador:{gasta:0.12,arregla:0.35,gira:0.6}, // cuánto se gasta por día · cuánto devuelve un arreglo · parte del día que hay que girarlo para que el aire no baje
  mal:{hambre:0.26,sed:0.45,aire:0.24}, // daño por día sin nada de eso
  sana:0.55,      // lo que se recupera por día, si no le falta nada
  medica:2.2,     // con Catalina en la base se recupera así de más rápido
  sola:0.17,      // lo que empeora por día quien llegó enfermo, mientras no hay médica
  etapas:[0.3,0.6,0.85,1], // decaído, enfermo, grave, muere
  entre:0.7,      // días, por lo menos, entre una muerte y la siguiente: siempre queda tiempo de hacer algo
  duelo:2         // días que dura la pena
};
