// Duelo 1v1 (js/core/red-duelo.js): daño entre jugadores con el servidor real. Primero con clientes sin pantalla; al final, dos navegadores que se disparan.
// Uso: node tests/red-duelo.js   (parte de npm run red). No saca fotos. --sin-navegador: solo la primera parte
const WebSocket = require('ws');
const { cargarMundo, HUELLA } = require('../sim/cargar-mundo');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, PORT, huella, VERSION;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} duelo.${nombre} ${JSON.stringify(det)}`); };
function cliente() {
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/red`), c = { ws, msgs: [], ev: [], seq: 0 };
  ws.on('message', d => { const m = JSON.parse(d); if (m.t === 'e') { c.e = m; for (const [q, s] of m.me || []) if (q === 'ciclo') c.ev.push(s); } else c.msgs.push(m); });
  const abierto = new Promise((r, x) => { ws.on('open', r); ws.on('error', x); });
  c.di = m => ws.send(JSON.stringify(m));
  c.entra = async m => { await abierto; c.di({ v: VERSION, vocacion: 'medica', huella, ...m }); for (let i = 0; i < 3000; i++) { const k = c.msgs.find(q => q.t === 'dentro' || q.t === 'error'); if (k) return k; await wait(10); } throw new Error('sin respuesta'); };
  c.tira = (id, d, n = 7) => c.di({ t: 'c', c: [[++c.seq, 0, 0, 0, 0, 0]], s: [[id, ...d, 1, 8, 0].slice(0, n)] });
  return c;
}
async function sinPantalla(partidas) {
  const copia = cargarMundo(); huella = copia.evaluar(HUELLA); VERSION = copia.evaluar('RED_VERSION');
  const a = cliente(), b = cliente(), c = cliente();
  const da = await a.entra({ t: 'crear', duelo: true }), db = await b.entra({ t: 'unirse', codigo: da.codigo }), dc = await c.entra({ t: 'unirse', codigo: da.codigo });
  prueba('sala', da.duelo === true && db.duelo === true && dc.t === 'error', { max: da.max, tercero: dc.texto });
  const sala = partidas.salas.get(da.codigo), [ja, jb] = sala.jugadores, X = 44, Z = -10;
  const poner = (j, x, z, y = 0.02) => Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0 });
  // deja a los dos quietos, 8 m uno del otro, con vida llena y sin nada pendiente
  const listos = async (x = X, z = Z, dz = 8) => { poner(ja, x, z); poner(jb, x, z - dz); for (const j of [ja, jb]) { j.caida = null; j.st.inmovil = false; j.st.hp = 100; j.du.prot = 0; j.du.libre = 0; } sala.mundo.balas.length = 0; await wait(400); poner(ja, x, z); poner(jb, x, z - dz); a.ev.length = b.ev.length = 0; };
  const N = [0, 0, -1], baja = () => +(100 - jb.st.hp).toFixed(1);

  await listos(); a.tira('fusil', [0, -0.05, -0.9987]); await wait(200); const cuerpo = baja();
  await listos(); a.tira('fusil', [0, 0.025, -0.9997]); await wait(200); const cabeza = baja();
  await listos(); a.tira('fusil', [0.3, 0, -0.954]); await wait(200); const lado = baja();
  prueba('tiro', cuerpo === 18 && cabeza === 27 && lado === 0 && ja.st.hp === 100, { cuerpo, cabeza, alLado: lado });

  await listos(); a.tira('clavadora', [0, -0.05, -0.9987]); await wait(60); const enVuelo = baja(); await wait(400); const clavo = baja();
  await listos(); a.tira('tubo', N); await wait(200); const lejos = baja();
  await listos(X, Z, 1.6); a.tira('tubo', N); await wait(200); const tubo = baja();
  prueba('proyectilYGolpe', enVuelo === 0 && clavo === 13 && lejos === 0 && tubo === 20, { enVuelo, clavo, tuboLejos: lejos, tubo });

  // un muro de por medio: se busca en el mapa uno delgado con piso libre a los dos lados
  const muro = JSON.parse(copia.evaluar(`(()=>{const libre=(x,z)=>!qBoxes(x-1,x+1,z-1,z+1).some(b=>overlaps(b,x,0.03,z));
    for(const d of [6,10,16])for(let z=-60;z<140;z+=2)for(let x=-120;x<160;x+=2)if(libre(x,z)&&libre(x,z-d)&&[0.5,1.1,1.6].every(y=>rayoMuro(x,y,z,0,0,-1,d)<d-1))return JSON.stringify([x,z,d]);return "null"})()`));
  await listos(...muro); a.tira('fusil', [0, -0.05, -0.9987]); await wait(200); const trasMuro = baja();
  prueba('muro', trasMuro === 0, { muro, trasMuro });

  // trampas: veinte tiros de cerrojo de golpe valen por uno; con números malos o un arma que no existe, ninguno
  await listos(); jb.st.hp = 1000; for (let i = 0; i < 20; i++) a.tira('cerrojo', [0, -0.05, -0.9987]); await wait(400); const rafaga = 1000 - jb.st.hp;
  await listos(); for (const s of [['fusil', 0, 0, 0, 1, 8, 0], ['__proto__', 0, 0, -1, 1, 8, 0], ['fusil', 0, null, -1, 1, 8, 0], 'x']) a.di({ t: 'c', c: [], s: [s] }); a.tira('fusil', [0, -0.05, -0.9987], 6); await wait(300);
  prueba('trampas', rafaga === 95 && baja() === 0, { rafaga, malos: baja() });

  // atraso: el rival se acaba de correr, pero se le pega donde se veía; pasado ese tiempo, ya no
  await listos(); poner(jb, X + 5, Z - 8); await wait(30); a.tira('fusil', [0, -0.05, -0.9987]); await wait(150); const recien = baja();
  await listos(); poner(jb, X + 5, Z - 8); await wait(500); a.tira('fusil', [0, -0.05, -0.9987]); await wait(150); const tarde = baja();
  prueba('atraso', recien === 18 && tarde === 0, { recien, tarde });

  // muerte: sin estado caído, avisa quién fue, y vuelve a los 3 s con la vida llena
  await listos(); jb.st.hp = 10; a.tira('fusil', [0, -0.05, -0.9987]); await wait(250);
  const muerto = b.e.c && b.e.c[0], aviso = [a, b].map(q => q.ev.find(e => e.t === 'duelo')); await wait(2300); const aun = !!jb.caida; await wait(900);
  prueba('muerte', muerto && muerto[1] === 'muerto' && aviso.every(e => e && e.j === db.id && e.q === da.id) && a.ev.some(e => e.t === 'pega' && e.j === da.id) && aun && !jb.caida && jb.st.hp === 100 && !jb.st.inmovil && !jb.st.pm && Math.hypot(jb.st.x - 24, jb.st.z - 12) < 6,
    { muerto, aviso: aviso[0], vuelveEn: [+jb.st.x.toFixed(1), +jb.st.z.toFixed(1)], vida: jb.st.hp });
  a.ws.close(); b.ws.close(); c.ws.close(); await wait(150);

  // coop: los mismos tiros no hacen nada
  const p = cliente(), q = cliente(), dp = await p.entra({ t: 'crear' }); await q.entra({ t: 'unirse', codigo: dp.codigo });
  const s2 = partidas.salas.get(dp.codigo), [jp, jq] = s2.jugadores; poner(jp, X, Z); poner(jq, X, Z - 8); await wait(400);
  p.tira('fusil', [0, -0.05, -0.9987], 6); p.tira('fusil', [0, -0.05, -0.9987], 7); await wait(300);
  prueba('coopIgual', !dp.duelo && dp.max > 2 && jq.st.hp === 100, { max: dp.max, vida: jq.st.hp });
  p.ws.close(); q.ws.close(); await wait(150);
}
async function navegadores(partidas) {
  const { chromium } = require('playwright');
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  try {
    const abrir = async (boton, vocacion) => {
      const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage(), url = `http://127.0.0.1:${PORT}/`;
      p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
      await p.goto(url); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
      await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); });
      if (boton === '#redDuelo') for (const [w, h] of [[1280, 720], [2560, 1440], [800, 450]]) { await p.setViewportSize({ width: w, height: h }); await wait(150); const c = await p.evaluate(() => { document.getElementById('continueBtn').hidden = false; const L = [...document.querySelectorAll('#menuInicio>*:not([hidden]), #menuInicio nav button:not([hidden])')].map(e => e.getBoundingClientRect()), n = document.querySelector('#menuInicio nav').getBoundingClientRect(), l = document.querySelector('#menuInicio .lema').getBoundingClientRect(); document.getElementById('continueBtn').hidden = true; return [Math.round(Math.max(...L.map(r => r.bottom))), innerHeight, Math.round(n.top - l.bottom)]; }); prueba('menuCabe', c[0] <= c[1] && c[2] >= 0, { pantalla: w + 'x' + h, abajo: c[0], espacio: c[2] }); }
      await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
      await p.click('#elige .' + vocacion); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 });
      if (boton === '#redDuelo') await p.click('#invitaCerrar');
      return p;
    };
    const A = await abrir('#redDuelo', 'medica'), B = await abrir('#redUnirse', 'atleta');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores;
    for (const [j, z] of [[ja, -10], [jb, -18]]) { j.cola.length = 0; Object.assign(j.st, { x: 44, y: 0.02, z, vx: 0, vy: 0, vz: 0, invuln: 1e9 }); }
    await A.waitForFunction(() => RIVALES.length === 1 && Math.hypot(RIVALES[0].x - st.x, RIVALES[0].z - st.z + 8) < 12 && Math.abs(st.z + 10) < 2, null, { timeout: 15000 }); await wait(800);
    // en tercera persona, con la mira de la pantalla sobre el pecho del otro, hasta matarlo
    const r = await A.evaluate(async () => {
      window._oi = 0; const f = sfx; sfx = (k, ...a) => { if (k === 'hit') window._oi++; return f(k, ...a); };
      empunar('pistol', true); let n = 0; const fin = performance.now() + 9000;
      while (performance.now() < fin && !CIC.caidos.length) {
        const q = RIVALES[0]; if (q) { const d = new THREE.Vector3(), c = camera.position; for (let i = 0; i < 12; i++) { camera.getWorldDirection(d); const x = q.x - c.x, y = q.y + 1.1 - c.y, z = q.z - c.z; let g = Math.atan2(-x, -z) - Math.atan2(-d.x, -d.z); g = Math.atan2(Math.sin(g), Math.cos(g)); cam.yaw += g * 0.6; cam.pitch -= (Math.atan2(y, Math.hypot(x, z)) - Math.asin(d.y)) * 0.6; await new Promise(r => requestAnimationFrame(r)); } }
        if (disparar()) n++; await new Promise(r => setTimeout(r, 60));
      }
      await new Promise(r => setTimeout(r, 300)); return { tiros: n, sonidos: window._oi, aviso: document.getElementById('toast').textContent, muertos: CIC.caidos.length };
    });
    const rb = await B.evaluate(() => ({ aviso: document.getElementById('toast').textContent, hp: st.hp, inmovil: st.inmovil, bolsa: !!ciclo.bolsa }));
    await B.waitForFunction(() => !st.inmovil && st.hp >= hpMax() - 0.5 && !st.pm, null, { timeout: 8000 });
    prueba('navegadores', r.muertos === 1 && r.sonidos > 2 && /MATASTE/.test(r.aviso) && /TE MATÓ/.test(rb.aviso) && !rb.bolsa && rb.hp === 0, { A: r, B: rb });
    prueba('sinErrores', !A.errs.length && !B.errs.length, { A: A.errs.slice(0, 3), B: B.errs.slice(0, 3) });
  } finally { await b.close(); }
}
(async () => {
  [PORT] = await puertosLibres(1, 30); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server');
  try { await wait(300); await sinPantalla(partidas); if (!process.argv.includes('--sin-navegador')) await navegadores(partidas); }
  catch (e) { fallas++; console.log('✗ duelo', e.stack); }
  process.exit(fallas ? 1 : 0);
})();
