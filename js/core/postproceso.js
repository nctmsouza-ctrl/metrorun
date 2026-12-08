/* Cyber-Vet · js/core/postproceso.js — bloom de neón, grading, viñeta y grano.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ===== Post-proceso: bloom de neón, grading, viñeta y grano ===== */
const qScene=new THREE.Scene(),qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qMesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qScene.add(qMesh);
const PV="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
const rtOpt={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
let rtS,rtA1,rtA2,rtB1,rtB2;
const matBright=new THREE.ShaderMaterial({uniforms:{t:{value:null}},vertexShader:PV,fragmentShader:"uniform sampler2D t;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float l=max(max(c.r,c.g),c.b);float k=smoothstep(0.5,0.95,l);gl_FragColor=vec4(c*k,1.);}"});
const matBlur=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:PV,fragmentShader:"uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 a=texture2D(t,vUv).rgb*.227;a+=(texture2D(t,vUv+d*1.38).rgb+texture2D(t,vUv-d*1.38).rgb)*.316;a+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.07;gl_FragColor=vec4(a,1.);}"});
const matFinal=new THREE.ShaderMaterial({uniforms:{tS:{value:null},tB1:{value:null},tB2:{value:null},time:{value:0},res:{value:new THREE.Vector2(480,270)}},vertexShader:PV,
  fragmentShader:`uniform sampler2D tS,tB1,tB2;uniform float time;uniform vec2 res;varying vec2 vUv;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 uv=vUv;vec3 c=texture2D(tS,uv).rgb;
  c+=texture2D(tB1,uv).rgb*0.7+texture2D(tB2,uv).rgb*0.9;
  float l=dot(c,vec3(.299,.587,.114));
  c=mix(vec3(l),c,1.18);                                   // más saturación
  c*=mix(vec3(0.82,0.98,1.12),vec3(1.1,1.0,0.92),smoothstep(0.1,0.8,l)); // sombras frías, luces cálidas
  c=c/(1.+c*0.18)*1.12;                                    // tonemap suave
  c=pow(c,vec3(0.96));
  vec2 q=(uv-.5)*vec2(1.15,1.);float vg=smoothstep(0.35,1.0,length(q)*1.35);c*=1.-vg*0.5;
  c+=(hh(floor(uv*res)+fract(time))-.5)*0.035;
  gl_FragColor=vec4(c,1.);}`});
function mkRT(w,h,f){return new THREE.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),f?Object.assign({},rtOpt,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true}):rtOpt);}
function resizePost(){[rtS,rtA1,rtA2,rtB1,rtB2].forEach(r=>r&&r.dispose());rtS=mkRT(RW,RH,true);rtA1=mkRT(RW/2,RH/2);rtA2=mkRT(RW/2,RH/2);rtB1=mkRT(RW/4,RH/4);rtB2=mkRT(RW/4,RH/4);matFinal.uniforms.res.value.set(RW,RH);}
function pass(m,t){qMesh.material=m;renderer.setRenderTarget(t);renderer.render(qScene,qCam);}
let postT=0;
function renderPost(dt){postT+=dt;
  renderer.setRenderTarget(rtS);renderer.render(scene,camera);
  matBright.uniforms.t.value=rtS.texture;pass(matBright,rtA1);
  matBlur.uniforms.t.value=rtA1.texture;matBlur.uniforms.d.value.set(1.4/(RW/2),0);pass(matBlur,rtA2);
  matBlur.uniforms.t.value=rtA2.texture;matBlur.uniforms.d.value.set(0,1.4/(RH/2));pass(matBlur,rtA1);
  matBlur.uniforms.t.value=rtA1.texture;matBlur.uniforms.d.value.set(1.8/(RW/4),0);pass(matBlur,rtB1);
  matBlur.uniforms.t.value=rtB1.texture;matBlur.uniforms.d.value.set(0,1.8/(RH/4));pass(matBlur,rtB2);
  matBlur.uniforms.t.value=rtB2.texture;matBlur.uniforms.d.value.set(1.8/(RW/4),0);pass(matBlur,rtB1);
  matBlur.uniforms.t.value=rtB1.texture;matBlur.uniforms.d.value.set(0,1.8/(RH/4));pass(matBlur,rtB2);
  matFinal.uniforms.tS.value=rtS.texture;matFinal.uniforms.tB1.value=rtA1.texture;matFinal.uniforms.tB2.value=rtB2.texture;matFinal.uniforms.time.value=postT;
  pass(matFinal,null);}
setRes(RW,RH);

