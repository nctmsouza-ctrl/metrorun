/* Objetos y mochila de la campaña. Los modos originales no usan este estado. */
window.createMetroBackpack = function (st, hpMax, enMax, toast, view) {
  const items = {
    pistol: {
      name: "Pistola de servicio", kind: "weapon", damage: 23, rate: .28, w: 1.4, text: "Daño 23 · munición de respaldo ilimitada"
    },
    carbine: {
      name: "Carabina de rescate", kind: "weapon", damage: 41, rate: .23, powered: true, w: 3.1,
      text: "Daño 41 · usa una celda por disparo"
    },
    nailer: {
      name: "Clavadora de taller", kind: "weapon", damage: 46, rate: .31, powered: true, w: 3.4,
      text: "Daño 46 · usa una celda por disparo"
    },
    coil: {
      name: "Carabina de bobina", kind: "weapon", damage: 76, rate: .36, powered: true, w: 3.9,
      text: "Daño 76 · usa una celda por disparo"
    },
    vest: { name: "Chaleco liviano", kind: "armor", rating: 4, w: 2.2, text: "Reduce 4 puntos del daño recibido" },
    plates: { name: "Chaleco con placas", kind: "armor", rating: 8, w: 4.2, text: "Reduce 8 puntos del daño recibido" },
    medkit: { name: "Botiquín", kind: "supply", limit: 5, w: 0.6, text: "Recupera vida · acceso rápido con H" },
    energy: { name: "Bebida energética", kind: "supply", limit: 4, w: 0.4, text: "Recupera aguante y energía de habilidades" },
    cells: { name: "Celdas", kind: "material", limit: 72, w: 0.05, text: "Munición de las armas especiales" },
    scrap: { name: "Chatarra", kind: "material", limit: 45, w: 0.3, text: "Material de fabricación" },
    circuit: { name: "Circuitos", kind: "material", limit: 22, w: 0.2, text: "Material de fabricación" },
    kit: { name: "Kit de calibración", kind: "supply", limit: 5, w: 0.5, text: "Añade +4 de daño a tu equipo de disparo" },
    cartucho: { name: "Cartucho de filtro", kind: "supply", limit: 4, w: 0.5, text: "Filtro de aire de repuesto · mantén " + CONFIG.aire.teclaCartucho.replace(/^(Key|Digit)/, "") + ", quieto, para cambiarlo" }
  };
  const recipes = [
    { id: "nailer", cost: { scrap: 4, circuit: 1 } },
    { id: "coil", cost: { scrap: 8, circuit: 4 } },
    { id: "cells", qty: 12, cost: { scrap: 2, circuit: 1 } },
    { id: "plates", cost: { scrap: 7, circuit: 2 } }
  ];
  const DEFAULT_ROLE = { healing: 40, armor: 0, damage: 0, capacity: 0, engineer: true };
  const stock = new Map();
  let role = { ...DEFAULT_ROLE }, equippedWeapon = null, equippedArmor = null, calibration = 0, workshop = false;
  const quantity = id => stock.get(id) || 0;
  const limit = id => (items[id].limit || 1) + (role?.capacity && items[id].limit ? role.capacity : 0);
  const weight = () => { let w = 0; for (const [id, q] of stock) w += (items[id]?.w || 0) * q; return w; };
  const maxWeight = () => 22 + (role?.capacity ? role.capacity * 2.5 : 0);
  const room = id => {
    const bySlot = Math.max(0, limit(id) - quantity(id));
    if (id === "pistol") return bySlot;
    const w = items[id].w || 0;
    return w > 0 ? Math.min(bySlot, Math.floor((maxWeight() - weight() + 1e-6) / w)) : bySlot;
  };

  function add(id, amount = 1) {
    const accepted = Math.min(room(id), amount);
    if (accepted) stock.set(id, quantity(id) + accepted);
    return accepted;
  }

  function spend(id, amount) {
    const remaining = quantity(id) - amount;
    if (remaining > 0) stock.set(id, remaining);
    else stock.delete(id);
  }

  function begin(profession) {
    role = { ...DEFAULT_ROLE, ...(profession || {}) };
    stock.clear();
    equippedWeapon = null;
    equippedArmor = null;
    calibration = 0;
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
      equippedWeapon = id;
    } else if (item.kind === "armor") {
      equippedArmor = id;
    } else if (id === "medkit") {
      if (st.hp >= hpMax()) { toast("YA TIENES LA VIDA LLENA"); return false; }
      st.hp = Math.min(hpMax(), st.hp + (role.healing || 40));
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
      toast("CIERRA LA MOCHILA Y MANTÉN R, SIN MOVERTE");
      return false;
    } else return false;
    toast((item.kind === "weapon" || item.kind === "armor" ? "EQUIPADO · " : "USADO · ") + item.name);
    if (!view.panel.hidden) render();
    return true;
  }

  function craft(recipe) {
    if (!workshop || !role.engineer || !room(recipe.id)) return;
    const costs = Object.entries(recipe.cost);
    if (recipe.qty && room(recipe.id) < recipe.qty) return;
    if (costs.some(([id, amount]) => quantity(id) < amount)) return;
    for (const [id, amount] of costs) spend(id, amount);
    add(recipe.id, recipe.qty);
    toast("FABRICADO · " + items[recipe.id].name, "#ffc56f");
    render();
  }

  function row(parent, name, detail, label, action, disabled = false) {
    const entry = document.createElement("li");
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
    parent.append(entry);
  }

  function render() {
    view.items.replaceChildren();
    view.recipes.replaceChildren();
    for (const [id, item] of Object.entries(items)) {
      const count = quantity(id);
      if (!count) continue;
      const equipped = id === equippedWeapon || id === equippedArmor;
      const material = item.kind === "material";
      const gear = item.kind === "weapon" || item.kind === "armor";
      row(view.items, item.name + (item.limit ? " · " + count + "/" + limit(id) : ""), item.text,
        equipped ? "Equipado" : gear ? "Equipar" : "Usar", material ? null : () => use(id), equipped);
    }
    view.workshop.hidden = !workshop;
    if (workshop) {
      for (const recipe of recipes) {
        const costs = Object.entries(recipe.cost);
        const disabled = room(recipe.id) < (recipe.qty || 1) || costs.some(([id, amount]) => quantity(id) < amount);
        row(view.recipes, items[recipe.id].name + (recipe.qty ? " ×" + recipe.qty : ""),
          costs.map(([id, amount]) => items[id].name + " " + quantity(id) + "/" + amount).join(" · "),
          "Fabricar", () => craft(recipe), disabled);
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

  function shot() {
    if (!equippedWeapon) {
      toast("EQUIPA UN ARMA EN LA MOCHILA · I");
      return null;
    }
    const weapon = items[equippedWeapon];
    if (weapon.powered && !quantity("cells")) {
      toast("SIN CELDAS · CAMBIA A LA PISTOLA CON I");
      return null;
    }
    if (weapon.powered) spend("cells", 1);
    return { damage: weapon.damage + (role.damage || 0) + calibration, rate: weapon.rate, powered: weapon.powered };
  }

  function exportState() {
    return { stock: [...stock.entries()], equippedWeapon, equippedArmor, calibration };
  }

  function importState(d) {
    if (!d) return false;
    stock.clear();
    for (const [id, qty] of d.stock || []) if (items[id] && qty > 0) add(id, qty | 0);
    equippedWeapon = d.equippedWeapon && quantity(d.equippedWeapon) ? d.equippedWeapon : null;
    equippedArmor = d.equippedArmor && quantity(d.equippedArmor) ? d.equippedArmor : null;
    calibration = Math.max(0, d.calibration | 0);
    return true;
  }

  return {
    items, begin, add, use, open, close, shot, quantity, weight, maxWeight, exportState, importState,
    get armed() { return !!equippedWeapon; },
    get armor() { return (role.armor || 0) + (items[equippedArmor]?.rating || 0); },
    get summary() {
      const weapon = items[equippedWeapon];
      return (weapon ? weapon.name + (weapon.powered ? " · " + quantity("cells") + " celdas" : "") : "Sin arma equipada") +
        " · Protección " + this.armor + " · " + quantity("medkit") + " botiquines";
    }
  };
};
