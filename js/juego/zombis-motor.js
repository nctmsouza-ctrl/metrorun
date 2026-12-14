/* Metrorunners · js/juego/zombis-motor.js — malla orgánica de los zombis, animación y cadáveres.
   Script clásico: continuación de js/juego/zombis.js. */
"use strict";
const { zModel, zInfo, zAnimate, zAttack, zCorpse, updCorpses, zClearCorpses, zPrewarm, zDibujar, zMateriales, Z_TIPOS, Z_ABOM } = (function () {
  const { VS, JOINTS, DESIGN } = _Z;
  /* ---------- primitivas: superelipsoides (centro, radios, exponentes, giro) ---------- */
  const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  const _v = new THREE.Vector3();
  function inside(pr, x, y, z, g) {
    x -= pr.c[0]; y -= pr.c[1]; z -= pr.c[2];
    if (pr.inv) { _v.set(x, y, z).applyMatrix4(pr.inv); x = _v.x; y = _v.y; z = _v.z; }
    const a = Math.abs(x / (pr.s[0] + g)), b = Math.abs(y / (pr.s[1] + g)), c = Math.abs(z / (pr.s[2] + g)),
    e1 = pr.e[0], e2 = pr.e[1];
    return Math.pow(Math.pow(a, 2 / e2) + Math.pow(c, 2 / e2), e2 / e1) + Math.pow(b, 2 / e1) <= 1;
  }
  /* ---------- malla orgánica: las primitivas de cada pieza se funden en una superficie suave (campo de distancias + "surface nets").
     Misma grilla que los cubos de antes, pero la piel sale continua, con normales suaves, sombra en los huecos y color por vértice. ---------- */
  let SEED = 7771; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };
  const _c = new THREE.Color(), redondea = e => e < 1 ? 0.3 + 0.7 * e : e, FUNDE = 0.022;
  function dist(pr, x, y, z) {
    x -= pr.c[0]; y -= pr.c[1]; z -= pr.c[2];
    if (pr.inv) { _v.set(x, y, z).applyMatrix4(pr.inv); x = _v.x; y = _v.y; z = _v.z; }
    const s = pr.s, a = Math.abs(x / s[0]), b = Math.abs(y / s[1]), c = Math.abs(z / s[2]);
    if (a > 1.7 || b > 1.7 || c > 1.7) return (Math.max(a, b, c) - 1) * pr.ms;
    return (Math.pow(Math.pow(Math.pow(a, 2 / pr.E2) + Math.pow(c, 2 / pr.E2), pr.E2 / pr.E1) + Math.pow(b, 2 / pr.E1), pr.E1 / 2) - 1) * pr.ms;
  }
  let _q = 0;
  function campo(S, x, y, z) { // distancia (aprox.) a la unión fundida; deja en _q la primitiva más cercana
    let d = 1e9, dm = 1e9;
    for (let i = 0; i < S.length; i++) {
      const di = dist(S[i], x, y, z);
      if (di <= dm + 1e-4) { dm = di; _q = i; }
      const h = Math.max(FUNDE - Math.abs(d - di), 0) / FUNDE; d = Math.min(d, di) - h * h * FUNDE * 0.25;
    }
    return d;
  }
  const ARISTAS = []; for (let c = 0; c < 8; c++) for (const bit of [1, 2, 4]) if (!(c & bit)) ARISTAS.push([c, c | bit]);
  const oscuro = c => ((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11 < 30;
  const bulto = (x, y, z) => Math.sin(x * 23.1 + y * 9.3) * Math.sin(y * 17.7 + z * 14.9) * Math.sin(z * 21.3 + x * 11.1);
  function jointGeo(S, Pn, h, det) {
    // la pintura oscura (cuencas, boca) se talla en la piel; la que brilla (ojos, pústulas) pasa a ser un bulto sólido
    const Hueco = Pn.filter(p => !p.em && oscuro(p.col)), gordo = h * 0.3, Brillo = Pn.filter(p => p.em).map(p => Object.assign({}, p, { s: p.s.map(v => v + gordo) }));
    Pn = Pn.filter(p => !p.em);
    for (const p of Hueco) p.hueco = 1; // lo tallado se pinta oscuro solo adentro, para que la cara no quede entera negra
    for (const p of S.concat(Hueco, Brillo)) { p.E1 = redondea(p.e[0]); p.E2 = redondea(p.e[1]); p.ms = Math.min(p.s[0], p.s[1], p.s[2]); }
    const sup = (x, y, z) => { let d = campo(S, x, y, z) - infla; if (!det) d -= 0.006 * bulto(x, y, z);
      for (let i = 0; i < Hueco.length; i++) d = Math.max(d, -dist(Hueco[i], x, y, z) - 0.011);
      for (let i = 0; i < Brillo.length; i++) d = Math.min(d, dist(Brillo[i], x, y, z)); return d; };
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const p of S) {
      const r = p.r ? Math.max(...p.s) : 0;
      for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], p.c[a] - (r || p.s[a])); mx[a] = Math.max(mx[a], p.c[a] + (r || p.s[a])); }
    }
    const o = mn.map(v => (Math.floor(v / h) - 1) * h), N = mx.map((v, a) => Math.ceil((v - o[a]) / h) + 3), N1 = N[1], N2 = N[2],
      C = (i, k, l) => (i * N1 + k) * N2 + l, D = new Float32Array(N[0] * N1 * N2), infla = det ? h * 0.12 : 0;
    for (let i = 0; i < N[0]; i++) for (let k = 0; k < N1; k++) for (let l = 0; l < N2; l++) D[C(i, k, l)] = sup(o[0] + i * h, o[1] + k * h, o[2] + l * h);
    // un vértice por celda que la superficie cruza, en el promedio de los cruces de sus aristas
    const vid = new Int32Array(D.length).fill(-1), P = [], dv = new Float32Array(8);
    for (let i = 0; i < N[0] - 1; i++) for (let k = 0; k < N1 - 1; k++) for (let l = 0; l < N2 - 1; l++) {
      let neg = 0;
      for (let c = 0; c < 8; c++) { dv[c] = D[C(i + (c & 1), k + ((c >> 1) & 1), l + ((c >> 2) & 1))]; if (dv[c] < 0) neg++; }
      if (!neg || neg === 8) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of ARISTAS) if ((dv[a] < 0) !== (dv[b] < 0)) {
        const t = dv[a] / (dv[a] - dv[b]);
        sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; n++;
      }
      vid[C(i, k, l)] = P.length / 3; P.push(o[0] + (i + sx / n) * h, o[1] + (k + sy / n) * h, o[2] + (l + sz / n) * h);
    }
    if (!P.length) return { lit: null, em: null };
    // un cuadrilátero por arista de la grilla que cruza la superficie, orientado hacia afuera
    const Q = [], eje = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let i = 1; i < N[0] - 1; i++) for (let k = 1; k < N1 - 1; k++) for (let l = 1; l < N2 - 1; l++) {
      const d0 = D[C(i, k, l)];
      for (let a = 0; a < 3; a++) {
        const e = eje[a], d1 = D[C(i + e[0], k + e[1], l + e[2])];
        if ((d0 < 0) === (d1 < 0)) continue;
        const u = eje[(a + 1) % 3], w = eje[(a + 2) % 3], cel = (p, q) => vid[C(i - u[0] * p - w[0] * q, k - u[1] * p - w[1] * q, l - u[2] * p - w[2] * q)],
          v = [cel(1, 1), cel(0, 1), cel(0, 0), cel(1, 0)];
        if (v[0] < 0 || v[1] < 0 || v[2] < 0 || v[3] < 0) continue;
        if (d0 < 0) Q.push(v[0], v[1], v[2], v[3]); else Q.push(v[3], v[2], v[1], v[0]);
      }
    }
    const nv = P.length / 3, idx = new (nv > 65000 ? Uint32Array : Uint16Array)(Q.length / 4 * 6);
    for (let f = 0, q = 0; q < Q.length; q += 4, f += 6) { idx[f] = Q[q]; idx[f + 1] = Q[q + 1]; idx[f + 2] = Q[q + 2]; idx[f + 3] = Q[q]; idx[f + 4] = Q[q + 2]; idx[f + 5] = Q[q + 3]; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals();
    // color: el de la primitiva dueña (o la pintura encima), oscurecido en los huecos y con un grano leve
    const Nn = g.attributes.normal.array, col = new Float32Array(nv * 3), em = new Uint8Array(nv), ec = new Float32Array(nv * 3), al = 0.07, gp = h * 0.55 + 0.008;
    for (let i = 0; i < nv; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = Nn[i * 3], ny = Nn[i * 3 + 1], nz = Nn[i * 3 + 2];
      campo(S, x, y, z); let pr = S[_q];
      const jx = 0.013 * Math.sin(y * 71 + z * 43), jy = 0.013 * Math.sin(x * 63 + z * 51); // bordes irregulares en manchas y parches
      for (let t = Pn.length - 1; t >= 0; t--) if (inside(Pn[t], x + jx, y + jy, z, Pn[t].hueco ? h * 0.22 : gp)) { pr = Pn[t]; break; }
      for (let t = 0; t < Brillo.length; t++) if (dist(Brillo[t], x, y, z) < 0.005) { pr = Brillo[t]; break; }
      const ao = Math.max(0, Math.min(1, campo(S, x + nx * al, y + ny * al, z + nz * al) / al)), k = (0.66 + 0.34 * ao) * (1.04 + rnd() * 0.12) * (0.93 + 0.07 * ny);
      _c.setHex(pr.col);
      if (pr.em) { em[i] = 1; ec[i * 3] = Math.min(1, _c.r * 1.25); ec[i * 3 + 1] = Math.min(1, _c.g * 1.25); ec[i * 3 + 2] = Math.min(1, _c.b * 1.25); }
      const m = pr.em ? 0.55 : k; col[i * 3] = Math.min(1, _c.r * m); col[i * 3 + 1] = Math.min(1, _c.g * m); col[i * 3 + 2] = Math.min(1, _c.b * m);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeBoundingSphere();
    // lo que brilla (ojos, ácido, cables): parche encima de la piel, sin luz
    const EP = [], EC = [], sep = 0.004;
    for (let q = 0; q < Q.length; q += 4) {
      let n = 0, cx = 0, cy = 0, cz = 0, r = 0, gg = 0, bb = 0;
      for (let j = 0; j < 4; j++) { const v = Q[q + j]; if (em[v]) { n++; cx += P[v * 3]; cy += P[v * 3 + 1]; cz += P[v * 3 + 2]; r = ec[v * 3]; gg = ec[v * 3 + 1]; bb = ec[v * 3 + 2]; } }
      if (!n) continue; cx /= n; cy /= n; cz /= n;
      for (let j = 0; j < 4; j++) { const v = Q[q + j], t = em[v] ? 1 : 0.3;
        EP.push(cx + (P[v * 3] - cx) * t + Nn[v * 3] * sep, cy + (P[v * 3 + 1] - cy) * t + Nn[v * 3 + 1] * sep, cz + (P[v * 3 + 2] - cz) * t + Nn[v * 3 + 2] * sep); EC.push(r, gg, bb); }
    }
    let ge = null;
    if (EP.length) {
      const ne = EP.length / 3, ie = new (ne > 65000 ? Uint32Array : Uint16Array)(ne / 4 * 6);
      for (let f = 0, v = 0; v < ne; v += 4, f += 6) { ie[f] = v; ie[f + 1] = v + 1; ie[f + 2] = v + 2; ie[f + 3] = v; ie[f + 4] = v + 2; ie[f + 5] = v + 3; }
      ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(EP, 3)); ge.setAttribute("color", new THREE.Float32BufferAttribute(EC, 3));
      ge.setIndex(new THREE.BufferAttribute(ie, 1)); ge.computeBoundingSphere();
    }
    return { lit: g, em: ge };
  }
  // detalle 0: de cerca · 1: grilla del doble · 2: del triple (distancias en CONFIG.mundo.detalleZombi)
  const CACHE = [{}, {}, {}];
  function geos(v, det = 0) {
    if (CACHE[det][v]) return CACHE[det][v];
    const P = (DESIGN[v] || DESIGN.walker)(), byJ = {}, res = {};
    for (const pr of P) {
      if (pr.r) pr.inv = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...pr.r)).invert();
      (byJ[pr.j] = byJ[pr.j] || []).push(pr);
    }
    // codos y rodillas: una bola en el extremo de la pieza de arriba, para que el miembro no se vea cortado al doblarse
    for (const n in JOINTS) {
      const [par, x, y, z] = JOINTS[n];
      if (!par || par === "root" || par === "torso" || !byJ[n] || !byJ[par]) continue;
      let m = null, dm = 1e9;
      for (const p of byJ[par]) if (!p.paint && !p.em) { const d = Math.hypot(p.c[0] - x, p.c[1] - y, p.c[2] - z) - Math.max(...p.s); if (d < dm) { dm = d; m = p; } }
      if (m && dm < 0.12) { const r = Math.min(m.s[0], m.s[2]) * 0.9; byJ[par].unshift({ j: par, c: [x, y, z], s: [r, r, r], e: [1, 1], col: m.col }); }
    }
    for (const j in byJ) {
      const S = byJ[j].filter(p => !p.paint), Pn = byJ[j].filter(p => p.paint);
      if (S.length) res[j] = jointGeo(S, Pn, VS * (det + 1), det);
    }
    return CACHE[det][v] = res;
  }
  const EMAT = new THREE.MeshBasicMaterial({ vertexColors: true });

  /* ---------- modelo ---------- */
  function zModel(variant) {
    if (variant === "ariete") return arieteModelo();
    if (variant === "sudario") return sudarioModelo();
    if (JEFX[variant]) return JEFX[variant].modelo();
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
  const POZOS = new Map(), Z_LEJOS = 125, Z_DET = CONFIG.mundo.detalleZombi, _dir = new THREE.Vector3();
  function pozo(v, det, j, em) {
    const k = v + det + j + em; let p = POZOS.get(k);
    if (p === undefined) { const g = geos(v, det)[j]?.[em]; POZOS.set(k, p = g ? { g, em, det, m: null, n: 0 } : null); }
    return p;
  }
  function meter(p, M) {
    if (!p.m || p.n >= p.m.userData.cabe) {
      const cabe = p.m ? p.m.userData.cabe * 2 : 16, m = new THREE.InstancedMesh(p.g, p.em === "em" ? EMAT : voxMat, cabe);
      m.userData.cabe = cabe; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.castShadow = m.receiveShadow = p.em === "lit" && p.det < 2;
      if (p.m) { m.instanceMatrix.array.set(p.m.instanceMatrix.array); scene.remove(p.m); p.m.dispose(); }
      scene.add(p.m = m);
    }
    M.toArray(p.m.instanceMatrix.array, 16 * p.n++);
  }
  function poner(g, m) {
    if (!g.visible) return;
    const dx = g.position.x - camera.position.x, dz = g.position.z - camera.position.z, d = Math.hypot(dx, dz);
    if (d > Z_LEJOS || d > 16 && dx * _dir.x + dz * _dir.z < d * 0.4) return; // muy lejos o a la espalda
    const fina = d < Z_DET[0] * Math.max(1, g.scale.x * 0.7) && (g.scale.x > 2 || d <= limFino * (m.fina ? 1.2 : 1)); // 1.2: el que ya la tiene no la suelta al tiro, para que no parpadee; los jefes siempre van finos
    m.fina = fina; const det = fina ? 0 : d < Z_DET[1] ? 1 : 2;
    g.updateMatrixWorld(true);
    for (const j in m.J) for (const em of ["lit", "em"]) { const p = pozo(m.v, det, j, em); if (p) meter(p, m.J[j].matrixWorld); }
  }
  // distancia del zombi número "zombisFinos" más cercano: los de más allá usan la malla media
  const _cerca = []; let limFino = Infinity;
  function medirFinos() {
    _cerca.length = 0; const x = camera.position.x, z = camera.position.z, n = CONFIG.mundo.zombisFinos;
    for (const e of enemies) if (e.zm && !e.isBoss) { const d = Math.hypot(e.x - x, e.z - z); if (d < Z_DET[0]) _cerca.push(d); }
    for (const c of CORPSES) { const d = Math.hypot(c.g.position.x - x, c.g.position.z - z); if (d < Z_DET[0]) _cerca.push(d); }
    limFino = _cerca.length > n ? _cerca.sort((a, b) => a - b)[n - 1] : Infinity;
  }
  function zDibujar() {
    medirFinos();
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
    // abominaciones: la vida es un multiplicador de la vida base
    coro: ["abom", 1.2, 1.9, 2.6], madre: ["abom", 1.4, 1.6, 2.5], tejedor: ["boss", 0.9, 4.4, 2.3], cosido: ["abom", 1.5, 2.2, 2.7],
    ariete: ["ariete", 1, 3.1, 3.7], // jefe con modelo propio (jefe-ariete.js)
    sudario: ["sudario", 1, 2.7, 5], // ídem (jefe-sudario.js)
    tendido: ["tendido", 1, 5, 3.6], ahogado: ["ahogado", 1, 5, 3], // ídem (jefe-tendido.js, jefe-ahogado.js)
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
    if (e.ari) { arieteAnima(e, dt, speed); return; }
    if (e.sud) { sudarioAnima(e, dt); return; }
    if (e.jx) { JEFX[e.jx].anima(e, dt, speed); return; }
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
    if (e.ari) { arieteCae(e); return; }
    if (e.sud) { sudarioCae(e); return; }
    if (e.jx) { JEFX[e.jx].cae(e); return; }
    e.g.visible = true;
    CORPSES.push({ g: e.g, m: e.zm, t: 0, dir: Math.random() < 0.6 ? 1 : -1, y0: e.g.position.y, sc: e.g.scale.x });
    if (CORPSES.length > 60) CORPSES.shift(); 
  }
  function updCorpses(dt) {
    if (!SIN_DIBUJO) { arieteCaidos(dt); sudarioCaidos(dt); for (const n in JEFX) JEFX[n].caidos(dt); }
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
    zModel, zInfo, zAnimate, zAttack, zCorpse, updCorpses, zClearCorpses, zPrewarm, zDibujar, zMateriales: () => [voxMat, EMAT], Z_TIPOS: Object.keys(ZI).filter(v => v !== "boss" && v !== "ariete" && v !== "sudario" && v !== "tendido" && v !== "ahogado" && !ABOM[v]),
    Z_ABOM: Object.keys(ABOM)
  };
})();
zPrewarm(); // arma las geometrías de a poco mientras está la pantalla de inicio

