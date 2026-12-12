/* Cyber-Vet · js/juego/zombis-motor.js — generador de vóxeles, animación y cadáveres.
   Script clásico: continuación de js/juego/zombis.js. */
"use strict";
const { zModel, zInfo, zAnimate, zAttack, zCorpse, updCorpses, zClearCorpses, zPrewarm, zDibujar, Z_TIPOS, Z_ABOM } = (function () {
  const { VS, JOINTS, DESIGN } = _Z;
  /* ---------- vóxeles: superelipsoides → caras visibles con color por vértice ---------- */
  const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  const _v = new THREE.Vector3();
  function inside(pr, x, y, z, g) {
    x -= pr.c[0]; y -= pr.c[1]; z -= pr.c[2];
    if (pr.inv) { _v.set(x, y, z).applyMatrix4(pr.inv); x = _v.x; y = _v.y; z = _v.z; }
    const a = Math.abs(x / (pr.s[0] + g)), b = Math.abs(y / (pr.s[1] + g)), c = Math.abs(z / (pr.s[2] + g)),
    e1 = pr.e[0], e2 = pr.e[1];
    return Math.pow(Math.pow(a, 2 / e2) + Math.pow(c, 2 / e2), e2 / e1) + Math.pow(b, 2 / e1) <= 1;
  }
  // 6 caras: normal, sombreado y 4 esquinas en orden antihorario visto desde afuera
  const FACES = [[1, 0, 0, 0.82], [-1, 0, 0, 0.82], [0, 1, 0, 1], [0, -1, 0, 0.55], [0, 0,
  1, 0.92], [0, 0, -1, 0.92]].map(([nx, ny, nz, sh]) => {
    const n = [nx, ny, nz], ax = nx ? 0 : ny ? 1 : 2, t1 = (ax + 1) % 3, t2 = (ax + 2) % 3, q = [];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0]; p[ax] = n[ax]; p[t1] = a; p[t2] = b; q.push(p); }
    const A = q[0], B = q[1], C = q[2], u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    if ((u[1] * w[2] - u[2] * w[1]) * nx + (u[2] * w[0] - u[0] * w[2]) * ny + (u[0] * w[1] - u[1] * w[0]) * nz < 0) q.reverse();
    return { n, sh, q };
  });
  let SEED = 7771; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };
  const _c = new THREE.Color();
  function jointGeo(S, Pn, VS) {
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const p of S) {
      const r = p.r ? Math.max(...p.s) : 0;
      for (let a = 0; a < 3; a++) {
        mn[a] = Math.min(mn[a], p.c[a] - (r || p.s[a]));
        mx[a] = Math.max(mx[a], p.c[a] + (r || p.s[a]));
      }
    }
    const o = mn.map(v => Math.floor(v / VS) * VS), n = mx.map((v, a) => Math.ceil((v - o[a]) / VS) + 1),
    id = new Int16Array(n[0] * n[1] * n[2]).fill(-1);
    const I = (i, k, l) => (i * n[1] + k) * n[2] + l, empty = (i, k, l) => i < 0 || k < 0 || l < 0 || i >= n[0] || k >= n[1] || l >= n[2] || id[I(i,
    k, l)] < 0;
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
      for (const F of vis) { const s = pr.em ? 1.25 : F.sh * nz;
        for (const p of F.q) { T.p.push(x + p[0] * h, y + p[1] * h, z + p[2] * h); T.c.push(Math.min(1, _c.r * s), Math.min(1, _c.g * s), Math.min(1, _c.b * s)); } }
    }
    const mk = T => { if (!T.p.length) return null;
    const g = new THREE.BufferGeometry(), nv = T.p.length / 3, idx = new (nv > 65000 ? Uint32Array : Uint16Array)(nv / 4 * 6);
      for (let f = 0, v = 0; v < nv; v += 4, f += 6) {
        idx[f] = v;
        idx[f + 1] = v + 1;
        idx[f + 2] = v + 2;
        idx[f + 3] = v;
        idx[f + 4] = v + 2;
        idx[f + 5] = v + 3;
      }
      g.setAttribute("position", new THREE.Float32BufferAttribute(T.p, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(T.c, 3));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      g.computeVertexNormals(); g.computeBoundingSphere(); return g; };
    return { lit: mk(out.lit), em: mk(out.em) };
  }
  // las normales por vértice se calculan por cara (cada cara tiene sus 4 vértices propios), así que quedan planas
  // detalle 0: de cerca · 1: a más de 22 m, cubos del doble · 2: a más de 55 m, del triple (2.600 y 1.200 triángulos en vez de 10.500)
  const CACHE = [{}, {}, {}];
  function geos(v, det = 0) {
    if (CACHE[det][v]) return CACHE[det][v];
    const P = (DESIGN[v] || DESIGN.walker)(), byJ = {}, res = {};
    for (const pr of P) {
      if (pr.r) pr.inv = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...pr.r)).invert();
      (byJ[pr.j] = byJ[pr.j] || []).push(pr);
    }
    for (const j in byJ) {
      const S = byJ[j].filter(p => !p.paint), Pn = byJ[j].filter(p => p.paint);
      if (S.length) res[j] = jointGeo(S, Pn, VS * (det + 1));
    }
    return CACHE[det][v] = res;
  }
  const EMAT = new THREE.MeshBasicMaterial({ vertexColors: true });

  /* ---------- modelo ---------- */
  function zModel(variant) {
    const J = {};
    for (const n in JOINTS) {
      const [par, x, y, z] = JOINTS[n], g = new THREE.Group();
      g.position.set(x, y, z);
      J[n] = g;
      if (par) J[par].add(g);
    }
    J.head.scale.setScalar(1.13);
    // el modelo mira hacia +z, pero el juego orienta a los enemigos con atan2(-dx,-dz) (miran hacia -z):
    // se gira 180° dentro de un grupo exterior, que es el que mueve y rota el juego
    const outer = new THREE.Group(); outer.rotation.order = "YXZ"; J.root.rotation.y = Math.PI; outer.add(J.root);
    return { g: outer, v: variant, gait: zInfo(variant).gait, t: Math.random() * 6, atk: 0, J,
      legs: [{ hip: J.hipL, knee: J.kneeL }, { hip: J.hipR, knee: J.kneeR }], arms: [{ sh: J.shL,
      el: J.elL }, { sh: J.shR, el: J.elR }], torso: J.torso, head: J.head };
  }
  /* ---------- dibujo: los huesos de cada zombi no llevan mallas. Antes de cada cuadro, la misma pieza del mismo tipo de todos los zombis
     se junta en una sola malla repetida (InstancedMesh): 300 zombis cuestan casi las mismas llamadas de dibujo que 30 ---------- */
  const POZOS = new Map(), Z_LEJOS = 125, _dir = new THREE.Vector3();
  function pozo(v, det, j, em) {
    const k = v + det + j + em; let p = POZOS.get(k);
    if (p === undefined) { const g = geos(v, det)[j]?.[em]; POZOS.set(k, p = g ? { g, em, det, m: null, n: 0 } : null); }
    return p;
  }
  function meter(p, M) {
    if (!p.m || p.n >= p.m.userData.cabe) {
      const cabe = p.m ? p.m.userData.cabe * 2 : 16, m = new THREE.InstancedMesh(p.g, p.em === "em" ? EMAT : voxMat, cabe);
      m.userData.cabe = cabe; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.castShadow = m.receiveShadow = p.em === "lit" && p.det === 0;
      if (p.m) { m.instanceMatrix.array.set(p.m.instanceMatrix.array); scene.remove(p.m); p.m.dispose(); }
      scene.add(p.m = m);
    }
    M.toArray(p.m.instanceMatrix.array, 16 * p.n++);
  }
  function poner(g, m) {
    if (!g.visible) return;
    const dx = g.position.x - camera.position.x, dz = g.position.z - camera.position.z, d = Math.hypot(dx, dz);
    if (d > Z_LEJOS || d > 16 && dx * _dir.x + dz * _dir.z < d * 0.4) return; // muy lejos o a la espalda
    const det = d < 22 * Math.max(1, g.scale.x * 0.7) ? 0 : d < 55 ? 1 : 2;
    g.updateMatrixWorld(true);
    for (const j in m.J) for (const em of ["lit", "em"]) { const p = pozo(m.v, det, j, em); if (p) meter(p, m.J[j].matrixWorld); }
  }
  function zDibujar() {
    camera.getWorldDirection(_dir); const l = Math.hypot(_dir.x, _dir.z) || 1; _dir.x /= l; _dir.z /= l;
    for (const p of POZOS.values()) if (p) p.n = 0;
    for (const e of enemies) if (e.zm) poner(e.g, e.zm);
    for (const c of CORPSES) poner(c.g, c.m);
    for (const p of POZOS.values()) if (p && p.m) {
      p.m.visible = p.n > 0; p.m.count = p.n;
      if (p.n) { p.m.instanceMatrix.updateRange.count = p.n * 16; p.m.instanceMatrix.needsUpdate = true; }
    }
  }
  function zPrewarm() {
    if (SIN_DIBUJO) return;
    const L = [0, 1, 2].flatMap(det => Object.keys(DESIGN).map(v => [v, det]));
    const step = () => {
      const q = L.shift();
      if (!q) return;
      geos(...q);
      setTimeout(step, 30);
    };
    setTimeout(step, 200);
  }

  /* ---------- tipos: andar, vida (multiplicador), velocidad (m/s) y tamaño ---------- */
  const ZI = {
    walker: ["walker", 1, 2.6, 1], runner: ["runner", 0.7, 5, 0.91], heavy: ["heavy", 1.85, 2.1, 1.35],
    spitter: ["spitter", 0.8, 2.4, 1], bloater: ["bloater", 1.4, 1.9, 1.05], screamer: ["screamer",
    0.9, 3, 1], boss: ["boss", 1, 4.2, 2.9],
    guardia: ["walker", 1.1, 2.6, 1], escolar: ["runner", 0.6, 5.2, 0.86], feriante: ["walker",
    1, 2.5, 1], abuela: ["abuela", 0.7, 2, 0.9],
    metrero: ["walker", 1.1, 2.6, 1.02], delivery: ["runner", 0.75, 5.3, 0.95], punk: ["runner",
    0.7, 5, 0.95], antimotin: ["heavy", 2.3, 1.9, 1.15],
    bombero: ["heavy", 1.9, 2.2, 1.2], quemado: ["walker", 1, 2.8, 1], cloaquero: ["walker",
    1.3, 2.2, 1], reptante: ["crawler", 0.6, 1.8, 1],
    cyborg: ["heavy", 1.7, 2.5, 1.1], enfermera: ["walker", 0.9, 2.7, 0.95],
    // abominaciones: la vida es un multiplicador de CONFIG.oleadas.abominacionVida
    coro: ["abom", 1.2, 1.9, 2.6], madre: ["abom", 1.4, 1.6, 2.5], tejedor: ["boss", 0.9, 4.4, 2.3], cosido: ["abom", 1.5, 2.2, 2.7],
    boca: ["abom", 1.1, 2.3, 2.7], cableado: ["abom", 1.2, 2.1, 2.7], colmena: ["abom", 1.1,
    2, 2.6], desollado: ["boss", 0.9, 3.8, 3.0]
  };
  // nombre, ataques (efectos en zataques.js) y golpe al suelo (golpe: true) de cada abominación
  const ABOM = {
    coro: { nombre: "El Coro", ataques: ["orbes", "grito", "llamar"], aviso: "ORBES QUE TE SIGUEN Y GRITOS QUE HAY QUE SALTAR" },
    madre: {
      nombre: "La Madre", ataques: ["lluviaAcido", "acido", "abanicoAcido"], revienta: true,
      aviso: "LLUEVE ÁCIDO · NO ESTÉS CERCA CUANDO REVIENTE"
    },
    tejedor: { nombre: "El Tejedor", ataques: ["salto", "telarana"], aviso: "SALTA SOBRE TI Y TEJE TELARAÑAS" },
    cosido: { nombre: "El Cosido", ataques: ["ondas"], golpe: true, golpeMul: 0.6, aviso: "GOLPES Y ONDAS · SALTA" },
    boca: { nombre: "La Boca", ataques: ["abanico", "succion", "acido"], aviso: "TE TRAGA SI TE ACERCAS" },
    cableado: {
      nombre: "El Cableado", ataques: ["rayoBajo", "rayoAlto"], golpe: true, golpeR: 1.35,
      golpeCol: 0x30e8ff, aviso: "RAYOS: SALTA LOS BAJOS, DESLÍZATE BAJO LOS ALTOS"
    },
    colmena: { nombre: "La Colmena", ataques: ["larvas", "crias"], aviso: "LLUEVEN LARVAS" },
    desollado: { nombre: "El Desollado", ataques: ["puas", "salto"], aviso: "PÚAS EN LÍNEA Y SALTOS" }
  };
  function zInfo(v) {
    const z = ZI[v] || ZI.walker;
    return {
      gait: z[0], hp: z[1], speed: z[2], sc: z[3], h: z[0] === "crawler" ? 0.9 : 1.8, abom: ABOM[v] || null
    };
  }

  /* ---------- animación ---------- */
  // postura por tipo: inclinación del torso, brazos (hombro x) y velocidad de paso
  const GAIT = { walker: [0.25, -1.25, -0.5, 4.4, 1], runner: [0.55, null, null, 9, 1], heavy: [0.2,
  -0.45, -0.45, 3.2, 1.3], spitter: [0.3, -0.9, -0.3, 4, 1],
    bloater: [0.1, -0.7, -0.7, 3, 1], screamer: [0.15, -0.3, -0.3, 4.4, 1], boss: [0.5, -1.5,
    -0.35, 2.6, 1], abom: [0.35, -0.55, -0.55, 2.4, 1], abuela: [0.45, -0.6, -0.95, 3.2, 1] };
  function zAttack(e) { if (e.zm) e.zm.atk = 0.5; }
  function zAnimate(e, dt, speed) {
    if (SIN_DIBUJO) { e.zm.atk = Math.max(0, e.zm.atk - dt); return; }
    const m = e.zm, g = m.gait, A = GAIT[g] || GAIT.walker, k = Math.min(1, speed / (g === "runner" ? 4 : 2));
    if (g === "crawler") { // se arrastra: torso casi horizontal, brazos que tiran hacia adelante
      m.t += dt * 3.2 * (0.3 + 0.7 * k);
      m.atk = Math.max(0, m.atk - dt);
      const s = Math.sin(m.t), a = m.atk > 0 ? Math.sin((1 - m.atk / 0.5) * Math.PI) : 0;
      m.J.root.position.y = -0.74 + Math.abs(s) * 0.03;
      m.torso.rotation.set(1.42 - a * 0.25, Math.sin(m.t) * 0.12, Math.sin(m.t * 0.5) * 0.08);
      m.arms[0].sh.rotation.set(-2.6 + s * 0.55 * k - a * 0.4, 0, 0.25);
      m.arms[1].sh.rotation.set(-2.6 - s * 0.55 * k - a * 0.4, 0, -0.25);
      m.arms[0].el.rotation.x = -0.35 - Math.max(0, s) * 0.5; m.arms[1].el.rotation.x = -0.35 - Math.max(0, -s) * 0.5;
      m.head.rotation.set(-1.15, Math.sin(m.t * 0.4) * 0.3, 0.15); return;
    }
    m.t += dt * A[3] * (0.25 + 0.75 * k); m.atk = Math.max(0, m.atk - dt);
    const t = m.t, s = Math.sin(t), c = Math.cos(t), a = m.atk > 0 ? Math.sin((1 - m.atk / 0.5) * Math.PI) : 0, L = m.legs, R = m.arms;
    L[0].hip.rotation.set(s * 0.5 * k, 0, 0.04); L[1].hip.rotation.set(-s * 0.42 * k, 0, -0.04); // la pierna derecha arrastra un poco
    L[0].knee.rotation.x = 0.12 + Math.max(0, c) * 0.7 * k; L[1].knee.rotation.x = 0.18 + Math.max(0, -c) * 0.5 * k;
    m.torso.rotation.set(A[0] + Math.abs(s) * 0.05 * k + a * 0.4, Math.sin(t * 0.5) * 0.12, Math.sin(t) * 0.07 + 0.04);
    m.head.rotation.set(0.15 - a * 0.3, Math.sin(t * 0.37) * 0.25, 0.28 + Math.sin(t * 0.7) * 0.14);
    if (A[1] === null) {
      R[0].sh.rotation.set(-0.3 + s * 0.9, 0, 0.15);
      R[1].sh.rotation.set(-0.3 - s * 0.9, 0, -0.15);
      R[0].el.rotation.x = R[1].el.rotation.x = -0.9;
    }
    else { R[0].sh.rotation.set(A[1] + Math.sin(t * 0.5) * 0.12 - a * 1.1, 0, 0.12);
    R[1].sh.rotation.set(A[2] + Math.sin(t * 0.5 + 1) * 0.12 - a * 1.3, 0, -0.15);
      R[0].el.rotation.x = -0.25 + a * 0.2; R[1].el.rotation.x = -0.35 + a * 0.2; }
    if (g === "screamer") { m.head.rotation.x = -0.5 + Math.sin(t * 3) * 0.05; R[0].sh.rotation.z = 0.5; R[1].sh.rotation.z = -0.5; }
    if (g === "boss" || g === "abom") m.torso.rotation.x += Math.sin(t * 0.5) * 0.06;
  }

  /* ---------- cadáveres: caen, quedan unos segundos y se hunden ---------- */
  const CORPSES = [];
  function zCorpse(e) {
    if (!e.zm || SIN_DIBUJO) return;
    e.g.visible = true;
    CORPSES.push({ g: e.g, m: e.zm, t: 0, dir: Math.random() < 0.6 ? 1 : -1, y0: e.g.position.y, sc: e.g.scale.x });
    if (CORPSES.length > 60) CORPSES.shift(); 
  }
  function updCorpses(dt) {
    for (let i = CORPSES.length - 1; i >= 0; i--) {
      const c = CORPSES[i], m = c.m; c.t += dt;
      const f = Math.min(1, c.t / 0.65), ease = f * f * (3 - 2 * f), bounce = f >= 1 ? Math.max(0,
      Math.sin((c.t - 0.65) * 18) * 0.04 * Math.max(0, 1 - (c.t - 0.65) * 3)) : 0;
      c.g.rotation.x = c.dir * (Math.PI / 2 - 0.08) * ease + bounce * c.dir;
      c.g.rotation.z *= 0.9;
      c.g.position.y = c.y0 + 0.12 * c.sc * ease - (c.t > 7 ? (c.t - 7) * 0.35 * c.sc : 0);
      for (const a of m.arms) { a.sh.rotation.x += (c.dir * -1.2 - a.sh.rotation.x) * Math.min(1, dt * 6); a.el.rotation.x *= 0.92; }
      for (const l of m.legs) { l.hip.rotation.x *= 0.9; l.knee.rotation.x += (0.25 - l.knee.rotation.x) * Math.min(1, dt * 6); }
      m.head.rotation.z += (0.8 - m.head.rotation.z) * Math.min(1, dt * 5);
      if (c.t > 9) CORPSES.splice(i, 1);
    }
  }
  function zClearCorpses() { CORPSES.length = 0; }
  return {
    zModel, zInfo, zAnimate, zAttack, zCorpse, updCorpses, zClearCorpses, zPrewarm, zDibujar, Z_TIPOS: Object.keys(ZI).filter(v => v !== "boss" && !ABOM[v]),
    Z_ABOM: Object.keys(ABOM)
  };
})();
zPrewarm(); // arma las geometrías de a poco mientras está la pantalla de inicio

