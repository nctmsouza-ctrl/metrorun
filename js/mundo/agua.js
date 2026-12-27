/* Metrorunners · js/mundo/agua.js — los charcos: dónde están (para saber quién los pisa), cómo se dibuja su silueta y las ondas de la lluvia y de cada pisada sobre el reflejo.
   Las salpicaduras y el sonido están en js/juego/charcos.js. Solo dibujo: no existen en el servidor. Script clásico: va después de viento.js. */
"use strict";
const AGUA={G:new Map(),C:4,n:0,ondas:{value:Array.from({length:12},()=>new THREE.Vector4(0,0,9,0))},lluvia:{value:0},i:0};
// anota un charco: medios largos a y b, y hacia dónde mira a (ux, uz)
function aguaPon(x,z,a,b,ux=1,uz=0){
  if(SIN_DIBUJO)return;const c={x,z,a,b,ux,uz,y:null},m=Math.max(a,b)+0.4,C=AGUA.C;AGUA.n++;
  for(let i=Math.floor((x-m)/C);i<=Math.floor((x+m)/C);i++)for(let j=Math.floor((z-m)/C);j<=Math.floor((z+m)/C);j++){const k=i*65536+j;let l=AGUA.G.get(k);if(!l)AGUA.G.set(k,l=[]);l.push(c);}
}
// el charco que hay bajo un pie de radio r, o null. El alto se mira al usarlo: el terreno se baja después de armar las calles
function aguaEn(x,z,y,r=0.08){
  const l=AGUA.G.get(Math.floor(x/AGUA.C)*65536+Math.floor(z/AGUA.C));if(!l)return null;
  for(const c of l){const dx=x-c.x,dz=z-c.z,p=(dx*c.ux+dz*c.uz)/(c.a+r),q=(dz*c.ux-dx*c.uz)/(c.b+r);if(p*p+q*q>1)continue;
    if(c.y===null)c.y=comSuelo(c.x,c.z);if(Math.abs(y-c.y)<0.3)return c;}
  return null;
}
// charco con la silueta k (0 a 3) de la lámina de calle-detalle.js; h: cuánto sobre el piso
function aguaCharco(x,z,y,a,b,ux,uz,k,h=0.013,col=0x2a3032){
  if(SIN_DIBUJO)return;cdetAgua();const U=(k&1)/2,V=k>>1?0:0.5,Q=(p,q)=>[x+ux*p*a-uz*q*b,y+h,z+uz*p*a+ux*q*b];
  pzQ("PZ_AGU",Q(-1,1),Q(1,1),Q(1,-1),Q(-1,-1),col,[[U,V],[U+0.5,V],[U+0.5,V+0.5],[U,V+0.5]]);aguaPon(x,z,a*0.72,b*0.72,ux,uz);
}
function aguaOnda(x,z,k){const o=AGUA.ondas.value[AGUA.i++%12];o.set(x,z,0,k);}
function aguaPaso(dt,llueve){for(const o of AGUA.ondas.value)if(o.w>0&&(o.z+=dt)>2.4)o.w=0;AGUA.lluvia.value+=((llueve?1:0)-AGUA.lluvia.value)*Math.min(1,dt*1.5);}
/* ondas: anillos que se abren. Inclinan el reflejo, así se ven con cualquier luz. De lejos se apagan para que el agua no hierva */
const AGUA_GOTA=`uniform float uLluv,uAguaT;uniform vec2 uAguaK;
float agH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec2 agGota(vec2 p){vec2 c=floor(p);float h=agH(c),k=uAguaT*1.7+h*7.,n=mod(floor(k),512.),e=fract(k);vec2 d=p-c-.27-.46*vec2(agH(c+n*.37+3.1),agH(c+n*.71+8.7));float r=length(d),w=r-e*.25;return d/max(r,1e-3)*sin(w*62.)*exp(-w*w*420.)*(1.-e)*(1.-e);}
vec2 agLluvia(vec2 p,float lejos){return uLluv>.01&&lejos<20.?(agGota(p*4.1)+agGota(p*2.9+7.7)+.8*agGota(p*6.3+3.3))*.34*uLluv*uAguaK.y*(1.-smoothstep(6.,20.,lejos)):vec2(0.);}
`,AGUA_GL=AGUA_GOTA+`varying vec2 vAgua;uniform vec4 uOnda[12];
vec2 agOndas(float lejos){vec2 s=agLluvia(vAgua,lejos);
for(int i=0;i<12;i++){vec4 o=uOnda[i];if(o.w<=0.)continue;vec2 d=vAgua-o.xy;float r=length(d),w=r-o.z*.8;s+=d/max(r,.02)*sin(w*40.)*exp(-w*w*(60./(1.+o.z*2.)))*exp(-o.z*1.8)*o.w*.5*uAguaK.x;}
return s*(1.-smoothstep(25.,45.,lejos));}
`;
const aguaUniformes=s=>{const K=CONFIG.ambiente.charcos;Object.assign(s.uniforms,{uLluv:AGUA.lluvia,uAguaT:WIND_U.uTime,uAguaK:{value:new THREE.Vector2(K.ondas,K.lluvia)}});};
function aguaSombrea(m){
  // en el alfa de la escena queda cuánta agua hay (reflejo.js)
  Object.assign(m,{blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor});
  m.onBeforeCompile=s=>{aguaUniformes(s);s.uniforms.uOnda=AGUA.ondas;
    s.vertexShader="varying vec2 vAgua;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvAgua=(modelMatrix*vec4(position,1.)).xz;");
    // el grano del asfalto asoma en la orilla (de cerca). La silueta trae dos cosas: hasta la mitad, el ruedo mojado, que solo oscurece; de ahí para adentro, agua. Mirada desde arriba deja ver el fondo, de lado es espejo
    s.fragmentShader=AGUA_GL+s.fragmentShader.replace("#include <alphamap_fragment>",`#include <alphamap_fragment>
float cq=diffuseColor.a+sin(vAgua.x*31.+2.*sin(vAgua.y*17.))*sin(vAgua.y*37.+2.*sin(vAgua.x*23.))*.13*(1.-smoothstep(5.,18.,length(vViewPosition))),ci=smoothstep(.44,.86,cq),cf=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.5);
diffuseColor=vec4(vec3(.02,.019,.016),mix(smoothstep(0.,.5,cq)*.4,mix(.5,.94,cf),ci));`).replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=mix(.62,roughnessFactor,ci);").replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n{vec2 agS=agOndas(length(vViewPosition));normal=normalize(normal+(viewMatrix*vec4(agS.x,0.,agS.y,0.)).xyz);}");};
  return m;
}
