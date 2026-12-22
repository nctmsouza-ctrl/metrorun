/* Metrorunners · js/core/escenas.js — Gestor de Escenas real y extensible.
   Unifica toda la app bajo un único concepto de escena activa (superficie ↔ metro-pm01,
   y a futuro cualquier otra estación o interior especial).
   Cada escena declara: scene, colliders/queryBoxes, interactables (USE), fog, background,
   envMap (ENV_CITY / ENV_METRO), update(dt), onEnter/onExit/onRespawn y minimap/hudLabel.
   Nunca destruye Plaza de Maipú ni fuga mapas PBR o PMREM de VRAM. */
"use strict";

window.createSceneManager = function createSceneManager({
  THREE, scene, player, dog, camera, st, respawnAt, toast, openBackpack,
  surfaceQueryBoxes, surfaceUpdate, onSave
}) {
  const registry = new Map();
  const protectedTextures = new WeakSet();
  const SHARED_TEXTURE_KEYS = [
    "map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap",
    "aoMap", "alphaMap", "bumpMap", "envMap"
  ];

  let active = null;
  let transitioning = false;
  let transitionCount = 0;
  let savedSurfaceCamDist = null;

  function protectTexture(tex) {
    if (tex && typeof tex === "object") protectedTextures.add(tex);
  }
  function protectPBRBundle(pbr) {
    if (!pbr || typeof pbr !== "object") return;
    protectTexture(pbr.map);
    protectTexture(pbr.normalMap);
    protectTexture(pbr.roughnessMap);
    protectTexture(pbr.metalnessMap);
    protectTexture(pbr.emissiveMap);
  }

  // Proteger mapas compartidos de entorno y PBR globales contra dispose accidental
  function registerGlobalSharedTextures() {
    if (typeof ENV_CITY !== "undefined") protectTexture(ENV_CITY);
    if (typeof ENV_METRO !== "undefined") protectTexture(ENV_METRO);
    if (typeof PBR_ASPH !== "undefined") protectPBRBundle(PBR_ASPH);
    if (typeof PBR_CONC !== "undefined") protectPBRBundle(PBR_CONC);
    if (typeof PBR_PAVE !== "undefined") protectPBRBundle(PBR_PAVE);
    if (typeof PBR_ROOF !== "undefined") protectPBRBundle(PBR_ROOF);
    if (typeof PBR_BARK !== "undefined") protectPBRBundle(PBR_BARK);
    if (typeof TX_CONE !== "undefined") protectTexture(TX_CONE);
    if (typeof TX_PUDDLE !== "undefined") protectTexture(TX_PUDDLE);
  }
  registerGlobalSharedTextures();

  // Libera recursos propios de una escena temporal sin tocar mapas PBR/envMap compartidos
  function disposeSceneResources(threeScene) {
    if (!threeScene || threeScene === scene) return;
    const geos = new Set();
    const mats = new Set();
    const texs = new Set();
    threeScene.traverse(obj => {
      if (obj.geometry && typeof obj.geometry.dispose === "function") geos.add(obj.geometry);
      if (obj.material) {
        const list = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of list) {
          if (!m) continue;
          mats.add(m);
          for (const k of SHARED_TEXTURE_KEYS) {
            const t = m[k];
            if (t && !protectedTextures.has(t) && typeof t.dispose === "function") texs.add(t);
          }
        }
      }
    });
    for (const t of texs) t.dispose();
    for (const m of mats) if (typeof m.dispose === "function") m.dispose();
    for (const g of geos) g.dispose();
    threeScene.environment = null;
  }

  // Aplica fog, background y envMap declarados por la escena sin re-asignar objetos ni fugar VRAM
  function applyAtmosphere(desc) {
    const sc = desc && desc.scene;
    if (!sc) return;
    if (desc.background != null) {
      if (sc.background && sc.background.isColor) sc.background.setHex(desc.background);
      else sc.background = new THREE.Color(desc.background);
    }
    if (desc.fog) {
      const col = desc.fog.color != null ? desc.fog.color : (desc.background || 0x071018);
      const dens = desc.fog.density != null ? desc.fog.density : 0.02;
      if (sc.fog && sc.fog.isFogExp2) {
        sc.fog.color.setHex(col);
        sc.fog.density = dens;
      } else {
        sc.fog = new THREE.FogExp2(col, dens);
      }
    }
    if (desc.envMap !== undefined) {
      const env = typeof desc.envMap === "function" ? desc.envMap() : desc.envMap;
      if (env) protectTexture(env);
      if (sc.environment !== env) sc.environment = env || null;
    }
  }

  // Mueve jugador, perro y cámara al grafo de la escena activa sin clonar nada
  function attachActorsTo(targetScene) {
    if (!targetScene) return;
    if (player && player.parent !== targetScene) targetScene.add(player);
    if (dog && dog.parent !== targetScene) targetScene.add(dog);
    const camObj = camera || (typeof window !== "undefined" ? window.camera : null);
    if (camObj && camObj.parent !== targetScene) targetScene.add(camObj);
    if (st) {
      st.vx = 0;
      st.vy = 0;
      st.vz = 0;
    }
  }

  function normalizeId(id) {
    if (id === "metro") return "metro-pm01";
    return id || "superficie";
  }

  function register(id, descriptor) {
    if (!id || !descriptor || !descriptor.scene) {
      throw new Error("Escena inválida: se requiere id y scene");
    }
    const desc = {
      id,
      label: descriptor.label || id.toUpperCase(),
      indoor: !!descriptor.indoor,
      weather: descriptor.weather !== undefined ? !!descriptor.weather : !descriptor.indoor,
      combat: !!descriptor.combat,
      persistent: descriptor.persistent !== false,
      scene: descriptor.scene,
      fog: descriptor.fog || null,
      background: descriptor.background != null ? descriptor.background : null,
      envMap: descriptor.envMap !== undefined ? descriptor.envMap : null,
      colliders: descriptor.colliders || [],
      queryBoxes: descriptor.queryBoxes || null,
      interactables: descriptor.interactables || [],
      minimap: descriptor.minimap || null,
      hudLabel: descriptor.hudLabel || null,
      onEnter: descriptor.onEnter || null,
      onExit: descriptor.onExit || null,
      onRespawn: descriptor.onRespawn || null,
      update: descriptor.update || null,
      dispose: descriptor.dispose || null,
      meta: descriptor.meta || {}
    };
    applyAtmosphere(desc);
    registry.set(id, desc);
    return desc;
  }

  function unregister(id) {
    const key = normalizeId(id);
    const desc = registry.get(key);
    if (!desc || desc.persistent || desc === active) return false;
    if (typeof desc.dispose === "function") desc.dispose();
    else disposeSceneResources(desc.scene);
    registry.delete(key);
    return true;
  }

  function resolveList(v) {
    return typeof v === "function" ? v() : (v || []);
  }

  function getColliders() {
    return active ? resolveList(active.colliders) : [];
  }

  function queryBoxes(x0, x1, z0, z1, out) {
    const buf = out || [];
    if (!active) { buf.length = 0; return buf; }
    if (typeof active.queryBoxes === "function") {
      return active.queryBoxes(x0, x1, z0, z1, buf);
    }
    buf.length = 0;
    const cols = resolveList(active.colliders);
    for (let i = 0; i < cols.length; i++) {
      const b = cols[i];
      if (b.x1 > x0 && b.x0 < x1 && b.z1 > z0 && b.z0 < z1) buf.push(b);
    }
    return buf;
  }

  function getInteractables() {
    return active ? resolveList(active.interactables) : [];
  }

  function persistState() {
    if (typeof onSave === "function") {
      onSave();
      return;
    }
    if (typeof GS === "undefined" || !GS || typeof GS.save !== "function") return;
    const prev = GS.load() || {};
    GS.save({
      ...prev,
      scene: active ? active.id : "superficie",
      metroZone: metroBase ? metroBase.zone : "surface",
      savedAt: Date.now()
    });
  }

  function runWithFade(fn, instant) {
    if (typeof fn !== "function") return;
    const fadeEl = typeof document !== "undefined" ? document.getElementById("sceneFade") : null;
    if (instant || !fadeEl) {
      fn();
      persistState();
      return;
    }
    if (transitioning) return;
    transitioning = true;
    fadeEl.classList.add("on");
    setTimeout(() => {
      try {
        fn();
        persistState();
      } finally {
        requestAnimationFrame(() => {
          fadeEl.classList.remove("on");
          setTimeout(() => { transitioning = false; }, 220);
        });
      }
    }, 180);
  }

  function switchImmediate(targetId, opts) {
    const id = normalizeId(targetId);
    const next = registry.get(id);
    if (!next) return false;
    const prev = active;
    const o = opts || {};

    if (prev && prev !== next && typeof prev.onExit === "function") {
      prev.onExit({ next, opts: o });
    }
    if (prev && prev !== next && typeof ZA !== "undefined") ZA.clear();

    active = next;
    applyAtmosphere(next);
    attachActorsTo(next.scene);

    if (typeof next.onEnter === "function") {
      next.onEnter({ prev, opts: o });
    }
    transitionCount++;
    return true;
  }

  function go(targetId, opts) {
    const id = normalizeId(targetId);
    if (!registry.has(id)) return false;
    const o = opts || {};
    runWithFade(() => switchImmediate(id, o), !!o.instant);
    return true;
  }

  function respawn() {
    if (active && typeof active.onRespawn === "function") {
      active.onRespawn();
      return;
    }
    if (typeof respawnAt === "function" && typeof CJ_ !== "undefined") {
      respawnAt(CJ_.inicio.x, CJ_.inicio.y, CJ_.inicio.z);
    }
  }

  function update(dt) {
    if (active && typeof active.update === "function") {
      active.update(dt);
    }
  }

  /* ==================== Escena 1: Superficie (Plaza de Maipú) ==================== */
  register("superficie", {
    label: "PLAZA DE MAIPÚ",
    indoor: false,
    weather: true,
    combat: true,
    persistent: true,
    scene,
    background: typeof CONFIG !== "undefined" ? CONFIG.mundo.colorNiebla : 0x0b1022,
    fog: {
      color: typeof CONFIG !== "undefined" ? CONFIG.mundo.colorNiebla : 0x0b1022,
      density: typeof CONFIG !== "undefined" ? CONFIG.mundo.densidadNiebla : 0.0042
    },
    envMap: () => (typeof ENV_CITY !== "undefined" ? ENV_CITY : null),
    colliders: () => (typeof boxes !== "undefined" ? boxes : []),
    queryBoxes: (x0, x1, z0, z1, out) => {
      if (typeof surfaceQueryBoxes === "function") return surfaceQueryBoxes(x0, x1, z0, z1, out);
      return out;
    },
    interactables: () => (typeof USE !== "undefined" ? USE : []),
    onEnter({ prev, opts }) {
      if (typeof P !== "undefined" && savedSurfaceCamDist !== null) {
        P.camDist = savedSurfaceCamDist;
        savedSurfaceCamDist = null;
      }
      if (opts && opts.spawn && typeof respawnAt === "function") {
        respawnAt(opts.spawn.x, opts.spawn.y, opts.spawn.z, opts.spawn.yaw != null ? opts.spawn.yaw : Math.PI);
      } else if (prev && prev.id === "metro-pm01" && metroBase && typeof respawnAt === "function") {
        respawnAt(...metroBase.llegadas.calle);
        if (st) st.invuln = 2;
        if (typeof rubenSalida === "function") rubenSalida(); // Rubén saluda por radio al salir del refugio y manda a la torre médica
      }
    },
    onRespawn() {
      if (typeof respawnAt === "function" && typeof CJ_ !== "undefined") {
        respawnAt(CJ_.inicio.x, CJ_.inicio.y, CJ_.inicio.z);
      }
    },
    update(dt) {
      if (typeof surfaceUpdate === "function") surfaceUpdate(dt);
    }
  });

  /* ==================== Escena 2: Refugio Metro PM-01 ==================== */
  const metroScene = new THREE.Scene();
  metroScene.add(new THREE.HemisphereLight(0xd8c8ae, 0x1a1e24, 0.6));
  metroScene.add(new THREE.AmbientLight(0x9e9280, 0.22));

  const metroGroup = new THREE.Group();
  metroScene.add(metroGroup);

  const metroColliders = [];
  const metroPoints = [];
  const geoCache = new Map();
  const matCache = new Map();
  let metroBase = null;

  function addMetroCollider(x, y, z, w, h, d) {
    const b = {
      x0: x - w / 2, x1: x + w / 2,
      y0: y, y1: y + h,
      z0: z - d / 2, z1: z + d / 2,
      t: "b"
    };
    metroColliders.push(b);
    return b; // el del tren se mueve (conductor.js)
  }

  function block(targetGroup, x, y, z, w, h, d, color, solid, em) {
    const gk = `${w.toFixed(2)}_${h.toFixed(2)}_${d.toFixed(2)}`;
    let geo = geoCache.get(gk);
    if (!geo) {
      geo = new THREE.BoxGeometry(w, h, d);
      geoCache.set(gk, geo);
    }
    const mk = `${color}_${em || 0}`;
    let mat = matCache.get(mk);
    if (!mat) {
      mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.78,
        metalness: 0.08,
        emissive: em ? new THREE.Color(em) : new THREE.Color(0x000000),
        emissiveIntensity: em ? 0.65 : 0
      });
      matCache.set(mk, mat);
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y + h / 2, z);
    (targetGroup || metroGroup).add(mesh);
    if (solid) addMetroCollider(x, y, z, w, h, d);
    return mesh;
  }

  function buildMetroOnce() {
    if (metroBase || typeof createMetroBase !== "function") return;
    // PM-01 dentro de la estación real (metro-real.js); ?pm01=viejo vuelve a la base anterior
    const fabrica = typeof createMetroReal === "function" && !/[?&]pm01=viejo/.test(location.search) ? createMetroReal : createMetroBase;
    metroBase = fabrica({
      THREE,
      scene: metroScene,
      group: metroGroup,
      block,
      respawnAt,
      st,
      toast,
      setMetroMode: () => {},
      addCollider: addMetroCollider
    });
    metroBase.build();
    const o = metroBase.origin;
    const lv = metroBase.levels;
    if (metroBase.real) {
      metroPoints.length = 0;
      // "caja": botín de la estación, mismo saqueo que en la calle (saqueo.js)
      for (const p of metroBase.puntos()) if (p.id === "caja") { const c = { tabla: p.tabla, da: {}, abre: 0 }; metroPoints.push({ ...p, fn: () => abrirCaja(c) }); }
      else metroPoints.push({ ...p, pm: p.id === "salir" ? 1 : undefined,
        fn: p.id === "salir" ? () => go("superficie") : () => tallerAbrir() });
      return;
    }

    // Límites de contención para Galería y Andén
    addMetroCollider(o.x - 23.8, lv.mezz, o.z, 0.5, 5.2, 22);
    addMetroCollider(o.x + 23.8, lv.mezz, o.z, 0.5, 5.2, 22);
    addMetroCollider(o.x, lv.mezz, o.z - 10.8, 48, 5.2, 0.5);
    addMetroCollider(o.x, lv.mezz, o.z + 10.8, 48, 5.2, 0.5);
    addMetroCollider(o.x, lv.platform, o.z - 10.8, 50, 6.0, 0.5);
    addMetroCollider(o.x, lv.platform, o.z + 10.8, 50, 6.0, 0.5);

    // Puntos interactuables (USE) propios de metro-pm01
    metroPoints.length = 0;
    metroPoints.push(
      { ...metroBase.basePoint(), pm: 1, fn: () => go("superficie") },
      { ...metroBase.mezzPoint(), pm: 2, fn: () => go("metro-pm01", { zone: "mezz" }) },
      { ...metroBase.backBasePoint(), pm: 3, fn: () => go("metro-pm01", { zone: "base" }) },
      { ...metroBase.platformPoint(), pm: 4, fn: () => go("metro-pm01", { zone: "platform" }) },
      { ...metroBase.backMezzPoint(), pm: 5, fn: () => go("metro-pm01", { zone: "mezz" }) },
      {
        x: o.x + 12.0, y: lv.base + 0.4, z: o.z - 6.2, r: 3.4,
        txt: "Banco de trabajo · Crafteo", propia: true,
        fn: () => { if (typeof openBackpack === "function") openBackpack(true); }
      }
    );
  }

  // Pre-construir una sola vez para transiciones sin tirones ni recreación de recursos VRAM
  buildMetroOnce();

  register("metro-pm01", {
    label: "REFUGIO PM-01",
    indoor: true,
    weather: false,
    combat: false,
    persistent: true,
    scene: metroScene,
    background: 0x0c0f13,
    fog: { color: 0x0c0f13, density: 0.022 },
    envMap: () => (typeof ENV_METRO !== "undefined" ? ENV_METRO : null),
    colliders: metroColliders,
    interactables: metroPoints,
    hudLabel() {
      if (!metroBase) return "REFUGIO PM-01";
      return metroBase.zone === "mezz" ? "GALERÍA PM-01"
        : metroBase.zone === "platform" ? "ANDÉN PM-01"
        : "BASE PM-01";
    },
    minimap(c, cx, cz, playerState) {
      const o = metroBase ? metroBase.origin : { x: 44, z: -52.4 };
      const isBase = !metroBase || metroBase.zone === "base";
      const zName = metroBase && metroBase.zone === "mezz" ? "GALERÍA"
        : metroBase && metroBase.zone === "platform" ? "ANDÉN"
        : "BASE PM-01";
      const S = metroBase && metroBase.real ? 1.2 : 2.4;
      const sx = (wx) => cx + (wx - playerState.x) * S;
      const sz = (wz) => cz + (wz - playerState.z) * S;
      c.fillStyle = MAPA.fondo;
      c.fillRect(0, 0, 140, 140);
      c.strokeStyle = MAPA.polvo;
      c.lineWidth = 1.5;
      if (metroBase && metroBase.real) {
        for (const r of metroBase.planta) {
          c.strokeStyle = r[4] === metroBase.zone ? MAPA.borde : MAPA.polvo;
          c.strokeRect(sx(r[0]), sz(r[1]), (r[2] - r[0]) * S, (r[3] - r[1]) * S);
        }
      } else if (isBase) {
        c.strokeRect(sx(o.x - 24), sz(o.z - 14), 48 * S, 28 * S);
        c.strokeStyle = MAPA.borde;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(sx(o.x + 13.5), sz(o.z - 1.5)); c.lineTo(sx(o.x + 13.5), sz(o.z + 14));
        c.moveTo(sx(o.x + 13.5), sz(o.z - 1.5)); c.lineTo(sx(o.x + 24), sz(o.z - 1.5));
        c.moveTo(sx(o.x + 8.8), sz(o.z - 14)); c.lineTo(sx(o.x + 8.8), sz(o.z - 1.5));
        c.moveTo(sx(o.x - 9.2), sz(o.z - 14)); c.lineTo(sx(o.x - 9.2), sz(o.z + 14));
        c.moveTo(sx(o.x - 24), sz(o.z + 2.5)); c.lineTo(sx(o.x - 9.2), sz(o.z + 2.5));
        c.stroke();
        c.strokeStyle = MAPA.ocre;
        c.strokeRect(sx(o.x - 6.2), sz(o.z - 14), 12.4 * S, 8.5 * S);
      } else {
        c.strokeRect(sx(o.x - 24), sz(o.z - 11), 48 * S, 22 * S);
      }
      c.fillStyle = MAPA.ocre;
      for (const pt of metroPoints) {
        if (Math.abs(pt.y - playerState.y) > 3) continue;
        c.fillRect(sx(pt.x) - 3, sz(pt.z) - 3, 6, 6);
      }
      c.fillStyle = MAPA.papel;
      c.font = "600 condensed 13px Bahnschrift,'Arial Narrow',sans-serif";
      c.textAlign = "center";
      c.fillText(zName, 70, 15);
      c.save();
      c.translate(cx, cz);
      c.rotate(-playerState.face + Math.PI);
      c.fillStyle = MAPA.ocre;
      c.beginPath();
      c.moveTo(0, 5);
      c.lineTo(-3.5, -3);
      c.lineTo(3.5, -3);
      c.closePath();
      c.fill();
      c.restore();
      return true;
    },
    onEnter({ opts }) {
      buildMetroOnce();
      if (typeof P !== "undefined" && savedSurfaceCamDist === null) {
        savedSurfaceCamDist = P.camDist;
        P.camDist = Math.min(P.camDist, 3.2);
      }
      if (!metroBase) return;
      const z = opts && opts.zone ? opts.zone : "base";
      if (z === "mezz") metroBase.enterMezz();
      else if (z === "platform") metroBase.enterPlatform();
      else metroBase.enterBase();
    },
    onExit() {
      if (metroBase) metroBase.setSurfaceZone?.();
    },
    onRespawn() {
      if (metroBase) metroBase.enterBase();
    },
    update(dt) {
      if (metroBase) metroBase.update(dt);
    }
  });

  // Activar la escena inicial (Plaza de Maipú) sin tocar la posición de inicio
  active = registry.get("superficie");
  applyAtmosphere(active);

  return {
    get active() { return active; },
    get current() { return active ? active.id : "superficie"; },
    get renderScene() { return active ? active.scene : scene; },
    get metroScene() { return metroScene; },
    get metroBase() { return metroBase; },
    get colliders() { return getColliders(); },
    get points() { return getInteractables(); },
    register,
    unregister,
    get: id => registry.get(normalizeId(id)) || null,
    list: () => [...registry.keys()],
    go,
    transition: runWithFade,
    respawn,
    update,
    getColliders,
    queryBoxes,
    getInteractables,
    activePoints: getInteractables,
    protectTexture,
    disposeSceneResources,
    stats: () => ({
      activeId: active ? active.id : null,
      registered: [...registry.keys()],
      transitions: transitionCount,
      surfaceChildren: scene.children.length,
      metroChildren: metroScene.children.length,
      metroColliders: metroColliders.length,
      envCityIntact: typeof ENV_CITY !== "undefined" ? scene.environment === ENV_CITY : true,
      envMetroIntact: typeof ENV_METRO !== "undefined" ? metroScene.environment === ENV_METRO : true
    }),
    // Atajos de conveniencia hacia metro-pm01 y superficie
    isUnderground: () => !!active && active.id !== "superficie",
    enterMetro: (zone, instant) => go("metro-pm01", { zone: zone || "base", instant: !!instant }),
    enterBase: instant => go("metro-pm01", { zone: "base", instant: !!instant }),
    enterMezz: instant => go("metro-pm01", { zone: "mezz", instant: !!instant }),
    enterPlatform: instant => go("metro-pm01", { zone: "platform", instant: !!instant }),
    exitMetro: instant => go("superficie", { instant: !!instant }),
    saveState: persistState,
    loadState: () => (typeof GS !== "undefined" && GS && typeof GS.load === "function" ? GS.load() : null)
  };
};
