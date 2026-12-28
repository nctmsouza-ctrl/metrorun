// Arma vendor/three.min.js con el Three.js de node_modules: un solo archivo clásico que deja el global THREE.
// Uso: npm run three   (después de cambiar la versión de three o tools/three/entrada.js)
const esbuild = require('esbuild'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SRC = fs.realpathSync(path.join(ROOT, 'node_modules/three/src')); // node_modules puede ser un enlace
// Cambios al código de Three sin otra entrada posible. Si una versión nueva mueve estas líneas, falla aquí y no en silencio en el juego.
const SOLO = '( material.isMeshStandardMaterial || material.isMeshLambertMaterial || material.isMeshPhongMaterial ) ? scene.environment : null';
const PARCHES = {
  // el entorno de la escena alumbra solo a los materiales estándar, y cada uno con su envMapIntensity (así era en r128)
  'renderers/WebGLRenderer.js': [[SOLO, 'material.isMeshStandardMaterial ? scene.environment : null', 2],
    ['m_uniforms.envMapIntensity.value = scene.environmentIntensity;', 'if ( m_uniforms.envMapIntensity ) m_uniforms.envMapIntensity.value = material.envMapIntensity * scene.environmentIntensity;', 1],
    // luz que rebota (js/core/rebote.js): los mismos uniformes para todo material con luz
    ['uniforms.ambientLightColor.value = lights.state.ambient;', 'uniforms.ambientLightColor.value = lights.state.ambient;\n\t\t\t\tif ( globalThis.CV_REBOTE ) Object.assign( uniforms, globalThis.CV_REBOTE );', 1],
    // los lotes seguidos que comparten búferes (js/mundo/lotes-juntos.js) van en una sola orden, en el mismo orden de siempre
    ['if ( object.layers.test( camera.layers ) ) {\n\n\t\t\t\t\trenderObject( object, scene, camera, geometry, material, group );', `if ( object.layers.test( camera.layers ) ) {

					cvN = 0;
					if ( object.cvLote && extensions.has( 'WEBGL_multi_draw' ) ) {

						let j = i;
						for ( ; j < l && cvN < 4096; j ++ ) {

							const o = renderList[ j ].object;
							if ( o.cvLote !== object.cvLote || renderList[ j ].material !== renderItem.material || ! o.layers.test( camera.layers ) ) break;
							const r = o.geometry.drawRange;
							cvIni[ cvN ] = r.start * 4;
							cvCta[ cvN ++ ] = r.count;

						}

						i = j - 1;
						if ( cvN > 9 ) cvN = cvJunta( cvN );

					}

					renderObject( object, scene, camera, geometry, material, group );
					cvN = 0;`, 1],
    ['function renderObjects( renderList, scene, camera ) {', `let cvN = 0;\n\t\tconst cvIni = new Int32Array( 4096 ), cvCta = new Int32Array( 4096 );
		// en Windows cada trozo se paga como un dibujo: los que quedaron uno al lado del otro en el búfer se piden como uno solo. Son los mismos triángulos.
		// Los 8 más cercanos siguen de adelante hacia atrás, porque tapan a los demás
		function cvJunta( n ) {

			for ( let a = 9; a < n; a ++ ) {

				const s = cvIni[ a ], c = cvCta[ a ];
				let b = a - 1;
				for ( ; b >= 8 && cvIni[ b ] > s; b -- ) {

					cvIni[ b + 1 ] = cvIni[ b ];
					cvCta[ b + 1 ] = cvCta[ b ];

				}

				cvIni[ b + 1 ] = s;
				cvCta[ b + 1 ] = c;

			}

			let k = 8;
			for ( let a = 9; a < n; a ++ ) {

				if ( cvIni[ a ] === cvIni[ k ] + cvCta[ k ] * 4 ) cvCta[ k ] += cvCta[ a ];
				else {

					k ++;
					cvIni[ k ] = cvIni[ a ];
					cvCta[ k ] = cvCta[ a ];

				}

			}

			return k + 1;

		}

		function renderObjects( renderList, scene, camera ) {`, 1],
    ['if ( object.isBatchedMesh ) {\n\n\t\t\t\tif ( ! ext', 'if ( cvN > 1 ) {\n\n\t\t\t\trenderer.renderMultiDraw( cvIni, cvCta, cvN );\n\n\t\t\t} else if ( object.isBatchedMesh ) {\n\n\t\t\t\tif ( ! ext', 1],
    // lo transparente que se ve por los dos lados (vidrios) va en dos pasadas, atrás y adelante. Three buscaba el programa de cada una desde cero en cada cuadro; aquí se guardan los dos y se buscan de nuevo solo si algo cambió
    ...['BackSide', 'FrontSide'].map(k => [`material.side = ${k};\n\t\t\t\tmaterial.needsUpdate = true;\n\t\t\t\t_this.renderBufferDirect( camera, scene, geometry, material, object, group );`, `cvUnLado( ${k}, camera, scene, geometry, material, object, group );`, 1]),
    ['function renderObject( object, scene, camera, geometry, material, group ) {', `function cvUnLado( lado, camera, scene, geometry, material, object, group ) {

			const p = properties.get( material ), q = p.cvLado && p.cvLado[ lado ];
			const sirve = q !== undefined && q !== null && p.__version === material.version && p.lightsStateVersion === q.luces;
			material.side = lado;
			if ( sirve ) {

				p.currentProgram = q.programa;
				p.uniformsList = q.lista;

			} else {

				material.needsUpdate = true;
				if ( lado === BackSide ) p.cvLado = null; // lo guardado del otro lado tampoco vale

			}

			_this.renderBufferDirect( camera, scene, geometry, material, object, group );
			if ( p.__version !== material.version ) p.cvLado = null; // no alcanzó a dibujarse (js/core/puerta.js)
			else if ( ! sirve || p.currentProgram !== q.programa || p.lightsStateVersion !== q.luces ) {

				if ( sirve || ! p.cvLado ) p.cvLado = {};
				p.cvLado[ lado ] = { programa: p.currentProgram, lista: p.uniformsList, luces: p.lightsStateVersion };

			}

		}

		function renderObject( object, scene, camera, geometry, material, group ) {`, 1]],
  'renderers/webgl/WebGLPrograms.js': [[SOLO, 'material.isMeshStandardMaterial ? scene.environment : null', 1],
    // cómo se mezcla lo transparente, para que el sombreado ajuste su opacidad (tools/three/luz.js)
    ['defines: material.defines,', 'defines: { ...material.defines, CV_MEZCLA: material.blending === 2 ? 2 : material.blending === 1 && material.transparent ? 1 : 0 },', 1]],
  // las listas de números (sombra, luz que rebota, viento…) se mandan a la tarjeta solo si cambiaron, igual que Three ya hace con los valores sueltos: se repetían en cada material
  'renderers/webgl/WebGLUniforms.js': [['function setValueV1fArray( gl, v ) {', 'function setValueV1fArray( gl, v ) {\n\tif ( igualCV( this.cache, v ) ) return;', 1],
    ...['2fv', '3fv', '4fv'].map(k => [`gl.uniform${k}( this.addr, data );`, `if ( ! igualCV( this.cache, data ) ) gl.uniform${k}( this.addr, data );`, 1]),
    ...['3fv', '4fv'].map(k => [`gl.uniformMatrix${k}( this.addr, false, data );`, `if ( ! igualCV( this.cache, data ) ) gl.uniformMatrix${k}( this.addr, false, data );`, 1]),
    ['function arraysEqual( a, b ) {', 'function igualCV( c, v ) { if ( arraysEqual( c, v ) ) return true; c.length = v.length; copyArray( c, v ); return false; }\n\nfunction arraysEqual( a, b ) {', 1]],
  // las luces, sumadas, pasan a lineal (tools/three/luz.js)
  'renderers/webgl/WebGLLights.js': [['function WebGLLights(', 'import { luzLineal } from \'cv-luz\';\nfunction WebGLLights(', 1],
    ['state.ambient[ 2 ] = b;', 'state.ambient[ 2 ] = b;\n\t\tluzLineal( state, hemiLength, directionalLength, pointLength, spotLength );', 1],
    // en qué capa del mapa de rebote.js está lo que ve cada ampolleta: viaja sumada a su caída
    ['uniforms.decay = light.decay;', 'uniforms.decay = light.decay + 10 * ( light.cvCanal || 0 );', 2]],
  // el fondo liso también, cuando no se dibuja directo en el lienzo
  'renderers/webgl/WebGLBackground.js': [['color.getRGB( _rgb, getUnlitUniformColorSpace( renderer ) );', 'color.getRGB( _rgb, getUnlitUniformColorSpace( renderer ) );\n\t\tif ( renderer.getRenderTarget() !== null ) SRGBToLinearCV( _rgb );', 1],
    ['function WebGLBackground(', 'const SRGBToLinearCV = c => { for ( const k in c ) c[ k ] = c[ k ] <= 0.04045 ? c[ k ] / 12.92 : ( ( c[ k ] + 0.055 ) / 1.055 ) ** 2.4; };\nfunction WebGLBackground(', 1]]
};
const hechos = new Set();
const parches = { name: 'parches', setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(SRC, 'Three.js') }));
  b.onResolve({ filter: /^cv-luz$/ }, () => ({ path: path.join(__dirname, 'three/luz.js') }));
  b.onResolve({ filter: /^three\/examples\// }, a => ({ path: path.join(ROOT, 'node_modules', a.path) }));
  // N8AO desde su código fuente; su versión para la biblioteca postprocessing no se usa y queda fuera
  b.onResolve({ filter: /^n8ao-fuente$/ }, () => ({ path: path.join(ROOT, 'node_modules/n8ao/src/N8AOPass.js') }));
  b.onResolve({ filter: /N8AOPostPass\.js$/ }, () => ({ path: 'nada', namespace: 'nada' }));
  b.onLoad({ filter: /.*/, namespace: 'nada' }, () => ({ contents: 'export class N8AOPostPass {}' }));
  b.onLoad({ filter: /WebGL(Renderer|Programs|Lights|Background|Uniforms)\.js$/ }, a => {
    const k = path.relative(SRC, a.path).replace(/\\/g, '/'); let t = fs.readFileSync(a.path, 'utf8').replace(/\r\n/g, '\n');
    for (const [x, y, n] of PARCHES[k] || []) {
      const v = t.split(x).length - 1; if (v !== n) throw new Error(`${k}: se esperaban ${n} y hay ${v} de «${x.slice(0, 60)}…»`);
      t = t.replaceAll(x, y);
    }
    hechos.add(k); return { contents: t, loader: 'js' };
  });
} };
const v = JSON.parse(fs.readFileSync(path.join(SRC, '../package.json'), 'utf8')).version;
esbuild.build({
  entryPoints: [path.join(__dirname, 'three/entrada.js')], outfile: path.join(ROOT, 'vendor/three.min.js'),
  bundle: true, minify: true, format: 'iife', footer: { js: 'if(typeof module==="object"&&module.exports)module.exports=globalThis.THREE;' }, target: 'es2022', legalComments: 'none', plugins: [parches],
  banner: { js: `/* Three.js ${v} · MIT · Copyright 2010-2026 Three.js Authors · incluye N8AO (CC0) · armado con npm run three */` }
}).then(() => {
  for (const k in PARCHES) if (!hechos.has(k)) throw new Error('parche sin aplicar: ' + k);
  console.log(`vendor/three.min.js · Three ${v} · ${(fs.statSync(path.join(ROOT, 'vendor/three.min.js')).size / 1024).toFixed(0)} KB`);
}).catch(e => { console.error(e.message); process.exit(1); });
