/* Objetos y mochila de la campaña. Los modos originales no usan este estado. */
window.createMetroBackpack = function (st, hpMax, enMax, toast, view) {
  const items = {
    vest: { name: "Chaleco liviano", kind: "armor", rating: 4, w: 2.2, text: "Reduce 4 puntos del daño recibido" },
    plates: { name: "Chaleco con placas", kind: "armor", rating: 8, w: 4.2, text: "Reduce 8 puntos del daño recibido" },
    medkit: { name: "Botiquín", kind: "supply", limit: 5, w: 0.6, text: "Recupera vida · acceso rápido con H" },
    energy: { name: "Bebida energética", kind: "supply", limit: 4, w: 0.4, text: "Recupera aguante y energía de habilidades" },
    scrap: { name: "Chatarra", kind: "material", limit: 45, w: 0.3, text: "Material de fabricación" },
    circuit: { name: "Circuitos", kind: "material", limit: 22, w: 0.2, text: "Material de fabricación" },
    kit: { name: "Kit de calibración", kind: "supply", limit: 5, w: 0.5, text: "+8 % de daño con todas tus armas" },
    cartucho: { name: "Cartucho de filtro", kind: "supply", limit: 4, w: 0.5, text: "Filtro de aire de repuesto · mantén " + CONFIG.aire.teclaCartucho.replace(/^(Key|Digit)/, "") + ", quieto, para cambiarlo" }
  };
  // armas y munición: los números están en CONFIG (js/config.js)
  const RAN = { principal: "Principal", secundaria: "Secundaria", cuerpo: "Cuerpo a cuerpo", lanzable: "Lanzable" };
  for (const [id, a] of Object.entries(CONFIG.armas)) {
    const dano = a.perdigones ? a.perdigones + " perdigones de " + a.dano : "Daño " + a.dano;
    items[id] = {
      name: a.nombre, kind: "weapon", w: a.peso, limit: a.lleva,
      text: RAN[a.ranura] + " · " + dano + (a.mun ? " · carga " + a.cap + (a.mas1 ? "+1" : "") + " · " + CONFIG.municion[a.mun].nombre : "") + " · ruido " + a.ruido + " m · " + String(a.peso).replace(".", ",") + " kg"
    };
  }
  for (const [id, m] of Object.entries(CONFIG.municion)) items[id] = { name: m.nombre, kind: "material", limit: m.limite, w: m.peso, text: "Munición" };
  // partidas guardadas antes de las armas reales
  const VIEJAS = { carbine: "fusil", nailer: "clavadora", coil: "cerrojo" };
  const recipes = [
    { id: "clavadora", cost: { scrap: 6, circuit: 2 } },
    { id: "clavos", qty: 40, cost: { scrap: 1 } },
    { id: "b9", qty: 15, cost: { scrap: 2 } },
    { id: "c12", qty: 6, cost: { scrap: 2 } },
    { id: "flechas", qty: 4, cost: { scrap: 1 } },
    { id: "virotes", qty: 3, cost: { scrap: 1 } },
    { id: "b38", qty: 12, cost: { scrap: 2 } },
    { id: "b22", qty: 30, cost: { scrap: 1 } },
    { id: "molotov", cost: { scrap: 2 }, campo: ["grafitera", "cantante"] }, // la Artista lo arma en cualquier parte; el resto, en el banco
    { id: "plates", cost: { scrap: 7, circuit: 2 } }
  ];
  const enCampo = r => !!r.campo && r.campo.includes(prog.voc);
  const DEFAULT_ROLE = { healing: 40, armor: 0, damage: 0, capacity: 0, engineer: true };
  const stock = new Map();
  const cargadas = new Map(); // arma -> balas en el cargador
  const ranuras = { principal: null, secundaria: null, cuerpo: null, lanzable: null, lanzable2: null };
  const vaciarRanuras = () => { for (const r in ranuras) ranuras[r] = null; };
  const ranuraTiene = id => Object.keys(ranuras).find(r => ranuras[r] === id);
  // dónde va el arma: los lanzables tienen dos lugares (2 tipos a la vez)
  const lugarDe = id => ranuraTiene(id) || (CONFIG.armas[id].lanza ? (!ranuras.lanzable ? "lanzable" : !ranuras.lanzable2 ? "lanzable2" : "lanzable") : CONFIG.armas[id].ranura);
  const colocar = id => { const r = lugarDe(id); if (!ranuras[r]) ranuras[r] = id; };
  let role = { ...DEFAULT_ROLE }, equippedWeapon = null, equippedArmor = null, calibration = 0, workshop = false;
  const quantity = id => stock.get(id) || 0;
  const limit = id => (items[id].limit || 1) + (role?.capacity && items[id].limit ? role.capacity : 0);
  const weight = () => { let w = 0; for (const [id, q] of stock) w += (items[id]?.w || 0) * q; return w; };
  const maxWeight = () => 22 + (role?.capacity ? role.capacity * 2.5 : 0);
  const room = (id, libera = 0) => { // libera: kg que se van a soltar (materiales de una receta)
    const bySlot = Math.max(0, limit(id) - quantity(id));
    if (id === "pistol" || id === "tubo") return bySlot;
    const w = items[id].w || 0;
    return w > 0 ? Math.min(bySlot, Math.floor((maxWeight() - weight() + libera + 1e-6) / w)) : bySlot;
  };

  function add(id, amount = 1) {
    const accepted = Math.min(room(id), amount);
    if (accepted) {
      stock.set(id, quantity(id) + accepted);
      if (CONFIG.armas[id]?.lanza) colocar(id);
    }
    return accepted;
  }

  function spend(id, amount) {
    const remaining = quantity(id) - amount;
    if (remaining > 0) stock.set(id, remaining);
    else {
      stock.delete(id);
      const r = ranuraTiene(id); if (r) ranuras[r] = null;
    }
  }

  // pone el arma en su ranura y en la mano
  function equipar(id, callado) {
    ranuras[lugarDe(id)] = id;
    if (!CONFIG.armas[id].lanza) equippedWeapon = id;
    if (typeof empunar === "function") empunar(id, callado);
  }
  // da un arma con el cargador lleno y, si es nueva, su munición de partida
  function darArma(id) {
    if (quantity(id) || !add(id)) return false;
    const a = CONFIG.armas[id];
    if (a.mun) { cargadas.set(id, a.cap); if (!quantity(a.mun)) add(a.mun, CONFIG.municion[a.mun].inicio); }
    colocar(id);
    return true;
  }
  // deja en el suelo un arma que no es de las tuyas, para hacer lugar (las de la vocación, el tubo y la pistola siempre vuelven)
  const fija = id => ["tubo", "pistol", ...armasDe(prog.voc)].includes(id);
  function soltar(id) {
    if (!quantity(id) || !CONFIG.armas[id] || fija(id)) return false;
    const n = cargadas.get(id) || 0;
    stock.delete(id); cargadas.delete(id);
    if (n) add(CONFIG.armas[id].mun, n); // las balas que tenía puestas se guardan
    const r = ranuraTiene(id);
    if (r) { ranuras[r] = null; const otra = [...stock.keys()].find(k => CONFIG.armas[k] && !ranuraTiene(k) && (CONFIG.armas[k].ranura === CONFIG.armas[id].ranura)); if (otra) ranuras[r] = otra; }
    if (equippedWeapon === id || AR.id === id) equipar(ranuras.principal || ranuras.secundaria || "tubo", true);
    toast("DEJASTE · " + items[id].name);
    if (!view.panel.hidden) render();
    return true;
  }
  // lo que lleva cada vocación: tubo, sus dos armas afines y la pistola 9 mm
  function equipoInicial() {
    const mias = ["tubo", ...armasDe(prog.voc), "pistol"];
    for (const id of mias) {
      if (quantity(id)) continue;
      // si no cabe, deja un arma que no es de su vocación
      while (weight() + items[id].w + 1.5 > maxWeight()) {
        const sobra = [...stock.keys()].find(k => CONFIG.armas[k] && !mias.includes(k));
        if (!sobra) break;
        stock.delete(sobra);
        const r = ranuraTiene(sobra); if (r) ranuras[r] = null;
        cargadas.delete(sobra);
      }
      darArma(id);
    }
  }

  function begin(profession) {
    role = { ...DEFAULT_ROLE, ...(profession || {}) };
    stock.clear();
    equippedWeapon = null;
    equippedArmor = null;
    calibration = 0;
    cargadas.clear();
    vaciarRanuras();
    equipoInicial();
    equipar(ranuras.principal || "pistol", true);
    add("medkit", 2);
    add("energy", 1);
    if (role.engineer) { add("scrap", 4); add("circuit", 2); }
  }

  function use(id) {
    if (!quantity(id)) {
      toast("NO TIENES " + items[id].name.toUpperCase(), "#ffad95");
      return false;
    }
    const item = items[id];
    if (item.kind === "weapon") {
      equipar(id);
    } else if (item.kind === "armor") {
      equippedArmor = id;
    } else if (id === "medkit") {
      if (st.hp >= hpMax()) { toast("YA TIENES LA VIDA LLENA"); return false; }
      if (enRed) ZR.cura += role.healing || 40; // la vida la lleva el servidor
      else st.hp = Math.min(hpMax(), st.hp + (role.healing || 40));
      spend(id, 1);
    } else if (id === "energy") {
      if (st.sta >= 99 && st.en >= enMax() - 1) { toast("YA TIENES ENERGÍA SUFICIENTE"); return false; }
      st.sta = 100;
      st.en = Math.min(enMax(), st.en + 40);
      st.exh = false;
      spend(id, 1);
    } else if (id === "kit") {
      calibration += 4;
      spend(id, 1);
    } else if (id === "cartucho") {
      toast("CIERRA LA MOCHILA Y MANTÉN " + CONFIG.aire.teclaCartucho.replace(/^(Key|Digit)/, "") + ", SIN MOVERTE",true);
      return false;
    } else return false;
    toast((item.kind === "weapon" || item.kind === "armor" ? "EQUIPADO · " : "USADO · ") + item.name);
    if (!view.panel.hidden) render();
    return true;
  }

  const hueco = r => room(r.id, Object.entries(r.cost).reduce((n, [id, q]) => n + (items[id].w || 0) * q, 0));
  function craft(recipe) {
    if (!(workshop && role.engineer || enCampo(recipe)) || !hueco(recipe)) return;
    const costs = Object.entries(recipe.cost);
    if (recipe.qty && hueco(recipe) < recipe.qty) return;
    if (costs.some(([id, amount]) => quantity(id) < amount)) return;
    for (const [id, amount] of costs) spend(id, amount);
    add(recipe.id, recipe.qty);
    toast("FABRICADO · " + items[recipe.id].name, "#ffc56f");
    render();
  }

  // ícono del objeto (img/objetos/<id>.png, renderizados en Blender: tools/blender/armas.py y objetos.py)
  function row(parent, name, detail, label, action, disabled = false, id = "", suelta = null) {
    const entry = document.createElement("li");
    if (id) {
      const icon = document.createElement("i");
      icon.className = "obj"; icon.style.backgroundImage = "url(img/objetos/" + id + ".png)";
      entry.append(icon);
    }
    const body = document.createElement("span");
    const title = document.createElement("strong");
    const description = document.createElement("small");
    title.textContent = name;
    description.textContent = detail;
    body.append(title, description);
    entry.append(body);
    if (action) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.disabled = disabled;
      button.addEventListener("click", action);
      entry.append(button);
    }
    if (suelta) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = "Dejar"; b.className = "dejar";
      b.addEventListener("click", suelta);
      entry.append(b);
    }
    parent.append(entry);
  }

  function render() {
    view.items.replaceChildren();
    view.recipes.replaceChildren();
    // agrupado: armas, protección, suministros y materiales (misma lista de antes, solo ordenada)
    const GRUPOS = [["weapon", "Armas"], ["armor", "Protección"], ["supply", "Suministros"], ["material", "Materiales y munición"]];
    const lista = Object.entries(items).filter(([id]) => quantity(id));
    for (const [kind, titulo] of GRUPOS) {
      if (!lista.some(([, it]) => it.kind === kind)) continue;
      const h = document.createElement("li"); h.className = "grupo"; h.textContent = titulo; view.items.append(h);
      for (const [id, item] of lista) {
      if (item.kind !== kind) continue;
      const count = quantity(id);
      const equipped = item.kind === "weapon" ? !!ranuraTiene(id) : id === equippedArmor;
      const material = item.kind === "material";
      const gear = item.kind === "weapon" || item.kind === "armor";
      row(view.items, item.name + (item.limit ? " · " + count + "/" + limit(id) : ""), item.text,
        equipped ? "Equipado" : gear ? "Equipar" : "Usar", material ? null : () => use(id), equipped, id,
        item.kind === "weapon" && !fija(id) ? () => { soltar(id); if (typeof saveSession === "function") saveSession(); } : null);
      }
    }
    const hace = recipes.filter(r => workshop || enCampo(r));
    view.workshop.hidden = !hace.length;
    if (hace.length) {
      for (const recipe of hace) {
        const costs = Object.entries(recipe.cost);
        const disabled = hueco(recipe) < (recipe.qty || 1) || costs.some(([id, amount]) => quantity(id) < amount);
        row(view.recipes, items[recipe.id].name + (recipe.qty ? " ×" + recipe.qty : ""),
          costs.map(([id, amount]) => items[id].name + " " + quantity(id) + "/" + amount).join(" · "),
          "Fabricar", () => craft(recipe), disabled, recipe.id);
      }
    }
  }

  function open(atBench) {
    workshop = !!atBench && !!role.engineer;
    view.title.textContent = (workshop ? "Banco de trabajo" : "Mochila") + " · " + weight().toFixed(1) + "/" + maxWeight().toFixed(0) + " kg";
    view.panel.hidden = false;
    render();
  }

  function close() {
    workshop = false;
    view.panel.hidden = true;
  }

  // balas en el cargador del arma "id"
  const cargador = id => CONFIG.armas[id]?.lanza ? quantity(id) : cargadas.get(id) || 0;
  // pasa n balas de la reserva al cargador, sin pasarse de lo que cabe
  function cargar(id, n) {
    const { mun, cap, mas1 } = CONFIG.armas[id];
    if (!mun) return 0;
    const k = Math.max(0, Math.min(n, quantity(mun), cap + (mas1 ? 1 : 0) - cargador(id)));
    if (!k) return 0;
    spend(mun, k);
    cargadas.set(id, cargador(id) + k);
    return k;
  }
  const gastar = id => CONFIG.armas[id].lanza ? spend(id, 1) : cargadas.set(id, Math.max(0, cargador(id) - 1));
  const ranura = r => ranuras[r];

  function exportState() {
    return { armas: 1, voc: prog.voc, stock: [...stock.entries()], cargadas: [...cargadas.entries()], ranuras: { ...ranuras }, equippedWeapon, equippedArmor, calibration };
  }

  function importState(d) {
    if (!d) return false;
    stock.clear();
    cargadas.clear();
    vaciarRanuras();
    const L = (d.stock || []).map(([id, qty]) => [VIEJAS[id] || id, qty]);
    // primero armas y equipo, para que el límite de peso no las deje fuera
    for (const [id, qty] of L) if (items[id] && qty > 0 && CONFIG.armas[id]) d.armas ? add(id, CONFIG.armas[id].lanza ? qty | 0 : 1) : darArma(id);
    for (const [id, qty] of L) if (items[id] && qty > 0 && !CONFIG.armas[id]) add(id, qty | 0);
    for (const [id, n] of d.cargadas || []) if (quantity(id) && CONFIG.armas[id].mun) cargadas.set(id, Math.max(0, Math.min(n | 0, CONFIG.armas[id].cap + 1)));
    equipoInicial(); // si cambió de vocación, o la partida es vieja, recibe lo que le falte
    const R = d.voc === prog.voc && d.ranuras || {}; // con otra vocación parte con las armas de ella en la mano
    for (const r in ranuras) if (R[r] && quantity(R[r]) && CONFIG.armas[R[r]].ranura === r.replace("2", "")) ranuras[r] = R[r];
    if (ranuras.lanzable && ranuras.lanzable === ranuras.lanzable2) ranuras.lanzable2 = null;
    for (const id of stock.keys()) if (CONFIG.armas[id]) colocar(id);
    if (d.voc && d.voc !== prog.voc) for (const id of armasDe(prog.voc).reverse()) if (quantity(id)) ranuras[CONFIG.armas[id].ranura] = id;
    const mano = d.voc && d.voc !== prog.voc ? null : VIEJAS[d.equippedWeapon] || d.equippedWeapon;
    equipar(mano && quantity(mano) && CONFIG.armas[mano] && !CONFIG.armas[mano].lanza ? mano : ranuras.principal || ranuras.secundaria || "tubo", true);
    equippedArmor = d.equippedArmor && quantity(d.equippedArmor) ? d.equippedArmor : null;
    calibration = Math.max(0, d.calibration | 0);
    return true;
  }

  return {
    items, begin, add, darArma, soltar, use, open, close, cargador, cargar, gastar, ranura, quantity, weight, maxWeight, exportState, importState,
    get armed() { return !!equippedWeapon; },
    get ajuste() { return 1 + calibration * 0.02; }, // multiplicador de daño de los kits de calibración
    get armor() { return (role.armor || 0) + (items[equippedArmor]?.rating || 0); },
    get summary() {
      const weapon = items[equippedWeapon];
      return (weapon ? weapon.name : "Sin arma equipada") +
        " · Protección " + this.armor + " · " + quantity("medkit") + " botiquines";
    }
  };
};
