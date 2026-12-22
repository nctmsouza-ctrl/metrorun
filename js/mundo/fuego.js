/* Metrorunners · js/mundo/fuego.js — las llamas de los fuegos del mapa (FIRES, los pone fire() en maipu.js): lenguas dibujadas en el sombreado, que suben, se cortan y se afinan.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const FUEGO={m:null,n:-1};
function fuegoCrea(){if(FUEGO.m){scene.remove(FUEGO.m);FUEGO.m.geometry.dispose();}FUEGO.n=FIRES.length;
  const K=5,g=new THREE.InstancedBufferGeometry(),a=[],b=[];g.setAttribute("position",new THREE.BufferAttribute(new Float32Array([-0.5,0,0,0.5,0,0,0.5,1,0,-0.5,1,0]),3));g.setIndex([0,1,2,0,2,3]);
  FIRES.forEach((f,i)=>{for(let k=0;k<K;k++){const w=k/K*6.283+i,r=k?0.42*f.s:0;a.push(f.x+Math.cos(w)*r,f.y-0.05,f.z+Math.sin(w)*r);b.push((k?0.75:1.15)*f.s*(0.85+0.3*((k*7+i*3)%5)/5),(k?1.25:2.1)*f.s*(0.8+0.4*((k*3+i)%4)/4),i*3.7+k*1.9);}});
  g.setAttribute("aPos",new THREE.InstancedBufferAttribute(new Float32Array(a),3));g.setAttribute("aTam",new THREE.InstancedBufferAttribute(new Float32Array(b),3));g.instanceCount=a.length/3;
  if(!FUEGO.mat)FUEGO.mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{t:{value:0}},
    vertexShader:`attribute vec3 aPos,aTam;varying vec2 vU;varying float vF;
void main(){vU=vec2(position.x*2.,position.y);vF=aTam.z;vec4 p=viewMatrix*vec4(aPos+vec3(0.,position.y*aTam.y,0.),1.);p.x+=position.x*aTam.x;gl_Position=projectionMatrix*p;}`,
    fragmentShader:THREE.LUZ_GLSL+VR_RUIDO+`uniform float t;varying vec2 vU;varying float vF;
void main(){float y=vU.y;vec2 q=vec2(vU.x*1.6+vF,y*2.1-t*1.9);float n=vrN(q+40.)*.6+vrN(q*2.3+vec2(9.,-t*1.3)+40.)*.4;
float x=vU.x+(n-.5)*(.25+1.1*y)+.12*sin(t*5.+vF+y*4.)*y;float w=(1.-y)*(.55+.45*smoothstep(0.,.22,y));
float d=1.-abs(x)/max(w,.02);float f=smoothstep(.02,.65,d)*smoothstep(1.,.55,y+n*.28);if(f<.01)discard;
vec3 c=mix(vec3(.85,.16,.02),vec3(1.,.55,.12),smoothstep(.15,.6,f*(1.15-y)));c=mix(c,vec3(1.,.86,.5),smoothstep(.62,1.,f*(1.1-y)));
gl_FragColor=vec4(cvLin(c)*2.4*f,f*.35);}`});
  const m=FUEGO.m=new THREE.Mesh(g,FUEGO.mat);m.frustumCulled=false;m.renderOrder=2;scene.add(m);}
function updFuego(t){if(!FIRES.length)return;if(FUEGO.n!==FIRES.length)fuegoCrea();FUEGO.mat.uniforms.t.value=t%600;}
