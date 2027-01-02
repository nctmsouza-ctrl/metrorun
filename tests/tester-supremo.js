// El bot supremo: manos sin demora y el recorrido de las misiones. No abre el juego.
// Uso: node tests/tester-supremo.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const nav = fs.readFileSync(path.join(raiz, 'tools/tester/nav.js'), 'utf8');
const pag = fs.readFileSync(path.join(raiz, 'tools/tester/misiones-pagina.js'), 'utf8');
const run = fs.readFileSync(path.join(raiz, 'tools/tester/misiones.js'), 'utf8');
const hora = fs.readFileSync(path.join(raiz, 'tools/tester/hora.js'), 'utf8');
let fallas = 0;
const ok = (n, c, d) => { if (!c) fallas++; console.log(`${c ? '✔' : '✗'} ${n}${d ? ' ' + JSON.stringify(d) : ''}`); };
const saca = (src, nom) => { const m = src.match(new RegExp('window\\.' + nom + '=\\{([^}]+)\\}')); if (!m) return null; return vm.runInNewContext('({' + m[1] + '})'); };
const E = saca(nav, 'EXPERTO'), S = saca(nav, 'SUPREMO');
ok('supremo', !!S && S.reacciona === 0 && S.erra === 0 && S.gira > E.gira && S.oye > E.oye && S.entre < E.entre, S);
ok('hora-supremo', /supremo/.test(hora) && /SUPREMO/.test(hora));
ok('guion', /bombeo/.test(pag) && /linea/.test(pag) && /elisa/.test(pag) && /turno/.test(pag) && /senal/.test(pag) && /caceria/.test(pag) && /SUPREMO/.test(pag));
ok('atajos', /elisa-porton/.test(run) && /turno-aire/.test(run) && /caceria-horapunta/.test(run) && /mision=/.test(run));
try { new vm.Script(nav, { filename: 'nav.js' }); new vm.Script(pag, { filename: 'misiones-pagina.js' }); new vm.Script(run, { filename: 'misiones.js' }); ok('sintaxis', true); } catch (e) { ok('sintaxis', false, e.message); }
process.exit(fallas ? 1 : 0);
