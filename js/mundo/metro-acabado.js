/* Metrorunners · mundo/metro-acabado.js — acabado de PM-01: textura a escala real, cantos redondeados, sombra de contacto,
   mugre, charcos, luz derramada, placas pintadas y unión de mallas. Script clásico: el orden de carga de index.html importa. */
"use strict";
const METRO_ACABADO = (function () {
  // metros que cubre una repetición de cada textura (sin esto, un muro de 40 m estiraba una sola)
  const PASO = { tile: 2, concrete: 3, mosaic: 2, metal: 1.5, wood: 1.2, fabric: 0.7, hazard: 1, awning: 2, curtain: 1.2, dirt: 2.5, corrugated: 1.2 };
  // [esquina en los tres ejes] por cara de BoxGeometry: +x, -x, +y, -y, +z, -z
  const EJES = [["z", "y"], ["z", "y"], ["x", "z"], ["x", "z"], ["x", "y"], ["x", "y"]];

  function caja(THREE, kind, w, h, d) {
    const min = Math.min(w, h, d), max = Math.max(w, h, d), paso = PASO[kind] || 2;
    const suave = min >= 0.09 && max <= 4.5 && (kind === "wood" || kind === "metal" || kind === "fabric");
    const s = suave ? 3 : 1, g = new THREE.BoxGeometry(w, h, d, s, s, s);
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    const porCara = p.count / 6, ida = { x: "getX", y: "getY", z: "getZ" };
    for (let i = 0; i < p.count; i++) {
      const e = EJES[Math.floor(i / porCara)];
      uv.setXY(i, p[ida[e[0]]](i) / paso, p[ida[e[1]]](i) / paso);
    }
    if (!suave) return g;
    // los cortes interiores se corren hasta el radio y las esquinas se curvan hacia afuera
    const r = Math.min(kind === "fabric" ? 0.09 : 0.035, min * 0.3), medio = [w / 2, h / 2, d / 2], v = new THREE.Vector3(), c = new THREE.Vector3();
    const corre = (a, m) => Math.abs(a) > m * 0.9 ? a : Math.sign(a) * (m - r);
    for (let i = 0; i < p.count; i++) {
      v.set(corre(p.getX(i), medio[0]), corre(p.getY(i), medio[1]), corre(p.getZ(i), medio[2]));
      c.set(Math.max(r - medio[0], Math.min(medio[0] - r, v.x)), Math.max(r - medio[1], Math.min(medio[1] - r, v.y)), Math.max(r - medio[2], Math.min(medio[2] - r, v.z)));
      v.sub(c).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
      v.multiplyScalar(r).add(c);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    return g;
  }

  function lienzo(THREE, w, h, pinta) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); if (g) pinta(g, w, h);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  // placa o pizarra pintada a mano: una o varias líneas
  function placa(THREE, group, lineas, x, y, z, w, h, ry, fg, bg) {
    const L = [].concat(lineas), W = 512, H = Math.max(64, Math.round(W * h / w));
    const t = lienzo(THREE, W, H, g => {
      g.fillStyle = bg || "#202428"; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 260; i++) { g.fillStyle = "rgba(0,0,0," + Math.random() * 0.14 + ")"; g.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 14, 2 + Math.random() * 5); }
      g.strokeStyle = "rgba(210,195,155,.32)"; g.lineWidth = 6; g.strokeRect(8, 8, W - 16, H - 16);
      g.fillStyle = fg || "#d8ccb0"; g.textAlign = "center"; g.textBaseline = "middle";
      const alto = (H - 24) / L.length;
      g.font = "bold " + Math.round(Math.min(46, alto * 0.68)) + "px ui-monospace, Menlo, Consolas, monospace";
      L.forEach((s, i) => g.fillText(s, W / 2, 12 + alto * (i + 0.5), W - 40));
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, metalness: 0.2 }));
    m.position.set(x, y, z); m.rotation.y = ry || 0; group.add(m); return m;
  }

  /* ---- planos pegados al piso o a un muro: se juntan todos los de un mismo tipo en una sola malla ---- */
  function capas(THREE, group) {
    const tipos = {};
    const mancha = (g, W, H, col, n, rmax) => {
      for (let i = 0; i < n; i++) {
        const x = W * (0.2 + Math.random() * 0.6), y = H * (0.2 + Math.random() * 0.6), r = rmax * (0.3 + Math.random() * 0.7);
        const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col + ".5)"); gr.addColorStop(1, col + "0)");
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
      }
    };
    const DEF = {
      sombra: () => new THREE.MeshBasicMaterial({ map: lienzo(THREE, 64, 64, g => { g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 12; g.shadowOffsetX = 64; g.fillStyle = "#000"; g.fillRect(-52, 12, 40, 40); }), transparent: true, opacity: 0.6, depthWrite: false }),
      mugre: () => new THREE.MeshBasicMaterial({ map: lienzo(THREE, 128, 128, g => mancha(g, 128, 128, "rgba(12,10,8,", 18, 30)), transparent: true, opacity: 0.75, depthWrite: false }),
      charco: () => new THREE.MeshStandardMaterial({ color: 0x141a1e, alphaMap: lienzo(THREE, 128, 128, g => { g.fillStyle = "#000"; g.fillRect(0, 0, 128, 128); mancha(g, 128, 128, "rgba(255,255,255,", 26, 28); }), transparent: true, opacity: 0.9, roughness: 0.05, metalness: 0.6, envMapIntensity: 1.6, depthWrite: false }),
      luz: () => new THREE.MeshBasicMaterial({ map: lienzo(THREE, 64, 64, g => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,190,110,1)"); gr.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }), transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false })
    };
    // eje: "y" acostado (w en x, h en z); "+x"/"-x"/"+z"/"-z" = hacia dónde mira el plano de muro
    function pon(tipo, x, y, z, w, h, eje) {
      const g = new THREE.PlaneGeometry(w, h);
      if (!eje || eje === "y") g.rotateX(-Math.PI / 2);
      else g.rotateY({ "+z": 0, "-z": Math.PI, "+x": Math.PI / 2, "-x": -Math.PI / 2 }[eje]);
      g.translate(x, y, z);
      (tipos[tipo] || (tipos[tipo] = [])).push(g);
    }
    function cerrar() {
      for (const t in tipos) {
        const m = new THREE.Mesh(junta(THREE, tipos[t]), DEF[t]());
        m.renderOrder = { mugre: 1, charco: 2, sombra: 3, luz: 5 }[t];
        m.name = "capa-" + t; group.add(m); delete tipos[t];
      }
    }
    return { pon, cerrar };
  }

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
  // une las piezas quietas (userData.une) del mismo material y nivel: cientos de mallas pasan a unas pocas
  function unir(THREE, group, quietas) {
    const por = new Map();
    for (const m of group.children.slice()) {
      if (!m.userData.une || quietas.has(m) || m.material.transparent) continue;
      const k = m.material.uuid + (m.position.y < -16 ? "a" : m.position.y < -6.4 ? "b" : "g");
      if (!por.has(k)) por.set(k, []);
      por.get(k).push(m);
    }
    for (const L of por.values()) {
      if (L.length < 2) continue;
      const geos = L.map(m => { m.updateMatrix(); group.remove(m); return m.geometry.applyMatrix4(m.matrix); });
      const u = new THREE.Mesh(junta(THREE, geos), L[0].material);
      u.name = "unida"; group.add(u);
    }
  }

  return { caja, placa, capas, unir };
})();
