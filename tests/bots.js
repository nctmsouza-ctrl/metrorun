// Bots que recorren el Maipú real y avisan si una criatura queda trabada, flotando, metida en un muro o da un tirón. No dibujan nada.
// Uso: node tests/bots.js [calle|grupos|techos|intro] [casos]   (sin nombre corre los cuatro a la vez). Falla si se pasa de LIMITE.
const PARTES = ['calle', 'grupos', 'techos', 'intro'], cual = process.argv[2], N = +(process.argv[3] || 0);
if (!PARTES.includes(cual)) {
  const { spawn } = require('child_process'); let mal = 0, faltan = PARTES.length;
  for (const p of PARTES) { let t = ''; const h = spawn(process.execPath, [__filename, p]); h.stdout.on('data', d => t += d); h.stderr.on('data', d => t += d); h.on('close', c => { process.stdout.write(t); if (c) mal++; if (!--faltan) { console.log(mal ? `✗ bots: ${mal} recorrido(s) con problemas` : '✔ bots'); process.exit(mal ? 1 : 0); } }); }
} else {
  process.env.MAPA_PRUEBA = 'real';
  const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
  // % del tiempo que se acepta de cada cosa
  const LIMITE = { trabada: 2, flota: 0.5, metida: 0.5, encima: 2, tirones: 0 };
  evaluar(`
    var DT = 1 / 30, J = players[0]; simSemilla(5); for (const c of CAMPS) { c.active = false; c.slots = []; }
    var s0 = 777, rnd = () => (s0 = (s0 * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    var vacia = () => { for (const e of enemies.slice()) removeEnemy(e); RUT.cel.clear(); RUT.en = null; };
    // lo más alto bajo sus pies: mira una zona ancha, para no confundir un borde con flotar
    var pisa = (x, z, y, k) => { let s = groundYAt(x, z, y); for (const b of qBoxes(x - k, x + k, z - k, z + k)) if (b.y1 <= y + 0.15 && b.y1 > s && b.x1 > x - k && b.x0 < x + k && b.z1 > z - k && b.z0 < z + k) s = b.y1; return s; };
    // el centro del cuerpo dentro de algo que no es un escalón
    var dentro = e => { const y = e.y + (e.air || 0) + Math.min(1.3, e.h * 0.6); return qBoxes(e.x - 0.05, e.x + 0.05, e.z - 0.05, e.z + 0.05).some(b => b.tag !== 'f' && !b.pu && b.y0 < y && b.y1 > y && b.x0 < e.x && b.x1 > e.x && b.z0 < e.z && b.z1 > e.z); };
    var CTA = () => ({ t: 0, trabada: 0, flota: 0, metida: 0, encima: 0, tirones: 0, donde: [] });
    var anota = (C, q, e, extra) => { if (C.donde.length < 6 && !C.donde.some(o => o[0] === q && o[1] === (e.jk || e.jx))) C.donde.push([q, e.jk || e.jx, +e.x.toFixed(1), +(e.y + (e.air || 0)).toFixed(1), +e.z.toFixed(1), extra]); };
    // un paso de vigilancia; volar: si ahora está saltando o cayendo de verdad
    var vigila = (C, e, volar, tope) => {
      const b = e.bot || (e.bot = { x: e.x, y: e.y + (e.air || 0), z: e.z, vy: 0 }), y = e.y + (e.air || 0); C.t += DT;
      if (!volar && y - pisa(e.x, e.z, y, Math.max(0.4, e.r)) > 0.25) { C.flota += DT; anota(C, 'flota', e, +(y - pisa(e.x, e.z, y, 0.4)).toFixed(1)); }
      if (dentro(e)) { C.metida += DT; anota(C, 'metida', e); }
      const v = Math.hypot(e.x - b.x, y - b.y, e.z - b.z) / DT; if (v > tope) { C.tirones++; anota(C, 'tiron', e, Math.round(v)); }
      b.x = e.x; b.y = y; b.z = e.z;
    };
    var techos = () => boxes.filter(b => b.y1 > 4 && b.y1 < 18 && b.x1 - b.x0 > 7 && b.z1 - b.z0 > 7 && b.y1 - b.y0 > 0.1);
  `);
  const CORRE = {
    // cada tipo persigue un punto a 15-50 m entre los campamentos
    calle: `const C = CTA(), zonas = CAMPS.map(c => [c.x, c.z]); let llegan = 0, n = 0;
      for (const k of ['apretados', 'atrasado', 'balon', 'sirena', 'jauria', 'manoteo', 'camilla', 'recorrido']) for (let i = 0, q = 0; i < ${N || 7} && q < 300; q++) {
        const c = zonas[rnd() * zonas.length | 0], g = rnd() * 6.283, d = 15 + rnd() * 35, x = c[0] + rnd() * 16 - 8, z = c[1] + rnd() * 16 - 8, tx = x + Math.cos(g) * d, tz = z + Math.sin(g) * d; vacia();
        const e = spawnZombieAt(k, x, z, { lvl: 1, forzar: true }); if (!e) continue; e.leash = 999; pesListo(e); e.air = 0; if (eOverlap(e, x, z) || eOverlap({ r: e.r, h: e.h, y: groundYAt(tx, tz) }, tx, tz)) continue;
        const via = pesTraza(e, tx, tz); if (!via || !via.llega) continue; i++; n++; let quieta = 0;
        for (let t = 0; t < 30; t += DT) { pesRutaPaso(DT); e.prov = e.alert = 9; e.state = 'x'; const px = e.x, pz = e.z; pesCamina(e, tx, tz, PES_T[k].vel, DT); vigila(C, e, e.enSuelo === false, PES_T[k].vel * 1.6 + 6);
          quieta = Math.hypot(e.x - px, e.z - pz) < PES_T[k].vel * DT * 0.2 ? quieta + DT : 0; if (quieta > 0.8) { C.trabada += DT; anota(C, 'trabada', e); }
          if (Math.hypot(e.x - tx, e.z - tz) < e.r + 1.2) { llegan++; break; } } }
      C.llegan = llegan + '/' + n; return C;`,
    // doce juntas van al mismo punto, ida y vuelta: ¿se meten una en otra?
    grupos: `const C = CTA(), L = CAMPS.filter((c, i) => i % 3 === 0).slice(0, ${N || 6});
      for (const c of L) { vacia(); const G = []; for (let i = 0, q = 0; i < 12 && q < 200; q++) { const e = spawnZombieAt(['apretados', 'atrasado', 'jauria', 'balon'][i % 4], c.x + rnd() * 12 - 6, c.z + rnd() * 12 - 6, { lvl: 1 }); if (e) { e.leash = 999; G.push(e); i++; } }
        for (let t = 0; t < 14; t += DT) { const m = t < 7 ? 1 : -1; pesRutaPaso(DT); for (const e of G) { e.prov = e.alert = 9; e.state = 'x'; pesCamina(e, c.x + 9 * m, c.z + 5 * m, PES_T[e.jx].vel, DT); } separateEnemies(DT);
          if (t > 1.5) for (const e of G) { vigila(C, e, e.enSuelo === false, 20); if (G.some(o => o !== e && Math.hypot(o.x - e.x, o.z - e.z) < (o.r + e.r) * 0.55)) C.encima += DT; } } }
      return C;`,
    // nacen en un techo y persiguen a alguien en ese techo, en el de al lado o en la calle
    techos: `const C = CTA(), T = techos().filter(b => Math.abs(b.x0) < 420 && Math.abs(b.z0) < 160); let n = 0, saltos = 0, bajan = 0, calle = 0; const VE = {};
      for (let q = 0; n < ${N || 40} && q < 1500; q++) { const b = T[rnd() * T.length | 0], k = ['manoteo', 'atrasado', 'jauria', 'dearriba'][q % 4], x = lerp(b.x0 + 1.5, b.x1 - 1.5, rnd()), z = lerp(b.z0 + 1.5, b.z1 - 1.5, rnd()); vacia();
        const e = spawnZombieAt(k, x, z, { lvl: 1, forzar: true }); if (!e) continue; e.y = b.y1; e.leash = 999; if (eOverlap(e, x, z) || pisa(x, z, b.y1, 0.3) < b.y1 - 0.01) continue; n++;
        const abajo = n % 2, g = rnd() * 6.283, d = abajo ? 25 : 14, tx = x + Math.cos(g) * d, tz = z + Math.sin(g) * d; let voló = false, y0 = e.y; pesListo(e); if (abajo) calle++;
        for (let t = 0; t < 14; t += DT) { pesRutaPaso(DT); e.prov = e.alert = 9; e.state = 'x'; e.air = 0; pesCamina(e, tx, tz, PES_T[k].vel, DT); if (e.vuelo && !voló) saltos++; voló = !!e.vuelo; vigila(C, e, e.enSuelo === false, 34); if (Math.hypot(e.x - tx, e.z - tz) < e.r + 1.2) break; }
        if (e.y < y0 - 3) { bajan++; VE[k] = (VE[k] || 0) + 1; } }
      Object.assign(C, { casos: n, saltos, bajan, porTipo: VE }); return C;`,
    // la huida entera: los cinco jefes y las que esperan en las azoteas
    intro: `redServidor(); simSemilla(7); const C = CTA(), F = INT_F, W = redMundoNuevo(); introAbre(W.mis.intro); const j = crearJugador(1), q0 = introLugar(0); Object.assign(j, { sala: { mundo: W, jugadores: [j] }, vocacion: 'ingeniero', usos: [], golpes: [], cola: [], tiros: [], zonas: [], zonasVistas: new Set(), vistos: new Map(), ruido: 0, caidas: 0, caida: null, ciclo: [0, 0, 0, 0, 0], arm: armGuardado() }); ponerEn(j.st, q0.x, q0.y + 0.02, q0.z, q0.giro);
      const paso = () => { misionesPoner(W, DT); redPasoEnemigos(W, [j], DT); redPasoCiclo(W, [j], DT); redPasoMisiones(W, [j], DT); }, I = W.mis.intro; j.usos.push(['intro', 'parte']); paso(); j.usos.push(['intro', 'salta', 'escena']); paso();
      let u = 0; const alto = {};
      for (let t = 0; t < 110 && u < INT_TOTAL - 20; t += DT) { const v = 8.6; u += v * DT; const p = introEn(u); Object.assign(j.st, { x: p.x, z: p.z, y: groundYAt(p.x, p.z, 1) + 0.02, vx: Math.cos(p.a) * v, vz: Math.sin(p.a) * v, onGround: true, invuln: 1, hp: 100 }); j.intU = u; j.st.aire = 100; paso();
        if (u > 25) for (const e of W.enemigos) if (e.intro === 'jefe') { const y = e.y + (e.air || 0), k = e.jk; if (e.sal && e.sal.t > 0 || e.bot && Math.hypot(e.x - e.bot.x, e.z - e.bot.z) > 6) { e.bot = null; continue; } vigila(C, e, e.enSuelo === false, 45); if (y > 4 && e.enSuelo !== false) alto[k] = (alto[k] || 0) + DT; }
          else if (e.intro === 'techo') vigila(C, e, !!e.cae || e.enSuelo === false, 40); }
      C.u = Math.round(u); C.enTecho = Object.fromEntries(Object.entries(alto).map(([k, v]) => [k, Math.round(v) + ' s'])); return C;`
  };
  const t0 = Date.now(), r = JSON.parse(evaluar(`JSON.stringify((() => {${CORRE[cual]}})())`)), pc = {}, mal = [];
  for (const k in LIMITE) { pc[k] = k === 'tirones' ? r[k] : +(r[k] / r.t * 100).toFixed(2); if (pc[k] > LIMITE[k]) mal.push(k); }
  const { t, trabada, flota, metida, encima, tirones, donde, ...mas } = r;
  console.log(`${mal.length ? '✗' : '✔'} bots.${cual} ${JSON.stringify(pc)} ${JSON.stringify(mas)} · ${Math.round(t)} s de criatura en ${((Date.now() - t0) / 1000).toFixed(0)} s${mal.length ? '\n    mal: ' + mal.join(', ') + ' ' + JSON.stringify(donde) : ''}`);
  process.exit(mal.length ? 1 : 0);
}
