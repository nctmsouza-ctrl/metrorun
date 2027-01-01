/* Metrorunners · js/mundo/ensambla-calle.js — puestos de las comunidades humanas (necesita la grilla de choques), colapsos y escenas de la calle.
   Los tramos del armado van en archivos aparte para que la página respire entre uno y otro al cargar (server.js): en uno solo, el menú quedaba pegado 8 s. El orden importa: usan el mismo azar. Script clásico. */
"use strict";
if(MAIPU_REAL_ON){comunidadesConstruir();colapsoConstruir();cierreAcopio();escenasCalle();}
