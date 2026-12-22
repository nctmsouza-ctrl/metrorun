// Three.js actual empaquetado como el global THREE de siempre (lo arma tools/empaquetar-three.js → vendor/three.min.js).
// Los scripts del juego siguen siendo clásicos. Aquí va todo lo que mantiene la imagen de la Alfa, hecha con r128:
// fuerza de las luces, caída con la distancia y una sola transformación de UV por material; y la luz en espacio lineal (luz.js).
import * as T from 'three';
import { LUZ, GLSL } from 'cv-luz';
import { N8AOPass } from 'n8ao-fuente'; // oclusión ambiental (CC0), la usa js/core/postproceso.js

// Three no toca los colores al crearlos ni al leer las fotos: los convierten los sombreados de más abajo, justo antes de alumbrar. Así todo lo que
// pinta el desgaste (edificios-fotos.js, veredas-acabado.js, jefes-piel.js…) trabaja con colores de pantalla. Al dibujar directo en un lienzo, Three convierte solo.
T.ColorManagement.enabled = false;
const THREE = { ...T, N8AOPass, LUZ, LUZ_GLSL: GLSL };

// las texturas parten procedurales y después reciben una foto: ahora la memoria de video se reserva con un tamaño fijo, así que
// al cambiar de medida hay que pedirla de nuevo; y una textura de datos que recibe una foto pasa a ser una textura normal
Object.defineProperty(T.Texture.prototype, 'image', { configurable: true,
  get() { return this.source.data; },
  set(v) {
    const a = this.source.data; this.source.data = v;
    if (this.isDataTexture && v && v.tagName) { this.isDataTexture = false; this.dispose(); }
    else if (a && v && (a.width !== v.width || a.height !== v.height)) this.dispose();
  } });

const C = THREE.ShaderChunk;
function cambia(trozo, a, b) {
  if (!C[trozo].includes(a)) throw new Error(`Three cambió el trozo ${trozo}: no está «${a}» (tools/three/entrada.js)`);
  C[trozo] = C[trozo].replaceAll(a, b);
}
// ---- luz en espacio lineal ----
C.common += '\n' + GLSL;
for (const k of ['physical', 'lambert', 'phong']) C[`lights_${k}_fragment`] = 'diffuseColor.rgb = cvLin( diffuseColor.rgb );\ntotalEmissiveRadiance = cvLin( totalEmissiveRadiance );\n' + C[`lights_${k}_fragment`];
for (const v of ['return PI * envMapColor.rgb * envMapIntensity;', 'return envMapColor.rgb * envMapIntensity;']) cambia('envmap_physical_pars_fragment', v, v.replace('envMapColor.rgb * envMapIntensity', 'cvLin( envMapColor.rgb * envMapIntensity )'));
// lo que no recibe luz (letreros, brillos, partículas) pasa a lineal al final; CV_MEZCLA: 1 transparente, 2 se suma (lo pone tools/empaquetar-three.js)
cambia('opaque_fragment', 'gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `#if CV_MEZCLA == 1
diffuseColor.a = cvAlfa( diffuseColor.a, cvPinta );
#elif CV_MEZCLA == 2
diffuseColor.a = pow( clamp( diffuseColor.a, 0.0, 1.0 ), 2.2 );
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);
C.opaque_fragment = `#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG ) || defined( TOON ) || defined( MATCAP )
#define CV_CON_LUZ
#endif
#ifdef CV_CON_LUZ
vec3 cvPinta = cvGam( outgoingLight );
#else
vec3 cvPinta = outgoingLight;outgoingLight = cvLin( outgoingLight );
#endif
` + C.opaque_fragment;
// la niebla se mezcla antes de convertir a pantalla, no después
for (const k in T.ShaderLib) { const q = T.ShaderLib[k], a = '#include <colorspace_fragment>', b = '#include <fog_fragment>', t = q.fragmentShader;
  if (t && t.includes(a) && t.includes(b)) q.fragmentShader = t.replace(a, '').replace(b, b + '\n\t' + a); }

// luces "antiguas": r128 multiplicaba por PI y apagaba la luz hasta cero justo en su alcance
const L = 'lights_pars_begin';
cambia(L, 'vec3 irradiance = ambientLightColor;', 'vec3 irradiance = ambientLightColor * PI;');
cambia(L, 'light.color = directionalLight.color;', 'light.color = directionalLight.color * PI;');
cambia(L, 'light.color = pointLight.color;', 'light.color = pointLight.color * PI;');
cambia(L, 'light.color = spotLight.color * spotAttenuation;', 'light.color = spotLight.color * spotAttenuation * spotAttenuation * PI;');
cambia(L, 'vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );', 'vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight ) * PI;');
cambia(L, 'float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );',
  'if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) return pow( saturate( 1.0 - lightDistance / cutoffDistance ), decayExponent * 1.9 );\n\treturn 1.0;\n\tfloat distanceFalloff = 1.0;');

// la tela, el suelo y los muros no pierden luz por el brillo de su superficie (los Three nuevos descuentan 4 a 5 %: todo salía más oscuro)
const F = 'lights_physical_pars_fragment';
cambia(F, 'irradiance * specularBRDF * material.multiScatteringCompensation', 'irradiance * specularBRDF');
cambia(F, 'irradiance * diffuseBRDF * ( 1.0 - F )', 'irradiance * diffuseBRDF');
cambia(F, 'BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering )', 'BRDF_Lambert( material.diffuseContribution )');

// r128 usaba una sola UV por material, con la transformación de la primera textura de esta lista; los sombreados del juego la llaman vUv
const ORDEN = [['MAP', 'map'], ['NORMALMAP', 'normalMap'], ['ROUGHNESSMAP', 'roughnessMap'], ['METALNESSMAP', 'metalnessMap'], ['ALPHAMAP', 'alphaMap'], ['EMISSIVEMAP', 'emissiveMap']];
const si = f => ORDEN.map(([d, n], i) => `#${i ? 'elif' : 'if'} defined( USE_${d} )\n${f(d, n)}\n`).join('') + '#endif\n';
const V = n => 'v' + n[0].toUpperCase() + n.slice(1) + 'Uv';
for (const [d, n] of ORDEN) cambia('uv_vertex', `${n}Transform * vec3( ${d}_UV, 1 )`, 'CV_UVT * vec3( uv, 1 )');
C.uv_pars_vertex += si((d, n) => `#define CV_UVT ${n}Transform`);
C.uv_pars_fragment += '#if ! defined( USE_UV ) && ! defined( USE_ANISOTROPY )\n' + si((d, n) => `#define vUv ${V(n)}`) + '#endif\n';

globalThis.THREE = THREE;
