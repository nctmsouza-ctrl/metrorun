// Metrorunners · tools/maipu-huecos.js — busca las huellas de Microsoft que caen en el sector de la plaza y no topan con nada ya construido ahí.
// Uso: node tools/maipu-huecos.js && node tools/maipu-lejos.js. Escribe tools/datos-maipu/ampliado/huecos.json (índices de ms.json).
// Se corre de nuevo solo si cambia lo hecho a mano dentro del sector; para reservar un lugar suelto basta LJ_SIN (maipu-lejos-edificios.js).
"use strict";
process.env.MAPA_PRUEBA = "real"; const fs = require("fs"), path = require("path"), D = path.join(__dirname, "datos-maipu", "ampliado"), m = require("../sim/cargar-mundo.js").cargarMundo();
const V = [-275, 235, -220, 262], cajas = JSON.parse(m.evaluar("JSON.stringify(boxes.filter(b=>b.y1>0.5&&b.x1>-300&&b.x0<260&&b.z1>-245&&b.z0<290).map(b=>[b.x0,b.x1,b.z0,b.z1]))"));
// las casas genéricas ya puestas no cuentan como ocupación: se reconocen por su centro
const gen = JSON.parse(m.evaluar("JSON.stringify(MAIPU_LEJOS.casas.map(c=>[c[0]/10,c[1]/10,Math.max(c[2],c[3])/20]).concat(MAIPU_LEJOS.vol.map(v=>{let x=0,z=0,n=v[2].length/2,r=0;for(let i=0;i<v[2].length;i+=2){x+=v[2][i]/10/n;z+=v[2][i+1]/10/n;}for(let i=0;i<v[2].length;i+=2)r=Math.max(r,Math.hypot(v[2][i]/10-x,v[2][i+1]/10-z));return [x,z,r];})))"));
const losa = JSON.parse(m.evaluar("JSON.stringify(boxes.filter(b=>b.tag===\"f\"&&Math.abs(b.y1-0.15)<0.02).map(b=>[b.x0,b.x1,b.z0,b.z1]))"));
const mano = cajas.filter(c => { const x = (c[0] + c[1]) / 2, z = (c[2] + c[3]) / 2; return !gen.some(g => Math.abs(g[0] - x) < g[2] + 0.8 && Math.abs(g[1] - z) < g[2] + 0.8); }), o = [];
JSON.parse(fs.readFileSync(path.join(D, "ms.json"), "utf8")).forEach((b, i) => { const xs = b.p.map(p => p[0]), zs = b.p.map(p => p[1]), q = [Math.min(...xs) + 0.4, Math.max(...xs) - 0.4, Math.min(...zs) + 0.4, Math.max(...zs) - 0.4];
  const x = (q[0] + q[1]) / 2, z = (q[2] + q[3]) / 2; if ([[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([a, b]) => { const X = x + a * (q[1] - q[0]) / 4, Z = z + b * (q[3] - q[2]) / 4; return X > V[0] && X < V[1] && Z > V[2] && Z < V[3] && !losa.some(c => X > c[0] && X < c[1] && Z > c[2] && Z < c[3]); })) return; // sobre una calle del sector viejo
  if (q[0] < V[1] && q[1] > V[0] && q[2] < V[3] && q[3] > V[2] && !mano.some(c => c[0] < q[1] && c[1] > q[0] && c[2] < q[3] && c[3] > q[2])) o.push(i); });
fs.writeFileSync(path.join(D, "huecos.json"), JSON.stringify(o) + "\n"); console.log(o.length, "huellas libres en el sector de la plaza");
