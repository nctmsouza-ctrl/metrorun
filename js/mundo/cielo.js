/* Metrorunners · js/mundo/cielo.js — cúpula de cielo procedural de Santiago / Maipú, de día y de noche.
   Radio ajustado dentro de camera.far (720 < 900 m) con renderOrder -1000 y depthWrite false,
   acople exacto al color de niebla en el horizonte, nubes en dos capas, sol turbio y luna con detalle,
   estrellas, velos de contaminación, columnas de humo lejanas y la Cordillera al oriente (+X).
   La hora y los colores de la luz los pone ciclo-dia.js. */
"use strict";
const skyDome = (function () {
  const skyRadius = Math.min(720, ((typeof camera !== "undefined" && camera.far) ? camera.far : 900) * 0.8);
  const geo = new THREE.SphereGeometry(skyRadius, 48, 32);
  const fogCol = (typeof scene !== "undefined" && scene.fog && scene.fog.color)
    ? scene.fog.color.clone()
    : new THREE.Color(typeof FOG !== "undefined" ? FOG : 0x0b1622);

  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: true,
    fog: false,
    uniforms: {
      uTime: { value: 0 },
      uMoon: { value: new THREE.Vector3(0.58, 0.36, 0.44).normalize() },
      uSol: { value: new THREE.Vector3(-1, 0, 0) },
      uDia: { value: 0 },
      uTarde: { value: 0 },
      uNoche: { value: 1 },
      uToxico: { value: CONFIG.cielo.toxico },
      uFogColor: { value: fogCol },
      uArena: { value: 0 },
      uRayo: { value: new THREE.Vector3(1, 0, 0) },
      uDens: { value: CONFIG.mundo.densidadNiebla }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: THREE.LUZ_GLSL + NIEBLA_GLSL + `
      varying vec3 vDir;
      uniform float uTime;
      uniform vec3 uMoon;
      uniform vec3 uFogColor;
      uniform vec3 uSol;
      uniform float uDia;
      uniform float uTarde;
      uniform float uNoche;
      uniform float uToxico;
      uniform float uArena;
      uniform vec3 uRayo; // hacia dónde (x, z) y cuánto alumbra
      uniform float uDens;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      vec2 hash22(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.xx + p3.yz) * p3.zy);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      // columna de humo de un incendio lejano, en la dirección dir (plano x,z): se ensancha y se deshace al subir
      float humo(vec3 d, vec2 dir, float alto, float semilla) {
        vec2 p = d.xz / max(length(d.xz), 1e-4);
        if (dot(p, dir) < 0.9 || d.y > alto || d.y < -0.01) return 0.0;
        float u = d.y / alto;
        float lado = p.x * dir.y - p.y * dir.x - u * u * 0.09; // el viento la tumba
        float ancho = 0.008 + 0.05 * u;
        float n = noise(vec2(lado * 55.0 + semilla, d.y * 46.0 - uTime * 0.22));
        return smoothstep(ancho, ancho * 0.2, abs(lado + (n - 0.5) * ancho)) * (1.0 - u * u) * (0.45 + 0.55 * n);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.04 + vec2(13.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      // Campo de estrellas circulares con proyección esférica limpia (sin bloques cuadrados)
      vec3 starLayer(vec2 sphUv, float scale, float threshold, float t) {
        vec2 gv = sphUv * scale;
        vec2 id = floor(gv);
        vec2 f = fract(gv) - 0.5;
        vec2 rnd = hash22(id);
        float chance = hash21(id + 19.37);
        if (chance < threshold) return vec3(0.0);
        vec2 offs = (rnd - 0.5) * 0.68;
        float dist = length(f - offs);
        float size = mix(0.06, 0.14, fract(chance * 131.7));
        float core = smoothstep(size, 0.0, dist);
        float tw = 0.68 + 0.32 * sin(t * (1.2 + rnd.x * 2.4) + rnd.y * 62.8);
        float bright = pow(fract(chance * 73.1), 1.6) * tw;
        vec3 tint = mix(vec3(0.76, 0.88, 1.0), vec3(1.0, 0.91, 0.78), rnd.y);
        return tint * core * bright;
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        float az = atan(d.z, d.x);
        // el muro tóxico del límite, velado por los metros de bruma que hay hasta él en esta dirección
        vec2 muro = nieMuro(vec4(cameraPosition.xz + normalize(d.xz + 1e-4) * 6000.0, cameraPosition.xz));
        vec3 horizonte = cvGam(mix(cvLin(uFogColor), cvLin(nieVelada(uFogColor, muro.y, uDens)), muro.x));
        float cercaBorde = muro.x * exp(-muro.y * muro.y * uDens * uDens * 3.2);

        // 1. Gradiente acoplado al color de niebla en la base: noche profunda, día turbio y atardecer sucio
        float ms = max(dot(d, uSol), 0.0);
        vec3 zenith = mix(vec3(0.014, 0.028, 0.068), vec3(0.30, 0.35, 0.405), uDia); // día de smog: gris azulado apagado
        vec3 midSky = mix(vec3(0.036, 0.072, 0.135), vec3(0.49, 0.50, 0.485), uDia);
        vec3 lowSky = mix(mix(uFogColor, vec3(0.062, 0.115, 0.185), 0.55), vec3(0.64, 0.60, 0.52), uDia);
        // hacia el sol arde naranjo; al otro lado queda violeta
        float haciaSol = 0.5 + 0.5 * dot(normalize(d.xz + 1e-4), normalize(uSol.xz + 1e-4));
        zenith = mix(zenith, vec3(0.075, 0.075, 0.17), uTarde * 0.8);
        midSky = mix(midSky, mix(vec3(0.17, 0.12, 0.24), vec3(0.50, 0.21, 0.17), haciaSol), uTarde * 0.85);
        lowSky = mix(lowSky, mix(vec3(0.30, 0.17, 0.25), vec3(0.95, 0.45, 0.13), haciaSol * haciaSol), uTarde * 0.9);

        vec3 col = mix(lowSky, midSky, smoothstep(0.02, 0.28, h));
        col = mix(col, zenith, smoothstep(0.24, 0.86, h));

        // 2. Resplandor urbano apagado sobre la bruma (sodio lejano, ceniza y humo de incendios)
        float domeBand = smoothstep(0.0, 0.07, d.y) * exp(-h * 6.5);
        float azWave = 0.5 + 0.5 * sin(az * 2.0 - 0.5);
        vec3 citySlate = vec3(0.07, 0.10, 0.14);
        vec3 cityWarm  = vec3(0.18, 0.12, 0.08);
        vec3 cityAsh   = vec3(0.14, 0.09, 0.07);
        vec3 urbanGlow = mix(citySlate, mix(cityWarm, cityAsh, 0.5 + 0.5 * cos(az * 3.0 + 1.1)), azWave);
        col += urbanGlow * domeBand * 0.36 * uNoche;

        // velos de contaminación: vetas verde-amarillas (#c8ff3a) sobre el horizonte, solo hacia el límite del mapa
        float veta = fbm(vec2(d.x * 2.6 + d.z * 1.7 + uTime * 0.006, d.y * 17.0 - d.z * 2.1));
        float velo = smoothstep(0.46, 0.80, veta) * smoothstep(0.02, 0.09, d.y) * (1.0 - smoothstep(0.10, 0.46, d.y));
        vec3 toxico = vec3(0.784, 1.0, 0.227);
        col = mix(col, mix(toxico, vec3(0.62, 0.55, 0.38), 0.7) * (0.10 + 0.50 * uDia + 0.28 * uTarde), velo * uToxico * cercaBorde * (0.22 + 0.12 * uTarde));

        // sol hundido en el smog: disco apagado, halo ancho y rayos cuando está bajo
        float solArriba = smoothstep(-0.07, 0.03, uSol.y);
        vec3 solCol = mix(vec3(1.0, 0.90, 0.66), vec3(1.0, 0.44, 0.14), uTarde);
        col += solCol * (pow(ms, 7.0) * (0.10 + 0.30 * uTarde) + pow(ms, 180.0) * 0.45) * solArriba;
        if (uTarde > 0.05 && ms > 0.5) {
          vec3 sDer = normalize(cross(vec3(0.0, 1.0, 0.0), uSol));
          vec2 q = vec2(dot(d, sDer), dot(d, cross(uSol, sDer)));
          float rayo = noise(q / max(length(q), 1e-4) * 5.0 + vec2(uTime * 0.02, 3.7));
          col += solCol * smoothstep(0.45, 0.95, rayo) * pow(ms, 5.0) * uTarde * solArriba * 0.22;
        }
        float solDisco = smoothstep(0.99935, 0.99965, ms) * solArriba;
        float franjas = 1.0 - uTarde * 0.5 * smoothstep(0.35, 0.75, noise(vec2(d.y * 260.0, d.x * 9.0 + uTime * 0.03)));
        col = mix(col, solCol * 1.35, solDisco * franjas * 0.92);

        // 3. Luna con detalle de mares lunares y corona atmosférica (alineada con sunL)
        float md = max(dot(d, uMoon), 0.0);
        float moonCorona = pow(md, 14.0) * 0.14 + pow(md, 96.0) * 0.28;
        col += vec3(0.42, 0.62, 0.88) * moonCorona * smoothstep(0.0, 0.12, d.y) * uNoche;

        float moonDisc = smoothstep(0.9987, 0.9993, md) * uNoche;
        if (moonDisc > 0.001) {
          vec3 upRef = vec3(0.0, 1.0, 0.0);
          vec3 mRight = normalize(cross(upRef, uMoon));
          vec3 mUp = cross(uMoon, mRight);
          vec2 mUv = vec2(dot(d, mRight), dot(d, mUp)) * 28.0;
          float maria = fbm(mUv * 1.45 + vec2(2.1, -1.3));
          vec3 moonCol = mix(vec3(0.68, 0.74, 0.84), vec3(0.94, 0.96, 1.0), smoothstep(0.32, 0.72, maria));
          // Sutil sombreado de fase gibosa
          float limb = smoothstep(-0.95, 0.75, dot(mUv, vec2(0.7, 0.35)));
          moonCol *= mix(0.72, 1.0, limb);
          col = mix(col, moonCol, moonDisc);
        }

        // 4. Estrellas en claros + nubes nocturnas en dos capas
        float cloudCover = 0.0;
        if (d.y > 0.005) {
          // Proyección en plano celeste suave sin pellizco
          vec2 pBase = d.xz / (d.y + 0.26);

          // Capa alta (cirros finos con deriva lenta)
          vec2 uvHigh = pBase * 0.95 + vec2(uTime * 0.0045, uTime * 0.0022);
          float cHigh = fbm(uvHigh + vec2(fbm(uvHigh * 1.4) * 0.35));
          float maskHigh = smoothstep(0.46, 0.82, cHigh) * smoothstep(0.04, 0.24, d.y);

          // Capa baja (estratos húmedos de noche lluviosa)
          vec2 uvLow = pBase * 1.45 + vec2(uTime * 0.011, -uTime * 0.005);
          float warp = fbm(uvLow * 0.85 + vec2(4.2, -2.7));
          float cLow = fbm(uvLow + vec2(warp * 0.45, -warp * 0.25));
          float maskLow = smoothstep(mix(0.36, 0.26, uDia), mix(0.70, 0.60, uDia), cLow) * smoothstep(0.02, 0.18, d.y); // cielo cubierto, como un invierno de Santiago

          // volumen: se compara con la nube un poco más hacia el sol o la luna; lo que tiene menos por delante queda alumbrado
          vec3 haciaLuz = mix(uMoon, uSol, step(0.5, uDia + uTarde));
          float cLuz = fbm(uvLow + vec2(warp * 0.45, -warp * 0.25) + normalize(haciaLuz.xz + 1e-4) * 0.22);
          float relieve = clamp(0.5 + (cLow - cLuz) * 2.6, 0.0, 1.0);

          cloudCover = clamp(maskLow * 0.85 + maskHigh * 0.45, 0.0, 1.0);

          // Estrellas circulares en proyección estereográfica conforme (cero costura en 360° y cero pellizco en cenit)
          vec2 skyUv = d.xz / (1.0 + max(d.y, 0.0));
          float starVis = (1.0 - cloudCover * 0.92) * smoothstep(0.09, 0.40, h) * (1.0 - moonDisc) * uNoche * 0.85;
          if (starVis > 0.01) {
            vec3 stars = starLayer(skyUv, 52.0, 0.968, uTime) * 0.82
                       + starLayer(skyUv + vec2(0.37, 0.19), 96.0, 0.980, uTime * 1.15) * 0.56;
            col += stars * starVis;
          }

          // Iluminación de nubes: vientre teñido por la ciudad + borde plateado cerca de la luna
          float moonRim = pow(md, 8.0) * smoothstep(0.2, 0.8, 1.0 - maskLow * 0.6) * uNoche;
          vec3 cloudDark = vec3(0.022, 0.042, 0.078);
          vec3 cloudUnder = mix(vec3(0.065, 0.13, 0.195), urbanGlow * 0.75 + vec3(0.05, 0.08, 0.12), 0.55);
          vec3 lowCol = mix(cloudDark, cloudUnder, exp(-h * 3.2)) + vec3(0.28, 0.40, 0.58) * moonRim * 0.55;
          vec3 highCol = mix(vec3(0.04, 0.075, 0.135), vec3(0.16, 0.24, 0.36), pow(md, 4.0) * 0.7);

          // de día: estratos sucios, más claros donde les da el sol · al atardecer: vientre encendido
          highCol = mix(highCol, vec3(0.67, 0.655, 0.61), uDia);
          lowCol = mix(lowCol, mix(vec3(0.36, 0.37, 0.38), vec3(0.64, 0.62, 0.57), relieve) + solCol * pow(ms, 6.0) * 0.25, uDia);
          highCol = mix(highCol, mix(vec3(0.30, 0.17, 0.26), vec3(1.0, 0.56, 0.26), pow(ms, 2.0)), uTarde);
          lowCol = mix(lowCol, mix(vec3(0.14, 0.09, 0.16), vec3(0.80, 0.30, 0.10), pow(ms, 3.0)), uTarde * 0.85);

          col = mix(col, highCol, maskHigh * 0.42);
          // vientre de las nubes bajas: más oscuro donde son gruesas (volumen), borde iluminado donde se adelgazan
          lowCol *= mix(1.08, 0.62, smoothstep(0.55, 0.95, cLow)) * mix(0.84, 1.16, relieve);
          col = mix(col, lowCol, maskLow * 0.86);
          // relámpago lejano: prende las nubes por dentro, de un solo lado del cielo
          if (uRayo.z > 0.0) {
            float rl = max(dot(normalize(d.xz + 1e-4), uRayo.xy), 0.0);
            col += vec3(0.62, 0.70, 0.86) * uRayo.z * pow(rl, 14.0) * exp(-abs(h - 0.20) * 6.0) * (0.25 + 0.75 * cLow);
          }
        }

        // 5. Silueta distante y atmosférica de la Cordillera de los Andes hacia el oriente (+X, continua en 360°)
        // cordón lejano y nevado, detrás del cercano
        float lejos = (0.040 + 0.075 * noise(vec2(d.z, d.x) * 5.2 + vec2(9.4, 1.7)) + 0.018 * noise(vec2(d.z, d.x) * 17.0))
          * smoothstep(-0.05, 0.75, d.x);
        float lejosMask = (1.0 - smoothstep(lejos - 0.004, lejos + 0.004, d.y)) * step(0.001, lejos);
        float nieve = smoothstep(lejos - 0.026, lejos - 0.004, d.y) * smoothstep(0.055, 0.085, lejos);
        vec3 lejosCol = mix(col, uFogColor * 0.7, 0.45);
        lejosCol = mix(lejosCol, mix(vec3(0.10, 0.14, 0.22), vec3(0.74, 0.76, 0.74), uDia) + vec3(0.45, 0.12, 0.08) * uTarde, nieve * 0.6);
        col = mix(col, lejosCol, lejosMask * 0.85);
        float eastMask = smoothstep(-0.15, 0.55, d.x);
        vec2 mCoord = vec2(d.z, d.x);
        float ridge = 0.018
          + 0.052 * fbm(mCoord * 3.6 + vec2(1.8, 2.3))
          + 0.020 * noise(mCoord * 11.5 + vec2(5.1, -1.4));
        ridge *= (0.32 + 0.68 * eastMask);
        float mtnMask = (1.0 - smoothstep(ridge - 0.008, ridge + 0.012, d.y)) * smoothstep(-0.02, 0.015, d.y);
        vec3 mtnCol = mix(uFogColor * 0.82, mix(vec3(0.032, 0.058, 0.102), vec3(0.17, 0.22, 0.27), uDia), 0.42 + 0.2 * uDia);
        mtnCol = mix(mtnCol, vec3(0.09, 0.05, 0.11), uTarde * 0.6);
        col = mix(col, mtnCol, mtnMask * 0.82);

        // 6. Acople exacto al color de niebla bajo y en el horizonte (cero corte visible detrás de edificios)
        float horizonBlend = 1.0 - smoothstep(-0.01, 0.17, d.y); // bruma alta en el horizonte: tapa el borde del mundo
        col = mix(col, horizonte, horizonBlend); // mismo color con que la niebla tapa lo último que se ve (niebla.js)

        // humo de incendios lejanos; de noche se ve el fuego en su base
        float h1 = humo(d, vec2(-0.906, -0.423), 0.24, 3.1), h2 = humo(d, vec2(0.174, 0.985), 0.17, 11.7),
              h3 = humo(d, vec2(-0.342, 0.940), 0.31, 27.3);
        float hm = max(h1, max(h2, h3));
        col = mix(col, mix(uFogColor * 0.45, vec3(0.07, 0.06, 0.06), 0.5), hm * 0.8);
        col += vec3(0.60, 0.20, 0.04) * hm * (1.0 - smoothstep(0.0, 0.055, d.y)) * (0.25 + 0.75 * uNoche) * (0.8 + 0.2 * sin(uTime * 3.0));

        // tormenta de arena del Templo: el polvo tapa el cielo casi entero, con un sol pálido detrás
        col = mix(col, uFogColor * (1.0 + 0.25 * h), uArena * (0.80 + 0.15 * (1.0 - h)));
        col += vec3(1.0, 0.86, 0.6) * pow(ms, 40.0) * 0.18 * uArena * smoothstep(-0.07, 0.03, uSol.y);

        // 7. Dithering sutil para eliminar bandas de 8 bits en degradados oscuros
        float dither = (hash21(gl_FragCoord.xy + fract(uTime) * 17.0) - 0.5) / 255.0;
        col += dither;

        gl_FragColor = vec4(cvLin(col), 1.0); // el cielo se pinta con colores de pantalla y sale en luz lineal, como todo
      }
    `
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  scene.add(mesh);

  return {
    mesh,
    material: mat,
    radius: skyRadius,
    update(dt) {
      mat.uniforms.uTime.value += dt;
      const E = CICLO.estado, U = mat.uniforms;
      U.uSol.value.fromArray(E.sol);
      U.uMoon.value.fromArray(E.luna);
      U.uDia.value = E.dia;
      U.uTarde.value = E.tarde;
      U.uNoche.value = E.noche;
      if (this.rayo > 0) {
        const t = CIELO_RAYO.dura - (this.rayo -= dt), g = s => t > s ? Math.exp(-(t - s) * 9) : 0; // tres parpadeos
        U.uRayo.value.z = this.rayo > 0 ? CIELO_RAYO.luz * (0.6 * g(0) + g(0.16) + 0.45 * g(0.42)) * (1 - 0.45 * E.dia) : 0;
      }
      if (scene.fog && scene.fog.color) {
        mat.uniforms.uFogColor.value.copy(scene.fog.color);
        mat.uniforms.uDens.value = scene.fog.density;
        mat.uniforms.uArena.value = typeof TORMENTA !== "undefined" ? TORMENTA.k : 0;
      }
      mesh.position.copy(camera.position);
      mesh.visible = typeof escenas === "undefined" || !escenas?.active ? true : !!escenas.active.weather;
    }
  };
})();
/* relámpago lejano y su trueno: se prende un lado del cielo y el trueno llega de ese mismo lado, después (lo llama updAudio cuando llueve) */
const CIELO_RAYO = CONFIG.cielo.rayo;
function cieloRayo(a = Math.random() * 6.283) {
  const x = Math.cos(a), z = Math.sin(a), [de, hasta] = CIELO_RAYO.demora, k = Math.random();
  skyDome.material.uniforms.uRayo.value.set(x, z, 0); skyDome.rayo = CIELO_RAYO.dura;
  audLuego(() => { if (!paused && rain.visible && escenas.current === "superficie") audDesde({ x: st.x + x * 30, y: st.y + 25, z: st.z + z * 30 }, () => sfx("trueno", { v: 1.1 - 0.5 * k }), 6); }, (de + (hasta - de) * k) * 1000); // el más lejano tarda más y suena menos
}
