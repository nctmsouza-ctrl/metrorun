// Voces (js/juego/voces.js, habla.js): cada frase grabada calza con lo que dice el juego, la boca y las manos se mueven mientras habla y se cierran al terminar, y la voz se corta, se pausa y espera su turno.
// Uso: node tests/voces.js   Las grabaciones (modelos/voces/) no van en el repositorio: sin ellas se prueba que todo siga con texto y boca.
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs'), cp = require('child_process');
const R = path.join(__dirname, '..'), HAY = fs.existsSync(path.join(R, 'modelos', 'voces', 'voces.bin'));
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.opus': 'audio/ogg', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const G = JSON.parse(cp.execFileSync('node', [path.join(R, 'tools/voces/guion.js'), '--json'])); let fallas = 0;
const ve = (n, ok, d = '') => { if (!ok) fallas++; console.log((ok ? '✔ ' : '✗ ') + n + (d === '' ? '' : ' · ' + (typeof d === 'string' ? d : JSON.stringify(d)))); };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f.endsWith(path.sep) ? f + 'index.html' : f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TIPO[path.extname(f)] || (e ? 'text/plain' : 'text/html') }); r.end(b); }); });
  await new Promise(r => s.listen(0, r));
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', ...(process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])] });
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && /Shader|WebGL/.test(m.text())) errs.push(m.text().slice(0, 300)); });
    await p.goto('http://localhost:' + s.address().port + '/index.html?prueba'); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    const r = await p.evaluate(async G => {
      window.requestAnimationFrame = () => 0; const d = {}, dorm = ms => new Promise(r => setTimeout(r, ms));
      d.sin = G.filter(f => !vozDe(f.txt.replace('{hora}', '03:12'))).map(f => f.id); d.otra = G.filter(f => vozDe(f.txt) && vozDe(f.txt)[0] !== f.id).map(f => f.id);
      const T = Object.values(VOZ_T); d.quietas = T.filter(e => { let m = 0; for (const c of e[2]) m = Math.max(m, VOZ_ALFA.indexOf(c) >> 3); return m < 4; }).map(e => e[0]); d.largas = T.filter(e => Math.abs(e[2].length * 0.04 - e[1]) > 0.1).map(e => e[0]);
      d.teclas = vozDe('Ese dron es mío: por ahí te veo. Q y no aflojí. Sigue la luz hasta mi puerta.')?.[0]; d.ajena = vozDe('Una frase que nadie grabó.');
      if (typeof initAudio === 'function') initAudio(); vozTrae(); for (let i = 0; i < 40 && !VOZ.hay.size; i++) await dorm(50); d.hay = VOZ.hay.size;
      const pasa = async (s, f) => { const t = performance.now(); while (performance.now() - t < s * 1000) { updRadio(0.03); f && f(); await dorm(30); } };
      // por radio
      radioAbrir(null); RADIO.cola.length = 0; radio('x', 'No la mirí. Corre. Yo te traigo.', '#ffcf8a', 'RUBÉN'); await pasa(0.7); d.suena = vozSuena(); d.radio = VOZ.va && !VOZ.va.c;
      await dorm(700); d.pausa = !vozSuena(); await pasa(0.3); d.vuelve = vozSuena();
      radio('y', 'Se te acaba el aire.', '#ff5060'); d.corta = !vozSuena() && !VOZ.va; radioAbrir(null); RADIO.cola.length = 0;
      // en persona: un cuerpo de verdad, con la boca, la mano y la cabeza
      const q = CONFIG.oficios.mecanico, K = iniciarPose(crearCuerpo(q.cuerpo)), e = nuevoEstado(); Object.assign(e, { onGround: true, x: st.x + 1, y: st.y, z: st.z + 1 }); await trajePone(K, q.traje); OFIV.mecanico = { K, s: e }; K.player.visible = true;
      const met = st.pm; st.pm = true; const v = { K, s: e }, donde = { x: e.x, z: e.z, face: 0, vel: 0 }, mueve = () => oficioPon(v, donde, e.y, 0.03); for (let i = 0; i < 30; i++) mueve();
      const el0 = K.armR.el.rotation.x, L = []; let ab = 0, mano = 0; radioContesta('No boten nada. Ni el tornillo chueco, ese también sirve.', '#d8cfae', 'NACHO'); d.persona = VOZ.va?.c?.o;
      await pasa(2.6, () => { mueve(); const H = K.habla; if (H) { L.push(+H.a.toFixed(2)); ab = Math.max(ab, H.a); mano = Math.max(mano, Math.abs(K.armR.el.rotation.x - el0)); } });
      let cruces = 0; for (let i = 1; i < L.length; i++) if ((L[i] > 0.25) !== (L[i - 1] > 0.25)) cruces++; d.abre = ab; d.cruces = cruces; d.mano = +mano.toFixed(2); d.suenaAqui = vozSuena(); d.espera = vozDura(RADIO.va);
      radioAbrir(null); await pasa(1.2, mueve); d.cierra = K.habla.a === 0 && K.habla.w === 0 && !vozSuena(); st.pm = met;
      // alguien sin grabación también mueve la boca
      st.pm = true; radioContesta('Hola, esto no está grabado en ninguna parte.', '#d8cfae', 'NACHO'); let sin = 0; await pasa(1.2, () => { mueve(); sin = Math.max(sin, K.habla.a); }); d.sinVoz = sin; d.muda = !vozSuena(); radioAbrir(null); st.pm = met;
      d.llega = INT_LLEGA.map(([s, f]) => [s, f()]).filter(([, t]) => t !== '...').map(([s, t], i, L) => [vozDe(t)?.[0], +((L[i + 1]?.[0] ?? INT_LLEGA_FIN) - s - (vozDe(t)?.[1] ?? 99)).toFixed(2), t.includes('?')]);
      d.elisa = [...INT_CINE.filter(q => q[0] > INT_CAE).map(q => typeof q[1] === 'function' ? q[1]() : q[1]), ...INT_RADIO.map(q => q[2]()), ...INT_LLEGA.map(q => q[1]())].filter(t => /Elisa[,.?]? *(¿|\.\.\. Elisa)|¿[^?]*Elisa/.test(t));
      vozCine('RUBÉN: «Elisa, contesta. ¿Lo encontraste?»'); await dorm(60); updVoces(); d.cine = VOZ.va?.e?.[0]; vozParte(null);
      // la cinemática: cada frase alcanza a terminar antes de la que sigue (la última de Rubén sigue en la huida) y los runners hablan desde su cuerpo
      { const D = INT_CINE.map(([t, x]) => [t, typeof x === 'function' ? x() : x]).filter(q => q[1]); d.encima = D.slice(0, -1).map(([t, x], i) => [x, +(introT(D[i + 1][0]) - introT(t) - (vozDe(x.replace(/^[A-ZÁÉÍÓÚÑ]+: «(.+)»$/, '$1'))?.[1] ?? 99)).toFixed(2)]).filter(q => q[1] < -0.12); d.nCine = D.length; }
      introCuerpo('el', introElenco().lider, 2); introElenco().cuatro.forEach((v, i) => introCuerpo('cua' + i, v, 2)); const Kj = [INT.g.el.K, ...[0, 1, 2, 3].map(i => INT.g['cua' + i].K)];
      d.runners = ['¡Respira!', 'MANUEL: «¡Suéltame!»', 'MARÍN: «¡Ya voy!»', 'ARIEL: «¡Son muchos!»', 'GIULIANO: «No.»'].map((f, i) => { vozCine(f); const c = VOZ.va?.c; return !!c && c.K === Kj[i] && !!c.cine; });
      vozCine('¡No los dejen pasar!'); for (let i = 0; i < 40 && !vozSuena(); i++) { await dorm(60); updVoces(); } await dorm(120); updVoces(); d.gritaElisa = VOZ.va.e?.[0]; d.oyeElisa = vozSuena() && Kj[0].habla.w === 0;
      vozGrito('MANUEL', 2); for (let i = 0; i < 40 && ![...VOZ_GRITOS].some(g => g.src); i++) { await dorm(40); updVoces(); } for (let i = 0; i < 3; i++) { await dorm(50); updVoces(); } d.grita = [[...VOZ_GRITOS].some(g => g.src), vozSuena(), Kj[1].habla?.a > 0.05]; vozGrito('ELISA', 1); d.corta2 = !VOZ.va; const L0 = [...INT_GRITOS].map(([, q, n]) => !!vozDe(q.toLowerCase() + ' grito' + n)); d.gritos = L0.every(q => q); vozGritoFin(); d.sinGritos = !VOZ_GRITOS.size && Kj[1].habla.a === 0; vozParte(null); return d;
    }, G);
    ve('las ' + G.length + ' frases tienen su voz y ninguna se cruza', !r.sin.length && !r.otra.length, [...r.sin, ...r.otra].join(' '));
    ve('la boca de cada una se abre y dura lo que dura la voz', !r.quietas.length && !r.largas.length, [...r.quietas, ...r.largas].join(' '));
    ve('la tecla del jugador no cambia la frase', r.teclas === 'r_huida_corre' && !r.ajena, r.teclas);
    if (HAY) { ve('suena por la radio, se calla en pausa, retoma y lo urgente la corta', r.hay >= G.length && r.suena && r.radio && r.pausa && r.vuelve && r.corta, r); ve('en persona suena, y el texto la espera', r.suenaAqui && r.espera > 3, r.espera); }
    else ve('sin grabaciones el juego sigue solo con texto', !r.suena && r.corta && !r.suenaAqui && r.espera === 0);
    ve('al hablar mueve la boca y las manos, y después las suelta', r.persona === 'mecanico' && r.abre > 0.5 && r.cruces >= 5 && r.mano > 0.4 && r.cierra, { abre: +r.abre.toFixed(2), cruces: r.cruces, mano: r.mano, cierra: r.cierra });
    ve('quien no tiene grabación igual mueve la boca', r.sinVoz > 0.4 && r.muda, +r.sinVoz.toFixed(2)); ve('la cinemática también lo encuentra', r.cine === 'r_cine_2', r.cine); ve('en la cinemática ninguna frase pisa a otra y cada runner habla desde su cuerpo', !r.encima.length && r.nCine > 25 && r.runners.every(q => q) && (!HAY || r.oyeElisa), { encima: r.encima, runners: r.runners, elisa: r.gritaElisa, oye: r.oyeElisa }); if (HAY) ve('un grito suena encima de los demás, corta lo que él mismo decía y se apaga', r.grita.every(q => q) && r.corta2 && r.gritos && r.sinGritos, { grita: r.grita, corta: r.corta2, hay: r.gritos, fin: r.sinGritos }); ve('en la llegada Rubén no pregunta nada y ninguna frase corta a la anterior', r.llega.every(q => q[0] && q[1] > 0 && !q[2]), r.llega); ve('desde que Elisa muere, Rubén no la llama ni pregunta por ella', !r.elisa.length, r.elisa); ve('sin errores', !errs.length, errs.join(' | '));
  } catch (e) { ve('voces', false, e.message); } finally { await b.close(); s.close(); }
  process.exit(fallas ? 1 : 0);
})();
