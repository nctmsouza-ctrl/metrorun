/* Metrorunners · js/juego/zombis.js — constantes, helpers y diseño de zombis comunes.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const _Z = (function () {
  const VS = 0.03, RB = [0.4, 0.4], BX = [0.15, 0.15], ELL = [1, 1], CY = [0.2, 1], CAP = [0.65, 1];
  const JOINTS = { root: [null, 0, 0, 0], torso: ["root", 0, 0.95, 0], head: ["torso", 0, 0.62,
  0], shL: ["torso", 0.3, 0.52, 0], shR: ["torso", -0.3, 0.52, 0],
    elL: ["shL", 0, -0.29, 0], elR: ["shR", 0, -0.29, 0], handL: ["elL", 0, -0.33, 0], handR: ["elR", 0, -0.33, 0],
    hipL: ["root", 0.115, 0.95, 0], hipR: ["root", -0.115, 0.95, 0], kneeL: ["hipL", 0, -0.45, 0], kneeR: ["hipR", 0, -0.45, 0] };

  /* ---------- diseño (primitivas por articulación) ---------- */
  function base(o) {
    const P = [], add = (j, c, s, e, col, x = {}) => P.push(Object.assign({ j, c, s, e, col }, x));
    add("torso", [0, 0.06, 0], [0.165, 0.09, 0.11], RB, o.pants);
    add("torso", [0, 0.24, 0], [0.17, 0.13, 0.115], RB, o.jacket);
    add("torso", [0, 0.43, 0.005], [0.235, 0.145, 0.135], RB, o.jacket);
    add("torso", [0, 0.57, 0], [0.13, 0.05, 0.1], RB, o.jacket);
    add("torso", [0, 0.62, 0], [0.055, 0.05, 0.055], CY, o.skin);
    add("torso", [0, 0.08, 0], [0.176, 0.035, 0.12], RB, 0x1b1d24);
    add("head", [0, 0.16, 0.005], [0.125, 0.145, 0.13], [0.7, 0.8], o.skin);
    add("head", [0, 0.13, 0.13], [0.018, 0.028, 0.02], RB, o.skin);
    for (const s of [-1, 1]) add("head", [s * 0.125, 0.15, 0], [0.02, 0.035, 0.03], RB, o.skin);
    for (const S of ["L", "R"]) {
      add("sh" + S, [0, 0, 0], [0.105, 0.088, 0.1], ELL, o.jacket);
      add("sh" + S, [0, -0.15, 0], [0.08, 0.14, 0.085], CAP, o.jacket);
      add("el" + S, [0, -0.13, 0], [0.075, 0.13, 0.08], CAP, o.jacket);
      add("el" + S, [0, -0.3, 0.01], [0.078, 0.082, 0.072], RB, o.skin);
      add("hip" + S, [0, -0.22, 0], [0.102, 0.23, 0.106], CAP, o.pants);
      add("knee" + S, [0, -0.2, 0], [0.09, 0.21, 0.094], CAP, o.pants);
      add("knee" + S, [0, -0.42, 0.04], [0.108, 0.088, 0.158], RB, o.boots || 0x1e1c1a);
    }
    if (o.hair) {
      add("head", [0, 0.25, -0.02], [0.138, 0.075, 0.145], RB, o.hair);
      add("head", [0.04, 0.24, 0.1], [0.09, 0.03, 0.04], RB, o.hair);
    }
    return { P, add };
  }
  // ojos hundidos que brillan, boca, sangre seca y camisa rasgada
  function zbase(o) {
    const r = base(o), { add } = r;
    for (const s of [-1, 1]) {
      add("head", [s * 0.048, 0.172, 0.118], [0.036, 0.028, 0.024], RB, 0x1a0c0c, { paint: 1 });
      add("head", [s * 0.046, 0.172, 0.131], [0.014, 0.012, 0.008], BX, o.eye, { em: 1, paint: 1 });
    }
    if (!o.noJaw) {
      add("head", [0, 0.085, 0.123], [0.055, 0.022, 0.015], BX, 0x2a0808, { paint: 1 });
      add("head", [0, 0.098, 0.13], [0.045, 0.006, 0.008], BX, 0xd8d0b0, { paint: 1 });
    }
    for (const [j, c, sz] of [["head", [0.07, 0.24, 0.1], 0.03], ["head", [-0.1, 0.1, 0.09],
    0.025], ["torso", [0.12, 0.22, 0.13], 0.06], ["torso", [-0.1, 0.5, 0.13], 0.045], ["hipL",
    [0.05, -0.3, 0.09], 0.05]])
      add(j, c, [sz, sz * 0.8, 0.012], RB, 0x4a1010, { paint: 1 });
    add("torso", [0.04, 0.0, 0.12], [0.12, 0.03, 0.012], BX, 0x1a1414, { paint: 1 });
    return r;
  }
  /* ---------- ayudas para las abominaciones (jefes deformes) ---------- */
  const AB = () => { const P = []; return { P, add: (j, c, s, e, col, x = {}) => P.push(Object.assign({ j, c, s, e, col }, x)) }; };
  // cápsula de a → b (para patas, costillas, cables, tentáculos)
  const _sq = new THREE.Quaternion(), _se = new THREE.Euler(), _sup = new THREE.Vector3(0, 1, 0), _sd = new THREE.Vector3();
  function seg(add, j, a, b, r, col, x = {}) {
    _sd.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const L = _sd.length();
    _sd.normalize();
    _sq.setFromUnitVectors(_sup, _sd);
    _se.setFromQuaternion(_sq, "XYZ");
    add(j, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [r, L / 2 + r * 0.3,
    r], CAP, col, Object.assign({ r: [_se.x, _se.y, _se.z] }, x));
  }
  // punto sobre la superficie de un elipsoide (centro c, radios R) en la dirección d
  const onE = (c, R, d) => {
    const l = Math.hypot(d[0], d[1], d[2]);
    return [c[0] + R[0] * d[0] / l, c[1] + R[1] * d[1] / l, c[2] + R[2] * d[2] / l];
  };
  // cara deforme: cráneo, boca abierta con dientes y garganta, ojos que brillan
  function face(add, j, c, s, skin, eye, o = {}) {
    const [x, y, z] = c, g = o.gape || 0.4;
    add(j, c, [s, s * 1.12, s * 0.95], [0.7, 0.8], skin);
    add(j, [x, y - s * 0.42, z + s * 0.68], [s * 0.44, s * g, s * 0.34], ELL, 0x1a0404);
    add(j, [x, y - s * 0.42, z + s * 0.6], [s * 0.24, s * g * 0.6, s * 0.22], ELL, o.throat || 0x6a0a0a, o.throat ? { em: 1 } : {});
    for (let i = -2; i <= 2; i++) { add(j, [x + i * s * 0.15, y - s * 0.12, z + s * 0.86],
    [s * 0.05, s * 0.11, s * 0.05], CAP, 0xd0c4a4);
      add(j, [x + i * s * 0.14 + s * 0.06, y - s * (0.72 + g * 0.3), z + s * 0.8], [s * 0.045, s * 0.1, s * 0.045], CAP, 0xc0b494); }
    if (o.eyes !== 0)
      for (const k of [-1, 1]) add(j, [x + k * s * 0.38, y + s * 0.22, z + s * 0.8], [s * 0.13,
    s * 0.1, s * 0.09], ELL, eye, { em: 1 });
  }
  // piernas gruesas (muslo, pantorrilla, pie deforme)
  function aLegs(add, w, col, foot, o = {}) {
    for (const S of ["L", "R"]) { add("hip" + S, [0, -0.2, 0], [w, 0.27, w * 1.05], CAP, col);
    add("knee" + S, [0, -0.2, 0], [w * 0.82, 0.24, w * 0.85], CAP, o.shin || col);
      add("knee" + S, [0, -0.43, 0.05], [w * 1.05, 0.07, w * 1.45], RB, foot);
      if (o.toes)
        for (const t of [-1, 0, 1]) seg(add, "knee" + S, [t * w * 0.5, -0.44, w * 0.9], [t * w * 0.6,
      -0.48, w * 1.6], 0.02, 0xc0b494);
      }
  }
  // brazos: hombro, brazo, antebrazo y mano con garras
  function aArms(add, o) {
    for (const S of ["L", "R"]) { const big = o.big && o.big !== (S === "L" ? "R" : "L"), m = big ? o.bigMul || 1.6 : 1;
      add("sh" + S, [0, -0.04, 0], [o.sh * m, o.sh * 0.9 * m, o.sh * m], ELL, o.col);
      add("sh" + S, [0, -0.18, 0], [o.w * m, (o.len || 0.2), o.w * m], CAP, o.col);
      add("el" + S, [0, -0.18 - (o.ext || 0) / 2, 0], [o.w * 0.9 * m, 0.2 + (o.ext || 0) / 2, o.w * 0.9 * m], CAP, o.fore || o.col);
      const hy = -0.38 - (o.ext || 0);
      add("el" + S, [0, hy, 0.01], [o.w * 1.15 * m, o.w * 0.9 * m, o.w * m], RB, o.hand || o.col);
      for (const k of [-1, -0.33, 0.33, 1])
        seg(add, "el" + S, [k * o.w * 0.8 * m, hy - o.w * 0.5 * m, 0.03], [k * o.w * 1.2 * m,
      hy - o.w * m - (o.claw || 0.12), 0.09], 0.018 * Math.sqrt(m), o.clawCol || 0xd8ccb0);
    }
  }
  const tear = (add, list, skin) => {
    for (const [x, y] of list) add("torso", [x, y, 0.13], [0.05, 0.035, 0.014], RB, skin, { paint: 1 });
  };
  const DESIGN = {
    walker() { // Caminante: oficinista con camisa rota, corbata y sin antebrazo derecho
      const { P, add } = zbase({ skin: 0x5f6a50, jacket: 0x4a4c52, pants: 0x23262e, eye: 0xff5a2a });
      add("torso", [0, 0.36, 0.137], [0.022, 0.17, 0.01], BX, 0x4a1418, { paint: 1 });
      tear(add, [[0.1, 0.3], [-0.12, 0.42], [0.05, 0.18]], 0x5f6a50);
      add("elL", [0, -0.2, 0.06], [0.04, 0.06, 0.03], RB, 0xd8d0b8, { paint: 1 });
      for (let i = P.length - 1; i >= 0; i--) if (P[i].j === "elR") P.splice(i, 1);
      add("elR", [0, -0.06, 0], [0.05, 0.07, 0.05], RB, 0x5a1414); add("elR", [0, -0.1, 0], [0.022, 0.08, 0.022], CAP, 0xd8d0b8);
      return P;
    },
    runner() { // Corredor: flaco, polerón con capucha, ojos amarillos
      const { P, add } = zbase({ skin: 0x6a6a52, jacket: 0x5a3a1e, pants: 0x3a3a40, eye: 0xffd21a });
      add("head", [0, 0.2, -0.07], [0.15, 0.15, 0.12], RB, 0x4e3218);
      add("torso", [0, 0.3, 0.135], [0.12, 0.06, 0.01], BX, 0x3a2410, { paint: 1 });
      tear(add, [[-0.08, 0.25], [0.13, 0.4]], 0x6a6a52);
      return P;
    },
    heavy() { // Bruto: obrero enorme con chaleco reflectante y casco partido
      const { P, add } = zbase({ skin: 0x55604a, jacket: 0x4a4e58, pants: 0x2a3040, eye: 0xff3a1a });
      add("torso", [0, 0.45, 0], [0.3, 0.2, 0.18], RB, 0x55604a);
      add("torso", [0, 0.4, 0.005], [0.305, 0.16, 0.182], RB, 0x6e6418);
      for (const y of [0.32, 0.46]) add("torso", [0, y, 0.18], [0.3, 0.015, 0.01], BX, 0x8a8a70, { paint: 1 });
      for (const S of ["L", "R"]) {
        add("sh" + S, [0, -0.05, 0], [0.15, 0.13, 0.14], ELL, 0x55604a);
        add("el" + S, [0, -0.15, 0], [0.11, 0.16, 0.11], CAP, 0x55604a);
        add("el" + S, [0, -0.33, 0.02], [0.12, 0.1, 0.1], RB, 0x4a543e);
      }
      add("head", [0.02, 0.27, 0], [0.15, 0.06, 0.15], ELL, 0xc8a020);
      add("head", [0.08, 0.31, 0.05], [0.05, 0.03, 0.05], BX, 0x2a1a10, { paint: 1 });
      return P;
    },
    spitter() { // Escupidor: garganta hinchada de ácido verde
      const { P, add } = zbase({ skin: 0x5a6a44, jacket: 0x3a4a3a, pants: 0x2a2a30, eye: 0x9aff3a, noJaw: true });
      add("torso", [0, 0.66, 0.06], [0.15, 0.13, 0.14], ELL, 0x6a7a38);
      for (const [x, y] of [[0.08, 0.7], [-0.07, 0.64], [0.02, 0.58], [-0.1, 0.72]])
        add("torso", [x, y, 0.18], [0.025, 0.025, 0.02], RB, 0x9aff3a, { em: 1, paint: 1 });
      add("head", [0, 0.06, 0.09], [0.07, 0.06, 0.06], RB, 0x1a0c08);
      add("head", [0, 0.04, 0.14], [0.05, 0.03, 0.02], BX, 0x9aff3a, { em: 1, paint: 1 });
      add("head", [0.01, -0.06, 0.13], [0.012, 0.08, 0.012], CAP, 0x9aff3a, { em: 1 });
      return P;
    },
    bloater() { // Hinchado: barriga enorme con pústulas
      const { P, add } = zbase({ skin: 0x6a7656, jacket: 0x5a5048, pants: 0x30302a, eye: 0xd8ff40 });
      add("torso", [0, 0.22, 0.1], [0.3, 0.3, 0.29], ELL, 0x6f7a58);
      for (const [x, y, z] of [[0.12, 0.3, 0.33], [-0.15, 0.18, 0.3], [0.02, 0.08, 0.37], [-0.05,
      0.36, 0.33], [0.2, 0.12, 0.25], [-0.22, 0.3, 0.2], [0.1, -0.02, 0.3]]) {
        add("torso", [x, y, z], [0.035, 0.035, 0.035], ELL, 0xd8ff40, { em: 1 });
        add("torso", [x, y, z - 0.005], [0.05, 0.05, 0.04], ELL, 0x4e5a30);
        }
      add("torso", [0, 0.48, 0.05], [0.25, 0.12, 0.17], RB, 0x5a5048);
      return P;
    },
    screamer() { // Gritón: mandíbula enorme abierta y costillas expuestas
      const { P, add } = zbase({ skin: 0x707064, jacket: 0x2a2a30, pants: 0x2a2a30, eye: 0xff2a5a, noJaw: true });
      add("head", [0, 0.04, 0.06], [0.09, 0.1, 0.07], RB, 0x707064);
      add("head", [0, 0.07, 0.12], [0.06, 0.08, 0.02], BX, 0x1a0408, { paint: 1 });
      add("head", [0, 0.07, 0.125], [0.035, 0.05, 0.015], BX, 0xff2a3a, { em: 1, paint: 1 });
      for (const y of [0.14, 0.0]) add("head", [0, y, 0.13], [0.055, 0.008, 0.01], BX, 0xe0d8c0, { paint: 1 });
      for (let i = 0; i < 4; i++)
        for (const sx of [-1, 1]) add("torso", [sx * 0.08, 0.3 + i * 0.06, 0.14], [0.07, 0.012,
      0.01], BX, 0xe0d8c0, { paint: 1 });
      add("torso", [0, 0.38, 0.13], [0.16, 0.14, 0.012], BX, 0x3a0a0e, { paint: 1 });
      return P;
    },
    /* ---------- 14 tipos más (variedad de civiles de Maipú) ---------- */
    guardia() { // Guardia de seguridad: uniforme azul, gorra, radio y luma
      const { P, add } = zbase({ skin: 0x6a6650, jacket: 0x1f2a44, pants: 0x1a2030, eye: 0xff4a2a, boots: 0x101010 });
      add("head", [0, 0.27, 0], [0.142, 0.05, 0.142], RB, 0x1a2236); add("head", [0, 0.235, 0.13], [0.12, 0.012, 0.06], BX, 0x111622);
      add("torso", [0.12, 0.47, 0.137], [0.03, 0.035, 0.01], BX, 0xb8a050, { paint: 1 });
      add("torso", [-0.12, 0.47, 0.137], [0.04, 0.012, 0.01], BX, 0x8a8a8a, { paint: 1 });
      add("torso", [-0.15, 0.06, 0.1], [0.04, 0.05, 0.04], RB, 0x111111);
      add("torso", [0.19, -0.02, 0.05], [0.018, 0.17, 0.018], CAP, 0x111111, { r: [0.25, 0,
      0] });
      add("shL", [0, 0.03, 0.09], [0.03, 0.05, 0.02], BX, 0x222222);
      add("shL", [0.01, 0.09, 0.09], [0.006, 0.04, 0.006], CY, 0x222222);
      add("torso", [0.06, 0.6, 0.07], [0.045, 0.04, 0.035], RB, 0x5a1010); tear(add, [[0.05, 0.33], [-0.1, 0.2]], 0x6a6650);
      return P;
    },
    escolar() { // Escolar: camisa blanca ensangrentada, chaleco gris, corbata y mochila
      const { P, add } = zbase({ skin: 0x707058, jacket: 0xbfbfb4, pants: 0x4a4a55, eye: 0xffd21a, hair: 0x1a1410 });
      add("torso", [0, 0.38, 0.005], [0.24, 0.12, 0.138], RB, 0x4a4a55);
      add("torso", [0, 0.5, 0.14], [0.018, 0.08, 0.01], BX, 0x2a3a6a, { paint: 1 });
      add("torso", [0, 0.38, -0.19], [0.15, 0.17, 0.07], RB, 0x2a5a9a);
      add("torso", [0, 0.3, -0.255], [0.1, 0.05, 0.02], RB, 0x1f4a80);
      for (const s of [-1, 1]) add("torso", [s * 0.1, 0.45, 0.139], [0.018, 0.14, 0.01], BX, 0x2a5a9a, { paint: 1 });
      add("torso", [-0.05, 0.24, 0.134], [0.07, 0.06, 0.012], RB, 0x6a1414, { paint: 1 });
      add("shR", [0, -0.12, 0.08], [0.05, 0.06, 0.02], RB, 0x6a1414, { paint: 1 });
      return P;
    },
    feriante() { // Feriante: delantal, jockey al revés, botas de goma y banano
      const { P, add } = zbase({ skin: 0x6a6a4e, jacket: 0x4a5a6a, pants: 0x2a2a30, eye: 0xff6a2a, boots: 0x1a2a20 });
      add("torso", [0, 0.17, 0.125], [0.19, 0.3, 0.03], RB, 0x7a6a4a);
      add("torso", [0, 0.25, 0.153], [0.12, 0.02, 0.006], BX, 0x5a4a30, { paint: 1 });
      add("head", [0, 0.27, 0], [0.142, 0.05, 0.142], RB, 0x7a2020); add("head", [0, 0.24, -0.13], [0.1, 0.012, 0.06], BX, 0x7a2020);
      for (const S of ["L", "R"]) add("knee" + S, [0, -0.28, 0.01], [0.1, 0.17, 0.1], CAP, 0x1a2a20);
      add("torso", [0.12, 0.02, 0.15], [0.07, 0.05, 0.025], RB, 0x3a2a1a);
      add("torso", [0.12, 0.02, 0.17], [0.05, 0.008, 0.006], BX, 0x8a7a40, { paint: 1 });
      add("elR", [0, -0.2, 0.08], [0.05, 0.05, 0.02], RB, 0x5a1010, { paint: 1 });
      return P;
    },
    abuela() { // Abuela: chal, falda, moño canoso y cartera
      const { P, add } = zbase({ skin: 0x7a7a68, jacket: 0x5a4a5a, pants: 0x3a3040, eye: 0xff3a5a, boots: 0x2a1a14 });
      add("torso", [0, 0.5, -0.01], [0.27, 0.1, 0.16], ELL, 0x6a3a5a);
      add("torso", [0, 0.38, 0.13], [0.15, 0.13, 0.025], RB, 0x6a3a5a);
      for (let i = -3; i <= 3; i++) add("torso", [i * 0.04, 0.25, 0.15], [0.006, 0.03, 0.01], BX, 0x4a2a40, { paint: 1 }); // flecos
      add("torso", [0, -0.13, 0], [0.21, 0.2, 0.16], [0.6, 1], 0x3a3040);
      add("head", [0, 0.26, -0.03], [0.132, 0.07, 0.14], RB, 0x9a9a9a);
      add("head", [0, 0.3, -0.12], [0.05, 0.05, 0.05], ELL, 0x9a9a9a);
      add("elR", [0, -0.32, 0.09], [0.07, 0.06, 0.035], RB, 0x3a2a1a); add("elR", [0, -0.25, 0.09], [0.04, 0.012, 0.01], BX, 0x2a1a10);
      return P;
    },
    metrero() { // Trabajador del metro: overol naranjo con cintas, casco con linterna
      const { P, add } = zbase({ skin: 0x60684e, jacket: 0x8a4e1e, pants: 0x8a4e1e, eye: 0xff5a2a, boots: 0x161616 });
      for (const y of [0.3, 0.45]) add("torso", [0, y, 0.14], [0.24, 0.016, 0.01], BX, 0xb8b8a0, { paint: 1 });
      for (const S of ["L", "R"]) {
        add("knee" + S, [0, -0.15, 0.093], [0.092, 0.014, 0.01], BX, 0xb8b8a0, { paint: 1 });
        add("el" + S, [0, -0.1, 0.08], [0.078, 0.012, 0.01], BX, 0xb8b8a0, { paint: 1 });
      }
      add("head", [0, 0.26, 0], [0.15, 0.085, 0.15], ELL, 0xa89a30);
      add("head", [0, 0.27, 0.145], [0.032, 0.026, 0.02], RB, 0xfff2c0, { em: 1 });
      add("torso", [0.16, 0.05, 0.07], [0.04, 0.06, 0.04], RB, 0x2a2a2a);
      add("torso", [-0.08, 0.15, 0.137], [0.06, 0.07, 0.012], RB, 0x4a1010, { paint: 1 });
      return P;
    },
    delivery() { // Repartidor: casco con visor roto, caja térmica con neón
      const { P, add } = zbase({ skin: 0x68684e, jacket: 0x2e2e34, pants: 0x2a2a30, eye: 0x22e8ff });
      add("head", [0, 0.18, 0], [0.155, 0.16, 0.155], [0.6, 0.8], 0x24242a);
      add("head", [0, 0.19, 0.152], [0.11, 0.05, 0.012], BX, 0x22e8ff, { em: 1, paint: 1 });
      add("head", [0.03, 0.19, 0.162], [0.008, 0.05, 0.006], BX, 0x0a0a0a, { paint: 1 });
      add("torso", [0, 0.42, -0.27], [0.2, 0.2, 0.14], BX, 0x3a3a40);
      add("torso", [0, 0.52, -0.41], [0.19, 0.02, 0.012], BX, 0xff7a1a, { em: 1 });
      for (const s of [-1, 1]) add("torso", [s * 0.2, 0.42, -0.27], [0.012, 0.19, 0.13], BX,
      0x2a2a30);
      add("torso", [0, 0.3, 0.137], [0.2, 0.014, 0.01], BX, 0xff7a1a, { paint: 1 });
      return P;
    },
    punk() { // Punk: cresta de neón, implantes, chaqueta con tachas
      const { P, add } = zbase({ skin: 0x7a7066, jacket: 0x1a1a1e, pants: 0x2a3a5a, eye: 0xff3fae });
      for (let i = 0; i < 6; i++)
        add("head", [0, 0.31 + Math.sin(i * 0.6) * 0.02, -0.11 + i * 0.045], [0.02, 0.055,
      0.024], RB, 0xff3fae, { em: 1 });
      add("head", [-0.12, 0.17, 0.05], [0.02, 0.045, 0.03], BX, 0x22e8ff, { em: 1 });
      add("head", [-0.12, 0.1, 0.02], [0.012, 0.012, 0.012], BX, 0x22e8ff, { em: 1 });
      for (const [x, y] of [[0.15, 0.5], [0.19, 0.42], [-0.15, 0.5], [-0.19, 0.42], [0.1, 0.55],
      [-0.1, 0.55]]) add("torso", [x, y, 0.135], [0.012, 0.012, 0.01], BX, 0xc0c0c0, { paint: 1 });
      for (const S of ["L", "R"]) add("knee" + S, [0, -0.05, 0.088], [0.05, 0.04, 0.01], RB, 0x7a7066, { paint: 1 });
      return P;
    },
    antimotin() { // Antidisturbios: armadura negra, casco y escudo roto
      const { P, add } = zbase({ skin: 0x5a6048, jacket: 0x1e2228, pants: 0x1a1e24, eye: 0xff2a1a, boots: 0x0e0e10 });
      add("torso", [0, 0.42, 0.02], [0.25, 0.16, 0.155], RB, 0x2a3038); add("torso", [0, 0.2, 0.02], [0.2, 0.08, 0.13], RB, 0x2a3038);
      for (const S of ["L", "R"]) {
        add("sh" + S, [0, 0.03, 0], [0.13, 0.08, 0.12], ELL, 0x2a3038);
        add("knee" + S, [0, 0.0, 0.07], [0.075, 0.075, 0.05], RB, 0x2a3038);
      }
      add("head", [0, 0.22, -0.005], [0.152, 0.125, 0.152], ELL, 0x22262c);
      add("head", [0, 0.31, 0.1], [0.13, 0.03, 0.06], RB, 0x3a4a5a);
      add("elL", [0.07, -0.2, 0.08], [0.015, 0.3, 0.2], BX, 0x5a6a7a);
      add("elL", [0.086, -0.2, 0.1], [0.006, 0.16, 0.01], BX, 0x1a1a1a, { paint: 1 });
      add("torso", [0.1, 0.45, 0.176], [0.05, 0.04, 0.01], RB, 0x5a1010, { paint: 1 });
      return P;
    },
    bombero() { // Bombero: chaquetón con cintas, casco de ala ancha y tanque de oxígeno
      const { P, add } = zbase({ skin: 0x5e6650, jacket: 0x4a3e24, pants: 0x4a3e24, eye: 0xff5a1a, boots: 0x111111 });
      for (const y of [0.18, 0.4]) add("torso", [0, y, 0.14], [0.24, 0.018, 0.01], BX, 0xb8b060, { paint: 1 });
      for (const S of ["L", "R"]) {
        add("el" + S, [0, -0.18, 0.082], [0.08, 0.014, 0.01], BX, 0xb8b060, { paint: 1 });
        add("knee" + S, [0, -0.2, 0.093], [0.092, 0.014, 0.01], BX, 0xb8b060, { paint: 1 });
      }
      add("head", [0, 0.25, 0], [0.15, 0.075, 0.15], ELL, 0x8a2a1a); add("head", [0, 0.21, -0.03], [0.19, 0.015, 0.21], CY, 0x8a2a1a);
      add("torso", [0, 0.35, -0.2], [0.07, 0.2, 0.07], CAP, 0x8a8a8a);
      add("torso", [0.05, 0.55, 0.15], [0.06, 0.05, 0.03], RB, 0x2a2a2a);
      return P;
    },
    quemado() { // Quemado: piel carbonizada con grietas de brasa
      const { P, add } = zbase({ skin: 0x241e1a, jacket: 0x1e1a18, pants: 0x2a2420, eye: 0xffa020, boots: 0x141010 });
      const E = [["head", [0.05, 0.2, 0.12], 0.04], ["head", [-0.08, 0.12, 0.11], 0.03], ["torso",
      [0.1, 0.4, 0.13], 0.07], ["torso", [-0.12, 0.25, 0.12], 0.06], ["torso", [0.0, 0.15,
      0.12], 0.05],
        ["elL", [0, -0.15, 0.07], 0.05], ["elR", [0, -0.1, 0.07], 0.05], ["kneeL", [0, -0.1,
        0.085], 0.05], ["hipR", [0, -0.2, 0.095], 0.06], ["torso", [0.05, 0.3, -0.13], 0.07]];
      for (const [j, c, w] of E) add(j, c, [w, 0.008, 0.012], BX, 0xff6a1a, { em: 1, paint: 1, r: [0, 0, (c[0] + c[1]) * 3] });
      tear(add, [[0.1, 0.25], [-0.1, 0.4]], 0x3a1a10);
      return P;
    },
    cloaquero() { // Salido de la alcantarilla: cubierto de lodo que gotea, con una rata al hombro
      const { P, add } = zbase({ skin: 0x4a5a3a, jacket: 0x3a4030, pants: 0x2a3020, eye: 0x9aff3a, boots: 0x1a2014 });
      for (const [j, c, r] of [["head", [0.03, 0.27, 0], 0.11], ["shL", [0, 0.04, 0], 0.11],
      ["torso", [-0.1, 0.5, 0.06], 0.12], ["hipR", [0, -0.35, 0], 0.11]]) add(j, c, [r, r * 0.6,
      r], ELL, 0x2a3a1e);
      for (const [j, x, z] of [["torso", 0.12, 0.13], ["torso", -0.14, 0.12], ["elL", 0.03,
      0.06], ["elR", -0.02, 0.06], ["torso", 0.02, -0.13]])
        add(j, [x, j === "torso" ? 0.0 : -0.38, z], [0.012, 0.08, 0.012], CAP, 0x2a3a1e);
      add("shR", [0, 0.1, 0], [0.05, 0.04, 0.08], RB, 0x4a3e38); add("shR", [0, 0.12, 0.08], [0.03, 0.03, 0.03], RB, 0x5a4a44);
      add("shR", [0.015, 0.13, 0.11], [0.008, 0.008, 0.006], BX, 0xff2a2a, { em: 1, paint: 1 });
      return P;
    },
    reptante() { // Reptante: sin piernas, se arrastra con los brazos
      const { P, add } = zbase({ skin: 0x5a6248, jacket: 0x3a3a40, pants: 0x23262e, eye: 0xff3a1a, hair: 0x2a2018 });
      for (let i = P.length - 1; i >= 0; i--)
        if (/^(hip|knee)/.test(P[i].j) || (P[i].j === "torso" && P[i].c[1] < 0.1 && P[i].col !== 0x4a1010)) P.splice(i,
      1);
      add("torso", [0, 0.07, 0], [0.16, 0.06, 0.11], RB, 0x4a1010); add("torso", [0, -0.02, -0.02], [0.02, 0.1, 0.02], CAP, 0xd8d0b8);
      add("torso", [0.05, -0.03, 0.04], [0.03, 0.1, 0.03], CAP, 0x6a1a1a, { r: [0.4, 0, 0.3] });
      add("torso", [-0.06, -0.01, 0.03], [0.025, 0.08, 0.025], CAP, 0x5a1414, { r: [0.6, 0,
      -0.4] });
      return P;
    },
    cyborg() { // Cyborg: medio cráneo de metal, ojo rojo, brazo mecánico y cables
      const { P, add } = zbase({ skin: 0x5a6048, jacket: 0x2a2e36, pants: 0x22262e, eye: 0xff2a1a });
      add("head", [-0.06, 0.2, 0.02], [0.08, 0.11, 0.12], RB, 0x7a8088);
      add("head", [-0.048, 0.172, 0.14], [0.022, 0.02, 0.01], BX, 0xff2a1a, { em: 1, paint: 1 });
      for (let i = P.length - 1; i >= 0; i--) if (P[i].j === "elR") P.splice(i, 1);
      add("elR", [0, -0.13, 0], [0.055, 0.13, 0.055], CAP, 0x6a7078);
      add("elR", [0, -0.02, 0], [0.05, 0.03, 0.05], ELL, 0xff3a1a, { em: 1 });
      add("elR", [0, -0.31, 0.01], [0.08, 0.08, 0.07], RB, 0x5a6068);
      for (const x of [-0.04, 0, 0.04]) add("elR", [x, -0.42, 0.04], [0.012, 0.05, 0.012],
      CAP, 0x8a9098);
      add("shR", [0, -0.1, 0], [0.085, 0.13, 0.09], CAP, 0x4a5058);
      add("shR", [0, -0.1, 0.09], [0.012, 0.1, 0.01], BX, 0xff3a1a, { em: 1, paint: 1 });
      for (const x of [-0.05, 0.05]) add("torso", [x, 0.4, -0.14], [0.012, 0.2, 0.012], CY, 0x1a1a1a);
      return P;
    },
    enfermera() { // Enfermera: uniforme clínico, mascarilla colgando, moño
      const { P, add } = zbase({ skin: 0x6a6a58, jacket: 0x2a6a6a, pants: 0x2a6a6a, eye: 0xff4a3a, boots: 0xbababa });
      add("head", [0, 0.08, 0.125], [0.075, 0.04, 0.015], RB, 0xa8b8b8, { paint: 1 });
      add("head", [0, 0.25, -0.03], [0.135, 0.07, 0.14], RB, 0x3a2418);
      add("head", [0, 0.27, -0.13], [0.05, 0.05, 0.05], ELL, 0x3a2418);
      add("torso", [0, 0.55, 0.12], [0.08, 0.012, 0.012], BX, 0x2a2a2a, { paint: 1 });
      add("torso", [0.06, 0.42, 0.135], [0.012, 0.1, 0.01], BX, 0x2a2a2a, { paint: 1 });
      add("torso", [-0.1, 0.3, 0.135], [0.08, 0.1, 0.012], RB, 0x5a1010, { paint: 1 });
      add("torso", [0.12, 0.15, 0.13], [0.05, 0.04, 0.012], RB, 0x5a1010, { paint: 1 });
      return P;
    }
  };
  return { VS, RB, BX, ELL, CY, CAP, JOINTS, AB, seg, onE, face, aArms, aLegs, DESIGN };
})();
