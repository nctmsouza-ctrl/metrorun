/* Metrorunners · js/juego/gente-trama.js — el acabado de cerca de la gente del lore y de los trajes: trama de la tela, grano del cuero y brillo de cada material.
   La textura horneada de cada cuerpo no alcanza para el hilo de la tela, y sin él todos parecían de plasticina. Aquí se repite una foto de tela o de cuero
   encima del cuerpo en su postura de armado (no se resbala al moverse). Qué material es cada punto viene en el canal azul de su textura de material,
   en pasos de 0,08 (tools/blender/npc/gente.py, CLASE; tools/blender/trajes/taller.py, _TRAMA): 0 tela · 1 mezclilla · 2 punto · 3 cuero · 4 piel · 5 liso · 6 pelo · de 0,6 para arriba, metal.
   Las fotos están en modelos/trajes/trama.js (las arma tools/texturas/gente.py) y se piden con la primera persona. Script clásico; va antes de trajes.js. */
"use strict";
// paso: metros que cubre la foto · rel: cuánto levanta el hilo · luz: claros y oscuros · grueso: la misma trama ampliada, para que la tela se lea a unos metros
// poro: metros que cubre el cuadro de piel (pielPoros, piel-ojos.js)
// espe: reflejo de tela, cuero, piel, liso y metal · borde: luz fría del contorno (los demás personajes llevan PGLB.borde)
const TRAMA={paso:[0.17,0.15,0.13,0.2],rel:[1,1,1.3,0.9],luz:[1,1.1,1.1,0.8],grueso:{veces:0.23,luz:0.5,rel:0.35},poro:0.11,espe:[0.25,0.45,0.5,0.5,0.75],borde:0.1,tex:{value:null},pide:null};
function tramaPide(){
  return TRAMA.pide||(TRAMA.pide=new Promise((ok,mal)=>{const s=document.createElement("script");s.src="modelos/trajes/trama.js";s.onload=()=>{s.remove();ok();};s.onerror=()=>mal(new Error("falta modelos/trajes/trama.js"));document.head.appendChild(s);})
    .then(async()=>{const im=new Image();im.src=GENTE_TRAMA;await im.decode();const L=im.width,n=im.height/L,c=document.createElement("canvas");c.width=L;c.height=im.height;
      const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);const D=new Uint8Array(L*L*4*(n+1));D.set(x.getImageData(0,0,L,im.height).data);D.set(pielPoros(L),L*L*4*n);const t=new THREE.DataArrayTexture(D,L,L,n+1); // la última capa es la piel
      t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;TRAMA.tex.value=t;}));
}
const TRAMA_V=`varying vec3 trP,trN;varying mat3 trM;
`,TRAMA_TEX=`uniform highp sampler2DArray trT;
// relieve (en ejes del cuerpo) y claros y oscuros de la capa c, proyectada por los tres lados
vec4 trama(vec3 p,vec3 w,float c){vec3 a=texture(trT,vec3(p.zy,c)).rgb*2.-1.,b=texture(trT,vec3(p.xz,c)).rgb*2.-1.,d=texture(trT,vec3(p.xy,c)).rgb*2.-1.;
 return vec4(w.y*b.x+w.z*d.x,w.x*a.y+w.z*d.y,w.x*a.x+w.y*b.y,w.x*a.z+w.y*b.z+w.z*d.z);}
`,TRAMA_F=(()=>{const l=a=>"float["+a.length+"]("+a.map(x=>x.toFixed(4)).join(",")+")";return `varying vec3 trP,trN;varying mat3 trM;float trE=1.;
const float TRPASO[4]=${l(TRAMA.paso)};const float TRREL[4]=${l(TRAMA.rel)};const float TRLUZ[4]=${l(TRAMA.luz)};const float TRPELU[3]=${l(CONFIG.ojos.tela.pelusa)};
// los tonos horneados eran de barro cocido: menos naranjo y más de persona
vec3 pielTono(vec3 c){float l=dot(c,vec3(.32,.56,.12));c*=mix(1.,pow(max(l,.05),-.22)*.93,${CONFIG.ojos.piel.claro.toFixed(3)}*smoothstep(.07,.20,l));l=dot(c,vec3(.32,.56,.12));return (l+(c-l)*${CONFIG.ojos.piel.viveza.toFixed(3)})*vec3(1.,1.005,1.03);}
#ifndef OJO_GENTE
const float ojB=0.;
#endif
`+TRAMA_TEX+`#ifdef PELO_VOC
// hebras del pelo de quien se juega (la gente lleva mechones de verdad, caras.js): rayas finas a lo largo. x: claros y oscuros · y: para dónde se ladea cada una
float peR(vec2 i){return fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453);}
float peN(vec2 u){vec2 i=floor(u),f=u-i;f*=f*(3.-2.*f);return mix(mix(peR(i),peR(i+vec2(1.,0.)),f.x),mix(peR(i+vec2(0.,1.)),peR(i+1.),f.x),f.y)*2.-1.;}
vec2 pelo(float a,float b){a+=.0022*sin(b*47.+a*90.);float d=fwidth(a),q=1.-smoothstep(.0004,.0016,d),h=peN(vec2(a*900.,b*26.));
 return vec2(h*q+.8*peN(vec2(a*210.,b*17.)),(peN(vec2(a*900.+.5,b*26.))-h)*q+.7*(peN(vec2(a*210.+.5,b*17.))-peN(vec2(a*210.,b*17.))));}
#endif
`;})(),TRAMA_N=(()=>{const g=TRAMA.grueso,e=TRAMA.espe.map(x=>x.toFixed(3)),P=CONFIG.ojos.piel;return `
 if(k<3.5){int i=int(k);float pc=TRPASO[i];vec3 w=pow(abs(normalize(trN)),vec3(4.));w/=w.x+w.y+w.z;
  vec4 f=trama(trP/pc,w,float(i)),h=trama(trP/pc*${g.veces.toFixed(3)}+.37,w,float(i));
  float l=(f.w+h.w*${g.luz.toFixed(3)})*TRLUZ[i];diffuseColor.rgb*=max(0.,1.+l);roughnessFactor=clamp(roughnessFactor-l*.35,.05,1.);
  normal=normalize(normal+trM*((f.xyz+h.xyz*${g.rel.toFixed(3)})*TRREL[i]));trE=k<2.5?${e[0]}:${e[1]};
  if(k<2.5){float o=1.-saturate(dot(normal,normalize(vViewPosition)));diffuseColor.rgb*=1.+.3*o*o*o;cvFibra=TRPELU[i];}} // pelusa: el canto de la tela se aclara mate, no brilla
 else if(k<4.5){vec3 w=pow(abs(normalize(trN)),vec3(4.));w/=w.x+w.y+w.z;vec4 f=trama(trP/${TRAMA.poro.toFixed(3)},w,4.),h=trama(trP/${(TRAMA.poro*4.3).toFixed(3)}+.37,w,4.);
  diffuseColor.rgb*=(1.+.22*f.w)*(1.+h.w*vec3(.06,-.12,-.1));roughnessFactor=clamp(roughnessFactor-f.w*.2-h.w*.12,.3,1.); // poros oscuros y manchas de sangre bajo la piel
  #ifdef CABEZA
  float fi=caP.w>2.5?.22:.5;
  #elif defined(TRAMA_K)
  const float fi=.25;
  #else
  const float fi=.5;
  #endif
  normal=normalize(normal+trM*(f.xyz*fi+h.xyz*.12));trE=${e[2]};cvCarne=${P.fuerza.toFixed(3)};cvGrasa=${P.grasa.toFixed(3)}*(.75+h.w);
  #ifdef OJO_GENTE
  #ifdef CABEZA
  if(cabResto(diffuseColor.rgb,roughnessFactor,normal,trM,vViewPosition)){if(caP.w<7.5)totalEmissiveRadiance=vec3(0.);cvCarne=ojB>0.||caP.w>4.5&&caP.w<6.5?0.:.2;cvGrasa=0.;}else if(caP.w>2.5)cabPiel(diffuseColor.rgb,normal,-vViewPosition);
  #endif
  caPiel(diffuseColor.rgb,roughnessFactor,normal,cvGrasa,ojP,trM);
  ojGente(diffuseColor.rgb,roughnessFactor,normal,trP,trN,trM,vViewPosition);cvCarne*=1.-ojB;trE=mix(trE,1.,ojB);
  #endif
  #ifdef TRAMA_K
  roughnessFactor=min(1.,roughnessFactor+.22);cvGrasa*=.35;cvCarne*=.5; // la mano es más seca que la cara
  #endif
  if(ojB<=0.)diffuseColor.rgb=pielTono(diffuseColor.rgb);
 }
 #ifdef PELO_VOC
 else if(k>5.5&&k<6.5){vec3 w=pow(abs(normalize(trN)),vec3(4.));w/=w.x+w.y+w.z;vec2 a=pelo(trP.z,trP.y),b=pelo(trP.x,trP.z),d=pelo(trP.x+.31,trP.y);float l=dot(w,vec3(a.x,b.x,d.x));
  diffuseColor.rgb=diffuseColor.rgb*max(.3,1.+.6*l)+.012*max(0.,l);roughnessFactor=.62;normal=normalize(normal+trM*vec3(w.y*b.y+w.z*d.y,0.,w.x*a.y)*.55);trE=.3*max(.15,1.+l);}
 #else
 else if(k>5.5&&k<6.5&&q<.54){vec3 w=pow(abs(normalize(trN)),vec3(4.));w/=w.x+w.y+w.z;vec4 f=trama(trP*vec3(1.,.1,1.)/.07,w,0.)+trama(trP*vec3(1.,.16,1.)/.2,w,0.); // pelo: hebras a lo largo
  diffuseColor.rgb*=max(.25,1.+f.w*1.3);normal=normalize(normal+trM*(f.xyz*vec3(1.4,.2,1.4)));trE=.55;
  #ifdef OJO_GENTE
  if(caP.w>1.5&&caP.w<2.5){trE=.16;diffuseColor.rgb*=.9/max(.6,1.+f.w*1.3);roughnessFactor=.85;} // debajo de los mechones: sombra
  #endif
 }
 #endif
 else trE=k<6.?${e[3]}:${e[4]};}
`;})();
// de dónde sale el material de cada punto. gente: viene en su textura · voc: las vocaciones, los sobrevivientes, Rubén y la gente de PM-01 no lo traen;
// la tela se reconoce por lo mate, la piel por su aspereza y su color, y lo demás queda liso · perro: pelo, ojos y nariz mojados · mano: un solo material
const TRAMA_CLASE=(()=>{const q="{vec4 cl=texture2D(metalnessMap,vMetalnessMapUv);float q=0.,k=";return {gente:"{float q=texture2D(metalnessMap,vMetalnessMapUv).b,k=floor(q/.08+.5);metalnessFactor=smoothstep(.52,.59,q)*q;\n #ifdef CABEZA\n if(caP.w>2.5){k=4.;metalnessFactor=0.;}\n #endif\n",
  voc:q+"cl.b>.1?7.:cl.g>.84?0.:5.;{vec3 c=texture2D(map,vMapUv).rgb;if(trP.y>.55&&cl.b<.03&&cl.g>.53&&cl.g<.64&&c.r>c.g*1.12&&c.g>c.b*1.02)k=4.;}\n #ifdef OJO_GENTE\n if(caP.w>1.5&&caP.w<2.5)k=6.;else if(caP.w>.9||ojAqui(trP,trN))k=4.;\n #else\n if(trP.y>1.25&&cl.b<.03&&abs(cl.g-.5)<.03)k=6.;\n #endif\n",
  perro:q+"6.;{vec3 e=(vec3(abs(trP.x),trP.yz)-vec3(.04,.535,-.475))/vec3(.013,.012,.011),o=(trP-vec3(0.,.492,-.582))/vec3(.022,.018,.018);if(dot(e,e)<1.){k=5.;roughnessFactor=.08;}else if(dot(o,o)<1.){k=5.;roughnessFactor=.3;}}",
  mano:q+"float(TRAMA_K);"};})();
// clase de cada guante de manos.js: 0 tela, 3 cuero, 4 piel, 5 liso
const TRAMA_MANO={piel:4,cuero:3,obra:3,fino:3,tecnico:0,pintor:0,nitrilo:5};
// lo suma al material de un cuerpo o de las piezas de un traje (matPiel) antes de que se dibuje por primera vez. tipo: de TRAMA_CLASE (true: voc) · dato: el id de la persona, o el guante
function tramaPone(g,m=matPiel(g),tipo=false,dato){const antes=m.onBeforeCompile,clave=m.customProgramCacheKey.bind(m);if(m.userData.trama)return tramaPide();m.userData.trama=true;
  tipo=tipo===true?"voc":tipo||"gente";const O=tipo==="gente"||tipo==="voc"?ojosDe(dato):null,D=(O?"#define OJO_GENTE\n"+(g.userData.cabeza?"#define CABEZA\n":""):tipo==="voc"?"#define PELO_VOC\n":"")+(tipo==="mano"?"#define TRAMA_K "+TRAMA_MANO[dato]+"\n":"");
  m.onBeforeCompile=(sh,r)=>{antes(sh,r);if(!m.map)return;sh.uniforms.trT=TRAMA.tex;sh.uniforms.cvBorde={value:TRAMA.borde};if(O)Object.assign(sh.uniforms,O,caraDe(dato),cabezaDe(dato,g));
    const cab=O&&g.userData.cabeza;sh.vertexShader=(O?OJOG_V+CARA_V+(cab?CAB_V+OJO_GLSL.replace("float ojB=0.;",""):""):"")+TRAMA_V+sh.vertexShader.replace("#include <skinnormal_vertex>",`#include <skinnormal_vertex>
 trP=position;trN=normal;${O?"caP=cvCara;":""}
 #ifdef USE_SKINNING
  trM=mat3(normalMatrix)*mat3(skinMatrix);
 #else
  trM=mat3(normalMatrix);
 #endif`+(O?OJOG_V2:"")).replace("#include <begin_vertex>",O?CARA_V2+(cab?CAB_V2:""):"#include <begin_vertex>");
    sh.fragmentShader=D+TRAMA_F+(O?(cab?CARA_F.replace("void caPiel(","//CAB\nvoid caPiel(").replace("//CAB",OJOG_F.slice(0,OJOG_F.indexOf("// ¿está"))+CAB_F)+OJOG_F.slice(OJOG_F.indexOf("// ¿está")):CARA_F+OJOG_F):"")+carneLuz(sh.fragmentShader.replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n"+(O?"caPx=fwidth(caP.x)+fwidth(caP.y);\n":"")+(cab?"cabLee(-vViewPosition);\n":"")+(cab?"if(caP.w>2.5)normal=nonPerturbedNormal;\n":"")+TRAMA_CLASE[tipo]+TRAMA_N)
      .replace("vec3 totalDiffuse =","reflectedLight.directSpecular*=trE;reflectedLight.indirectSpecular*=trE;\nvec3 totalDiffuse =")).replace("vec3 totalDiffuse =",(O?OJO_SUMA:"")+"vec3 totalDiffuse =");};
  m.customProgramCacheKey=()=>clave()+"trama"+tipo+D+(m.map?1:0);return tramaPide();}
