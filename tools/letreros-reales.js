// Metrorunners · tools/letreros-reales.js — arma js/mundo/letreros-datos.js: qué rubro hay de verdad en cada punto de Maipú, para que los letreros digan eso.
// Guarda solo el lugar y el rubro: ni nombres ni marcas. Uso: node tools/letreros-reales.js [places.geojson de Overture] (sin archivo, rehace con lo ya guardado)
//   Overture Maps, tema places (CDLA-Permissive-2.0, Apache-2.0 y CC0): uvx overturemaps download --bbox=-70.7700,-33.5160,-70.7455,-33.5045 -f geojson --type=place -o places.geojson
//   OpenStreetMap (ODbL): los comercios de tools/datos-maipu/ampliado/ (nodos, uso y edif).
"use strict";
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "datos-maipu"), OUT = path.join(__dirname, "..", "js", "mundo", "letreros-datos.js"), OVE = path.join(D, "comercios-overture.json");
const G = (lon, lat) => [(lon + 70.757135) * 92820 + 25, 12 - (lat + 33.510661) * 111000], R = { x0: -961, x1: 899, z0: -440, z1: 400 };
// rubro del juego (LET_RUBRO en letreros.js) ← categoría de Overture u OSM; se prueba en orden y lo que no calza no lleva letrero (colegios, iglesias, oficinas, plazas)
const RUBRO = [["taller", /^(automotive_repair|auto_detailing|towing_service|car_repair|tyres|tire_.*)$/], ["repuestos", /^(auto_parts_store|car_parts)$/], ["lavadero", /^car_wash$/], ["motos", /^motorcycle/], ["autos", /^(auto_dealer|used_auto_dealer|auto_company)$/], ["bencina", /^(gas_station|fuel)$/],
  ["dental", /^(dental_clinic|cosmetic_dentistry|dentist|orthodontist)$/], ["optica", /^(eyewear_store|vision_or_eye_care_clinic|optometry|optician)$/], ["farmacia", /^(pharmacy|drugstore|chemist)$/], ["veterinaria", /^(veterinarian|pet.*|aquatic_pet_store|animal_or_pet_service)$/], ["laboratorio", /^laboratory_testing$/],
  ["medico", /^(doctors.*|outpatient_care_facility|health_care|pediatric_clinic|physical_therapy|chiropractic|orthopedics|naturopathic_medicine|clinic|occupational_therapy|hearing_aid_store|nutrition_service)$/],
  ["pizza", /^pizza_restaurant$/], ["sushi", /^(sushi|japanese|asian)_restaurant$/], ["pollo", /^chicken_restaurant$/], ["mariscos", /^seafood_restaurant$/], ["chifa", /^chinese_restaurant$/], ["bar", /^(bar|pub|irish_pub|beer_bar|gastropub|dance_club)$/], ["helados", /^ice_cream/], ["cafe", /^(coffee_shop|cafe|cafeteria)$/],
  ["completos", /^(fast_food.*|sandwich_shop|burger_restaurant|hot_dog_restaurant)$/], ["restaurante", /restaurant$/], ["panaderia", /^(bakery|dessert_shop)$/], ["carnes", /^butcher/], ["botilleria", /^(liquor_store|alcohol)$/], ["dulces", /^(candy_store|chocolate)$/],
  ["almacen", /^(grocery_store|convenience.*|superstore|supermarket|market|marketplace|specialty_foods_store|korean_grocery_store|food_and_beverage_store|warehouse_club_store|kiosk)$/],
  ["peluqueria", /^(barber|hair_salon|hairdresser)$/], ["belleza", /^(beauty.*|spa|nail_salon|hair_supply_store|personal_or_beauty_service|cosmetology_school)$/], ["tatuajes", /^tattoo/], ["gimnasio", /^(gym|pilates_studio|martial_arts_club|sport_or_fitness_facility)$/],
  ["calzado", /^(shoe_store|shoes)$/], ["zapatero", /^shoe_repair$/], ["telas", /^(fabric_store|arts_crafts_and_hobby_store)$/], ["uniformes", /^uniform_store$/], ["joyas", /^(jewelry_store|jewelry)$/], ["ropa", /^(.*clothing_store|clothes|lingerie_store|fashion.*|department_store)$/],
  ["deporte", /^sporting_goods_store$/], ["bicicletas", /^bi(ke|cycle)/], ["jugueteria", /^(toy_store|toys)$/], ["libreria", /^(bookstore|books.*)$/], ["copias", /^(printing_service|graphic_designer|sign_making)$/], ["flores", /^(flowers_and_gifts_store|florist|gift_shop)$/], ["jardin", /^(nursery_and_gardening_store|garden_centre)$/],
  ["celulares", /^(mobile_phone.*|telecommunications_company)$/], ["electronica", /^(electronics.*|computer_store|video_game.*)$/], ["ferreteria", /^(building_supply_store|hardware.*|paint)$/], ["hogar", /^(home_goods_store|furniture_store|houseware|interior_decoration)$/], ["marcos", /^framing_store$/], ["llaves", /^key_and_locksmith$/], ["vidrios", /^windows_installation$/],
  ["fiestas", /^(party_and_event_planning|party_supply_store|costume_store)$/], ["funeraria", /^(funeral_service|funeral_directors)$/], ["banco", /^(bank.*|credit_union|financial_service|money_transfer_service|pawnbroker)$/], ["tramites", /^(notary_public|accountant|attorney_or_law_firm|legal_service|insurance.*)$/], ["propiedades", /^real_estate/], ["conductores", /^driving_school$/], ["encomiendas", /^(courier_and_delivery_service|freight_and_cargo_service)$/], ["viajes", /^tour_operator$/], ["apuestas", /^(casino|betting_center|bookmaker)$/], ["hotel", /^lodging$/], ["cigarros", /^smoke_and_vape_store$/]];
const rubro = c => (RUBRO.find(q => q[1].test(c || "")) || [])[0], en = ([x, z]) => x > R.x0 && x < R.x1 && z > R.z0 && z < R.z1;
if (process.argv[2]) { // de Overture queda [x, z, categoría, certeza]: se descartan los que no son seguros y los amontonados en un mismo punto (les pusieron el centro de la comuna)
  const L = JSON.parse(fs.readFileSync(process.argv[2], "utf8")).features.map(f => { const p = f.properties, t = p.taxonomy || {}; return [...G(...f.geometry.coordinates).map(v => Math.round(v * 10) / 10), t.primary || p.basic_category || "", Math.round((p.confidence || 0) * 100) / 100]; }).filter(en);
  const n = {}; for (const q of L) n[q[0] + "," + q[1]] = (n[q[0] + "," + q[1]] || 0) + 1;
  fs.writeFileSync(OVE, "[\n" + L.filter(q => n[q[0] + "," + q[1]] < 4 && q[3] >= 0.4 && rubro(q[2])).map(q => JSON.stringify(q)).join(",\n") + "\n]\n"); }
const T = JSON.parse(fs.readFileSync(OVE, "utf8")).map(q => [q[0], q[1], rubro(q[2])]);
for (const f of ["nodos.json", "uso.json", "edif.json"]) for (const e of JSON.parse(fs.readFileSync(path.join(D, "ampliado", f), "utf8")).elements) {
  const t = e.tags || {}, r = rubro(t.shop) || rubro(t.craft) || rubro(t.amenity); if (!r) continue;
  const g = e.geometry || (e.members || []).flatMap(m => m.geometry || []), p = e.lat ? G(e.lon, e.lat) : g.length && G(g.reduce((s, q) => s + q.lon, 0) / g.length, g.reduce((s, q) => s + q.lat, 0) / g.length);
  if (p && en(p) && !T.some(q => q[2] === r && Math.hypot(q[0] - p[0], q[1] - p[1]) < 15)) T.push([...p, r]); }
T.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const por = {}; for (const [x, z, r] of T) (por[r] = por[r] || []).push(Math.round(x), Math.round(z));
fs.writeFileSync(OUT, `/* Metrorunners · js/mundo/letreros-datos.js — GENERADO por tools/letreros-reales.js (no editar a mano). Qué rubro hay de verdad en cada punto de Maipú: ${T.length} locales, sin nombres ni marcas.
   Datos: Overture Maps Foundation, places (CDLA-Permissive-2.0; Foursquare, Apache-2.0) y colaboradores de OpenStreetMap (ODbL). Metros del juego. Script clásico. */
"use strict";
const LET_REAL={ // rubro: [x,z, x,z, ...]
${Object.keys(por).sort().map(r => "  " + r + ":" + JSON.stringify(por[r])).join(",\n")}
};
`);
console.log(T.length + " locales, " + Object.keys(por).length + " rubros: " + Object.entries(por).sort((a, b) => b[1].length - a[1].length).map(([r, l]) => r + " " + l.length / 2).join(", "));
