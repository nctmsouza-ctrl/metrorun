/* Metrorunners · js/backpack.js — qué llevas encima: cantidades, peso, ranuras de equipo, cargadores y fabricación.
   Dónde va cada cosa en la mochila lo lleva js/juego/cuadricula.js, y la pantalla, js/juego/inventario-vista.js (view.cambio() la refresca). */
window.createMetroBackpack = function (st, hpMax, enMax, toast, view) {
  const items = {
    vest: { name: "Chaleco", kind: "armor", rating: 6, w: 3, text: "Reduce 6 puntos del daño recibido" },
    medkit: { name: "Botiquín", kind: "supply", limit: 5, w: 0.6, text: "Recupera vida · acceso rápido con H" },
    venda: { name: "Venda", kind: "supply", limit: 6, w: 0.1, text: "Recupera un poco de vida" },
    antidoto: { name: "Antídoto", kind: "supply", limit: 2, w: 0.2, text: "Frena la infección un rato · no la cura" },
    energy: { name: "Bebida energética", kind: "supply", limit: 4, w: 0.4, text: "Recupera aguante y energía de habilidades" },
    scrap: { name: "Chatarra", kind: "material", limit: 45, w: 0.3, text: "Material de fabricación" },
    circuit: { name: "Circuitos", kind: "material", limit: 22, w: 0.2, text: "Material de fabricación" },
    polvora: { name: "Pólvora", kind: "material", limit: 30, w: 0.1, text: "Con chatarra, el taller hace munición" },
    rota: { name: "Arma inservible", kind: "material", limit: 6, w: 1.8, text: "No dispara: el taller y Nacho la aprovechan" },
    kit: { name: "Kit de calibración", kind: "supply", limit: 5, w: 0.5, text: "+8 % de daño con todas tus armas" },
    cartucho: { name: "Cartucho de filtro", kind: "supply", limit: 4, w: 0.5, text: "Filtro de aire de repuesto · mantén " + CONFIG.aire.teclaCartucho.replace(/^(Key|Digit)/, "") + ", quieto, para cambiarlo · gastado, Catalina lo limpia" }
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
  for (const [id, v] of Object.entries(CONFIG.inventario.valor)) items[id] = { name: v.nombre, kind: "valor", limit: 12, w: v.peso, text: "Solo sirve en PM-01: guárdalo en el alijo" };
  for (const [id, m] of Object.entries(CONFIG.municion)) items[id] = { name: m.nombre, kind: "material", limit: m.limite, w: m.peso, text: "Munición" };
  const recipes = [
    { id: "clavadora", cost: { scrap: 6, circuit: 2 } },
    { id: "clavos", qty: 40, cost: { scrap: 1 } },
    { id: "b9", qty: 15, cost: { scrap: 2 } },
    { id: "c12", qty: 6, cost: { scrap: 2 } },
    { id: "virotes", qty: 3, cost: { scrap: 1 } },
    { id: "b38", qty: 12, cost: { scrap: 2 } },
    { id: "b22", qty: 30, cost: { scrap: 1 } },
    { id: "molotov", cost: { scrap: 2 }, campo: ["grafitera", "cantante"] }, // la Artista lo arma en cualquier parte; el resto, en el banco
    { id: "vest", cost: { scrap: 7, circuit: 2 } }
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
  let role = { ...DEFAULT_ROLE }, equippedWeapon = null, equippedArmor = null, calibration = 0, workshop = false, cargando = false, nivel = 0;
  const MOCH = CONFIG.inventario.mochilas;
  const quantity = id => stock.get(id) || 0;
  const limit = id => (items[id].limit || 1) + (role?.capacity && items[id].limit ? role.capacity : 0);
  const weight = () => { let w = 0; for (const [id, q] of stock) w += (items[id]?.w || 0) * q; return w; };
  const maxWeight = () => MOCH[nivel].kg + (role?.capacity ? role.capacity * 2.5 : 0);
  // la cuadrícula: todo lo que no está en una ranura. Se pone al día cada vez que se consulta
  const cuad = crearCuadricula(CONFIG.inventario.ancho, MOCH[0].alto, id => CONFIG.inventario.piezas[id], CONFIG.inventario.bolsillo);
  function ponerNivel(n) { nivel = Math.max(0, Math.min(MOCH.length - 1, n | 0)); cuad.alto = MOCH[nivel].alto; }
  const puesta = id => !!ranuraTiene(id) || id === equippedArmor;
  function rejilla() {
    const va = new Map();
    for (const [id, q] of stock) if (!puesta(id)) va.set(id, q);
    cuad.ajustar(va);
    return cuad;
  }
  // va directo a una ranura: ya está en ella, o es un arma y la suya está vacía
  const sinCasilla = id => puesta(id) || !!CONFIG.armas[id] && !ranuras[lugarDe(id)];
  const room = (id, libera = 0) => { // libera: kg que se van a soltar (materiales de una receta)
    let bySlot = Math.max(0, limit(id) - quantity(id));
    if (bySlot && !cargando && !sinCasilla(id)) bySlot = rejilla().cabe(id, bySlot);
    if (id === "pistol" || id === "tubo") return bySlot;
    const w = items[id].w || 0;
    return w > 0 ? Math.min(bySlot, Math.floor((maxWeight() - weight() + libera + 1e-6) / w)) : bySlot;
  };

  function add(id, amount = 1) {
    const accepted = Math.min(room(id), amount);
    if (accepted) {
      stock.set(id, quantity(id) + accepted);
      if (CONFIG.armas[id]) colocar(id);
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
  // si al hacer fn algo se queda sin casilla, todo vuelve a como estaba
  function intentar(fn) {
    const antes = { r: { ...ranuras }, a: equippedArmor, p: rejilla().exportar() }, fuera = cuad.fuera;
    fn();
    if (rejilla().fuera <= fuera) return true;
    Object.assign(ranuras, antes.r); equippedArmor = antes.a;
    cuad.cargar(antes.p); rejilla();
    return false;
  }
  // si el arma de la mano ya no está en ninguna ranura, se toma otra (con X se cambia sin avisar aquí: la de verdad es AR.id)
  const mano = () => typeof AR === "undefined" ? equippedWeapon : AR.id;
  const otraArma = () => ranuras.principal || ranuras.secundaria || ranuras.cuerpo || "tubo";
  function tomarOtra() {
    if (!ranuraTiene(mano())) equipar(otraArma(), true);
    else if (!ranuraTiene(equippedWeapon)) equippedWeapon = otraArma();
  }
  // arrastrar a una ranura. Si el otro lanzable ya estaba en la otra, se cambian de lado
  function ponerEnRanura(id, r) {
    if (r === "chaleco") {
      if (items[id]?.kind !== "armor" || !quantity(id)) return false;
      return intentar(() => { equippedArmor = id; });
    }
    if (!quantity(id) || !(r in ranuras) || CONFIG.armas[id]?.ranura !== r.replace("2", "")) return false;
    const iba = ranuras[r], de = ranuraTiene(id);
    if (!intentar(() => { if (de) ranuras[de] = iba; ranuras[r] = id; })) return false;
    if (iba && mano() === iba && !de) equipar(id, true); else tomarOtra();
    return true;
  }
  // de la ranura a la mochila. La de cuerpo a cuerpo no puede quedar vacía: solo se cambia
  function sacarDeRanura(r) {
    const id = r === "chaleco" ? equippedArmor : ranuras[r];
    if (!id || r === "cuerpo" || !intentar(() => { if (r === "chaleco") equippedArmor = null; else ranuras[r] = null; })) return false;
    tomarOtra();
    return true;
  }
  // deja algo para hacer lugar. Solo el tubo se queda: las armas del traje y del personaje se guardan o se dejan como cualquiera
  const fija = id => id === "tubo";
  function soltar(id, cuanto = quantity(id)) {
    if (!quantity(id) || fija(id)) return false;
    const n = cargadas.get(id) || 0, a = CONFIG.armas[id], r = ranuraTiene(id);
    if (cuanto < quantity(id)) stock.set(id, quantity(id) - cuanto);
    else {
      stock.delete(id); cargadas.delete(id);
      if (id === equippedArmor) equippedArmor = null;
      if (n) add(a.mun, n); // las balas que tenía puestas se guardan
      if (r) { ranuras[r] = null; const otra = [...stock.keys()].find(k => CONFIG.armas[k] && !ranuraTiene(k) && CONFIG.armas[k].ranura === a.ranura); if (otra) ranuras[r] = otra; }
      if (a) tomarOtra();
    }
    view.cambio?.();
    return true;
  }
  // cambia el arma baja de un traje por la del otro: sale una (null: ninguna) y entra la otra con "bala" en el cargador (null: la primera vez, llena y con munición de partida).
  // Si no cabe o pesa de más, todo queda como estaba. probar: solo dice si se podría · fuerza: entra igual
  function armaTraje(sale, entra, bala, { probar, fuerza } = {}) {
    const antes = { s: [...stock], c: [...cargadas], r: { ...ranuras }, p: rejilla().exportar(), e: equippedWeapon }, fuera = cuad.fuera, tope = Math.max(maxWeight(), weight());
    const vuelve = () => { stock.clear(); cargadas.clear(); for (const [k, v] of antes.s) stock.set(k, v); for (const [k, v] of antes.c) cargadas.set(k, v); Object.assign(ranuras, antes.r); equippedWeapon = antes.e; cuad.cargar(antes.p); rejilla(); };
    const nueva = entra && !quantity(entra);
    let ok = false;
    for (const mano of [false, true]) { // si no cabe en la mochila, se prueba en la ranura y que se guarde la otra
      const r = sale && ranuraTiene(sale);
      if (sale) { stock.delete(sale); cargadas.delete(sale); if (r) ranuras[r] = null; }
      if (nueva) { stock.set(entra, 1); cargadas.set(entra, Math.min(bala ?? Infinity, CONFIG.armas[entra].cap)); if (mano) ranuras[CONFIG.armas[entra].ranura] = entra; else colocar(entra); }
      if (r && !ranuras[r]) ranuras[r] = [...stock.keys()].find(k => CONFIG.armas[k]?.ranura === r && !ranuraTiene(k)) || null;
      ok = rejilla().fuera <= fuera && weight() <= tope + 1e-6;
      if (ok || fuerza) break;
      vuelve();
    }
    if (probar) { if (ok) vuelve(); return ok; }
    if (!ok && !fuerza) return false;
    if (nueva && bala == null) { const m = CONFIG.armas[entra].mun; if (m && !quantity(m)) add(m, CONFIG.municion[m].inicio); }
    equipar(entra && ranuraTiene(entra) ? entra : otraArma(), true);
    view.cambio?.();
    return true;
  }
  // con lo que se parte: tubo, pistola 9 mm, el arma del traje y las grandes de su primera vocación
  function equipoInicial() {
    const mias = ["tubo", ...armasMias(), "pistol"];
    for (const id of mias) {
      if (quantity(id)) continue;
      // si no cabe, deja un arma que no es suya
      while (weight() + items[id].w + 1.5 > maxWeight() || !room(id)) {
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
    cuad.cargar([]);
    ponerNivel(0);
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
    rejilla().ordenar();
  }

  function use(id) {
    if (!quantity(id)) {
      toast("NO TIENES " + items[id].name.toUpperCase(), "#ffad95", true);
      return false;
    }
    const item = items[id];
    if (item.kind === "weapon" || item.kind === "armor") {
      const r = item.kind === "armor" ? "chaleco" : lugarDe(id);
      if (!ponerEnRanura(id, r)) { toast("NO HAY LUGAR PARA LO QUE TE SACAS", "#ffb347", true); return false; }
      if (item.kind === "weapon") equipar(id);
    } else if (id === "antidoto") {
      if (!antidotoUsar()) return false; // infeccion-vista.js
      spend(id, 1);
    } else if (id === "medkit" || id === "venda") {
      const cura = id === "venda" ? CONFIG.enfermeria.venda : role.healing || 40;
      if (st.hp >= hpMax()) { toast("YA TIENES LA VIDA LLENA", "#e8dcc0", true); return false; }
      if (enRed) ZR.cura += cura; // la vida la lleva el servidor
      else st.hp = Math.min(hpMax(), st.hp + cura);
      spend(id, 1);
    } else if (id === "energy") {
      if (st.sta >= 99 && st.en >= enMax() - 1) { toast("YA TIENES ENERGÍA SUFICIENTE", "#e8dcc0", true); return false; }
      st.sta = 100;
      st.en = Math.min(enMax(), st.en + 40);
      st.exh = false;
      spend(id, 1);
    } else if (id === "kit") {
      calibration += 4;
      spend(id, 1);
    } else if (id === "cartucho") {
      toast("CIERRA LA MOCHILA Y MANTÉN " + CONFIG.aire.teclaCartucho.replace(/^(Key|Digit)/, "") + ", SIN MOVERTE", "#e8dcc0", true);
      return false;
    } else return false;
    if (item.kind === "supply") toast("USADO · " + item.name);
    view.cambio?.();
    view.usado?.(id);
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
    view.cambio?.();
  }

  // lo que se puede fabricar aquí: todo en el banco; en la calle, solo lo que esa vocación sabe armar
  function recetas() {
    return recipes.filter(r => workshop || enCampo(r)).map(r => ({
      ...r, hacer: () => craft(r),
      puede: hueco(r) >= (r.qty || 1) && Object.entries(r.cost).every(([id, n]) => quantity(id) >= n)
    }));
  }

  // balas en el cargador del arma "id"
  const cargador = id => CONFIG.armas[id]?.lanza ? quantity(id) : cargadas.get(id) || 0;
  // pasa n balas de la reserva al cargador, sin pasarse de lo que cabe
  function cargar(id, n) {
    const { mun, cap, mas1 } = armaMia(id); // con sus modificaciones (taller.js)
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
    return { armas: 1, libres: 1, nivel, voc: prog.voc, stock: [...stock.entries()], cargadas: [...cargadas.entries()], ranuras: { ...ranuras }, equippedWeapon, equippedArmor, calibration, piezas: rejilla().exportar() };
  }

  function importState(d) {
    if (!d) return false;
    cargando = true; // lo guardado entra completo, aunque por tamaño no cupiera
    equippedArmor = null;
    ponerNivel(d.nivel);
    stock.clear();
    cargadas.clear();
    vaciarRanuras();
    const L = cosasDeHoy(d.stock);
    // primero armas y equipo, para que el límite de peso no las deje fuera
    for (const [id, qty] of L) if (items[id] && qty > 0 && CONFIG.armas[id]) d.armas ? add(id, CONFIG.armas[id].lanza ? qty | 0 : 1) : darArma(id);
    for (const [id, qty] of L) if (items[id] && qty > 0 && !CONFIG.armas[id]) {
      const sobra = (qty | 0) - add(id, qty | 0);
      if (sobra > 0 && items[id].kind === "armor") add("scrap", sobra * CONFIG.inventario.chalecoSobra);
    }
    for (const [id, n] of d.cargadas || []) if (quantity(id) && CONFIG.armas[id].mun) cargadas.set(id, Math.max(0, Math.min(n | 0, armaMia(id).cap + 1)));
    if (!d.libres || d.voc !== prog.voc) equipoInicial(); // si cambió de vocación, o es de cuando sus armas no se podían dejar, recibe lo que le falte
    else if (!quantity("tubo")) darArma("tubo");
    const R = d.voc === prog.voc && d.ranuras ? Object.fromEntries(Object.entries(d.ranuras).map(([r, id]) => [r, cosaDeHoy(id)])) : {}; // con otra vocación parte con las armas de ella en la mano
    const exactas = d.voc === prog.voc && d.ranuras && d.piezas; // guardada con cuadrícula: una ranura vacía se queda vacía
    if (exactas) vaciarRanuras();
    for (const r in ranuras) if (R[r] && quantity(R[r]) && CONFIG.armas[R[r]].ranura === r.replace("2", "")) ranuras[r] = R[r];
    if (ranuras.lanzable && ranuras.lanzable === ranuras.lanzable2) ranuras.lanzable2 = null;
    if (!exactas) for (const id of stock.keys()) if (CONFIG.armas[id]) colocar(id);
    if (!ranuras.cuerpo) ranuras.cuerpo = "tubo";
    if (d.voc && d.voc !== prog.voc) for (const id of armasMias().reverse()) if (quantity(id)) ranuras[CONFIG.armas[id].ranura] = id;
    const tenia = d.voc && d.voc !== prog.voc ? null : cosaDeHoy(d.equippedWeapon);
    equipar(tenia && quantity(tenia) && CONFIG.armas[tenia] && !CONFIG.armas[tenia].lanza ? tenia : ranuras.principal || ranuras.secundaria || ranuras.cuerpo, true);
    const chaleco = cosaDeHoy(d.equippedArmor);
    equippedArmor = chaleco && quantity(chaleco) ? chaleco : null;
    calibration = Math.max(0, d.calibration | 0);
    cargando = false;
    cuad.cargar(d.piezas?.filter(Array.isArray).map(([id, ...resto]) => [cosaDeHoy(id), ...resto]).filter(p => items[p[0]]));
    if (rejilla().fuera) cuad.ordenar();
    return true;
  }

  return {
    items, begin, equipoInicial, add, darArma, armaTraje, soltar, fija, use, puesta, rejilla, ponerEnRanura, sacarDeRanura, recetas, cargador, cargar, gastar, ranura, quantity, weight, maxWeight, exportState, importState,
    ordenar: () => rejilla().ordenar(),
    room,
    get nivel() { return nivel; },
    mejorar(n) { if (n > nivel) { ponerNivel(n); rejilla(); view.cambio?.(); } },
    // lo que va en el bolsillo: {cosas: [[id, cantidad]...], piezas}
    bolsillo() {
      const P = rejilla().piezas.filter(cuad.enBolsillo), m = new Map();
      for (const p of P) m.set(p.id, (m.get(p.id) || 0) + p.n);
      return { cosas: [...m], piezas: P.map(p => [p.id, p.n, p.x, p.y, p.r]) };
    },
    banco(si) { workshop = !!si && !!role.engineer; return workshop; },
    get chaleco() { return equippedArmor; },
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
