// Metrorunners · tools/modelos-orden.js — el empaquetador renumera los puntos de un modelo. Los .tapa de los trajes van en la numeración del juego, no en la del .glb.
// Escribe en JSON, por cada punto del .glb, su número en el juego. Lo usan los .py de tools/blender/trajes que tocan un .tapa.   Uso: node tools/modelos-orden.js modelos/p_medica.glb
const path = require('path'), { empaca } = require('./empaquetar-modelos.js');
const f = path.resolve(process.argv[2]);
process.stdout.write(JSON.stringify(Array.from(empaca(path.basename(f, '.glb'), path.dirname(f)).orden)));
