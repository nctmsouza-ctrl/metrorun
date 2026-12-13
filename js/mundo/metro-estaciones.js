/* Metrorunners · mundo/metro-estaciones.js — lo que hace reconocible cada estación de la base PM-01.
   Regla (la misma de la Torre): cada objeto responde quién lo dejó y para qué.
   Las piezas prop_* son las de la Torre (modelos/), aquí reusadas sin sumar peso. Script clásico: el orden de carga de index.html importa. */
"use strict";
const METRO_ESTACIONES = (function () {
  function armar(ctx) {
    const { THREE, group, origin, levels, box, cyl, sphere, bar, cable, addCollider, chair, waterJugs, capas } = ctx;
    const X = origin.x, Z = origin.z, fy = levels.base + 0.28, H = 5.4, techo = levels.base + H;
    const placa = (t, x, y, z, w, h, ry, fg, bg) => METRO_ACABADO.placa(THREE, group, t, x, y, z, w, h, ry, fg, bg);
    const TIZA = "#d9ddd2", PIZARRA = "#1f2a26", PINTADO = "#e0c894", LATA = "#24221e";
    const choca = (x, z, w, h, d) => addCollider && addCollider(x, fy, z, w, h, d);
    // pieza de Blender: frente hacia +z con giro 0; (w, h, d) = lo que choca, ya girado
    const geos = {};
    const pieza = (id, x, y, z, giro, esc, col) => {
      if (typeof hasModel !== "function" || !hasModel("prop_" + id)) return;
      const g = geos[id] || (geos[id] = glbGeometry("prop_" + id));
      const m = new THREE.Mesh(g, matPiel(g, false));
      m.position.set(x, y, z); m.rotation.y = giro || 0; m.scale.setScalar(esc || 1); m.name = "prop_" + id;
      group.add(m);
      if (col) choca(x, z, col[0], col[1], col[2]);
    };

    /* ---- ESCLUSA: quién salió, con qué se limpia al volver ---- */
    placa(["SALIDAS · HOY", "ROJAS  06:10  ✓", "PINTO  07:45  ✓", "TAPIA  09:30  —", "NADIE SALE SOLO"],
      X + 23.68, fy + 2.0, Z + 0.9, 1.9, 1.5, -Math.PI / 2, TIZA, PIZARRA);
    box(X + 23.66, fy + 2.85, Z + 7.6, 0.08, 0.1, 1.9, "wood", 0x5c422c); // percha de mascarillas
    for (let i = 0; i < 4; i++) {
      const z = Z + 6.9 + i * 0.46;
      if (i !== 2) { // falta una: la de quien no ha vuelto
        sphere(X + 23.54, fy + 2.62, z, 0.14, "fabric", 0x3a4440, { scale: [0.7, 1, 1] });
        cyl(X + 23.4, fy + 2.5, z, 0.07, 0.09, "metal", 0x8a8f86, 10, { rot: [0, 0, Math.PI / 2] });
        bar([X + 23.64, fy + 2.85, z], [X + 23.56, fy + 2.7, z], 0.012, "fabric", 0x22262a);
        for (const dz of [-0.09, 0.09]) { // sus botas, debajo
          box(X + 23.3, fy, z + dz, 0.22, 0.42, 0.14, "fabric", 0x2e2a22);
          box(X + 23.14, fy, z + dz, 0.16, 0.12, 0.14, "fabric", 0x2e2a22);
        }
      }
    }
    box(X + 20.7, fy, Z + 7.6, 1.4, 0.1, 0.9, "metal", 0x9a8a2c); // bandeja de lavado de botas
    box(X + 20.7, fy + 0.1, Z + 7.6, 1.24, 0.015, 0.74, "glass", 0x3c5048, { op: 0.6, rough: 0.05 });
    cyl(X + 21.7, fy, Z + 7.9, 0.2, 0.46, "metal", 0x3f4a44, 12); // balde de filtros gastados
    for (let i = 0; i < 5; i++) cyl(X + 21.62 + (i % 3) * 0.08, fy + 0.42 + (i % 2) * 0.05, Z + 7.82 + (i % 4) * 0.05, 0.055, 0.1, "metal", 0x6a6458, 8, { rot: [0.6 * i, 0, 0.4] });
    placa(["DESCONTAMINA", "ANTES DE ENTRAR"], X + 23.57, fy + 3.75, Z + 8.0, 2.0, 0.7, -Math.PI / 2, "#22201a", "#b9952f");
    capas.pon("charco", X + 19.6, fy + 0.026, Z + 7.0, 4.2, 3.4);
    capas.pon("charco", X + 21.4, fy + 0.055, Z + 5.2, 2.8, 2.6);

    /* ---- RADIO: la guardia que escucha a los que están afuera ---- */
    const rx = X + 15.8, rz = Z - 0.96;
    box(rx, fy + 0.74, rz, 1.8, 0.07, 0.72, "wood", 0x66492f);
    for (const dx of [-0.82, 0.82]) box(rx + dx, fy, rz, 0.08, 0.74, 0.66, "metal", 0x2e353a);
    choca(rx, rz, 1.8, 0.82, 0.72);
    for (const [dx, dy, w, c] of [[-0.45, 0, 0.62, 0x39433a], [-0.45, 0.3, 0.55, 0x2f363c], [0.2, 0, 0.5, 0x4a4438]]) {
      box(rx + dx, fy + 0.81 + dy, rz - 0.12, w, 0.3, 0.34, "metal", c);
      for (let i = 0; i < 3; i++) cyl(rx + dx - w * 0.3 + i * 0.13, fy + 0.89 + dy, rz + 0.07, 0.035, 0.04, "metal", 0xb8b2a0, 8, { rot: [Math.PI / 2, 0, 0] });
      box(rx + dx + w * 0.22, fy + 0.99 + dy, rz + 0.055, w * 0.34, 0.07, 0.02, "metal", 0xe8a846, { em: 0.9 });
    }
    pieza("bitacora", rx + 0.62, fy + 0.81, rz + 0.02, -0.2, 0.75);
    bar([rx + 0.02, fy + 0.81, rz + 0.18], [rx + 0.02, fy + 1.08, rz + 0.22], 0.012, "metal", 0x9aa2a8); // micrófono
    sphere(rx + 0.02, fy + 1.11, rz + 0.23, 0.05, "metal", 0x23282c);
    cable([rx - 0.7, fy + 1.35, rz - 0.25], [X + 15.2, techo - 0.1, Z - 1.3], -0.2, 0.014, 0x14181c);
    chair(rx - 0.1, rz + 0.75, fy);
    placa(["RADIO · ESCUCHA 03:00", "CANAL 7 · NO TRANSMITIR DE NOCHE"], rx, fy + 2.0, Z - 1.365, 2.2, 0.66, 0, PINTADO, LATA);

    /* ---- TALLER Y GENERADOR: la energía de la base ---- */
    pieza("tablero", X + 21.6, fy, Z - 13.5, 0, 1, [2.0, 2.8, 0.5]);
    pieza("fusibles", X + 17.4, fy + 0.55, Z - 13.55, 0, 1);
    for (let i = 0; i < 3; i++) pieza("bateria", X + 22.75, fy + 0.95, Z - 7.0 + i * 0.8, -Math.PI / 2, 1);
    for (let i = 0; i < 2; i++) pieza("bateria", X + 17.2 + i * 0.85, fy, Z - 11.5 + i * 0.1, 0.25 - i * 0.6, 1); // por cargar
    pieza("palanca", X + 23.45, fy + 2.0, Z - 5.15, -Math.PI / 2, 1.2);
    pieza("clima", X + 10.3, fy, Z - 10.0, Math.PI / 2, 0.8, [1.5, 1.35, 2.9]); // extractor: sin él no se respira aquí abajo
    box(X + 10.3, fy + 1.3, Z - 10.0, 0.6, H - 1.3, 0.6, "metal", 0x6f787e);
    placa("VENTILACIÓN · NO APAGAR", X + 8.94, fy + 2.5, Z - 9.6, 2.2, 0.45, Math.PI / 2, "#22201a", "#b9952f");
    placa(["DIÉSEL: 3 BIDONES", "ENCENDER 19:00", "APAGAR 23:00"], X + 19.6, fy + 2.9, Z - 13.7, 1.7, 1.1, 0, TIZA, PIZARRA);
    box(X + 19.6, fy + 0.245, Z - 9.0, 1.9, 0.03, 0.5, "metal", 0x1c2024); // bandeja de goteo
    capas.pon("mugre", X + 19.6, fy + 0.025, Z - 9.2, 5.4, 4.2);
    capas.pon("charco", X + 21.4, fy + 0.027, Z - 8.4, 1.8, 1.2);
    capas.pon("mugre", X + 12.0, fy + 0.025, Z - 5.0, 3.8, 2.6);
    for (const [a, b] of [[[20.8, 0.4, -9.4], [22.6, 0.9, -7.4]], [[19.0, 0.3, -9.0], [13.4, 0.06, -5.6]]])
      cable([X + a[0], fy + a[1], Z + a[2]], [X + b[0], fy + b[1], Z + b[2]], 0.3, 0.028, 0x14171a);
    for (let i = 0; i < 7; i++) { // trabajo a medias sobre el banco: piezas de un filtro que se está armando
      const bx = X + 11.4 + i * 0.22, bz = Z - 6.05 + (i % 3) * 0.14;
      if (i % 2) cyl(bx, fy + 0.92, bz, 0.05 + (i % 3) * 0.012, 0.07, "metal", 0x8c969e, 10);
      else box(bx, fy + 0.92, bz, 0.16, 0.035, 0.07, "metal", 0x6a5038);
    }

    /* ---- PURIFICADORA: el agua que toman todos ---- */
    const px = X - 7.9, pz = Z - 0.7;
    pieza("estanque", px, fy, pz, Math.PI / 2, 0.7, [2.1, 2.7, 1.9]);
    box(px - 0.2, fy + 0.72, pz + 1.9, 1.3, 0.07, 0.6, "wood", 0x66492f);
    for (const dx of [-0.8, 0.4]) box(px + dx, fy, pz + 1.9, 0.07, 0.72, 0.55, "metal", 0x2e353a);
    choca(px - 0.2, pz + 1.9, 1.3, 1.6, 0.6);
    for (let i = 0; i < 3; i++) { // grava, arena y carbón
      const fx = px - 0.62 + i * 0.42;
      cyl(fx, fy + 0.79, pz + 1.9, 0.14, 0.3, "fabric", [0x8a8476, 0xc2a878, 0x2a2a2a][i], 12);
      cyl(fx, fy + 1.09, pz + 1.9, 0.15, 0.42, "glass", 0x9cc6d0, 12, { op: 0.35, rough: 0.05 });
      cyl(fx, fy + 1.51, pz + 1.9, 0.16, 0.06, "metal", 0x3b4248, 12);
      bar([fx, fy + 1.54, pz + 1.9], [fx + (i < 2 ? 0.42 : 0.1), fy + 1.62, pz + 1.9], 0.018, "metal", 0xb87440);
    }
    bar([px - 0.6, fy + 1.9, pz + 0.9], [px - 0.62, fy + 1.57, pz + 1.9], 0.025, "metal", 0xb87440);
    waterJugs(px + 0.7, fy, pz + 1.75);
    placa(["AGUA FILTRADA", "HERVIR IGUAL · 2 L POR PERSONA"], X - 9.05, fy + 3.05, Z + 0.4, 2.4, 0.72, Math.PI / 2, "#bfe4ea", "#1c2a30");
    capas.pon("charco", px + 0.6, fy + 0.027, pz + 1.7, 2.2, 1.8);

    /* ---- ALMACÉN: lo que alcanza a haber ---- */
    for (const [dz, dy] of [[8.6, 0], [8.6, 0.6], [10.25, 0]]) pieza("cajon", X + 12.95, fy + dy, Z + dz, -Math.PI / 2, 1);
    choca(X + 12.95, Z + 9.4, 0.85, 1.2, 3.2);
    placa(["ALMACÉN · INVENTARIO", "latas ........ 31", "filtros ...... 09", "velas ........ 14", "vendas ....... 05", "PEDIR ANTES DE SACAR"],
      X + 13.33, fy + 2.0, Z + 9.4, 1.9, 1.5, -Math.PI / 2, TIZA, PIZARRA);
    for (let i = 0; i < 4; i++) box(X + 5.4 + (i % 2) * 0.12, fy + i * 0.2, Z + 11.6 + (i % 2) * 0.06, 0.62, 0.2, 0.42, "fabric", i % 2 ? 0xa89870 : 0x968660, { rot: [0, i * 0.12, 0] }); // sacos de harina
    pieza("redhumeda", X + 4.4, fy, Z + 13.6, Math.PI, 1);

    /* ---- CLÍNICA: atiende al que vuelve herido, persona o perro ---- */
    pieza("botiquin", X - 18.0, fy + 1.35, Z + 13.62, Math.PI, 1);
    pieza("botiquin", X - 23.62, fy + 1.35, Z + 10.0, Math.PI / 2, 1);
    box(X - 18.15, fy + 0.82, Z + 7.95, 0.62, 0.03, 0.42, "metal", 0xb8c4c4); // bandeja con instrumental
    for (let i = 0; i < 4; i++) box(X - 18.35 + i * 0.13, fy + 0.85, Z + 7.95, 0.025, 0.018, 0.24, "metal", 0xdfe6e6);
    for (let i = 0; i < 3; i++) cyl(X - 18.3 + i * 0.16, fy + 0.85, Z + 8.1, 0.045, 0.1, "glass", 0xc8a060, 8, { op: 0.8 });
    placa(["TURNOS DE CLÍNICA", "LUN  Paz", "MIÉ  Don Hugo", "SÁB  quien pueda"], X - 20.6, fy + 2.35, Z + 13.7, 1.5, 1.15, Math.PI, "#2a2e28", "#c9c2aa");
    for (const [x, z, w, h] of [[-16.6, 8.4, 2.6, 2.2], [-20.8, 10.4, 1.8, 1.6]]) capas.pon("mugre", X + x, fy + 0.058, Z + z, w, h);

    /* ---- PERRERA: el rincón del perro que sale a buscar contigo ---- */
    const dx = X - 12.6, dz = Z + 11.8;
    placa(["DUERME AQUÍ", "NO DESPERTAR"], dx, fy + 1.35, Z + 13.7, 1.1, 0.6, Math.PI, "#2a2218", "#b8a070");
    box(dx, fy + 0.3, dz + 0.2, 0.7, 0.07, 0.5, "fabric", 0x5a6a48); // su frazada
    bar([dx - 0.75, fy + 1.05, Z + 13.66], [dx - 0.75, fy + 0.72, Z + 13.6], 0.016, "fabric", 0x8a3a2a); // correa colgada
    sphere(dx - 0.75, fy + 0.68, Z + 13.6, 0.07, "metal", 0xc8a040, { scale: [1, 1, 0.4] });
    cyl(dx - 0.2, fy + 0.34, dz - 0.15, 0.035, 0.42, "fabric", 0xc8b890, 8, { rot: [0, 0.7, Math.PI / 2] }); // juguete mordido
    for (const e of [-0.18, 0.14]) sphere(dx - 0.2 + e, fy + 0.36, dz - 0.15 - e * 0.8, 0.06, "fabric", 0xc8b890);
    box(dx + 1.05, fy, Z + 13.3, 0.5, 0.72, 0.34, "fabric", 0x9a7a48, { rot: [-0.06, 0.1, 0] }); // saco de comida

    /* ---- DORMITORIOS: lo que cada familia alcanzó a bajar ---- */
    pieza("maletas", X - 9.85, fy, Z - 11.4, -Math.PI / 2, 1, [0.95, 1.0, 1.75]);
    pieza("maletas", X - 13.2, fy, Z + 1.85, Math.PI, 0.85, [1.45, 0.85, 0.8]);
    placa(["TURNOS DE AGUA Y GUARDIA", "despertar al siguiente", "sin prender la luz grande"], X - 9.34, fy + 1.9, Z + 0.4, 1.8, 1.0, -Math.PI / 2, TIZA, PIZARRA);
    for (let i = 0; i < 6; i++) { // dibujos pegados en el tabique
      const w = 0.34, y = fy + 1.5 + (i % 2) * 0.46, x = X - 15.6 + i * 0.5;
      box(x, y, Z + 2.362, w, 0.38, 0.012, "fabric", [0xd8d2bc, 0xc8d0c0, 0xd8c8b0][i % 3], { rot: [0, 0, (i % 3 - 1) * 0.07] });
      for (let k = 0; k < 3; k++) box(x - 0.08 + k * 0.08, y + 0.07 + ((i + k) % 3) * 0.06, Z + 2.352, 0.05, 0.08 + (k % 2) * 0.07, 0.006, "fabric", [0x3a6a9a, 0x9a4a3a, 0x4a7a4a, 0xc8a030][(i + k) % 4]);
    }
    for (let i = 0; i < 3; i++) { // zapatos al pie de cada litera
      const bz = Z - 11.0 + i * 4.9;
      for (const d of [0, 0.22]) box(X - 18.2, fy, bz + 0.65 + d, 0.3, 0.12, 0.14, "fabric", [0x2a2622, 0x5a3a2a, 0x3a4248][i], { rot: [0, 0.2 - d, 0] });
      box(X - 18.8, fy + 0.45, bz + 0.2, 0.55, 0.09, 0.42, "fabric", [0x8a5a48, 0x58706a, 0x8a8060][i]); // ropa doblada sobre el baúl
    }

    /* ---- MURO Y PISO GASTADOS: humedad desde el cielo, polvo en los rincones ---- */
    for (let i = 0; i < 9; i++) {
      const z = Z - 12 + i * 3;
      capas.pon("mugre", X - 23.7, fy + H - 1.2 - (i % 3) * 0.3, z, 2.2 + (i % 3), 2.6, "+x");
      capas.pon("mugre", X + 23.7, fy + H - 1.4 + (i % 2) * 0.3, z + 1.1, 2.4, 2.2 + (i % 3) * 0.5, "-x");
    }
    for (const x of [-20, -13, -6, 3, 11, 19]) capas.pon("mugre", X + x, fy + H - 1.1, Z + 13.7, 3.4, 2.6, "-z");
    for (const x of [-19, -12, 12, 19]) capas.pon("mugre", X + x, fy + H - 1.3, Z - 13.7, 3.2, 2.8, "+z");
    for (const [x, z, s] of [[-7, 6, 5], [4, -3, 4], [11, 3, 6], [-12, -4, 5], [6, 9, 4], [-19, 1, 3.5], [20, 0, 4], [-3, -4.5, 5], [13.5, 5, 4]])
      capas.pon("mugre", X + x, fy + 0.025, Z + z, s, s * 0.8);
    for (const [x, z, w, h] of [[-6.4, 11.6, 2.6, 1.6], [6.8, -4.0, 1.8, 2.4], [-11.5, -8.6, 2.0, 1.4]]) capas.pon("charco", X + x, fy + 0.027, Z + z, w, h);

    /* ---- LUZ DERRAMADA bajo lámparas y guirnaldas, y cinta reflectante en las columnas ---- */
    for (const [x, z, s] of [[20.6, 5, 5], [16.5, 5, 6], [15.8, -0.6, 3], [12.2, -6.2, 7], [19.4, -8.2, 6], [-16.6, 7.6, 6], [-16.2, -6.6, 8], [1.2, 11.2, 7], [1.5, 2.6, 8], [-7.9, 0.9, 3.5], [0, -9, 9]])
      capas.pon("luz", X + x, fy + 0.032, Z + z, s, s);
    for (const [x, z] of [[-7.5, -4.4], [7.5, -4.4], [-7.5, 8.1], [7.5, 8.1]])
      for (const y of [0.62, 2.35]) box(X + x, fy + y, Z + z, 0.9, 0.07, 0.9, "metal", 0xc9b04a, { em: 0.45 });
  }
  return { armar };
})();
