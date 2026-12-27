/* Metrorunners · js/core/reflejo.js — el agua de la calle refleja lo que tiene encima: edificios, fuegos, gente y Pesadillas.
   Lo mojado se marca en el canal alfa de la escena: un suelo con agua escribe 1 menos cuánta agua tiene (veredas-acabado.js, agua.js); todo lo demás escribe 1.
   Una pasada a media resolución sigue cada rayo por la profundidad de la imagen hasta lo primero que toca, y matFinal (postproceso.js) lo pone sobre el agua.
   Lo que no está en pantalla no se refleja: ahí queda el cielo del material. Perillas en CONFIG.mundo.reflejo. Solo dibujo.
   Script clásico: va después de contacto.js y antes de postproceso.js. */
"use strict";
const matRefl=new THREE.ShaderMaterial({defines:{PASOS:26},uniforms:{t:{value:null},tD:{value:null},pInv:{value:new THREE.Matrix4()},proy:{value:new THREE.Matrix4()},arriba:{value:new THREE.Vector3(0,1,0)},largo:{value:70}},
  vertexShader:PV,fragmentShader:`uniform sampler2D t,tD;uniform mat4 pInv,proy;uniform vec3 arriba;uniform float largo;varying vec2 vUv;
vec3 vp(vec2 u){float z=textureLod(tD,u,0.).x;vec4 v=pInv*vec4(u*2.-1.,z*2.-1.,1.);return v.xyz/v.w;}
vec2 pan(vec3 p){vec4 q=proy*vec4(p,1.);return q.xy/q.w*.5+.5;}
void main(){gl_FragColor=vec4(0.);float m=1.-textureLod(t,vUv,0.).a;if(m<.02)return;
  vec3 P=vp(vUv),V=normalize(P);float c=max(-dot(V,arriba),0.),F=.03+.97*pow(1.-c,5.);if(-P.z>largo)return;
  vec3 R=reflect(V,arriba),a=P,b=P;float s=.12-P.z*.012,r=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));bool da=false;b+=R*s*r;
  for(int i=0;i<PASOS;i++){a=b;b+=R*s;if(b.z>-.05)break;vec2 u=pan(b);if(u.x<0.||u.x>1.||u.y>1.||u.y<0.)break;
    float d=vp(u).z-b.z;if(d>.02&&d<s*1.6+.35){da=true;break;}s*=1.2;} // d: cuánto quedó el rayo detrás de lo que se ve ahí
  if(!da)return;
  for(int i=0;i<5;i++){vec3 h=(a+b)*.5;if(vp(pan(h)).z>h.z)b=h;else a=h;}
  vec2 u=pan(b);if(textureLod(tD,u,0.).x>=.99999)return;vec2 o=smoothstep(vec2(0.),vec2(.08),min(u,1.-u));
  float w=F*o.x*o.y*smoothstep(largo,largo*.6,-P.z);gl_FragColor=vec4(min(textureLod(t,u,0.).rgb,vec3(6.))*w,w);}`});
const reflejoVa=()=>!!qCfg().reflejo&&CONFIG.mundo.reflejo.fuerza>0;
// rt: donde queda; de: la escena recién dibujada, con su profundidad
function reflejoPasa(rt,de){const U=matRefl.uniforms;U.t.value=de.texture;U.tD.value=de.depthTexture;U.pInv.value.copy(camera.projectionMatrixInverse);U.proy.value.copy(camera.projectionMatrix);
  U.arriba.value.set(0,1,0).transformDirection(camera.matrixWorldInverse);U.largo.value=CONFIG.mundo.reflejo.largo;pass(matRefl,rt);}
