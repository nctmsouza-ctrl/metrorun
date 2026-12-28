/* Metrorunners · js/config-tramos.js — las misiones que pasan de 15 minutos se hacen en dos salidas (js/juego/tramos.js). Matías pidió salidas de 10 a 15 minutos como máximo.
   DESHACERLO: on:false y quedan como antes, de corrido y sin una palabra de esto. No cambia nada de lo guardado.
   ya: qué quedó hecho en la primera · sigue: qué se puede hacer ahí mismo, si alcanza el aire · cierre: lo que falta, dicho al volver a PM-01 · pide: cómo la piden la segunda vez · panel: lo mismo que ya, en el panel de la cámara
   r: a cuántos m de la misión hay que estar para que se ofrezca volver */
CONFIG.tramos={on:true,r:90,
  de:{
    estanque:{ya:"La bomba quedó armada.",sigue:"tiren la palanca sin correr ni disparar",cierre:"Queda echarla a andar",pide:"La bomba que dejó Marín ya está armada. Falta echarla a andar, y ojalá alcance para todos.",panel:"AVANCE GUARDADO · VUELVAN A PM-01, O TIREN LA PALANCA SIN CORRER: ÉL ESCUCHA"},
    conductor:{ya:"Don Washington está a salvo en PM-01.",sigue:"",cierre:"Queda despejar la vía",pide:"El tren anda, dice don Washington. Le falta la vía despejada y una pieza que tienen Los Topos."},
    senal:{ya:"La explanada del Templo quedó libre.",sigue:"suban al mirador por el cable de Ariel",cierre:"Queda terminar la antena",pide:"La puerta del Templo quedó libre. Falta terminar la antena que Ariel dejó a medias, en lo alto."}
  }
};
