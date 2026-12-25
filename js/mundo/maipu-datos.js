/* Metrorunners · js/mundo/maipu-datos.js — zonas, lugares con nombre e interiores del Maipú real: qué botín dan, cuánto peligro hay,
   cuánto gastan el filtro y cómo se llaman en el mapa.
   Script clásico: se carga tras ciudad-datos.js y antes de arquitectura/maipu*.js. */
"use strict";

const MAIPU_DATA = {
  /* ---- 8 zonas alineadas 1:1 con DIS[0..7] (ciudad-datos.js) ---- */
  zones: [
    { id: "centro-pajaritos", disIndex: 0, name: "CENTRO · PAJARITOS", danger: 2, lootTable: "commercial", filterDrain: 1.0 },
    { id: "barrio-civico", disIndex: 1, name: "BARRIO CÍVICO", danger: 2, lootTable: "civic", filterDrain: 1.0 },
    { id: "poblacion-ordonez", disIndex: 2, name: "POBLACIÓN GRAL. ORDÓÑEZ", danger: 3, lootTable: "civilian", filterDrain: 1.15 },
    { id: "la-colonia", disIndex: 3, name: "LA COLONIA · EL CARMEN", danger: 3, lootTable: "civilian", filterDrain: 1.15 },
    { id: "templo-votivo", disIndex: 4, name: "TEMPLO VOTIVO", danger: 5, lootTable: "military", filterDrain: 1.45 },
    { id: "plaza-maipu", disIndex: 5, name: "PLAZA DE MAIPÚ", danger: 0, lootTable: "civilian", filterDrain: 0.5 },
    { id: "estadio", disIndex: 6, name: "ESTADIO", danger: 4, lootTable: "military", filterDrain: 1.35 },
    { id: "campus-oriente", disIndex: 7, name: "CAMPUS ORIENTE", danger: 4, lootTable: "lab", filterDrain: 1.3 }
  ],

  /* ---- Lugares del Maipú real, donde de verdad están (sus archivos maipu-*.js). name: el rótulo del mapa grande ·
     bounds: su planta · lootTable y danger mandan sobre los de la zona · safe: ahí el filtro se gasta a la mitad ---- */
  landmarks: [
    {
      id: "metro-pm01", name: "METRO · PM-01", kind: "metro", lootTable: "civic", danger: 0, safe: true,
      sceneTarget: "metro-pm01", bounds: { x0: 58, x1: 78, z0: -72, z1: -50 },
      door: PRUEBA ? { x: 44, y: 0, z: -52.4 } : { x: 67.9, y: -2.35, z: -57.6 } // CIERRE.porton (cierre-pm01.js)
    },
    { id: "plaza-mayor", name: "PLAZA DE MAIPÚ", kind: "plaza", lootTable: "civilian", danger: 0, safe: true, bounds: { x0: 22, x1: 165, z0: -160, z1: -22 } },
    { id: "torre-medica", name: "TORRE MÉDICA", kind: "tower", lootTable: "medical", danger: 4, bounds: { x0: -41.5, x1: -21.5, z0: 31.8, z1: 78 } },
    { id: "mall-pajaritos", name: "MALL DE PAJARITOS", kind: "shop", lootTable: "commercial", danger: 3, bounds: { x0: -74.9, x1: -14.8, z0: 29.3, z1: 91.7 } },
    { id: "mall-abril", name: "MALL DE 5 DE ABRIL", kind: "shop", lootTable: "commercial", danger: 2, bounds: { x0: -107, x1: -12, z0: -87.5, z1: -22 } },
    { id: "clinica-pajaritos", name: "CLÍNICA PAJARITOS", kind: "hosp", lootTable: "medical", danger: 3, bounds: { x0: -86.4, x1: -12.2, z0: -129.2, z1: -92.7 } },
    { id: "clinica-chacabuco", name: "CLÍNICA CHACABUCO", kind: "hosp", lootTable: "medical", danger: 3, bounds: { x0: -62.3, x1: -10.8, z0: -164.8, z1: -130.3 } },
    { id: "centro-salud", name: "CENTRO DE SALUD", kind: "hosp", lootTable: "medical", danger: 2, bounds: { x0: 93, x1: 147, z0: 132, z1: 170 } },
    { id: "bombeo", name: "CÁMARA DE BOMBEO", kind: "plant", lootTable: "industrial", danger: 4, bounds: { x0: 36, x1: 80, z0: 190, z1: 214 } },
    { id: "teatro", name: "TEATRO", kind: "teatro", lootTable: "civic", danger: 2, bounds: { x0: 33, x1: 82.5, z0: -221.5, z1: -177 } },
    { id: "biblioteca", name: "BIBLIOTECA", kind: "ofi", lootTable: "school", danger: 1, bounds: { x0: 183.8, x1: 225.5, z0: -177, z1: -159.4 } },
    { id: "alcaldia", name: "ALCALDÍA", kind: "ofi", lootTable: "civic", danger: 2, bounds: { x0: 303, x1: 318.2, z0: -101.1, z1: -87 } },
    { id: "consistorial", name: "MUNICIPALIDAD", kind: "ofi", lootTable: "civic", danger: 2, bounds: { x0: 38, x1: 56.6, z0: -377.6, z1: -318.3 } },
    { id: "plaza-monumento", name: "PLAZA DEL MONUMENTO", kind: "plaza", lootTable: "civilian", danger: 2, bounds: { x0: -131, x1: -13, z0: -392, z1: -307 } },
    { id: "piscina", name: "PISCINA MUNICIPAL", kind: "rec", lootTable: "civilian", danger: 2, bounds: { x0: 104, x1: 252.5, z0: -391, z1: -236 } },
    { id: "mercado", name: "MERCADO", kind: "merc", lootTable: "commercial", danger: 2, bounds: { x0: 310, x1: 394, z0: -280.5, z1: -219 } },
    { id: "bomberos", name: "BOMBEROS", kind: "firehouse", lootTable: "industrial", danger: 2, bounds: { x0: -323, x1: -295, z0: 34, z1: 129 } },
    { id: "instituto", name: "INSTITUTO", kind: "campus", lootTable: "lab", danger: 4, bounds: { x0: 392, x1: 534, z0: 41, z1: 183 } },
    { id: "universidad", name: "UNIVERSIDAD", kind: "campus", lootTable: "lab", danger: 4, bounds: { x0: 646, x1: 742, z0: -81, z1: -28 } },
    { id: "estadio", name: "ESTADIO", kind: "stadium", lootTable: "military", danger: 4, bounds: { x0: 709, x1: 836, z0: -434, z1: -259 } },
    { id: "maestranza", name: "LA MAESTRANZA", kind: "rail", lootTable: "industrial", danger: 4, bounds: { x0: -820, x1: -700, z0: 160, z1: 280 } }, // la zona peligrosa de CONFIG.noche.zonas
    { id: "templo-votivo", name: "TEMPLO VOTIVO", kind: "temple", lootTable: "military", danger: 5, bounds: { x0: -963, x1: -727, z0: -98, z1: 138 }, center: { x: -822, z: 30 } }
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

for (const lm of MAIPU_DATA.landmarks) lm.center = lm.center || { x: (lm.bounds.x0 + lm.bounds.x1) / 2, z: (lm.bounds.z0 + lm.bounds.z1) / 2 };

function _inRect(r, x, z, pad) {
  const p = pad || 0;
  return !!r && x >= r.x0 - p && x <= r.x1 + p && z >= r.z0 - p && z <= r.z1 + p;
}

const MAIPU_MAP = {
  zones: MAIPU_DATA.zones,
  landmarks: MAIPU_DATA.landmarks,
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

  // la compuerta de PM-01, vista desde afuera
  metroEntrance() {
    const { door, name, sceneTarget } = _landmarkById.get("metro-pm01");
    return { name, sceneTarget, x: door.x, y: door.y, z: door.z };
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
      interiors: MAIPU_DATA.interiors.length
    };
  }
};

window.MAIPU_DATA = MAIPU_DATA;
window.MAIPU_MAP = MAIPU_MAP;
