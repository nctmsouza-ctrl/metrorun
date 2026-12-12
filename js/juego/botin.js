/* Cyber-Vet · juego/botin.js — tablas de botín y generador de suministros reutilizable.
   Todos los IDs coinciden con js/backpack.js para que cualquier saqueo entre directo a la mochila. */
"use strict";

const LOOT_TABLES = {
  civilian: [
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1, w: 18 },
    { id: "energy",  name: "Bebida energética",  kind: "supply",   qty: 1, w: 28 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 2, w: 30 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 1, w: 14 },
    { id: "cells",   name: "Celdas",             kind: "material", qty: 4, w: 12 },
    { id: "pistol",  name: "Pistola de servicio",kind: "weapon",   qty: 1, w: 5 },
    { id: "vest",    name: "Chaleco liviano",    kind: "armor",    qty: 1, w: 4 }
  ],
  commercial: [
    { id: "energy",  name: "Bebida energética",  kind: "supply",   qty: 2, w: 30 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 2, w: 24 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 2, w: 20 },
    { id: "cells",   name: "Celdas",             kind: "material", qty: 6, w: 16 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1, w: 12 },
    { id: "kit",     name: "Kit de calibración", kind: "supply",   qty: 1, w: 7 },
    { id: "vest",    name: "Chaleco liviano",    kind: "armor",    qty: 1, w: 5 }
  ],
  medical: [
    { id: "cartucho", name: "Cartucho de filtro", kind: "supply",   qty: 1, w: 14 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1, w: 42 },
    { id: "energy",  name: "Bebida energética",  kind: "supply",   qty: 2, w: 26 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 1, w: 14 },
    { id: "cells",   name: "Celdas",             kind: "material", qty: 5, w: 12 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 1, w: 10 },
    { id: "vest",    name: "Chaleco liviano",    kind: "armor",    qty: 1, w: 5 }
  ],
  civic: [
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 2, w: 24 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 2, w: 22 },
    { id: "energy",  name: "Bebida energética",  kind: "supply",   qty: 1, w: 20 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1, w: 18 },
    { id: "cells",   name: "Celdas",             kind: "material", qty: 6, w: 14 },
    { id: "pistol",  name: "Pistola de servicio",kind: "weapon",   qty: 1, w: 6 },
    { id: "kit",     name: "Kit de calibración", kind: "supply",   qty: 1, w: 6 }
  ],
  industrial: [
    { id: "cartucho", name: "Cartucho de filtro", kind: "supply",   qty: 1, w: 9 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 4, w: 34 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 2, w: 22 },
    { id: "cells",   name: "Celdas",             kind: "material", qty: 8, w: 18 },
    { id: "nailer",  name: "Clavadora de taller",kind: "weapon",   qty: 1, w: 9 },
    { id: "kit",     name: "Kit de calibración", kind: "supply",   qty: 1, w: 9 },
    { id: "vest",    name: "Chaleco liviano",    kind: "armor",    qty: 1, w: 8 }
  ],
  military: [
    { id: "cartucho", name: "Cartucho de filtro", kind: "supply",   qty: 1, w: 12 },
    { id: "cells",   name: "Celdas",             kind: "material", qty: 10, w: 26 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1,  w: 18 },
    { id: "carbine", name: "Carabina de rescate",kind: "weapon",   qty: 1,  w: 12 },
    { id: "plates",  name: "Chaleco con placas", kind: "armor",    qty: 1,  w: 12 },
    { id: "vest",    name: "Chaleco liviano",    kind: "armor",    qty: 1,  w: 10 },
    { id: "kit",     name: "Kit de calibración", kind: "supply",   qty: 1,  w: 12 },
    { id: "scrap",   name: "Chatarra",           kind: "material", qty: 3,  w: 10 }
  ],
  lab: [
    { id: "cartucho", name: "Cartucho de filtro", kind: "supply",   qty: 1, w: 12 },
    { id: "circuit", name: "Circuitos",          kind: "material", qty: 3,  w: 28 },
    { id: "cells",   name: "Celdas",             kind: "material", qty: 10, w: 26 },
    { id: "kit",     name: "Kit de calibración", kind: "supply",   qty: 1,  w: 16 },
    { id: "medkit",  name: "Botiquín",           kind: "supply",   qty: 1,  w: 14 },
    { id: "coil",    name: "Carabina de bobina", kind: "weapon",   qty: 1,  w: 8 },
    { id: "plates",  name: "Chaleco con placas", kind: "armor",    qty: 1,  w: 8 }
  ]
};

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

function rollLoot(tableName, rand) {
  const table = LOOT_TABLES[tableName] || LOOT_TABLES.civilian;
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
