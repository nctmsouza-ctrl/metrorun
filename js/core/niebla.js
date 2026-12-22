/* Metrorunners · js/core/niebla.js — niebla del mundo: adentro del mapa, una bruma liviana de polvo; en los bordes, un muro de niebla tóxica. La bruma también vela el muro: lo verde solo se nota cerca del límite.
   Cambia los trozos de shader de la niebla de three, así que vale para todos los materiales. El muro se mide sobre el rayo de la mirada:
   cuenta solo los metros que pasan por afuera del rectángulo CONFIG.mundo.nieblaBorde. Va antes de crear cualquier material. Script clásico. */
"use strict";
const NIEBLA_GLSL=(()=>{const B=CONFIG.mundo.nieblaBorde,f=n=>Number(n).toFixed(4),R=(PRUEBA||[]).includes("real")?B.real:B.viejo;
  return `vec3 nieToxica(vec3 c){return c*vec3(${B.tinte.map(f).join()})+vec3(${B.suma.map(f).join()});}
// x: cuánto tapa el muro · y: metros de bruma antes de llegar a él
vec2 nieMuro(vec4 q){vec2 c=q.zw,d=q.xy-c,a=vec2(${f(R.x0)},${f(R.z0)}),b=vec2(${f(R.x1)},${f(R.z1)});float L=length(d);if(L<0.01)return vec2(0.);
 vec2 o=max(a-c,c-b);if(max(o.x,o.y)>${f(B.lejos)})return vec2(0.,L);
 d+=vec2(1e-4)*(1.-step(1e-4,abs(d)));vec2 s=(a-c)/d,t=(b-c)/d,m=min(s,t),n=max(s,t);
 float i=clamp(max(m.x,m.y),0.,1.),j=clamp(min(n.x,n.y),0.,1.);float g=max(j-i,0.)*L;return vec2(1.-exp(-(L-g)*${f(B.espesor)}),g);}
// color del muro visto a través de m metros de bruma de densidad k
vec3 nieVelada(vec3 c,float m,float k){k*=${f(B.velo)};return mix(nieToxica(c),c,1.-exp(-k*k*m*m));}
// c llega y sale en luz lineal; n, el color de la niebla, como se ve en pantalla. En lineal la bruma aclara más lo oscuro: "aire" la recoge a media distancia para que lo lejano no se lave
vec3 nieMundo(vec3 c,vec3 n,float fac,float k,vec4 q){vec2 m=nieMuro(q);return mix(mix(c,cvLin(n),pow(clamp(fac,0.,1.),${f(CONFIG.mundo.luzLineal.aire)})),cvLin(nieVelada(n,m.y,k)),m.x);}
`;})();
// cuánto tapa el muro entre el ojo (cx,cz) y un punto (x,z): la misma cuenta del shader, para las pruebas
function nieblaBorde(cx,cz,x,z,R=CONFIG.mundo.nieblaBorde.real){const B=CONFIG.mundo.nieblaBorde,L=Math.hypot(x-cx,z-cz);if(L<0.01||Math.max(R.x0-cx,cx-R.x1,R.z0-cz,cz-R.z1)>B.lejos)return 0;
  const eje=(a,b,c,d)=>{if(Math.abs(d)<1e-4)d=1e-4;return [(a-c)/d,(b-c)/d].sort((p,q)=>p-q);},X=eje(R.x0,R.x1,cx,x-cx),Z=eje(R.z0,R.z1,cz,z-cz),
    i=clamp(Math.max(X[0],Z[0]),0,1),j=clamp(Math.min(X[1],Z[1]),0,1);return 1-Math.exp(-L*(1-Math.max(j-i,0))*B.espesor);}
if(!SIN_DIBUJO&&THREE.LUZ)Object.assign(THREE.LUZ,CONFIG.mundo.luzLineal.luces); // tools/three/luz.js
if(!SIN_DIBUJO&&THREE.ShaderChunk){const C=THREE.ShaderChunk;
  // vNieB: punto del mundo y ojo, en planta. Salen de la vista porque algunos materiales de three no reciben cameraPosition
  C.fog_pars_vertex="#ifdef USE_FOG\n varying float fogDepth;varying vec4 vNieB;\n#endif\n";
  C.fog_vertex="#ifdef USE_FOG\n fogDepth=-mvPosition.z;vNieB=vec4(((mvPosition.xyz-viewMatrix[3].xyz)*mat3(viewMatrix)).xz,(-viewMatrix[3].xyz*mat3(viewMatrix)).xz);\n#endif\n";
  C.fog_pars_fragment="#ifdef USE_FOG\n uniform vec3 fogColor;varying float fogDepth;varying vec4 vNieB;\n#ifdef FOG_EXP2\n uniform float fogDensity;\n#else\n uniform float fogNear;uniform float fogFar;\n#endif\n"+NIEBLA_GLSL+"#endif\n";
  C.fog_fragment="#ifdef USE_FOG\n#ifdef FOG_EXP2\n float fogFactor=1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth);\n#else\n float fogFactor=smoothstep(fogNear,fogFar,fogDepth),fogDensity=0.;\n#endif\n"+
    " gl_FragColor.rgb=nieMundo(gl_FragColor.rgb,fogColor,fogFactor,fogDensity,vNieB);\n#endif\n";}
