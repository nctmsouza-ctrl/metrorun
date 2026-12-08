/* Cyber-Vet · js/juego/zombis.js — modelos de zombis en vóxel HD (3 cm), animación y cadáveres.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa.
   Diseño aprobado en prototipos/ (estilos.js ?estilo=zombis y ?estilo=jefe). Todo va dentro de una función
   para no chocar con nombres globales; solo se exportan zModel, zInfo, zAnimate, zAttack, zCorpse, updCorpses,
   zClearCorpses, zPrewarm y Z_TIPOS. */
"use strict";
const { zModel, zInfo, zAnimate, zAttack, zCorpse, updCorpses, zClearCorpses, zPrewarm, Z_TIPOS, Z_ABOM } = (function () {
  const VS = 0.03, RB = [0.4, 0.4], BX = [0.15, 0.15], ELL = [1, 1], CY = [0.2, 1], CAP = [0.65, 1];
  const JOINTS = { root: [null, 0, 0, 0], torso: ["root", 0, 0.95, 0], head: ["torso", 0, 0.62, 0], shL: ["torso", 0.3, 0.52, 0], shR: ["torso", -0.3, 0.52, 0],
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
    if (o.hair) { add("head", [0, 0.25, -0.02], [0.138, 0.075, 0.145], RB, o.hair); add("head", [0.04, 0.24, 0.1], [0.09, 0.03, 0.04], RB, o.hair); }
    return { P, add };
  }
  // ojos hundidos que brillan, boca, sangre seca y camisa rasgada
  function zbase(o) {
    const r = base(o), { add } = r;
    for (const s of [-1, 1]) { add("head", [s * 0.048, 0.172, 0.118], [0.036, 0.028, 0.024], RB, 0x1a0c0c, { paint: 1 }); add("head", [s * 0.046, 0.172, 0.131], [0.014, 0.012, 0.008], BX, o.eye, { em: 1, paint: 1 }); }
    if (!o.noJaw) { add("head", [0, 0.085, 0.123], [0.055, 0.022, 0.015], BX, 0x2a0808, { paint: 1 }); add("head", [0, 0.098, 0.13], [0.045, 0.006, 0.008], BX, 0xd8d0b0, { paint: 1 }); }
    for (const [j, c, sz] of [["head", [0.07, 0.24, 0.1], 0.03], ["head", [-0.1, 0.1, 0.09], 0.025], ["torso", [0.12, 0.22, 0.13], 0.06], ["torso", [-0.1, 0.5, 0.13], 0.045], ["hipL", [0.05, -0.3, 0.09], 0.05]])
      add(j, c, [sz, sz * 0.8, 0.012], RB, 0x4a1010, { paint: 1 });
    add("torso", [0.04, 0.0, 0.12], [0.12, 0.03, 0.012], BX, 0x1a1414, { paint: 1 });
    return r;
  }
  /* ---------- ayudas para las abominaciones (jefes deformes) ---------- */
  const AB = () => { const P = []; return { P, add: (j, c, s, e, col, x = {}) => P.push(Object.assign({ j, c, s, e, col }, x)) }; };
  // cápsula de a → b (para patas, costillas, cables, tentáculos)
  const _sq = new THREE.Quaternion(), _se = new THREE.Euler(), _sup = new THREE.Vector3(0, 1, 0), _sd = new THREE.Vector3();
  function seg(add, j, a, b, r, col, x = {}) {
    _sd.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = _sd.length(); _sd.normalize(); _sq.setFromUnitVectors(_sup, _sd); _se.setFromQuaternion(_sq, "XYZ");
    add(j, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [r, L / 2 + r * 0.3, r], CAP, col, Object.assign({ r: [_se.x, _se.y, _se.z] }, x));
  }
  // punto sobre la superficie de un elipsoide (centro c, radios R) en la dirección d
  const onE = (c, R, d) => { const l = Math.hypot(d[0], d[1], d[2]); return [c[0] + R[0] * d[0] / l, c[1] + R[1] * d[1] / l, c[2] + R[2] * d[2] / l]; };
  // cara deforme: cráneo, boca abierta con dientes y garganta, ojos que brillan
  function face(add, j, c, s, skin, eye, o = {}) {
    const [x, y, z] = c, g = o.gape || 0.4;
    add(j, c, [s, s * 1.12, s * 0.95], [0.7, 0.8], skin);
    add(j, [x, y - s * 0.42, z + s * 0.68], [s * 0.44, s * g, s * 0.34], ELL, 0x1a0404);
    add(j, [x, y - s * 0.42, z + s * 0.6], [s * 0.24, s * g * 0.6, s * 0.22], ELL, o.throat || 0x6a0a0a, o.throat ? { em: 1 } : {});
    for (let i = -2; i <= 2; i++) { add(j, [x + i * s * 0.15, y - s * 0.12, z + s * 0.86], [s * 0.05, s * 0.11, s * 0.05], CAP, 0xd0c4a4);
      add(j, [x + i * s * 0.14 + s * 0.06, y - s * (0.72 + g * 0.3), z + s * 0.8], [s * 0.045, s * 0.1, s * 0.045], CAP, 0xc0b494); }
    if (o.eyes !== 0) for (const k of [-1, 1]) add(j, [x + k * s * 0.38, y + s * 0.22, z + s * 0.8], [s * 0.13, s * 0.1, s * 0.09], ELL, eye, { em: 1 });
  }
  // piernas gruesas (muslo, pantorrilla, pie deforme)
  function aLegs(add, w, col, foot, o = {}) {
    for (const S of ["L", "R"]) { add("hip" + S, [0, -0.2, 0], [w, 0.27, w * 1.05], CAP, col); add("knee" + S, [0, -0.2, 0], [w * 0.82, 0.24, w * 0.85], CAP, o.shin || col);
      add("knee" + S, [0, -0.43, 0.05], [w * 1.05, 0.07, w * 1.45], RB, foot);
      if (o.toes) for (const t of [-1, 0, 1]) seg(add, "knee" + S, [t * w * 0.5, -0.44, w * 0.9], [t * w * 0.6, -0.48, w * 1.6], 0.02, 0xc0b494); }
  }
  // brazos: hombro, brazo, antebrazo y mano con garras
  function aArms(add, o) {
    for (const S of ["L", "R"]) { const big = o.big && o.big !== (S === "L" ? "R" : "L"), m = big ? o.bigMul || 1.6 : 1;
      add("sh" + S, [0, -0.04, 0], [o.sh * m, o.sh * 0.9 * m, o.sh * m], ELL, o.col);
      add("sh" + S, [0, -0.18, 0], [o.w * m, (o.len || 0.2), o.w * m], CAP, o.col);
      add("el" + S, [0, -0.18 - (o.ext || 0) / 2, 0], [o.w * 0.9 * m, 0.2 + (o.ext || 0) / 2, o.w * 0.9 * m], CAP, o.fore || o.col);
      const hy = -0.38 - (o.ext || 0);
      add("el" + S, [0, hy, 0.01], [o.w * 1.15 * m, o.w * 0.9 * m, o.w * m], RB, o.hand || o.col);
      for (const k of [-1, -0.33, 0.33, 1]) seg(add, "el" + S, [k * o.w * 0.8 * m, hy - o.w * 0.5 * m, 0.03], [k * o.w * 1.2 * m, hy - o.w * m - (o.claw || 0.12), 0.09], 0.018 * Math.sqrt(m), o.clawCol || 0xd8ccb0);
    }
  }
  const tear = (add, list, skin) => { for (const [x, y] of list) add("torso", [x, y, 0.13], [0.05, 0.035, 0.014], RB, skin, { paint: 1 }); };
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
      for (const S of ["L", "R"]) { add("sh" + S, [0, -0.05, 0], [0.15, 0.13, 0.14], ELL, 0x55604a); add("el" + S, [0, -0.15, 0], [0.11, 0.16, 0.11], CAP, 0x55604a); add("el" + S, [0, -0.33, 0.02], [0.12, 0.1, 0.1], RB, 0x4a543e); }
      add("head", [0.02, 0.27, 0], [0.15, 0.06, 0.15], ELL, 0xc8a020); add("head", [0.08, 0.31, 0.05], [0.05, 0.03, 0.05], BX, 0x2a1a10, { paint: 1 });
      return P;
    },
    spitter() { // Escupidor: garganta hinchada de ácido verde
      const { P, add } = zbase({ skin: 0x5a6a44, jacket: 0x3a4a3a, pants: 0x2a2a30, eye: 0x9aff3a, noJaw: true });
      add("torso", [0, 0.66, 0.06], [0.15, 0.13, 0.14], ELL, 0x6a7a38);
      for (const [x, y] of [[0.08, 0.7], [-0.07, 0.64], [0.02, 0.58], [-0.1, 0.72]]) add("torso", [x, y, 0.18], [0.025, 0.025, 0.02], RB, 0x9aff3a, { em: 1, paint: 1 });
      add("head", [0, 0.06, 0.09], [0.07, 0.06, 0.06], RB, 0x1a0c08);
      add("head", [0, 0.04, 0.14], [0.05, 0.03, 0.02], BX, 0x9aff3a, { em: 1, paint: 1 });
      add("head", [0.01, -0.06, 0.13], [0.012, 0.08, 0.012], CAP, 0x9aff3a, { em: 1 });
      return P;
    },
    bloater() { // Hinchado: barriga enorme con pústulas
      const { P, add } = zbase({ skin: 0x6a7656, jacket: 0x5a5048, pants: 0x30302a, eye: 0xd8ff40 });
      add("torso", [0, 0.22, 0.1], [0.3, 0.3, 0.29], ELL, 0x6f7a58);
      for (const [x, y, z] of [[0.12, 0.3, 0.33], [-0.15, 0.18, 0.3], [0.02, 0.08, 0.37], [-0.05, 0.36, 0.33], [0.2, 0.12, 0.25], [-0.22, 0.3, 0.2], [0.1, -0.02, 0.3]]) {
        add("torso", [x, y, z], [0.035, 0.035, 0.035], ELL, 0xd8ff40, { em: 1 }); add("torso", [x, y, z - 0.005], [0.05, 0.05, 0.04], ELL, 0x4e5a30); }
      add("torso", [0, 0.48, 0.05], [0.25, 0.12, 0.17], RB, 0x5a5048);
      return P;
    },
    screamer() { // Gritón: mandíbula enorme abierta y costillas expuestas
      const { P, add } = zbase({ skin: 0x707064, jacket: 0x2a2a30, pants: 0x2a2a30, eye: 0xff2a5a, noJaw: true });
      add("head", [0, 0.04, 0.06], [0.09, 0.1, 0.07], RB, 0x707064);
      add("head", [0, 0.07, 0.12], [0.06, 0.08, 0.02], BX, 0x1a0408, { paint: 1 }); add("head", [0, 0.07, 0.125], [0.035, 0.05, 0.015], BX, 0xff2a3a, { em: 1, paint: 1 });
      for (const y of [0.14, 0.0]) add("head", [0, y, 0.13], [0.055, 0.008, 0.01], BX, 0xe0d8c0, { paint: 1 });
      for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) add("torso", [sx * 0.08, 0.3 + i * 0.06, 0.14], [0.07, 0.012, 0.01], BX, 0xe0d8c0, { paint: 1 });
      add("torso", [0, 0.38, 0.13], [0.16, 0.14, 0.012], BX, 0x3a0a0e, { paint: 1 });
      return P;
    },
    /* ---------- 14 tipos más (variedad de civiles de Maipú) ---------- */
    guardia() { // Guardia de seguridad: uniforme azul, gorra, radio y luma
      const { P, add } = zbase({ skin: 0x6a6650, jacket: 0x1f2a44, pants: 0x1a2030, eye: 0xff4a2a, boots: 0x101010 });
      add("head", [0, 0.27, 0], [0.142, 0.05, 0.142], RB, 0x1a2236); add("head", [0, 0.235, 0.13], [0.12, 0.012, 0.06], BX, 0x111622);
      add("torso", [0.12, 0.47, 0.137], [0.03, 0.035, 0.01], BX, 0xb8a050, { paint: 1 }); add("torso", [-0.12, 0.47, 0.137], [0.04, 0.012, 0.01], BX, 0x8a8a8a, { paint: 1 });
      add("torso", [-0.15, 0.06, 0.1], [0.04, 0.05, 0.04], RB, 0x111111); add("torso", [0.19, -0.02, 0.05], [0.018, 0.17, 0.018], CAP, 0x111111, { r: [0.25, 0, 0] });
      add("shL", [0, 0.03, 0.09], [0.03, 0.05, 0.02], BX, 0x222222); add("shL", [0.01, 0.09, 0.09], [0.006, 0.04, 0.006], CY, 0x222222);
      add("torso", [0.06, 0.6, 0.07], [0.045, 0.04, 0.035], RB, 0x5a1010); tear(add, [[0.05, 0.33], [-0.1, 0.2]], 0x6a6650);
      return P;
    },
    escolar() { // Escolar: camisa blanca ensangrentada, chaleco gris, corbata y mochila
      const { P, add } = zbase({ skin: 0x707058, jacket: 0xbfbfb4, pants: 0x4a4a55, eye: 0xffd21a, hair: 0x1a1410 });
      add("torso", [0, 0.38, 0.005], [0.24, 0.12, 0.138], RB, 0x4a4a55);
      add("torso", [0, 0.5, 0.14], [0.018, 0.08, 0.01], BX, 0x2a3a6a, { paint: 1 });
      add("torso", [0, 0.38, -0.19], [0.15, 0.17, 0.07], RB, 0x2a5a9a); add("torso", [0, 0.3, -0.255], [0.1, 0.05, 0.02], RB, 0x1f4a80);
      for (const s of [-1, 1]) add("torso", [s * 0.1, 0.45, 0.139], [0.018, 0.14, 0.01], BX, 0x2a5a9a, { paint: 1 });
      add("torso", [-0.05, 0.24, 0.134], [0.07, 0.06, 0.012], RB, 0x6a1414, { paint: 1 }); add("shR", [0, -0.12, 0.08], [0.05, 0.06, 0.02], RB, 0x6a1414, { paint: 1 });
      return P;
    },
    feriante() { // Feriante: delantal, jockey al revés, botas de goma y banano
      const { P, add } = zbase({ skin: 0x6a6a4e, jacket: 0x4a5a6a, pants: 0x2a2a30, eye: 0xff6a2a, boots: 0x1a2a20 });
      add("torso", [0, 0.17, 0.125], [0.19, 0.3, 0.03], RB, 0x7a6a4a); add("torso", [0, 0.25, 0.153], [0.12, 0.02, 0.006], BX, 0x5a4a30, { paint: 1 });
      add("head", [0, 0.27, 0], [0.142, 0.05, 0.142], RB, 0x7a2020); add("head", [0, 0.24, -0.13], [0.1, 0.012, 0.06], BX, 0x7a2020);
      for (const S of ["L", "R"]) add("knee" + S, [0, -0.28, 0.01], [0.1, 0.17, 0.1], CAP, 0x1a2a20);
      add("torso", [0.12, 0.02, 0.15], [0.07, 0.05, 0.025], RB, 0x3a2a1a); add("torso", [0.12, 0.02, 0.17], [0.05, 0.008, 0.006], BX, 0x8a7a40, { paint: 1 });
      add("elR", [0, -0.2, 0.08], [0.05, 0.05, 0.02], RB, 0x5a1010, { paint: 1 });
      return P;
    },
    abuela() { // Abuela: chal, falda, moño canoso y cartera
      const { P, add } = zbase({ skin: 0x7a7a68, jacket: 0x5a4a5a, pants: 0x3a3040, eye: 0xff3a5a, boots: 0x2a1a14 });
      add("torso", [0, 0.5, -0.01], [0.27, 0.1, 0.16], ELL, 0x6a3a5a); add("torso", [0, 0.38, 0.13], [0.15, 0.13, 0.025], RB, 0x6a3a5a);
      for (let i = -3; i <= 3; i++) add("torso", [i * 0.04, 0.25, 0.15], [0.006, 0.03, 0.01], BX, 0x4a2a40, { paint: 1 }); // flecos
      add("torso", [0, -0.13, 0], [0.21, 0.2, 0.16], [0.6, 1], 0x3a3040);
      add("head", [0, 0.26, -0.03], [0.132, 0.07, 0.14], RB, 0x9a9a9a); add("head", [0, 0.3, -0.12], [0.05, 0.05, 0.05], ELL, 0x9a9a9a);
      add("elR", [0, -0.32, 0.09], [0.07, 0.06, 0.035], RB, 0x3a2a1a); add("elR", [0, -0.25, 0.09], [0.04, 0.012, 0.01], BX, 0x2a1a10);
      return P;
    },
    metrero() { // Trabajador del metro: overol naranjo con cintas, casco con linterna
      const { P, add } = zbase({ skin: 0x60684e, jacket: 0x8a4e1e, pants: 0x8a4e1e, eye: 0xff5a2a, boots: 0x161616 });
      for (const y of [0.3, 0.45]) add("torso", [0, y, 0.14], [0.24, 0.016, 0.01], BX, 0xb8b8a0, { paint: 1 });
      for (const S of ["L", "R"]) { add("knee" + S, [0, -0.15, 0.093], [0.092, 0.014, 0.01], BX, 0xb8b8a0, { paint: 1 }); add("el" + S, [0, -0.1, 0.08], [0.078, 0.012, 0.01], BX, 0xb8b8a0, { paint: 1 }); }
      add("head", [0, 0.26, 0], [0.15, 0.085, 0.15], ELL, 0xa89a30); add("head", [0, 0.27, 0.145], [0.032, 0.026, 0.02], RB, 0xfff2c0, { em: 1 });
      add("torso", [0.16, 0.05, 0.07], [0.04, 0.06, 0.04], RB, 0x2a2a2a); add("torso", [-0.08, 0.15, 0.137], [0.06, 0.07, 0.012], RB, 0x4a1010, { paint: 1 });
      return P;
    },
    delivery() { // Repartidor: casco con visor roto, caja térmica con neón
      const { P, add } = zbase({ skin: 0x68684e, jacket: 0x2e2e34, pants: 0x2a2a30, eye: 0x22e8ff });
      add("head", [0, 0.18, 0], [0.155, 0.16, 0.155], [0.6, 0.8], 0x24242a);
      add("head", [0, 0.19, 0.152], [0.11, 0.05, 0.012], BX, 0x22e8ff, { em: 1, paint: 1 }); add("head", [0.03, 0.19, 0.162], [0.008, 0.05, 0.006], BX, 0x0a0a0a, { paint: 1 });
      add("torso", [0, 0.42, -0.27], [0.2, 0.2, 0.14], BX, 0x3a3a40);
      add("torso", [0, 0.52, -0.41], [0.19, 0.02, 0.012], BX, 0xff7a1a, { em: 1 }); for (const s of [-1, 1]) add("torso", [s * 0.2, 0.42, -0.27], [0.012, 0.19, 0.13], BX, 0x2a2a30);
      add("torso", [0, 0.3, 0.137], [0.2, 0.014, 0.01], BX, 0xff7a1a, { paint: 1 });
      return P;
    },
    punk() { // Punk: cresta de neón, implantes, chaqueta con tachas
      const { P, add } = zbase({ skin: 0x7a7066, jacket: 0x1a1a1e, pants: 0x2a3a5a, eye: 0xff3fae });
      for (let i = 0; i < 6; i++) add("head", [0, 0.31 + Math.sin(i * 0.6) * 0.02, -0.11 + i * 0.045], [0.02, 0.055, 0.024], RB, 0xff3fae, { em: 1 });
      add("head", [-0.12, 0.17, 0.05], [0.02, 0.045, 0.03], BX, 0x22e8ff, { em: 1 }); add("head", [-0.12, 0.1, 0.02], [0.012, 0.012, 0.012], BX, 0x22e8ff, { em: 1 });
      for (const [x, y] of [[0.15, 0.5], [0.19, 0.42], [-0.15, 0.5], [-0.19, 0.42], [0.1, 0.55], [-0.1, 0.55]]) add("torso", [x, y, 0.135], [0.012, 0.012, 0.01], BX, 0xc0c0c0, { paint: 1 });
      for (const S of ["L", "R"]) add("knee" + S, [0, -0.05, 0.088], [0.05, 0.04, 0.01], RB, 0x7a7066, { paint: 1 });
      return P;
    },
    antimotin() { // Antidisturbios: armadura negra, casco y escudo roto
      const { P, add } = zbase({ skin: 0x5a6048, jacket: 0x1e2228, pants: 0x1a1e24, eye: 0xff2a1a, boots: 0x0e0e10 });
      add("torso", [0, 0.42, 0.02], [0.25, 0.16, 0.155], RB, 0x2a3038); add("torso", [0, 0.2, 0.02], [0.2, 0.08, 0.13], RB, 0x2a3038);
      for (const S of ["L", "R"]) { add("sh" + S, [0, 0.03, 0], [0.13, 0.08, 0.12], ELL, 0x2a3038); add("knee" + S, [0, 0.0, 0.07], [0.075, 0.075, 0.05], RB, 0x2a3038); }
      add("head", [0, 0.22, -0.005], [0.152, 0.125, 0.152], ELL, 0x22262c); add("head", [0, 0.31, 0.1], [0.13, 0.03, 0.06], RB, 0x3a4a5a);
      add("elL", [0.07, -0.2, 0.08], [0.015, 0.3, 0.2], BX, 0x5a6a7a); add("elL", [0.086, -0.2, 0.1], [0.006, 0.16, 0.01], BX, 0x1a1a1a, { paint: 1 });
      add("torso", [0.1, 0.45, 0.176], [0.05, 0.04, 0.01], RB, 0x5a1010, { paint: 1 });
      return P;
    },
    bombero() { // Bombero: chaquetón con cintas, casco de ala ancha y tanque de oxígeno
      const { P, add } = zbase({ skin: 0x5e6650, jacket: 0x4a3e24, pants: 0x4a3e24, eye: 0xff5a1a, boots: 0x111111 });
      for (const y of [0.18, 0.4]) add("torso", [0, y, 0.14], [0.24, 0.018, 0.01], BX, 0xb8b060, { paint: 1 });
      for (const S of ["L", "R"]) { add("el" + S, [0, -0.18, 0.082], [0.08, 0.014, 0.01], BX, 0xb8b060, { paint: 1 }); add("knee" + S, [0, -0.2, 0.093], [0.092, 0.014, 0.01], BX, 0xb8b060, { paint: 1 }); }
      add("head", [0, 0.25, 0], [0.15, 0.075, 0.15], ELL, 0x8a2a1a); add("head", [0, 0.21, -0.03], [0.19, 0.015, 0.21], CY, 0x8a2a1a);
      add("torso", [0, 0.35, -0.2], [0.07, 0.2, 0.07], CAP, 0x8a8a8a); add("torso", [0.05, 0.55, 0.15], [0.06, 0.05, 0.03], RB, 0x2a2a2a);
      return P;
    },
    quemado() { // Quemado: piel carbonizada con grietas de brasa
      const { P, add } = zbase({ skin: 0x241e1a, jacket: 0x1e1a18, pants: 0x2a2420, eye: 0xffa020, boots: 0x141010 });
      const E = [["head", [0.05, 0.2, 0.12], 0.04], ["head", [-0.08, 0.12, 0.11], 0.03], ["torso", [0.1, 0.4, 0.13], 0.07], ["torso", [-0.12, 0.25, 0.12], 0.06], ["torso", [0.0, 0.15, 0.12], 0.05],
        ["elL", [0, -0.15, 0.07], 0.05], ["elR", [0, -0.1, 0.07], 0.05], ["kneeL", [0, -0.1, 0.085], 0.05], ["hipR", [0, -0.2, 0.095], 0.06], ["torso", [0.05, 0.3, -0.13], 0.07]];
      for (const [j, c, w] of E) add(j, c, [w, 0.008, 0.012], BX, 0xff6a1a, { em: 1, paint: 1, r: [0, 0, (c[0] + c[1]) * 3] });
      tear(add, [[0.1, 0.25], [-0.1, 0.4]], 0x3a1a10);
      return P;
    },
    cloaquero() { // Salido de la alcantarilla: cubierto de lodo que gotea, con una rata al hombro
      const { P, add } = zbase({ skin: 0x4a5a3a, jacket: 0x3a4030, pants: 0x2a3020, eye: 0x9aff3a, boots: 0x1a2014 });
      for (const [j, c, r] of [["head", [0.03, 0.27, 0], 0.11], ["shL", [0, 0.04, 0], 0.11], ["torso", [-0.1, 0.5, 0.06], 0.12], ["hipR", [0, -0.35, 0], 0.11]]) add(j, c, [r, r * 0.6, r], ELL, 0x2a3a1e);
      for (const [j, x, z] of [["torso", 0.12, 0.13], ["torso", -0.14, 0.12], ["elL", 0.03, 0.06], ["elR", -0.02, 0.06], ["torso", 0.02, -0.13]]) add(j, [x, j === "torso" ? 0.0 : -0.38, z], [0.012, 0.08, 0.012], CAP, 0x2a3a1e);
      add("shR", [0, 0.1, 0], [0.05, 0.04, 0.08], RB, 0x4a3e38); add("shR", [0, 0.12, 0.08], [0.03, 0.03, 0.03], RB, 0x5a4a44);
      add("shR", [0.015, 0.13, 0.11], [0.008, 0.008, 0.006], BX, 0xff2a2a, { em: 1, paint: 1 });
      return P;
    },
    reptante() { // Reptante: sin piernas, se arrastra con los brazos
      const { P, add } = zbase({ skin: 0x5a6248, jacket: 0x3a3a40, pants: 0x23262e, eye: 0xff3a1a, hair: 0x2a2018 });
      for (let i = P.length - 1; i >= 0; i--) if (/^(hip|knee)/.test(P[i].j) || (P[i].j === "torso" && P[i].c[1] < 0.1 && P[i].col !== 0x4a1010)) P.splice(i, 1);
      add("torso", [0, 0.07, 0], [0.16, 0.06, 0.11], RB, 0x4a1010); add("torso", [0, -0.02, -0.02], [0.02, 0.1, 0.02], CAP, 0xd8d0b8);
      add("torso", [0.05, -0.03, 0.04], [0.03, 0.1, 0.03], CAP, 0x6a1a1a, { r: [0.4, 0, 0.3] }); add("torso", [-0.06, -0.01, 0.03], [0.025, 0.08, 0.025], CAP, 0x5a1414, { r: [0.6, 0, -0.4] });
      return P;
    },
    cyborg() { // Cyborg: medio cráneo de metal, ojo rojo, brazo mecánico y cables
      const { P, add } = zbase({ skin: 0x5a6048, jacket: 0x2a2e36, pants: 0x22262e, eye: 0xff2a1a });
      add("head", [-0.06, 0.2, 0.02], [0.08, 0.11, 0.12], RB, 0x7a8088); add("head", [-0.048, 0.172, 0.14], [0.022, 0.02, 0.01], BX, 0xff2a1a, { em: 1, paint: 1 });
      for (let i = P.length - 1; i >= 0; i--) if (P[i].j === "elR") P.splice(i, 1);
      add("elR", [0, -0.13, 0], [0.055, 0.13, 0.055], CAP, 0x6a7078); add("elR", [0, -0.02, 0], [0.05, 0.03, 0.05], ELL, 0xff3a1a, { em: 1 });
      add("elR", [0, -0.31, 0.01], [0.08, 0.08, 0.07], RB, 0x5a6068); for (const x of [-0.04, 0, 0.04]) add("elR", [x, -0.42, 0.04], [0.012, 0.05, 0.012], CAP, 0x8a9098);
      add("shR", [0, -0.1, 0], [0.085, 0.13, 0.09], CAP, 0x4a5058); add("shR", [0, -0.1, 0.09], [0.012, 0.1, 0.01], BX, 0xff3a1a, { em: 1, paint: 1 });
      for (const x of [-0.05, 0.05]) add("torso", [x, 0.4, -0.14], [0.012, 0.2, 0.012], CY, 0x1a1a1a);
      return P;
    },
    enfermera() { // Enfermera: uniforme clínico, mascarilla colgando, moño
      const { P, add } = zbase({ skin: 0x6a6a58, jacket: 0x2a6a6a, pants: 0x2a6a6a, eye: 0xff4a3a, boots: 0xbababa });
      add("head", [0, 0.08, 0.125], [0.075, 0.04, 0.015], RB, 0xa8b8b8, { paint: 1 });
      add("head", [0, 0.25, -0.03], [0.135, 0.07, 0.14], RB, 0x3a2418); add("head", [0, 0.27, -0.13], [0.05, 0.05, 0.05], ELL, 0x3a2418);
      add("torso", [0, 0.55, 0.12], [0.08, 0.012, 0.012], BX, 0x2a2a2a, { paint: 1 }); add("torso", [0.06, 0.42, 0.135], [0.012, 0.1, 0.01], BX, 0x2a2a2a, { paint: 1 });
      add("torso", [-0.1, 0.3, 0.135], [0.08, 0.1, 0.012], RB, 0x5a1010, { paint: 1 }); add("torso", [0.12, 0.15, 0.13], [0.05, 0.04, 0.012], RB, 0x5a1010, { paint: 1 });
      return P;
    },
    /* ================= ABOMINACIONES (jefes deformes; tamaño y poder en ZI y ABOM) ================= */
    coro() { // "El Coro": una columna de carne con nueve caras que gritan
      const { P, add } = AB(), F = 0x6a4a44, D = 0x3a2626, SK = [0x8a6a5a, 0x7a5a50, 0x9a7a66, 0x6a5048], E = 0xff3a1a;
      add("torso", [0, 0.36, -0.02], [0.37, 0.47, 0.31], ELL, F); add("torso", [0, 0.04, 0], [0.3, 0.2, 0.26], ELL, D); add("torso", [0.05, 0.72, -0.08], [0.28, 0.2, 0.24], ELL, F);
      [[0, 0.56, 0.25, 0.13], [-0.21, 0.42, 0.22, 0.12], [0.22, 0.4, 0.21, 0.12], [-0.11, 0.2, 0.26, 0.11], [0.13, 0.17, 0.25, 0.12], [0, 0.8, 0.14, 0.12], [-0.31, 0.66, 0.06, 0.11], [0.31, 0.68, 0.04, 0.11], [0.02, 0.36, 0.3, 0.1]]
        .forEach(([x, y, z, s], i) => face(add, "torso", [x, y, z], s, SK[i % 4], E, { gape: 0.45 + (i % 3) * 0.1, throat: i % 2 ? 0xff2a10 : 0 }));
      for (const s of [-1, 1]) for (const k of [0, 1]) { const a = [s * (0.15 + k * 0.12), 0.75, -0.2], b = [s * (0.35 + k * 0.2), 1.25 - k * 0.1, -0.42];
        seg(add, "torso", a, b, 0.04, F); for (const f of [-1, 0, 1]) seg(add, "torso", b, [b[0] + f * 0.05, b[1] + 0.14, b[2] - 0.04], 0.013, 0xd0c4a4); }
      for (let i = 0; i < 7; i++) add("torso", [Math.sin(i * 2.3) * 0.3, 0.1 + i * 0.11, -0.2 - Math.cos(i * 1.7) * 0.06], [0.06, 0.05, 0.05], ELL, 0xff5a1a, { em: 1 });
      face(add, "head", [0, 0.14, 0.04], 0.15, 0x8a6a5a, E, { gape: 0.7, throat: 0xff2a10 });
      aArms(add, { sh: 0.14, w: 0.07, col: F, fore: D, len: 0.22, ext: 0.12, claw: 0.2 });
      aLegs(add, 0.15, D, 0x2a1a1a, { toes: 1 });
      return P;
    },
    madre() { // "La Madre": vientre gigante lleno de sacos de ácido que brillan
      const { P, add } = AB(), S = 0x8a7866, V = 0x4a2a3a, G = 0x9aff3a, C = [0, 0.16, 0.12], R = [0.46, 0.44, 0.44];
      add("torso", C, R, ELL, S); add("torso", [0, 0.58, -0.06], [0.27, 0.2, 0.22], ELL, S); add("torso", [0, 0.16, -0.12], [0.36, 0.36, 0.3], ELL, 0x7a6858);
      for (const d of [[0.3, 0.5, 1], [-0.4, 0.2, 1], [0.1, -0.2, 1], [-0.1, 0.6, 0.8], [0.55, -0.1, 0.8], [-0.55, -0.3, 0.7], [0.2, 0.15, 1], [-0.25, -0.5, 0.8], [0.4, -0.55, 0.7], [0.8, 0.3, 0.4], [-0.8, 0.2, 0.4]]) {
        const p = onE(C, R, d), q = onE(C, [R[0] + 0.05, R[1] + 0.05, R[2] + 0.05], d); add("torso", p, [0.075, 0.075, 0.07], ELL, 0x4a5a2a); add("torso", q, [0.045, 0.045, 0.045], ELL, G, { em: 1 }); }
      for (let i = 0; i < 6; i++) { const a = onE(C, R, [Math.sin(i) * 0.6, 0.9, 0.5]), b = onE(C, R, [Math.sin(i * 2.1) * 0.8, -0.3, 1]); seg(add, "torso", a, b, 0.014, V); }
      for (const s of [-1, 0, 1]) add("torso", [s * 0.2, 0.55 - Math.abs(s) * 0.08, -0.32], [0.13, 0.17, 0.12], ELL, 0x7acc30, { em: 1 });
      for (const s of [-1, 1]) { const a = onE(C, R, [s * 0.3, -0.8, 0.6]), b = [s * 0.28, -0.88, 0.62]; seg(add, "torso", a, b, 0.03, V); add("torso", b, [0.09, 0.07, 0.1], ELL, 0x9a6a6a); }
      add("head", [0, 0.08, 0.1], [0.1, 0.12, 0.1], [0.7, 0.8], S); add("head", [0, 0.06, -0.02], [0.14, 0.26, 0.12], RB, 0x0e0c0c);
      for (const k of [-1, 1]) add("head", [k * 0.04, 0.1, 0.19], [0.018, 0.012, 0.01], ELL, G, { em: 1 }); add("head", [0, 0.02, 0.19], [0.03, 0.04, 0.02], ELL, 0x1a0404);
      aArms(add, { sh: 0.09, w: 0.045, col: S, len: 0.22, ext: 0.1, claw: 0.14 });
      aLegs(add, 0.17, S, 0x3a2a2a, { shin: 0x6a5a4a });
      return P;
    },
    tejedor() { // "El Tejedor": cuerpo de araña con seis patas de hueso y una cara al revés
      const { P, add } = AB(), F = 0x3a2a30, B = 0xd0c4a4, E = 0xff2a6a;
      add("torso", [0, 0.25, -0.18], [0.3, 0.22, 0.5], ELL, F); add("torso", [0, 0.42, -0.5], [0.26, 0.24, 0.3], ELL, 0x4a3038); add("torso", [0, 0.2, 0.2], [0.22, 0.2, 0.2], ELL, 0x5a4048);
      for (const s of [-1, 1]) for (const [z, sp] of [[0.12, 0.8], [-0.15, 1], [-0.45, 0.85]]) {
        const a = [s * 0.25, 0.3, z], k = [s * 0.85 * sp, 0.85, z * 1.4 + 0.05], f = [s * 1.15 * sp, -0.93, z * 1.8 + 0.1];
        seg(add, "torso", a, k, 0.05, F); seg(add, "torso", k, f, 0.035, 0x7a7060); add("torso", k, [0.07, 0.07, 0.07], ELL, F); }
      for (let i = 0; i < 6; i++) add("torso", [Math.sin(i * 1.9) * 0.18, 0.5 + (i % 2) * 0.06, -0.3 - i * 0.07], [0.035, 0.035, 0.035], ELL, E, { em: 1 });
      for (let i = 0; i < 5; i++) seg(add, "torso", [0, 0.48, -0.1 - i * 0.12], [0, 0.6, -0.12 - i * 0.12], 0.02, B);
      add("torso", [0, 0.22, 0.4], [0.15, 0.16, 0.08], [0.7, 0.8], 0x8a6a6a); add("torso", [0, 0.3, 0.47], [0.07, 0.04, 0.03], ELL, 0x1a0404);
      for (const k of [-1, 1]) add("torso", [k * 0.06, 0.14, 0.47], [0.02, 0.016, 0.01], ELL, E, { em: 1 });
      add("head", [0, 0.06, 0.06], [0.1, 0.1, 0.12], ELL, F); for (const [x, y] of [[-0.05, 0.1], [0.05, 0.1], [0, 0.15], [-0.08, 0.04], [0.08, 0.04]]) add("head", [x, y, 0.16], [0.018, 0.018, 0.012], ELL, E, { em: 1 });
      for (const k of [-1, 1]) seg(add, "head", [k * 0.05, -0.02, 0.15], [k * 0.03, -0.12, 0.22], 0.018, B);
      aArms(add, { sh: 0.08, w: 0.045, col: F, fore: B, len: 0.22, ext: 0.22, claw: 0.3, clawCol: B });
      aLegs(add, 0.06, F, 0x1a1418);
      return P;
    },
    cosido() { // "El Cosido": varios cuerpos cosidos con grapas, brazos de gorila
      const { P, add } = AB(), A = 0x8a7a6a, Bc = 0x5a6a50, C = 0x6a4a40, M = 0x8a8a92, T = 0x1a1010;
      add("torso", [0.08, 0.38, 0], [0.36, 0.34, 0.3], ELL, A); add("torso", [-0.16, 0.5, -0.04], [0.26, 0.3, 0.27], ELL, Bc); add("torso", [0.02, 0.06, 0.02], [0.3, 0.24, 0.26], ELL, C);
      add("torso", [0.05, 0.75, -0.1], [0.3, 0.16, 0.22], ELL, A);
      for (const [a, b] of [[[-0.05, 0.75, 0.2], [-0.12, 0.1, 0.27]], [[0.3, 0.6, 0.15], [0.32, 0.2, 0.2]], [[-0.3, 0.25, 0.15], [0.28, 0.22, 0.25]]]) {
        seg(add, "torso", a, b, 0.012, T); for (let i = 1; i < 8; i++) { const t = i / 8, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + 0.012]; add("torso", p, [0.035, 0.008, 0.012], BX, M); } }
      for (const s of [-1, 1]) { add("torso", [s * 0.12, 0.74, 0.12], [0.03, 0.03, 0.06], CY, M, { r: [1.57, 0, 0] }); add("torso", [s * 0.12, 0.74, 0.19], [0.04, 0.04, 0.015], CY, 0x5a5a62, { r: [1.57, 0, 0] }); }
      add("torso", [0.2, 0.35, 0.27], [0.1, 0.12, 0.04], BX, 0x4a4e56, { r: [0, 0, 0.3] }); add("torso", [-0.2, 0.1, 0.24], [0.08, 0.07, 0.04], BX, 0x4a4e56);
      add("head", [0, 0.0, 0.08], [0.11, 0.12, 0.11], [0.7, 0.8], A); add("head", [0.045, 0.03, 0.18], [0.035, 0.03, 0.02], ELL, 0xffd030, { em: 1 });
      seg(add, "head", [-0.08, 0.04, 0.17], [-0.02, 0.02, 0.18], 0.008, T); add("head", [0, -0.06, 0.18], [0.06, 0.008, 0.012], BX, T);
      for (let i = -2; i <= 2; i++) add("head", [i * 0.025, -0.06, 0.19], [0.004, 0.022, 0.008], BX, M);
      aArms(add, { sh: 0.22, w: 0.13, col: Bc, fore: A, hand: C, len: 0.2, ext: 0.08, claw: 0.08, big: "R", bigMul: 1.25 });
      for (const S of ["L", "R"]) { add("el" + S, [0, -0.2, 0.12], [0.1, 0.12, 0.03], BX, 0x4a4e56); add("sh" + S, [0, 0.1, 0], [0.15, 0.05, 0.15], RB, 0x4a4e56); }
      aLegs(add, 0.16, C, 0x2a2420, { shin: Bc });
      return P;
    },
    boca() { // "La Boca": el pecho abierto es una boca vertical con costillas de dientes; sin cabeza, solo ojos en tallos
      const { P, add } = AB(), F = 0x5a2a2e, D = 0x2a1012, B = 0xd8ccb0, E = 0xffb020;
      add("torso", [0, 0.38, -0.05], [0.36, 0.5, 0.3], ELL, F); add("torso", [0, 0.05, 0], [0.28, 0.22, 0.25], ELL, D);
      add("torso", [0, 0.4, 0.2], [0.2, 0.4, 0.14], ELL, 0x0e0204); add("torso", [0, 0.4, 0.14], [0.11, 0.26, 0.08], ELL, 0xff2a10, { em: 1 });
      for (let i = 0; i < 8; i++) { const y = 0.1 + i * 0.08, w = 0.2 * Math.sqrt(1 - Math.pow((y - 0.4) / 0.42, 2));
        for (const s of [-1, 1]) seg(add, "torso", [s * (w + 0.06), y, 0.26], [s * (w * 0.25), y - 0.03, 0.31], 0.018, B); }
      seg(add, "torso", [0, 0.15, 0.24], [0.04, -0.25, 0.45], 0.06, 0xb03a4a); seg(add, "torso", [0.04, -0.25, 0.45], [-0.02, -0.55, 0.38], 0.045, 0xb03a4a);
      for (const [x, z] of [[-0.12, 0.05], [0.12, 0.05], [0, -0.05], [-0.22, -0.02], [0.22, -0.03]]) { const t = [x * 1.6, 0.22 + Math.abs(x) * 0.5, z + 0.08];
        seg(add, "head", [x, -0.05, z], t, 0.022, F); add("head", t, [0.04, 0.04, 0.04], ELL, 0xe8e0d0); add("head", [t[0], t[1], t[2] + 0.035], [0.02, 0.02, 0.012], ELL, E, { em: 1 }); }
      add("head", [0, -0.05, 0], [0.13, 0.08, 0.12], ELL, F);
      aArms(add, { sh: 0.13, w: 0.065, col: F, fore: D, len: 0.24, ext: 0.18, claw: 0.22 });
      aLegs(add, 0.14, D, 0x1a0a0a, { toes: 1 });
      return P;
    },
    cableado() { // "El Cableado": carne envuelta en cables de alta tensión, un transformador en el pecho que chispea
      const { P, add } = AB(), F = 0x3a4048, K = 0x0c0c10, M = 0x5a6068, Cy = 0x30e8ff, I = 0xc8c0a8;
      add("torso", [0, 0.38, -0.03], [0.35, 0.42, 0.29], ELL, F); add("torso", [0, 0.05, 0], [0.28, 0.22, 0.25], ELL, 0x2a2e36); add("torso", [0, 0.72, -0.06], [0.28, 0.16, 0.22], ELL, F);
      for (let i = 0; i < 13; i++) { const y = -0.05 + i * 0.065, a = i * 0.9, R = [0.37, 0.44, 0.31];
        const p0 = onE([0, 0.38, -0.03], R, [Math.cos(a), (y - 0.38) * 2, Math.sin(a)]), p1 = onE([0, 0.38, -0.03], R, [Math.cos(a + 2.4), (y + 0.15 - 0.38) * 2, Math.sin(a + 2.4)]);
        seg(add, "torso", p0, p1, 0.038, K); if (i % 3 === 0) add("torso", p1, [0.04, 0.04, 0.04], ELL, Cy, { em: 1 }); }
      add("torso", [0, 0.36, 0.24], [0.15, 0.17, 0.09], BX, M); for (const y of [0.26, 0.36, 0.46]) add("torso", [0, y, 0.335], [0.12, 0.012, 0.01], BX, Cy, { em: 1 });
      for (const [x, y, z] of [[0.2, 0.55, 0.22], [-0.25, 0.3, 0.2], [0.3, 0.15, 0.1], [-0.1, 0.7, 0.18], [0.12, 0.05, 0.24]]) add("torso", [x, y, z], [0.035, 0.035, 0.035], ELL, Cy, { em: 1 });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add("torso", [s * 0.26, 0.82 + i * 0.07, -0.05], [0.06 - i * 0.01, 0.025, 0.06 - i * 0.01], CY, I);
      add("head", [0, 0.1, 0.02], [0.15, 0.16, 0.15], RB, K); add("head", [0, 0.08, 0.1], [0.1, 0.11, 0.08], ELL, 0x1a1c22);
      for (const [x, y] of [[-0.04, 0.12], [0.04, 0.12], [0, 0.05]]) add("head", [x, y, 0.18], [0.02, 0.016, 0.01], ELL, Cy, { em: 1 });
      aArms(add, { sh: 0.15, w: 0.08, col: F, fore: K, len: 0.22, ext: 0.12, claw: 0.1, clawCol: M });
      for (const S of ["L", "R"]) for (const k of [-1, 1]) { seg(add, "el" + S, [k * 0.04, -0.5, 0], [k * 0.09, -1.0, 0.1], 0.016, K); add("el" + S, [k * 0.09, -1.02, 0.1], [0.02, 0.02, 0.02], ELL, Cy, { em: 1 }); }
      aLegs(add, 0.15, 0x2a2e36, K);
      return P;
    },
    colmena() { // "La Colmena": cuerpo lleno de agujeros con larvas que brillan; suelta crías
      const { P, add } = AB(), F = 0x6a5a3a, D = 0x3a2e1e, H = 0x140a04, L = 0xffd040, C = [0, 0.36, -0.04], R = [0.38, 0.46, 0.33];
      add("torso", C, R, ELL, F); add("torso", [0, 0.05, 0], [0.28, 0.22, 0.25], ELL, D); add("torso", [0.1, 0.55, -0.3], [0.3, 0.32, 0.2], ELL, 0x7a6840);
      for (let i = 0; i < 22; i++) { const a = i * 2.39996, y = -0.85 + (i / 21) * 1.7, r = Math.sqrt(1 - y * y), p = onE(C, R, [Math.cos(a) * r, y, Math.sin(a) * r]);
        if (p[2] < -0.2 && i % 3) continue; add("torso", p, [0.065, 0.065, 0.065], ELL, H); if (i % 2) add("torso", onE(C, [R[0] + 0.03, R[1] + 0.03, R[2] + 0.03], [Math.cos(a) * r, y, Math.sin(a) * r]), [0.032, 0.032, 0.032], ELL, L, { em: 1 }); }
      for (let i = 0; i < 9; i++) { const x = -0.12 + (i % 3) * 0.12, y = 0.45 + Math.floor(i / 3) * 0.11; add("torso", [x + 0.1, y, -0.48], [0.055, 0.05, 0.04], CY, D, { r: [1.57, 0, 0] }); add("torso", [x + 0.1, y, -0.5], [0.035, 0.032, 0.03], ELL, i % 2 ? L : H, i % 2 ? { em: 1 } : {}); }
      add("head", [0, 0.12, 0.04], [0.14, 0.15, 0.13], [0.7, 0.8], F);
      for (const [x, y] of [[-0.05, 0.15], [0.06, 0.18], [0, 0.08], [-0.08, 0.05], [0.08, 0.06], [0.02, 0.24]]) { add("head", [x, y, 0.15], [0.028, 0.028, 0.03], ELL, H); add("head", [x, y, 0.16], [0.014, 0.014, 0.012], ELL, L, { em: 1 }); }
      aArms(add, { sh: 0.13, w: 0.07, col: F, fore: D, len: 0.22, ext: 0.1, claw: 0.14 });
      aLegs(add, 0.15, D, 0x1a140a);
      return P;
    },
    desollado() { // "El Desollado": gigante sin piel, músculo al aire, cráneo y garras larguísimas
      const { P, add } = AB(), M = 0x7a1a1a, Q = 0xa83a30, B = 0xe0d4b4, E = 0xff3a1a;
      add("torso", [0, 0.38, 0], [0.22, 0.34, 0.16], ELL, M); add("torso", [0, 0.06, 0], [0.16, 0.16, 0.13], ELL, 0x5a1010); add("torso", [0, 0.6, -0.02], [0.27, 0.14, 0.17], ELL, M);
      for (let i = 0; i < 6; i++) { const y = 0.22 + i * 0.075; for (const s of [-1, 1]) seg(add, "torso", [s * 0.03, y, 0.165], [s * 0.2, y - 0.05, 0.08], 0.014, B); }
      add("torso", [0, 0.36, 0.17], [0.025, 0.24, 0.015], BX, B);
      for (let i = 0; i < 9; i++) add("torso", [0, 0.02 + i * 0.08, -0.16], [0.03, 0.025, 0.03], ELL, B);
      for (const [a, b] of [[[0.1, 0.1, 0.13], [0.15, 0.55, 0.14]], [[-0.1, 0.1, 0.13], [-0.16, 0.5, 0.14]], [[0.05, 0.05, 0.14], [-0.05, 0.05, 0.14]]]) seg(add, "torso", a, b, 0.012, Q);
      add("head", [0, 0.14, 0.02], [0.1, 0.12, 0.11], [0.6, 0.7], B); add("head", [0, 0.2, -0.04], [0.11, 0.08, 0.11], ELL, B);
      for (const k of [-1, 1]) { add("head", [k * 0.04, 0.15, 0.1], [0.032, 0.03, 0.02], ELL, 0x140404); add("head", [k * 0.04, 0.15, 0.11], [0.014, 0.012, 0.01], ELL, E, { em: 1 }); }
      add("head", [0, 0.0, 0.08], [0.07, 0.1, 0.05], RB, B); add("head", [0, 0.0, 0.12], [0.05, 0.07, 0.02], ELL, 0x1a0404);
      for (let i = -2; i <= 2; i++) add("head", [i * 0.02, 0.06, 0.13], [0.007, 0.02, 0.008], CAP, B);
      aArms(add, { sh: 0.09, w: 0.05, col: M, fore: M, hand: Q, len: 0.24, ext: 0.3, claw: 0.38, clawCol: B });
      for (const S of ["L", "R"]) { seg(add, "sh" + S, [0.03, -0.05, 0.05], [0.02, -0.38, 0.05], 0.01, Q); seg(add, "el" + S, [0.02, -0.05, 0.045], [0.02, -0.5, 0.045], 0.01, Q); }
      aLegs(add, 0.085, M, 0x3a0a0a, { toes: 1, shin: 0x6a1414 });
      return P;
    },
    boss() { // Jefe "La Amalgama": cuerpos fundidos con restos de un vagón
      const F = 0x4a2426, G = 0x474d40, B = 0xc8bfa4, P = [], add = (j, c, s, e, col, x = {}) => P.push(Object.assign({ j, c, s, e, col }, x));
      add("torso", [0, 0.35, -0.04], [0.42, 0.4, 0.3], ELL, F); add("torso", [0.05, 0.5, -0.1], [0.36, 0.3, 0.28], ELL, G); add("torso", [-0.12, 0.15, 0.02], [0.3, 0.22, 0.26], ELL, G);
      add("torso", [0, 0.68, -0.15], [0.3, 0.18, 0.22], ELL, F);
      add("torso", [0, 0.2, 0.27], [0.17, 0.11, 0.04], RB, 0x1a0404, { paint: 1 }); add("torso", [0, 0.2, 0.29], [0.1, 0.05, 0.02], RB, 0xff2a1a, { em: 1, paint: 1 });
      for (let i = -3; i <= 3; i++) { add("torso", [i * 0.045, 0.29, 0.27], [0.014, 0.03, 0.012], BX, B, { paint: 1 }); add("torso", [i * 0.045 + 0.02, 0.11, 0.27], [0.014, 0.03, 0.012], BX, B, { paint: 1 }); }
      for (const s of [-1, 1]) add("torso", [s * 0.07 - 0.12, 0.5, 0.29], [0.02, 0.014, 0.01], BX, 0xff5a1a, { em: 1, paint: 1 });
      add("torso", [-0.12, 0.44, 0.285], [0.04, 0.012, 0.01], BX, 0x1a0404, { paint: 1 });
      add("torso", [0.3, 0.72, 0.06], [0.12, 0.13, 0.12], [0.7, 0.8], G, { r: [0, 0, -0.5] });
      for (const s of [-1, 1]) add("torso", [0.3 + s * 0.04, 0.74, 0.175], [0.014, 0.012, 0.01], BX, 0xff5a1a, { em: 1, paint: 1 });
      add("torso", [0.3, 0.66, 0.17], [0.05, 0.02, 0.01], BX, 0x1a0404, { paint: 1 });
      for (let i = 0; i < 6; i++) add("torso", [0.04 * (i % 2 ? 1 : -1), 0.2 + i * 0.1, -0.3 - (i > 2 ? 0.04 : 0)], [0.025, 0.1, 0.025], CAP, B, { r: [-0.7, 0, (i % 2 ? 0.3 : -0.3)] });
      add("torso", [-0.22, 0.42, -0.28], [0.18, 0.26, 0.015], BX, 0x5a6470, { r: [0.25, 0.5, 0.1] });
      add("torso", [-0.22, 0.32, -0.27], [0.18, 0.025, 0.02], BX, 0xffa020, { em: 1, r: [0.25, 0.5, 0.1] });
      for (const [x, y, z] of [[0.25, 0.3, 0.22], [-0.3, 0.45, 0.12], [0.33, 0.5, -0.05], [-0.2, 0.05, 0.22], [0.15, 0.62, 0.15]]) add("torso", [x, y, z], [0.03, 0.03, 0.03], ELL, 0xff7a1a, { em: 1 });
      for (const [y, a] of [[0.3, 0.9], [0.15, 0.5]]) { add("torso", [0.38, y, 0.08], [0.035, 0.17, 0.035], CAP, G, { r: [1.1, 0, -a] }); add("torso", [0.52, y - 0.05, 0.22], [0.04, 0.03, 0.04], RB, 0x5a6448); }
      add("head", [0, 0.12, 0.04], [0.12, 0.13, 0.13], [0.7, 0.8], G); add("head", [0, 0.06, 0.15], [0.07, 0.05, 0.03], RB, 0x1a0404);
      for (const s of [-1, 1]) add("head", [s * 0.045, 0.15, 0.16], [0.016, 0.014, 0.01], BX, 0xff3a1a, { em: 1, paint: 1 });
      add("shR", [0, -0.05, 0], [0.24, 0.22, 0.22], ELL, F); add("shR", [0, -0.2, 0], [0.18, 0.24, 0.18], CAP, G);
      add("elR", [0, -0.2, 0], [0.17, 0.3, 0.17], CAP, F); add("elR", [0, -0.42, 0], [0.24, 0.2, 0.22], RB, G);
      for (const [x, z] of [[0.15, 0.1], [-0.12, 0.14], [0, -0.18], [0.18, -0.08]]) add("elR", [x, -0.48, z], [0.025, 0.11, 0.025], CAP, B, { r: [z * 4, 0, -x * 4] });
      add("shL", [0, -0.05, 0], [0.12, 0.11, 0.11], ELL, G); add("shL", [0, -0.2, 0], [0.07, 0.2, 0.07], CAP, G);
      add("elL", [0, -0.22, 0], [0.06, 0.26, 0.06], CAP, G); for (const x of [-0.04, 0, 0.04]) add("elL", [x, -0.55, 0.03], [0.012, 0.08, 0.012], CAP, B);
      for (const S of ["L", "R"]) { add("hip" + S, [0, -0.22, 0], [0.16, 0.25, 0.16], CAP, F); add("knee" + S, [0, -0.2, 0], [0.13, 0.23, 0.13], CAP, G); add("knee" + S, [0, -0.43, 0.05], [0.15, 0.07, 0.2], RB, 0x4a4438); }
      for (const [x, y, z, r] of [[-0.3, 0.7, 0.05, 0.16], [0.18, 0.05, 0.2, 0.13], [-0.35, 0.2, -0.1, 0.15], [0.12, 0.85, -0.2, 0.12]]) add("torso", [x, y, z], [r, r * 0.9, r], ELL, F);
      for (const [x, y] of [[-0.06, 0.22], [0.05, 0.24], [0.08, 0.17], [-0.08, 0.15], [0, 0.27]]) add("head", [x, y, 0.15], [0.014, 0.012, 0.01], BX, 0xff3a1a, { em: 1, paint: 1 });
      for (let i = -2; i <= 2; i++) add("head", [i * 0.028, 0.035, 0.17], [0.011, 0.03, 0.012], CAP, B);
      return P;
    }
  };

  /* ---------- vóxeles: superelipsoides → caras visibles con color por vértice ---------- */
  const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  const _v = new THREE.Vector3();
  function inside(pr, x, y, z, g) {
    x -= pr.c[0]; y -= pr.c[1]; z -= pr.c[2];
    if (pr.inv) { _v.set(x, y, z).applyMatrix4(pr.inv); x = _v.x; y = _v.y; z = _v.z; }
    const a = Math.abs(x / (pr.s[0] + g)), b = Math.abs(y / (pr.s[1] + g)), c = Math.abs(z / (pr.s[2] + g)), e1 = pr.e[0], e2 = pr.e[1];
    return Math.pow(Math.pow(a, 2 / e2) + Math.pow(c, 2 / e2), e2 / e1) + Math.pow(b, 2 / e1) <= 1;
  }
  // 6 caras: normal, sombreado y 4 esquinas en orden antihorario visto desde afuera
  const FACES = [[1, 0, 0, 0.82], [-1, 0, 0, 0.82], [0, 1, 0, 1], [0, -1, 0, 0.55], [0, 0, 1, 0.92], [0, 0, -1, 0.92]].map(([nx, ny, nz, sh]) => {
    const n = [nx, ny, nz], ax = nx ? 0 : ny ? 1 : 2, t1 = (ax + 1) % 3, t2 = (ax + 2) % 3, q = [];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0]; p[ax] = n[ax]; p[t1] = a; p[t2] = b; q.push(p); }
    const A = q[0], B = q[1], C = q[2], u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    if ((u[1] * w[2] - u[2] * w[1]) * nx + (u[2] * w[0] - u[0] * w[2]) * ny + (u[0] * w[1] - u[1] * w[0]) * nz < 0) q.reverse();
    return { n, sh, q };
  });
  let SEED = 7771; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };
  const _c = new THREE.Color();
  function jointGeo(S, Pn) {
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const p of S) { const r = p.r ? Math.max(...p.s) : 0; for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], p.c[a] - (r || p.s[a])); mx[a] = Math.max(mx[a], p.c[a] + (r || p.s[a])); } }
    const o = mn.map(v => Math.floor(v / VS) * VS), n = mx.map((v, a) => Math.ceil((v - o[a]) / VS) + 1), id = new Int16Array(n[0] * n[1] * n[2]).fill(-1);
    const I = (i, k, l) => (i * n[1] + k) * n[2] + l, empty = (i, k, l) => i < 0 || k < 0 || l < 0 || i >= n[0] || k >= n[1] || l >= n[2] || id[I(i, k, l)] < 0;
    for (let i = 0; i < n[0]; i++) for (let k = 0; k < n[1]; k++) for (let l = 0; l < n[2]; l++) {
      const x = o[0] + (i + 0.5) * VS, y = o[1] + (k + 0.5) * VS, z = o[2] + (l + 0.5) * VS;
      for (let q = S.length - 1; q >= 0; q--) if (inside(S[q], x, y, z, 0)) { id[I(i, k, l)] = q; break; }
    }
    const out = { lit: { p: [], c: [] }, em: { p: [], c: [] } }, h = VS / 2;
    for (let i = 0; i < n[0]; i++) for (let k = 0; k < n[1]; k++) for (let l = 0; l < n[2]; l++) {
      const q = id[I(i, k, l)]; if (q < 0) continue;
      const vis = FACES.filter(F => empty(i + F.n[0], k + F.n[1], l + F.n[2])); if (!vis.length) continue;
      const x = o[0] + (i + 0.5) * VS, y = o[1] + (k + 0.5) * VS, z = o[2] + (l + 0.5) * VS; let pr = S[q];
      for (let t = Pn.length - 1; t >= 0; t--) if (inside(Pn[t], x, y, z, VS * 0.55)) { pr = Pn[t]; break; }
      const T = pr.em ? out.em : out.lit, nz = pr.em ? 1 : 1 + (rnd() - 0.5) * 0.16;
      _c.setHex(pr.col);
      for (const F of vis) { const s = pr.em ? 1 : F.sh * nz;
        for (const p of F.q) { T.p.push(x + p[0] * h, y + p[1] * h, z + p[2] * h); T.c.push(_c.r * s, _c.g * s, _c.b * s); } }
    }
    const mk = T => { if (!T.p.length) return null; const g = new THREE.BufferGeometry(), nv = T.p.length / 3, idx = new (nv > 65000 ? Uint32Array : Uint16Array)(nv / 4 * 6);
      for (let f = 0, v = 0; v < nv; v += 4, f += 6) { idx[f] = v; idx[f + 1] = v + 1; idx[f + 2] = v + 2; idx[f + 3] = v; idx[f + 4] = v + 2; idx[f + 5] = v + 3; }
      g.setAttribute("position", new THREE.Float32BufferAttribute(T.p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(T.c, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
      g.computeVertexNormals(); g.computeBoundingSphere(); return g; };
    return { lit: mk(out.lit), em: mk(out.em) };
  }
  // las normales por vértice se calculan por cara (cada cara tiene sus 4 vértices propios), así que quedan planas
  const CACHE = {};
  function geos(v) {
    if (CACHE[v]) return CACHE[v];
    const P = (DESIGN[v] || DESIGN.walker)(), byJ = {}, res = {};
    for (const pr of P) { if (pr.r) pr.inv = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...pr.r)).invert(); (byJ[pr.j] = byJ[pr.j] || []).push(pr); }
    for (const j in byJ) { const S = byJ[j].filter(p => !p.paint), Pn = byJ[j].filter(p => p.paint); if (S.length) res[j] = jointGeo(S, Pn); }
    return CACHE[v] = res;
  }
  const EMAT = new THREE.MeshBasicMaterial({ vertexColors: true });

  /* ---------- modelo ---------- */
  function zModel(variant) {
    const G = geos(variant), J = {};
    for (const n in JOINTS) { const [par, x, y, z] = JOINTS[n], g = new THREE.Group(); g.position.set(x, y, z); J[n] = g; if (par) J[par].add(g); }
    J.head.scale.setScalar(1.13);
    // el modelo mira hacia +z, pero el juego orienta a los enemigos con atan2(-dx,-dz) (miran hacia -z):
    // se gira 180° dentro de un grupo exterior, que es el que mueve y rota el juego
    const outer = new THREE.Group(); outer.rotation.order = "YXZ"; J.root.rotation.y = Math.PI; outer.add(J.root);
    for (const j in G) { if (G[j].lit) J[j].add(new THREE.Mesh(G[j].lit, voxMat)); if (G[j].em) J[j].add(new THREE.Mesh(G[j].em, EMAT)); }
    return { g: outer, v: variant, gait: zInfo(variant).gait, t: Math.random() * 6, atk: 0, J,
      legs: [{ hip: J.hipL, knee: J.kneeL }, { hip: J.hipR, knee: J.kneeR }], arms: [{ sh: J.shL, el: J.elL }, { sh: J.shR, el: J.elR }], torso: J.torso, head: J.head };
  }
  function zPrewarm() { const L = Object.keys(DESIGN); const step = () => { const v = L.shift(); if (!v) return; geos(v); setTimeout(step, 30); }; setTimeout(step, 200); }

  /* ---------- tipos: andar, vida (multiplicador), velocidad (m/s) y tamaño ---------- */
  const ZI = {
    walker: ["walker", 1, 2.6, 1], runner: ["runner", 0.7, 5, 0.91], heavy: ["heavy", 1.85, 2.1, 1.35],
    spitter: ["spitter", 0.8, 2.4, 1], bloater: ["bloater", 1.4, 1.9, 1.05], screamer: ["screamer", 0.9, 3, 1], boss: ["boss", 1, 4.2, 2.9],
    guardia: ["walker", 1.1, 2.6, 1], escolar: ["runner", 0.6, 5.2, 0.86], feriante: ["walker", 1, 2.5, 1], abuela: ["abuela", 0.7, 2, 0.9],
    metrero: ["walker", 1.1, 2.6, 1.02], delivery: ["runner", 0.75, 5.3, 0.95], punk: ["runner", 0.7, 5, 0.95], antimotin: ["heavy", 2.3, 1.9, 1.15],
    bombero: ["heavy", 1.9, 2.2, 1.2], quemado: ["walker", 1, 2.8, 1], cloaquero: ["walker", 1.3, 2.2, 1], reptante: ["crawler", 0.6, 1.8, 1],
    cyborg: ["heavy", 1.7, 2.5, 1.1], enfermera: ["walker", 0.9, 2.7, 0.95],
    // abominaciones: la vida es un multiplicador de CONFIG.oleadas.abominacionVida
    coro: ["abom", 1.2, 1.9, 2.6], madre: ["abom", 1.4, 1.6, 2.5], tejedor: ["boss", 0.9, 4.4, 2.3], cosido: ["abom", 1.5, 2.2, 2.7],
    boca: ["abom", 1.1, 2.3, 2.7], cableado: ["abom", 1.2, 2.1, 2.7], colmena: ["abom", 1.1, 2, 2.6], desollado: ["boss", 0.9, 3.8, 3.0]
  };
  // nombre, ataques (ZATK en campaign.js, efectos en zataques.js) y golpe al suelo (golpe: true) de cada abominación
  const ABOM = {
    coro: { nombre: "El Coro", ataques: ["orbes", "grito", "llamar"], aviso: "ORBES QUE TE SIGUEN Y GRITOS QUE HAY QUE SALTAR" },
    madre: { nombre: "La Madre", ataques: ["lluviaAcido", "acido", "abanicoAcido"], revienta: true, aviso: "LLUEVE ÁCIDO · NO ESTÉS CERCA CUANDO REVIENTE" },
    tejedor: { nombre: "El Tejedor", ataques: ["salto", "telarana"], aviso: "SALTA SOBRE TI Y TEJE TELARAÑAS" },
    cosido: { nombre: "El Cosido", ataques: ["ondas"], golpe: true, golpeMul: 0.6, aviso: "GOLPES Y ONDAS · SALTA" },
    boca: { nombre: "La Boca", ataques: ["abanico", "succion", "acido"], aviso: "TE TRAGA SI TE ACERCAS" },
    cableado: { nombre: "El Cableado", ataques: ["rayoBajo", "rayoAlto"], golpe: true, golpeR: 1.35, golpeCol: 0x30e8ff, aviso: "RAYOS: SALTA LOS BAJOS, DESLÍZATE BAJO LOS ALTOS" },
    colmena: { nombre: "La Colmena", ataques: ["larvas", "crias"], aviso: "LLUEVEN LARVAS" },
    desollado: { nombre: "El Desollado", ataques: ["puas", "salto"], aviso: "PÚAS EN LÍNEA Y SALTOS" }
  };
  function zInfo(v) { const z = ZI[v] || ZI.walker; return { gait: z[0], hp: z[1], speed: z[2], sc: z[3], h: z[0] === "crawler" ? 0.9 : 1.8, abom: ABOM[v] || null }; }

  /* ---------- animación ---------- */
  // postura por tipo: inclinación del torso, brazos (hombro x) y velocidad de paso
  const GAIT = { walker: [0.25, -1.25, -0.5, 4.4, 1], runner: [0.55, null, null, 9, 1], heavy: [0.2, -0.45, -0.45, 3.2, 1.3], spitter: [0.3, -0.9, -0.3, 4, 1],
    bloater: [0.1, -0.7, -0.7, 3, 1], screamer: [0.15, -0.3, -0.3, 4.4, 1], boss: [0.5, -1.5, -0.35, 2.6, 1], abom: [0.35, -0.55, -0.55, 2.4, 1], abuela: [0.45, -0.6, -0.95, 3.2, 1] };
  function zAttack(e) { if (e.zm) e.zm.atk = 0.5; }
  function zAnimate(e, dt, speed) {
    const m = e.zm, g = m.gait, A = GAIT[g] || GAIT.walker, k = Math.min(1, speed / (g === "runner" ? 4 : 2));
    if (g === "crawler") { // se arrastra: torso casi horizontal, brazos que tiran hacia adelante
      m.t += dt * 3.2 * (0.3 + 0.7 * k); m.atk = Math.max(0, m.atk - dt); const s = Math.sin(m.t), a = m.atk > 0 ? Math.sin((1 - m.atk / 0.5) * Math.PI) : 0;
      m.J.root.position.y = -0.74 + Math.abs(s) * 0.03; m.torso.rotation.set(1.42 - a * 0.25, Math.sin(m.t) * 0.12, Math.sin(m.t * 0.5) * 0.08);
      m.arms[0].sh.rotation.set(-2.6 + s * 0.55 * k - a * 0.4, 0, 0.25); m.arms[1].sh.rotation.set(-2.6 - s * 0.55 * k - a * 0.4, 0, -0.25);
      m.arms[0].el.rotation.x = -0.35 - Math.max(0, s) * 0.5; m.arms[1].el.rotation.x = -0.35 - Math.max(0, -s) * 0.5;
      m.head.rotation.set(-1.15, Math.sin(m.t * 0.4) * 0.3, 0.15); return;
    }
    m.t += dt * A[3] * (0.25 + 0.75 * k); m.atk = Math.max(0, m.atk - dt);
    const t = m.t, s = Math.sin(t), c = Math.cos(t), a = m.atk > 0 ? Math.sin((1 - m.atk / 0.5) * Math.PI) : 0, L = m.legs, R = m.arms;
    L[0].hip.rotation.set(s * 0.5 * k, 0, 0.04); L[1].hip.rotation.set(-s * 0.42 * k, 0, -0.04); // la pierna derecha arrastra un poco
    L[0].knee.rotation.x = 0.12 + Math.max(0, c) * 0.7 * k; L[1].knee.rotation.x = 0.18 + Math.max(0, -c) * 0.5 * k;
    m.torso.rotation.set(A[0] + Math.abs(s) * 0.05 * k + a * 0.4, Math.sin(t * 0.5) * 0.12, Math.sin(t) * 0.07 + 0.04);
    m.head.rotation.set(0.15 - a * 0.3, Math.sin(t * 0.37) * 0.25, 0.28 + Math.sin(t * 0.7) * 0.14);
    if (A[1] === null) { R[0].sh.rotation.set(-0.3 + s * 0.9, 0, 0.15); R[1].sh.rotation.set(-0.3 - s * 0.9, 0, -0.15); R[0].el.rotation.x = R[1].el.rotation.x = -0.9; }
    else { R[0].sh.rotation.set(A[1] + Math.sin(t * 0.5) * 0.12 - a * 1.1, 0, 0.12); R[1].sh.rotation.set(A[2] + Math.sin(t * 0.5 + 1) * 0.12 - a * 1.3, 0, -0.15);
      R[0].el.rotation.x = -0.25 + a * 0.2; R[1].el.rotation.x = -0.35 + a * 0.2; }
    if (g === "screamer") { m.head.rotation.x = -0.5 + Math.sin(t * 3) * 0.05; R[0].sh.rotation.z = 0.5; R[1].sh.rotation.z = -0.5; }
    if (g === "boss" || g === "abom") m.torso.rotation.x += Math.sin(t * 0.5) * 0.06;
  }

  /* ---------- cadáveres: caen, quedan unos segundos y se hunden ---------- */
  const CORPSES = [];
  function zCorpse(e) {
    if (!e.zm) return;
    scene.add(e.g); e.g.visible = true;
    CORPSES.push({ g: e.g, m: e.zm, t: 0, dir: Math.random() < 0.6 ? 1 : -1, y0: e.g.position.y, sc: e.g.scale.x });
    if (CORPSES.length > 24) { const c = CORPSES.shift(); scene.remove(c.g); }
  }
  function updCorpses(dt) {
    for (let i = CORPSES.length - 1; i >= 0; i--) {
      const c = CORPSES[i], m = c.m; c.t += dt;
      const f = Math.min(1, c.t / 0.65), ease = f * f * (3 - 2 * f), bounce = f >= 1 ? Math.max(0, Math.sin((c.t - 0.65) * 18) * 0.04 * Math.max(0, 1 - (c.t - 0.65) * 3)) : 0;
      c.g.rotation.x = c.dir * (Math.PI / 2 - 0.08) * ease + bounce * c.dir;
      c.g.rotation.z *= 0.9;
      c.g.position.y = c.y0 + 0.12 * c.sc * ease - (c.t > 7 ? (c.t - 7) * 0.35 * c.sc : 0);
      for (const a of m.arms) { a.sh.rotation.x += (c.dir * -1.2 - a.sh.rotation.x) * Math.min(1, dt * 6); a.el.rotation.x *= 0.92; }
      for (const l of m.legs) { l.hip.rotation.x *= 0.9; l.knee.rotation.x += (0.25 - l.knee.rotation.x) * Math.min(1, dt * 6); }
      m.head.rotation.z += (0.8 - m.head.rotation.z) * Math.min(1, dt * 5);
      if (c.t > 9) { scene.remove(c.g); CORPSES.splice(i, 1); }
    }
  }
  function zClearCorpses() { for (const c of CORPSES) scene.remove(c.g); CORPSES.length = 0; }
  return { zModel, zInfo, zAnimate, zAttack, zCorpse, updCorpses, zClearCorpses, zPrewarm, Z_TIPOS: Object.keys(ZI).filter(v => v !== "boss" && !ABOM[v]), Z_ABOM: Object.keys(ABOM) };
})();
zPrewarm(); // arma las geometrías de a poco mientras está la pantalla de inicio
