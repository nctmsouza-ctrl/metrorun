/* Metrorunners · juego/botin.js — tablas de botín y generador de suministros reutilizable.
   Todos los IDs coinciden con js/backpack.js para que cualquier saqueo entre directo a la mochila. */
"use strict";

const LOOT_TABLES = {
  civilian: [
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1, w: 18 },
    { id: "energy",  name: "Bebida energética",  kind: "supply",   qty: 1, w: 28 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 2, w: 30 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 1, w: 14 },
    { id: "b9", name: "Balas 9 mm", kind: "material", qty: 20, w: 12 },
    { id: "pistol",  name: "Pistola 9 mm", kind: "weapon",   qty: 1, w: 5 },
    { id: "vest",    name: "Chaleco liviano",    kind: "armor",    qty: 1, w: 4 }
  ],
  commercial: [
    { id: "energy",  name: "Bebida energética",  kind: "supply",   qty: 2, w: 30 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 2, w: 24 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 2, w: 20 },
    { id: "flechas", name: "Flechas", kind: "material", qty: 5, w: 8 },
    { id: "pintura", name: "Bolas de pintura", kind: "material", qty: 70, w: 8 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1, w: 12 },
    { id: "kit",     name: "Kit de calibración", kind: "supply",   qty: 1, w: 7 },
    { id: "vest",    name: "Chaleco liviano",    kind: "armor",    qty: 1, w: 5 }
  ],
  medical: [
    { id: "cartucho", name: "Cartucho de filtro", kind: "supply",   qty: 1, w: 14 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1, w: 60 },
    { id: "energy",  name: "Bebida energética",  kind: "supply",   qty: 1, w: 12 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 1, w: 6 },
    { id: "dardos", name: "Dardos y CO2", kind: "material", qty: 5, w: 12 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 1, w: 10 },
    { id: "vest",    name: "Chaleco liviano",    kind: "armor",    qty: 1, w: 5 }
  ],
  civic: [
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 2, w: 24 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 2, w: 22 },
    { id: "energy",  name: "Bebida energética",  kind: "supply",   qty: 1, w: 20 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1, w: 18 },
    { id: "c12", name: "Cartuchos cal. 12", kind: "material", qty: 10, w: 14 },
    { id: "pistol",  name: "Pistola 9 mm", kind: "weapon",   qty: 1, w: 6 },
    { id: "kit",     name: "Kit de calibración", kind: "supply",   qty: 1, w: 6 },
    { id: "polvora", name: "Pólvora",            kind: "material", qty: 2, w: 6 },
    { id: "rota",    name: "Arma inservible",    kind: "material", qty: 1, w: 8 }
  ],
  industrial: [
    { id: "cartucho", name: "Cartucho de filtro", kind: "supply",   qty: 1, w: 9 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 4, w: 34 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 2, w: 22 },
    { id: "clavos", name: "Clavos", kind: "material", qty: 50, w: 18 },
    { id: "clavadora", name: "Clavadora a gas", kind: "weapon",   qty: 1, w: 9 },
    { id: "kit",     name: "Kit de calibración", kind: "supply",   qty: 1, w: 9 },
    { id: "vest",    name: "Chaleco liviano",    kind: "armor",    qty: 1, w: 8 },
    { id: "polvora", name: "Pólvora",            kind: "material", qty: 2, w: 10 },
    { id: "rota",    name: "Arma inservible",    kind: "material", qty: 1, w: 8 }
  ],
  // comida y bebida: cocinas, almacenes, cafeterías
  food: [
    { id: "energy",  name: "Bebida energética",  kind: "supply",   qty: 2, w: 60 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1, w: 14 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 2, w: 12 },
    { id: "molotov", name: "Molotov",            kind: "lanzable", qty: 1, w: 14 }
  ],
  // ropa, zapatillas, deportes
  clothes: [
    { id: "vest",    name: "Chaleco liviano",    kind: "armor",    qty: 1, w: 26 },
    { id: "energy",  name: "Bebida energética",  kind: "supply",   qty: 1, w: 24 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1, w: 14 },
    { id: "flechas", name: "Flechas",            kind: "material", qty: 5, w: 10 },
    { id: "pintura", name: "Bolas de pintura",   kind: "material", qty: 70, w: 10 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 2, w: 16 }
  ],
  // joyerías, cajas, bóvedas: lo que guardaba el dueño
  valuables: [
    { id: "b38",     name: "Balas .38",          kind: "material", qty: 12, w: 26 },
    { id: "b9",      name: "Balas 9 mm",         kind: "material", qty: 25, w: 26 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 2, w: 24 },
    { id: "kit",     name: "Kit de calibración", kind: "supply",   qty: 1, w: 14 },
    { id: "bengalaMano", name: "Bengala",        kind: "lanzable", qty: 1, w: 10 }
  ],
  // salas de clases, bibliotecas, casilleros
  school: [
    { id: "energy",  name: "Bebida energética",  kind: "supply",   qty: 1, w: 34 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 1, w: 20 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1, w: 18 },
    { id: "pintura", name: "Bolas de pintura",   kind: "material", qty: 70, w: 10 },
    { id: "fuegos",  name: "Fuegos artificiales", kind: "lanzable", qty: 1, w: 10 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 2, w: 8 }
  ],
  military: [
    { id: "cartucho", name: "Cartucho de filtro", kind: "supply",   qty: 1, w: 12 },
    { id: "b556", name: "Balas 5,56 mm", kind: "material", qty: 35, w: 26 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1,  w: 18 },
    { id: "fusil", name: "Fusil de asalto 5,56 mm", kind: "weapon",   qty: 1,  w: 12 },
    { id: "plates",  name: "Chaleco con placas", kind: "armor",    qty: 1,  w: 12 },
    { id: "vest",    name: "Chaleco liviano",    kind: "armor",    qty: 1,  w: 10 },
    { id: "kit",     name: "Kit de calibración", kind: "supply",   qty: 1,  w: 12 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 3,  w: 10 },
    { id: "polvora", name: "Pólvora",            kind: "material", qty: 4, w: 18 },
    { id: "rota",    name: "Arma inservible",    kind: "material", qty: 1, w: 12 }
  ],
  lab: [
    { id: "cartucho", name: "Cartucho de filtro", kind: "supply",   qty: 1, w: 12 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 3,  w: 28 },
    { id: "b308", name: "Balas .308", kind: "material", qty: 9, w: 16 },
    { id: "dardos", name: "Dardos y CO2", kind: "material", qty: 5, w: 10 },
    { id: "kit",     name: "Kit de calibración", kind: "supply",   qty: 1,  w: 16 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1,  w: 14 },
    { id: "cerrojo", name: "Rifle de cerrojo .308 con mira", kind: "weapon",   qty: 1,  w: 8 },
    { id: "plates",  name: "Chaleco con placas", kind: "armor",    qty: 1,  w: 8 }
  ]
};

LOOT_TABLES.workshop = LOOT_TABLES.industrial; // talleres y ferreterías

const LOOT_BY_KIND = {
  hosp: "medical",
  clinic: "medical",
  shop: "commercial",
  merc: "commercial",
  ofi: "civic",
  teatro: "civic",
  temple: "civic",
  metro: "civic",
  firehouse: "industrial",
  rail: "industrial",
  ind: "industrial",
  base: "military",
  stadium: "military",
  tower: "lab",
  campus: "lab",
  aula: "lab",
  hall: "civic",
  rec: "civilian",
  plaza: "civilian",
  casa: "civilian",
  dept: "civilian"
};

function lootTableFor(kind, fallback) {
  if (kind && LOOT_BY_KIND[kind]) return LOOT_BY_KIND[kind];
  if (fallback && LOOT_TABLES[fallback]) return fallback;
  return "civilian";
}

function rollLoot(tableName, rand, filtro) {
  let table = LOOT_TABLES[tableName] || LOOT_TABLES.civilian;
  if (filtro) table = table.filter(filtro);
  const total = table.reduce((sum, item) => sum + item.w, 0);
  let pick = (rand || simRnd)() * total;
  for (const item of table) {
    pick -= item.w;
    if (pick <= 0) return { ...item };
  }
  return { ...table[0] };
}

window.LOOT_TABLES = LOOT_TABLES;
window.lootTableFor = lootTableFor;
window.rollLoot = rollLoot;
