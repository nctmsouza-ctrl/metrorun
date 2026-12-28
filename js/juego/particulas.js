/* Metrorunners · js/juego/particulas.js — polvo, chispas y gotas: una sola malla de cuadros que miran a la cámara, con el dibujo en el sombreado.
   Polvo: nube suave que se abre y se frena, con la luz del lugar. Chispa: trazo corto que brilla en la dirección en que vuela. Gota: bola chica con luz de arriba.
   Agua: hilo que se estira al volar, medio transparente (js/juego/charcos.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const PARTN=520,POLVO=0,CHISPA=1,GOTA=2,SALPICA=3,parts=[];
for(let i=0;i<PARTN;i++)parts.push({i,on:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,life:0,max:1,luz:1,g:14,tipo:0,tam:0.1});
let pIdx=0,pDirty=false,pMesh=null;const pLuz={value:new THREE.Color(1,1,1)};
// qué es, según su color: cálido y brillante, chispa; con color y oscuro, gota (sangre, barro, óxido); lo gris, polvo o vapor
const pTipos={};
function pTipo(col){const t=pTipos[col];if(t!=null)return t;const r=(col>>16&255)/255,g=(col>>8&255)/255,b=(col&255)/255,M=Math.max(r,g,b),s=M?(M-Math.min(r,g,b))/M:0;
  return pTipos[col]=s>0.3&&M===r&&r>0.85?CHISPA:s>0.36&&M<0.6?GOTA:POLVO;}
if(!SIN_DIBUJO){
  const g=new THREE.InstancedBufferGeometry(),P=(n,k)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(PARTN*k),k);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);};
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3,2,1,0,3,2,0]); // las dos caras: la chispa y el agua se giran hacia donde vuelan y quedan de espaldas; con una sola cara no se veían nunca
 P("aPos",4);P("aVel",4);P("aCol",4);g.instanceCount=0;
  pMesh=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),tH:{value:TX_HUMO},uLuz:pLuz},
    // aPos: lugar y tamaño · aVel: velocidad y giro · aCol: color y tipo+opacidad (0,99 como máximo)
    vertexShader:`attribute vec4 aPos,aVel,aCol;varying vec2 vU;varying vec4 vC;varying float vG;
#include <fog_pars_vertex>
void main(){vU=position.xy;vC=aCol;vG=aVel.w;vec4 mvPosition=viewMatrix*vec4(aPos.xyz,1.);vec2 q=position.xy*aPos.w;
if(aCol.w>=1.&&aCol.w<2.||aCol.w>=3.){vec3 v=mat3(viewMatrix)*aVel.xyz;float l=length(v.xy);vec2 d=l>1e-3?v.xy/l:vec2(0.,1.);q=d*position.y*(aPos.w+min(l*.022,.3))+vec2(-d.y,d.x)*position.x*aPos.w;}
mvPosition.xy+=q;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader:THREE.LUZ_GLSL+`uniform sampler2D tH;uniform vec3 uLuz;varying vec2 vU;varying vec4 vC;varying float vG;
#include <fog_pars_fragment>
void main(){float t=floor(vC.w),a=fract(vC.w);vec3 c=vC.rgb;float r=length(vU);
if(t<.5){float s=sin(vG),k=cos(vG);a*=texture2D(tH,mat2(k,-s,s,k)*vU*.5+.5).a;c*=uLuz*(.86+.2*vU.y);}
else if(t<1.5){a*=1.-smoothstep(.1,1.,abs(vU.x));a*=1.-smoothstep(.2,1.,abs(vU.y));}
else if(t>2.5){a*=(1.-smoothstep(.35,1.,abs(vU.x)))*(1.-smoothstep(.5,1.,abs(vU.y)));c*=uLuz*(.75+.9*smoothstep(.55,.1,abs(vU.x+.2)));}
else{a*=1.-smoothstep(.8,1.,r);c*=uLuz*(.65+.6*max(0.,vU.y))+vec3(.35)*smoothstep(.42,.1,length(vU-vec2(-.3,.42)));}
if(a<.004)discard;
if(t>.5&&t<1.5){gl_FragColor=vec4(cvLin(c)*3.2*a,0.);}
else{gl_FragColor=vec4(cvLin(c),1.);
#include <fog_fragment>
a=cvAlfa(a,c);gl_FragColor=vec4(gl_FragColor.rgb*a,a);}}`}));
  pMesh.frustumCulled=false;pMesh.renderOrder=3;scene.add(pMesh);
}
// n partículas desde (x,y,z) · spd: hacia los lados · up: hacia arriba · g: gravedad (negativa: sube) · tipo: se deduce del color si no viene
function puff(x,y,z,n,col,spd,up,g,life,tipo){
  if(efectosMudos||SIN_DIBUJO)return;
  if(tipo==null)tipo=pTipo(col);
  if(tipo===POLVO&&n>14)n=14+Math.round((n-14)*0.45); // las nubes llenan más que los pedazos de antes
  for(let i=0;i<n;i++){
    const p=parts[pIdx++%PARTN],a=Math.random()*6.283,s=spd*(0.4+Math.random()*0.8);
    const ab=tipo===POLVO?Math.min(0.45,s*0.09):0;p.on=true;p.luz=1;p.x=x+Math.cos(a)*ab;p.y=y+ab*0.8*Math.random();p.z=z+Math.sin(a)*ab;p.tipo=tipo;p.col=col;p.giro=Math.random()*6.283;p.vg=(Math.random()-0.5)*1.6;
    p.vx=Math.cos(a)*s;p.vz=Math.sin(a)*s;p.vy=up*(0.4+Math.random());p.g=(g==null?14:g)*(tipo===POLVO&&(g==null||g>0)?0.16:1);
    p.life=p.max=(life||0.35)*(0.8+Math.random()*0.5)*(tipo===POLVO?1.9:1);
    p.tam=(tipo===POLVO?0.13+Math.min(0.32,spd*0.045):tipo===CHISPA?0.011:0.02+Math.min(0.03,spd*0.004))*(0.7+Math.random()*0.6);
  }
  pDirty=true;
}
// la nube no brilla sola: toma la luz pareja del lugar y parte del sol o la luna
function partLuz(c){const L=k=>Math.min(1.15,ambL.color[k]*ambL.intensity*0.62+hemiL.color[k]*hemiL.intensity*0.4+sunL.color[k]*sunL.intensity*0.34);return c.setRGB(L("r"),L("g"),L("b"));}
const _pH=new THREE.Color();
function updParts(dt){if(!pDirty||SIN_DIBUJO)return;let n=0;
  partLuz(pLuz.value);const c=camera.position;
  const G=pMesh.geometry.attributes,A=G.aPos.array,V=G.aVel.array,C=G.aCol.array;
  for(const p of parts){if(!p.on)continue;p.life-=dt;if(p.life<=0){p.on=false;continue;}
    const fr=p.tipo===POLVO?Math.exp(-3.2*dt):1;p.vy-=p.g*dt;p.vx*=fr;p.vz*=fr;if(p.tipo===POLVO)p.vy*=Math.exp(-1.6*dt);
    p.x+=p.vx*dt;p.y=Math.max(p.y<0?-7:0.03,p.y+p.vy*dt);p.z+=p.vz*dt;p.giro+=p.vg*dt;
    const k=p.life/p.max,j=n*4,a=p.tipo===POLVO?0.5*k*Math.min(1,(1-k)*9+0.25):p.tipo===CHISPA?Math.min(0.99,k*1.8):p.tipo===SALPICA?Math.min(0.72,k*4):Math.min(0.96,k*3);_pH.setHex(p.col);
    A[j]=p.x;A[j+1]=p.y;A[j+2]=p.z;A[j+3]=p.tam*(p.tipo===POLVO?1+2.6*(1-k*k):p.tipo===CHISPA?clamp((Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z)-0.4)/1.6,0,1):1);V[j]=p.vx;V[j+1]=p.vy;V[j+2]=p.vz;V[j+3]=p.giro;C[j]=_pH.r*p.luz;C[j+1]=_pH.g*p.luz;C[j+2]=_pH.b*p.luz;C[j+3]=p.tipo+a;n++;}
  pMesh.geometry.instanceCount=n;pMesh.visible=n>0;for(const q of ["aPos","aVel","aCol"])G[q].needsUpdate=true;pDirty=n>0;}
