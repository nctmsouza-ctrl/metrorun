/* Metrorunners · mundo/metro-acabado.js — une las mallas quietas de PM-01 y del túnel para que se dibujen de una vez (metro-real.js, metro-niveles.js).
   Script clásico: el orden de carga de index.html importa. */
"use strict";
const METRO_ACABADO = (function () {
  function junta(THREE, lista, tonos) { // tonos: el color de cada una, si son distintos
    let nv = 0, ni = 0, n = 0;
    for (const g of lista) { nv += g.attributes.position.count; ni += g.index.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni), C = tonos && new Float32Array(nv * 3);
    let v = 0, i = 0;
    for (const g of lista) {
      if (tonos) for (let k = v, c = tonos[n++]; k < v + g.attributes.position.count; k++) c.toArray(C, k * 3);
      P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); U.set(g.attributes.uv.array, v * 2);
      for (let k = 0; k < g.index.count; k++) I[i++] = g.index.array[k] + v;
      v += g.attributes.position.count; g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(P, 3));
    out.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    out.setAttribute("uv", new THREE.BufferAttribute(U, 2));
    if (C) out.setAttribute("color", new THREE.BufferAttribute(C, 3));
    out.setIndex(new THREE.BufferAttribute(I, 1));
    out.computeBoundingSphere();
    return out;
  }
  // une las piezas quietas (userData.une) del mismo material y nivel: cientos de mallas pasan a unas pocas. Los materiales de material() (metro-real.js) que sólo cambian de color
  // también van juntos, con el color en los vértices. Los vidrios, sólo con los suyos: son del mismo color, así que da lo mismo cuál se pinte primero
  function unir(THREE, group, quietas) {
    const por = new Map();
    for (const m of group.children.slice()) {
      if (!m.userData.une || quietas.has(m) || m.material.transparent && !m.renderOrder) continue;
      const k = (m.material.userData.piso && !m.material.transparent ? juntarAspecto(m.material) : m.material.uuid) + m.renderOrder + (m.position.y < -16 ? "a" : m.position.y < -6.4 ? "b" : "g");
      if (!por.has(k)) por.set(k, []);
      por.get(k).push(m);
    }
    for (const L of por.values()) {
      if (L.length < 2) continue;
      L.sort((a, b) => a.material.id - b.material.id); // donde dos piezas se tocan justo a la misma altura gana la última, igual que cuando iban sueltas
      const geos = L.map(m => { m.updateMatrix(); group.remove(m); return m.geometry.applyMatrix4(m.matrix); });
      let mat = L[0].material; const varios = L.some(m => m.material !== mat), tonos = varios && L.map(m => m.material.color);
      if (varios) { mat = mat.clone(); mat.color.set(0xffffff); mat.vertexColors = true; mat.defines = { ...mat.defines, JUNTADA: "" }; if (typeof TXSV !== "undefined") TXSV.mat(mat, mat.userData.piso); } // la foto puede llegar después
      const u = new THREE.Mesh(junta(THREE, geos, tonos), mat);
      u.renderOrder = L[0].renderOrder; u.name = "unida"; group.add(u);
    }
  }

  return { unir };
})();
