/* Metrorunners · js/core/postproceso.js — bloom de neón, grading, viñeta y grano.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ===== Post-proceso: bloom de neón, grading, viñeta y grano ===== */
const qScene=new THREE.Scene(),qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qMesh=new THREE.Mesh(new THREE.PlaneGeometry(2,
2));
qScene.add(qMesh);
const PV="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
const rtOpt={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
let rtS,rtA1,rtA2,rtB1,rtB2,rtC;
const matBright=new THREE.ShaderMaterial({
  uniforms:{t:{value:null},thr:{value:0.74},d:{value:new THREE.Vector2()}},vertexShader:PV,fragmentShader:"uniform sampler2D t;uniform float thr;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=(texture2D(t,vUv+d).rgb+texture2D(t,vUv-d).rgb+texture2D(t,vUv+vec2(d.x,-d.y)).rgb+texture2D(t,vUv+vec2(-d.x,d.y)).rgb)*.25;float l=max(max(c.r,c.g),c.b);float k=smoothstep(thr,thr+0.36,l);gl_FragColor=vec4(c*k,1.);}"
});
const matBlur=new THREE.ShaderMaterial({
  uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:PV,fragmentShader:"uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 a=texture2D(t,vUv).rgb*.227;a+=(texture2D(t,vUv+d*1.38).rgb+texture2D(t,vUv-d*1.38).rgb)*.316;a+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.07;gl_FragColor=vec4(a,1.);}"
});
const matFinal=new THREE.ShaderMaterial({uniforms:{
  tS:{value:null},tB1:{value:null},tB2:{value:null},time:{value:0},bloom:{value:1},bloomStr:{value:0.62},exp:{value:1},grain:{value:1},
  res:{value:new THREE.Vector2(480,270)}
},vertexShader:PV,
  fragmentShader:`uniform sampler2D tS,tB1,tB2;uniform float time,bloom,bloomStr,exp,grain;uniform vec2 res;varying vec2 vUv;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 uv=vUv;vec3 c=texture2D(tS,uv).rgb*exp;
  if(bloom>0.5)c+=(texture2D(tB1,uv).rgb*0.38+texture2D(tB2,uv).rgb*0.44)*bloomStr;
  float l=dot(c,vec3(.299,.587,.114));
  c=mix(vec3(l),c,0.82);                                   // color real y gastado, nada de neón limpio
  c*=mix(vec3(0.88,0.95,0.93),vec3(1.08,1.00,0.86),smoothstep(0.10,0.80,l)); // sombras verde oliva, luces ámbar de película
  c=c/(1.+c*0.22)*1.12;                                    // tonemap suave
  c=c*c*(3.-2.*clamp(c,0.,1.))*0.30+c*0.70;                // curva en S de película: contraste sin quemar
  c=c*0.95+vec3(0.022,0.019,0.014);                        // negros levantados con tinte sepia (película vieja)
  c=pow(c,vec3(0.97));
  vec2 q=(uv-.5)*vec2(1.15,1.);float vg=smoothstep(0.35,1.0,length(q)*1.35);c*=1.-vg*0.48;
  if(grain>0.5)c+=(hh(floor(uv*res)+fract(time))-.5)*0.038;
  gl_FragColor=vec4(c,1.);}`});
// FXAA 8 vecinos con suavizado subpíxel (mitiga el parpadeo de bordes en cubitos Vóxel HD) + grano suave al final
const matFXAA=new THREE.ShaderMaterial({uniforms:{
  t:{value:null},rcp:{value:new THREE.Vector2(1/1280,1/720)},time:{value:0},res:{value:new THREE.Vector2(1280,720)}
},vertexShader:PV,
  fragmentShader:`uniform sampler2D t;uniform vec2 rcp,res;uniform float time;varying vec2 vUv;
float lm(vec3 c){return dot(c,vec3(.299,.587,.114));}
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec3 cM=texture2D(t,vUv).rgb;
  vec3 cN=texture2D(t,vUv+vec2(0.,rcp.y)).rgb,cS=texture2D(t,vUv-vec2(0.,rcp.y)).rgb;
  vec3 cE=texture2D(t,vUv+vec2(rcp.x,0.)).rgb,cW=texture2D(t,vUv-vec2(rcp.x,0.)).rgb;
  float lM=lm(cM),lN=lm(cN),lS=lm(cS),lE=lm(cE),lW=lm(cW);
  float lo=min(lM,min(min(lN,lS),min(lE,lW))),hi=max(lM,max(max(lN,lS),max(lE,lW))),rng=hi-lo;
  vec3 outC=cM;
  if(rng>=max(0.0312,hi*0.095)){
    float lNW=lm(texture2D(t,vUv+vec2(-rcp.x,rcp.y)).rgb),lNE=lm(texture2D(t,vUv+vec2(rcp.x,rcp.y)).rgb);
    float lSW=lm(texture2D(t,vUv+vec2(-rcp.x,-rcp.y)).rgb),lSE=lm(texture2D(t,vUv+vec2(rcp.x,-rcp.y)).rgb);
    float lAvg=(2.*(lN+lS+lE+lW)+lNW+lNE+lSW+lSE)/12.;
    float sub=smoothstep(0.,1.,clamp(abs(lAvg-lM)/max(rng,1e-4),0.,1.));sub=sub*sub*0.72;
    vec2 dir=vec2(-((lNW+lNE)-(lSW+lSE)),((lNW+lSW)-(lNE+lSE)));
    float dirRed=max((lNW+lNE+lSW+lSE)*0.03125,0.0078125);
    float rcpMin=1./(min(abs(dir.x),abs(dir.y))+dirRed);
    dir=clamp(dir*rcpMin,-4.,4.)*rcp;
    vec3 c1=0.5*(texture2D(t,vUv+dir*(1./6.)).rgb+texture2D(t,vUv-dir*(1./6.)).rgb);
    vec3 c2=c1*0.5+0.25*(texture2D(t,vUv+dir*0.5).rgb+texture2D(t,vUv-dir*0.5).rgb);
    float l2=lm(c2);
    vec3 edgeC=(l2<lo||l2>hi)?c1:c2;
    vec3 blurC=0.25*(cN+cS+cE+cW);
    outC=mix(edgeC,blurC,sub*0.3); // a resolución nativa basta poco: más que esto borra el detalle fino
  }
  outC+=(hh(floor(vUv*res)+fract(time))-.5)*0.024;
  gl_FragColor=vec4(outC,1.);}`});
let QUAL=(function(){
  try{
    const v=localStorage.getItem("cv_calidad");
    if(v&&CONFIG.mundo.calidades?.[v])return v;
  }catch(e){}return CONFIG.mundo.calidad||"medio";
})();
function qCfg(){return CONFIG.mundo.calidades?.[QUAL]||CONFIG.mundo.calidades.medio;}
let DIST=(function(){try{const v=localStorage.getItem("cv_distancia");if(v&&CONFIG.mundo.distancias?.[v])return v;}catch(e){}return CONFIG.mundo.distancia||"normal";})();
function distK(){return CONFIG.mundo.distancias?.[DIST]?.k||1;}
function elegirDistancia(v){if(!CONFIG.mundo.distancias?.[v])v="normal";DIST=v;try{localStorage.setItem("cv_distancia",v);}catch(e){}if(typeof updArq==="function")try{updArq(0,true);}catch(e){}}
function activeDetailRadius(){return qCfg().radioDetalle*Math.max(1,distK());}
function activeRainCount(){return qCfg().lluvia||CONFIG.mundo.gotasLluvia;}
function setQuality(lvl){if(!CONFIG.mundo.calidades?.[lvl])lvl="medio";QUAL=lvl;
  const q=qCfg();renderer.shadowMap.enabled=!!q.sombras;sunL.castShadow=!!q.sombras;
  if(q.sombras&&sunL.shadow.mapSize.x!==q.mapaSombras){
    sunL.shadow.mapSize.set(q.mapaSombras,q.mapaSombras);
    sunL.shadow.map?.dispose();
    sunL.shadow.map=null;
    sunL.shadow.camera.updateProjectionMatrix();
  }
  renderer.shadowMap.needsUpdate=true;matFinal.uniforms.bloom.value=q.bloom?1:0;resizePost();}
// lo que el jugador elige en el panel se recuerda; el valor de fábrica no se guarda (la clave vieja "cv_qual" quedaba en "medio" sin que nadie la eligiera)
function elegirCalidad(lvl){setQuality(lvl);try{localStorage.setItem("cv_calidad",QUAL);}catch(e){}}
let BW=640,BH=360; // resplandor: tamaño propio, para que brille igual de ancho en 720p que en 2K y no cueste más
function mkRT(w,h,f){
  const pix=f&&w<640;
  return new THREE.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),f?Object.assign({},rtOpt,
  {minFilter:pix?THREE.NearestFilter:THREE.LinearFilter,magFilter:pix?THREE.NearestFilter:THREE.LinearFilter,depthBuffer:true}):rtOpt);
}
function resizePost(){
  [rtS,rtA1,rtA2,rtB1,rtB2,rtC].forEach(r=>r&&r.dispose());
  rtS=mkRT(RW,RH,true);
  BH=Math.min(360,RH/2);BW=BH*RW/RH;
  rtA1=mkRT(BW,BH);
  rtA2=mkRT(BW,BH);
  rtB1=mkRT(BW/2,BH/2);
  rtB2=mkRT(BW/2,BH/2);
  matBright.uniforms.d.value.set(0.25/BW,0.25/BH);
  rtC=qCfg().suavizado?mkRT(RW,RH):null;
  matFinal.uniforms.res.value.set(RW,RH);
  matFXAA.uniforms.res.value.set(RW,RH);
  matFXAA.uniforms.rcp.value.set(1/Math.max(2,RW),1/Math.max(2,RH));
}
function pass(m,t){qMesh.material=m;renderer.setRenderTarget(t);renderer.render(qScene,qCam);}
let postT=0;
function renderPost(dt){postT+=dt;const q=qCfg();
  const activeScene=(typeof escenas!=="undefined"&&escenas?.renderScene)||scene;
  const ci=typeof luzInt==="number"?luzInt:0;
  const isMetro=typeof escenas!=="undefined"&&!!escenas?.active?.indoor;
  const cd=isMetro?0:CICLO.estado.dia*(1-ci); // de día el cielo es claro: que no florezca entero
  matBright.uniforms.thr.value=0.74+0.16*ci+0.14*cd;
  matFinal.uniforms.bloomStr.value=(0.62-0.36*ci)*(1-0.3*cd);
  matFinal.uniforms.exp.value=isMetro?1:(1-0.14*ci+0.06*cd);
  if(PRUEBA&&!PRUEBA.includes("real")){renderer.setRenderTarget(null);renderer.render(activeScene,camera);return;}
  renderer.setRenderTarget(rtS);renderer.render(activeScene,camera);
  if(q.bloom){
    matBright.uniforms.t.value=rtS.texture;pass(matBright,rtA1);
    matBlur.uniforms.t.value=rtA1.texture;matBlur.uniforms.d.value.set(1.4/BW,0);pass(matBlur,rtA2);
    matBlur.uniforms.t.value=rtA2.texture;matBlur.uniforms.d.value.set(0,1.4/BH);pass(matBlur,rtA1);
    matBlur.uniforms.t.value=rtA1.texture;matBlur.uniforms.d.value.set(1.8/(BW/2),0);pass(matBlur,rtB1);
    matBlur.uniforms.t.value=rtB1.texture;matBlur.uniforms.d.value.set(0,1.8/(BH/2));pass(matBlur,rtB2);
    matBlur.uniforms.t.value=rtB2.texture;matBlur.uniforms.d.value.set(1.8/(BW/2),0);pass(matBlur,rtB1);
    matBlur.uniforms.t.value=rtB1.texture;matBlur.uniforms.d.value.set(0,1.8/(BH/2));pass(matBlur,rtB2);}
  matFinal.uniforms.tS.value=rtS.texture;
  matFinal.uniforms.tB1.value=rtA1.texture;
  matFinal.uniforms.tB2.value=rtB2.texture;
  matFinal.uniforms.time.value=postT;
  const useAA=!!(q.suavizado&&rtC);
  matFinal.uniforms.grain.value=useAA?0:1;
  if(useAA){pass(matFinal,rtC);matFXAA.uniforms.t.value=rtC.texture;matFXAA.uniforms.time.value=postT;pass(matFXAA,null);}
  else pass(matFinal,null);}
if(PRUEBA&&!PRUEBA.includes("real")){RES="180";QUAL="bajo";}
setRes(RW,RH);ajustarRes();setQuality(QUAL);
if(!SIN_DIBUJO){if(window.ResizeObserver)new ResizeObserver(ajustarRes).observe(canvas);addEventListener("resize",ajustarRes);}

