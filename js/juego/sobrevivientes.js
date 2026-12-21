/* Metrorunners · js/juego/sobrevivientes.js — quien eres antes de elegir vocación: una mujer o un hombre de Maipú (CONFIG.sobrevivientes), con nombre propio.
   Para el resto del juego es una "vocación" más (cuerpo, red, guardado), pero sin armas propias ni habilidades: esas las da Rubén en PM-01 (vocacion-ruben.js).
   Se carga también en Node. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const SOBREV=new Map(CONFIG.sobrevivientes.map(s=>[s.id,s]));
const esSobreviviente=id=>SOBREV.has(id);
// el nombre que escribe la persona, limpio: lo revisa el navegador y otra vez el servidor
const NOMBRE_MAX=16;
const nombreLimpio=t=>typeof t==="string"?t.normalize("NFC").replace(/[^\p{L}\p{N} '._-]/gu,"").replace(/\s+/g," ").trim().slice(0,NOMBRE_MAX).trim():"";
