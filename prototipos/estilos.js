// Comparación de estilos de personaje. Un solo diseño (primitivas por articulación) construido de tres formas:
//   vox = vóxel de alta resolución (3 cm) · low = low-poly facetado · suave = formas suaves redondeadas.
// Uso: metro-vision.html?estilo=todos (fila comparativa)  ·  ?estilo=vox|low|suave (toma con cámara tipo WoW)
(function () {
  const EST = Q.get("estilo"); if (!EST) return;
  const VS = 0.03, RB = [0.4, 0.4], BX = [0.15, 0.15], ELL = [1, 1], CY = [0.2, 1], CAP = [0.65, 1];
  const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

  /* ---------- diseño ---------- */
  function base(o) {
    const P = [], add = (j, c, s, e, col, x = {}) => P.push(Object.assign({ j, c, s, e, col }, x));
    add("torso", [0, 0.06, 0], [0.165, 0.09, 0.11], RB, o.pants);
    add("torso", [0, 0.24, 0], [0.17, 0.13, 0.115], RB, o.jacket);
    add("torso", [0, 0.43, 0.005], [0.235, 0.145, 0.135], RB, o.jacket);
    add("torso", [0, 0.57, 0], [0.13, 0.05, 0.1], RB, o.collar || o.jacket);
    add("torso", [0, 0.62, 0], [0.055, 0.05, 0.055], CY, o.skin);
    add("torso", [0, 0.08, 0], [0.176, 0.035, 0.12], RB, o.belt || 0x1b1d24);
    add("torso", [0, 0.08, 0.118], [0.035, 0.025, 0.012], BX, o.trim2, { em: 2.6 });
    add("torso", [0, 0.33, 0.13], [0.012, 0.2, 0.012], BX, o.trim2, { em: 2.4, paint: 1 });
    add("head", [0, 0.16, 0.005], [0.125, 0.145, 0.13], [0.7, 0.8], o.skin);
    add("head", [0, 0.13, 0.13], [0.018, 0.028, 0.02], RB, o.skin);
    for (const s of [-1, 1]) add("head", [s * 0.125, 0.15, 0], [0.02, 0.035, 0.03], RB, o.skin);
    if (!o.noEyes) for (const s of [-1, 1]) {
      add("head", [s * 0.048, 0.175, 0.128], [0.026, 0.016, 0.012], BX, 0xf2f2f2, { paint: 1 });
      add("head", [s * 0.044, 0.175, 0.134], [0.012, 0.016, 0.01], BX, o.eye || 0x1a2a3a, { paint: 1 });
      add("head", [s * 0.05, 0.205, 0.127], [0.03, 0.009, 0.012], BX, o.brow || 0x2a1a12, { paint: 1 });
    }
    if (!o.noMouth) add("head", [0, 0.09, 0.124], [0.03, 0.008, 0.012], BX, 0x7a3a34, { paint: 1 });
    for (const S of ["L", "R"]) {
      add("sh" + S, [0, 0, 0], [0.105, 0.088, 0.1], ELL, o.jacket);
      add("sh" + S, [0, -0.15, 0], [0.08, 0.14, 0.085], CAP, o.jacket);
      add("sh" + S, [0, -0.05, 0], [0.086, 0.014, 0.091], CY, o.trim, { em: 2.2, paint: 1 });
      add("el" + S, [0, -0.13, 0], [0.075, 0.13, 0.08], CAP, o.jacket);
      add("el" + S, [0, -0.2, 0], [0.081, 0.014, 0.086], CY, o.trim2, { em: 2.4, paint: 1 });
      add("el" + S, [0, -0.3, 0.01], [0.078, 0.082, 0.072], RB, o.glove);
      add("hip" + S, [0, -0.22, 0], [0.102, 0.23, 0.106], CAP, o.pants);
      add("knee" + S, [0, -0.2, 0], [0.09, 0.21, 0.094], CAP, o.pants);
      add("knee" + S, [0, -0.42, 0.04], [0.108, 0.088, 0.158], RB, o.boots);
      add("knee" + S, [0, -0.485, 0.04], [0.113, 0.016, 0.163], BX, o.trim, { em: 2.0, paint: 1 });
    }
    return { P, add };
  }
  // base de zombi: el mismo esqueleto de los personajes, sin neón, con ojos hundidos que brillan, heridas y sangre
  function zbase(o) {
    const r = base(Object.assign({ trim: 0x2a2a2a, trim2: 0x30302a, boots: 0x1e1c1a, glove: o.skin, collar: o.jacket, noEyes: true, noMouth: true }, o)), { P, add } = r;
    for (const p of P) if (p.em) { delete p.em; p.col = 0x2a2a28; }
    for (const s of [-1, 1]) { add("head", [s * 0.048, 0.172, 0.118], [0.036, 0.028, 0.024], RB, 0x1a0c0c, { paint: 1 }); add("head", [s * 0.046, 0.172, 0.131], [0.012, 0.01, 0.008], BX, o.eye, { em: 4, paint: 1 }); }
    if (!o.noJaw) { add("head", [0, 0.085, 0.123], [0.055, 0.022, 0.015], BX, 0x2a0808, { paint: 1 }); add("head", [0, 0.098, 0.13], [0.045, 0.006, 0.008], BX, 0xd8d0b0, { paint: 1 }); }
    for (const [j, c, sz] of [["head", [0.07, 0.24, 0.1], 0.03], ["head", [-0.1, 0.1, 0.09], 0.025], ["torso", [0.12, 0.22, 0.13], 0.06], ["torso", [-0.1, 0.5, 0.13], 0.045], ["hipL", [0.05, -0.3, 0.09], 0.05]])
      add(j, c, [sz, sz * 0.8, 0.012], RB, 0x4a1010, { paint: 1 }); // sangre seca
    add("torso", [0.04, 0.0, 0.12], [0.12, 0.03, 0.012], BX, 0x1a1414, { paint: 1 }); // camisa rasgada abajo
    return r;
  }
  function tear(add, list, skin) { for (const [x, y] of list) add("torso", [x, y, 0.13], [0.05, 0.035, 0.014], RB, skin, { paint: 1 }); }
  function zPose(r, k) { // brazos estirados hacia adelante, torso inclinado, cabeza ladeada
    r.arms[0].sh.rotation.set(-1.25 - k * 0.2, 0, 0.12); r.arms[1].sh.rotation.set(-1.0 + k * 0.3, 0, -0.18); r.arms[0].el.rotation.x = -0.25; r.arms[1].el.rotation.x = -0.4;
    r.torso.rotation.set(0.22 + k * 0.1, k * 0.2, 0.05); r.head.rotation.set(0.15, -k * 0.3, 0.3 - k * 0.5);
    r.legs[0].hip.rotation.set(-0.25, 0, 0.05); r.legs[1].hip.rotation.set(0.2, 0, -0.05); r.legs[0].knee.rotation.x = 0.3; r.legs[1].knee.rotation.x = 0.1;
  }
  const NEONS = [0xff3fae, 0x22e8ff, 0xb6ff3a, 0xffb02e];
  const DESIGN = {
    vet() {
      const { P, add } = base({ skin: 0xc89a78, jacket: 0x2a5cc4, pants: 0x22448a, trim: 0xff3fae, trim2: 0x22e8ff, boots: 0x1e1e26, glove: 0x15151a, collar: 0xe8eef2, noEyes: true });
      add("head", [0, 0.27, -0.005], [0.14, 0.075, 0.145], RB, 0x5b3fd0); add("head", [0, 0.17, -0.075], [0.135, 0.12, 0.075], RB, 0x5b3fd0);
      add("head", [0.02, 0.33, 0], [0.1, 0.04, 0.1], ELL, 0x6c4fe0); add("head", [-0.04, 0.25, 0.11], [0.08, 0.03, 0.03], RB, 0x6c4fe0);
      add("head", [0, 0.185, 0.112], [0.145, 0.042, 0.035], RB, 0x0b2a33); add("head", [0, 0.185, 0.146], [0.12, 0.02, 0.006], BX, 0x22e8ff, { em: 3, paint: 1 });
      add("head", [-0.135, 0.18, 0.01], [0.025, 0.045, 0.045], RB, 0x22e8ff, { em: 2.6 });
      add("torso", [0, 0.5, 0], [0.222, 0.014, 0.136], RB, 0xff3fae, { em: 2.2, paint: 1 });
      add("torso", [0.1, 0.45, 0.135], [0.05, 0.035, 0.01], BX, 0xeef2f4, { paint: 1 }); add("torso", [0.13, 0.45, 0.14], [0.015, 0.03, 0.008], BX, 0xff3a3a, { em: 2, paint: 1 });
      add("torso", [-0.2, 0.06, 0.05], [0.05, 0.065, 0.07], RB, 0x2a2c34); add("torso", [0, 0.3, 0.135], [0.02, 0.24, 0.01], BX, 0x2a2c34, { paint: 1, r: [0, 0, 0.75] });
      add("handR", [0, -0.02, 0.06], [0.03, 0.1, 0.025], RB, 0x7a8a9a, { metal: 1 }); add("handR", [0, 0.03, 0.087], [0.02, 0.03, 0.004], BX, 0x22e8ff, { em: 3 });
      return P;
    },
    med() {
      const { P, add } = base({ skin: 0x9a6a4a, jacket: 0xdfe4e6, pants: 0x1f8f86, trim: 0x4dff9a, trim2: 0x4dff9a, boots: 0x2a2e30, glove: 0xd8e8e8, collar: 0x1f8f86, eye: 0x1a0e08, brow: 0x1a0e08, noMouth: true });
      add("head", [0, 0.26, -0.01], [0.135, 0.07, 0.14], RB, 0x1a1210); add("head", [0, 0.16, -0.08], [0.13, 0.13, 0.07], RB, 0x1a1210); add("head", [0, 0.28, -0.15], [0.06, 0.06, 0.06], ELL, 0x1a1210);
      add("head", [0, 0.09, 0.1], [0.085, 0.055, 0.055], RB, 0x2a3034);
      for (const s of [-1, 1]) { add("head", [s * 0.085, 0.075, 0.12], [0.04, 0.035, 0.04], CY, 0x3a4044, { r: [Math.PI / 2, 0, 0] }); add("head", [s * 0.085, 0.075, 0.157], [0.028, 0.028, 0.006], BX, 0x4dff9a, { em: 2.4, paint: 1 }); }
      add("head", [0, 0.245, 0], [0.136, 0.018, 0.141], RB, 0x2a3034); add("head", [0, 0.25, 0.128], [0.09, 0.025, 0.014], RB, 0x4dff9a, { em: 1.8 });
      add("torso", [0, -0.1, 0], [0.19, 0.16, 0.125], RB, 0xdfe4e6);
      add("torso", [0, 0.38, -0.19], [0.15, 0.18, 0.075], RB, 0xe8eaec);
      add("torso", [0, 0.4, -0.27], [0.05, 0.016, 0.008], BX, 0x4dff9a, { em: 3 }); add("torso", [0, 0.4, -0.27], [0.016, 0.05, 0.008], BX, 0x4dff9a, { em: 3 });
      add("shL", [0, -0.13, 0], [0.088, 0.025, 0.093], CY, 0x4dff9a, { em: 2.2, paint: 1 });
      add("handR", [0, -0.1, 0.02], [0.12, 0.08, 0.05], RB, 0xe8eaec); add("handR", [0, -0.1, 0.072], [0.035, 0.012, 0.006], BX, 0x4dff9a, { em: 3 }); add("handR", [0, -0.1, 0.072], [0.012, 0.035, 0.006], BX, 0x4dff9a, { em: 3 });
      return P;
    },
    ing() {
      const { P, add } = base({ skin: 0xd8a888, jacket: 0xd8801c, pants: 0x9a6420, trim: 0xe8fff8, trim2: 0xffd040, boots: 0x3a2a1a, glove: 0x3a3a2a, collar: 0x5a4020, belt: 0x3a2a1a, brow: 0x5a3a22, noMouth: true });
      add("head", [0, 0.27, 0.01], [0.15, 0.08, 0.16], [0.5, 0.6], 0xf2c218, { rough: 0.35 }); add("head", [0, 0.225, 0.03], [0.17, 0.014, 0.19], RB, 0xf2c218, { rough: 0.35 });
      add("head", [0, 0.27, 0.165], [0.035, 0.02, 0.035], CY, 0xffffff, { em: 5, r: [Math.PI / 2, 0, 0] });
      add("head", [0, 0.07, 0.09], [0.115, 0.07, 0.06], RB, 0x5a3a22); add("head", [0, 0.11, 0.133], [0.05, 0.012, 0.01], BX, 0x5a3a22, { paint: 1 });
      add("torso", [0, 0.36, 0], [0.222, 0.016, 0.136], RB, 0xe8fff8, { em: 1.6, paint: 1 });
      for (const S of ["L", "R"]) add("knee" + S, [0, -0.12, 0], [0.096, 0.016, 0.1], CY, 0xe8fff8, { em: 1.6, paint: 1 });
      add("torso", [0, 0.36, -0.19], [0.15, 0.17, 0.08], RB, 0x3a3e3a); add("torso", [0.11, 0.75, -0.22], [0.008, 0.25, 0.008], CY, 0x9aa0a4, { metal: 1 }); add("torso", [0.11, 1.0, -0.22], [0.02, 0.02, 0.02], ELL, 0xff2a2a, { em: 4 });
      [[-0.15, 0x5a5e62], [-0.06, 0xb8a24a], [0.12, 0x8a2a2a]].forEach(([x, c]) => add("torso", [x, 0.03, 0.12], [0.035, 0.05, 0.03], RB, c));
      add("handR", [0, -0.12, 0.04], [0.022, 0.2, 0.018], RB, 0xa8b0b4, { metal: 1 }); add("handR", [0, -0.33, 0.04], [0.06, 0.035, 0.02], RB, 0xa8b0b4, { metal: 1 });
      return P;
    },
    art() {
      const { P, add } = base({ skin: 0xe8c0a0, jacket: 0x1c1c26, pants: 0x2a3550, trim: 0xb6ff3a, trim2: 0xff3fae, boots: 0x2a1a2a, glove: 0x1a1a1a, collar: 0x29d6c2, eye: 0x3a1a4a, noMouth: true });
      add("head", [0, 0.27, -0.01], [0.14, 0.085, 0.145], [0.6, 0.8], 0xd63ad0); add("head", [0, 0.225, 0], [0.145, 0.025, 0.15], RB, 0xa82aa0); add("head", [0, 0.36, -0.02], [0.04, 0.04, 0.04], ELL, 0xd63ad0);
      add("head", [0.09, 0.15, 0.08], [0.04, 0.08, 0.04], RB, 0x22e8ff);
      for (const s of [-1, 1]) { add("head", [s * 0.135, 0.17, 0], [0.03, 0.06, 0.06], [0.6, 1], 0x1a1a1a); add("head", [s * 0.166, 0.17, 0], [0.045, 0.006, 0.045], CY, 0x22e8ff, { em: 3, r: [0, 0, Math.PI / 2] }); }
      add("head", [0, 0.08, 0.035], [0.135, 0.06, 0.115], RB, 0x29d6c2); add("head", [0, 0.04, 0.13], [0.05, 0.04, 0.02], BX, 0x29d6c2, { r: [0, 0, Math.PI / 4] });
      add("torso", [0, -0.15, 0], [0.2, 0.2, 0.13], RB, 0x1c1c26); add("torso", [0.07, 0.15, 0.133], [0.012, 0.4, 0.01], BX, 0xff3fae, { em: 2.2, paint: 1 });
      for (let i = 0; i < 9; i++) add("torso", [-0.17 + R() * 0.3, -0.25 + R() * 0.65, 0.128], [0.018 + R() * 0.012, 0.014 + R() * 0.01, 0.01], ELL, NEONS[i % 4], { paint: 1 });
      add("torso", [0, 0.38, -0.18], [0.12, 0.13, 0.06], RB, 0x3a2a4a);
      for (const s of [-1, 1]) add("torso", [s * 0.17, 0.02, 0.07], [0.025, 0.05, 0.025], CY, s > 0 ? 0xff3fae : 0x22e8ff);
      add("handR", [0, -0.06, 0.05], [0.035, 0.08, 0.035], CY, 0xb6ff3a, { metal: 1 }); add("handR", [0, 0.03, 0.05], [0.02, 0.015, 0.02], CY, 0x111111);
      return P;
    },
    dog() {
      const P = [], add = (c, s, e, col, x = {}) => P.push(Object.assign({ j: "root", c, s, e, col }, x));
      add([0, 0.42, 0], [0.12, 0.12, 0.27], RB, 0xb08050); add([0, 0.47, -0.05], [0.115, 0.07, 0.17], RB, 0x5a4028);
      add([0, 0.6, 0.33], [0.11, 0.11, 0.12], [0.7, 0.8], 0xb08050); add([0, 0.56, 0.46], [0.06, 0.05, 0.065], RB, 0xd8b080); add([0, 0.585, 0.52], [0.022, 0.016, 0.012], RB, 0x111111);
      for (const s of [-1, 1]) { add([s * 0.07, 0.73, 0.3], [0.03, 0.065, 0.02], RB, 0x5a4028); add([s * 0.05, 0.63, 0.44], [0.018, 0.016, 0.01], BX, s < 0 ? 0x22e8ff : 0x111111, s < 0 ? { em: 4, paint: 1 } : { paint: 1 }); }
      add([0, 0.53, 0.22], [0.09, 0.025, 0.09], CY, 0x22e8ff, { em: 2.4 });
      for (const [x, z] of [[-0.07, 0.18], [0.07, 0.18], [-0.07, -0.18], [0.07, -0.18]]) add([x, 0.16, z], [0.035, 0.16, 0.035], CAP, 0xb08050);
      add([0, 0.56, -0.33], [0.025, 0.1, 0.025], CAP, 0x5a4028, { r: [-0.8, 0, 0] });
      add([0, 0.55, -0.02], [0.07, 0.03, 0.1], RB, 0x5a6670, { metal: 1 }); add([0.05, 0.585, -0.02], [0.015, 0.012, 0.015], BX, 0x4dff9a, { em: 4 });
      return P;
    },
    npc(i) {
      const jk = [0x5a4a3a, 0x3a4a5a, 0x6a3a2a, 0x3a5a4a][i % 4], { P, add } = base({ skin: [0xc89a78, 0x9a6a4a, 0xe0b090][i % 3], jacket: jk, pants: 0x2a2a2a, trim: 0x2a2a2a, trim2: 0x3a3a3a, boots: 0x1a1a1a, glove: 0x2a2a2a });
      add("head", [0, 0.26, -0.01], [0.135, 0.07, 0.14], RB, [0x2a1a10, 0x5a5a5a, 0x1a1a1a][i % 3]); return P;
    },
    rat() {
      const P = [], add = (c, s, e, col, x = {}) => P.push(Object.assign({ j: "root", c, s, e, col }, x));
      add([0, 0.22, 0], [0.16, 0.13, 0.27], [0.8, 0.9], 0x5a4e48); add([0, 0.33, -0.04], [0.1, 0.04, 0.15], RB, 0x4a5258, { metal: 1 });
      for (let i = 0; i < 3; i++) add([0, 0.37, -0.12 + i * 0.08], [0.015, 0.012, 0.015], BX, 0xff2a2a, { em: 3 });
      add([0, 0.22, 0.3], [0.1, 0.09, 0.12], [0.8, 0.9], 0x6a5a52); add([0, 0.19, 0.42], [0.045, 0.04, 0.05], RB, 0xc89090); add([0, 0.16, 0.455], [0.02, 0.014, 0.01], BX, 0xf2f2e8, { paint: 1 });
      for (const s of [-1, 1]) { add([s * 0.05, 0.26, 0.38], [0.02, 0.02, 0.015], BX, 0xff2a2a, { em: 4 }); add([s * 0.07, 0.32, 0.26], [0.045, 0.05, 0.015], RB, 0xc88080); }
      add([0, 0.18, -0.45], [0.025, 0.2, 0.025], CAP, 0xc89090, { r: [-1.25, 0, 0] });
      for (const [x, z] of [[-0.1, 0.15], [0.1, 0.15], [-0.1, -0.15], [0.1, -0.15]]) add([x, 0.06, z], [0.035, 0.06, 0.035], CAP, 0x4a3e38);
      return P;
    },
    drone() {
      const P = [], add = (c, s, e, col, x = {}) => P.push(Object.assign({ j: "root", c, s, e, col }, x));
      add([0, 0, 0], [0.22, 0.07, 0.22], RB, 0x2a2e34, { metal: 1 }); add([0, 0.06, 0], [0.12, 0.06, 0.12], ELL, 0x3a4048, { metal: 1 }); add([0, -0.01, 0.22], [0.06, 0.03, 0.015], RB, 0xff2a2a, { em: 4 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { add([sx * 0.17, 0, sz * 0.17], [0.13, 0.02, 0.025], RB, 0x2a2e34, { r: [0, sx * sz > 0 ? -Math.PI / 4 : Math.PI / 4, 0] }); add([sx * 0.29, 0.04, sz * 0.29], [0.13, 0.01, 0.13], CY, 0x5ae8ff, { em: 1.1 }); }
      add([0, -0.12, 0], [0.02, 0.06, 0.02], CAP, 0x9aa0a4, { metal: 1 }); add([0, -0.08, -0.1], [0.08, 0.04, 0.06], RB, 0x8a6a2a);
      return P;
    },
    turret() {
      const P = [], add = (c, s, e, col, x = {}) => P.push(Object.assign({ j: "root", c, s, e, col }, x));
      for (let i = 0; i < 3; i++) { const a = i * 2.094; add([Math.sin(a) * 0.14, 0.16, Math.cos(a) * 0.14], [0.025, 0.19, 0.025], CAP, 0x3a3e42, { r: [Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4], metal: 1 }); }
      add([0, 0.36, 0], [0.12, 0.05, 0.12], CY, 0x3a3e42, { metal: 1 }); add([0, 0.5, 0], [0.15, 0.11, 0.17], RB, 0xd8801c); add([0, 0.5, 0.17], [0.16, 0.02, 0.01], BX, 0xe8fff8, { em: 1.6, paint: 1 });
      add([0, 0.52, 0.27], [0.035, 0.15, 0.035], CY, 0x5a5e62, { r: [Math.PI / 2, 0, 0], metal: 1 }); add([0, 0.52, 0.43], [0.03, 0.012, 0.03], CY, 0xffb02e, { em: 4, r: [Math.PI / 2, 0, 0] });
      add([0, 0.63, 0.1], [0.05, 0.02, 0.02], BX, 0xffb02e, { em: 3 }); add([0.1, 0.7, -0.05], [0.006, 0.12, 0.006], CY, 0x9aa0a4);
      return P;
    },
    /* ---------- zombis (prototipo de enemigos para Plaza de Maipú) ---------- */
    zWalker() { // Caminante: oficinista con camisa rota y corbata
      const { P, add } = zbase({ skin: 0x5f6a50, jacket: 0x4a4c52, pants: 0x23262e, eye: 0xff5a2a });
      add("torso", [0, 0.36, 0.137], [0.022, 0.17, 0.01], BX, 0x4a1418, { paint: 1 });
      tear(add, [[0.1, 0.3], [-0.12, 0.42], [0.05, 0.18]], 0x5f6a50);
      add("elL", [0, -0.2, 0.06], [0.04, 0.06, 0.03], RB, 0xd8d0b8, { paint: 1 }); // hueso del antebrazo
      for (let i = P.length - 1; i >= 0; i--) if (P[i].j === "elR") P.splice(i, 1); // le falta el antebrazo derecho
      add("elR", [0, -0.06, 0], [0.05, 0.07, 0.05], RB, 0x5a1414); add("elR", [0, -0.1, 0], [0.022, 0.08, 0.022], CAP, 0xd8d0b8);
      return P;
    },
    zRunner() { // Corredor: flaco, polerón con capucha, ojos amarillos
      const { P, add } = zbase({ skin: 0x6a6a52, jacket: 0x5a3a1e, pants: 0x3a3a40, eye: 0xffd21a });
      add("head", [0, 0.2, -0.07], [0.15, 0.15, 0.12], RB, 0x4e3218); // capucha
      add("torso", [0, 0.3, 0.135], [0.12, 0.06, 0.01], BX, 0x5a3418, { paint: 1 }); // bolsillo
      tear(add, [[-0.08, 0.25], [0.13, 0.4]], 0x6a6a52);
      return P;
    },
    zBrute() { // Bruto: obrero enorme con chaleco reflectante y casco roto
      const { P, add } = zbase({ skin: 0x55604a, jacket: 0x4a4e58, pants: 0x2a3040, eye: 0xff3a1a });
      add("torso", [0, 0.45, 0], [0.3, 0.2, 0.18], RB, 0x55604a); // pecho hinchado
      add("torso", [0, 0.4, 0.005], [0.305, 0.16, 0.182], RB, 0x6e6418); // chaleco
      for (const y of [0.32, 0.46]) add("torso", [0, y, 0.18], [0.3, 0.015, 0.01], BX, 0x8a8a70, { paint: 1 });
      for (const S of ["L", "R"]) { add("sh" + S, [0, -0.05, 0], [0.15, 0.13, 0.14], ELL, 0x55604a); add("el" + S, [0, -0.15, 0], [0.11, 0.16, 0.11], CAP, 0x55604a); add("el" + S, [0, -0.33, 0.02], [0.12, 0.1, 0.1], RB, 0x4a543e); }
      add("head", [0.02, 0.27, 0], [0.15, 0.06, 0.15], ELL, 0xc8a020); add("head", [0.08, 0.31, 0.05], [0.05, 0.03, 0.05], BX, 0x2a1a10, { paint: 1 }); // casco partido
      return P;
    },
    zSpitter() { // Escupidor: garganta hinchada con ácido verde que brilla
      const { P, add } = zbase({ skin: 0x5a6a44, jacket: 0x3a4a3a, pants: 0x2a2a30, eye: 0x9aff3a, noJaw: true });
      add("torso", [0, 0.66, 0.06], [0.15, 0.13, 0.14], ELL, 0x6a7a38); // saco del cuello
      for (const [x, y] of [[0.08, 0.7], [-0.07, 0.64], [0.02, 0.58], [-0.1, 0.72]]) add("torso", [x, y, 0.18], [0.025, 0.025, 0.02], RB, 0x9aff3a, { em: 2.8, paint: 1 });
      add("head", [0, 0.06, 0.09], [0.07, 0.06, 0.06], RB, 0x1a0c08); // mandíbula colgando
      add("head", [0, 0.04, 0.14], [0.05, 0.03, 0.02], BX, 0x9aff3a, { em: 3.2, paint: 1 });
      add("head", [0.01, -0.06, 0.13], [0.012, 0.08, 0.012], CAP, 0x9aff3a, { em: 3 }); // baba ácida
      return P;
    },
    zBloater() { // Hinchado: barriga enorme llena de pústulas; explota al morir
      const { P, add } = zbase({ skin: 0x6a7656, jacket: 0x5a5048, pants: 0x30302a, eye: 0xd8ff40 });
      add("torso", [0, 0.22, 0.1], [0.3, 0.3, 0.29], ELL, 0x6f7a58);
      const pu = [[0.12, 0.3, 0.33], [-0.15, 0.18, 0.3], [0.02, 0.08, 0.37], [-0.05, 0.36, 0.33], [0.2, 0.12, 0.25], [-0.22, 0.3, 0.2], [0.1, -0.02, 0.3]];
      for (const [x, y, z] of pu) { add("torso", [x, y, z], [0.035, 0.035, 0.035], ELL, 0xd8ff40, { em: 2.6 }); add("torso", [x, y, z - 0.005], [0.05, 0.05, 0.04], ELL, 0x4e5a30); }
      add("torso", [0, 0.48, 0.05], [0.25, 0.12, 0.17], RB, 0x5a5048); // camiseta que ya no cierra
      return P;
    },
    zScreamer() { // Gritón: cabeza echada atrás, boca abierta enorme, costillas expuestas
      const { P, add } = zbase({ skin: 0x707064, jacket: 0x2a2a30, pants: 0x2a2a30, eye: 0xff2a5a, noJaw: true });
      add("head", [0, 0.04, 0.06], [0.09, 0.1, 0.07], RB, 0x707064); // mandíbula alargada
      add("head", [0, 0.07, 0.12], [0.06, 0.08, 0.02], BX, 0x1a0408, { paint: 1 }); add("head", [0, 0.07, 0.125], [0.035, 0.05, 0.015], BX, 0xff2a3a, { em: 2.4, paint: 1 });
      for (const y of [0.14, 0.0]) add("head", [0, y, 0.13], [0.055, 0.008, 0.01], BX, 0xe0d8c0, { paint: 1 });
      for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) add("torso", [sx * 0.08, 0.3 + i * 0.06, 0.14], [0.07, 0.012, 0.01], BX, 0xe0d8c0, { paint: 1 });
      add("torso", [0, 0.38, 0.13], [0.16, 0.14, 0.012], BX, 0x3a0a0e, { paint: 1 });
      return P;
    },
    boss() { // Jefe "La Amalgama": varios cuerpos fundidos con restos de un vagón del metro
      const F = 0x4a2426, G = 0x474d40, B = 0xc8bfa4, P = [], add = (j, c, s, e, col, x = {}) => P.push(Object.assign({ j, c, s, e, col }, x));
      add("torso", [0, 0.35, -0.04], [0.42, 0.4, 0.3], ELL, F); add("torso", [0.05, 0.5, -0.1], [0.36, 0.3, 0.28], ELL, G); add("torso", [-0.12, 0.15, 0.02], [0.3, 0.22, 0.26], ELL, G);
      add("torso", [0, 0.68, -0.15], [0.3, 0.18, 0.22], ELL, F); // joroba
      add("torso", [0, 0.2, 0.27], [0.17, 0.11, 0.04], RB, 0x1a0404, { paint: 1 }); add("torso", [0, 0.2, 0.29], [0.1, 0.05, 0.02], RB, 0xff2a1a, { em: 3, paint: 1 });
      for (let i = -3; i <= 3; i++) { add("torso", [i * 0.045, 0.29, 0.27], [0.014, 0.03, 0.012], BX, B, { paint: 1 }); add("torso", [i * 0.045 + 0.02, 0.11, 0.27], [0.014, 0.03, 0.012], BX, B, { paint: 1 }); }
      for (const s of [-1, 1]) add("torso", [s * 0.07 - 0.12, 0.5, 0.29], [0.02, 0.014, 0.01], BX, 0xff5a1a, { em: 4, paint: 1 });
      add("torso", [-0.12, 0.44, 0.285], [0.04, 0.012, 0.01], BX, 0x1a0404, { paint: 1 });
      add("torso", [0.3, 0.72, 0.06], [0.12, 0.13, 0.12], [0.7, 0.8], G, { r: [0, 0, -0.5] });
      for (const s of [-1, 1]) add("torso", [0.3 + s * 0.04, 0.74, 0.175], [0.014, 0.012, 0.01], BX, 0xff5a1a, { em: 4, paint: 1 });
      add("torso", [0.3, 0.66, 0.17], [0.05, 0.02, 0.01], BX, 0x1a0404, { paint: 1 });
      for (let i = 0; i < 6; i++) add("torso", [0.04 * (i % 2 ? 1 : -1), 0.2 + i * 0.1, -0.3 - (i > 2 ? 0.04 : 0)], [0.025, 0.1, 0.025], CAP, B, { r: [-0.7, 0, (i % 2 ? 0.3 : -0.3)] });
      add("torso", [-0.22, 0.42, -0.28], [0.18, 0.26, 0.015], BX, 0x5a6470, { metal: 1, r: [0.25, 0.5, 0.1] });
      add("torso", [-0.22, 0.32, -0.27], [0.18, 0.025, 0.02], BX, 0xffa020, { em: 1.6, r: [0.25, 0.5, 0.1] });
      for (const [x, y, z] of [[0.25, 0.3, 0.22], [-0.3, 0.45, 0.12], [0.33, 0.5, -0.05], [-0.2, 0.05, 0.22], [0.15, 0.62, 0.15]]) add("torso", [x, y, z], [0.03, 0.03, 0.03], ELL, 0xff7a1a, { em: 2.6 });
      for (const [y, a] of [[0.3, 0.9], [0.15, 0.5]]) { add("torso", [0.38, y, 0.08], [0.035, 0.17, 0.035], CAP, G, { r: [1.1, 0, -a] }); add("torso", [0.52, y - 0.05, 0.22], [0.04, 0.03, 0.04], RB, 0x5a6448); }
      add("head", [0, 0.12, 0.04], [0.12, 0.13, 0.13], [0.7, 0.8], G); add("head", [0, 0.06, 0.15], [0.07, 0.05, 0.03], RB, 0x1a0404);
      for (const s of [-1, 1]) add("head", [s * 0.045, 0.15, 0.16], [0.016, 0.014, 0.01], BX, 0xff3a1a, { em: 4, paint: 1 });
      add("shR", [0, -0.05, 0], [0.24, 0.22, 0.22], ELL, F); add("shR", [0, -0.2, 0], [0.18, 0.24, 0.18], CAP, G);
      add("elR", [0, -0.2, 0], [0.17, 0.3, 0.17], CAP, F); add("elR", [0, -0.42, 0], [0.24, 0.2, 0.22], RB, G);
      for (const [x, z] of [[0.15, 0.1], [-0.12, 0.14], [0, -0.18], [0.18, -0.08]]) add("elR", [x, -0.48, z], [0.025, 0.11, 0.025], CAP, B, { r: [z * 4, 0, -x * 4] });
      add("shL", [0, -0.05, 0], [0.12, 0.11, 0.11], ELL, G); add("shL", [0, -0.2, 0], [0.07, 0.2, 0.07], CAP, G);
      add("elL", [0, -0.22, 0], [0.06, 0.26, 0.06], CAP, G); for (const x of [-0.04, 0, 0.04]) add("elL", [x, -0.55, 0.03], [0.012, 0.08, 0.012], CAP, B);
      for (const S of ["L", "R"]) { add("hip" + S, [0, -0.22, 0], [0.16, 0.25, 0.16], CAP, F); add("knee" + S, [0, -0.2, 0], [0.13, 0.23, 0.13], CAP, G); add("knee" + S, [0, -0.43, 0.05], [0.15, 0.07, 0.2], RB, 0x4a4438); }
      // más deformidad: tumores, racimo de ojos y dientes grandes
      for (const [x, y, z, r] of [[-0.3, 0.7, 0.05, 0.16], [0.18, 0.05, 0.2, 0.13], [-0.35, 0.2, -0.1, 0.15], [0.12, 0.85, -0.2, 0.12]]) add("torso", [x, y, z], [r, r * 0.9, r], ELL, F);
      for (const [x, y] of [[-0.06, 0.22], [0.05, 0.24], [0.08, 0.17], [-0.08, 0.15], [0, 0.27]]) add("head", [x, y, 0.15], [0.014, 0.012, 0.01], BX, 0xff3a1a, { em: 4, paint: 1 });
      for (let i = -2; i <= 2; i++) add("head", [i * 0.028, 0.035, 0.17], [0.011, 0.03, 0.012], CAP, B);
      return P;
    },
  };

  /* ---------- construcción ---------- */
  const JOINTS = { root: [null, 0, 0, 0], torso: ["root", 0, 0.95, 0], head: ["torso", 0, 0.62, 0], shL: ["torso", 0.3, 0.52, 0], shR: ["torso", -0.3, 0.52, 0], elL: ["shL", 0, -0.29, 0], elR: ["shR", 0, -0.29, 0],
    handL: ["elL", 0, -0.33, 0], handR: ["elR", 0, -0.33, 0], hipL: ["root", 0.115, 0.95, 0], hipR: ["root", -0.115, 0.95, 0], kneeL: ["hipL", 0, -0.45, 0], kneeR: ["hipR", 0, -0.45, 0] };
  function superGeo(s, e, ws, hs) {
    const g = new THREE.SphereGeometry(1, ws, hs), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = Math.max(-1, Math.min(1, p.getY(i))), eta = Math.asin(y), om = Math.atan2(p.getZ(i), p.getX(i)), ce = sp(Math.cos(eta), e[0]);
      p.setXYZ(i, s[0] * ce * sp(Math.cos(om), e[1]), s[1] * sp(Math.sin(eta), e[0]), s[2] * ce * sp(Math.sin(om), e[1])); }
    g.computeVertexNormals(); return g;
  }
  function inside(pr, x, y, z, g) {
    x -= pr.c[0]; y -= pr.c[1]; z -= pr.c[2];
    if (pr.inv) { const v = new THREE.Vector3(x, y, z).applyMatrix4(pr.inv); x = v.x; y = v.y; z = v.z; }
    const a = Math.abs(x / (pr.s[0] + g)), b = Math.abs(y / (pr.s[1] + g)), c = Math.abs(z / (pr.s[2] + g));
    const e1 = pr.e[0], e2 = pr.e[1];
    return Math.pow(Math.pow(a, 2 / e2) + Math.pow(c, 2 / e2), e2 / e1) + Math.pow(b, 2 / e1) <= 1;
  }
  const voxTex = ctex(8, 8, (x) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const f = (i === 0 || j === 0 || i === 7 || j === 7) ? 205 : 255; x.fillStyle = `rgb(${f},${f},${f})`; x.fillRect(i, j, 1, 1); } }, { near: true });
  const MATS = {};
  function smoothMat(pr, flat) {
    const k = [pr.col, pr.em || 0, pr.metal || 0, pr.rough || 0, flat].join("|"); if (MATS[k]) return MATS[k];
    if (pr.em) return MATS[k] = neon(pr.col, pr.em);
    return MATS[k] = new THREE.MeshStandardMaterial({ color: L(pr.col), roughness: pr.rough || (pr.metal ? 0.3 : flat ? 0.8 : 0.55), metalness: pr.metal ? 0.8 : 0, flatShading: !!flat });
  }
  function build(P, style) {
    const G = {}; for (const n in JOINTS) { const [par, x, y, z] = JOINTS[n]; const g = new THREE.Group(); g.position.set(x, y, z); G[n] = g; (par ? G[par] : null)?.add(g); }
    G.head.scale.setScalar(1.13);
    for (const pr of P) if (pr.r) { pr.inv = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...pr.r)).invert(); }
    if (style !== "vox") {
      for (const pr of P) { const m = new THREE.Mesh(style === "low" ? superGeo(pr.s, pr.e, 6, 4) : superGeo(pr.s, pr.e, 40, 28), smoothMat(pr, style === "low"));
        m.position.set(...pr.c); if (pr.r) m.rotation.set(...pr.r); m.castShadow = !pr.em; m.receiveShadow = true; G[pr.j].add(m); }
    } else {
      const byJ = {}; for (const pr of P) (byJ[pr.j] = byJ[pr.j] || []).push(pr);
      for (const j in byJ) {
        const S = byJ[j].filter(p => !p.paint), Pn = byJ[j].filter(p => p.paint); if (!S.length) continue;
        let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
        for (const p of S) { const r = p.r ? Math.max(...p.s) : 0; for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], p.c[a] - (r || p.s[a])); mx[a] = Math.max(mx[a], p.c[a] + (r || p.s[a])); } }
        const o = mn.map(v => Math.floor(v / VS) * VS), n = mx.map((v, a) => Math.ceil((v - o[a]) / VS) + 1), N = n[0] * n[1] * n[2], id = new Int16Array(N).fill(-1);
        const I = (i, k, l) => (i * n[1] + k) * n[2] + l;
        for (let i = 0; i < n[0]; i++) for (let k = 0; k < n[1]; k++) for (let l = 0; l < n[2]; l++) {
          const x = o[0] + (i + 0.5) * VS, y = o[1] + (k + 0.5) * VS, z = o[2] + (l + 0.5) * VS;
          for (let q = S.length - 1; q >= 0; q--) if (inside(S[q], x, y, z, 0)) { id[I(i, k, l)] = q; break; }
        }
        const cells = [];
        for (let i = 0; i < n[0]; i++) for (let k = 0; k < n[1]; k++) for (let l = 0; l < n[2]; l++) { const q = id[I(i, k, l)]; if (q < 0) continue;
          const nb = (a, b, c) => a < 0 || b < 0 || c < 0 || a >= n[0] || b >= n[1] || c >= n[2] || id[I(a, b, c)] < 0;
          if (!(nb(i - 1, k, l) || nb(i + 1, k, l) || nb(i, k - 1, l) || nb(i, k + 1, l) || nb(i, k, l - 1) || nb(i, k, l + 1))) continue;
          const x = o[0] + (i + 0.5) * VS, y = o[1] + (k + 0.5) * VS, z = o[2] + (l + 0.5) * VS; let pr = S[q];
          for (let t = Pn.length - 1; t >= 0; t--) if (inside(Pn[t], x, y, z, VS * 0.55)) { pr = Pn[t]; break; }
          cells.push([x, y, z, pr]); }
        const lit = cells.filter(c => !c[3].em), emi = cells.filter(c => c[3].em), d = new THREE.Object3D(), col = new THREE.Color();
        for (const [list, mat] of [[lit, new THREE.MeshStandardMaterial({ map: voxTex, roughness: 0.75 })], [emi, neon(0xffffff, 1)]]) {
          if (!list.length) continue; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(VS, VS, VS), mat, list.length);
          list.forEach(([x, y, z, pr], i) => { d.position.set(x, y, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); col.copy(L(pr.col));
            if (pr.em) col.multiplyScalar(pr.em); else col.multiplyScalar(1 + (R() - 0.5) * 0.14); im.setColorAt(i, col); });
          im.castShadow = mat.type !== "MeshBasicMaterial"; im.receiveShadow = true; G[j].add(im);
        }
      }
    }
    return { g: G.root, legs: [{ hip: G.hipL, knee: G.kneeL }, { hip: G.hipR, knee: G.kneeR }], arms: [{ sh: G.shL, el: G.elL }, { sh: G.shR, el: G.elR }], torso: G.torso, head: G.head, hands: [G.handL, G.handR] };
  }
  function idle(r, v = 0) {
    r.legs[0].hip.rotation.set(-0.08 - v * 0.1, 0, 0.04); r.legs[1].hip.rotation.set(0.1, 0, -0.04); r.legs[0].knee.rotation.x = 0.1; r.legs[1].knee.rotation.x = 0.06;
    r.arms[0].sh.rotation.set(0.05, 0, 0.1); r.arms[1].sh.rotation.set(-0.15, 0, -0.1); r.arms[0].el.rotation.x = -0.2; r.arms[1].el.rotation.x = -0.45;
    r.torso.rotation.y = v * 0.1; r.head.rotation.y = -v * 0.15;
  }
  function place(r, x, z, look) { r.g.position.set(x, 0, z); r.g.rotation.y = typeof look === "number" ? look : Math.atan2(look[0] - x, look[1] - z); scene.add(r.g); return r; }
  function lamp(r) { const s = new THREE.SpotLight(L(0xfff2d8), 2.5, 12, 0.4, 0.6, 1.3); s.position.set(0, 0.27, 0.2); const t = new THREE.Object3D(); t.position.set(0, -0.8, 3); r.head.add(t); s.target = t; r.head.add(s); }
  const ORDER = ["vet", "med", "ing", "art"];

  if (EST === "todos") {
    // fila comparativa: tres grupos de 4, mismo diseño, misma luz
    const STY = [["vox", "A · VÓXEL HD", "#22e8ff"], ["low", "B · LOW-POLY", "#ffb02e"], ["suave", "C · SUAVE", "#ff3fae"]];
    STY.forEach(([st, name, c], gi) => {
      const zc = (gi - 1) * 3.05;
      ORDER.forEach((k, i) => { const r = build(DESIGN[k](), st); idle(r, (i % 2) * 0.6 - 0.3); place(r, -10, zc - 1.08 + i * 0.72, -Math.PI / 2); if (k === "ing") lamp(r); });
      neonSign(name, c, 2.2, 0.5, -10.2, 2.35, zc, -Math.PI / 2, { k: 2.6 });
      const sp = new THREE.SpotLight(L(0xfff0e0), 1.2, 10, 0.5, 0.6, 1.2); sp.position.set(-13, 4, zc); sp.target.position.set(-10, 1, zc); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); scene.add(sp); scene.add(sp.target);
    });
    camera.position.set(-16.2, 1.45, 0); camera.lookAt(-10, 1.1, 0); camera.fov = 46; camera.updateProjectionMatrix();
  } else if (EST === "zombis") {
    const Z = [["zWalker", "CAMINANTE", 1, 0.0], ["zRunner", "CORREDOR", 0.95, 0.8], ["zBrute", "BRUTO", 1.3, -0.3], ["zSpitter", "ESCUPIDOR", 1, 0.5], ["zBloater", "HINCHADO", 1.1, -0.6], ["zScreamer", "GRITÓN", 1, 0.3]];
    Z.forEach(([k, name, sc, v], i) => { const zc = -3.5 + i * 1.4, r = build(DESIGN[k](), "vox"); zPose(r, v);
      if (k === "zScreamer") { r.head.rotation.set(-0.6, 0, 0.1); r.arms[0].sh.rotation.set(0.2, 0, 0.6); r.arms[1].sh.rotation.set(0.2, 0, -0.6); }
      if (k === "zRunner") { r.torso.rotation.x = 0.5; r.arms[0].sh.rotation.set(0.6, 0, 0.2); r.arms[1].sh.rotation.set(-0.9, 0, -0.2); }
      r.g.scale.setScalar(sc); place(r, -10, zc, -Math.PI / 2);
      neonSign(name, "#ff5a3a", 1.1, 0.27, -10.3, 2.55, zc, -Math.PI / 2, { k: 2.2 }); });
    const sp = new THREE.SpotLight(L(0xffe8d8), 0.9, 14, 0.6, 0.6, 1.2); sp.position.set(-14, 4.5, 0); sp.target.position.set(-10, 1, 0); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); scene.add(sp); scene.add(sp.target);
    camera.position.set(-17.5, 1.6, 0); camera.lookAt(-10, 1.15, 0); camera.fov = 50; camera.updateProjectionMatrix();
  } else if (EST === "jefe") {
    const b = build(DESIGN.boss(), "vox"); b.g.scale.setScalar(3.3); zPose(b, 0.2); b.torso.rotation.set(0.55, 0.2, 0.1); b.head.rotation.set(0.5, 0.2, 0.4);
    b.arms[1].sh.rotation.set(-0.35, 0, -0.45); b.arms[1].el.rotation.x = -0.2; b.arms[0].sh.rotation.set(-1.6, 0.3, 0.35); b.arms[0].el.rotation.x = -0.5;
    place(b, -8.2, 0.6, -Math.PI / 2 - 0.3);
    const v = build(DESIGN.vet(), "vox"); idle(v, 0.3); place(v, -12.6, -2.1, [-8.2, 0.6]);
    const dg = build(DESIGN.dog(), "vox"); place(dg, -12.2, -1.3, [-8.2, 0.6]);
    for (const [x, y, z, c, k] of [[-11, 0.4, 1.5, 0xff2a10, 2.4], [-5, 7, -2, 0x9ab8ff, 1.3], [-6, 3, 3.5, 0xff6a1a, 1.2]]) { const s = new THREE.SpotLight(L(c), k, 18, 0.8, 0.7, 1.1); s.position.set(x, y, z); s.target.position.set(-8.2, 2.6, 0.6); s.castShadow = true; scene.add(s); scene.add(s.target); }
    camera.position.set(-17.8, 1.1, -3.2); camera.lookAt(-8.6, 3.0, 0.2); camera.fov = 54; camera.updateProjectionMatrix();
  } else if (EST === "juego") {
    juego();
  } else {
    // toma de juego: tú (vet, de espaldas) y tu grupo reunido; cámara de tercera persona detrás y arriba
    const st = EST, me = [-12.6, -0.9], look = [-11.6, -0.5];
    const vet = build(DESIGN.vet(), st); idle(vet, 0.2); place(vet, me[0], me[1], Math.PI / 2 + 0.15);
    const med = build(DESIGN.med(), st); idle(med, -0.4); place(med, -10.3, -2.0, look); med.arms[1].sh.rotation.set(-1.0, 0, -0.2); med.arms[1].el.rotation.x = -0.7;
    const art = build(DESIGN.art(), st); idle(art, 0.5); place(art, -9.8, 0.25, look);
    const ing = build(DESIGN.ing(), st); idle(ing, -0.2); place(ing, -10.7, 1.55, look); lamp(ing);
    const dog = build(DESIGN.dog(), st); place(dog, -11.7, -0.05, [-13, 0.5]);
    [[5.8, 2.2, Math.PI], [13.5, 2.3, Math.PI], [-0.4, -3.0, -0.8], [-2, -1.0, 2.6]].forEach(([x, z, ry], i) => { const r = build(DESIGN.npc(i), st); idle(r, (i % 2) - 0.5); place(r, x, z, ry); });
    camera.position.set(-16.6, 2.75, -0.2); camera.lookAt(-10.2, 1.15, 0.1); camera.fov = 55; camera.updateProjectionMatrix();
  }
  /* ---------- toma animada: las 4 vocaciones en combate (GIF) ---------- */
  function juego() {
    const T = 6, HUD = document.getElementById("hud"), VW = innerWidth, VH = innerHeight;
    const ph = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), ez = s => s * s * (3 - 2 * s), V = (x, y, z) => new THREE.Vector3(x, y, z);
    const P0 = { vet: [-9.3, -0.35], med: [-10.7, -1.75], ing: [-10.5, 1.55], art: [-8.6, 1.35] };
    const C = {}; for (const k of ORDER) { C[k] = place(build(DESIGN[k](), "vox"), P0[k][0], P0[k][1], Math.PI / 2); } lamp(C.ing);
    const dog = place(build(DESIGN.dog(), "vox"), -9.0, -1.1, Math.PI / 2);
    const RS = [[-3.6, -1.1], [-3.1, 0.35], [-3.9, 1.5]], RAT = RS.map(([x, z]) => { const r = place(build(DESIGN.rat(), "vox"), x, z, -Math.PI / 2); r.g.scale.setScalar(1.35); return r; });
    const drone = place(build(DESIGN.drone(), "vox"), -4, 0.6, -Math.PI / 2); drone.g.scale.setScalar(1.4);
    const tur = place(build(DESIGN.turret(), "vox"), -9.7, 2.6, Math.PI / 2);
    // efectos
    const ADD = THREE.AdditiveBlending;
    const spr = (col, s) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: L(col), blending: ADD, transparent: true, depthWrite: false })); m.scale.setScalar(s); m.visible = false; scene.add(m); return m; };
    const beam = (col) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: L(col).multiplyScalar(2.2), blending: ADD, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; };
    const setBeam = (m, a, b, r, op = 0.8) => { const d = b.clone().sub(a), len = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(r, len, r); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.material.opacity = op; m.visible = true; };
    const lt = (col) => { const l = new THREE.PointLight(L(col), 0, 7, 1.6); scene.add(l); return l; };
    const dart = spr(0x22e8ff, 0.35), dartTrail = beam(0x22e8ff), dartL = lt(0x22e8ff);
    const healBeam = beam(0x4dff9a), healCore = beam(0xeafff2), healL = lt(0x4dff9a);
    const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 6, 40), new THREE.MeshBasicMaterial({ color: L(0x4dff9a).multiplyScalar(2.5), blending: ADD, transparent: true, depthWrite: false })); m.rotation.x = Math.PI / 2; m.visible = false; scene.add(m); return m; });
    const bolts = [0, 1].map(() => spr(0xffb02e, 0.3)), boltL = lt(0xffb02e), laser = beam(0xff2a2a), laserL = lt(0xff2a2a);
    const spray = Array.from({ length: 28 }, (_, i) => spr(i % 3 ? 0xff3fae : 0x22e8ff, 0.3)), sprayL = lt(0xff3fae);
    const sparks = Array.from({ length: 8 }, () => spr(0xffd27a, 0.08));
    const glyph = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: ctex(512, 512, (c, w) => {
      c.translate(w / 2, w / 2); c.strokeStyle = "#ff3fae"; c.shadowColor = "#ff3fae"; c.shadowBlur = 18; c.lineWidth = 10; c.beginPath(); c.arc(0, 0, 230, 0, 7); c.stroke(); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 190, 0, 7); c.stroke();
      for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.fillStyle = i % 2 ? "#22e8ff" : "#ff3fae"; c.fillRect(-6, -228, 12, 34); c.restore(); }
      c.lineWidth = 14; c.strokeStyle = "#ff3fae"; c.beginPath(); c.moveTo(-110, 60); c.quadraticCurveTo(-40, -150, 10, 40); c.quadraticCurveTo(60, -120, 120, 70); c.stroke(); c.strokeStyle = "#22e8ff"; c.lineWidth = 8; c.beginPath(); c.moveTo(-90, 100); c.lineTo(110, 100); c.stroke();
    }), color: new THREE.Color(2.2, 2.2, 2.2), blending: ADD, transparent: true, depthWrite: false }));
    glyph.rotation.x = -Math.PI / 2; glyph.position.set(-3.7, 0.03, 0.3); glyph.visible = false; scene.add(glyph); const glyphL = lt(0xff3fae);
    const BURST = [0, 1, 2, 3, 4].map(() => spr(0xffffff, 1));
    // eventos de combate (texto flotante y destellos)
    const EV = [
      { t: 1.0, on: "rat0", tx: "SEDADO", col: "#22e8ff", b: 0x22e8ff }, { t: 1.75, on: "rat1", tx: "-24", col: "#ffb02e", b: 0xffb02e, s: "MORDISCO" },
      { t: 1.55, on: "drone", tx: "-31", col: "#ffb02e", b: 0xffb02e }, { t: 2.15, on: "rat1", tx: "CONFUNDIDAS", col: "#ff3fae", b: 0xff3fae },
      { t: 2.55, on: "vet", tx: "+18", col: "#4dff9a" }, { t: 2.55, on: "drone", tx: "-29", col: "#ffb02e", b: 0xffb02e }, { t: 3.0, on: "ing", tx: "-9", col: "#ff4a3a", b: 0xff2a2a },
      { t: 3.25, on: "vet", tx: "+18", col: "#4dff9a" }, { t: 3.55, on: "drone", tx: "-33 CRÍTICO", col: "#ffe27a", b: 0xffb02e }, { t: 3.95, on: "vet", tx: "+21", col: "#4dff9a" },
      { t: 4.0, on: "rat2", tx: "-27", col: "#22e8ff", b: 0x22e8ff }, { t: 5.15, on: "drone", tx: "MARCADO", col: "#ff3fae", b: 0xff3fae },
    ];
    const ENEMY = { rat0: ["RATA MUTANTE", 0.9], rat1: ["RATA MUTANTE", 0.9], rat2: ["RATA MUTANTE", 0.9], drone: ["DRON SAQUEADOR", 1.2] };
    // HUD
    HUD.innerHTML = `<style>.fl{position:absolute;transform:translate(-50%,-50%);font-weight:800;font-size:22px;text-shadow:0 0 8px #000,0 0 3px #000;white-space:nowrap;letter-spacing:.05em}.fl small{font-size:11px;display:block;text-align:center;opacity:.85}
      .tag.e{color:#ff6a5a}.tag.e .hp i{background:#ff4a3a}#cast{position:absolute;left:50%;bottom:116px;transform:translateX(-50%);width:300px;padding:5px 8px;font-size:11px;letter-spacing:.2em}
      #cast .bar{height:8px}.sk .cdv{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.62)}</style>
      <div id="party"></div><div id="loc" class="panel"><div class="t"><span class="b">5</span>ANDÉN NORTE · INCURSIÓN</div><div class="s">4 JUGADORES · EN COMBATE</div></div>
      <div id="tags"></div><div id="cast" class="panel" style="display:none"></div><div id="bot"></div>
      <div id="sub" class="panel" style="max-width:360px;font-size:12px"><div class="w">CHAT DE GRUPO</div><span style="color:#4dff9a">[ALBA]</span> te curo, aguanta · <span style="color:#ffb02e">[BRUNO]</span> torreta arriba · <span style="color:#ff3fae">[NEÓN]</span> las marco 🎨</div>`;
    const party = document.getElementById("party"), tags = document.getElementById("tags"), cast = document.getElementById("cast"), bot = document.getElementById("bot");
    for (const S of PJ) { const d = document.createElement("div"); d.className = "pc panel"; d.innerHTML = `<span></span><div style="flex:1"><div class="n" style="color:${S.col}">${S.nombre}</div><div class="r">LVL ${S.lvl} · ${S.prof}</div><div class="bar"><i class="h" style="background:#4dff7a"></i></div><div class="bar"><i class="m" style="background:#3aa0ff"></i></div></div>`; d.replaceChild(portrait(S), d.firstChild); d.dataset.k = S.key; party.appendChild(d); }
    const SK = [["1", "💉", "DARDO", [0.6, 3.4], 2.4], ["2", "⚡", "PULSO", [], 1], ["3", "🐕", "PERRO", [1.0], 4.5], ["4", "🔗", "VÍNCULO", [], 1], ["Q", "🔦", "LINTERNA", [], 1], ["E", "✋", "REVISAR", [], 1]];
    bot.innerHTML = SK.map(s => `<div class="sk panel"><span class="k">${s[0]}</span><div class="i">${s[1]}</div><div class="l">${s[2]}</div><div class="cdv"></div></div>`).join("");
    const wp = new THREE.Vector3(), scr = (v) => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * VW, (1 - p.y) / 2 * VH, p.z < 1]; };
    const handW = (r, i = 1) => { r.hands[i].getWorldPosition(wp); return wp.clone(); };
    const anchor = { vet: () => C.vet.g.position.clone().add(V(0, 1.3, 0)), ing: () => C.ing.g.position.clone().add(V(0, 1.3, 0)), drone: () => drone.g.position.clone(), rat0: () => RAT[0].g.position.clone().add(V(0, 0.45, 0)), rat1: () => RAT[1].g.position.clone().add(V(0, 0.45, 0)), rat2: () => RAT[2].g.position.clone().add(V(0, 0.45, 0)) };

    window.__tick = function (tt) {
      const t = ((tt % T) + T) % T, w = 2 * Math.PI * t / T;
      // jugadores: postura de combate con respiración y pequeño desplazamiento
      for (const k of ORDER) { const r = C[k]; idle(r, 0); r.torso.position.y = 0.95 + Math.sin(t * 5 + k.length) * 0.012; r.g.position.y = 0; }
      C.vet.g.position.z = P0.vet[1] + Math.sin(w) * 0.25; C.art.g.position.z = P0.art[1] - Math.sin(w) * 0.2;
      for (const k of ["vet", "art"]) { const s = Math.cos(w) * 0.5; C[k].legs[0].hip.rotation.z = 0.04 + s * 0.12; C[k].legs[1].hip.rotation.z = -0.04 + s * 0.12; }
      // VET: dardos a las 0,6 s y 3,4 s
      let dv = null;
      for (const [t0, tgt] of [[0.4, "rat0"], [3.4, "rat2"]]) {
        const a = ph(t, t0, t0 + 0.2), b = ph(t, t0 + 0.2, t0 + 0.35), c = ph(t, t0 + 0.35, t0 + 0.8);
        if (t >= t0 && t < t0 + 0.8) { C.vet.arms[1].sh.rotation.x = 0.7 * ez(a) - 2.6 * ez(b) + 1.9 * ez(c); C.vet.arms[1].el.rotation.x = -0.9 + 0.8 * ez(b); C.vet.torso.rotation.y = -0.3 * a + 0.5 * b - 0.2 * c; }
        if (t >= t0 + 0.3 && t < t0 + 0.6) dv = [t0, tgt, ph(t, t0 + 0.3, t0 + 0.6)];
      }
      // perro: corre a la rata 2, muerde y vuelve
      const go = ez(ph(t, 1.0, 1.55)), back = ez(ph(t, 2.4, 3.1)), dHome = V(-9.0, 0, -1.1), dT = RAT[1].g.position.clone().add(V(-0.75, 0, 0));
      const dp = dHome.clone().lerp(dT, go).lerp(dHome, back); dp.y = (t > 1.0 && t < 1.55) || (t > 2.4 && t < 3.1) ? Math.abs(Math.sin(t * 18)) * 0.12 : 0;
      dog.g.position.copy(dp); dog.g.rotation.y = t > 2.4 && t < 3.1 ? -Math.PI / 2 : Math.PI / 2; dog.g.rotation.x = t > 1.6 && t < 2.3 ? Math.sin(t * 30) * 0.12 : (dp.y > 0.05 ? -0.15 : 0);
      // MÉDICA: canaliza curación 1,8–4,2 s
      const chan = t > 1.8 && t < 4.2;
      if (chan) for (const a of C.med.arms) { a.sh.rotation.x = -1.35; a.el.rotation.x = -0.25; a.sh.rotation.z *= 0.3; }
      // INGENIERO: golpea la torreta con la llave
      const ham = (t < 1.2) || (t > 4.4 && t < 5.7);
      if (ham) { C.ing.arms[1].sh.rotation.x = -1.0 - Math.sin(t * 22) * 0.6; C.ing.arms[1].el.rotation.x = -0.6; C.ing.torso.rotation.x = 0.18; C.ing.g.rotation.y = Math.PI / 2 + 0.9; } else { C.ing.torso.rotation.x = 0; C.ing.g.rotation.y = Math.PI / 2; }
      // ARTISTA: spray a las ratas 0,9–1,9 s y al dron 4,6–5,4 s
      const sp1 = t > 0.9 && t < 1.9, sp2 = t > 4.6 && t < 5.4;
      if (sp1 || sp2) { C.art.arms[1].sh.rotation.x = sp2 ? -2.2 : -1.5; C.art.arms[1].el.rotation.x = -0.1; C.art.torso.rotation.y = sp2 ? 0.1 : -0.25; }
      // ratas: avanzan, quedan confundidas en el glifo, retroceden (bucle)
      RAT.forEach((r, i) => { const [x0, z0] = RS[i], adv = ez(ph(t, 0, 2.0)), ret = ez(ph(t, 5.0, 6.0)), x = x0 - 1.4 * adv + 1.4 * ret;
        const conf = t > 2.1 && t < 5.0, sed = i === 0 && t > 1.0 && t < 5.6;
        r.g.position.set(x, 0, z0 + (conf ? Math.sin(t * 3 + i * 2) * 0.25 : 0)); r.g.position.y = !sed && t < 2.0 ? Math.abs(Math.sin(t * 16 + i)) * 0.05 : 0;
        r.g.rotation.set(0, -Math.PI / 2 + (conf && !sed ? Math.sin(t * 4 + i * 1.7) * 1.4 : 0) + (ret > 0 && ret < 1 ? Math.PI : 0), sed ? 1.25 * ez(ph(t, 1.0, 1.3)) * (1 - ez(ph(t, 5.3, 5.6))) : 0); });
      // dron
      drone.g.position.set(-4.3 + Math.sin(w) * 0.5, 2.35 + Math.sin(t * 3.1) * 0.12, 0.6 + Math.sin(2 * w) * 0.6); drone.g.rotation.set(Math.sin(t * 2) * 0.08, -Math.PI / 2 + Math.sin(w) * 0.4, Math.cos(t * 2.3) * 0.1);
      tur.g.rotation.y = Math.atan2(drone.g.position.x - tur.g.position.x, drone.g.position.z - tur.g.position.z);
      // cámara tipo WoW detrás del veterinario
      camera.position.set(-15.6 + Math.sin(w) * 0.15, 3.7, -0.6 + C.vet.g.position.z * 0.4); camera.lookAt(-6.6, 0.85, 0.35 + C.vet.g.position.z * 0.3);
      scene.updateMatrixWorld(true); camera.updateMatrixWorld();

      // ---- efectos ----
      dart.visible = dartTrail.visible = false; dartL.intensity = 0;
      if (dv) { const a = handW(C.vet), b = anchor[dv[1]](), p = a.clone().lerp(b, dv[2]); p.y += Math.sin(dv[2] * Math.PI) * 0.35; dart.position.copy(p); dart.visible = true;
        setBeam(dartTrail, a.clone().lerp(b, Math.max(0, dv[2] - 0.25)), p, 0.012, 0.9); dartL.position.copy(p); dartL.intensity = 2.5; }
      healBeam.visible = healCore.visible = false; healL.intensity = 0; rings.forEach(r => r.visible = false);
      if (chan) { const a = handW(C.med, 0).add(handW(C.med, 1)).multiplyScalar(0.5), b = anchor.vet().add(V(0, -0.15, 0)), pul = 0.5 + 0.5 * Math.sin(t * 14);
        setBeam(healBeam, a, b, 0.07 + pul * 0.04, 0.45); setBeam(healCore, a, b, 0.02, 0.9); healL.position.copy(b); healL.intensity = 2.2 + pul;
        rings.forEach((r, i) => { const u = ((t - 1.8) * 0.9 + i / 3) % 1; r.position.set(C.vet.g.position.x, 0.1 + u * 1.9, C.vet.g.position.z); r.scale.setScalar(1 - u * 0.35); r.material.opacity = Math.sin(u * Math.PI); r.visible = true; }); }
      bolts.forEach(b => b.visible = false); boltL.intensity = 0;
      for (let k = 0; k < 7; k++) { const t0 = 1.3 + k * 0.5, u = ph(t, t0, t0 + 0.25); if (t < t0 || t > t0 + 0.25) continue; const a = tur.g.position.clone().add(V(0, 0.55, 0)), b = drone.g.position.clone(), b2 = bolts[k % 2];
        b2.position.copy(a.lerp(b, u)); b2.visible = true; boltL.position.copy(b2.position); boltL.intensity = 3; }
      laser.visible = false; laserL.intensity = 0;
      if (t > 2.9 && t < 3.12) { const b = anchor.ing(); setBeam(laser, drone.g.position, b, 0.03, 0.95); laserL.position.copy(b); laserL.intensity = 4; }
      spray.forEach(s => s.visible = false); sprayL.intensity = 0;
      if (sp1 || sp2) { const a = handW(C.art), tgt = sp1 ? V(-4.4, 0.5, 0.4) : drone.g.position.clone(), d = tgt.clone().sub(a), Ld = d.length(); d.normalize();
        const up = V(0, 1, 0), s1 = d.clone().cross(up).normalize(), s2 = d.clone().cross(s1).normalize();
        spray.forEach((s, i) => { const u = (t * 2.4 + i / spray.length) % 1, an = i * 2.39996, rr = (0.3 + (i * 0.618) % 0.7) * u * 0.9;
          s.position.copy(a).addScaledVector(d, u * Ld * 0.85).addScaledVector(s1, Math.cos(an) * rr).addScaledVector(s2, Math.sin(an) * rr); s.scale.setScalar(0.12 + u * 0.6); s.material.opacity = (1 - u) * 0.75; s.visible = true; });
        sprayL.position.copy(a).addScaledVector(d, 1.2); sprayL.intensity = 2.5; }
      const gOn = ez(ph(t, 1.9, 2.2)) * (1 - ez(ph(t, 4.8, 5.4))); glyph.visible = gOn > 0.01; glyph.material.opacity = gOn; glyph.rotation.z = t * 0.6; glyph.scale.setScalar(0.85 + 0.15 * gOn); glyphL.position.set(-3.7, 0.6, 0.3); glyphL.intensity = 3 * gOn;
      sparks.forEach((s, i) => { s.visible = ham; if (!ham) return; const u = (t * 3 + i / 8) % 1; s.position.copy(tur.g.position).add(V(Math.cos(i * 2.4) * u * 0.6, 0.65 + Math.sin(u * Math.PI) * 0.5, Math.sin(i * 2.4) * u * 0.6)); s.material.opacity = 1 - u; });
      BURST.forEach(b => b.visible = false); let bi = 0;
      for (const e of EV) { const u = (t - e.t) / 0.35; if (!e.b || u < 0 || u > 1 || bi >= BURST.length) continue; const b = BURST[bi++]; b.position.copy(anchor[e.on]()); b.material.color.copy(L(e.b)); b.scale.setScalar(0.4 + u * 1.6); b.material.opacity = 1 - u; b.visible = true; }

      // ---- HUD ----
      let h = "";
      for (const e of EV) { const u = (t - e.t) / 0.95; if (u < 0 || u > 1) continue; const [x, y, ok] = scr(anchor[e.on]().add(V(0, 0.4 + u * 0.7, 0))); if (!ok) continue;
        h += `<div class="fl" style="left:${x}px;top:${y}px;color:${e.col};opacity:${Math.min(1, (1 - u) * 2)};transform:translate(-50%,-50%) scale(${1 + 0.4 * Math.max(0, 1 - u * 5)})">${e.tx}${e.s ? `<small>${e.s}</small>` : ""}</div>`; }
      const hpP = { vet: 0.58 + 0.32 * ph(t, 2.4, 4.0) - 0.3 * ph(t, 5.6, 6), med: 0.93, ing: 0.86 - 0.14 * ph(t, 3.0, 3.1) + 0.14 * ph(t, 5.0, 6), art: 0.79 };
      for (const S of PJ) { const r = C[S.key], [x, y, ok] = scr(r.head.getWorldPosition(wp).clone().add(V(0, 0.75, 0))); if (ok && S.key !== "vet") h += `<div class="tag" style="left:${x}px;top:${y}px;color:${S.col}">${S.nombre}<div class="hp"><i style="width:${hpP[S.key] * 100}%;background:${S.col}"></i></div></div>`; }
      const eHP = { rat0: 1 - 0.5 * ph(t, 1.0, 1.1), rat1: 1 - 0.35 * ph(t, 1.75, 1.85), rat2: 1 - 0.4 * ph(t, 4.0, 4.1), drone: 1 - 0.25 * ph(t, 1.55, 1.6) - 0.24 * ph(t, 2.55, 2.6) - 0.28 * ph(t, 3.55, 3.6) };
      for (const k in ENEMY) { const [x, y, ok] = scr(anchor[k]().add(V(0, ENEMY[k][1] * 0.6, 0))); if (ok) h += `<div class="tag e" style="left:${x}px;top:${y}px">${ENEMY[k][0]}<div class="hp"><i style="width:${eHP[k] * 100}%"></i></div></div>`; }
      tags.innerHTML = h;
      party.querySelectorAll(".pc").forEach(d => { d.querySelector(".h").style.width = hpP[d.dataset.k] * 100 + "%"; d.querySelector(".m").style.width = (0.5 + 0.4 * Math.sin(w + d.dataset.k.length)) * 100 + "%"; });
      cast.style.display = chan ? "block" : "none"; if (chan) cast.innerHTML = `<span style="color:#4dff9a">ALBA · SUTURA RÁPIDA</span><div class="bar"><i style="width:${ph(t, 1.8, 4.2) * 100}%;background:#4dff9a"></i></div>`;
      bot.querySelectorAll(".cdv").forEach((d, i) => { const [, , , uses, cd] = SK[i]; let f = 0; for (const u of uses) if (t >= u && t < u + cd) f = 1 - (t - u) / cd; d.style.height = f * 100 + "%"; });
    };
  }
})();
