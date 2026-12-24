// Metrorunners · tools/tester/armas.js — cuántos tiros y segundos pide cada arma para matar a cada criatura, por distancia. Sin navegador: usa los números de js/config.js.
// Uso: node tools/tester/armas.js [nivel del enemigo, 1 por defecto]
// Los tiros se sortean con el mismo abanico del juego contra el cilindro de la criatura, con pulso de persona (no de bot): PULSO radianes de error al apuntar.
"use strict";
const fs = require("fs"), vm = require("vm"), path = require("path"), R = path.join(__dirname, "../..");
const X = vm.createContext({ console: { log() {}, warn() {} }, window: {}, location: { search: "" }, clamp: (x, a, b) => Math.min(b, Math.max(a, x)) });
vm.runInContext(fs.readFileSync(R + "/js/config.js", "utf8"), X);
try { vm.runInContext(fs.readFileSync(R + "/js/juego/pesadillas.js", "utf8"), X); } catch (e) { /* solo interesan sus números, que van primero */ }
const C = vm.runInContext("CONFIG", X), T = C.pesadillas.tipos, A = C.armas, lvl = +process.argv[2] || 1, PULSO = { cadera: 0.03, mira: 0.012 }, VUELTAS = 300;
const vida = t => 32 * (1 + 0.22 * (lvl - 1)) * T[t].vida;
let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.283 * rnd());
// daño de un tiro a d metros
function tiro(a, c, d, ap) {
  const r = c.blanco + 0.06, p = PULSO[ap ? "mira" : "cadera"], ex = gauss() * p * d, ey = gauss() * p * d, k = (ap ? a.apunta : a.disp) * d; let n = 0;
  if (d > a.alcance) return 0;
  for (let i = 0; i < (a.perdigones || 1); i++) { const w = rnd() * 6.283, q = k * Math.sqrt(rnd()), x = ex + Math.cos(w) * q, y = ey + Math.sin(w) * q + c.h * 0.55; if (Math.abs(x) < r && y > 0 && y < c.h + 0.1) n++; }
  return n * a.dano * (a.perdigones ? Math.min(1, Math.max(0.35, (a.lejos || 1.25) - d / a.alcance)) : 1);
}
function mata(id, t, d, ap) {
  const a = A[id], c = T[t]; let S = 0, N = 0;
  for (let v = 0; v < VUELTAS; v++) {
    let hp = vida(t), q = a.cap, tt = a.tensar || 0, n = 0;
    while (n < 200) {
      n++; q--; hp -= tiro(a, c, d, ap); if (hp <= 0) break;
      if (q <= 0) { tt += a.modo === "uno" ? a.recarga * 2 : a.recarga; q = a.modo === "uno" ? 2 : a.cap; tt += a.tensar || 0; }
      tt += a.cad;
    }
    S += hp > 0 ? 99 : tt; N += n;
  }
  return [S / VUELTAS, N / VUELTAS];
}
const caso = ["jauria", "manoteo", "atrasado", "apretados", "balon"], D = [[3, 0], [8, 0], [8, 1], [15, 1], [22, 1]], f = (n, k = 7) => String(n).padStart(k);
console.log("Segundos (tiros) para matar, enemigo de nivel " + lvl + ". c: cadera · m: con la mira");
for (const t of ["atrasado", "apretados"]) {
  console.log("\n" + t.toUpperCase() + " · " + Math.round(vida(t)) + " de vida\n" + f("", 13) + D.map(([d, ap]) => f(d + " m " + "cm"[ap], 13)).join(""));
  for (const id in A) if (A[id].mun) console.log(f(id, 13) + D.map(([d, ap]) => { const [x, n] = mata(id, t, d, ap); return f(x > 30 ? "—" : x.toFixed(2) + " (" + n.toFixed(1) + ")", 13); }).join(""));
}
console.log("\nCUERPO A CUERPO: golpes y segundos por criatura, y daño por segundo\n" + f("", 13) + caso.map(t => f(t, 13)).join("") + f("daño/s", 9));
const serie = a => a.serie ? a.serie.map(q => C.pelea.golpes[q]) : [{ dano: 1, cad: 1 }];
for (const id in A) if (A[id].ranura === "cuerpo") {
  const a = A[id], G = serie(a);
  console.log(f(id, 13) + caso.map(t => { let hp = vida(t), n = 0, tt = a.golpe; for (;;) { const g = G[n % G.length]; hp -= a.dano * g.dano; n++; if (hp <= 0) break; tt += a.cad * g.cad; } return f(tt.toFixed(2) + " (" + n + ")", 13); }).join("") + f((G.reduce((q, g) => q + a.dano * g.dano, 0) / G.reduce((q, g) => q + a.cad * g.cad, 0)).toFixed(0), 9));
}
