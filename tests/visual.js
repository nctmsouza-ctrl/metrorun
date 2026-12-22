// Auditoría visual con números, sin fotos, en el Maipú real: suelos encimados que parpadean, materiales lisos sin acabado, sombra lejana, reflejo de la hora, bordes y partículas.
// Uso: node tests/visual.js [carpeta del juego]   Falla si algo pasa de su tope.
"use strict";
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..')), TOPE = { parpadeo: 40, lisos: 3, calleVacia: 3, metalLiso: 40 }, MINIMO = { cosas: 25 };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=' + (process.platform === 'win32' ? 'd3d11' : 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 160, height: 90 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load') || /cambió el shader|falta /.test(m.text())) errs.push(m.text().slice(0, 600)); });
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
  const s = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir)) return r.end(); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  await new Promise(r => s.once('listening', r));
  try {
    await p.goto(`http://127.0.0.1:${s.address().port}/index.html?solo&prueba=real&intro=no&hora=12`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: 240000, polling: 250 });
    await p.evaluate(() => { $('irSolo').click(); $('eligeEntrar').click(); }); await p.waitForFunction(() => started && ENTORNO.paso >= 0, null, { timeout: 60000, polling: 250 });
    const r = await p.evaluate(() => {
      const R = {}, V = [0, 1, 2].map(() => new THREE.Vector3()), S = 0.25, EJE = ['x', 'y', 'z']; let mal = 0; scene.updateMatrixWorld(true);
      // dos caras a menos de 4 mm, del mismo lado, con la misma capa y a menos de 1 paso de profundidad (24 bits) tras el desempate por color y material. Una pasada por eje y mapas repartidos: juntos no caben en un solo Map
      for (let eje = 0; eje < 3; eje++) { const G = Array.from({ length: 16 }, () => new Map()); scene.traverse(o => { const m = o.material, g = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !g || !g.attributes.position || Array.isArray(m) || m.transparent || m.blending !== 1) return;
        const P = g.attributes.position, I = g.index, C = g.attributes.color, n = I ? I.count : P.count, capa = m.polygonOffset ? m.polygonOffsetFactor : 0, ix = i => I ? I.getX(i) : i;
        for (let i = 0; i + 2 < n; i += 3) { V.forEach((v, q) => v.fromBufferAttribute(P, ix(i + q)).applyMatrix4(o.matrixWorld)); const [a, b, c] = V, e = EJE.findIndex(w => Math.abs(a[w] - b[w]) < 1e-4 && Math.abs(a[w] - c[w]) < 1e-4); if (e !== eje) continue;
          const W = EJE[e], U = EJE[e ? 0 : 1], Z = EJE[e === 2 ? 1 : 2], cr = (b[U] - a[U]) * (c[Z] - a[Z]) - (b[Z] - a[Z]) * (c[U] - a[U]); if (Math.abs(cr) < 0.02) continue;
          const u0 = Math.min(a[U], b[U], c[U]), u1 = Math.max(a[U], b[U], c[U]), z0 = Math.min(a[Z], b[Z], c[Z]), z1 = Math.max(a[Z], b[Z], c[Z]); if ((u1 - u0) * (z1 - z0) > 4000) continue;
          const j = ix(i), paso = (m.polygonOffset ? m.polygonOffsetUnits : 0), tono = C ? (C.getX(j) * 70.9 + C.getY(j) * 4.4 + C.getZ(j) * 81.29) % 1 : 0, id = { m, capa, tono, paso }, d = Math.round(a[W] / 0.004), lado = (q, w, x, y) => (w[U] - q[U]) * (y - q[Z]) - (w[Z] - q[Z]) * (x - q[U]);
          for (let iu = Math.ceil(u0 / S - .37); (iu + .37) * S < u1; iu++) for (let iz = Math.ceil(z0 / S - .37); (iz + .37) * S < z1; iz++) { const x = (iu + .37) * S, y = (iz + .37) * S, q = lado(a, b, x, y), w = lado(b, c, x, y), t = lado(c, a, x, y);
            if (!(q > 0 && w > 0 && t > 0 || q < 0 && w < 0 && t < 0)) continue; const H = G[(iu & 7) * 2 + (cr > 0 ? 1 : 0)], k = (iu + 20000) * 4e10 + (iz + 20000) * 1e6 + ((d % 1e6) + 1e6) % 1e6, v = H.get(k);
            if (!v) H.set(k, id); else if ((v.m !== m || v.tono !== tono) && v.capa === capa && Math.abs((v.tono - tono) * 13.3 - v.paso + paso) < 1) mal += S * S; } } }); }
      R.parpadeo = +mal.toFixed(1);
      const vistos = new Set(); for (const e of [scene, escenas.metroScene]) e.traverse(o => { for (const m of [].concat(o.material || [])) if ((m.isMeshStandardMaterial || m.isMeshLambertMaterial) && !m.map && !m.normalMap && !m.transparent) vistos.add(m); });
      R.lisos = [...vistos].filter(m => Object.hasOwn(m, 'onBeforeCompile') && !/acab|vLiso/i.test(String(m.onBeforeCompile))).length;
      R.sombraLejos = !!sunF.shadow.map; R.reflejo = scene.environment === ENTORNO.rt.texture; R.muestras = rtS.samples;
      // calles: % de tramos de 60 m sin basura ni charco a menos de 12 m. Interiores: % de los cuadros de piso sin nada que ahora tienen algo, en 60 edificios repartidos. Metal: m² sin foto
      { let n = 0, sin = 0; const Q = [...CDET.puntos, ...CDET.charcos]; for (const [, , P] of MAIPU_LEJOS.calles) { let a = []; const mira = () => { if (a.length < 7) return; n++; if (!a.some(([x, z]) => Q.some(q => Math.abs(q[0] - x) < 12 && Math.abs(q[1] - z) < 12))) sin++; a = []; };
          for (let i = 0; i + 3 < P.length; i += 2) { const L = Math.hypot(P[i + 2] - P[i], P[i + 3] - P[i + 1]) / 10; for (let t = 0; t < L; t += 7) { const x = lerp(P[i], P[i + 2], t / L) / 10, z = lerp(P[i + 1], P[i + 3], t / L) / 10; if (!ljEn(MAIPU_LEJOS.R, x, z)) continue; a.push([x, z]); if (a.length > 8) mira(); } } mira(); } R.tramos = n; R.calleVacia = +(sin / n * 100).toFixed(1); }
      { const L = DUS.filter(u => u.st === 0 && u.x1 - u.x0 < 60); IDET.bloques = IDET.vacios = IDET.puestos = 0; for (let i = 0; i < 60; i++) { const u = L[i * L.length / 60 | 0]; while (!stepDU(u, performance.now(), 50)); freeDU(u); } R.cosas = +(IDET.puestos / IDET.vacios * 100).toFixed(1); }
      { let m2 = 0; const v = [0, 1, 2].map(() => new THREE.Vector3()); scene.traverse(o => { const m = o.material; if (!o.isMesh || o.isInstancedMesh || !m || Array.isArray(m) || !(m.metalness >= 0.4) || m.map || m.transparent) return; const P = o.geometry.attributes.position, I = o.geometry.index; if (!P || !I) return; for (let i = 0; i < I.count; i += 3) { v.forEach((w, q) => w.fromBufferAttribute(P, I.getX(i + q))); m2 += v[1].sub(v[0]).cross(v[2].sub(v[0])).length() / 2; } }); R.metalLiso = +m2.toFixed(1); }
      const c = cajaBisel(1, 2, 3); let vol = 0; for (let i = 0; i < c.index.count; i += 3) { V.forEach((v, q) => v.fromBufferAttribute(c.attributes.position, c.index.getX(i + q))); vol += V[0].dot(V[1].clone().cross(V[2])) / 6; } R.bisel = Math.abs(vol - 6) < 0.02;
      R.tipos = [0x8d867a, 0xffc46a, 0x8a2428].map(pTipo).join(); puff(st.x, st.y + 1, st.z, 6, 0x8d867a, 2, 2); updParts(0.016); R.particulas = pMesh.geometry.instanceCount > 0; renderPost(0); R.gl = renderer.getContext().getError(); return R;
    });
    console.log(JSON.stringify(r));
    if (r.parpadeo > TOPE.parpadeo) errs.push(`parpadean ${r.parpadeo} m² (tope ${TOPE.parpadeo})`); if (r.lisos > TOPE.lisos) errs.push(`${r.lisos} materiales sin acabado`);
    for (const k of ['calleVacia', 'metalLiso']) if (!(r[k] <= TOPE[k])) errs.push(`${k}: ${r[k]} (tope ${TOPE[k]})`); if (!(r.cosas >= MINIMO.cosas)) errs.push(`cosas en interiores: ${r.cosas} % (mínimo ${MINIMO.cosas})`);
    for (const k of ['sombraLejos', 'reflejo', 'bisel', 'particulas', 'muestras']) if (!r[k]) errs.push('falla: ' + k); if (r.tipos !== '0,1,2') errs.push('tipos de partícula: ' + r.tipos); if (r.gl) errs.push('error de WebGL ' + r.gl);
  } catch (e) { errs.push(e.message); }
  console.log([...new Set(errs)].join('\n') || 'visual OK'); await b.close(); s.close(); process.exit(errs.length ? 1 : 0);
})();
