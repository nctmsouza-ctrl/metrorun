// Metrorunners · tools/tester/jefes.js — cuánto dura la pelea con cada jefe, solo y de a dos, con cada arma. Sin navegador: corren las reglas de verdad del jefe y el daño entra por hitEnemy.
// Uso: node tools/tester/jefes.js [jefe,jefe…] [arma,arma…] [vueltas, 3 por defecto]
// No juega: los jugadores giran alrededor y no mueren. Mide solo el lado del daño, con pulso de persona: dispara PARTE del tiempo (el resto esquiva), acierta ACIERTA y busca el punto débil BUSCA de las veces que se ve.
"use strict";
const { cargarMundo } = require("../../sim/cargar-mundo"), { evaluar } = cargarMundo();
const NIVEL = +process.env.NIVEL || 5, lista = (i, d) => (process.argv[i] || d).split(","), JEFE = lista(2, "ariete,ahogado,tendido,sudario,horapunta"), ARMA = lista(3, "bombeo,cerrojo,fusil,subfusil,ballesta,revolver,pistol,machete,tubo,hacha"), V = +process.argv[4] || 3;
evaluar(`var NIVEL = ${NIVEL};
  var J = players[0], E, PARTE = 0.6, ACIERTA = 0.8, BUSCA = 0.4, _s = 7, azar = () => (_s = _s * 16807 % 2147483647) / 2147483647;
  var va = (x, z, y = 0, j = J) => Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, onGround: true });
  var limpia = n => { ZA.clear(); for (const e of enemies.slice()) removeEnemy(e); for (const c of CAMPS) { c.active = false; c.slots = []; c.calla = false; } NOISES.length = SEGURAS.length = 0; simSemilla(7 + _s % 1000); players.length = 1; J.prog.lvl = NIVEL; for (let i = 1; i < n; i++) players.push({ id: 8 + i, prog: { lvl: NIVEL, voc: "medica", xp: 0 }, st: { ...J.st }, cam: { yaw: 0 } }); };
  var JEFES = {
    ariete: () => { va(4, 57); E = arieteLlega(); E.x = 4; E.z = 48; arietePoner(E, "anda"); },
    sudario: () => { va(234, -124); E = sudarioLlega(true); E.x = 234; E.z = -133; sudPoner(E, "anda"); },
    ahogado: () => { va(208, 1); E = ahogadoLlega(); ZA.clear(); E.x = 208; E.z = -8; ahoPoner(E, "anda"); },
    tendido: () => { const p = TEN.pruebaEn; va(p.x, p.z); E = tendidoLlega(true); const a = E.ten; a.sup = 0; a.tr = null; a.ruta = []; a.calle = 1e3; a.B = { x: p.x, y: 0, z: p.z - 9 }; tenCuerpo(E); tenPoner(E, "anda"); },
    horapunta: () => { va(60, 2); E = spawnZombieAt("horapunta", 51, 2, { lvl: Math.max(5, NIVEL), forzar: true }); E.y = groundYAt(E.x, E.z); E.leash = 1e4; E.prov = 1e9; E.home = { x: E.x, z: E.z }; pesPoner(E, "anda"); }
  };
  // punto débil que se ve desde donde está j (0: ninguno)
  var DEBIL = {
    ariete: j => { const f = arieteParte(E, 1, 1, j)[0]; if (f === "visor") return 1; for (const z of [2, 3]) if (arieteParte(E, 1, z, j)[0] === "tanque") return z; return 0; },
    ahogado: j => ahogadoParte(E, 1, 1, j) === "boca" ? 1 : ahogadoParte(E, 1, 2, j) === "bomba" ? 2 : 0,
    tendido: j => { if (tendidoParte(E, 1, 2, j) === "vientre" && E.ten.acc === "derribado") return 2; if (tenCarga(E.ten) > 0.3) return 1; for (const z of [10, 11, 12]) if (tendidoParte(E, 1, z, j) === "borne") return z; return 1; },
    sudario: j => sudarioParte(E, 1, 1, j) === "fauces" ? 1 : 0,
    horapunta: () => { if (HOR_ABRE.includes(E.pes.acc)) for (let i = 0; i < 3; i++) if (E.pes.x[1] & 1 << i) return i + 1; return 0; }
  };
  var CUERPO_Z = { sudario: 2, tendido: 3 };
  var peleaJ = (k, id, n) => { azar(); limpia(n); JEFES[k](); E.prueba = true; const a = ARMAS[id], x0 = E.x, z0 = E.z, max = E.max, R = players.map(() => ({ cd: 0, q: a.cap || 1e9, tiros: 0, go: 0, si: true })), D = {}; let t = 0, ab = 0, F = [0, 0, 0], ult = max;
    for (; t < 900; t += 0.05) { pensarEnemigos(0.05); if (!enemies.includes(E)) break; const f = jefFase(E) - 1; F[f] += 0.05; let ve = 0;
      players.forEach((j, i) => { const r = R[i], st = j.st; st.agT = Math.max(0, (st.agT || 0) - 0.05); const agarra = st.agT > 0; st.hp = 1e6; st.invuln = 0; st.inmovil = false; if (!agarra) va(x0 + Math.cos(t * 0.4 + i * 2) * (a.mun ? 8 : 3), z0 + Math.sin(t * 0.4 + i * 2) * (a.mun ? 8 : 3), 0, j); if (!agarra) { const R0 = (a.mun ? 8 : 3) * 0.4; st.vx = -Math.sin(t * 0.4 + i * 2) * R0; st.vz = Math.cos(t * 0.4 + i * 2) * R0; }
        const z = DEBIL[k](j); if (z && !(k === "tendido" && z === 1 && tenCarga(E.ten) < 0.3)) ve = 1;
        if ((r.go -= 0.05) <= 0) { r.go = 1.5; r.si = azar() < PARTE; } r.cd -= 0.05; if (!r.si || agarra || r.cd > 1e-9) return;
        r.tiros++; r.cd += a.cad; if (--r.q <= 0) { r.cd += a.modo === "uno" ? a.recarga * a.cap : a.recarga; r.q = a.cap || 1e9; }
        const fi = !a.mun, zz = fi && k !== "ariete" ? 0 : azar() < BUSCA && z ? z : CUERPO_Z[k] || 0, serie = fi ? a.serie.reduce((s, q) => s + CONFIG.pelea.golpes[q].dano / CONFIG.pelea.golpes[q].cad, 0) / a.serie.length : 1; jefFi.si = fi; // con un fierro no se alcanza el punto débil (salvo al Ariete por la espalda) 
        if (azar() < ACIERTA && enemies.includes(E)) hitEnemy(E, dmgMul() * serie * (a.contraJefe || 1) * a.dano * (a.perdigones || 1) * (a.perdigones ? 0.85 : 1), 0, 1, 1, 0, j, zz); jefFi.si = false; if (fi && ["chispazo", "aturdido", "duele"].includes(E.ten?.acc || E.aho?.acc || E.sud?.acc)) R.cae = (R.cae || 0) + 1; });
      ab += ve * 0.05; if (E.hp <= max * 0.01) break; }
    return { t, tiros: R[0].tiros, ab: ab / t, F, max, hp: E.hp / max }; };`);
const f = (n, k = 13) => String(n).padStart(k), media = L => L.reduce((a, b) => a + b, 0) / L.length;
console.log("Segundos que aguanta cada jefe (tiros por persona). «ve»: parte de la pelea con el punto débil a la vista. n: jugadores\n" + f("", 14) + ARMA.map(a => f(a)).join("") + f("ve", 6));
for (const k of JEFE) for (const n of [1, 2]) {
  let ve = []; const fila = ARMA.map(id => { const L = []; for (let v = 0; v < V; v++) L.push(evaluar(`peleaJ(${JSON.stringify(k)}, ${JSON.stringify(id)}, ${n})`)); ve.push(...L.map(q => q.ab)); return f(Math.round(media(L.map(q => q.t))) + (L.some(q => q.hp > 0.02) ? "+" : "") + " (" + Math.round(media(L.map(q => q.tiros))) + ")"); });
  console.log(f(k + " n" + n, 14) + fila.join("") + f(Math.round(media(ve) * 100) + "%", 6));
}
process.exit(0);
