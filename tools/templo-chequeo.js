// Metrorunners · tools/templo-chequeo.js — arma el Templo Votivo sin navegador y revisa: medidas inválidas, triángulos por zona, piezas que se
// atraviesan (debe dar 0) y que se pueda caminar a cada lugar y a cada caja de botín. Uso: node tools/templo-chequeo.js [--v]
"use strict";
const fs = require("fs"), vm = require("vm"), path = require("path"), W = path.join(__dirname, "..", "js", "mundo") + "/", V = process.argv.includes("--v"), t0 = Date.now();
const rd = f => fs.readFileSync(W + f, "utf8");
const fn = (src, n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw Error("falta " + n); let d = 0, j = src.indexOf("{", src.indexOf(")", i)); for (;; j++) { if (src[j] === "{") d++; else if (src[j] === "}" && --d === 0) break; } return src.slice(i, j + 1); };
const g = vm.createContext({ console, performance, setTimeout }); g.self = g.window = g;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "vendor", "three.min.js"), "utf8"), g);
vm.runInContext(`"use strict";var SIN_DIBUJO=false,boxes=[],INTR=[],ARB=[],CONFIG={botin:{cajas:[]}},MATB={},scene={add(){}},camera={position:{x:0,y:0,z:0}};
const hx=c=>"0x"+c.toString(16).padStart(6,"0"),pzCol=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
function addBox(x,y,z,w,h,d,tag){const b={x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2,tag:tag||""};if(!(w>0&&h>0&&d>0)||!Number.isFinite(x+y+z+w+h+d))MAL.push(new Error("caja "+[x,y,z,w,h,d].join()).stack);boxes.push(b);return b;}
var MAL=[];function lightAt(){}var HOJAS=0;function leafCard3D(){HOJAS++;}function pzArbol(x,z,h,t,y){ARB.push([x,z,h,y]);addBox(x,y,z,0.6,h*0.4,0.6,"b");}function pzPalma(x,z,h,y){ARB.push([x,z,h,y]);addBox(x,y,z,0.9,h,0.9,"b");}function pzConifera(x,z,h,y){ARB.push([x,z,h,y]);addBox(x,y,z,0.7,h*0.5,0.7,"b");}function losaEn(){return 0.15;}`, g);
vm.runInContext(fn(rd("arquitectura.js"), "aRand") + "\n" + fn(rd("maipu-real.js"), "mrFranjas") + "\n" + fn(rd("maipu-plaza-metro.js"), "pzFilas"), g);
const orden = [...fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8").matchAll(/js\/mundo\/(maipu-templo[^"]*\.js)/g)].map(m => m[1]);
for (const f of orden) vm.runInContext(rd(f), g, { filename: f });
// sin lienzo: los materiales no hacen falta; las mallas quedan en TVB para contarlas
vm.runInContext("tvMateriales=()=>{};tvMallas=()=>{};TVREG=[];maipuTemplo();", g);
const R = vm.runInContext("({TVB,TVREG,boxes,MAL,ARB,cajas:CONFIG.botin.cajas,lug:typeof TV_LUGARES==='undefined'?[]:TV_LUGARES})", g);
let fallas = 0; const tri = {}; let nan = 0;
for (const z in R.TVB) { tri[z] = 0; for (const m in R.TVB[z]) { const B = R.TVB[z][m]; tri[z] += B.i.length / 3; for (const v of B.p) if (!Number.isFinite(v)) nan++; for (const v of B.n) if (!Number.isFinite(v)) nan++; } }
console.log("triángulos", JSON.stringify(tri), "total", Object.entries(tri).reduce((a, [k, v]) => a + v, 0), "choques", R.boxes.length, "ms", Date.now() - t0);
if (nan || R.MAL.length) { fallas++; console.log("INVÁLIDOS", nan, R.MAL.length, R.MAL[0] || ""); }
// ---- piezas atravesadas: dos piezas macizas de grupos distintos no pueden compartir más de 12 cm por lado ----
const dentro = (x, z, P) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
const bord = (x, z, P) => { let d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[j], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz, t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)) : 0; d = Math.min(d, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)); } return d; };
for (const q of R.TVREG) { const X = q.P.map(p => p[0]), Z = q.P.map(p => p[1]); q.b = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; }
for (const [x, z, h, y] of R.ARB) { const r = 0.35; R.TVREG.push({ g: "árbol", P: [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], y0: y + 0.12, y1: y + h * 0.9, b: [x - r, x + r, z - r, z + r] }); }
// uniones de obra: piezas que en el edificio real son una sola masa de hormigón
const UNIDAS = new Set(["anillo|tambor", "anillo|brazo", "anillo|plataforma", "brazo|tambor", "brazo|crucero", "brazo|muro ala", "crucero|tambor", "crucero|presbiterio", "crucero|muro nave", "crucero|muro ala", "fachada ala|muro ala", "fachada ala|torre", "fachada ala|terraza alta",
  "muro nave|torre", "terraza alta|torre", "muro ala|terraza alta", "escalinata|plataforma", "escalinata|terraza", "plataforma|terraza"]);
const TOL = 0.12, pares = new Map(), celda = new Map(), S = 12;
R.TVREG.forEach((q, i) => { for (let a = Math.floor(q.b[0] / S); a <= Math.floor(q.b[1] / S); a++) for (let c = Math.floor(q.b[2] / S); c <= Math.floor(q.b[3] / S); c++) { const k = a + "," + c; if (!celda.has(k)) celda.set(k, []); celda.get(k).push(i); } });
const vistos = new Set();
const punto = (A, B) => { const x0 = Math.max(A.b[0], B.b[0]), x1 = Math.min(A.b[1], B.b[1]), z0 = Math.max(A.b[2], B.b[2]), z1 = Math.min(A.b[3], B.b[3]); if (x1 - x0 < TOL || z1 - z0 < TOL) return null;
  const n = 9; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const x = x0 + (x1 - x0) * (i + 0.5) / (n + 1), z = z0 + (z1 - z0) * (j + 0.5) / (n + 1); if (dentro(x, z, A.P) && dentro(x, z, B.P) && bord(x, z, A.P) > TOL / 2 && bord(x, z, B.P) > TOL / 2) return [x, z]; } return null; };
for (const L of celda.values()) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
  const a = L[i], b = L[j], A = R.TVREG[a], B = R.TVREG[b]; if (A.g === B.g) continue; const n = [A.g, B.g].sort().join("|"); if (UNIDAS.has(n)) continue; if (A.suelto && B.suelto) continue;
  if (Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0) < TOL) continue; const id = Math.min(a, b) * 1e5 + Math.max(a, b); if (vistos.has(id)) continue; vistos.add(id);
  const p = punto(A, B); if (p) { const o = pares.get(n) || { n: 0, ej: [] }; o.n++; if (o.ej.length < 3) o.ej.push([p[0].toFixed(1), p[1].toFixed(1), Math.max(A.y0, B.y0).toFixed(1)].join("/")); pares.set(n, o); } }
const at = [...pares.values()].reduce((a, b) => a + b.n, 0); console.log("piezas", R.TVREG.length, "ATRAVESADAS", at); for (const [k, o] of pares) console.log("  ", k, o.n, o.ej.join("  ")); if (at) fallas++;
// ---- caminata: celdas de 0,2 m, cuerpo de radio 0,26 y alto 1,56, peldaño 0,45, caída de hasta 3 m ----
const C = 0.2, X0 = -925, Z0 = -105, NX = 1900, NZ = 1190, r = 0.26, H = 1.56, ST = 0.45, G = new Map();
for (const c of R.boxes) { if (c.tag === "f" && c.y1 < 0.2) continue; for (let i = Math.max(0, Math.ceil((c.x0 - r - X0) / C)); i <= Math.min(NX - 1, Math.floor((c.x1 + r - X0) / C)); i++) for (let j = Math.max(0, Math.ceil((c.z0 - r - Z0) / C)); j <= Math.min(NZ - 1, Math.floor((c.z1 + r - Z0) / C)); j++) { const k = i * 2000 + j; let l = G.get(k); if (!l) G.set(k, l = []); l.push(c.y0, c.y1); } }
const piso = (i, j, y) => { const l = G.get(i * 2000 + j) || []; let h = 0.15; for (let q = 0; q < l.length; q += 2) if (l[q + 1] <= y + ST && l[q + 1] > h) h = l[q + 1]; for (let q = 0; q < l.length; q += 2) if (l[q] < h + H && l[q + 1] > h + 1e-3) return null; return h; };
const Vi = new Set(), Q = []; const put = (i, j, h) => { const k = (i * 2000 + j) * 1200 + Math.round((h + 5) * 10); if (Vi.has(k)) return; Vi.add(k); Q.push(i, j, h); };
put(Math.round((-700 - X0) / C), Math.round((10 - Z0) / C), 0.15);
for (let q = 0; q < Q.length; q += 3) { const i = Q[q], j = Q[q + 1], y = Q[q + 2]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= NX || v >= NZ) continue; const h = piso(u, v, y); if (h != null && h > y - 3) put(u, v, h); } }
const llega = (x, y, z, d) => { for (let q = 0; q < Q.length; q += 3) if (Math.abs(Q[q + 2] - y) < 0.35 && Math.hypot(X0 + Q[q] * C - x, Z0 + Q[q + 1] * C - z) < d) return true; return false; };
for (const [n, x, y, z] of R.lug) { const ok = llega(x, y, z, 0.9); if (!ok) fallas++; if (!ok || V) console.log(ok ? "llega" : "NO SE LLEGA", n, x.toFixed(1), y.toFixed(1), z.toFixed(1)); }
for (const c of R.cajas) { const ok = llega(c.x, c.y, c.z, 1.3); if (!ok) { fallas++; console.log("NO SE LLEGA A LA CAJA", c.id, c.x, c.y, c.z); } }
console.log("lugares", R.lug.length, "cajas", R.cajas.length, "celdas", Q.length / 3, "ms", Date.now() - t0); console.log(fallas ? "FALLA" : "OK");
if (V) { const m = new Map(); for (let q = 0; q < Q.length; q += 3) { const x = X0 + Q[q] * C, z = Z0 + Q[q + 1] * C; if (Math.hypot(x + 778.9, Math.abs(z - 30) - 11.5) < 2) { const k = z < 30 ? "norte" : "sur"; m.set(k, Math.max(m.get(k) || 0, Q[q + 2] - 4.05)); } } console.log("más alto en los torreones", [...m].join(" · ")); let e = 0; for (let q = 0; q < Q.length; q += 3) if (Math.hypot(X0 + Q[q] * C + 790.6, Z0 + Q[q + 1] * C - 25.7) < 1.5) e = Math.max(e, Q[q + 2] - 4.05); console.log("caracol del campanario", e); }
if (process.env.TEMPLO_MALLA) { const o = {}; for (const z in R.TVB) for (const m in R.TVB[z]) o[z + "|" + m] = { p: R.TVB[z][m].p.map(v => +v.toFixed(2)), i: R.TVB[z][m].i, c: R.TVB[z][m].c.map(v => +v.toFixed(2)) }; fs.writeFileSync(process.env.TEMPLO_MALLA, JSON.stringify(o)); }
process.exit(fallas ? 1 : 0);
