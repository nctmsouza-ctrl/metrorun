/* Metrorunners · js/mundo/cielo.js — cúpula de cielo nocturno procedural de Santiago / Maipú.
   Radio ajustado dentro de camera.far (720 < 900 m) con renderOrder -1000 y depthWrite false,
   acople exacto al color de niebla en el horizonte, nubes en dos capas con resplandor urbano,
   luna con detalle y halo alineada con la luz direccional, estrellas circulares y silueta sutil de la Cordillera al oriente (+X). */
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
      uFogColor: { value: fogCol }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      uniform float uTime;
      uniform vec3 uMoon;
      uniform vec3 uFogColor;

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

        // 1. Gradiente nocturno profundo acoplado al color de niebla en la base
        vec3 zenith = vec3(0.014, 0.028, 0.068);
        vec3 midSky = vec3(0.036, 0.072, 0.135);
        vec3 lowSky = mix(uFogColor, vec3(0.062, 0.115, 0.185), 0.55);

        vec3 col = mix(lowSky, midSky, smoothstep(0.02, 0.28, h));
        col = mix(col, zenith, smoothstep(0.24, 0.86, h));

        // 2. Resplandor urbano apagado sobre la bruma (sodio lejano, ceniza y humo de incendios)
        float domeBand = smoothstep(0.0, 0.07, d.y) * exp(-h * 6.5);
        float azWave = 0.5 + 0.5 * sin(az * 2.0 - 0.5);
        vec3 citySlate = vec3(0.07, 0.10, 0.14);
        vec3 cityWarm  = vec3(0.18, 0.12, 0.08);
        vec3 cityAsh   = vec3(0.14, 0.09, 0.07);
        vec3 urbanGlow = mix(citySlate, mix(cityWarm, cityAsh, 0.5 + 0.5 * cos(az * 3.0 + 1.1)), azWave);
        col += urbanGlow * domeBand * 0.36;

        // 3. Luna con detalle de mares lunares y corona atmosférica (alineada con sunL)
        float md = max(dot(d, uMoon), 0.0);
        float moonCorona = pow(md, 14.0) * 0.14 + pow(md, 96.0) * 0.28;
        col += vec3(0.42, 0.62, 0.88) * moonCorona * smoothstep(0.0, 0.12, d.y);

        float moonDisc = smoothstep(0.9987, 0.9993, md);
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
          float maskLow = smoothstep(0.43, 0.78, cLow) * smoothstep(0.03, 0.20, d.y);

          cloudCover = clamp(maskLow * 0.85 + maskHigh * 0.45, 0.0, 1.0);

          // Estrellas circulares en proyección estereográfica conforme (cero costura en 360° y cero pellizco en cenit)
          vec2 skyUv = d.xz / (1.0 + max(d.y, 0.0));
          float starVis = (1.0 - cloudCover * 0.92) * smoothstep(0.09, 0.40, h) * (1.0 - moonDisc);
          if (starVis > 0.01) {
            vec3 stars = starLayer(skyUv, 52.0, 0.968, uTime) * 0.82
                       + starLayer(skyUv + vec2(0.37, 0.19), 96.0, 0.980, uTime * 1.15) * 0.56;
            col += stars * starVis;
          }

          // Iluminación de nubes: vientre teñido por la ciudad + borde plateado cerca de la luna
          float moonRim = pow(md, 8.0) * smoothstep(0.2, 0.8, 1.0 - maskLow * 0.6);
          vec3 cloudDark = vec3(0.022, 0.042, 0.078);
          vec3 cloudUnder = mix(vec3(0.065, 0.13, 0.195), urbanGlow * 0.75 + vec3(0.05, 0.08, 0.12), 0.55);
          vec3 lowCol = mix(cloudDark, cloudUnder, exp(-h * 3.2)) + vec3(0.28, 0.40, 0.58) * moonRim * 0.55;
          vec3 highCol = mix(vec3(0.04, 0.075, 0.135), vec3(0.16, 0.24, 0.36), pow(md, 4.0) * 0.7);

          col = mix(col, highCol, maskHigh * 0.42);
          col = mix(col, lowCol, maskLow * 0.72);
        }

        // 5. Silueta distante y atmosférica de la Cordillera de los Andes hacia el oriente (+X, continua en 360°)
        float eastMask = smoothstep(-0.15, 0.55, d.x);
        vec2 mCoord = vec2(d.z, d.x);
        float ridge = 0.018
          + 0.052 * fbm(mCoord * 3.6 + vec2(1.8, 2.3))
          + 0.020 * noise(mCoord * 11.5 + vec2(5.1, -1.4));
        ridge *= (0.32 + 0.68 * eastMask);
        float mtnMask = (1.0 - smoothstep(ridge - 0.008, ridge + 0.012, d.y)) * smoothstep(-0.02, 0.015, d.y);
        vec3 mtnCol = mix(uFogColor * 0.82, vec3(0.032, 0.058, 0.102), 0.42);
        col = mix(col, mtnCol, mtnMask * 0.78);

        // 6. Acople exacto al color de niebla bajo y en el horizonte (cero corte visible detrás de edificios)
        float horizonBlend = 1.0 - smoothstep(-0.01, 0.085, d.y);
        col = mix(col, uFogColor, horizonBlend);

        // 7. Dithering sutil para eliminar bandas de 8 bits en degradados oscuros
        float dither = (hash21(gl_FragCoord.xy + fract(uTime) * 17.0) - 0.5) / 255.0;
        col += dither;

        gl_FragColor = vec4(max(col, 0.0), 1.0);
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
      if (scene.fog && scene.fog.color) {
        mat.uniforms.uFogColor.value.copy(scene.fog.color);
      }
      mesh.position.copy(camera.position);
      mesh.visible = typeof escenas === "undefined" || !escenas?.active ? true : !!escenas.active.weather;
    }
  };
})();
