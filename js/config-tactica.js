/* Metrorunners · js/config-tactica.js — números de cómo se reparten la pelea las Pesadillas (reglas en js/juego/pesadillas-tactica.js).
   La meta: que quedarse quieto disparando no sirva, y que a quien se mueve no le cueste más que antes. Se mide con node tools/tester/quieto.js. Script clásico: va después de config.js. */
"use strict";
CONFIG.tactica={
  cada:0.4,                 // s entre una decisión y la siguiente, por jugador
  quieto:{radio:3,baja:3,oye:40},  // baja: s que descuenta cada vez que se corre (correr lo deja en cero al tiro; que lo boten de un golpe, no) · radio: m que hay que correrse para que deje de contar como parapetado · m a los que tiene que haber alguna cazando para que cuente
  flanco:{                  // una se abre y entra por detrás
    quienes:["atrasado","manoteo","dearriba","apretados"],
    desde:3,doble:6,dobleQuieto:5, // cuántas tienen que estar cazando para que una se abra · para que lo hagan dos · y s parapetado para que vayan dos aunque sean menos
    lejos:[5,32],           // m a los que tiene que estar para abrirse
    r:[5.5,7.5,4],          // m detrás de la persona a los que intenta llegar
    evita:6.5,peso:7,       // m que se mantiene lejos mientras rodea · cuánto le cuesta pasar más cerca
    vel:1.35,dura:13,descanso:[4,8] // cuánto más rápido va · s que insiste · s hasta la próxima
  },
  saca:{                    // le tiran algo a quien no se mueve
    desde:3,cada:[1.6,2.6],insiste:9,lejos:[4.5,24],g:15,vuela:[0.95,1.35,0.75,0.5],rapido:20,puesto:[6,9,13],busca:8,andanada:3,otra:[5,2.4], // s parapetado antes del primero · s entre uno y otro (la mitad si lleva insiste s o más en el mismo sitio) · m · gravedad · s de vuelo que prueba, hasta hallar uno que no choque · m/s máximo · m a los que busca un puesto desde donde sí le llegue · s que insiste en llegar a ese puesto · cuántas tiran a la vez justo antes de entrar todas · s antes de que la misma tire de nuevo, si puede avanzar: cuando son pocas · cuando ya son para juntarse
    apretados:{avisa:1.15,r:2.1,dano:4.2,bota:9},           // un pedazo de vereda
    balon:{avisa:1.25,r:4.4,dano:4,mecha:1.1,rueda:7}             // un balón de gas: cae, silba y revienta. Si no le llega directo, lo tira por la puerta y rueda hasta estos m
  },
  llama:{                   // una se aparta y llama a las que andan cerca y no saben
    quienes:["atrasado","apretados","manoteo"],
    avisa:1.6,r:50,max:4,flanco:2,cada:[24,34],lejos:[7,34],corta:0.16,aturde:1.2 // m · cuántas vienen · cuántas de esas entran por detrás · parte de su vida que hay que quitarle para callarla
  },
  junta:{                   // nadie entra de a una contra alguien parapetado: esperan tapadas, y cuando la de atrás está lista entran todas
    desde:3,minimo:3,espera:[5,8],asalto:8,cada:[3,6],turnos:3, // s parapetado · cuántas tienen que ser · s que aguantan juntándose · s que dura la entrada · s hasta juntarse de nuevo · cuántas más atacan a la vez en la entrada
    lejos:[9,21],esquina:5,fila:1.3,busca:9,abierto:15,vel:1.25,entra:1.6,parte:3.5                        // m a los que se tapan · m mínimos de la última esquina antes de que las vea · m que deja cada una con la de adelante · m que caminan para taparse · m a los que esperan si no hay con qué · cuánto más rápido entran · s: la que está más cerca parte después, para que lleguen todas juntas
  },
  apura:{desde:6,turnos:1,pausa:0.55}        // parapetado más de esto (s): ataca una más a la vez y descansan menos entre ataques
};
