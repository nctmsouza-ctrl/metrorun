/* Metrorunners · js/core/postproceso.js — sombra de contacto (contacto.js), aire con volumen (haces.js), brillo leve, tono de película, viñeta y grano. En las escenas (CINE_FX): foco con profundidad de campo,
   destellos alargados de lente, separación de color en los bordes y un tono más de cine.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ===== Post-proceso: oclusión ambiental, bloom suave, tono de película, viñeta y grano ===== */
// lo que el jugador ajusta en el panel (T); solo cliente, se recuerda en este navegador
const POST_FABRICA={pelicula:100,grano:50,brillo:50,aire:50,ao:"auto"},POSTFX=Object.assign({...POST_FABRICA},(function(){try{return JSON.parse(localStorage.getItem("cv_post")||"{}");}catch(e){return {};}})());
function setPostFX(k,v){POSTFX[k]=v;try{localStorage.setItem("cv_post",JSON.stringify(POSTFX));}catch(e){}if(k==="ao"||k==="aire"&&!!rtV!==(!SIN_DIBUJO&&aireVa()))resizePost();}
// 0 apagada, 1 media (2 cortes de 3 pasos), 2 alta (3 de 4), 3 N8AO; "auto" sigue la calidad gráfica
function aoNivel(){const a=POSTFX.ao;return a==="n8"?3:a==="alta"?2:a==="media"?1:a==="apagada"?0:(qCfg().ao|0);}
const qScene=new THREE.Scene(),qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qMesh=new THREE.Mesh(new THREE.PlaneGeometry(2,
2));
qScene.add(qMesh);
const rtOpt={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
let rtS,rtA1,rtA2,rtB1,rtB2,rtC,rtO1,rtO2,rtD,rtD2,rtV,rtV2,rtR; // rtR: reflejo del agua (reflejo.js) · rtD2: barrido de cámara · rtO: sombra de contacto (contacto.js) · rtV: aire con volumen (haces.js)
// lo que pide una escena: on 0 a 1 · foco en m · abre: cuánto se desenfoca lo que no está en foco (px a 1080)
const CINE_FX={on:0,foco:5,abre:0,rayo:0,gris:0,barre:0,frio:0}; // rayo: 0 a 1, un relámpago que lo aclara todo · gris: cuánto color se pierde, menos el rojo · barre: 0 a 1, cuánto se barre el fondo cuando la cámara se mueve rápido · frio: 0 a 1, tono de noche aunque sea de día
// N8AO (viene dentro de vendor/three.min.js): aquí solo calcula la sombra de contacto; la mezcla con la imagen la sigue haciendo matFinal
let n8=null;
function n8Prepara(){
  if(!n8){n8=new THREE.N8AOPass(scene,camera,RW,RH);n8.autoDetectTransparency=false;n8.beautyRenderTarget.dispose();
    Object.assign(n8.configuration,{autoRenderBeauty:false,gammaCorrection:false,renderMode:1,halfRes:true,aoRadius:1.4,distanceFalloff:1,intensity:2.2});}
  n8.beautyRenderTarget=rtS;n8.setSize(RW,RH);}
const matBright=new THREE.ShaderMaterial({
  uniforms:{t:{value:null},thr:{value:0.74},d:{value:new THREE.Vector2()}},vertexShader:PV,fragmentShader:THREE.LUZ_GLSL+"uniform sampler2D t;uniform float thr;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=(texture2D(t,vUv+d).rgb+texture2D(t,vUv-d).rgb+texture2D(t,vUv+vec2(d.x,-d.y)).rgb+texture2D(t,vUv+vec2(-d.x,d.y)).rgb)*.25;c=clamp(cvGam(c),0.,8.);float l=max(max(c.r,c.g),c.b);float k=smoothstep(thr,thr+0.5,l);gl_FragColor=vec4(c*k,1.);}"
});
const matBlur=new THREE.ShaderMaterial({
  uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:PV,fragmentShader:"uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 a=texture2D(t,vUv).rgb*.227;a+=(texture2D(t,vUv+d*1.38).rgb+texture2D(t,vUv-d*1.38).rgb)*.316;a+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.07;gl_FragColor=vec4(a,1.);}"
});
// profundidad de campo para las escenas: 32 muestras en espiral; cada una cuenta según su propio desenfoque, así lo enfocado no se mancha con el fondo
const matDOF=new THREE.ShaderMaterial({uniforms:{t:{value:null},tD:{value:null},pInv:{value:new THREE.Matrix4()},foco:{value:5},abre:{value:0},px:{value:new THREE.Vector2()}},
  vertexShader:PV,fragmentShader:`uniform sampler2D tD;uniform mat4 pInv;varying vec2 vUv;
vec3 vpos(vec2 uv){float z=textureLod(tD,uv,0.).x;vec4 v=pInv*vec4(uv*2.-1.,z*2.-1.,1.);return v.xyz/v.w;}
uniform sampler2D t;uniform float foco,abre;uniform vec2 px;
float coc(vec2 uv){float z=-vpos(uv).z;return min(abre*abs(z-foco)/max(z,0.1),14.);}
void main(){float c0=coc(vUv);vec3 s=texture2D(t,vUv).rgb;float w=1.;
  if(c0>0.6){for(int i=0;i<32;i++){float f=(float(i)+0.5)/32.;float a=float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*sqrt(f)*c0;vec2 u=vUv+o*px;
    float cs=coc(u),k=smoothstep(0.,1.,cs-length(o)+1.);vec3 c=textureLod(t,u,0.).rgb;k*=1.+2.*smoothstep(1.,3.,dot(c,vec3(.3,.59,.11)));s+=c*k;w+=k;}} // las luces pesan más: discos de lente
  gl_FragColor=vec4(s/w,1.);}`});
// barrido de cámara para las escenas: cada punto se estira hacia donde estaba en el cuadro anterior; lo que está en foco queda nítido
const matBarre=new THREE.ShaderMaterial({uniforms:{t:{value:null},tD:{value:null},pInv:{value:new THREE.Matrix4()},antes:{value:new THREE.Matrix4()},foco:{value:5},k:{value:0}},
  vertexShader:PV,fragmentShader:`uniform sampler2D t,tD;uniform mat4 pInv,antes;uniform float foco,k;varying vec2 vUv;
vec3 vpos(vec2 uv){float z=textureLod(tD,uv,0.).x;vec4 v=pInv*vec4(uv*2.-1.,z*2.-1.,1.);return v.xyz/v.w;}
float fondo(float z){return smoothstep(.12,.45,abs(z-foco)/foco);}
void main(){vec3 p=vpos(vUv);vec4 q=antes*vec4(p,1.);vec2 v=(vUv-(q.xy/q.w*.5+.5))*k*fondo(-p.z);float l=length(v);if(q.w<=0.)v=vec2(0.);else if(l>.035)v*=.035/l;
  vec3 s=textureLod(t,vUv,0.).rgb;float w=1.;float r=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  if(l>.0007)for(int i=0;i<12;i++){vec2 u=vUv+v*((float(i)+r)/12.-.5);float f=fondo(-vpos(u).z);s+=textureLod(t,u,0.).rgb*f;w+=f;} // lo que está en foco tampoco mancha al fondo
  gl_FragColor=vec4(s/w,1.);}`}),_barP=new THREE.Matrix4(),_barA=new THREE.Matrix4();let barHay=false;
const matFinal=new THREE.ShaderMaterial({uniforms:{
  tD:{value:null},rm:{value:new THREE.Vector2(1,1)},cf:{value:new THREE.Vector2(0.1,1000)},tV:{value:null},aire:{value:0},tR:{value:null},refl:{value:0},
  tAO:{value:null},ao:{value:0},film:{value:1},grainAmt:{value:0.038},grainPx:{value:1},
  noche:{value:0},dia:{value:0},inf:{value:0},tS:{value:null},tB1:{value:null},tB2:{value:null},time:{value:0},bloom:{value:1},bloomStr:{value:0.62},exp:{value:1},grain:{value:1},cin:{value:0},gris:{value:0},ray:{value:0},viva:{value:new THREE.Vector2(CONFIG.mundo.color.viveza,CONFIG.mundo.color.apagados)},
  res:{value:new THREE.Vector2(480,270)}
},vertexShader:PV,
  fragmentShader:THREE.LUZ_GLSL+SUBE_GLSL+`uniform sampler2D tS,tB1,tB2,tAO,tV,tR;uniform float aire,refl;uniform float time,bloom,bloomStr,exp,grain,ao,film,grainAmt,grainPx,inf,noche,dia,cin,gris,ray;uniform vec2 res,viva;varying vec2 vUv;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// curva de cine (ACES de Narkowicz) sobre la luz en lineal; la escena llega en lineal y pasa a pantalla antes del tono
vec3 cine(vec3 c){vec3 x=pow(c,vec3(2.2))*1.03;return pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(.4545));}
void main(){vec2 uv=vUv;vec3 c;
  if(inf>0.){vec2 d=uv-.5;float k=inf*smoothstep(.02,.6,length(d));  // infección: ondula y separa colores hacia los bordes; el centro, donde se apunta, casi no
    uv+=vec2(sin(uv.y*7.+time*1.1),cos(uv.x*6.+time*.9))*.007*k;vec2 a=d*.014*k;
    c=vec3(texture2D(tS,uv+a).r,texture2D(tS,uv).g,texture2D(tS,uv-a).b);}
  else if(cin>0.){vec2 a=(uv-.5)*.006*cin*length(uv-.5);c=vec3(texture2D(tS,uv+a).r,texture2D(tS,uv).g,texture2D(tS,uv-a).b);} // escena: el color se separa hacia los bordes, como en un lente
  else c=texture2D(tS,uv).rgb;
  if(refl>0.){float m=clamp(1.-textureLod(tS,uv,0.).a,0.,1.);if(m>.01){vec4 r=textureLod(tR,uv,0.);c=mix(c,r.rgb/max(r.a,1e-4),min(r.a*m*refl,1.));}} // agua: rgb viene multiplicado por su peso
  if(ao>0.5||aire>0.){vec2 u[4];vec4 w;vecinos(uv,u,w);   // en luz lineal: primero la sombra oscurece la escena y después se suma el aire, que está delante
    if(ao>0.5){float o=ao>1.5?texture2D(tAO,uv).r:0.;if(ao<1.5)for(int k=0;k<4;k++)o+=textureLod(tAO,u[k],0.).r*w[k];
      vec3 g=cvGam(c)*exp;c*=mix(pow(o,2.2),1.,smoothstep(0.75,1.5,max(max(g.r,g.g),g.b)));} // neón y focos no se ensucian
    if(aire>0.){vec3 v=vec3(0.);for(int k=0;k<4;k++)v+=textureLod(tV,u[k],0.).rgb*w[k];c+=v*aire;}}
  c=clamp(cvGam(c)*exp,0.,8.);                                // de luz a pantalla: desde aquí, el tono gastado aprobado
  if(bloom>0.5)c+=(texture2D(tB1,uv).rgb*0.38+texture2D(tB2,uv).rgb*0.44)*bloomStr;
  if(cin>0.){vec3 r=vec3(0.);for(int i=1;i<=6;i++){float o=float(i)*.035;r+=(texture2D(tB1,uv+vec2(o,0.)).rgb+texture2D(tB1,uv-vec2(o,0.)).rgb)*(1.-float(i)/7.);}c+=r*vec3(.55,.75,1.25)*.16*cin;} // destello alargado de lente anamórfico
  vec3 c0=c/(1.+c*0.22)*1.12;                              // versión neutra (tono de película al 0%)
  float l=dot(c,vec3(.299,.587,.114));
  c=max(mix(vec3(l),c,viva.x+viva.y*(1.-clamp((max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)))/max(max(c.r,max(c.g,c.b)),1e-3),0.,1.))),0.); // color vivo sin neón: suben más los apagados (CONFIG.mundo.color)
  c*=mix(mix(mix(vec3(0.97,0.95,0.91),vec3(0.93,0.97,1.03),dia),vec3(0.87,0.95,1.06),noche),mix(vec3(1.07,1.00,0.89),vec3(1.04,1.00,0.94),dia),smoothstep(0.10,0.80,l)); // sombras de polvo (frías a cielo abierto), luces ámbar
  c=mix(c/(1.+c*0.22)*1.12,cine(c),0.45);                  // lo muy claro se dobla como en película, sin cortarse
  c=c*c*(3.-2.*clamp(c,0.,1.))*0.30+c*0.70;                // curva en S de película: contraste sin quemar
  c=c*0.94+mix(mix(vec3(0.030,0.026,0.020),vec3(0.014,0.016,0.018),dia),vec3(0.022,0.027,0.034),noche); // negros levantados: polvo de día, azul de noche
  c=pow(c,vec3(0.97));
  c=mix(c0,c,film);
  if(cin>0.){float k=dot(c,vec3(.3,.59,.11)),fu=smoothstep(.12,.42,c.r-max(c.g,c.b)),ro=smoothstep(.05,.24,c.r-max(c.g,c.b));   // escena: la arena pierde el amarillo y queda fría; el rojo de las bengalas, no
    vec3 f=mix(c,vec3(k),.5)*mix(vec3(.74,.95,1.2),vec3(1.12,1.,.84),smoothstep(.12,.72,k));c=mix(c,mix(f,c*vec3(1.15,.95,.9),fu),.85*cin);c=mix(c,smoothstep(0.,1.,c),.4*cin);
    c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.95,1.,1.03),gris*cin*(1.-.95*ro));c*=mix(vec3(1.),vec3(.8,.96,1.2),min(ray*1.4,1.));} // el relámpago es frío
  vec2 q=(uv-.5)*vec2(1.15,1.);float vg=smoothstep(0.35,1.0,length(q)*1.35);c*=1.-vg*(0.36+0.3*cin)*film;
  if(inf>0.)c*=1.-inf*.5*smoothstep(.25,.8,length(q))*(.88+.12*sin(time*2.));
  if(grain>0.5){float gl=clamp(dot(c,vec3(.3,.59,.11)),0.,1.);   // grano de película: más en los medios tonos, 24 cambios por segundo
    c+=(hh(floor(uv*res/grainPx)+fract(floor(time*24.)*0.137))-.5)*grainAmt*(0.45+2.2*gl*(1.-gl));}
  gl_FragColor=vec4(c,1.);}`});
// FXAA 8 vecinos con suavizado subpíxel (mitiga el parpadeo de bordes en cubitos Vóxel HD) + grano suave al final
const matFXAA=new THREE.ShaderMaterial({uniforms:{
  t:{value:null},rcp:{value:new THREE.Vector2(1/1280,1/720)},time:{value:0},grainAmt:{value:0.024},grainPx:{value:1},res:{value:new THREE.Vector2(1280,720)}
},vertexShader:PV,
  fragmentShader:`uniform sampler2D t;uniform vec2 rcp,res;uniform float time,grainAmt,grainPx;varying vec2 vUv;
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
  float gl=clamp(lm(outC),0.,1.);
  outC+=(hh(floor(vUv*res/grainPx)+fract(floor(time*24.)*0.137))-.5)*grainAmt*(0.45+2.2*gl*(1.-gl));
  gl_FragColor=vec4(outC,1.);}`});
let QUAL=(function(){
  try{
    const v=localStorage.getItem("cv_calidad");
    if(v&&CONFIG.mundo.calidades?.[v])return v;
  }catch(e){}return CONFIG.mundo.calidad||"medio";
})();
function qCfg(){return CONFIG.mundo.calidades?.[QUAL]||CONFIG.mundo.calidades.medio;}
function activeRainCount(){return qCfg().lluvia||CONFIG.mundo.gotasLluvia;}
function setQuality(lvl){if(!CONFIG.mundo.calidades?.[lvl])lvl="medio";QUAL=lvl;
  const q=qCfg();renderer.shadowMap.enabled=!!q.sombras;sunL.castShadow=!!q.sombras;sombraLejosCalidad(q);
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
function mkRT(w,h,f,prof){
  const pix=f&&w<640;
  const rt=new THREE.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),f?Object.assign({},rtOpt,
  {type:THREE.HalfFloatType,minFilter:pix?THREE.NearestFilter:THREE.LinearFilter,magFilter:pix?THREE.NearestFilter:THREE.LinearFilter,depthBuffer:true,stencilBuffer:!prof}):rtOpt); // sin profundidad legible, el stencil hace que three pida 24 bits en vez de 16
  if(prof)rt.samples=Math.min(qCfg().muestras||0,renderer.capabilities.maxSamples||0); // bordes de rejas, cables y barandas
  if(prof&&THREE.DepthTexture){ // la profundidad queda legible para la oclusión ambiental. 24 bits y nunca con stencil: con suavizado de bordes, en Windows el stencil baja al procesador y vuelve en cada cuadro (17 ms a 2K)
    const dt=new THREE.DepthTexture(rt.width,rt.height);dt.format=THREE.DepthFormat;dt.type=THREE.UnsignedIntType;
    dt.minFilter=dt.magFilter=THREE.NearestFilter;rt.depthTexture=dt;}
  return rt;
}
function resizePost(){
  [rtS,rtA1,rtA2,rtB1,rtB2,rtC,rtO1,rtO2,rtD,rtD2,rtV,rtV2,rtR].forEach(r=>{if(r){r.depthTexture?.dispose();r.dispose();}});
  const aoN=SIN_DIBUJO?0:aoNivel();
  rtS=mkRT(RW,RH,true,!SIN_DIBUJO); // la profundidad legible sirve a la oclusión y al foco de las escenas
  rtD=rtD2=null;
  rtO1=rtO2=null;
  if(aoN===3){rtO1=mkRT(RW,RH);n8Prepara();}
  else if(aoN>0){rtO1=mkRT(RW/2,RH/2);rtO2=mkRT(RW/2,RH/2);
    if(matAO.defines.CORTES!==aoN+1){matAO.defines.CORTES=aoN+1;matAO.defines.PASOS=aoN+2;matAO.needsUpdate=true;}
    matAO.uniforms.px.value.set(2/RW,2/RH);matAO.uniforms.asp.value=RW/RH;}
  rtR=!SIN_DIBUJO&&reflejoVa()?new THREE.WebGLRenderTarget(Math.max(2,RW/2|0),Math.max(2,RH/2|0),{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false}):null;
  rtV=rtV2=null;
  if(!SIN_DIBUJO&&aireVa()){const m=()=>new THREE.WebGLRenderTarget(Math.max(2,RW/2|0),Math.max(2,RH/2|0),{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false});rtV=m();rtV2=m();
    const n=qCfg().aire>1?[16,10]:[10,7];if(matAire.defines.NS!==n[0]){matAire.defines.NS=n[0];matAire.defines.NL=n[1];matAire.needsUpdate=true;}}
  matFinal.uniforms.rm.value.set(Math.max(2,RW/2|0),Math.max(2,RH/2|0));
  const gpx=Math.max(1,RH/1080); // grano del mismo tamaño en 1080 que en 2K
  matFinal.uniforms.grainPx.value=matFXAA.uniforms.grainPx.value=gpx;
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
  if(THREE.LUZ){const L=CONFIG.mundo.luzLineal;Object.assign(THREE.LUZ,L.luces);if(isMetro)THREE.LUZ.punto=L.puntoMetro;}
  const cd=isMetro?0:CICLO.estado.dia*(1-CINE_FX.frio)*(1-ci); // de día el cielo es claro: que no florezca entero
  matBright.uniforms.thr.value=0.74+0.16*ci+0.14*cd;
  matFinal.uniforms.bloomStr.value=(0.42-0.22*ci)*(1-0.3*cd)*POSTFX.brillo/50; // menos que antes: ahora la escena guarda lo que pasa de blanco y los focos rinden más
  matFinal.uniforms.dia.value=isMetro?0:CICLO.estado.dia*(1-ci)*(1-CINE_FX.on); // de día afuera el tono no tiñe de ocre
  matFinal.uniforms.noche.value=isMetro?0:Math.max(CICLO.estado.noche,CINE_FX.frio)*(1-ci);
  matFinal.uniforms.film.value=POSTFX.pelicula/100;
  matFinal.uniforms.grainAmt.value=0.038*POSTFX.grano/50;matFXAA.uniforms.grainAmt.value=0.024*POSTFX.grano/50;
  matFinal.uniforms.exp.value=(isMetro?1:(1-0.14*ci-0.05*cd))*(1-0.3*CINE_FX.on+0.5*CINE_FX.rayo); // en una escena, más oscuro: que manden las bengalas
  rebotePrepara(dt,isMetro);
  if(PRUEBA){renderer.setRenderTarget(null);renderer.render(activeScene,camera);reboteFin();return;}
  renderer.setRenderTarget(rtS);renderer.render(activeScene,camera);reboteFin();
  const conAO=!!(rtO1&&rtS.depthTexture),conAire=!!(rtV&&rtS.depthTexture);matFinal.uniforms.ao.value=conAO?(rtO2?1:2):0;
  matFinal.uniforms.tD.value=rtS.depthTexture;matFinal.uniforms.cf.value.set(camera.near,camera.far);
  let fuente=rtS;
  if(CINE_FX.on>0.01&&CINE_FX.abre>0.3&&rtS.depthTexture){ // foco de escena, a media resolución si la pantalla es grande
    if(!rtD)rtD=mkRT(RW,RH,true);matDOF.uniforms.t.value=rtS.texture;matDOF.uniforms.tD.value=rtS.depthTexture;matDOF.uniforms.pInv.value.copy(camera.projectionMatrixInverse);
    matDOF.uniforms.foco.value=CINE_FX.foco;matDOF.uniforms.abre.value=CINE_FX.abre*CINE_FX.on*RH/1080;matDOF.uniforms.px.value.set(1/RW,1/RH);pass(matDOF,rtD);fuente=rtD;}
  if(CINE_FX.on>0.01&&rtS.depthTexture&&!isMetro){ // el obturador queda abierto 1/48 s, corra a los cuadros que corra
    if(barHay&&CINE_FX.barre>0&&dt>0){const U=matBarre.uniforms;if(!rtD2)rtD2=mkRT(RW,RH,true);U.t.value=fuente.texture;U.tD.value=rtS.depthTexture;U.pInv.value.copy(camera.projectionMatrixInverse);U.antes.value.multiplyMatrices(_barP,camera.matrixWorld);U.foco.value=CINE_FX.foco;U.k.value=CINE_FX.barre*Math.min(1.5,1/48/dt);pass(matBarre,rtD2);fuente=rtD2;}
    _barP.multiplyMatrices(camera.projectionMatrix,_barA.copy(camera.matrixWorld).invert());barHay=true;
  }else barHay=false;
  const conRefl=!!(rtR&&rtS.depthTexture)&&!isMetro&&fuente===rtS;matFinal.uniforms.refl.value=conRefl?CONFIG.mundo.reflejo.fuerza:0;if(conRefl){reflejoPasa(rtR,rtS);matFinal.uniforms.tR.value=rtR.texture;}
  matFinal.uniforms.cin.value=CINE_FX.on;matFinal.uniforms.gris.value=CINE_FX.gris;matFinal.uniforms.ray.value=CINE_FX.rayo;
  if(conAO&&!rtO2){n8.scene=activeScene;n8.render(renderer,rtO1);matFinal.uniforms.tAO.value=rtO1.texture;}
  else if(conAO){
    matAO.uniforms.tD.value=matAOBlur.uniforms.tD.value=rtS.depthTexture;
    matAO.uniforms.pInv.value.copy(camera.projectionMatrixInverse);matAOBlur.uniforms.pInv.value.copy(camera.projectionMatrixInverse);
    matAO.uniforms.py.value=camera.projectionMatrix.elements[5];matAO.uniforms.camW.value.copy(camera.matrixWorld);matAO.uniforms.bruma.value=isMetro?0:activeScene.fog?.density||0;contactoCuerpos(activeScene,dt);
    pass(matAO,rtO1);
    matAOBlur.uniforms.t.value=rtO1.texture;matAOBlur.uniforms.d.value.set(2/RW,0);pass(matAOBlur,rtO2);
    matAOBlur.uniforms.t.value=rtO2.texture;matAOBlur.uniforms.d.value.set(0,2/RH);pass(matAOBlur,rtO1);
    matFinal.uniforms.tAO.value=rtO1.texture;}
  matFinal.uniforms.aire.value=conAire?POSTFX.aire/50:0;
  if(conAire){airePrepara(activeScene,dt,isMetro);matAire.uniforms.tD.value=matAOBlur.uniforms.tD.value=rtS.depthTexture;matAOBlur.uniforms.pInv.value.copy(camera.projectionMatrixInverse);
    pass(matAire,rtV);matAOBlur.uniforms.t.value=rtV.texture;matAOBlur.uniforms.d.value.set(2/RW,0);pass(matAOBlur,rtV2);
    matAOBlur.uniforms.t.value=rtV2.texture;matAOBlur.uniforms.d.value.set(0,2/RH);pass(matAOBlur,rtV);matFinal.uniforms.tV.value=rtV.texture;}
  if(q.bloom){
    matBright.uniforms.t.value=fuente.texture;pass(matBright,rtA1);
    matBlur.uniforms.t.value=rtA1.texture;matBlur.uniforms.d.value.set(1.4/BW,0);pass(matBlur,rtA2);
    matBlur.uniforms.t.value=rtA2.texture;matBlur.uniforms.d.value.set(0,1.4/BH);pass(matBlur,rtA1);
    matBlur.uniforms.t.value=rtA1.texture;matBlur.uniforms.d.value.set(1.8/(BW/2),0);pass(matBlur,rtB1);
    matBlur.uniforms.t.value=rtB1.texture;matBlur.uniforms.d.value.set(0,1.8/(BH/2));pass(matBlur,rtB2);
    matBlur.uniforms.t.value=rtB2.texture;matBlur.uniforms.d.value.set(1.8/(BW/2),0);pass(matBlur,rtB1);
    matBlur.uniforms.t.value=rtB1.texture;matBlur.uniforms.d.value.set(0,1.8/(BH/2));pass(matBlur,rtB2);}
  matFinal.uniforms.tS.value=fuente.texture;
  matFinal.uniforms.tB1.value=rtA1.texture;
  matFinal.uniforms.tB2.value=rtB2.texture;
  matFinal.uniforms.time.value=postT;
  const useAA=!!(q.suavizado&&rtC);
  matFinal.uniforms.grain.value=useAA?0:1;
  if(useAA){pass(matFinal,rtC);matFXAA.uniforms.t.value=rtC.texture;matFXAA.uniforms.time.value=postT;pass(matFXAA,null);}
  else pass(matFinal,null);}
if(PRUEBA){RES="180";QUAL="bajo";}
setRes(RW,RH);ajustarRes();setQuality(QUAL);
if(!SIN_DIBUJO){if(window.ResizeObserver)new ResizeObserver(ajustarRes).observe(canvas);addEventListener("resize",ajustarRes);}

