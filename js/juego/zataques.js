/* Metrorunners · js/juego/zataques.js — ataques de zombis y abominaciones pensados para esquivarlos con la movilidad del jugador.
   Todos se anuncian antes de pegar (marca en el suelo, línea o pared que se ve venir) y cada uno pide otra respuesta:
     lob      globo en arco que cae donde marca el círculo (muévete); puede dejar charco de ácido o telaraña (salta para salir)
     fan      abanico de proyectiles rectos a la altura del pecho (muévete de lado o salta por encima)
     onda     pared baja que se expande desde el jefe (sáltala)
     puas     fila de púas de hueso que avanza hacia ti (sal de la línea)
     lluvia   cosas que caen del cielo sobre círculos alrededor tuyo (no te quedes quieto)
     rayo     haz que barre en abanico: bajo (sáltalo) o alto (deslízate por debajo, tecla C)
     orbes    esferas que te persiguen girando lento (corre, gira en seco o usa el dash)
     salto    el jefe salta adonde estabas y al caer suelta una onda (apártate y luego salta)
     succion  te arrastra hacia su boca y muerde (corre en contra o usa el dash)
   Durante el dash (st.dashT > 0) nada de esto hace daño.
   API global: ZA.lob, ZA.charco, ZA.fan, ZA.onda, ZA.puas, ZA.lluvia, ZA.rayo, ZA.orbes, ZA.salto, ZA.succion, ZA.later,
               ZA.update(dt), ZA.clear(), ZA.busy(e) (true mientras el ataque obliga al jefe a quedarse quieto).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const ZA = (function () {
  const L = []; // ataques en curso
  const flat = g => { g.rotateX(-Math.PI / 2); return g; };
  const G = { disc: flat(new THREE.CircleGeometry(1, 40)), ring: flat(new THREE.RingGeometry(0.88,
  1, 48)), wall: new THREE.CylinderGeometry(1, 1, 1, 56, 1, true),
    ball: new THREE.SphereGeometry(1, 12, 8), box: new THREE.BoxGeometry(1, 1, 1), cone: new THREE.ConeGeometry(1, 1, 6) };
  G.wall.translate(0, 0.5, 0); G.cone.translate(0, 0.5, 0);
  const Y = 0.17; // altura de las marcas en el suelo (sobre la calle y casi a ras de la vereda)
  const mat = (col, op, add) => new THREE.MeshBasicMaterial({
    color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide,
    blending: add ? THREE.AdditiveBlending : THREE.NormalBlending
  });
  function mesh(geo, col, op, add) { const m = new THREE.Mesh(geo, mat(col, op, add)); scene.add(m); return m; }
  function kill(m) { scene.remove(m); m.material.dispose(); }
  function marker(x, z, r, col) {
    const d = mesh(G.disc, col, 0.12), o = mesh(G.ring, col, 0.5, true);
    for (const m of [d, o]) { m.position.set(x, Y, z);
    m.scale.setScalar(r);
    } return [d, o];
  }
  function ball(col, r) {
    const c = mesh(G.ball, col, 1), h = mesh(G.ball, col, 0.3, true);
    c.scale.setScalar(r);
    h.scale.setScalar(r * 2.2);
    return [c, h];
  }
  const setP = (arr, x, y, z) => { for (const m of arr) m.position.set(x, y, z); };
  const alive = e => !e || enemies.includes(e);
  // apuntar: estado del jugador que persigue e · golpear: se revisa a cada jugador j de players[]
  const pd = (j, x, z) => Math.hypot(j.st.x - x, j.st.z - z);
  const sacudir = k => { for (const j of players) j.st.shake = Math.max(j.st.shake || 0, k); };
  const wrap = a => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
  const blocked = (x, z) => !!pointInBox(x, 0.6, z, 0);
  // x, z: de dónde viene el golpe (y: alto de ese piso); si hay un muro de por medio no llega
  function hit(n, j, x, z, y = 0) { const st = j.st; if (enRed || st.hp <= 0 || st.dashT > 0 || st.invuln > 0 || x !== undefined && golpeTapado(x, y + 1.4, z, st)) return false; hurt(n, j); return true; }
  const SEEN = {}; // consejo la primera vez que aparece cada ataque
  function hint(k, msg, col) { if (SEEN[k]) return; SEEN[k] = 1; toast(msg, col || "#ffd27a"); }
  function add(a) { a.t = 0; L.push(a); return a; }

  /* ---- globo en arco (ácido, telaraña, lo que sea) ---- */
  function lob(e, tx, tz, o = {}) {
    if (blocked(tx, tz)) { const st = objetivoSt(e); tx = st.x; tz = st.z; }
    const x0 = e.x, z0 = e.z, y0 = (e.h || 1.8) * 0.7, T = o.t || 1.1, R = o.r || 1.6, col = o.col || 0x9aff3a, H = o.arc || 4;
    const mk = marker(tx, tz, R, col), b = ball(col, o.size || 0.28);
    tone(300, 140, 0.18, "sine", 0.03);
    return add({ step() {
      const k = Math.min(1, this.t / T);
      setP(b, x0 + (tx - x0) * k, y0 + (Y - y0) * k + H * 4 * k * (1 - k), z0 + (tz - z0) * k);
      mk[0].material.opacity = 0.1 + 0.25 * k; mk[1].material.opacity = 0.4 + 0.6 * k; mk[1].scale.setScalar(R * (1.3 - 0.3 * k));
      if (k < 1) return true;
      puff(tx, 0.4, tz, 16, col, 4, 2); tone(140, 60, 0.15, "sawtooth", 0.03);
      for (const j of players) if (pd(j, tx, tz) < R && j.st.y < 1.3) hit(o.dmg || 12, j, tx, tz);
      if (o.charco) charco(tx, tz, R * 1.05, col, o.charco);
      if (o.web) telarana(tx, tz, R * 1.5);
      if (o.onLand) o.onLand(tx, tz);
      return false;
    }, end() { for (const m of [...mk, ...b]) kill(m); } });
  }
  /* ---- charco que quema mientras lo pisas ---- */
  function charco(x, z, R, col, life) {
    const d = mesh(G.disc, col, 0.32, true); d.position.set(x, Y + 0.01, z); d.scale.setScalar(R); let tick = 0;
    return add({ step(dt) {
      tick -= dt; const f = this.t > life - 0.6 ? (life - this.t) / 0.6 : 1;
      d.material.opacity = 0.3 * f * (0.85 + 0.15 * Math.sin(this.t * 6));
      if (tick <= 0) for (const j of players) {
        const st = j.st; if (!st.onGround || pd(j, x, z) >= R) continue;
        tick = 0.5;
        if (hit(5, j, x, z)) {
          puff(st.x, 0.3, st.z, 5, col, 2, 1);
          if (j.local) hint("charco", "ÁCIDO EN EL SUELO · NO LO PISES", "#b8ff6a");
        }
      }
      if (Math.random() < 0.12) puff(x + (Math.random() - 0.5) * R, 0.2, z + (Math.random() - 0.5) * R, 1, col, 0.5, 1.2);
      return this.t < life;
    }, end() { kill(d); } });
  }
  /* ---- telaraña: frena mucho mientras estés en el suelo; saltando sales ---- */
  function telarana(x, z, R) {
    const M = [mesh(G.disc, 0xd8d8e0, 0.18)];
    for (let i = 0; i < 8; i++) {
      const h = mesh(G.box, 0xffffff, 0.3, true);
      h.scale.set(R * 2, 0.02, 0.04);
      h.rotation.y = i * 0.3927;
      M.push(h);
    }
    for (const k of [0.4, 0.75, 1]) { const r = mesh(G.ring, 0xffffff, 0.4, true); r.scale.setScalar(R * k); M.push(r); }
    M[0].scale.setScalar(R); for (const m of M) m.position.set(x, Y + 0.02, z);
    return add({ step(dt) {
      for (const j of players) {
        const st = j.st; if (!st.onGround || pd(j, x, z) >= R) continue;
        const k = Math.max(0, 1 - 9 * dt);
        st.vx *= k;
        st.vz *= k;
        if (j.local) hint("web", "¡TELARAÑA! · SALTA PARA SOLTARTE", "#e8e8f0");
      }
      const f = Math.min(1, (6 - this.t) / 0.6); for (const m of M) m.material.opacity = (m === M[0] ? 0.18 : 0.28) * f;
      return this.t < 6;
    }, end() { for (const m of M) kill(m); } });
  }
  /* ---- abanico de proyectiles rectos (primero muestra las líneas) ---- */
  function fan(e, o = {}) {
    const n = o.n || 5, sp = o.spread || 1, col = o.col || 0xff7a1a, V = o.v || 15, wind = o.wind ?? 0.55, y = o.y || 1.05, st = objetivoSt(e);
    const a0 = Math.atan2(st.z - e.z, st.x - e.x), lines = [], bolts = []; let fired = false;
    for (let i = 0; i < n; i++) { const a = a0 + (n > 1 ? (i / (n - 1) - 0.5) * sp : 0), l = mesh(G.box, col, 0.2, true);
      l.scale.set(10, 0.02, 0.14);
      l.rotation.y = -a;
      l.position.set(e.x + Math.cos(a) * 6, Y, e.z + Math.sin(a) * 6);
      lines.push({ l, a });
      }
    hint("fan", "¡PROYECTILES! · SAL DE LAS LÍNEAS O SALTA", "#ffb06a");
    const A = add({ owner: e, step(dt) {
      if (!fired) {
        for (const q of lines) q.l.material.opacity = 0.15 + 0.45 * (this.t / wind);
        if (this.t < wind) return true;
        fired = true; if (!alive(e)) return false; tone(500, 200, 0.12, "square", 0.03);
        for (const q of lines) {
          kill(q.l);
          const b = ball(col, 0.22);
          setP(b, e.x, y, e.z);
          bolts.push({ b, x: e.x, z: e.z, vx: Math.cos(q.a) * V, vz: Math.sin(q.a) * V, ok: true });
        }
        lines.length = 0; return true;
      }
      let any = false;
      for (const q of bolts) { if (!q.ok) continue;
        q.x += q.vx * dt; q.z += q.vz * dt; setP(q.b, q.x, y, q.z);
        const gone = blocked(q.x, q.z) || this.t > wind + 2.4,
        hitP = !gone && players.find(j => pd(j, q.x, q.z) < 0.7 && Math.abs(j.st.y + 0.9 - y) < 0.85);
        if (hitP && hit(o.dmg || 10, hitP)) puff(q.x, y, q.z, 8, col, 3, 1);
        if (gone || hitP) { q.ok = false; for (const m of q.b) m.visible = false; continue; }
        any = true; }
      return any;
    }, end() { for (const q of lines) kill(q.l); for (const q of bolts) for (const m of q.b) kill(m); } });
    A.lock = () => !fired; return A;
  }
  /* ---- onda: pared baja que se expande; se esquiva saltando ---- */
  function onda(x, z, o = {}) {
    const col = o.col || 0xff4a3a, max = o.max || 13, V = o.v || 8, w = mesh(G.wall, col, 0.55,
    true), g = mesh(G.ring, col, 0.8, true);
    const y0 = o.y || 0; // y: sobre una azotea, solo a los que están ahí
    w.position.set(x, y0 + Y - 0.05, z); g.position.set(x, y0 + Y, z); const done = new Set(); // jugadores ya golpeados por esta onda
    hint("onda", "¡ONDA EXPANSIVA! · SÁLTALA (ESPACIO)", "#ff8a6a"); tone(90, 40, 0.35, "sawtooth", 0.05);
    return add({ step() {
      const r = 0.6 + V * this.t, f = 1 - r / max; w.scale.set(r, o.h || 0.6, r); g.scale.setScalar(r);
      w.material.opacity = 0.55 * f + 0.1; g.material.opacity = 0.8 * f + 0.1;
      for (const j of players) {
        const st = j.st; if (done.has(j) || Math.abs(pd(j, x, z) - r) >= 0.55 || !st.onGround || o.y !== undefined && Math.abs(st.y - y0) > 1.6 || !hit(o.dmg || 14, j, x, z, y0)) continue;
        done.add(j);
        const d = pd(j, x, z) || 1;
        st.vx += (st.x - x) / d * 7;
        st.vz += (st.z - z) / d * 7;
      }
      return r < max;
    }, end() { kill(w); kill(g); } });
  }
  /* ---- fila de púas que avanza hacia donde estabas ---- */
  function puas(e, o = {}) {
    const st = objetivoSt(e), n = o.n || 9, col = o.col || 0xe0d4b4, a = Math.atan2(st.z - e.z, st.x - e.x), P = [];
    for (let i = 0; i < n; i++) {
      const d = 2.2 + i * 1.6, x = e.x + Math.cos(a) * d, z = e.z + Math.sin(a) * d;
      if (blocked(x, z)) break;
      P.push({ x, z, t0: 0.3 + i * 0.1 });
    }
    hint("puas", "¡PÚAS! · SAL DE LA LÍNEA", "#ffe0b0");
    const A = add({ owner: e, step() {
      let any = false;
      for (const p of P) { const t = this.t - p.t0;
      if (t > 1.9) {
        if (p.sp) { kill(p.sp);
        kill(p.s2);
        p.sp = null;
        } continue;
      }
      any = true;
      if (t < 0) continue;
        if (!p.mk) p.mk = marker(p.x, p.z, 0.95, 0xff3a2a);
        if (p.mk.length) p.mk[1].material.opacity = 0.4 + 0.5 * Math.min(1, t / 0.5);
        if (t >= 0.5 && !p.sp) { p.sp = mesh(G.cone, col, 1);
        p.s2 = mesh(G.cone, 0x8a2a2a, 1);
        for (const m of [p.sp, p.s2]) m.position.set(p.x, 0, p.z);
        p.s2.position.x += 0.35;
        p.s2.rotation.z = -0.35;
          puff(p.x, 0.3, p.z, 6, 0x8a2a2a, 3, 2); kill(p.mk[0]); kill(p.mk[1]); p.mk = [];
          for (const j of players) if (pd(j, p.x, p.z) < 1.05 && j.st.y < 2) hit(o.dmg || 16, j, p.x, p.z); }
        if (p.sp) {
          const h = t < 0.6 ? (t - 0.5) / 0.1 : t < 1.3 ? 1 : Math.max(0, 1 - (t - 1.3) / 0.6);
          p.sp.scale.set(0.45, 2.3 * h, 0.45);
          p.s2.scale.set(0.3, 1.5 * h, 0.3);
        }
        }
      return any;
    }, end() { for (const p of P) { if (p.sp) { kill(p.sp); kill(p.s2); } if (p.mk) for (const m of p.mk) kill(m); } } });
    A.lock = () => A.t < 0.35; return A;
  }
  /* ---- lluvia: cosas que caen sobre círculos alrededor del jugador (uno justo encima) ---- */
  function lluvia(e, o = {}) {
    const st = objetivoSt(e), n = o.n || 6, R = o.r || 1.4, col = o.col || 0xff7a3a, items = [];
    for (let i = 0; i < n; i++) { const ang = simRnd() * 6.283, d = i === 0 ? 0 : 2 + simRnd() * (o.spread || 6);
      const x = st.x + Math.cos(ang) * d + (i === 0 ? st.vx * 0.5 : 0), z = st.z + Math.sin(ang) * d + (i === 0 ? st.vz * 0.5 : 0);
      if (!blocked(x, z)) items.push({ x, z, t0: i * (o.gap || 0.2) }); }
    hint("lluvia", "¡CAE ALGO DEL CIELO! · NO TE QUEDES EN LOS CÍRCULOS", "#ffc07a");
    const T = o.fall || 1.2;
    return add({ step() {
      let any = false;
      for (const it of items) { if (it.done) continue; any = true; const t = this.t - it.t0; if (t < 0) continue;
        if (!it.mk) {
          it.mk = marker(it.x, it.z, R, col);
          it.ob = o.obj ? [mesh(G.box, o.obj, 1)] : ball(col, 0.32);
          if (o.obj) it.ob[0].scale.set(0.9, 0.6, 1.3);
        }
        const k = Math.min(1, t / T); setP(it.ob, it.x, Y + 16 * (1 - k * k), it.z); if (o.obj) it.ob[0].rotation.set(t * 4, t * 3, 0);
        it.mk[1].scale.setScalar(R * (1.3 - 0.3 * k)); it.mk[0].material.opacity = 0.1 + 0.3 * k;
        if (k >= 1) { it.done = true;
        puff(it.x, 0.4, it.z, 12, col, 4, 2);
        for (const j of players) if (pd(j, it.x, it.z) < R && j.st.y < 1.5) hit(o.dmg || 14, j, it.x, it.z);
        if (o.onLand) o.onLand(it.x, it.z);
          for (const m of [...it.mk, ...it.ob]) kill(m); it.mk = it.ob = null; } }
      return any;
    }, end() { for (const it of items) if (it.mk) for (const m of [...it.mk, ...it.ob]) kill(m); } });
  }
  /* ---- rayo que barre: bajo (salta) o alto (deslízate por debajo) ---- */
  function rayo(e, o = {}) {
    const st = objetivoSt(e), high = !!o.alto, col = o.col || (high ? 0xff4af0 : 0x30e8ff), Lb = o.len || 17, T0 = o.wind || 0.85,
    T1 = o.dur || 1.5, sw = o.sweep || 2.6;
    const a0 = Math.atan2(st.z - e.z, st.x - e.x), dir = simRnd() < 0.5 ? 1 : -1, y = high ? 1.5 : 0.42;
    const beam = mesh(G.box, col, 0.3, true), halo = mesh(G.box, col, 0, true), stripe = mesh(G.box, col, 0.25, true);
    const done = new Set(), prev = new Map(); // por jugador: ya golpeado · ángulo anterior
    if (!o.mudo) hint(high ? "rayoA" : "rayoB", high ? "¡RAYO ALTO! · DESLÍZATE POR DEBAJO (C)" : "¡RAYO BAJO! · SÁLTALO (ESPACIO)",
    high ? "#ff8af8" : "#7ae8ff");
    const A = add({ owner: e, step() {
      if (!alive(e)) return false;
      const k = this.t < T0 ? 0 : Math.min(1, (this.t - T0) / T1), ang = a0 - dir * sw / 2 + dir * sw * k,
      c = Math.cos(ang), s = Math.sin(ang), on = this.t >= T0;
      this.ang = ang; this.alto = high; // hacia dónde mira quien lo lanza (jefe-sudario-anim.js)
      for (const m of [beam, halo, stripe]) { m.rotation.y = -ang; }
      beam.position.set(e.x + c * Lb / 2, y, e.z + s * Lb / 2);
      halo.position.copy(beam.position);
      stripe.position.set(beam.position.x, Y, beam.position.z);
      beam.scale.set(Lb, on ? 0.16 : 0.05, on ? 0.16 : 0.05);
      halo.scale.set(Lb, 0.7, 0.7);
      stripe.scale.set(Lb, 0.02, on ? 0.5 : 0.25);
      beam.material.opacity = on ? 0.95 : 0.25 + 0.2 * Math.sin(this.t * 30);
      halo.material.opacity = on ? 0.22 : 0;
      stripe.material.opacity = on ? 0.35 : 0.15;
      if (on) for (const j of players) { if (done.has(j)) continue;
        const st = j.st, d = pd(j, e.x, e.z), pa = Math.atan2(st.z - e.z, st.x - e.x), df = wrap(pa - ang);
        const cross = prev.has(j) && Math.sign(df) !== Math.sign(prev.get(j)) && Math.abs(df) < 1,
        near = Math.abs(df) < Math.atan2(0.45, Math.max(d, 0.5));
        if (d < Lb && (cross || near)) {
          const safe = high ? (st.sliding || st.slideT > 0) : !st.onGround;
          if (!safe && hit(o.dmg || 18, j, e.x, e.z)) done.add(j);
        }
        prev.set(j, df); }
      if (on && Math.random() < 0.5) puff(e.x + c * Lb * Math.random(), y, e.z + s * Lb * Math.random(), 1, col, 1, 0.5);
      return this.t < T0 + T1 + 0.1;
    }, end() { kill(beam); kill(halo); kill(stripe); } });
    A.lock = () => true; return A;
  }
  /* ---- orbes que te persiguen (giran lento: corre, gira en seco o usa el dash) ---- */
  function orbes(e, o = {}) {
    const n = o.n || 3, col = o.col || 0xff3a6a, V = o.v || 7, Q = [];
    for (let i = 0; i < n; i++) {
      const a = simRnd() * 6.283;
      Q.push({
        x: e.x, y: (e.h || 1.8) * 0.8, z: e.z, vx: Math.cos(a) * 4, vy: 5, vz: Math.sin(a) * 4,
        b: null, ok: true, t0: i * 0.3
      });
    }
    hint("orbes", "¡ORBES QUE TE SIGUEN! · CORRE Y GIRA EN SECO", "#ff8aa8"); tone(700, 300, 0.4, "triangle", 0.03);
    return add({ step(dt) {
      let any = false; const ob = e && players.includes(e.obj) ? e.obj : players[0], st = e && e.objSt || ob.st;
      for (const q of Q) { if (!q.ok) continue; any = true; if (this.t < q.t0) continue; if (!q.b) q.b = ball(col, 0.3);
        const tx = st.x - q.x, ty = st.y + 1 - q.y, tz = st.z - q.z, l = Math.hypot(tx, ty,
        tz) || 1, kk = Math.min(1, (this.t - q.t0 < 0.6 ? 0.5 : 1.7) * dt);
        q.vx += (tx / l * V - q.vx) * kk; q.vy += (ty / l * V - q.vy) * kk; q.vz += (tz / l * V - q.vz) * kk;
        q.x += q.vx * dt; q.y = Math.max(0.5, q.y + q.vy * dt); q.z += q.vz * dt; setP(q.b, q.x, q.y, q.z);
        q.b[1].scale.setScalar(0.66 + 0.12 * Math.sin(this.t * 12));
        if (Math.random() < 0.4) puff(q.x, q.y, q.z, 1, col, 0.3, 0.2);
        const boom = l < 0.8, gone = blocked(q.x, q.z) && q.y < 3 || this.t - q.t0 > 6.5;
        if (boom) hit(o.dmg || 14, ob);
        if (boom || gone) { q.ok = false; puff(q.x, q.y, q.z, 14, col, 4, 1); for (const m of q.b) kill(m); q.b = null; } }
      return any;
    }, end() { for (const q of Q) if (q.b) for (const m of q.b) kill(m); } });
  }
  /* ---- salto del jefe: cae donde estabas y suelta una onda ---- */
  function salto(e, o = {}) {
    const st = objetivoSt(e); let tx = st.x + st.vx * 0.3, tz = st.z + st.vz * 0.3; if (blocked(tx, tz)) { tx = st.x; tz = st.z; }
    const x0 = e.x, z0 = e.z, R = o.r || 3.2, Tw = 0.45, T = o.t || 1.0, H = o.h || 7, mk = marker(tx, tz, R, 0xff3a2a);
    hint("salto", "¡VA A SALTARTE ENCIMA! · SAL DEL CÍRCULO Y SALTA LA ONDA", "#ff8a6a");
    const A = add({ owner: e, step() {
      if (!alive(e)) return false;
      mk[1].material.opacity = 0.5 + 0.4 * Math.sin(this.t * 18); mk[0].material.opacity = 0.12 + 0.2 * Math.min(1, this.t / (Tw + T));
      if (this.t < Tw) return true;
      const k = Math.min(1, (this.t - Tw) / T);
      if (!enRed) { e.x = x0 + (tx - x0) * k; e.z = z0 + (tz - z0) * k; e.air = H * 4 * k * (1 - k);
      e.g.position.set(e.x, e.air, e.z); e.g.rotation.y = Math.atan2(x0 - tx, z0 - tz); } // en red, dónde va lo dice el servidor
      if (k < 1) return true;
      if (!enRed) e.air = 0; puff(tx, 0.5, tz, 30, 0x6a4a3a, 7, 3); tone(70, 30, 0.4, "sawtooth", 0.06); sacudir(0.5);
      for (const j of players) if (pd(j, tx, tz) < R && j.st.y < 1.2) hit(o.dmg || 22, j, tx, tz);
      onda(tx, tz, { max: 9, v: 9, dmg: 10, col: o.col || 0xff6a3a });
      return false;
    }, end() { kill(mk[0]); kill(mk[1]); if (e && !enRed) e.air = 0; } });
    A.lock = () => true; return A;
  }
  /* ---- succión: te arrastra hacia la boca y al final muerde ---- */
  function succion(e, o = {}) {
    const T = o.t || 2.4, col = o.col || 0xff3a5a, R = [];
    hint("succion", "¡TE ESTÁ TRAGANDO! · CORRE EN CONTRA O USA EL DASH", "#ff7a8a");
    const A = add({ owner: e, step(dt) {
      if (!alive(e)) return false;
      if (this.t < T) {
        for (const j of players) { const st = j.st, d = pd(j, e.x, e.z);
        if (d < 18 && d > 1.2) { const ux = (e.x - st.x) / d, uz = (e.z - st.z) / d, v = (o.f || 3.4) * dt,
        nx = st.x + ux * v, nz = st.z + uz * v;
          if (!pointInBox(nx, st.y + 0.9, nz, 0.35)) { st.x = nx; st.z = nz; } } }
        if (Math.floor(this.t / 0.35) !== Math.floor((this.t - dt) / 0.35)) {
          const r = mesh(G.ring, col, 0.6, true);
          r.position.set(e.x, Y, e.z);
          r.userData.t = 0;
          R.push(r);
        }
        for (let i = 0 ; i < 3; i++) {
          const a = Math.random() * 6.283, rr = 4 + Math.random() * 8;
          puff(e.x + Math.cos(a) * rr, 0.5 + Math.random() * 2, e.z + Math.sin(a) * rr, 1,
          0xffb0b0, 0.2, 0.1);
        }
      }
      for (const r of R) {
        r.userData.t += dt;
        const s = Math.max(0.3, 14 * (1 - r.userData.t / 1.1));
        r.scale.setScalar(s);
        r.material.opacity = 0.6 * Math.min(1, r.userData.t * 3) * (s > 0.3 ? 1 : 0);
      }
      if (this.t >= T && !A.bit) {
        A.bit = true;
        puff(e.x, 2, e.z, 30, 0xff2a3a, 6, 2);
        tone(120, 40, 0.3, "square", 0.06);
        for (const j of players) if (pd(j, e.x, e.z) < (o.r || 4.5)) hit(o.dmg || 26, j, e.x, e.z);
      }
      return this.t < T + 0.4;
    }, end() { for (const r of R) kill(r); } });
    A.lock = () => true; return A;
  }
  function later(t, fn) { return add({ step() { if (this.t < t) return true; fn(); return false; } }); }

  // se recorre una copia: si el jugador muere a mitad de un ataque, clear() vacía L dentro del ciclo (antes: "Cannot read properties of undefined (reading 't')")
  function update(dt) { for (const a of L.slice()) { if (!L.includes(a)) continue; a.t += dt; const vivo = a.step(dt);
    if (!vivo && L.includes(a)) { a.end && a.end(); L.splice(L.indexOf(a), 1); } } }
  function clear() { for (const a of L) a.end && a.end(); L.length = 0; }
  function busy(e) { for (const a of L) if (a.owner === e && a.lock && a.lock()) return true; return false; }
  return {
    lob, charco, fan, onda, puas, lluvia, rayo, orbes, salto, succion, later, update, clear,
    busy, _: { add, mesh, marker, kill, hit, pd, sacudir, G, Y }, lista: L, // "_": para ataques escritos en otro archivo (jefe-ariete.js)
    get count() { return L.length;
    }
  };
})();
