// Sombra de contacto (js/core/contacto.js) y aire con volumen (js/core/haces.js), con números y sin fotos, en la escena chica: piso plano, una caja, una persona y las luces puestas a mano.
// Lee los mapas a media resolución que usa la imagen final. Uso: node tests/haces.js   Falla si algo no oscurece o no brilla donde debe.
"use strict";
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const dir = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=' + (process.platform === 'win32' ? 'd3d11' : 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load') || /cambió el shader|THREE\.WebGLProgram|GL_INVALID/.test(m.text())) errs.push(m.text().slice(0, 900)); });
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const s = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir)) return r.end(); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  await new Promise(r => s.once('listening', r));
  try {
    await p.goto(`http://127.0.0.1:${s.address().port}/index.html?solo&prueba&intro=no&hora=23.5`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: 90000, polling: 200 });
    await p.evaluate(() => { $('irSolo').click(); $('eligeEntrar').click(); }); await p.waitForFunction(() => started && !TARJ.pend, null, { timeout: 90000, polling: 200 }); // con la ropa puesta
    const R = await p.evaluate(() => {
      paused = true; PRUEBA.push('real'); RES = 'nativa'; ajustarRes(); setQuality('alto'); // la escena chica no pasa por el postproceso: aquí sí
      const R = {}, v = new THREE.Vector3(), X = Math.round(st.x), Z = Math.round(st.z), Y = groundYAt(X, Z, 3) + 4, mat = new THREE.MeshLambertMaterial({ color: 0x888888 }), U = matAire.uniforms;
      const caja = (x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
      const mira = (a, c) => { camera.position.set(...a); camera.up.set(0, 1, 0); camera.lookAt(...c); camera.updateMatrixWorld(true); };
      // valor de un mapa donde se ve un punto del mundo; lo promedia en una ventana chica
      const lee = (rt, q, r = 1) => { v.set(...q).project(camera); const x = Math.round((v.x * .5 + .5) * rt.width - .5), y = Math.round((v.y * .5 + .5) * rt.height - .5), n = 2 * r + 1, hf = rt.texture.type === THREE.HalfFloatType, d = hf ? new Uint16Array(n * n * 4) : new Uint8Array(n * n * 4);
        renderer.readRenderTargetPixels(rt, x - r, y - r, n, n, d); let s = 0; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s += hf ? THREE.DataUtils.fromHalfFloat(d[i + k]) : d[i + k] / 255; return +(s / n / n / 3).toFixed(4); };
      const ao = (q, r) => lee(rtO1, q, r), aire = (q, r) => lee(rtV, q, r), cuadro = (n = 1) => { for (let i = 0; i < n; i++) renderPost(0.25); };
      player.visible = dog.visible = false; LINT.luz.intensity = 0; for (const l of airePuntos(scene)) l.intensity = 0; for (const o of [...scene.children]) if ((o.isPoints || o.isSprite) && o.visible) o.visible = false;
      caja(X, Y - 0.5, Z, 90, 0.5, 90); // un piso liso propio, sobre el de la escena
      // 1. piso plano: limpio de cerca, de lejos y mirado casi de canto. 2. una caja lo oscurece solo a su lado
      mira([X, Y + 1.6, Z + 6], [X, Y, Z]); cuadro(); R.piso = [ao([X, Y, Z]), ao([X + 1, Y, Z - 9]), ao([X, Y, Z - 22])];
      const c = caja(X, Y, Z, 2, 2, 2); cuadro(); R.junto = ao([X, Y, Z + 1.06]); R.aparte = ao([X, Y, Z + 3.4]); R.cara = ao([X, Y + 1.5, Z + 1]); scene.remove(c);
      // 3. una persona: oscuro bajo los pies, sin mancharse ella; en el aire casi nada; escondida, nada
      player.visible = true; player.position.set(X, Y, Z); player.updateMatrixWorld(true); mira([X, Y + 1.7, Z + 3.2], [X, Y + 0.4, Z]);
      const pie = CUERPO.legL.to.getWorldPosition(new THREE.Vector3()), P = [pie.x - 0.13, Y, pie.z + 0.02]; cuadro(3); R.pie = ao(P); R.nC = matAO.uniforms.nC.value;
      const n0 = matAO.uniforms.base.value[0].w; matAO.uniforms.nC.value = 0; const antes = contactoCuerpos; contactoCuerpos = () => {}; cuadro(); R.pieSin = ao(P); R.pechoSin = ao([X, Y + 1.15, Z + 0.1]); contactoCuerpos = antes; cuadro(); R.pecho = ao([X, Y + 1.15, Z + 0.1]);
      player.position.y = Y + 1.4; player.updateMatrixWorld(true); cuadro(); R.enElAire = ao(P); player.position.y = Y; player.visible = false; cuadro(); R.escondida = matAO.uniforms.nC.value;
      // 4. lámpara: su halo, más tenue si un muro la tapa, y la sombra del cuerpo hacia el otro lado
      const L = new THREE.PointLight(0xffc880, 1.2, 16, 1.2); L.position.set(X - 2.5, Y + 2.6, Z); scene.add(L); AIRE_L.clear(); player.visible = true; player.updateMatrixWorld(true); mira([X, Y + 2.2, Z + 5], [X, Y + 0.8, Z]); cuadro(8);
      R.halo = aire([X - 2.5, Y + 2.6, Z]); R.lejosDelHalo = aire([X + 3.5, Y + 0.3, Z]); R.sombraLampara = ao([X + 0.75, Y, Z]); R.ladoLampara = ao([X - 0.75, Y, Z]);
      addBox(X - 1.4, Y, Z + 2.5, 3, 4, 0.3); cuadro(12); R.haloTapado = aire([X - 2.5, Y + 2.6, Z]); boxes.pop(); GRID.forEach(a => { const i = a.findIndex(b => b.x0 === X - 2.9); if (i >= 0) a.splice(i, 1); }); scene.remove(L); AIRE_L.clear(); player.visible = false;
      // 5. linterna de costado: brilla dentro del haz, no fuera, y se corta en un muro
      const l = LINT.luz, haz = () => { l.position.set(X - 4, Y + 1.4, Z); LINT.dir.set(1, 0, 0); l.intensity = CONFIG.linterna.fuerza; }; mira([X, Y + 1.4, Z + 9], [X, Y + 1.4, Z]); haz(); U.solC.value.set(0, 0, 0); sunL.castShadow = false; cuadro();
      R.haz = aire([X - 1, Y + 1.4, Z]); R.fueraDelHaz = aire([X - 5, Y + 1.4, Z]); R.hazLejos = aire([X + 3, Y + 1.4, Z]); addBox(X + 1, Y, Z, 0.4, 4, 12); cuadro(); R.hazTrasMuro = aire([X + 3, Y + 1.4, Z]); boxes.pop(); GRID.forEach(a => { const i = a.findIndex(b => b.x0 === X + 0.8); if (i >= 0) a.splice(i, 1); }); l.intensity = 0; sunL.castShadow = true;
      // 6. sol: el aire a la sombra de un muro alto queda más oscuro que el que está al sol
      CICLO.ponerHora(9); CICLO.aplicar(0); updShadow(X, Z); const D = LUZ_DIR.clone().normalize(), w = caja(X, Y, Z, 14, 14, 14), S = [X - D.x * 11, Y + 2, Z - D.z * 11], A = [X + D.x * 13, Y + 2, Z + D.z * 13], lado = [-D.z, D.x], ver = q => { mira([q[0] + lado[0] * 3, Y + 2, q[2] + lado[1] * 3], [q[0] - lado[0] * 2, Y, q[2] - lado[1] * 2]); cuadro(2); return aire([q[0] - lado[0] * 2, Y, q[2] - lado[1] * 2], 3); };
      R.alSol = ver(A); R.aLaSombra = ver(S); scene.remove(w);
      // 7. perillas: en 0 no se calcula; en calidad baja, tampoco; vuelve sola
      setPostFX('aire', 0); R.apagado = rtV === null; cuadro(); setPostFX('aire', 50); R.vuelve = !!rtV; setQuality('bajo'); cuadro(); R.bajo = rtV === null && rtO1 === null; setQuality('medio'); cuadro(); R.medio = matAire.defines.NS + ',' + matAO.defines.CORTES; setQuality('alto'); cuadro(); localStorage.removeItem('cv_post');
      // 8. tamaño raro de pantalla y la perilla del panel
      setRes(1001, 563); cuadro(); R.raro = [rtV.width, rtV.height, rtO1.width].join(); POST_INP.aire[0].value = 0; POST_INP.aire[0].dispatchEvent(new Event('input')); R.perilla = rtV === null; AJUSTE_FABRICA.imagen(); R.fabrica = POSTFX.aire + ',' + !!rtV; cuadro();
      R.gl = renderer.getContext().getError(); return R;
    });
    console.log(JSON.stringify(R));
    const pide = (n, ok) => { if (!ok) errs.push('falla: ' + n); };
    pide('piso plano limpio', R.piso.every(v => v > 0.95)); pide('la caja oscurece su base', R.junto < 0.72 && R.aparte > 0.93 && R.cara > 0.93);
    pide('sombra bajo el pie', R.nC === 1 && R.pie < 0.6 && R.pie < R.pieSin - 0.12); pide('el cuerpo no se mancha', Math.abs(R.pecho - R.pechoSin) < 0.03); pide('en el aire se suelta', R.enElAire > 0.85); pide('escondida no deja sombra', R.escondida === 0);
    pide('halo del farol', R.halo > 0.01 && R.halo > R.lejosDelHalo * 3); pide('halo tras un muro', R.haloTapado < R.halo * 0.35); pide('sombra que hace la lámpara', R.sombraLampara < R.ladoLampara - 0.08);
    pide('haz de la linterna', R.haz > 0.01 && R.fueraDelHaz < R.haz * 0.1 && R.hazLejos > 0.002); pide('el haz se corta en el muro', R.hazTrasMuro < R.hazLejos * 0.1);
    pide('rayos de sol', R.alSol > 0.002 && R.aLaSombra < R.alSol * 0.6); pide('perillas', R.apagado && R.vuelve && R.bajo && R.medio === '10,2'); pide('tamaño y panel', R.raro.startsWith('500,281,') && R.perilla && R.fabrica === '50,true'); if (R.gl) errs.push('error de WebGL ' + R.gl);
  } catch (e) { errs.push(e.message); }
  console.log([...new Set(errs)].join('\n') || 'haces OK'); await b.close(); s.close(); process.exit(errs.length ? 1 : 0);
})();
