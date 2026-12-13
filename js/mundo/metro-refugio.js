/* Metrorunners · mundo/metro-refugio.js — Base subterránea PM-01 por ambientes (6 zonas) y frente de excavación hacia el Metro. */
"use strict";

const REFUGIO = (function () {
  function buildUnderground(ctx) {
    const {
      THREE, group, origin, levels, C,
      box, sphere, bar, wall, light, cable, festoon, clothesline,
      crateStack, waterJugs, greenCross, anims, addCollider, chair, pieza
    } = ctx;

    const X = origin.x, Z = origin.z, F = levels.base, fy = F + 0.28, H = 5.4;
    const colBox = (x, y, z, w, h, d, kind, color, opts) => {
      const m = box(x, y, z, w, h, d, kind, color, opts);
      if (addCollider) addCollider(x, y, z, w, h, d);
      return m;
    };
    const stencilPlate = (text, x, y, z, w, h, ry, fg, bg) => METRO_ACABADO.placa(THREE, group, text, x, y, z, w, h, ry, fg, bg);
    const bulkheadLamp = (x, y, z, col, dist, inten) => {
      box(x, y - 0.08, z, 0.28, 0.14, 0.28, "metal", 0x2b3137, { metal: 0.65 });
      sphere(x, y - 0.14, z, 0.1, "metal", col || 0xffc672, { em: 1.15, rough: 0.25 });
      if (inten) light(x, y - 0.35, z, col || 0xffc672, inten, dist || 14);
    };

    /* ---- 0. CÁMARA SUBTERRÁNEA DE HORMIGÓN CRUDO (48 × 28 m) ---- */
    wall(X, F, Z, 50, 0.28, 30, "concrete", 0x3b4044, true);
    // Piso de hormigón húmedo con parches y juntas de dilatación
    box(X, fy - 0.02, Z, 47.6, 0.04, 27.6, "concrete", 0x4b5054, { rough: 0.92 });
    for (let x = X - 20; x <= X + 20; x += 8) box(x, fy + 0.005, Z, 0.06, 0.01, 27.2, "concrete", 0x262a2e, { rough: 0.98 });
    for (let z = Z - 10; z <= Z + 10; z += 7) box(X, fy + 0.005, z, 47.2, 0.01, 0.06, "concrete", 0x262a2e, { rough: 0.98 });

    // Muros perimetrales sólidos de la bóveda (norte se abre al frente de excavación X-8..X+8)
    wall(X - 24, F, Z, 0.55, H + 0.4, 28.6, "concrete", 0x464c50, true);
    wall(X + 24, F, Z, 0.55, H + 0.4, 28.6, "concrete", 0x464c50, true);
    wall(X, F, Z + 14, 48.6, H + 0.4, 0.55, "concrete", 0x464c50, true);
    wall(X - 16.25, F, Z - 14, 16.0, H + 0.4, 0.55, "concrete", 0x464c50, true);
    wall(X + 16.25, F, Z - 14, 16.0, H + 0.4, 0.55, "concrete", 0x464c50, true);
    // Zócalo oscuro contra humedad en los muros externos
    box(X - 23.65, fy, Z, 0.14, 0.85, 27.8, "concrete", 0x2a2f34, { rough: 0.95 });
    box(X + 23.65, fy, Z, 0.14, 0.85, 27.8, "concrete", 0x2a2f34, { rough: 0.95 });
    box(X, fy, Z + 13.65, 47.6, 0.85, 0.14, "concrete", 0x2a2f34, { rough: 0.95 });

    // Techo de losa nervada, vigas I de acero, ductos galvanizados y cañerías
    box(X, F + H + 0.18, Z, 48.8, 0.24, 28.8, "concrete", 0x202428, { rough: 0.95 });
    for (const bx of [X - 16, X - 8, X, X + 8, X + 16]) {
      box(bx, F + H - 0.22, Z, 0.36, 0.4, 27.8, "metal", 0x2a3036, { metal: 0.62, rough: 0.65 });
      box(bx, F + H - 0.25, Z, 0.56, 0.08, 27.8, "metal", 0x353c44, { metal: 0.68 });
    }
    // Ductos de ventilación galvanizados y tuberías aéreas
    box(X + 2, F + H - 0.72, Z - 4.4, 42, 0.48, 0.72, "metal", 0x6f787e, { metal: 0.58, rough: 0.48 });
    box(X - 2, F + H - 0.68, Z + 6.4, 38, 0.42, 0.62, "metal", 0x6a7278, { metal: 0.55, rough: 0.5 });
    for (const [pz, pcol] of [[-2.6, 0x6a342c], [-2.2, 0x485258], [8.2, 0x46525a]]) {
      bar([X - 23.4, F + H - 0.42, Z + pz], [X + 23.4, F + H - 0.42, Z + pz], 0.07, "metal", pcol, { metal: 0.65 });
    }

    // 4 Columnas estructurales de hormigón enmarcando el Patio Central (corredores libres a Esclusa Z+5 y Clínica Z+6.8)
    for (const [px, pz] of [[X - 7.5, Z - 4.4], [X + 7.5, Z - 4.4], [X - 7.5, Z + 8.1], [X + 7.5, Z + 8.1]]) {
      colBox(px, fy, pz, 0.85, H - 0.1, 0.85, "concrete", 0x5c6268, { rough: 0.88 });
      box(px, fy, pz, 1.02, 0.34, 1.02, "concrete", 0x3f444a, { rough: 0.92 });
      box(px, fy + 1.15, pz, 0.89, 0.24, 0.89, "hazard", 0xd8c89c, { rough: 0.85 });
    }

    /* ---- TABIQUES REALES CON VANOS AMPLIOS (3.0–4.4 m) Y DINTELES ---- */
    const partition = (x, z, w, d, col, kind) => {
      colBox(x, fy, z, w, H - 0.25, d, kind || "corrugated", col || 0x4c5258, { rough: 0.84, metal: kind === "wood" ? 0.05 : 0.35 });
    };
    const lintel = (x, z, w, d, col) => {
      box(x, fy + 2.95, z, w, H - 3.2, d, "corrugated", col || 0x3e444a, { rough: 0.85, metal: 0.35 });
    };
    // Tabique Este: separa Esclusa de Acceso (X+13.5..X+23.8) del Patio Central — puerta abierta en Z+2.8..Z+7.2 (4.4 m)
    partition(X + 13.5, Z + 0.65, 0.26, 4.3, 0x495056, "corrugated");
    lintel(X + 13.5, Z + 5.0, 0.28, 4.4, 0x3d444a);
    partition(X + 13.5, Z + 10.4, 0.26, 6.4, 0x495056, "corrugated");
    // Tabique entre Esclusa y Taller en Z-1.5 (puerta 3.0 m en X+17.2..X+20.2)
    partition(X + 15.35, Z - 1.5, 3.7, 0.24, 0x4b5156, "corrugated");
    lintel(X + 18.7, Z - 1.5, 3.0, 0.26, 0x3e444a);
    partition(X + 22.0, Z - 1.5, 3.6, 0.24, 0x4b5156, "corrugated");
    // Tabique Oeste del Taller en X+8.8 (puerta 3.6 m en Z-5.2..Z-1.6, al sur de la excavación)
    partition(X + 8.8, Z - 9.4, 0.24, 8.4, 0x524c44, "corrugated");
    lintel(X + 8.8, Z - 3.4, 0.26, 3.6, 0x423e38);
    // Tabique Este de Dormitorios y Clínica en X-9.2
    // Dormitorios (Z-13.6..Z+2.5): puerta 3.4 m en Z-5.2..Z-1.8, al sur de la excavación
    partition(X - 9.2, Z - 9.4, 0.24, 8.4, 0x5e4c3a, "wood");
    lintel(X - 9.2, Z - 3.5, 0.26, 3.4, 0x4c3d2f);
    partition(X - 9.2, Z + 0.35, 0.24, 4.3, 0x5e4c3a, "wood");
    // División entre Dormitorios y Clínica en Z+2.5
    partition(X - 16.4, Z + 2.5, 14.4, 0.26, 0x5c6466, "concrete");
    // Tabique de la Clínica en X-9.2 (ventana interior en Z+3.8, puerta 3.2 m en Z+5.2..Z+8.4)
    colBox(X - 9.2, fy, Z + 3.85, 0.26, 1.15, 2.7, "concrete", 0x6e7878, { rough: 0.82 });
    box(X - 9.2, fy + 1.15, Z + 3.85, 0.08, 1.35, 2.5, "metal", 0x98b4b4, { op: 0.26, rough: 0.2 });
    box(X - 9.2, fy + 2.5, Z + 3.85, 0.26, H - 2.75, 2.7, "concrete", 0x646e6e, { rough: 0.85 });
    lintel(X - 9.2, Z + 6.8, 0.28, 3.2, 0x5a6464);
    partition(X - 9.2, Z + 11.0, 0.26, 5.2, 0x667070, "concrete");

    /* ---- 1. ESCLUSA DE ACCESO / ESCOTILLA (X+13.8..X+23.6, Z-1.2..Z+13.6) ---- */
    {
      const ax = X + 21.2, az = Z + 5.0;
      // Rejilla metálica de drenaje húmedo bajo la escotilla
      box(ax, fy + 0.01, az, 2.6, 0.04, 2.6, "metal", 0x262c32, { metal: 0.72, rough: 0.5 });
      for (let i = -1.0; i <= 1.0; i += 0.25) box(ax + i, fy + 0.04, az, 0.04, 0.02, 2.4, "metal", 0x444c54, { metal: 0.75 });
      // Pozo vertical en el techo con compuerta blindada y luz tenue entrando desde arriba
      box(ax, F + H - 0.65, az, 2.7, 0.85, 2.7, "concrete", 0x32383e, { rough: 0.92 });
      box(ax, F + H - 0.72, az, 2.2, 0.08, 2.2, "metal", 0x1a2026, { metal: 0.7 });
      // Escalera industrial inclinada con aros de seguridad subiendo a la escotilla
      for (const dz of [-0.36, 0.36]) bar([ax - 0.75, fy, az + dz], [ax + 0.25, F + H - 0.5, az + dz], 0.04, "metal", 0x768088, { metal: 0.78 });
      for (let s = 0; s < 14; s++) {
        const t = (s + 0.5) / 14;
        bar([ax - 0.75 + t * 1.0, fy + t * (H - 0.5), az - 0.36],
            [ax - 0.75 + t * 1.0, fy + t * (H - 0.5), az + 0.36], 0.024, "metal", 0xc89a2c, { metal: 0.55 });
      }
      // Cortina plástica traslúcida en los bordes de la puerta hacia el patio
      for (const sz of [Z + 2.95, Z + 3.25, Z + 6.75, Z + 7.05]) {
        box(X + 13.5, fy + 0.25, sz, 0.04, 2.68, 0.24, "fabric", 0xa8b4a4, { op: 0.32, rough: 0.45 });
      }
      // Estante de repuestos y filtros en el muro este, cajones de pertrechos, agua y un parapeto de sacos junto a la puerta
      pieza("estante", X + 23.25, fy, Z + 10.2, -Math.PI / 2, 1, [0.6, 2.25, 2.4]);
      crateStack(X + 21.4, fy, Z + 12.6);
      crateStack(X + 15.6, fy, Z + 12.6);
      waterJugs(X + 18.6, fy, Z + 12.6);
      pieza("sacos", X + 14.4, fy, Z + 1.2, Math.PI / 2, 1, [0.5, 0.66, 2.0]);
      bulkheadLamp(X + 20.6, F + H - 0.65, Z + 5.0, 0xd8743c, 12, 0.85);
      bulkheadLamp(X + 16.5, F + H - 0.45, Z + 5.0, 0xf0be78, 12, 0.85);
      stencilPlate("ESCOTILLA · SALIDA", X + 23.62, fy + 2.55, Z + 5.0, 3.0, 0.78, -Math.PI / 2, "#e0c894", "#22262a");
    }

    /* ---- 2. PATIO CENTRAL: ESTUFA A LEÑA CON CHIMENEA, SALA Y MESA TÁCTICA ---- */
    {
      // Tarima de pallets y alfombra gastada alrededor de la estufa
      box(X + 1.5, fy + 0.02, Z + 2.2, 7.2, 0.07, 6.2, "wood", 0x5c4632, { rough: 0.92 });
      box(X + 1.5, fy + 0.095, Z + 3.4, 3.8, 0.025, 2.4, "fabric", 0x6b3f36, { rough: 0.98 });

      // Estufa de tambor con su chimenea hasta el cielo, tetera y leñero (pieza de Blender); la brasa viva la anima el juego
      const sx = X + 1.5, sz = Z + 2.0, ty = fy + 0.09; // ty: sobre la tarima
      pieza("estufa", sx, ty, sz, 0, 1, [1.05, 1.3, 1.05]);
      if (addCollider) addCollider(sx - 0.95, ty, sz, 0.7, 0.6, 0.7);
      const ember = sphere(sx, ty + 0.72, sz + 0.33, 0.085, "metal", 0xff7b28, { em: 1.5, rough: 0.3 });
      const stoveLight = light(sx, fy + 1.05, sz + 0.75, 0xff943c, 1.55, 16);
      anims.fires.push({ mesh: ember, pl: stoveLight, baseY: ty + 0.72, baseI: stoveLight.intensity });

      // Sala: sofá recuperado de cara a la estufa, banca y carrete de cable como mesa baja
      pieza("sillon", sx, ty, sz + 3.2, Math.PI, 1, [2.35, 0.9, 0.9]);
      pieza("banca", sx - 2.7, ty, sz + 0.4, Math.PI / 2, 1, [0.45, 0.46, 2.0]);
      pieza("carrete", sx, ty, sz + 1.65, 0.4, 1, [0.9, 0.46, 0.9]);

      // Mesa de planificación (una puerta vieja sobre caballetes) con el mapa de Maipú, la radio de onda corta y su lámpara
      const tx = X + 6.5, tz = Z - 0.8;
      pieza("tactica", tx, fy, tz, 0, 1, [2.6, 0.85, 1.35]);
      // Mapa dibujado en canvas sobre la mesa
      const mcv = document.createElement("canvas"); mcv.width = 256; mcv.height = 160;
      const mg = mcv.getContext("2d");
      if (mg) {
        mg.fillStyle = "#d8cca8"; mg.fillRect(0, 0, 256, 160);
        mg.strokeStyle = "#5c5444"; mg.lineWidth = 3;
        mg.beginPath(); mg.moveTo(10, 88); mg.lineTo(246, 88); mg.moveTo(118, 8); mg.lineTo(118, 152); mg.stroke();
        mg.fillStyle = "#4c7250"; mg.fillRect(128, 34, 62, 46); // Plaza
        mg.strokeStyle = "#b83028"; mg.lineWidth = 4;
        mg.beginPath(); mg.arc(46, 56, 22, 0, Math.PI * 2); mg.stroke(); // Templo peligro
        mg.setLineDash([6, 4]); mg.strokeStyle = "#2b5e88"; mg.lineWidth = 3;
        mg.beginPath(); mg.moveTo(164, 72); mg.lineTo(164, 18); mg.stroke(); // Excavación Metro
      }
      const mtex = new THREE.CanvasTexture(mcv);
      const mapMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.45, 0.92),
        new THREE.MeshStandardMaterial({ map: mtex, roughness: 0.9 })
      );
      mapMesh.rotation.x = -Math.PI / 2;
      mapMesh.position.set(tx - 0.25, fy + 0.83, tz);
      group.add(mapMesh);
      light(tx - 0.62, fy + 1.2, tz - 0.08, 0xffcc7c, 0.95, 10);
      chair(tx - 0.5, tz + 1.05, fy);
      chair(tx + 0.5, tz + 1.05, fy);

      // Guirnaldas cálidas entre las 4 columnas centrales (iluminación principal del patio)
      festoon([X - 7.1, fy + 3.85, Z - 4.0], [X + 7.1, fy + 3.85, Z - 4.0], 0.52, 7, 0xffc672);
      festoon([X - 7.1, fy + 3.85, Z + 7.7], [X + 7.1, fy + 3.85, Z + 7.7], 0.55, 7, 0xffc672);
      festoon([X - 7.1, fy + 3.85, Z - 4.0], [X + 7.1, fy + 3.85, Z + 7.7], 0.62, 8, 0xffcf82);
      light(X, F + 4.2, Z + 0.8, 0xffd292, 1.35, 22);
      light(X + 6.0, F + 4.1, Z + 4.2, 0xffc982, 0.95, 16);
    }

    /* ---- 3. FRENTE DE EXCAVACIÓN HACIA EL METRO (ALA NORTE: X-8..X+8, Z-14..Z-5) ---- */
    {
      // Suelo de tierra excavada y escombros desde Z-5.4 hasta el boquete Z-13.8
      box(X, fy + 0.02, Z - 9.6, 15.6, 0.08, 8.6, "dirt", 0x624d3a, { rough: 0.98 });
      // Bancos de tierra y roca a ambos lados del túnel excavado (con colisionadores)
      colBox(X - 7.3, fy, Z - 9.8, 2.2, 4.4, 8.4, "dirt", 0x523f2f, { rough: 0.98 });
      colBox(X + 7.3, fy, Z - 9.8, 2.2, 4.4, 8.4, "dirt", 0x523f2f, { rough: 0.98 });
      box(X, F + H - 0.6, Z - 9.8, 15.6, 0.9, 8.6, "dirt", 0x463628, { rough: 0.98 });

      // Marcos de entibación de madera y vigas de acero sosteniendo el túnel cada 2.1 m
      for (const ez of [Z - 5.6, Z - 7.7, Z - 9.8, Z - 11.9]) {
        const span = ez < Z - 10 ? 5.6 : 6.2;
        for (const sx of [-span / 2, span / 2]) {
          box(X + sx, fy, ez, 0.34, 4.35, 0.34, "wood", 0x5e4128, { rough: 0.92 });
          bar([X + sx, fy + 3.1, ez], [X + sx * 0.72, fy + 4.25, ez], 0.1, "wood", 0x563a22);
        }
        box(X, fy + 4.2, ez, span + 0.65, 0.36, 0.36, "wood", 0x563b24, { rough: 0.92 });
        box(X, fy + 4.45, ez, span + 0.4, 0.12, 0.18, "metal", 0x3a4046, { metal: 0.65 });
      }
      // Tablones de entibación longitudinales en el cielo del túnel
      for (let tx = -2.4; tx <= 2.4; tx += 0.8) {
        box(X + tx, fy + 4.56, Z - 8.8, 0.56, 0.08, 6.8, "wood", 0x4d3622, { rough: 0.95 });
      }

      // MURO DE HORMIGÓN DEL METRO PARCIALMENTE DEMOLIDO + BRECHA CON MOSAICO AZUL/BLANCO ASOMANDO
      colBox(X - 4.7, fy, Z - 13.65, 5.2, 4.5, 0.85, "concrete", 0x545a60, { rough: 0.92 });
      colBox(X + 4.7, fy, Z - 13.65, 5.2, 4.5, 0.85, "concrete", 0x545a60, { rough: 0.92 });
      box(X, fy + 2.85, Z - 13.65, 4.4, 1.75, 0.85, "concrete", 0x4f555b, { rough: 0.92 });
      // Bordes irregulares de concreto partido y fierros doblados alrededor del boquete central
      for (const [rx, ry, rz, a] of [
        [-1.9, 1.2, -13.25, 0.35], [-1.75, 2.35, -13.2, -0.25], [1.9, 1.15, -13.25, -0.4],
        [1.75, 2.45, -13.2, 0.3], [-0.8, 2.78, -13.2, 0.15], [0.85, 2.75, -13.2, -0.2]
      ]) {
        box(X + rx, fy + ry - 0.15, Z + rz, 0.55, 0.42, 0.52, "concrete", 0x62686e, { rot: [0.2, a, 0.3] });
        bar([X + rx, fy + ry, Z + rz + 0.1], [X + rx * 0.72, fy + ry - 0.18, Z + rz + 0.65], 0.024, "metal", 0x6c3e2a, { metal: 0.62 });
      }
      // Fondo detrás del boquete: ¡mosaico azul/blanco real de estación Metro visible al otro lado!
      box(X, fy, Z - 14.35, 5.2, 4.2, 0.25, "mosaic", 0xc8d8e0, { rough: 0.52 });
      box(X, fy + 0.02, Z - 13.95, 4.2, 0.06, 0.95, "tile", 0x76828a, { rough: 0.6 });
      light(X, fy + 2.25, Z - 13.5, 0x8bc2da, 1.15, 11); // luz fría tenue del Metro filtrándose por la brecha

      // Montones de tierra y escombro a los costados, contenidos con sacos (centro X-2..X+2 despejado hasta Z-11.5)
      const ey = fy + 0.1; // sobre la tierra excavada
      for (const [mx, mz, mr, g] of [[-4.2, -11.4, 1.45, 0.3], [-4.6, -9.2, 1.15, 2.2], [4.3, -11.2, 1.5, 4.0], [4.6, -9.3, 1.0, 5.3]])
        pieza("monticulo", X + mx, ey, Z + mz, g, mr / 1.5, [mr * 1.3, mr * 0.45, mr * 1.3]);
      for (const sx of [-5.85, 5.85]) for (let i = 0; i < 3; i++)
        pieza("sacos", X + sx, ey, Z - 7.0 - i * 2.05, sx < 0 ? Math.PI / 2 : -Math.PI / 2, 1, [0.5, 0.66, 2.0]);

      // Carretilla cargada; picota, pala y casco en la entrada, contra el primer puntal
      pieza("carretilla", X - 2.6, ey, Z - 8.6, 0.25, 1, [0.8, 0.7, 1.6]);
      pieza("herramientas", X - 3.1, fy, Z - 5.0);

      // Compresor de obra, su manguera y el martillo demoledor clavado en el frente
      pieza("compresor", X + 4.5, ey, Z - 7.5, Math.PI, 1, [1.3, 0.9, 0.72]);
      pieza("demoledor", X + 2.3, ey, Z - 11.2, Math.PI);
      cable([X + 3.9, ey + 0.5, Z - 7.6], [X + 1.9, ey + 0.03, Z - 10.6], 0.12, 0.016, 0x1c2024);

      // Dos focos halógenos de obra en trípode iluminando el frente de excavación
      for (const fx of [X - 3.4, X + 3.4]) {
        const fz = Z - 6.6;
        pieza("foco", fx, ey, fz, Math.PI);
        light(fx, fy + 2.05, fz - 1.2, 0xffe8ba, 1.45, 16);
      }
      // Cable amarillo de alimentación llegando desde el tablero del Taller hasta los focos
      cable([X + 9.2, fy + 2.6, Z - 6.2], [X + 3.4, fy + 1.6, Z - 6.6], 0.45, 0.032, 0xd8a828);
      stencilPlate("FRENTE DE EXCAVACIÓN · L5", X, fy + 3.65, Z - 5.42, 4.2, 0.82, 0, "#e6c678", "#22201c");

      // Partículas de polvo mineral suspendidas en los haces de los focos (animadas en update)
      const count = 160;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = X + (Math.random() - 0.5) * 11.5;
        pos[i * 3 + 1] = fy + 0.35 + Math.random() * 3.8;
        pos[i * 3 + 2] = Z - 5.6 - Math.random() * 7.8;
      }
      const dGeo = new THREE.BufferGeometry();
      dGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const dPts = new THREE.Points(dGeo, new THREE.PointsMaterial({
        color: 0xe6d4b2, size: 0.09, transparent: true, opacity: 0.42, depthWrite: false
      }));
      group.add(dPts);
      if (anims.dust) anims.dust.push({ pts: dPts, baseY: fy + 0.35 });
    }

    /* ---- 4. TALLER, GENERADOR DIÉSEL Y BANCO DE CRAFTEO (X+9..X+23.6, Z-13.6..Z-1.8) ---- */
    {
      // Banco de trabajo de crafteo (X+12, Z-6.2 — sincronizado con interactuable en escenas.js)
      const wx = X + 12.0, wz = Z - 6.2;
      pieza("banco", wx, fy, wz, 0, 1, [2.8, 0.95, 1.05]);
      // Estanterías de repuestos en el muro norte (la segunda va girada: no son gemelas)
      pieza("estante", X + 11.4, fy, Z - 13.35, 0, 1, [2.4, 2.25, 0.6]);
      pieza("estante", X + 14.8, fy, Z - 13.35, Math.PI, 1, [2.4, 2.25, 0.6]);

      // Generador diésel enjaulado sobre su radier, con el escape hasta el cielo (X+19.6, Z-9.8)
      const gx = X + 19.6, gz = Z - 9.8;
      colBox(gx, fy, gz, 3.2, 0.24, 2.1, "concrete", 0x3d4248, { rough: 0.94 });
      pieza("generador", gx, fy + 0.24, gz);
      if (addCollider) addCollider(gx, fy, gz, 2.7, 1.5, 1.4);
      pieza("combustible", X + 22.9, fy, Z - 11.3, -Math.PI / 2, 1, [0.5, 0.55, 1.45]);

      // Mesón de pallets para el banco de baterías, bajo la palanca del muro este
      for (const dz of [-0.62, 0.62]) pieza("pallets", X + 22.95, fy, Z - 6.2 + dz, Math.PI / 2 + dz * 0.05);
      if (addCollider) addCollider(X + 22.95, fy, Z - 6.2, 0.85, 0.85, 2.5);
      cable([X + 23.4, fy + 2.3, Z - 5.3], [X + 13.2, fy + 2.1, Z - 6.62], 0.35, 0.03, 0x1b2024);

      bulkheadLamp(X + 12.2, F + H - 0.55, Z - 6.2, 0xffd28a, 15, 1.25);
      bulkheadLamp(X + 19.4, F + H - 0.55, Z - 8.2, 0xf2b86a, 14, 0.95);
      stencilPlate("TALLER · ENERGÍA", X + 8.64, fy + 3.35, Z - 3.4, 3.0, 0.72, -Math.PI / 2, "#e0c894", "#24221e");
    }

    /* ---- 5. CLÍNICA VETERINARIA / ENFERMERÍA + RINCÓN DEL PERRO (X-23.6..-9.4, Z+2.8..+13.6) ---- */
    {
      // Suelo clínico más limpio (baldosas claras gastadas)
      box(X - 16.5, fy + 0.015, Z + 8.2, 14.0, 0.04, 10.8, "tile", 0xa8b4b2, { rough: 0.65 });
      // Cruz Verde veterinaria en el muro exterior (visible desde el patio) y otra interior
      greenCross(X - 9.0, fy + 2.5, Z + 3.85, 0.85, Math.PI / 2);
      greenCross(X - 23.62, fy + 2.65, Z + 7.5, 0.72, Math.PI / 2);

      // Mesa de atención con su lámpara quirúrgica, portasuero y carro de curaciones (cy: sobre la baldosa)
      const vx = X - 16.6, vz = Z + 7.6, cy = fy + 0.055;
      pieza("mesavet", vx, cy, vz, 0, 1, [2.1, 0.95, 1.05]);
      pieza("lampara", vx, fy, vz, 0.7);
      light(vx, fy + 2.4, vz, 0xdcf6f0, 1.35, 14);
      pieza("suero", vx + 1.35, cy, vz - 0.55, 0.5);
      pieza("carro", vx - 1.55, cy, vz + 0.35, 0.12, 1, [0.8, 0.9, 0.56]);

      // Camilla de recuperación, botiquín mural y agua
      pieza("camilla", X - 21.2, cy, Z + 11.4, 0, 1, [2.3, 0.75, 1.0]);
      for (const dz of [-0.66, 0.66]) pieza("vitrina", X - 23.35, cy, Z + 5.2 + dz, Math.PI / 2);
      if (addCollider) addCollider(X - 23.35, fy, Z + 5.2, 0.5, 2.15, 2.64);
      waterJugs(X - 22.6, cy, Z + 8.8);

      // Rincón del perro: su cama, los platos y el juguete mordido
      pieza("camaperro", X - 12.6, cy, Z + 11.8, 0, 1, [1.45, 0.3, 1.15]);
      stencilPlate("CLÍNICA · ENFERMERÍA", X - 8.98, fy + 3.45, Z + 6.8, 3.2, 0.74, Math.PI / 2, "#8cffb8", "#1d2622");
    }

    /* ---- 6. DORMITORIOS EN NICHOS (NO) + COMEDOR, DESPENSA Y HUERTO CASERO (SUR) ---- */
    {
      // 3 nichos con dos camarotes cada uno contra el tabique, un baúl por camarote y la cortina a medio correr
      for (let i = 0; i < 3; i++) {
        const bz = Z - 11.2 + i * 4.9, lz = bz - 1.85;
        for (const lx of [X - 22.6, X - 20.6]) {
          pieza("litera", lx, fy, lz);
          pieza("baul", lx - 0.45, fy, lz + 0.82, 0.06 * (i - 1));
        }
        if (addCollider) addCollider(X - 21.6, fy, lz + 0.2, 4.0, 2.3, 1.5);
        if (i < 2) colBox(X - 20.6, fy, bz + 2.45, 5.2, 2.45, 0.16, "wood", 0x5c4632, { rough: 0.92 });
        box(X - 17.8, fy + 0.15, bz - 0.85, 0.06, 2.35, 1.05, "curtain", 0xd4c29e, { rough: 0.95 });
      }
      // Casilleros contra el muro norte y tendedero de ropa secándose
      pieza("lockers", X - 12.78, fy, Z - 13.42, 0, 1, [3.1, 2.3, 0.6]);
      clothesline([X - 17.5, fy + 2.95, Z - 1.4], [X - 10.2, fy + 2.95, Z + 1.4], 0.35);
      bulkheadLamp(X - 16.2, F + H - 0.55, Z - 6.6, 0xffc67c, 16, 1.05);
      stencilPlate("LITERAS · DESCANSO", X - 8.98, fy + 3.45, Z - 3.5, 3.0, 0.72, Math.PI / 2, "#e0cfa4", "#24201c");

      // Comedor comunitario: dos mesas juntas con sus bancas y lo que quedó servido
      const cx = X + 0.8, cz = Z + 11.2;
      for (const s of [-1, 1]) {
        pieza("mesa", cx + s * 1.11, fy, cz, s < 0 ? 0 : Math.PI);
        pieza("vajilla", cx + s * 1.11, fy + 0.82, cz, s < 0 ? 0.05 : Math.PI);
        for (const dz of [-0.95, 0.95]) pieza("banca", cx + s * 1.02, fy, cz + dz, dz < 0 ? 0 : Math.PI);
      }
      if (addCollider) { addCollider(cx, fy, cz, 4.4, 0.84, 1.25); for (const dz of [-0.95, 0.95]) addCollider(cx, fy, cz + dz, 4.0, 0.46, 0.42); }
      // Despensa contra el muro sur y mesón de pallets con el agua filtrada
      for (const s of [-1, 1]) pieza("despensa", X + 7.6 + s * 0.86, fy, Z + 13.36, Math.PI);
      if (addCollider) addCollider(X + 7.6, fy, Z + 13.36, 3.4, 2.1, 0.45);
      for (const s of [-1, 1]) pieza("pallets", X + 10.95 + s * 0.62, fy, Z + 13.15, s * 0.04);
      if (addCollider) addCollider(X + 10.95, fy, Z + 13.15, 2.45, 0.85, 0.85);
      waterJugs(X + 10.6, fy + 0.82, Z + 13.1);
      // Huerto de tubos en el muro sur, con su luz de cultivo
      const hx = X - 5.4, hz = Z + 13.1;
      pieza("hidroponia", hx, fy, hz, Math.PI, 1, [3.8, 2.4, 0.95]);
      light(hx, fy + 2.15, hz - 0.35, 0xdca0cc, 0.55, 8);
      bulkheadLamp(X + 1.2, F + H - 0.55, Z + 11.2, 0xffca80, 14, 0.95);
    }
  }

  return { buildUnderground };
})();
