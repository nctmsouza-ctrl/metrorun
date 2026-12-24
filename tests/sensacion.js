// Metrorunners · tests/sensacion.js — que pelear se siga sintiendo: graba seis escenas con tools/tester/oido.js y revisa que se oiga el lado, que el aviso pase el ruido de fondo,
// que matar suene más que herir, que un golpazo se note más que un rasguño y diga de dónde vino, y que el arma vacía cambie sola. No juzga si suena bien. ~1 min.
"use strict";
const { spawnSync } = require("child_process"), fs = require("fs"), path = require("path"), sale = path.join(__dirname, "out/sensacion");
fs.rmSync(sale, { recursive: true, force: true });
const r = spawnSync(process.execPath, [path.join(__dirname, "../tools/tester/oido.js"), sale], { encoding: "utf8", timeout: 400000 }), M = r.status === 0 ? JSON.parse(fs.readFileSync(path.join(sale, "medidas.json"))) : null;
let mal = 0; const ve = (n, ok, d) => { console.log((ok ? "✔ " : "✘ ") + n + " " + JSON.stringify(d)); if (!ok) mal++; };
ve("sinErrores", !!M && !/ERRORES/.test(r.stdout), M ? "" : (r.stdout + r.stderr).slice(-600));
if (M) {
  const L = M.lado, G = M.golpe, P = M.pelea, suma = q => q.reduce((a, b) => a + b, 0) / q.length;
  ve("lado.seOye", L.derecha.difDerIzq > 6 && L.izquierda.difDerIzq < -6 && Math.abs(L.frente.difDerIzq) < 3 && Math.abs(L.atras.difDerIzq) < 3, L);
  ve("aviso.pasaElFondo", M.aviso.media > 8 && M.aviso.peor > 3, M.aviso);
  ve("pelea.noSatura", !P.recorta && P.tiros > 20, P);
  ve("matar.noEsHerir", suma(M.acierto.mata) - suma(M.acierto.hiere) > 4 && M.acierto.hiere[0] - M.acierto.falla[0] > 4, M.acierto);
  ve("golpe.segunElDano", G.grande.giroVista[1] > 2.5 * G.chico.giroVista[1] && G.grande.destello > 1.7 * G.chico.destello && G.grande.dB > G.chico.dB + 3, { chico: G.chico, grande: G.grande });
  ve("golpe.deDondeVino", [["frente", 0], ["derecha", 90], ["izquierda", -90]].every(([k, a]) => Math.abs(G[k].senal - a) < 25) && Math.abs(G.atras.senal) > 155, ["frente", "derecha", "atras", "izquierda"].map(k => G[k].senal));
  ve("vacia.cambiaSola", M.vacia.pistol.cambiaSola < 1, M.vacia);
}
console.log(mal ? "sensacion: " + mal + " fallas" : "sensacion OK"); process.exit(mal ? 1 : 0);
