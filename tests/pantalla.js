// Lo que se ve al jugar: la mira se va con el menú o una ventana, el lugar se lee arriba al centro y se borra solo, y la ayuda es una línea al empezar y una hoja con F1.
// Uso: node tests/pantalla.js   (escena chica, sin fotos)
const { chromium } = require('playwright');
const path = require('path');
let fallas = 0; const prueba = (n, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} pantalla.${n} ${JSON.stringify(det)}`); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?prueba&solo&intro=no'); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'), null, { timeout: 90000 });
    // un cuadro de HUD sin esperar al dibujo
    const en = f => p.evaluate(f); await en(() => { window.ve = id => getComputedStyle($(id)).visibility === 'visible' && +getComputedStyle($(id)).opacity > 0; document.head.insertAdjacentHTML('beforeend', '<style>*{transition:none!important}</style>'); hudArma(); });
    const menu = await en(() => ve('cross')); await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForFunction(() => started, null, { timeout: 90000 });
    const r = await en(() => { hud(0.01); const a = ve('cross'); togglePanel(); hud(0.01); const c = ve('cross') || ve('mm') || ve('keys'); togglePanel(); hud(0.01); return { juega: a, ventana: c, cierra: ve('cross') }; });
    prueba('mira', !menu && r.juega && !r.ventana && r.cierra, { menu, ...r });
    const q = await en(() => { const d = escenas.active, antes = d.hudLabel; let l = 'BASE PM-01'; d.hudLabel = () => l; hud(0.01); const r = { sale: ve('mmLugar') && $('mmLugar').textContent, centro: Math.abs($('mmLugar').getBoundingClientRect().left + $('mmLugar').getBoundingClientRect().right - stage.clientWidth) < 3 };
      for (let i = 0; i < 60; i++) hud(0.1); r.seVa = !ve('mmLugar'); l = 'ANDÉN PM-01'; hud(0.01); r.otra = $('mmLugar').textContent; d.hudLabel = antes; hud(0.01); r.nada = !ve('mmLugar'); return r; });
    prueba('lugar', q.sale === 'BASE PM-01' && q.centro && q.seVa && q.otra === 'ANDÉN PM-01' && q.nada, q);
    const f1 = () => p.keyboard.press('F1'), mira = () => en(() => { hud(0.01); return [ve('keys'), ve('help')].join(); });
    await en(() => { helpEnd = performance.now() + 6e5; }); const h = [await mira()]; await f1(); h.push(await mira()); const cabe = await en(() => { const a = $('help').getBoundingClientRect(); return a.top >= 0 && a.bottom <= $('uf').getBoundingClientRect().top; }); await f1(); await en(() => { helpEnd = 1; }); h.push(await mira());
    prueba('ayuda', h.join(' ') === 'true,false false,true false,false' && cabe, { h, cabe });
    // la línea: la vida siempre a la vista y roja al bajar, el tren del aire donde va el aire, un tramo por bala, y el aviso de «E ·» entero aunque la tecla vaya en su estación
    const l = await en(() => { const r = {}; ciclo.on = true; ciclo.salida = ciclo.salida || nuevaSalida(); ciclo.salida.ref = 600; st.hp = hpMax(); hud(0.01); r.sana = ve('uf') && !$('uf').classList.contains('baja'); st.hp = hpMax() * 0.3; hud(0.01); r.baja = $('uf').classList.contains('baja') && $('hp').style.width === '30%'; st.hp = hpMax();
      hudAire(300, 60, false); r.tren = aireTren.style.left === '50%' && aireMarca.style.left === '10%' && aireTx.textContent === '5:00' && aireEst.map(b => b.className).join() === 'hay,hay,,,'; hudAire(600, 0, true); r.base = aireTx.textContent === 'LIMPIO' && aireTren.style.display === 'none' && aireEst.every(b => b.className === 'hay');
      empunar('pistol', true); hudArma(); r.cargador = armaC.style.getPropertyValue('--n') === '15' && !armaC.hidden; r.nivel = $('nivelN').textContent === String(prog.lvl) && stageEl.style.getPropertyValue('--mi').length === 7;
      const t = 'E · HABLAR · RUBÉN'; pistaPone(t); r.pista = hintEl.textContent === t && hintEl.querySelector('.est').textContent === 'E'; pistaPone('SALTA VARIAS VECES · SUÉLTATE'); r.sinTecla = !hintEl.querySelector('.est'); return r; });
    prueba('linea', Object.values(l).every(Boolean), l);
    // el panel de una misión, la lista de la sala llena y Rubén hablando largo: nada se monta sobre otra cosa
    const c = await en(() => { const R = id => $(id).getBoundingClientRect(), nota = 'LLEVAS UNA BATERÍA AL TABLERO · E PARA SOLTARLA'; $('redInfo').textContent = Array(6).fill('Compañero · 100').join('\n');
      avzEl.hidden = false; avzEl.querySelector('h3').textContent = 'TORRE MÉDICA · VUELVE LA CORRIENTE'; avzFila.adentro.textContent = '0 / 3 BATERÍAS · PISO 2 Y 3 Y 4'; avzFila.afuera.textContent = 'PUERTA 100% · RAMPA ABIERTO · PATIO ABIERTO'; avzNota.textContent = nota;
      radioAbrir({ quien: 'RUBÉN', texto: 'Falta una doctora, Catalina. Atendía en el centro médico de Chacabuco, al norponiente. Partan por la farmacia, que da a la calle. Lleva días de turno. Ni la muerte le firma la salida.', voz: 'torre' });
      $('rubenHolo').hidden = false; lugEl.classList.add('ve'); $('recogido').innerHTML = '<div>+1 vendaje</div>'.repeat(4);
      const toca = (a, b) => { const p = R(a), q = R(b); return p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom; }, L = ['redInfo', 'rubenHolo', 'radio', 'uf', 'mm', 'mmLugar', 'avanzada', 'recogido', 'arma', 'skills'], mal = [];
      L.forEach((a, i) => L.slice(i + 1).forEach(b => toca(a, b) && mal.push(a + ' con ' + b))); avzEl.hidden = true; $('redInfo').textContent = $('recogido').textContent = ''; return { mal, alto: R('radio').height > 50 }; });
    prueba('sinMontarse', !c.mal.length && c.alto, c);
    // la tarjeta de video corta el dibujo: en vez de quedar en blanco, lo dice, pausa y deja volver a cargar
    await en(() => { renderer.getContext().getExtension('WEBGL_lose_context').loseContext(); }); await p.waitForFunction(() => getComputedStyle($('err')).display === 'flex', null, { timeout: 10000 });
    const w = await en(() => { const b = $('errOtra').getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { encima: t === $('errOtra'), pausa: paused, texto: /tarjeta de video/i.test($('err').textContent) }; });
    await Promise.all([p.waitForNavigation({ timeout: 90000 }), p.click('#errOtra')]); w.recarga = await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }).then(() => true, () => false) && await en(() => getComputedStyle($('err')).display === 'none');
    prueba('tarjetaCortada', Object.values(w).every(Boolean), w);
    prueba('sinErrores', !errs.length, errs);
  } finally { await b.close(); }
  console.log(fallas ? `${fallas} prueba(s) de pantalla fallaron` : 'pantalla OK'); process.exit(fallas ? 1 : 0);
})();
