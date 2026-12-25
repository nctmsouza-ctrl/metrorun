/* Los pies del tester: corre dentro de la página. Mueve con las teclas del juego (eventos de teclado), busca camino, pelea, y vigila solo lo que no cuesta créditos:
   criaturas flotando o metidas en un muro, el jugador trabado, y textos rotos en pantalla. Lo maneja tools/tester/tester.js. */
window.enPM = () => !!st.pm || escenas.current !== 'superficie'; // jugando solo, st.pm no se usa
(() => {
  const T = window.TESTER = { meta: null, modo: 'nada', hasta: 0, avisos: [], vistos: new Set(), trabado: 0, llego: '', ruta: null, i: 0, tR: 0, atorado: 0, mov: 0 };
  const abajo = new Set();
  const tecla = (c, on) => { if (on === abajo.has(c)) return; on ? abajo.add(c) : abajo.delete(c); document.body.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c, key: c.replace(/^Key|^Digit/, '').toLowerCase(), bubbles: true, cancelable: true })); };
  const suelta = () => { for (const c of [...abajo]) tecla(c, false); };
  T.toque = (c, ms = 90) => { tecla(c, true); setTimeout(() => tecla(c, false), ms); };
  const DE = 0.5, MED = 90; // celda y mitad de la ventana del buscador, en celdas
  const tapada = (x, z, y) => qBoxes(x - 0.42, x + 0.42, z - 0.42, z + 0.42).some(b => b.tag !== 'f' && x + 0.42 > b.x0 && x - 0.42 < b.x1 && z + 0.42 > b.z0 && z - 0.42 < b.z1 && b.y1 > y + 0.55 && b.y0 < y + 1.7);
  // camino en una ventana de 90 × 90 m; si la meta queda afuera o tapada, a lo más cerca que se pueda
  function camino(tx, tz) {
    const n = MED * 2 + 1, x0 = st.x - MED * DE, z0 = st.z - MED * DE, y = st.y, cel = new Int8Array(n * n).fill(-1), g = new Float32Array(n * n).fill(1e9), pa = new Int32Array(n * n).fill(-1), ya = new Uint8Array(n * n);
    const libre = k => { if (cel[k] < 0) { const x = x0 + (k % n) * DE, z = z0 + (k / n | 0) * DE; cel[k] = tapada(x, z, y) ? 1 : 0; } return !cel[k]; };
    const h = k => Math.hypot(x0 + (k % n) * DE - tx, z0 + (k / n | 0) * DE - tz), ini = MED * n + MED, H = [[h(ini), ini]]; g[ini] = 0; let mej = ini, mh = h(ini);
    const pon = q => { let i = H.push(q) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= q[0]) break; H[i] = H[p]; i = p; } H[i] = q; };
    const saca = () => { const r = H[0], q = H.pop(); if (H.length) { let i = 0; for (;;) { let a = 2 * i + 1; if (a >= H.length) break; if (a + 1 < H.length && H[a + 1][0] < H[a][0]) a++; if (H[a][0] >= q[0]) break; H[i] = H[a]; i = a; } H[i] = q; } return r; };
    for (let c = 0; H.length && c < 30000; c++) {
      const k = saca()[1]; if (ya[k]) continue; ya[k] = 1; const d = h(k); if (d < mh) { mh = d; mej = k; } if (d < DE) break;
      const i = k % n, j = k / n | 0;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b || i + a < 0 || j + b < 0 || i + a >= n || j + b >= n) continue; const q = k + a + b * n; if (ya[q] || !libre(q) || a && b && (!libre(k + a) || !libre(k + b * n))) continue; const v = g[k] + (a && b ? 1.414 : 1) * DE; if (v < g[q]) { g[q] = v; pa[q] = k; pon([v + h(q), q]); } }
    }
    const L = []; for (let k = mej; k >= 0 && k !== ini; k = pa[k]) L.push([x0 + (k % n) * DE, z0 + (k / n | 0) * DE]); L.reverse(); return L.filter((_, i) => i % 3 === 2 || i === L.length - 1);
  }
  const gira = (x, z, k = 0.35) => { let d = Math.atan2(-(x - st.x), -(z - st.z)) - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); cam.yaw += d * k; return Math.abs(d); };
  const vivos = () => (enPM()?[]:enemies).filter(e => !(e.hp <= 0) && Math.abs(e.y - st.y) < 6).map(e => [Math.hypot(e.x - st.x, e.z - st.z), e]).sort((a, b) => a[0] - b[0]);
  const enHuida = () => INT.p.fase === 3 && !enPM() && introVa_m(st.x, st.z) < INT_TOTAL - 9;
  const T0 = performance.now(), aviso = (q, d) => { const k = q + '|' + (d.tipo || d.texto || ''); if (T.vistos.has(k)) return; T.vistos.add(k); T.avisos.push({ que: q, seg: Math.round((performance.now() - T0) / 1000), yo: [st.x, st.y, st.z].map(v => +v.toFixed(1)), escena: escenas.current, ...d }); };
  let rx = 0, ria = -1;
  function anda(dt) {
    if (!started || paused || st.inmovil) { suelta(); return; }
    let x, z, corre = true, cerca = 1.1;
    if (INT.p.fase === 3 && !enPM() && !enHuida()) { T.meta = { x: CIERRE.boca.x, z: CIERRE.boca.z, r: 0.8, nombre: 'entrada_PM01' }; if (T.modo !== 'quieto') T.modo = 'ir'; if (useCur?.pm === 0 && performance.now() - T.mov > 1500) { T.mov = performance.now(); T.toque('KeyE'); } } // al final baja sola y entra
    if (enHuida() && T.modo !== 'quieto') { // la intro: sigue la ruta de las bengalas
      ({ x, z } = introEn(introVa_m(st.x, st.z) + 7)); cerca = 0;
      T.meta = { x, z, r: 0, nombre: 'ruta de la intro' };
    } else if (T.modo === 'pelear') {
      const [d, e] = vivos()[0] || []; if (!e || d > 45) { T.modo = 'nada'; T.llego = 'sin enemigos cerca'; suelta(); return; }
      const a = gira(e.x, e.z, 0.5); cam.pitch += (clamp(Math.atan2(camera.position.y - (e.y + (e.air || 0) + (e.h || 1.7) * 0.6), Math.hypot(camera.position.x - e.x, camera.position.z - e.z)), -0.5, 0.9) - cam.pitch) * 0.4;
      tecla('Digit1', a < 0.12 && Math.floor(performance.now() / 180) % 2 === 0); tecla('KeyW', d > 14); tecla('KeyS', d < 5); tecla('KeyA', Math.sin(performance.now() / 900) > 0.2); tecla('ShiftLeft', false);
      if (Math.random() < 0.012) T.toque('KeyR'); return;
    } else if (T.modo === 'ir' && T.meta) ({ x, z } = T.meta), corre = T.meta.corre !== false;
    else if (T.modo === 'loco') { if (Math.random() < 0.03) rx = Math.random() * 6.28; cam.yaw += Math.sin(rx) * 0.04; tecla('KeyW', true); tecla('ShiftLeft', Math.random() < 0.7); if (Math.random() < 0.06) T.toque('Space', 160); if (Math.random() < 0.02) T.toque('KeyC', 300); return; }
    else { suelta(); return; }
    tecla('Digit1', false); tecla('KeyS', false); tecla('KeyA', false);
    const d = Math.hypot(x - st.x, z - st.z);
    if (cerca && d < (T.meta.r || cerca)) { T.modo = 'nada'; T.llego = 'llegué a ' + T.meta.nombre; T.ruta = null; suelta(); return; }
    if (!enHuida()) { // sigue los quiebres del camino, y lo rehace cada 2,5 s
      if (!T.ruta || (T.tR -= dt) < 0) { T.ruta = camino(x, z); T.i = 0; T.tR = 2.5; T.sinRuta = !T.ruta.length; }
      while (T.i < T.ruta.length - 1 && Math.hypot(T.ruta[T.i][0] - st.x, T.ruta[T.i][1] - st.z) < 0.9) T.i++;
      if (T.ruta[T.i]) [x, z] = T.ruta[T.i];
    }
    const a = gira(x, z), v = Math.hypot(st.vx, st.vz); tecla('KeyW', a < 1.2); tecla('ShiftLeft', corre && a < 0.4 && (enHuida() || d > 8)); cam.pitch += (0.16 - cam.pitch) * 0.1;
    T.atorado = v < 0.8 ? T.atorado + dt : Math.max(0, T.atorado - dt * 2);
    if (T.atorado > 0.35 && Math.random() < 0.15) T.toque('Space', 200);
    if (T.atorado > 2) { tecla(ria > 0 ? 'KeyD' : 'KeyA', true); setTimeout(() => { tecla('KeyD', false); tecla('KeyA', false); }, 500); ria = -ria; T.tR = 0; }
    if (T.atorado > 6) { aviso('jugador trabado', { tipo: [st.x, st.z].map(v => Math.round(v / 4)).join(), hacia: T.meta.nombre }); T.modo = enHuida() ? T.modo : 'nada'; T.llego = 'quedé trabado camino a ' + T.meta.nombre; T.atorado = 0; }
  }
  // lo más alto bajo sus pies, mirando una zona ancha: un borde no es flotar (igual que tests/bots.js)
  const pisa = (x, z, y, k) => { let s = groundYAt(x, z, y); for (const b of qBoxes(x - k, x + k, z - k, z + k)) if (b.y1 <= y + 0.15 && b.y1 > s && b.x1 > x - k && b.x0 < x + k && b.z1 > z - k && b.z0 < z + k) s = b.y1; return s; };
  const TX = /\bundefined\b|\bNaN\b|\[object |\bnull\b|\$\{|�/; const mal = new Map();
  function vigila() {
    for (const e of enemies) {
      if (enPM() || e.hp <= 0 || e.intro === 'techo' || Math.hypot(e.x - st.x, e.z - st.z) > 40) { mal.delete(e); continue; }
      const y = e.y + (e.air || 0), tipo = e.jk || e.jx || e.variant || '?', yy = y + Math.min(1.3, (e.h || 1.7) * 0.6), M = mal.get(e) || { f: 0, m: 0 }; mal.set(e, M);
      M.f = !e.esc && !e.vuelo && !e.air && y - pisa(e.x, e.z, y, Math.max(0.4, e.r)) > 0.35 ? M.f + 1 : 0;
      M.m = !e.esc && qBoxes(e.x - 0.05, e.x + 0.05, e.z - 0.05, e.z + 0.05).some(b => b.tag !== 'f' && !b.pu && b.y0 < yy && b.y1 > yy && b.x0 < e.x && b.x1 > e.x && b.z0 < e.z && b.z1 > e.z) ? M.m + 1 : 0;
      const D = { tipo, donde: [e.x, y, e.z].map(v => +v.toFixed(1)), piso: +pisa(e.x, e.z, y, Math.max(0.4, e.r)).toFixed(2), hace: e.pes ? e.pes.acc : e.state };
      if (M.f === 3) aviso('criatura flotando', D); if (M.m === 3) aviso('criatura dentro de un muro', D);
    }
    const s = document.body.innerText, m = TX.exec(s); if (m) aviso('texto roto', { texto: s.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ') });
    if (started && ![st.x, st.y, st.z, st.hp].every(Number.isFinite)) aviso('posición o vida no es número', { texto: String([st.x, st.y, st.z, st.hp]) });
    if (started && st.y < -40) aviso('el jugador cayó bajo el mapa', { tipo: Math.round(st.x / 5) });
  }
  let t = performance.now(), tv = 0; setInterval(() => { const n = performance.now(), dt = Math.min(0.2, (n - t) / 1000); t = n; try { anda(dt); if ((tv += dt) > 0.4) { tv = 0; vigila(); } } catch (e) { aviso('error del tester', { texto: e.message }); } }, 33);

  const VE = 'button,label,input:not([type=radio]):not([type=checkbox]):not([type=range]),select,[role=button]';
  const visibles = () => [...document.querySelectorAll(VE)].filter(e => { if (e.disabled) return false; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) return false; const o = document.elementFromPoint(clamp(r.left + r.width / 2, 0, innerWidth - 1), clamp(r.top + r.height / 2, 0, innerHeight - 1)); return o && (e.contains(o) || o.contains(e)); }).slice(0, 40);
  T.centro = n => { const e = visibles()[n]; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  T.lugares = () => {
    const L = []; if (!started) return L; const p = (id, x, z, r) => L.push({ id, x, z, r, d: Math.round(Math.hypot(x - st.x, z - st.z)) });
    if (!enPM()) { for (const k in CONFIG.rescates.quienes) { const q = CONFIG.rescates.quienes[k]; p('rescate_' + k, q.x, q.z, 2.2); } for (const q of CONFIG.aire.compresores.puntos) p('compresor_' + q.id, q.x, q.z, 2); p('torre_medica', -32, 52, 6); p('entrada_PM01', CIERRE.boca.x, CIERRE.boca.z, 1.4); p('plaza', 0, 20, 5); }
    else p('ruben', CONFIG.ruben.x + 0.6, CONFIG.ruben.z + 0.9, 1.2);
    const vistos = new Set(); for (const u of escenas.getInteractables()) { if (u.si && !u.si() || Math.abs(u.y - st.y) > 3) continue; const d = Math.hypot(u.x - st.x, u.z - st.z), t = 'usa_' + String(u.txt).slice(0, 40); if (d < 45 && !vistos.has(t)) { vistos.add(t); p(t, u.x, u.z, Math.max(0.8, u.r * 0.6)); } }
    return L.sort((a, b) => a.d - b.d).slice(0, 26);
  };
  T.haz = a => { T.llego = ''; T.ruta = null; T.atorado = 0;
    if (a.tipo === 'ir_a') { const q = T.lugares().find(q => q.id === a.destino) || (/^-?[\d.]+\s*,\s*-?[\d.]+$/.test(a.destino || '') ? (([x, z]) => ({ id: a.destino, x, z, r: 1.2 }))(a.destino.split(',').map(Number)) : null); if (!q) { T.llego = 'no existe el destino ' + a.destino; return; } T.meta = { x: q.x, z: q.z, r: q.r, nombre: q.id }; T.modo = 'ir'; }
    else if (a.tipo === 'pelear') T.modo = 'pelear'; else if (a.tipo === 'saltar_loco') T.modo = 'loco'; else if (a.tipo === 'mirar') { T.modo = 'nada'; suelta(); cam.yaw += (a.n || 90) * Math.PI / 180; } else { T.modo = 'nada'; suelta(); } };
  // gira la cámara a un punto, para la foto de un aviso
  T.mira = (x, z) => { cam.yaw = Math.atan2(-(x - st.x), -(z - st.z)); };
  T.estado = () => { const R = v => +(+v).toFixed(1), S = q => { const e = $(q); return e && !e.hidden && getComputedStyle(e).display !== 'none' ? e.innerText.replace(/\s+/g, ' ').trim().slice(0, 220) : ''; };
    return { empezo: started, en_red: enRed, pausa: paused, escena: escenas.current, intro_fase: INT.p.fase, en_pm01: !!enPM(), nombre: prog.nombre, vocacion: prog.voc, nivel: prog.lvl, pos: [R(st.x), R(st.y), R(st.z)], vel: R(Math.hypot(st.vx, st.vz)), vida: Math.round(st.hp), aire: ciclo.aire?.cartucho ? Math.round(ciclo.aire.cartucho.seg) : null, inmovil: !!st.inmovil,
      ayuda_en_pantalla: hintEl.style.display === 'block' ? hintEl.textContent : '', puedo_usar: useCur?.txt || '', radio: RADIO.va ? RADIO.va.quien + ': ' + RADIO.va.texto : '', aviso: S('toast'),
      pies: { haciendo: T.modo, meta: T.modo === 'ir' ? T.meta.nombre + ' a ' + Math.round(Math.hypot(T.meta.x - st.x, T.meta.z - st.z)) + ' m' : '', resultado: T.llego }, enemigos: started ? vivos().slice(0, 6).map(([d, e]) => (e.jk || e.jx || e.variant || '?') + ' a ' + Math.round(d) + ' m') : [], cuantos_enemigos: enemies.length,
      lugares: T.lugares().map(l => l.id + ' (' + l.d + ' m)'), botones: visibles().map((e, i) => i + ': ' + (e.innerText || e.placeholder || e.value || e.title || e.id || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 60)) }; };
})();
