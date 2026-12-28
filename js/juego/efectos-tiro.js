/* Metrorunners · js/juego/efectos-tiro.js — lo que se VE al disparar: llamarada en la boca del cañón, vainas que saltan, humo y chispas.
   Script clásico: se carga después de js/juego/armas.js. Solo dibuja: no toca daño, cadencia ni munición, y usa Math.random
   (nunca simRnd) para no alterar la simulación compartida en red. */
"use strict";
const FXT = (function () {
  if (SIN_DIBUJO) return { tiro() {}, chispa() {}, humo() {}, upd() {}, alumbra() {}, relampago() {}, boca() {} };
  // llamarada: dos planos cruzados a lo largo del cañón
  const gl = new THREE.PlaneGeometry(0.34, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.42), gl2 = gl.clone().rotateZ(Math.PI / 2);
  const mLl = new THREE.MeshBasicMaterial({ map: TX_LLAMA, color: 0xff9a48, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const llama = new THREE.Group(); llama.add(new THREE.Mesh(gl, mLl), new THREE.Mesh(gl2, mLl));
  const lados = [-1, 1].map(l => { const m = new THREE.Mesh(gl, mLl); m.rotation.y = l * 1.25; m.scale.set(0.55, 1, 0.42); llama.add(m); return m; }); // los gases que salen por los costados: freno de boca, o el tambor del revólver
  llama.visible = false; scene.add(llama); let llamaT = 0, llamaD = 1, brillo = 1;
  // vainas: una sola malla repetida
  const NV = 36, vainas = [], vM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.026, 6).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xffffff }), NV);
  const _m = new THREE.Matrix4(), _z = new THREE.Matrix4().makeScale(0, 0, 0), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3(), _c = new THREE.Color();
  vM.frustumCulled = false; vM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < NV; i++) { vM.setMatrixAt(i, _z); vM.setColorAt(i, _c.setHex(0xc9a24a)); vainas.push({ on: false, p: [0, 0, 0], v: [0, 0, 0], r: [0, 0, 0], w: [0, 0, 0], t: 0, k: 1 }); }
  scene.add(vM); let iv = 0, vivas = false;
  // humo: unas pocas nubes suaves que suben y se abren
  const humos = [];
  for (let i = 0; i < 10; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX_HUMO, color: 0xc9c9c4, transparent: true, depthWrite: false, opacity: 0 }));
    s.visible = false; scene.add(s); humos.push({ s, t: 0, d: 1, v: [0, 0, 0], k: 1 });
  }
  let ih = 0;
  function humo(x, y, z, d, k, o = 1) { // o: opacidad; el del cañón propio pasa por delante de lo que se le dispara
    const h = humos[ih++ % humos.length]; h.s.position.set(x, y, z); h.t = h.d = 0.55 + Math.random() * 0.35; h.k = k; h.o = o;
    h.v[0] = d[0] * 0.7 + (Math.random() - 0.5) * 0.3; h.v[1] = 0.35 + Math.random() * 0.25; h.v[2] = d[2] * 0.7 + (Math.random() - 0.5) * 0.3; h.s.visible = true; h.s.material.rotation = Math.random() * 6.283;
  }
  const CAL = { b9: [0.75, 0xc9a24a], b556: [1.1, 0xc9a24a], b308: [1.5, 0xc9a24a], c12: [2.2, 0x9a2a22], b22: [0.5, 0xc9a24a], b38: [0, 0] }; // 0: la vaina queda dentro del arma
  // a: datos del arma (CONFIG.armas) · b: punta del cañón · d: dirección del tiro
  // id: arma · mio: la disparó el jugador de este PC
  function tiro(a, bx, by, bz, d, id = AR.id, mio = true) {
    if (efectosMudos) return;
    const c = CAL[a.mun]; if (!c) return;
    const f = fogonDe(id), A = mio ? AR.ap : 0, q = CONFIG.fogonazo.apuntando, k = f.tam * 1.5 * (a.sordo ? 0.3 : 1) * lerp(1, q.tam, A);
    llama.position.set(bx, by, bz); llama.lookAt(bx + d[0], by + d[1], bz + d[2]); llama.rotateZ(Math.random() * 3.1416);
    llama.scale.set(k * (0.8 + Math.random() * 0.5), k * (0.8 + Math.random() * 0.5), 1.5 * f.largo * (a.sordo ? 0.3 : 1) * (0.8 + Math.random() * 0.4)); for (const m of lados) m.visible = !!f.lados; mLl.opacity = brillo = (f.brillo || 1) * 0.62 * lerp(1, q.brillo, A); llama.visible = true; llamaT = llamaD = f.dura; fuerzaL = k * lerp(1, q.luz, A); luzP.set(bx + d[0] * q.lejos, by + d[1] * q.lejos, bz + d[2] * q.lejos); // un poco adelante del cañón: pegada a la boca quemaba de blanco la mira del arma
    pDirty = true;
    propio = mio && (FP || AR.mira) ? { f, d: [...d], k, vuelta: Math.random() * 3.1416, nube: true, hebra: a.sordo ? 0 : f.hebra || 0, sig: 0.05 } : null;
    if (!propio) humo(bx + d[0] * 0.15, by + d[1] * 0.15, bz + d[2] * 0.15, d, k, mio ? f.humo : 1); if (!propio && f.humo > 0.5) humo(bx + d[0] * 0.3, by + 0.03, bz + d[2] * 0.3, d, k * 0.8, mio ? f.humo : 1);
    if (!c[0]) return;
    const tarda = VAINA_TARDA[id]; if (tarda) { if (mio) espera = { a, id, t: tarda() }; return; } // bombeo y cerrojo: sale cuando se abre el arma
    vaina(c, bx, by, bz, d, id);
  }
  // el arma propia salta con el tiro en ese mismo cuadro: el fogonazo y el humo van con la boca y no donde estaba antes (la llama quedaba colgando bajo el cañón).
  // La llama ponArma en camara.js, con el arma ya en su sitio · g: el arma · L: m hasta la boca
  let propio = null; const _bo = new THREE.Vector3(), _ad = new THREE.Vector3();
  function boca(g, L, dt) {
    const p = propio; if (!p || !g.visible) return;
    g.localToWorld(_bo.set(0, 0.055, -L)); g.localToWorld(_ad.set(0, 0.055, -L - 1)).sub(_bo).normalize();
    if (llamaT > 0) { llama.position.copy(_bo); llama.lookAt(_bo.x + _ad.x, _bo.y + _ad.y, _bo.z + _ad.z); llama.rotateZ(p.vuelta); fogon.position.copy(_bo).addScaledVector(_ad, p.f.tam * 0.2); }
    const H = CONFIG.fogonazo.propio, ve = lerp(1, CONFIG.fogonazo.apuntando.humo, AR.ap), d = [_ad.x, _ad.y, _ad.z];
    if (p.nube) for (const e of ESTELAS) if (e.fin && e.t > 0) { const x = e.fin[0] - _bo.x, y = e.fin[1] - _bo.y, z = e.fin[2] - _bo.z, l = Math.hypot(x, y, z) || 1; estela(_bo.x, _bo.y, _bo.z, [x / l, y / l, z / l], l, e); }
    if (p.nube) { p.nube = false; for (let i = 0; i < (p.f.humo > 0.5 ? 2 : 1); i++) humo(_bo.x + d[0] * (0.2 + i * 0.35), _bo.y + d[1] * (0.2 + i * 0.35), _bo.z + d[2] * (0.2 + i * 0.35), d, p.k * (1 - 0.2 * i), p.f.humo * H.nube * ve); }
    if ((p.hebra -= dt) > 0) { if ((p.sig -= dt) <= 0) { p.sig = H.cada; humo(_bo.x, _bo.y + 0.01, _bo.z, [d[0] * 0.15, 0, d[2] * 0.15], H.grosor, H.hebra * ve); } } // el hilo que sigue saliendo del cañón caliente
    else if (llamaT <= 0) propio = null;
  }
  let espera = null; const _vd = new THREE.Vector3();
  function vaina(c, bx, by, bz, d, id) {
    // la vaina sale por la derecha del arma, un poco atrás de la boca
    const h = Math.hypot(d[0], d[2]) || 1, rx = -d[2] / h, rz = d[0] / h, L = Math.min(0.55, (ARMAS3D.INFO[id]?.boca || 0.4) * 0.75), i0 = iv++ % NV, v = vainas[i0];
    v.on = true; v.t = 1.6; v.k = c[0]; v.p[0] = bx - d[0] * L + rx * 0.03; v.p[1] = by - d[1] * L + 0.02; v.p[2] = bz - d[2] * L + rz * 0.03;
    const s = 1.6 + Math.random() * 1.2; v.v[0] = rx * s - d[0] * 0.5; v.v[1] = 1.6 + Math.random() * 0.9; v.v[2] = rz * s - d[2] * 0.5;
    for (let i = 0; i < 3; i++) { v.r[i] = Math.random() * 6.28; v.w[i] = (Math.random() - 0.5) * 30; }
    vM.setColorAt(i0, _c.setHex(c[1])); vM.instanceColor.needsUpdate = true; vivas = true;
  }
  // bala contra muro o piso: chispas y polvo
  function chispa(x, y, z, pocas) {
    if (efectosMudos) return;
    puff(x, y, z, pocas ? 1 : 3, 0xffcf8a, 3.4, 2.2, 10, 0.16);
    if (!pocas || Math.random() < 0.3) humo(x, y + 0.05, z, [0, 0, 0], 0.6);
  }
  // la llamarada alumbra alrededor por un instante: toma prestada la luz cercana que menos se nota y la devuelve
  const presta = [];
  function toma(p, alto, col, dist, cae, fuerza) {
    const l = LP.slice(0, -1).filter(q => !presta.some(o => o.l === q.l)).reduce((a, b) => b.l.intensity < a.l.intensity ? b : a).l; presta.push({ l, a: { p: l.position.clone(), c: l.color.clone(), d: l.distance, y: l.decay } });
    l.position.copy(p); l.position.y += alto; l.color.setHex(col); l.distance = dist; l.decay = cae; l.intensity = fuerza;
  }
  function alumbra() {
    for (const { l, a } of presta) { l.position.copy(a.p); l.color.copy(a.c); l.distance = a.d; l.decay = a.y; } presta.length = 0;
    if (llamaT > 0) toma(luzP, 0.1, 0xffb867, 11, 1.6, 1.35 * fuerzaL * llamaT / llamaD);
    if (relT > 0) toma(relS.position, 0.9, relS.material.color.getHex(), relK * 7, 1.1, relK * 1.25 * (relT / relD) ** 2 * (relT / relD > 0.45 && relT / relD < 0.62 ? 0.35 : 1)); // parpadea una vez
  }
  // un estallido de luz que no es de un arma (el rayo del Tendido, una luz que revienta): resplandor corto y el suelo encendido. k: metros
  let relT = 0, relD = 1, relK = 1; const relS = glow(0xcfe4ff, 1, 1, 0); relS.visible = false; relS.renderOrder = 4; scene.add(relS);
  function relampago(x, y, z, col, k, dura) {
    if (efectosMudos) return; relS.position.set(x, y, z); relS.material.color.setHex(col); relK = k; relT = relD = dura; relS.visible = true; relS.scale.setScalar(k * 2.2); relS.material.opacity = 1;
  }
  let fuerzaL = 1; const luzP = new THREE.Vector3();
  function upd(dt) {
    for (const h of humos) if (h.t > 0) h.s.material.color.copy(pLuz.value).multiplyScalar(0.86);
    if (espera && (espera.t -= dt) <= 0) { const e = espera; espera = null; if (AR.id === e.id && !efectosMudos) { const q = bocaArma(); const m = camera.getWorldDirection(_vd); vaina(CAL[e.a.mun], q.x, q.y, q.z, [m.x, m.y, m.z], e.id); } }
    if (relT > 0) { relT -= dt; const q = Math.max(0, relT / relD); relS.material.opacity = q ** 1.6; relS.scale.setScalar(relK * (2.6 - 0.4 * q)); if (relT <= 0) relS.visible = false; }
    if (llamaT > 0) { llamaT -= dt; if (llamaT <= 0) llama.visible = false; else mLl.opacity = brillo * fogonBrilla(llamaT / llamaD); }
    for (const h of humos) if (h.t > 0) {
      h.t -= dt; const f = 1 - h.t / h.d, s = h.s;
      if (h.t <= 0) { s.visible = false; continue; }
      s.position.x += h.v[0] * dt; s.position.y += h.v[1] * dt; s.position.z += h.v[2] * dt; h.v[0] *= 1 - 2.5 * dt; h.v[2] *= 1 - 2.5 * dt;
      s.scale.setScalar((0.2 + f * 0.7) * h.k); s.material.opacity = 0.26 * h.o * (1 - f) * Math.min(1, f * 10);
    }
    if (!vivas) return; vivas = false;
    for (let i = 0; i < NV; i++) {
      const v = vainas[i]; if (!v.on) continue;
      v.t -= dt; if (v.t <= 0) { v.on = false; vM.setMatrixAt(i, _z); continue; }
      vivas = true; v.v[1] -= 9.8 * dt;
      for (let a = 0; a < 3; a++) { v.p[a] += v.v[a] * dt; v.r[a] += v.w[a] * dt; }
      const piso = (typeof st !== "undefined" ? st.y : 0) + 0.012;
      if (v.p[1] < piso) { v.p[1] = piso; if (v.v[1] < -0.6) { v.v[1] *= -0.35; v.v[0] *= 0.5; v.v[2] *= 0.5; for (let a = 0; a < 3; a++) v.w[a] *= 0.5; } else { v.v[0] = v.v[1] = v.v[2] = 0; v.w[0] = v.w[1] = v.w[2] = 0; v.r[0] = 0; } }
      _s.setScalar(v.k * Math.min(1, v.t * 4)); _m.compose(_p.set(v.p[0], v.p[1], v.p[2]), _q.setFromEuler(_e.set(v.r[0], v.r[1], v.r[2])), _s); vM.setMatrixAt(i, _m);
    }
    vM.instanceMatrix.needsUpdate = true;
  }
  return { tiro, chispa, humo, upd, alumbra, relampago, boca };
})();
