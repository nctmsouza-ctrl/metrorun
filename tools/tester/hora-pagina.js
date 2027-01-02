/* Metrorunners · tools/tester/hora-pagina.js — la primera hora jugada por el bot, dentro de la página: huida, vocación con Rubén, Catalina, la vuelta y la torre médica hasta vencer al Ariete.
   No salta ni pone nada a mano: camina, pelea y usa todo con teclas. En cada vuelta mira cómo va la partida y decide qué sigue, así una muerte no corta la prueba. Va después de pies.js y nav.js. Lo maneja hora.js. */
window.HORA = (() => {
  const H = { L: [], fallas: [], T: 0, etapa: '', golpes: 0, dano: 0, caidas: 0, voc: 'ingeniero', sigueA: 0 }; // sigueA: id del jugador al que acompaña; 0: hace la misión
  let hp = st.hp, caido = false, dicho = ''; const ult = []; let sube = null, mentira = null, nivel = prog.lvl;
  const P = v => [st.x, st.y, st.z].map(v => +v.toFixed(1)).join(), di = (...x) => H.L.push([Math.round(H.T), ...x].join(' ')), falla = (que, d = '') => { H.fallas.push({ que, d, T: Math.round(H.T), etapa: H.etapa, pos: P() }); di('FALLA', que, d, 'en', P()); };
  const uso = () => useCur ? String(typeof useCur.txt === 'function' ? useCur.txt() : useCur.txt) : '', A = () => AVZ.a, medica = () => RESCV.p.q.medica, carga = () => misionCarga(players[0]);
  window.cadaCuadro = () => {
    H.T += 1 / 30; const d = hp - st.hp; if (-d > 15 && prog.lvl !== nivel) sube = { T: H.T, de: hp }; else if (d > 15 && sube && H.T - sube.T < 0.4 && Math.abs(st.hp - sube.de) < 1.5) { mentira = { T: H.T, de: sube.de, a: hp }; sube = null; }
    nivel = prog.lvl;
    if (mentira) { if (st.hp > mentira.de + 8) mentira = null; else if (H.T - mentira.T > 2.5) { falla('la vida se llenó de mentira', Math.round(mentira.de) + '→' + Math.round(mentira.a)); mentira = null; } } // si vuelve a subir era el atraso de la red (aquí el reloj corre más rápido)
    if (window.AA) AA.mira();
    if (H.T > (H.ve || 0) && !enPM()) { H.ve = H.T + 30; const q = r => { const id = backpack.ranura(r), m = id && ARMAS[id].mun; return m ? id + ' ' + backpack.cargador(id) + '+' + backpack.quantity(m) : id; }; di('· va', P(), 'vida', Math.round(st.hp), 'mano', AR.id, '|', q('principal'), '|', q('secundaria'), '| mató', prog.kills, 'cerca', enemies.filter(e => e.hp > 0 && Math.hypot(e.x - st.x, e.z - st.z) < 25 && Math.abs(e.y - st.y) < 4).length); }
    while (red.med.xp.length) di('xp corregida por el servidor', red.med.xp.shift());
    if (d > 30 && H.etapa !== 'huida') di('golpe fuerte', Math.round(d), enemies.filter(e => e.hp > 0 && Math.hypot(e.x - st.x, e.z - st.z) < 16).map(e => e.variant + (e.pes ? ':' + e.pes.acc : e.ari ? ':' + e.ari.acc : '') + '@' + Math.round(Math.hypot(e.x - st.x, e.z - st.z))).join(' '));
    if (Math.abs(d) > 1) { ult.push(H.T.toFixed(1) + 's ' + Math.round(hp) + '→' + Math.round(st.hp)); if (ult.length > 6) ult.shift(); } if (d > 1) { H.golpes++; H.dano += Math.round(d); } hp = st.hp;
    if (st.inmovil && !caido) { caido = true; H.caidas++; di('CAE', P(), H.etapa, 'vida', Math.round(st.hp), 'antes', ult.join(', '), 'cerca', enemies.filter(e => e.hp > 0 && Math.hypot(e.x - st.x, e.z - st.z) < 14).map(e => e.variant).join()); } else if (!st.inmovil) caido = false;
    const r = RADIO.va ? RADIO.va.quien + ': ' + RADIO.va.texto : ''; if (r !== dicho) { dicho = r; if (r) di(r.slice(0, 90)); }
  };
  const corre0 = window.corre; window.corre = (s, c) => corre0(s, t => { if (!H.enViaje) cadaCuadro(); return c && c(t); });
  { const v = window.viaja; window.viaja = async (...a) => { H.enViaje = true; try { return await v(...a); } finally { H.enViaje = false; } }; }
  const usa = async (re, s = 1.2) => { for (let k = 0; k < 8; k++) { if (re.test(uso())) { TESTER.toque('KeyE'); await corre(s); return true; } await corre(0.25); } return false; };
  // estar peleando (más de 3 s de los 14) no cuenta como intento
  // camina la lista entera; si un punto no se alcanza en "veces" intentos, sigue con el otro, y si van tres seguidos es que se trabó
  async function ruta(L, o = {}) {
    let mal = 0; const desde = o.cerca ? L.reduce((m, q, i) => Math.hypot(q[0] - st.x, (q[1] - st.y) * 2, q[2] - st.z) < Math.hypot(L[m][0] - st.x, (L[m][1] - st.y) * 2, L[m][2] - st.z) ? i : m, 0) : 0;
    for (let i = desde; i < L.length; i++) {
      let v; for (let k = 0, peleas = 0; k < (o.veces || 5); k++) { const d0 = TESTER.disp || 0; v = await viaja(...L[i], { s: 14, r: 1.4, corre: !!o.corre, pelea: o.pelea !== false }); if (o.corta && o.corta()) return 'corta'; if (v.fin === 'ventana abierta') { falla('ventana abierta caminando', document.activeElement?.id); return 'ventana'; } if (v.fin !== 'tiempo') break; if ((TESTER.disp || 0) - d0 > 90 && ++peleas < 12) k--; }
      if (v.fin === 'caído') return 'caído'; if (v.fin === 'llegué') { mal = 0; continue; }
      di('no llega a', L[i].join(), v.fin, 'en', P()); di('  yo', JSON.stringify(st, (k, w) => typeof w === 'number' ? +w.toFixed(2) : w && typeof w === 'object' && k ? undefined : w)); di('  pies', JSON.stringify({ modo: TESTER.modo, meta: TESTER.meta, ruta: (TESTER.ruta || []).slice(0, 6), i: TESTER.i, teclas: Object.keys(keys).filter(k => keys[k]), pend: red.pend.length, corr: red.med.correcciones })); di('  cerca', enemies.filter(e => Math.hypot(e.x - st.x, e.z - st.z) < 12).map(e => e.variant + ':' + (e.pes ? e.pes.acc : e.state) + '@' + [e.x, e.y, e.z].map(q => q.toFixed(1))).join(' ')); if (++mal > 2) { falla('no llega', L[i].join()); return 'trabado'; }
    }
    return 'llegué';
  }
  // cambia el filtro cuando queda poco, si lleva uno de repuesto: quieto y con la tecla apretada, como cualquiera
  async function aire() {
    if (ciclo.aire.cartucho.seg > 45 || !ciclo.aire.repuestos.some(c => c.seg > 0) || st.inmovil) return; const c = CONFIG.aire.teclaCartucho, T = on => document.body.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c, key: 'f', bubbles: true, cancelable: true })), a0 = ciclo.aire.cartucho.seg;
    T(true); await corre(CONFIG.aire.tiempoCambio + 0.6); T(false); di('filtro', Math.round(a0), 'a', Math.round(ciclo.aire.cartucho.seg));
  }
  async function revive() { let s = 0; while (st.inmovil || st.hp <= 0) { await corre(1); if (++s > 120) { falla('no reaparece'); return false; } } await corre(1.5); di('de vuelta en', P(), escenas.current); return true; }
  // el compañero caído que vale la pena ir a levantar: cerca, en el mismo piso y con vida para llegar
  const porLevantar = (m = 45) => st.hp > hpMax() * 0.3 && !st.inmovil && !(H.noLevanta > H.T) && CIC.caidos.map(([id, k, t]) => k !== 'muerto' && t > 6 && otros.get(id)).find(o => o && !!o.s.pm === !!st.pm && Math.abs(o.pos.y - st.y) < 3 && Math.hypot(o.pos.x - st.x, o.pos.z - st.z) < m);
  async function levanta(o) {
    const v = await viaja(o.pos.x, o.pos.y, o.pos.z, { s: 9, r: 1.6, pelea: false }), E = t => document.body.dispatchEvent(new KeyboardEvent(t, { code: 'KeyE', key: 'e', bubbles: true, cancelable: true })); if (st.inmovil) return; if (!CIC.cerca) { di('no alcanza al caído', v.fin); H.noLevanta = H.T + 6; return; }
    E('keydown'); let r = 0; await corre(7, t => { r = CIC.cerca ? r : r + 1; return st.inmovil || r > 4; }); E('keyup'); const bien = !st.inmovil && !o.s.inmovil; di(bien ? 'levantó a su compañero' : 'no pudo levantarlo'); if (!bien) H.noLevanta = H.T + 4;
  }
  // el Ariete, con manos de alguien que ya juega: se mueve de lado, le apunta a la cara, y cuando avisa un golpe corre al costado
  async function ariete(e, s) {
    { const con = [backpack.ranura('principal'), backpack.ranura('secundaria')].find(id => id && backpack.quantity(ARMAS[id].mun) + backpack.cargador(id) > 0); for (let i = 0; i < 3 && con && AR.id !== con; i++) { TESTER.toque('KeyX'); await corre(0.4); } } // con balas para la principal, no pelea con otra
    const K = (c, on) => { const S = H.teclas || (H.teclas = new Set()); if (on === S.has(c)) return; on ? S.add(c) : S.delete(c); document.body.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c, key: c.replace('Key', '').toLowerCase(), bubbles: true, cancelable: true })); };
    const z = Math.random, norma = a => Math.atan2(Math.sin(a), Math.cos(a)), todas = ['KeyW', 'KeyA', 'KeyD', 'KeyS', 'Digit1', 'ShiftLeft'], V = new THREE.Vector3(); let t = 0, lado = 'KeyA', cambia = 0, ex = 0, ey = 0, erra = 0, vio = '', reac = 0, esq = false, corre2 = 0, la = 1, cura = 0, px = st.x, pz = st.z, mira = 0.8, ciego = 0, h0 = st.hp, rec = 0;
    await corre(s, () => {
      t += 1 / 30; if (st.inmovil || !(e.hp > 0) || !enemies.includes(e) || paused || porLevantar(30)) return true; const a = e.ari.acc, d = Math.hypot(e.x - st.x, e.z - st.z), hacia = Math.atan2(-(e.x - st.x), -(e.z - st.z));
      if (h0 - st.hp > 4) di('golpe', Math.round(h0 - st.hp), a, 'a', d.toFixed(1), 'otras', enemies.filter(o => o !== e && Math.hypot(o.x - st.x, o.z - st.z) < 5).map(o => o.variant).join()); h0 = st.hp;
      if (t > mira) { mira = t + 0.8; if (Math.hypot(st.x - px, st.z - pz) < 0.4) { lado = lado === 'KeyA' ? 'KeyD' : 'KeyA'; la = -la; cambia = t + 1.5; } px = st.x; pz = st.z; if (tapado(st.x, st.y + 1.5, st.z, e.x, e.y + 4, e.z)) { if (++ciego > 1) return true; } else ciego = 0; } // contra un muro, para el otro lado; si no lo ve, sale a buscarlo
      if (t > erra) { erra = t + 0.5; ex = (z() + z() - 1) * 0.03; ey = (z() + z() - 1) * 0.02; } if (t > cambia) { cambia = t + 1.5 + z() * 2; lado = z() < 0.5 ? 'KeyA' : 'KeyD'; } if (st.hp < hpMax() * 0.45 && t > cura) { cura = t + 4; TESTER.toque(prog.voc === 'medica' ? 'KeyQ' : 'KeyH'); }
      if (t > rec && (!armaCargada() || t < corre2 && armaCargada() < 4) && backpack.quantity(ARMAS[AR.id].mun) > 0) { rec = t + 2.5; TESTER.toque('KeyR'); } // recarga al quedar en cero o mientras corre
      if (t < corre2 || d < 7 && a !== 'recupera' && a !== 'tambalea') { cam.yaw += clamp(norma(hacia + la * 1.9 - cam.yaw), -0.22, 0.22); for (const k of todas) K(k, k === 'KeyW' || k === 'ShiftLeft'); return; }
      if (e.zm.K) e.zm.K.neck.localToWorld(V.set(0, 0.135, -0.19)); else V.set(e.x, e.y + 4.1, e.z); const g = norma(Math.atan2(-(V.x - camera.position.x), -(V.z - camera.position.z)) - cam.yaw + ex), w = Math.atan2(camera.position.y - V.y, Math.hypot(camera.position.x - V.x, camera.position.z - V.z)) + ey;
      cam.yaw += clamp(g, -0.16, 0.16); cam.pitch += clamp(clamp(w, -0.6, 0.9) - cam.pitch, -0.07, 0.07); const auto = !!ARMAS[AR.id]?.auto; K('Digit1', Math.abs(g) < 0.07 && (auto ? t % 1 < 0.6 : t % 0.4 < 0.1)); const lejos = ARMAS[AR.id]?.perdigones ? 10 : 16;
      K('KeyW', d > lejos); K('KeyS', d < 9); K(lado, true); K(lado === 'KeyA' ? 'KeyD' : 'KeyA', false); K('ShiftLeft', false);
      const pro = window.MANO === window.SUPREMO; if (a !== vio) { vio = a; reac = t + (pro ? 0 : 0.4 + z() * 0.35); esq = (pro || z() < 0.75) && d < 20; } if (esq && t > reac) { esq = false; corre2 = t + 0.85; la = lado === 'KeyA' ? 1 : -1; TESTER.toque(pro || z() < 0.5 ? 'Space' : 'KeyC'); }
    });
    for (const k of todas) K(k, false);
  }
  const CATA = [[72, -2.3, -52], [84, -2.3, -48], [84, 0.1, -30], [84, 0.15, -12], [60, 0.1, 0], [22, 0.1, -20], [18.8, 0, -60], [10, 0, -104], [-16.6, 0.15, -125], [-29, 0.15, -104], [-28, 4.9, -97.5], [-33, 7.1, -97.5], [-28, 9.4, -97.5], [-33, 11.1, -97.5], [-28, 12.9, -97.5], [-33, 14.6, -97.5], [-28, 16.4, -97.5], [-28, 16.4, -119], [-45, 16.4, -119], [-66, 16.4, -117.5], [-55.5, 16.4, -112], [-56.8, 16.4, -109.9], [-63.6, 19.9, -109.9], [-66, 19.9, -112], [-66, 19.9, -119.5], [-49.5, 19.9, -120.5], [-41.2, 19.9, -122.8]];
  const E = {
    async huida() {
      let m0 = -1, quieto = 0;
      for (let s = 0; s < 400; s++) {
        TESTER.modo = introCine() ? 'nada' : 'huir'; await corre(1); if (INT.p.fase !== 3 && INT.p.fase !== 2 && INT.p.fase !== 1) break; if (escenas.current !== 'superficie' || st.pm) break;
        const m = Math.round(introVa_m(st.x, st.z)); if (introCine() || m !== m0 || st.inmovil) { quieto = 0; m0 = m; } else if (++quieto > 40) { falla('la huida no avanza', 'metro ' + m); break; }
      }
      TESTER.modo = 'nada'; di('huida lista', INT.p.fase, 'golpes', H.golpes, 'daño', H.dano); await corre(3);
    },
    async vocacion() { // la llegada a PM-01: colgar las credenciales, darle a la rueda y buscar el traje en el vestidor
      const R = CONFIG.vecinosVista.rueda, V = CONFIG.vestidor, E = on => document.body.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'KeyE', key: 'e', bubbles: true, cancelable: true }));
      const busca = re => escenas.getInteractables().find(u => re.test(String(typeof u.txt === 'function' ? u.txt() : u.txt || '')));
      await corre(2);
      for (let k = 0; k < 80 && INT.p.lleg === INT_LL.cuelga; k++) {
        const u = busca(/COLGAR/); if (u) await viaja(u.x, st.y, u.z, { s: 10, r: 0.7, corre: false, pelea: false });
        if (/COLGAR/.test(uso())) { TESTER.toque('KeyE'); await corre(3.6); } else await corre(1);
      }
      if (INT.p.lleg === INT_LL.cuelga) { falla('no logra colgar las credenciales', [uso(), INT.p.cred, INT.p.habla, Math.round(INT.p.lt || 0)].join(' · ')); return 'trabado'; }
      for (let k = 0; k < 20 && INT.p.lleg === INT_LL.turno; k++) {
        const u = busca(/RUEDA/); await viaja((u && u.x) || R[0] - 0.05, st.y, (u && u.z) || R[2] + 0.55, { s: 18, r: 0.8, corre: false, pelea: false });
        if (/RUEDA/.test(uso())) { E(true); await corre(CONFIG.intro.llega.gira + 6, () => INT.p.lleg !== INT_LL.turno); E(false); } else await corre(1);
      }
      if (INT.p.lleg === INT_LL.turno) { falla('no logra darle a la rueda', uso()); return 'trabado'; }
      for (let k = 0; k < 8 && esSobreviviente(prog.voc); k++) {
        const u = busca(/VESTIDOR|TRAJE/); await viaja((u && u.x) || V.x - 0.9, st.y, (u && u.z) || V.z + V.paso * 2.5, { s: 22, r: 0.9, corre: false, pelea: false });
        if (!await usa(/VESTIDOR|TRAJE/)) { await corre(2); continue; }
        if (!OFICIO.abierto) continue; const i = document.querySelector('#oficio input[value="' + H.voc + '"]'); if (i) i.click(); await corre(0.8); document.querySelector('#oficio [type=submit]').click();
        for (let s = 0; s < 16 && esSobreviviente(prog.voc); s++) await corre(1);
      }
      if (esSobreviviente(prog.voc)) falla('no pudo elegir vocación', uso()); else di('vocación', prog.voc, AR.id);
      for (let s = 0; s < 50 && INT.p.lleg && INT.p.lleg < INT_LL.hecha; s++) await corre(1);
    },
    async repara() { // el juego avisa cuando el arma está muy gastada: pasa por el banco antes de salir
      const id = [backpack.ranura('principal'), backpack.ranura('secundaria')].find(q => q && armGasto(ARMI, q) >= TAL_.avisa); if (!id || H.taller > 4) return; const g = armGasto(ARMI, id);
      const v = await viaja(TAL_.x - 1, st.y, TAL_.z, { s: 25, r: 1.6, corre: false, pelea: false }); const abrio = await usa(/TALLER|BANCO|REPAR/i, 1); const b = abrio && [...document.querySelectorAll('button[data-f]')].find(q => !q.disabled && /Reparar|Arreglo/.test(q.textContent) && q.textContent.includes(ARMAS[id].nombre));
      if (b) { b.click(); await corre(1); } if (!$('backpack').hidden) { TESTER.toque('KeyI'); await corre(0.6); } const bien = armGasto(ARMI, id) < g; di('taller', ARMAS[id].nombre, bien ? 'reparada, gasto ' + armGasto(ARMI, id).toFixed(2) : 'sin reparar', v.fin, uso(), b ? '' : 'sin botón'); H.taller = bien ? 0 : (H.taller || 0) + 1; if (H.taller > 4) falla('no logra reparar en el taller', P());
    },
    async sale() {
      await E.repara();
      for (let k = 0; k < 5 && enPM(); k++) { await viaja(59.6, st.y, -76.6, { s: 25, r: 1, corre: false }); await usa(/Salir|SALIR|SUBIR/, 4); }
      if (enPM()) falla('no pudo salir de PM-01', uso()); else di('afuera', P(), 'hora', CICLO.reloj ? CICLO.reloj() : '');
    },
    async catalina() {
      const r = await ruta(CATA, { cerca: true }); if (r !== 'llegué') return r;
      for (let k = 0; k < 6 && !medica().f; k++) { await viaja(-40.6, 19.9, -122.8, { s: 5, r: 0.5, corre: false }); await usa(/HABLAR/); }
      if (!medica().f) { falla('no pudo hablar con Catalina', uso()); return 'trabado'; } di('oleada de Catalina');
    },
    async oleada() {
      for (const t0 = H.T; H.T - t0 < 200 && medica().f === RESC_FASE.ola;) { const v = await viaja(-41, 19.9, -122.2, { s: 6, r: -1, lejos: 20, corre: false }); if (v.fin === 'caído') return; }
      if (medica().f === RESC_FASE.ola) falla('la oleada de Catalina no termina', medica().ola?.length ?? ''); else di('oleada ganada, vida', Math.round(st.hp));
    },
    async adios() { // qué hacer con el paciente, y que ella nos siga
      const F = RESC_FASE; for (let k = 0; k < 12 && medica().f !== F.sigue && medica().f !== F.casa; k++) { if (!medica().trato) { await viaja(-40.8, 19.9, -122.8, { s: 6, r: 0.6, corre: false }); if (/DEJARLO/i.test(uso())) TESTER.toque('KeyQ'); if (k === 0) di('adiós:', uso()); } await corre(3); if (st.inmovil) return; }
      if (medica().f === F.adios) { falla('Catalina no termina de despedirse', uso()); return 'trabado'; } di('trato', medica().trato);
    },
    async llama() { const q = medica(); const v = await viaja(q.x, q.y, q.z, { s: 14, r: 2, corre: false }); if (/QUE TE SIGA/.test(uso())) { TESTER.toque('KeyE'); await corre(1); di('Catalina nos sigue'); } H.pide = v.fin === 'llegué' ? 0 : (H.pide || 0) + 1; if (H.pide > 8) { falla('no logra llegar a Catalina', P(q)); H.pide = 0; return 'trabado'; } },
    async vuelta() {
      const r = await ruta([...CATA].reverse(), { cerca: true, veces: 6, corta: () => medica().f === RESC_FASE.casa }); if (r !== 'llegué') return r;
      for (let k = 0; k < 40 && medica().f === RESC_FASE.sigue; k++) { const q = medica(); if (k > 6 && Math.hypot(q.x - st.x, q.z - st.z) > 25) { di('Catalina quedó atrás, a', Math.round(Math.hypot(q.x - st.x, q.z - st.z)), 'm'); await viaja(q.x, q.y, q.z, { s: 14, r: 3, corre: false }); return; } await viaja(CIERRE.boca.x, CIERRE.boca.y ?? -6.8, CIERRE.boca.z, { s: 3, r: 0.8, corre: false }); }
      if (medica().f === RESC_FASE.casa) di('Catalina llegó'); return E.entra();
    },
    async entra() {
      if (!enPM() && (Math.hypot(st.x - CIERRE.boca.x, st.z - CIERRE.boca.z) > 30 || st.y > -5)) { const r = await ruta(st.x < 10 && st.z > -10 ? [[2, 0.2, 16], [30, 0.2, 14], [60, 0.1, 0], [84, 0.15, -12], [84, 0.1, -30], [84, -2.3, -48], [72, -2.3, -52]] : [...CATA].reverse(), { cerca: true, veces: 6 }); if (r !== 'llegué') return r; }
      for (let k = 0; k < 6 && !enPM(); k++) { const v = await viaja(CIERRE.boca.x, CIERRE.boca.y ?? -6.8, CIERRE.boca.z, { s: 25, r: 1, corre: false }); di('al portón', v.fin, P(), uso()); await usa(/ENTRAR/, 4); }
      if (!enPM()) falla('no pudo entrar a PM-01', uso()); else { di('en PM-01'); await corre(12); }
    },
    async minijuego() {
      await corre(0.3); for (let k = 0; MJ.g && k < 900; k++) {
        const g = MJ.g, i = g.tipo === 'letras' ? g.sec[g.n] : g.tipo === 'cables' ? g.bornes.indexOf(g.n) : mjEnMarca(g) ? 0 : -1;
        if (i >= 0) { TESTER.toque(MJ_TECLAS[g.tipo][i], 60); await corre(g.tipo === 'diales' ? 0.2 : 0.4); } else await corre(0.04); if (st.inmovil) return;
      } await corre(0.4);
    },
    async va(x, y, z, r = 1, n = 6) { // en la torre: por la escala del mall
      const via = st.y < 4 && y > 5 ? [[-25.9, 5.4, 63.7], [-22.6, 5.4, 62.2], [-21.9, 5.4, 60.4]] : st.y > 5 && y < 4 ? [[-21.9, 5.4, 60.4], [-22.6, 5.4, 62.2], [-26, 5.4, 62.4], [-25.9, 5.4, 63.7]] : [];
      for (const q of via) if ((await viaja(...q, { s: 40, r: 0.6, pelea: !carga() })).fin === 'caído') return 'caído';
      let v; for (let k = 0; k < n; k++) { v = await viaja(x, y, z, { s: 12, r, pelea: !carga() }); if (v.fin === 'llegué' || v.fin === 'caído') break; } return v.fin;
    },
    async torre() { // un paso de la torre por vuelta: lo que falte
      await aire(); const B = ciclo.bolsa; if (B && H.bolsa !== B && Math.hypot(B.x - st.x, B.z - st.z) < 70) { H.bolsa = B; const v = await viaja(B.x, B.y, B.z, { s: 40, r: 1.4, pelea: false }), y = (v.fin === 'llegué' || /MOCHILA/.test(uso())) && await usa(/MOCHILA/); di('mochila', y ? 'recuperada' : 'no ' + v.fin + ' ' + uso(), AR.id); return; } // va por lo que se le cayó
      const C = AVZ.C, a = A(), T = C.tablero; if (Math.hypot(st.x - C.x, st.z - C.z) > 60) { const r = await ruta([[72, -2.3, -52], [84, -2.3, -48], [84, 0.1, -30], [84, 0.15, -12], [60, 0.1, 0], [30, 0.2, 14], [2, 0.2, 16]], { cerca: true }); if (r !== 'llegué') return r; }
      const mj = async re => { if (!await usa(re, 0.3)) return false; await E.minijuego(); return true; }, a0 = JSON.stringify([a.hechos, a.leida, carga(), a.accesos.map(c => c.vida > 0), a.arranque > 0, a.jefe ? 1 : 0, a.fase, a.vencido, a.botiquin]); let q, que = '';
      if (carga()) { que = 'instalar batería'; await E.va(T.x, 0.17, T.z - 1, 1.2, 8); await mj(/INSTALAR/); }
      else if (!a.leida && !H.bit) { que = 'bitácora'; H.bit = 1; await E.va(C.bitacora.x - 1.2, 0.17, C.bitacora.z, 1.2); await usa(/BIT/); }
      else if (a.fase === 1 && a.jefe) { que = 'Ariete'; const e = arieteVivo(); if (!e) { await viaja(T.x, 0.17, T.z - 1.5, { s: 4, r: -1, corre: false }); return; }
        const d = Math.hypot(e.x - st.x, e.z - st.z); if (d > 26 || tapado(st.x, st.y + 1.5, st.z, e.x, e.y + 4, e.z)) await viaja(e.x, 0.17, e.z, { s: 3, r: 12 }); else await ariete(e, 15); const v = Math.round(e.hp / e.max * 100); if (Math.abs(v - (H.jefe ?? 101)) >= 5) { H.jefe = v; di('Ariete al', v, '%, vida', Math.round(st.hp), AR.id, armaCargada(), 'balas', backpack.quantity(ARMAS[AR.id].mun)); } return; }
      else if ((q = C.baterias.find(b => avzBateria(a, b)))) { que = 'batería ' + q.id; const p = avzBateria(a, q); await E.va(p.x, p.y, p.z, 1.3, 8); await usa(/LEVANTAR/, 0.4); }
      else if (!a.botiquin && (H.bot || 0) < 2) { que = 'botiquín'; H.bot = (H.bot || 0) + 1; await E.va(C.botiquin.x, 0.17, C.botiquin.z, 1.2, 6); await usa(/BOTIQU/); }
      else if ((q = C.fusibles.find(f => !a.hechos[f.id]))) { que = 'fusible ' + q.id; await E.va(q.x, C.techo, q.z, 1.3, 8); await mj(/FUSIBLE/); }
      else if (!(a.arranque > 0) && !avzRotos(a) || a.fase === 2 && !a.vencido) { que = 'palanca'; await E.va(T.x, 0.17, T.z - 1, 1.2, 8); await mj(/PALANCA|ARIETE|E /); }
      else if ((q = a.accesos.find(c => c.vida <= 0)) && !(H.vano > 4)) { que = 'acceso ' + q.q.id; await E.va(q.q.x - 1.8, 0.17, q.q.z + (q.q.id === 'sur' ? 1.8 : 0), 1.2, 6); const v0 = q.vida; if (!await mj(/CORTINA|ACCESO|BAJAR|TRABAR/)) H.vano = (H.vano || 0) + 1; else { H.vano = 0; if (!(q.vida > v0)) await viaja(q.q.x - 2.6, 0.17, q.q.z + (q.q.id === 'sur' ? 2.6 : 0), { s: 4, r: -1, corre: false }); } } // «hay alguien en la entrada»: se aparta y pelea antes de insistir
      else { que = 'defender'; H.vano = 0; await viaja(T.x, 0.17, T.z - 1.5, { s: 8, r: -1, corre: false }); }
      const a1 = JSON.stringify([a.hechos, a.leida, carga(), a.accesos.map(c => c.vida > 0), a.arranque > 0, a.jefe ? 1 : 0, a.fase, a.vencido, a.botiquin]);
      if (que !== H.antes || a1 !== a0) { di(que, a1 !== a0 ? 'hecho' : 'sin cambio', 'vida', Math.round(st.hp), uso()); H.igual = 0; H.torreIgual = a1 === a0 ? (H.torreIgual || 0) + 1 : 0; } else if (++H.igual > 6) { falla('torre: no logra ' + que, uso()); H.igual = 0; return 'trabado'; } if ((H.torreIgual || 0) > 10) { falla('torre: el paso no avanza', que + ' · ' + uso()); H.torreIgual = 0; return 'trabado'; } H.antes = que;
    },
    async voto() { const T = AVZ.C.tablero; if (A().votos?.has?.(0) || A().votos?.has?.(players[0].id)) { H.espera = H.espera || H.T; if (H.T - H.espera > 110) { falla('votó y la luz no se decide', H.T); H.espera = H.T; } return void await viaja(st.x, st.y, st.z, { s: 3, r: -1, corre: false }); } // espera al otro, como dice el tablero
      const f = await E.va(T.x, 0.17, T.z - 1, 1.2, 8); if (Math.hypot(T.x - st.x, T.z - st.z) > 2.4) { di('camino al voto', f, P(), enemies.filter(e => e.hp > 0 && Math.hypot(e.x - st.x, e.z - st.z) < 20).length); return; } await usa(/LUZ/, 2); if (!A().luz) { H.votos = (H.votos || 0) + 1; if (H.votos > 5) { falla('no pudo votar la luz', uso()); H.votos = 0; } } else di('luz', A().luz); },
    async sigue() { // acompaña: va donde esté el otro y pelea
      const o = otros.get(H.sigueA) || [...otros.values()][0]; if (!o) { await corre(2); return; } const pm = !!o.s.pm;
      if (pm && !enPM() && Math.hypot(CIERRE.boca.x - st.x, CIERRE.boca.z - st.z) > 60) { await aire(); return void await viaja(st.x, st.y, st.z, { s: 3, r: -1, corre: false }); } // el otro cayó y vuelve desde PM-01: lo espera donde está
      if (pm !== !!enPM()) return enPM() ? E.sale() : E.entra(); const X = A().accesos?.find(c => c.vida <= 0 && Math.hypot(c.q.x - st.x, c.q.z - st.z) < 4.5 && Math.abs(st.y) < 3); if (X) return void await viaja(AVZ.C.tablero.x, 0.17, AVZ.C.tablero.z - 2, { s: 2, r: 2, corre: false }); // no se queda parado en la entrada que el otro quiere cerrar
      if (Math.hypot(o.pos.x - st.x, (o.pos.y - st.y) * 2, o.pos.z - st.z) < 4) return void await viaja(st.x, st.y, st.z, { s: 1.5, r: -1, corre: false });
      await aire(); const e = arieteVivo(), T = AVZ.C.tablero; if (e && Math.hypot(e.x - st.x, e.z - st.z) < 26 && !tapado(st.x, st.y + 1.5, st.z, e.x, e.y + 4, e.z)) return void await ariete(e, 10); // con el jefe encima, los dos pelean
      if (Math.hypot(o.pos.x - T.x, o.pos.z - T.z) < 60 && Math.abs(o.pos.y - st.y) > 2.5) return void await E.va(o.pos.x, o.pos.y, o.pos.z, 2.5, 3); // en la torre, a otro piso en ascensor
      if (o.pos.y > 4 && o.pos.z < -80 && st.y < 4 && Math.hypot(o.pos.x - st.x, o.pos.z - st.z) > 30) return void await ruta(CATA, { cerca: true, corta: () => Math.hypot(o.pos.x - st.x, (o.pos.y - st.y) * 2, o.pos.z - st.z) < 8 }); // va donde Catalina, por el camino de siempre
      const v = await viaja(o.pos.x, o.pos.y, o.pos.z, { s: 4, r: 2.5 }); if (v.fin === 'trabado') { if (++H.lejos > 8) { falla('no logra seguir a su compañero', P()); H.lejos = 0; } } else H.lejos = 0;
    }
  };
  H.lejos = 0;
  // la etapa que toca según cómo va la partida
  const toca = () => INT.p.fase && INT.p.fase < 4 ? 'huida' : esSobreviviente(prog.voc) ? 'vocacion' : H.sigueA && A().vencido && A().fase === 2 && !A().luz && !enPM() ? 'voto' : H.sigueA ? 'sigue' : A().luz ? 'fin' : A().vencido && A().fase === 2 ? 'voto'
    : ciclo.alijo.gente.includes('medica') ? enPM() ? 'sale' : 'torre' : enPM() ? 'sale' : !medica().f ? 'catalina' : medica().f === RESC_FASE.ola ? 'oleada' : medica().f === RESC_FASE.adios ? 'adios' : medica().f === RESC_FASE.sigue ? medica().de === red.id ? 'vuelta' : 'llama' : 'entra';
  let trabas = 0;
  // juega "s" segundos de juego y devuelve cómo va; se llama hasta que etapa sea "fin"
  H.juega = async s => {
    const t = H.T + s; while (H.T < t && H.etapa !== 'fin' && trabas < 4) {
      if (st.inmovil || st.hp <= 0) { if (!await revive()) trabas = 9; continue; }
      const c = porLevantar(); if (c && !carga()) { await levanta(c); continue; }
      const e = toca(), T0 = H.T; if (e !== H.etapa) { di('== ' + e, 'nivel', prog.lvl, 'vida', Math.round(st.hp)); H.etapa = e; trabas = 0; } if (e === 'fin') break;
      let r; try { r = await E[e](); } catch (x) { falla('error en el guion', x.message + ' ' + (x.stack || '').split('\n')[1]); trabas++; } if (r === 'trabado') trabas++; if (H.T - T0 < 0.05) await corre(0.5);
      for (const a of TESTER.avisos.splice(0)) if (a.que !== 'jugador trabado') falla('aviso: ' + a.que, JSON.stringify(a));
    }
    return { etapa: H.etapa, T: Math.round(H.T), nivel: prog.lvl, golpes: H.golpes, dano: H.dano, caidas: H.caidas, trabado: trabas >= 4, fallas: H.fallas, L: H.L.splice(0) };
  };
  H.toca = toca; return H;
})();
