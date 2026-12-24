// Lo que se ve al jugar: la mira se va con el menú o una ventana, el lugar se lee bajo el minimapa y se borra solo, y la ayuda es una línea al empezar y una hoja con F1.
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
    const menu = await en(() => ve('cross')); await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForFunction(() => started);
    const r = await en(() => { hud(0.01); const a = ve('cross'); togglePanel(); hud(0.01); const c = ve('cross') || ve('mm') || ve('keys'); togglePanel(); hud(0.01); return { juega: a, ventana: c, cierra: ve('cross') }; });
    prueba('mira', !menu && r.juega && !r.ventana && r.cierra, { menu, ...r });
    const q = await en(() => { const d = escenas.active, antes = d.hudLabel; let l = 'BASE PM-01'; d.hudLabel = () => l; hud(0.01); const r = { sale: ve('mmLugar') && $('mmLugar').textContent, debajo: $('mmLugar').getBoundingClientRect().top >= $('mm').getBoundingClientRect().bottom - 1 };
      for (let i = 0; i < 60; i++) hud(0.1); r.seVa = !ve('mmLugar'); l = 'ANDÉN PM-01'; hud(0.01); r.otra = $('mmLugar').textContent; d.hudLabel = antes; hud(0.01); r.nada = !ve('mmLugar'); return r; });
    prueba('lugar', q.sale === 'BASE PM-01' && q.debajo && q.seVa && q.otra === 'ANDÉN PM-01' && q.nada, q);
    const f1 = () => p.keyboard.press('F1'), mira = () => en(() => { hud(0.01); return [ve('keys'), ve('help')].join(); });
    const h = [await mira()]; await f1(); h.push(await mira()); const cabe = await en(() => { const a = $('help').getBoundingClientRect(); return a.top >= 0 && a.bottom <= $('uf').getBoundingClientRect().top; }); await f1(); await en(() => { helpEnd = 1; }); h.push(await mira());
    prueba('ayuda', h.join(' ') === 'true,false false,true false,false' && cabe, { h, cabe });
    prueba('sinErrores', !errs.length, errs);
  } finally { await b.close(); }
  console.log(fallas ? `${fallas} prueba(s) de pantalla fallaron` : 'pantalla OK'); process.exit(fallas ? 1 : 0);
})();
