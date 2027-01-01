/* Metrorunners · js/mundo/ensambla-detalle.js — lo que va encima de la calle ya puesta: calzada quebrada, árboles, fachadas y pie de los muros.
   Los tramos del armado van en archivos aparte para que la página respire entre uno y otro al cargar (server.js): en uno solo, el menú quedaba pegado 8 s. El orden importa: usan el mismo azar. Script clásico. */
"use strict";
if(MAIPU_REAL_ON){calleDetalle();calzadaQuebrada();arbolesPlanta();hojarasca();fachadasArma();utileriaArma();rematesArma();pieMuros();}
