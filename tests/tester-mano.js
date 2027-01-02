// Manos del tester de la primera hora: el experto reacciona antes y erra menos que el novato, y hora.js acepta --mano y --aa.
// Uso: node tests/tester-mano.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const nav = fs.readFileSync(path.join(raiz, 'tools/tester/nav.js'), 'utf8');
const hora = fs.readFileSync(path.join(raiz, 'tools/tester/hora.js'), 'utf8');
const aa = fs.readFileSync(path.join(raiz, 'tools/tester/aa.js'), 'utf8');
let fallas = 0;
const ok = (n, c, d) => { if (!c) fallas++; console.log(`${c ? '✔' : '✗'} ${n}${d ? ' ' + JSON.stringify(d) : ''}`); };
const saca = (src, nom) => { const m = src.match(new RegExp('window\\.' + nom + '=\\{([^}]+)\\}')); if (!m) return null; return vm.runInNewContext('({' + m[1] + '})'); };
const N = saca(nav, 'NOVATO'), E = saca(nav, 'EXPERTO');
ok('novato', !!N && N.reacciona > 0.4, N);
ok('experto', !!E && E.reacciona < N.reacciona && E.erra < N.erra && E.gira > N.gira && E.oye > N.oye && E.ve > N.ve, E);
ok('experto-no-aimbot', E && E.reacciona >= 0.15 && E.erra > 0.01 && E.ve < 1.4, E);
ok('hora-mano', /--mano/.test(hora) && /experto/.test(hora) && /EXPERTO/.test(hora));
ok('hora-aa', /--aa/.test(hora) && /aa\.js/.test(hora));
ok('aa-cierra', /cierra/.test(aa) && /vara|AA|mejoras/.test(aa));
const pagina = fs.readFileSync(path.join(raiz, 'tools/tester/hora-pagina.js'), 'utf8');
ok('llegada-pm01', /VESTIDOR/.test(pagina) && /COLGAR/.test(pagina) && /RUEDA/.test(pagina) && !/VOCACI/.test(pagina));
ok('cortina-torre', /CORTINA/.test(pagina) && /BAJAR/.test(pagina));
try { new vm.Script(nav, { filename: 'nav.js' }); new vm.Script(hora, { filename: 'hora.js' }); new vm.Script(aa, { filename: 'aa.js' }); ok('sintaxis', true); } catch (e) { ok('sintaxis', false, e.message); }
process.exit(fallas ? 1 : 0);
