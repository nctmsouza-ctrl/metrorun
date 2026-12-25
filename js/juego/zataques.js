/* Metrorunners · js/juego/zataques.js — la base de los ataques que se ven venir: lista en curso, marcas, golpe a quien esté ahí, y dos que usan los jefes:
     onda     pared baja que se expande (sáltala)
     rayo     haz que barre en abanico: bajo (sáltalo) o alto (deslízate por debajo, tecla C)
   Cada jefe agrega los suyos en su archivo; las Pesadillas, en pesadillas-mentes.js.
   Durante el dash (st.dashT > 0) nada de esto hace daño.
   API global: ZA.onda, ZA.rayo, ZA.later, ZA.update(dt), ZA.clear(), ZA.busy(e) (true mientras el ataque obliga al jefe a quedarse quieto).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
// bordes blandos para un cilindro de luz: se apaga donde la superficie queda de canto, así se ve como un haz y no como una barra, y al pasar pegado a la cámara no tapa la imagen. n: cuánto se afina
function hazBlando(m, n) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHazN, vHazV;").replace("#include <project_vertex>", "#include <project_vertex>\nvHazN = normalMatrix * normal; vHazV = mvPosition.xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHazN, vHazV;").replace("#include <opaque_fragment>", `diffuseColor.a *= pow(abs(dot(normalize(vHazN), normalize(vHazV))), ${n.toFixed(1)}) * smoothstep(0.8, 4.0, length(vHazV));\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "haz" + n; return m;
}
const ZA = (function () {
  const L = []; // ataques en curso
  const flat = g => { g.rotateX(-Math.PI / 2); return g; };
  const G = { disc: flat(new THREE.CircleGeometry(1, 40)), ring: flat(new THREE.RingGeometry(0.88,
  1, 48)), wall: new THREE.CylinderGeometry(1, 1, 1, 56, 1, true),
    box: new THREE.BoxGeometry(1, 1, 1), haz: new THREE.CylinderGeometry(0.5, 0.5, 1, 14, 1, true).rotateZ(Math.PI / 2) };
  G.wall.translate(0, 0.5, 0);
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
  const alive = e => !e || enemies.includes(e);
  // apuntar: estado del jugador que persigue e · golpear: se revisa a cada jugador j de players[]
  const pd = (j, x, z) => Math.hypot(j.st.x - x, j.st.z - z);
  const sacudir = k => { for (const j of players) j.st.shake = Math.max(j.st.shake || 0, k); };
  const wrap = a => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
  // x, z: de dónde viene el golpe (y: alto de ese piso); si hay un muro de por medio no llega
  function hit(n, j, x, z, y = 0) { const st = j.st; if (enRed || st.hp <= 0 || st.dashT > 0 || st.invuln > 0 || x !== undefined && golpeTapado(x, y + 1.4, z, st)) return false; if (x !== undefined) danoDe({ x, y, z }); hurt(n, j); return true; }
  const SEEN = {}; // consejo la primera vez que aparece cada ataque
  function hint(k, msg, col) { if (SEEN[k]) return; SEEN[k] = 1; toast(msg, col || "#ffd27a"); }
  function add(a) { a.t = 0; L.push(a); return a; }

  /* ---- onda: pared baja que se expande; se esquiva saltando ---- */
  function onda(x, z, o = {}) {
    const col = o.col || 0xff4a3a, max = o.max || 13, V = o.v || 8, S = o.losa && avpOla({ x, z, y: o.y, alto: o.h || 0.6 }), w = mesh(G.wall, col, 0.55,
    true), g = mesh(G.ring, col, 0.8, true); // losa: en vez de luz, una cresta de pavimento roto
    w.visible = g.visible = !S;
    const y0 = o.y || 0; // y: sobre una azotea, solo a los que están ahí
    w.position.set(x, y0 + Y - 0.05, z); g.position.set(x, y0 + Y, z); const done = new Set(); // jugadores ya golpeados por esta onda
    hint("onda", "¡ONDA EXPANSIVA! · SÁLTALA (ESPACIO)", "#ff8a6a"); tone(90, 40, 0.35, "sawtooth", 0.05);
    return add({ step() {
      const r = 0.6 + V * this.t, f = 1 - r / max; w.scale.set(r, o.h || 0.6, r); g.scale.setScalar(r);
      if (S) S.paso(r, f); w.material.opacity = 0.55 * f + 0.1; g.material.opacity = 0.8 * f + 0.1;
      for (const j of players) {
        const st = j.st; if (done.has(j) || Math.abs(pd(j, x, z) - r) >= 0.55 || !st.onGround || o.y !== undefined && Math.abs(st.y - y0) > 1.6 || !hit(o.dmg || 14, j, x, z, y0)) continue;
        done.add(j);
        const d = pd(j, x, z) || 1;
        st.vx += (st.x - x) / d * 7;
        st.vz += (st.z - z) / d * 7;
      }
      return r < max;
    }, end() { kill(w); kill(g); if (S) S.fin(); } });
  }
  /* ---- rayo que barre: bajo (salta) o alto (deslízate por debajo) ---- */
  function rayo(e, o = {}) {
    const st = objetivoSt(e), high = !!o.alto, col = o.col || (high ? 0xff4af0 : 0x30e8ff), Lb = o.len || 17, T0 = o.wind || 0.85,
    T1 = o.dur || 1.5, sw = o.sweep || 2.6;
    const a0 = Math.atan2(st.z - e.z, st.x - e.x), dir = simRnd() < 0.5 ? 1 : -1, y = high ? 1.5 : 0.42;
    const beam = mesh(G.haz, col, 0.3, true), halo = mesh(G.haz, col, 0, true), stripe = mesh(G.box, col, 0.25, true);
    hazBlando(beam.material, 0.8); hazBlando(halo.material, 2.2); // un tubo de luz, no una barra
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
      beam.scale.set(Lb, on ? 0.2 : 0.06, on ? 0.2 : 0.06);
      halo.scale.set(Lb, 1.1, 1.1);
      stripe.scale.set(Lb, 0.02, on ? 0.5 : 0.25);
      beam.material.opacity = on ? 0.95 : 0.25 + 0.2 * Math.sin(this.t * 30);
      halo.material.opacity = on ? 0.3 : 0;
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
  function later(t, fn) { return add({ step() { if (this.t < t) return true; fn(); return false; } }); }

  // se recorre una copia: si el jugador muere a mitad de un ataque, clear() vacía L dentro del ciclo (antes: "Cannot read properties of undefined (reading 't')")
  function update(dt) { for (const a of L.slice()) { if (!L.includes(a)) continue; a.t += dt; const vivo = a.step(dt);
    if (!vivo && L.includes(a)) { a.end && a.end(); L.splice(L.indexOf(a), 1); } } if (!SIN_DIBUJO) avpPaso(dt); }
  function clear() { for (const a of L) a.end && a.end(); L.length = 0; }
  function busy(e) { for (const a of L) if (a.owner === e && a.lock && a.lock()) return true; return false; }
  return {
    onda, rayo, later, update, clear,
    busy, _: { add, mesh, marker, kill, hit, pd, sacudir, G, Y }, lista: L, // "_": para ataques escritos en otro archivo (jefe-ariete.js)
    get count() { return L.length;
    }
  };
})();
