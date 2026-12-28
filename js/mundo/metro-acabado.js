/* Metrorunners · mundo/metro-acabado.js — une las mallas quietas de PM-01 y del túnel para que se dibujen de una vez (metro-real.js, metro-niveles.js).
   Script clásico: el orden de carga de index.html importa. */
"use strict";
const METRO_ACABADO = (function () {
  function junta(THREE, lista) {
    let nv = 0, ni = 0;
    for (const g of lista) { nv += g.attributes.position.count; ni += g.index.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni);
    let v = 0, i = 0;
    for (const g of lista) {
      P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); U.set(g.attributes.uv.array, v * 2);
      for (let k = 0; k < g.index.count; k++) I[i++] = g.index.array[k] + v;
      v += g.attributes.position.count; g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(P, 3));
    out.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    out.setAttribute("uv", new THREE.BufferAttribute(U, 2));
    out.setIndex(new THREE.BufferAttribute(I, 1));
    out.computeBoundingSphere();
    return out;
  }
  // une las piezas quietas (userData.une) del mismo material y nivel: cientos de mallas pasan a unas pocas. Los vidrios también: son del mismo color, así que da lo mismo cuál se pinte primero.
  // No junta materiales distintos que se ven igual: se probó en el PC de Matías junto con otros cambios y PM-01 bajó de 97 a 86 fps (2026-12-27)
  function unir(THREE, group, quietas) {
    const por = new Map();
    for (const m of group.children.slice()) {
      if (!m.userData.une || quietas.has(m) || m.material.transparent && !m.renderOrder) continue;
      const k = m.material.uuid + m.renderOrder + (m.position.y < -16 ? "a" : m.position.y < -6.4 ? "b" : "g");
      if (!por.has(k)) por.set(k, []);
      por.get(k).push(m);
    }
    const unidas = [];
    for (const L of por.values()) {
      if (L.length < 2) continue;
      const geos = L.map(m => { m.updateMatrix(); group.remove(m); return m.geometry.applyMatrix4(m.matrix); });
      const u = new THREE.Mesh(junta(THREE, geos), L[0].material);
      u.renderOrder = L[0].renderOrder; u.name = "unida"; group.add(u); unidas.push(u);
    }
    if (typeof profJunta !== "undefined" && !SIN_DIBUJO) profJunta(group, unidas);
  }

  return { unir };
})();
