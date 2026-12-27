/* Metrorunners · js/juego/sobrevivientes.js — quien eres antes de elegir vocación: una mujer o un hombre de Maipú (CONFIG.sobrevivientes), con nombre propio.
   Para el resto del juego es una "vocación" más (cuerpo, red, guardado), pero sin armas propias ni habilidades: esas las da Rubén en PM-01 (vocacion-ruben.js).
   Se carga también en Node. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const SOBREV=new Map(CONFIG.sobrevivientes.map(s=>[s.id,s]));
const esSobreviviente=id=>SOBREV.has(id);
// la gente que vive en PM-01 (CONFIG.oficios): cuerpo propio y sin arma (tools/blender/npc/refugio.py). No se eligen en el menú
const CUERPOS_PM=new Set([...Object.keys(CONFIG.gente.vecinos),...Object.values(CONFIG.oficios).map(q=>q.cuerpo),CONFIG.rescates.quienes.medica.hernan.cuerpo]),esDePM=id=>CUERPOS_PM.has(id);
// los del lore (CONFIG.gente): runners caídos, Topos y comunidades. Cuerpo propio, pero estos sí van armados
const CUERPOS_GENTE=new Set(Object.values(CONFIG.gente).flatMap(q=>Object.keys(q))),esGente=id=>CUERPOS_GENTE.has(id);
const cuerpoEntero=id=>esSobreviviente(id)||esDePM(id)||esGente(id); // la ropa viene en el mismo archivo del cuerpo (p_<id>), sin trajes por nivel
// el nombre que escribe la persona, limpio: lo revisa el navegador y otra vez el servidor
const NOMBRE_MAX=16;
const nombreLimpio=t=>typeof t==="string"?t.normalize("NFC").replace(/[^\p{L}\p{N} '._-]/gu,"").replace(/\s+/g," ").trim().slice(0,NOMBRE_MAX).trim():"";
