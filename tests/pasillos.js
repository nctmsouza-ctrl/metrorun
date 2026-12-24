// Terminaciones de pasillos (js/mundo/pasillo-acabado.js), con números y sin fotos: que City Point y la torre médica queden vestidos, con luces de emergencia vivas, que nada
// tape un vano ni choque, y cuánto cuesta. También la explanada del comienzo de la huida (huida-explanada.js), con el camino despejado. Uso: node tests/pasillos.js (1 min)
"use strict";
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const dir = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=' + (process.platform === 'win32' ? 'd3d11' : 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const s = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir)) return r.end(); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  await new Promise(r => s.once('listening', r)); let R;
  try {
    await p.goto(`http://127.0.0.1:${s.address().port}/index.html?solo&prueba=real&intro=no&hora=23.5`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: 240000, polling: 250 });
    R = await p.evaluate(() => {
      paused = true; const R = {}, arma = u => { if (u.st === 2) freeDU(u); u.st = 1; const i = AQQ.indexOf(u); if (i >= 0) AQQ.splice(i, 1); if (AQCUR === u) AQCUR = null; u.gen = null; u.S = null; let tris = 0, tapa = 0; const ver = pasilloViste, cuenta = () => { let n = 0; for (const k in u.S.B) n += u.S.B[k].i.n / 3; return n; };
        const L0 = PASA.luces, P0 = PASA.puestos, C = []; // cada pasillo por separado: triángulos y choques que suma, y si algo del zócalo cruza un vano (donde pasa una persona)
        pasilloViste = (q, cols) => { const a = cuenta(), c = cols.length, l = PASA.luces, m = PASA.puestos; ver(q, cols); const t = cuenta() - a; tris += t; C.push([Math.round(t), cols.length - c, PASA.luces - l, PASA.puestos - m]); };
        try { while (!stepDU(u, performance.now(), 1e9)); } finally { pasilloViste = ver; } return { pasillos: C.length, tris: Math.round(tris), choques: C.reduce((a, c) => a + c[1], 0), sinLuz: C.filter(c => !c[2]).length, sinCosas: C.filter(c => !c[3]).length, mayor: Math.max(...C.map(c => c[0])), luces: PASA.luces - L0, cosas: PASA.puestos - P0 }; };
      R.explanada = { ...HX, libre: CONFIG.mundo.explanada.libre }; // el comienzo de la huida: hay sillas y arena, y ninguna silla en el camino
      { const [x, z] = CONFIG.mundo.cruce.centro, B = boxes.filter(b => b.y1 > 0.5 && b.y0 < 1.5); let tapa = 0; for (let i = 0; i < 72; i++) { const g = i / 72 * 6.2832, a = x + Math.cos(g) * 4.2, c = z + Math.sin(g) * 4.2; if (B.some(b => b.x1 > a - 0.45 && b.x0 < a + 0.45 && b.z1 > c - 0.45 && b.z0 < c + 0.45)) tapa++; } R.cruce = { tapa: Math.round(tapa / 72 * 100), fuegos: CONFIG.mundo.cruce.fuegos.filter(([a, b]) => FIRES.some(f => Math.hypot(f.x - x - a, f.z - z - b) < 0.1)).length }; } // el puesto de control: cubre, pero se entra y se sale
      R.city = arma(CITYPOINT.u); R.torre = arma(PT.u);
      // los muros anotados de City Point calzan con los que de verdad se arman: la mitad del largo de cada vano queda libre
      let mal = 0, vanos = 0; for (let k = 3; k < 7; k++) { const M = cpMuros(k); for (const L of CP_LOCALES[k]) { const o = L[7], s = L[5], y = CP_F[k]; for (const v of o.f === 'puerta' ? [mdVano(L, y)] : o.va || []) { vanos++; const m = (v[0] + v[1]) / 2, c = s === 's' ? L[2] : s === 'n' ? L[4] : s === 'w' ? L[1] : L[3], hz = s === 's' || s === 'n', x = pyX(hz ? m : c), z = pyZ(hz ? c : m); if (M.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1)) mal++; } } } R.vanos = vanos; R.vanosTapados = mal; return R;
    });
  } catch (e) { errs.push(e.message); }
  const ok = !errs.length && R && ['city', 'torre'].every(k => R[k].pasillos >= 2 && !R[k].choques && (k === 'torre' ? R[k].luces >= 6 : !R[k].sinLuz) && !R[k].sinCosas && R[k].mayor < 12000) && R.explanada.sillas > 150 && R.explanada.dunas > 20 && R.explanada.cerca >= R.explanada.libre && R.cruce.tapa > 15 && R.cruce.tapa < 65 && R.cruce.fuegos === 2 && R.vanos > 20 && !R.vanosTapados;
  console.log((ok ? '✔' : '✗') + ' pasillos ' + JSON.stringify({ ...R, errs })); await b.close(); s.close(); process.exit(ok ? 0 : 1);
})();
