// Duelo 1v1 (js/core/red-duelo.js): daño entre jugadores con el servidor real. Primero con clientes sin pantalla; al final, dos navegadores que se disparan.
// Uso: node tests/red-duelo.js   (parte de npm run red). No saca fotos. --sin-navegador, --solo-navegador: solo una de las dos partes
const WebSocket = require('ws');
const { cargarMundo, HUELLA } = require('../sim/cargar-mundo');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica();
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
// la arena se recorre: cada tablón en los dos sentidos, cada tramo de escala y cada nivel de andamio con el doble salto (el simple no alcanza)
const RECORRE = `(()=>{
  dueloArena();const X=ARENA.x,Z=ARENA.z,j=crearJugador(),s=j.st,malos=[];
  const pon=(x,y,z)=>{ponerEn(s,X+x,y+0.02,Z+z,0);for(let i=0;i<10;i++)redPaso(j,[0,0,0,0,0,0],1/60);};
  const anda=(dx,dz,n,fin)=>{for(let i=0;i<n&&!fin();i++)redPaso(j,[0,0,1,0,Math.atan2(-dx,-dz),0],1/60);};
  for(const [x0,z0,x1,z1,y] of ARENA.tablones)for(const [a,b,c,d] of [[x0,z0,x1,z1],[x1,z1,x0,z0]]){
    const L=Math.hypot(c-a,d-b),ux=(c-a)/L,uz=(d-b)/L,va=()=>(s.x-X-a)*ux+(s.z-Z-b)*uz;
    pon(a-ux*1.2,y,b-uz*1.2);anda(ux,uz,300,()=>va()>L+1||s.y<y-0.2);if(va()<L+0.9||Math.abs(s.y-y)>0.2)malos.push(["tablon",a,b,y]);
  }
  for(const [cx,cz,w,,n] of ARENA.edificios)for(let f=0;f<n;f++){pon(cx-w/2+3.2,f*3,cz-2.6);anda(0,1,200,()=>s.z-Z>cz+2.4);if(Math.abs(s.y-f*3-3)>0.2)malos.push(["escala",cx,cz,f]);}
  for(const [cx,cz,t] of ARENA.andamios)for(let y=0;y<t;y+=1.5){ // alcanza con que una de estas maneras de saltar sirva: cuánto se avanza antes de soltar
    const d=y%3?1:-1;let sube=false;
    for(const suelta of [1.2,0.8,0.4,0,-0.4]){
      pon(cx-d*1.7,y,cz);anda(d,0,60,()=>(s.x-X-cx)*d>-1);
      for(let i=0;i<70;i++)redPaso(j,[0,0,(s.x-X-cx)*d<suelta?1:0,i===17?0:i&&i!==18?2:3,Math.atan2(-d,0),0],1/60);
      if(Math.abs(s.y-y-1.5)<0.2){sube=true;break;}
    }
    if(!sube)malos.push(["andamio",cx,y]);
  }
  for(const [x,y,z] of [...ARENA.partida,...ARENA.armas.map(a=>[a.x,a.y,a.z])]){pon(x,y,z);if(Math.hypot(s.x-X-x,s.y-y,s.z-Z-z)>0.1)malos.push(["punto",x,y,z]);}
  return malos;})()`;
async function rondas(partidas) {
  const a = cliente(), b = cliente(), da = await a.entra({ t: 'crear', duelo: true }), db = await b.entra({ t: 'unirse', codigo: da.codigo });
  const sala = partidas.salas.get(da.codigo), [ja, jb] = sala.jugadores, r = sala.mundo.ronda, hasta = async (f, ms = 5000) => { for (let i = 0; i < ms / 20 && !f(); i++) await wait(20); return !!f(); };
  const sitio = j => [j.st.x, j.st.z].map(Math.round).join(), de = (q, t) => q.ev.filter(e => e.t === t);
  const parte = await hasta(() => r.f === 'pelea'), s1 = [sitio(ja), sitio(jb)];
  await wait(150); const avisa = de(a, 'ronda')[0];
  // un arma es del primero que pasa, una vez por ronda
  Object.assign(ja.st, { x: 1501, y: 6.02, z: -200 }); await hasta(() => !r.hay[1], 1000); await wait(600); const toma = de(b, 'toma'), queda = b.e.du || a.e.du;
  prueba('rondaParte', parte && s1[0] !== s1[1] && avisa && avisa.n === 1 && toma.length === 1 && toma[0].j === da.id && toma[0].i === 1, { lugares: s1, toma: toma[0], estado: queda });
  // matar da el punto; la siguiente parte sola, con la vida llena, los lados cambiados y las armas en su lugar
  const mata = (x, y) => { y.du.prot = 0; y.st.hp = 5; Object.assign(x.st, { x: 1500, y: 0.02, z: -176 }); Object.assign(y.st, { x: 1506, y: 0.02, z: -176 }); };
  mata(ja, jb); await wait(400); a.tira('fusil', [0.9987, -0.05, 0]); const punto = await hasta(() => r.f === 'pausa', 1500), p1 = { ...r.p };
  const otra = await hasta(() => r.f === 'pelea'), s2 = [sitio(ja), sitio(jb)];
  prueba('rondaPunto', punto && p1[da.id] === 1 && !p1[db.id] && otra && r.n === 2 && s2[0] === s1[1] && s2[1] === s1[0] && jb.st.hp === 100 && !jb.caida && !jb.st.inmovil && r.hay.every(Boolean), { p1, s2 });
  // el aire: al que está en la calle lo mata, al de arriba no, y eso también da el punto
  const arriba = j => Object.assign(j.st, { x: 1484, y: 9.02, z: -181 });
  arriba(ja); Object.assign(jb.st, { x: 1500, y: 0.02, z: -176 }); r.t = 52; const aire = await hasta(() => r.f === 'pausa', 9000), sano = ja.st.hp;
  prueba('rondaAire', aire && r.p[da.id] === 2 && sano === 100, { seg: +r.t.toFixed(1), vidaArriba: sano });
  // el tercer punto termina el duelo, y después parte otro desde cero
  await hasta(() => r.f === 'pelea'); mata(ja, jb); jb.st.hp = 0.5; r.t = 60; arriba(ja); const fin = await hasta(() => r.f === 'final', 3000); await wait(150); const gana = de(b, 'final')[0];
  const denuevo = await hasta(() => r.f === 'pelea', 8000);
  prueba('rondaFinal', fin && gana && gana.q === da.id && denuevo && r.n === 1 && !Object.keys(r.p).length, { gana });
  b.ws.close(); await hasta(() => r.f === 'espera', 1000); prueba('rondaSolo', r.f === 'espera', { f: r.f });
  a.ws.close(); await wait(150);
}
async function sinPantalla(partidas) {
  const copia = cargarMundo(); huella = copia.evaluar(HUELLA); VERSION = copia.evaluar('RED_VERSION');
  const a = cliente(), b = cliente(), c = cliente();
  const da = await a.entra({ t: 'crear', duelo: true }), db = await b.entra({ t: 'unirse', codigo: da.codigo }), dc = await c.entra({ t: 'unirse', codigo: da.codigo });
  prueba('sala', da.duelo === true && db.duelo === true && dc.t === 'error', { max: da.max, tercero: dc.texto });
  const malos = JSON.parse(copia.evaluar(`JSON.stringify(${RECORRE})`)); prueba('arena', !malos.length, { malos });
  const sala = partidas.salas.get(da.codigo), [ja, jb] = sala.jugadores, X = 44, Z = -10; sala.mundo.ronda = null; // el daño se prueba sin rondas, en la ciudad
  const poner = (j, x, z, y = 0.02) => Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0 });
  // deja a los dos quietos, 8 m uno del otro, con vida llena y sin nada pendiente
  const listos = async (x = X, z = Z, dz = 8) => { poner(ja, x, z); poner(jb, x, z - dz); for (const j of [ja, jb]) { j.caida = null; j.st.inmovil = false; j.st.hp = 100; j.du.prot = 0; j.du.libre = 0; } sala.mundo.balas.length = 0; await wait(400); poner(ja, x, z); poner(jb, x, z - dz); a.ev.length = b.ev.length = 0; };
  const N = [0, 0, -1], baja = () => +(100 - jb.st.hp).toFixed(1);

  await listos(); a.tira('fusil', [0, -0.05, -0.9987]); await wait(200); const cuerpo = baja();
  await listos(); a.tira('fusil', [0, 0.025, -0.9997]); await wait(200); const cabeza = baja();
  await listos(); a.tira('fusil', [0.3, 0, -0.954]); await wait(200); const lado = baja();
  prueba('tiro', cuerpo === 21 && cabeza === 31.5 && lado === 0 && ja.st.hp === 100, { cuerpo, cabeza, alLado: lado });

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
  prueba('atraso', recien === 21 && tarde === 0, { recien, tarde });

  // muerte: sin estado caído, avisa quién fue, y vuelve a los 3 s con la vida llena
  await listos(); jb.st.hp = 10; a.tira('fusil', [0, -0.05, -0.9987]); await wait(250);
  const muerto = b.e.c && b.e.c[0], aviso = [a, b].map(q => q.ev.find(e => e.t === 'duelo')); await wait(2300); const aun = !!jb.caida; await wait(900);
  prueba('muerte', muerto && muerto[1] === 'muerto' && aviso.every(e => e && e.j === db.id && e.q === da.id) && a.ev.some(e => e.t === 'pega' && e.j === da.id) && aun && !jb.caida && jb.st.hp === 100 && !jb.st.inmovil && !jb.st.pm && Math.hypot(jb.st.x - 1523, jb.st.z + 219) < 1,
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
      await p.goto(url + '?vocacion'); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
      await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); });
      if (boton === '#redDuelo') for (const [w, h] of [[1280, 720], [2560, 1440], [800, 450]]) { await p.setViewportSize({ width: w, height: h }); await wait(150); const c = await p.evaluate(() => { document.getElementById('continueBtn').hidden = false; const L = [...document.querySelectorAll('#menuInicio>*:not([hidden]), #menuInicio nav button:not([hidden])')].map(e => e.getBoundingClientRect()), n = document.querySelector('#menuInicio nav').getBoundingClientRect(), l = document.querySelector('#menuInicio h1').getBoundingClientRect(); document.getElementById('continueBtn').hidden = true; return [Math.round(Math.max(...L.map(r => r.bottom))), innerHeight, Math.round(n.top - l.bottom)]; }); prueba('menuCabe', c[0] <= c[1] && c[2] >= 0, { pantalla: w + 'x' + h, abajo: c[0], espacio: c[2] }); }
      await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
      await p.click('#elige .' + vocacion); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 });
      if (boton === '#redDuelo') await p.click('#invitaCerrar');
      return p;
    };
    const A = await abrir('#redDuelo', 'medica'), B = await abrir('#redUnirse', 'atleta');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores;
    // la ronda parte sola en los dos; la escopeta de adentro queda en la mano y desaparece de su lugar, y el aire se ve
    for (const p of [A, B]) await p.waitForFunction(() => DUV.f === 'pelea' && st.x > 1400, null, { timeout: 20000 });
    ja.cola.length = 0; Object.assign(ja.st, { x: 1501, y: 6.02, z: -200 }); await A.waitForFunction(() => AR.id === 'bombeo', null, { timeout: 5000 }).catch(() => {}); await wait(700);
    sala.mundo.ronda.t = 60; for (const p of [A, B]) await p.waitForFunction(() => DUV.capas[0].position.y > 6, null, { timeout: 6000 }).catch(() => {});
    const vr = await Promise.all([A, B].map(p => p.evaluate(() => ({ arma: AR.id, escopeta: DUV.armas[1].visible, rifle: DUV.armas[0].visible, aire: +DUV.capas[0].position.y.toFixed(1), marcas: !document.getElementById('duelo').hidden, mapa: getComputedStyle(document.getElementById('mm')).display, f: DUV.f, t: +DUV.t.toFixed(1), y: +st.y.toFixed(1) }))));
    prueba('navegadorRonda', vr[0].arma === 'bombeo' && vr[1].arma !== 'bombeo' && vr.every(v => !v.escopeta && v.rifle && v.aire > 6 && v.aire < 14 && v.marcas && v.mapa === 'none'), vr);
    sala.mundo.ronda = null; jb.caida = null; jb.st.inmovil = false; jb.st.hp = 100;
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
  try { await wait(300); if (!process.argv.includes('--solo-navegador')) { await sinPantalla(partidas); await rondas(partidas); } if (!process.argv.includes('--sin-navegador')) await navegadores(partidas); }
  catch (e) { fallas++; console.log('✗ duelo', e.stack); }
  process.exit(fallas ? 1 : 0);
})();
