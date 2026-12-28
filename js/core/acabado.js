/* Metrorunners · js/core/acabado.js — acabado de fábrica de todo material sin foto: lo que antes salía liso, como plástico (cajas, barandas, tableros, lámparas),
   lleva grano fino, manchas de uso y aspereza dispareja, por su posición en el objeto. Lo que trae foto, sombreado propio o es transparente no cambia.
   También las orillas de hojas y rejas con el suavizado de bordes. Va después de render.js y antes de crear materiales. Script clásico. */
"use strict";
const ACAB_RUIDO=`float acH(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float acN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(acH(i),acH(i+vec3(1,0,0)),f.x),mix(acH(i+vec3(0,1,0)),acH(i+vec3(1,1,0)),f.x),f.y),mix(mix(acH(i+vec3(0,0,1)),acH(i+vec3(1,0,1)),f.x),mix(acH(i+vec3(0,1,1)),acH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// e: metros en el objeto. El grano fino se apaga de lejos, para que no hierva
// acG: tono parejo que se alarga hacia abajo, como el polvo que escurre · acS: gastado de borde quebrado y suave. Con borde duro y todas del mismo porte parecía camuflaje
const ACAB_COLOR=`float acL=1.-smoothstep(6.,22.,length(vViewPosition));float acG=acN(vAcab*1.5)*.62+acN(vAcab*vec3(19.,1.1,19.)+9.)*.38,acF=mix(.5,acN(vAcab*46.+3.),acL);
float acS=smoothstep(.5,.84,acN(vAcab*3.4+20.)*.42+acN(vAcab*19.+4.)*.34+acF*.24);
diffuseColor.rgb*=mix(1.08,.76,smoothstep(.22,.82,acG))*(1.+(acF-.5)*.16);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.55+vec3(.05,.036,.024),acS*.5);`,
  ACAB_RUGO=`roughnessFactor=clamp(roughnessFactor+(acG-.45)*.34+acS*.22+(acF-.5)*.1,.08,1.);`;
// nada queda blanco ni parejo después de años al sol: lo claro se pone crema y los colores se apagan un poco (paredes, letreros y todo lo pintado del mapa)
const CLARO_VIEJO="diffuseColor.rgb*=mix(vec3(1.),vec3(.68,.65,.575),smoothstep(.5,.92,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b))));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.96,.88)*dot(diffuseColor.rgb,vec3(.3,.59,.11)),.13);";
// ACAB_LUGAR: pieza juntada con otras (lotes-juntos.js); guarda dónde quedaba en la suya, para llevar las mismas manchas
function acabadoSombrea(s,mundo){if(s.vertexShader.includes("vAcab"))return; // ya lo lleva
  s.vertexShader="varying vec3 vAcab;\n#ifdef ACAB_LUGAR\nattribute vec3 acLugar;\n#endif\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
{mat4 acM=modelMatrix;
#ifdef USE_INSTANCING
acM=acM*instanceMatrix;
#endif
#ifdef USE_BATCHING
acM=acM*batchingMatrix;
#endif
vAcab=${mundo?"(acM*vec4(position,1.)).xyz":"position*vec3(length(acM[0].xyz),length(acM[1].xyz),length(acM[2].xyz))+7."};
#ifdef ACAB_LUGAR
vAcab=acLugar+7.;
#endif
}`);
  s.fragmentShader="varying vec3 vAcab;\n"+ACAB_RUIDO+s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n"+ACAB_COLOR).replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\n"+ACAB_RUGO);}
const acabadoVa=m=>!m.isMeshBasicMaterial&&!m.map&&!m.normalMap&&!m.transparent&&!m.userData.liso&&!(m.emissive&&m.emissiveIntensity>0&&m.emissive.r+m.emissive.g+m.emissive.b>0.9);
if(!SIN_DIBUJO&&THREE.MeshStandardMaterial)for(const p of [THREE.MeshStandardMaterial.prototype,THREE.MeshLambertMaterial.prototype]){
  p.onBeforeCompile=function(s){if(acabadoVa(this))acabadoSombrea(s,false);};p.customProgramCacheKey=function(){return this.onBeforeCompile.toString()+(acabadoVa(this)?"|acabado":"");};}
// hojas, mallas y rejas recortadas: con muestras múltiples el borde sale fino en vez de aserrado, y de lejos no se deshacen
function acabadoBordes(raiz){const v=new Set();raiz.traverse(o=>{for(const m of [].concat(o.material||[]))if(m.alphaTest>0&&!m.transparent&&!m.alphaToCoverage&&!v.has(m)){v.add(m);m.alphaToCoverage=true;m.needsUpdate=true;}});return v.size;}
// lo que queda justo a la misma altura parpadea: cada suelo se empuja un poco hacia atrás según qué va debajo de qué
// dos piezas del mismo material y distinto color también se separan: el color decide cuál queda delante (a 50 m equivale a menos de 2 cm). JUNTADA: piezas que venían de materiales distintos (lotes-juntos.js, metro-acabado.js); ahí manda el orden en que van, como cuando estaban sueltas
if(!SIN_DIBUJO&&THREE.ShaderChunk)THREE.ShaderChunk.project_vertex+="\n#if ( defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) ) && ! defined( JUNTADA )\ngl_Position.z-=gl_Position.w*fract(dot(color.rgb,vec3(70.9,4.4,81.29)))*1.6e-6;\n#endif\n";
// JUNTA_RM: piezas juntadas que brillan distinto; cada vértice trae su roughness y su metalness
if(!SIN_DIBUJO&&THREE.ShaderChunk){const C=THREE.ShaderChunk,si=s=>"\n#ifdef JUNTA_RM\n"+s+"\n#endif\n";
  C.color_pars_vertex+=si("attribute vec2 junRM;varying vec2 vJunRM;");C.color_vertex+=si("vJunRM=junRM;");C.roughnessmap_pars_fragment+=si("varying vec2 vJunRM;");C.roughnessmap_fragment+=si("roughnessFactor=vJunRM.x;");C.metalnessmap_fragment+=si("metalnessFactor=vJunRM.y;");}
const ACAB_CAPA={VR_TIE:4,VR_PAS:3.5,VR_BAL:3,LJ_MEM:3,G:2.5,PZ_ASF:2,PZ_PAR:1.5,PZ_HOR:1,R:0.5,Q:0.5};
function acabadoCapas(){for(const k in ACAB_CAPA)for(const q in MATB)if(q===k||q.startsWith(k+"|"))acabadoCapa(MATB[q],ACAB_CAPA[k]);acabadoCapa(floor.material,5);}
// materiales distintos con el mismo color: cada uno queda un pasito más atrás (a 50 m, 1,5 mm por paso)
function acabadoPasos(M){let n=1;for(const k in M){const m=M[k];if(m&&m.isMaterial&&!m.polygonOffset&&!m.transparent){m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=n++;m.needsUpdate=true;}}}
function acabadoCapa(m,n){if(!m||m.polygonOffset)return;m.polygonOffset=true;m.polygonOffsetFactor=n*0.5;m.polygonOffsetUnits=n*2;m.needsUpdate=true;}
// caja con los cantos matados (hasta 2 cm): la luz corre por el filo y deja de verse como un cubo. Mismas medidas que BoxGeometry
function cajaBisel(w,h,d,b=Math.min(0.02,Math.min(w,h,d)*0.16)){if(SIN_DIBUJO)return new THREE.BoxGeometry(w,h,d);
  const S=[w/2,h/2,d/2],P=[],N=[],U=[],I=[],id=(e,s)=>e*8+(s[0]>0?1:0)+(s[1]>0?2:0)+(s[2]>0?4:0);
  for(let e=0;e<3;e++)for(let k=0;k<8;k++){const s=[k&1?1:-1,k&2?1:-1,k&4?1:-1],p=s.map((v,i)=>v*(S[i]-(i===e?0:b)));P.push(...p);N.push(...[0,1,2].map(i=>i===e?s[i]:0));U.push(p[e===0?2:0]/w+0.5,p[e===1?2:1]/h+0.5);}
  const V=i=>P.slice(i*3,i*3+3),tri=(a,q,c)=>{const A=V(a),B=V(q),C=V(c),u=B.map((v,i)=>v-A[i]),v=C.map((x,i)=>x-A[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    n[0]*(A[0]+B[0]+C[0])+n[1]*(A[1]+B[1]+C[1])+n[2]*(A[2]+B[2]+C[2])>0?I.push(a,q,c):I.push(a,c,q);},cua=(a,q,c,e)=>{tri(a,q,c);tri(a,c,e);};
  for(let e=0;e<3;e++){const f=(e+1)%3,g=(e+2)%3;for(const x of [-1,1]){const p=(y,z)=>{const s=[0,0,0];s[e]=x;s[f]=y;s[g]=z;return id(e,s);};cua(p(-1,-1),p(1,-1),p(1,1),p(-1,1));
      for(const y of [-1,1]){const s=z=>{const q=[0,0,0];q[e]=x;q[f]=y;q[g]=z;return q;};cua(id(e,s(-1)),id(f,s(-1)),id(f,s(1)),id(e,s(1)));}}}
  for(let k=0;k<8;k++)tri(k,8+k,16+k);
  const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(P,3));G.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));G.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));G.setIndex(I);return G;}
// pedazo de hormigón quebrado que cabe en w × h × d; siempre el mismo
function rocaGeo(w,h,d){if(SIN_DIBUJO)return new THREE.BoxGeometry(w,h,d);const g=new THREE.IcosahedronGeometry(0.5,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],k=0.86+0.32*_pbrHash(Math.round(v[0]*97),Math.round(v[1]*89+v[2]*71),5);p.setXYZ(i,clamp(v[0]*k*1.25,-0.5,0.5)*w,clamp(v[1]*k*1.25,-0.5,0.5)*h,clamp(v[2]*k*1.25,-0.5,0.5)*d);}
  g.computeVertexNormals();return g;}
