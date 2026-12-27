// Recibir un golpe en red: el servidor dice quién lo recibió, de qué clase fue y de dónde vino, y la caja de la vista se mueve en consecuencia. Sin navegador, unos segundos.
// Uso: node tests/recibir.js
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} recibir.${n} ${JSON.stringify(d)}`); };
// [criatura, ataque, metros, clase que tiene que llegar]
const CASOS = [['apretados', 'frenada', 2.5, 'empuja'], ['apretados', 'azote', 2, 'corta'], ['apretados', 'jalon', 4, 'tira'], ['atrasado', 'maletin', 2, 'corta'], ['sirena', 'alza', 6, 'grito'], ['dearriba', 'zarpa', 1.5, 'corta'],
  ['ariete', 'martinete', 4, 'aplasta'], ['ariete', 'puertas', 3, 'empuja'], ['ariete', 'embestida', 12, 'empuja'], ['ahogado', 'zarpa', 4, 'corta'], ['ahogado', 'geiser', 12, 'levanta'], ['ahogado', 'brota', 22, 'levanta'], ['tendido', 'desplome', 6, 'aplasta'], ['tendido', 'pisa', 3, 'levanta'], ['sudario', 'coro', 14, 'grito'], ['sudario', 'mano', 10, 'tira']];
const R = JSON.parse(evaluar(`(CASOS => {
  const out = [], X = -468, Z = 460, zona = { x0: X - 60, x1: X + 60, z0: Z - 60, z1: Z + 60 };
  Object.assign(CONFIG.jefeAhogado, { centro: { x: X, z: Z }, despierta: 500, suelta: 500, zona }); CONFIG.jefeSudario.plaza = zona; CONFIG.jefeTendido.zona = zona;
  for (const [k, at, D] of CASOS) {
    const w = redMundoNuevo(), JS = [1, 2].map(id => Object.assign(crearJugador(), { id, local: false, npc: false }));
    const L = redEnMundo(w, JS, () => {
      const e = spawnZombieAt(k, X, Z, { lvl: 5, forzar: true }), J = JS[1], s = J.st, a = e.ari || e.sud || e.ten || e.aho || e.pes; let err = '';
      const pon = () => { Object.assign(s, { x: X, z: Z + D, y: groundYAt(X, Z + D), vx: 0, vy: 0, vz: 0, hp: 100, onGround: true }); Object.assign(JS[0].st, { x: X + 200, z: Z, hp: 100 }); };
      pon(); e.x = X; e.z = Z; e.obj = J; e.max = e.hp = 6000; a.acc = 'anda'; a.t = 0; a.pausa = a.salta = 99; if (e.aho) a.cambia = 99;
      if (e.ten) { Object.assign(a, { sup: 0, arriba: 1, calle: 99 }); a.B.x = X; a.B.z = Z; a.B.y = e.y; } if (a.fase !== undefined) a.fase = 1;
      (e.ari ? ariEmpieza : e.sud ? sudEmpieza : e.aho ? ahoEmpieza : e.ten ? tenEmpieza : pesEmpieza)(e, at, J);
      const P = e.ari ? arietePiensa : e.sud ? sudarioPiensa : JEFX[e.jx].piensa;
      for (let i = 0; i < 420 && !w.duele.length; i++) { danoRecuerda(); P(e, 1 / 60); ZA.update(1 / 60); pon(); s.invuln = 0; }
      const q = w.duele[0]; return q ? { quien: q[0], clase: DAN_CLASES[q[1]], encima: q[5], lejos: Math.round(Math.hypot(q[2] - s.x, q[4] - s.z) * 10) / 10, haciaElla: (q[4] - s.z) * -1 >= -0.8, fuerza: q[6] } : null;
    });
    out.push(L);
  }
  return JSON.stringify(out);
})(${JSON.stringify(CASOS)})`));
CASOS.forEach(([k, at, , clase], i) => { const r = R[i]; prueba(k + '.' + at, r && r.quien === 2 && r.clase === clase && (r.encima || r.haciaElla), r || 'no pegó'); });
console.log(fallas ? `recibir: ${fallas} fallas` : 'recibir: todo bien'); process.exit(fallas ? 1 : 0);
