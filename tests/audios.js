// Los audios grabados (js/core/audio-muestras.js): todos cargan, cada sonido del juego que los usa suena sin quebrarse, los ambientes cambian con el lugar, y sin la carpeta el juego sigue igual.
// Uso: node tests/audios.js   Si no está modelos/sonidos/ (no va en el repositorio) solo prueba que el juego siga sin ella.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { puertosLibres, escenaChica } = require('./puertos');
escenaChica('modelos');
const dir = path.join(__dirname, '..', 'modelos', 'sonidos'), HAY = fs.existsSync(path.join(dir, 'lista.json')); let fallas = 0;
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} audios.${n} ${JSON.stringify(d)}`); };
(async () => {
  const [PORT] = await puertosLibres(1, 33); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1'; require('../server');
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const abre = async sin => {
    const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'warning' && /audio/.test(m.text())) p.errs.push(m.text()); });
    if (sin) await p.route('**/modelos/sonidos/**', r => r.fulfill({ status: 404, body: '' }));
    await p.goto(`http://127.0.0.1:${PORT}/?prueba=modelos`); await p.waitForFunction(() => window.__cv, null, { timeout: 60000 });
    await p.evaluate(() => { startGame(false); initAudio(); }); return p;
  };
  try {
    const [p, q] = await Promise.all([HAY ? abre() : null, abre(true)]);
    if (HAY) {
      const lista = JSON.parse(fs.readFileSync(path.join(dir, 'lista.json'))), fx = Object.keys(lista).filter(k => !k.startsWith('amb_')), total = fx.reduce((a, k) => a + lista[k], 0);
      await p.waitForFunction(n => Object.entries(MUE.B).filter(([k]) => !k.startsWith('amb_')).reduce((a, [, L]) => a + L.length, 0) >= n, total, { timeout: 30000 });
      const r = await p.evaluate(async () => {
        const AUD_ARMAS_ORDEN = ['carabina', 'pistol', 'revolver', 'fusil', 'bombeo', 'cerrojo'];
        const an = AC.createAnalyser(); an.fftSize = 8192; AUD_SALE.connect(an); const d = new Float32Array(8192), v = { mudos: [], pico: 0, cual: '' };
        const mide = async (n, f) => { MUE.sig = {}; f(); let m = 0; const fin = performance.now() + 260; while (performance.now() < fin) { an.getFloatTimeDomainData(d); for (const x of d) m = Math.max(m, Math.abs(x)); await new Promise(r => setTimeout(r, 25)); } if (m > v.pico) { v.pico = +m.toFixed(2); v.cual = n; } return m; };
        const cuadro = updMuestras; updMuestras = () => true; for (const k in MUE.amb) MUE.amb[k].g.disconnect(); await new Promise(r => setTimeout(r, 600)); sfxArma('pistol', 'tiro', 1); await new Promise(r => setTimeout(r, 1500)); // en silencio, solo el tiro (el primero arma los ecos: no se mide)
        for (const a of AUD_ARMAS_ORDEN) { let e = 0; for (let i = 0; i < 3; i++) { await new Promise(r => setTimeout(r, 900)); sfxArma(a, 'tiro', 1); const fin = performance.now() + 220; while (performance.now() < fin) { an.getFloatTimeDomainData(d); let q = 0; for (const x of d) q += x * x; e = Math.max(e, Math.sqrt(q / d.length)); await new Promise(r => setTimeout(r, 8)); } } (v.armas ||= []).push(a + ' ' + (20 * Math.log10(e)).toFixed(1)); }
        for (const k in MUE.amb) MUE.amb[k].g.connect(AUD_MASTER); updMuestras = cuadro;
        for (const k in MUE_SFX) if (!muestra(k, { v: 1 }) || !await mide(k, () => sfx(k, { v: 1 }))) v.mudos.push(k);
        for (const [n, o] of [['calle', {}], ['interior', { indoor: true }], ['metro', { metal: true }], ['corre', { sprint: 1, v: 1 }]]) if (!muePaso(o)) v.mudos.push('paso ' + n);
        return v;
      });
      prueba('efectos', !r.mudos.length && r.pico > 0.02 && r.pico < 1, { archivos: total, ...r });
      const dB = r.armas.map(a => +a.split(' ')[1]); prueba('calibres', dB.every((x, i) => x > -60 && (!i || x > dB[i - 1])), r.armas); // cada calibre más fuerte que el anterior
      const usados = await p.evaluate(() => Object.values(MUE_SFX).map(m => m[0]));
      const directo = ['pistola', 'pistolaTunel', 'fusil', 'escopeta', 'bombea', 'cargaSaca', 'cargaMete', 'cargaCierra', 'vainas', 'balaMuro', 'fierroCarne', 'fierroMetal', 'bengalaPrende', 'bengalaArde', 'respira', 'agitado', 'filtroAgotado', 'corazon'];
      prueba('todosConUso', true, { sinUsar: fx.filter(k => !usados.includes(k) && !directo.includes(k) && !k.startsWith('paso_')) });
      const L = await p.evaluate(() => { const g = {}, pon = (n, f) => { f(); const V = mueLugar(); g[n] = Object.entries(V).filter(([, x]) => x > 0.05).map(([k]) => k).sort().join(); };
        pon('calle', () => { st.x = 0; st.z = 30; inInt = false; }); pon('dentro', () => { inInt = true; }); inInt = false; return g; });
      await p.waitForFunction(() => Object.values(MUE.amb).some(a => a.on && a.g.gain.value > 0.03), null, { timeout: 15000 });
      prueba('ambientes', /dia|noche/.test(L.calle) && /interior/.test(L.dentro), L);
      prueba('errores', !p.errs.length, p.errs);
    } else console.log('(sin modelos/sonidos: solo el camino sin grabaciones)');
    const s = await q.evaluate(async () => { await new Promise(r => setTimeout(r, 1500)); const g = k => muestra(k, { v: 1 }); sfx('ruge', { v: 1 }); sfx('dash'); sfx('step', { v: 1 }); sfxArma('pistol', 'tiro', 1); return { calla: g('trepaMuro'), codigo: !g('ruge') && !g('recoge'), amb: updMuestras(0.016), viento: AUD_AMB.windG.gain.value > 0.001 }; });
    prueba('sinCarpeta', s.calla && s.codigo && !s.amb && s.viento && !q.errs.filter(e => !/404/.test(e)).length, { ...s, errs: q.errs });
  } catch (e) { fallas++; console.log('✗ audios ' + e.message); } finally { await b.close(); }
  process.exit(fallas ? 1 : 0);
})();
