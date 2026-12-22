/* Metrorunners · js/juego/gente-trama.js — el acabado de cerca de la gente del lore y de los trajes: trama de la tela, grano del cuero y brillo de cada material.
   La textura horneada de cada cuerpo no alcanza para el hilo de la tela, y sin él todos parecían de plasticina. Aquí se repite una foto de tela o de cuero
   encima del cuerpo en su postura de armado (no se resbala al moverse). Qué material es cada punto viene en el canal azul de su textura de material,
   en pasos de 0,08 (tools/blender/npc/gente.py, CLASE; tools/blender/trajes/taller.py, _TRAMA): 0 tela · 1 mezclilla · 2 punto · 3 cuero · 4 piel · 5 liso · 6 pelo · de 0,6 para arriba, metal.
   Las fotos están en modelos/trajes/trama.js (las arma tools/texturas/gente.py) y se piden con la primera persona. Script clásico; va antes de trajes.js. */
"use strict";
// paso: metros que cubre la foto · rel: cuánto levanta el hilo · luz: claros y oscuros · grueso: la misma trama ampliada, para que la tela se lea a unos metros
// espe: reflejo de tela, cuero, piel, liso y metal · borde: luz fría del contorno (los demás personajes llevan PGLB.borde)
const TRAMA={paso:[0.17,0.15,0.13,0.2],rel:[1,1,1.3,0.9],luz:[1,1.1,1.1,0.8],grueso:{veces:0.23,luz:0.5,rel:0.35},espe:[0.25,0.45,0.35,0.5,0.75],borde:0.1,tex:{value:null},pide:null};
function tramaPide(){
  return TRAMA.pide||(TRAMA.pide=new Promise((ok,mal)=>{const s=document.createElement("script");s.src="modelos/trajes/trama.js";s.onload=()=>{s.remove();ok();};s.onerror=()=>mal(new Error("falta modelos/trajes/trama.js"));document.head.appendChild(s);})
    .then(async()=>{const im=new Image();im.src=GENTE_TRAMA;await im.decode();const L=im.width,n=im.height/L,c=document.createElement("canvas");c.width=L;c.height=im.height;
      const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);const t=new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0,0,L,im.height).data.buffer),L,L,n);
      t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;TRAMA.tex.value=t;}));
}
const TRAMA_V=`varying vec3 trP,trN;varying mat3 trM;
`,TRAMA_F=(()=>{const l=a=>"float["+a.length+"]("+a.map(x=>x.toFixed(4)).join(",")+")";return `varying vec3 trP,trN;varying mat3 trM;uniform highp sampler2DArray trT;float trE=1.;
const float TRPASO[4]=${l(TRAMA.paso)};const float TRREL[4]=${l(TRAMA.rel)};const float TRLUZ[4]=${l(TRAMA.luz)};
// relieve (en ejes del cuerpo) y claros y oscuros de la capa c, proyectada por los tres lados
vec4 trama(vec3 p,vec3 w,float c){vec3 a=texture(trT,vec3(p.zy,c)).rgb*2.-1.,b=texture(trT,vec3(p.xz,c)).rgb*2.-1.,d=texture(trT,vec3(p.xy,c)).rgb*2.-1.;
 return vec4(w.y*b.x+w.z*d.x,w.x*a.y+w.z*d.y,w.x*a.x+w.y*b.y,w.x*a.z+w.y*b.z+w.z*d.z);}
`;})(),TRAMA_N=(()=>{const g=TRAMA.grueso,e=TRAMA.espe.map(x=>x.toFixed(3));return `
 if(k<5.){int i=int(min(k,3.));float piel=step(3.5,k),pc=piel>0.?.09:TRPASO[i];vec3 w=pow(abs(normalize(trN)),vec3(4.));w/=w.x+w.y+w.z;
  vec4 f=trama(trP/pc,w,float(i)),h=trama(trP/pc*${g.veces.toFixed(3)}+.37,w,float(i));float fr=1.-.72*piel;
  float l=(f.w+h.w*${g.luz.toFixed(3)})*TRLUZ[i]*fr;diffuseColor.rgb*=max(0.,1.+l);roughnessFactor=clamp(roughnessFactor-l*.35,.05,1.);
  normal=normalize(normal+trM*((f.xyz+h.xyz*${g.rel.toFixed(3)})*TRREL[i]*(1.-.6*piel)));trE=k<2.5?${e[0]}:k<3.5?${e[1]}:${e[2]};
  if(k<2.5){float o=1.-saturate(dot(normal,normalize(vViewPosition)));diffuseColor.rgb*=1.+.3*o*o*o;}} // pelusa: el canto de la tela se aclara mate, no brilla
 else if(k>5.5&&k<6.5&&q<.54){vec3 w=pow(abs(normalize(trN)),vec3(4.));w/=w.x+w.y+w.z;vec4 f=trama(trP*vec3(1.,.1,1.)/.07,w,0.)+trama(trP*vec3(1.,.16,1.)/.2,w,0.); // pelo: hebras a lo largo
  diffuseColor.rgb*=max(.25,1.+f.w*1.3);normal=normalize(normal+trM*(f.xyz*vec3(1.4,.2,1.4)));trE=.55;}
 else trE=k<6.?${e[3]}:${e[4]};}
`;})();
// de dónde sale el material de cada punto. voc: el cuerpo de una vocación no trae las clases en su textura; la tela se reconoce por lo mate, y lo demás queda liso
const TRAMA_CLASE={gente:"{float q=texture2D(metalnessMap,vMetalnessMapUv).b,k=floor(q/.08+.5);metalnessFactor=smoothstep(.52,.59,q)*q;",
  voc:"{vec4 cl=texture2D(metalnessMap,vMetalnessMapUv);float q=0.,k=cl.b>.1?7.:cl.g>.84?0.:5.;"};
// lo suma al material de un cuerpo o de las piezas de un traje (matPiel) antes de que se dibuje por primera vez. voc: es el cuerpo de una vocación
function tramaPone(g,m=matPiel(g),voc=false){const antes=m.onBeforeCompile,clave=m.customProgramCacheKey.bind(m);if(m.userData.trama)return tramaPide();m.userData.trama=true;
  m.onBeforeCompile=(sh,r)=>{antes(sh,r);if(!m.map)return;sh.uniforms.trT=TRAMA.tex;sh.uniforms.cvBorde={value:TRAMA.borde};
    sh.vertexShader=TRAMA_V+sh.vertexShader.replace("#include <skinnormal_vertex>",`#include <skinnormal_vertex>
 trP=position;trN=normal;
 #ifdef USE_SKINNING
  trM=mat3(normalMatrix)*mat3(skinMatrix);
 #else
  trM=mat3(normalMatrix);
 #endif`);
    sh.fragmentShader=TRAMA_F+sh.fragmentShader.replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n"+TRAMA_CLASE[voc?"voc":"gente"]+TRAMA_N)
      .replace("vec3 totalDiffuse =","reflectedLight.directSpecular*=trE;reflectedLight.indirectSpecular*=trE;\nvec3 totalDiffuse =");};
  m.customProgramCacheKey=()=>clave()+"trama"+(voc?"voc":"")+(m.map?1:0);return tramaPide();}
