/* Metrorunners · mundo/metro-superficie.js — Entrada única del Metro colapsada en Av. Pajaritos × Av. 5 de Abril (44, -40) + escotilla oculta de sobrevivientes detrás del derrumbe (44, -52.4). */
"use strict";

const METRO_SUP = (function () {
  function buildSurface() {
    const g = new THREE.Group();
    const M = new Map();
    const mat = (col, rough, metal, em, op) => {
      const k = col + "|" + rough + "|" + metal + "|" + (em || 0) + "|" + (op || 1);
      if (M.has(k)) return M.get(k);
      const o = {
        color: col, roughness: rough == null ? 0.85 : rough, metalness: metal || 0,
        emissive: em ? col : 0, emissiveIntensity: em || 0
      };
      if (op != null && op < 1) { o.transparent = true; o.opacity = op; o.depthWrite = false; }
      const m = new THREE.MeshStandardMaterial(o);
      M.set(k, m);
      return m;
    };
    const mk = (geo, col, x, y, z, rx, ry, rz, rough, metal, em, op) => {
      const m = new THREE.Mesh(geo, mat(col, rough, metal, em, op));
      m.position.set(x, y, z);
      if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
    const slab3 = (x, y, z, w, h, d, col, rx, ry, rz, rough, metal) =>
      mk(new THREE.BoxGeometry(w, h, d), col, x, y, z, rx, ry, rz, rough == null ? 0.9 : rough, metal || 0);
    const rod = (x, y, z, r, len, col, rx, ry, rz, metal) =>
      mk(new THREE.CylinderGeometry(r, r, len, 8), col, x, y, z, rx, ry, rz, 0.72, metal == null ? 0.65 : metal);
    const rebarCluster = (x, y, z, count, spread, yaw) => {
      for (let i = 0; i < count; i++) {
        const a = (yaw || 0) + (i - count / 2) * 0.24;
        const ox = Math.cos(a) * ((i % 3) - 1) * spread;
        const oz = Math.sin(a) * ((i % 3) - 1) * spread;
        rod(x + ox, y + 0.1 + (i % 2) * 0.14, z + oz, 0.025, 1.05 + (i % 3) * 0.35, 0x5c3624,
          0.55 + (i % 3) * 0.18, a, -0.35 + (i % 2) * 0.55, 0.6);
      }
    };
    const shutterGate = (x, y, z, w, h, rx, ry, rz) => {
      const sg = new THREE.Group();
      sg.position.set(x, y, z);
      sg.rotation.set(rx || 0, ry || 0, rz || 0);
      const fm = mat(0x282e34, 0.72, 0.65);
      const sm = mat(0x3a4046, 0.76, 0.55);
      const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, 0.16), fm);
      top.position.set(0, h / 2, 0); sg.add(top);
      const bot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, 0.14), fm);
      bot.position.set(0, -h / 2, 0); sg.add(bot);
      for (const sx of [-w / 2, w / 2]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, h, 0.16), fm);
        p.position.set(sx, 0, 0); sg.add(p);
      }
      for (let yy = -h / 2 + 0.28; yy < h / 2 - 0.16; yy += 0.28) {
        const sl = new THREE.Mesh(new THREE.BoxGeometry(w - 0.22, 0.12, 0.05), sm);
        sl.position.set(0, yy, (Math.sin(yy * 5) * 0.03));
        sg.add(sl);
      }
      g.add(sg);
    };
    const brokenJersey = (x, z, yaw, tilt) => {
      slab3(x, 0.42, z, 2.35, 0.85, 0.58, 0x62666c, tilt || 0, yaw || 0, (tilt || 0) * 0.6, 0.94, 0.04);
      slab3(x, 0.82, z, 2.28, 0.14, 0.3, 0x9c8236, tilt || 0, yaw || 0, (tilt || 0) * 0.6, 0.88, 0.05);
    };
    const steamVent = (x, y, z, s) => {
      if (typeof SMOKE !== "undefined" && typeof nSmoke !== "undefined" && nSmoke < 42) {
        nSmoke++;
        const f = { x, y, z, s: s || 0.48, sp: [] };
        for (let i = 0; i < 5; i++) f.sp.push({ ph: i / 5, dx: (i - 2) * 0.18 });
        SMOKE.push(f);
      }
    };

    /* ---- A. Acceso único Metro Plaza de Maipú en esquina Pajaritos × 5 de Abril (44, -40): colapsado ---- */
    {
      const x = 44, z = -40;
      topq(x, 0.05, z, 7.4, 10.6, roofKey(0x040508));
      for (let s = 0; s < 7; s++) {
        box(x, 0.04, z + 4.2 - s * 1.15, 6.2, 0.16, 1.1, roofKey(0x363c46), roofKey(0x464e5a), false);
      }
      for (const sx of [-3.6, 3.6]) {
        box(x + sx, 0, z, 0.18, 1.1, 10.6, roofKey(0x5a626c), roofKey(0x707882), false);
        rod(x + sx, 1.9, z - 4.7, 0.12, 3.8, 0x262e38, 0, 0, sx < 0 ? 0.06 : -0.05, 0.72);
      }
      box(x, 0, z - 5.3, 7.4, 1.1, 0.18, roofKey(0x5a626c), roofKey(0x707882), false);
      slab3(x, 3.85, z - 2.4, 7.6, 0.22, 5.4, 0x283038, 0.08, 0, -0.05, 0.8, 0.45);
      slab3(x + 0.3, 2.05, z + 2.3, 7.4, 0.24, 5.4, 0x2e353d, 0.42, 0.06, -0.14, 0.85, 0.4);
      shutterGate(x - 0.15, 1.25, z + 4.3, 6.1, 2.4, -0.26, 0.08, 0.12);
      slab3(x - 1.3, 0.65, z + 2.6, 3.1, 0.42, 2.4, 0x565a60, 0.28, 0.35, -0.22);
      slab3(x + 1.5, 0.82, z + 1.8, 2.8, 0.48, 2.1, 0x4c5056, -0.24, -0.4, 0.26);
      rebarCluster(x - 0.4, 0.95, z + 2.7, 5, 0.5, 0.3);
      rebarCluster(x + 1.4, 1.05, z + 1.9, 4, 0.4, -0.6);
      slab3(x, 1.35, z + 4.95, 5.8, 0.22, 0.12, 0x5a3e28, 0, 0.04, 0.18, 0.92, 0);
      slab3(x, 1.25, z + 5.02, 5.6, 0.22, 0.12, 0x4e3522, 0, -0.04, -0.16, 0.92, 0);
      brokenJersey(x - 1.8, z + 6.2, 0.24, 0.12);
      brokenJersey(x + 1.9, z + 6.1, -0.32, 0.95);
      rubble(x, z + 3.4, 3.4, 10);
      addBox(x, 0, z, 7.8, 3.2, 11.4, "b");
      strip(x - 4.4, 0, z + 5.8, 0.34, 5.75, 0.34, 0x762026);
      box(x - 4.4, 5.14, z + 6.02, 4.94, 1.34, 0.08, "r|" + hx(0x1a2026), "r|" + hx(0x1a2026), false);
      tsign("METRO L5", "#cfd4d0", x - 4.4, 5.8, z + 6.09, "n", 4.8, 1.25, "matte");

      // Luz tenue de sodio y vapor escapando entre las losas partidas
      lightAt(0xc4823c, x - 1.8, 2.75, z + 2.8, 0.34);
      glowAt(0xd48e42, x - 1.8, 2.9, z + 2.8, 2.8, 2.1, 0.16);
      if (typeof blinker === "function") blinker(x - 1.8, 3.05, z + 3.1, 0xd89240, 2.7);
      steamVent(x + 1.2, 1.15, z + 1.5, 0.38);

      jersey(27, -28, 33, -28); jersey(54, -28, 62, -28);
      wire(26, -50, 26, -30); beam(30, 6, -50, -0.6, 0.9, 0.9, 0.22);
      strip(30, 0, -50, 0.3, 5.6, 0.3, 0x343840);
    }

    /* ---- B. ESCOTILLA DE SOBREVIVIENTES DETRÁS DEL DERRUMBE (44, -52.4) ---- */
    {
      const hx0 = 44, hz0 = -52.4;
      topq(hx0, 0.048, -53.2, 11.8, 9.2, roofKey(0x282c32));

      // Cable amarillo de energía rodeando el derrumbe por el flanco poniente como pista orgánica
      const pts = [
        new THREE.Vector3(36.6, 0.08, -32.2),
        new THREE.Vector3(36.1, 0.08, -39.5),
        new THREE.Vector3(36.6, 0.08, -47.0),
        new THREE.Vector3(39.4, 0.08, -51.4),
        new THREE.Vector3(41.8, 0.08, -53.2),
        new THREE.Vector3(42.7, 0.14, -54.4)
      ];
      const cableCurve = new THREE.CatmullRomCurve3(pts);
      mk(new THREE.TubeGeometry(cableCurve, 34, 0.055, 6, false), 0xd4a428, 0, 0, 0, 0, 0, 0, 0.72, 0.18);
      slab3(36.6, 0.65, -32.0, 0.55, 1.3, 0.42, 0x3b4248, 0, 0.12, 0.06, 0.78, 0.55);

      // Paravientos de zinc oxidado y sacos rodeando el patio de la escotilla (deja paso libre de 5.5 m tras el Metro)
      for (const [wx, wz, ww, wd, ry, col] of [
        [38.6, -54.2, 0.16, 6.0, 0.04, 0x464e54],
        [49.4, -54.2, 0.16, 6.0, -0.05, 0x4a4642],
        [44.0, -57.2, 10.8, 0.18, 0, 0x3f464c]
      ]) {
        slab3(wx, 1.15, wz, ww, 2.3, wd, col, 0, ry, 0, 0.82, 0.48);
        addBox(wx, 0, wz, Math.max(0.45, ww), 2.3, Math.max(0.45, wd), "b");
      }
      sandbags(38.9, -56.8, 38.9, -51.5, 2);
      sandbags(49.1, -56.8, 49.1, -51.5, 2);
      sandbags(39.4, -56.9, 48.6, -56.9, 2);

      // Cobertizo inclinado de zinc y lona verde oliva sobre la escotilla
      const hy = -54.6;
      for (const [px, pz, h] of [
        [41.4, hy + 1.4, 2.65], [46.6, hy + 1.4, 2.65],
        [41.4, hy - 1.7, 2.22], [46.6, hy - 1.7, 2.22]
      ]) {
        rod(px, h / 2, pz, 0.055, h, 0x4c5258, 0, 0, 0, 0.72);
      }
      slab3(hx0, 2.48, hy - 0.15, 5.5, 0.09, 3.45, 0x484f54, -0.13, 0, 0.02, 0.8, 0.5);
      slab3(hx0, 2.54, hy + 0.1, 5.1, 0.05, 2.9, 0x4c543c, -0.13, 0.02, 0, 0.94, 0.02);

      // Escotilla blindada abierta ("el hoyo") con escalera metálica asomando
      slab3(hx0, 0.14, hy, 2.55, 0.28, 2.55, 0x4a5056, 0, 0, 0, 0.92, 0.08);
      slab3(hx0, 0.31, hy, 2.15, 0.12, 2.15, 0x2a3138, 0, 0, 0, 0.65, 0.72);
      slab3(hx0, 0.36, hy, 1.75, 0.04, 1.75, 0x05070a, 0, 0, 0, 0.98, 0);
      for (let r = 0; r < 3; r++) {
        rod(hx0, 0.32 - r * 0.12, hy - 0.62 + r * 0.14, 0.026, 0.62, 0xc89a2c, 0, 0, Math.PI / 2, 0.55);
      }
      slab3(hx0, 1.18, hy - 1.38, 1.98, 0.11, 1.96, 0x3b444c, -1.12, 0, 0, 0.62, 0.74);
      slab3(hx0, 1.18, hy - 1.32, 1.72, 0.04, 1.7, 0x505a62, -1.12, 0, 0, 0.68, 0.65);
      rod(hx0 + 0.85, 0.92, hy - 0.95, 0.028, 1.25, 0x7c848a, -0.35, 0, 0, 0.72);
      addBox(hx0, 0, hy - 0.6, 2.4, 1.5, 1.4, "b");

      // Chimenea de escape del generador subterráneo con humo suave
      const cx = 47.9, cz = -55.8;
      slab3(cx, 0.45, cz, 0.95, 0.9, 0.95, 0x3b4148, 0, 0, 0, 0.88, 0.35);
      rod(cx, 2.35, cz, 0.16, 3.3, 0x5c646a, 0, 0, 0, 0.72);
      mk(new THREE.ConeGeometry(0.36, 0.24, 10), 0x485056, cx, 4.12, cz, 0, 0, 0, 0.75, 0.65);
      steamVent(cx, 4.25, cz, 0.58);
      addBox(cx, 0, cz, 1.0, 2.8, 1.0, "b");

      // Cajas de provisiones, bidones de agua y farol cálido bajo el cobertizo
      slab3(40.1, 0.42, -55.4, 1.05, 0.84, 0.85, 0x5e4630, 0, 0.14, 0, 0.9, 0.05);
      slab3(40.2, 1.05, -55.4, 0.75, 0.42, 0.65, 0x4e3c2c, 0, -0.22, 0, 0.9, 0.05);
      for (const [jx, jz, jc] of [[47.2, -53.4, 0x2c6892], [47.8, -53.7, 0x2a5c84], [47.4, -54.3, 0x988868]]) {
        slab3(jx, 0.3, jz, 0.36, 0.58, 0.28, jc, 0, 0.3, 0, 0.55, 0.1);
      }
      rod(hx0, 2.32, hy + 1.0, 0.02, 0.34, 0x22262a, 0, 0, 0, 0.7);
      mk(new THREE.SphereGeometry(0.12, 10, 8), 0xffbe66, hx0, 2.12, hy + 1.0, 0, 0, 0, 0.3, 0.1, 1.2);
      lightAt(0xe8a454, hx0, 2.15, hy + 1.1, 0.55);
      glowAt(0xe8a454, hx0, 2.12, hy + 1.0, 2.8, 2.2, 0.22);

      // Placa discreta PM-01 en el interior del paraviento poniente
      box(38.76, 1.48, -52.6, 0.08, 0.62, 1.85, "r|" + hx(0x22262a), "r|" + hx(0x22262a), false);
      tsign("PM-01", "#d8c89c", 38.84, 1.79, -52.6, "e", 1.75, 0.55, "matte");

      USE.push({
        x: hx0, z: hz0, y: 0, r: 3.4, txt: "ESCOTILLA · BAJAR AL REFUGIO", sinRed: true, // el servidor aún no tiene las colisiones del refugio
        fn: () => typeof escenas !== "undefined" && escenas
          ? escenas.go("metro-pm01", { zone: "base" })
          : toast("REFUGIO PM-01", "#d8b474")
      });
    }

    scene.add(g);
  }

  return { buildSurface };
})();
