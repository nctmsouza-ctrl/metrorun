/* Campaña de Línea 5. El motor recibe las colisiones y los objetivos de la estación activa. */
window.createMetroCampaign = function ({
  THREE, scene, st, enemies, moveEnemy, hurt, removeEnemy, hpMax, toast,
  respawnAt, enterArena, clearCombat, finish, heading, status, objective, mm, map,
  backpack, openBackpack
}) {
  const route = [
    ["Plaza de Maipú", "Plaza y Templo Votivo", "plaza"],
    ["Santiago Bueras", "Bencineras y Cerro 15", "hill"],
    ["Del Sol", "Terminal y estacionamientos", "terminal"],
    ["Monte Tabor", "Viaducto y bandejón", "viaduct"],
    ["Las Parcelas", "Pasajes y feria", "market"],
    ["Laguna Sur", "Bloques y multicancha", "court"],
    ["Barrancas", "Intercambio vial", "viaduct"],
    ["Pudahuel", "Barrio comercial", "market"],
    ["San Pablo", "Intercambio y puestos", "terminal"],
    ["Lo Prado", "Plazoleta y comercio", "plaza"],
    ["Blanqueado", "Galería de barrio", "market"],
    ["Gruta de Lourdes", "Santuario y gruta", "church"],
    ["Quinta Normal", "Parque y museo", "museum"],
    ["Cumming", "Barrio Brasil", "plaza"],
    ["Santa Ana", "Iglesia y cruce elevado", "church"],
    ["Plaza de Armas", "Catedral y plaza", "church"],
    ["Bellas Artes", "Museo y parque", "museum"],
    ["Baquedano", "Plaza Baquedano / Plaza Dignidad", "roundabout"],
    ["Parque Bustamante", "Parque lineal", "park"],
    ["Santa Isabel", "Pasajes y almacenes", "market"],
    ["Irarrázaval", "Avenida y comercio", "terminal"],
    ["Ñuble", "Viaducto y galpones", "viaduct"],
    ["Rodrigo de Araya", "Galpones y bodegas", "industrial"],
    ["Carlos Valdovinos", "Corredor industrial", "industrial"],
    ["Camino Agrícola", "Campus y patios", "museum"],
    ["San Joaquín", "Campus y explanada", "park"],
    ["Pedrero", "Estadio y accesos", "court"],
    ["Mirador", "Centro comercial y paseo", "terminal"],
    ["Bellavista de La Florida", "Terminal y galerías", "market"],
    ["Vicente Valdés", "Terminal de Línea 5", "final"]
  ];
  const characters = {
    medic: { name: "Médico", color: 0x67ffc0, suit: 0xcfdbd8, healing: 55, armor: 0, damage: 0 },
    singer: { name: "Cantante", color: 0xff63cc, suit: 0x4f2362, healing: 32, armor: 0, damage: 3 },
    secretary: { name: "Secretaria", color: 0x7bddff, suit: 0x294874, healing: 32, armor: 2, damage: 0, capacity: 3 },
    fighter: { name: "Luchadora", color: 0xffa05a, suit: 0x79332e, healing: 32, armor: 4, damage: 4 },
    athlete: { name: "Atleta", color: 0xc7ff63, suit: 0x283b35, healing: 32, armor: 0, damage: 0, athlete: true },
    engineer: { name: "Ingeniero", color: 0xffd264, suit: 0x694b2e, healing: 32, armor: 1, damage: 0, engineer: true }
  };
  const group = new THREE.Group();
  const metroScene = new THREE.Scene();
  metroScene.background = new THREE.Color(0x071018);
  metroScene.fog = new THREE.FogExp2(0x071018, .028);
  metroScene.add(new THREE.AmbientLight(0x6f8792, .72), new THREE.HemisphereLight(0x91b4c2, 0x101820, .38));
  let metroMode = false;
  function setMetroMode(value) {
    metroMode = !!value;
    if (group.parent) group.parent.remove(group);
    (metroMode ? metroScene : scene).add(group);
  }
  const cube = new THREE.BoxGeometry();
  const materials = new Map();
  const colliders = [];
  const points = [];
  let station = -1;
  let character;
  let deaths = 0, won = false;
  let death, task, gate;
  const IMPS = []; // jefes con un golpe al suelo en curso (cada uno con su círculo)
  const standardTask = { kind: "clear", done: true };
  const active = () => station >= 0;
  const arena = () => station > 0;

  function block(parent, x, y, z, w, h, d, color, solid = false, glow = false) {
    const key = color + ":" + glow;
    if (!materials.has(key)) materials.set(key, glow
      ? new THREE.MeshBasicMaterial({ color })
      : new THREE.MeshLambertMaterial({ color }));
    const mesh = new THREE.Mesh(cube, materials.get(key));
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y + h / 2, z);
    parent.add(mesh);
    if (solid) colliders.push({ x0: x-w/2, x1: x+w/2, y0: y, y1: y+h,
      z0: z-d/2, z1: z+d/2, tag: "" });
    return mesh;
  }

  const LABELS = [];
  function sign(text, x, y, z, color = "#9affcb", width = 9) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 80;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#101420";
    ctx.fillRect(0, 0, 512, 80);
    ctx.strokeStyle = color;
    ctx.strokeRect(3, 3, 506, 74);
    ctx.fillStyle = color;
    ctx.font = "bold 38px monospace";
    ctx.textAlign = "center";
    ctx.fillText(text.toUpperCase(), 256, 54, 486);
    const material = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas) });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(width, width * 80 / 512, 1);
    sprite.position.set(x, y, z);
    group.add(sprite);
    if (width < 5) LABELS.push(sprite); // letreros chicos (cajas, taller…): solo se ven de cerca
    return sprite;
  }

  const metroBase=createMetroBase({THREE,scene:metroScene,group,block,sign,respawnAt,st,toast,setMetroMode});
  const BASE=metroBase.origin;
  let inBase=false, wasInBase=false;
  function tree(x, z) {
    block(group, x, 0, z, .45, 3.4, .45, 0x504033, true);
    block(group, x, 2.5, z, 3.1, 2.8, 3.1, 0x2b5642);
    block(group, x, 4.8, z, 1.9, 1.1, 1.9, 0x386a53);
  }

  function kiosk(x, z, color) {
    block(group, x, 0, z, 6, 3.5, 4, 0x494959, true);
    block(group, x, 2.7, z+2.1, 6.5, .35, .8, color, false, true);
    block(group, x, .9, z+2.01, 4.7, 1.45, .08, 0x202531);
  }

  function buildArena(theme, landmark) {
    const accent = [0x45eaac, 0xf6b674, 0x91aaff, 0xe17fb0][station % 4];
    const box = (...args) => block(group, ...args);
    box(0, -1, 0, 94, 1, 124, 0x252731, true);
    box(0, 0, 0, 12, .025, 116, 0x343744);
    for (let z = -52; z <= 52; z += 8) box(0, .03, z, .13, .015, 3, 0x9c8861);
    for (const x of [-45, 45]) box(x, 0, 0, 2, 16, 122, 0x353848, true);
    for (const z of [-60, 60]) box(0, 0, z, 92, 16, 2, 0x353848, true);
    for (let z = -48; z <= 48; z += 16) {
      for (const x of [-39, 39]) {
        const h = 6 + ((z + 48 + station * 3) % 13);
        box(x, 0, z, 9, h, 10, 0x3d414e, true);
        for (let y = 2; y < h-1; y += 2.5) {
          box(x + (x < 0 ? 4.55 : -4.55), y, z, .1, .5, 6, 0x6b5d50);
        }
      }
      box(9, 0, z, .2, 4, .2, 0x414751);
      box(9, 3.9, z, 1.2, .17, .4, accent, false, true);
    }
    // Los hitos quedan a los lados para dejar una vía libre entre ambos accesos.
    if (theme === "hill") {
      for (const x of [-21, 21]) {
        box(x, 3.8, 13, 15, .5, 9, accent, false, true);
        for (const offset of [-5, 5]) box(x+offset, 0, 13, .6, 4, .6, 0x667683, true);
        box(x, 0, 13, 1.2, 1.65, .8, 0xa6a2a0, true);
      }
      for (let tier = 0; tier < 5; tier++) {
        box(-24, tier*1.8, -29, 29-tier*4, 1.8, 25-tier*4, 0x4b543b, true);
      }
    } else if (theme === "roundabout") {
      const island = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, .35, 32),
        new THREE.MeshLambertMaterial({ color: 0x496349 }));
      island.position.set(-19, .16, -8);
      group.add(island);
      box(-19, .34, -8, 4, .65, 4, 0x97938c, true);
      for (const z of [-16, 0]) tree(-23, z);
      box(22, 0, -20, 18, .24, 34, 0x40444d);
    } else if (theme === "church" || theme === "museum") {
      box(-23, 0, -12, 19, 5, 16, 0x807470, true);
      box(-23, 5, -12, 20, .5, 17, 0xb19d88);
      for (const x of [-30, -26, -20, -16]) box(x, 0, -2, .65, 5, .65, 0xab9d87, true);
      if (theme === "church") {
        box(-23, 5, -12, 5, 7, 5, 0x72696c, true);
        box(-23, 12, -12, .25, 2, .25, accent, false, true);
        box(-23, 13, -12, 1.3, .22, .25, accent, false, true);
      }
      for (const z of [-24, -12, 0, 12]) tree(23, z);
    } else if (theme === "viaduct" || theme === "industrial") {
      for (const z of [-31, -9, 13, 35]) {
        box(-21, 0, z, 3, 7, 3, 0x555460, true);
        box(-21, 7, z, 11, 1.5, 22, 0x6c6772, true);
        kiosk(22, z, accent);
      }
    } else if (theme === "park" || theme === "plaza" || theme === "court") {
      box(-22, 0, -5, 23, .1, 65, theme === "court" ? 0x405957 : 0x3b583e);
      for (const z of [-28, -15, 4, 19]) tree(-30, z);
      if (theme === "court") {
        for (const z of [-30, 20]) {
          box(-21, .12, z, 19, .02, .13, 0xe1decc);
          box(-21, .15, z, .25, 3, .25, 0xd8dad5, true);
        }
        box(-21, .12, -5, 19, .02, .13, 0xe1decc);
      }
      for (const z of [-22, -10, 8, 20]) box(22, 0, z, 4, .5, .9, 0x795d43, true);
    } else {
      for (let i = 0; i < 5; i++) kiosk((i % 2 ? -1 : 1)*(16 + station % 5), 24-i*11, accent);
      box(-26, 0, -31, 14, 4.5, 14, 0x514d65, true);
      box(-26, 4.5, -31, 15, .3, 15, accent, false, true);
    }
    if (theme === "final") {
      for (const x of [-8, 8]) {
        box(x, 0, -28, .95, 5, .95, 0x6a3b4b, true);
        box(x, 4.7, -28, 2.75, .25, .6, 0xff3972, false, true);
      }
      box(0, 0, -38, 15, .12, 15, 0x552a40);
    }
    sign(landmark, -18, 5.5, -9, "#d4ccff", 13);
    sign(route[station][0], 0, 4, 50);
    for (const x of [-3.6, 3.6]) {
      box(x, 0, -51, .8, 3.8, 1.4, 0x465164, true);
      box(x, 1, -50.2, .55, 1.85, .15, accent, false, true);
    }
    box(0, 3.8, -51, 8, .65, 1.8, 0x414659, true);
  }

  // vida y velocidad por tipo (escupidor, hinchado y gritón son de las oleadas)
  const HPMUL = { heavy: 1.85, runner: .7, spitter: .8, bloater: 1.4, screamer: .9 };
  const SPEED = { runner: 5, heavy: 2.1, bloater: 1.9, spitter: 2.4, screamer: 3 };
  function makeZombie(x, z, variant = "walker") {
    const boss = variant === "boss";
    const heavy = variant === "heavy";
    const runner = variant === "runner";
    // modelo vóxel HD de js/juego/zombis.js (si no está cargado, se usa el modelo de bloques de antes)
    const zm = typeof zModel === "function" ? zModel(variant) : null;
    const model = zm ? zm.g : new THREE.Group();
    const zi = typeof zInfo === "function" ? zInfo(variant) : null; // tabla de tipos de js/juego/zombis.js
    const sc = zi ? zi.sc : boss ? 2.9 : heavy ? 1.35 : runner ? .91 : 1;
    const shirt = boss ? 0x74344e : heavy ? 0x645d83 : runner ? 0x9d622f : 0x57585d;
    const skin = boss ? 0x9d626f : 0x869c68;
    if (!zm) {
      block(model, 0, .7, 0, .6, .66, .33, shirt);
      block(model, 0, 1.34, -.03, .41, .45, .37, skin);
    }
    const legs = [];
    if (!zm) for (const side of [-1, 1]) {
      block(model, side*.1, 1.56, -.223, .065, .055, .035, 0xff504e, false, true);
      const hip = new THREE.Group();
      hip.position.set(side*.18, .72, 0);
      model.add(hip);
      block(hip, 0, -.72, 0, .22, .72, .23, 0x343241);
      legs.push(hip);
      block(model, side*.39, 1.1, -.29, .19, .23, .7, skin);
      if (boss || heavy) block(model, side*.43, 1.32, 0, .37, .29, .43, shirt);
    }
    model.scale.setScalar(sc);
    model.position.set(x, 0, z);
    scene.add(model);
    const max = boss ? 1900 : Math.floor((34 + station*4)*(zi ? zi.hp : HPMUL[variant] || 1));
    const e = { type: "zombie", variant, boss, sc, x, y: 0, z, r: .36*sc, h: (zi ? zi.h : 1.8)*sc, speed0: zi ? zi.speed : SPEED[variant] || 2.6,
      g: model, zm, legs, hp: max, max, lvl: 1+Math.floor(station/3), aggro: 0, prov: 0,
      stun: 0, kx: 0, kz: 0, vx: 0, vz: 0, ph: Math.random()*6, cool: 0, slam: 3, detour: 0, side: x<0 ? -1 : 1 };
    enemies.push(e);
    return e;
  }

  // En PM-01 las oleadas de superficie quedan pausadas mientras el jugador está bajo tierra.
  const abajo = () => station === 0 && metroBase.zone !== "surface";
  function updateZombie(e, dt) {
    if (abajo()) { if (e.g.visible) e.g.visible = false; return; }
    if (!e.g.visible) e.g.visible = true;
    const dx = st.x-e.x, dz = st.z-e.z, dist = Math.max(.001, Math.hypot(dx, dz));
    const activeTarget = st.hp > 0 && (dist < (station === 0 ? 15 : 40) || e.aggro || e.prov > 0);
    if (activeTarget) e.aggro = 1;
    e.cool -= dt;
    e.stun -= dt;
    const winding = (e.boss || e.mini || e.abom) && updateBoss(e, dt, dist);
    const baseSpeed = e.speed0;
    const pace = e.boss ? (e.hp < e.max/2 ? 6.1 : 4.2) : e.dash > 0 ? baseSpeed*3.2 : baseSpeed+station*.045;
    const hold = activeTarget && special(e, dt, dist);
    const speed = activeTarget && e.stun <= 0 && !winding && !hold ? pace : 0;
    if (speed && e.variant !== "bloater" && dist < 1.35*e.sc && Math.abs(st.y-e.y) < e.h && e.cool <= 0) {
      hurt(Math.max(3, (e.boss ? 35 : e.abom ? 26 : (e.variant === "heavy" ? 19 : 9)+station*.42) - backpack.armor));
      if (e.zm) zAttack(e);
      e.cool = e.boss || e.abom ? 1.2 : .9;
    }
    const chase = dist > .8*e.sc ? speed/dist : 0;
    e.detour = Math.max(0, e.detour-dt);
    const turn = e.detour > 0 ? e.side : 0;
    const px = e.x, pz = e.z;
    e.vx = (turn ? -dz*turn : dx)*chase + e.kx;
    e.vz = (turn ? dx*turn : dz)*chase + e.kz;
    e.kx *= Math.max(0, 1-8*dt);
    e.kz *= Math.max(0, 1-8*dt);
    moveEnemy(e, dt);
    if (chase && Math.hypot(e.x-px,e.z-pz) < speed*dt*.2) {
      if (turn) e.side *= -1;
      e.detour = .5;
    }
    e.ph += dt*(speed ? 10 : 2);
    e.g.position.set(e.x, Math.abs(Math.sin(e.ph))*(speed ? .055 : .015), e.z);
    if (activeTarget) e.g.rotation.y = Math.atan2(-dx, -dz);
    e.g.rotation.z = Math.sin(e.ph)*.062;
    if (e.zm) { e.g.position.y = e.air || 0; e.g.rotation.z = 0; zAnimate(e, dt, speed); }
    else for (const [index, leg] of e.legs.entries()) {
      leg.rotation.x = speed ? Math.sin(e.ph + index*Math.PI)*.38 : 0;
    }
  }

  // golpe al suelo: aviso con un círculo y, al segundo, daño a quien siga adentro (las abominaciones lo cambian con golpeR, golpeMul y golpeCol)
  function updateBoss(e, dt, dist) {
    const A = e.abomInfo || {}, im = e.imp;
    if (im) {
      im.time -= dt;
      im.disk.material.opacity = .24 + .28 * (1 - Math.max(0, im.time));
      if (im.time > 0) return true;
      if (Math.hypot(st.x - im.x, st.z - im.z) <= im.radius && st.y < 1.35) {
        hurt(Math.max(12, (e.mini ? 30 : e.abom ? 38 : 46) - backpack.armor));
      }
      if (e.abom) puff(im.x, .3, im.z, 18, A.golpeCol || 0xff5a3a, im.radius, 1.2);
      ZA.onda(im.x, im.z, { max: e.boss ? 15 : 11, v: 9, col: A.golpeCol || 0xff4a3a, dmg: 12 });
      clearImpact(e);
      e.slam = (e.hp < e.max/2 ? 2.1 : 3.4) * (A.golpeMul || 1);
      return false;
    }
    if (e.abom && !A.golpe) return false;
    if (ZA.busy(e)) return false;
    e.slam -= dt;
    if (e.slam > 0 || dist > (e.mini ? 7 : e.abom ? 9*(A.golpeR || 1) : 11) || st.hp <= 0 || e.dash > 0) return false;
    const radius = (e.hp < e.max/2 ? 7 : 5.4) * (e.mini ? .7 : e.abom ? .8*(A.golpeR || 1) : 1);
    const disk = new THREE.Mesh(new THREE.CircleGeometry(radius, 32),
      new THREE.MeshBasicMaterial({ color: A.golpeCol || 0xff325a, transparent: true, opacity: .3, depthWrite: false }));
    disk.rotation.x = -Math.PI/2;
    disk.position.set(e.x, .045, e.z);
    group.add(disk);
    e.imp = { disk, radius, time: 1, x: e.x, z: e.z }; IMPS.push(e);
    if (!IMPS.some(o => o !== e)) toast(A.golpeCol ? "¡ALÉJATE DEL CÍRCULO AZUL!" : "¡ALÉJATE DEL CÍRCULO ROJO!", A.golpeCol ? "#7ae8ff" : "#ff798e");
    return true;
  }

  function clearImpact(e) {
    if (!e) { for (const o of IMPS.slice()) clearImpact(o); return; }
    const im = e.imp; if (!im) return;
    group.remove(im.disk); im.disk.geometry.dispose(); im.disk.material.dispose();
    e.imp = null; IMPS.splice(IMPS.indexOf(e), 1);
  }

  function loot(x, z, contents, name, color = 0xffcb6d, y = 0) {
    const crate = block(group, x, y+.04, z, 1.35, .64, .95, 0x424657);
    const strip = block(group, x, y+.68, z, 1.25, .075, .3, color, false, true);
    const label = sign(name, x, y+1.35, z, "#" + color.toString(16), 2.8);
    const remaining = Object.entries(contents);
    const point = { x, y, z, r: y ? 3.2 : 2.6, height: y ? .42 : .95, txt: "Revisar " + name, color, fn() {
      if (point.used || st.hp <= 0) return;
      if (y >= 5.8) {
        if (!character.athlete) { toast("ESTE ALIJO ES DEL ATLETA"); return; }
        if (!st.onGround || st.y < y-.05) { toast("ATERRIZA EN EL TECHO PARA REVISAR EL ALIJO"); return; }
      }
      const collected = [];
      for (const entry of remaining) {
        const [id, qty] = entry;
        if (!qty) continue;
        if (qty === 1 && !backpack.items[id].limit && backpack.quantity(id)) {
          entry[1] = 0;
          continue;
        }
        const amount = backpack.add(id, qty);
        if (!amount) continue;
        entry[1] -= amount;
        collected.push(backpack.items[id].name + (amount > 1 ? " ×" + amount : ""));
      }
      if (!remaining.some(([, qty]) => qty > 0)) {
        point.used = true;
        for (const marker of [crate, strip, label]) group.remove(marker);
        label.material.map.dispose();
        label.material.dispose();
      }
      toast(collected.length ? collected.join(" · ") + " → MOCHILA" : point.used ? "YA TIENES ESE EQUIPO" : "SIN ESPACIO PARA ESTOS SUMINISTROS",
        "#" + color.toString(16));
    } };
    points.push(point);
  }

  function workbench(x, z) {
    const color = 0xffae59;
    block(group, x, .85, z, 2, .16, .9, 0x8b6550);
    for (const dx of [-.8, .8]) block(group, x+dx, 0, z, .18, .85, .75, 0x44465e);
    block(group, x, 1.01, z, .6, .28, .36, color);
    sign("Taller", x, 2.15, z, "#ffae59", 3.1);
    points.push({ x, y: 0, z, r: 3, height: 1.25, color, txt: "Usar banco de trabajo", fn() {
      if (!character.engineer) { toast("EL INGENIERO PUEDE FABRICAR AQUÍ"); return; }
      openBackpack(true);
    } });
  }

  function rooftop(x, z) {
    const h = 5.8;
    block(group, x, 0, z, 5, h, 4, 0x374356, true);
    block(group, x, h-.15, z, 5.1, .15, 4.1, 0x507171);
    for (const dx of [-2.25, 2.25]) block(group, x+dx, .2, z+2.02, .16, 5.58, .07, 0x9acb53, false, true);
    sign("Alijo elevado", x, h+2, z, "#c7ff63", 4.1);
    loot(x, z, { kit: 1, cells: 12, medkit: 1 }, "Alijo del atleta", 0xc7ff63, h);
  }

  function setupTask(index) {
    if (index > 0 && index % 5 === 2) {
      const taskColor = 0xb99bff;
      task = { kind: "fuse", found: false, done: false };
      const fuse = block(group, -11, .15, -8, .45, .38, .45, taskColor, false, true);
      const fuseLabel = sign("Fusible", -11, 1.45, -8, "#b99bff", 2.8);
      const pickup = { x: -11, y: 0, z: -8, r: 2.8, color: taskColor, txt: "Recoger fusible", fn() {
        task.found = pickup.used = true;
        fuse.visible = fuseLabel.visible = false;
        toast("FUSIBLE RECOGIDO · LLÉVALO AL GENERADOR", "#b99bff");
      } };
      points.push(pickup);
      const lamp = block(group, 8, 1.25, -43, .45, .12, .35, 0xff5050, false, true);
      block(group, 8, 0, -43, 1.7, 1.25, 1.1, 0x554857);
      sign("Generador", 8, 2.2, -43, "#b99bff", 3.4);
      const generator = { x: 8, y: 0, z: -43, r: 3, color: taskColor, txt: "Reparar generador", fn() {
        if (!task.found) { toast("BUSCA EL FUSIBLE MARCADO EN EL MAPA"); return; }
        task.done = generator.used = true;
        lamp.material = materials.get(0x54fbb5+":true") || new THREE.MeshBasicMaterial({color:0x54fbb5});
        materials.set(0x54fbb5+":true", lamp.material);
        toast("VOLVIÓ LA ENERGÍA DEL METRO", "#aafde4");
      } };
      points.push(generator);
    } else if (index > 0 && index % 5 === 4 && index < route.length-1) {
      task = { kind: "radio", started: false, done: false, time: 0 };
      const color = 0xffa966;
      block(group, 9, 0, -17, 1.1, 1.15, .8, 0x4d536b);
      block(group, 9, 1.12, -17, .1, 1.5, .1, color, false, true);
      sign("Radio", 9, 3.5, -17, "#ffa966", 3);
      const radio = { x: 9, y: 0, z: -17, r: 3.2, color, txt: "Enviar señal al metro", fn() {
        task.started = radio.used = true;
        task.time = 12;
        toast("SEÑAL ENVIADA · VIENEN REFUERZOS ZOMBIS", "#ffa966");
      } };
      points.push(radio);
    } else if (index === 0 && OL && (OL.lista.length || OL.prueba)) { // lista vacía en config.js = sin oleadas
      task = { kind: "waves", done: false };
      // modo prueba: una primera oleada con uno de cada tipo, El Capataz y La Amalgama
      const todos = {}; for (const v of (typeof Z_TIPOS !== "undefined" ? Z_TIPOS : ["walker", "runner", "heavy", "spitter", "bloater", "screamer"])) todos[v] = 1;
      const abom = typeof Z_ABOM !== "undefined" ? Z_ABOM : [];
      const lista = OL.prueba ? [{ nombre: "Prueba · todos los tipos", tipos: todos, minijefe: true, jefe: true, abominaciones: abom, exacto: true }, ...OL.lista] : OL.lista;
      waves = { i: -1, phase: "wait", t: OL.prueba ? 2 : OL.primeraEspera, queue: [], spawnT: 0, lista };
    } else task = standardTask;
  }

  /* ---------- Oleadas de Plaza de Maipú y conductas especiales (Claude) ---------- */
  const OL = typeof CONFIG !== "undefined" ? CONFIG.oleadas : null;
  let waves = null;
  // punto de aparición: en una calle, lejos del jugador y sin chocar con nada
  // con dir, aparecen en grupo desde esa dirección (la horda llega por una calle); si no hay lugar, desde cualquier lado
  function wavePoint(cx = st.x, cz = st.z, r0 = OL.distancia[0], r1 = OL.distancia[1], dir = null) {
    for (let k = 0; k < 40; k++) {
      const a = dir !== null && k < 24 ? dir + (Math.random()-.5)*.9 : Math.random()*Math.PI*2, r = r0 + Math.random()*(r1-r0), x = cx + Math.cos(a)*r, z = cz + Math.sin(a)*r;
      if ((typeof inRoad !== "function" || inRoad(x, z)) && !eOverlap({ r: .7, h: 1.8, y: 0 }, x, z)) return [x, z];
    }
    return null;
  }
  function nextWave() {
    const w = waves.lista[++waves.i], q = [];
    for (const [v, n] of Object.entries(w.tipos)) for (let i = 0; i < n; i++) q.push(v);
    for (let i = q.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [q[i], q[j]] = [q[j], q[i]]; }
    if (w.minijefe) q.splice(Math.floor(q.length/2), 0, "mini");
    if (w.jefe) q.unshift("boss");
    (w.abominaciones || []).forEach((v, i) => q.splice(Math.min(q.length, 2 + i*4), 0, v)); // repartidas por la oleada
    const d0 = Math.random()*Math.PI*2;
    waves.queue = q; waves.phase = "fight"; waves.spawnT = 1; waves.burst = 6; waves.exacto = !!w.exacto;
    waves.dirs = [d0, d0 + Math.PI + (Math.random()-.5)*1.6]; // dos frentes por oleada
    toast("OLEADA " + (waves.i+1) + "/" + waves.lista.length + " · " + w.nombre.toUpperCase(), "#ff7a5a");
  }
  function spawnWaveZombie(v) {
    const p = wavePoint(st.x, st.z, OL.distancia[0], OL.distancia[1], waves.dirs[Math.random() < .65 ? 0 : 1]); if (!p) return false;
    // "walker", "runner" o "heavy" se cambian al azar por una variante de su grupo (config.js → variantes)
    const pool = !waves.exacto && OL.variantes && OL.variantes[v];
    const e = makeZombie(p[0], p[1], v === "mini" ? "heavy" : pool ? pool[Math.floor(Math.random()*pool.length)] : v);
    e.aggro = 1;
    if (v === "mini") {
      e.mini = true; e.name = "El Capataz"; e.sc = 1.9; e.g.scale.setScalar(1.9); e.r = .36*1.9; e.h = 1.8*1.9;
      e.hp = e.max = OL.minijefeVida; toast("¡EL CAPATAZ! · ESQUIVA SUS GOLPES AL SUELO", "#ff5a3a");
    }
    const A = typeof zInfo === "function" && zInfo(v).abom;
    if (A) { e.abom = true; e.abomInfo = A; e.name = A.nombre; e.hp = e.max = Math.round(OL.abominacionVida * zInfo(v).hp); e.slam = 2.5;
      toast("¡" + A.nombre.toUpperCase() + "! · " + A.aviso, "#ff4a3a"); }
    if (v === "boss") { e.name = "La Amalgama"; e.hp = e.max = OL.jefeVida; toast("¡LA AMALGAMA SALE DEL METRO!", "#ff3a2a"); }
    return true;
  }
  function wavesUpdate(dt) {
    if (!waves || waves.phase === "done") return;
    if (waves.phase === "wait") { if (backpack.armed && (waves.t -= dt) <= 0) nextWave(); return; }
    if (waves.phase === "rest") { if ((waves.t -= dt) <= 0) nextWave(); return; }
    waves.spawnT -= dt;
    if (waves.queue.length && waves.spawnT <= 0 && enemies.length < OL.maxVivos) {
      // al empezar la oleada sale un grupo de golpe; después, de a uno
      const n = Math.min(waves.burst > 0 ? 3 : 1, waves.queue.length, OL.maxVivos - enemies.length);
      for (let i = 0; i < n; i++) if (spawnWaveZombie(waves.queue[0])) waves.queue.shift();
      waves.burst -= n;
      waves.spawnT = waves.burst > 0 ? .25 : .45 + Math.random()*.4;
    }
    if (!waves.queue.length && !enemies.length) {
      if (waves.i >= waves.lista.length-1) { waves.phase = "done"; task.done = true; toast("¡PLAZA DE MAIPÚ DESPEJADA!", "#83ffd7"); }
      else { waves.phase = "rest"; waves.t = OL.pausa; toast("OLEADA SUPERADA · " + OL.pausa + " S PARA RECUPERARTE", "#83ffd7"); }
    }
  }
  function wavesGoal() {
    if (!waves) return "Despeja la estación";
    if (waves.phase === "wait") return "Prepárate · la horda llega en " + Math.ceil(waves.t) + " s";
    if (waves.phase === "rest") return "Recupérate y busca suministros · " + Math.ceil(waves.t) + " s";
    return "Oleada " + (waves.i+1) + "/" + waves.lista.length + " · quedan " + (waves.queue.length + enemies.length);
  }
  // conductas propias; devuelve true si el zombi debe quedarse quieto este cuadro
  function special(e, dt, dist) {
    if (e.abom) return powerLoop(e, dt, dist, e.abomInfo.ataques);
    if (e.boss) return powerLoop(e, dt, dist, ["escombros"]);
    if (e.variant === "spitter") { // escupe ácido a media distancia
      e.spit = (e.spit ?? 1.5) - dt;
      if (dist < 13 && e.spit <= 0 && e.stun <= 0) {
        ZA.lob(e, st.x + st.vx*.45, st.z + st.vz*.45, { charco: 3.5, r: 1.4, dmg: 8 + station*.4, t: 1 });
        puff(e.x, e.y + 1.5, e.z, 6, 0x9aff3a, 2, 1); if (e.zm) zAttack(e);
        e.spit = 2.4 + Math.random();
      }
      return dist < 9;
    }
    if (e.variant === "bloater" && dist < 1.8 && st.hp > 0) { killEnemy(e); return true; } // revienta al alcanzarte
    if (e.variant === "screamer" && dist < 30) { // grita y llama refuerzos, hasta 2 veces
      e.scr = (e.scr ?? 3) - dt;
      if (e.scr <= 0 && (e.calls || 0) < 2) {
        e.calls = (e.calls || 0) + 1; e.scr = 9; if (e.zm) zAttack(e);
        puff(e.x, e.y + 1.7, e.z, 14, 0xff2a5a, 5, 1.5); toast("¡UN GRITÓN LLAMA A LA HORDA!", "#ff5a7a");
        ZA.onda(e.x, e.z, { max: 9, v: 7, col: 0xff2a5a, dmg: 9, h: .45 });
        for (let i = 0; i < 2; i++) { const p = wavePoint(e.x, e.z, 5, 10); if (p) makeZombie(p[0], p[1], "walker").aggro = 1; }
        return true;
      }
      return e.scr > 8.4; // se queda quieto mientras grita
    }
    return false;
  }
  // ataques de jefes y abominaciones (ZA en js/juego/zataques.js; la lista de cada abominación está en ABOM, js/juego/zombis.js)
  // d: distancia al jugador en que se usa · cd: segundos hasta el próximo ataque (×0,75 con menos de media vida)
  const ZATK = {
    acido: { d: [5, 22], cd: 3.4, f: e => ZA.lob(e, st.x + st.vx*.5, st.z + st.vz*.5, { charco: 4, r: 1.8, dmg: 12 }) },
    lluviaAcido: { d: [4, 24], cd: 6, f: e => { for (let i = 0; i < 4; i++) { const a = Math.random()*6.283, d = i ? 2.5 + Math.random()*3 : 0;
      ZA.lob(e, st.x + Math.cos(a)*d + (i ? 0 : st.vx*.5), st.z + Math.sin(a)*d + (i ? 0 : st.vz*.5), { charco: 5, r: 1.7, dmg: 12, t: 1 + i*.22, arc: 6 }); } } },
    abanico: { d: [4, 24], cd: 4.5, f: e => ZA.fan(e, { n: 5, spread: 1.05, dmg: 11 }) },
    abanicoAcido: { d: [4, 20], cd: 5, f: e => ZA.fan(e, { n: 3, spread: .6, dmg: 10, col: 0x9aff3a, v: 12 }) },
    orbes: { d: [6, 30], cd: 8, f: e => ZA.orbes(e, { n: 3 }) },
    grito: { d: [0, 13], cd: 6.5, f: e => { ZA.onda(e.x, e.z, { max: 14, v: 8, col: 0xff2a5a, dmg: 14 }); puff(e.x, e.h*.8, e.z, 20, 0xff2a5a, 6, 1); } },
    llamar: { d: [0, 35], cd: 12, room: true, f: e => { const pool = OL.variantes?.walker || ["walker"]; toast("¡" + e.name.toUpperCase() + " LLAMA A LA HORDA!", "#ff5a7a"); puff(e.x, e.h*.8, e.z, 26, 0xff2a3a, 7, 2);
      for (let i = 0; i < 3; i++) { const p = wavePoint(e.x, e.z, 4, 9); if (p) makeZombie(p[0], p[1], pool[Math.floor(Math.random()*pool.length)]).aggro = 1; } } },
    telarana: { d: [5, 20], cd: 6, f: e => ZA.lob(e, st.x + st.vx*.4, st.z + st.vz*.4, { web: 1, col: 0xe8e8f0, r: 1.5, dmg: 6, t: .9 }) },
    salto: { d: [6, 22], cd: 6.5, f: e => ZA.salto(e, {}) },
    ondas: { d: [0, 12], cd: 7, f: e => { ZA.onda(e.x, e.z, { max: 12, v: 9 }); ZA.later(.6, () => { if (enemies.includes(e)) ZA.onda(e.x, e.z, { max: 12, v: 9 }); }); } },
    succion: { d: [4, 15], cd: 9, f: e => ZA.succion(e, {}) },
    rayoBajo: { d: [3, 15], cd: 5.5, f: e => ZA.rayo(e, {}) },
    rayoAlto: { d: [3, 15], cd: 5.5, f: e => ZA.rayo(e, { alto: true }) },
    larvas: { d: [0, 25], cd: 7, f: e => ZA.lluvia(e, { n: 7, col: 0xffd040, dmg: 10, onLand: (x, z) => { if (Math.random() < .3 && enemies.length < OL.maxVivos + 6) makeZombie(x, z, "reptante").aggro = 1; } }) },
    crias: { d: [0, 30], cd: 9, room: true, f: e => { puff(e.x, e.h*.6, e.z, 20, 0xffd040, 5, 2); for (let i = 0; i < 2; i++) { const p = wavePoint(e.x, e.z, 2.5, 5); if (p) makeZombie(p[0], p[1], "reptante").aggro = 1; } } },
    puas: { d: [3, 17], cd: 4.5, f: e => ZA.puas(e, {}) },
    escombros: { d: [0, 26], cd: 9, f: e => ZA.lluvia(e, { n: 8, col: 0xff7a3a, obj: 0x5a6470, dmg: 16, spread: 7 }) }
  };
  function powerLoop(e, dt, dist, list) {
    if (typeof ZA === "undefined") return false;
    if (ZA.busy(e)) return true;
    e.pw = (e.pw ?? 2.5) - dt;
    if (e.pw > 0 || e.stun > 0 || st.hp <= 0 || e.imp || !list || !list.length) return false;
    const room = enemies.length < OL.maxVivos + 6, ok = list.filter(n => { const a = ZATK[n]; return a && dist >= a.d[0] && dist <= a.d[1] && (!a.room || room); });
    if (!ok.length) return false;
    const n = ok.length > 1 && ok.includes(e.lastAtk) ? ok.filter(x => x !== e.lastAtk)[Math.floor(Math.random()*(ok.length-1))] : ok[Math.floor(Math.random()*ok.length)];
    e.lastAtk = n; ZATK[n].f(e); if (e.zm) zAttack(e);
    e.pw = ZATK[n].cd * (e.hp < e.max/2 ? .75 : 1) + Math.random()*.8;
    return ZA.busy(e);
  }
  // empuje entre zombis: nadie se atraviesa (el más grande se mueve menos)
  function separate() {
    const Z = enemies, push = (e, x, z) => { if (!eOverlap(e, e.x + x, e.z)) e.x += x; if (!eOverlap(e, e.x, e.z + z)) e.z += z; };
    for (let i = 0; i < Z.length; i++) { const a = Z[i]; if (a.type !== "zombie" || a.air) continue;
      for (let j = i + 1; j < Z.length; j++) { const b = Z[j]; if (b.type !== "zombie" || b.air) continue;
        let dx = b.x - a.x, dz = b.z - a.z; const m = a.r + b.r, d2 = dx*dx + dz*dz; if (d2 >= m*m) continue;
        let d = Math.sqrt(d2); if (d < 1e-3) { dx = Math.random() - .5; dz = Math.random() - .5; d = Math.hypot(dx, dz); }
        const o = m - d, wa = b.r*b.r / (a.r*a.r + b.r*b.r), nx = dx/d, nz = dz/d;
        push(a, -nx*o*wa, -nz*o*wa); push(b, nx*o*(1-wa), nz*o*(1-wa)); } }
  }
  // al morir: el hinchado explota y daña a todos alrededor (también a otros zombis)
  function onZombieDeath(e) {
    if (e.abom) { puff(e.x, 2, e.z, 40, 0xff3a2a, 9, 3); toast(e.name.toUpperCase() + " CAE", "#ffcc66"); }
    if (e.abom && e.abomInfo.revienta && !e.popped) { // La Madre revienta en ácido
      e.popped = true; puff(e.x, 1.5, e.z, 50, 0x9aff3a, 9, 4); ZA.charco(e.x, e.z, 5, 0x9aff3a, 7);
      if (Math.hypot(st.x-e.x, st.z-e.z) < 6) hurt(Math.max(10, 34 - backpack.armor));
      for (const o of enemies.slice()) if (o !== e && Math.hypot(o.x-e.x, o.z-e.z) < 6) hitEnemy(o, 120, o.x-e.x, o.z-e.z, 10, .5);
      return;
    }
    if (e.variant !== "bloater" || e.popped) return;
    e.popped = true; if (e.g) e.g.visible = false;
    puff(e.x, 1, e.z, 30, 0xd8ff40, 7, 3); puff(e.x, .6, e.z, 16, 0x6a7a30, 4, 4); ZA.charco(e.x, e.z, 2.6, 0xd8ff40, 5);
    if (Math.hypot(st.x-e.x, st.z-e.z) < 3.6) hurt(Math.max(8, 28 - backpack.armor));
    for (const o of enemies.slice()) if (Math.hypot(o.x-e.x, o.z-e.z) < 3.6) hitEnemy(o, 80, o.x-e.x, o.z-e.z, 8, .4);
  }

  function update(dt) {
    if (!active()) return;
    for (const o of IMPS.slice()) if (!enemies.includes(o)) clearImpact(o); // jefe muerto a medio golpe
    if (typeof ZA !== "undefined") ZA.update(dt);
    separate();
    // letreros chicos: aparecen al acercarse (de 16 m a 10 m) para no llenar la pantalla de texto
    for (let i = LABELS.length - 1; i >= 0; i--) { const l = LABELS[i];
      if (!l.parent) { LABELS.splice(i, 1); continue; }
      const o = clamp((16 - Math.hypot(l.position.x - st.x, l.position.z - st.z)) / 6, 0, 1);
      l.material.opacity = o; l.visible = o > 0.01; }
    if (task.kind === "waves") wavesUpdate(dt);
    if (task.kind !== "radio" || !task.started || task.done) return;
    const before = task.time;
    task.time = Math.max(0, before-dt);
    for (const cue of [10, 6, 2]) {
      if (before < cue || task.time >= cue) continue;
      const side = cue === 6 ? 1 : -1;
      const raider = makeZombie(side*6, -27 + cue, "runner");
      raider.aggro = 1;
      if (station > 13) makeZombie(-side*6, -30 + cue, "heavy").aggro = 1;
    }
    if (!task.time) {
      task.done = true;
      toast("SEÑAL CONFIRMADA · DESPEJA EL ANDÉN", "#aafde4");
    }
  }

  function arrive(index) {
    if (index === 1) enterArena(group);
    for (const enemy of enemies.slice()) removeEnemy(enemy);
    clearCombat();
    clearImpact();
    for (const object of group.children.slice()) {
      if (object.isSprite) { object.material.map.dispose(); object.material.dispose(); }
      else if (object.geometry !== cube) { object.geometry.dispose(); object.material.dispose(); }
      group.remove(object);
    }
    station = index;
    setMetroMode(index === 0);
    colliders.length = points.length = 0;
    death = null;
    const [name, landmark, theme] = route[index];
    if (index > 0) buildArena(theme, landmark); else metroBase.build();
    if(index===0){inBase=true;metroBase.enterBase();}
    else {inBase=false;respawnAt(0,.02,48,0);}
    st.invuln = 2;
    const exit = index === 0 ? [44, -40] : [0, -51];
    if (index === 0) {
      loot(BASE.x-12,BASE.z-3,{pistol:1},"Armero de emergencia",0xffae59);
      loot(BASE.x+11,BASE.z-3,{vest:1},"Casillero de protección",0x6be6ff);
      loot(BASE.x-11,BASE.z+7,{medkit:1,energy:1},"Enfermería",0x78ffb5);
      loot(BASE.x+10,BASE.z+7,{scrap:3,circuit:1,cells:14},"Radio de suministros",0x7fbeff);
    } else {
      loot(-5, 37, { medkit: 1, energy: 1 }, "Suministros de andén", 0x78ffb5);
      loot(6, 26, { scrap: 2 + index%3, circuit: 1, cells: 12 }, "Caja de mantenimiento");
      if (index === 1) loot(-7, 12, { carbine: 1, cells: 14 }, "Armero de Bueras");
      if (index === 3 || index === 10) loot(-7, 11, { plates: 1 }, "Casillero blindado", 0x6be6ff);
      if (index % 2 === 0) loot(-6, -32, { kit: 1, medkit: 1 }, "Equipo de rescate", 0x78ffb5);
      if (index % 3 === 1) {
        workbench(-9, 43);
        rooftop(14, 32);
      }
      const count = Math.min(14, 3 + Math.floor(index/2));
      for (let i = 0; i < count; i++) {
        const offset = index % 3 === 0 ? (i%3-1)*2 : 0;
        const variant = index >= 10 && i%5 === 3 ? "heavy" : index >= 3 && i%4 === 2 ? "runner" : "walker";
        makeZombie((i % 2 ? -1 : 1)*(2 + i%3) + offset, 17-i*4.4, variant);
      }
      if (index === route.length-1) {
        loot(7, 4, { medkit: 2, kit: 1, cells: 24 }, "Reserva de emergencia", 0x78ffb5);
        makeZombie(0, -34, "boss");
      }
    }
    setupTask(index);
    const next = route[index+1];
    if(index===0){
      basePoint=metroBase.basePoint();surfacePoint=metroBase.surfacePoint();
      points.push(basePoint,surfacePoint,metroBase.mezzPoint(),metroBase.platformPoint(),metroBase.backMezzPoint());gate=basePoint;
    }else{
      sign(next ? "Acceso al metro" : "Vicente Valdés", exit[0], 3, exit[1]);
      gate = { x: exit[0], y: 0, z: exit[1], r: 4, color: 0x54fbb5,
        txt: next ? "Viajar a " + next[0] : "Salir de Vicente Valdés", fn() {
          if (st.hp <= 0 || won) return;
          if (!backpack.quantity("pistol")) { toast("RECOGE LA PISTOLA DE RESPALDO EN EL ARMERO"); return; }
          if (!backpack.armed) { toast("EQUIPA UN ARMA · I"); return; }
          if (!task.done) { toast("COMPLETA EL OBJETIVO DE LA ESTACIÓN"); return; }
          if (enemies.length) { toast("DESPEJA LA ZONA PARA ABRIR EL ACCESO"); return; }
          if (next) arrive(index+1); else { won = true; finish(deaths); }
        } };
      points.push(gate);
    }
    heading.textContent = (index+1) + "/" + route.length + " · " + name;
    toast(name.toUpperCase(), "#83ffd7");
  }

  function start(id) {
    character = characters[id];
    backpack.begin(character);
    arrive(0);
  }

  function recordDeath() {
    death = { x: st.x, y: st.y, z: st.z };
    deaths++;
  }

  function respawn() {
    const at = death || (arena() ? { x: 0, y: .02, z: 48 } : metroBase.zone==="base" ? { x: BASE.x, y: BASE.floor+.46, z: BASE.z+5 } : metroBase.zone==="mezz" ? { x: BASE.x+8, y: -5.54, z: BASE.z+5 } : metroBase.zone==="platform" ? { x: BASE.x+18, y: -19.54, z: BASE.z+5 } : { x: BASE.x, y: .02, z: BASE.z });
    respawnAt(at.x, at.y, at.z);
    if (death) {
      clearCombat(false);
      death = null;
      toast("VOLVISTE AL LUGAR DE TU CAÍDA", "#ffad95");
    }
  }

  function drawMap(ctx, width, height, mini) {
    ctx.fillStyle = "#101622";
    ctx.fillRect(0, 0, width, height);
    const scale = mini ? 1 : Math.min(width / 130, height / 160);
    const centerX = mini ? st.x : 0, centerZ = mini ? st.z : 0;
    const x = value => width/2+(value-centerX)*scale;
    const z = value => height/2+(value-centerZ)*scale;
    ctx.fillStyle = "#333e56";
    ctx.fillRect(x(-44), z(-59), 88*scale, 118*scale);
    ctx.fillStyle = "#56607a";
    for (const b of colliders.slice(5)) ctx.fillRect(x(b.x0), z(b.z0), (b.x1-b.x0)*scale, (b.z1-b.z0)*scale);
    drawMarkers(ctx, x, z);
    ctx.fillStyle = "#fff";
    ctx.fillRect(x(st.x)-2, z(st.z)-2, 5, 5);
    if (!mini) {
      ctx.font = "bold 18px monospace";
      ctx.textAlign = "center";
      ctx.fillText(heading.textContent, width/2, 28);
    }
  }

  function drawMarkers(ctx, x, z) {
    ctx.save();
    for (const point of points) {
      if (point.used || (point.y >= 5.8 && !character.athlete)) continue;
      ctx.fillStyle = "#" + point.color.toString(16);
      ctx.fillRect(x(point.x)-3, z(point.z)-3, 6, 6);
    }
    ctx.fillStyle = "#ff5069";
    for (const e of enemies) ctx.fillRect(x(e.x)-1, z(e.z)-1, e.boss || e.abom ? 6 : 3, e.boss || e.abom ? 6 : 3);
    ctx.restore();
  }

  function updateHud() {
    if (!active()) { const bb = document.getElementById("bossbar"); if (bb && !bb.hidden) bb.hidden = true; return; }
    const boss = enemies.find(e => e.boss) || enemies.find(e => e.abom || e.mini);
    const text = backpack.summary + " · " + enemies.length + " zombis";
    // barra del jefe (marco con calavera, img/hud/barraJefe.png)
    const bb = document.getElementById("bossbar");
    if (bb) { if (bb.hidden === !!boss) bb.hidden = !boss;
      if (boss) { const n = (boss.name || "Zombi Supremo").toUpperCase(), w = Math.max(0, boss.hp/boss.max*100).toFixed(1) + "%", f = document.getElementById("bbi"), t = document.getElementById("bbn");
        if (t.textContent !== n) t.textContent = n; if (f.style.width !== w) f.style.width = w; } }
    let goal = metroBase.zone==="base" ? "Refugio seguro · sube a la galería o sal a Plaza de Maipú" : metroBase.zone==="mezz" ? "Galería habitada · baja al andén para explorar" : metroBase.zone==="platform" ? "Andén terminal · vuelve a la galería o busca una ruta de servicio" : !backpack.quantity("pistol") ? "Revisa el armero para conseguir la pistola"
      : !backpack.armed ? "Equipa un arma en la mochila · I"
      : task.kind === "fuse" && !task.done ? (task.found ? "Instala el fusible en el generador" : "Busca el fusible")
      : task.kind === "waves" && !task.done ? wavesGoal()
      : task.kind === "radio" && !task.done ? (task.started ? "Mantente con vida · " + Math.ceil(task.time) + " s" : "Envía la señal desde la radio")
      : enemies.length ? "Despeja la estación" : gate.txt + " · E";
    if (status.textContent !== text) status.textContent = text;
    if (objective.textContent !== goal) objective.textContent = goal;

  }

  return {
    active, arena, start, update, updateZombie, onZombieDeath, recordDeath, respawn, updateHud, drawMarkers,
    get complete() { return won; },\n    get renderScene() { return metroMode ? metroScene : scene; },
    get renderScene() { return metroMode ? metroScene : scene; },
    colliders, points, characters, get name() { return character?.name; },
    get athlete() { return !!character?.athlete; },
    drawMini: () => drawMap(mm, 140, 140, true),
    drawLarge: (width, height) => drawMap(map, width, height, false)
  };
};
