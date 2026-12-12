/* Metrorunners · js/juego/zombis-abom.js — diseño de las 8 abominaciones (jefes deformes).
   Script clásico: continuación de js/juego/zombis.js. */
"use strict";
(function () {
  const { RB, BX, ELL, CY, CAP, AB, seg, onE, face, aArms, aLegs, DESIGN } = _Z;
  Object.assign(DESIGN, {
    /* ================= ABOMINACIONES (jefes deformes; tamaño y poder en ZI y ABOM) ================= */
    coro() { // "El Coro": una columna de carne con nueve caras que gritan
      const { P, add } = AB(), F = 0x6a4a44, D = 0x3a2626, SK = [0x8a6a5a, 0x7a5a50, 0x9a7a66, 0x6a5048], E = 0xff3a1a;
      add("torso", [0, 0.36, -0.02], [0.37, 0.47, 0.31], ELL, F);
      add("torso", [0, 0.04, 0], [0.3, 0.2, 0.26], ELL, D);
      add("torso", [0.05, 0.72, -0.08], [0.28, 0.2, 0.24], ELL, F);
      [[0, 0.56, 0.25, 0.13], [-0.21, 0.42, 0.22, 0.12], [0.22, 0.4, 0.21, 0.12], [-0.11, 0.2,
      0.26, 0.11], [0.13, 0.17, 0.25, 0.12], [0, 0.8, 0.14, 0.12], [-0.31, 0.66, 0.06, 0.11],
      [0.31, 0.68, 0.04, 0.11], [0.02, 0.36, 0.3, 0.1]]
        .forEach(([x, y, z, s], i) => face(add, "torso", [x, y, z], s, SK[i % 4], E, { gape: 0.45 + (i % 3) * 0.1,
        throat: i % 2 ? 0xff2a10 : 0 }));
      for (const s of [-1, 1])
        for (const k of [0, 1]) { const a = [s * (0.15 + k * 0.12), 0.75, -0.2], b = [s * (0.35 + k * 0.2),
      1.25 - k * 0.1, -0.42];
        seg(add, "torso", a, b, 0.04, F);
        for (const f of [-1, 0, 1]) seg(add, "torso", b, [b[0] + f * 0.05, b[1] + 0.14, b[2] - 0.04],
        0.013, 0xd0c4a4);
        }
      for (let i = 0; i < 7; i++)
        add("torso", [Math.sin(i * 2.3) * 0.3, 0.1 + i * 0.11, -0.2 - Math.cos(i * 1.7) * 0.06],
      [0.06, 0.05, 0.05], ELL, 0xff5a1a, { em: 1 });
      face(add, "head", [0, 0.14, 0.04], 0.15, 0x8a6a5a, E, { gape: 0.7, throat: 0xff2a10 });
      aArms(add, { sh: 0.14, w: 0.07, col: F, fore: D, len: 0.22, ext: 0.12, claw: 0.2 });
      aLegs(add, 0.15, D, 0x2a1a1a, { toes: 1 });
      return P;
    },
    madre() { // "La Madre": vientre gigante lleno de sacos de ácido que brillan
      const { P, add } = AB(), S = 0x8a7866, V = 0x4a2a3a, G = 0x9aff3a, C = [0, 0.16, 0.12], R = [0.46, 0.44, 0.44];
      add("torso", C, R, ELL, S);
      add("torso", [0, 0.58, -0.06], [0.27, 0.2, 0.22], ELL, S);
      add("torso", [0, 0.16, -0.12], [0.36, 0.36, 0.3], ELL, 0x7a6858);
      for (const d of [[0.3, 0.5, 1], [-0.4, 0.2, 1], [0.1, -0.2, 1], [-0.1, 0.6, 0.8], [0.55,
      -0.1, 0.8], [-0.55, -0.3, 0.7], [0.2, 0.15, 1], [-0.25, -0.5, 0.8], [0.4, -0.55, 0.7],
      [0.8, 0.3, 0.4], [-0.8, 0.2, 0.4]]) {
        const p = onE(C, R, d), q = onE(C, [R[0] + 0.05, R[1] + 0.05, R[2] + 0.05], d);
        add("torso", p, [0.075, 0.075, 0.07], ELL, 0x4a5a2a);
        add("torso", q, [0.045, 0.045, 0.045], ELL, G, { em: 1 });
        }
      for (let i = 0; i < 6; i++) {
        const a = onE(C, R, [Math.sin(i) * 0.6, 0.9, 0.5]), b = onE(C, R, [Math.sin(i * 2.1) * 0.8,
        -0.3, 1]);
        seg(add, "torso", a, b, 0.014, V);
      }
      for (const s of [-1, 0, 1]) add("torso", [s * 0.2, 0.55 - Math.abs(s) * 0.08, -0.32],
      [0.13, 0.17, 0.12], ELL, 0x7acc30, { em: 1 });
      for (const s of [-1, 1]) {
        const a = onE(C, R, [s * 0.3, -0.8, 0.6]), b = [s * 0.28, -0.88, 0.62];
        seg(add, "torso", a, b, 0.03, V);
        add("torso", b, [0.09, 0.07, 0.1], ELL, 0x9a6a6a);
      }
      add("head", [0, 0.08, 0.1], [0.1, 0.12, 0.1], [0.7, 0.8], S); add("head", [0, 0.06, -0.02], [0.14, 0.26, 0.12], RB, 0x0e0c0c);
      for (const k of [-1, 1]) add("head", [k * 0.04, 0.1, 0.19], [0.018, 0.012, 0.01], ELL,
      G, { em: 1 });
      add("head", [0, 0.02, 0.19], [0.03, 0.04, 0.02], ELL, 0x1a0404);
      aArms(add, { sh: 0.09, w: 0.045, col: S, len: 0.22, ext: 0.1, claw: 0.14 });
      aLegs(add, 0.17, S, 0x3a2a2a, { shin: 0x6a5a4a });
      return P;
    },
    tejedor() { // "El Tejedor": cuerpo de araña con seis patas de hueso y una cara al revés
      const { P, add } = AB(), F = 0x3a2a30, B = 0xd0c4a4, E = 0xff2a6a;
      add("torso", [0, 0.25, -0.18], [0.3, 0.22, 0.5], ELL, F);
      add("torso", [0, 0.42, -0.5], [0.26, 0.24, 0.3], ELL, 0x4a3038);
      add("torso", [0, 0.2, 0.2], [0.22, 0.2, 0.2], ELL, 0x5a4048);
      for (const s of [-1, 1]) for (const [z, sp] of [[0.12, 0.8], [-0.15, 1], [-0.45, 0.85]]) {
        const a = [s * 0.25, 0.3, z], k = [s * 0.85 * sp, 0.85, z * 1.4 + 0.05], f = [s * 1.15 * sp, -0.93, z * 1.8 + 0.1];
        seg(add, "torso", a, k, 0.05, F); seg(add, "torso", k, f, 0.035, 0x7a7060); add("torso", k, [0.07, 0.07, 0.07], ELL, F); }
      for (let i = 0; i < 6; i++)
        add("torso", [Math.sin(i * 1.9) * 0.18, 0.5 + (i % 2) * 0.06, -0.3 - i * 0.07], [0.035,
      0.035, 0.035], ELL, E, { em: 1 });
      for (let i = 0; i < 5; i++) seg(add, "torso", [0, 0.48, -0.1 - i * 0.12], [0, 0.6, -0.12 - i * 0.12], 0.02, B);
      add("torso", [0, 0.22, 0.4], [0.15, 0.16, 0.08], [0.7, 0.8], 0x8a6a6a);
      add("torso", [0, 0.3, 0.47], [0.07, 0.04, 0.03], ELL, 0x1a0404);
      for (const k of [-1, 1]) add("torso", [k * 0.06, 0.14, 0.47], [0.02, 0.016, 0.01], ELL, E, { em: 1 });
      add("head", [0, 0.06, 0.06], [0.1, 0.1, 0.12], ELL, F);
      for (const [x, y] of [[-0.05, 0.1], [0.05, 0.1], [0, 0.15], [-0.08, 0.04], [0.08, 0.04]])
        add("head", [x, y, 0.16], [0.018, 0.018, 0.012], ELL, E, { em: 1 });
      for (const k of [-1, 1]) seg(add, "head", [k * 0.05, -0.02, 0.15], [k * 0.03, -0.12, 0.22], 0.018, B);
      aArms(add, { sh: 0.08, w: 0.045, col: F, fore: B, len: 0.22, ext: 0.22, claw: 0.3, clawCol: B });
      aLegs(add, 0.06, F, 0x1a1418);
      return P;
    },
    cosido() { // "El Cosido": varios cuerpos cosidos con grapas, brazos de gorila
      const { P, add } = AB(), A = 0x8a7a6a, Bc = 0x5a6a50, C = 0x6a4a40, M = 0x8a8a92, T = 0x1a1010;
      add("torso", [0.08, 0.38, 0], [0.36, 0.34, 0.3], ELL, A);
      add("torso", [-0.16, 0.5, -0.04], [0.26, 0.3, 0.27], ELL, Bc);
      add("torso", [0.02, 0.06, 0.02], [0.3, 0.24, 0.26], ELL, C);
      add("torso", [0.05, 0.75, -0.1], [0.3, 0.16, 0.22], ELL, A);
      for (const [a, b] of [[[-0.05, 0.75, 0.2], [-0.12, 0.1, 0.27]], [[0.3, 0.6, 0.15], [0.32,
      0.2, 0.2]], [[-0.3, 0.25, 0.15], [0.28, 0.22, 0.25]]]) {
        seg(add, "torso", a, b, 0.012, T);
        for (let i = 1; i < 8; i++) {
          const t = i / 8, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + 0.012];
          add("torso", p, [0.035, 0.008, 0.012], BX, M);
        }
        }
      for (const s of [-1, 1]) {
        add("torso", [s * 0.12, 0.74, 0.12], [0.03, 0.03, 0.06], CY, M, { r: [1.57, 0, 0] });
        add("torso", [s * 0.12, 0.74, 0.19], [0.04, 0.04, 0.015], CY, 0x5a5a62, { r: [1.57,
        0, 0] });
      }
      add("torso", [0.2, 0.35, 0.27], [0.1, 0.12, 0.04], BX, 0x4a4e56, { r: [0, 0, 0.3] });
      add("torso", [-0.2, 0.1, 0.24], [0.08, 0.07, 0.04], BX, 0x4a4e56);
      add("head", [0, 0.0, 0.08], [0.11, 0.12, 0.11], [0.7, 0.8], A);
      add("head", [0.045, 0.03, 0.18], [0.035, 0.03, 0.02], ELL, 0xffd030, { em: 1 });
      seg(add, "head", [-0.08, 0.04, 0.17], [-0.02, 0.02, 0.18], 0.008, T); add("head", [0, -0.06, 0.18], [0.06, 0.008, 0.012], BX, T);
      for (let i = -2; i <= 2; i++) add("head", [i * 0.025, -0.06, 0.19], [0.004, 0.022, 0.008], BX, M);
      aArms(add, { sh: 0.22, w: 0.13, col: Bc, fore: A, hand: C, len: 0.2, ext: 0.08, claw: 0.08, big: "R", bigMul: 1.25 });
      for (const S of ["L", "R"]) {
        add("el" + S, [0, -0.2, 0.12], [0.1, 0.12, 0.03], BX, 0x4a4e56);
        add("sh" + S, [0, 0.1, 0], [0.15, 0.05, 0.15], RB, 0x4a4e56);
      }
      aLegs(add, 0.16, C, 0x2a2420, { shin: Bc });
      return P;
    },
    boca() { // "La Boca": el pecho abierto es una boca vertical con costillas de dientes; sin cabeza, solo ojos en tallos
      const { P, add } = AB(), F = 0x5a2a2e, D = 0x2a1012, B = 0xd8ccb0, E = 0xffb020;
      add("torso", [0, 0.38, -0.05], [0.36, 0.5, 0.3], ELL, F); add("torso", [0, 0.05, 0], [0.28, 0.22, 0.25], ELL, D);
      add("torso", [0, 0.4, 0.2], [0.2, 0.4, 0.14], ELL, 0x0e0204);
      add("torso", [0, 0.4, 0.14], [0.11, 0.26, 0.08], ELL, 0xff2a10, { em: 1 });
      for (let i = 0; i < 8; i++) { const y = 0.1 + i * 0.08, w = 0.2 * Math.sqrt(1 - Math.pow((y - 0.4) / 0.42, 2));
        for (const s of [-1, 1]) seg(add, "torso", [s * (w + 0.06), y, 0.26], [s * (w * 0.25), y - 0.03, 0.31], 0.018, B); }
      seg(add, "torso", [0, 0.15, 0.24], [0.04, -0.25, 0.45], 0.06, 0xb03a4a);
      seg(add, "torso", [0.04, -0.25, 0.45], [-0.02, -0.55, 0.38], 0.045, 0xb03a4a);
      for (const [x, z] of [[-0.12, 0.05], [0.12, 0.05], [0, -0.05], [-0.22, -0.02], [0.22,
      -0.03]]) { const t = [x * 1.6, 0.22 + Math.abs(x) * 0.5, z + 0.08];
        seg(add, "head", [x, -0.05, z], t, 0.022, F);
        add("head", t, [0.04, 0.04, 0.04], ELL, 0xe8e0d0);
        add("head", [t[0], t[1], t[2] + 0.035], [0.02, 0.02, 0.012], ELL, E, { em: 1 });
        }
      add("head", [0, -0.05, 0], [0.13, 0.08, 0.12], ELL, F);
      aArms(add, { sh: 0.13, w: 0.065, col: F, fore: D, len: 0.24, ext: 0.18, claw: 0.22 });
      aLegs(add, 0.14, D, 0x1a0a0a, { toes: 1 });
      return P;
    },
    cableado() { // "El Cableado": carne envuelta en cables de alta tensión, un transformador en el pecho que chispea
      const { P, add } = AB(), F = 0x3a4048, K = 0x0c0c10, M = 0x5a6068, Cy = 0x30e8ff, I = 0xc8c0a8;
      add("torso", [0, 0.38, -0.03], [0.35, 0.42, 0.29], ELL, F);
      add("torso", [0, 0.05, 0], [0.28, 0.22, 0.25], ELL, 0x2a2e36);
      add("torso", [0, 0.72, -0.06], [0.28, 0.16, 0.22], ELL, F);
      for (let i = 0; i < 13; i++) { const y = -0.05 + i * 0.065, a = i * 0.9, R = [0.37, 0.44, 0.31];
        const p0 = onE([0, 0.38, -0.03], R, [Math.cos(a), (y - 0.38) * 2, Math.sin(a)]), p1 = onE([0,
        0.38, -0.03], R, [Math.cos(a + 2.4), (y + 0.15 - 0.38) * 2, Math.sin(a + 2.4)]);
        seg(add, "torso", p0, p1, 0.038, K); if (i % 3 === 0) add("torso", p1, [0.04, 0.04, 0.04], ELL, Cy, { em: 1 }); }
      add("torso", [0, 0.36, 0.24], [0.15, 0.17, 0.09], BX, M);
      for (const y of [0.26, 0.36, 0.46]) add("torso", [0, y, 0.335], [0.12, 0.012, 0.01],
      BX, Cy, { em: 1 });
      for (const [x, y, z] of [[0.2, 0.55, 0.22], [-0.25, 0.3, 0.2], [0.3, 0.15, 0.1], [-0.1,
      0.7, 0.18], [0.12, 0.05, 0.24]]) add("torso", [x, y, z], [0.035, 0.035, 0.035], ELL,
      Cy, { em: 1 });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
        add("torso", [s * 0.26, 0.82 + i * 0.07, -0.05], [0.06 - i * 0.01, 0.025, 0.06 - i * 0.01],
      CY, I);
      add("head", [0, 0.1, 0.02], [0.15, 0.16, 0.15], RB, K); add("head", [0, 0.08, 0.1], [0.1, 0.11, 0.08], ELL, 0x1a1c22);
      for (const [x, y] of [[-0.04, 0.12], [0.04, 0.12], [0, 0.05]]) add("head", [x, y, 0.18],
      [0.02, 0.016, 0.01], ELL, Cy, { em: 1 });
      aArms(add, { sh: 0.15, w: 0.08, col: F, fore: K, len: 0.22, ext: 0.12, claw: 0.1, clawCol: M });
      for (const S of ["L", "R"]) for (const k of [-1, 1]) {
        seg(add, "el" + S, [k * 0.04, -0.5, 0], [k * 0.09, -1.0, 0.1], 0.016, K);
        add("el" + S, [k * 0.09, -1.02, 0.1], [0.02, 0.02, 0.02], ELL, Cy, { em: 1 });
      }
      aLegs(add, 0.15, 0x2a2e36, K);
      return P;
    },
    colmena() { // "La Colmena": cuerpo lleno de agujeros con larvas que brillan; suelta crías
      const { P, add } = AB(), F = 0x6a5a3a, D = 0x3a2e1e, H = 0x140a04, L = 0xffd040, C = [0, 0.36, -0.04], R = [0.38, 0.46, 0.33];
      add("torso", C, R, ELL, F);
      add("torso", [0, 0.05, 0], [0.28, 0.22, 0.25], ELL, D);
      add("torso", [0.1, 0.55, -0.3], [0.3, 0.32, 0.2], ELL, 0x7a6840);
      for (let i = 0; i < 22; i++) { const a = i * 2.39996, y = -0.85 + (i / 21) * 1.7, r = Math.sqrt(1 - y * y),
      p = onE(C, R, [Math.cos(a) * r, y, Math.sin(a) * r]);
        if (p[2] < -0.2 && i % 3) continue;
        add("torso", p, [0.065, 0.065, 0.065], ELL, H);
        if (i % 2)
          add("torso", onE(C, [R[0] + 0.03, R[1] + 0.03, R[2] + 0.03], [Math.cos(a) * r, y,
        Math.sin(a) * r]), [0.032, 0.032, 0.032], ELL, L, { em: 1 });
        }
      for (let i = 0; i < 9; i++) {
        const x = -0.12 + (i % 3) * 0.12, y = 0.45 + Math.floor(i / 3) * 0.11;
        add("torso", [x + 0.1, y, -0.48], [0.055, 0.05, 0.04], CY, D, { r: [1.57, 0, 0] });
        add("torso", [x + 0.1, y, -0.5], [0.035, 0.032, 0.03], ELL, i % 2 ? L : H, i % 2 ? { em: 1 } : {});
      }
      add("head", [0, 0.12, 0.04], [0.14, 0.15, 0.13], [0.7, 0.8], F);
      for (const [x, y] of [[-0.05, 0.15], [0.06, 0.18], [0, 0.08], [-0.08, 0.05], [0.08, 0.06],
      [0.02, 0.24]]) {
        add("head", [x, y, 0.15], [0.028, 0.028, 0.03], ELL, H);
        add("head", [x, y, 0.16], [0.014, 0.014, 0.012], ELL, L, { em: 1 });
      }
      aArms(add, { sh: 0.13, w: 0.07, col: F, fore: D, len: 0.22, ext: 0.1, claw: 0.14 });
      aLegs(add, 0.15, D, 0x1a140a);
      return P;
    },
    desollado() { // "El Desollado": gigante sin piel, músculo al aire, cráneo y garras larguísimas
      const { P, add } = AB(), M = 0x7a1a1a, Q = 0xa83a30, B = 0xe0d4b4, E = 0xff3a1a;
      add("torso", [0, 0.38, 0], [0.22, 0.34, 0.16], ELL, M);
      add("torso", [0, 0.06, 0], [0.16, 0.16, 0.13], ELL, 0x5a1010);
      add("torso", [0, 0.6, -0.02], [0.27, 0.14, 0.17], ELL, M);
      for (let i = 0; i < 6; i++) {
        const y = 0.22 + i * 0.075;
        for (const s of [-1, 1]) seg(add, "torso", [s * 0.03, y, 0.165], [s * 0.2, y - 0.05,
        0.08], 0.014, B);
      }
      add("torso", [0, 0.36, 0.17], [0.025, 0.24, 0.015], BX, B);
      for (let i = 0; i < 9; i++) add("torso", [0, 0.02 + i * 0.08, -0.16], [0.03, 0.025, 0.03], ELL, B);
      for (const [a, b] of [[[0.1, 0.1, 0.13], [0.15, 0.55, 0.14]], [[-0.1, 0.1, 0.13], [-0.16,
      0.5, 0.14]], [[0.05, 0.05, 0.14], [-0.05, 0.05, 0.14]]]) seg(add, "torso", a, b, 0.012,
      Q);
      add("head", [0, 0.14, 0.02], [0.1, 0.12, 0.11], [0.6, 0.7], B); add("head", [0, 0.2, -0.04], [0.11, 0.08, 0.11], ELL, B);
      for (const k of [-1, 1]) {
        add("head", [k * 0.04, 0.15, 0.1], [0.032, 0.03, 0.02], ELL, 0x140404);
        add("head", [k * 0.04, 0.15, 0.11], [0.014, 0.012, 0.01], ELL, E, { em: 1 });
      }
      add("head", [0, 0.0, 0.08], [0.07, 0.1, 0.05], RB, B); add("head", [0, 0.0, 0.12], [0.05, 0.07, 0.02], ELL, 0x1a0404);
      for (let i = -2; i <= 2; i++) add("head", [i * 0.02, 0.06, 0.13], [0.007, 0.02, 0.008], CAP, B);
      aArms(add, { sh: 0.09, w: 0.05, col: M, fore: M, hand: Q, len: 0.24, ext: 0.3, claw: 0.38, clawCol: B });
      for (const S of ["L", "R"]) {
        seg(add, "sh" + S, [0.03, -0.05, 0.05], [0.02, -0.38, 0.05], 0.01, Q);
        seg(add, "el" + S, [0.02, -0.05, 0.045], [0.02, -0.5, 0.045], 0.01, Q);
      }
      aLegs(add, 0.085, M, 0x3a0a0a, { toes: 1, shin: 0x6a1414 });
      return P;
    },
    boss() { // Jefe "La Amalgama": cuerpos fundidos con restos de un vagón
      const F = 0x4a2426, G = 0x474d40, B = 0xc8bfa4, P = [], add = (j, c, s, e, col, x = {}) => P.push(Object.assign({ j,
      c, s, e, col }, x));
      add("torso", [0, 0.35, -0.04], [0.42, 0.4, 0.3], ELL, F);
      add("torso", [0.05, 0.5, -0.1], [0.36, 0.3, 0.28], ELL, G);
      add("torso", [-0.12, 0.15, 0.02], [0.3, 0.22, 0.26], ELL, G);
      add("torso", [0, 0.68, -0.15], [0.3, 0.18, 0.22], ELL, F);
      add("torso", [0, 0.2, 0.27], [0.17, 0.11, 0.04], RB, 0x1a0404, { paint: 1 });
      add("torso", [0, 0.2, 0.29], [0.1, 0.05, 0.02], RB, 0xff2a1a, { em: 1, paint: 1 });
      for (let i = -3; i <= 3; i++) {
        add("torso", [i * 0.045, 0.29, 0.27], [0.014, 0.03, 0.012], BX, B, { paint: 1 });
        add("torso", [i * 0.045 + 0.02, 0.11, 0.27], [0.014, 0.03, 0.012], BX, B, { paint: 1 });
      }
      for (const s of [-1, 1]) add("torso", [s * 0.07 - 0.12, 0.5, 0.29], [0.02, 0.014, 0.01], BX, 0xff5a1a, { em: 1, paint: 1 });
      add("torso", [-0.12, 0.44, 0.285], [0.04, 0.012, 0.01], BX, 0x1a0404, { paint: 1 });
      add("torso", [0.3, 0.72, 0.06], [0.12, 0.13, 0.12], [0.7, 0.8], G, { r: [0, 0, -0.5] });
      for (const s of [-1, 1]) add("torso", [0.3 + s * 0.04, 0.74, 0.175], [0.014, 0.012, 0.01], BX, 0xff5a1a, { em: 1, paint: 1 });
      add("torso", [0.3, 0.66, 0.17], [0.05, 0.02, 0.01], BX, 0x1a0404, { paint: 1 });
      for (let i = 0; i < 6; i++)
        add("torso", [0.04 * (i % 2 ? 1 : -1), 0.2 + i * 0.1, -0.3 - (i > 2 ? 0.04 : 0)], [0.025,
      0.1, 0.025], CAP, B, { r: [-0.7, 0, (i % 2 ? 0.3 : -0.3)] });
      add("torso", [-0.22, 0.42, -0.28], [0.18, 0.26, 0.015], BX, 0x5a6470, { r: [0.25, 0.5, 0.1] });
      add("torso", [-0.22, 0.32, -0.27], [0.18, 0.025, 0.02], BX, 0xffa020, { em: 1, r: [0.25, 0.5, 0.1] });
      for (const [x, y, z] of [[0.25, 0.3, 0.22], [-0.3, 0.45, 0.12], [0.33, 0.5, -0.05], [-0.2,
      0.05, 0.22], [0.15, 0.62, 0.15]]) add("torso", [x, y, z], [0.03, 0.03, 0.03], ELL, 0xff7a1a,
      { em: 1 });
      for (const [y, a] of [[0.3, 0.9], [0.15, 0.5]]) {
        add("torso", [0.38, y, 0.08], [0.035, 0.17, 0.035], CAP, G, { r: [1.1, 0, -a] });
        add("torso", [0.52, y - 0.05, 0.22], [0.04, 0.03, 0.04], RB, 0x5a6448);
      }
      add("head", [0, 0.12, 0.04], [0.12, 0.13, 0.13], [0.7, 0.8], G); add("head", [0, 0.06, 0.15], [0.07, 0.05, 0.03], RB, 0x1a0404);
      for (const s of [-1, 1]) add("head", [s * 0.045, 0.15, 0.16], [0.016, 0.014, 0.01], BX, 0xff3a1a, { em: 1, paint: 1 });
      add("shR", [0, -0.05, 0], [0.24, 0.22, 0.22], ELL, F); add("shR", [0, -0.2, 0], [0.18, 0.24, 0.18], CAP, G);
      add("elR", [0, -0.2, 0], [0.17, 0.3, 0.17], CAP, F); add("elR", [0, -0.42, 0], [0.24, 0.2, 0.22], RB, G);
      for (const [x, z] of [[0.15, 0.1], [-0.12, 0.14], [0, -0.18], [0.18, -0.08]])
        add("elR", [x, -0.48, z], [0.025, 0.11, 0.025], CAP, B, { r: [z * 4, 0, -x * 4] });
      add("shL", [0, -0.05, 0], [0.12, 0.11, 0.11], ELL, G); add("shL", [0, -0.2, 0], [0.07, 0.2, 0.07], CAP, G);
      add("elL", [0, -0.22, 0], [0.06, 0.26, 0.06], CAP, G);
      for (const x of [-0.04, 0, 0.04]) add("elL", [x, -0.55, 0.03], [0.012, 0.08, 0.012],
      CAP, B);
      for (const S of ["L", "R"]) {
        add("hip" + S, [0, -0.22, 0], [0.16, 0.25, 0.16], CAP, F);
        add("knee" + S, [0, -0.2, 0], [0.13, 0.23, 0.13], CAP, G);
        add("knee" + S, [0, -0.43, 0.05], [0.15, 0.07, 0.2], RB, 0x4a4438);
      }
      for (const [x, y, z, r] of [[-0.3, 0.7, 0.05, 0.16], [0.18, 0.05, 0.2, 0.13], [-0.35,
      0.2, -0.1, 0.15], [0.12, 0.85, -0.2, 0.12]]) add("torso", [x, y, z], [r, r * 0.9, r],
      ELL, F);
      for (const [x, y] of [[-0.06, 0.22], [0.05, 0.24], [0.08, 0.17], [-0.08, 0.15], [0, 0.27]])
        add("head", [x, y, 0.15], [0.014, 0.012, 0.01], BX, 0xff3a1a, { em: 1, paint: 1 });
      for (let i = -2; i <= 2; i++) add("head", [i * 0.028, 0.035, 0.17], [0.011, 0.03, 0.012], CAP, B);
      return P;
    }
  });
})();
