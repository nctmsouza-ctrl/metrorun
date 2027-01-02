/* Metrorunners · tools/tester/misiones-pagina.js — el bot supremo: se sabe de memoria el orden de cada misión y va directo a lo que toca.
   Camina, pelea y usa con teclas. No pone la misión a mano. Lo maneja misiones.js, después de pies.js y nav.js. */
window.MIS = (() => {
  const H = { L: [], fallas: [], T: 0, etapa: '', golpes: 0, caidas: 0, que: '' };
  let hp = 0, caido = false;
  const P = () => [st.x, st.y, st.z].map(v => +v.toFixed(1)).join();
  const di = (...x) => { const s = [Math.round(H.T), ...x].join(' '); H.L.push(s); console.log('MIS', s); };
  const falla = (que, d = '') => { H.fallas.push({ que, d, T: Math.round(H.T), etapa: H.etapa, pos: P() }); di('FALLA', que, d, 'en', P()); };
  const uso = () => useCur ? String(typeof useCur.txt === 'function' ? useCur.txt() : useCur.txt || '') : '';
  const tecla = (c, on) => document.body.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c, key: c.replace(/^Key|^Digit/, '').toLowerCase(), bubbles: true, cancelable: true }));
  window.cadaCuadro = () => {
    H.T += 1 / 30; const d = hp - st.hp; if (d > 1) H.golpes++;
    if (st.inmovil && !caido) { caido = true; H.caidas++; di('CAE', P(), H.etapa); } else if (!st.inmovil) caido = false;
    hp = st.hp;
    if (window.AA) AA.mira();
  };
  const corre0 = window.corre; window.corre = (s, c) => corre0(s, t => { if (!H.enViaje) cadaCuadro(); return c && c(t); });
  { const v = window.viaja; window.viaja = async (...a) => { H.enViaje = true; try { return await v(...a); } finally { H.enViaje = false; } }; }
  const busca = re => (escenas.getInteractables?.() || []).concat(typeof USE !== 'undefined' ? USE : []).find(u => { try { if (u.si && !u.si()) return false; } catch (e) { return false; } return re.test(String(typeof u.txt === 'function' ? u.txt() : u.txt || '')); });
  async function anda(x, y, z, o = {}) {
    for (let k = 0; k < (o.veces || 8); k++) {
      if (st.inmovil || st.hp <= 0) return 'caído';
      const d = Math.hypot(x - st.x, z - st.z); if (d < (o.r || 1.3) && Math.abs(st.y - y) < 1.8) return 'llegué';
      const t = d > 36 ? 36 / d : 1, v = await viaja(st.x + (x - st.x) * t, t < 1 ? st.y + (y - st.y) * t : y, st.z + (z - st.z) * t, { s: o.s || 10, r: o.r || 1.3, corre: o.corre !== false, pelea: o.pelea !== false, lejos: o.lejos || 16, ignora: o.ignora });
      if (v.fin === 'caído' || v.fin === 'ventana abierta') return v.fin;
      if (v.fin === 'llegué' && t === 1) return 'llegué';
    }
    di('no llega', [x, y, z].map(v => +v.toFixed(1)).join(), 'desde', P()); return 'tiempo';
  }
  async function recto(x, y, z, o = {}) { // en la cámara el pasillo está libre: camina derecho, sin buscar camino por todo Maipú
    const r = o.r || 1.15; let quieto = 0, ant = [st.x, st.z];
    await corre(o.s || 9, () => {
      if (st.inmovil || st.hp <= 0) return true;
      const d = Math.hypot(x - st.x, z - st.z); if (d < r && Math.abs(st.y - y) < 1.7) return true;
      let a = Math.atan2(-(x - st.x), -(z - st.z)) - cam.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); cam.yaw += clamp(a, -0.28, 0.28);
      tecla('KeyW', Math.abs(a) < 0.7); tecla('ShiftLeft', false);
      const mov = Math.hypot(st.x - ant[0], st.z - ant[1]); ant = [st.x, st.z]; quieto = mov < 0.02 ? quieto + 1 : 0; if (quieto === 10 || quieto === 22 || quieto === 36) TESTER.toque('Space', 140); if (quieto > 70) return true;
    });
    tecla('KeyW', false); tecla('ShiftLeft', false); tecla('Space', false);
    return Math.hypot(x - st.x, z - st.z) < r + 0.4 ? 'llegué' : 'tiempo';
  }
  const pozo = (u, v, y, o) => recto(esqX(u), y, esqZ(v), { r: 1.15, ...o });
  async function fondo(lado, u, v) { // al piso de una piscina seca: pasillo del costado, escalera del sur y recién ahí el fondo
    const c = lado ? 42.6 : 1.3; await pasillo(c, 2.2, EQ_.pasillo); await pozo(c, 22.4, EQ_.pasillo, { s: 12 }); await pozo(lado ? 34 : 10, 22.6, EQ_.fondo, { s: 10 }); await pozo(u, v, EQ_.fondo, { s: 8 });
  }
  async function pasillo(u, v, y, o) { // siempre por el pasillo norte y la sala del medio: en línea recta se cae a una piscina
    if (st.y < -1.2) { const ua = clamp(st.x - EQ_.hoyo.x0, 1.2, 42.5); await pozo(ua, 2.2, EQ_.pasillo, { s: 7 }); await pozo(clamp(u, 1.2, 42.5), 2.2, EQ_.pasillo, { s: 8 }); }
    if (v > 4.2 && (u < 18 || u > 26)) await pozo(u < 22 ? 19.2 : 24.8, 2.2, EQ_.pasillo, { s: 6 });
    if (v > 8.4) {
      const c = u < 22 ? 19.2 : 24.8; await pozo(c, 8.7, EQ_.pasillo, { s: 8 }); di('antes del caño', P());
      cam.yaw = Math.PI; tecla('KeyW', true); tecla('Space', true); await corre(0.55); tecla('Space', false); await corre(0.45); tecla('KeyW', false); di('pasó el caño', P()); await pozo(c, 11.4, EQ_.pasillo, { s: 5 });
      if (v > 16.2) { await pozo(c, 16.6, EQ_.pasillo, { s: 6 }); cam.yaw = Math.PI; tecla('KeyW', true); tecla('Space', true); await corre(0.55); tecla('Space', false); await corre(0.45); tecla('KeyW', false); await pozo(c, Math.min(v, 21), EQ_.pasillo, { s: 6 }); }
      else await pozo(c, Math.min(v, 15.5), EQ_.pasillo, { s: 5 });
    }
    return pozo(u, v, y, o);
  }
  async function seco() { // si cae al agua, la corriente lo deja en la escalera: sube al pasillo antes de seguir
    if (typeof enPozo !== 'function' || !enPozo(st.x, st.z) || st.y > EQ_.pasillo - 0.2) return;
    if (st.onGround && st.y < EQ_.fondo + 1.4) return;
    const u = st.x - EQ_.hoyo.x0, lad = u < 22 ? 14 : 30; di('sale del agua', P());
    await pozo(lad, 5.2, Math.max(st.y, EQ_.fondo + 0.4), { s: 8 }); await pozo(lad, 3.2, EQ_.pasillo, { s: 8 });
  }
  async function bajaPozo() { // de la calle a la cámara: el paso de tablones y la escalera, no el borde
    if (typeof enPozo === 'function' && !enPozo(st.x, st.z, 8) && EV.e.fase < 3) { di('vuelve a la cámara', P()); await anda(esqX(10.2), 0.2, esqZ(-3.2), { s: 12, r: 2.2, veces: 14 }); }
    if (st.y < -1.2) return;
    di('baja a la cámara', P());
    const late = setInterval(() => di('sigue bajando', P()), 4000);
    await recto(esqX(10.2), 0.2, esqZ(-1.1), { r: 0.7, s: 6 });
    await recto(esqX(10.2), 0.15, esqZ(1.2), { r: 0.7, s: 5 });
    await recto(esqX(17.2), EQ_.pasillo, esqZ(1.3), { r: 0.9, s: 8 });
    clearInterval(late); di('abajo', P());
  }
  async function usa(re, s = 0.8) { for (let k = 0; k < 10; k++) { if (re.test(uso())) { tecla('KeyE', true); await corre(0.12); tecla('KeyE', false); if (window.MJ && MJ.g) await minijuego(); else await corre(s); di('usa', uso(), window.MJ && MJ.g ? MJ.g.tipo : 'sin juego', paused ? 'pausa' : ''); return true; } await corre(0.2); } return false; }
  async function minijuego() { // la tecla sale en el mismo cuadro en que la marca está debajo: si espera, el dial se pasa
    await corre(0.15); let espera = 0, toques = 0, ultimo = '';
    await corre(40, () => {
      if (!MJ.g || st.inmovil) return true;
      if (espera > 0) { espera--; return false; }
      const g = MJ.g, i = g.tipo === 'letras' ? g.sec[g.n] : g.tipo === 'cables' ? g.bornes.indexOf(g.n) : mjEnMarca(g) ? 0 : -1;
      if (i >= 0) { const c = MJ_TECLAS[g.tipo][i]; tecla(c, true); tecla(c, false); toques++; ultimo = (MJ.g ? MJ.g.n : 'x') + '/' + g.fallas + '/' + (MJ.marca || ''); espera = g.tipo === 'diales' ? 10 : 12; }
      return false;
    });
    di('juego', toques, ultimo, EV.e.fase); await corre(0.3);
  }
  async function sostiene(re, listo, max = 28) {
    for (let k = 0; k < 8 && !re.test(uso()); k++) await corre(0.2);
    if (!re.test(uso())) return false;
    tecla('KeyE', true); await corre(max, () => listo() || st.inmovil || !re.test(uso()) && listo()); tecla('KeyE', false); await corre(0.25); return listo();
  }
  async function pelea(e, s, o = {}) {
    if (!e || !(e.hp > 0)) return;
    const t0 = H.T; while (H.T - t0 < s && e.hp > 0 && enemies.includes(e) && !st.inmovil) {
      if (o.cuando && !o.cuando(e)) { await corre(0.2); continue; }
      const d = Math.hypot(e.x - st.x, e.z - st.z);
      if (d > 22 || typeof tapado === 'function' && tapado(st.x, st.y + 1.5, st.z, e.x, e.y + 1.4, e.z)) await anda(e.x, e.y, e.z, { s: 4, r: 10, pelea: true });
      else await viaja(st.x, st.y, st.z, { s: 2.2, r: -1, corre: false, lejos: 28 });
    }
  }
  async function revive() { let s = 0; while (st.inmovil || st.hp <= 0) { await corre(1); if (++s > 90) { falla('no reaparece'); return false; } } await corre(1); return true; }
  async function aire() {
    if (!ciclo.aire?.cartucho || ciclo.aire.cartucho.seg > 40 || !ciclo.aire.repuestos?.some(c => c.seg > 0) || st.inmovil) return;
    const c = CONFIG.aire.teclaCartucho; tecla(c, true); await corre(CONFIG.aire.tiempoCambio + 0.5); tecla(c, false);
  }
  const jefe = () => enemies.filter(e => e.hp > 0 && !e.friendly && (e.ari || e.aho || e.ten || e.sud || e.jx === 'horapunta' || e.jx === 'zancuda' || e.jx === 'porton' || e.bes)).sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z))[0];
  const cerca = (x, z, r = 2.2) => Math.hypot(x - st.x, z - st.z) < r;

  async function agua() {
    const e = EV.e, U = EV_P; await aire(); await bajaPozo(); await seco();
    if (e.fase === 3) { H.etapa = 'fin'; return; }
    if (e.fase === 4) {
      H.etapa = 'desagüe ' + e.paso;
      if (e.paso === 1) { await anda(U.gancho.x, U.gancho.y, U.gancho.z, { r: 1.2, pelea: false }); await sostiene(/ENGANCHAR/, () => EV.e.paso !== 1, 8); return; }
      if (e.paso === 3 && e.cal < 0.45) { await anda(U.valvulaB.x, U.valvulaB.y, U.valvulaB.z, { r: 1.2, pelea: false }); await sostiene(/VOLANTE|CORRIENTE/, () => EV.e.cal >= 0.45 || EV.e.fase === 3, 8); return; }
      await anda(U.botonera.x, U.botonera.y, U.botonera.z, { r: 1.2, pelea: false }); await sostiene(/GRÚA|TAPA|SUELTE|BOTONERA|MANTENER/, () => EV.e.fase === 3 || EV.e.paso === 1 || EV.e.paso === 3 && EV.e.cal < 0.4, 22); return;
    }
    if (e.fase === 2) { H.etapa = 'Ahogado'; const z = enemies.find(q => q.aho && q.hp > 0); if (z) await pelea(z, 8, { cuando: q => typeof ahcExpuesto !== 'function' || ahcExpuesto(q.aho) || q.aho.acc === 'varado' }); else await corre(1); return; }
    if (e.fase === 1) { H.etapa = 'palanca'; await pasillo(24.8, 13, EQ_.pasillo); await corre(10, () => EV.e.balsa[1] > EQ_.pasillo - 0.35); await pozo(26.7, 13, EV.e.balsa[1], { r: 0.55, s: 5 }); await pozo(33.2, 13, EV.e.balsa[1], { r: 0.55, s: 5 }); await pozo(35.6, 13, EQ_.pasillo + 0.55, { r: 0.7, s: 5 }); await usa(/PALANCA/, 1.2); if (window.MJ && MJ.g) await minijuego(); return; }
    if (!e.leida) { H.etapa = 'bitácora'; await pasillo(36.4, 3, EQ_.pasillo); await usa(/BITÁCORA|BITACORA/, 1); return; }
    if (!e.sello) {
      H.etapa = 'sello';
      if (!(e.nivel >= 2)) { await pasillo(19.4, 6, EQ_.pasillo); di('compuerta', EV.e.nivel, uso(), P()); await usa(/GIRAR/, 0.4); await corre(8, () => EV.e.nivel >= 2); return; }
      await pasillo(19.2, 13, EQ_.pasillo); await corre(10, () => EV.e.balsa[0] > EQ_.pasillo - 0.35); di('balsa', P(), uso()); await pozo(17.3, 13, EV.e.balsa[0], { r: 0.55, s: 5 }); await pozo(11.1, 13, EV.e.balsa[0], { r: 0.55, s: 5 }); await pozo(8.6, 13, EQ_.pasillo + 0.55, { r: 0.7, s: 5 }); di('sello', P(), uso()); await usa(/SELLO/, 0.8); return;
    }
    if (estanqueRodete(e)) {
      H.etapa = 'rodete';
      if (!estanqueVacia(e, 1)) { await pasillo(24.6, 21, EQ_.pasillo); await usa(/GIRAR/, 0.4); await corre(10, () => estanqueVacia(EV.e, 1)); return; }
      await fondo(1, 30, 8); await usa(/RODETE/, 1.2); return;
    }
    if (!e.fase) {
      H.etapa = 'bomba';
      if (!estanqueVacia(e, 0)) { await pasillo(24.6, 21, EQ_.pasillo); await usa(/GIRAR/, 0.4); await corre(10, () => estanqueVacia(EV.e, 0) || EV.e.nivel === 0); return; }
      await fondo(0, 5.4, 8); if (!EV.e.lleva.has(players[0].id)) { di('sin rodete, vuelve por él'); await fondo(1, 30, 8); await usa(/RODETE/, 1); return; } await usa(/ARMAR/, 0.2); if (window.MJ && MJ.g) await minijuego(); di('tras armar', EV.e.fase, ($('toast') && !$('toast').hidden ? $('toast').innerText : '').slice(0, 70), useCur ? String(useCur.txt) : ''); return;
    }
  }

  async function linea() {
    const p = LIN.p, F = LIN_F, I = LIN_.interruptor, E = LIN_.escala; await aire();
    if (p.fase === F.hecha) { H.etapa = 'fin'; return; }
    if (p.fase === F.espera) { H.etapa = 'Nacho'; await anda(I.x, I.y, I.z, { r: 1.3 }); await usa(/NACHO/, 1); return; }
    if (p.fase === F.une) {
      const q = LIN_.empalmes[p.n]; H.etapa = 'empalme ' + p.n;
      if (st.y < 6) { await anda(E.x + 0.9, 0.2, E.z, { r: 1.1 }); await usa(/SUBIR/, 1.2); return; }
      if (!p.cortada) { await corre(0.6); return; }
      await anda(q.x, q.y, q.z, { r: 1.1 }); await sostiene(/UNIR/, () => LIN.p.n > p.n || LIN.p.fase !== F.une, 16); return;
    }
    if (p.fase === F.pelea) { H.etapa = 'Tendido'; const e = linTen(); if (e) await pelea(e, 8); else await corre(1); return; }
    if (p.fase === F.cuelga) {
      const k = [1, 0, 2].find(i => p.pu[i] < 1); H.etapa = 'punta ' + k;
      if (k == null) { await corre(1); return; }
      if (!p.cortada) { await corre(0.5); return; }
      const q = LIN_.puntas[k]; await anda(q.x, q.y, q.z, { r: 1 }); await sostiene(/SACARLE|EMPALMAR|MANTENER/, () => LIN.p.pu[k] >= 1 || LIN.p.fase !== F.cuelga, 14); return;
    }
    if (p.fase === F.decide) {
      if (!p.oida) { H.etapa = 'radio'; await anda(LIN_.radio.x, LIN_.radio.y, LIN_.radio.z, { r: 1.2 }); await usa(/RADIO/, 1); return; }
      H.etapa = 'corriente'; if (st.y > 6) { await anda(E.xTecho, E.techo, E.zTecho, { r: 1.1 }); await usa(/BAJAR/, 1.2); return; }
      await anda(I.x, I.y, I.z, { r: 1.2 }); await usa(/CORRIENTE|DAR LA/, 1.5); return;
    }
    if (p.fase === F.luz) { H.etapa = 'luz'; await corre(2); }
  }

  async function elisa() {
    const p = FIL.p, F = FIL_F, S = FIL_P; await aire();
    if (p.fase === F.hecha) { H.etapa = 'fin'; return; }
    if (p.fase === F.vuelve) { H.etapa = 'Rubén'; if (!enPM()) { await anda(CIERRE.boca.x, CIERRE.boca.y ?? -6.8, CIERRE.boca.z, { r: 1.2 }); await usa(/ENTRAR/, 3); return; } const R = CONFIG.ruben; await anda(R.x, R.y, R.z + 1.6, { r: 1.3, pelea: false }); await usa(/RUBÉN|RUBEN/, 1); return; }
    if (p.fase === F.decide) { H.etapa = 'voto'; const e = p.el; if (e) await anda(e.x, e.y, e.z, { r: 1.4, corre: false, pelea: false }); await usa(/DEJARLA/, 1); return; }
    if (p.fase === F.abajo || filDentro(st)) {
      H.etapa = 'Elisa'; const e = p.el; if (!e) { await corre(1); return; }
      const mal = p.malos.find(m => m.hp > 0 && Math.hypot(m.x - st.x, m.z - st.z) < 8); if (mal) { await pelea(mal, 4); return; }
      const d = Math.hypot(e.x - st.x, e.z - st.z), meta = Math.max(FIL_.calma.toca + 0.15, FIL_.calma.r - 0.4 - p.calma * (FIL_.calma.r - FIL_.calma.toca));
      tecla('KeyZ', true); await anda(e.x + (st.x - e.x) / (d || 1) * meta, e.y, e.z + (st.z - e.z) / (d || 1) * meta, { r: 0.45, corre: false, pelea: false }); tecla('KeyZ', false); await corre(0.4); return;
    }
    if (p.pl === S.porton) { const i = [0, 1, 2].find(n => !(p.pis & 1 << n)); H.etapa = 'bengala ' + i; const q = FPZ.porton.beng[i]; await anda(q[0], groundYAt(q[0], q[1], 0.6), q[1], { r: 1 }); await usa(/PISAR/, 0.6); return; }
    if (p.pl === S.rastro) { H.etapa = 'plaza'; await anda(FPZ.despierta.x, groundYAt(FPZ.despierta.x, FPZ.despierta.z, 0.6), FPZ.despierta.z, { r: 4 }); return; }
    if (p.pl === S.pelea) {
      const ap = FPZ_BENG.findIndex((q, i) => p.apag & 1 << i); if (ap >= 0) { H.etapa = 'prende ' + ap; const q = FPZ_BENG[ap]; await anda(q[0], groundYAt(q[0], q[1], 0.6), q[1], { r: 1.1 }); await usa(/PRENDER/, 0.6); return; }
      H.etapa = 'Sudario'; const e = p.sud; if (e) { const luz = FPZ_BENG.find((q, i) => !(p.apag & 1 << i)); if (luz && Math.hypot(st.x - luz[0], st.z - luz[1]) > 4) await anda(luz[0], st.y, luz[1], { r: 2 }); await pelea(e, 6); } else await corre(1); return;
    }
    if (p.pl === S.lista) { H.etapa = 'lista'; const e = p.sud; if (e) await anda(e.x, e.y, e.z, { r: 2 }); await usa(/PAPEL|LISTA|RECIB/, 1); return; }
    if (p.pl === S.pasa) { H.etapa = 'Mercado'; const b = filBoca(); if (!filDentro(st)) { await anda(b.x, 0.2, b.z, { r: 1.6 }); return; } }
  }

  async function turno() {
    const p = CON.p, F = CON_FASE, B = CON_B; await aire();
    if (p.fase === F.hecha) { H.etapa = 'fin'; return; }
    if (p.bo < B.pasa) {
      if (p.bo === B.aire || p.bo === B.pelea) {
        const e = enemies.find(q => q.jx === 'horapunta' && q.hp > 0); H.etapa = 'Hora Punta';
        if (p.bo === B.pelea && /TIMBRE|TOCAR/.test(uso() + (busca(/TIMBRE|TOCAR/) ? 'TOCAR' : ''))) { const T = BTU.timbre; await anda(T.x, groundYAt(T.x, T.z, 1), T.z, { r: 1.2 }); await usa(/TOCAR|TIMBRE/, 0.5); return; }
        if (e) { await pelea(e, 6); return; }
        const T = BTU.timbre; await anda(T.x, groundYAt(T.x, T.z, 1), T.z, { r: 1.3 }); await usa(/TOCAR|TIMBRE/, 0.5); return;
      }
      if (p.bo === B.porton) { H.etapa = 'timbre'; const T = BTU.timbre; await anda(T.x, groundYAt(T.x, T.z, 1), T.z, { r: 1.2 }); await usa(/TOCAR|TIMBRE/, 0.6); return; }
      H.etapa = 'silencio'; await corre(1); return;
    }
    if (p.fase < F.refugio) {
      if (!conDentro(st) && p.fase < F.escolta) { H.etapa = 'túnel'; if (enPM()) { await anda(CN_.anden.x, CN_.anden.y, CN_.anden.z, { r: 1.2, pelea: false }); await usa(/TÚNEL|TUNEL/, 2); return; } await anda(conX(2.4), 0.05, conZ(8), { r: 2 }); return; }
      if (p.fase === F.cabina || p.fase === F.sitio || p.fase === F.tunel) {
        const vivos = [...p.topos, ...p.malos].filter(e => e.hp > 0); if (vivos.length) { H.etapa = 'sitio'; await pelea(vivos.sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z))[0], 5); return; }
        if (p.fase === F.cabina) { H.etapa = 'cabina'; await anda(conX(CN_.cabina.lado), 0, conZ(CN_.cabina.d), { r: 1.3 }); await usa(/CABINA/, 1); return; }
        H.etapa = 'avanza'; await anda(conX(1), 0, conZ(Math.min(150, (conD ? conD(st) : 20) + 18)), { r: 2 }); return;
      }
      if (p.fase === F.escolta) {
        H.etapa = 'escolta'; const d = p.don; if (d.cae > 0) { await anda(d.st.x, 0, d.st.z, { r: 1.2 }); await sostiene(/LEVANTAR|WASHINGTON/, () => CON.p.don.cae <= 0, 6); return; }
        await anda(d.st.x, 0, d.st.z - 1.5, { r: 3 }); return;
      }
    }
    if (p.fase === F.refugio) {
      if (p.derr[0] < 1) { H.etapa = 'derrumbe'; if (!conDentro(st)) { await anda(CN_.anden.x, CN_.anden.y, CN_.anden.z, { r: 1.2, pelea: false }); await usa(/TÚNEL|TUNEL/, 2); return; } await anda(conX(CN_.derrumbe.lado[1]), 0, conZ(CN_.derrumbes[0]), { r: 1.4 }); await sostiene(/DERRUMBE|PALANQUEAR/, () => CON.p.derr[0] >= 1, 70); return; }
      if (p.an !== AND.listo) {
        H.etapa = 'andén'; if (!conDentro(st)) { await anda(CN_.anden.x, CN_.anden.y, CN_.anden.z, { r: 1.2, pelea: false }); await usa(/TÚNEL|TUNEL/, 2); return; }
        if (/DESVIAR|CARRO/.test(uso()) || busca(/DESVIAR/)) { await anda(conX(CN_.pelea.cambio.lado), 0, conZ(CN_.pelea.cambio.d), { r: 1.1 }); await sostiene(/DESVIAR|CARRO/, () => !busca(/DESVIAR/), 10); return; }
        const t = [...p.topos, ...p.malos].find(e => e.hp > 0); if (t) { await pelea(t, 5); return; }
        await anda(conX(2), 0, conZ(16), { r: 2 }); return;
      }
      if (!p.trato) { H.etapa = 'trato'; if (!conDentro(st)) { await anda(CN_.anden.x, CN_.anden.y, CN_.anden.z, { r: 1.2, pelea: false }); await usa(/TÚNEL|TUNEL/, 2); return; } await anda(conX(0), 0, conZ(CN_.trato.d), { r: 1.4, pelea: false }); await corre(CN_.trato.calma + 0.4); await usa(/CAMBIAR/, 1); await corre(2); return; }
      if (!p.puesta && p.lleva == null) { H.etapa = 'zapata'; const q = conPieza(p); await anda(q.x, 0, q.z, { r: 1.2 }); await usa(/ZAPATA|LLEVAR/, 1); return; }
      if (p.lleva != null) { H.etapa = 'entrega'; if (conDentro(st)) { await anda(conX(3.4), 0, conZ(2), { r: 1.3 }); await usa(/ANDÉN|ANDEN|VOLVER/, 2); return; } await anda(CN_.don.casa.x, CN_.don.casa.y, CN_.don.casa.z, { r: 1.3, pelea: false }); await usa(/ENTREGAR/, 1); return; }
      if (!p.ver) { H.etapa = 'verdad'; if (!enPM()) { await anda(CIERRE.boca.x, -6.8, CIERRE.boca.z, { r: 1.2 }); await usa(/ENTRAR/, 3); return; } const R = CONFIG.ruben; await anda(R.x, R.y, R.z, { r: 1.4, pelea: false }); await usa(/RUBÉN|RUBEN|ESCUCHAR/, 2); return; }
      H.etapa = 'tren'; await anda(CN_.don.casa.x, CN_.don.casa.y, CN_.don.casa.z, { r: 1.3, pelea: false }); await usa(/PROBAR|TREN/, 2); await corre(CN_.prueba + 2); return;
    }
  }

  async function senal() {
    const p = SEN.p, F = SEN_F; await aire();
    if (p.fase === F.hecha) { H.etapa = 'fin'; return; }
    if (p.fase === F.novia) { H.etapa = 'Prometida'; const e = jefe(); if (e) await pelea(e, 6); else await anda(SEN_.novia.frente[0], 0, SEN_.novia.frente[1], { r: 3 }); if (Array.isArray(p.ani)) { await anda(p.ani[0], p.ani[1], p.ani[2], { r: 1.1 }); await usa(/ANILLO/, 0.6); } return; }
    if (p.fase === F.sube || p.fase === F.porton) {
      if (p.fase === F.porton) { H.etapa = 'Portón'; const e = jefe(); if (e) await pelea(e, 6); else await corre(1); return; }
      H.etapa = 'sube'; const i = SEN_CABLE.findIndex(q => Math.hypot(q[0] - st.x, q[2] - st.z) < 3 && Math.abs(q[1] - st.y) < 2.2), n = SEN_CABLE[Math.min(SEN_CABLE.length - 1, Math.max(0, i) + 4)] || SEN_CABLE[SEN_CABLE.length - 1];
      await anda(n[0], n[1], n[2], { r: 1.2, s: 12 }); return;
    }
    if (p.fase === F.conecta) { H.etapa = 'antena'; const A = SEN_.antena; await anda(A.x, A.y, A.z, { r: 1.2 }); await sostiene(/ANTENA|CONEXIÓN|CONEXION|SOSTENER/, () => SEN.p.fase !== F.conecta, 70); return; }
    if (p.fase === F.corre) { H.etapa = 'Kim'; await corre(2); return; }
    if (p.fase === F.carga) { H.etapa = 'tren'; if (!enPM()) { await anda(CIERRE.boca.x, -6.8, CIERRE.boca.z, { r: 1.4 }); await usa(/ENTRAR/, 3); return; } const T = SEN_.tren; await anda(T.x, T.y, T.z, { r: 1.3, pelea: false }); await usa(/REMEDIOS/, 1); return; }
    if (p.fase === F.cuelga) { H.etapa = 'credencial'; const t = INT_.tablero; await anda(t.x, t.y, t.z, { r: 1.2, pelea: false }); await usa(/CREDENCIAL|COLGAR/, 1); return; }
    if (p.fase === F.cuenta) { H.etapa = 'cuenta'; const R = CONFIG.ruben; await anda(R.x, R.y, R.z, { r: 1.3, pelea: false }); await usa(/CONTÁRSELO|CONTARSELO|RUBÉN/, 1); }
  }

  async function caza() {
    const p = CAZ.p, F = CAZ_F; await aire();
    if (p.caidos.includes(p.quien) && p.fase === F.no) { H.etapa = 'fin'; return; }
    if (p.fase === F.rastro) { const q = p.ch[p.n]; H.etapa = 'huella ' + p.n; await anda(q[0], groundYAt(q[0], q[1], 0.6), q[1], { r: 1.2 }); await usa(/EXAMINAR/, 0.7); return; }
    if (p.fase === F.pelea || p.fase === F.guarida) { H.etapa = p.fase === F.pelea ? 'pelea' : 'guarida'; const e = p.e || jefe(); if (e) await pelea(e, 7); else await corre(1); return; }
    if (p.fase === F.huye) { const G = cazCasa(p); H.etapa = 'rastro'; await anda(G.x, groundYAt(G.x, G.z, 0.6), G.z, { r: 6 }); return; }
    if (p.fase === F.final) {
      H.etapa = 'final'; const u = busca(/SILB|PALANCA|NOMBRE|GUITARRA|ÚLTIMO|ULTIMO|GOLPE|E /);
      if (u) { await anda(u.x, u.y || st.y, u.z, { r: 1.2 }); if (/MANTENER|GUITARRA/.test(uso())) await sostiene(/MANTENER|GUITARRA/, () => CAZ.p.fase !== F.final, 8); else await usa(/./, 0.6); return; }
      const e = jefe(); if (e && /quieto|lee|mira|busca/.test(String(e.ari?.acc || e.aho?.acc || e.ten?.acc || e.sud?.acc || ''))) await pelea(e, 4); else await corre(0.6);
    }
  }

  const cual = () => /^bombeo/.test(H.que) ? agua : /^linea/.test(H.que) ? linea : /^elisa/.test(H.que) ? elisa : /^(turno|conductor)/.test(H.que) ? turno : /^senal/.test(H.que) ? senal : /^caceria/.test(H.que) ? caza : null;
  let trabas = 0, antes = '';
  H.juega = async s => {
    const paso = cual(); const t = H.T + s;
    while (H.T < t && H.etapa !== 'fin' && trabas < 8) {
      if (st.inmovil || st.hp <= 0) { if (!await revive()) trabas = 9; continue; }
      if (!paso) { falla('misión sin guion', H.que); break; }
      const e0 = H.etapa, T0 = H.T; try { await paso(); } catch (x) { falla('error en el guion', x.message); trabas++; }
      if (H.etapa !== e0) { di('== ' + H.etapa, 'vida', Math.round(st.hp)); trabas = 0; antes = H.etapa; }
      else if (H.T - T0 > 24 && H.etapa === antes) { trabas++; di('sin avance', H.etapa, uso(), P()); if (trabas >= 8) falla('no avanza', H.etapa + ' · ' + uso()); }
      if (H.T - T0 < 0.05) await corre(0.3);
    }
    return { etapa: H.etapa, T: Math.round(H.T), golpes: H.golpes, caidas: H.caidas, trabado: trabas >= 8, fallas: H.fallas, L: H.L.splice(0), fin: H.etapa === 'fin' };
  };
  H.arma = q => { H.que = q; window.MANO = SUPREMO; };
  return H;
})();
