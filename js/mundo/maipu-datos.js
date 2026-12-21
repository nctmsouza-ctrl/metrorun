/* Metrorunners · js/mundo/maipu-datos.js — Manifiesto único de zonas, edificios icónicos,
   puertas, puntos de interés e interiores de Plaza de Maipú.
   Script clásico: se carga tras ciudad-datos.js y antes de arquitectura/maipu*.js. */
"use strict";

const MAIPU_DATA = {
  version: 1,
  origin: { x: 0, z: 0, label: "Cruce Av. Pajaritos × Av. 5 de Abril" },

  /* ---- 8 zonas alineadas 1:1 con DIS[0..7] ---- */
  zones: [
    {
      id: "centro-pajaritos", disIndex: 0, name: "CENTRO · PAJARITOS", col: "#22e8ff",
      danger: 2, lootTable: "commercial", filterDrain: 1.0, safe: false,
      desc: "Eje comercial, galerías, Urgencias 24H y Torre Maipú."
    },
    {
      id: "barrio-civico", disIndex: 1, name: "BARRIO CÍVICO", col: "#ffb030",
      danger: 2, lootTable: "civic", filterDrain: 1.0, safe: false,
      desc: "Edificio Consistorial, Teatro Municipal, Bomberos, Mercado y Piscina."
    },
    {
      id: "poblacion-ordonez", disIndex: 2, name: "POBLACIÓN GRAL. ORDÓÑEZ", col: "#ff6a30",
      danger: 3, lootTable: "civilian", filterDrain: 1.15, safe: false,
      desc: "Manzanas residenciales del sector norponiente."
    },
    {
      id: "la-colonia", disIndex: 3, name: "LA COLONIA · EL CARMEN", col: "#ff7ab8",
      danger: 3, lootTable: "civilian", filterDrain: 1.15, safe: false,
      desc: "Barrio sur, pasajes habitacionales y Patio Ferroviario."
    },
    {
      id: "templo-votivo", disIndex: 4, name: "TEMPLO VOTIVO", col: "#ff5a4a",
      danger: 5, lootTable: "military", filterDrain: 1.45, safe: false,
      desc: "Bastión principal infestado: objetivo mayor de la primera etapa."
    },
    {
      id: "plaza-maipu", disIndex: 5, name: "PLAZA DE MAIPÚ", col: "#5dff8a",
      danger: 0, lootTable: "civilian", filterDrain: 0.5, safe: true,
      desc: "Esquina Pajaritos × 5 de Abril, acceso al Refugio Metro PM-01 y Base de Mando."
    },
    {
      id: "estadio", disIndex: 6, name: "ESTADIO", col: "#ff4a20",
      danger: 4, lootTable: "military", filterDrain: 1.35, safe: false,
      desc: "Estadio Santiago Bueras y antiguo campamento de evacuación."
    },
    {
      id: "campus-oriente", disIndex: 7, name: "CAMPUS ORIENTE", col: "#c070ff",
      danger: 4, lootTable: "lab", filterDrain: 1.3, safe: false,
      desc: "Pabellones universitarios e Instituto Tecnológico."
    }
  ],

  /* ---- Edificios icónicos y recintos con coordenadas reales de maipu-*.js ---- */
  landmarks: [
    {
      id: "metro-pm01", name: "METRO · REFUGIO PM-01", shortName: "METRO PM-01",
      zoneId: "plaza-maipu", kind: "metro", lootTable: "civic", danger: 0,
      safe: true, indoor: false, poi: true, col: "#22e8ff",
      sceneTarget: "metro-pm01",
      center: { x: 44, z: -46 },
      bounds: { x0: 34, x1: 54, z0: -58, z1: -32, yMax: 6.2 },
      doors: [
        PRUEBA && PRUEBA.includes("real") ? { x: 67.9, y: -2.35, z: -57.6, face: "s", label: "Portón · Refugio de sobrevivientes" } // CIERRE.porton (cierre-pm01.js)
          : { x: 44, y: 0, z: -52.4, face: "s", label: "Escotilla · Refugio de sobrevivientes" }
      ]
    },
    {
      id: "glorieta-mando", name: "GLORIETA · BASE DE MANDO", shortName: "BASE DE MANDO",
      zoneId: "plaza-maipu", kind: "base", lootTable: "military", danger: 0,
      safe: true, indoor: false, poi: true, col: "#20ffd0",
      center: { x: 405, z: -112 },
      bounds: { x0: 389, x1: 421, z0: -128, z1: -96, yMax: 7.0 },
      doors: [
        { x: 405, y: 0.3, z: -106, face: "n", label: "Puesto de Radio · Base de Mando" }
      ]
    },
    {
      id: "pileta-plaza", name: "PILETA HISTÓRICA · PLAZA", shortName: "PILETA PLAZA",
      zoneId: "plaza-maipu", kind: "plaza", lootTable: "civilian", danger: 0,
      safe: true, indoor: false, poi: false, col: "#5dff8a",
      center: { x: 298, z: -164 },
      bounds: { x0: 278, x1: 318, z0: -184, z1: -144, yMax: 4.5 },
      doors: []
    },
    {
      id: "centro-comercial", name: "CENTRO COMERCIAL MAIPÚ", shortName: "CENTRO COMERCIAL",
      zoneId: "centro-pajaritos", kind: "shop", lootTable: "commercial", danger: 2,
      safe: false, indoor: true, poi: true, col: "#ff2bd6",
      floors: 5,
      center: { x: -81.5, z: -90 },
      lot: { x0: -139, x1: -24, z0: -146, z1: -28 },
      bounds: { x0: -131.5, x1: -31.5, z0: -135, z1: -45, yMax: 20.2 },
      doors: [
        { x: -81.5, y: 0.15, z: -44.8, face: "n", label: "Acceso Principal · Av. 5 de Abril" }
      ]
    },
    {
      id: "urgencias", name: "URGENCIAS 24H MAIPÚ", shortName: "URGENCIAS 24H",
      zoneId: "centro-pajaritos", kind: "hosp", lootTable: "medical", danger: 3,
      safe: false, indoor: true, poi: true, col: "#38ff80",
      floors: 6,
      center: { x: -81.5, z: 90 },
      lot: { x0: -139, x1: -24, z0: 28, z1: 130 },
      bounds: { x0: -129.5, x1: -33.5, z0: 63, z1: 117, yMax: 23.0 },
      doors: [
        { x: -81.5, y: 0.15, z: 62.4, face: "s", label: "Entrada de Ambulancias y Triage" }
      ]
    },
    {
      id: "torre-maipu", name: "TORRE MAIPÚ", shortName: "TORRE MAIPÚ",
      zoneId: "centro-pajaritos", kind: "tower", lootTable: "lab", danger: 4,
      safe: false, indoor: true, poi: true, col: "#20ffd0",
      floors: 8,
      center: { x: -81.5, z: -229 },
      lot: { x0: -139, x1: -24, z0: -296, z1: -162 },
      bounds: { x0: -103.5, x1: -59.5, z0: -242, z1: -216, yMax: 44.8 },
      doors: [
        { x: -81.5, y: 0.15, z: -213, face: "n", label: "Vestíbulo Torre Maipú" }
      ]
    },
    {
      id: "consistorial", name: "EDIFICIO CONSISTORIAL", shortName: "MUNICIPALIDAD",
      zoneId: "barrio-civico", kind: "ofi", lootTable: "civic", danger: 2,
      safe: false, indoor: true, poi: true, col: "#ffd23f",
      floors: 3,
      center: { x: 94, z: -284 },
      lot: { x0: 22, x1: 166, z0: -312, z1: -242 },
      bounds: { x0: 30, x1: 158, z0: -304, z1: -264, yMax: 13.5 },
      doors: [
        { x: 94, y: 0.15, z: -258.4, face: "n", label: "Pórtico Municipal" }
      ]
    },
    {
      id: "teatro-municipal", name: "TEATRO MUNICIPAL", shortName: "TEATRO MUNICIPAL",
      zoneId: "barrio-civico", kind: "teatro", lootTable: "civic", danger: 2,
      safe: false, indoor: true, poi: true, col: "#ff2bd6",
      floors: 3,
      center: { x: 238, z: -282 },
      lot: { x0: 176, x1: 300, z0: -312, z1: -242 },
      bounds: { x0: 183, x1: 293, z0: -304, z1: -260, yMax: 15.5 },
      doors: [
        { x: 238, y: 0.15, z: -254, face: "n", label: "Marquesina del Teatro" }
      ]
    },
    {
      id: "bomberos", name: "CUARTEL DE BOMBEROS", shortName: "BOMBEROS",
      zoneId: "barrio-civico", kind: "firehouse", lootTable: "industrial", danger: 2,
      safe: false, indoor: true, poi: true, col: "#ff3040",
      floors: 2,
      center: { x: 372, z: -296 },
      lot: { x0: 312, x1: 431, z0: -392, z1: -242 },
      bounds: { x0: 340, x1: 404, z0: -321, z1: -271, yMax: 11.5 },
      doors: [
        { x: 404, y: 0.15, z: -296, face: "e", label: "Portón de Carros" }
      ]
    },
    {
      id: "mercado-municipal", name: "MERCADO MUNICIPAL", shortName: "MERCADO",
      zoneId: "barrio-civico", kind: "merc", lootTable: "commercial", danger: 2,
      safe: false, indoor: true, poi: true, col: "#ffb030",
      floors: 1,
      center: { x: 160, z: -362 },
      lot: { x0: 22, x1: 300, z0: -392, z1: -324 },
      bounds: { x0: 32, x1: 288, z0: -387, z1: -337, yMax: 10.5 },
      doors: [
        { x: 160, y: 0.15, z: -337, face: "n", label: "Nave Central del Mercado" }
      ]
    },
    {
      id: "piscina-municipal", name: "PISCINA MUNICIPAL", shortName: "PISCINA",
      zoneId: "barrio-civico", kind: "rec", lootTable: "civilian", danger: 2,
      safe: false, indoor: true, poi: true, col: "#22e8ff",
      floors: 1,
      center: { x: 164, z: -440 },
      lot: { x0: 22, x1: 306, z0: -476, z1: -404 },
      bounds: { x0: 144, x1: 184, z0: -473, z1: -459, yMax: 6.2 },
      doors: [
        { x: 164, y: 0.15, z: -459, face: "n", label: "Acceso Piscina Municipal" }
      ]
    },
    {
      id: "estadio", name: "ESTADIO SANTIAGO BUERAS", shortName: "ESTADIO",
      zoneId: "estadio", kind: "stadium", lootTable: "military", danger: 4,
      safe: false, indoor: false, poi: true, col: "#ff4a20",
      center: { x: 571, z: -472 },
      lot: { x0: 312, x1: 900, z0: -610, z1: -404 },
      bounds: { x0: 371, x1: 771, z0: -564, z1: -380, yMax: 24.0 },
      doors: [
        { x: 571, y: 0.15, z: -380, face: "n", label: "Acceso Sur · Campamento Estadio" },
        { x: 371, y: 0.15, z: -472, face: "w", label: "Acceso Poniente Estadio" },
        { x: 771, y: 0.15, z: -472, face: "e", label: "Acceso Oriente Estadio" }
      ]
    },
    {
      id: "campus-norte", name: "UNIVERSIDAD · CAMPUS NORTE", shortName: "CAMPUS NORTE",
      zoneId: "campus-oriente", kind: "campus", lootTable: "lab", danger: 4,
      safe: false, indoor: true, poi: true, col: "#c070ff",
      floors: 6,
      center: { x: 600, z: -140 },
      lot: { x0: 527, x1: 769, z0: -166, z1: -25 },
      bounds: { x0: 540, x1: 660, z0: -151, z1: -129, yMax: 23.0 },
      doors: [
        { x: 600, y: 0.15, z: -129, face: "n", label: "Pabellón Norte · Universidad" }
      ]
    },
    {
      id: "campus-sur", name: "UNIVERSIDAD · CAMPUS SUR", shortName: "CAMPUS SUR",
      zoneId: "campus-oriente", kind: "campus", lootTable: "lab", danger: 3,
      safe: false, indoor: true, poi: true, col: "#c070ff",
      floors: 5,
      center: { x: 565, z: 58 },
      lot: { x0: 475, x1: 645, z0: 25, z1: 132 },
      bounds: { x0: 495, x1: 635, z0: 48, z1: 68, yMax: 19.2 },
      doors: [
        { x: 565, y: 0.15, z: 48, face: "s", label: "Pabellón Sur · Universidad" }
      ]
    },
    {
      id: "instituto-oriente", name: "INSTITUTO TECNOLÓGICO ORIENTE", shortName: "INSTITUTO",
      zoneId: "campus-oriente", kind: "campus", lootTable: "lab", danger: 4,
      safe: false, indoor: true, poi: true, col: "#22e8ff",
      floors: 4,
      center: { x: 640, z: 175 },
      lot: { x0: 565, x1: 895, z0: 142, z1: 470 },
      bounds: { x0: 575, x1: 705, z0: 163, z1: 187, yMax: 15.4 },
      doors: [
        { x: 640, y: 0.15, z: 187, face: "n", label: "Acceso Instituto Tecnológico" }
      ]
    },
    {
      id: "templo-votivo", name: "TEMPLO VOTIVO · ZONA INFESTADA", shortName: "TEMPLO VOTIVO",
      zoneId: "templo-votivo", kind: "temple", lootTable: "military", danger: 5,
      safe: false, indoor: true, poi: true, col: "#ff5a4a",
      center: { x: -890, z: 15 },
      lot: { x0: -985, x1: -705, z0: -95, z1: 135 },
      bounds: { x0: -963, x1: -727, z0: -98, z1: 138, yMax: 42.0 },
      doors: [
        { x: -727, y: 0.15, z: 20, face: "e", label: "Portón Oriente · Perímetro Fortificado" }
      ]
    },
    {
      id: "patio-ferroviario", name: "PATIO FERROVIARIO", shortName: "PATIO FERROVIARIO",
      zoneId: "la-colonia", kind: "rail", lootTable: "industrial", danger: 4,
      safe: false, indoor: true, poi: true, col: "#ff9e44",
      center: { x: -832, z: 220 },
      lot: { x0: -1040, x1: -625, z0: 152, z1: 288 },
      bounds: { x0: -1040, x1: -625, z0: 152, z1: 288, yMax: 12.0 },
      doors: [
        { x: -832, y: 0.15, z: 260, face: "s", label: "Galpones Ferroviarios" }
      ]
    }
  ],

  /* ---- Registro vivo de interiores construidos (sincronizado con INTR) ---- */
  interiors: []
};

/* ---- Índices y API de consultas espaciales ---- */
const _zoneById = new Map();
const _zoneByDis = new Map();
for (const z of MAIPU_DATA.zones) {
  _zoneById.set(z.id, z);
  _zoneByDis.set(z.disIndex, z);
}

const _landmarkById = new Map();
for (const lm of MAIPU_DATA.landmarks) _landmarkById.set(lm.id, lm);

MAIPU_DATA.pois = MAIPU_DATA.landmarks.filter(lm => lm.poi);

function _inRect(r, x, z, pad) {
  const p = pad || 0;
  return !!r && x >= r.x0 - p && x <= r.x1 + p && z >= r.z0 - p && z <= r.z1 + p;
}

const MAIPU_MAP = {
  zones: MAIPU_DATA.zones,
  landmarks: MAIPU_DATA.landmarks,
  pois: MAIPU_DATA.pois,
  interiors: MAIPU_DATA.interiors,

  zoneById(id) {
    return _zoneById.get(id) || null;
  },

  zoneAt(x, z) {
    const idx = typeof districtAt === "function" ? districtAt(x, z) : 5;
    return _zoneByDis.get(idx) || MAIPU_DATA.zones[5];
  },

  landmarkById(id) {
    return _landmarkById.get(id) || null;
  },

  landmarkAt(x, z, pad) {
    let best = null;
    let bestArea = Infinity;
    for (const lm of MAIPU_DATA.landmarks) {
      if (_inRect(lm.bounds, x, z, pad)) {
        const area = (lm.bounds.x1 - lm.bounds.x0) * (lm.bounds.z1 - lm.bounds.z0);
        if (area < bestArea) { best = lm; bestArea = area; }
      }
    }
    if (best) return best;
    for (const lm of MAIPU_DATA.landmarks) {
      if (lm.lot && _inRect(lm.lot, x, z, pad)) {
        const area = (lm.lot.x1 - lm.lot.x0) * (lm.lot.z1 - lm.lot.z0);
        if (area < bestArea) { best = lm; bestArea = area; }
      }
    }
    return best;
  },

  interiorAt(x, y, z) {
    const yy = typeof y === "number" ? y : 0.5;
    for (let i = MAIPU_DATA.interiors.length - 1; i >= 0; i--) {
      const r = MAIPU_DATA.interiors[i];
      if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1 && yy >= r.y0 && yy <= r.y1) return r;
    }
    return null;
  },

  nearestPOI(x, z, filterFn) {
    let best = null;
    let bestDist = Infinity;
    for (const poi of MAIPU_DATA.pois) {
      if (filterFn && !filterFn(poi)) continue;
      const dx = poi.center.x - x;
      const dz = poi.center.z - z;
      const d = Math.hypot(dx, dz);
      if (d < bestDist) {
        bestDist = d;
        best = { poi, dist: d, dx, dz };
      }
    }
    return best;
  },

  metroEntrance() {
    const lm = _landmarkById.get("metro-pm01");
    const door = lm && lm.doors[0] ? lm.doors[0] : { x: 44, y: 0, z: -52.4, label: "Escotilla · Refugio de sobrevivientes" };
    return {
      id: "metro-pm01",
      name: lm ? lm.name : "METRO · REFUGIO PM-01",
      sceneTarget: lm ? lm.sceneTarget : "metro-pm01",
      x: door.x, y: door.y, z: door.z,
      label: door.label
    };
  },

  lootTableAt(x, z) {
    const lm = this.landmarkAt(x, z);
    if (lm && lm.lootTable) return lm.lootTable;
    const intr = this.interiorAt(x, 0.5, z);
    if (intr && intr.lootTable) return intr.lootTable;
    const zn = this.zoneAt(x, z);
    return zn ? zn.lootTable : "civilian";
  },

  dangerAt(x, z) {
    const lm = this.landmarkAt(x, z);
    if (lm && typeof lm.danger === "number") return lm.danger;
    const zn = this.zoneAt(x, z);
    return zn ? zn.danger : 1;
  },

  filterDrainAt(x, z) {
    const lm = this.landmarkAt(x, z);
    if (lm && lm.safe) return 0.5;
    const zn = this.zoneAt(x, z);
    return zn ? zn.filterDrain : 1.0;
  },

  registerInterior(entry) {
    if (!entry) return null;
    const cx = (entry.x0 + entry.x1) * 0.5;
    const cz = (entry.z0 + entry.z1) * 0.5;
    const zn = this.zoneAt(cx, cz);
    const lm = this.landmarkAt(cx, cz, 2);
    const kind = entry.kind || (lm ? lm.kind : "casa");
    const resolveLoot = typeof lootTableFor === "function" ? lootTableFor : (_, fb) => fb || "civilian";
    const enriched = Object.assign(entry, {
      id: entry.id || "intr-" + (MAIPU_DATA.interiors.length + 1),
      zoneId: entry.zoneId || (zn ? zn.id : "plaza-maipu"),
      landmarkId: entry.landmarkId || (lm ? lm.id : null),
      name: entry.name || (lm ? lm.name : (zn ? zn.name : "Recinto")),
      kind,
      lootTable: entry.lootTable || (lm ? lm.lootTable : resolveLoot(kind, zn ? zn.lootTable : "civilian")),
      danger: typeof entry.danger === "number" ? entry.danger : (lm ? lm.danger : (zn ? zn.danger : 2))
    });
    if (typeof INTR !== "undefined" && Array.isArray(INTR) && !INTR.includes(enriched)) {
      INTR.push(enriched);
    }
    MAIPU_DATA.interiors.push(enriched);
    return enriched;
  },

  summary() {
    return {
      zones: MAIPU_DATA.zones.length,
      landmarks: MAIPU_DATA.landmarks.length,
      pois: MAIPU_DATA.pois.length,
      interiors: MAIPU_DATA.interiors.length
    };
  }
};

window.MAIPU_DATA = MAIPU_DATA;
window.MAIPU_MAP = MAIPU_MAP;
