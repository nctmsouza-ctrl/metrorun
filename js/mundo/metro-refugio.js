/* Metrorunners · mundo/metro-refugio.js — Base subterránea PM-01 por ambientes (6 zonas) y frente de excavación hacia el Metro. */
"use strict";

const REFUGIO = (function () {
  function buildUnderground(ctx) {
    const {
      THREE, group, origin, levels, C,
      box, cyl, cone, sphere, bar, wall, light, cable, festoon, clothesline,
      crateStack, waterJugs, greenCross, beacon, anims, material,
      addCollider, table, chair, locker, bunk
    } = ctx;

    const X = origin.x, Z = origin.z, F = levels.base, fy = F + 0.28, H = 5.4;
    const colBox = (x, y, z, w, h, d, kind, color, opts) => {
      const m = box(x, y, z, w, h, d, kind, color, opts);
      if (addCollider) addCollider(x, y, z, w, h, d);
      return m;
    };
    // Placa metálica pintada a mano / esténcil diegético (sin neón flotante)
    const stencilPlate = (text, x, y, z, w, h, ry, fg, bg) => {
      const cv = document.createElement("canvas");
      cv.width = 512; cv.height = 144;
      const g = cv.getContext("2d");
      if (g) {
        g.fillStyle = bg || "#202428";
        g.fillRect(0, 0, cv.width, cv.height);
        g.strokeStyle = "rgba(210,195,155,.32)";
        g.lineWidth = 6;
        g.strokeRect(8, 8, cv.width - 16, cv.height - 16);
        g.fillStyle = fg || "#d8ccb0";
        g.font = "bold 46px ui-monospace, Menlo, Consolas, monospace";
        g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(text, cv.width / 2, cv.height / 2 + 2, cv.width - 40);
      }
      const t = new THREE.CanvasTexture(cv);
      t.minFilter = THREE.LinearFilter;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, metalness: 0.2 })
      );
      m.position.set(x, y, z);
      m.rotation.y = ry || 0;
      group.add(m);
      return m;
    };
    const sandbagRow = (x0, z0, x1, z1, rows) => {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.72));
      const yaw = Math.atan2(x1 - x0, z1 - z0);
      for (let r = 0; r < (rows || 2); r++) {
        for (let i = 0; i < n; i++) {
          const t = (i + (r % 2) * 0.35 + 0.3) / (n + 0.3);
          const px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
          box(px, fy + r * 0.22, pz, 0.34, 0.22, 0.64, "fabric", r % 2 ? 0x86785c : 0x76684f, {
            rot: [0, yaw, 0], rough: 0.96
          });
        }
      }
    };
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
      // Estante de mascarillas, botas, filtros y descontaminación en el muro sur/este
      colBox(X + 22.8, fy, Z + 10.2, 0.9, 2.1, 3.2, "metal", 0x3f474e, { metal: 0.55 });
      crateStack(X + 21.6, fy, Z + 12.2, 0x6b5038, 0x445258);
      crateStack(X + 15.6, fy, Z + 12.0, 0x5c4430, 0x4c584e);
      waterJugs(X + 18.6, fy, Z + 12.6);
      sandbagRow(X + 14.4, Z + 1.4, X + 14.4, Z - 0.8, 2);
      bulkheadLamp(X + 20.6, F + H - 0.65, Z + 5.0, 0xd8743c, 12, 0.85);
      bulkheadLamp(X + 16.5, F + H - 0.45, Z + 5.0, 0xf0be78, 12, 0.85);
      stencilPlate("ESCOTILLA · SALIDA", X + 23.62, fy + 2.55, Z + 5.0, 3.0, 0.78, -Math.PI / 2, "#e0c894", "#22262a");
    }

    /* ---- 2. PATIO CENTRAL: ESTUFA A LEÑA CON CHIMENEA, SALA Y MESA TÁCTICA ---- */
    {
      // Tarima de pallets y alfombra gastada alrededor de la estufa
      box(X + 1.5, fy + 0.02, Z + 2.2, 7.2, 0.07, 6.2, "wood", 0x5c4632, { rough: 0.92 });
      box(X + 1.5, fy + 0.095, Z + 3.4, 3.8, 0.025, 2.4, "fabric", 0x6b3f36, { rough: 0.98 });

      // ESTUFA DE TAMBOR METÁLICO CON CHIMENEA REAL HASTA EL TECHO (nada de fogata abierta sin salida)
      const sx = X + 1.5, sz = Z + 2.0;
      colBox(sx, fy + 0.08, sz, 1.05, 0.24, 1.05, "concrete", 0x4c4844, { rough: 0.95 }); // base refractaria
      cyl(sx, fy + 0.32, sz, 0.44, 0.96, "metal", 0x2a2e32, 14, { metal: 0.65, rough: 0.62 });
      cyl(sx, fy + 1.26, sz, 0.48, 0.06, "metal", 0x3b4046, 14, { metal: 0.72 });
      // Tetera de metal sobre la estufa
      cyl(sx + 0.14, fy + 1.32, sz - 0.08, 0.13, 0.18, "metal", 0x7c868e, 10, { metal: 0.78, rough: 0.38 });
      // Boca del hogar con brasas vivas animadas (contenidas dentro de la estufa)
      box(sx, fy + 0.56, sz + 0.42, 0.38, 0.32, 0.08, "metal", 0x16181a, { metal: 0.7 });
      const ember = sphere(sx, fy + 0.72, sz + 0.38, 0.15, "metal", 0xff7b28, { em: 1.5, rough: 0.3 });
      const stoveLight = light(sx, fy + 1.05, sz + 0.6, 0xff943c, 1.55, 16);
      anims.fires.push({ mesh: ember, pl: stoveLight, baseY: fy + 0.72, baseI: stoveLight.intensity });
      // Tubo metálico vertical de chimenea saliendo del tambor hasta el ducto del techo
      cyl(sx, fy + 1.32, sz - 0.18, 0.11, H - 1.55, "metal", 0x24282c, 10, { metal: 0.72, rough: 0.58 });
      cyl(sx, F + H - 0.55, sz - 0.18, 0.18, 0.36, "metal", 0x3b4248, 10, { metal: 0.65 });
      // Leñero con troncos partidos junto a la estufa
      for (let i = 0; i < 6; i++) {
        cyl(sx - 0.95 + (i % 3) * 0.18, fy + 0.16 + Math.floor(i / 3) * 0.16, sz - 0.25, 0.075, 0.68, "wood", 0x5c3e26, 8, { rot: [Math.PI / 2, 0.08, 0] });
      }

      // Asientos recuperados (sillón gastado, banca de madera, mesa de carrete)
      colBox(sx, fy + 0.09, sz + 3.2, 2.35, 0.42, 0.85, "fabric", 0x4d5a58, { rough: 0.95 });
      box(sx, fy + 0.51, sz + 3.52, 2.35, 0.52, 0.22, "fabric", 0x455250, { rough: 0.95 });
      for (const dx of [-1.06, 1.06]) box(sx + dx, fy + 0.36, sz + 3.2, 0.22, 0.34, 0.85, "fabric", 0x455250, { rough: 0.95 });
      box(sx - 2.7, fy + 0.09, sz + 0.4, 0.55, 0.44, 2.2, "wood", 0x6b4c35);
      cyl(sx, fy + 0.09, sz + 1.65, 0.52, 0.46, "wood", 0x6d513a, 12); // carrete como mesa baja
      cyl(sx + 0.18, fy + 0.55, sz + 1.6, 0.06, 0.14, "metal", 0xb84c3c, 8);
      cyl(sx - 0.16, fy + 0.55, sz + 1.72, 0.06, 0.14, "metal", 0x4c7c88, 8);

      // MESA TÁCTICA DE PLANIFICACIÓN CON MAPA DE MAIPÚ Y TEMPLO VOTIVO (X+5.4, Z-0.8)
      const tx = X + 5.2, tz = Z - 0.8;
      colBox(tx, fy, tz, 2.6, 0.82, 1.35, "wood", 0x543c2a, { rough: 0.88 });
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
      // Radio de onda corta + lámpara articulada sobre la mesa táctica
      box(tx + 0.82, fy + 0.82, tz - 0.25, 0.56, 0.34, 0.36, "metal", 0x2e353a, { metal: 0.55 });
      box(tx + 0.82, fy + 0.98, tz - 0.06, 0.26, 0.1, 0.02, "metal", 0xe8a846, { em: 0.9 });
      bar([tx + 1.05, fy + 1.15, tz - 0.35], [tx + 1.12, fy + 1.95, tz - 0.35], 0.012, "metal", 0x9aa2a8);
      bar([tx - 1.05, fy + 0.82, tz - 0.4], [tx - 0.72, fy + 1.48, tz - 0.12], 0.022, "metal", 0x3b4046);
      cone(tx - 0.68, fy + 1.38, tz - 0.1, 0.16, 0.18, "metal", 0x3e4844, 10, { metal: 0.5 });
      light(tx - 0.4, fy + 1.42, tz, 0xffcc7c, 0.95, 10);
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

      // Montículos de tierra/escombros y sacos llenos a los costados (centro X-2..X+2 despejado hasta Z-11.5)
      for (const [mx, mz, mr, mh] of [
        [-4.2, -11.4, 1.45, 1.1], [-4.6, -9.2, 1.15, 0.8], [4.3, -11.2, 1.5, 1.15], [4.7, -8.8, 1.1, 0.75]
      ]) {
        cone(X + mx, fy, Z + mz, mr, mh, "dirt", 0x644f3b, 9, { rough: 0.98 });
        box(X + mx * 0.85, fy + 0.18, Z + mz + 0.5, 0.58, 0.36, 0.48, "concrete", 0x5c6268, { rot: [0.2, 0.5, -0.2] });
      }
      sandbagRow(X - 5.4, Z - 6.2, X - 5.4, Z - 12.2, 3);
      sandbagRow(X + 5.4, Z - 6.2, X + 5.4, Z - 12.2, 3);

      // Carretilla sobre tablones + palas y picotas
      for (const dx of [-2.9, -2.3]) box(X + dx, fy + 0.06, Z - 8.4, 0.24, 0.05, 4.2, "wood", 0x6e5136);
      const wx = X - 2.6, wz = Z - 8.6;
      box(wx, fy + 0.34, wz, 0.78, 0.36, 1.05, "metal", 0x3a5262, { metal: 0.55 });
      cone(wx, fy + 0.62, wz, 0.34, 0.24, "dirt", 0x624d3a, 8);
      cyl(wx, fy + 0.22, wz - 0.62, 0.22, 0.12, "metal", 0x1c2024, 10, { rot: [0, 0, Math.PI / 2] });
      for (const hx of [-0.3, 0.3]) bar([wx + hx, fy + 0.42, wz + 0.4], [wx + hx, fy + 0.58, wz + 1.15], 0.03, "wood", 0x7a5c3c);
      // Picota y pala apoyadas en puntal poniente
      bar([X - 3.3, fy, Z - 5.9], [X - 3.05, fy + 1.45, Z - 5.5], 0.025, "wood", 0x7c5a38);
      box(X - 3.05, fy + 1.38, Z - 5.5, 0.58, 0.08, 0.08, "metal", 0x3b4248, { metal: 0.72 });

      // Compresor amarillo + manguera neumática + martillo demoledor
      colBox(X + 4.2, fy, Z - 7.8, 1.15, 0.85, 0.72, "metal", 0xd49c24, { metal: 0.45, rough: 0.52 });
      cyl(X + 4.2, fy + 0.22, Z - 7.8, 0.24, 0.98, "metal", 0xc28a1e, 10, { rot: [0, 0, Math.PI / 2], metal: 0.55 });
      cable([X + 3.6, fy + 0.4, Z - 8.0], [X + 2.3, fy + 0.22, Z - 11.2], 0.22, 0.03, 0x1c2024);
      bar([X + 2.3, fy + 0.15, Z - 11.2], [X + 2.1, fy + 1.05, Z - 11.0], 0.055, "metal", 0x424a52, { metal: 0.72 });
      box(X + 2.1, fy + 0.98, Z - 11.0, 0.44, 0.07, 0.07, "metal", 0x262c32, { metal: 0.7 });

      // Dos focos halógenos de obra en trípode iluminando el frente de excavación
      for (const fx of [X - 3.4, X + 3.4]) {
        const fz = Z - 6.6;
        for (let a = 0; a < 3; a++) {
          const ang = a * 2.094;
          bar([fx, fy + 1.25, fz], [fx + Math.cos(ang) * 0.52, fy, fz + Math.sin(ang) * 0.52], 0.022, "metal", 0x2a3036);
        }
        cyl(fx, fy + 1.2, fz, 0.025, 0.75, "metal", 0xc89a24, 8);
        box(fx, fy + 1.92, fz, 0.44, 0.32, 0.22, "metal", 0xd8a224, { metal: 0.42 });
        box(fx, fy + 1.94, fz - 0.12, 0.36, 0.24, 0.04, "metal", 0xfff0c8, { em: 1.5, rough: 0.2 });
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
      colBox(wx, fy, wz, 2.8, 0.92, 1.05, "wood", 0x62442e, { rough: 0.88 });
      box(wx - 0.9, fy + 0.92, wz - 0.25, 0.34, 0.26, 0.28, "metal", 0x3b4852, { metal: 0.72 }); // prensa tornillo
      box(wx + 0.7, fy + 0.92, wz + 0.1, 0.52, 0.22, 0.32, "metal", 0x8c3028, { metal: 0.55 }); // caja herramientas
      // Panel perforado de herramientas sobre el banco
      box(wx, fy + 1.45, wz - 0.58, 2.6, 1.15, 0.08, "wood", 0x463526, { rough: 0.92 });
      for (let i = -0.9; i <= 0.9; i += 0.36) {
        box(wx + i, fy + 1.72, wz - 0.52, 0.08, 0.48, 0.04, "metal", 0x8c969e, { metal: 0.78 });
      }
      // Estanterías metálicas de chatarra y repuestos en el muro norte del taller
      for (const sx of [X + 11.4, X + 14.8]) {
        colBox(sx, fy, Z - 12.8, 2.4, 2.25, 0.85, "metal", 0x3e464e, { metal: 0.58 });
        for (let sh = 0.55; sh <= 1.85; sh += 0.65) {
          box(sx, fy + sh, Z - 12.8, 2.28, 0.06, 0.78, "wood", 0x604a36);
          box(sx - 0.6, fy + sh + 0.06, Z - 12.8, 0.52, 0.36, 0.48, "metal", 0x5c6658);
          box(sx + 0.55, fy + sh + 0.06, Z - 12.8, 0.46, 0.32, 0.44, "metal", 0x7c4832);
        }
      }

      // GENERADOR DIÉSEL ENJAULADO CON DUCTO DE ESCAPE AL TECHO (X+19.6, Z-9.8)
      const gx = X + 19.6, gz = Z - 9.8;
      colBox(gx, fy, gz, 3.2, 0.24, 2.1, "concrete", 0x3d4248, { rough: 0.94 });
      box(gx, fy + 0.24, gz, 2.55, 1.38, 1.32, "metal", 0x455442, { metal: 0.55, rough: 0.58 });
      box(gx - 0.85, fy + 0.85, gz + 0.68, 0.62, 0.56, 0.08, "metal", 0x22282c, { metal: 0.65 });
      sphere(gx - 0.72, fy + 1.2, gz + 0.74, 0.045, "metal", 0x48e078, { em: 1.2 });
      // Jaula de protección + tubo de escape subiendo hacia la chimenea de superficie
      for (const dx of [-1.55, 1.55]) for (const dz of [-1.02, 1.02]) {
        bar([gx + dx, fy + 0.2, gz + dz], [gx + dx, fy + 2.15, gz + dz], 0.03, "metal", 0x6a7278);
      }
      cyl(gx + 0.85, fy + 1.62, gz - 0.2, 0.14, H - 1.85, "metal", 0x5c646a, 10, { metal: 0.72 });
      // Bidones de combustible diésel
      for (let i = 0; i < 3; i++) box(X + 22.6, fy, Z - 11.8 + i * 0.72, 0.42, 0.62, 0.32, "metal", 0x8c2c24, { metal: 0.45 });

      // Banco de baterías automotrices y tablero eléctrico principal en el muro este
      colBox(X + 22.8, fy, Z - 6.2, 0.85, 0.95, 2.8, "wood", 0x4e3c2c);
      for (let i = 0; i < 6; i++) {
        box(X + 22.75, fy + 0.95, Z - 7.2 + i * 0.42, 0.44, 0.32, 0.3, "metal", 0x1e2226, { metal: 0.3 });
      }
      box(X + 23.58, fy + 1.65, Z - 6.2, 0.22, 1.35, 1.45, "metal", 0x4a545c, { metal: 0.62 });
      cable([X + 22.8, fy + 2.6, Z - 6.2], [X + 12.0, fy + 3.2, Z - 6.2], 0.35, 0.03, 0x1b2024);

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

      // Mesa veterinaria de acero inoxidable + lámpara quirúrgica + soporte de suero
      const vx = X - 16.6, vz = Z + 7.6;
      colBox(vx, fy, vz, 2.1, 0.92, 1.05, "metal", 0x9aa8a8, { metal: 0.68, rough: 0.36 });
      box(vx, fy + 0.92, vz, 1.9, 0.06, 0.88, "fabric", 0xd8e6e2, { rough: 0.82 });
      cyl(vx, fy + 2.65, vz, 0.42, 0.16, "metal", 0xc8d4d4, 14, { metal: 0.5 });
      sphere(vx, fy + 2.58, vz, 0.22, "metal", 0xe6fff8, { em: 1.35, rough: 0.2 });
      bar([vx, fy + 2.8, vz], [vx, F + H, vz], 0.04, "metal", 0x626c70);
      light(vx, fy + 2.4, vz, 0xdcf6f0, 1.35, 14);
      // Soporte IV + carrito de instrumental
      cyl(vx + 1.35, fy, vz - 0.55, 0.025, 2.0, "metal", 0xa6b2b6, 8, { metal: 0.78 });
      box(vx + 1.35, fy + 1.72, vz - 0.45, 0.12, 0.24, 0.08, "metal", 0xcce8ec, { op: 0.75 });
      colBox(vx - 1.55, fy, vz + 0.35, 0.75, 0.82, 0.55, "metal", 0x8c9aa0, { metal: 0.62 });

      // Camilla de recuperación, botiquín y lavamanos con bidón
      colBox(X - 21.2, fy, Z + 11.4, 2.25, 0.58, 1.05, "metal", 0x6c767c, { metal: 0.55 });
      box(X - 21.2, fy + 0.58, Z + 11.4, 2.1, 0.16, 0.94, "fabric", 0x5c6e5c, { rough: 0.94 });
      colBox(X - 22.9, fy, Z + 5.2, 0.85, 2.15, 2.6, "metal", 0xc2cecc, { metal: 0.35, rough: 0.55 });
      waterJugs(X - 22.6, fy, Z + 8.8);

      // Rincón acogedor del Cyber-Perro: cama acolchada + platos metálicos de comida y agua
      const dx = X - 12.6, dz = Z + 11.8;
      box(dx, fy + 0.02, dz, 1.45, 0.12, 1.15, "wood", 0x6b4e34);
      box(dx, fy + 0.14, dz, 1.25, 0.18, 0.95, "fabric", 0x7c5a44, { rough: 0.96 });
      cyl(dx - 0.95, fy + 0.02, dz + 0.2, 0.18, 0.1, "metal", 0x9aa6ac, 12, { metal: 0.75 });
      cyl(dx - 0.95, fy + 0.02, dz - 0.25, 0.18, 0.1, "metal", 0x9aa6ac, 12, { metal: 0.75 });
      cyl(dx - 0.95, fy + 0.09, dz - 0.25, 0.14, 0.03, "metal", 0x4ca6c8, 10); // agua
      stencilPlate("CLÍNICA · ENFERMERÍA", X - 8.98, fy + 3.45, Z + 6.8, 3.2, 0.74, Math.PI / 2, "#8cffb8", "#1d2622");
    }

    /* ---- 6. DORMITORIOS EN NICHOS (NO) + COMEDOR, DESPENSA Y HUERTO CASERO (SUR) ---- */
    {
      // 3 Nichos de literas de 2 pisos con divisiones de terciado, cortinas y baúles personales
      const bunkCols = [0x4f7872, 0x8e5642, 0x627058];
      for (let i = 0; i < 3; i++) {
        const bz = Z - 11.2 + i * 4.9;
        bunk(X - 21.4, bz, bunkCols[i], fy);
        bunk(X - 21.4, bz, bunkCols[(i + 1) % 3], fy + 1.18);
        if (addCollider) addCollider(X - 21.4, fy, bz, 3.4, 2.3, 1.7);
        box(X - 18.8, fy, bz + 0.2, 0.75, 0.45, 0.55, "wood", 0x5c422c); // baúl personal
        if (i < 2) {
          colBox(X - 20.6, fy, bz + 2.45, 5.2, 2.45, 0.16, "wood", 0x5c4632, { rough: 0.92 });
        }
        // Cortina de tela parcialmente corrida + luz cálida baja de cabecera
        box(X - 17.8, fy + 0.15, bz - 0.85, 0.06, 2.35, 1.05, "curtain", 0xd4c29e, { rough: 0.95 });
      }
      // Lockers metálicos y tendedero de ropa secándose
      for (let i = 0; i < 4; i++) {
        locker(X - 14.5 + i * 1.15, Z - 13.0, 0x425258, fy);
        if (addCollider) addCollider(X - 14.5 + i * 1.15, fy, Z - 13.0, 0.95, 2.0, 0.7);
      }
      clothesline([X - 17.5, fy + 2.95, Z - 1.4], [X - 10.2, fy + 2.95, Z + 1.4], 0.35);
      bulkheadLamp(X - 16.2, F + H - 0.55, Z - 6.6, 0xffc67c, 16, 1.05);
      stencilPlate("LITERAS · DESCANSO", X - 8.98, fy + 3.45, Z - 3.5, 3.0, 0.72, Math.PI / 2, "#e0cfa4", "#24201c");

      // Comedor comunitario al sur del patio (abierto y acogedor)
      const cx = X + 0.8, cz = Z + 11.2;
      colBox(cx, fy, cz, 4.4, 0.82, 1.25, "wood", 0x6a4b33, { rough: 0.88 });
      box(cx, fy, cz - 0.95, 4.0, 0.46, 0.42, "wood", 0x5a3f2a);
      box(cx, fy, cz + 0.95, 4.0, 0.46, 0.42, "wood", 0x5a3f2a);
      for (let i = -1.4; i <= 1.4; i += 0.95) {
        cyl(cx + i, fy + 0.83, cz - 0.25, 0.14, 0.03, "metal", 0xc8c4b8, 10);
        cyl(cx + i + 0.22, fy + 0.83, cz + 0.22, 0.06, 0.12, "metal", 0x627c84, 8);
      }
      // Despensa y estación de agua filtrada (X+7.8, Z+12.8)
      colBox(X + 7.6, fy, Z + 12.8, 3.4, 2.1, 0.85, "wood", 0x5c422c);
      for (let sh = 0.55; sh <= 1.75; sh += 0.6) {
        for (let k = -1.2; k <= 1.2; k += 0.48) {
          cyl(X + 7.6 + k, fy + sh, Z + 12.75, 0.11, 0.26, "metal", k > 0 ? 0x8c4434 : 0x5c7252, 8);
        }
      }
      colBox(X + 10.9, fy, Z + 12.6, 2.2, 0.82, 0.9, "wood", 0x56402e);
      waterJugs(X + 10.7, fy + 0.82, Z + 12.6);

      // Huerto hidropónico casero compacto de tubos PVC en el muro sur (X-5.4, Z+12.7)
      const hx = X - 5.4, hz = Z + 12.7;
      colBox(hx, fy, hz, 3.8, 0.52, 0.95, "metal", 0x3a444a, { metal: 0.5 }); // estanque solución
      for (const dx of [-1.85, 1.85]) bar([hx + dx, fy, hz], [hx + dx, fy + 2.35, hz], 0.035, "metal", 0x646e74);
      for (let tier = 0; tier < 3; tier++) {
        const ty = fy + 0.95 + tier * 0.52;
        cyl(hx, ty, hz, 0.09, 3.6, "metal", 0xd6dad8, 10, { rot: [0, 0, Math.PI / 2], rough: 0.45 });
        for (let p = -1.4; p <= 1.4; p += 0.46) {
          sphere(hx + p, ty + 0.15, hz, 0.13, "fabric", tier % 2 ? 0x3c8a4a : 0x4ca256, { rough: 0.9 });
        }
      }
      box(hx, fy + 2.38, hz, 3.4, 0.06, 0.16, "metal", 0xd896c8, { em: 0.85 });
      light(hx, fy + 2.15, hz - 0.35, 0xdca0cc, 0.55, 8);
      bulkheadLamp(X + 1.2, F + H - 0.55, Z + 11.2, 0xffca80, 14, 0.95);
    }
  }

  return { buildUnderground };
})();
