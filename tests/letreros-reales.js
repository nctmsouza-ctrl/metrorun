// node tests/letreros-reales.js — el letrero, los muebles y la caja de un local dicen lo mismo que el negocio que hay de verdad ahí (js/mundo/rubros-reales.js y letreros-datos.js). Sin navegador.
const { cargarMundo } = require('../sim/cargar-mundo.js');
let mal = 0;
const di = (n, ok, d) => { if (!ok) mal++; console.log((ok ? '✔ ' : '✗ ') + 'letrerosReales.' + n, JSON.stringify(d)); };
const { evaluar: ev } = cargarMundo();
const r = ev(`({sin:RUB_REAL.filter((q,i)=>!RUB_PUESTOS.has(i)).map(q=>q.join(" ")),n:RUB_PUESTOS.size,falta:[...new Set(RUB_REAL.map(q=>q[3]))].filter(k=>!B_RUBROS[k]||!LET_RUBRO[k])})`);
di('todosAplicados', r.sin.length === 0, { puestos: r.n, sin: r.sin });
di('conMueblesYLetrero', r.falta.length === 0, r.falta);
if (mal) { console.log(mal + ' prueba(s) de los letreros fallaron'); process.exit(1); }
