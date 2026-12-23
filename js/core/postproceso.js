/* Metrorunners · js/core/postproceso.js — oclusión, brillo leve, tono de película, viñeta y grano. En las escenas (CINE_FX): foco con profundidad de campo,
   destellos alargados de lente, separación de color en los bordes y un tono más de cine.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ===== Post-proceso: oclusión ambiental, bloom suave, tono de película, viñeta y grano ===== */
// lo que el jugador ajusta en el panel (T); solo cliente, se recuerda en este navegador
const POST_FABRICA={pelicula:100,grano:50,brillo:50,ao:"auto"},POSTFX=Object.assign({...POST_FABRICA},(function(){try{return JSON.parse(localStorage.getItem("cv_post")||"{}");}catch(e){return {};}})());
function setPostFX(k,v){POSTFX[k]=v;try{localStorage.setItem("cv_post",JSON.stringify(POSTFX));}catch(e){}if(k==="ao")resizePost();}
// 0 apagada, 1 media (8 muestras), 2 alta (12), 3 N8AO; "auto" sigue la calidad gráfica
function aoNivel(){const a=POSTFX.ao;return a==="n8"?3:a==="alta"?2:a==="media"?1:a==="apagada"?0:(qCfg().ao|0);}
const qScene=new THREE.Scene(),qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qMesh=new THREE.Mesh(new THREE.PlaneGeometry(2,
2));
qScene.add(qMesh);
const PV="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
const rtOpt={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
let rtS,rtA1,rtA2,rtB1,rtB2,rtC,rtO1,rtO2,rtD;
// lo que pide una escena: on 0 a 1 · foco en m · abre: cuánto se desenfoca lo que no está en foco (px a 1080)
const CINE_FX={on:0,foco:5,abre:0,rayo:0,gris:0}; // gris: cuánto color se pierde, menos el rojo // rayo: 0 a 1, un relámpago que lo aclara todo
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
// Oclusión ambiental en pantalla (tipo Alchemy/HBAO liviano) a media resolución: reconstruye la posición desde la
// profundidad, mide cuánto tapan los vecinos en un radio de metros reales y se desvanece de lejos (allá manda la niebla)
const AO_GLSL=`uniform sampler2D tD;uniform mat4 pInv;varying vec2 vUv;
vec3 vpos(vec2 uv){float z=texture2D(tD,uv).x;vec4 v=pInv*vec4(uv*2.-1.,z*2.-1.,1.);return v.xyz/v.w;}`;
const matAO=new THREE.ShaderMaterial({defines:{N:12},uniforms:{
  tD:{value:null},pInv:{value:new THREE.Matrix4()},py:{value:1},rad:{value:1.4},str:{value:2.2},px:{value:new THREE.Vector2()},time:{value:0}
},vertexShader:PV,fragmentShader:AO_GLSL+`uniform float py,rad,str,time;uniform vec2 px;
void main(){float z0=texture2D(tD,vUv).x;if(z0>=0.99999){gl_FragColor=vec4(1.);return;}
  vec3 P=vpos(vUv);
  vec3 pr=vpos(vUv+vec2(px.x,0.)),pl=vpos(vUv-vec2(px.x,0.)),pu=vpos(vUv+vec2(0.,px.y)),pd=vpos(vUv-vec2(0.,px.y));
  vec3 dx=abs(pr.z-P.z)<abs(P.z-pl.z)?pr-P:P-pl,dy=abs(pu.z-P.z)<abs(P.z-pd.z)?pu-P:P-pd; // el lado más parejo: sin halos en los bordes
  vec3 n=normalize(cross(dx,dy));
  float dist=-P.z,sr=min(rad*py*0.5/dist,0.12);   // radio en pantalla, con tope para que de cerca no se dispare
  if(sr<px.x*1.5){gl_FragColor=vec4(1.);return;}
  float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));
  float ang=ign*6.2832,occ=0.;
  for(int i=0;i<N;i++){float f=(float(i)+0.5)/float(N);float a=ang+float(i)*2.39996;
    vec2 o=vec2(cos(a),sin(a))*sr*sqrt(f);
    vec3 v=vpos(vUv+o)-P;float d2=dot(v,v);
    float h=max(dot(n,v)*inversesqrt(d2+1e-4)-0.05,0.);
    occ+=h*clamp(1.-d2/(rad*rad*2.),0.,1.);}
  occ=occ/float(N)*str*(1.-smoothstep(45.,110.,dist));
  gl_FragColor=vec4(vec3(clamp(1.-occ,0.,1.)),1.);}`});
// desenfoque que respeta los bordes de profundidad: limpia el ruido sin que la sombra se corra a otro objeto
const matAOBlur=new THREE.ShaderMaterial({uniforms:{t:{value:null},tD:{value:null},pInv:{value:new THREE.Matrix4()},d:{value:new THREE.Vector2()}},
  vertexShader:PV,fragmentShader:AO_GLSL+`uniform sampler2D t;uniform vec2 d;
void main(){float z=-vpos(vUv).z,s=0.,w=0.;
  for(int i=-3;i<=3;i++){vec2 u=vUv+d*float(i);float zi=-vpos(u).z;
    float k=(1.-abs(float(i))*0.12)*clamp(1.-abs(zi-z)/(0.04*z+0.05),0.,1.);s+=texture2D(t,u).r*k;w+=k;}
  gl_FragColor=vec4(vec3(w>0.?s/w:1.),1.);}`});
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
const matFinal=new THREE.ShaderMaterial({uniforms:{
  tAO:{value:null},ao:{value:0},film:{value:1},grainAmt:{value:0.038},grainPx:{value:1},
  noche:{value:0},inf:{value:0},tS:{value:null},tB1:{value:null},tB2:{value:null},time:{value:0},bloom:{value:1},bloomStr:{value:0.62},exp:{value:1},grain:{value:1},cin:{value:0},gris:{value:0},
  res:{value:new THREE.Vector2(480,270)}
},vertexShader:PV,
  fragmentShader:THREE.LUZ_GLSL+`uniform sampler2D tS,tB1,tB2,tAO;uniform float time,bloom,bloomStr,exp,grain,ao,film,grainAmt,grainPx,inf,noche,cin,gris;uniform vec2 res;varying vec2 vUv;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// curva de cine (ACES de Narkowicz) sobre la luz en lineal; la escena llega en lineal y pasa a pantalla antes del tono
vec3 cine(vec3 c){vec3 x=pow(c,vec3(2.2))*1.03;return pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(.4545));}
void main(){vec2 uv=vUv;vec3 c;
  if(inf>0.){vec2 d=uv-.5;float k=inf*smoothstep(.02,.6,length(d));  // infección: ondula y separa colores hacia los bordes; el centro, donde se apunta, casi no
    uv+=vec2(sin(uv.y*7.+time*1.1),cos(uv.x*6.+time*.9))*.007*k;vec2 a=d*.014*k;
    c=vec3(texture2D(tS,uv+a).r,texture2D(tS,uv).g,texture2D(tS,uv-a).b);}
  else if(cin>0.){vec2 a=(uv-.5)*.006*cin*length(uv-.5);c=vec3(texture2D(tS,uv+a).r,texture2D(tS,uv).g,texture2D(tS,uv-a).b);} // escena: el color se separa hacia los bordes, como en un lente
  else c=texture2D(tS,uv).rgb;
  c=clamp(cvGam(c)*exp,0.,8.);                                // de luz a pantalla: desde aquí, el tono gastado aprobado
  if(ao>0.5){float o=texture2D(tAO,uv).r;float lb=max(max(c.r,c.g),c.b);c*=mix(o,1.,smoothstep(0.75,1.5,lb));} // neón y focos no se ensucian
  if(bloom>0.5)c+=(texture2D(tB1,uv).rgb*0.38+texture2D(tB2,uv).rgb*0.44)*bloomStr;
  if(cin>0.){vec3 r=vec3(0.);for(int i=1;i<=6;i++){float o=float(i)*.035;r+=(texture2D(tB1,uv+vec2(o,0.)).rgb+texture2D(tB1,uv-vec2(o,0.)).rgb)*(1.-float(i)/7.);}c+=r*vec3(.55,.75,1.25)*.16*cin;} // destello alargado de lente anamórfico
  vec3 c0=c/(1.+c*0.22)*1.12;                              // versión neutra (tono de película al 0%)
  float l=dot(c,vec3(.299,.587,.114));
  c=mix(vec3(l),c,0.76);                                   // color real y gastado, nada limpio
  c*=mix(mix(vec3(0.97,0.95,0.91),vec3(0.87,0.95,1.06),noche),vec3(1.07,1.00,0.89),smoothstep(0.10,0.80,l)); // sombras de polvo (frías de noche), luces ámbar
  c=mix(c/(1.+c*0.22)*1.12,cine(c),0.45);                  // lo muy claro se dobla como en película, sin cortarse
  c=c*c*(3.-2.*clamp(c,0.,1.))*0.30+c*0.70;                // curva en S de película: contraste sin quemar
  c=c*0.94+mix(vec3(0.030,0.026,0.020),vec3(0.022,0.027,0.034),noche); // negros levantados: polvo de día, azul de noche
  c=pow(c,vec3(0.97));
  c=mix(c0,c,film);
  if(cin>0.){float k=dot(c,vec3(.3,.59,.11)),fu=smoothstep(.12,.42,c.r-max(c.g,c.b)),ro=smoothstep(.05,.24,c.r-max(c.g,c.b));   // escena: la arena pierde el amarillo y queda fría; el rojo de las bengalas, no
    vec3 f=mix(c,vec3(k),.5)*mix(vec3(.74,.95,1.2),vec3(1.12,1.,.84),smoothstep(.12,.72,k));c=mix(c,mix(f,c*vec3(1.15,.95,.9),fu),.85*cin);c=mix(c,smoothstep(0.,1.,c),.4*cin);
    c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.95,1.,1.03),gris*cin*(1.-.95*ro));}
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
  {type:THREE.HalfFloatType,minFilter:pix?THREE.NearestFilter:THREE.LinearFilter,magFilter:pix?THREE.NearestFilter:THREE.LinearFilter,depthBuffer:true,stencilBuffer:true}):rtOpt); // con stencil, three pide 24 bits de profundidad; sin él son 16 y de lejos parpadean las marcas del suelo
  if(prof)rt.samples=Math.min(qCfg().muestras||0,renderer.capabilities.maxSamples||0); // bordes de rejas, cables y barandas
  if(prof&&THREE.DepthTexture){ // la profundidad queda legible para la oclusión ambiental (24 bits + stencil, igual que antes)
    const dt=new THREE.DepthTexture(rt.width,rt.height);dt.format=THREE.DepthStencilFormat;dt.type=THREE.UnsignedInt248Type;
    dt.minFilter=dt.magFilter=THREE.NearestFilter;rt.depthTexture=dt;}
  return rt;
}
function resizePost(){
  [rtS,rtA1,rtA2,rtB1,rtB2,rtC,rtO1,rtO2,rtD].forEach(r=>{if(r){r.depthTexture?.dispose();r.dispose();}});
  const aoN=SIN_DIBUJO?0:aoNivel();
  rtS=mkRT(RW,RH,true,!SIN_DIBUJO); // la profundidad legible sirve a la oclusión y al foco de las escenas
  rtD=null;
  rtO1=rtO2=null;
  if(aoN===3){rtO1=mkRT(RW,RH);n8Prepara();}
  else if(aoN>0){rtO1=mkRT(RW/2,RH/2);rtO2=mkRT(RW/2,RH/2);
    if(matAO.defines.N!==(aoN>1?12:8)){matAO.defines.N=aoN>1?12:8;matAO.needsUpdate=true;}
    matAO.uniforms.px.value.set(2/RW,2/RH);}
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
  const cd=isMetro?0:CICLO.estado.dia*(1-ci); // de día el cielo es claro: que no florezca entero
  matBright.uniforms.thr.value=0.74+0.16*ci+0.14*cd;
  matFinal.uniforms.bloomStr.value=(0.42-0.22*ci)*(1-0.3*cd)*POSTFX.brillo/50; // menos que antes: ahora la escena guarda lo que pasa de blanco y los focos rinden más
  matFinal.uniforms.noche.value=isMetro?0:CICLO.estado.noche*(1-ci);
  matFinal.uniforms.film.value=POSTFX.pelicula/100;
  matFinal.uniforms.grainAmt.value=0.038*POSTFX.grano/50;matFXAA.uniforms.grainAmt.value=0.024*POSTFX.grano/50;
  matFinal.uniforms.exp.value=(isMetro?1:(1-0.14*ci-0.05*cd))*(1-0.3*CINE_FX.on+0.5*CINE_FX.rayo); // en una escena, más oscuro: que manden las bengalas
  if(PRUEBA&&!PRUEBA.includes("real")){renderer.setRenderTarget(null);renderer.render(activeScene,camera);return;}
  renderer.setRenderTarget(rtS);renderer.render(activeScene,camera);
  const conAO=!!(rtO1&&rtS.depthTexture);matFinal.uniforms.ao.value=conAO?1:0;
  let fuente=rtS;
  if(CINE_FX.on>0.01&&CINE_FX.abre>0.3&&rtS.depthTexture){ // foco de escena, a media resolución si la pantalla es grande
    if(!rtD)rtD=mkRT(RW,RH,true);matDOF.uniforms.t.value=rtS.texture;matDOF.uniforms.tD.value=rtS.depthTexture;matDOF.uniforms.pInv.value.copy(camera.projectionMatrixInverse);
    matDOF.uniforms.foco.value=CINE_FX.foco;matDOF.uniforms.abre.value=CINE_FX.abre*CINE_FX.on*RH/1080;matDOF.uniforms.px.value.set(1/RW,1/RH);pass(matDOF,rtD);fuente=rtD;}
  matFinal.uniforms.cin.value=CINE_FX.on;matFinal.uniforms.gris.value=CINE_FX.gris;
  if(conAO&&!rtO2){n8.scene=activeScene;n8.render(renderer,rtO1);matFinal.uniforms.tAO.value=rtO1.texture;}
  else if(conAO){
    matAO.uniforms.tD.value=matAOBlur.uniforms.tD.value=rtS.depthTexture;
    matAO.uniforms.pInv.value.copy(camera.projectionMatrixInverse);matAOBlur.uniforms.pInv.value.copy(camera.projectionMatrixInverse);
    matAO.uniforms.py.value=camera.projectionMatrix.elements[5];
    pass(matAO,rtO1);
    matAOBlur.uniforms.t.value=rtO1.texture;matAOBlur.uniforms.d.value.set(2/RW,0);pass(matAOBlur,rtO2);
    matAOBlur.uniforms.t.value=rtO2.texture;matAOBlur.uniforms.d.value.set(0,2/RH);pass(matAOBlur,rtO1);
    matFinal.uniforms.tAO.value=rtO1.texture;}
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
if(PRUEBA&&!PRUEBA.includes("real")){RES="180";QUAL="bajo";}
setRes(RW,RH);ajustarRes();setQuality(QUAL);
if(!SIN_DIBUJO){if(window.ResizeObserver)new ResizeObserver(ajustarRes).observe(canvas);addEventListener("resize",ajustarRes);}

