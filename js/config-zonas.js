/* Metrorunners · js/config-zonas.js — números, lugares y frases de las zonas de PM-01 y de las misiones que abren sus niveles (reglas en js/juego/zonas.js).
   Regla: la misión de la persona a cargo abre el nivel que sigue, el alijo lo paga y cada nivel cambia cómo se ve la zona (metro-niveles.js) y qué hace.
   Una misión son pasos en orden, y al final se vuelve donde quien la pidió:
     junta    recoger todos los puntos de "que", en cualquier orden. ola: cuántas Pesadillas despierta ese punto
     aguanta  prender algo con E y quedarse cerca "dura" s mientras llegan oleadas. Si se van todos, se apaga y hay que prenderlo de nuevo
   prop: mueble que se ve (modelos/prop_*.glb) · sale: por dónde llegan. Todos los puntos están a ras de calle: tests/zonas.js revisa que se llegue a pie.
   Script clásico: va justo después de config.js. */
"use strict";
CONFIG.zonas={
  xp:260,                                  // para toda la sala, al terminar una misión
  tipos:["apretados","atrasado","balon"],  // las que llegan
  porJugador:1,                            // más por compañero en cada oleada
  cadaOla:14, solo:12, correa:70,          // s entre oleadas · s sin nadie cerca para que se apague · m que persiguen
  // índice 0: la que abre el nivel 2; 1: la que abre el 3
  misiones:{
    enfermeria:[
      {de:"medica",nombre:"Turno de noche",
        pide:"Con una camilla y vendas no hago milagros. En la clínica de urgencia de 5 de Abril quedó un esterilizador. Tráiganme lo que falta para echarlo a andar.",
        pasos:[
          {t:"junta",dice:"Eso es. Ahora el esterilizador, en Procedimientos. Hace ruido: que alguien cuide la puerta.",que:[
            {id:"instrumental",nombre:"INSTRUMENTAL",prop:"botiquin",x:97,y:0.2,z:46,giro:-1.57,ola:2},
            {id:"bateria",nombre:"BATERÍA DEL EQUIPO DE RAYOS",prop:"bateria",x:97,y:0.2,z:42,giro:-1.57},
            {id:"agua",nombre:"AGUA DESTILADA",prop:"bidones",x:96.4,y:0.2,z:30.3,giro:0,ola:3}]},
          {t:"aguanta",nombre:"PRENDER EL ESTERILIZADOR",prop:"compresor",x:97.1,y:0.2,z:38,giro:-1.57,r:14,dura:45,n:4,sale:[[97,21],[85,24],[109,24]],
            dice:"Está subiendo la presión. No lo dejen solo.",listo:"Listo, ya está frío. Tráiganmelo, y vuelvan enteros."}],
        fin:"Mira qué brillo. Con esto coso sin pedir perdón. Denme los materiales y armo la sala.",da:{antibiot:2,venda:3}},
      {de:"medica",nombre:"Cadena de frío",
        pide:"La infección se cura con suero, y el suero vive en frío. En el centro médico de Chacabuco, donde yo trabajaba, quedó todo guardado. El refrigerador está en la urgencia de City Point.",
        pasos:[
          {t:"junta",dice:"No los agiten. Falta el refrigerador: la urgencia de City Point. Hay que dejarlo enfriar antes de moverlo.",que:[
            {id:"suero",nombre:"SUERO DE LA FARMACIA",prop:"suero",x:-12.7,y:0.15,z:-163.9,giro:0,ola:3},
            {id:"ampollas",nombre:"AMPOLLAS",prop:"remedios",x:-32.8,y:0.15,z:-162.9,giro:0,ola:2},
            {id:"fichas",nombre:"FICHAS DE PACIENTES",prop:"archivador",x:-46.4,y:0.15,z:-131.2,giro:0,ola:3}]},
          {t:"aguanta",nombre:"PRENDER EL REFRIGERADOR",prop:"generador",x:-58,y:0.15,z:-90,giro:0,r:14,dura:60,n:5,sale:[[-46,-98],[-70,-98],[-58,-104]],
            dice:"Tiene que llegar a cuatro grados. Aguanten.",listo:"Cuatro grados. Tráiganlo cerrado, por lo que más quieran."}],
        fin:"Perdí a mucha gente por no tener esto. Hoy no. Denme los materiales y lo conecto.",da:{antibiot:4,antidoto:2}}
    ]
  }
};
