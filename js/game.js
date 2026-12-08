(function(){
"use strict";
const $=id=>document.getElementById(id);
let campaign, backpack;
const TOUCHDEV=(window.matchMedia&&matchMedia("(pointer:coarse)").matches)||(("ontouchstart" in window)&&navigator.maxTouchPoints>0)||/[?&]touch\b/.test(location.search);
if(typeof THREE==="undefined"){$("err").style.display="flex";$("errmsg").textContent="No se cargó la librería 3D (Three.js). Revisa tu conexión y recarga.";return;}

/* ================= Ajustes de movimiento ================= */
const P_DEF={runSpeed:6.5,sprintSpeed:10.5,staDrain:16,staRegen:22,accel:26,friction:34,turnSlow:11,turnFast:2.6,turnLoss:0.45,sprint:0.3,skidMin:7.5,skidDecel:30,airAccel:28,gravity:32,jumpVel:11.5,jumpCut:0.45,coyote:0.12,buffer:0.12,slideBoost:1.35,slideFric:5,dashSpeed:22,wallSlide:3.5,camDist:6.5,sens:1};
const SLIDERS=[["runSpeed","Velocidad al correr (trote)",3,12,0.5],["sprintSpeed","Velocidad de sprint (Shift)",6,18,0.5],["staDrain","Gasto de stamina al sprintar",4,50,1],["staRegen","Recuperación de stamina",5,60,1],["accel","Aceleración en suelo",8,120,2],["friction","Frenado en suelo",8,120,2],["turnSlow","Giro a baja velocidad",4,20,0.5],["turnFast","Giro a máxima velocidad",0.8,10,0.2],["turnLoss","Pérdida de velocidad al girar",0,1,0.05],["sprint","Bono de sprint (momentum)",0,0.6,0.02],["skidMin","Velocidad mín. para derrapar",4,14,0.5],["skidDecel","Fuerza del derrape",10,70,2],["airAccel","Control en el aire",5,80,1],["gravity","Gravedad",15,60,1],["jumpVel","Fuerza de salto",6,18,0.5],["jumpCut","Salto corto al soltar",0.1,1,0.05],["coyote","Margen tras cornisa (s)",0,0.3,0.01],["buffer","Memoria del salto (s)",0,0.3,0.01],["slideBoost","Impulso al deslizar",1,2,0.05],["slideFric","Fricción al deslizar",1,20,0.5],["wallSlide","Caída por la pared",1,10,0.5],["camDist","Distancia de cámara",3,12,0.5],["sens","Sensibilidad de cámara",0.3,2.5,0.1]];
const P=Object.assign({},P_DEF);
try{const sv=JSON.parse(localStorage.getItem("cv_P3")||"null");if(sv)for(const k in P_DEF)if(typeof sv[k]==="number")P[k]=sv[k];}catch(e){}
function saveP(){try{localStorage.setItem("cv_P3",JSON.stringify(P));}catch(e){}}
function lerp(a,b,t){return a+(b-a)*t;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
let seed=20261207;function rng(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
const rr=(a,b)=>a+Math.random()*(b-a);

/* ================= Render pixelado ================= */
const canvas=$("c");let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:"high-performance"});}
catch(e){$("err").style.display="flex";$("errmsg").textContent="Tu navegador no pudo abrir gráficos 3D (WebGL).";return;}
renderer.setPixelRatio(1);
const scene=new THREE.Scene();const FOG=0x0b1622;
scene.background=new THREE.Color(FOG);scene.fog=new THREE.FogExp2(FOG,0.0075);
const camera=new THREE.PerspectiveCamera(62,16/9,0.1,900);
let RW=1280,RH=720;
function setRes(w,h){RW=w;RH=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(typeof resizePost==="function")resizePost();}


const ambL=new THREE.AmbientLight(0x54708a,0.95),hemiL=new THREE.HemisphereLight(0x6a8aa8,0x10141c,0.5);scene.add(ambL);scene.add(hemiL);

/* ================= Texturas ================= */
function mkCanvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
function nearest(t){t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;return t;}
function repeat(t){t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
const glowTex=(function(){const c=mkCanvas(64,64),x=c.getContext("2d");const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.35,"rgba(255,255,255,.45)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
function glow(col,sx,sy,op){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op==null?0.8:op,fog:false}));s.scale.set(sx,sy||sx,1);return s;}
/* ================= TEXTURAS PROCEDURALES (lineales, con mipmaps) ================= */
const ANISO=Math.min(8,renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():1);
function smoothT(t){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=ANISO;return t;}
function blobs(x,w,h,n,r0,r1,cols){for(let i=0;i<n;i++){const r=r0+rng()*(r1-r0),cx=rng()*w,cy=rng()*h,g=x.createRadialGradient(cx,cy,0,cx,cy,r),c=cols[(rng()*cols.length)|0];
  g.addColorStop(0,c);g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;for(const ox of [-w,0,w])for(const oy of [-h,0,h])if(Math.abs(cx+ox-w/2)<w/2+r&&Math.abs(cy+oy-h/2)<h/2+r){x.save();x.translate(ox,oy);x.fillRect(cx-r,cy-r,2*r,2*r);x.restore();}}}
function speck(x,w,h,n,cols,s){for(let i=0;i<n;i++){x.fillStyle=cols[(rng()*cols.length)|0];const z=1+(rng()*(s||2)|0);x.fillRect(rng()*w|0,rng()*h|0,z,z);}}
function crack(x,w,h,n,col,lw){x.strokeStyle=col;x.lineWidth=lw||1;for(let k=0;k<n;k++){let px=rng()*w,py=rng()*h;x.beginPath();x.moveTo(px,py);const a0=rng()*6.28;
  for(let i=0;i<14;i++){const a=a0+(rng()-0.5)*1.6;px+=Math.cos(a)*6;py+=Math.sin(a)*6;x.lineTo(px,py);}x.stroke();}}
// hormigón / revoque genérico (se tiñe con el color de cada pieza)
const TX_CONC=(function(){const S=256,c=mkCanvas(S,S),x=c.getContext("2d");x.fillStyle="#d4d4d4";x.fillRect(0,0,S,S);
  blobs(x,S,S,90,10,60,["rgba(255,255,255,.10)","rgba(0,0,0,.10)","rgba(40,30,20,.08)"]);speck(x,S,S,2600,["rgba(0,0,0,.18)","rgba(255,255,255,.18)","rgba(60,50,40,.15)"],2);
  for(let i=0;i<14;i++){const sx=rng()*S,sw=4+rng()*14,g=x.createLinearGradient(0,0,0,S*(0.3+rng()*0.6));g.addColorStop(0,"rgba(20,18,16,.22)");g.addColorStop(1,"rgba(20,18,16,0)");x.fillStyle=g;x.fillRect(sx,0,sw,S);}
  x.fillStyle="rgba(0,0,0,.12)";x.fillRect(0,S/2,S,2);x.fillRect(0,0,S,2);crack(x,S,S,4,"rgba(0,0,0,.35)",1);return smoothT(new THREE.CanvasTexture(c));})();
// baldosas de vereda
const TX_PAVE=(function(){const S=256,c=mkCanvas(S,S),x=c.getContext("2d"),n=4,t=S/n;x.fillStyle="#3a3a3a";x.fillRect(0,0,S,S);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=196+(rng()*40|0);x.fillStyle="rgb("+v+","+v+","+(v-4)+")";x.fillRect(i*t+2,j*t+2,t-4,t-4);
    x.fillStyle="rgba(255,255,255,.08)";x.fillRect(i*t+2,j*t+2,t-4,3);x.fillStyle="rgba(0,0,0,.10)";x.fillRect(i*t+2,j*t+t-5,t-4,3);}
  speck(x,S,S,2000,["rgba(0,0,0,.2)","rgba(255,255,255,.15)"],2);blobs(x,S,S,30,8,40,["rgba(0,0,0,.14)","rgba(30,40,20,.10)"]);crack(x,S,S,3,"rgba(0,0,0,.45)",1.2);
  return smoothT(new THREE.CanvasTexture(c));})();
// tejas
const TX_TILE=(function(){const S=256,c=mkCanvas(S,S),x=c.getContext("2d"),rh=S/8,cw=S/8;x.fillStyle="#808080";x.fillRect(0,0,S,S);
  for(let r=0;r<8;r++)for(let k=0;k<9;k++){const px=k*cw-(r%2?cw/2:0),py=r*rh,v=170+(rng()*60|0),g=x.createLinearGradient(0,py,0,py+rh);
    g.addColorStop(0,"rgb("+(v-40)+","+(v-40)+","+(v-40)+")");g.addColorStop(0.7,"rgb("+v+","+v+","+v+")");g.addColorStop(1,"rgb("+(v-70)+","+(v-70)+","+(v-70)+")");x.fillStyle=g;x.fillRect(px+1,py,cw-2,rh-1);}
  blobs(x,S,S,26,10,40,["rgba(20,40,10,.18)","rgba(0,0,0,.15)"]);speck(x,S,S,900,["rgba(0,0,0,.2)"],2);return smoothT(new THREE.CanvasTexture(c));})();
// pasto / tierra / follaje
const TX_GRND=(function(){const S=256,c=mkCanvas(S,S),x=c.getContext("2d");x.fillStyle="#b8b8b8";x.fillRect(0,0,S,S);
  blobs(x,S,S,160,4,24,["rgba(255,255,255,.18)","rgba(0,0,0,.22)","rgba(0,0,0,.12)"]);
  for(let i=0;i<3500;i++){const px=rng()*S,py=rng()*S,l=2+rng()*5;x.strokeStyle=rng()<0.5?"rgba(255,255,255,.22)":"rgba(0,0,0,.22)";x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.lineTo(px+(rng()-0.5)*2,py-l);x.stroke();}
  return smoothT(new THREE.CanvasTexture(c));})();
// asfalto (no teñido)
const TX_ASPH=(function(){const S=512,c=mkCanvas(S,S),x=c.getContext("2d");x.fillStyle="#24272d";x.fillRect(0,0,S,S);
  blobs(x,S,S,70,20,90,["rgba(0,0,0,.25)","rgba(255,255,255,.04)","rgba(10,10,14,.3)"]);
  speck(x,S,S,22000,["rgba(255,255,255,.10)","rgba(0,0,0,.35)","rgba(120,120,130,.12)"],2);
  for(let i=0;i<6;i++){x.fillStyle="rgba(8,8,10,.45)";const w=30+rng()*90,h=20+rng()*60;x.fillRect(rng()*S,rng()*S,w,h);}
  blobs(x,S,S,8,10,30,["rgba(40,20,60,.25)","rgba(0,0,0,.4)"]);crack(x,S,S,10,"rgba(0,0,0,.6)",1.4);
  return smoothT(new THREE.CanvasTexture(c));})();

const asphalt=TX_ASPH;
const WINC=["#22e8ff","#ff2bd6","#ffd23f","#ffb347","#ffd23f","#22e8ff","#ff5fa8"];
function winPair(){const w=64,h=128,a=mkCanvas(w,h),b=mkCanvas(w,h),x=a.getContext("2d"),y=b.getContext("2d");
  x.fillStyle="#223344";x.fillRect(0,0,w,h);for(let j=0;j<h;j+=16){x.fillStyle="#16222e";x.fillRect(0,j,w,2);}x.fillStyle="#16222e";for(let i=0;i<w;i+=16)x.fillRect(i,0,2,h);
  y.fillStyle="#000";y.fillRect(0,0,w,h);
  for(let r=0;r<8;r++)for(let c=0;c<4;c++){const px=c*16+4,py=r*16+4;const lit=rng()<0.3;
    if(lit){const col=WINC[(rng()*WINC.length)|0];x.fillStyle=col;x.fillRect(px,py,8,8);y.fillStyle=col;y.fillRect(px,py,8,8);}else{x.fillStyle="#120c2a";x.fillRect(px,py,8,8);}}
  return {map:nearest(repeat(new THREE.CanvasTexture(a))),em:nearest(repeat(new THREE.CanvasTexture(b)))};}
const bTex=[winPair(),winPair(),winPair(),winPair()];
function neonSign(lines,col,w,h){const cw=256,ch=Math.max(32,Math.round(256*h/w)),c=mkCanvas(cw,ch),x=c.getContext("2d");
  x.fillStyle="#0a0618";x.fillRect(0,0,cw,ch);x.strokeStyle=col;x.lineWidth=4;x.strokeRect(4,4,cw-8,ch-8);
  x.fillStyle=col;x.textAlign="center";x.textBaseline="middle";const n=lines.length;
  for(let i=0;i<n;i++){const fs=Math.floor(ch/(n+0.9)*(n>1?(i?0.85:1):0.8));x.font="bold "+fs+"px monospace";x.fillText(lines[i],cw/2,ch*(i+1)/(n+1)+2);}
  const t=nearest(new THREE.CanvasTexture(c));const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,fog:false}));return m;}
const matCache={};function lam(c){return matCache[c]||(matCache[c]=new THREE.MeshLambertMaterial({color:c}));}

/* ================= Nivel ================= */
const WB=1000;const WX0=-1045,WX1=900,WZ0=-610,WZ1=475,WCX=(WX0+WX1)/2,WCZ=(WZ0+WZ1)/2,WW=WX1-WX0,WD=WZ1-WZ0;
const boxes=[];const mmShapes=[];
function addBox(x,y,z,w,h,d,tag){const b={x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2,tag:tag||"",_q:0};boxes.push(b);if(gridOn)gridAdd(b);return b;}
const GC=8,GRID=new Map(),BIGB=[],QB=[];let gridOn=false,qStamp=0;
function gridAdd(b){const ix0=Math.floor(b.x0/GC),ix1=Math.floor(b.x1/GC),iz0=Math.floor(b.z0/GC),iz1=Math.floor(b.z1/GC);
  if((ix1-ix0+1)*(iz1-iz0+1)>300){BIGB.push(b);return;}for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){const k=(ix+2000)*4096+(iz+2000);let a=GRID.get(k);if(!a){a=[];GRID.set(k,a);}a.push(b);}}
function buildGrid(){for(const b of boxes)gridAdd(b);gridOn=true;}
function qBoxes(x0,x1,z0,z1){if(campaign?.arena())return campaign.colliders.filter(b=>b.x1>x0&&b.x0<x1&&b.z1>z0&&b.z0<z1);if(!gridOn)return boxes;qStamp++;QB.length=0;for(const b of BIGB)if(b.x1>x0&&b.x0<x1&&b.z1>z0&&b.z0<z1)QB.push(b);
  const ix0=Math.floor(x0/GC),ix1=Math.floor(x1/GC),iz0=Math.floor(z0/GC),iz1=Math.floor(z1/GC);
  for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){const a=GRID.get((ix+2000)*4096+(iz+2000));if(!a)continue;for(const b of a)if(b._q!==qStamp){b._q=qStamp;QB.push(b);}}
  if(campaign?.active())for(const b of campaign.colliders)if(b.x1>x0&&b.x0<x1&&b.z1>z0&&b.z0<z1)QB.push(b);
  return QB;}
function solid(x,y,z,w,h,d,col,edge){addBox(x,y,z,w,h,d,"p");const g=new THREE.BoxGeometry(w,h,d);const m=new THREE.Mesh(g,lam(col||0x2a2150));m.position.set(x,y+h/2,z);scene.add(m);
  const e=new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:edge||0xff2bd6}));e.position.copy(m.position);scene.add(e);}
function building(x,z,w,d,h,face,lines,col,collide,sy,sw,sh){
  const pair=bTex[(rng()*bTex.length)|0];
  const mk=()=>{const m=pair.map.clone(),e=pair.em.clone();m.needsUpdate=e.needsUpdate=true;const rp=Math.max(w,d)/6,rv=h/12;m.repeat.set(rp,rv);e.repeat.set(rp,rv);return new THREE.MeshLambertMaterial({map:m,emissive:0xffffff,emissiveMap:e,emissiveIntensity:0.8});};
  const side=mk(),roof=lam(0x140b26);
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[side,side,roof,roof,side,side]);mesh.position.set(x,h/2,z);scene.add(mesh);
  if(collide!==false){addBox(x,0,z,w,h,d,"b");mmShapes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});}
  if(lines){const W=sw||7,Hh=sh||2.6,y=sy||(7+rng()*5);const s=neonSign(lines,col,W,Hh);let px=x,pz=z,ry=0;
    if(face==="n"){pz=z+d/2+0.06;}else if(face==="s"){pz=z-d/2-0.06;ry=Math.PI;}else if(face==="w"){px=x+w/2+0.06;ry=Math.PI/2;}else{px=x-w/2-0.06;ry=-Math.PI/2;}
    s.position.set(px,Math.min(y,h-2),pz);s.rotation.y=ry;scene.add(s);
    const g=glow(new THREE.Color(col),W*1.9,Hh*2.6,0.5);const off=0.6;g.position.set(px+(face==="w"?off:face==="e"?-off:0),s.position.y,pz+(face==="n"?off:face==="s"?-off:0));scene.add(g);
    if(face==="n"||face==="s"){}
  }
}
// suelo
addBox(WCX,-1,WCZ,WW+40,1,WD+40,"f");
const floor=new THREE.Mesh(new THREE.PlaneGeometry(WW+400,WD+400),new THREE.MeshLambertMaterial({map:asphalt}));floor.rotation.x=-Math.PI/2;floor.position.set(WCX,0,WCZ);asphalt.repeat.set((WW+400)/7,(WD+400)/7);scene.add(floor);
/* ===== Asfalto mojado: reflejo plano de la ciudad en charcos ===== */
const rtR=new THREE.WebGLRenderTarget(240,135,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
const reflCam=new THREE.PerspectiveCamera();const texMat=new THREE.Matrix4();
const wetMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  uniforms:{tRefl:{value:rtR.texture},texMat:{value:texMat},time:{value:0},camPos:{value:new THREE.Vector3()}},
  vertexShader:"uniform mat4 texMat;varying vec3 vW;varying vec4 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vP=texMat*w;gl_Position=projectionMatrix*viewMatrix*w;}",
  fragmentShader:`uniform sampler2D tRefl;uniform float time;uniform vec3 camPos;varying vec3 vW;varying vec4 vP;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.5+n(p*2.1)*.3+n(p*4.3)*.2;}
void main(){
  float d=length(camPos-vW);if(d>380.){gl_FragColor=vec4(0.);return;}  // más allá de 380 m fade<1 %: no vale la pena el fbm ni los 4 muestreos
  float m=fbm(vW.xz*0.09+3.0);float puddle=smoothstep(0.5,0.64,m);
  float wet=0.3+0.7*puddle;
  vec2 rip=(vec2(n(vW.xz*7.+time*0.7),n(vW.xz*7.+9.-time*0.6))-.5)*(0.010+0.020*puddle);
  vec2 uv=vP.xy/vP.w+rip;
  vec3 r=texture2D(tRefl,uv).rgb*0.4+texture2D(tRefl,uv+vec2(0.006,0.)).rgb*0.2+texture2D(tRefl,uv-vec2(0.006,0.)).rgb*0.2+texture2D(tRefl,uv+vec2(0.,0.008)).rgb*0.2;
  vec3 V=normalize(camPos-vW);float fr=pow(1.-clamp(V.y,0.,1.),2.2)*0.8+0.2;
  float fade=exp(-d*0.012);
  gl_FragColor=vec4(r*wet*fr*fade*1.25,1.);}`});
const wetMesh=new THREE.Mesh(new THREE.PlaneGeometry(WW+400,WD+400),wetMat);wetMesh.rotation.x=-Math.PI/2;wetMesh.position.set(WCX,0,WCZ);wetMesh.position.y=0.012;wetMesh.renderOrder=2;scene.add(wetMesh);
const _n=new THREE.Vector3(0,1,0),_v=new THREE.Vector3(),_t=new THREE.Vector3(),_rp=new THREE.Vector3(),_cp=new THREE.Vector3(),_rm=new THREE.Matrix4(),_la=new THREE.Vector3();
function renderReflection(){
  camera.updateMatrixWorld();_cp.setFromMatrixPosition(camera.matrixWorld);_rp.set(0,0,0);
  _v.subVectors(_rp,_cp);_v.reflect(_n).negate().add(_rp);
  _rm.extractRotation(camera.matrixWorld);_la.set(0,0,-1).applyMatrix4(_rm).add(_cp);
  _t.subVectors(_rp,_la);_t.reflect(_n).negate().add(_rp);
  reflCam.position.copy(_v);reflCam.up.set(0,1,0).applyMatrix4(_rm).reflect(_n);reflCam.lookAt(_t);
  reflCam.fov=camera.fov;reflCam.aspect=camera.aspect;reflCam.near=camera.near;reflCam.far=camera.far;reflCam.updateProjectionMatrix();reflCam.updateMatrixWorld();
  reflCam.matrixWorldInverse.copy(reflCam.matrixWorld).invert();
  texMat.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);texMat.multiply(reflCam.projectionMatrix);texMat.multiply(reflCam.matrixWorldInverse);
  wetMat.uniforms.camPos.value.copy(_cp);
  const _fg=fpGun.visible;fpGun.visible=false;floor.visible=false;wetMesh.visible=false;renderer.setRenderTarget(rtR);renderer.render(scene,reflCam);renderer.setRenderTarget(null);floor.visible=true;wetMesh.visible=true;fpGun.visible=_fg;}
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
function renderPost(dt){postT+=dt;wetMat.uniforms.time.value=postT;
  if(!campaign?.arena())renderReflection();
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

/* ================= CIUDAD: barrios, torres y estilos ================= */
const DIS=[
 {n:"CENTRO · PAJARITOS",col:"#22e8ff",fog:0x0b1420,amb:0x50688a,hs:0x6a86a8,hg:0x10141c,tint:0x0a2a4a},
 {n:"BARRIO CÍVICO",col:"#ffb030",fog:0x16110c,amb:0x7a6a55,hs:0x8a7a60,hg:0x14100a,tint:0x3a2808},
 {n:"POBLACIÓN GRAL. ORDÓÑEZ",col:"#ff6a30",fog:0x170c0c,amb:0x7a4a4a,hs:0x8a5a5a,hg:0x140808,tint:0x3a1410},
 {n:"LA COLONIA · EL CARMEN",col:"#ff7ab8",fog:0x120a16,amb:0x6a4a7a,hs:0x7a5a8a,hg:0x100814,tint:0x3a1030},
 {n:"TEMPLO VOTIVO",col:"#7ae8ff",fog:0x0a1218,amb:0x4a6a7a,hs:0x6a8a9a,hg:0x0a1014,tint:0x0a2a3a},
 {n:"PLAZA DE MAIPÚ",col:"#5dff8a",fog:0x07140e,amb:0x4a7a5e,hs:0x5a9a74,hg:0x0a140c,tint:0x0a3a1c},
 {n:"ESTADIO",col:"#ff4a20",fog:0x160a06,amb:0x7a4a3a,hs:0x8a5a4a,hg:0x120806,tint:0x3a1408},
 {n:"CAMPUS ORIENTE",col:"#c070ff",fog:0x0e0a18,amb:0x5a4a8a,hs:0x6a5a9a,hg:0x0c0814,tint:0x2a1048}];
function districtAt(x,z){if(x>16&&x<431&&z>-230&&z<-20)return 5;if(Math.hypot(x+845,z-20)<150)return 4;if(x>306&&z<-398||x>438&&z<-318)return 6;if(x>16&&x<438&&z<-230)return 1;
  if(x>438&&z<0)return 7;if(x>380&&z>0&&typeof xD==="function"&&x>xD(z))return 7;if(Math.abs(x)<150&&Math.abs(z)<160)return 0;return z<0?2:3;}
function inSafe(x,z){return (x>16&&x<431&&z>-230&&z<-20)||Math.hypot(x+845,z-20)<60;}
/* ---- lotes de geometría fusionada por material ---- */
const BATCH={};
// búfer tipado que crece al doble: evita arreglos JS dinámicos y la copia extra de Float32BufferAttribute
class GA{constructor(T,c){this.a=new T(c||1024);this.n=0;}
  g(k){const b=new this.a.constructor(Math.max(this.a.length*2,this.n+k));b.set(this.a);this.a=b;return b;}
  p1(x){let a=this.a;const n=this.n;if(n+1>a.length)a=this.g(1);a[n]=x;this.n=n+1;}
  p2(x,y){let a=this.a;const n=this.n;if(n+2>a.length)a=this.g(2);a[n]=x;a[n+1]=y;this.n=n+2;}
  p3(x,y,z){let a=this.a;const n=this.n;if(n+3>a.length)a=this.g(3);a[n]=x;a[n+1]=y;a[n+2]=z;this.n=n+3;}
  f32(){return this.a.slice(0,this.n);}
  idx(nv){const v=this.a.subarray(0,this.n);return new THREE.BufferAttribute(nv>65000?new Uint32Array(v):new Uint16Array(v),1);}}
function mkMat(key){const [t,a,b]=key.split("|");
  if(t==="R")return new THREE.MeshLambertMaterial({vertexColors:true,map:TX_CONC});
  if(t==="P")return new THREE.MeshLambertMaterial({vertexColors:true,map:TX_PAVE});
  if(t==="Q")return new THREE.MeshLambertMaterial({vertexColors:true,map:TX_TILE});
  if(t==="G")return new THREE.MeshLambertMaterial({vertexColors:true,map:TX_GRND});
  if(t==="E")return new THREE.MeshBasicMaterial({vertexColors:true});
  if(t==="X")return new THREE.MeshBasicMaterial({map:glowTex,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
  if(t==="w"){const T=winTex(a);return new THREE.MeshLambertMaterial({map:T.map,emissive:0xffffff,emissiveMap:T.em,emissiveIntensity:0.85});}
  if(t==="r")return new THREE.MeshLambertMaterial({color:parseInt(a)});
  if(t==="e")return new THREE.MeshBasicMaterial({color:parseInt(a)});
  if(t==="s")return new THREE.MeshBasicMaterial({map:iconTex(a,b),fog:false});
  if(t==="t")return new THREE.MeshBasicMaterial({map:txtTex(a,b),fog:false});
  if(t==="x")return new THREE.MeshBasicMaterial({map:glowTex,color:parseInt(a),opacity:parseFloat(b||"0.5"),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});}
function bat(key){return BATCH[key]||(BATCH[key]={key,pos:new GA(Float32Array),nor:new GA(Float32Array),uv:new GA(Float32Array),idx:new GA(Uint32Array),col:new GA(Float32Array),n:0});}
const VCK={};function vcOf(key){let v=VCK[key];if(v)return v;const [t,a,b]=key.split("|"),c=parseInt(a),f=t==="x"?parseFloat(b||"0.5"):1;
  return VCK[key]=[t==="r"?"R":t==="e"?"E":t==="p"?"P":t==="q"?"Q":t==="g"?"G":"X",((c>>16)&255)/255*f,((c>>8)&255)/255*f,(c&255)/255*f];}
function quad(key,p0,p1,p2,p3,nx,ny,nz,u,v){const t0=key.charCodeAt(0),vc=(key[1]==="|"&&(t0===114||t0===101||t0===120||t0===112||t0===113||t0===103))?vcOf(key):null;
  {const T=vc?vc[0]:(t0===119?"W":""),sc=T==="R"?3:T==="P"?2.4:T==="Q"?2:T==="G"?4:T==="W"?12:0;if(sc){u=Math.hypot(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2])/sc;v=Math.hypot(p3[0]-p0[0],p3[1]-p0[1],p3[2]-p0[2])/sc;if(v<1e-4)v=Math.hypot(p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2])/sc;}}
  const B=bat((vc?vc[0]:key)+"@"+Math.floor((p0[0]+1200)/500)+"."+Math.floor((p0[2]+800)/500)),b=B.n;
  for(let q=0;q<4;q++){const p=q===0?p0:q===1?p1:q===2?p2:p3;B.pos.p3(p[0],p[1],p[2]);B.nor.p3(nx,ny,nz);if(vc)B.col.p3(vc[1],vc[2],vc[3]);}
  B.uv.p2(0,0);B.uv.p2(u,0);B.uv.p2(u,v);B.uv.p2(0,v);B.idx.p3(b,b+1,b+2);B.idx.p3(b,b+2,b+3);B.n+=4;}
// caja: lados con textura de ventanas (u,v por celda), techo con otro material
function box(x,y,z,w,h,d,side,roof,collide,cell){
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y0=y,y1=y+h,cw=cell?cell[0]:6,ch=cell?cell[1]:12;
  quad(side,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],0,0,1,w/cw,h/ch);
  quad(side,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],0,0,-1,w/cw,h/ch);
  quad(side,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],1,0,0,d/cw,h/ch);
  quad(side,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],-1,0,0,d/cw,h/ch);
  quad(roof||side,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],0,1,0,1,1);
  if(collide!==false)addBox(x,y,z,w,h,d,"b");}
function flat(x,y,z,w,h,d,key){box(x,y,z,w,h,d,key,key,false);} // sin colisión, un solo material
function sign(kind,col,x,y,z,face,w,h,light){const key="s|"+kind+"|"+col,hw=w/2;
  if(face==="n")quad(key,[x-hw,y-h/2,z],[x+hw,y-h/2,z],[x+hw,y+h/2,z],[x-hw,y+h/2,z],0,0,1,1,1);
  else if(face==="s")quad(key,[x+hw,y-h/2,z],[x-hw,y-h/2,z],[x-hw,y+h/2,z],[x+hw,y+h/2,z],0,0,-1,1,1);
  else if(face==="e")quad(key,[x,y-h/2,z+hw],[x,y-h/2,z-hw],[x,y+h/2,z-hw],[x,y+h/2,z+hw],1,0,0,1,1);
  else quad(key,[x,y-h/2,z-hw],[x,y-h/2,z+hw],[x,y+h/2,z+hw],[x,y+h/2,z-hw],-1,0,0,1,1);
  const gx=face==="e"?0.5:face==="w"?-0.5:0,gz=face==="n"?0.5:face==="s"?-0.5:0;
  glowAt(parseInt(col.replace("#","0x")),x+gx,y,z+gz,w*1.8,h*1.8,0.35);if(light!==false)lightAt(parseInt(col.replace("#","0x")),x+gx*3,y,z+gz*3,0.7);}
function glowAt(col,x,y,z,sx,sy,op){const key="x|"+col+"|"+(Math.round((op==null?0.5:op)*10)/10),h=sx/2,k=sy/2;quad(key,[x-h,y-k,z],[x+h,y-k,z],[x+h,y+k,z],[x-h,y+k,z],0,0,1,1,1);
  quad(key,[x,y-k,z-h],[x,y-k,z+h],[x,y+k,z+h],[x,y+k,z-h],1,0,0,1,1);}
const LS=[];function lightAt(col,x,y,z,k){LS.push({x,y,z,col,k:k||1});}
const BATM=[];  // mallas de lotes estáticos: se ocultan pasada la niebla (ver updArq)
function flushBatches(){for(const k in BATCH){const B=BATCH[k];if(!B.n)continue;const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(B.pos.f32(),3));g.setAttribute("normal",new THREE.BufferAttribute(B.nor.f32(),3));g.setAttribute("uv",new THREE.BufferAttribute(B.uv.f32(),2));if(B.col.n)g.setAttribute("color",new THREE.BufferAttribute(B.col.f32(),3));
  g.setIndex(B.idx.idx(B.n));
  const base=k.split("@")[0];const m=new THREE.Mesh(g,MATB[base]||(MATB[base]=mkMat(base)));g.computeBoundingSphere();if(k.startsWith("X"))m.renderOrder=3;scene.add(m);if(m.material.fog!==false)BATM.push(m);}  // letreros/brillos sin niebla se ven de lejos: no se ocultan
  for(const k in BATCH)delete BATCH[k];}
const MATB={};
/* ---- texturas de ventanas por estilo ---- */
const WT={};
function winTex(id){if(WT[id])return WT[id];const [wall,line,lit,pl,kind]=WSTY[id];const S=512,B=128,a=mkCanvas(S,S),b=mkCanvas(S,S),x=a.getContext("2d"),y=b.getContext("2d");
  const ruin=id[0]==="p";
  x.fillStyle=wall;x.fillRect(0,0,S,S);blobs(x,S,S,60,12,70,["rgba(255,255,255,.07)","rgba(0,0,0,.14)","rgba(30,20,10,.1)"]);speck(x,S,S,6000,["rgba(0,0,0,.16)","rgba(255,255,255,.08)"],2);
  y.fillStyle="#000";y.fillRect(0,0,S,S);
  const frame="rgba(230,230,235,.35)";
  for(let f=0;f<4;f++){const fy=f*B;
    x.fillStyle=line;x.fillRect(0,fy+B-9,S,9);x.fillStyle="rgba(255,255,255,.10)";x.fillRect(0,fy+B-9,S,2);
    for(let k=0;k<4;k++){const bx=k*B;if(kind===0){x.fillStyle="rgba(0,0,0,.10)";x.fillRect(bx,fy,3,B);}
      let ww=58,wh=72,wx=bx+(B-58)/2,wy=fy+22;if(kind===1){ww=30;wh=96;wx=bx+(B-30)/2;wy=fy+12;}if(kind===2){ww=66;wh=86;wx=bx+(B-66)/2;wy=fy+16;}
      const broken=ruin?rng()<0.45:rng()<0.1,on=!broken&&rng()<pl;
      // marco y alféizar
      x.fillStyle=frame;x.fillRect(wx-4,wy-4,ww+8,wh+8);x.fillStyle="rgba(0,0,0,.35)";x.fillRect(wx-1,wy-1,ww+2,wh+2);
      x.fillStyle="rgba(210,210,215,.55)";x.fillRect(wx-8,wy+wh+3,ww+16,5);x.fillStyle="rgba(0,0,0,.25)";x.fillRect(wx-8,wy+wh+8,ww+16,3);
      const gs=x.createLinearGradient(0,wy+wh+8,0,wy+wh+40);gs.addColorStop(0,"rgba(15,12,10,.25)");gs.addColorStop(1,"rgba(15,12,10,0)");x.fillStyle=gs;x.fillRect(wx,wy+wh+8,ww,32);
      if(on){const col=lit[(rng()*lit.length)|0];const g=x.createLinearGradient(0,wy,0,wy+wh);g.addColorStop(0,col);g.addColorStop(1,"rgba(40,20,10,1)");
        x.fillStyle=g;x.fillRect(wx,wy,ww,wh);y.fillStyle=col;y.globalAlpha=0.9;y.fillRect(wx,wy,ww,wh);y.globalAlpha=1;
        if(rng()<0.6){const cw=ww*(0.25+rng()*0.2);x.fillStyle="rgba(0,0,0,.35)";x.fillRect(wx,wy,cw,wh);x.fillRect(wx+ww-cw*0.7,wy,cw*0.7,wh);y.fillStyle="rgba(0,0,0,.6)";y.fillRect(wx,wy,cw,wh);y.fillRect(wx+ww-cw*0.7,wy,cw*0.7,wh);}
        if(rng()<0.3){x.fillStyle="rgba(10,6,10,.75)";y.fillStyle="#000";const sx=wx+ww*0.3+rng()*ww*0.3;x.fillRect(sx,wy+wh*0.35,10,wh*0.65);x.fillRect(sx-3,wy+wh*0.3,16,10);y.fillRect(sx,wy+wh*0.35,10,wh*0.65);}}
      else{const g=x.createLinearGradient(wx,wy,wx+ww,wy+wh);g.addColorStop(0,"#1a2230");g.addColorStop(0.5,"#0a0e16");g.addColorStop(1,"#141a26");x.fillStyle=g;x.fillRect(wx,wy,ww,wh);
        x.fillStyle="rgba(150,180,220,.10)";x.beginPath();x.moveTo(wx+ww*0.2,wy);x.lineTo(wx+ww*0.45,wy);x.lineTo(wx+ww*0.1,wy+wh);x.lineTo(wx-0,wy+wh);x.fill();}
      if(kind!==1){x.fillStyle="rgba(200,200,205,.45)";x.fillRect(wx+ww/2-1.5,wy,3,wh);y.fillStyle="#000";y.fillRect(wx+ww/2-1.5,wy,3,wh);}
      if(broken){x.strokeStyle="rgba(220,230,240,.45)";x.lineWidth=1;for(let i=0;i<5;i++){x.beginPath();const cx=wx+rng()*ww,cy=wy+rng()*wh;x.moveTo(cx,cy);x.lineTo(cx+(rng()-0.5)*40,cy+(rng()-0.5)*40);x.stroke();}
        if(rng()<0.6){x.fillStyle="#5a4028";for(let i=0;i<3;i++){x.save();x.translate(wx+ww/2,wy+12+i*wh/3);x.rotate((rng()-0.5)*0.4);x.fillRect(-ww/2-4,-5,ww+8,10);x.fillStyle="rgba(0,0,0,.3)";x.fillRect(-ww/2-4,3,ww+8,2);x.fillStyle="#5a4028";x.restore();}}
        if(ruin&&rng()<0.5){const g=x.createLinearGradient(0,wy,0,wy-50);g.addColorStop(0,"rgba(5,4,4,.7)");g.addColorStop(1,"rgba(5,4,4,0)");x.fillStyle=g;x.fillRect(wx-6,wy-50,ww+12,52);}}
      if(kind===2){x.fillStyle="rgba(30,30,35,.9)";x.fillRect(wx-6,wy+wh-28,ww+12,3);x.fillRect(wx-6,wy+wh-2,ww+12,3);for(let i=0;i<=ww+12;i+=7)x.fillRect(wx-6+i,wy+wh-28,2,28);}
      if(rng()<0.22&&kind!==2){const ax=wx+ww+6>bx+B-26?wx-30:wx+ww+8,ay=wy+wh-18;x.fillStyle="#b8bcc4";x.fillRect(ax,ay,24,16);x.fillStyle="rgba(0,0,0,.4)";for(let i=0;i<5;i++)x.fillRect(ax+3+i*4,ay+3,2,10);
        x.fillStyle="rgba(10,10,10,.3)";x.fillRect(ax+10,ay+16,2,20);}}}
  return WT[id]={map:smoothT(new THREE.CanvasTexture(a)),em:smoothT(new THREE.CanvasTexture(b))};}

// id -> [muro, líneas, colores encendidos, prob. encendido, tipo (0 rejilla,1 ranura,2 balcón)]
const WSTY={
 g0:["#2c3648","#1a2230",["#22e8ff","#ffffff","#ff4060","#ffd23f"],0.34,0],
 g1:["#4a2e2e","#2a1a1a",["#ffd23f","#ff4060","#22e8ff"],0.30,0],
 g2:["#1e2838","#101824",["#22e8ff","#7ad8ff","#ffffff"],0.42,1],
 c0:["#4a1418","#26080c",["#ff3040","#ffb030","#ffd23f"],0.42,1],
 c1:["#2a1a22","#140a10",["#ffb030","#ff7a2a","#ff3040"],0.38,0],
 s0:["#b4502a","#6a2a14",["#ffd23f","#22e8ff","#ffffff"],0.30,0],
 s1:["#2a86a6","#145068",["#ffd23f","#ff5fa8","#ffffff"],0.30,0],
 s2:["#c89a2a","#7a5a14",["#22e8ff","#ff4060","#ffffff"],0.28,0],
 s3:["#6a8a3a","#34481a",["#ffd23f","#ff7a2a","#ffffff"],0.28,0],
 s4:["#a8407a","#5a1a40",["#ffd23f","#22e8ff","#ffffff"],0.30,0],
 k0:["#e89ab8","#a85a7a",["#ffffff","#ffd23f","#22e8ff"],0.36,2],
 k1:["#4ac4c0","#1a7a7a",["#ffffff","#ff7ab8","#ffd23f"],0.36,2],
 k2:["#f0d27a","#b08a2a",["#ffffff","#ff4a8a","#22e8ff"],0.34,2],
 k3:["#f08a6a","#a8402a",["#ffffff","#ffd23f","#22e8ff"],0.34,2],
 p0:["#3a2e28","#1e1612",["#ff6a20","#ffb030"],0.07,0],
 p1:["#2e2a2e","#161216",["#ff4a20","#ff8a2a"],0.05,1],
 h0:["#2a3050","#141830",["#ffd23f","#22e8ff","#ff2bd6","#ffffff"],0.4,0],
 h1:["#3a2a50","#1c1230",["#ff2bd6","#22e8ff","#ffd23f"],0.4,2]};
/* ---- pictogramas neón (en vez de texto) ---- */
const ICT={};
function iconTex(kind,col){const k=kind+col;if(ICT[k])return ICT[k];const c=mkCanvas(96,96),x=c.getContext("2d");
  x.fillStyle="#0a0618";x.fillRect(0,0,96,96);x.strokeStyle=col;x.fillStyle=col;x.lineWidth=3;x.strokeRect(4,4,88,88);
  x.lineWidth=6;x.lineCap=x.lineJoin="round";x.translate(48,48);const L=(...p)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke();};
  const A=(cx,cy,r,a0,a1)=>{x.beginPath();x.arc(cx,cy,r,a0,a1);x.stroke();};
  switch(kind){
   case"bowl":A(0,-4,26,0,Math.PI);L(-26,-4,26,-4);L(-8,-22,-4,-30,0,-22,4,-30);L(10,-6,28,-34);L(16,-6,32,-30);break;
   case"lantern":x.strokeRect(-14,-20,28,34);L(-8,-28,8,-28);L(-8,-20,-8,14);L(8,-20,8,14);L(0,14,0,32);L(-14,-4,14,-4);break;
   case"fish":x.beginPath();x.ellipse(-4,0,26,16,0,0,6.3);x.stroke();L(22,0,36,-14,36,14,22,0);x.beginPath();x.arc(-16,-3,3,0,6.3);x.fill();break;
   case"dragon":L(-34,20,-22,-10,-6,14,8,-14,22,10,34,-20);L(-22,-10,-26,-20);L(8,-14,6,-26);L(34,-20,26,-30);break;
   case"coin":A(0,0,28,0,6.3);x.strokeRect(-9,-9,18,18);break;
   case"star":{const p=[];for(let i=0;i<10;i++){const r=i%2?12:30,a=-Math.PI/2+i*Math.PI/5;p.push(Math.cos(a)*r,Math.sin(a)*r);}L(...p,p[0],p[1]);}break;
   case"cup":L(-18,-14,-14,20,14,20,18,-14,-18,-14);A(22,2,10,-1.5,1.5);L(-6,-24,-2,-32,2,-24,6,-32);break;
   case"bolt":L(8,-34,-14,4,2,4,-10,34);break;
   case"cross":x.strokeRect(-30,-30,60,60);L(0,-18,0,18);L(-18,0,18,0);break;
   case"sun":A(0,0,14,0,6.3);for(let i=0;i<8;i++){const a=i*Math.PI/4;L(Math.cos(a)*22,Math.sin(a)*22,Math.cos(a)*34,Math.sin(a)*34);}break;
   case"mount":L(-36,26,-12,-18,4,8,16,-6,36,26,-36,26);A(22,-22,7,0,6.3);break;
   case"flame":L(0,-34,-18,0,-14,22,0,30,14,22,18,0,6,-10,0,-34);break;
   case"heart":x.beginPath();x.moveTo(0,26);x.bezierCurveTo(-40,-6,-20,-34,0,-12);x.bezierCurveTo(20,-34,40,-6,0,26);x.stroke();break;
   case"palm":L(0,34,4,6,-2,-16);L(-2,-16,-26,-10);L(-2,-16,22,-12);L(-2,-16,-18,-30);L(-2,-16,16,-30);L(-2,-16,-2,-34);break;
   case"wave":for(let j=-18;j<=18;j+=18){x.beginPath();x.moveTo(-34,j);x.bezierCurveTo(-20,j-12,-10,j+12,0,j);x.bezierCurveTo(10,j-12,20,j+12,34,j);x.stroke();}break;
   case"glass":L(-26,-26,26,-26,0,6,-26,-26);L(0,6,0,28);L(-14,30,14,30);A(14,-14,5,0,6.3);break;
   case"eye":x.beginPath();x.moveTo(-34,0);x.quadraticCurveTo(0,-30,34,0);x.quadraticCurveTo(0,30,-34,0);x.stroke();A(0,0,9,0,6.3);break;
   case"key":A(-16,0,13,0,6.3);L(-3,0,34,0);L(22,0,22,12);L(30,0,30,10);break;
   case"skull":A(0,-4,24,0,6.3);L(-10,20,-10,32);L(10,20,10,32);x.beginPath();x.arc(-9,-6,5,0,6.3);x.arc(9,-6,5,0,6.3);x.fill();break;
   case"gear":A(0,0,16,0,6.3);for(let i=0;i<8;i++){const a=i*Math.PI/4;L(Math.cos(a)*22,Math.sin(a)*22,Math.cos(a)*34,Math.sin(a)*34);}break;
   case"pepper":L(-20,-24,-10,-10,0,6,8,22,22,30);L(-20,-24,-30,-30);L(-20,-24,-8,-28);break;
   case"guitar":A(-6,10,18,0,6.3);L(8,-4,34,-30);L(30,-34,38,-26);break;
   default:A(0,0,26,0,6.3);}
  return ICT[k]=nearest(new THREE.CanvasTexture(c));}

/* ---- constructores de torres por estilo ---- */
const rn=(a,b)=>a+rng()*(b-a),rni=(a,b)=>Math.floor(rn(a,b+1)),pk=a=>a[(rng()*a.length)|0];
const hx=c=>"0x"+c.toString(16).padStart(6,"0");
function strip(x,y,z,w,h,d,col){flat(x,y,z,w,h,d,"e|"+hx(col));}
function roofKey(c){return "r|"+hx(c);}
function beacon(x,y,z,col){strip(x,y,z,0.7,0.7,0.7,col);glowAt(col,x,y,z,9,9,0.6);lightAt(col,x,y-2,z);}
function mmAdd(x,z,w,d){mmShapes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});}
function facade(kind,col,cx,cz,w,d,y,faces){
  for(const f of faces){let px=cx,pz=cz;if(f==="n")pz=cz+d/2+0.05;else if(f==="s")pz=cz-d/2-0.05;else if(f==="e")px=cx+w/2+0.05;else px=cx-w/2-0.05;sign(kind,col,px,y,pz,f,5.2,5.2);}}
// ---- AVENIDA NEÓN (gringo): rascacielos escalonados art decó
function gringoTower(cx,cz,w,d,H){const sty=pk(["g0","g1","g2"]),sk="w|"+sty,roof=roofKey(0x10161f),acc=pk([0x22e8ff,0xffffff,0xff3050]);
  const t0=rn(10,16);box(cx,0,cz,w,t0,d,sk,roof);mmAdd(cx,cz,w,d);
  let y=t0,ww=w*0.82,dd=d*0.82;const h1=H*0.5;box(cx,y,cz,ww,h1,dd,sk,roof);y+=h1;
  for(const [sx,sz] of [[1,1],[-1,1],[1,-1],[-1,-1]])strip(cx+sx*ww/2,t0,cz+sz*dd/2,0.5,h1,0.5,acc);
  ww*=0.74;dd*=0.74;const h2=H*0.3;box(cx,y,cz,ww,h2,dd,sk,roof);y+=h2;
  strip(cx,y-h2,cz+dd/2+0.1,ww*0.12,h2,0.3,0xffffff);
  ww*=0.6;dd*=0.6;const h3=H-y-H*0.07;box(cx,y,cz,ww,h3,dd,sk,roof);y+=h3;
  strip(cx,y,cz,0.9,H*0.07+6,0.9,0x2a3446);beacon(cx,y+H*0.07+6,cz,0xff2030);
  facade(pk(["star","cup","bolt","cross","gear","eye"]),pk(["#22e8ff","#ff3050","#ffd23f","#ffffff"]),cx,cz,w,d,rn(5,9),["n","s"].slice(0,rni(1,2)));
  if(rng()<0.6){const tx=cx+rn(-w/3,w/3),tz=cz+rn(-d/3,d/3);strip(tx,t0,tz,2,2.4,2,0x3a2a22);flat(tx,t0+2.4,tz,2.4,0.4,2.4,roofKey(0x2a1c16));}}
// ---- BARRIO LINTERNA (chino): pagodas verticales con techos de teja y faroles
function chinoTower(cx,cz,w,d,H){const sty=pk(["c0","c1"]),sk="w|"+sty,roofk=roofKey(0x6a1418),gold=0xffb030;
  const n=Math.max(5,Math.floor(H/13));let y=0;mmAdd(cx,cz,w,d);addBox(cx,0,cz,w,H,d,"b");
  for(let i=0;i<n;i++){const k=1-i*0.012,ww=w*k,dd=d*k,hh=H/n-1.6;box(cx,y,cz,ww,hh,dd,sk,sk,false);y+=hh;
    flat(cx,y,cz,ww+3.2,0.7,dd+3.2,roofk);flat(cx,y+0.7,cz,ww+1.2,0.5,dd+1.2,roofk);strip(cx,y+0.2,cz+(dd+3.2)/2,ww+3.2,0.25,0.25,gold);strip(cx,y+0.2,cz-(dd+3.2)/2,ww+3.2,0.25,0.25,gold);
    if(i<6&&i%2===0){for(const [sx,sz] of [[1,1],[-1,1],[1,-1],[-1,-1]]){const lx=cx+sx*(ww+3.2)/2,lz=cz+sz*(dd+3.2)/2;strip(lx,y-1.6,lz,0.7,1.2,0.7,0xff2030);glowAt(0xff2030,lx,y-1,lz,5,5,0.5);}}
    y+=1.2;}
  box(cx,y,cz,w*0.5,5,d*0.5,sk,roofk,false);strip(cx,y+5,cz,0.5,9,0.5,gold);beacon(cx,y+14,cz,0xff3040);
  for(let i=0;i<rni(2,4);i++){const f=pk(["n","s","e","w"]),yy=rn(7,24),k=pk(["bowl","lantern","fish","dragon","coin","pepper"]),c=pk(["#ff3040","#ffb030","#ffd23f","#ff7a2a"]);
    const px=f==="e"?cx+w/2+0.9:f==="w"?cx-w/2-0.9:cx+rn(-w/3,w/3),pz=f==="n"?cz+d/2+0.9:f==="s"?cz-d/2-0.9:cz+rn(-d/3,d/3);
    sign(k,c,px,yy,pz,f,3.4,5.6);}}
// ---- CERRO ALTO (sudamérica): cajas de colores apiladas, cables y terrazas
function sudTower(cx,cz,w,d,H){mmAdd(cx,cz,w,d);addBox(cx,0,cz,w,H,d,"b");let y=0;const n=rni(5,9);
  for(let i=0;i<n;i++){const sty=pk(["s0","s1","s2","s3","s4"]),ww=w*rn(0.62,1.0),dd=d*rn(0.62,1.0),hh=(i===n-1?H-y:H/n*rn(0.8,1.25));if(y+hh>H)break;
    const px=cx+rn(-w*0.12,w*0.12),pz=cz+rn(-d*0.12,d*0.12);box(px,y,pz,ww,hh,dd,"w|"+sty,roofKey(pk([0x5a5a5a,0x7a3a2a,0x3a4a5a])),false,[5,8]);
    flat(px,y+hh,pz,ww+0.8,0.4,dd+0.8,roofKey(0x707078));
    if(rng()<0.7){flat(px+rn(-ww/3,ww/3),y+hh*0.4,pz+(rng()<0.5?1:-1)*(dd/2+1.3),rn(2,4),0.2,2.4,roofKey(pk([0x8a2a2a,0x2a6a8a,0xc8a02a])));}
    y+=hh;}
  sign(pk(["sun","mount","flame","heart","guitar","pepper"]),pk(["#ffb030","#ff5fa8","#22e8ff","#ffd23f"]),cx+rn(-3,3),rn(4,12),cz+d/2+0.3,"n",5.5,5.5);
  strip(cx,y,cz,0.4,7,0.4,0x888890);beacon(cx,y+7,cz,0xffb030);}
// ---- MALECÓN CORAL (caribe/centroamérica): arcadas pastel, balcones y palmeras
function palm(x,z,h){strip(x,0,z,0.35,h,0.35,0x6a4a2a);for(let i=0;i<5;i++){const a=i*1.26;strip(x+Math.cos(a)*1.2,h-0.2,z+Math.sin(a)*1.2,2.4,0.15,0.5,0x22e8a0);}glowAt(0x22e8a0,x,h,z,4,3,0.3);}
function caribeTower(cx,cz,w,d,H){const sty=pk(["k0","k1","k2","k3"]),sk="w|"+sty,roof=roofKey(0xf4f0e8);mmAdd(cx,cz,w,d);
  const a0=rn(6,9);box(cx,0,cz,w,a0,d,sk,roof,false);addBox(cx,0,cz,w,H,d,"b");
  for(let i=-2;i<=2;i++)strip(cx+i*(w/5),0,cz+d/2+1.2,0.6,a0,0.6,0xf4f0e8);flat(cx,a0,cz+d/2+0.6,w+0.6,0.4,2.4,roofKey(0xf4f0e8));
  const body=H-a0,ww=w*0.9,dd=d*0.9;box(cx,a0,cz,ww,body,dd,sk,roof,false);
  for(let by=a0+6;by<H-4;by+=6.5)flat(cx,by,cz+dd/2+0.7,ww+1.4,0.35,1.6,roofKey(0xffffff));
  strip(cx,H,cz,ww*0.5,2.2,dd*0.5,0xffffff);beacon(cx,H+3.5,cz,pk([0xff7ab8,0x22e8ff,0xffd23f]));
  sign(pk(["palm","wave","sun","glass","fish","heart"]),pk(["#ff7ab8","#22e8ff","#ffd23f","#ffffff"]),cx+rn(-3,3),a0+rn(2,5),cz+d/2+2.8,"n",5.2,5.2);
  palm(cx-w/2-1.5,cz+d/2+3,rn(5,7));palm(cx+w/2+1.5,cz+d/2+3,rn(5,7));}
// ---- PERIFERIA: bloques ruinosos con luces escasas
function periTower(cx,cz,w,d,H){const sty=pk(["p0","p1"]),sk="w|"+sty;mmAdd(cx,cz,w,d);const cut=rng()<0.6;
  const h1=cut?H*rn(0.45,0.8):H;box(cx,0,cz,w,h1,d,sk,roofKey(0x1c1410));
  if(cut)box(cx+w*0.2,h1,cz,w*rn(0.3,0.5),rn(4,14),d*0.6,sk,roofKey(0x1c1410),false);
  if(rng()<0.7){glowAt(0xff4a20,cx+rn(-w/2,w/2),rn(1,3),cz+d/2+1,5,4,0.5);lightAt(0xff4a20,cx,2,cz+d/2+2);}
  if(rng()<0.5)strip(cx+w/2+0.5,0,cz,0.8,rn(3,8),d*0.7,0x4a3a1a);}
function lowrise(cx,cz,w,d,h,sty,cell){box(cx,0,cz,w,h,d,"w|"+sty,roofKey(0x1a1824),true,cell||[5,8]);mmAdd(cx,cz,w,d);
  if(rng()<0.6){const ax=cx+rn(-w/3,w/3),az=cz+rn(-d/3,d/3);box(ax,h,az,2,1.3,1.6,roofKey(0x3a3c48),roofKey(0x4a4c58),false);}
  if(rng()<0.4)strip(cx,h,cz,0.2,rn(3,6),0.2,0x777788);}
function lamp(x,z,col,h){h=h||5.4;strip(x,0,z,0.25,h,0.25,0x1c1438);strip(x,h,z,0.8,0.3,0.8,col);glowAt(col,x,h,z,6,6,0.6);lightAt(col,x,h-0.5,z);addBox(x,0,z,0.4,h,0.4,"l");}
function crate(x,z,s,col){box(x,0,z,s,s,s,"r|"+hx(col||0x3a3040),"r|"+hx(col||0x3a3040),true);}
/* ---- interiores: locales recorribles pegados a cada torre ---- */
function topq(x,y,z,w,d,key){const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;quad(key,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],0,1,0,1,1);}
function botq(x,y,z,w,d,key){const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;quad(key,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],0,-1,0,1,1);}
const INTR=[],USE=[],ANX=[];let useCur=null;
const hintEl=document.createElement("div");hintEl.style.cssText="position:fixed;left:50%;bottom:24%;transform:translateX(-50%);padding:7px 16px;background:rgba(8,5,22,.78);border:1px solid #20ffd0;color:#20ffd0;font:700 15px monospace;letter-spacing:.18em;display:none;z-index:5;pointer-events:none;text-shadow:0 0 8px #20ffd0";document.body.appendChild(hintEl);
const tpFl=document.createElement("div");tpFl.style.cssText="position:fixed;inset:0;background:#bffcf0;opacity:0;pointer-events:none;z-index:4";document.body.appendChild(tpFl);
function tpTo(x,y,z,yaw){tpFl.style.transition="none";tpFl.style.opacity=0.95;requestAnimationFrame(()=>{tpFl.style.transition="opacity .6s";tpFl.style.opacity=0;});
  st.x=x;st.y=y;st.z=z;st.vx=st.vz=st.vy=0;st.sliding=false;st.dashT=0;st.jt=0;st.jlock=false;st.flipT=0;if(yaw!=null){cam.yaw=yaw;st.face=yaw;}cam.fx=x;cam.fy=y+1.3;cam.fz=z;}
const SHOP=[
 {ic:"cup",col:"#22e8ff",wall:0x1a2640,floor:0x0e1424,acc:0x22e8ff,acc2:0xff2bd6},
 {ic:"bowl",col:"#ff3040",wall:0x3a1418,floor:0x1c0a0e,acc:0xff3040,acc2:0xffb030},
 {ic:"pepper",col:"#ffb030",wall:0x4a3020,floor:0x22160c,acc:0xffb030,acc2:0x40d0a0},
 {ic:"palm",col:"#ff90c0",wall:0x2a4048,floor:0x122026,acc:0xff90c0,acc2:0x22e8d0},
 {ic:"key",col:"#20ffd0",wall:0x101e2e,floor:0x0a1220,acc:0x20ffd0,acc2:0xffffff}];
function annex(tx,tz,tw,td,q,nx,nz,o){o=o||{};
  const S=SHOP[q],W=o.W||11.6,Dp=o.D||7.6,Hs=o.H||4.8,tk=0.4,DW=3.4,DH=3.4,v0=(nx?tw:td)/2,tX=nz,tZ=-nx,wk=roofKey(S.wall);
  const wx=(u,v)=>tx+tX*u+nx*v,wz=(u,v)=>tz+tZ*u+nz*v;
  function LB(u,v,du,dv,y,h,key,col){key=key||wk;const sx=nx?dv:du,sz=nx?du:dv;box(wx(u,v),y,wz(u,v),sx,h,sz,key,key,false);if(col!==false)addBox(wx(u,v),y,wz(u,v),sx,h,sz,"b");}
  function LE(u,v,du,dv,y,h,col){const sx=nx?dv:du,sz=nx?du:dv;flat(wx(u,v),y,wz(u,v),sx,h,sz,"e|"+hx(col));}
  function P(u,vb,du,dv,y,h,col,coll){LB(u,v0+vb,du,dv,y,h,roofKey(col),coll!==false);}
  function PE(u,vb,du,dv,y,h,col){LE(u,v0+vb,du,dv,y,h,col);}
  const face=nz>0?"n":nz<0?"s":nx>0?"e":"w",vm=v0+Dp/2,vF=v0+Dp-tk/2,sw=(W-DW)/2;
  // piso, muros, techo
  LB(0,vm,W,Dp,0,0.17,roofKey(S.floor),false);
  LB(-W/2+tk/2,vm,tk,Dp,0,Hs);LB(W/2-tk/2,vm,tk,Dp,0,Hs);LB(0,v0+0.1,W-2*tk,0.2,0,Hs,null,false);
  LB(-(DW/2+sw/2),vF,sw,tk,0,Hs);LB(DW/2+sw/2,vF,sw,tk,0,Hs);LB(0,vF,DW,tk,DH,Hs-DH);
  LB(0,vm,W,Dp,Hs,0.4,roofKey(0x0e0c1a));
  { // cara inferior del techo (visible desde dentro)
    const cx=wx(0,vm),cz=wz(0,vm);botq(cx,Hs,cz,nx?Dp:W,nx?W:Dp,roofKey(0x1a1830)); }
  // marco de puerta y letrero
  LE(-(DW/2+0.12),v0+Dp+0.03,0.2,0.1,0,DH,S.acc);LE(DW/2+0.12,v0+Dp+0.03,0.2,0.1,0,DH,S.acc);LE(0,v0+Dp+0.03,DW+0.44,0.1,DH,0.2,S.acc);
  LE(0,v0+Dp+0.05,W,0.12,Hs-0.1,0.12,S.acc2);
  sign(S.ic,S.col,wx(0,v0+Dp+0.14),Hs+1.5,wz(0,v0+Dp+0.14),face,2.8,2.8);
  glowAt(S.acc,wx(0,v0+Dp+1.2),2,wz(0,v0+Dp+1.2),6,5,0.3);
  // luz del interior + tiras de techo
  lightAt(S.acc,wx(0,vm),3.7,wz(0,vm),0.3);
  for(const k of [0.3,0.7])LE(0,v0+Dp*k,W-1.6,0.35,Hs-0.05,0.05,S.acc);
  glowAt(S.acc,wx(0,vm),Hs-0.4,wz(0,vm),7,2.2,0.2);
  // regiones: lluvia off dentro
  const xs=[wx(-W/2,v0),wx(W/2,v0+Dp)],zs=[wz(-W/2,v0),wz(W/2,v0+Dp)];
  INTR.push({x0:Math.min(xs[0],xs[1]),x1:Math.max(xs[0],xs[1]),z0:Math.min(zs[0],zs[1]),z1:Math.max(zs[0],zs[1]),y0:-1,y1:Hs});
  mmAdd(wx(0,vm),wz(0,vm),nx?Dp:W,nx?W:Dp);
  ANX.push({dx:wx(0,v0+Dp),dz:wz(0,v0+Dp),nx,nz,cx:wx(0,vm),cz:wz(0,vm),q});
  glowAt(S.acc,wx(0,v0+Dp+0.6),7,wz(0,v0+Dp+0.6),2.4,14,0.4);
  const ih=W/2-tk;
  if(o.lobby){ // vestíbulo de la Torre: recepción + ascensor
    P(0,3.4,5.2,0.9,0,1.1,0x12303a);PE(0,3.4,5.3,1.0,1.1,0.08,S.acc);P(-5.6,5.5,1.2,1.2,0,1.0,0x1a2a40);P(5.6,5.5,1.2,1.2,0,1.0,0x1a2a40);
    LE(0,v0+0.28,3.4,0.1,0,3.1,0x20ffd0);LE(-1.9,v0+0.28,0.25,0.12,0,3.3,0xffffff);LE(1.9,v0+0.28,0.25,0.12,0,3.3,0xffffff);LE(0,v0+0.28,4.0,0.12,3.3,0.2,0xffffff);
    glowAt(0x20ffd0,wx(0,v0+0.6),1.6,wz(0,v0+0.6),6,5,0.5);
    USE.push({x:wx(0,v0+1.6),z:wz(0,v0+1.6),y:0,r:2.8,txt:"ASCENSOR · TU DEPARTAMENTO",fn:o.lobbyFn});
    return;}
  if(q===0){P(0,1.5,7.2,0.9,0,1.1,0x24385a);PE(0,1.5,7.3,1.0,1.1,0.07,S.acc);
    for(let k=-3;k<=3;k+=1.5)P(k,2.7,0.5,0.5,0,0.75,0xff2bd6,false);
    for(const sd of [-1,1])for(const vb of [3.6,5.6])P(sd*(ih-0.7),vb,1.4,1.7,0,0.9,0x40204a);
    P(ih-0.5,0.9,0.9,0.8,0,1.9,0x2a1a4a);PE(ih-0.5,1.35,0.5,0.06,0.6,1.1,S.acc2);PE(0,0.26,5,0.06,2.6,0.12,S.acc2);}
  else if(q===1){P(0,2.1,6,1.0,0,1.05,0x5a2a20);PE(0,2.1,6.1,1.1,1.05,0.07,S.acc2);
    for(let k=-2.4;k<=2.4;k+=1.2)P(k,3.2,0.5,0.5,0,0.65,0x802a20,false);
    for(const [u,vb] of [[-3.4,5],[0,5.4],[3.4,5]]){P(u,vb,1.7,1.5,0,0.72,0x6a3a22);P(u-1.3,vb,0.5,0.5,0,0.5,0x802a20,false);P(u+1.3,vb,0.5,0.5,0,0.5,0x802a20,false);}
    for(const [u,vb] of [[-4,2.4],[-1.6,4],[1.8,3.8],[4,2.2],[0,6]]){LE(u,v0+vb,0.55,0.55,3.0,0.9,0xff3040);glowAt(0xff3040,wx(u,v0+vb),3.4,wz(u,v0+vb),3.0,3.0,0.25);}
    PE(0,0.26,4,0.06,2.4,1.1,S.acc2);}
  else if(q===2){P(0,0.6,W-2.4,0.7,0,2.4,0x5a3a22);
    for(let r=0;r<3;r++)for(let u=-4.6;u<=4.6;u+=0.8)LB(u,v0+0.98,0.55,0.18,0.35+r*0.75,0.5,roofKey(pk([0xe04040,0xe0c040,0x40a0d0,0x40d090,0xd070c0,0xffffff])),false);
    P(-3.6,4.4,1.5,1.5,0,1.5,0x6a4a2c);P(-3.6,4.4,1.0,1.0,1.5,1.0,0x4a3220);P(3.8,5.4,1.7,1.4,0,1.2,0x6a4a2c);P(2.3,3.0,3.4,0.9,0,1.05,0x7a4a2a);PE(2.3,3.0,3.5,1.0,1.05,0.07,S.acc2);
    for(let k=0;k<6;k++){const u=-4.4+k*1.8;LB(u,v0+rn(2,6),0.12,0.12,2.6,2.2,roofKey(pk([0xd04040,0x40a0d0,0xe0c040,0x40d090])),false);}}
  else{P(-2.6,2.0,6.2,0.9,0,1.1,0x2a6a70);P(1.6,3.0,0.9,3.0,0,1.1,0x2a6a70);PE(-2.6,2.0,6.3,1.0,1.1,0.07,S.acc);
    for(const [u,vb] of [[-4.6,3.0],[-3,3.0],[-1.4,3.0],[0.2,3.6]])P(u,vb,0.5,0.5,0,0.75,0xff90c0,false);
    palm(wx(-ih+0.9,v0+5.6),wz(-ih+0.9,v0+5.6),3.3);palm(wx(ih-0.9,v0+5.6),wz(ih-0.9,v0+5.6),3.0);
    P(ih-0.8,1.2,1.2,1.0,0,1.6,0x20202a);P(-ih+0.8,1.2,1.2,1.0,0,1.6,0x20202a);
    for(let a=-3;a<=3;a+=2)for(let b=0;b<2;b++)topq(wx(a+(b?1:0),v0+4.8+b*1.0),0.18,wz(a+(b?1:0),v0+4.8+b*1.0),1.8,1.8,"e|"+hx((a+b)%2?0x40205a:0x1a5058));}
}

/* ================= ARQUITECTURA v0.30 · edificios a escala real, con interiores ================= */
// Metros reales: personaje 1,7 m · piso terminado +0,30 sobre la calzada · casas 2,70 m piso a piso (cielo 2,45)
// · blocks 2,60 · edificios 3,6–4,6. Cada edificio tiene una versión lejana barata (LOD, ventanas con interior
// simulado en shader) y una versión cercana completa (vanos reales, marcos, vidrio, interiores, muebles, escaleras)
// que se construye por partes cuando el jugador se acerca y se libera al alejarse.
function aRand(s){s=(s|0)||7;return function(){s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const C3=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const cmul=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
const pk2=(R,a)=>a[(R()*a.length)|0];
function tnoise(S,cells,oct,R){const out=new Float32Array(S*S);let amp=1,tot=0;
  for(let o=0;o<oct;o++){const c=cells<<o;if(c>S)break;const g=new Float32Array(c*c);for(let i=0;i<c*c;i++)g[i]=R();
    for(let y=0;y<S;y++){const fy=y/S*c,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),r0=y0*c,r1=((y0+1)%c)*c;
      for(let x=0;x<S;x++){const fx=x/S*c,x0=fx|0,tx=fx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%c;
        const a=g[r0+x0]+(g[r0+x1]-g[r0+x0])*sx,b=g[r1+x0]+(g[r1+x1]-g[r1+x0])*sx;out[y*S+x]+=amp*(a+(b-a)*sy);}}
    tot+=amp;amp*=0.5;}
  for(let i=0;i<S*S;i++)out[i]/=tot;return out;}
// juego de texturas: color + normal (desde altura) + rugosidad, todas repetibles
const ANS={pint:0.12,stuc:0.45,wood:0.08,parq:0.35,cer:0.3,azu:0.35,fab:0.3,conc:0.5,brick:0.8,teja:0.9,zinc:0.7,memb:0.5,met:0.3};
function mkTS(S,nStr,fn){const al=new Uint8ClampedArray(S*S*4),hh=new Float32Array(S*S),ro=new Float32Array(S*S).fill(0.8);for(let i=0;i<S*S;i++)al[i*4+3]=255;fn(S,al,hh,ro);
  const nd=new Uint8ClampedArray(S*S*4),rd=new Uint8ClampedArray(S*S*4);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,l=hh[y*S+(x+S-1)%S],r=hh[y*S+(x+1)%S],u=hh[((y+S-1)%S)*S+x],d=hh[((y+1)%S)*S+x];
    const nx=(l-r)*nStr,ny=(d-u)*nStr,L=Math.hypot(nx,ny,1);nd[i*4]=(nx/L*0.5+0.5)*255;nd[i*4+1]=(ny/L*0.5+0.5)*255;nd[i*4+2]=(1/L*0.5+0.5)*255;nd[i*4+3]=255;
    const g=ro[i]*255;rd[i*4]=rd[i*4+1]=rd[i*4+2]=g;rd[i*4+3]=255;}
  // textura de datos directa (antes: canvas + putImageData + CanvasTexture, que copia todo dos veces más)
  const T=a=>{const t=new THREE.DataTexture(new Uint8Array(a.buffer),S,S,THREE.RGBAFormat);t.flipY=true;t.needsUpdate=true;
    t.onUpdate=()=>{t.image={data:null,width:S,height:S};t.onUpdate=null;};return smoothT(t);};  // ya está en la GPU: soltar la copia en RAM
  return {map:T(al),normalMap:T(nd),roughnessMap:T(rd)};}
const ATX={},ATS={};
(function(){const R=aRand(9091),C=(al,i,r,g,b)=>{al[i*4]=r;al[i*4+1]=g;al[i*4+2]=b;};
  // revoque/estuco pintable (2 m)
  ATS.stuc=2.0;ATX.stuc=mkTS(512,5,(S,al,hh,ro)=>{const n1=tnoise(S,6,5,R),n2=tnoise(S,48,3,R);
    for(let i=0;i<S*S;i++){const w=R(),v=0.86+(n1[i]-0.5)*0.16+(n2[i]-0.5)*0.12+(w-0.5)*0.05;C(al,i,236*v,232*v,224*v);hh[i]=n2[i]*0.6+w*0.25+n1[i]*0.15;ro[i]=0.86+w*0.1;}});
  // ladrillo fiscal (29×7 cm, cantería 1 cm, aparejo trabado) — 1,2 m
  ATS.brick=1.2;ATX.brick=mkTS(512,6,(S,al,hh,ro)=>{const n1=tnoise(S,16,4,R),n2=tnoise(S,64,2,R),BR=[];for(let k=0;k<64;k++)BR.push([R(),R(),R()]);
    for(let y=0;y<S;y++){const row=y>>5,yy=y&31;for(let x=0;x<S;x++){const i=y*S+x,xo=(x+(row&1)*64)%S,col=xo>>7,xx=xo&127,b=BR[(row*4+col)&63],w=R();
      if(yy<4||xx<4){const v=0.6+n2[i]*0.14+(w-0.5)*0.08;C(al,i,182*v,177*v,168*v);hh[i]=0.12+n2[i]*0.1;ro[i]=0.96;}
      else{const ed=Math.min(yy-4,31-yy,xx-4,127-xx),bev=Math.min(1,ed/3),burn=b[2]<0.12?0.62:1,v=(0.78+b[0]*0.22+(n1[i]-0.5)*0.22+(w-0.5)*0.08)*burn;
        C(al,i,(176+b[1]*26)*v,(84+b[1]*22)*v,(56+b[0]*14)*v);hh[i]=0.55+0.4*bev+n2[i]*0.15;ro[i]=0.82+w*0.1;}}}});
  // hormigón a la vista con juntas de moldaje y perforaciones de amarras (2,4 m)
  ATS.conc=2.4;ATX.conc=mkTS(512,5,(S,al,hh,ro)=>{const n1=tnoise(S,5,5,R),n2=tnoise(S,64,2,R),pt=[R(),R(),R(),R()];
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,pi=((y>>8)*2+(x>>8))&3,w=R(),seam=(y&255)<2||(x&255)<2,hx_=(x&127)-64,hy_=(y&127)-64,hole=hx_*hx_+hy_*hy_<10;
      let v=0.7+(n1[i]-0.5)*0.2+(n2[i]-0.5)*0.1+(w-0.5)*0.06+(pt[pi]-0.5)*0.05;if(seam)v*=0.78;if(hole)v*=0.45;
      C(al,i,200*v,198*v,192*v);hh[i]=seam?0.2:hole?0:0.7+n2[i]*0.2+w*0.1;ro[i]=0.88+w*0.08;}});
  // zinc acanalado galvanizado con óxido (1 m, 13 ondas)
  ATS.zinc=1.0;ATX.zinc=mkTS(256,9,(S,al,hh,ro)=>{const n1=tnoise(S,4,5,R),n2=tnoise(S,32,3,R);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,s=Math.sin(x/S*Math.PI*2*13),w=R(),rust=Math.max(0,Math.min(1,(n1[i]-0.56)*5+(n2[i]-0.5)*0.8)),v=0.72+(n2[i]-0.5)*0.15+w*0.04;
      C(al,i,168*v*(1-rust)+118*rust*(0.8+n2[i]*0.4),172*v*(1-rust)+62*rust,176*v*(1-rust)+34*rust);hh[i]=0.5+0.5*s;ro[i]=0.45+rust*0.5+w*0.05;}});
  // teja colonial de arcilla (1 m)
  ATS.teja=1.0;ATX.teja=mkTS(512,7,(S,al,hh,ro)=>{const n1=tnoise(S,8,4,R),T=[];for(let k=0;k<64;k++)T.push(R());
    for(let y=0;y<S;y++){const row=y>>7,yy=y&127;for(let x=0;x<S;x++){const i=y*S+x,xo=(x+(row&1)*64)%S,col=xo>>7,xx=xo&127,t=T[(row*4+col)&63],w=R(),arc=Math.sin(xx/128*Math.PI),sh=yy>118?0.55:1;
      const v=(0.72+t*0.25+(n1[i]-0.5)*0.25+(w-0.5)*0.06)*sh*(0.75+0.25*arc),moss=Math.max(0,(n1[i]-0.62)*3);
      C(al,i,168*v*(1-moss)+70*moss,78*v*(1-moss)+80*moss,48*v*(1-moss)+40*moss);hh[i]=arc*0.8+yy/128*0.2;ro[i]=0.7+w*0.15;}}});
  // membrana asfáltica con gravilla (2 m)
  ATS.memb=2.0;ATX.memb=mkTS(512,4,(S,al,hh,ro)=>{const n1=tnoise(S,6,4,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),g=w>0.9?1.6:w<0.1?0.6:1,seam=(y&255)<5;
    const v=(0.3+(n1[i]-0.5)*0.12)*g*(seam?1.15:1);C(al,i,190*v,188*v,184*v);hh[i]=(seam?0.8:0.3)+w*0.3;ro[i]=0.95;}});
  // piso flotante de madera (tablas de 20 cm) — 1,6 m
  ATS.parq=1.6;ATX.parq=mkTS(512,4,(S,al,hh,ro)=>{const nw=tnoise(S,4,3,R),PL=[];for(let k=0;k<8;k++)PL.push([R(),R()*512|0,R()]);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,pc=x>>6,xx=x&63,p=PL[pc],yy=(y+p[1])%S,w=R();
      const gr=0.5+0.5*Math.sin(xx*0.55+nw[i]*18+p[2]*9+Math.sin(y*0.02+pc)*2),v=(0.7+p[0]*0.3)*(0.82+0.18*gr)+(w-0.5)*0.04;
      if(xx<2||yy<2){C(al,i,40,28,20);hh[i]=0;ro[i]=0.9;}else{C(al,i,168*v,116*v,72*v);hh[i]=0.8+gr*0.1;ro[i]=0.5+gr*0.15;}}});
  // cerámica de piso 40×40 (1,6 m)
  ATS.cer=1.6;ATX.cer=mkTS(512,5,(S,al,hh,ro)=>{const n1=tnoise(S,8,5,R),n2=tnoise(S,32,3,R),TT=[];for(let k=0;k<16;k++)TT.push(R());
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,xx=x&127,yy=y&127,t=TT[((y>>7)*4+(x>>7))&15],w=R();
      if(xx<3||yy<3){C(al,i,150,146,138);hh[i]=0.1;ro[i]=0.9;}else{const m=0.86+t*0.1+(n1[i]-0.5)*0.12+(n2[i]-0.5)*0.08;C(al,i,222*m,212*m,196*m);hh[i]=0.6+0.3*Math.min(1,Math.min(xx-3,127-xx,yy-3,127-yy)/3);ro[i]=0.3+w*0.08;}}});
  // azulejo de baño 15×15 (0,6 m)
  ATS.azu=0.6;ATX.azu=mkTS(256,5,(S,al,hh,ro)=>{const TT=[];for(let k=0;k<16;k++)TT.push(R());
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,xx=x&63,yy=y&63,t=TT[((y>>6)*4+(x>>6))&15],w=R();
      if(xx<2||yy<2){C(al,i,188,190,188);hh[i]=0.1;ro[i]=0.8;}else{const m=0.93+t*0.05+(w-0.5)*0.02;C(al,i,236*m,240*m,242*m);hh[i]=0.6+0.4*Math.min(1,Math.min(xx-2,63-xx,yy-2,63-yy)/3);ro[i]=0.12;}}});
  // pintura interior (1,5 m)
  ATS.pint=1.5;ATX.pint=mkTS(256,2,(S,al,hh,ro)=>{const n1=tnoise(S,24,3,R);for(let i=0;i<S*S;i++){const w=R(),v=0.95+(n1[i]-0.5)*0.05+(w-0.5)*0.02;C(al,i,240*v,238*v,233*v);hh[i]=n1[i]*0.5+w*0.2;ro[i]=0.9;}});
  // (madera y tela se definen en "MUEBLES v2"; aquí se generaban dos veces y la primera se tiraba)
  // metal cepillado / aluminio (0,5 m)
  ATS.met=0.5;ATX.met=mkTS(128,1.5,(S,al,hh,ro)=>{const st=[];for(let y=0;y<S;y++)st.push(R());for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),v=0.9+(st[y]-0.5)*0.08+(w-0.5)*0.03;C(al,i,230*v,232*v,236*v);hh[i]=st[y]*0.3;ro[i]=0.38+st[y]*0.15;}});
  // reja de fierro (barrotes cada 12,5 cm, pletinas cada 50 cm) — con transparencia
  ATS.reja=1.0;ATX.reja=mkTS(256,0,(S,al,hh,ro)=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x;C(al,i,200,200,200);if(!((x%32)<4||(y%128)<6))al[i*4+3]=0;ro[i]=0.5;}});
})();
/* ---- materiales ---- */
const HIDU={value:new Float32Array(24).fill(-9)};   // unidades de detalle construidas → su LOD se oculta
const AQM={},AROUGH={porc:0.12,dark:0.45};
function hideify(m){m.defines=Object.assign({},m.defines||{},{AQLOD:""});
  m.onBeforeCompile=s=>{s.uniforms.uHid=HIDU;s.vertexShader="attribute float aCell;\nuniform float uHid[24];\n"+s.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n for(int i=0;i<24;i++){if(abs(uHid[i]-aCell)<0.5)gl_Position=vec4(0.,0.,2.,1.);}");};return m;}
const GFU={camPos:{value:camera.position},fogC:{value:scene.fog.color},fogD:{value:0.0075},uHid:HIDU};
// vidrio lejano: "interior mapping" (piso, cielo, muros, mueble, cortinas, luz encendida o apagada) + reflejo
const GFAKE=new THREE.ShaderMaterial({uniforms:GFU,
 vertexShader:`attribute float aCell;attribute vec4 aR;attribute vec3 aS;attribute vec2 aW;uniform float uHid[24];
varying vec3 vWp;varying vec3 vN;varying vec4 vR;varying vec3 vS;varying vec2 vW;
void main(){vec4 w=modelMatrix*vec4(position,1.);vWp=w.xyz;vN=normal;vR=aR;vS=aS;vW=aW;gl_Position=projectionMatrix*viewMatrix*w;
for(int i=0;i<24;i++){if(abs(uHid[i]-aCell)<0.5)gl_Position=vec4(0.,0.,2.,1.);}}`,
 fragmentShader:`uniform vec3 camPos;uniform vec3 fogC;uniform float fogD;
varying vec3 vWp;varying vec3 vN;varying vec4 vR;varying vec3 vS;varying vec2 vW;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){vec3 V=normalize(vWp-camPos);vec3 n=normalize(vN);if(dot(V,n)>0.)n=-n;vec3 t=vec3(n.z,0.,-n.x);
 vec3 d=vec3(dot(V,t),V.y,-dot(V,n));d.z=max(d.z,0.03);
 float W=vR.z,H=vR.w,D=vS.x,sd=vS.y,lit=vS.z;vec3 p=vec3(vR.x,vR.y,0.);
 float tx=d.x>=0.?(W-p.x)/max(d.x,1e-4):-p.x/min(d.x,-1e-4);
 float ty=d.y>=0.?(H-p.y)/max(d.y,1e-4):-p.y/min(d.y,-1e-4);
 float tz=(D-p.z)/d.z;float tm=min(min(tx,ty),tz);vec3 h=p+d*tm;
 vec3 wc=mix(vec3(.62,.58,.52),vec3(.5,.56,.6),h1(sd*7.1));vec3 c;
 if(tm==tz){c=wc;vec2 q=h.xy;float px=W*(.25+.5*h1(sd*3.));if(abs(q.x-px)<.35&&abs(q.y-1.55)<.25)c=mix(vec3(.25,.3,.35),vec3(.45,.3,.2),h1(sd*4.));
   float dx=W*(.15+.7*h1(sd*5.));if(h1(sd*6.)>.5&&abs(q.x-dx)<.45&&q.y<2.05)c=vec3(.32,.24,.17);}
 else if(tm==ty){c=d.y>0.?vec3(.8,.79,.76):mix(vec3(.42,.3,.2),vec3(.55,.52,.48),h1(sd*5.));}
 else c=wc*.9;
 vec3 iv=1./(d+sign(d)*1e-5+vec3(1e-6));
 {vec3 b0=vec3(W*(.1+.3*h1(sd*8.)),0.,D-.95),b1=vec3(b0.x+min(W*.6,2.),.8,D-.05);vec3 t0=(b0-p)*iv,t1=(b1-p)*iv,mn=min(t0,t1),mx=max(t0,t1);
  float a=max(max(mn.x,mn.y),mn.z),b=min(min(mx.x,mx.y),mx.z);if(b>a&&a>0.&&a<tm){c=mix(vec3(.3,.22,.18),vec3(.2,.24,.3),h1(sd*9.));h=p+d*a;}}
 float dep=clamp(h.z/D,0.,1.);
 vec3 L=lit>.5?vec3(1.05,.78,.5)*(1.1-.45*dep)*(.7+.3*clamp(1.-distance(h.xy,vec2(W*.5,H))/(H*1.4),0.,1.)):vec3(.07,.085,.11)*(1.-.4*dep);
 c*=L;
 float cu=h1(sd*13.);if(cu>.3){float e=min(vW.x,1.-vW.x),cw=.1+.25*h1(sd*17.);if(e<cw)c=(lit>.5?vec3(.85,.55,.32):vec3(.09,.08,.08))*(.75+.25*sin(vW.x*90.));}
 if(cu>.82&&vW.y>.6)c=lit>.5?vec3(.8,.66,.48):vec3(.1);
 float fr=.05+.6*pow(1.-clamp(-dot(V,n),0.,1.),5.);c=mix(c,fogC*1.7+vec3(.02,.025,.035),fr);
 float dist=length(vWp-camPos);c=mix(c,fogC,1.-exp(-fogD*fogD*dist*dist));gl_FragColor=vec4(c,1.);}`});
function amat(k,lod){const key=k+(lod?"#":"");let m=AQM[key];if(m)return m;
  if(k==="gfake")return GFX||GFAKE;
  if(k==="lamp")m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  else if(k==="glass")m=new THREE.MeshStandardMaterial({color:0xa8c0cc,roughness:0.06,metalness:0.2,transparent:true,opacity:0.2,depthWrite:false,side:THREE.DoubleSide});
  else{const T=ATX[k],nm=T&&T.normalMap;m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:nm?1:(AROUGH[k]||0.6),metalness:k==="zinc"?0.25:k==="met"?0.35:k==="cromo"?0.55:0});
    if(T){m.map=T.map;if(k!=="reja"&&nm){m.normalMap=T.normalMap;m.roughnessMap=T.roughnessMap;const ns=ANS[k]!=null?ANS[k]:0.5;m.normalScale=new THREE.Vector2(ns,ns);}}
    if(k==="reja"){m.alphaTest=0.5;m.roughness=0.5;}if(k==="hoja")m.alphaTest=0.5;}
  if(lod)hideify(m);return AQM[key]=m;}

/* ---- acumulador de geometría (lotes por material) ---- */
let AS=null,ACELL=-1,ACH="",ACM=[1,1,1],AGR=0,AY0=0,AIN=null,AU0=0,AV0=0,ACOL=null,ALIT=null;
function aStore(){return {B:{}};}
function abat(k,ext){const key=k+ACH;let B=AS.B[key];if(!B)B=AS.B[key]={k,p:new GA(Float32Array),n:new GA(Float32Array),uv:new GA(Float32Array),c:new GA(Float32Array),ce:new GA(Float32Array),x:ext?[]:null,i:new GA(Uint32Array),nv:0};return B;}
function aq(k,a,b,c,d,col,X){const B=abat(k,!!X),i=B.nv;
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const L=Math.hypot(nx,ny,nz);if(L<1e-10)return;nx/=L;ny/=L;nz/=L;
  let tx=1,tz=0;if(Math.abs(ny)<0.999){const l=Math.hypot(nz,nx);tx=nz/l;tz=-nx/l;}
  const bx=ny*tz,by=nz*tx-nx*tz,bz=-ny*tx,ts=ATS[k]||1,lamp=k==="lamp";
  const m0=lamp?1:ACM[0],m1=lamp?1:ACM[1],m2=lamp?1:ACM[2];
  for(let q=0;q<4;q++){const p=q===0?a:q===1?b:q===2?c:d,px=p[0]-AU0,pz=p[2]-AV0;B.p.p3(p[0],p[1],p[2]);B.n.p3(nx,ny,nz);B.uv.p2((px*tx+pz*tz)/ts,(px*bx+p[1]*by+pz*bz)/ts);
    let f=1;if(!lamp){if(AGR)f*=1-0.3*Math.exp(-Math.max(0,p[1]-AY0)*1.6);if(AIN){const t=Math.max(0,Math.min(1,(p[1]-AIN[0])/(AIN[1]-AIN[0])));f*=AIN[2]+(AIN[3]-AIN[2])*t;}}
    B.c.p3(col[0]*f*m0,col[1]*f*m1,col[2]*f*m2);B.ce.p1(ACELL);}
  if(X)for(let j=0;j<4;j++)for(const v of X[j])B.x.push(v);
  B.i.p3(i,i+1,i+2);B.i.p3(i,i+2,i+3);B.nv+=4;}
function abx(k,x0,y0,z0,x1,y1,z1,col,skip){skip=skip||0;
  if(!(skip&1))aq(k,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col);
  if(!(skip&2))aq(k,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col);
  if(!(skip&4))aq(k,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],col);
  if(!(skip&8))aq(k,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col);
  if(!(skip&16))aq(k,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col);
  if(!(skip&32))aq(k,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col);}
/* ---- marco local del edificio: u a lo largo de la fachada, v hacia el fondo, frente en v=0 ---- */
let FO=[0,0],FE=[1,0],FF=[0,1],FY=0;
const FRM={n:[-1,0,0,-1],s:[1,0,0,1],e:[0,1,-1,0],w:[0,-1,1,0]};
function setFr(cx,cz,W,D,face,y0){const m=FRM[face];FE=[m[0],m[1]];FF=[m[2],m[3]];FO=[cx-m[0]*W/2-m[2]*D/2,cz-m[1]*W/2-m[3]*D/2];FY=y0;AY0=y0;AU0=Math.floor(FO[0]/16)*16;AV0=Math.floor(FO[1]/16)*16;}
function WP(u,y,v){return [FO[0]+FE[0]*u+FF[0]*v,FY+y,FO[1]+FE[1]*u+FF[1]*v];}
function lq(k,a,b,c,d,col,X){aq(k,WP(a[0],a[1],a[2]),WP(b[0],b[1],b[2]),WP(c[0],c[1],c[2]),WP(d[0],d[1],d[2]),col,X);}
function alb(k,u0,y0,v0,u1,y1,v1,col,skip){const a=WP(u0,y0,v0),b=WP(u1,y1,v1);abx(k,Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.max(a[2],b[2]),col,skip);}
function fq(k,s,c,a0,a1,y0,y1,col){
  if(s==="+v")lq(k,[a0,y0,c],[a1,y0,c],[a1,y1,c],[a0,y1,c],col);else if(s==="-v")lq(k,[a1,y0,c],[a0,y0,c],[a0,y1,c],[a1,y1,c],col);
  else if(s==="+u")lq(k,[c,y0,a1],[c,y0,a0],[c,y1,a0],[c,y1,a1],col);else lq(k,[c,y0,a0],[c,y0,a1],[c,y1,a1],[c,y1,a0],col);}
function hq(k,u0,v0,u1,v1,y,up,col){if(up)lq(k,[u0,y,v1],[u1,y,v1],[u1,y,v0],[u0,y,v0],col);else lq(k,[u0,y,v0],[u1,y,v0],[u1,y,v1],[u0,y,v1],col);}
// caja rotada en el plano (u,v)
function lrb(k,cu,y0,cv,w,h,d,ang,col){const c=Math.cos(ang),s=Math.sin(ang),hw=w/2,hd=d/2,y1=y0+h,P=(x,y,z)=>WP(cu+c*x-s*z,y,cv+s*x+c*z);
  const A=P(-hw,y0,-hd),B=P(hw,y0,-hd),C=P(hw,y0,hd),D=P(-hw,y0,hd),A2=P(-hw,y1,-hd),B2=P(hw,y1,-hd),C2=P(hw,y1,hd),D2=P(-hw,y1,hd);
  aq(k,D,C,C2,D2,col);aq(k,B,A,A2,B2,col);aq(k,C,B,B2,C2,col);aq(k,A,D,D2,A2,col);aq(k,D2,C2,B2,A2,col);}
// barra entre dos puntos locales (pasamanos, postes)
function aseg(k,P,Q,s,col){const p=WP(P[0],P[1],P[2]),q=WP(Q[0],Q[1],Q[2]),dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],L=Math.hypot(dx,dy,dz);if(L<1e-4)return;
  const d=[dx/L,dy/L,dz/L];let h=[d[2],0,-d[0]],hl=Math.hypot(h[0],h[2]);if(hl<1e-4){h=[1,0,0];hl=1;}h=[h[0]/hl,0,h[2]/hl];
  const up=[h[1]*d[2]-h[2]*d[1],h[2]*d[0]-h[0]*d[2],h[0]*d[1]-h[1]*d[0]],a=s/2,C=(o,su,sh)=>[o[0]+up[0]*su*a+h[0]*sh*a,o[1]+up[1]*su*a+h[1]*sh*a,o[2]+up[2]*su*a+h[2]*sh*a],K=[[1,1],[1,-1],[-1,-1],[-1,1]];
  for(let i=0;i<4;i++){const c0=K[i],c1=K[(i+1)%4];aq(k,C(p,c0[0],c0[1]),C(p,c1[0],c1[1]),C(q,c1[0],c1[1]),C(q,c0[0],c0[1]),col);}}
function acylL(k,cu,y0,cv,r,h,n,col,cap){for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832,p0=[cu+Math.cos(a0)*r,cv+Math.sin(a0)*r],p1=[cu+Math.cos(a1)*r,cv+Math.sin(a1)*r];
  lq(k,[p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y0+h,p1[1]],[p0[0],y0+h,p0[1]],col);if(cap)lq(k,[cu,y0+h,cv],[cu,y0+h,cv],[p1[0],y0+h,p1[1]],[p0[0],y0+h,p0[1]],col);}}
/* ---- intervalos y rectángulos con huecos ---- */
function ivMinus(iv,a,b){const o=[];for(const [p,q] of iv){if(b<=p||a>=q){o.push([p,q]);continue;}if(a>p)o.push([p,a]);if(b<q)o.push([b,q]);}return o;}
function rectMinus(a0,a1,y0,y1,H){const xs=[a0,a1];for(const h of H){if(h.a1<=a0||h.a0>=a1||h.y1<=y0||h.y0>=y1)continue;xs.push(Math.max(a0,h.a0),Math.min(a1,h.a1));}
  xs.sort((p,q)=>p-q);const out=[];
  for(let i=0;i<xs.length-1;i++){const s0=xs[i],s1=xs[i+1];if(s1-s0<1e-3)continue;const m=(s0+s1)/2;let iv=[[y0,y1]];for(const h of H)if(h.a0<m&&h.a1>m)iv=ivMinus(iv,h.y0,h.y1);for(const [p,q] of iv)if(q-p>1e-3)out.push([s0,s1,p,q]);}
  out.sort((A,B)=>A[2]-B[2]||A[3]-B[3]||A[0]-B[0]);const M=[];for(const r of out){const l=M[M.length-1];if(l&&Math.abs(l[2]-r[2])<1e-4&&Math.abs(l[3]-r[3])<1e-4&&Math.abs(l[1]-r[0])<1e-4)l[1]=r[1];else M.push(r.slice());}return M;}
function wallF(k,s,c,a0,a1,y0,y1,H,col){for(const r of rectMinus(a0,a1,y0,y1,H))fq(k,s,c,r[0],r[1],r[2],r[3],col);}
function floorF(k,u0,v0,u1,v1,y,up,H,col){for(const r of rectMinus(u0,u1,v0,v1,H.map(h=>({a0:h.u0,a1:h.u1,y0:h.v0,y1:h.v1}))))hq(k,r[0],r[2],r[1],r[3],y,up,col);}
/* ---- colisiones y luces ---- */
function acolW(x0,y0,z0,x1,y1,z1){const b={x0,x1,y0,y1,z0,z1,tag:"b",_q:0};if(ACOL)ACOL.push(b);else{boxes.push(b);if(gridOn)gridAdd(b);}return b;}
function acol(u0,y0,v0,u1,y1,v1){const a=WP(u0,y0,v0),b=WP(u1,y1,v1);return acolW(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.max(a[2],b[2]));}
function alit(col,u,y,v,k){const p=WP(u,y,v),L={x:p[0],y:p[1],z:p[2],col,k:k||0.5,in:1};if(ALIT)ALIT.push(L);else LS.push(L);}
function gridDel(b){const ix0=Math.floor(b.x0/GC),ix1=Math.floor(b.x1/GC),iz0=Math.floor(b.z0/GC),iz1=Math.floor(b.z1/GC);
  if((ix1-ix0+1)*(iz1-iz0+1)>300){const i=BIGB.indexOf(b);if(i>=0)BIGB.splice(i,1);return;}
  for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){const a=GRID.get((ix+2000)*4096+(iz+2000));if(!a)continue;const i=a.indexOf(b);if(i>=0)a.splice(i,1);}}
/* ---- volcado a mallas ---- */
const ALODM=[];
function aflush(S,lod){const out=[];for(const key in S.B){const B=S.B[key];if(!B.nv)continue;const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.BufferAttribute(B.p.f32(),3));g.setAttribute("normal",new THREE.BufferAttribute(B.n.f32(),3));g.setAttribute("uv",new THREE.BufferAttribute(B.uv.f32(),2));g.setAttribute("color",new THREE.BufferAttribute(B.c.f32(),3));
    if(lod||B.k==="gfake")g.setAttribute("aCell",new THREE.BufferAttribute(B.ce.f32(),1));
    if(B.x){const n=B.nv,r=new Float32Array(n*4),s=new Float32Array(n*3),w=new Float32Array(n*2),X=B.x;for(let j=0;j<n;j++){for(let q=0;q<4;q++)r[j*4+q]=X[j*9+q];for(let q=0;q<3;q++)s[j*3+q]=X[j*9+4+q];w[j*2]=X[j*9+7];w[j*2+1]=X[j*9+8];}
      g.setAttribute("aR",new THREE.BufferAttribute(r,4));g.setAttribute("aS",new THREE.BufferAttribute(s,3));g.setAttribute("aW",new THREE.BufferAttribute(w,2));}
    g.setIndex(B.i.idx(B.nv));g.computeBoundingSphere();
    const m=new THREE.Mesh(g,amat(B.k,lod));if(B.k==="glass")m.renderOrder=2;m.matrixAutoUpdate=false;m.updateMatrix();scene.add(m);out.push(m);}
  S.B={};return out;}
/* ---- unidades de detalle: celdas de 48 m para casas, una propia para edificios grandes ---- */
let DUID=1;const DUS=[],DCELL=new Map(),ASTAT=aStore();
function duOf(cx,cz,hw,hd,own){let u;if(own){u={id:DUID++,x0:cx-hw,x1:cx+hw,z0:cz-hd,z1:cz+hd,blds:[],st:0};DUS.push(u);return u;}
  const k=Math.floor(cx/48)*100000+Math.floor(cz/48);u=DCELL.get(k);if(!u){u={id:DUID++,x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,blds:[],st:0};DCELL.set(k,u);DUS.push(u);}
  u.x0=Math.min(u.x0,cx-hw);u.x1=Math.max(u.x1,cx+hw);u.z0=Math.min(u.z0,cz-hd);u.z1=Math.max(u.z1,cz+hd);return u;}
function wsz(b){return (b.face==="n"||b.face==="s")?[b.W,b.D]:[b.D,b.W];}
// registra un edificio ya planificado: LOD + partes fijas + colisiones exteriores; el detalle queda pendiente
function regB(b){const [wx,wz]=wsz(b);AS=ASTAT;ACH="@"+Math.floor((b.cx+1200)/160)+"."+Math.floor((b.cz+800)/160);setFr(b.cx,b.cz,b.W,b.D,b.face,0.15);ACM=[1,1,1];AIN=null;
  let u=null;if(!b.noDet){u=duOf(b.cx,b.cz,wx/2,wz/2,wx*wz>700||Math.max(wx,wz)>34);u.blds.push(b);}
  ACELL=u?u.id:-1;const R=aRand(b.seed*7+3);lodShell(b,R);
  ACELL=-1;staticParts(b,R);extCols(b);AGR=0;
  mmAdd(b.cx,b.cz,wx,wz);if(!b.noDet)INTR.push({x0:b.cx-wx/2,x1:b.cx+wx/2,z0:b.cz-wz/2,z1:b.cz+wz/2,y0:-1,y1:0.15+b.wtop});AS=null;ACH="";return b;}
const AQ_IN=TOUCHDEV?30:40,AQ_OUT=TOUCHDEV?46:62;let aqT=0,aqPX=1e9,aqPZ=1e9,AQCUR=null;const AQQ=[];
function duDist(u,x,z){return Math.hypot(Math.max(u.x0-x,0,x-u.x1),Math.max(u.z0-z,0,z-u.z1));}
function* duGen(u){for(const b of u.blds){yield* detB(b);yield;}}
function stepDU(u,t0,budget){if(!u.gen){u.S=aStore();u.cols=[];u.lights=[];u.gen=duGen(u);}
  AS=u.S;ACOL=u.cols;ALIT=u.lights;ACELL=-1;ACH="";let done=false;
  while(performance.now()-t0<budget){if(u.gen.next().done){done=true;break;}}
  AS=null;ACOL=null;ALIT=null;if(!done)return false;
  u.meshes=aflush(u.S,false);u.S=null;u.gen=null;for(const c of u.cols)gridAdd(c);for(const L of u.lights)LS.push(L);u.st=2;setHid();return true;}
function freeDU(u){for(const m of u.meshes||[]){scene.remove(m);m.geometry.dispose();}u.meshes=null;for(const c of u.cols||[])gridDel(c);
  if(u.lights&&u.lights.length){const S=new Set(u.lights);for(let i=LS.length-1;i>=0;i--)if(S.has(LS[i]))LS.splice(i,1);}u.cols=null;u.lights=null;u.st=0;setHid();}
function setHid(){const a=HIDU.value;a.fill(-9);let i=0;for(const u of DUS)if(u.st===2&&i<24)a[i++]=u.id;}
let GFX=null,GFN=0;
function updArq(dt,force){if(!GFX&&++GFN>3){GFX=new THREE.ShaderMaterial({uniforms:GFU,vertexShader:GFAKE.vertexShader,fragmentShader:GFAKE.fragmentShader});scene.traverse(o=>{if(o.material===GFAKE)o.material=GFX;});}GFU.fogD.value=scene.fog.density;const x=st.x,z=st.z;aqT-=dt;
  // primer cuadro: partir desde la posición del jugador (antes aqPX=1e9 forzaba un "salto" y bloqueaba 400 ms)
  if(aqPX===1e9){aqPX=x;aqPZ=z;aqT=0;}const jump=Math.hypot(x-aqPX,z-aqPZ)>28;
  if(aqT<=0||jump||force){aqT=0.25;aqPX=x;aqPZ=z;let nb=0;
    for(const u of DUS){const d=duDist(u,x,z);if(u.st===2){if(d>AQ_OUT)freeDU(u);else nb++;}
      else if(u.st===1&&d>AQ_OUT){u.st=0;u.gen=null;u.S=null;const i=AQQ.indexOf(u);if(i>=0)AQQ.splice(i,1);if(AQCUR===u)AQCUR=null;}
      else if(u.st===0&&d<AQ_IN){u.st=1;AQQ.push(u);}}
    if(nb>=22){const B=DUS.filter(u=>u.st===2).sort((a,b)=>duDist(b,x,z)-duDist(a,x,z));for(let i=0;i<nb-20;i++)if(duDist(B[i],x,z)>AQ_IN)freeDU(B[i]);}
    AQQ.sort((a,b)=>duDist(a,x,z)-duDist(b,x,z));
    const cx=camera.position.x,cz=camera.position.z;const LR=TOUCHDEV?260:380;for(const m of ALODM){const s=m.geometry.boundingSphere;m.visible=Math.hypot(s.center.x-cx,s.center.z-cz)-s.radius<LR;}
    for(const m of BATM){const s=m.geometry.boundingSphere;m.visible=Math.hypot(s.center.x-cx,s.center.z-cz)-s.radius<LR+60;}}
  // 400 ms solo en teletransportes reales; con el menú de inicio abierto se aprovecha el tiempo ocioso (12 ms por cuadro)
  const t0=performance.now(),budget=(jump||force)?400:started?5:12;
  while((AQCUR||AQQ.length)&&performance.now()-t0<budget){const u=AQCUR||AQQ[0];if(!AQCUR){AQCUR=u;AQQ.shift();}
    if(DUS.reduce((n,q)=>n+(q.st===2),0)>=24){break;}
    if(stepDU(u,t0,budget))AQCUR=null;}}
/* ---- lados del edificio ---- */
const SDO={f:"-v",b:"+v",l:"-u",r:"+u"},SDI={f:"+v",b:"-v",l:"+u",r:"-u"};
function sideC(b,s){return s==="f"?0:s==="b"?b.D:s==="l"?0:b.W;}
function sideL(b,s){return (s==="f"||s==="b")?b.W:b.D;}
// punto (a: a lo largo, y, d: profundidad desde la cara exterior hacia adentro) → local
function asp(b,s,a,y,d){return s==="f"?[a,y,d]:s==="b"?[a,y,b.D-d]:s==="l"?[d,y,a]:[b.W-d,y,a];}
function sbx(k,b,s,a0,a1,y0,y1,d0,d1,col){const p=asp(b,s,a0,y0,d0),q=asp(b,s,a1,y1,d1);alb(k,Math.min(p[0],q[0]),y0,Math.min(p[2],q[2]),Math.max(p[0],q[0]),y1,Math.max(p[2],q[2]),col);}
function sq(k,b,s,P,col){lq(k,asp(b,s,P[0][0],P[0][1],P[0][2]),asp(b,s,P[1][0],P[1][1],P[1][2]),asp(b,s,P[2][0],P[2][1],P[2][2]),asp(b,s,P[3][0],P[3][1],P[3][2]),col);}
function opsOf(b,s){return b.op.filter(o=>o.s===s);}
function holesOf(b,s,doorsOnly){return opsOf(b,s).filter(o=>!doorsOnly||o.t[0]==="d"||o.t==="o"||o.t==="g").map(o=>({a0:o.a0,a1:o.a1,y0:o.Y0,y1:o.Y1}));}
function roomOf(b,li,u,v){const lv=b.lv[li];if(!lv)return null;for(const r of lv.rooms)if(u>=r.u0&&u<=r.u1&&v>=r.v0&&v<=r.v1)return r;return null;}
const AWHT=[1,1,1];
// vidrio lejano con interior simulado
function glassFake(b,o,Y0,Y1,a0,a1){const s=o.s,lv=b.lv[o.l],ac=(a0+a1)/2,ins=b.tk+0.4,pin=s==="f"?[ac,ins]:s==="b"?[ac,b.D-ins]:s==="l"?[ins,ac]:[b.W-ins,ac];
  const rm=roomOf(b,o.l,pin[0],pin[1])||{u0:0,u1:b.W,v0:0,v1:b.D};const fb=s==="f"||s==="b",rw=fb?rm.u1-rm.u0:rm.v1-rm.v0,dep=Math.max(1.5,fb?rm.v1-rm.v0:rm.u1-rm.u0);
  const xr=a=>s==="f"?rm.u1-a:s==="b"?a-rm.u0:s==="l"?a-rm.v0:rm.v1-a,V=(a,y)=>[xr(a),y-lv.y,rw,lv.ch,dep,o.sd,o.lit?1:0,(a-a0)/(a1-a0),(y-Y0)/(Y1-Y0)];
  const ord=(s==="f"||s==="r")?[a1,a0,a0,a1]:[a0,a1,a1,a0],ys=[Y0,Y0,Y1,Y1],P=i=>asp(b,s,ord[i],ys[i],-0.012);
  lq("gfake",P(0),P(1),P(2),P(3),AWHT,[V(ord[0],ys[0]),V(ord[1],ys[1]),V(ord[2],ys[2]),V(ord[3],ys[3])]);}
/* ---- versión lejana: muros llenos, vidrios con interior simulado, puertas cerradas ---- */
function lodShell(b,R){const E=b.ext;
  for(const s of "fblr"){const c=sideC(b,s),L=sideL(b,s);AGR=1;fq(E.mat,SDO[s],c,0,L,0,b.wtop,E.col);AGR=0;
    fq("conc",SDO[s],c+(s==="f"||s==="l"?-0.02:0.02),-0.02,L+0.02,0,0.45,E.pl);
    for(const o of opsOf(b,s)){
      if(o.t==="w"||o.t==="s"){if(o.br===2){sq("wood",b,s,[[o.a0,o.Y0,-0.015],[o.a1,o.Y0,-0.015],[o.a1,o.Y1,-0.015],[o.a0,o.Y1,-0.015]],C3(0x4a3a2a));continue;}
        if(o.br===1){sq("dark",b,s,[[o.a0,o.Y0,-0.012],[o.a1,o.Y0,-0.012],[o.a1,o.Y1,-0.012],[o.a0,o.Y1,-0.012]],C3(0x0c0c0e));continue;}
        glassFake(b,o,o.Y0,o.Y1,o.a0,o.a1);}
      else if(o.t==="o")sq("dark",b,s,[[o.a0,o.Y0,-0.012],[o.a1,o.Y0,-0.012],[o.a1,o.Y1,-0.012],[o.a0,o.Y1,-0.012]],C3(0x141416));
      else if(o.t==="g")sq("zinc",b,s,[[o.a0,o.Y0,-0.012],[o.a1,o.Y0,-0.012],[o.a1,o.Y1,-0.012],[o.a0,o.Y1,-0.012]],C3(0x8a2420));
      else sq(o.t==="d2"?"dark":"wood",b,s,[[o.a0,o.Y0,-0.012],[o.a1,o.Y0,-0.012],[o.a1,o.Y1,-0.012],[o.a0,o.Y1,-0.012]],o.t==="d2"?C3(0x1a2026):C3(o.dc||0x5a3a26));}}}
/* ---- versión cercana: vanos reales con jambas, marcos de aluminio, vidrio, alféizar, rejas, puertas abiertas ---- */
function detShell(b,R){const E=b.ext,tk=b.tk,IC=C3(0xeeebe4);
  for(const s of "fblr"){const c=sideC(b,s),L=sideL(b,s),H=holesOf(b,s),HD=holesOf(b,s,true),out=(s==="f"||s==="l")?-1:1;
    AGR=1;wallF(E.mat,SDO[s],c,0,L,0.45,b.wtop,H,E.col);AGR=0;
    wallF("conc",SDO[s],c+out*0.02,-0.02,L+0.02,0,0.45,H,E.pl);
    for(const o of opsOf(b,s)){const a0=o.a0,a1=o.a1,Y0=o.Y0,Y1=o.Y1,dw=o.t[0]==="d"||o.t==="o"||o.t==="g";
      // jambas y dintel (mitad exterior en material de fachada, mitad interior pintada)
      for(const [d0,d1,k,col] of [[0,0.09,E.mat,E.col],[0.09,tk,"pint",IC]]){
        sq(k,b,s,[[a0,Y0,d0],[a0,Y0,d1],[a0,Y1,d1],[a0,Y1,d0]],col);sq(k,b,s,[[a1,Y0,d0],[a1,Y0,d1],[a1,Y1,d1],[a1,Y1,d0]],col);
        sq(k,b,s,[[a0,Y1,d0],[a1,Y1,d0],[a1,Y1,d1],[a0,Y1,d1]],col);if(!dw)sq(k==="pint"?"wood":k,b,s,[[a0,Y0,d0],[a1,Y0,d0],[a1,Y0,d1],[a0,Y0,d1]],k==="pint"?C3(0xd8d2c8):col);}
      if(dw)sq("conc",b,s,[[a0,Y0,0],[a1,Y0,0],[a1,Y0,tk],[a0,Y0,tk]],C3(0x9a968e));
      if(o.t==="w"||o.t==="s")winAsm(b,o,R);else if(o.t==="d"||o.t==="d2")doorAsm(b,o,R);
      else if(o.t==="g"){sbx("zinc",b,s,a0,a1,Y1-1.1,Y1,0.05,0.1,C3(0x8a2420));sbx("met",b,s,a0,a1,Y1-1.1,Y1-1.05,0.04,0.11,C3(0x606060));}
      else if(o.t==="o"&&o.rail){sq("reja",b,s,[[a0,Y0,0.08],[a1,Y0,0.08],[a1,Y0+1.0,0.08],[a0,Y0+1.0,0.08]],C3(0x2a2c30));sbx("met",b,s,a0,a1,Y0+1.0,Y0+1.05,0.03,0.13,C3(0x2a2c30));}}}}
function winAsm(b,o,R){const s=o.s,a0=o.a0,a1=o.a1,Y0=o.Y0,Y1=o.Y1,fw=0.045,d0=0.07,d1=0.12,fc=o.fc||[0.74,0.75,0.77],W=a1-a0;
  if(Y0>0.4)sbx("conc",b,s,a0-0.05,a1+0.05,Y0-0.05,Y0,-0.05,d0,C3(0xbab6ae));   // alféizar prefabricado
  if(o.br===2){for(let k=0;k<3;k++){const y=Y0+(Y1-Y0)*(0.2+k*0.3);sbx("wood",b,s,a0-0.06,a1+0.06,y,y+0.18,-0.04,-0.01,C3(pk2(R,[0x6a5440,0x5a4634,0x7a6448])));}return;}
  sbx("met",b,s,a0,a1,Y1-fw,Y1,d0,d1,fc);sbx("met",b,s,a0,a1,Y0,Y0+fw,d0,d1,fc);sbx("met",b,s,a0,a0+fw,Y0,Y1,d0,d1,fc);sbx("met",b,s,a1-fw,a1,Y0,Y1,d0,d1,fc);
  const panes=o.t==="s"?Math.max(1,Math.round(W/1.4)):W>0.8?2:1;
  for(let i=1;i<panes;i++){const m=a0+W*i/panes;sbx("met",b,s,m-0.025,m+0.025,Y0,Y1,d0,d1,fc);}
  if(o.t==="s"&&Y1-Y0>2.2)sbx("met",b,s,a0,a1,Y1-0.55,Y1-0.5,d0,d1,fc);
  if(o.br!==1)for(let i=0;i<panes;i++){const p0=a0+W*i/panes+0.02,p1=a0+W*(i+1)/panes-0.02,dd=o.t==="s"?0.095:(i%2?0.105:0.085);sq("glass",b,s,[[p0,Y0+fw,dd],[p1,Y0+fw,dd],[p1,Y1-fw,dd],[p0,Y1-fw,dd]],AWHT);}
  else{sq("glass",b,s,[[a0+0.03,Y0+fw,0.095],[a0+W*0.4,Y0+fw,0.095],[a0+W*0.2,Y0+(Y1-Y0)*0.45,0.095],[a0+0.03,Y0+(Y1-Y0)*0.6,0.095]],AWHT);}
  if(o.rj){sq("reja",b,s,[[a0-0.06,Y0-0.04,-0.05],[a1+0.06,Y0-0.04,-0.05],[a1+0.06,Y1+0.04,-0.05],[a0-0.06,Y1+0.04,-0.05]],C3(o.rjc||0x24262a));
    for(const a of [a0-0.06,a1+0.06])sbx("met",b,s,a-0.015,a+0.015,Y0-0.04,Y1+0.04,-0.065,-0.035,C3(o.rjc||0x24262a));}}
function doorAsm(b,o,R){const s=o.s,a0=o.a0,a1=o.a1,Y0=o.Y0,Y1=o.Y1,fw=0.06,fc=C3(o.t==="d2"?0x3a3e44:0xe8e4dc);
  sbx("wood",b,s,a0,a0+fw,Y0,Y1,0.04,0.14,fc);sbx("wood",b,s,a1-fw,a1,Y0,Y1,0.04,0.14,fc);sbx("wood",b,s,a0,a1,Y1-fw,Y1,0.04,0.14,fc);
  const leaves=o.t==="d2"?2:1,lw=(a1-a0-2*fw)/leaves,h=Y1-Y0-fw-0.01;
  for(let i=0;i<leaves;i++){const hg=i?a1-fw:a0+fw,sg=i?-1:1,ang=(o.open!=null?o.open:1.35)*(0.85+R()*0.15),dh=0.15;
    const H=asp(b,s,hg,0,dh),E=asp(b,s,hg+sg*Math.cos(ang)*lw,0,dh+Math.sin(ang)*lw),cu=(H[0]+E[0])/2,cv=(H[2]+E[2])/2,an=Math.atan2(E[2]-H[2],E[0]-H[0]);
    if(o.t==="d2"){lrb("met",cu,Y0+0.01,cv,lw,h,0.05,an,C3(0x2a2e34));const g=asp(b,s,hg+sg*Math.cos(ang)*lw*0.5,0,dh+Math.sin(ang)*lw*0.5);lrb("glass",g[0],Y0+0.12,g[2],lw-0.16,h-0.24,0.06,an,AWHT);}
    else{lrb("wood",cu,Y0+0.01,cv,lw,h,0.045,an,C3(o.dc||0x6a4630));const hn=asp(b,s,hg+sg*Math.cos(ang)*(lw-0.08),0,dh+Math.sin(ang)*(lw-0.08));lrb("met",hn[0],Y0+1.0,hn[2],0.03,0.03,0.16,an,C3(0xb8b0a0));}}}
/* ---- partes fijas (iguales de cerca y de lejos): techo, cornisas, pilastras, alero de puerta ---- */
function staticParts(b,R){if(b.roof.t==="gable")roofGable(b);else roofFlat(b,R);
  for(const o of b.op)if(o.cano){const s=o.s,ac=(o.a0+o.a1)/2,y=o.Y1+0.22;sbx("conc",b,s,ac-0.8,ac+0.8,y,y+0.09,-0.85,0,C3(0xb8b4ac));
    sbx("met",b,s,ac+0.75,ac+0.9,y-0.65,y-0.42,-0.1,0,C3(0x2a2a2c));sbx(o.lit?"lamp":"dark",b,s,ac+0.77,ac+0.88,y-0.6,y-0.45,-0.13,-0.1,o.lit?C3(0xffd8a0):C3(0x333333));
    if(o.lit)alit(0xffc890,...(()=>{const p=asp(b,s,ac+0.82,y-0.6,-0.5);return [p[0],p[1],p[2]];})(),0.5);
    if(o.Y0<0.3){sbx("conc",b,s,ac-0.75,ac+0.75,0,o.Y0,-0.6,0,C3(0x9a968e));const p=asp(b,s,ac-0.75,0,-0.6),q=asp(b,s,ac+0.75,o.Y0,0);acol(Math.min(p[0],q[0]),0,Math.min(p[2],q[2]),Math.max(p[0],q[0]),o.Y0,Math.max(p[2],q[2]));}}
  if(b.bands)for(const y of b.bands)for(const s of "fblr"){const L=sideL(b,s);sbx("stuc",b,s,-0.04,L+0.04,y,y+0.22,-0.04,0,b.bandc||cmul(b.ext.col,0.92));}
  if(b.pil)for(const [s,a] of b.pil)sbx(b.ext.mat,b,s,a-0.22,a+0.22,0.45,b.wtop,-0.12,0,cmul(b.ext.col,1.04));
  if(b.extra)b.extra(b,R);}
function roofGable(b){const W=b.W,D=b.D,yT=b.top,p=b.roof.p,ov=0.5,rk=0.32,th=0.14,k=b.roof.mat,col=b.roof.col,yR=yT+D/2*p,yE=yT-ov*p,E=b.ext,SO=C3(0xd8cfc0),FC=b.roof.fc||C3(0xe8e4da);
  lq(k,[-rk,yE,-ov],[W+rk,yE,-ov],[W+rk,yR,D/2],[-rk,yR,D/2],col);lq(k,[W+rk,yE,D+ov],[-rk,yE,D+ov],[-rk,yR,D/2],[W+rk,yR,D/2],col);
  // aleros: cara inferior de los voladizos
  lq("wood",[-rk,yE-th,-ov],[W+rk,yE-th,-ov],[W+rk,yT-th,0],[-rk,yT-th,0],SO);lq("wood",[W+rk,yE-th,D+ov],[-rk,yE-th,D+ov],[-rk,yT-th,D],[W+rk,yT-th,D],SO);
  for(const [u0,u1] of [[-rk,0],[W,W+rk]]){lq("wood",[u0,yE-th,-ov],[u1,yE-th,-ov],[u1,yR-th,D/2],[u0,yR-th,D/2],SO);lq("wood",[u1,yE-th,D+ov],[u0,yE-th,D+ov],[u0,yR-th,D/2],[u1,yR-th,D/2],SO);}
  // tapacanes y tapas laterales
  lq("wood",[-rk,yE-th-0.04,-ov-0.005],[W+rk,yE-th-0.04,-ov-0.005],[W+rk,yE+0.03,-ov-0.005],[-rk,yE+0.03,-ov-0.005],FC);lq("wood",[W+rk,yE-th-0.04,D+ov+0.005],[-rk,yE-th-0.04,D+ov+0.005],[-rk,yE+0.03,D+ov+0.005],[W+rk,yE+0.03,D+ov+0.005],FC);
  for(const u of [-rk-0.005,W+rk+0.005]){lq("wood",[u,yE-th-0.04,-ov],[u,yR-th-0.04,D/2],[u,yR+0.03,D/2],[u,yE+0.03,-ov],FC);lq("wood",[u,yE-th-0.04,D+ov],[u,yR-th-0.04,D/2],[u,yR+0.03,D/2],[u,yE+0.03,D+ov],FC);}
  // frontones
  AGR=1;for(const u of [0,W])lq(E.mat,[u,yT,0],[u,yT,D],[u,yR,D/2],[u,yR,D/2],E.col);AGR=0;
  alb(k,-rk,yR-0.04,D/2-0.16,W+rk,yR+0.07,D/2+0.16,cmul(col,0.9));
  // canaletas y bajadas
  const G=C3(0x8a8e92);for(const v of [-ov-0.14,D+ov+0.02])alb("met",-rk,yE-0.15,v,W+rk,yE-0.03,v+0.12,G);
  for(const [u,v] of [[0.08,-0.12],[W-0.16,-0.12],[0.08,D+0.04],[W-0.16,D+0.04]]){alb("met",u,0.1,v,u+0.08,yE-0.12,v+0.08,G);alb("met",u,yE-0.16,Math.min(v,v<0?-ov-0.08:v),u+0.08,yE-0.08,Math.max(v+0.08,v<0?v+0.08:D+ov+0.08),G);}
  // colisión escalonada del techo
  for(let i=0;i<4;i++){const va=-ov+i*(D/2+ov)/4,yt=yT+(va+(D/2+ov)/8)*p;acol(-rk,yT-0.25,Math.max(va,-ov),W+rk,Math.max(yt,yT),D-va);}}
function roofFlat(b,R){const W=b.W,D=b.D,yT=b.top,ph=b.wtop-yT,pt=0.15,E=b.ext,CC=C3(0xc4c0b8);
  hq("memb",0,0,W,D,yT,true,C3(0x8a8a86));acol(0,yT-0.25,0,W,yT,D);
  if(ph>0.05){wallF(E.mat,"+v",pt,pt,W-pt,yT,b.wtop,[],E.col);wallF(E.mat,"-v",D-pt,pt,W-pt,yT,b.wtop,[],E.col);wallF(E.mat,"+u",pt,pt,D-pt,yT,b.wtop,[],E.col);wallF(E.mat,"-u",W-pt,pt,D-pt,yT,b.wtop,[],E.col);
    alb("conc",-0.04,b.wtop,-0.04,W+0.04,b.wtop+0.06,pt+0.03,CC);alb("conc",-0.04,b.wtop,D-pt-0.03,W+0.04,b.wtop+0.06,D+0.04,CC);alb("conc",-0.04,b.wtop,pt,pt+0.03,b.wtop+0.06,D-pt,CC);alb("conc",W-pt-0.03,b.wtop,pt,W+0.04,b.wtop+0.06,D-pt,CC);
    acol(0,yT,0,W,b.wtop,pt);acol(0,yT,D-pt,W,b.wtop,D);acol(0,yT,0,pt,b.wtop,D);acol(W-pt,yT,0,W,b.wtop,D);}
  if(b.tanks)for(const [u,v] of b.tanks){alb("conc",u-0.7,yT,v-0.7,u+0.7,yT+0.25,v+0.7,C3(0x9a968e));acylL("met",u,yT+0.25,v,0.55,1.1,14,C3(pk2(R,[0x2a4a7a,0x1a1a1c,0xd8d8d0])),true);acol(u-0.6,yT,v-0.6,u+0.6,yT+1.35,v+0.6);}
  if(b.pent){const [u0,v0,u1,v1]=b.pent,h=2.7;AGR=0;alb(E.mat,u0,yT,v0,u1,yT+h,v1,cmul(E.col,0.95),8);alb("conc",u0-0.08,yT+h,v0-0.08,u1+0.08,yT+h+0.1,v1+0.08,CC);
    lq("wood",[u0+0.3,yT+0.02,v0-0.005],[u0+1.2,yT+0.02,v0-0.005],[u0+1.2,yT+2.1,v0-0.005],[u0+0.3,yT+2.1,v0-0.005],C3(0x4a4c50));acol(u0,yT,v0,u1,yT+h,v1);}}
/* ---- colisiones exteriores (fijas): muros con los vanos de puertas libres ---- */
function extCols(b){const tk=b.tk;acol(0,0,0,b.W,0.15,b.D);
  for(const s of "fblr"){const L=sideL(b,s),D=opsOf(b,s).filter(o=>o.t[0]==="d"||o.t==="o"||o.t==="g").sort((p,q)=>p.a0-q.a0);let cur=0;
    const box=(a0,a1,y0,y1)=>{if(a1-a0<0.01||y1-y0<0.01)return;const p=asp(b,s,a0,y0,0),q=asp(b,s,a1,y1,tk);acol(Math.min(p[0],q[0]),y0,Math.min(p[2],q[2]),Math.max(p[0],q[0]),y1,Math.max(p[2],q[2]));};
    for(const o of D){box(cur,o.a0,0,b.wtop);if(o.Y0>0.2)box(o.a0,o.a1,0,o.Y0);if(o.t==="o"&&o.rail)box(o.a0,o.a1,o.Y0,o.Y0+1.05);box(o.a0,o.a1,o.Y1,b.wtop);cur=o.a1;}box(cur,L,0,b.wtop);}}

/* ================= MUEBLES v2 · texturas finas + geometría suave (normales por vértice) ================= */
(function(){const R=aRand(4471),C=(al,i,r,g,b)=>{al[i*4]=r;al[i*4+1]=g;al[i*4+2]=b;};
  // tela tejida (trama y urdimbre visibles, pelusa) — 0,3 m
  ATS.fab=0.3;ATX.fab=mkTS(256,4,(S,al,hh,ro)=>{const n1=tnoise(S,6,4,R),n2=tnoise(S,64,2,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),cx=x&7,cy=y&7,ov=((x>>3)+(y>>3))&1,
    tw=ov?Math.sin(Math.PI*(cx+0.5)/8):Math.sin(Math.PI*(cy+0.5)/8),v=0.8+0.14*tw+(n1[i]-0.5)*0.08+(n2[i]-0.5)*0.06+(w-0.5)*0.05;C(al,i,236*v,236*v,236*v);hh[i]=tw*0.7+w*0.12;ro[i]=0.96;}});
  // lino de cama (tejido fino + arrugas suaves) — 1,2 m
  ATS.lino=1.2;ATX.lino=mkTS(512,5,(S,al,hh,ro)=>{const n1=tnoise(S,5,3,R),n2=tnoise(S,18,2,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),f=((x+y)&3)<2?1:0,
    wr=n1[i]*0.6+n2[i]*0.4,v=0.92+(wr-0.5)*0.05+f*0.02+(w-0.5)*0.02;C(al,i,242*v,240*v,236*v);hh[i]=wr*0.5+f*0.08;ro[i]=0.95;}});
  // cuero (grano de piel) — 0,35 m
  ATS.cuero=0.35;ATX.cuero=mkTS(256,5,(S,al,hh,ro)=>{const n1=tnoise(S,40,2,R),n2=tnoise(S,6,3,R);for(let i=0;i<S*S;i++){const w=R(),p=Math.abs(n1[i]-0.5)*2,v=0.86+p*0.12+(n2[i]-0.5)*0.1+(w-0.5)*0.03;
    C(al,i,232*v,226*v,220*v);hh[i]=1-p*p;ro[i]=0.42+p*0.18;}});
  // madera con veta recta (fibras + anillos) — 1,0 m, tinte por color de vértice
  ATS.wood=1.0;ATX.wood=mkTS(512,2.5,(S,al,hh,ro)=>{const nw=tnoise(S,3,4,R),nf=tnoise(S,128,1,R),PLK=[R(),R(),R(),R()];for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),pl=PLK[(y>>7)&3],
    ring=(y*0.07+nw[i]*0.8+Math.sin(x*0.012+pl*6)*0.35+pl*7)%1,late=Math.pow(Math.max(0,1-Math.abs(ring-0.5)*7),2),fib=(nf[i]-0.5),v=0.86+pl*0.07-late*0.1+fib*0.09+(w-0.5)*0.025;
    C(al,i,236*v,224*v,210*v);hh[i]=0.5-late*0.3+fib*0.3;ro[i]=0.5+late*0.15;}});
  // mármol blanco con vetas — 1,2 m
  ATS.marmol=1.2;ATX.marmol=mkTS(512,1.2,(S,al,hh,ro)=>{const n1=tnoise(S,3,6,R),n2=tnoise(S,8,4,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),
    t=Math.abs(Math.sin((x/S+y/S*0.6)*Math.PI*3+n1[i]*9)),vein=Math.pow(1-t,18)*0.5+Math.pow(Math.abs(Math.sin(n2[i]*20)),60)*0.25,v=0.95-vein*0.45+(n2[i]-0.5)*0.04;
    C(al,i,240*v,240*v,238*v);hh[i]=0.5;ro[i]=0.14+vein*0.1;}});
  // papel mural (líneas finas + motivo pequeño) — 0,6 m
  ATS.papel=0.64;ATX.papel=mkTS(256,1.5,(S,al,hh,ro)=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),xx=x&63,yy=y&63,str=(xx>29&&xx<34)?0.9:1,
    dx=Math.abs((x&127)-64),dy=Math.abs(((y+((x>>7)&1)*64)&127)-64),mot=(dx+dy<14&&dx+dy>9)?0.9:1,v=0.97*str*mot+(w-0.5)*0.02;C(al,i,240*v,238*v,232*v);hh[i]=(str<1||mot<1)?0.3:0.5+w*0.1;ro[i]=0.85;}});
  // listones de cajón de feria — 0,6 m
  ATS.caj=0.6;ATX.caj=mkTS(256,4,(S,al,hh,ro)=>{const nw=tnoise(S,4,3,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),yy=y&63,gap=yy<5,gr=0.5+0.5*Math.sin(x*0.08+nw[i]*10),v=gap?0.35:0.78+gr*0.12+(w-0.5)*0.06;
    C(al,i,214*v,180*v,130*v);hh[i]=gap?0:0.7+gr*0.1;ro[i]=0.85;}});
  // ---- texturas pintadas (UV explícito, sin repetición) ----
  const paint=(w,h,fn)=>{const c=mkCanvas(w,h),g=c.getContext("2d",{willReadFrequently:true});fn(g,w,h);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=ANISO;return {map:t};};
  const grain=(g,w,h,a)=>{const d=g.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const n=(R()-0.5)*a;p[i]+=n;p[i+1]+=n;p[i+2]+=n;}g.putImageData(d,0,0);};
  // lomos de libros: 8 variantes en u
  ATX.lomo=paint(512,256,(g,W,H)=>{for(let k=0;k<8;k++){const x=k*64;g.fillStyle="#e8e4dc";g.fillRect(x,0,64,H);const s=k%4;
    g.fillStyle=s===0?"#c8a040":s===1?"#2a2420":s===2?"#f4f0e8":"#8a2a2a";const bh=[14,8,22,10][s];g.fillRect(x,18,64,bh);g.fillRect(x,H-18-bh,64,bh);
    if(k&1){g.fillRect(x,40+bh,64,3);g.fillRect(x,H-44-bh,64,3);}g.fillStyle=s===1?"#f0e6c8":"#3a3430";for(let j=0;j<3+(k%3);j++)g.fillRect(x+22+(j%2)*6,70+j*22,12+((k*7+j*3)%9),5);
    g.fillStyle="rgba(0,0,0,.18)";g.fillRect(x,0,5,H);g.fillRect(x+59,0,5,H);}grain(g,W,H,16);});
  // cuadros: 8 obras en 4×2
  ATX.arte=paint(1024,512,(g,W,H)=>{const cw=256,ch=256,cell=(k,f)=>{g.save();g.translate((k%4)*cw,(k>>2)*ch);g.beginPath();g.rect(0,0,cw,ch);g.clip();f();g.restore();};
    const grd=(y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q;};
    cell(0,()=>{g.fillStyle=grd(0,170,"#2a1a4a","#f09048");g.fillRect(0,0,cw,ch);g.fillStyle="#3a2a3a";g.beginPath();g.moveTo(0,190);for(let x=0;x<=cw;x+=16)g.lineTo(x,120+Math.sin(x*0.05)*30+Math.sin(x*0.13)*14);g.lineTo(cw,ch);g.lineTo(0,ch);g.fill();
      g.fillStyle="#f4f0f4";for(const [x,y] of [[60,104],[150,96],[210,118]]){g.beginPath();g.moveTo(x-22,y+18);g.lineTo(x,y-4);g.lineTo(x+22,y+18);g.fill();}g.fillStyle="#1e2a1a";g.fillRect(0,214,cw,42);});
    cell(1,()=>{g.fillStyle=grd(0,140,"#86b8d8","#e8d8c0");g.fillRect(0,0,cw,140);g.fillStyle=grd(140,ch,"#2a6a8a","#123a52");g.fillRect(0,140,cw,116);g.fillStyle="#fff4d0";g.beginPath();g.arc(180,110,22,0,7);g.fill();
      g.strokeStyle="rgba(255,255,255,.5)";g.lineWidth=2;for(let i=0;i<14;i++){const y=150+i*7;g.beginPath();g.moveTo(10+i*13%60,y);g.lineTo(60+i*17%120,y);g.stroke();}});
    cell(2,()=>{g.fillStyle="#efe8da";g.fillRect(0,0,cw,ch);const C=["#c8302a","#1a3a8a","#e8b820","#1a1a1a"];g.fillStyle=C[0];g.fillRect(20,20,120,110);g.fillStyle=C[1];g.fillRect(150,140,86,96);g.fillStyle=C[2];g.fillRect(20,170,70,66);
      g.fillStyle=C[3];for(const [x,y,w,h] of [[140,0,8,ch],[0,130,cw,8],[90,130,8,126],[148,60,108,6]])g.fillRect(x,y,w,h);});
    cell(3,()=>{g.fillStyle="#2a3038";g.fillRect(0,0,cw,ch);g.fillStyle="#6a4a2a";g.beginPath();g.moveTo(100,250);g.lineTo(156,250);g.lineTo(168,180);g.lineTo(88,180);g.fill();g.strokeStyle="#3a6a2a";g.lineWidth=3;
      for(let i=0;i<9;i++){g.beginPath();g.moveTo(128,182);g.quadraticCurveTo(128+(i-4)*12,120,128+(i-4)*22,70+Math.abs(i-4)*8);g.stroke();}
      for(let i=0;i<9;i++){g.fillStyle=["#d83a4a","#f0c040","#f4f0e8","#e86a2a"][i%4];const x=128+(i-4)*22,y=70+Math.abs(i-4)*8;for(let p=0;p<6;p++){g.beginPath();g.arc(x+Math.cos(p)*7,y+Math.sin(p)*7,6,0,7);g.fill();}g.fillStyle="#3a2a10";g.beginPath();g.arc(x,y,4,0,7);g.fill();}});
    cell(4,()=>{g.fillStyle=grd(0,ch,"#a8c8b8","#4a6a4a");g.fillRect(0,0,cw,ch);for(let i=0;i<22;i++){const x=(i*47)%cw,s=40+(i*13)%50,y=ch-20-(i%3)*18;g.fillStyle=["#1e3a24","#2a4a2a","#355a30"][i%3];g.beginPath();g.moveTo(x-s/3,y);g.lineTo(x,y-s*1.6);g.lineTo(x+s/3,y);g.fill();}});
    cell(5,()=>{g.fillStyle=grd(0,ch,"#0a0a24","#3a1a4a");g.fillRect(0,0,cw,ch);for(let i=0;i<12;i++){const x=i*22,h=60+((i*53)%120);g.fillStyle="#141428";g.fillRect(x,ch-h,20,h);
      for(let yy=ch-h+6;yy<ch-6;yy+=9)for(let xx=x+3;xx<x+18;xx+=6)if(((xx*7+yy*3)%5)<2){g.fillStyle=["#ffd27a","#7ae8ff","#ff7ad8"][(xx+yy)%3];g.fillRect(xx,yy,3,4);}}});
    cell(6,()=>{g.fillStyle="#e8dcc4";g.fillRect(0,0,cw,ch);g.lineCap="round";for(let i=0;i<18;i++){g.strokeStyle=["#1a4a6a","#c84a2a","#e8a030","#2a2a2a","#6a8a5a"][i%5];g.lineWidth=4+(i%4)*5;g.globalAlpha=0.8;g.beginPath();
      g.moveTo((i*61)%cw,(i*37)%ch);g.bezierCurveTo((i*91)%cw,(i*17)%ch,(i*29)%cw,(i*73)%ch,(i*113)%cw,(i*53)%ch);g.stroke();}g.globalAlpha=1;});
    cell(7,()=>{g.fillStyle="#d8c8a8";g.fillRect(0,0,cw,ch);for(let r=0;r<6;r++)for(let c=0;c<6;c++){const x=c*44+22,y=r*44+22,col=["#8a1a1a","#1a1a1a","#e8e0d0"][(r+c)%3];g.fillStyle=col;g.beginPath();g.moveTo(x,y-18);g.lineTo(x+18,y);g.lineTo(x,y+18);g.lineTo(x-18,y);g.fill();
      g.fillStyle="#d8c8a8";g.beginPath();g.moveTo(x,y-7);g.lineTo(x+7,y);g.lineTo(x,y+7);g.lineTo(x-7,y);g.fill();}});
    g.strokeStyle="rgba(0,0,0,.25)";for(let i=0;i<1400;i++){g.lineWidth=0.5;g.beginPath();const x=R()*W,y=R()*H;g.moveTo(x,y);g.lineTo(x+R()*3,y+R()*3);g.stroke();}grain(g,W,H,14);});
  // alfombras: 4 diseños en 2×2 (borde, flecos, medallón)
  ATX.alfombra=paint(512,512,(g,W,H)=>{const P=[["#7a2a2a","#e8d8b8","#2a3a5a","#c89a4a"],["#2a3a4a","#d8d0c0","#8a5a3a","#5a7a8a"],["#c8c0b0","#4a4a4a","#8a8a80","#e8e4dc"],["#6a3a2a","#e0d4b8","#2a3a4a","#c8a860"]];
    for(let k=0;k<4;k++){const x0=(k&1)*256,y0=(k>>1)*256,p=P[k];g.save();g.translate(x0,y0);g.fillStyle=p[0];g.fillRect(0,0,256,256);g.fillStyle=p[1];g.fillRect(14,14,228,228);g.fillStyle=p[0];g.fillRect(22,22,212,212);
      if(k===2){for(let i=0;i<256;i+=16){g.fillStyle=(i/16)%2?p[1]:p[2];g.fillRect(28,28+i*0.78,200,6);}}
      else{g.fillStyle=p[2];g.beginPath();g.moveTo(128,40);g.lineTo(220,128);g.lineTo(128,216);g.lineTo(36,128);g.fill();g.fillStyle=p[3];g.beginPath();g.moveTo(128,76);g.lineTo(180,128);g.lineTo(128,180);g.lineTo(76,128);g.fill();
        g.fillStyle=p[1];for(const [a,b] of [[50,50],[206,50],[50,206],[206,206]]){g.beginPath();g.arc(a,b,10,0,7);g.fill();}g.fillStyle=p[0];g.beginPath();g.arc(128,128,14,0,7);g.fill();}
      g.fillStyle=p[1];for(let i=2;i<256;i+=4){g.fillRect(i,0,2,6);g.fillRect(i,250,2,6);}g.restore();}grain(g,W,H,22);});
  // envases de supermercado: 8 diseños en 4×2
  ATX.caja=paint(512,256,(g,W,H)=>{const C=[["#d8302a","#f4e8c8"],["#1a5ab8","#f0f0f0"],["#f0c020","#2a2a2a"],["#2a8a4a","#f8f0d8"],["#f4f4f0","#1a6ac8"],["#6a2a8a","#f0d040"],["#e86a1a","#ffffff"],["#3a2a1a","#e8c890"]];
    for(let k=0;k<8;k++){const x=(k%4)*128,y=(k>>2)*128,c=C[k];g.fillStyle=c[0];g.fillRect(x,y,128,128);g.fillStyle=c[1];g.fillRect(x+10,y+30,108,40);g.fillStyle=c[0];g.fillRect(x+18,y+40,60,8);g.fillRect(x+18,y+54,80,6);
      g.fillStyle=c[1];g.beginPath();g.arc(x+64,y+96,16,0,7);g.fill();g.fillRect(x+8,y+8,30,8);}grain(g,W,H,10);});
  // hojas (con transparencia)
  ATX.hoja=paint(256,256,(g,W,H)=>{g.clearRect(0,0,W,H);for(let k=0;k<4;k++){const x0=(k&1)*128,y0=(k>>1)*128;g.save();g.translate(x0+64,y0+124);
      for(let l=0;l<(k<2?7:5);l++){const a=-1.3+l*(2.6/((k<2?7:5)-1)),L=k<2?70+((l*13)%20):95;g.save();g.rotate(a*0.6);g.fillStyle=["#2e5a26","#3a6a2c","#24502a","#4a7a34"][(k+l)%4];
        g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(k<2?18:30,-L*0.5,0,-L);g.quadraticCurveTo(k<2?-18:-30,-L*0.5,0,0);g.fill();g.strokeStyle="rgba(200,230,160,.45)";g.lineWidth=1.2;g.beginPath();g.moveTo(0,0);g.lineTo(0,-L*0.95);g.stroke();g.restore();}g.restore();}});
})();
Object.assign(ANS,{fab:0.55,lino:0.15,cuero:0.6,wood:0.12,marmol:0.08,papel:0.25,caj:0.7});
Object.assign(AROUGH,{lac:0.32,plas:0.45,goma:0.9,cromo:0.16,espejo:0.04,porc:0.1,lomo:0.8,arte:0.85,alfombra:0.98,caja:0.6,hoja:0.65});
/* ---- malla suave en el sistema del mueble ---- */
let FB=null;
function fbase(){const a=pmap(0,0),bx=pmap(1,0),bz=pmap(0,1),o=WP(a[0],PY,a[1]),X=WP(bx[0],PY,bx[1]),Z=WP(bz[0],PY,bz[1]);FB={o,ex:[X[0]-o[0],X[2]-o[2]],ez:[Z[0]-o[0],Z[2]-o[2]]};}
function xfm(o){o=o||{};const t=o.t||[0,0,0],sc=o.s||[1,1,1],ry=o.ry||0,rx=o.rx||0,rz=o.rz||0,cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
  const rot=(x,y,z)=>{const x1=x*cz-y*sz,y1=x*sz+y*cz,y2=y1*cx-z*sx,z2=y1*sx+z*cx;return [x1*cy+z2*sy,y2,-x1*sy+z2*cy];};
  return {P:v=>{const r=rot(v[0]*sc[0],v[1]*sc[1],v[2]*sc[2]);return [r[0]+t[0],r[1]+t[1],r[2]+t[2]];},N:v=>rot(v[0]/sc[0],v[1]/sc[1],v[2]/sc[2])};}
function ftint(col,y,lamp){let f=1;if(!lamp){if(AGR)f*=1-0.3*Math.exp(-Math.max(0,y-AY0)*1.6);if(AIN){const t=Math.max(0,Math.min(1,(y-AIN[0])/(AIN[1]-AIN[0])));f*=AIN[2]+(AIN[3]-AIN[2])*t;}}const m=lamp?[1,1,1]:ACM;return [col[0]*f*m[0],col[1]*f*m[1],col[2]*f*m[2]];}
// V,N en coordenadas locales de la pieza; UV opcional (si falta: proyección por eje dominante en el sistema del mueble)
function aemit(k,V,N,UV,idx,col,o,cols){fbase();const X=xfm(o),B=abat(k,false),i0=B.nv,ts=ATS[k]||1,lamp=k==="lamp",F=FB,W=[],WN=[];
  for(let j=0;j<V.length;j++){const p=X.P(V[j]),nn=X.N(N[j]),nl=Math.hypot(nn[0],nn[1],nn[2])||1,n=[nn[0]/nl,nn[1]/nl,nn[2]/nl];
    const w=[F.o[0]+F.ex[0]*p[0]+F.ez[0]*p[2],F.o[1]+p[1],F.o[2]+F.ex[1]*p[0]+F.ez[1]*p[2]],wn=[F.ex[0]*n[0]+F.ez[0]*n[2],n[1],F.ex[1]*n[0]+F.ez[1]*n[2]];W.push(w);WN.push(wn);
    B.p.p3(w[0],w[1],w[2]);B.n.p3(wn[0],wn[1],wn[2]);
    if(UV)B.uv.p2(UV[j][0],UV[j][1]);else{const ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);if(ay>=ax&&ay>=az)B.uv.p2(p[0]/ts,p[2]/ts);else if(ax>=az)B.uv.p2(p[2]/ts,p[1]/ts);else B.uv.p2(p[0]/ts,p[1]/ts);}
    const c=ftint(cols?cols[j]:col,w[1],lamp);B.c.p3(c[0],c[1],c[2]);B.ce.p1(ACELL);}
  // el material es de doble cara: el giro de cada triángulo debe coincidir con su normal o three la invierte
  for(let t=0;t<idx.length;t+=3){const a=idx[t],b=idx[t+1],c=idx[t+2],A=W[a],P=W[b],Q=W[c],ux=P[0]-A[0],uy=P[1]-A[1],uz=P[2]-A[2],vx=Q[0]-A[0],vy=Q[1]-A[1],vz=Q[2]-A[2];
    const gx=uy*vz-uz*vy,gy=uz*vx-ux*vz,gz=ux*vy-uy*vx,na=WN[a],nb=WN[b],nc=WN[c],d=gx*(na[0]+nb[0]+nc[0])+gy*(na[1]+nb[1]+nc[1])+gz*(na[2]+nb[2]+nc[2]);
    if(d<0)B.i.p3(i0+a,i0+c,i0+b);else B.i.p3(i0+a,i0+b,i0+c);}B.nv+=V.length;}
const gridIdx=(nu,nv)=>{const I=[];for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const a=j*nu+i;I.push(a,a+1,a+nu+1,a,a+nu+1,a+nu);}return I;};
// caja redondeada (radio r, n segmentos por cuarto de vuelta) con tapas
function RB(k,x0,y0,z0,x1,y1,z1,r,col,o){o=o||{};const hx=Math.abs(x1-x0)/2,hy=Math.abs(y1-y0)/2,hz=Math.abs(z1-z0)/2,n=o.n||(r<0.015?1:2);r=Math.max(0.001,Math.min(r,hx,hy,hz));const ax=hx-r,ay=hy-r,az=hz-r,V=[],N=[];
  const nu=4*(n+1)+1,nv=2*(n+1);
  for(let j=0;j<nv;j++){const h=j<=n?0:1,b=-Math.PI/2+(h+(j-h*(n+1))/n)*Math.PI/2,sy=h?1:-1;
    for(let c=0;c<nu;c++){const cc=c%(4*(n+1)),q=(cc/(n+1))|0,i=cc%(n+1),a=(q+i/n)*Math.PI/2,sx=(q===0||q===3)?1:-1,sz=q<2?1:-1;
      const nx=Math.cos(b)*Math.cos(a),ny=Math.sin(b),nz=Math.cos(b)*Math.sin(a);V.push([sx*ax+r*nx,sy*ay+r*ny,sz*az+r*nz]);N.push([nx,ny,nz]);}}
  const I=gridIdx(nu,nv),base=V.length;
  // tapas planas (arriba y abajo)
  for(const sy of (o.nb?[1]:[-1,1])){const k0=V.length;for(const [sx,sz] of [[1,1],[-1,1],[-1,-1],[1,-1]]){V.push([sx*ax,sy*hy,sz*az]);N.push([0,sy,0]);}I.push(k0,k0+1,k0+2,k0,k0+2,k0+3);}
  const cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;aemit(k,V,N,o.uv||null,I,col,{t:[cx,cy,cz],ry:o.ry,rx:o.rx,rz:o.rz,s:o.s});}
// torneado: perfil [[r,y],...] (repetir un punto = arista viva); sc escala x/z (óvalos)
function LT(k,x,y,z,prof,col,o){o=o||{};const seg=o.seg||14,V=[],N=[],UV=[],np=prof.length,ts=ATS[k]||1;let acc=0;const len=[0];for(let i=1;i<np;i++){acc+=Math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1]);len.push(acc);}
  const tg=i=>{const p=prof[i],a=prof[Math.max(0,i-1)],b=prof[Math.min(np-1,i+1)];let d0=[p[0]-a[0],p[1]-a[1]],d1=[b[0]-p[0],b[1]-p[1]];if(i>0&&Math.hypot(d0[0],d0[1])<1e-6)return d1;if(i<np-1&&Math.hypot(d1[0],d1[1])<1e-6)return d0;return [b[0]-a[0],b[1]-a[1]];};
  const maxr=Math.max(...prof.map(p=>p[0]))||0.1;
  for(let i=0;i<np;i++){const t=tg(i),tl=Math.hypot(t[0],t[1])||1,nr=t[1]/tl,ny=-t[0]/tl;
    for(let s=0;s<=seg;s++){const a=s/seg*Math.PI*2+(o.a0||0),c=Math.cos(a),sn=Math.sin(a);V.push([prof[i][0]*c,prof[i][1],prof[i][0]*sn]);N.push([nr*c,ny,nr*sn]);UV.push([s/seg*maxr*6.283/ts,len[i]/ts]);}}
  aemit(k,V,N,o.flatUV?null:UV,gridIdx(seg+1,np),col,{t:[x,y,z],s:o.s||[1,1,1],ry:o.ry,rx:o.rx,rz:o.rz});}
// tubo por una polilínea (patas curvas, grifería, barandas)
function TB(k,pts,rad,col,o){o=o||{};const seg=o.seg||8,V=[],N=[],np=pts.length;let pn=null;
  for(let i=0;i<np;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(np-1,i+1)];let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const dl=Math.hypot(...d)||1;d=d.map(v=>v/dl);
    if(!pn){pn=Math.abs(d[1])<0.9?[0,1,0]:[1,0,0];}let dp=pn[0]*d[0]+pn[1]*d[1]+pn[2]*d[2];let u=[pn[0]-d[0]*dp,pn[1]-d[1]*dp,pn[2]-d[2]*dp];const ul=Math.hypot(...u)||1;u=u.map(v=>v/ul);pn=u;
    const w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],rr=Array.isArray(rad)?rad[i]:rad;
    for(let s=0;s<=seg;s++){const an=s/seg*Math.PI*2,c=Math.cos(an),sn=Math.sin(an),nn=[u[0]*c+w[0]*sn,u[1]*c+w[1]*sn,u[2]*c+w[2]*sn];V.push([pts[i][0]+nn[0]*rr,pts[i][1]+nn[1]*rr,pts[i][2]+nn[2]*rr]);N.push(nn);}}
  aemit(k,V,N,null,gridIdx(seg+1,np),col,o);}
// lámina deformable f(u,v)->[x,y,z] (cortinas, toallas, toldos); normales por diferencias
function SH(k,nu,nv,f,col,o){o=o||{};const V=[],N=[],UV=[],e=1e-3;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=i/(nu-1),v=j/(nv-1),p=f(u,v),pu=f(Math.min(1,u+e),v),pv=f(u,Math.min(1,v+e)),qu=f(Math.max(0,u-e),v),qv=f(u,Math.max(0,v-e));
    const du=[pu[0]-qu[0],pu[1]-qu[1],pu[2]-qu[2]],dv=[pv[0]-qv[0],pv[1]-qv[1],pv[2]-qv[2]];let n=[du[1]*dv[2]-du[2]*dv[1],du[2]*dv[0]-du[0]*dv[2],du[0]*dv[1]-du[1]*dv[0]];if(o.flip)n=n.map(x=>-x);V.push(p);N.push(n);UV.push(o.uv?o.uv(u,v):[p[0]/(ATS[k]||1),p[1]/(ATS[k]||1)]);}
  aemit(k,V,N,UV,gridIdx(nu,nv),col,o.xf,o.cols?o.cols(V):null);}
// caja con cara frontal (+z) texturizada por UV explícito
function TBX(k,kf,x0,y0,z0,x1,y1,z1,col,uv,colF,o){const V=[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],UV=[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]];
  aemit(kf,V,[[0,0,1],[0,0,1],[0,0,1],[0,0,1]],UV,[0,1,2,0,2,3],colF||col,o);
  const F=[[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]]];
  for(const f of F)aemit(k,f.slice(0,4),[f[4],f[4],f[4],f[4]],null,[0,1,2,0,2,3],col,o);}
// atajos
const CY=(k,x,y,z,r,h,col,seg)=>LT(k,x,y,z,[[0,0],[r,0],[r,0],[r,h],[r,h],[0,h]],col,{seg:seg||12});
const SPH=(k,x,y,z,r,col,n)=>RB(k,x-r,y-r,z-r,x+r,y+r,z+r,r,col,{n:n||2});
const LEG=(k,x,z,h,r0,r1,col)=>LT(k,x,0,z,[[0,0],[r1,0],[r1,0],[r0,h],[r0,h],[0,h]],col,{seg:8});

/* ---- interiores ---- */
const APAL={ext:[0xeadfc8,0xdccaa6,0xc9d6c2,0xe6cdb8,0xd2dade,0xeee0b0,0xcdb9a6,0xe8e4dc,0xbccdb2,0xdcbca2,0xc4d0d8,0xe8c8a8],
  pint:[0xf2eee6,0xe9e2d2,0xdfe5e0,0xe8dccb,0xd9e0e8,0xf0e2d4,0xe4e9da,0xf4f0e8],
  fab:[0x5a6470,0x7a5a48,0x4a5a4a,0x8a7a68,0x3a4458,0x6a3a3a,0xa89a80,0x405060,0x705868],
  wood:[0xc8a27a,0xa87a52,0x7a5236,0xdcc4a0,0x5a3a26]};
const RFL={liv:"parq",bed:"parq",kit:"cer",bat:"cer",hall:"cer",esc:"cer",ofi:"cer",aula:"cer",hosp:"cer",shop:"cer",lobby:"cer",merc:"conc",teatro:"parq",nave:"conc",res:"parq"};
function inr(b,r){const t=b.tk,e=0.05;return {u0:r.u0<0.01?t:r.u0+e,u1:r.u1>b.W-0.01?b.W-t:r.u1-e,v0:r.v0<0.01?t:r.v0+e,v1:r.v1>b.D-0.01?b.D-t:r.v1-e};}
// tramos de muro de un borde del recinto (0=v0,1=v1,2=u0,3=u1) y sus vanos
function edgeSegs(b,li,r,I,e){const lv=b.lv[li],ext=e===0?r.v0<0.01:e===1?r.v1>b.D-0.01:e===2?r.u0<0.01:r.u1>b.W-0.01,A0=e<2?I.u0:I.v0,A1=e<2?I.u1:I.v1;
  if(ext){const s="fblr"[e];return {segs:[[A0,A1]],H:b.op.filter(o=>o.s===s&&o.Y1>lv.y&&o.Y0<lv.y+lv.fh).map(o=>({a0:o.a0,a1:o.a1,y0:o.Y0,y1:o.Y1,o})),ext:s};}
  const at=[r.v0,r.v1,r.u0,r.u1][e],ori=e<2?"u":"v",segs=[],H=[];
  for(const p of lv.parts){if(p.o!==ori||Math.abs(p.at-at)>0.06)continue;const s0=Math.max(A0,p.a0),s1=Math.min(A1,p.a1);if(s1-s0>0.02)segs.push([s0,s1]);
    for(const d of p.doors||[])H.push({a0:d.c-d.w/2,a1:d.c+d.w/2,y0:lv.y,y1:lv.y+(d.h||2.05)});}
  return {segs,H,ext:null};}
// molduras: tira entre (ya, offset da) y (yb, offset db) a lo largo de un borde del recinto, respetando vanos
function trimP(e,c,a,y,d){return e===0?[a,y,c+d]:e===1?[a,y,c-d]:e===2?[c+d,y,a]:[c-d,y,a];}
function trimRun(e,c,a0,a1,ya,yb,da,db,H,k,col,cap){for(const q of rectMinus(a0,a1,ya,yb,H)){const t0=(q[2]-ya)/(yb-ya),t1=(q[3]-ya)/(yb-ya),d0=da+(db-da)*t0,d1=da+(db-da)*t1;
  lq(k,trimP(e,c,q[0],q[2],d0),trimP(e,c,q[1],q[2],d0),trimP(e,c,q[1],q[3],d1),trimP(e,c,q[0],q[3],d1),col);
  if(cap){if(q[3]>yb-1e-4)lq(k,trimP(e,c,q[0],q[3],0),trimP(e,c,q[1],q[3],0),trimP(e,c,q[1],q[3],d1),trimP(e,c,q[0],q[3],d1),col);
    for(const a of [q[0],q[1]])lq(k,trimP(e,c,a,q[2],0),trimP(e,c,a,q[2],d0),trimP(e,c,a,q[3],d1),trimP(e,c,a,q[3],0),col);}}}
function roomWalls(b,li,r,I,pc){const lv=b.lv[li],top=li===b.lv.length-1,y0=lv.y,y1=lv.y+((r.t==="esc"&&!top)?lv.fh:lv.ch),hs=Math.abs((r.u0*7.3+r.v0*13.1+li*5)|0);
  const acc=(r.t==="liv"||r.t==="bed"||r.t==="res")&&hs%3!==0?hs%4:-1,PC=C3([0xd8c8a8,0x9aa8a0,0xc8b4a8,0x8a9aa8,0xe0d4bc,0xa89888][hs%6]),BB=C3(0xeeebe4);
  const dry=r.t!=="bat"&&r.t!=="kit"&&r.t!=="esc",crown=dry&&(r.t==="liv"||r.t==="bed"||r.t==="res"||r.t==="ofi"||r.t==="lobby")&&lv.ch<3.6;
  for(let e=0;e<4;e++){const g=edgeSegs(b,li,r,I,e),c=[I.v0,I.v1,I.u0,I.u1][e],ori=["+v","-v","+u","-u"][e];
    const BL=r.t==="bat"?[[0,1.8,"azu",C3(0xf2f4f4)],[1.8,9,"pint",pc]]:r.t==="kit"?[[0,0.88,"pint",pc],[0.88,1.5,"azu",C3(0xeef0ec)],[1.5,9,"pint",pc]]:e===acc?[[0,9,"papel",PC]]:[[0,9,"pint",pc]];
    for(const [a0,a1] of g.segs){for(const [b0,b1,k,col] of BL){const ya=y0+b0,yb=Math.min(y1,y0+b1);if(yb>ya)wallF(k,ori,c,a0,a1,ya,yb,g.H,col);}
      if(dry)trimRun(e,c,a0,a1,y0,y0+0.09,0.014,0.014,g.H.filter(h=>h.y0<y0+0.1),"lac",BB,true);
      if(crown)trimRun(e,c,a0,a1,y1-0.07,y1,0,0.06,g.H.filter(h=>h.y1>y1-0.08),"pint",C3(0xf6f4ee),false);}}}
// alféizares, cortinas y enchufes (en el sistema del muro: x a lo largo, z hacia el recinto)
function roomDress(b,li,r,I,R){const lv=b.lv[li],cur=r.t==="liv"||r.t==="bed"||r.t==="res",plug=["liv","bed","res","kit","ofi","aula"].includes(r.t);PY=lv.y;
  for(let e=0;e<4;e++){const g=edgeSegs(b,li,r,I,e),L0=e<2?I.u0:I.v0,L1=e<2?I.u1:I.v1,rel=(a0,a1)=>e===0?a0-I.u0:e===1?I.u1-a1:e===2?I.v1-a1:a0-I.v0;
    if(g.ext)for(const h of g.H){if(h.o.t!=="w"||h.o.l!==li)continue;const a0=Math.max(h.a0,L0),a1=Math.min(h.a1,L1),w=a1-a0;if(w<0.3)continue;
      const ys=h.y0-lv.y,yt=h.y1-lv.y;PF=wallPF(I,e,rel(a0,a1));
      if(ys>0.3)RB(r.t==="bat"||r.t==="kit"||r.t==="hosp"?"porc":"marmol",-0.05,ys-0.03,-0.03,w+0.05,ys,0.045,0.006,r.t==="bat"||r.t==="kit"?C3(0xf2f2f0):C3(0xe8e4dc),{n:1});
      if(cur)fCurtains(w,ys,yt,lv.ch,R);}
    if(plug)for(const [a0,a1] of g.segs){if(a1-a0<1.4)continue;const a=a0+0.35;if(g.H.some(h=>h.a1>a-0.05&&h.a0<a+0.15&&h.y0<lv.y+0.5))continue;PF=wallPF(I,e,rel(a,a+0.085));fSocket(0.3,false);}}}
function railSeg(r){const C=C3(r.c||0x2a2c30),P=[r.u,r.ya+0.9,r.va],Q=[r.u,r.yb+0.9,r.vb];
  aseg("met",P,Q,0.045,C);aseg("met",[r.u,r.ya,r.va],P,0.04,C);aseg("met",[r.u,r.yb,r.vb],Q,0.04,C);
  lq("reja",[r.u,r.ya+0.05,r.va],[r.u,r.yb+0.05,r.vb],[r.u,r.yb+0.86,r.vb],[r.u,r.ya+0.86,r.va],C);}
function flight(b,f){const col=C3(f.col||0xb4b0a8),TC=C3(0x8a6444);
  for(let k=0;k<f.n-1;k++){const top=f.y+(k+1)*f.rise,va=f.v0+f.dir*k*f.run,vb=va+f.dir*f.run,v0=Math.min(va,vb),v1=Math.max(va,vb),yb=f.thin?Math.max(f.y,top-0.2):f.y;
    alb(f.mat,f.u0,yb,v0,f.u1,top-(f.cap?0.03:0),v1,col);if(f.cap)alb("wood",f.u0,top-0.03,v0-(f.dir<0?0.025:0),f.u1,top,v1+(f.dir>0?0.025:0),TC);acol(f.u0,yb,v0,f.u1,top,v1);}
  if(f.thin){const vE=f.v0+f.dir*(f.n-1)*f.run;lq(f.mat,[f.u0,f.y+f.rise-0.2,f.v0],[f.u1,f.y+f.rise-0.2,f.v0],[f.u1,f.y+(f.n-1)*f.rise-0.2,vE],[f.u0,f.y+(f.n-1)*f.rise-0.2,vE],cmul(col,0.9));}}
function plate(p){alb("conc",p.u0,p.y-0.2,p.v0,p.u1,p.y,p.v1,C3(p.col||0xb0aca4));acol(p.u0,p.y-0.2,p.v0,p.u1,p.y,p.v1);}
function partitions(b,li,R){const lv=b.lv[li],y0=lv.y,y1=lv.y+lv.ch,h=0.05,TR=C3(0xf0ece4);ACM=[0.85,0.85,0.85];AIN=null;
  for(const p of lv.parts){const LL=p.o==="u"?b.W:b.D,a0=p.a0<0.01?b.tk:p.a0,a1=p.a1>LL-0.01?LL-b.tk:p.a1,PP=(a,y,x)=>p.o==="u"?[a,y,p.at+x]:[p.at+x,y,a];
    const PB=(c0,c1,ya,yb)=>{if(c1-c0<0.01||yb-ya<0.01)return;if(p.o==="u")acol(c0,ya,p.at-h,c1,yb,p.at+h);else acol(p.at-h,ya,c0,p.at+h,yb,c1);};
    const BX=(k,c0,c1,ya,yb,x0,x1,col)=>{const A=PP(c0,ya,x0),B=PP(c1,yb,x1);alb(k,Math.min(A[0],B[0]),ya,Math.min(A[2],B[2]),Math.max(A[0],B[0]),yb,Math.max(A[2],B[2]),col);};
    const D=(p.doors||[]).slice().sort((x,y)=>x.c-y.c);let cur=a0;
    for(const d of D){const d0=d.c-d.w/2,d1=d.c+d.w/2,dh=y0+(d.h||2.05);PB(cur,d0,y0,y1);PB(d0,d1,dh,y1);cur=d1;
      for(const a of [d0,d1])lq("pint",PP(a,y0,-h),PP(a,y0,h),PP(a,dh,h),PP(a,dh,-h),TR);lq("pint",PP(d0,dh,-h),PP(d1,dh,-h),PP(d1,dh,h),PP(d0,dh,h),TR);
      for(const sg of [-1,1]){const x0=sg*h,x1=sg*(h+0.016);BX("wood",d0-0.07,d0,y0,dh+0.07,x0,x1,TR);BX("wood",d1,d1+0.07,y0,dh+0.07,x0,x1,TR);BX("wood",d0-0.07,d1+0.07,dh,dh+0.07,x0,x1,TR);}
      if(!d.arch){const lw=d.w-0.06,ang=(d.ent?1.2:1.45)+R()*0.25,H=PP(d0+0.03,0,h+0.03),E=PP(d0+0.03+Math.cos(ang)*lw,0,h+0.03+Math.sin(ang)*lw);
        const an=Math.atan2(E[2]-H[2],E[0]-H[0]),dc=d.ent?C3(0x6a4630):C3(pk2(R,[0xf2eee6,0xe8e2d6,0xd8c0a0]));PF={ou:H[0],ov:H[2],k:-1,a:an};PY=y0;fDoor(lw,dh-y0-0.02,dc,d.ent);}
      if(d1+0.36<a1&&!D.some(q=>q!==d&&q.c-q.w/2<d1+0.4&&q.c+q.w/2>d1))for(const sg of [R()<0.5?-1:1]){const P=PP(d1+0.2,0,sg*h);PF={ou:P[0],ov:P[2],k:-1,a:p.o==="u"?(sg>0?0:Math.PI):(sg>0?-Math.PI/2:Math.PI/2)};PY=y0;fSocket(1.05,true);}}
    PB(cur,a1,y0,y1);
    for(const a of [a0,a1])lq("pint",PP(a,y0,-h),PP(a,y0,h),PP(a,y1,h),PP(a,y1,-h),TR);}
  ACM=[1,1,1];}
function levelSlab(b,li){if(li===0)return;const lv=b.lv[li],pv=b.lv[li-1],H=lv.holes.slice();for(const r of lv.rooms)if(r.nofl)H.push({u0:r.u0,v0:r.v0,u1:r.u1,v1:r.v1});
  for(const q of rectMinus(0,b.W,0,b.D,H.map(h=>({a0:h.u0,a1:h.u1,y0:h.v0,y1:h.v1}))))acol(q[0],lv.y-0.25,q[2],q[1],lv.y,q[3]);
  const ya=pv.y+pv.ch,C=C3(0xeeebe4);ACM=[0.7,0.7,0.72];for(const h of lv.holes){fq("pint","+v",h.v0,h.u0,h.u1,ya,lv.y,C);fq("pint","-v",h.v1,h.u0,h.u1,ya,lv.y,C);fq("pint","+u",h.u0,h.v0,h.v1,ya,lv.y,C);fq("pint","-u",h.u1,h.v0,h.v1,ya,lv.y,C);}ACM=[1,1,1];}
function* detB(b){setFr(b.cx,b.cz,b.W,b.D,b.face,0.15);const R=aRand(b.seed*13+5);ACM=[1,1,1];AIN=null;AGR=0;
  detShell(b,R);yield;if(b.noInt)return;
  for(let li=0;li<b.lv.length;li++){for(const r of b.lv[li].rooms){roomBuild(b,li,r,R);yield;}partitions(b,li,R);levelSlab(b,li);yield;}
  ACM=[0.85,0.85,0.85];for(const f of b.flights)flight(b,f);for(const p of b.plates)plate(p);for(const r of b.rails)railSeg(r);
  if(b.colsG)for(const [u,v] of b.colsG){alb("conc",u-0.22,0.15,v-0.22,u+0.22,b.top-0.3,v+0.22,C3(0xc8c4bc));acol(u-0.22,0.15,v-0.22,u+0.22,b.top-0.3,v+0.22);}
  ACM=[1,1,1];AIN=null;}
function roomBuild(b,li,r,R){const lv=b.lv[li],I=inr(b,r),lit=!!r.lit,top=li===b.lv.length-1,pc=C3(r.pc||0xeeeae2);
  ACM=lit?[1.0,0.93,0.8]:(b.dmg?[0.32,0.33,0.38]:[0.56,0.58,0.66]);AIN=[0.15+lv.y,0.15+lv.y+lv.ch,0.8,1.0];
  const holesBelow=lv.holes,holesAbove=(b.lv[li+1]||{holes:[]}).holes;
  if(!r.nofl)floorF(RFL[r.t]||"cer",I.u0,I.v0,I.u1,I.v1,lv.y,true,holesBelow,r.t==="merc"||r.t==="nave"?C3(0x9a9690):AWHT);
  if(r.t!=="esc"||top)floorF("pint",I.u0,I.v0,I.u1,I.v1,lv.y+lv.ch,false,holesAbove,C3(0xf2f0ea));
  roomWalls(b,li,r,I,pc);
  // iluminación
  const cu=(I.u0+I.u1)/2,cv=(I.v0+I.v1)/2,yc=lv.y+lv.ch;
  if(lv.ch<3){if(r.t!=="esc"){PF={ou:cu,ov:cv,k:0};PY=lv.y;const hh=lv.ch;LT(lit?"lamp":"porc",0,hh-0.1,0,[[0,0],[0.1,0.003],[0.16,0.02],[0.19,0.05],[0.195,0.085],[0.195,0.1],[0,0.1]],lit?C3(0xfff0d0):C3(0xe8e6e0),{seg:22});LT("cromo",0,hh-0.014,0,[[0,0],[0.205,0],[0.205,0.014],[0,0.014]],C3(0xc8c4bc),{seg:22});if(lit)alit(0xffd2a0,cu,yc-0.4,cv,0.42);}}
  else{const sp_=r.big?7.2:3.6,nx=Math.max(1,Math.round((I.u1-I.u0)/sp_)),nz=Math.max(1,Math.round((I.v1-I.v0)/sp_));
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const u=I.u0+(i+0.5)*(I.u1-I.u0)/nx,v=I.v0+(j+0.5)*(I.v1-I.v0)/nz;alb(lit?"lamp":"porc",u-0.6,yc-0.04,v-0.15,u+0.6,yc,v+0.15,lit?C3(0xe8f0ff):C3(0xd0d0d0));alb("met",u-0.63,yc-0.05,v-0.18,u+0.63,yc-0.03,v+0.18,C3(0xc0c0c0),4);}
    if(lit)alit(0xdfe8ff,cu,yc-0.6,cv,r.big?0.9:0.5);}
  roomDress(b,li,r,I,R);
  RMI=rmInfo(b,li,r,I);PY=lv.y;amueblar(b,li,r,I,R,lit);ACM=[1,1,1];AIN=null;}
function curtain(b,o,R){const s=o.s,fc=C3(pk2(R,APAL.fab)),lc=cmul(fc,1.35).map(v=>Math.min(1,v)),d=b.tk+0.05,yt=o.Y1+0.16,yb=Math.max(o.Y0-0.12,b.lv[o.l].y+0.02);
  sbx("met",b,s,o.a0-0.2,o.a1+0.2,yt,yt+0.025,d+0.03,d+0.055,C3(0x6a6a6a));
  const open=0.25+R()*0.2;for(const [p0,p1] of [[o.a0-0.18,o.a0-0.18+open+0.18],[o.a1+0.18-open-0.18,o.a1+0.18]]){const n=5,w=(p1-p0)/n;for(let i=0;i<n;i++)sbx("fab",b,s,p0+i*w,p0+(i+1)*w,yb,yt,d+(i%2?0.015:0.04),d+(i%2?0.035:0.06),i%2?lc:fc);}}
/* ---- muebles: cada pieza en su propio sistema (x a lo ancho, z hacia el recinto, y arriba) ---- */
let RMI=null,PF={ou:0,ov:0,k:0},PY=0;
function pmap(x,z){const f=PF;if(f.a!=null){const c=Math.cos(f.a),s=Math.sin(f.a);return [f.ou+c*x-s*z,f.ov+s*x+c*z];}return f.k===0?[f.ou+x,f.ov+z]:f.k===1?[f.ou-z,f.ov+x]:f.k===2?[f.ou-x,f.ov-z]:[f.ou+z,f.ov-x];}
function pb(k,x0,y0,z0,x1,y1,z1,col,skip){const a=pmap(x0,z0),c=pmap(x1,z1);alb(k,Math.min(a[0],c[0]),PY+y0,Math.min(a[1],c[1]),Math.max(a[0],c[0]),PY+y1,Math.max(a[1],c[1]),col,skip);}
function pcol(x0,z0,x1,z1,h){const a=pmap(x0,z0),c=pmap(x1,z1);acol(Math.min(a[0],c[0]),PY,Math.min(a[1],c[1]),Math.max(a[0],c[0]),PY+h,Math.max(a[1],c[1]));}
function wallPF(I,s,at){return s===0?{ou:I.u0+at,ov:I.v0,k:0}:s===1?{ou:I.u1-at,ov:I.v1,k:2}:s===2?{ou:I.u0,ov:I.v1-at,k:3}:{ou:I.u1,ov:I.v0+at,k:1};}
function pfoot(pf,w,d){const o=PF;PF=pf;const a=pmap(0,0),c=pmap(w,d);PF=o;return [Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[0],c[0]),Math.max(a[1],c[1])];}
function rFree(f){const I=RMI.I;if(f[0]<I.u0-0.01||f[2]>I.u1+0.01||f[1]<I.v0-0.01||f[3]>I.v1+0.01)return false;for(const k of RMI.blk)if(f[2]>k[0]+0.01&&f[0]<k[2]-0.01&&f[3]>k[1]+0.01&&f[1]<k[3]-0.01)return false;return true;}
function edgeLen(s){const I=RMI.I;return s<2?I.u1-I.u0:I.v1-I.v0;}
function sidesByLen(R){return [0,1,2,3].map(s=>[s,edgeLen(s)+R()*0.3]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);}
// coloca una pieza contra el muro s; h = altura (evita ventanas si es más alta que el alféizar)
function onWall(s,w,d,h,pref,fn){const L=edgeLen(s);if(w>L+1e-6)return null;const C=[];if(pref==="c")C.push((L-w)/2);else if(pref!=null)C.push(pref);
  for(let t=0;t<=L-w+1e-6;t+=0.1)C.push(t);C.push(L-w);
  for(let at of C){if(at<-1e-6||at>L-w+1e-6)continue;at=Math.max(0,Math.min(L-w,at));const pf=wallPF(RMI.I,s,at),f=pfoot(pf,w,d);if(!rFree(f))continue;
    if(RMI.wins[s].some(q=>q[1]>at&&q[0]<at+w&&h>q[2]-0.03))continue;RMI.blk.push(f);PF=pf;fn(w,d);return {f,s,at};}
  return null;}
function freeAt(u,v,k,w,d,fn){const pf={ou:u,ov:v,k},f=pfoot(pf,w,d);if(!rFree(f))return null;RMI.blk.push(f);PF=pf;fn(w,d);return f;}
function rmInfo(b,li,r,I){const lv=b.lv[li],blk=[],wins=[[],[],[],[]];
  for(let e=0;e<4;e++){const g=edgeSegs(b,li,r,I,e),L0=e<2?I.u0:I.v0,L1=e<2?I.u1:I.v1;
    for(const h of g.H){const a0=Math.max(h.a0,L0),a1=Math.min(h.a1,L1);if(a1<=a0)continue;
      if(h.y0<lv.y+0.35){const m=0.15,dd=1.0;blk.push(e===0?[a0-m,I.v0,a1+m,I.v0+dd]:e===1?[a0-m,I.v1-dd,a1+m,I.v1]:e===2?[I.u0,a0-m,I.u0+dd,a1+m]:[I.u1-dd,a0-m,I.u1,a1+m]);}
      else if(h.y0<lv.y+lv.ch){const rel=e===0?[a0-I.u0,a1-I.u0]:e===1?[I.u1-a1,I.u1-a0]:e===2?[I.v1-a1,I.v1-a0]:[a0-I.v0,a1-I.v0];wins[e].push([rel[0]-0.12,rel[1]+0.12,h.y0-lv.y]);}}}
  for(const f of b.flights){if(f.y>=lv.y-0.01&&f.y<lv.y+lv.fh-0.01){const ve=f.v0+f.dir*(f.n-1)*f.run;blk.push([f.u0-0.15,Math.min(f.v0,ve)-1.0,f.u1+0.15,Math.max(f.v0,ve)+1.0]);}}
  for(const p of b.plates)if(Math.abs(p.y-lv.y)<0.02||p.y>lv.y&&p.y<lv.y+lv.ch)blk.push([p.u0,p.v0,p.u1,p.v1]);
  if(b.colsG)for(const [u,v] of b.colsG)blk.push([u-0.4,v-0.4,u+0.4,v+0.4]);
  return {I,blk,wins,r,lv};}
/* piezas (v2): x a lo ancho, z hacia el recinto (frente en z=d), y arriba */
const FACC=[0xc8643a,0xd8b040,0x3a6a8a,0x8a3a4a,0x5a7a5a,0xe8e0d0,0x2a3a4a,0xb87a5a];
function fPlant(h,R,big,px,py,pz){px=px||0;py=py||0;pz=pz||0;const pot=C3(pk2(R,[0xb8643a,0xe8e4dc,0x3a3a3c,0x8a7a6a,0x5a6a7a])),pr=big?0.2:0.11,ph=big?0.38:0.17;
  CY("dark",px,py+ph*0.86,pz,pr*0.93,0.01,C3(0x3a2a1e),12);
  LT("porc",px,py,pz,[[0,0],[pr*0.75,0],[pr*0.75,0],[pr,ph*0.92],[pr*1.06,ph],[pr*0.96,ph],[pr*0.96,ph*0.9],[0,ph*0.9]],pot,{seg:16});
  const lh=h-ph,n=big?9:5,LC=C3(0xd8e8c8);
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+R()*0.5,t=0.25+R()*0.35,s=(big?0.75:0.38)*(0.75+R()*0.4),q=(R()*4)|0,u0=(q&1)*0.5,v0=(q>>1)*0.5,hgt=lh*(0.65+R()*0.35);
    SH("hoja",2,2,(u,v)=>[(u-0.5)*s,v*hgt,0],LC,{uv:(u,v)=>[u0+u*0.5,1-(v0+0.5)+v*0.5],xf:{t:[px,py+ph*0.88,pz],ry:a,rx:-t}});}}
function fVase(R,x,y,z,s){s=s||1;const c=C3(pk2(R,[0x2a4a6a,0xe8e0d0,0xb8643a,0x3a3a3a,0x6a8a7a]));LT("porc",x,y,z,[[0,0],[0.04*s,0],[0.04*s,0],[0.06*s,0.06*s],[0.035*s,0.16*s],[0.03*s,0.2*s],[0.038*s,0.22*s],[0.028*s,0.22*s],[0.022*s,0.05*s]],c,{seg:14});}
function fBooks(x,y,z,n,R,lie,mw){mw=mw||0.6;let cx=x,cy=y;for(let i=0;i<n;i++){const c=C3(pk2(R,[0x8a2a22,0x2a4a6a,0x3a5a3a,0xc8b890,0x6a4a2a,0x1a1a1a,0xa86a2a,0xe0dcd0,0x4a3a6a])),v=(R()*8)|0;
  if(lie){const t=0.025+R()*0.02,w=0.15+R()*0.05,d=0.2+R()*0.04,o=R()*0.02;RB("lac",x+o,cy,z+o,x+o+w,cy+t,z+o+d,0.003,c,{n:1});RB("lino",x+o+0.004,cy+0.003,z+o+0.006,x+o+w-0.004,cy+t-0.003,z+o+d+0.002,0.001,C3(0xf0ead8),{n:1});cy+=t;}
  else{const t=0.022+R()*0.026,h=0.19+R()*0.09;if(cx+t>x+mw)break;TBX("lac","lomo",cx,y,z,cx+t,y+h,z+0.18+R()*0.04,cmul(c,0.8),[v/8+0.005,0,(v+1)/8-0.005,1],c);cx+=t+0.002;}}return lie?cy:cx;}
function fSofa(w,d,F,R){const L=C3(0x2a1e16),F2=cmul(F,1.06),k=R&&R()<0.25?"cuero":"fab";
  RB(k,0.04,0.14,0.06,w-0.04,0.44,d-0.02,0.05,cmul(F,0.92));RB(k,0,0.14,0,w,0.88,0.24,0.08,F);
  for(const x0 of [0,w-0.2])RB(k,x0,0.14,0.02,x0+0.2,0.64,d,0.08,F);
  const n=w>1.6?3:w>1.1?2:1,sw=(w-0.4)/n;
  for(let i=0;i<n;i++){const a=0.2+i*sw;RB(k,a+0.006,0.42,0.2,a+sw-0.006,0.56,d-0.01,0.06,F2,{n:3});RB(k,a+0.01,0.5,0.18,a+sw-0.01,0.88,0.36,0.07,F2,{n:3,rx:-0.14});}
  if(R){const P=C3(pk2(R,FACC));RB("fab",0.22,0.52,0.3,0.62,0.9,0.44,0.07,P,{n:3,rx:-0.45,ry:0.35});RB("fab",w-0.62,0.52,0.3,w-0.22,0.9,0.44,0.07,P,{n:3,rx:-0.45,ry:-0.35});}
  for(const x of [0.08,w-0.08])for(const z of [0.08,d-0.08])LT("wood",x,0,z,[[0,0],[0.018,0],[0.018,0],[0.026,0.14],[0.026,0.14],[0,0.14]],L,{seg:8});pcol(0,0,w,d,0.5);}
function fTable(w,d,h,T,L,R){const low=h<0.55;RB("wood",0,h-0.04,0,w,h,d,0.012,T);
  if(!low){for(const [x0,x1,z0,z1] of [[0.06,w-0.06,0.05,0.075],[0.06,w-0.06,d-0.075,d-0.05],[0.05,0.075,0.06,d-0.06],[w-0.075,w-0.05,0.06,d-0.06]])RB("wood",x0,h-0.13,z0,x1,h-0.04,z1,0.006,cmul(T,0.92));}
  else RB("wood",0.07,0.1,0.07,w-0.07,0.125,d-0.07,0.008,cmul(T,0.9));
  for(const x of [0.06,w-0.06])for(const z of [0.06,d-0.06])LT("wood",x,0,z,[[0,0],[0.018,0],[0.018,0],[0.028,h-0.04],[0.028,h-0.04],[0,h-0.04]],L||T,{seg:8});
  if(R&&low){fBooks(0.15,h,0.1,3,R,true);fVase(R,w-0.25,h,d/2,0.8);}
  if(R&&!low&&R()<0.6){const bw=C3(pk2(R,[0xe8e4dc,0x3a5a6a,0xb8643a]));LT("porc",w/2,h,d/2,[[0,0],[0.07,0],[0.07,0],[0.14,0.07],[0.13,0.075],[0.06,0.02],[0,0.02]],bw,{seg:18});
    for(let i=0;i<4;i++)SPH("plas",w/2+Math.cos(i*1.7)*0.05,h+0.06,d/2+Math.sin(i*1.7)*0.05,0.035,C3(pk2(R,[0xd83a2a,0xe8c020,0x8ac040,0xe86a1a])),2);}
  pcol(0,0,w,d,h);}
function fChair(T,F){RB("wood",0,0.42,0,0.44,0.46,0.44,0.012,T);if(F)RB("fab",0.02,0.46,0.04,0.42,0.5,0.43,0.02,F);
  for(const x of [0.04,0.4]){LT("wood",x,0,0.4,[[0,0],[0.014,0],[0.014,0],[0.019,0.42],[0.019,0.42],[0,0.42]],T,{seg:8});TB("wood",[[x,0,0.035],[x,0.45,0.03],[x,0.92,-0.02]],0.017,T,{seg:8});}
  for(let i=0;i<2;i++)RB("wood",0.04,0.62+i*0.16,0.0,0.4,0.7+i*0.16,0.03,0.012,T,{rx:-0.06});RB("wood",0.03,0.86,-0.02,0.41,0.93,0.02,0.015,T,{rx:-0.08});
  TB("wood",[[0.04,0.16,0.04],[0.04,0.16,0.4]],0.009,T,{seg:6});TB("wood",[[0.4,0.16,0.04],[0.4,0.16,0.4]],0.009,T,{seg:6});}
function fTV(w,lit,R){const B=C3(pk2(R||Math.random,[0xf0eee8,0x3a2e26,0x8a6a4a,0x2a2a2c])),K=C3(0x0e0e10);
  RB("lac",0,0.1,0,w,0.5,0.42,0.012,B);RB("dark",0.05,0,0.05,w-0.05,0.1,0.36,0.01,K);const nd=Math.max(2,Math.round(w/0.6));
  for(let i=0;i<nd;i++){const a=i*w/nd;RB("lac",a+0.006,0.115,0.415,a+w/nd-0.006,0.485,0.428,0.004,cmul(B,0.97));TB("cromo",[[a+w/nd/2-0.07,0.44,0.44],[a+w/nd/2+0.07,0.44,0.44]],0.006,C3(0xb8bcc0),{seg:6});}
  const tw=Math.min(1.25,w-0.2),x0=(w-tw)/2,th=tw*0.57;RB("dark",x0+tw/2-0.2,0.5,0.12,x0+tw/2+0.2,0.512,0.3,0.004,K);RB("dark",x0+tw/2-0.03,0.51,0.17,x0+tw/2+0.03,0.62,0.21,0.008,K);
  RB("porc",x0,0.6,0.15,x0+tw,0.6+th,0.19,0.008,C3(0x141416));
  SH(lit?"lamp":"porc",2,2,(u,v)=>[x0+0.012+u*(tw-0.024),0.612+v*(th-0.024),0.1915],lit?C3(0x2a4a72):C3(0x07080a),{cols:lit?(V=>V.map(p=>{const t=(p[1]-0.6)/th;return [0.12+0.2*t,0.22+0.2*t,0.35+0.25*t];})):null});
  RB("dark",x0+tw/2-0.36,0.5,0.31,x0+tw/2+0.36,0.565,0.39,0.025,K,{n:2});if(R&&x0>0.25){fVase(R,x0/2,0.5,0.22,0.9);}pcol(0,0,w,0.42,0.5);}
function fBed(w,l,WD,DU,R){const S=C3(0xf0eee8),HB=R&&R()<0.5?cmul(DU,0.55):cmul(WD,1);
  if(R&&R()<0.5)RB("fab",0,0.2,0,w,1.12,0.09,0.045,HB,{n:3});else{RB("wood",0,0.05,0,w,1.05,0.05,0.012,WD);RB("wood",0.03,0.6,0.045,w-0.03,1.0,0.06,0.01,cmul(WD,0.9));}
  RB("wood",0,0.12,0.06,w,0.32,l,0.025,WD);for(const x of [0.05,w-0.05])for(const z of [0.12,l-0.05])LT("wood",x,0,z,[[0,0],[0.022,0],[0.022,0],[0.026,0.12],[0,0.12]],cmul(WD,0.7),{seg:8});
  RB("lino",0.025,0.3,0.08,w-0.025,0.54,l-0.015,0.07,S,{n:3});
  RB("lino",0.0,0.4,0.7,w,0.6,l+0.035,0.09,DU,{n:3});RB("lino",0.015,0.555,0.6,w-0.015,0.625,0.86,0.035,S,{n:3});
  const np=w>1.2?2:1,pw=(w-0.16)/np;for(let i=0;i<np;i++)RB("lino",0.08+i*pw+0.02,0.53,0.1,0.08+(i+1)*pw-0.02,0.65,0.5,0.045,S,{n:3,rx:-0.3});
  if(R&&R()<0.7){const T=C3(pk2(R,FACC));RB("fab",-0.02,0.585,l-0.6,w+0.02,0.625,l-0.12,0.02,T,{n:2});}pcol(0,0,w,l,0.6);}
function fLamp(x,y,z,lit,R){const base=C3(pk2(R||Math.random,[0xe8e0d0,0x3a3a3a,0xb8643a,0x6a7a8a]));LT("porc",x,y,z,[[0,0],[0.06,0],[0.065,0.02],[0.07,0.08],[0.045,0.17],[0.012,0.2],[0.012,0.28],[0,0.28]],base,{seg:14});
  LT(lit?"lamp":"fab",x,y+0.26,z,[[0.13,0],[0.085,0.18],[0.085,0.18],[0.13,0]],lit?C3(0xffdcaa):C3(0xece4d2),{seg:16});}
function fNight(lit,WD,R){RB("wood",0,0.04,0,0.46,0.56,0.4,0.012,WD);RB("dark",0.03,0,0.03,0.43,0.05,0.37,0.008,C3(0x1a1410));
  RB("wood",0.02,0.33,0.395,0.44,0.53,0.41,0.008,cmul(WD,0.95));RB("wood",0.02,0.07,0.395,0.44,0.31,0.41,0.008,cmul(WD,0.95));for(const y of [0.43,0.19])SPH("cromo",0.23,y,0.425,0.013,C3(0xc8c0a8),1);
  fLamp(0.17,0.56,0.2,lit,R);if(R&&R()<0.5)RB("lac",0.33,0.56,0.12,0.43,0.59,0.3,0.004,C3(pk2(R,[0x8a2a22,0x2a4a6a,0xe0dcd0])),{n:1});}
function fWard(w,WD){RB("wood",0,0.08,0,w,2.0,0.58,0.008,WD);RB("dark",0.03,0,0.03,w-0.03,0.08,0.55,0.005,C3(0x1a1410));RB("wood",-0.015,2.0,-0.01,w+0.015,2.05,0.6,0.01,cmul(WD,0.92));
  const n=w>1.05?2:1,dw=w/n;for(let i=0;i<n;i++){const a=i*dw;RB("wood",a+0.004,0.1,0.58,a+dw-0.004,1.98,0.6,0.005,WD);
    for(const [y0,y1] of [[0.2,1.0],[1.1,1.88]]){for(const [x0,x1,yy0,yy1] of [[a+0.07,a+dw-0.07,y0,y0+0.03],[a+0.07,a+dw-0.07,y1-0.03,y1],[a+0.07,a+0.1,y0,y1],[a+dw-0.1,a+dw-0.07,y0,y1]])RB("wood",x0,yy0,0.598,x1,yy1,0.612,0.006,cmul(WD,1.04));}
    const hx=n>1?(i?a+0.06:a+dw-0.06):a+dw-0.07;TB("cromo",[[hx,0.92,0.6],[hx,0.92,0.63],[hx,1.18,0.63],[hx,1.18,0.6]],0.007,C3(0xb8b8b4),{seg:6});}pcol(0,0,w,0.6,2.0);}
function fKitchen(L,hasWin,R){const B=C3(pk2(R,[0xf2f0ea,0x8a6a4a,0xd8d0c0,0x5a6a74,0x2e3a2e,0xe8dcc8])),Tk=R()<0.6?"marmol":"conc",T=Tk==="marmol"?C3(pk2(R,[0xf0f0ee,0x3a3a3c,0xd8d0c4])):C3(0x8a8680),Wh=C3(0xf2f2f0),fw=0.7,ST=C3(0xc8ccd0);
  // refrigerador
  RB("porc",0.02,0.04,0.02,fw-0.02,1.8,0.68,0.035,Wh,{n:3});RB("dark",0.03,1.17,0.675,fw-0.03,1.185,0.69,0.004,C3(0x9a9a9a));for(const [y0,y1] of [[0.7,1.1],[1.25,1.62]])TB("cromo",[[fw-0.1,y0,0.68],[fw-0.1,y0,0.72],[fw-0.1,y1,0.72],[fw-0.1,y1,0.68]],0.011,ST,{seg:6});pcol(0,0,fw,0.7,1.8);
  const x=fw+0.01,cl=L-fw-0.01;if(cl<1.1)return;
  RB("lac",x,0.1,0,x+cl,0.86,0.56,0.004,cmul(B,0.85));RB("dark",x+0.01,0,0.04,x+cl-0.01,0.1,0.5,0.004,C3(0x1c1c1c));
  const cx=x+cl-0.62,hasOven=cx>x+0.7,sx=x+Math.min(cl-0.66,0.25+cl*0.3);
  for(let t=x;t<x+cl-0.05;t+=0.6){const t1=Math.min(x+cl,t+0.6);if(hasOven&&t>=cx-0.01)continue;RB("lac",t+0.003,0.12,0.558,t1-0.003,0.66,0.578,0.006,B);RB("lac",t+0.003,0.672,0.558,t1-0.003,0.84,0.578,0.006,B);
    TB("cromo",[[t+0.16,0.77,0.58],[t+0.16,0.77,0.605],[t1-0.16,0.77,0.605],[t1-0.16,0.77,0.58]],0.007,ST,{seg:6});TB("cromo",[[t+0.16,0.58,0.58],[t+0.16,0.58,0.605],[t1-0.16,0.58,0.605],[t1-0.16,0.58,0.58]],0.007,ST,{seg:6});}
  // cubierta con hueco de lavaplatos
  const sw0=sx,sw1=sx+0.6;RB(Tk,x,0.86,0,sw0,0.9,0.62,0.008,T);RB(Tk,sw1,0.86,0,x+cl,0.9,0.62,0.008,T);RB(Tk,sw0,0.86,0,sw1,0.9,0.1,0.004,T);RB(Tk,sw0,0.86,0.52,sw1,0.9,0.62,0.006,T);
  RB("cromo",sw0,0.7,0.1,sw1,0.72,0.52,0.02,cmul(ST,0.8),{n:1});for(const [a,b2,c,d2] of [[sw0,sw0+0.02,0.1,0.52],[sw1-0.02,sw1,0.1,0.52],[sw0,sw1,0.1,0.12],[sw0,sw1,0.5,0.52]])RB("cromo",a,0.7,c,b2,0.9,d2,0.006,ST,{n:1});
  CY("dark",sw0+0.3,0.72,0.31,0.03,0.004,C3(0x303438),12);
  CY("cromo",sw0+0.3,0.9,0.06,0.026,0.05,ST,12);TB("cromo",[[sw0+0.3,0.95,0.06],[sw0+0.3,1.22,0.06],[sw0+0.3,1.3,0.12],[sw0+0.3,1.26,0.25],[sw0+0.3,1.18,0.28]],0.013,ST,{seg:8});TB("cromo",[[sw0+0.33,1.0,0.06],[sw0+0.4,1.0,0.07]],0.007,ST,{seg:6});
  if(hasOven){RB("porc",cx,0.1,0,cx+0.6,0.86,0.6,0.01,C3(0xe8e8e6));RB("dark",cx+0.03,0.2,0.598,cx+0.57,0.62,0.606,0.01,C3(0x15171a));RB("glass",cx+0.07,0.26,0.606,cx+0.53,0.56,0.608,0.004,AWHT);
    TB("cromo",[[cx+0.08,0.66,0.6],[cx+0.08,0.66,0.63],[cx+0.52,0.66,0.63],[cx+0.52,0.66,0.6]],0.009,ST,{seg:6});for(let i=0;i<4;i++)LT("plas",cx+0.1+i*0.13,0.78,0.6,[[0,0],[0.018,0],[0.018,0],[0.018,0.025],[0.016,0.03],[0,0.03]],C3(0x2a2a2a),{seg:10,rx:Math.PI/2});
    RB("porc",cx,0.86,0,cx+0.6,0.9,0.6,0.008,C3(0x101012));for(const [a,c,rr] of [[0.16,0.16,0.07],[0.44,0.16,0.055],[0.16,0.43,0.055],[0.44,0.43,0.07]]){LT("cromo",cx+a,0.9,c,[[0,0],[rr,0],[rr,0.012],[rr*0.7,0.02],[0,0.02]],C3(0x3a3a3c),{seg:14});}
    LT("cromo",cx+0.44,0.92,0.43,[[0,0],[0.09,0],[0.1,0.02],[0.1,0.1],[0.085,0.13],[0.04,0.16],[0.04,0.17],[0,0.17]],C3(pk2(R,[0xc8ccd0,0xd83a2a,0x2a3a4a])),{seg:16});}
  if(!hasWin){RB("lac",x,1.42,0,x+cl,2.12,0.34,0.006,cmul(B,0.85));for(let t=x;t<x+cl-0.05;t+=0.6){const t1=Math.min(x+cl,t+0.6);RB("lac",t+0.003,1.425,0.338,t1-0.003,2.115,0.355,0.006,B);TB("cromo",[[t+0.3,1.45,0.355],[t+0.3,1.45,0.375],[t+0.3,1.6,0.375],[t+0.3,1.6,0.355]],0.006,ST,{seg:6});}
    if(hasOven){RB("cromo",cx+0.02,1.7,0,cx+0.58,1.78,0.48,0.02,ST);LT("cromo",cx+0.3,1.78,0.2,[[0.12,0],[0.1,0.28],[0.1,0.28],[0,0.28]],ST,{seg:4,a0:Math.PI/4,s:[1.4,1,1.2]});}}
  RB("wood",sw1+0.08,0.9,0.12,sw1+0.48,0.915,0.4,0.006,C3(0xb08a5a));if(sw0-0.3>x+0.1&&R()<0.7)fPlant(0.32,R,false,sw0-0.2,0.9,0.22);
  else if(sw0-0.3>x+0.1){LT("porc",sw0-0.2,0.9,0.25,[[0,0],[0.07,0],[0.07,0],[0.14,0.07],[0.13,0.075],[0.06,0.02],[0,0.02]],C3(0xe8e4dc),{seg:18});for(let i=0;i<4;i++)SPH("plas",sw0-0.2+Math.cos(i*1.7)*0.05,0.96,0.25+Math.sin(i*1.7)*0.05,0.035,C3(pk2(R,[0xd83a2a,0xe8c020,0x8ac040,0xe86a1a])),2);}
  pcol(0,0,L,0.62,0.9);}
function fToilet(){const W=C3(0xf6f6f4);LT("porc",0.2,0,0.4,[[0,0],[0.11,0],[0.11,0],[0.1,0.06],[0.09,0.2],[0.14,0.34],[0.17,0.39],[0.17,0.39],[0.14,0.395],[0,0.33]],W,{seg:18,s:[1,1,1.3]});
  LT("porc",0.2,0.39,0.4,[[0.17,0],[0.18,0.012],[0.17,0.025],[0.11,0.028],[0.1,0.012],[0.11,0]],W,{seg:18,s:[1,1,1.3]});
  RB("porc",0.02,0.4,0.02,0.38,0.78,0.2,0.035,W,{n:3});RB("porc",0.01,0.77,0.01,0.39,0.8,0.21,0.015,W);CY("cromo",0.2,0.8,0.11,0.025,0.008,C3(0xc0c4c8),12);
  RB("porc",0.04,0.4,0.19,0.36,0.82,0.215,0.02,W,{rx:-0.12});pcol(0.02,0.02,0.38,0.62,0.45);}
function fBasin(){const W=C3(0xf6f6f4);LT("porc",0.25,0,0.22,[[0,0],[0.1,0],[0.1,0],[0.07,0.05],[0.06,0.6],[0.09,0.7],[0,0.7]],W,{seg:16});
  LT("porc",0.25,0.66,0.24,[[0,0.05],[0.16,0.1],[0.22,0.17],[0.25,0.2],[0.24,0.215],[0.2,0.205],[0.14,0.15],[0.04,0.115],[0,0.115]],W,{seg:20,s:[1,1,0.8]});
  CY("cromo",0.25,0.86,0.05,0.022,0.05,C3(0xd0d4d8),12);TB("cromo",[[0.25,0.9,0.05],[0.25,0.98,0.05],[0.25,0.99,0.12],[0.25,0.95,0.16]],0.011,C3(0xd0d4d8),{seg:8});
  RB("cromo",-0.03,1.1,0,0.53,1.8,0.025,0.008,C3(0xc8ccd0));const am=(ACM[0]+ACM[1]+ACM[2])/3;
  SH("lamp",2,4,(u,v)=>[0.0+u*0.5,1.13+v*0.64,0.0265],null,{cols:V=>V.map(p=>{const t=(p[1]-1.13)/0.64,q=am*(0.55+0.3*t);return [q*0.82,q*0.9,q];})});RB("porc",0.0,1.04,0,0.5,1.06,0.12,0.008,W);
  fVase(aRand(7),0.08,1.06,0.06,0.5);}
function fShower(w,d){RB("porc",0,0,0,w,0.06,d,0.02,C3(0xeeeeec));CY("cromo",w/2,0.06,d/2,0.04,0.003,C3(0x909498),12);
  RB("glass",0.03,0.07,d-0.015,w-0.3,1.95,d-0.005,0.003,AWHT);TB("cromo",[[0.02,0.07,d-0.01],[0.02,1.96,d-0.01],[w-0.29,1.96,d-0.01],[w-0.29,0.07,d-0.01]],0.012,C3(0xb8bcc0),{seg:6});
  TB("cromo",[[w/2,1.95,0.0],[w/2,2.08,0.0],[w/2,2.08,0.22]],0.012,C3(0xc8ccd0),{seg:8});LT("cromo",w/2,2.02,0.25,[[0,0.06],[0.08,0.06],[0.09,0.05],[0.09,0.04],[0,0.035]],C3(0xc8ccd0),{seg:16});
  CY("cromo",w/2,1.1,0.0,0.035,0.03,C3(0xc8ccd0),12);}
function fTowel(w,R){const c=C3(pk2(R||Math.random,[0xf4f0e8,0x8aa8c8,0xe8c8b0,0x6a8a6a]));TB("cromo",[[0,1.25,0],[0,1.25,0.07],[w,1.25,0.07],[w,1.25,0]],0.01,C3(0xc0c4c8),{seg:6});
  SH("fab",6,8,(u,v)=>{const y=1.25-v*0.55,z=0.07+Math.sin(v*1.4)*0.012+Math.sin(u*18)*0.004;return [0.05+u*(w-0.1),y,z];},c,{});}
function fShelf(w,R){const W=C3(pk2(R,APAL.wood)),Hs=1.82;RB("wood",0,0,0,0.022,Hs,0.33,0.006,W);RB("wood",w-0.022,0,0,w,Hs,0.33,0.006,W);RB("wood",0,0,0,w,0.012,0.33,0.004,cmul(W,0.9));RB("wood",0.02,0.0,0.0,w-0.02,0.06,0.32,0.004,cmul(W,0.85));
  RB("wood",0.02,0.0,0.0,w-0.02,Hs,0.012,0.003,cmul(W,0.75));const ys=[0.06,0.48,0.9,1.32,Hs-0.025];for(const y of ys)RB("wood",0.022,y,0.012,w-0.022,y+0.022,0.33,0.004,W);
  for(let s=0;s<4;s++){const y=ys[s]+0.022;let x=0.035;
    if(R()<0.15){fVase(R,w*0.3,y,0.15);RB("lac",w*0.55,y,0.06,Math.min(w-0.04,w*0.55+0.2),y+0.14,0.26,0.01,C3(pk2(R,[0x2a3a4a,0xe8e0d0,0xa86a3a])));continue;}
    while(x<w-0.1){const free=w-0.03-x;if(free<0.08)break;const r=R();
      if(r<0.62){x=fBooks(x,y,0.03,40,R,false,Math.min(free,0.25+R()*0.45))+0.01;}
      else if(r<0.78&&free>0.24){fBooks(x+0.01,y,0.06,2+((R()*3)|0),R,true);x+=0.24;}
      else if(r<0.9&&free>0.16){fVase(R,x+0.07,y,0.17,0.7);x+=0.16;}
      else if(free>0.12){const bk=R()<0.5;if(bk){fBooks(x,y,0.03,6,R,false,0.12);}x+=0.14;}else break;}}
  pcol(0,0,w,0.33,Hs);}
function fDesk(w,d,lit,R){const T=C3(pk2(R,[0xe8e4dc,0xb08860,0x8a6a4a,0xf2f2f0])),M=C3(0x3a3a3c);RB("wood",0,0.72,0,w,0.75,d,0.008,T);
  for(const x of [0.04,w-0.04]){TB("met",[[x,0,0.05],[x,0.72,0.05]],0.016,M,{seg:4});TB("met",[[x,0,d-0.05],[x,0.72,d-0.05]],0.016,M,{seg:4});TB("met",[[x,0.03,0.05],[x,0.03,d-0.05]],0.014,M,{seg:4});}
  RB("met",0.04,0.66,0.04,w-0.04,0.7,0.06,0.006,M);RB("lac",w-0.46,0.06,0.04,w-0.06,0.7,d-0.06,0.006,cmul(T,0.95));for(const y of [0.5,0.28])RB("lac",w-0.455,y,d-0.065,w-0.065,y+0.18,d-0.055,0.004,T);
  const mx=w/2-0.05;RB("dark",mx-0.11,0.75,0.08,mx+0.11,0.758,0.22,0.004,C3(0x1a1a1c));TB("met",[[mx,0.758,0.12],[mx,1.0,0.12]],0.015,C3(0x2a2a2c),{seg:4});
  RB("porc",mx-0.3,0.95,0.1,mx+0.3,1.3,0.125,0.008,C3(0x121214));SH(lit?"lamp":"porc",2,2,(u,v)=>[mx-0.285+u*0.57,0.965+v*0.32,0.1265],lit?C3(0x2a4a6a):C3(0x08090c),{cols:lit?(V=>V.map(p=>[0.2+(p[1]-0.95)*0.6,0.32+(p[1]-0.95)*0.6,0.45+(p[1]-0.95)*0.5])):null});
  RB("plas",mx-0.22,0.75,0.3,mx+0.22,0.768,0.44,0.006,C3(0x2a2a2c));RB("plas",mx+0.3,0.75,0.33,mx+0.36,0.775,0.43,0.02,C3(0x2a2a2c),{n:1});
  if(R&&R()<0.6){CY("porc",0.18,0.75,0.25,0.04,0.1,C3(pk2(R,[0xe8e0d0,0x2a4a6a,0xd83a2a])),12);}if(R&&R()<0.5)RB("lino",0.1,0.75,0.4,0.31,0.756,0.69,0.002,C3(0xf4f4f0),{ry:0.2});pcol(0,0,w,d,0.75);}
function fOChair(F){const K=C3(0x1e1e20);for(let i=0;i<5;i++){const a=i/5*Math.PI*2,ex=0.22+Math.cos(a)*0.3,ez=0.22+Math.sin(a)*0.3;TB("plas",[[0.22,0.1,0.22],[ex,0.06,ez],[ex,0.0,ez]],[0.018,0.016,0.022],K,{seg:4});}
  LT("cromo",0.22,0.08,0.22,[[0.03,0],[0.03,0.2],[0.02,0.2],[0.02,0.38],[0,0.38]],C3(0x6a6a6e),{seg:8});
  RB("fab",0,0.43,0,0.46,0.52,0.46,0.04,F,{n:2});TB("plas",[[0.23,0.46,0.42],[0.23,0.55,0.47],[0.23,0.62,0.47]],0.018,K,{seg:4});RB("fab",0.02,0.58,0.42,0.44,1.06,0.5,0.045,F,{n:2,rx:0.1});
  for(const x of [-0.01,0.47]){TB("plas",[[x,0.5,0.25],[x,0.68,0.25]],0.012,K,{seg:4});RB("plas",x-0.025,0.68,0.12,x+0.025,0.705,0.36,0.012,K);}}
function fRug(w,d,F,R){const v=((R?R():Math.random())*4)|0,u0=(v&1)*0.5,v0=(v>>1)*0.5;SH("alfombra",2,2,(u,vv)=>[u*w,0.006,vv*d],AWHT,{uv:(u,vv)=>[u0+u*0.5,1-(v0+0.5)+vv*0.5],flip:true});}
function fPicture(w,h,y,R){const k=((R?R():Math.random())*8)|0,u0=(k%4)/4,v0=(k>>2)/2,FR=C3(pk2(R||Math.random,[0x2a2420,0xd8c8a0,0x1a1a1a,0xe8e4dc,0x8a6a4a]));
  for(const [x0,y0,x1,y1] of [[0,y,w,y+0.04],[0,y+h-0.04,w,y+h],[0,y,0.04,y+h],[w-0.04,y,w,y+h]])RB("wood",x0,y0,0,x1,y1,0.035,0.008,FR);RB("lino",0.035,y+0.035,0.004,w-0.035,y+h-0.035,0.012,0.002,C3(0xf4f2ec));
  SH("arte",2,2,(u,v)=>[0.09+u*(w-0.18),y+0.09+v*(h-0.18),0.0135],AWHT,{uv:(u,v)=>[u0+0.01+u*0.23,1-v0-0.49+v*0.48]});}
function fHospBed(iv){const F=C3(0xe8eaec),M=C3(0xd8e4ee),P=C3(0xc8d0d6);RB("met",0.03,0.18,0.05,0.92,0.26,2.0,0.02,F);for(const x of [0.08,0.87])for(const z of [0.12,1.93]){TB("cromo",[[x,0.05,z],[x,0.2,z]],0.015,C3(0xa0a4a8),{seg:5});SPH("goma",x,0.045,z,0.045,C3(0x2a2a2c),1);}
  RB("met",0.04,0.4,0.06,0.91,0.46,2.0,0.015,F);RB("fab",0.06,0.46,0.75,0.89,0.6,1.98,0.06,M,{n:2});RB("fab",0.06,0.46,0.07,0.89,0.6,0.78,0.06,M,{n:2,rx:-0.38});
  RB("lino",0.12,0.62,0.12,0.82,0.74,0.48,0.06,C3(0xf6f6f4),{n:2,rx:-0.38});RB("lino",0.04,0.52,0.95,0.91,0.64,2.02,0.06,C3(0xe8f0f4),{n:2});
  RB("plas",0.0,0.4,0.0,0.95,1.08,0.06,0.03,P);RB("plas",0.0,0.4,2.0,0.95,0.9,2.06,0.03,P);for(const x of [-0.02,0.97])TB("cromo",[[x,0.5,0.4],[x,0.82,0.4],[x,0.82,1.4],[x,0.5,1.4]],0.014,C3(0xb8bcc0),{seg:5});
  if(iv){TB("cromo",[[1.08,0,0.15],[1.08,1.95,0.15]],0.013,C3(0xb8bcc0),{seg:5});for(let i=0;i<5;i++){const a=i/5*6.283;TB("plas",[[1.08,0.07,0.15],[1.08+Math.cos(a)*0.2,0.03,0.15+Math.sin(a)*0.2]],0.012,C3(0x6a6a6e),{seg:5});}
  TB("cromo",[[0.96,1.9,0.15],[1.2,1.9,0.15]],0.008,C3(0xb8bcc0),{seg:5});RB("glass",1.12,1.62,0.1,1.2,1.85,0.2,0.03,AWHT);TB("plas",[[1.16,1.62,0.15],[1.1,1.0,0.2],[0.6,0.7,0.35]],0.003,C3(0xd8e8f0),{seg:4});}pcol(0,0,0.95,2.06,0.74);}
function fStall(w,d,R){const T=C3(0x7a5a3a),A=C3(pk2(R,[0x2a5aa8,0xa83a2a,0xc87a1a,0x2a8a6a,0x6a3ab8])),W2=C3(0xf0ece4);
  RB("wood",0,0.84,0,w,0.88,d,0.01,T);for(const x of [0.05,w-0.05])for(const z of [0.05,d-0.05])TB("wood",[[x,0,z],[x,0.84,z]],0.025,cmul(T,0.8),{seg:6});RB("wood",0.04,0.25,0.04,w-0.04,0.27,d-0.04,0.005,cmul(T,0.9));
  for(let x=0.06;x<w-0.4;x+=0.48)for(const z of [0.06,0.5]){if(z+0.4>d)continue;const c=C3(pk2(R,[0xd83a2a,0xe8b020,0x5a9a3a,0xe86a1a,0x8a2a5a,0x6aa83a]));
    RB("caj",x,0.88,z,x+0.42,1.03,z+0.38,0.006,C3(0xd8c09a),{nb:1,n:1});
    const sd=R()*6;SH("plas",7,7,(u,v)=>[x+0.02+u*0.38,1.03+0.065*Math.abs(Math.sin(u*Math.PI*4+sd)*Math.sin(v*Math.PI*3.5+sd))+0.03*Math.sin(u*Math.PI)*Math.sin(v*Math.PI),z+0.02+v*0.34],c,{flip:true,cols:V=>V.map(p=>cmul(c,0.62+(p[1]-1.03)*5.5))});}
  for(const x of [0.02,w-0.02])for(const z of [0.02,d+0.6])TB("met",[[x,0,z],[x,2.35,z]],0.02,C3(0x5a5a5a),{seg:6});TB("met",[[0.02,2.35,-0.15],[0.02,2.35,d+0.6]],0.016,C3(0x5a5a5a),{seg:6});TB("met",[[w-0.02,2.35,-0.15],[w-0.02,2.35,d+0.6]],0.016,C3(0x5a5a5a),{seg:6});
  SH("fab",22,6,(u,v)=>{const x=-0.1+u*(w+0.2),z=-0.2+v*(d+0.98),y=2.38+Math.sin(v*Math.PI)*0.12-v*0.15;return [x,y,z];},A,{cols:V=>V.map(p=>(((p[0]+0.1)/0.3)|0)%2?W2:A)});
  SH("fab",22,2,(u,v)=>{const x=-0.1+u*(w+0.2),z=d+0.78,y=2.23-v*0.2+(v>0.5?Math.abs(Math.sin(u*Math.PI*(w+0.2)/0.3))*0.06:0);return [x,y,z];},A,{cols:V=>V.map(p=>(((p[0]+0.1)/0.3)|0)%2?W2:A)});pcol(0,0,w,d,0.92);}
function fGondola(w,R,single){const M=C3(0xe2e2de),G=C3(0x7a7a7a),D=single?0.42:0.6;
  if(single)RB("met",0,0,0,w,1.62,0.02,0.004,M);else RB("met",0,0,0.27,w,1.62,0.33,0.006,M);for(const x of [0,w-0.04])RB("met",x,0,0,x+0.04,1.65,D,0.006,G);RB("dark",0.02,0,0.02,w-0.02,0.1,D-0.02,0.006,C3(0x2a2a2a));
  for(const y of [0.1,0.5,0.9,1.3]){RB("met",0.04,y,0,w-0.04,y+0.025,D,0.004,M,{n:1});RB("plas",0.04,y-0.03,D-0.006,w-0.04,y+0.025,D+0.002,0.002,C3(0xf0e8a0),{n:1});}
  for(const y of [0.125,0.525,0.925,1.325])for(const zs of (single?[0]:[0,1])){let x=0.06;const typ=R(),zb=single?0.04:zs?0.36:0.02;while(x<w-0.14){
    if(typ<0.45){const bw=0.11+R()*0.06,bh=0.14+R()*0.14,v=(R()*8)|0,z0=single?0.12:zs?0.38:0.02;TBX("lac","caja",x,y,z0,x+bw,y+bh,z0+0.2,C3(0xe8e4dc),[(v%4)/4+0.01,1-((v>>2)+1)/2+0.01,(v%4+1)/4-0.01,1-(v>>2)/2-0.01],AWHT,(!single&&!zs)?{t:[2*x+bw,0,0.24],ry:Math.PI}:{});x+=bw+0.012;}
    else if(typ<0.8){const c=C3(pk2(R,[0xd83a2a,0x2a6ab8,0x3a9a4a,0xf0f0e8,0xe8c020]));for(let k=0;k<2;k++){LT("plas",x+0.04,y,zb+0.06+k*0.09,[[0,0],[0.035,0],[0.035,0.16],[0.03,0.2],[0.012,0.23],[0.012,0.26],[0,0.26]],c,{seg:10});}x+=0.09;}
    else{const c=C3(pk2(R,[0xc8c8cc,0xd83a2a,0x2a5ab8]));CY("cromo",x+0.035,y,zb+0.06,0.033,0.12,c,10);CY("cromo",x+0.035,y,zb+0.15,0.033,0.12,c,10);x+=0.075;}}}
  pcol(0,0,w,D,1.62);}
function fSeatRow(n,F){const W=C3(0x5a3a26);for(let i=0;i<n;i++){const x=i*0.55;RB("fab",x+0.04,0.4,0.06,x+0.51,0.5,0.5,0.04,F,{n:1});RB("fab",x+0.04,0.42,0.0,x+0.51,0.98,0.1,0.045,F,{n:1,rx:0.12});
  RB("wood",x-0.01,0.0,0.04,x+0.04,0.66,0.52,0.012,W);}RB("wood",n*0.55-0.01,0,0.04,n*0.55+0.04,0.66,0.52,0.012,W);pcol(0,0,n*0.55,0.55,0.5);}
function fCounter(w,d,T){RB("lac",0,0.08,0,w,1.05,d,0.01,T);RB("dark",0.03,0,0.06,w-0.03,0.08,d-0.03,0.005,C3(0x1a1a1a));RB("marmol",-0.03,1.05,-0.04,w+0.03,1.1,d+0.05,0.012,C3(0xf0eeea));
  for(let x=0.1;x<w-0.05;x+=0.1)RB("lac",x-0.012,0.12,d-0.002,x+0.012,1.0,d+0.012,0.006,cmul(T,1.1));pcol(0,0,w,d,1.1);}
function fBoard(w){RB("cromo",0,0.86,0,w,2.1,0.03,0.012,C3(0xb8bcc0));RB("porc",0.025,0.885,0.02,w-0.025,2.075,0.032,0.003,C3(0xf6f8f8));RB("cromo",0.05,0.84,0,w-0.05,0.87,0.1,0.01,C3(0xb8bcc0));
  for(let i=0;i<3;i++)TB("plas",[[0.3+i*0.12,0.88,0.06],[0.42+i*0.12,0.88,0.06]],0.009,C3([0x1a1a1a,0x2a4ad8,0xd82a2a][i]),{seg:6});}
function fLocker(w){const n=Math.max(1,Math.round(w/0.4)),dw=w/n,C=C3(0x6a7a8a);RB("met",0,0.06,0,w,1.85,0.48,0.006,cmul(C,0.85));RB("dark",0.02,0,0.03,w-0.02,0.06,0.45,0.004,C3(0x222222));
  for(let i=0;i<n;i++){const a=i*dw;RB("met",a+0.004,0.08,0.478,a+dw-0.004,1.83,0.492,0.005,C);for(let j=0;j<4;j++)RB("dark",a+0.08,1.55+j*0.04,0.49,a+dw-0.08,1.565+j*0.04,0.495,0.004,C3(0x2a3038));
    RB("cromo",a+dw-0.07,0.95,0.49,a+dw-0.05,1.1,0.505,0.006,C3(0x9aa0a6));RB("porc",a+dw/2-0.04,1.68-0.3,0.49,a+dw/2+0.04,1.72-0.3,0.494,0.003,C3(0xf0f0f0));}pcol(0,0,w,0.5,1.85);}
function fArmchair(F,R){const k=R&&R()<0.4?"cuero":"fab";RB(k,0.04,0.14,0.06,0.76,0.44,0.78,0.05,cmul(F,0.92));RB(k,0,0.14,0,0.8,0.9,0.22,0.08,F);for(const x0 of [0,0.62])RB(k,x0,0.14,0.02,x0+0.18,0.62,0.8,0.08,F);
  RB(k,0.18,0.42,0.2,0.62,0.56,0.79,0.06,cmul(F,1.06),{n:3});RB(k,0.19,0.5,0.17,0.61,0.86,0.33,0.07,cmul(F,1.06),{n:3,rx:-0.15});for(const x of [0.08,0.72])for(const z of [0.08,0.72])LT("wood",x,0,z,[[0,0],[0.016,0],[0.016,0],[0.024,0.14],[0,0.14]],C3(0x2a1e16),{seg:8});pcol(0,0,0.8,0.8,0.5);}
function fFloorLamp(lit,R){LT("cromo",0,0,0,[[0,0],[0.14,0],[0.14,0.015],[0.1,0.03],[0,0.03]],C3(0x2a2a2c),{seg:16});TB("cromo",[[0,0.02,0],[0,1.45,0]],0.012,C3(0x2a2a2c),{seg:6});
  LT(lit?"lamp":"fab",0,1.38,0,[[0.2,0],[0.15,0.26],[0.15,0.26],[0.2,0]],lit?C3(0xffdcaa):C3(0xece4d2),{seg:18});}
function fBench(w,d){const T=C3(0x8a6a4a),M=C3(0x2a2a2c);for(let i=0;i<4;i++)RB("wood",0,0.42,i*d/4+0.005,w,0.46,(i+1)*d/4-0.005,0.008,T);for(const x of [0.12,w-0.12])TB("met",[[x,0,0.06],[x,0.42,0.06],[x,0.42,d-0.06],[x,0,d-0.06]],0.018,M,{seg:6});pcol(0,0,w,d,0.46);}
function fSocket(y,sw){RB("plas",0,y,0,0.085,y+(sw?0.12:0.085),0.012,0.006,C3(0xf2f2ee),{n:1});if(sw)RB("plas",0.022,y+0.03,0.01,0.063,y+0.09,0.018,0.005,C3(0xe6e6e2),{n:1});else RB("dark",0.024,y+0.033,0.011,0.061,y+0.052,0.0135,0.002,C3(0x3a3a3a),{n:1});}
function fDoor(lw,hh,dc,ent){const k=ent?"wood":"lac",pc=cmul(dc,ent?0.9:1.03),HC=C3(0xc8c4bc);RB(k,0,0.01,-0.02,lw,hh,0.02,0.004,dc,{n:1});
  for(const sz of [-1,1]){for(const [y0,y1] of [[0.14,hh*0.45],[hh*0.45+0.12,hh-0.14]])RB(k,0.1,y0,sz>0?0.018:-0.026,lw-0.1,y1,sz>0?0.026:-0.018,0.006,pc,{n:1});
    const z=sz*0.02;RB("cromo",lw-0.1,0.94,sz>0?z:z-0.008,lw-0.04,1.06,sz>0?z+0.008:z,0.004,HC,{n:1});TB("cromo",[[lw-0.07,1.0,z],[lw-0.07,1.0,z+sz*0.055],[lw-0.2,1.0,z+sz*0.06]],0.009,HC,{seg:6});}
  for(const y of [0.25,hh-0.3])RB("cromo",-0.012,y,-0.015,0.01,y+0.1,0.015,0.004,C3(0xa8a49a),{n:1});}
function fDrape(w,h,col,y0){y0=y0||0;const nu=Math.max(8,Math.ceil(w*16));SH("fab",nu,3,(u,v)=>[u*w,y0+v*h,Math.sin(u*w*Math.PI*2/0.3)*0.06*(0.55+0.45*v)],col,{});}
function fCurtains(w,ys,yt,top,R){const fc=C3(pk2(R,[0xe8e0d0,0xd8ccb4,0x8a9aa8,0x7a5a48,0x5a6470,0xc8b8a0,0x6a7a6a])),yr=Math.min(top-0.06,yt+0.14),yb=Math.max(0.03,ys-0.14),RC=C3(0x3a3a3a);
  TB("cromo",[[-0.3,yr,0.1],[w+0.3,yr,0.1]],0.012,RC,{seg:8});for(const x of [-0.3,w+0.3])SPH("cromo",x,yr,0.1,0.025,RC,2);for(const x of [-0.18,w+0.18])TB("cromo",[[x,yr,0],[x,yr,0.1]],0.008,RC,{seg:6});
  const op=Math.min(0.55,0.28+R()*0.22,w*0.3+0.15);
  for(const [p0,p1] of [[-0.26,-0.26+op],[w+0.26-op,w+0.26]]){const pw=p1-p0,nu=Math.max(8,Math.ceil(pw/0.1*5));
    SH("fab",nu,4,(u,v)=>{const x=p0+u*pw,fl=1+0.25*(1-v);return [p0+pw/2+(x-p0-pw/2)*fl,yb+v*(yr-0.03-yb),0.1+Math.sin(u*pw*Math.PI*2/0.11)*0.028+0.01];},fc,{});}}
function fSchoolDesk(w,d,T,M){RB("wood",0,0.7,0,w,0.725,d,0.006,T,{n:1});for(const x of [0.04,w-0.04]){TB("met",[[x,0,0.06],[x,0.7,0.06]],0.012,M,{seg:6});TB("met",[[x,0,d-0.06],[x,0.7,d-0.06]],0.012,M,{seg:6});TB("met",[[x,0.03,0.04],[x,0.03,d-0.04]],0.01,M,{seg:6});}
  RB("met",0.04,0.56,0.05,w-0.04,0.575,d-0.06,0.004,M,{n:1});pcol(0,0,w,d,0.73);}
function fSchoolChair(P,M){RB("plas",0.02,0.42,0.02,0.42,0.45,0.4,0.015,P);RB("plas",0.03,0.56,-0.02,0.41,0.82,0.012,0.015,P,{rx:-0.1});
  for(const x of [0.04,0.38]){TB("met",[[x,0,0.38],[x,0.42,0.37]],0.01,M,{seg:6});TB("met",[[x,0,0.04],[x,0.42,0.04],[x,0.6,0.0]],0.01,M,{seg:6});}}
function fCabinet(w,h,d,col){RB("lac",0,0.04,0,w,h,d,0.008,col);RB("dark",0.02,0,0.02,w-0.02,0.04,d-0.02,0.004,C3(0x2a2a2a),{n:1});RB("lac",0.015,h*0.62,d-0.002,w-0.015,h-0.015,d+0.01,0.005,cmul(col,1.04),{n:1});RB("lac",0.015,0.06,d-0.002,w-0.015,h*0.6,d+0.01,0.005,cmul(col,1.04),{n:1});
  for(const y of [h*0.8,h*0.45])RB("cromo",w/2-0.06,y-0.006,d+0.01,w/2+0.06,y+0.006,d+0.025,0.005,C3(0xb8bcc0),{n:1});pcol(0,0,w,d,h);}

/* amoblado por tipo de recinto */
function cornerOn(s,w,h,fn){const L=edgeLen(s);return onWall(s,w,w,h,0,fn)||onWall(s,w,w,h,L-w,fn);}
function amueblar(b,li,r,I,R,lit){const t=r.t,WD=C3(pk2(R,APAL.wood)),F=C3(pk2(R,APAL.fab)),Wd=I.u1-I.u0,Dd=I.v1-I.v0,area=Wd*Dd,SB=sidesByLen(R);
  const plantCorner=(n,h)=>{for(let i=0;i<n;i++)for(const s of sidesByLen(R))if(cornerOn(s,0.5,1.3,()=>fPlant(h||1.1,R,true,0.25,0,0.25)))break;};
  if(t==="liv"||t==="res"){let S=null;for(const s of SB){S=onWall(s,Math.min(2.1,edgeLen(s)-0.4),0.9,0.86,"c",(w,d)=>fSofa(w,d,F,R));if(S)break;}
    if(S){const ff=S.f,cu=(ff[0]+ff[2])/2,cv=(ff[1]+ff[3])/2,os=S.s^1,L=edgeLen(os),tw=1.6,at=os===0?cu-tw/2-I.u0:os===1?I.u1-cu-tw/2:os===2?I.v1-cv-tw/2:cv-tw/2-I.v0;
      const far=S.s<2?Dd:Wd;if(far>2.6)onWall(os,tw,0.42,0.5,Math.max(0,Math.min(L-tw,at)),(w,d)=>fTV(w,lit,R));
      const k=[0,2,3,1][S.s],T=C3(pk2(R,APAL.wood));
      const pos=S.s===0?[cu-0.5,ff[3]+0.42]:S.s===1?[cu+0.5,ff[1]-0.42]:S.s===2?[ff[2]+0.42,cv+0.5]:[ff[0]-0.42,cv-0.5];
      if(far>2.8){const rp=S.s===0?[cu-1.1,ff[3]+0.05]:S.s===1?[cu+1.1,ff[1]-0.05]:S.s===2?[ff[2]+0.05,cv+1.1]:[ff[0]-0.05,cv-1.1];PF={ou:rp[0],ov:rp[1],k};fRug(2.2,1.6,F,R);
        freeAt(pos[0],pos[1],k,1.0,0.55,(w,d)=>fTable(w,d,0.42,T,T,R));}
      const sw=S.s<2?ff[2]-ff[0]:ff[3]-ff[1],pa=S.at+(sw-1.0)/2;if(!RMI.wins[S.s].some(q=>q[1]>pa&&q[0]<pa+1.0)){PF=wallPF(I,S.s,pa);fPicture(1.0,0.7,1.3,R);}}
    if(area>13){const T=C3(pk2(R,APAL.wood));for(let tr=0;tr<40;tr++){const u=I.u0+0.9+R()*(Wd-1.8-1.4),v=I.v0+0.9+R()*(Dd-1.8-0.85);
      const f=[u-0.6,v-0.6,u+1.4+0.6,v+0.85+0.6];if(!rFree(f))continue;RMI.blk.push(f);PF={ou:u,ov:v,k:0};fTable(1.4,0.85,0.75,T,T,R);
      for(const [x,z,k] of [[0.25,-0.5,0],[0.72,-0.5,0],[1.15,1.35,2],[0.68,1.35,2]]){PF={ou:u+x,ov:v+z,k};fChair(T,F);}break;}}
    onWall(SB[1],Math.min(1.2,Math.max(0.8,edgeLen(SB[1])-1.6)),0.33,1.82,null,(w)=>fShelf(w,R));
    if(area>11)for(const s of sidesByLen(R))if(onWall(s,0.8,0.8,0.9,null,()=>fArmchair(F,R)))break;
    for(const s of sidesByLen(R))if(cornerOn(s,0.4,1.6,()=>{const p=pmap(0.2,0.2);PF={ou:p[0],ov:p[1],k:PF.k};fFloorLamp(lit,R);}))break;
    plantCorner(area>16?2:1);return;}
  if(t==="bed"){const dbl=Math.min(Wd,Dd)>=2.85&&!r.kids,bw=dbl?1.5:0.95,DU=C3(pk2(R,[0x8a3a3a,0x3a5a7a,0xd8c8a8,0x5a7a5a,0xe8e0d0,0x6a5a8a])),gw=bw+(dbl?0.95:0.5);
    let B=null;for(const s of SB){B=onWall(s,gw,2.05,1.0,"c",(w,d)=>{const pf=PF,at=x=>{PF=pf;const p=pmap(x,0);return {ou:p[0],ov:p[1],k:pf.k};};
      if(dbl){PF=at(0);fNight(lit,WD,R);}PF=at(dbl?0.475:0);fBed(bw,2.0,WD,DU,R);PF=at(dbl?0.475+bw+0.025:bw+0.05);fNight(lit,WD,R);});if(B)break;}
    if(B){const deep=(B.s<2?Dd:Wd)-0.15,rw=Math.min(gw+0.3,bw+1.2),ra=B.at+(gw-rw)/2,z0=0.9,z1=Math.min(deep,2.6);
      if(z1-z0>0.8){PF=wallPF(I,B.s,ra);const p=pmap(0,z0);PF={ou:p[0],ov:p[1],k:PF.k};fRug(rw,z1-z0,F,R);}
      const pa=B.at+(gw-0.9)/2;if(!RMI.wins[B.s].some(q=>q[1]>pa&&q[0]<pa+0.9)){PF=wallPF(I,B.s,pa);fPicture(0.9,0.6,1.35,R);}}
    const s2=SB[2];onWall(s2,Math.min(1.2,Math.max(0.9,edgeLen(s2)-1.2)),0.6,2.05,null,(w)=>fWard(w,WD))||onWall(SB[3],1.0,0.6,2.05,null,(w)=>fWard(w,WD));
    if(r.kids||R()<0.4)onWall(SB[1],1.1,0.55,0.75,null,(w,d)=>{fDesk(w,d,false,R);const pf=PF,p=pmap(0.77,0.95);PF={ou:p[0],ov:p[1],k:(pf.k+2)%4};fChair(WD,F);});
    if(area>10&&R()<0.6)plantCorner(1,0.9);return;}
  if(t==="kit"){let K=null;for(const s of SB){const L=edgeLen(s);for(let l=Math.min(L-0.05,3.4);l>=1.9;l-=0.3){const hw=RMI.wins[s].length>0;K=onWall(s,l,0.62,0.9,0,(w)=>fKitchen(w,hw,R));if(K)break;}if(K)break;}
    if(area>6.5){const T=C3(pk2(R,APAL.wood));for(let tr=0;tr<30;tr++){const u=I.u0+0.6+R()*(Wd-1.2-0.8),v=I.v0+0.6+R()*(Dd-1.2-0.7),f=[u-0.5,v-0.5,u+0.8+0.5,v+0.7+0.5];if(!rFree(f))continue;RMI.blk.push(f);
      PF={ou:u,ov:v,k:0};fTable(0.8,0.7,0.75,T,T,R);PF={ou:u+0.18,ov:v-0.45,k:0};fChair(T,null);PF={ou:u+0.62,ov:v+1.15,k:2};fChair(T,null);break;}}
    return;}
  if(t==="bat"){for(const s of SB){if(onWall(s,0.85,0.85,2.1,0,(w,d)=>fShower(w,d))||onWall(s,0.85,0.85,2.1,edgeLen(s)-0.85,(w,d)=>fShower(w,d)))break;}
    for(const s of SB)if(onWall(s,0.4,0.66,0.8,null,()=>fToilet()))break;for(const s of SB)if(onWall(s,0.5,0.45,1.8,null,()=>fBasin()))break;
    for(const s of sidesByLen(R))if(onWall(s,0.6,0.1,1.3,null,(w)=>fTowel(w,R)))break;
    for(let tr=0;tr<20;tr++){const u=I.u0+0.2+R()*(Wd-1.0),v=I.v0+0.2+R()*(Dd-0.8);if(rFree([u,v,u+0.7,v+0.45])){PF={ou:u,ov:v,k:0};RB("fab",0,0,0,0.7,0.012,0.45,0.006,C3(pk2(R,[0xe8e4dc,0x8aa8c8,0x6a8a7a,0xc8a890])),{n:1});break;}}
    return;}
  if(t==="ofi"){if(area>40){const pod=(u,v)=>{const f=[u-0.3,v-1.15,u+3.1,v+2.55];if(!rFree(f))return false;RMI.blk.push(f);
      for(const [du,dv,k] of [[1.4,0.7,2],[2.8,0.7,2],[0,0.7,0],[1.4,0.7,0]]){PF={ou:u+du,ov:v+dv,k};fDesk(1.4,0.7,lit&&R()<0.6,R);const p=pmap(0.48,0.75);PF={ou:p[0],ov:p[1],k};fOChair(F);}return true;};
      let np=0;for(let u=I.u0+1.3;u+3.1<I.u1-1.1;u+=4.2)for(let v=I.v0+2.0;v+2.6<I.v1-1.0;v+=4.6)if(np<2&&pod(u,v))np++;}
    for(let n=0;n<6;n++){let ok=false;for(const s of SB){if(onWall(s,1.4,0.7,0.76,null,(w,d)=>{fDesk(w,d,lit&&R()<0.5,R);const pf=PF,p=pmap(0.48,0.75);PF={ou:p[0],ov:p[1],k:pf.k};fOChair(F);})){ok=true;break;}}if(!ok)break;}
    onWall(SB[0],0.9,0.33,1.82,null,(w)=>fShelf(w,R));onWall(SB[1],0.8,0.45,1.1,null,(w,d)=>fCabinet(w,1.1,d,C3(0xd8d8d4)));
    if(area>30){const T=C3(0xd8d4cc);for(let tr=0;tr<30;tr++){const u=I.u0+1+R()*(Wd-2-2.4),v=I.v0+1+R()*(Dd-2-1.1),f=[u-0.7,v-0.7,u+2.4+0.7,v+1.1+0.7];if(!rFree(f))continue;RMI.blk.push(f);PF={ou:u,ov:v,k:0};fTable(2.4,1.1,0.74,T,C3(0x3a3a3c));
      for(let x=0.2;x<2.2;x+=0.75){PF={ou:u+x+0.46,ov:v-0.08,k:2};fOChair(F);PF={ou:u+x,ov:v+1.18,k:0};fOChair(F);}break;}
      for(const s of sidesByLen(R))if(onWall(s,2.4,0.1,2.1,null,(w)=>fBoard(w)))break;}
    plantCorner(area>20?2:1);return;}
  if(t==="aula"){let Bd=null;for(const s of SB){Bd=onWall(s,Math.min(3.6,edgeLen(s)-1),0.1,2.1,"c",(w)=>fBoard(w));if(Bd)break;}if(!Bd)return;
    const s=Bd.s,L=edgeLen(s),deep=s<2?Dd:Wd,T=C3(0xc8a878),M=C3(0x3a3a3c),P=C3(pk2(R,[0x2a5a8a,0x3a6a4a,0x8a3a2a,0x3a3a40]));
    {const pf=wallPF(I,s,0);PF=pf;const p=pmap(Math.max(0.3,Bd.at-1.5)+1.2,1.45);freeAt(p[0],p[1],(pf.k+2)%4,1.2,0.6,(w,d)=>fDesk(w,d,false,R));}
    for(let row=0;row<8;row++){const z=2.0+row*1.05;if(z+0.9>deep-0.3)break;for(let x=0.5;x+0.6<L-0.4;x+=0.95){const pf=wallPF(I,s,0);PF=pf;const p=pmap(x,z);
      freeAt(p[0],p[1],pf.k,0.6,0.45,(w,d)=>{fSchoolDesk(w,d,T,M);const q=pmap(0.52,0.85);PF={ou:q[0],ov:q[1],k:(PF.k+2)%4};fSchoolChair(P,M);});}}
    return;}
  if(t==="hosp"){for(let n=0;n<6;n++){let ok=false;for(const s of [0,1,2,3]){if(onWall(s,1.9,2.1,1.05,null,(w,d)=>{fHospBed(n%2===0);const pf=PF,p=pmap(1.45,0);PF={ou:p[0],ov:p[1],k:pf.k};fCabinet(0.4,0.78,0.42,C3(0xe8eaec));})){ok=true;break;}}if(!ok)break;}return;}
  if(t==="shop"){const T=C3(pk2(R,APAL.wood));for(const s of SB)if(onWall(s,2.0,0.6,1.1,null,(w,d)=>{fCounter(w,d,T);RB("dark",w-0.55,1.1,0.12,w-0.15,1.16,0.42,0.02,C3(0x1a1a1c));RB("porc",w-0.5,1.16,0.2,w-0.2,1.34,0.23,0.01,C3(0x121214),{rx:0.25});}))break;
    for(let tr=0;tr<60;tr++){const u=I.u0+1.1+R()*(Wd-2.2-2.4),v=I.v0+1.1+R()*(Dd-2.2-0.6),f=[u-1.0,v-1.0,u+2.4+1.0,v+0.6+1.0];if(!rFree(f))continue;RMI.blk.push(f);PF={ou:u,ov:v,k:0};fGondola(2.4,R);}
    for(let n=0;n<6;n++){let ok=false;for(const s of sidesByLen(R))if(onWall(s,1.8,0.42,1.8,null,(w)=>fGondola(w,R,true))){ok=true;break;}if(!ok)break;}return;}
  if(t==="merc"){for(let u=I.u0+2;u+2.4<I.u1-2;u+=4.4)for(let v=I.v0+2.5;v+1.0<I.v1-2;v+=4.2){const f=[u-0.2,v-0.3,u+2.6,v+1.9];if(!rFree(f))continue;RMI.blk.push(f);PF={ou:u,ov:v,k:0};fStall(2.4,1.0,R);}return;}
  if(t==="teatro"){const st=Math.min(8,Dd*0.25),sw=Math.min(Wd-4,36),su=(I.u0+I.u1)/2-sw/2,RC=C3(0x7a1a22),ch=Math.min(9,RMI.lv.ch-0.2);
    alb("wood",su,PY,I.v1-st,su+sw,PY+1.0,I.v1,C3(0x6a4a30));acol(su,PY,I.v1-st,su+sw,PY+1.0,I.v1);alb("dark",su,PY+0.02,I.v1-st-0.01,su+sw,PY+0.98,I.v1-st,C3(0x1a1416));
    for(const u of [su-0.5,su+sw*0.12,su+sw*0.78,su+sw+0.5-sw*0.1]){PF={ou:u,ov:I.v1-st-0.25,k:0};fDrape(sw*0.1,ch,RC);}
    PF={ou:su-0.5,ov:I.v1-st-0.4,k:0};fDrape(sw+1,1.4,cmul(RC,0.9),ch-1.4);
    const n=Math.floor((sw/2-1.2)/0.55);for(let v=I.v1-st-3.2;v>I.v0+3;v-=0.95){for(const side of [0,1]){const u=side?(I.u0+I.u1)/2+0.6:(I.u0+I.u1)/2-0.6-n*0.55;PF={ou:u,ov:v,k:0};fSeatRow(n,RC);}}
    alit(0xffe0b0,(I.u0+I.u1)/2,PY+6,I.v1-st/2,1.0);return;}
  if(t==="lobby"||t==="hall"&&r.big){const T=C3(0x3a3a40);for(const s of SB)if(onWall(s,3.0,0.7,1.1,"c",(w,d)=>fCounter(w,d,T)))break;
    for(let n=0;n<3;n++)for(const s of sidesByLen(R))if(onWall(s,1.8,0.5,0.5,null,(w,d)=>fBench(w,d)))break;plantCorner(2,1.4);return;}
  if(t==="nave"){for(let n=0;n<4;n++)for(const s of SB)if(onWall(s,2.0,0.5,1.85,null,(w)=>fLocker(w)))break;
    for(const s of SB)if(onWall(s,2.4,0.75,0.95,null,(w,d)=>{fTable(w,d,0.92,C3(0x6a5a4a),C3(0x3a3a3a));RB("met",0.2,0.92,0.15,0.6,1.1,0.45,0.01,C3(0xa83a2a));RB("wood",1.2,0.92,0.1,1.9,0.96,0.3,0.004,C3(0xb08a5a),{n:1});}))break;return;}}
/* ---- planos ---- */
function opAdd(b,s,l,a0,a1,y0,y1,t,x){const lv=b.lv[l];b.op.push(Object.assign({s,l,a0,a1,Y0:lv.y+y0,Y1:lv.y+y1,t},x||{}));}
function finishOps(b,R,dmg){for(const o of b.op){o.sd=R()*100;const ac=(o.a0+o.a1)/2,m=b.tk+0.5,pt=o.s==="f"?[ac,m]:o.s==="b"?[ac,b.D-m]:o.s==="l"?[m,ac]:[b.W-m,ac],r=roomOf(b,o.l,pt[0],pt[1]);o.lit=!!(r&&r.lit);
  if(dmg&&(o.t==="w"||o.t==="s"))o.br=R()<0.55?2:1;if(dmg&&o.t[0]==="d")o.open=0.5;}}
function planCasa(W,D,two,R,dmg){const tk=0.2,FH=2.7,CH=2.45,y0=0.15,b={W,D,tk,lv:[],op:[],flights:[],plates:[],rails:[]};
  const occ=!dmg&&R()<0.55,big=W>=9,Wl=big?W-3.0:W,vB=4.4;
  const L0={y:y0,ch:CH,fh:FH,holes:[],blk:two?[[0.1,0.2,1.35,4.3]]:[],rooms:[{t:"liv",u0:0,u1:Wl,v0:0,v1:vB},{t:"kit",u0:0,u1:3.0,v0:vB,v1:D},{t:"bat",u0:3.0,u1:4.6,v0:vB,v1:D},{t:"bed",u0:4.6,u1:W,v0:vB,v1:D}],
    parts:[{o:"u",at:vB,a0:0,a1:W,doors:[{c:two?2.05:1.5,w:1.1,arch:1},{c:3.8,w:0.7},{c:5.42,w:0.8}]},{o:"v",at:3.0,a0:vB,a1:D},{o:"v",at:4.6,a0:vB,a1:D}]};
  if(big){L0.rooms.push({t:"bed",u0:Wl,u1:W,v0:0,v1:vB,kids:1});L0.parts.push({o:"v",at:Wl,a0:0,a1:vB,doors:[{c:3.7,w:0.8}]});}
  b.lv.push(L0);
  const df=two?1.6:1.0,lw0=two?3.0:2.4;
  opAdd(b,"f",0,df,df+0.9,0,2.05,"d",{cano:1,dc:pk2(R,[0x5a3a26,0x3a2a22,0x2a3a4a,0x6a2a22,0x7a6a5a,0x8a8478])});
  opAdd(b,"f",0,lw0,Math.min(Wl-0.5,lw0+2.0),0.7,2.1,"w",{rj:1});if(big)opAdd(b,"f",0,Wl+0.6,W-0.6,0.9,2.1,"w",{rj:1});
  opAdd(b,"b",0,0.8,2.2,1.0,2.1,"w",{rj:1});opAdd(b,"b",0,3.5,4.1,1.5,2.05,"w",{rj:1});opAdd(b,"b",0,5.3,Math.min(W-0.7,6.9),0.9,2.1,"w",{rj:1});
  if(!two&&R()<0.5)opAdd(b,"l",0,1.4,2.8,0.9,2.1,"w",{rj:1});if(big&&R()<0.6)opAdd(b,"r",0,1.2,2.4,0.9,2.1,"w",{rj:1});
  if(two){b.lv.push({y:y0+FH,ch:CH,fh:FH,holes:[{u0:0.2,u1:1.15,v0:0.98,v1:3.86}],blk:[],
      rooms:[{t:"esc",u0:0,u1:1.25,v0:0,v1:vB},{t:"hall",u0:0,u1:W,v0:vB,v1:5.5},{t:"bed",u0:1.25,u1:W,v0:0,v1:vB},{t:"bat",u0:0,u1:2.0,v0:5.5,v1:D},{t:"bed",u0:2.0,u1:W,v0:5.5,v1:D,kids:1}],
      parts:[{o:"v",at:1.25,a0:0,a1:vB},{o:"u",at:vB,a0:1.25,a1:W,doors:[{c:2.4,w:0.8}]},{o:"u",at:5.5,a0:0,a1:W,doors:[{c:0.95,w:0.7},{c:3.0,w:0.8}]},{o:"v",at:2.0,a0:5.5,a1:D}]});
    opAdd(b,"f",1,0.4,1.0,1.2,2.0,"w");opAdd(b,"f",1,(1.25+W)/2-0.9,(1.25+W)/2+0.9,0.9,2.1,"w");opAdd(b,"b",1,0.7,1.3,1.5,2.05,"w");opAdd(b,"b",1,3.4,Math.min(W-0.7,5.2),0.9,2.1,"w");
    b.flights.push({u0:0.22,u1:1.13,v0:0.5,dir:1,y:y0,n:15,rise:FH/15,run:0.24,thin:false,mat:"stuc",col:0xe6e0d4,cap:1});
    b.rails.push({u:1.15,va:0.5,ya:y0+FH/15,vb:0.5+14*0.24,yb:y0+FH,c:0x3a2a20});b.bands=[y0+FH-0.22];}
  for(const lv of b.lv)for(const r of lv.rooms){r.lit=occ&&R()<0.55;r.pc=r.t==="bat"?0xf4f4f2:pk2(R,APAL.pint);}
  finishOps(b,R,dmg);for(const o of b.op)if(o.cano)o.lit=occ;
  b.wtop=b.top=y0+(b.lv.length-1)*FH+CH+0.2;b.occ=occ;return b;}
function planBloque(nf,R,dmg){const Wa=7.8,Ws=2.8,W=2*Wa+Ws,D=9.2,tk=0.2,FH=2.6,CH=2.35,y0=0.15,b={W,D,tk,lv:[],op:[],flights:[],plates:[],rails:[],bands:[]};
  const nr=16,rise=FH/nr,run=0.27,fl=(nr/2-1)*run,vE=1.5+fl+1.3;
  for(let i=0;i<nf;i++){const L={y:y0+i*FH,ch:CH,fh:FH,holes:[],blk:[],rooms:[],parts:[]};b.lv.push(L);
    for(const m of [0,1]){const occ=!dmg&&R()<0.62,M=(u0,u1)=>m?[W-u1,W-u0]:[u0,u1],mc=c=>m?W-c:c,RM=(t,u0,u1,v0,v1)=>{const [a,c]=M(u0,u1);L.rooms.push({t,u0:a,u1:c,v0,v1,lit:occ&&R()<0.55,pc:t==="bat"?0xf4f4f2:pk2(R,APAL.pint)});};
      RM("liv",0,Wa,0,4.4);RM("kit",0,3.0,4.4,D);RM("bat",3.0,4.6,4.4,D);RM("bed",4.6,Wa,4.4,D);
      L.parts.push({o:"u",at:4.4,a0:M(0,Wa)[0],a1:M(0,Wa)[1],doors:[{c:mc(1.5),w:1.1,arch:1},{c:mc(3.8),w:0.7},{c:mc(5.42),w:0.8}]},{o:"v",at:mc(3.0),a0:4.4,a1:D},{o:"v",at:mc(4.6),a0:4.4,a1:D},{o:"v",at:mc(Wa),a0:0,a1:D,doors:[{c:0.9,w:0.9,ent:1}]});
      const A=(a0,a1)=>m?[W-a1,W-a0]:[a0,a1],rj=i===0?{rj:1}:{};
      for(const [a0,a1] of [[1.0,2.8],[4.2,6.6]])opAdd(b,"f",i,...A(a0,a1),0.9,2.1,"w",rj);
      opAdd(b,"b",i,...A(0.8,2.2),1.0,2.1,"w",rj);opAdd(b,"b",i,...A(3.5,4.1),1.5,2.05,"w",rj);opAdd(b,"b",i,...A(5.2,6.8),0.9,2.1,"w",rj);
      opAdd(b,m?"r":"l",i,1.2,3.0,0.9,2.1,"w",rj);}
    L.rooms.push({t:"esc",u0:Wa,u1:W-Wa,v0:0,v1:vE,nofl:i>0?1:0,pc:0xe8e4dc,lit:i===0});L.parts.push({o:"u",at:vE,a0:Wa,a1:W-Wa});
    opAdd(b,"f",i,Wa+0.1,W-Wa-0.1,0,CH,"o",i>0?{rail:1}:{});
    if(i>0){b.plates.push({u0:Wa+0.05,u1:W-Wa-0.05,v0:0,v1:1.5,y:L.y});b.bands.push(L.y-0.12);}
    if(i<nf-1){const y=L.y;b.flights.push({u0:Wa+0.12,u1:Wa+1.32,v0:1.5,dir:1,y,n:nr/2,rise,run,thin:true,mat:"conc"},{u0:Wa+1.48,u1:W-Wa-0.12,v0:1.5+fl,dir:-1,y:y+FH/2,n:nr/2,rise,run,thin:true,mat:"conc"});
      b.plates.push({u0:Wa+0.05,u1:W-Wa-0.05,v0:1.5+fl,v1:vE-0.05,y:y+FH/2});
      b.rails.push({u:Wa+1.4,va:1.5,ya:y+rise,vb:1.5+fl,yb:y+FH/2},{u:Wa+1.4,va:1.5+fl,ya:y+FH/2+rise,vb:1.5,yb:y+FH});}}
  finishOps(b,R,dmg);b.top=y0+(nf-1)*FH+CH+0.25;b.wtop=b.top+0.6;b.tanks=[[Wa/2,D/2],[W-Wa/2,D/2]];return b;}
function planEdif(W,D,nf,o,R){const tk=0.3,FH=o.fh||3.6,CH=FH-0.45,y0=0.15,kind=o.kind||"ofi",b={W,D,tk,lv:[],op:[],flights:[],plates:[],rails:[],pil:[],bands:[]};
  const pocc=o.dmg?0:(o.occ!=null?o.occ:0.4),hasSt=nf>1&&D>=12,SW=hasSt?3.4:0,cv0=hasSt?D/2-1.1:0,cv1=hasSt?D/2+1.1:0,uS=SW,n=Math.max(1,Math.round((W-uS)/(o.mod||7.2))),mw=(W-uS)/n;
  const nr=Math.round(FH/0.17/2)*2,rise=FH/nr,nh=nr/2,run=0.28,fl=(nh-1)*run,vMid=cv1+fl,vE=Math.min(D-tk,vMid+1.45),back=hasSt&&D-tk-vE>1.2;
  const lit=()=>R()<pocc,pc=()=>pk2(R,APAL.pint),A=new Set([0,W]);
  for(let i=0;i<nf;i++){const L={y:y0+i*FH,ch:CH,fh:FH,holes:[],blk:[],rooms:[],parts:[]},kt=i===0&&o.g?o.g:kind;b.lv.push(L);
    if(!hasSt){L.rooms.push({t:kt,u0:0,u1:W,v0:0,v1:D,big:1,lit:lit(),pc:pc(),ch:CH});
      const nb=Math.max(1,Math.round(W/6)),bw=W/nb,tall=FH>5.5,nd=Math.max(1,Math.round(W/16));
      for(let j=0;j<nb;j++){const a=j*bw;A.add(a);const door=i===0&&(j===Math.floor(nb/2)||(nd>1&&j%Math.ceil(nb/nd)===0&&j>0));
        if(door)opAdd(b,"f",i,a+bw/2-1.0,a+bw/2+1.0,0,Math.min(CH-0.3,3.0),o.garage?"g":"d2",{cano:o.garage?0:1});
        else opAdd(b,"f",i,a+bw/2-Math.min(1.4,bw/2-0.6),a+bw/2+Math.min(1.4,bw/2-0.6),tall?FH*0.5:0.9,CH-0.45,"w",i===0&&!tall?{rj:1}:{});
        opAdd(b,"b",i,a+bw/2-Math.min(1.2,bw/2-0.6),a+bw/2+Math.min(1.2,bw/2-0.6),tall?FH*0.5:1.0,CH-0.45,"w");}
      const ns=Math.max(1,Math.round(D/6)),bs=D/ns;for(let j=0;j<ns;j++)for(const s of "lr")opAdd(b,s,i,j*bs+bs/2-Math.min(1.2,bs/2-0.6),j*bs+bs/2+Math.min(1.2,bs/2-0.6),tall?FH*0.5:1.0,CH-0.45,"w");
      if(W>16&&D>16&&i===0){b.colsG=[];const cx=Math.max(1,Math.round(W/7.2)),cz=Math.max(1,Math.round(D/7.2));for(let x=1;x<cx;x++)for(let z=1;z<cz;z++)b.colsG.push([x*W/cx,z*D/cz]);}
      continue;}
    L.rooms.push({t:"esc",u0:0,u1:SW,v0:0,v1:vE,nofl:i>0?1:0,lit:R()<0.5,pc:0xe8e4dc});
    if(back){L.rooms.push({t:kind==="shop"?"ofi":kind,u0:0,u1:SW,v0:vE,v1:D,lit:lit(),pc:pc()});L.parts.push({o:"u",at:vE,a0:0,a1:SW},{o:"v",at:SW,a0:vE,a1:D,doors:[{c:(vE+D)/2,w:0.9}]});}
    L.parts.push({o:"v",at:SW,a0:0,a1:back?vE:D,doors:[{c:(cv0+cv1)/2,w:2.0,arch:1,h:2.4}]});
    L.rooms.push({t:"hall",u0:uS,u1:W,v0:cv0,v1:cv1,lit:R()<0.6,pc:0xeae6de});
    const fd=[],bd=[];
    for(let j=0;j<n;j++){const u0=uS+j*mw,u1=u0+mw,kb=kt==="shop"?"ofi":kt;L.rooms.push({t:kt,u0,u1,v0:0,v1:cv0,lit:lit(),pc:pc()},{t:kb,u0,u1,v0:cv1,v1:D,lit:lit(),pc:pc()});
      fd.push({c:u0+1.0,w:0.9});bd.push({c:u0+1.0,w:0.9});if(j>0)L.parts.push({o:"v",at:u0,a0:0,a1:cv0},{o:"v",at:u0,a0:cv1,a1:D});
      const nb=Math.max(1,Math.round(mw/3.6)),bw=mw/nb;
      for(let k=0;k<nb;k++){const a=u0+k*bw,ww=Math.min(2.2,bw-1.2);A.add(a);
        if(i===0&&kt==="shop"){if(k===0)opAdd(b,"f",i,a+0.5,a+2.1,0,2.5,"d2",{});else opAdd(b,"f",i,a+0.4,a+bw-0.4,0.45,CH-0.5,"s",{});}
        else opAdd(b,"f",i,a+bw/2-ww/2,a+bw/2+ww/2,0.9,CH-0.45,"w",i===0?{rj:1}:{});
        opAdd(b,"b",i,a+bw/2-ww/2,a+bw/2+ww/2,0.9,CH-0.45,"w",i===0?{rj:1}:{});}
      if(i===0&&kt==="shop"&&nb===1)opAdd(b,"f",i,u0+2.4,u1-0.4,0.45,CH-0.5,"s",{});}
    A.add(uS);L.parts.push({o:"u",at:cv0,a0:uS,a1:W,doors:fd},{o:"u",at:cv1,a0:uS,a1:W,doors:bd});
    for(const [v0,v1] of [[0,cv0],[cv1,D]]){const ns=Math.max(1,Math.round((v1-v0)/3.6)),bs=(v1-v0)/ns;for(let k=0;k<ns;k++){const ww=Math.min(2.0,bs-1.2);if(ww>0.7)opAdd(b,"r",i,v0+k*bs+bs/2-ww/2,v0+k*bs+bs/2+ww/2,0.9,CH-0.45,"w",i===0?{rj:1}:{});}}
    if(cv0>2.2)opAdd(b,"l",i,0.7,cv0-0.5,0.9,CH-0.45,"w",i===0?{rj:1}:{});
    if(i===0)opAdd(b,"f",i,0.7,SW-0.7,0,2.5,"d2",{cano:1});else opAdd(b,"f",i,0.9,SW-0.9,0.9,CH-0.45,"w");
    if(i>0){b.plates.push({u0:tk,u1:SW-0.05,v0:tk,v1:cv1,y:L.y});b.bands.push(L.y-0.3);}
    if(i<nf-1){const y=L.y;b.flights.push({u0:tk+0.08,u1:tk+1.33,v0:cv1,dir:1,y,n:nh,rise,run,thin:true,mat:"conc"},{u0:tk+1.55,u1:SW-0.12,v0:vMid,dir:-1,y:y+FH/2,n:nh,rise,run,thin:true,mat:"conc"});
      b.plates.push({u0:tk,u1:SW-0.05,v0:vMid,v1:vE-0.05,y:y+FH/2});
      b.rails.push({u:tk+1.44,va:cv1,ya:y+rise,vb:vMid,yb:y+FH/2},{u:tk+1.44,va:vMid,ya:y+FH/2+rise,vb:cv1,yb:y+FH});}}
  finishOps(b,R,o.dmg);b.top=y0+(nf-1)*FH+CH+0.35;b.wtop=b.top+(o.roof==="none"?0:1.0);
  if(o.deco!==false){for(const a of A)for(const s of "fb")b.pil.push([s,a]);}
  if(hasSt)b.pent=[0,cv0,SW,vE];b.tanks=W>20&&o.roof!=="none"?[[W*0.7,D*0.35]]:null;return b;}
/* ---- constructores públicos ---- */
function lotParts(b,R){const L=b.lot;if(!L)return;const sb=L.sb,gl=L.gl,gr=L.gr,W=b.W,fv=-sb+0.12,door=b.op.find(o=>o.t==="d"&&o.s==="f"),g0=door?door.a0-0.15:W/2-0.6,g1=door?door.a1+0.15:W/2+0.6;
  const WC=L.wc,PC=C3(0xd8d4cc),RC=C3(L.rc),u0=-gl+0.05,u1=W+gr-0.05;
  // antejardín (pasto) y camino
  {const a=WP(u0,0,-sb+0.2),c=WP(u1,0,-0.2);topq((a[0]+c[0])/2,0.172,(a[2]+c[2])/2,Math.abs(c[0]-a[0]),Math.abs(c[2]-a[2]),"g|"+hx(pk([0x2a4a24,0x3a5228,0x4a4a2a,0x2e3e26])));}
  alb("conc",g0+0.1,0,-sb+0.2,g1-0.1,0.035,-0.6,C3(0xa8a49c));
  // muro bajo + pilares + reja, con portón alineado a la puerta
  const seg_=(a0,a1)=>{if(a1-a0<0.2)return;alb("stuc",a0,0,fv-0.08,a1,0.6,fv+0.08,WC);alb("conc",a0-0.02,0.6,fv-0.1,a1+0.02,0.65,fv+0.1,PC);
    const n=Math.max(1,Math.round((a1-a0)/2.4));for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;alb("stuc",a-0.15,0,fv-0.15,a+0.15,1.78,fv+0.15,WC);alb("conc",a-0.18,1.78,fv-0.18,a+0.18,1.84,fv+0.18,PC);}
    lq("reja",[a0,0.65,fv],[a1,0.65,fv],[a1,1.72,fv],[a0,1.72,fv],RC);alb("met",a0,1.68,fv-0.02,a1,1.72,fv+0.02,RC);acol(a0,0,fv-0.15,a1,1.84,fv+0.15);};
  seg_(u0,g0);seg_(g1,u1);
  {const gw=g1-g0,ang=1.1,p=[g0,fv],e=[g0+Math.cos(ang)*gw,fv+Math.sin(ang)*gw];lq("reja",[p[0],0.08,p[1]],[e[0],0.08,e[1]],[e[0],1.72,e[1]],[p[0],1.72,p[1]],RC);aseg("met",[p[0],1.72,p[1]],[e[0],1.72,e[1]],0.04,RC);aseg("met",[e[0],0.08,e[1]],[e[0],1.72,e[1]],0.04,RC);}
  // deslinde lateral
  if(L.side){alb("stuc",u0-0.05,0,fv,u0+0.07,0.9,0,WC);acol(u0-0.05,0,fv,u0+0.07,0.9,0);}}
function casa(cx,cz,face,o){const two=!!o.two,W=o.W,D=two?8.6:8.2,R=aRand(o.seed),b=planCasa(W,D,two,R,o.dmg);Object.assign(b,{cx,cz,face,seed:o.seed,kind:"casa",dmg:o.dmg,lot:o.lot});
  const brick=R()<0.3;b.ext={mat:brick?"brick":"stuc",col:brick?C3(0xf4eee8):C3(pk2(R,APAL.ext)),pl:C3(pk2(R,[0x8a8680,0x6a6660,0x9a8a7a,0x5a5a5e]))};if(o.dmg)b.ext.col=cmul(b.ext.col,0.5);
  const zinc=R()<0.6;b.roof={t:"gable",mat:zinc?"zinc":"teja",col:zinc?C3(pk2(R,[0xd0d4d8,0xa84a3a,0x4a7a5a,0x8a3a2a,0xb8bcc0,0x3a5a7a])):C3(0xffffff),p:zinc?0.3:0.45};
  if(o.lot){o.lot.wc=brick?C3(0xe8e2da):b.ext.col;o.lot.rc=pk2(R,[0x1e2024,0x2a3a2a,0x3a2a22,0xe8e8e8]);}b.extra=lotParts;return regB(b);}
function bloque(cx,cz,face,o){const R=aRand(o.seed),b=planBloque(o.nf||4,R,o.dmg);Object.assign(b,{cx,cz,face,seed:o.seed,kind:"bloque",dmg:o.dmg});
  b.ext={mat:"stuc",col:C3(pk2(R,[0xe8d8b8,0xd8c8a8,0xc8d4d0,0xe0c4b0,0xd4d8c4,0xeadcc8,0xbcc8d4])),pl:C3(0x7a7670)};if(o.dmg)b.ext.col=cmul(b.ext.col,0.5);
  b.bandc=cmul(b.ext.col,0.85);b.roof={t:"flat"};return regB(b);}
function edificio(cx,cz,w,d,nf,face,o){o=o||{};const seed=o.seed||((Math.round(cx*31)*7919+Math.round(cz*17)*104729)|0),R=aRand(seed),ns=face==="n"||face==="s",W=ns?w:d,D=ns?d:w,b=planEdif(W,D,nf,o,R);
  Object.assign(b,{cx,cz,face,seed,kind:o.kind,noDet:!!o.noDet,noInt:!!o.noInt,dmg:o.dmg});
  const mat=o.mat||pk2(R,["conc","stuc","brick","stuc"]);b.ext={mat,col:mat==="brick"?C3(0xf0e8e0):C3(o.col||pk2(R,[0xd8d4cc,0xe8dcc0,0xc8ccd0,0xe0d0b8,0xbfc4bc,0xd8c4a8])),pl:C3(0x6a6a6a)};if(o.dmg)b.ext.col=cmul(b.ext.col,0.5);
  b.roof={t:"flat"};return regB(b);}

/* ================= ARQ · relleno de manzanas con casas, bloques y edificios reales ================= */
function arqSeed(){return (rng()*1e9)|0;}
function arqRowCasas(a0,a1,face,fix,mix){const span=a1-a0;if(span<9)return;let n=Math.max(1,Math.round(span/11.2));const lw=span/n;
  const rev=face==="n"||face==="w";
  for(let i=0;i<n;i++){const la=a0+i*lw;
    if(mix&&i+1<n&&rng()<0.15&&2*lw>=20.5){const ac=la+lw,bd=9.2,sb=3.2,pos=face==="s"?[ac,fix+sb+bd/2]:face==="n"?[ac,fix-sb-bd/2]:face==="w"?[fix+sb+bd/2,ac]:[fix-sb-bd/2,ac];
      bloque(pos[0],pos[1],face,{nf:rng()<0.5?3:4,seed:arqSeed(),dmg:rng()<0.18});i++;continue;}
    if(lw<8.8)continue;const two=rng()<0.3,dmg=rng()<0.22,D=two?8.6:8.2,W=Math.max(8,Math.min(10.5,lw-rn(1.4,2.6),lw-0.7));
    const ac=la+lw/2+rn(-1,1)*Math.max(0,(lw-W)/2-0.5),before=ac-W/2-la,after=la+lw-(ac+W/2),sb=3;
    const pos=face==="s"?[ac,fix+sb+D/2]:face==="n"?[ac,fix-sb-D/2]:face==="w"?[fix+sb+D/2,ac]:[fix-sb-D/2,ac];
    casa(pos[0],pos[1],face,{W,two,dmg,seed:arqSeed(),lot:{sb,gl:rev?after:before,gr:rev?before:after,side:1}});}}
function fillBlock(x0,x1,z0,z1,q,kind,style){lotSlab(x0,x1,z0,z1,q);const W=x1-x0,D=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
  if(W<14||D<14)return;
  if(kind==="blocks"){const alongX=W>=D,L=alongX?W:D,S=alongX?D:W,cen=q===0;
    const bw=cen?24:18.4,bd=cen?14:9.2,gap=cen?4:7,sb=cen?1.2:4,n=Math.max(1,Math.floor((L-6+gap)/(bw+gap))),tot=n*bw+(n-1)*gap;
    const sides=S>=2*(sb+bd)+10?[0,1]:[rng()<0.5?0:1];
    for(const r of sides){const face=alongX?(r?"n":"s"):(r?"e":"w"),off=r?S/2-sb-bd/2:-S/2+sb+bd/2;
      for(let i=0;i<n;i++){const t=-tot/2+bw/2+i*(bw+gap),bx=alongX?cx+t:cx+off,bz=alongX?cz+off:cz+t;
        if(cen)edificio(bx,bz,alongX?bw:bd,alongX?bd:bw,5+Math.floor(rng()*3),face,{fh:2.9,kind:"res",g:"shop",seed:arqSeed(),dmg:rng()<0.15});
        else bloque(bx,bz,face,{nf:rng()<0.5?3:4,seed:arqSeed(),dmg:rng()<0.2});}}
    for(let i=0;i<n-1;i++){if(rng()<0.6){const t=-tot/2+bw+gap/2+i*(bw+gap);tree(alongX?cx+t:cx,alongX?cz:cz+t,rng()<0.3?"dead":"lush");}}
    return;}
  const sw=2.4,LD=15.5,mix=kind==="mix";
  const twoNS=D>=2*(sw+LD)+2,twoEW=W>=2*(sw+LD)+2+9;
  arqRowCasas(x0+sw,x1-sw,"s",z0+sw,mix);if(twoNS)arqRowCasas(x0+sw,x1-sw,"n",z1-sw,mix);
  if(twoEW&&twoNS){const a0=z0+sw+LD+1,a1=z1-sw-LD-1;arqRowCasas(a0,a1,"w",x0+sw,mix);arqRowCasas(a0,a1,"e",x1-sw,mix);}
  const iw=W-2*(sw+LD)-2,id=D-2*(sw+LD)-2;if(iw>6&&id>6&&twoNS){for(let i=0;i<Math.min(5,Math.floor(iw*id/180));i++)tree(cx+rn(-iw/2.4,iw/2.4),cz+rn(-id/2.4,id/2.4),rng()<0.3?"dead":"lush");
    dirt(cx,cz,iw*0.8,id*0.8);}}
/* ---- horizonte: muro invisible + barrio exterior de edificios (solo cáscara) ---- */
function arqRim(){const pad=14;
  for(const [x,z,w,d] of [[(WX0+WX1)/2,WZ0-3,WX1-WX0+12,6],[(WX0+WX1)/2,WZ1+3,WX1-WX0+12,6],[WX0-3,(WZ0+WZ1)/2,6,WZ1-WZ0+12],[WX1+3,(WZ0+WZ1)/2,6,WZ1-WZ0+12]])addBox(x,0,z,w,40,d,"b");
  const row=(a0,a1,fix,ax,face)=>{let a=a0;while(a<a1-20){const w=rn(22,32),d=rn(12,16),c=a+w/2,f=fix+(face==="n"||face==="e"?-1:1)*0;
      const off=d/2,bx=ax?c:(face==="e"?fix-off:fix+off),bz=ax?(face==="n"?fix-off:fix+off):c;
      edificio(bx,bz,ax?w:d,ax?d:w,5+Math.floor(rng()*4),face,{fh:2.7,kind:"res",noDet:1,seed:arqSeed(),occ:0.25,dmg:rng()<0.15});a+=w+rn(3,6);}};
  row(WX0-20,WX1+20,WZ0-pad,true,"n");row(WX0-20,WX1+20,WZ1+pad,true,"s");
  row(WZ0,WZ1,WX0-pad,false,"e");row(WZ0,WZ1,WX1+pad,false,"w");}

/* ================= MAIPÚ · mapa a escala (1 px de la referencia = 1,4 m; origen = cruce Pajaritos × 5 de Abril) ================= */
const CAMPS=[];
function addCamp(q,x,z,type,name,tint,count,scale,lvl,radius){CAMPS.push({id:CAMPS.length,q,x,z,radius:radius||9,type,name,tint,count,scale,lvl,active:false,slots:[]});}
function dimc(c,f){const m=v=>Math.min(255,v*f|0);return (m(c>>16&255)<<16)|(m(c>>8&255)<<8)|m(c&255);}
const CONC=[0x262c3a,0x2e2622,0x2c2620,0x2a2428,0x2c3038,0x1c2a20,0x2e2420,0x28243a];
const MAPLOTS=[];
function accOf(q){return parseInt(DIS[q].col.replace("#","0x"));}
function slab(x0,x1,z0,z1,col,h,tag){h=h||0.15;const cx=(x0+x1)/2,cz=(z0+z1)/2,k="p|"+hx(dimc(col,2.6));box(cx,0,cz,x1-x0,h,z1-z0,k,k,false);addBox(cx,0,cz,x1-x0,h,z1-z0,tag||"f");}
function stack(x,y,z,w,h,d,side,roof,cell){box(x,y,z,w,h,d,side,roof||side,false,cell);addBox(x,y,z,w,h,d,"b");}
function curbLine(x0,x1,z0,z1,col,y){const ek="r|"+hx(0x8a8c94),w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;y=y||0.16;topq(cx,y,z0+0.15,w,0.28,ek);topq(cx,y,z1-0.15,w,0.28,ek);topq(x0+0.15,y,cz,0.28,d,ek);topq(x1-0.15,y,cz,0.28,d,ek);}
function lotSlab(x0,x1,z0,z1,q,col){MAPLOTS.push([x0,x1,z0,z1,q]);slab(x0,x1,z0,z1,col||CONC[q]);curbLine(x0,x1,z0,z1,dimc(accOf(q),0.45));}
// caja rotada (eje Y) — para escombros, anillos y diagonales
function rbox(x,y,z,w,h,d,a,side,roof,coll){const c=Math.cos(a),s=Math.sin(a),hw=w/2,hd=d/2,y1=y+h;
  const P=(lx,yy,lz)=>[x+c*lx+s*lz,yy,z-s*lx+c*lz],N=(nx,nz)=>[c*nx+s*nz,-s*nx+c*nz];
  let n=N(0,1);quad(side,P(-hw,y,hd),P(hw,y,hd),P(hw,y1,hd),P(-hw,y1,hd),n[0],0,n[1],w/6,h/6);
  n=N(0,-1);quad(side,P(hw,y,-hd),P(-hw,y,-hd),P(-hw,y1,-hd),P(hw,y1,-hd),n[0],0,n[1],w/6,h/6);
  n=N(1,0);quad(side,P(hw,y,hd),P(hw,y,-hd),P(hw,y1,-hd),P(hw,y1,hd),n[0],0,n[1],d/6,h/6);
  n=N(-1,0);quad(side,P(-hw,y,-hd),P(-hw,y,hd),P(-hw,y1,hd),P(-hw,y1,-hd),n[0],0,n[1],d/6,h/6);
  quad(roof||side,P(-hw,y1,hd),P(hw,y1,hd),P(hw,y1,-hd),P(-hw,y1,-hd),0,1,0,1,1);
  if(coll){const ex=Math.abs(c)*hw+Math.abs(s)*hd,ez=Math.abs(s)*hw+Math.abs(c)*hd;addBox(x,y,z,ex*2,h,ez*2,"b");}}
// techo a dos aguas
function gable(x,y,z,w,d,h,key,alongX){key=key.replace(/^r\|/,"q|");const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,yt=y+h;
  if(alongX){const L=Math.hypot(d/2,h),ny=(d/2)/L,nz=h/L;
    quad(key,[x0,y,z1],[x1,y,z1],[x1,yt,z],[x0,yt,z],0,ny,nz,1,1);quad(key,[x1,y,z0],[x0,y,z0],[x0,yt,z],[x1,yt,z],0,ny,-nz,1,1);
    quad(key,[x1,y,z1],[x1,y,z0],[x1,yt,z],[x1,yt,z],1,0,0,1,1);quad(key,[x0,y,z0],[x0,y,z1],[x0,yt,z],[x0,yt,z],-1,0,0,1,1);}
  else{const L=Math.hypot(w/2,h),ny=(w/2)/L,nx=h/L;
    quad(key,[x1,y,z1],[x1,y,z0],[x,yt,z0],[x,yt,z1],nx,ny,0,1,1);quad(key,[x0,y,z0],[x0,y,z1],[x,yt,z1],[x,yt,z0],-nx,ny,0,1,1);
    quad(key,[x0,y,z1],[x1,y,z1],[x,yt,z1],[x,yt,z1],0,0,1,1,1);quad(key,[x1,y,z0],[x0,y,z0],[x,yt,z0],[x,yt,z0],0,0,-1,1,1);}}
/* ---- texto en letreros (sin marcas) ---- */
const TXT={};function txtTex(t,col){const k=t+col;if(TXT[k])return TXT[k];const c=mkCanvas(256,64),x=c.getContext("2d");
  x.fillStyle="#0a0618";x.fillRect(0,0,256,64);x.strokeStyle=col;x.lineWidth=4;x.strokeRect(4,4,248,56);
  x.fillStyle=col;x.textAlign="center";x.textBaseline="middle";let fs=40;x.font="bold "+fs+"px monospace";while(x.measureText(t).width>228&&fs>12){fs-=2;x.font="bold "+fs+"px monospace";}
  x.shadowColor=col;x.shadowBlur=6;x.fillText(t,128,34);return TXT[k]=nearest(new THREE.CanvasTexture(c));}
function tsign(t,col,x,y,z,face,w,h){const key="t|"+t+"|"+col,hw=w/2;
  if(face==="n")quad(key,[x-hw,y-h/2,z],[x+hw,y-h/2,z],[x+hw,y+h/2,z],[x-hw,y+h/2,z],0,0,1,1,1);
  else if(face==="s")quad(key,[x+hw,y-h/2,z],[x-hw,y-h/2,z],[x-hw,y+h/2,z],[x+hw,y+h/2,z],0,0,-1,1,1);
  else if(face==="e")quad(key,[x,y-h/2,z+hw],[x,y-h/2,z-hw],[x,y+h/2,z-hw],[x,y+h/2,z+hw],1,0,0,1,1);
  else quad(key,[x,y-h/2,z-hw],[x,y-h/2,z+hw],[x,y+h/2,z+hw],[x,y+h/2,z-hw],-1,0,0,1,1);
  const ci=parseInt(col.replace("#","0x")),gx=face==="e"?0.6:face==="w"?-0.6:0,gz=face==="n"?0.6:face==="s"?-0.6:0;glowAt(ci,x+gx,y,z+gz,w*1.4,h*2.4,0.3);lightAt(ci,x+gx*4,y,z+gz*4,0.6);}
/* ---- fortificaciones y escombros ---- */
const SANDK=roofKey(0x6a5a3e),SANDK2=roofKey(0x7a6a48),JERK=roofKey(0x7a7c84),DIRTK="g|"+hx(0x4a3424),CHARK=roofKey(0x221c1a);
function sandbags(x0,z0,x1,z1,rows){rows=rows||2;const L=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>=Math.abs(z1-z0),n=Math.max(1,Math.round(L/1.1));
  for(let r=0;r<rows;r++)for(let i=0;i<n;i++){const t=(i+0.5+(r%2)*0.5)/n;if(t>1)continue;const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;box(x,r*0.38,z,ax?1.0:0.62,0.38,ax?0.62:1.0,r%2?SANDK:SANDK2,r%2?SANDK:SANDK2,false);}
  const cx=(x0+x1)/2,cz=(z0+z1)/2;addBox(cx,0,cz,ax?L:0.8,rows*0.38,ax?0.8:L,"b");}
function jersey(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>=Math.abs(z1-z0),n=Math.max(1,Math.round(L/3.1));
  for(let i=0;i<n;i++){const t=(i+0.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,a=rn(-0.12,0.12);rbox(x,0,z,2.9,0.95,0.6,ax?a:Math.PI/2+a,JERK,JERK,false);
    if(i%2)flat(x,0.55,z,ax?2.0:0.64,0.14,ax?0.64:2.0,"e|"+hx(0xc8a020));}
  addBox((x0+x1)/2,0,(z0+z1)/2,ax?L:0.8,0.95,ax?0.8:L,"b");}
function wire(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>=Math.abs(z1-z0),n=Math.max(1,Math.round(L/2.6)),cx=(x0+x1)/2,cz=(z0+z1)/2,wk="r|"+hx(0x5a5a66);
  for(let i=0;i<=n;i++){const t=i/n;strip(x0+(x1-x0)*t,0,z0+(z1-z0)*t,0.12,1.3,0.12,0x3a3440);}
  for(const y of [0.45,0.85,1.2]){box(cx,y,cz,ax?L:0.05,0.05,ax?0.05:L,wk,wk,false);}
  for(let i=0;i<n*2;i++){const t=(i+0.5)/(n*2);box(x0+(x1-x0)*t,0.5+((i*7)%5)*0.15,z0+(z1-z0)*t,0.35,0.05,0.35,wk,wk,false);}
  addBox(cx,0,cz,ax?L:0.4,1.3,ax?0.4:L,"b");}
function rubble(x,z,r,n,y0){y0=y0||0;for(let i=0;i<n;i++){const a=rng()*6.283,d=Math.sqrt(rng())*r,s=rn(0.5,2.2)*(1-d/r*0.5),col=pk([0x4a4a52,0x3a3634,0x5a5048,0x2a2828,0x6a6058]);
    rbox(x+Math.cos(a)*d,y0,z+Math.sin(a)*d,s*rn(0.8,1.6),s*rn(0.3,0.8),s,rng()*3.14,roofKey(col),roofKey(dimc(col,1.15)),s>1.6);}
  if(rng()<0.5)for(let i=0;i<3;i++){const a=rng()*6.283;strip(x+Math.cos(a)*r*0.5,y0+rn(0.3,1.2),z+Math.sin(a)*r*0.5,0.12,rn(1.5,3.5),0.12,0x6a3a2a);}}
function dirt(x,z,w,d){topq(x,0.035,z,w,d,DIRTK);}
/* ---- fuego, humo, focos y parpadeos (se animan en updFX) ---- */
const FIRES=[],SMOKE=[],BEAMS=[],BLINK=[];let nSmoke=0;
const smokeTex=(function(){const c=mkCanvas(64,64),x=c.getContext("2d"),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,"rgba(255,255,255,.9)");g.addColorStop(.5,"rgba(255,255,255,.45)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
function fire(x,y,z,s,smoke){s=s||1;for(let i=0;i<3;i++)strip(x+rn(-0.6,0.6)*s,y,z+rn(-0.6,0.6)*s,rn(0.4,0.8)*s,rn(0.6,1.5)*s,rn(0.4,0.8)*s,pk([0xff5a10,0xff9a20,0xffd040]));
  glowAt(0xff6a10,x,y+1.2*s,z,5*s,5*s,0.55);lightAt(0xff6a20,x,y+1.6*s,z,0.9);LS[LS.length-1].fire=true;
  if(smoke!==false&&nSmoke<30){nSmoke++;const f={x,y:y+1.5*s,z,s,sp:[]};
    for(let i=0;i<5;i++)f.sp.push({ph:i/5,dx:rn(-1,1)});
    SMOKE.push(f);}
  FIRES.push({x,y,z});}
function beam(x,y,z,yaw,tilt,sweep,speed,col){const L=150,g=new THREE.CylinderGeometry(10,0.35,L,14,1,true);g.translate(0,L/2,0);
  const cols=[],p=g.attributes.position;for(let i=0;i<p.count;i++){const k=Math.pow(1-p.getY(i)/L,1.6);cols.push(k,k,k);}g.setAttribute("color",new THREE.Float32BufferAttribute(cols,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col||0xcfe6ff,vertexColors:true,transparent:true,opacity:0.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
  const pv=new THREE.Object3D();pv.position.set(x,y,z);pv.rotation.order="YXZ";pv.add(m);scene.add(pv);m.frustumCulled=false;
  strip(x,y-0.4,z,1.0,0.8,1.0,0xeaf6ff);glowAt(0xeaf6ff,x,y,z,5,5,0.7);lightAt(0xdfefff,x,y-2,z,0.8);
  BEAMS.push({pv,yaw,tilt,sweep,speed:speed||0.3,ph:rng()*6.28});}
function blinker(x,y,z,col,per){const m=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.5,0.5),new THREE.MeshBasicMaterial({color:col}));m.position.set(x,y,z);scene.add(m);
  const g=glow(col,4,4,0.8);g.position.set(x,y,z);scene.add(g);BLINK.push({m,g,per:per||1.2,ph:rng()});}
/* ---- vehículos y estructuras militares ---- */
function truck(x,z,ax,col,burnt){return;const k=roofKey(burnt?0x1a1816:(col||0x3a4a2a)),L=7.2,W=2.6,lx=ax==="x"?L:W,lz=ax==="x"?W:L;
  box(x,0,z,lx,2.6,lz,k,roofKey(burnt?0x141210:dimc(col||0x3a4a2a,1.2)),false);addBox(x,0,z,lx,2.6,lz,"b");
  const cx=ax==="x"?x+L/2+0.9:x,cz=ax==="x"?z:z+L/2+0.9;box(cx,0,cz,ax==="x"?1.8:W,2.0,ax==="x"?W:1.8,k,k,false);addBox(cx,0,cz,ax==="x"?1.8:W,2.0,ax==="x"?W:1.8,"b");
  if(burnt&&rng()<0.6)fire(x,2.6,z,0.9,rng()<0.5);else if(!burnt)strip(cx+(ax==="x"?0.92:0),0.9,cz+(ax==="z"?0.92:0),ax==="x"?0.06:1.6,0.3,ax==="x"?1.6:0.06,0xfff0c0);}
function tank(x,z,a){return;const k=roofKey(0x3a4430),k2=roofKey(0x2e3626);rbox(x,0.4,z,7.4,1.5,3.6,a,k,k2,true);rbox(x,0,z,7.8,0.8,3.8,a,roofKey(0x1a1c18),roofKey(0x1a1c18),false);
  rbox(x,1.9,z,3.6,1.1,2.8,a,k,k2,false);const c=Math.cos(a),s=Math.sin(a);rbox(x+c*3.6,2.35,z-s*3.6,4.6,0.3,0.3,a,k2,k2,false);}
function watchtower(x,z,h,beamYaw){const pk_=roofKey(0x3a2c22);for(const [dx,dz] of [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]]){box(x+dx,0,z+dz,0.3,h,0.3,pk_,pk_,false);}addBox(x,0,z,3.6,h,3.6,"b");
  box(x,h,z,4.4,0.3,4.4,pk_,pk_,false);sandbagsRing(x,z,h);box(x,h+2.2,z,4.8,0.25,4.8,roofKey(0x2a2420),roofKey(0x2a2420),false);
  for(const [dx,dz] of [[-2,-2],[2,-2],[-2,2],[2,2]])box(x+dx,h,z+dz,0.15,2.2,0.15,pk_,pk_,false);
  if(beamYaw!=null)beam(x,h+1.6,z,beamYaw,0.95,1.1,0.25);}
function sandbagsRing(x,z,y){for(const [dx,dz,w,d] of [[0,-2.05,4.4,0.5],[0,2.05,4.4,0.5],[-2.05,0,0.5,3.6],[2.05,0,0.5,3.6]])box(x+dx,y+0.3,z+dz,w,0.75,d,SANDK,SANDK,false);}
function tent(x,z,w,d,col,ax){const k=roofKey(col);box(x,0,z,w,1.2,d,k,k,false);addBox(x,0,z,w,1.6,d,"b");gable(x,1.2,z,w,d,1.5,k,ax!=="z");}
/* ---- casas y blocks residenciales ---- */
const HSTY=["s0","s1","s2","s3","s4","p0","p1","s0","s2"],ROOFC=[0x6a2a1a,0x7a3622,0x3a3a44,0x5a6068,0x4a3a2a,0x2a2a34,0x7a4a2a];
let nFire=0;
function house(x,z,w,d,face,hot){const dest=rng()<0.24;
  if(dest){const h=rn(1.2,3.2);box(x,0,z,w,h,d,CHARK,roofKey(0x1a1614),false);addBox(x,0,z,w,h,d,"b");mmAdd(x,z,w,d);
    if(rng()<0.5)rbox(x,h,z,w*1.05,0.3,d*0.7,rn(-0.4,0.4),roofKey(pk(ROOFC)),roofKey(pk(ROOFC)),false);
    rubble(x+rn(-2,2),z+rn(-2,2),Math.min(w,d)*0.6,6);
    if(hot&&nFire<70&&rng()<0.18){nFire++;fire(x,h,z,rn(0.9,1.4),true);}return;}
  const fl=rng()<0.65?1:2,h=fl*3+0.15;box(x,0,z,w,h,d,"w|"+pk(HSTY),roofKey(0x1a1824),true,[3.4,3.1]);mmAdd(x,z,w,d);
  {const ns=face==="n"||face==="s",sg=(face==="n"||face==="e")?1:-1,off=rn(-0.25,0.25)*(ns?w:d),dx=ns?x+off:x+sg*(w/2+0.04),dz=ns?z+sg*(d/2+0.04):z+off,dc=pk([0x3a2418,0x1e2a3a,0x4a1a1a,0x2a2a2a]);
    flat(dx,0.15,dz,ns?1.3:0.08,2.35,ns?0.08:1.3,"r|"+hx(0x6a6670));flat(dx+(ns?0:sg*0.03),0.15,dz+(ns?sg*0.03:0),ns?1.0:0.08,2.15,ns?0.08:1.0,"r|"+hx(dc));
    if(rng()<0.5){strip(dx+(ns?0:sg*0.25),2.65,dz+(ns?sg*0.25:0),0.25,0.12,0.25,0xffd8a0);glowAt(0xffc880,dx+(ns?0:sg*0.5),2.6,dz+(ns?sg*0.5:0),2.2,2.2,0.35);}}
  if(rng()<0.72)gable(x,h,z,w+0.6,d+0.6,rn(1.2,2.2),roofKey(pk(ROOFC)),w>=d);
  else if(rng()<0.5)box(x+rn(-w/4,w/4),h,z+rn(-d/4,d/4),1.4,1.2,1.4,roofKey(0x5a6068),roofKey(0x6a7078),false);
  if(rng()<0.25){const c=pk([0xff2bd6,0x22e8ff,0xffd23f,0xff5a4a]);const fx=face==="n"?0:face==="s"?0:(face==="e"?w/2:-w/2),fz=face==="n"?d/2:face==="s"?-d/2:0;strip(x+fx,h-0.6,z+fz,face==="n"||face==="s"?w*0.6:0.1,0.18,face==="e"||face==="w"?d*0.6:0.1,c);}}
function slabBlock(x,z,w,d,h,hot){const dest=rng()<0.22,sty=pk(["p0","p1","g1","s1","p0","h0"]);
  if(dest){const h1=h*rn(0.45,0.75);stack(x,0,z,w,h1,d,"w|"+sty,CHARK,[4,3]);for(let i=0;i<4;i++){const ww=w*rn(0.15,0.4);box(x+rn(-w/2+ww/2,w/2-ww/2),h1,z,ww,rn(1,5),d*rn(0.6,1),"w|"+sty,CHARK,false,[4,3]);}
    rubble(x,z+(rng()<0.5?-1:1)*(d/2+3),6,10);if(hot&&nFire<70&&rng()<0.4){nFire++;fire(x+rn(-w/3,w/3),h1,z,1.6,true);}}
  else{h=Math.round(h/3)*3+0.15;stack(x,0,z,w,h,d,"w|"+sty,roofKey(0x16141e),[4,3]);
    for(const sg of [-1,1]){const ax=w>=d;const ex=ax?x:x+sg*(w/2+0.05),ez=ax?z+sg*(d/2+0.05):z;flat(ex,0.15,ez,ax?2.6:0.1,2.6,ax?0.1:2.6,"e|"+hx(0x3a2c1a));
      rbox(ax?x:x+sg*(w/2+0.9),2.9,ax?z+sg*(d/2+0.9):z,ax?3.6:1.8,0.25,ax?1.8:3.6,0,roofKey(0x3a3c44),roofKey(0x4a4c54),false);glowAt(0xffc880,ax?x:x+sg*(w/2+0.6),2.4,ax?z+sg*(d/2+0.6):z,3,2,0.35);}if(rng()<0.6)box(x+rn(-w/3,w/3),h,z,2.4,2,2.4,roofKey(0x4a4c58),roofKey(0x5a5c68),false);
    if(rng()<0.5)strip(x+rn(-w/3,w/3),h,z,0.15,rn(4,8),0.15,0x777788);if(rng()<0.3)blinker(x,h+2,z,0xff2030,1.4);}
  mmAdd(x,z,w,d);}
/* ---- recinto simple con puerta (búnker, base) ---- */
function room(cx,cz,W,D,H,face,wallK,o){o=o||{};const tk=0.5,DW=o.dw||3.6,DH=o.dh||3.2,k=wallK||roofKey(0x3a3c44);
  const seg=(x,z,w,d,y,h)=>{box(x,y,z,w,h,d,k,k,false);addBox(x,y,z,w,h,d,"b");};
  box(cx,0,cz,W,0.12,D,roofKey(o.floor||0x14161c),roofKey(o.floor||0x14161c),false);
  const sides={n:[0,1],s:[0,-1],e:[1,0],w:[-1,0]};
  for(const f of ["n","s","e","w"]){const [nx,nz]=sides[f],along=nz?W:D,fx=cx+nx*(W/2-tk/2),fz=cz+nz*(D/2-tk/2);
    if(f!==face){if(nz)seg(cx,fz,W,tk,0,H);else seg(fx,cz,tk,D-2*tk,0,H);continue;}
    const sw=(along-DW)/2;if(nz){seg(cx-DW/2-sw/2,fz,sw,tk,0,H);seg(cx+DW/2+sw/2,fz,sw,tk,0,H);seg(cx,fz,DW,tk,DH,H-DH);}
    else{seg(fx,cz-DW/2-sw/2,tk,sw,0,H);seg(fx,cz+DW/2+sw/2,tk,sw,0,H);seg(fx,cz,tk,DW,DH,H-DH);}}
  stack(cx,H,cz,W,0.4,D,roofKey(o.roof||0x2a2c34));botq(cx,H,cz,W,D,roofKey(0x16181e));
  INTR.push({x0:cx-W/2,x1:cx+W/2,z0:cz-D/2,z1:cz+D/2,y0:-1,y1:H});mmAdd(cx,cz,W,D);
  const [nx,nz]=sides[face];return {dx:cx+nx*W/2,dz:cz+nz*D/2,nx,nz};}

function carAt(x,z,ax,col,burnt){return;if(ANX.some(a=>Math.hypot(a.dx-x,a.dz-z)<6))return;const L=4.2,Wd=1.9,lx=ax==="x"?L:Wd,lz=ax==="x"?Wd:L,k=roofKey(burnt?0x15141a:col);
  box(x,0,z,lx,1.0,lz,k,k,false);addBox(x,0,z,lx,1.0,lz,"b");
  box(x,1.0,z,ax==="x"?2.2:Wd*0.9,0.62,ax==="z"?2.2:Wd*0.9,roofKey(0x0a0e18),k,false);
  if(burnt){if(rng()<0.5){strip(x,1.0,z,0.5,0.5,0.5,0xff4a10);glowAt(0xff4a10,x,1.5,z,3.4,3.4,0.5);lightAt(0xff4a10,x,1.6,z,0.5);}return;}
  const s=L/2+0.03,hl=0xfff0c0,tl=0xff2030;
  if(ax==="x"){for(const e of [-0.6,0.6]){strip(x+s,0.55,z+e,0.06,0.2,0.4,hl);strip(x-s,0.55,z+e,0.06,0.2,0.4,tl);}glowAt(tl,x-s-0.2,0.6,z,2.4,1.1,0.4);}
  else{for(const e of [-0.6,0.6]){strip(x+e,0.55,z+s,0.4,0.2,0.06,hl);strip(x+e,0.55,z-s,0.4,0.2,0.06,tl);}glowAt(tl,x,0.6,z-s-0.2,2.4,1.1,0.4);}
  if(rng()<0.35)flat(x,1.64,z,0.9,0.1,0.5,"e|"+hx(pk([0xffd23f,0x22e8ff,0xff2bd6])));}
const CARC=[0x7a1a28,0x1a3a6a,0x2a2a38,0x6a6a78,0x1a5a48,0x8a5a1a,0x3a2a6a,0xb8b8c8];

/* ---- vegetación ---- */
function tree(x,z,kind,y0){y0=y0||0;const hgt=rn(3.5,6);
  if(kind==="dead"){const k=roofKey(0x1c1a20);box(x,y0,z,0.5,hgt,0.5,k,k,false);addBox(x,y0,z,0.5,hgt,0.5,"b");
    for(let i=0;i<4;i++){const a=i*1.57+rn(0,0.5),l=rn(1.2,2.2),yy=y0+hgt*rn(0.5,0.95);box(x+Math.cos(a)*l/2,yy,z+Math.sin(a)*l/2,Math.abs(Math.cos(a))*l+0.2,0.2,Math.abs(Math.sin(a))*l+0.2,k,k,false);}
    if(rng()<0.4)glowAt(0xff3050,x,y0+hgt,z,1.6,1.6,0.3);return;}
  const tk=roofKey(0x2a1c14),c1="g|"+hx(pk([0x2a7a48,0x2e8a50,0x24704a])),c2="g|"+hx(pk([0x3aa05a,0x3a9a62,0x46b870]));
  box(x,y0,z,0.55,hgt,0.55,tk,tk,false);addBox(x,y0,z,0.55,hgt,0.55,"b");
  box(x,y0+hgt-0.8,z,rn(3.8,5.2),2,rn(3.8,5.2),c1,c1,false);box(x,y0+hgt+1.0,z,rn(2.4,3.4),1.6,rn(2.4,3.4),c2,c2,false);
  for(let i=0;i<4;i++){const a=rng()*6.28,r=rn(1.2,2);strip(x+Math.cos(a)*r,y0+hgt+rn(-0.2,1.6),z+Math.sin(a)*r,0.25,0.25,0.25,pk([0x40ffa0,0xff2bd6,0x22e8ff]));}
  if(rng()<0.35)glowAt(0x40ffa0,x,y0+hgt+0.6,z,5,4,0.2);}
function shrub(x,z){const k="g|"+hx(pk([0x2a6a3a,0x328a4a,0x3a7a40])),s=rn(1.1,2.2);box(x,0,z,s,rn(0.6,1.1),s*rn(0.8,1.2),k,k,false);if(rng()<0.5)strip(x+rn(-0.4,0.4),0.9,z+rn(-0.4,0.4),0.2,0.2,0.2,pk([0xff2bd6,0x40ffa0,0xffd23f]));}
function grass(x,z,w,d){const k="g|"+hx(pk([0x24502c,0x2a6034,0x1c4426]));topq(x,0.04,z,w,d,k);}
function pathQuad(x0,z0,x1,z1,w,key,y){y=y||0.05;const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),nx=-dz/l*w/2,nz=dx/l*w/2;
  quad(key,[x0-nx,y,z0-nz],[x0+nx,y,z0+nz],[x1+nx,y,z1+nz],[x1-nx,y,z1-nz],0,1,0,1,1);}
function segDist(px,pz,x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,t=Math.max(0,Math.min(1,((px-x0)*dx+(pz-z0)*dz)/(dx*dx+dz*dz)));return Math.hypot(px-(x0+t*dx),pz-(z0+t*dz));}

/* ---- TORRE MAIPÚ: edificio completo, 7 pisos de departamentos (28), vestíbulo y azotea ---- */
const TW={x:-81.5,z:-229,W:44,D:26,FH:5.6,NF:8};
const APTI=["bowl","lantern","fish","dragon","coin","star","cup","bolt","sun","mount","flame","heart","palm","wave","glass","eye","gear","pepper","guitar","skull"];
const APTC=[0x22e8ff,0xff2bd6,0xffb030,0x5dff8a,0xff5a4a,0xa77dff,0xffd23f,0x40d0ff];
const DOOR={x:TW.x,z:TW.z+16};
function floorY(k){return k===0?0.17:k*TW.FH+0.5;}
function goFloor(k){const NF=TW.NF,F=floorY(k);
  if(k===0){tpTo(TW.x,F,TW.z-9.6,Math.PI);toast("PLANTA BAJA","#20ffd0");}
  else if(k===NF){tpTo(TW.x-14.4,F,TW.z,-Math.PI/2);toast("AZOTEA","#20ffd0");}
  else{tpTo(TW.x,F,TW.z+0.6,-Math.PI/2);toast("PISO "+k,"#20ffd0");}}
function buildTorre(){
  const TX=TW.x,TZ=TW.z,FH=TW.FH,NF=TW.NF,E=21.7,Zc=12.7,th=0.5,H=210,T=NF*FH+0.5,tl=0x20ffd0;
  const wc=roofKey(0x1b2438),sl=roofKey(0x10162a),cl=roofKey(0x1c2038);
  function wall(ax,fix,a0,a1,y0,y1,thk,ops,key){key=key||wc;ops=(ops||[]).slice().sort((p,q)=>p[0]-q[0]);
    const P=(a,b,ya,yb)=>{if(b-a<0.02||yb-ya<0.02)return;const c=(a+b)/2;
      if(ax==="x"){box(TX+c,ya,TZ+fix,b-a,yb-ya,thk,key,key,false);addBox(TX+c,ya,TZ+fix,b-a,yb-ya,thk,"b");}
      else{box(TX+fix,ya,TZ+c,thk,yb-ya,b-a,key,key,false);addBox(TX+fix,ya,TZ+c,thk,yb-ya,b-a,"b");}};
    let cur=a0;for(const o of ops){P(cur,o[0],y0,y1);P(o[0],o[1],y0,o[2]);P(o[0],o[1],o[3],y1);cur=o[1];}P(cur,a1,y0,y1);}
  const ec="e|"+hx(dimc(tl,0.45));
  function glass(ax,fix,a,b,ya,yb){const c=(a+b)/2;
    if(ax==="x"){addBox(TX+c,ya,TZ+fix,b-a,yb-ya,0.2,"b");for(const e of [a,b])flat(TX+e,ya,TZ+fix,0.12,yb-ya,0.18,ec);flat(TX+c,yb-0.06,TZ+fix,b-a,0.12,0.18,ec);flat(TX+c,ya,TZ+fix,b-a,0.12,0.18,ec);}
    else{addBox(TX+fix,ya,TZ+c,0.2,yb-ya,b-a,"b");for(const e of [a,b])flat(TX+fix,ya,TZ+e,0.18,yb-ya,0.12,ec);flat(TX+fix,yb-0.06,TZ+c,0.18,0.12,b-a,ec);flat(TX+fix,ya,TZ+c,0.18,0.12,b-a,ec);}}
  // losas
  for(let k=1;k<=NF;k++){const y=k*FH;box(TX,y,TZ,TW.W,0.5,TW.D,sl,k===NF?roofKey(0x1a2028):sl,false);addBox(TX,y,TZ,TW.W,0.5,TW.D,"b");botq(TX,y,TZ,TW.W,TW.D,cl);}
  box(TX,0,TZ,TW.W-0.8,0.17,TW.D-0.8,roofKey(0x0e1424),roofKey(0x0e1424),false);
  mmAdd(TX,TZ,TW.W,TW.D);INTR.push({x0:TX-22,x1:TX+22,z0:TZ-13,z1:TZ+13,y0:-1,y1:NF*FH});
  // ---- planta baja: vestíbulo ----
  wall("x",-Zc,-21.95,21.95,0,FH,th,[]);wall("x",Zc,-21.95,21.95,0,FH,th,[[-4.5,4.5,0,4.6]]);wall("z",-E,-12.45,12.45,0,FH,th);wall("z",E,-12.45,12.45,0,FH,th);
  for(const [x,z] of [[-12,-4],[12,-4],[-12,5],[12,5]]){box(TX+x,0,TZ+z,1.2,FH,1.2,wc,wc,false);addBox(TX+x,0,TZ+z,1.2,FH,1.2,"b");flat(TX+x,0.3,TZ+z+0.62,0.3,FH-0.6,0.05,"e|"+hx(dimc(tl,0.6)));}
  {const k1=roofKey(0x12303a);box(TX,0,TZ+3,9,1.1,1.2,k1,k1,false);addBox(TX,0,TZ+3,9,1.1,1.2,"b");flat(TX,1.1,TZ+3,9.1,0.08,1.3,"e|"+hx(tl));
   for(const x of [-16,16]){const k2=roofKey(0x1a2a40);box(TX+x,0,TZ+7,4,0.5,1.4,k2,k2,false);addBox(TX+x,0,TZ+7,4,0.5,1.4,"b");}
   flat(TX,0.2,TZ-12.35,3.2,3.2,0.08,"e|"+hx(dimc(tl,0.7)));flat(TX-1.8,0.2,TZ-12.3,0.2,3.4,0.1,"e|"+hx(0xffffff));flat(TX+1.8,0.2,TZ-12.3,0.2,3.4,0.1,"e|"+hx(0xffffff));
   glowAt(tl,TX,1.8,TZ-11.8,6,5,0.45);lightAt(tl,TX,3,TZ-9,0.4);lightAt(0xffd8a8,TX,4.2,TZ+2,0.45);lightAt(0xff2bd6,TX-14,3,TZ+4,0.3);lightAt(0x22e8ff,TX+14,3,TZ+4,0.3);
   for(const x of [-8,8])flat(TX+x,FH-0.12,TZ,0.3,0.06,18,"e|"+hx(0xe8f4ff));
   for(const x of [-17,17])palmIn(TX+x,TZ-9,3.0);}
  USE.push({x:TX,z:TZ-10.6,y:0.17,r:2.8,txt:"ASCENSOR · E SUBIR · PLANTA BAJA",fn:()=>goFloor(1)});
  glowAt(tl,TX,4.2,TZ+13.2,9,5,0.4);sign("key","#20ffd0",TX,7.4,TZ+13.1,"n",5,5);
  flat(TX-5.1,0,TZ+13.1,0.3,4.8,0.2,"e|"+hx(tl));flat(TX+5.1,0,TZ+13.1,0.3,4.8,0.2,"e|"+hx(tl));flat(TX,4.7,TZ+13.1,10.5,0.3,0.2,"e|"+hx(tl));
  // ---- pisos 1..7: corredor + 4 departamentos ----
  const units=[{x0:-21.45,x1:-2.55,dw:-1.9,sg:-1,dx:-12.0},{x0:2.55,x1:21.45,dw:-1.9,sg:-1,dx:12.0},{x0:-21.45,x1:-0.15,dw:1.9,sg:1,dx:-10.8},{x0:0.15,x1:21.45,dw:1.9,sg:1,dx:10.8}];
  for(let k=1;k<NF;k++){const F=floorY(k),Yt=(k+1)*FH,ya=F+0.9,yb=F+4.0;
    wall("x",-Zc,-21.95,21.95,F,Yt,th,[[-17.5,-6.5,ya,yb],[6.5,17.5,ya,yb]]);glass("x",-Zc,-17.5,-6.5,ya,yb);glass("x",-Zc,6.5,17.5,ya,yb);
    wall("x",Zc,-21.95,21.95,F,Yt,th,[[-16.3,-5.3,ya,yb],[5.3,16.3,ya,yb]]);glass("x",Zc,-16.3,-5.3,ya,yb);glass("x",Zc,5.3,16.3,ya,yb);
    for(const sx of [-1,1]){const fx=sx*E;wall("z",fx,-12.45,12.45,F,Yt,th,[[-10,-3.5,ya,yb],[-1.2,1.2,ya,yb],[3.5,10,ya,yb]]);glass("z",fx,-10,-3.5,ya,yb);glass("z",fx,-1.2,1.2,ya,yb);glass("z",fx,3.5,10,ya,yb);}
    wall("x",-1.75,-21.45,21.45,F,Yt,0.3,[[-13.2,-10.8,F,F+3.0],[10.8,13.2,F,F+3.0]]);wall("x",1.75,-21.45,21.45,F,Yt,0.3,[[-12,-9.6,F,F+3.0],[9.6,12,F,F+3.0]]);
    wall("z",-2.4,-12.45,-1.9,F,Yt,0.3);wall("z",2.4,-12.45,-1.9,F,Yt,0.3);wall("z",0,1.9,12.45,F,Yt,0.3);
    // ascensor y luces del corredor
    flat(TX,F,TZ-1.55,3.2,3.1,0.06,"e|"+hx(dimc(tl,0.55)));flat(TX-1.7,F,TZ-1.55,0.18,3.3,0.08,"e|"+hx(0xffffff));flat(TX+1.7,F,TZ-1.55,0.18,3.3,0.08,"e|"+hx(0xffffff));
    for(const x of [-16,-8,0,8,16])flat(TX+x,Yt-0.08,TZ,0.4,0.06,2.4,"e|"+hx(0xe8f4ff));
    lightAt(0xbfe8ff,TX-12,F+3.9,TZ,0.3);lightAt(0xbfe8ff,TX+12,F+3.9,TZ,0.3);glowAt(tl,TX,F+1.6,TZ-1.2,5,4,0.3);
    USE.push({x:TX,z:TZ-0.2,y:F,r:2.6,txt:"ASCENSOR · E SUBIR · Q BAJAR · PISO "+k,fn:()=>goFloor(k+1),alt:()=>goFloor(k-1)});
    units.forEach((u,idx)=>{const own=(k===3&&idx===0),acc=own?tl:APTC[(k*3+idx*5+((rng()*8)|0))%APTC.length],wf=u.sg<0?-1.6:1.6,sz=wf-u.sg*0.05,face=u.sg<0?"n":"s";
      const mir=idx%2?-1:1;
      // marco y señal de la puerta
      flat(TX+u.dx-1.3,F,TZ+sz,0.14,3.1,0.1,"e|"+hx(acc));flat(TX+u.dx+1.3,F,TZ+sz,0.14,3.1,0.1,"e|"+hx(acc));flat(TX+u.dx,F+3.0,TZ+sz,2.74,0.14,0.1,"e|"+hx(acc));
      sign(own?"key":APTI[(k*4+idx*3+((rng()*20)|0))%APTI.length],"#"+acc.toString(16).padStart(6,"0"),TX+u.dx,F+3.7,TZ+sz,face,0.9,0.9,false);
      furnish(u,F,Yt,acc,mir,TX,TZ);});
  }
  // ---- azotea ----
  const A=T;beacon(TX,A+6,TZ,tl);
  for(const sx of [-1,1])for(const sz of [-1,1])strip(TX+sx*22.1,0,TZ+sz*13.1,0.6,A+0.2,0.6,tl);
  for(let k=1;k<=NF;k++){const y=k*FH;for(const sz of [-1,1])flat(TX,y,TZ+sz*13.02,44,0.14,0.08,ec);for(const sx of [-1,1])flat(TX+sx*22.02,y,TZ,0.08,0.14,26,ec);}
  for(const sz of [-1,1]){const b=roofKey(0x1a2434);box(TX,A,TZ+sz*12.8,44,1.1,0.25,b,b,false);addBox(TX,A,TZ+sz*12.8,44,1.1,0.25,"b");flat(TX,A+1.1,TZ+sz*12.8,44,0.08,0.3,"e|"+hx(dimc(tl,0.7)));}
  for(const sx of [-1,1]){const b=roofKey(0x1a2434);box(TX+sx*21.8,A,TZ,0.25,1.1,26,b,b,false);addBox(TX+sx*21.8,A,TZ,0.25,1.1,26,"b");flat(TX+sx*21.8,A+1.1,TZ,0.3,0.08,26,"e|"+hx(dimc(tl,0.7)));}
  {const kk=roofKey(0x1a2434);box(TX-18.4,A,TZ,3,3.4,3,kk,kk,false);addBox(TX-18.4,A,TZ,3,3.4,3,"b");flat(TX-16.85,A,TZ,0.1,3.0,2.2,"e|"+hx(tl));glowAt(tl,TX-16.5,A+1.6,TZ,4,4,0.4);}
  USE.push({x:TX-15.2,z:TZ,y:A,r:2.6,txt:"ASCENSOR · Q BAJAR · AZOTEA",fn:()=>toast("YA ESTÁS EN LA AZOTEA","#20ffd0"),alt:()=>goFloor(NF-1)});
  lightAt(tl,TX-18,A+4,TZ,0.4);lightAt(0xff2bd6,TX+18,A+3,TZ-8,0.4);
  for(const [x,z,k] of [[18.5,-9,0],[18.5,9,1],[-18.5,-9,1],[-18.5,9,0],[18.5,0,0]])tree(TX+x,TZ+z,k?"lush":"dead",A);
  for(const [x,z] of [[0,-10.6],[8,10.6],[-8,10.6]]){const c=roofKey(0x2a3040);box(TX+x,A,TZ+z,3,1.4,1.6,c,c,false);addBox(TX+x,A,TZ+z,3,1.4,1.6,"b");}
}
// mobiliario del departamento
function furnish(u,F,Yt,acc,mir,TX,TZ){const hw=(u.x1-u.x0)/2,ucx=TX+(u.x0+u.x1)/2,dz=TZ+u.dw,sg=u.sg;
  const W=(uu,v)=>[ucx+uu,dz+sg*v];
  const FB=(uu,v,a,b,y,h,col,coll)=>{const [x,z]=W(uu,v),k=roofKey(col);box(x,F+y,z,a,h,b,k,k,false);if(coll!==false)addBox(x,F+y,z,a,h,b,"b");};
  const FE=(uu,v,a,b,y,h,col)=>{const [x,z]=W(uu,v);flat(x,F+y,z,a,h,b,"e|"+hx(col));};
  const dk=dimc(acc,0.5),tint=dimc(acc,0.25);
  FB(-mir*(hw-2.0),2.4,3.6,4.2,0,3.2,0x20283a);FE(-mir*(hw-2.0),4.55,3.0,0.06,2.4,0.1,acc);
  FB(mir*(hw-0.75),4.8,1.3,5.2,0,1.05,0x2a3a50);FE(mir*(hw-0.75),4.8,1.35,5.3,1.05,0.06,acc);
  FB(-mir*2.2,5.3,5.2,1.5,0,0.5,0x24385a);FB(-mir*2.2,4.4,5.2,0.4,0.5,0.7,0x1c2c48);FB(-mir*2.2,7.4,2.2,1.2,0,0.45,0x1a1a2a);FE(-mir*2.2,7.4,2.0,1.0,0.45,0.05,acc);
  {const [x,z]=W(-mir*2.2,6.9);topq(x,F+0.02,z,7,5,roofKey(tint));}
  FB(mir*(hw-2.6),9.0,4.2,3.6,0,0.55,0x1a1a2a);FB(mir*(hw-2.6),10.3,4.2,0.3,0.55,1.4,0x2a2030);FB(mir*(hw-2.6),8.8,3.8,3.0,0.55,0.25,dk);FE(mir*(hw-5.1),10.2,0.4,0.4,0.6,0.5,acc);
  FE(-mir*(hw-0.05),6.2,0.08,4.2,1.0,1.8,acc);
  {const [x,z]=W(-mir*(hw-1.3),9.4);box(x,F,z,0.9,0.5,0.9,roofKey(0x2a2030),roofKey(0x2a2030),false);palmIn(x,z,2.4,F+0.5);}
  const [lx,lz]=W(0,5.2);lightAt(acc,lx,F+3.9,lz,0.28);glowAt(acc,lx,F+2.6,lz,6,4,0.16);flat(lx,Yt-0.08,lz,6,0.06,0.3,"e|"+hx(0xe8f4ff));}
function palmIn(x,z,h,y0){y0=y0||0.17;strip(x,y0,z,0.2,h,0.2,0x4a3a2a);for(let i=0;i<5;i++){const a=i*1.26;strip(x+Math.cos(a)*0.8,y0+h-0.2,z+Math.sin(a)*0.8,1.6,0.1,0.4,0x22e8a0);}glowAt(0x22e8a0,x,y0+h,z,2.6,2,0.25);}

/* ---- vías principales (nombres reales de calles; sin marcas comerciales) ---- */
const MR=[
 {n:"AV. LOS PAJARITOS",ax:"z",c:0,w:32,s0:WZ0,s1:WZ1},{n:"AV. 5 DE ABRIL",ax:"x",c:0,w:40,s0:-602,s1:WX1},
 {n:"MONUMENTO",ax:"z",c:-147,w:15,s0:WZ0,s1:WZ1},{n:"HNOS. CARRENZ",ax:"z",c:-469,w:13,s0:WZ0,s1:WZ1},
 {n:"GRAL. ORDÓÑEZ",ax:"x",c:-388,w:13,s0:WX0,s1:-16},{n:"HNOS. CARRERA",ax:"x",c:-220,w:13,s0:WX0,s1:-147},
 {n:"EL CARMEN",ax:"x",c:137,w:13,s0:-620,s1:200},{n:"ALBERTO LLONA",ax:"z",c:200,w:14,s0:20,s1:WZ1},
 {n:"CHACABUCO",ax:"z",c:438,w:14,s0:-398,s1:-20},{n:"",ax:"x",c:-236,w:12,s0:16,s1:438}];
for(const r of MR){r.a0=r.c-r.w/2;r.a1=r.c+r.w/2;}
const DG=[{n:"CAMINO A RINCONADA",w:22,pts:[[-1045,-166],[-612,-52],[-598,-16]]},{n:"AV. ESQUINA BLANCA",w:18,pts:[[430,20],[494,305],[550,475]]}];
const ROADS=MR;
function onMR(x,z,skip){for(const r of MR){if(r===skip)continue;if(r.ax==="x"?(Math.abs(z-r.c)<r.w/2&&x>r.s0&&x<r.s1):(Math.abs(x-r.c)<r.w/2&&z>r.s0&&z<r.s1))return true;}return false;}
function onDG(x,z,pad){for(const d of DG)for(let i=0;i<d.pts.length-1;i++){const a=d.pts[i],b=d.pts[i+1];if(segDist(x,z,a[0],a[1],b[0],b[1])<d.w/2+(pad||0))return true;}return false;}
function inRoad(x,z,skip){return onMR(x,z,skip)||onDG(x,z,0);}
const zR=x=>-166+(x+1045)*(114/433);
function xD(z){const p=DG[1].pts;if(z<=p[1][1])return p[0][0]+(z-p[0][1])/(p[1][1]-p[0][1])*(p[1][0]-p[0][0]);return p[1][0]+(z-p[1][1])/(p[2][1]-p[1][1])*(p[2][0]-p[1][0]);}
const YEL="e|"+hx(0xb89018),WHT="e|"+hx(0xa8b0bc);
function paintRoads(){
  for(const r of MR){const hz=r.ax==="x";
    for(let t=r.s0+3;t<r.s1-3;t+=6){const px=hz?t:r.c,pz=hz?r.c:t;if(onMR(px,pz,r)||onDG(px,pz,3))continue;
      if(r.w>=30){for(const f of [-0.25,0.25]){const o=r.c+r.w*f;if(hz)topq(t,0.03,o,3,0.22,WHT);else topq(o,0.03,t,0.22,3,WHT);}if(hz)topq(t,0.03,r.c,3,0.3,YEL);else topq(r.c,0.03,t,0.3,3,YEL);}
      else if(((t-r.s0)/6|0)%2===0){if(hz)topq(t,0.03,r.c,3,0.22,YEL);else topq(r.c,0.03,t,0.22,3,YEL);}}
    for(let t=r.s0+2;t<r.s1-2;t+=4){const e1=r.a0+0.6,e2=r.a1-0.6;if(onMR(hz?t:e1,hz?e1:t,r)||onMR(hz?t:e2,hz?e2:t,r))continue;
      if(hz){topq(t,0.03,e1,2,0.16,WHT);topq(t,0.03,e2,2,0.16,WHT);}else{topq(e1,0.03,t,0.16,2,WHT);topq(e2,0.03,t,0.16,2,WHT);}}}
  // pasos peatonales en cada cruce de avenidas
  for(const h of MR.filter(r=>r.ax==="x"))for(const v of MR.filter(r=>r.ax==="z")){if(v.c<h.s0||v.c>h.s1||h.c<v.s0||h.c>v.s1)continue;
    for(const sd of [0,1]){const xx=sd?v.a1+2.2:v.a0-2.2,zz=sd?h.a1+2.2:h.a0-2.2;
      if(xx>h.s0&&xx<h.s1)for(let z=h.a0+0.9;z<h.a1-0.4;z+=1.6)topq(xx,0.035,z,3.2,0.8,WHT);
      if(zz>v.s0&&zz<v.s1)for(let x=v.a0+0.9;x<v.a1-0.4;x+=1.6)topq(x,0.035,zz,0.8,3.2,WHT);}}
  for(const d of DG)for(let i=0;i<d.pts.length-1;i++){const a=d.pts[i],b=d.pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(let t=0;t<L;t+=8){const x0=a[0]+(b[0]-a[0])*t/L,z0=a[1]+(b[1]-a[1])*t/L,x1=a[0]+(b[0]-a[0])*Math.min(L,t+3.5)/L,z1=a[1]+(b[1]-a[1])*Math.min(L,t+3.5)/L;if(onMR(x0,z0))continue;pathQuad(x0,z0,x1,z1,0.3,YEL,0.03);}}
  // grietas y baches
  for(let i=0;i<700;i++){const r=pk(MR.slice(0,5)),t=rn(r.s0,r.s1),o=rn(r.a0+1,r.a1-1),x=r.ax==="x"?t:o,z=r.ax==="x"?o:t;if(Math.hypot(x,z)>700)continue;
    const a=rng()*6.28,l=rn(1.5,6);if(rng()<0.3)topq(x,0.033,z,rn(0.8,2),rn(0.8,1.8),"r|"+hx(0x1c1e22));else pathQuad(x,z,x+Math.cos(a)*l,z+Math.sin(a)*l,rn(0.12,0.3),roofKey(0x07080a),0.033);}}
function parkCars(){for(const r of MR){const hz=r.ax==="x";
  for(let t=r.s0+8;t<r.s1-8;t+=rn(14,28)){for(const e of [r.a0+2.4,r.a1-2.4]){if(rng()<0.5)continue;const px=hz?t:e,pz=hz?e:t;if(onMR(px,pz,r)||onDG(px,pz,4))continue;
      if(rng()<0.07)truck(px,pz,hz?"x":"z",0x3a4a2a,rng()<0.5);else carAt(px,pz,hz?"x":"z",pk(CARC),rng()<0.35);}}
  for(let t=r.s0+20;t<r.s1-20;t+=rn(60,140)){const o=rn(r.a0+4,r.a1-4),px=hz?t:o,pz=hz?o:t;if(onMR(px,pz,r)||Math.hypot(px,pz)<40)continue;rubble(px,pz,rn(2,4),rng()*6+4|0);}}}
function roadLamps(){for(const r of MR){const hz=r.ax==="x";for(let t=r.s0+15;t<r.s1-10;t+=58){for(const e of [r.a0-1.2,r.a1+1.2]){const px=hz?t:e,pz=hz?e:t;if(onMR(px,pz)||onDG(px,pz,2))continue;
  if(rng()<0.18){strip(px,0,pz,0.25,rn(1,3),0.25,0x1c1438);continue;}lamp(px,pz,pk([0x22e8ff,0xff2bd6,0xffd23f,0x5dff8a,0xffffff]),6.4);}}}}
/* ---- zonas especiales (las manzanas genéricas no se generan encima) ---- */
const ZRECT=[[-1045,-620,150,290],[-147,-16,-154,-20],[-147,-16,-304,-154],[-147,-16,20,137],[16,438,-236,-20],[16,438,-398,-236],[16,306,-480,-398],[306,WX1,WZ0,-398],[438,WX1,-398,-318],[522,774,-171,-20],[470,650,20,137],[650,WX1,20,137],[560,WX1,137,WZ1]];
const ZCIRC=[[-845,20,140]];
function zoneHit(x0,x1,z0,z1){for(const r of ZRECT)if(x1>r[0]&&x0<r[1]&&z1>r[2]&&z0<r[3])return true;
  for(const c of ZCIRC){const nx=Math.max(x0,Math.min(c[0],x1)),nz=Math.max(z0,Math.min(c[1],z1));if(Math.hypot(nx-c[0],nz-c[1])<c[2])return true;}return false;}
function placeCell(x0,x1,z0,z1,q,kind,style){if(x1-x0<20||z1-z0<20)return;if(zoneHit(x0,x1,z0,z1))return;
  const cx=(x0+x1)/2,cz=(z0+z1)/2;if(onDG(cx,cz,4)||onDG(x0,z0,2)||onDG(x1,z0,2)||onDG(x0,z1,2)||onDG(x1,z1,2))return;fillBlock(x0,x1,z0,z1,q,kind,style);}
function cellSplit(x0,x1,z0,z1,q,kind,style){
  if(x1<=-596){const za=zR(x0),zb=zR(x1),lo=Math.min(za,zb)-13,hi=Math.max(za,zb)+13;
    if(z1<=lo||z0>=hi)return placeCell(x0,x1,z0,z1,q,kind,style);if(lo-z0>=22)placeCell(x0,x1,z0,lo,q,kind,style);if(z1-hi>=22)placeCell(x0,x1,hi,z1,q,kind,style);return;}
  if(x1>380&&z0>=15){const xa=xD(z0),xb=xD(z1),lo=Math.min(xa,xb)-11,hi=Math.max(xa,xb)+11;
    if(x1<=lo||x0>=hi)return placeCell(x0,x1,z0,z1,q,kind,style);if(lo-x0>=22)placeCell(x0,lo,z0,z1,q,kind,style);if(x1-hi>=22)placeCell(hi,x1,z0,z1,q,kind,style);return;}
  placeCell(x0,x1,z0,z1,q,kind,style);}
function gridFill(XL,ZL,WD,pick){const wv=v=>WD[v]!=null?WD[v]:10;
  for(let i=0;i<XL.length-1;i++)for(let j=0;j<ZL.length-1;j++){const x0=XL[i]+wv(XL[i])/2,x1=XL[i+1]-wv(XL[i+1])/2,z0=ZL[j]+wv(ZL[j])/2,z1=ZL[j+1]-wv(ZL[j+1])/2;
    if(z0>=-20&&z1<=20)continue;const p=pick((x0+x1)/2,(z0+z1)/2);if(p)cellSplit(x0,x1,z0,z1,p[0],p[1],p[2]);}}
/* ---- PLAZA DE MAIPÚ (sin memorial: barricadas, escombros y trincheras) ---- */
const PLZ={x0:16,x1:431,z0:-230,z1:-20};
const PN=[298,-164];
const PATHS=[[PN[0],PN[1],22,-226,7],[PN[0],PN[1],425,-226,5],[PN[0],PN[1],405,-112,5],[PN[0],PN[1],300,-26,6],[PN[0],PN[1],24,-26,8],[22,-130,160,-26,4],[200,-226,PN[0],PN[1],4]];
const PLZX=[[312,-66,22],[405,-112,28],[PN[0],PN[1],20],[44,-40,16]];
function buildPlaza(){const P=PLZ;MAPLOTS.push([P.x0,P.x1,P.z0,P.z1,5]);
  topq((P.x0+P.x1)/2,0.03,(P.z0+P.z1)/2,P.x1-P.x0,P.z1-P.z0,"g|"+hx(0x2a5a30));
  for(let i=0;i<40;i++)topq(rn(P.x0+10,P.x1-10),0.034,rn(P.z0+10,P.z1-10),rn(8,26),rn(8,22),"g|"+hx(pk([0x30603a,0x24402a,0x3a6a30])));
  const ck=roofKey(0x3a3c48);for(const [x,z,w,d] of [[(P.x0+P.x1)/2,P.z1-0.5,P.x1-P.x0,1],[(P.x0+P.x1)/2,P.z0+0.5,P.x1-P.x0,1],[P.x0+0.5,(P.z0+P.z1)/2,1,P.z1-P.z0],[P.x1-0.5,(P.z0+P.z1)/2,1,P.z1-P.z0]]){box(x,0,z,w,0.25,d,ck,ck,false);addBox(x,0,z,w,0.25,d,"f");}
  for(const p of PATHS)pathQuad(p[0],p[1],p[2],p[3],p[4],roofKey(0x343846),0.05);
  // nodo central: anillo de piedra y pileta seca
  for(let i=0;i<20;i++){const a=i/20*6.283;rbox(PN[0]+Math.cos(a)*16,0,PN[1]+Math.sin(a)*16,5,0.5,1,-a+Math.PI/2,roofKey(0x4a4c58),roofKey(0x5a5c68),false);}
  stack(PN[0],0,PN[1],9,0.9,9,roofKey(0x3a3e4c));flat(PN[0],0.9,PN[1],7.6,0.04,7.6,"e|"+hx(0x0a3a2a));rubble(PN[0]+3,PN[1]-2,3,6,0.9);
  // trincheras, barricadas y escombros donde antes estaba el memorial
  dirt(130,-80,150,84);const TK=roofKey(0x07060a);
  for(const [z,o] of [[-52,0],[-80,6],[-108,-4]]){for(let x=70,k=0;x<190;x+=20,k++){const zz=z+(k%2?3:-3)+o*0;topq(x+10,0.04,zz,20,2.6,TK);sandbags(x,zz-1.9,x+20,zz-1.9,2);sandbags(x,zz+1.9,x+20,zz+1.9,2);
      if(k%2===0)topq(x+20,0.04,z,2.6,8,TK);}}
  for(const [x,z] of [[80,-66],[120,-94],[160,-62],[176,-118],[96,-118],[150,-40]])rubble(x,z,rn(3.5,6),14);
  for(const [x,z,ax] of [[100,-44,"x"],[188,-90,"z"],[64,-92,"z"],[140,-122,"x"]])carAt(x,z,ax,0,true);
  jersey(60,-30,120,-30);jersey(140,-30,200,-30);wire(58,-124,200,-124);wire(56,-40,56,-120);
  for(const [x,z] of [[112,-70],[168,-100],[84,-104]])fire(x,0,z,1.1,true);
  for(let i=0;i<6;i++){const x=rn(66,196),z=rn(-118,-40);for(let k=0;k<4;k++)box(x+(k%2)*0.9,Math.floor(k/2)*0.5,z,0.8,0.5,0.8,roofKey(0x141214),roofKey(0x1a181a),false);}
  // acceso de metro del cruce (escaleras fortificadas)
  {const x=44,z=-40;topq(x,0.05,z,5,8,roofKey(0x030205));for(let s=0;s<6;s++)flat(x,0.06,z+3.6-s*1.3,4.6,0.04,0.12,"e|"+hx(dimc(0x22e8ff,0.25+s*0.05)));
   sandbags(x-4,z-5,x-4,z+4,3);sandbags(x+4,z-5,x+4,z+4,3);sandbags(x-4,z-5,x+4,z-5,3);
   strip(x-3.4,0,z+5,0.25,4.6,0.25,0x2a2440);tsign("METRO","#22e8ff",x-3.4,5.2,z+5.1,"n",4.4,1.1);
   jersey(28,-28,36,-28);jersey(54,-28,62,-28);wire(26,-50,26,-30);beam(30,6,-50,-0.6,0.9,0.9,0.22);
   strip(30,0,-50,0.3,5.6,0.3,0x3a3440);}
  // búnker del metro (subterráneo): entrada fortificada y recorrible
  {const r=room(312,-66,18,12,3.8,"s",roofKey(0x4a4c54),{roof:0x3a3c44});
   tsign("METRO","#22e8ff",312,5.2,-59.8,"n",8,2);
   flat(312,0.12,-71.6,8,3.4,0.1,"e|"+hx(0x061418));for(let s=0;s<7;s++)flat(312,0.2+s*0.45,-71.4,7.4,0.06,0.2,"e|"+hx(dimc(0x22e8ff,0.15+s*0.08)));
   glowAt(0x22e8ff,312,1.8,-70.8,8,4,0.3);lightAt(0x22e8ff,312,3,-68,0.5);lightAt(0xffe0b0,306,3.2,-64,0.4);
   USE.push({x:312,z:-68.4,y:0,r:3,txt:"BAJAR AL METRO · PRÓXIMAMENTE",fn:()=>toast("ANDENES · PRÓXIMAMENTE","#22e8ff")});
   for(const [x0,z0,x1,z1] of [[300,-54,309,-54],[315,-54,324,-54],[300,-78,324,-78],[298,-78,298,-54],[326,-78,326,-54]])sandbags(x0,z0,x1,z1,3);
   wire(292,-84,332,-84);wire(292,-84,292,-48);wire(332,-84,332,-48);jersey(296,-44,306,-44);jersey(318,-44,328,-44);
   watchtower(296,-88,5.5,2.4);beam(328,6,-50,0.4,0.95,0.8,0.18);beam(296,6,-50,-0.5,0.95,0.8,0.21);}
  // glorieta octogonal: base de mando de sobrevivientes
  {const gx=405,gz=-112,R=9;slab(gx-11,gx+11,gz-11,gz+11,0x2a2c38,0.3);
   for(let i=0;i<8;i++){const a=(i+0.5)/8*6.283;strip(gx+Math.cos(a)*R,0.3,gz+Math.sin(a)*R,0.5,4.2,0.5,0x20ffd0);addBox(gx+Math.cos(a)*R,0.3,gz+Math.sin(a)*R,0.6,4.2,0.6,"b");
     const b=i/8*6.283;rbox(gx+Math.cos(b)*R*0.93,4.5,gz+Math.sin(b)*R*0.93,7.6,0.5,3.2,-b+Math.PI/2,roofKey(0x2a2c38),roofKey(0x3a3c48),false);}
   box(gx,4.6,gz,11,0.6,11,roofKey(0x2a2c38),roofKey(0x3a3c48),false);flat(gx,4.5,gz,12,0.1,12,"e|"+hx(0x20ffd0));
   for(const [x,z,h] of [[gx-3,gz-3,20],[gx+3,gz+2,15],[gx+1,gz-4,24]]){strip(x,5.2,z,0.2,h,0.2,0x8a8a9a);blinker(x,5.2+h,z,0xff2030,1.1+rng());}
   box(gx-4,4.6+0.6,gz+3,3,0.4,3,roofKey(0xd0d0d8),roofKey(0xe0e0e8),false);
   for(const [x,z] of [[gx-3.5,gz],[gx+3.5,gz]]){box(x,0.3,z,3,0.9,1.4,roofKey(0x3a3440),roofKey(0x4a4450),true);flat(x,1.2,z-0.3,2.4,1.2,0.1,"e|"+hx(pk([0x22e8ff,0x5dff8a,0xffb030])));}
   glowAt(0x20ffd0,gx,3,gz,14,8,0.25);lightAt(0x20ffd0,gx,3.5,gz,0.9);lightAt(0xffd8a8,gx,2.5,gz+3,0.5);
   for(const [x0,z0,x1,z1] of [[gx-16,gz-16,gx-4,gz-16],[gx+4,gz-16,gx+16,gz-16],[gx-16,gz+16,gx-4,gz+16],[gx+4,gz+16,gx+16,gz+16],[gx-16,gz-16,gx-16,gz+16],[gx+16,gz-16,gx+16,gz-4],[gx+16,gz+4,gx+16,gz+16]])sandbags(x0,z0,x1,z1,3);
   for(const [x,z,c] of [[372,-140,0x3a5a7a],[384,-150,0x6a3a2a],[372,-86,0x4a6a3a],[386,-78,0x6a5a2a],[360,-112,0x5a3a6a],[420,-150,0x3a4a5a]])tent(x,z,4,5,c);
   for(const [x,z] of [[378,-112],[395,-142]])fire(x,0,z,0.5,false);
   watchtower(425,-80,6,3.6);beam(gx,9,gz,1.2,0.85,1.4,0.15);tsign("BASE","#20ffd0",gx,7,gz+11.2,"n",4,1);
   USE.push({x:gx,z:gz+6,y:0.3,r:3,txt:"BASE DE MANDO · MISIONES PRÓXIMAMENTE",fn:()=>toast("RADIO: SIN SEÑAL · PRÓXIMAMENTE","#20ffd0")});}
  // vegetación
  for(let i=0;i<520;i++){const x=rn(P.x0+4,P.x1-4),z=rn(P.z0+4,P.z1-4);
    if(PATHS.some(p=>segDist(x,z,p[0],p[1],p[2],p[3])<p[4]/2+2.6))continue;if(PLZX.some(e=>Math.hypot(x-e[0],z-e[1])<e[2]))continue;
    const trench=x>54&&x<204&&z>-126&&z<-34;const r=rng();
    if(trench){if(r<0.15)tree(x,z,"dead");continue;}
    if(r<0.52)tree(x,z,rng()<0.3?"dead":"lush");else if(r<0.8)shrub(x,z);else if(r<0.9)dirt(x,z,rn(4,9),rn(4,9));else grass(x,z,rn(3,8),rn(3,8));}
  for(let t=0.08;t<0.95;t+=0.14){for(const p of [PATHS[0],PATHS[4]]){const x=p[0]+(p[2]-p[0])*t,z=p[1]+(p[3]-p[1])*t;lamp(x+3.6,z+3.6,pk([0x5dff8a,0xffd23f,0x22e8ff]),5.4);}}
  jersey(250,-22,290,-22);jersey(312,-22,420,-22);wire(18,-60,18,-222);wire(20,-228,200,-228);}
/* ---- barrio cívico: municipalidad, teatro, bomberos, mercado y piscina ---- */
function buildCivic(){
  lotSlab(22,166,-312,-242,1);edificio(94,-284,128,40,3,"n",{fh:4.2,kind:"ofi",g:"lobby",mat:"stuc",col:0xe6dcc8});
  tsign("MUNICIPALIDAD","#ffd23f",94,11.4,-263.7,"n",18,2.4);
  rubble(30,-252,5,12);fire(150,13.2,-300,1.2,true);
  sandbags(78,-250,88,-250,2);sandbags(100,-250,110,-250,2);
  lotSlab(176,300,-312,-242,1);edificio(238,-282,110,44,1,"n",{fh:8.5,kind:"teatro",mat:"stuc",col:0xd8c4a8});
  tsign("TEATRO","#ff2bd6",238,7.2,-259.7,"n",13,2.4);rubble(292,-250,4,10);
  lotSlab(312,431,-392,-242,1);edificio(372,-296,64,50,2,"e",{fh:4.5,kind:"ofi",g:"lobby",mat:"brick"});edificio(398,-328,12,12,6,"e",{fh:4.2,kind:"ofi",occ:0,mat:"brick"});
  tsign("BOMBEROS","#ff3040",404.2,7.6,-296,"e",16,3);strip(399.4,25.9,-328,1.4,0.6,1.4,0xff2bd6);glowAt(0xff2bd6,404,9,-296,20,5,0.3);
  truck(420,-306,"z",0x8a1a1a);truck(420,-280,"z",0x8a1a1a,true);
  for(const [x,z,c] of [[330,-360,0x4a5a3a],[345,-372,0x4a5a3a],[362,-360,0x5a4a3a],[378,-376,0x3a4a5a]])tent(x,z,5,6,c);
  sandbags(320,-346,420,-346,3);wire(316,-388,426,-388);truck(400,-366,"x",0x3a4a2a);tank(415,-375,1.57);watchtower(326,-384,6,0.8);
  lotSlab(22,300,-392,-324,1);edificio(160,-362,256,50,1,"n",{fh:7.6,kind:"merc",roof:"none",mat:"conc"});
  for(let x=38;x<290;x+=12.6)gable(x,7.75,-362,12.4,50,2.6,roofKey(pk([0x5a6068,0x4a3a2a,0x6a4a2a])),false);
  tsign("MERCADO","#ffb030",160,6,-336.8,"n",14,3);fire(60,7.6,-370,1.3,true);rubble(270,-330,4,10);
  lotSlab(22,306,-476,-404,1);for(const [x,w] of [[92,100],[236,90]]){stack(x,0.15,-440,w+4,0.45,44,roofKey(0xb8c0c8));flat(x,0.5,-440,w,0.06,40,"e|"+hx(0x0a3a32));rubble(x+rn(-20,20),-440,4,6,0.5);}
  edificio(164,-466,40,14,1,"n",{fh:5.5,kind:"hall",mat:"conc",col:0xd0d8dc});tsign("PISCINA","#22e8ff",164,7.6,-458.8,"n",11,2.5);
  wire(22,-410,300,-410);for(const [x,z] of [[40,-420],[290,-462]])tree(x,z,"dead");}
/* ---- estadio (óvalo con campamento de refugiados) ---- */
function buildEstadio(){const cx=571,cz=-472,A=200,B=92,N=60;lotSlab(312,WX1,WZ0,-404,6,0x221c1a);
  topq(cx,0.17,cz,A*1.7,B*1.6,roofKey(0x163a1c));for(const [w,d,x] of [[A*1.5,0.3,0],[0.3,B*1.3,0]])topq(cx+x,0.18,cz,w,d,"e|"+hx(0x8a9a8a));
  for(let i=0;i<N;i++){const t0=i/N*6.283,t1=(i+1)/N*6.283,tm=(t0+t1)/2;if(i%15===0)continue;
    for(let k=0;k<4;k++){const a=A+8+k*7,b=B+8+k*7,x0=cx+a*Math.cos(t0),z0=cz+b*Math.sin(t0),x1=cx+a*Math.cos(t1),z1=cz+b*Math.sin(t1);
      const L=Math.hypot(x1-x0,z1-z0)+0.6,ang=Math.atan2(-(z1-z0),x1-x0),broken=(i*7+k)%11===0;
      const h=k<3?(2.6+k*3)*(broken?0.4:1):(broken?7:18);rbox((x0+x1)/2,0.15,(z0+z1)/2,L,h,k<3?7:3,ang,k<3?roofKey(pk([0x3a3e48,0x44485a,0x2a5a7a,0x7a2a2a])):"w|g2",roofKey(0x2a2c34),true);
      if(broken&&k===3){rubble((x0+x1)/2,(z0+z1)/2,6,10);if(nFire<70){nFire++;fire((x0+x1)/2,7,(z0+z1)/2,1.4,true);}}}}
  for(const t of [0.8,2.35,3.95,5.5]){const x=cx+(A+48)*Math.cos(t),z=cz+(B+48)*Math.sin(t);strip(x,0.15,z,0.8,38,0.8,0x3a3a44);addBox(x,0.15,z,1,38,1,"b");strip(x,38,z,6,2.4,1,0xf0f6ff);glowAt(0xf0f6ff,x,39,z,14,8,0.6);
    beam(x,38,z,Math.atan2(x-cx,z-cz)+Math.PI,1.15,0.5,0.12);}
  for(let i=0;i<34;i++){const a=rng()*6.283,r=Math.sqrt(rng())*0.8;tent(cx+Math.cos(a)*A*r,cz+Math.sin(a)*B*r,rn(3.5,5),rn(4,6),pk([0x3a5a7a,0x6a3a2a,0x4a6a3a,0x6a5a2a,0x5a3a6a,0x8a8a90]),rng()<0.5?"x":"z");}
  for(let i=0;i<5;i++)fire(cx+rn(-A*0.6,A*0.6),0.17,cz+rn(-B*0.6,B*0.6),0.6,i<2);truck(cx-40,cz+30,"x",0x3a4a2a);truck(cx+60,cz-20,"z",0x6a6a70);
  tsign("ESTADIO","#ff4a20",cx,24,cz+B+38.6,"n",22,5);
  for(const [x,z,a] of [[470,-340,0.2],[620,-336,1.4],[760,-350,0.4]])tank(x,z,a);sandbags(450,-330,520,-330,3);sandbags(600,-326,700,-326,3);truck(540,-334,"x",0x3a4a2a,true);}
/* ---- campus oriente ---- */
function court(x,z,w,d,col){topq(x,0.17,z,w,d,roofKey(col||0x2a3a5a));const L="e|"+hx(0x8a92a0);topq(x,0.18,z-d/2+0.2,w,0.2,L);topq(x,0.18,z+d/2-0.2,w,0.2,L);topq(x-w/2+0.2,0.18,z,0.2,d,L);topq(x+w/2-0.2,0.18,z,0.2,d,L);topq(x,0.18,z,0.2,d,L);}
function field(x,z,w,d){topq(x,0.17,z,w,d,roofKey(0x1a4a22));const L="e|"+hx(0x9aa89a);topq(x,0.18,z-d/2+0.6,w-2,0.3,L);topq(x,0.18,z+d/2-0.6,w-2,0.3,L);topq(x-w/2+1,0.18,z,0.3,d-2,L);topq(x+w/2-1,0.18,z,0.3,d-2,L);topq(x,0.18,z,0.3,d-2,L);
  for(const s of [-1,1]){strip(x+s*(w/2-1.5),0.17,z-3.6,0.2,2.4,0.2,0xe0e0e8);strip(x+s*(w/2-1.5),0.17,z+3.6,0.2,2.4,0.2,0xe0e0e8);strip(x+s*(w/2-1.5),2.5,z,0.2,0.2,7.4,0xe0e0e8);}}
function buildCampus(){
  lotSlab(527,769,-166,-25,7);edificio(600,-140,120,22,6,"n",{fh:3.8,kind:"aula",g:"lobby",mat:"conc"});edificio(735,-100,30,90,7,"w",{fh:3.8,kind:"ofi",mat:"conc"});
  edificio(585,-56,56,18,2,"n",{fh:3.8,kind:"aula",dmg:1,mat:"conc"});rubble(590,-40,8,16);fire(600,8,-56,1.6,true);
  mmAdd(600,-140,120,22);mmAdd(735,-100,30,90);mmAdd(585,-56,56,18);tsign("UNIVERSIDAD","#c070ff",600,20,-128.8,"n",22,4);
  court(660,-90,30,16);sandbags(640,-102,680,-102,3);sandbags(640,-78,680,-78,3);tank(560,-100,0.9);truck(700,-40,"x",0x3a4a2a);truck(690,-150,"z",0x3a4a2a,true);watchtower(540,-40,7,0.3);beam(720,27.2,-100,2.3,1.0,1.2,0.14);
  for(const [x,z] of [[640,-30],[620,-110],[700,-120]])tree(x,z,rng()<0.5?"dead":"lush");
  lotSlab(475,645,25,132,7);edificio(565,58,140,20,5,"s",{fh:3.8,kind:"aula",g:"lobby",mat:"brick"});edificio(500,100,24,44,7,"w",{fh:3.8,kind:"ofi",mat:"conc"});mmAdd(565,58,140,20);mmAdd(500,100,24,44);
  tsign("UNIVERSIDAD","#c070ff",565,15,47.8,"s",20,3.6);court(580,105,30,18,0x3a2a4a);sandbags(520,80,640,80,2);rubble(620,120,6,12);fire(500,26,100,1.4,true);
  lotSlab(655,895,25,132,7,0x1c2418);field(775,78,200,92);
  rubble(740,70,6,14);fire(740,0.2,70,1.3,true);
  lotSlab(565,895,142,470,7);edificio(640,175,130,24,4,"n",{fh:3.8,kind:"aula",g:"lobby",mat:"conc"});edificio(850,250,34,100,6,"w",{fh:3.6,kind:"ofi",mat:"stuc"});edificio(620,300,60,40,3,"n",{fh:3.4,kind:"aula",dmg:1,mat:"conc"});
  mmAdd(640,175,130,24);mmAdd(850,250,34,100);mmAdd(620,300,60,40);tsign("INSTITUTO","#22e8ff",640,13,187.2,"n",20,3.6);
  field(720,400,150,84);for(let i=0;i<10;i++)tent(rn(600,820),rn(330,350),4,5,pk([0x3a5a7a,0x6a3a2a,0x4a6a3a,0x8a8a90]));
  rubble(650,320,8,16);fire(620,10,300,1.5,true);fire(850,22,220,1.2,true);watchtower(580,460,6,-1.2);tank(800,320,0.2);truck(760,190,"x",0x3a4a2a);}
/* ---- Templo Votivo: megacatedral de hormigón semidestruida y fortificada ---- */
const CROSS={mats:[]};
function buildTemplo(){const C=[-845,20],cK=roofKey(0x5a5e68),cR=roofKey(0x4a4e58);
  lotSlab(-985,-705,-95,135,4,0x24282e);
  const tx=-890,tz=15;
  for(const [dx,h] of [[-45,32],[-15,30],[15,14],[45,33]]){stack(tx+dx,0.15,tz,30,h,58,cK,cR);}
  rubble(tx+15,tz,14,40,14);rubble(tx+15,tz+34,9,22);fire(tx+15,14,tz,2,true);
  stack(tx-15,30.15,tz,64,8,42,cK,cR);stack(tx-20,38.15,tz,40,7,24,cK,cR);stack(tx+45,33.15,tz,22,6,36,cK,cR);
  for(let z=-20;z<=20;z+=5){flat(tx+60.08,4,tz+z,0.12,24,1.3,"e|"+hx(0x1a6a7a));}
  flat(tx+60.1,0.15,tz,0.12,9,8,"e|"+hx(0x05090c));glowAt(0x22e8ff,tx+62,6,tz,14,14,0.25);lightAt(0x7ae8ff,tx+66,8,tz,0.8);
  annex(tx+45,tz,30,58,2,1,0);
  const bx=-935,bz=-28;stack(bx,0.15,bz,20,88,20,cK,cR);stack(bx,88.15,bz,14,8,14,cK,cR);for(let y=10;y<84;y+=8)flat(bx+10.06,y,bz,0.1,5,1.2,"e|"+hx(0x1a6a7a));
  rubble(bx+14,bz+10,6,14);
  {const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:0x22f0ff,transparent:true,opacity:1,fog:false});
   const v=new THREE.Mesh(new THREE.BoxGeometry(2.2,30,2.2),mat);v.position.y=15;const h=new THREE.Mesh(new THREE.BoxGeometry(18,2.4,2.2),mat);h.position.y=21;g.add(v,h);
   const gl=glow(0x22e8ff,40,46,0.55);gl.position.y=17;g.add(gl);g.position.set(bx,96.3,bz);scene.add(g);CROSS.mats.push(mat,gl.material);CROSS.gl=gl;
   lightAt(0x22e8ff,bx+14,90,bz,1.0);}
  // anillo de fortificación con dos puertas
  const R=118,N=44;for(let i=0;i<N;i++){const t0=i/N*6.283,t1=(i+1)/N*6.283,tm=(t0+t1)/2;if(i===0||i===N-1||i===22)continue;
    const x0=C[0]+R*Math.cos(t0),z0=C[1]+R*Math.sin(t0),x1=C[0]+R*Math.cos(t1),z1=C[1]+R*Math.sin(t1),L=Math.hypot(x1-x0,z1-z0)+0.8,ang=Math.atan2(-(z1-z0),x1-x0);
    const br=i%9===4;rbox((x0+x1)/2,0,(z0+z1)/2,L,br?2.2:6.5,2.6,ang,roofKey(0x4a4a50),roofKey(0x5a5a60),true);if(br)rubble((x0+x1)/2,(z0+z1)/2,4,8);
    if(i%7===3)watchtower(C[0]+(R-6)*Math.cos(tm),C[1]+(R-6)*Math.sin(tm),8,i%14===3?-tm+Math.PI/2:null);}
  const gx=C[0]+R,gz=C[1];jersey(gx+6,gz-12,gx+6,gz-3);jersey(gx+12,gz+3,gx+12,gz+12);sandbags(gx-8,gz-12,gx-8,gz-4,3);sandbags(gx-8,gz+4,gx-8,gz+12,3);wire(gx+18,gz-30,gx+18,gz-14);wire(gx+18,gz+14,gx+18,gz+30);
  tank(gx+26,gz-22,1.2);beam(gx+2,7,gz-14,1.4,0.95,0.9,0.2);beam(gx+2,7,gz+14,1.9,0.95,0.9,0.17);
  for(let i=0;i<16;i++){const a=rng()*6.283,r=rn(70,105);const x=C[0]+Math.cos(a)*r,z=C[1]+Math.sin(a)*r;if(Math.hypot(x-tx,z-tz)<60)continue;tent(x,z,rn(3.5,5),rn(4,6),pk([0x3a4a5a,0x5a4a3a,0x4a4a4a]),rng()<0.5?"x":"z");}
  for(const [x,z] of [[-800,80],[-790,-40],[-760,40]])fire(x,0,z,0.7,false);for(let i=0;i<12;i++)crate(C[0]+rn(-100,100),C[1]+rn(-60,90),rn(1.2,2.4),0x3a3040);
  tsign("TEMPLO VOTIVO","#7ae8ff",tx+60.2,27,tz,"e",22,3.6);}
/* ---- patio ferroviario (sur-poniente) ---- */
function buildRail(){const x0=-1040,x1=-625;MAPLOTS.push([x0,x1,152,288,3]);topq((x0+x1)/2,0.03,220,x1-x0,136,roofKey(0x1c1610));
  const RK="r|"+hx(0x6a6a74);for(const z of [170,184,206,220,246,260])box((x0+x1)/2,0.03,z,x1-x0,0.12,0.18,RK,RK,false);
  for(const z of [177,213,253])for(let x=x0+5;x<x1;x+=3)topq(x,0.035,z,0.5,11,roofKey(0x2a1e16));
  for(let i=0;i<8;i++){const x=-1000+i*21.5;stack(x,0.15,177,20,3.6,3.4,"w|g2",roofKey(0x5a6070),[4,3.6]);}
  for(let i=0;i<6;i++){const x=-900+i*22,a=i>2?(i-2)*0.12:0;rbox(x,0.15,213+(i>2?(i-2)*2.5:0),20,3.6,3.4,a,"w|g0",roofKey(0x4a5060),true);if(i===4)fire(x,3.6,218,1.6,true);}
  for(let i=0;i<9;i++)stack(-1010+i*18,0.15,253,16,3.4,3.2,roofKey(pk([0x6a3a22,0x3a4a5a,0x5a4a2a])),roofKey(0x3a2a1e));
  for(const x of [-990,-930,-870]){edificio(x,282,40,10,1,"n",{fh:6.85,kind:"hall",roof:"none",mat:"brick"});gable(x,7,282,41,11,2.6,roofKey(0x7a3020),true);}
  for(const [x,z] of [[-700,230],[-760,190],[-830,265]])rubble(x,z,6,14);fire(-700,0,232,1.4,true);beam(-680,9,160,2.6,0.95,0.9,0.2);strip(-680,0,160,0.4,9,0.4,0x3a3440);}
/* ---- manzanas de Monumento con 5 de Abril: centro comercial, urgencias y la torre ---- */
function buildCentro(){
  lotSlab(-139,-24,-146,-28,0);edificio(-81.5,-90,100,90,3,"n",{fh:4.6,kind:"shop",mat:"conc"});
  flat(-81.5,13.4,-44.9,100,0.4,0.2,"e|"+hx(0x22e8ff));flat(-81.5,0.2,-44.9,100,0.3,0.2,"e|"+hx(0xff2bd6));tsign("CENTRO COMERCIAL","#ff2bd6",-81.5,10.5,-44.8,"n",24,3.4);
  sign("star","#22e8ff",-120,10,-44.8,"n",4,4);sign("bolt","#ffd23f",-43,10,-44.8,"n",4,4);
  rubble(-128,-50,7,18);fire(-128,14,-60,1.6,true);for(const x of [-110,-95,-60,-45])carAt(x,-34,"x",0,true);jersey(-139,-30,-100,-30);beam(-40,14.6,-60,2.4,1.0,1.0,0.15);
  lotSlab(-139,-24,28,130,0);edificio(-81.5,90,96,54,4,"s",{fh:4,kind:"hosp",mat:"stuc",col:0xe8ecec});
  tsign("URGENCIAS","#ff3050",-81.5,13.2,62.8,"s",16,3);sign("cross","#ff3050",-40,13,62.8,"s",5,5);sign("cross","#ff3050",-123,13,62.8,"s",5,5);
  for(const x of [-125,-108,-55,-38]){tent(x,42,7,8,0xd8dce0);strip(x,2.75,42,1.6,0.2,0.4,0xff2030);}
  truck(-92,38,"x",0xd8d8e0);sandbags(-139,32,-110,32,2);sandbags(-53,32,-24,32,2);
  lotSlab(-139,-24,-296,-162,0);buildTorre();
  for(const s of [-1,1])sign("cross","#ff3050",TW.x+s*22.1,30,TW.z,s<0?"w":"e",6,6);
  for(const [x,z] of [[-130,-290],[-34,-290],[-130,-170]])tree(x,z,"lush");}
/* ---- bordes del mundo: muros y horizonte ---- */
function buildRim(){arqRim();}
/* ---- ensamblado ---- */
{const XL=[-1045,-1008,-931,-854,-777,-700,-623,-546,-469,-378,-301,-224,-147,-16],ZL=[-610,-542,-465,-388,-304,-220,-154,-77,-20,20,70,137,214,291,375,475];
 const WD={[-1045]:0,[-16]:0,[-610]:0,[-20]:0,[20]:0,[475]:0,[-469]:13,[-147]:15,[-388]:13,[-220]:13,[137]:13};
 gridFill(XL,ZL,WD,(x,z)=>z<0?(x>-147?[0,"blocks",0]:[2,rng()<0.5?"blocks":"casas",2]):[3,rng()<0.78?"casas":"mix",2]);
 const XE=[16,102,200,300,438,522,606,690,774,WX1],ZE=[WZ0,-540,-480,-398,-318,-236,-171,-90,-20];
 gridFill(XE,ZE,{[16]:0,[WX1]:0,[WZ0]:0,[-20]:0,[438]:14,[-236]:12},(x,z)=>[x<438?1:7,rng()<0.45?"blocks":"mix",x<438?1:0]);
 const XS=[16,102,200,290,380,470,560,650,740,WX1],ZS=[20,70,137,214,291,375,WZ1];
 gridFill(XS,ZS,{[16]:0,[WX1]:0,[20]:0,[WZ1]:0,[200]:14,[137]:13},(x,z)=>[x>440?7:3,rng()<0.6?"casas":(rng()<0.6?"mix":"blocks"),3]);}
buildPlaza();buildCivic();buildEstadio();buildCampus();buildTemplo();buildRail();buildCentro();buildRim();
paintRoads();parkCars();roadLamps();
for(let t=-560;t<440;t+=12){if(Math.abs(t)<24||onMR(0,t,MR[0]))continue;slab(-1.6,1.6,t-4.5,t+4.5,0x16301e,0.3);if(rng()<0.6)tree(0,t,rng()<0.3?"dead":"lush");}
for(let t=-590;t<880;t+=12){if(Math.abs(t)<20||onMR(t,0,MR[1]))continue;slab(t-4.5,t+4.5,-1.6,1.6,0x2a2c34,0.45);if(rng()<0.25)jersey(t-4,0,t+4,0);}
tank(28,24,0.1);tank(-36,-30,1.4);truck(-24,26,"x",0x3a4a2a);sandbags(18,26,30,26,2);
for(const [q,x,z,ty,nm,tn,cn,sc,lv,rd] of [
 [0,90,48,"rat","Ratas del paradero",0xb8c0d0,5,1,2,8],[2,-224,-77,"rat","Perros de la población",0xe0a050,6,1.05,4,8],[2,-378,-154,"rat","Jauría de Hnos. Carrera",0xc87a30,7,1.1,6,8],
 [2,-469,-388,"drone","Vigías de Ordóñez",0xffb040,4,1,7,9],[2,-546,-304,"rat","Ratas de pasaje",0xd05050,7,1.1,8,8],[2,-301,-542,"rat","Plaga del norte",0x8a6a50,8,1.15,9,9],
 [2,-700,-465,"drone","Centinelas oxidados",0xff6a30,4,1.2,10,9],[2,-854,-304,"rat","Jauría de Rinconada",0x8a6a50,8,1.25,12,9],[4,-990,-250,"drone","Ojos del camino",0x9ad8ff,4,1.2,13,9],
 [3,-224,137,"rat","Perros de El Carmen",0xff90c0,6,1.05,5,8],[3,-469,214,"rat","Ratas de La Colonia",0xd070c0,7,1.1,7,8],[3,-700,375,"drone","Zumbadores del sur",0xe8e060,4,1.1,10,9],
 [3,-931,375,"rat","Plaga de las vías",0x8a6a50,8,1.25,12,9],[3,-800,230,"drone","Guardias del patio",0xff6a30,4,1.2,11,10],
 [4,-810,70,"drone","Centinelas del templo",0x7ae8ff,4,1.3,15,10],[4,-880,95,"rat","Fieles hambrientos",0xb0e0ff,8,1.3,16,10],
 [3,200,214,"rat","Ratas de Llona",0xff90c0,6,1.05,5,8],[3,102,375,"rat","Jauría del pasaje",0xd070c0,7,1.1,6,8],[3,290,375,"drone","Faroles caídos",0xffb040,4,1.05,7,9],
 [7,606,-236,"rat","Perros del campus",0xc070ff,7,1.1,8,9],[7,775,78,"drone","Restos del helicóptero",0xc0e8ff,4,1.2,9,10],[7,720,300,"rat","Jauría del instituto",0xb080ff,8,1.15,10,10],
 [6,571,-472,"drone","Saqueadores del estadio",0xff6a30,5,1.25,12,14],[6,480,-360,"rat","Ratas de tribuna",0xff8a50,7,1.15,11,9],
 [1,102,-540,"rat","Ratas de la piscina",0x60d0b0,6,1.05,6,8],[1,200,-480,"drone","Gaviotas de cobre",0x70e0e0,4,1.05,7,9],[7,522,-90,"rat","Perros de Esquina Blanca",0xc87a30,7,1.1,7,8],[7,690,-236,"drone","Vigías del oriente",0xc0a0ff,4,1.1,9,9]])
  {addCamp(q,x,z,ty,nm,tn,cn,sc,lv,rd);crate(x+4,z+3,2,0x3a3040);strip(x,0,z,0.8,0.4,0.8,0xff3050);glowAt(0xff3050,x,1,z,4,3,0.35);}


flushBatches();ALODM.push(...aflush(ASTAT,true));
buildGrid();

// respiraderos de vapor
const vents=[[-8,-4],[10,-8],[-18,10],[20,2],[2,16]];
for(const [x,z] of vents){const m=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.7,0.06,10),lam(0x0c0818));m.position.set(x,0.03,z);scene.add(m);}
// vehículos flotantes
const flyers=[];
for(let i=0;i<0;i++){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(2.6,0.7,1.2),lam(0x2b2250));g.add(b);
  const l1=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.2),new THREE.MeshBasicMaterial({color:i%2?0xff2bd6:0x22e8ff}));l1.position.set(1.3,0,0);g.add(l1);
  const gl=glow(i%2?0xff2bd6:0x22e8ff,4,4,0.7);gl.position.set(1.4,0,0);g.add(gl);scene.add(g);flyers.push({g,cx:rr(-700,600),cz:rr(-450,350),R:rr(60,200),sp:rr(0.04,0.09)*(i%2?1:-1),y:rr(40,110),ph:rr(0,6.28)});}
// lluvia
const RAIN=520,rainPos=new Float32Array(RAIN*6),rainSeed=[];
for(let i=0;i<RAIN;i++)rainSeed.push([rr(-26,26),rr(0,30),rr(-26,26)]);
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute("position",new THREE.BufferAttribute(rainPos,3));
const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0x9ad8ff,transparent:true,opacity:0.32,fog:false}));rain.frustumCulled=false;scene.add(rain);

/* ================= Personajes de voxels ================= */
const PALH={h:"#6a3cd0",H:"#a77dff",o:"#ff8a1f",O:"#e89a86",s:"#dca07c",S:"#b4744f",e:"#120a24",m:"#9a3a40",
  a:"#ff3fd8",u:"#38f4ff",l:"#ffb030",x:"#3a4668",X:"#283250",
  j:"#2f7fa8",J:"#1f5878",w:"#e6eef5",b:"#34344a",y:"#ffd23f",p:"#566a3e",P:"#3f5030",q:"#6e8454",k:"#46322a",K:"#221619",r:"#ff3050",
  M:"#9a8a7a",N:"#6a5a4c",Y:"#ffe14a",c:"#22e8ff",R:"#ff2040",d:"#3d3458",D:"#5e5088",g:"#9a9ab8",t:"#6a5a7e",T:"#41304f",B:"#d8f4ff"};
const PAL={};for(const k in PALH){const c=new THREE.Color(PALH[k]);PAL[k]=[c.r,c.g,c.b];}
const FACE_DEFS=[
 {n:[1,0,0],g:[1,0,0],s:0.78,v:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]},
 {n:[-1,0,0],g:[-1,0,0],s:0.7,v:[[0,0,1],[0,1,1],[0,1,0],[0,0,0]]},
 {n:[0,1,0],g:[0,-1,0],s:1.08,v:[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]},
 {n:[0,-1,0],g:[0,1,0],s:0.5,v:[[0,0,1],[0,0,0],[1,0,0],[1,0,1]]},
 {n:[0,0,1],g:[0,0,1],s:0.62,v:[[1,0,1],[1,1,1],[0,1,1],[0,0,1]]},
 {n:[0,0,-1],g:[0,0,-1],s:0.95,v:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]}];
function voxGeo(part,v,ox,oy,oz,flat){
  const w=part.w,h=part.h,d=part.d,g=new Array(w*h*d);
  for(let z=0;z<d;z++)for(let y=0;y<h;y++)for(let x=0;x<w;x++)g[(z*h+y)*w+x]=part.f(x,y,z)||null;
  const has=(x,y,z)=>x>=0&&x<w&&y>=0&&y<h&&z>=0&&z<d&&g[(z*h+y)*w+x];
  const pos=[],nor=[],col=[],idx=[];let vi=0;
  for(let z=0;z<d;z++)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=g[(z*h+y)*w+x];if(!k)continue;const c=PAL[k]||[1,0,1];
    const nz=0.93+0.1*((((x*73856093)^(y*19349663)^(z*83492791))&255)/255);
    const bx0=(x-w/2)*v+ox,by0=(h-1-y)*v+oy,bz0=(z-d/2)*v+oz;
    for(const F of FACE_DEFS){if(has(x+F.g[0],y+F.g[1],z+F.g[2]))continue;
      const ax=F.n[0]?0:F.n[1]?1:2,t1=ax===0?1:0,t2=ax===2?1:2;
      for(const q of F.v){pos.push(bx0+q[0]*v,by0+q[1]*v,bz0+q[2]*v);nor.push(F.n[0],F.n[1],F.n[2]);
        let ao=1;if(!flat){const s1=q[t1]?1:-1,s2=q[t2]?1:-1,A=[0,0,0],B=[0,0,0];A[t1]=t1===1?-s1:s1;B[t2]=t2===1?-s2:s2;
          const bx=x+F.g[0],by=y+F.g[1],bz=z+F.g[2];const a=has(bx+A[0],by+A[1],bz+A[2])?1:0,b=has(bx+B[0],by+B[1],bz+B[2])?1:0,cc=has(bx+A[0]+B[0],by+A[1]+B[1],bz+A[2]+B[2])?1:0;
          const lvl=(a&&b)?0:3-(a+b+cc);ao=[0.46,0.66,0.84,1][lvl];}
        const sh=(flat?1.15:F.s*nz)*ao;col.push(Math.min(1,c[0]*sh),Math.min(1,c[1]*sh),Math.min(1,c[2]*sh));}
      idx.push(vi,vi+1,vi+2,vi,vi+2,vi+3);vi+=4;}}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));geo.setAttribute("color",new THREE.Float32BufferAttribute(col,3));
  geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idx),1));return geo;}
const voxMat=new THREE.MeshLambertMaterial({vertexColors:true,color:0xe4e4e4});
function vox(part,v,ox,oy,oz){return new THREE.Mesh(voxGeo(part,v,ox||0,oy||0,oz||0),voxMat);}
// versión con contorno oscuro (tipo pixel-art) y piezas de neón que brillan por sí solas
const ACC="aulzc",glowMat=new THREE.MeshBasicMaterial({vertexColors:true,color:0x9a9a9a}),outMat=new THREE.MeshBasicMaterial({color:0x07030f,side:THREE.BackSide});
function voxO(part,v,ox,oy,oz){ox=ox||0;oy=oy||0;oz=oz||0;const g=new THREE.Group(),W=part.w,H=part.h,D=part.d;
  const solid={w:W,h:H,d:D,f:(x,y,z)=>{const k=part.f(x,y,z);return k&&ACC.indexOf(k)<0?k:null;}};
  const acc={w:W,h:H,d:D,f:(x,y,z)=>{const k=part.f(x,y,z);return k&&ACC.indexOf(k)>=0?k:null;}};
  g.add(new THREE.Mesh(voxGeo(solid,v,ox,oy,oz),voxMat));
  const ag=voxGeo(acc,v,ox,oy,oz,true);if(ag.index&&ag.index.count>0)g.add(new THREE.Mesh(ag,glowMat));
  const og=voxGeo(part,v,ox,oy,oz);og.computeBoundingBox();const bb=og.boundingBox,t=v*0.6;
  const sx=bb.max.x-bb.min.x,sy=bb.max.y-bb.min.y,sz=bb.max.z-bb.min.z,cx=(bb.max.x+bb.min.x)/2,cy=(bb.max.y+bb.min.y)/2,cz=(bb.max.z+bb.min.z)/2;
  const om=new THREE.Mesh(og,outMat);om.scale.set(1+2*t/sx,1+2*t/sy,1+2*t/sz);om.position.set(cx*(1-om.scale.x),cy*(1-om.scale.y),cz*(1-om.scale.z));g.add(om);return g;}
const CK=2,_cc=new Map(),ACCK="culaz";
function coarse(part){if(_cc.has(part))return _cc.get(part);
  const W=Math.ceil(part.w/CK),H=Math.ceil(part.h/CK),D=Math.ceil(part.d/CK),oy0=H*CK-part.h,ox0=Math.floor((W*CK-part.w)/2),oz0=Math.floor((D*CK-part.d)/2);
  const f=(X,Y,Z)=>{const cnt={};let n=0;
    for(let a=0;a<CK;a++)for(let b=0;b<CK;b++)for(let c=0;c<CK;c++){const x=X*CK+a-ox0,y=Y*CK+b-oy0,z=Z*CK+c-oz0;
      if(x<0||y<0||z<0||x>=part.w||y>=part.h||z>=part.d)continue;const k=part.f(x,y,z);if(k){cnt[k]=(cnt[k]||0)+1;n++;}}
    if(n<CK*CK*CK/3)return null;let best=null,bc=0,acc=null,ac=0;
    for(const k in cnt){if(ACCK.includes(k)){if(cnt[k]>ac){ac=cnt[k];acc=k;}}if(cnt[k]>bc){bc=cnt[k];best=k;}}
    return (acc&&ac>=3)?acc:best;};
  const r={w:W,h:H,d:D,f};_cc.set(part,r);return r;}
function voxK(part,v,ox,oy,oz){return voxO(coarse(part),v*CK,ox,oy,oz);}
function fromMaps(front,back,D){const h=front.length,w=front[0].length;return {w,h,d:D,f:(x,y,z)=>{const m=(z===0||!back)?front:back;const c=m[y][x];return c==="."?null:c;}};}
const KIT=fromMaps(["wwwwwww","wwwrwww","wwrrrww","wwwrwww","wwwwwww"],null,3);
const V=0.026,H0=35*V;
const rf=(a,b,t)=>a+(b-a)*t;
const hsh=(a,b,c)=>{let n=(a*374761393+b*668265263+c*1274126177)|0;n=Math.imul(n^(n>>>13),1274126177);return(((n^(n>>>16))>>>0)%1000)/1000;};
const camo=(x,y,z)=>{const n=hsh((x/2)|0,(y/3)|0,(z/2)|0);return n<0.26?"P":n<0.5?"q":"p";};
function lim(h,mrx,mrz,rxf,rzf,col){const w=2*Math.ceil(mrx)+1,d=2*Math.ceil(mrz)+1,cx=(w-1)/2,cz=(d-1)/2;
  return {w,h,d,f:(x,y,z)=>{const t=h>1?y/(h-1):0,rx=rxf(t),rz=rzf(t),dx=x-cx,dz=z-cz;if(dx*dx/(rx*rx)+dz*dz/(rz*rz)>1.04)return null;return col(x,y,z,dx,dz,t,h);}};}
const SHIN=lim(15,3.6,3.6,t=>2.2+1.5*Math.sin(Math.PI*clamp(t*1.2,0,1)),t=>2.2+1.4*Math.sin(Math.PI*clamp(t*1.2,0,1)),(x,y,z,dx,dz,t,h)=>{
  if(y>=h-6){if(y===h-6)return"u";return y===h-1?"K":"k";}   // bota con aro de neón
  if(y<=3)return"X";                                         // rodillera
  return"x";});
const THIGH=lim(16,4.6,4.6,t=>rf(4.3,3.2,t),t=>rf(4.2,3.1,t),(x,y,z,dx,dz,t,h)=>{
  const rx=rf(4.3,3.2,t);
  if(Math.abs(dx)>rx-1.4&&Math.abs(dz)<1.3&&y>=2&&y<=h-4)return"a";   // franja magenta lateral
  if(y>=h-3)return"X";return"x";});
const FOOT={w:5,h:4,d:8,f:(x,y,z)=>{if(y===3){return(x===0||x===4)&&z>=1&&z<=6?"u":"K";}if(z===0&&(y<2||x===0||x===4))return null;if(z===0&&y===2)return"K";if(y===0&&z>=2&&z<=4&&x===2)return"w";return"k";}};
const TOE={w:5,h:3,d:4,f:(x,y,z)=>{if(y===2)return"K";if(z===3&&(y===0||x===0||x===4))return null;if(z===3&&y===1)return"K";return"k";}};
const PELVIS=lim(6,6.8,4.4,t=>6.5,t=>4.2,(x,y,z,dx,dz)=>{if(y<=1){if(dz<-2.6&&Math.abs(dx)<=1.4)return"u";return"K";}return"x";});
const ABDO=lim(7,6.4,4.5,t=>rf(5.7,6.2,t),t=>rf(4,4.3,t),(x,y,z,dx,dz,t,h)=>{if(y>=h-2)return"u";if(dz<-3&&Math.abs(dx)<=0.6)return"u";return y>=h-3?"J":"j";});
const CHEST=lim(11,7.7,5.2,t=>t<0.13?rf(4.2,7.4,t/0.13):rf(7.4,5.9,(t-0.13)/0.87),t=>rf(4.3,4.7,t),(x,y,z,dx,dz,t,h)=>{
  if(y<=1&&Math.abs(dx)<4.8)return"w";                         // cuello alto blanco
  if(dz<-3.2&&Math.abs(dx)<=0.6&&y>=2)return"u";               // cierre de neón
  if(dz<-3){const px=Math.round(dx+4),py=y-4;                 // parche de cruz roja (pecho izq.)
    if(px>=-1&&px<=1&&py>=0&&py<=2)return(px===0||py===1)?"r":"w";}
  if(dz<-3&&Math.abs(Math.abs(dx)-2.2)<=0.5&&y>=2)return"a";   // ribete rosado junto al cierre
  if(y===h-1)return"a";                                        // ribete inferior
  if(y>=h-3&&dz<-1)return"J";
  if(Math.abs(dx)>6.2&&y>=2&&y<=3)return"a";                   // hombreras con neón
  return((x+y)%3===0&&hsh(x,y,z)>0.4)?"J":"j";});             // trama de tela
const NECK=lim(3,2.4,2.4,t=>2.1,t=>2.1,()=>"S");
// cabeza grande y estilizada: elipsoide con rostro pintado en la cara frontal
const HW=11,HH=13,HD=11;
const hsolid=(x,y,z)=>{const ty=Math.max(0,(y-8)/4.5),rx=5.6*(1-0.3*ty),rz=5.8*(1-0.16*ty);const dx=(x-5)/rx,dy=(y-5.9)/6.8,dz=(z-5.3)/rz;return dx*dx+dy*dy+dz*dz<=1.02;};
const HEAD={w:HW,h:HH,d:HD,f:(x,y,z)=>{
  if(!hsolid(x,y,z))return null;
  const front=!hsolid(x,y,z-1),ex=Math.abs(x-5);
  if(front&&y>=3&&y<=7&&ex<=4){                                            // visor con pantalla LED "CYB"
    if(y===3||y===7)return"K";const G=[["ccc","c.c","ccc"],["c.c",".c.",".c."],["ccc","cc.","ccc"]],gi=(x-1)/3|0,gx=(x-1)%3;
    if(x>=1&&x<=9){const ch=G[gi][y-4][gx];return ch==="c"?"c":"e";}return"K";}
  if(ex>=5&&y>=4&&y<=6){return y===5?"u":"K";}                             // sensor óptico lateral cian
  if(!front&&y===4)return"K";                                              // correa
  if(y<=2)return hsh(x,y,z)>0.72?"H":"h";                                  // pelo arriba
  if(y===3||(y<=6&&ex>=5)||(!front&&z>=8&&y<=10))return hsh(x,y,z)>0.78?"H":"h"; // pelo lados y nuca
  if(ex>=5&&y>=7&&y<=8)return y===8?"u":"s";                               // oreja con auricular
  if(front){
    if((x===2||x===3||x===7||x===8)&&(y===7||y===8)){return(y===7&&(x===2||x===7))?"B":"e";} // ojos
    if(x===5&&y===9)return"S";                                             // nariz
    if(y===10&&x>=4&&x<=6)return"m";                                       // boca
    if(y===9&&(x===1||x===9))return"O";                                    // rubor
  }
  if(y>=11)return"S";
  return"s";}};
const HAIR=lim(13,2,2,t=>rf(1.9,0.9,t),t=>rf(1.9,0.9,t),(x,y,z,dx,dz,t,h)=>{if(y>=h-3&&Math.abs(dx)<=0.6&&dz<0)return"a";return hsh(x,y,z)>0.78?"H":"h";});
const UARM=lim(11,3,3,t=>rf(2.8,2.3,t),t=>rf(2.8,2.3,t),(x,y,z,dx,dz,t,h)=>{if(y===4)return"a";return y>=h-2?"J":"j";});
const FARM=lim(11,2.6,2.6,t=>rf(2.3,1.7,t),t=>rf(2.3,1.7,t),(x,y,z,dx,dz,t,h)=>y<=6?"j":y===7?"a":y===8?"K":"K");
const HAND={w:4,h:6,d:3,f:(x,y,z)=>{if(y===5&&(x===0||x===3))return null;return y<=2?"K":(y===3?"D":"K");}};
const GUN={w:3,h:6,d:10,f:(x,y,z)=>{if(y<=2){if(z===0&&y===1&&x===1)return"c";if(y===0&&x===1)return"M";return(x===1||y===1)?"N":null;}if(z>=6&&z<=8&&y>=3&&x===1)return"N";return null;}};
// mochila de veterinario con cruz y luces
const PACK={w:9,h:10,d:5,f:(x,y,z)=>{
  if(y===0&&(x<=1||x>=7))return null;if(z===4&&y>=3&&y<=7&&x>=2&&x<=6){const px=x-4,py=y-5;return(px===0||py===0)?"r":"w";}
  if(z===4&&(x===0||x===8)&&y>=1&&y<=8)return"u";if(y===9)return"a";return y<=2?"X":"d";}};
const player=new THREE.Group();scene.add(player);
const flipG=new THREE.Group();flipG.position.y=1.0;player.add(flipG);
const rig=new THREE.Group();rig.position.y=-1.0;flipG.add(rig);
const hips=new THREE.Group();hips.position.y=H0;rig.add(hips);hips.add(voxK(PELVIS,V,0,-3*V,0));
const kitM=voxO(KIT,V*1.1,0,0,0);kitM.position.set(-8.4*V,-1.5*V,0);hips.add(kitM);
function mkLeg(sx){const th=new THREE.Group();th.position.set(sx*3.5*V,0,0);hips.add(th);th.add(voxK(THIGH,V,0,-16*V,0));
  const kn=new THREE.Group();kn.position.y=-16*V;th.add(kn);kn.add(voxK(SHIN,V,0,-15*V,0));
  const an=new THREE.Group();an.position.y=-15*V;kn.add(an);an.add(voxK(FOOT,V,0,-4*V,-1*V));
  const to=new THREE.Group();to.position.set(0,-1*V,-5*V);an.add(to);to.add(voxK(TOE,V,0,-3*V,-2*V));return {th,kn,an,to};}
const legL=mkLeg(-1),legR=mkLeg(1);
const spine=new THREE.Group();spine.position.y=3*V;hips.add(spine);spine.add(voxK(ABDO,V,0,0,0));
const chest=new THREE.Group();chest.position.y=7*V;spine.add(chest);chest.add(voxK(CHEST,V,0,0,0));chest.add(voxO(PACK,V,0,1*V,9*V));
const neck=new THREE.Group();neck.position.y=11*V;chest.add(neck);neck.add(voxK(NECK,V,0,-0.5*V,0));
const head=new THREE.Group();head.position.y=3*V;neck.add(head);head.add(voxK(HEAD,V,0,0,0));
const hairG=new THREE.Group();hairG.position.set(0,10.8*V,5.2*V);head.add(hairG);hairG.add(voxK(HAIR,V,0,-13*V,0));
const gogGlow=glow(0xffa133,0.5,0.22,0.55);gogGlow.position.set(0,7.6*V,-6.1*V);head.add(gogGlow);
function mkArm(sx){const sh=new THREE.Group();sh.position.set(sx*8.2*V,8.5*V,0);chest.add(sh);sh.add(voxK(UARM,V,0,-11*V,0));
  const el=new THREE.Group();el.position.y=-11*V;sh.add(el);el.add(voxK(FARM,V,0,-11*V,0));
  const wr=new THREE.Group();wr.position.y=-11*V;el.add(wr);wr.add(voxK(HAND,V,0,-6*V,0));return {sh,el,wr};}
const armL=mkArm(-1),armR=mkArm(1);
const gunM=voxO(GUN,V,0,-4*V,-2.5*V);armR.wr.add(gunM);
const pglow=new THREE.PointLight(0x9fe4ff,0.12,8,1.4);pglow.position.set(0,2.4,1.8);player.add(pglow);
const pfill=new THREE.PointLight(0xffd6f0,0.12,6,1.5);pfill.position.set(0,2.0,-1.8);player.add(pfill);
// ---- pose del esqueleto (ángulos suavizados) ----
const JN=["bob","hipsX","hipsRX","hipsRZ","hipsRY","spRX","spRZ","chRX","chRY","chRZ","nkRX","hdRX","hdRY","hdRZ","thLX","thLZ","thRX","thRZ","knL","knR","anL","anR","toL","toR","shLX","shLZ","shRX","shRZ","elL","elR","wrL","wrR","hair","hairZ"];
const CJ={},TJ={};JN.forEach(k=>{CJ[k]=0;TJ[k]=0;});let animT=0,hipY=H0;
/* Ciclo de carrera medido de mocap real (CMU, sujeto 9: 7 ciclos, 12 muestras por ciclo) */
const MC={"th":[0.563,0.446,0.324,0.2,-0.015,-0.252,-0.357,-0.258,-0.031,0.226,0.496,0.654],"kn":[0.83,0.57,0.525,0.614,0.55,0.417,0.646,0.934,1.373,1.691,1.755,1.512],"an":[-0.106,-0.074,-0.009,0.051,0.013,-0.147,-0.555,-0.576,-0.518,-0.407,-0.289,-0.224],"to":[0.0,0.0,0.0,0.0,0.0,0.0,0.184,0.204,0.152,0.051,0.0,0.0],"arm":[-0.693,-0.608,-0.467,-0.285,-0.112,-0.035,-0.159,-0.245,-0.371,-0.525,-0.671,-0.758],"elb":[1.677,1.7,1.726,1.785,1.851,1.932,1.883,1.803,1.698,1.62,1.604,1.638],"roll":[0.071,0.057,0.019,-0.036,-0.074,-0.091,-0.071,-0.057,-0.019,0.036,0.074,0.091],"yaw":[0.012,0.032,0.055,0.075,0.056,0.055,-0.012,-0.032,-0.055,-0.075,-0.056,-0.055],"syaw":[0.125,0.129,0.104,0.064,0.007,-0.082,-0.125,-0.129,-0.104,-0.064,-0.007,0.082],"lift":[0.034,0.001,0.0,0.0,0.0,0.041,0.034,0.001,0.0,0.0,0.0,0.041]};
MC.fp=MC.th.map((t,i)=>t-MC.kn[i]+MC.an[i]);
function cr(a,u){const n=12,x=((u%1)+1)%1*n,i=Math.floor(x),t=x-i,p0=a[(i+n-1)%n],p1=a[i],p2=a[(i+1)%n],p3=a[(i+2)%n];return 0.5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);}
function runLeg(f,hv,w){const u=f/6.2832,sc=clamp(0.6+0.13*hv,0.6,1.55),kK=clamp(0.72+0.1*hv,0.8,1.3);
  let th=0.19+(cr(MC.th,u)-0.19)*sc,kn=cr(MC.kn,u)*kK,fp=cr(MC.fp,u),to=cr(MC.to,u);
  if(w>0){const s=Math.sin(f),c=Math.cos(f);const wth=0.36*s,wkn=0.12+0.75*Math.max(0,-c*(s<0?1:0.35));th=lerp(th,wth,w);kn=lerp(kn,wkn,w);fp=lerp(fp,0,w*0.8);to=lerp(to,0.2*Math.max(0,-s),w);}
  return {th,kn,an:fp-(th-kn),to};}
function poseCharacter(s,hv,dt,inp){
  const a=clamp(hv/9,0,1.4),t=animT,dashing=s.dashT>0,air=!s.onGround,lead=s.lead>0;
  for(const k of JN)TJ[k]=0;
  const crouch=clamp((1-s.sq)*2.6,0,1);
  if(s.flipT>0){
    TJ.thLX=TJ.thRX=1.75;TJ.knL=TJ.knR=2.3;TJ.anL=TJ.anR=0.3;TJ.shLX=TJ.shRX=1.2;TJ.elL=TJ.elR=2.1;TJ.spRX=-0.5;TJ.chRX=-0.55;TJ.hdRX=-0.2;TJ.shLZ=-0.15;TJ.shRZ=0.15;TJ.hair=0.6;
  }else if(s.sliding){
    TJ.chRX=0.4;TJ.spRX=0.3;TJ.hdRX=-0.45;TJ.hipsRX=0.1;TJ.thLX=1.45;TJ.knL=0.12;TJ.anL=0.5;TJ.toL=0.2;TJ.thRX=0.5;TJ.knR=2.15;TJ.anR=-0.3;TJ.thRZ=0.25;
    TJ.shLX=-0.9;TJ.elL=0.35;TJ.shLZ=-0.55;TJ.shRX=0.8;TJ.elR=0.5;TJ.shRZ=0.5;TJ.hair=-0.9;
  }else if(dashing){
    TJ.spRX=-0.5;TJ.chRX=-0.5;TJ.hipsRX=-0.15;TJ.hdRX=0.75;TJ.thLX=1.15;TJ.knL=1.0;TJ.anL=-0.2;TJ.thRX=-0.95;TJ.knR=0.5;TJ.anR=-0.6;TJ.toR=0.7;
    TJ.shLX=-1.35;TJ.shRX=-1.35;TJ.elL=TJ.elR=0.5;TJ.shLZ=-0.2;TJ.shRZ=0.2;TJ.hair=-1.1;
  }else if(s.wallTouch&&air){
    TJ.chRX=0.1;TJ.hdRX=0.35;TJ.shLX=TJ.shRX=2.55;TJ.elL=TJ.elR=0.35;TJ.shLZ=-0.3;TJ.shRZ=0.3;
    TJ.thLX=0.7;TJ.knL=1.2;TJ.anL=0.6;TJ.thRX=1.0;TJ.knR=1.4;TJ.anR=0.7;TJ.hair=-0.1;
  }else if(air&&s.jt>=1){
    const rise=clamp((s.vy+1)/6,0,1),fall=1-rise,sd=s.jside,jt=s.jt;
    const lead2=jt===3||jt===2?(sd>0?1:-1):(lead?1:-1); // +1: pierna izquierda guía, -1: derecha
    const setLeg=(isL,th,kn,an,z)=>{if(isL){TJ.thLX=th;TJ.knL=kn;TJ.anL=an;TJ.thLZ=z;}else{TJ.thRX=th;TJ.knR=kn;TJ.anR=an;TJ.thRZ=z;}};
    if(jt===1){ // salto largo: zancada estirada, brazos arriba y adelante
      const l=lead?1:-1;setLeg(lead,1.15*rise+0.95*fall,0.35+0.3*fall,0.2,0);setLeg(!lead,-0.6*rise+0.35*fall,1.1-0.3*fall,-0.4*rise,0);
      TJ.shLX=(lead?-0.5:2.5)*rise+(lead?0.6:1.7)*fall;TJ.shRX=(lead?2.5:-0.5)*rise+(lead?1.7:0.6)*fall;TJ.elL=TJ.elR=0.4+0.4*fall;TJ.shLZ=-0.25;TJ.shRZ=0.25;
      TJ.spRX=-0.2;TJ.chRX=-0.3+0.15*fall;TJ.hipsRX=-0.1;TJ.hdRX=0.35;TJ.hair=-0.9;
    }else if(jt===2||jt===3){ // diagonal / lateral
      const w3=jt===3?1:0.55,ls=sd>0?false:true; // ls: la pierna guía es la izquierda (se mueve a la izquierda)
      setLeg(ls,(0.5+0.4*w3)*rise+0.35*fall,0.9*rise+0.5*fall,-0.2,sd*0.6*w3);setLeg(!ls,(0.1+0.1*w3)*rise,1.5*rise+0.6*fall,-0.3,sd*0.15*w3);
      TJ.shLX=TJ.shRX=0.5;TJ.elL=TJ.elR=0.6;
      TJ.shLZ=-0.3+sd*0.9*w3*(sd>0?0.6:1.2);TJ.shRZ=0.3+sd*0.9*w3*(sd>0?1.2:0.6);
      TJ.spRZ=-sd*0.28*w3;TJ.chRZ=-sd*0.14*w3;TJ.hipsRZ=-sd*0.1*w3;TJ.hdRZ=sd*0.3*w3;
      TJ.chRY=sd*(jt===2?0.45:0.15);TJ.hipsRY=-sd*(jt===2?0.25:0.08);TJ.spRX=-0.08;TJ.chRX=-0.1;TJ.hdRX=0.1;TJ.hair=-0.3;
    }else{ // atrás
      setLeg(true,0.9*rise+0.4*fall,1.5*rise+0.8*fall,-0.2,-0.05);setLeg(false,0.9*rise+0.3*fall,1.5*rise+0.8*fall,-0.2,0.05);
      TJ.shLX=TJ.shRX=1.7*rise+0.7*fall;TJ.elL=TJ.elR=0.5;TJ.shLZ=-0.35;TJ.shRZ=0.35;TJ.chRX=0.3;TJ.spRX=0.12;TJ.hdRX=-0.15;TJ.hair=0.5;
    }
  }else if(air){
    const rise=clamp((s.vy+1)/6,0,1),fall=1-rise,L=lead?1:-1;
    // subida: pierna guía flexionada, brazos en oposición
    const ltx=1.25,ltk=1.7,ttx=-0.35,ttk=0.95;
    TJ.thLX=(lead?ltx:ttx)*rise+(lead?0.55:-0.2)*fall;TJ.thRX=(lead?ttx:ltx)*rise+(lead?-0.2:0.55)*fall;
    TJ.knL=(lead?ltk:ttk)*rise+0.4*fall;TJ.knR=(lead?ttk:ltk)*rise+0.4*fall;TJ.anL=TJ.anR=-0.3*rise+0.2*fall;
    TJ.shLX=(lead?-0.8:1.2)*rise+0.35*fall;TJ.shRX=(lead?1.2:-0.8)*rise+0.35*fall;
    TJ.elL=TJ.elR=1.0*rise+0.45*fall;TJ.shLZ=-1.0*fall-0.15*rise;TJ.shRZ=1.0*fall+0.15*rise;
    TJ.spRX=-0.12*rise;TJ.chRX=-0.12*rise+0.05*fall;TJ.hdRX=0.1;TJ.hair=-0.2+clamp(-s.vy*0.06,0,1.1);
  }else if(hv<0.8){
    const b=Math.sin(t*1.9);TJ.spRX=0.015*b;TJ.chRX=0.02*b;TJ.hdRY=0.35*Math.sin(t*0.45);TJ.hdRX=0.06*Math.sin(t*0.8);TJ.hipsX=0.012*Math.sin(t*0.7);
    TJ.thLX=0.04;TJ.thRX=-0.03;TJ.knL=0.05;TJ.knR=0.08;TJ.shLX=0.06+0.04*b;TJ.shRX=0.06-0.04*b;TJ.elL=TJ.elR=0.3;TJ.shLZ=-0.1;TJ.shRZ=0.1;TJ.hair=-0.1;TJ.hairZ=0.05*Math.sin(t*1.3);
  }else{
    const fL=s.phase,fR=s.phase+Math.PI,w=clamp((2.4-hv)/1.4,0,1),l=runLeg(fL,hv,w),r=runLeg(fR,hv,w),u=fL/6.2832,aa=Math.min(a,1.3),sc=clamp(0.6+0.12*hv,0.6,1.4);
    // inclinación del torso (mocap: ~14-17° al trotar), repartida entre pelvis, columna y pecho
    // fase de arranque (inclinado) -> carrera sostenida (más vertical): D decae con el tiempo corriendo y sube al acelerar
    const D=Math.max(Math.exp(-(s.runT||0)/(s.sprinting?4.4:3.2)),clamp(s.acc/18,0,1)*0.9);s.driveD=D;
    const Ls=(0.14+0.62*D+0.03*aa)*(1-0.55*w);TJ.hipsRX=-0.3*Ls;TJ.spRX=-0.35*Ls;TJ.chRX=-0.35*Ls;TJ.hdRX=(Ls-0.1)/0.7;
    TJ.thLX=l.th-TJ.hipsRX;TJ.knL=l.kn;TJ.anL=l.an;TJ.toL=l.to;TJ.thRX=r.th-TJ.hipsRX;TJ.knR=r.kn;TJ.anR=r.an;TJ.toR=r.to;
    TJ.thLZ=-0.02;TJ.thRZ=0.02;
    // brazos: oscilan contra las piernas (datos reales: más hacia atrás que hacia adelante), codo ~100°
    const am=(x)=>(-0.35+(x+0.35)*sc*1.3*(1-0.6*w))+Ls;
    TJ.shLX=am(cr(MC.arm,u));TJ.shRX=am(cr(MC.arm,u+0.5));
    const ek=1-0.16*aa;TJ.elL=lerp(cr(MC.elb,u)*ek,0.5,w);TJ.elR=lerp(cr(MC.elb,u+0.5)*ek,0.5,w);TJ.shLZ=-0.1;TJ.shRZ=0.1;
    // pelvis: caída lateral y giro; los hombros giran en contra
    const ys=1-0.5*w,pw=0.9+0.7*aa;TJ.hipsRZ=cr(MC.roll,u)*ys*pw;TJ.hipsRY=cr(MC.yaw,u)*ys*pw;TJ.chRY=cr(MC.syaw,u)*ys*(1+0.6*aa)-TJ.hipsRY;TJ.hdRY=-0.5*cr(MC.syaw,u)*ys;
    TJ.hipsRX+=0.09*aa*ys*Math.sin(2*fL+0.6);TJ.spRX+=0.05*aa*ys*Math.sin(2*fL-0.4); // pelvis que empuja (glúteo) en cada zancada
    TJ.bob=cr(MC.lift,u)*(1+2.2*aa)*(1-w)+0.035*aa*(1-w)*Math.max(0,Math.sin(2*fL+0.9));TJ.bob-=0.035*D;TJ.thLX+=0.08*D;TJ.thRX+=0.08*D;
    TJ.hair=-(0.1+0.6*a)+0.12*Math.sin(2*fL)*a;TJ.hairZ=0.08*Math.sin(t*5)*(0.3+a);
  }
  // FRENADA: al soltar la tecla corriendo, las piernas se adelantan para frenar y el torso cae hacia atrás
  {const br=(!air&&!s.sliding&&s.flipT<=0&&s.skidT<=0&&Math.hypot(inp.ix,inp.iz)<0.1)?clamp((hv-2)/6,0,1)*clamp(-s.acc/22,0,1):0;s.brS=(s.brS||0)+(br-(s.brS||0))*Math.min(1,12*dt);const k=s.brS;
   if(k>0.02){TJ.thLX+=0.45*k;TJ.thRX+=0.3*k;TJ.knL+=0.35*k;TJ.knR+=0.5*k;TJ.chRX+=0.22*k;TJ.spRX+=0.1*k;TJ.hdRX-=0.12*k;TJ.shLX+=0.7*k;TJ.shRX+=0.7*k;TJ.shLZ-=0.3*k;TJ.shRZ+=0.3*k;TJ.bob-=0.03*k;}}
  // CORTE / carga lateral: apoyo de la pierna exterior, cuerpo hacia adentro, hombros abren la salida
  {const on=!air&&!s.sliding&&s.flipT<=0&&s.skidT<=0&&hv>3.5&&s.dashT<=0;const tgt=on?clamp(s.cutA||0,-1.9,1.9):0;s.cutS=(s.cutS||0)+(tgt-(s.cutS||0))*Math.min(1,9*dt);
   const cs=s.cutS,k=clamp(Math.abs(cs)/1.1,0,1)*clamp(hv/7,0.4,1.2),sg=cs>=0?1:-1; // sg>0: giro a la izquierda
   if(k>0.01){const out=sg>0; // pierna exterior = derecha si giras a la izquierda
     TJ.thLX+=0.32*k;TJ.thRX+=0.32*k;TJ.knL+=0.55*k;TJ.knR+=0.55*k;TJ.anL+=0.1*k;TJ.anR+=0.1*k;
     TJ.chRX-=0.16*k;TJ.spRX-=0.08*k;TJ.hdRX+=0.1*k;
     if(out){TJ.thRZ+=0.42*k;TJ.knR+=0.25*k;TJ.thLZ+=0.12*k;}else{TJ.thLZ-=0.42*k;TJ.knL+=0.25*k;TJ.thRZ-=0.12*k;}
     TJ.chRY+=sg*0.3*k;TJ.hdRY+=sg*0.45*k;TJ.hipsRY-=sg*0.12*k;
     if(out){TJ.shRZ+=0.7*k;TJ.shRX-=0.3*k;TJ.shLX+=0.5*k;TJ.shLZ+=0.15*k;}else{TJ.shLZ-=0.7*k;TJ.shLX-=0.3*k;TJ.shRX+=0.5*k;TJ.shRZ-=0.15*k;}
     TJ.bob-=0.05*k;}
   TJ.hipsRZ+=-s.bank*0.45;}
  // PASO LATERAL de corte: el pie exterior se planta ancho, el cuerpo baja y se lanza hacia la nueva dirección
  if(s.plantT>0&&!air&&!s.sliding&&s.flipT<=0){const kp=Math.sin(Math.PI*(1-s.plantT/0.26)),sg=s.plantDir||1,out=sg>0; // out: pierna derecha es la exterior
    if(out){TJ.thRZ+=0.62*kp;TJ.thRX+=0.15*kp;TJ.knR+=0.8*kp;TJ.thLX-=0.45*kp;TJ.knL+=1.1*kp;TJ.thLZ+=0.1*kp;TJ.shRZ+=0.5*kp;TJ.shLX+=0.4*kp;TJ.shRX-=0.3*kp;}
    else{TJ.thLZ-=0.62*kp;TJ.thLX+=0.15*kp;TJ.knL+=0.8*kp;TJ.thRX-=0.45*kp;TJ.knR+=1.1*kp;TJ.thRZ-=0.1*kp;TJ.shLZ-=0.5*kp;TJ.shRX+=0.4*kp;TJ.shLX-=0.3*kp;}
    TJ.bob-=0.1*kp;TJ.hipsRZ+=sg*0.25*kp;TJ.spRZ+=sg*0.2*kp;TJ.chRY+=sg*0.55*kp;TJ.hdRY+=sg*0.5*kp;TJ.chRX-=0.1*kp;}
  // inclinación por aceleración (adelante al acelerar, atrás al frenar)
  if(!air&&!s.sliding&&s.flipT<=0){const ac=clamp(s.acc*0.011,-0.22,0.34);TJ.chRX-=ac*0.55;TJ.spRX-=ac*0.45;TJ.hdRX+=ac*0.6;TJ.hdRY+=clamp(s.turnV*0.1,-0.5,0.5);TJ.chRY+=clamp(s.turnV*0.06,-0.4,0.4);}
  // derrape
  if(s.skidT>0&&!air&&!s.sliding){TJ.chRX=0.17;TJ.spRX=0.07;TJ.hdRX=-0.05;TJ.hipsRX=0.06;TJ.thLX=1.0;TJ.knL=0.35;TJ.anL=0.5;TJ.toL=0.2;TJ.thRX=0.15;TJ.knR=1.5;TJ.anR=-0.2;TJ.thLZ=-0.12;TJ.thRZ=0.2;TJ.shLX=0.5;TJ.shRX=0.6;TJ.shLZ=-1.15;TJ.shRZ=1.15;TJ.elL=TJ.elR=0.5;TJ.hair=0.5;}
  // aterrizaje
  if(!air&&!s.sliding&&crouch>0){TJ.thLX+=0.95*crouch;TJ.thRX+=0.95*crouch;TJ.knL+=1.8*crouch;TJ.knR+=1.8*crouch;TJ.anL+=0.2*crouch;TJ.anR+=0.2*crouch;TJ.chRX-=0.35*crouch;TJ.spRX-=0.2*crouch;TJ.shLX+=0.6*crouch;TJ.shRX+=0.6*crouch;TJ.hdRX+=0.3*crouch;}
  // apuntar (dardo)
  if(s.aimT>0&&!s.sliding&&!dashing&&s.flipT<=0){TJ.shRX=1.5;TJ.elR=0.08;TJ.shRZ=0.12;TJ.shLX=1.3;TJ.elL=0.95;TJ.shLZ=0.5;TJ.wrR=0;TJ.chRY+=-0.15;TJ.hdRX=0;TJ.hdRY=0.15;}
  // inclinación lateral al girar
  TJ.spRZ+=-s.bank*0.8-TJ.hipsRZ*0.6;TJ.chRZ+=-s.bank*0.4-TJ.hipsRZ*0.3;TJ.hdRZ=s.bank*0.5;
  TJ.wrL=-0.2*TJ.elL;TJ.wrR=TJ.wrR||-0.2*TJ.elR;TJ.nkRX=-TJ.hdRX*0.3;
  const k=1-Math.exp(-(air?16:(hv>0.8&&!s.sliding&&s.skidT<=0?48:24))*dt);for(const n of JN)CJ[n]+=(TJ[n]-CJ[n])*k;
  const C=CJ;
  legL.th.rotation.set(C.thLX,0,C.thLZ);legR.th.rotation.set(C.thRX,0,C.thRZ);legL.kn.rotation.x=-C.knL;legR.kn.rotation.x=-C.knR;
  legL.an.rotation.x=C.anL;legR.an.rotation.x=C.anR;legL.to.rotation.x=C.toL;legR.to.rotation.x=C.toR;
  armL.sh.rotation.set(C.shLX,0,C.shLZ);armR.sh.rotation.set(C.shRX,0,C.shRZ);armL.el.rotation.x=C.elL;armR.el.rotation.x=C.elR;armL.wr.rotation.x=C.wrL;armR.wr.rotation.x=C.wrR;
  hips.rotation.set(C.hipsRX,C.hipsRY,C.hipsRZ);hips.position.x=C.hipsX;spine.rotation.set(C.spRX,0,C.spRZ);chest.rotation.set(C.chRX,C.chRY,C.chRZ);
  neck.rotation.x=C.nkRX;head.rotation.set(C.hdRX,C.hdRY,C.hdRZ);hairG.rotation.set(C.hair,0,C.hairZ);
  // altura de la cadera: el pie más bajo toca el suelo
  const lh=(th,kn)=>16*V*Math.cos(th)+15*V*Math.cos(th-kn)+4*V;
  const target=(!air)?Math.max(lh(C.thLX+C.hipsRX,C.knL),lh(C.thRX+C.hipsRX,C.knR))+C.bob-(1-Math.cos(C.hipsRZ))*35*V*1.1:H0;
  hipY+=(target-hipY)*(1-Math.exp(-30*dt));hips.position.y=hipY;
  const piv=(s.onGround&&s.flipT>0)?0.55:1.0;flipG.position.y=piv;rig.position.y=-piv;
  if(s.flipT>0){s.flipT-=dt;const pr=1-Math.max(0,s.flipT)/(s.flipDur||0.55);if(s.flipAxis===1){flipG.rotation.x=0;flipG.rotation.z=-s.jside*pr*Math.PI*2;}else{flipG.rotation.z=0;flipG.rotation.x=-s.flipDir*pr*Math.PI*2;}}else{flipG.rotation.x=0;flipG.rotation.z=0;}
}

/* ===== Agarre al suelo: IK de piernas con pie de apoyo anclado en el mundo ===== */
const FL={L:{lock:null,w:0},R:{lock:null,w:0}},_fv=new THREE.Vector3(),_fT=new THREE.Vector3();
function footIK(dt,hv){const s=st,ok=s.onGround&&hv>2.2&&!s.sliding&&s.flipT<=0&&s.skidT<=0&&s.dashT<=0&&!s.wallTouch&&!FP;
  if(!ok){for(const k of["L","R"]){FL[k].lock=null;FL[k].w=0;}return;}
  player.updateMatrixWorld(true);hips.updateMatrixWorld(true);
  const L1=16*V,L2=15*V;
  for(const [k,leg] of [["L",legL],["R",legR]]){const F=FL[k];leg.an.getWorldPosition(_fv);
    const contact=_fv.y-player.position.y<4*V+0.07;
    if(contact){if(!F.lock){F.lock=_fv.clone();F.w=0;}F.w=Math.min(1,F.w+dt/0.04);}
    else{F.w=Math.max(0,F.w-dt/0.07);if(F.w<=0)F.lock=null;}
    if(!F.lock||F.w<=0.001)continue;
    _fT.set(_fv.x+(F.lock.x-_fv.x)*F.w,_fv.y,_fv.z+(F.lock.z-_fv.z)*F.w);
    hips.worldToLocal(_fT);let dx=_fT.x-leg.th.position.x,dy=_fT.y-leg.th.position.y,dz=_fT.z-leg.th.position.z;
    let dist=Math.hypot(dx,dy,dz);if(dist>(L1+L2)*0.985){F.lock=null;F.w=0;continue;}const dc=clamp(dist,Math.abs(L1-L2)+0.03,L1+L2-0.004);if(dist>0.0001){const r=dc/dist;dx*=r;dy*=r;dz*=r;dist=dc;}
    const kn=Math.acos(clamp((dist*dist-L1*L1-L2*L2)/(2*L1*L2),-1,1)),cy=-(L1+L2*Math.cos(kn)),cz=L2*Math.sin(kn);
    const Z=Math.asin(clamp(-dx/cy,-0.9,0.9));let X=Math.atan2(dz,dy)-Math.atan2(cz,cy*Math.cos(Z));
    const x0=leg.th.rotation.x;while(X-x0>Math.PI)X-=6.2832;while(X-x0<-Math.PI)X+=6.2832;
    const kn0=-leg.kn.rotation.x,pitch0=x0-kn0+leg.an.rotation.x;
    leg.th.rotation.set(X,0,Z);leg.kn.rotation.x=-kn;leg.an.rotation.x=pitch0-(X-kn);}}
// cyber-perro
const V2=0.06;
const DBODY={w:6,h:5,d:10,f:(x,y,z)=>{if(y===0&&(x===2||x===3)&&z%3!==2)return"c";if(z%5===0&&y>0)return"N";return y===4?"M":(y===0?"M":"M");}};
const DHEAD={w:5,h:6,d:5,f:(x,y,z)=>{if(y===0)return(x===0||x===4)?"N":null;if(z===0&&y===3)return"Y";if(z===0&&y===4&&(x===0||x===4))return"N";return y>=4?"M":"M";}};
const DUP={w:2,h:3,d:2,f:(x,y,z)=>y===2?"K":"N"},DLO={w:2,h:3,d:2,f:(x,y,z)=>y===0?"K":"N"},DTAIL={w:1,h:1,d:4,f:()=>"N"};
const dog=new THREE.Group();scene.add(dog);
const dB=new THREE.Group();dog.add(dB);
dB.add(voxO(DBODY,V2,0,6*V2,0));
const dHeadG=new THREE.Group();dHeadG.position.set(0,6.4*V2,-7.2*V2);dHeadG.add(voxO(DHEAD,V2,0,0,0));dB.add(dHeadG);
const dEyeG=glow(0xffe14a,0.55,0.55,0.7);dEyeG.position.set(0,3.3*V2,-3*V2);dHeadG.add(dEyeG);
const dTailG=new THREE.Group();dTailG.position.set(0,9*V2,5*V2);dTailG.rotation.x=-0.7;dTailG.add(voxO(DTAIL,V2,0,0,2*V2));dB.add(dTailG);
// patas: [delantera izq, delantera der, trasera izq, trasera der] con muslo + pantorrilla
const dL=[];for(const [lx,lz] of [[-2,-3.3],[2,-3.3],[-2,3.3],[2,3.3]]){const up=new THREE.Group();up.position.set(lx*V2,6*V2,lz*V2);up.add(voxO(DUP,V2,0,-3*V2,0));dB.add(up);
  const lo=new THREE.Group();lo.position.y=-3*V2;up.add(lo);lo.add(voxO(DLO,V2,0,-3*V2,0));dL.push({up,lo});}
const dg={ph:0,sp:0,px:0,pz:0,t:0,idle:0,sit:0,yr:0,pyaw:0,vx:0,vz:0,gY:0,vy:0,grounded:true,hop:0,pAir:false};

/* ================= Partículas ================= */
const parts=[];const pGeo=new THREE.BoxGeometry(0.14,0.14,0.14);
// una sola malla instanciada (antes: 150 mallas con 150 materiales propios = 150 draw calls)
const pMesh=new THREE.InstancedMesh(pGeo,new THREE.MeshBasicMaterial({color:0xffffff}),150);pMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);pMesh.frustumCulled=false;
const _pM=new THREE.Matrix4(),_pZ=new THREE.Matrix4().makeScale(0,0,0),_pC=new THREE.Color();let pDirty=false;
for(let i=0;i<150;i++){pMesh.setMatrixAt(i,_pZ);pMesh.setColorAt(i,_pC.setHex(0xffffff));parts.push({i,x:0,y:0,z:0,on:false,vx:0,vy:0,vz:0,life:0,max:1,g:14});}
scene.add(pMesh);
let pIdx=0;
function puff(x,y,z,n,col,spd,up,g,life){for(let i=0;i<n;i++){const p=parts[pIdx++%parts.length];p.on=true;p.x=x;p.y=y;p.z=z;pMesh.setColorAt(p.i,_pC.setHex(col));pMesh.instanceColor.needsUpdate=true;pDirty=true;const a=Math.random()*6.283,s=spd*(0.4+Math.random()*0.8);p.vx=Math.cos(a)*s;p.vz=Math.sin(a)*s;p.vy=up*(0.4+Math.random());p.g=g==null?14:g;p.life=p.max=(life||0.35)*(0.8+Math.random()*0.5);}}
function updParts(dt){if(!pDirty)return;let any=false;
  for(const p of parts){if(!p.on)continue;p.life-=dt;if(p.life<=0){p.on=false;pMesh.setMatrixAt(p.i,_pZ);continue;}any=true;
    p.vy-=p.g*dt;p.x+=p.vx*dt;p.y=Math.max(0.05,p.y+p.vy*dt);p.z+=p.vz*dt;const k=p.life/p.max;_pM.makeScale(k,k,k).setPosition(p.x,p.y,p.z);pMesh.setMatrixAt(p.i,_pM);}
  pMesh.instanceMatrix.needsUpdate=true;pDirty=any;}

/* ================= Sonido ================= */
let AC=null;
function initAudio(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();}catch(e){}}
function tone(f1,f2,dur,type,vol){if(!AC)return;try{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type||"square";o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);g.gain.setValueAtTime(vol||0.04,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+dur);}catch(e){}}

/* ================= Progreso (se guarda) ================= */
const prog={lvl:1,xp:0,prof:null,kills:0};
try{const s=JSON.parse(localStorage.getItem("cv_prog")||"null");if(s&&s.lvl>=1){prog.lvl=Math.min(60,s.lvl|0);prog.xp=s.xp|0;prog.prof=s.prof==="vet"?"vet":null;prog.kills=s.kills|0;}}catch(e){}
function saveProg(){if(campaign?.active())return;try{localStorage.setItem("cv_prog",JSON.stringify(prog));}catch(e){}}
const need=l=>30+15*l;
const hpMax=()=>100+8*(prog.lvl-1);
const enMax=()=>100+3*(prog.lvl-1);
const dmgMul=()=>1+0.07*(prog.lvl-1);

/* ================= Estado del jugador ================= */
const R=0.3,H=1.7,STEP=0.45,EPS=1e-4;
const st={x:24,y:0.01,z:12,vx:0,vz:0,vy:0,onGround:false,coyote:0,buffer:0,airJumps:1,dashes:1,dashT:0,dashCd:0,sliding:false,slideT:0,wallT:0,wallNx:0,wallNz:0,wallTouch:false,rising:false,face:0,sq:1,sqv:0,shake:0,phase:0,bank:0,lean:0,aimT:0,flipT:0,lead:1,jt:0,jside:0,jlock:false,flipDur:0.55,flipAxis:0,flipDir:1,sta:100,exh:false,staDelay:0,sprinting:false,mom:0,skidT:0,skidDir:0,turnV:0,acc:0,pface:0,phv:0,
  hp:100,en:100,invuln:0,cd:[0,0,0,0]};
const cam={yaw:-0.55,pitch:0.3,fx:24,fy:1.3,fz:12,fov:62,dist:6.5};
st.hp=hpMax();st.en=enMax();
function overlaps(b,px,py,pz){return px+R>b.x0&&px-R<b.x1&&pz+R>b.z0&&pz-R<b.z1&&py+H>b.y0+EPS&&py<b.y1-EPS;}
function toward(vx,vz,tx,tz,step){const dx=tx-vx,dz=tz-vz,l=Math.hypot(dx,dz);if(l<=step)return[tx,tz];return[vx+dx/l*step,vz+dz/l*step];}
function respawnAt(x,y,z,yaw=-0.55){st.x=x;st.y=y;st.z=z;st.vx=st.vz=st.vy=0;st.sliding=false;st.dashT=0;st.sta=100;st.exh=false;st.jt=0;st.jlock=false;st.flipT=0;cam.yaw=yaw;st.face=yaw;}
function respawn(){if(campaign?.active())campaign.respawn();else respawnAt(24,0.01,12);}

/* ================= Entrada ================= */
const keys={},pressedK={};
const TCH={mx:0,mz:0,jump:false,jumpP:false,slide:false,slideP:false,sprint:false,fire:false,s2:false,s3:false,s4:false};
const GAMEKEYS=["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS","KeyD","ShiftLeft","ShiftRight","KeyC","Digit1","Digit2","Digit3","Digit4"];
addEventListener("keydown",e=>{
  if(e.target?.tagName==="TEXTAREA"||campaign?.active()&&!$("backpack").hidden)return;
  if(GAMEKEYS.includes(e.code))e.preventDefault();
  if(e.code==="KeyT"&&!e.repeat){togglePanel();return;}
  if(e.code==="KeyV"&&!e.repeat){setFP(!FP);return;}
  if(e.code==="KeyQ"&&!e.repeat){if(useCur&&useCur.alt)useCur.alt();return;}
  if(e.code==="KeyE"&&!e.repeat){if(campaign?.active()&&paused)return;if(useCur)useCur.fn();else toast("NADA CERCA PARA USAR");return;}
  if(!keys[e.code])pressedK[e.code]=true;keys[e.code]=true;});
addEventListener("keyup",e=>{keys[e.code]=false;});
addEventListener("blur",()=>{for(const k in keys)keys[k]=false;mouseL=false;});
let mouseL=false,mouseDrag=false;
const locked=()=>document.pointerLockElement===canvas;
canvas.addEventListener("mousedown",e=>{if(locked()){if(e.button===0)mouseL=true;if(e.button===2)pressedK.Mouse2=true;}else mouseDrag=true;});
addEventListener("mouseup",()=>{mouseL=false;mouseDrag=false;});
canvas.addEventListener("contextmenu",e=>e.preventDefault());
addEventListener("mousemove",e=>{if(locked()||mouseDrag){cam.yaw-=e.movementX*0.0028*P.sens;cam.pitch=clamp(cam.pitch+e.movementY*0.0028*P.sens,PMIN(),PMAX());}});
let gpPrev=[];
function readInput(){
  const inp={ix:0,iz:0,jumpPressed:false,jumpHeld:false,slidePressed:false,slideHeld:false,sprintHeld:false,reset:false,cx:0,cy:0,s1:false,s2:false,s3:false,s4:false};
  inp.ix=(keys.KeyD?1:0)-(keys.KeyA?1:0);inp.iz=(keys.KeyW?1:0)-(keys.KeyS?1:0);
  inp.jumpHeld=!!keys.Space;inp.jumpPressed=!!pressedK.Space;inp.slideHeld=!!keys.KeyC;inp.slidePressed=!!pressedK.KeyC;
  inp.sprintHeld=!!(keys.ShiftLeft||keys.ShiftRight);inp.reset=!!pressedK.KeyR;
  inp.cx=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0));inp.cy=((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0));
  inp.s1=!!keys.Digit1||mouseL;inp.s2=!!(pressedK.Digit2||pressedK.Mouse2);inp.s3=!!pressedK.Digit3;inp.s4=!!pressedK.Digit4;
  for(const k in pressedK)delete pressedK[k];
  if(TOUCHDEV){if(Math.hypot(TCH.mx,TCH.mz)>0.04){inp.ix=TCH.mx;inp.iz=TCH.mz;}if(TCH.jump)inp.jumpHeld=true;if(TCH.jumpP)inp.jumpPressed=true;if(TCH.slide)inp.slideHeld=true;if(TCH.slideP)inp.slidePressed=true;
    if(TCH.sprint)inp.sprintHeld=true;if(TCH.fire)inp.s1=true;if(TCH.s2)inp.s2=true;if(TCH.s3)inp.s3=true;if(TCH.s4)inp.s4=true;TCH.jumpP=TCH.slideP=TCH.s2=TCH.s3=TCH.s4=false;}
  try{const pads=navigator.getGamepads?navigator.getGamepads():[];let gp=null;for(const p of pads)if(p){gp=p;break;}
    if(gp){const dz=v=>Math.abs(v)<0.16?0:v;const ax=dz(gp.axes[0]||0),ay=dz(gp.axes[1]||0);
      if(Math.abs(ax)>Math.abs(inp.ix)||Math.abs(ay)>Math.abs(inp.iz)){inp.ix=ax;inp.iz=-ay;}
      inp.cx+=-dz(gp.axes[2]||0)*1.4;inp.cy+=dz(gp.axes[3]||0);
      const b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed);const edge=i=>b(i)&&!gpPrev[i];
      if(b(0))inp.jumpHeld=true;if(edge(0))inp.jumpPressed=true;if(b(1))inp.slideHeld=true;if(edge(1))inp.slidePressed=true;
      if(b(2)||b(5)||b(10))inp.sprintHeld=true;if(edge(9))inp.reset=true;
      if(b(7))inp.s1=true;if(edge(6))inp.s2=true;if(edge(3))inp.s3=true;if(edge(4))inp.s4=true;
      gpPrev=gp.buttons.map(x=>x.pressed);}}catch(e){}
  return inp;}

/* ================= Interfaz: avisos, números de daño ================= */
const stage=$("stage"),toastEl=$("toast");let toastT=0;
function toast(t,col){toastEl.textContent=t;toastEl.style.color=col||"";toastEl.style.opacity=1;toastT=2.2;}
const dnPool=[];for(let i=0;i<16;i++){const d=document.createElement("div");d.className="dn";d.style.display="none";stage.appendChild(d);dnPool.push({el:d,x:0,y:0,z:0,life:0});}
let dnIdx=0;
function popup(txt,x,y,z,col){const p=dnPool[dnIdx++%dnPool.length];p.el.textContent=txt;p.el.style.color=col||"#fff";p.el.style.display="block";p.x=x;p.y=y;p.z=z;p.life=0.8;}
const _pv=new THREE.Vector3();
function updPopups(dt){const W=stage.clientWidth,Hh=stage.clientHeight;for(const p of dnPool){if(p.life<=0)continue;p.life-=dt;p.y+=1.4*dt;if(p.life<=0){p.el.style.display="none";continue;}
  _pv.set(p.x,p.y,p.z).project(camera);if(_pv.z>1){p.el.style.display="none";continue;}p.el.style.display="block";p.el.style.left=((_pv.x+1)/2*W)+"px";p.el.style.top=((1-_pv.y)/2*Hh)+"px";p.el.style.opacity=Math.min(1,p.life*3);}}

/* ================= Combate ================= */
const enemies=[];
const SK=[{n:"DARDO",k:"1",lvl:1,cost:0,cd:0.26},{n:"PULSO",k:"2",lvl:2,cost:25,cd:2.5},{n:"PERRO",k:"3",lvl:3,cost:30,cd:5},{n:"VÍNCULO",k:"4",lvl:8,prof:"vet",cost:20,cd:4}];
const skUnlocked=i=>prog.lvl>=SK[i].lvl&&(!SK[i].prof||prog.prof===SK[i].prof);
// proyectiles propios y enemigos
const shots=[],ebolts=[];
for(let i=0;i<36;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.12,0.7),new THREE.MeshBasicMaterial({color:0x7fe9ff}));m.visible=false;scene.add(m);const g=glow(0x22e8ff,1.4,1.4,0.9);m.add(g);shots.push({m,a:false,vx:0,vy:0,vz:0,life:0,dmg:0});}
for(let i=0;i<20;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.2),new THREE.MeshBasicMaterial({color:0xff3050}));m.visible=false;scene.add(m);const g=glow(0xff2040,1.6,1.6,0.9);m.add(g);ebolts.push({m,a:false,vx:0,vy:0,vz:0,life:0});}
const nova=new THREE.Mesh(new THREE.RingGeometry(0.9,1,40),new THREE.MeshBasicMaterial({color:0x22e8ff,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false,fog:false}));nova.rotation.x=-Math.PI/2;nova.visible=false;scene.add(nova);let novaT=0;
const _d=new THREE.Vector3();
function pointInBox(x,y,z,pad){for(const b of qBoxes(x-pad-0.01,x+pad+0.01,z-pad-0.01,z+pad+0.01)){if(x>b.x0-pad&&x<b.x1+pad&&y>b.y0-pad&&y<b.y1+pad&&z>b.z0-pad&&z<b.z1+pad)return b;}return null;}
// rayo cámara→mira contra las cajas de la zona: una sola consulta a la grilla y prueba exacta por planos (antes: 95 pointInBox)
function rayHit(L,px,py,pz,dx,dy,dz,t0,t1){let best=t1;
  for(const b of L){let a=t0,c=best;
    if(Math.abs(dx)<1e-9){if(px<=b.x0||px>=b.x1)continue;}else{let p=(b.x0-px)/dx,q=(b.x1-px)/dx;if(p>q){const w=p;p=q;q=w;}if(p>a)a=p;if(q<c)c=q;if(a>c)continue;}
    if(Math.abs(dy)<1e-9){if(py<=b.y0||py>=b.y1)continue;}else{let p=(b.y0-py)/dy,q=(b.y1-py)/dy;if(p>q){const w=p;p=q;q=w;}if(p>a)a=p;if(q<c)c=q;if(a>c)continue;}
    if(Math.abs(dz)<1e-9){if(pz<=b.z0||pz>=b.z1)continue;}else{let p=(b.z0-pz)/dz,q=(b.z1-pz)/dz;if(p>q){const w=p;p=q;q=w;}if(p>a)a=p;if(q<c)c=q;if(a>c)continue;}
    if(a<best)best=a;}
  return best;}
function aimDir(ox,oy,oz){
  camera.getWorldDirection(_d);const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
  const ax=cx+_d.x*3,az=cz+_d.z*3,bx=cx+_d.x*60,bz=cz+_d.z*60;
  const T=rayHit(qBoxes(Math.min(ax,bx)-0.01,Math.max(ax,bx)+0.01,Math.min(az,bz)-0.01,Math.max(az,bz)+0.01),cx,cy,cz,_d.x,_d.y,_d.z,3,60);
  let tx=camera.position.x+_d.x*T-ox,ty=camera.position.y+_d.y*T-oy,tz=camera.position.z+_d.z*T-oz;let l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;
  let best=null,ba=0.2;for(const e of enemies){const ex=e.x-ox,ey=e.y+e.h*0.5-oy,ez=e.z-oz,el=Math.hypot(ex,ey,ez);if(el>42||el<1)continue;const dot=(ex*tx+ey*ty+ez*tz)/el;const ang=Math.acos(clamp(dot,-1,1));if(ang<ba){ba=ang;best=[ex/el,ey/el,ez/el];}}
  return best||[tx,ty,tz];}
function castDart(){
  const s=shots.find(q=>!q.a);
  if(!s)return false;
  const armed=campaign?.active();
  const weapon=armed?backpack.shot():null;
  if(armed&&!weapon){st.cd[0]=0.4;return false;}
  const ox=st.x,oy=st.y+1.35,oz=st.z,d=aimDir(ox,oy,oz);
  const speed=weapon?.powered?52:42,offset=armed?0.25:0.7;
  s.a=true;s.life=1.3;s.dmg=(weapon?.damage||12)*dmgMul();
  s.vx=d[0]*speed;s.vy=d[1]*speed;s.vz=d[2]*speed;
  s.m.position.set(ox+d[0]*offset,oy+d[1]*offset,oz+d[2]*offset);
  s.m.lookAt(s.m.position.x+d[0],s.m.position.y+d[1],s.m.position.z+d[2]);s.m.visible=true;
  if(weapon){
    st.cd[0]=weapon.rate;
    s.m.material.color.setHex(weapon.powered?0xffc76f:0x7fe9ff);
  }
  st.aimT=0.35;st.face=Math.atan2(-d[0],-d[2]);tone(900,420,0.07,"square",0.025);return true;
}
function castPulse(){
  novaT=0.32;nova.visible=true;nova.position.set(st.x,st.y+0.15,st.z);puff(st.x,st.y+0.3,st.z,18,0x22e8ff,7,2);tone(160,60,0.3,"sawtooth",0.06);st.shake=Math.max(st.shake,0.15);
  for(const e of enemies.slice()){if(Math.hypot(e.x-st.x,e.z-st.z)<6.8&&Math.abs(e.y-st.y)<4){hitEnemy(e,30*dmgMul(),e.x-st.x,e.z-st.z,10,0.7);}}
  return true;}
let charge=null;
function castDog(){let best=null,bd=28;for(const e of enemies){const d=Math.hypot(e.x-st.x,e.z-st.z);if(d<bd){bd=d;best=e;}}
  if(!best){toast("SIN OBJETIVO","#ff8a1f");return false;}charge={e:best,ph:0,t:0};tone(220,500,0.2,"triangle",0.05);return true;}
function castLink(){
  camera.getWorldDirection(_d);let dx=_d.x,dz=_d.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  st.vx=dx*26;st.vz=dz*26;st.vy=7.5;st.onGround=false;st.sliding=false;st.dashT=0.1;st.airJumps=1;st.dashes=1;st.face=Math.atan2(-dx,-dz);
  dog.position.set(st.x-dx,st.y,st.z-dz);puff(st.x,st.y+0.2,st.z,14,0xffe14a,4,2);tone(300,1100,0.25,"sawtooth",0.05);st.shake=Math.max(st.shake,0.12);return true;}
function trySkill(i){if(!skUnlocked(i)||st.cd[i]>0)return;const S=SK[i];if(st.en<S.cost){if(i>0)toast("SIN ENERGÍA","#ff8a1f");return;}
  const ok=[castDart,castPulse,castDog,castLink][i]();if(ok){st.en-=S.cost;if(i!==0||!campaign?.active())st.cd[i]=S.cd;}}
function hurt(n){if(st.invuln>0||st.hp<=0)return;st.hp-=n;st.invuln=0.55;st.shake=Math.max(st.shake,0.25);flashK=1;tone(120,50,0.2,"sawtooth",0.06);popup("-"+Math.round(n),st.x,st.y+2,st.z,"#ff5060");
  if(st.hp<=0){toast("FUERA DE COMBATE","#ff5060");if(campaign?.active())campaign.recordDeath();respawn();st.hp=hpMax();st.en=enMax();st.invuln=1.5;}}
function addXP(n){prog.xp+=n;let up=false;while(prog.xp>=need(prog.lvl)){prog.xp-=need(prog.lvl);prog.lvl++;up=true;}
  if(up){st.hp=hpMax();st.en=enMax();toast("¡NIVEL "+prog.lvl+"!");tone(400,1200,0.4,"triangle",0.06);puff(st.x,st.y+0.5,st.z,24,0xffd23f,5,5);
    if(prog.lvl===2)setTimeout(()=>toast("NUEVA HABILIDAD: PULSO (2)"),2300);if(prog.lvl===3)setTimeout(()=>toast("NUEVA HABILIDAD: PERRO (3)"),2300);
    if(prog.lvl>=8&&!prog.prof&&!campaign?.active())openProf();}
  saveProg();}
/* ---- enemigos ---- */
const RBODY={w:6,h:4,d:10,f:(x,y,z)=>{if(y===0&&(x===2||x===3)&&z%3!==1)return"c";return y===3?"T":"t";}};
const RHEAD={w:5,h:4,d:4,f:(x,y,z)=>{if(y===0)return(x===0||x===4)?"T":null;if(z===0&&y===1&&(x===1||x===3))return"R";if(z===0&&y===3&&x===2)return"r";return"t";}};
const RLEG={w:2,h:3,d:2,f:()=>"T"},RTAIL={w:1,h:1,d:7,f:(x,y,z)=>z>4?"T":"T"};
const DRB={w:8,h:3,d:8,f:(x,y,z)=>{if(z===0&&y===1&&x>=2&&x<=5)return"R";if(y===0)return"D";return"d";}};
const DRR={w:7,h:1,d:1,f:()=>"g"};
const ratGeo={body:voxGeo(RBODY,0.05,0,0.15,0),head:voxGeo(RHEAD,0.05,0,0.15,0),leg:voxGeo(RLEG,0.05,0,-0.15,0),tail:voxGeo(RTAIL,0.05,0,0,0)};
const droneGeo={body:voxGeo(DRB,0.06,0,0,0),rot:voxGeo(DRR,0.06,0,0,0)};
function makeRat(){const g=new THREE.Group();g.add(new THREE.Mesh(ratGeo.body,voxMat));const h=new THREE.Mesh(ratGeo.head,voxMat);h.position.set(0,0.02,-0.4);g.add(h);
  for(const [x,z] of [[-0.12,-0.3],[0.12,-0.3],[-0.12,0.3],[0.12,0.3]]){const l=new THREE.Mesh(ratGeo.leg,voxMat);l.position.set(x,0.18,z);g.add(l);}
  const t=new THREE.Mesh(ratGeo.tail,voxMat);t.position.set(0,0.28,0.65);t.rotation.x=0.5;g.add(t);
  const gl=glow(0xff2040,0.7,0.7,0.8);gl.position.set(0,0.4,-0.62);g.add(gl);return g;}
function makeDrone(){const g=new THREE.Group();g.add(new THREE.Mesh(droneGeo.body,voxMat));g.rotors=[];
  for(const [x,z] of [[-0.34,-0.34],[0.34,-0.34],[-0.34,0.34],[0.34,0.34]]){const r=new THREE.Mesh(droneGeo.rot,voxMat);r.position.set(x,0.16,z);g.add(r);g.rotors.push(r);}
  const gl=glow(0xff2040,1.5,1.5,0.8);gl.position.set(0,0,-0.3);g.add(gl);return g;}
function spawnEnemy(){}
function eOverlap(e,x,z){for(const b of qBoxes(x-e.r-0.1,x+e.r+0.1,z-e.r-0.1,z+e.r+0.1)){if(b.tag==="f")continue;if(x+e.r>b.x0&&x-e.r<b.x1&&z+e.r>b.z0&&z-e.r<b.z1&&e.y+e.h>b.y0&&e.y<b.y1)return b;}return null;}
function moveEnemy(e,dt){let nx=e.x+e.vx*dt;if(eOverlap(e,nx,e.z)){if(e.type==="rat")e.dir*=-1;}else e.x=nx;let nz=e.z+e.vz*dt;if(!eOverlap(e,e.x,nz))e.z=nz;e.x=clamp(e.x,WX0+3,WX1-3);e.z=clamp(e.z,WZ0+3,WZ1-3);}
function hitEnemy(e,dmg,kx,kz,kb,stun){e.hp-=dmg;e.flash=0.12;e.prov=8;for(const o of enemies)if(o.camp===e.camp)o.prov=Math.max(o.prov,6);const l=Math.hypot(kx,kz)||1;e.kx=kx/l*kb;e.kz=kz/l*kb;e.stun=Math.max(e.stun,stun||0.15);popup(String(Math.round(dmg)),e.x,e.y+e.h+0.6,e.z,"#ffe14a");tone(260,120,0.06,"square",0.03);
  if(e.hp<=0)killEnemy(e);}
function killEnemy(e){const i=enemies.indexOf(e);if(i<0)return;removeEnemy(e);if(e.camp&&e.camp.slots[e.slot]===e)e.camp.slots[e.slot]={t:28+Math.random()*14};
  puff(e.x,e.y+0.4,e.z,16,e.type==="rat"?0xff2040:0xffa030,5,4);const base=(e.type==="rat"?12:22)*(1+0.32*(e.lvl-1)),xp=Math.max(1,Math.round(base*clamp(1+0.12*(e.lvl-prog.lvl),0.25,1.6)));
  prog.kills++;popup("+"+xp+" XP",e.x,e.y+1.4,e.z,"#22e8ff");addXP(xp);if(charge&&charge.e===e)charge.ph=1;}
function updEnemy(e,dt){
  if(e.type==="zombie"){campaign.updateZombie(e,dt);return;}
  const dx=st.x-e.x,dz=st.z-e.z,d=Math.max(0.001,Math.hypot(dx,dz));e.cool-=dt;e.flash-=dt;e.ph+=dt;e.prov-=dt;e.wt-=dt;
  const hx0=e.home.x-e.x,hz0=e.home.z-e.z,hd=Math.max(0.001,Math.hypot(hx0,hz0)),safe=inSafe(st.x,st.z)||st.hp<=0;
  if(hd>e.leash)e.ret=true;else if(e.ret&&hd<5){e.ret=false;e.hp=Math.min(e.max,e.hp+e.max*0.5);}
  const agg=!e.ret&&!safe&&(d<e.aggro||e.prov>0);let mx=0,mz=0;
  const wander=sp=>{if(e.wt<=0){e.wt=rr(2,5);const a=rr(0,6.283),r=rr(0,e.camp.radius);e.tx=e.home.x+Math.cos(a)*r;e.tz=e.home.z+Math.sin(a)*r;}
    const tx=e.tx-e.x,tz=e.tz-e.z,td=Math.hypot(tx,tz);if(td>0.8){mx=tx/td*sp;mz=tz/td*sp;}};
  if(e.stun>0)e.stun-=dt;
  else if(e.type==="rat"){
    if(agg){mx=dx/d*e.speed;mz=dz/d*e.speed;if(d<1.15*e.sc&&st.y<1.3&&e.cool<=0){hurt(4+e.lvl*1.3);e.cool=0.9;e.kx=-dx/d*4;e.kz=-dz/d*4;}}
    else if(e.ret){mx=hx0/hd*e.speed*1.1;mz=hz0/hd*e.speed*1.1;}else wander(e.speed*0.4);}
  else{
    if(agg){const rad=d>13?1:d<8?-1:0;mx=(dx/d*rad+(-dz/d)*e.dir*0.7)*e.speed;mz=(dz/d*rad+(dx/d)*e.dir*0.7)*e.speed;
      if(d<e.aggro+8&&e.cool<=0){e.cool=rr(1.8,2.6);const b=ebolts.find(q=>!q.a);if(b){b.a=true;b.dmg=4+e.lvl*1.2;b.life=3.5;const tx=st.x-e.x,ty=st.y+1-e.y,tz=st.z-e.z,l=Math.hypot(tx,ty,tz);b.vx=tx/l*15;b.vy=ty/l*15;b.vz=tz/l*15;b.m.position.set(e.x,e.y,e.z);b.m.visible=true;tone(300,150,0.1,"sawtooth",0.02);}}}
    else if(e.ret){mx=hx0/hd*e.speed*1.2;mz=hz0/hd*e.speed*1.2;}else wander(e.speed*0.45);
    e.y=2.6+Math.sin(e.ph*2)*0.3;}
  e.vx=mx+e.kx;e.vz=mz+e.kz;e.kx*=Math.max(0,1-7*dt);e.kz*=Math.max(0,1-7*dt);moveEnemy(e,dt);
  e.g.position.set(e.x,e.y,e.z);
  const mv=Math.hypot(mx,mz),fx=agg||mv<0.2?Math.atan2(-dx,-dz):Math.atan2(-mx,-mz);
  if(e.type==="rat"){e.g.rotation.y=fx;e.g.position.y=mv>0.3?Math.abs(Math.sin(e.ph*14))*0.06:0;}else{e.g.rotation.y=fx;for(const r of e.g.rotors)r.rotation.y+=dt*40;}
  e.g.scale.setScalar((e.flash>0?1.2:1)*e.sc);
  const y=e.y+e.h+0.5;e.lb.visible=d<34;if(e.lb.visible)e.lb.position.set(e.x,y+0.55,e.z);
  if(e.hp<e.max){e.hb.visible=e.hf.visible=true;e.hb.position.set(e.x,y,e.z);e.hf.position.set(e.x,y,e.z);e.hb.scale.set(1.1,0.14,1);e.hf.scale.set(1.0*Math.max(0.02,e.hp/e.max),0.1,1);}else e.hb.visible=e.hf.visible=false;
}
/* ---- luces dinámicas: las 6 fuentes más cercanas ---- */
const LP=[];for(let i=0;i<6;i++){const l=new THREE.PointLight(0xffffff,0,36,1.2);scene.add(l);LP.push({l,src:null,k:0});}
let lpT=0;
function updLights(dt){lpT-=dt;
  if(lpT<=0){lpT=0.25;const best=[];for(const s of LS){const dx=s.x-camera.position.x,dz=s.z-camera.position.z,dy=s.y-camera.position.y,d2=dx*dx+dz*dz+dy*dy*(s.in?5:0.3);if(d2>2600)continue;
      if(best.length<6||d2<best[best.length-1].d2){best.push({s,d2});best.sort((a,b)=>a.d2-b.d2);if(best.length>6)best.pop();}}
    const want=best.map(b=>b.s);for(const p of LP)p.keep=p.src&&want.includes(p.src);
    const free=want.filter(s=>!LP.some(p=>p.src===s));let fi=0;
    for(const p of LP){if(!p.keep){p.pend=null;if(p.k<=0.04&&fi<free.length){p.src=free[fi++];p.l.position.set(p.src.x,p.src.y,p.src.z);p.l.color.setHex(p.src.col);p.l.distance=p.src.in?16:36;p.l.decay=p.src.in?1.5:1.2;p.keep=true;}}}}
  for(const p of LP){const tgt=p.keep?1:0;p.k+=(tgt-p.k)*Math.min(1,5*dt);p.l.intensity=1.5*p.k*(p.src?p.src.k*(p.src.in?1.15:1):1)*(p.src&&p.src.fire?0.7+0.45*Math.sin(tAmb*13+p.src.x)*Math.sin(tAmb*7.3+p.src.z):1);}}
/* ---- ambiente por barrio ---- */
const _zc=new THREE.Color(),_z2=new THREE.Color();
function ss(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);}
function mixField(f,w,pf,hubF){_zc.setRGB(0,0,0);for(let q=0;q<4;q++){_z2.setHex(DIS[q][f]);_zc.r+=_z2.r*w[q];_zc.g+=_z2.g*w[q];_zc.b+=_z2.b*w[q];}
  _z2.setHex(DIS[4][f]);_zc.lerp(_z2,pf);_z2.setHex(DIS[5][f]);_zc.lerp(_z2,hubF);return _zc;}
const zF=new THREE.Color(0x07160f),zA=new THREE.Color(0x4a8a6a),zH=new THREE.Color(0x5aaa80),zG=new THREE.Color(0x0a160e);let zInit=false;
function updZone(dt){const dz=districtAt(st.x,st.z),D=DIS[dz],k=zInit?Math.min(1,1.4*dt):1;zInit=true;
  zF.lerp(_z2.setHex(D.fog),k);zA.lerp(_z2.setHex(D.amb),k);zH.lerp(_z2.setHex(D.hs),k);zG.lerp(_z2.setHex(D.hg),k);
  scene.fog.color.copy(zF);scene.background.copy(zF);ambL.color.copy(zA);hemiL.color.copy(zH);hemiL.groundColor.copy(zG);
  if(dz!==st.zone){if(st.zone!==undefined)toast(DIS[dz].n,DIS[dz].col);st.zone=dz;}}
/* ---- campamentos de mobs ---- */
const lvCache={};
const lvMat={};
function lvSprite(text,col){const k=text+col;if(!lvCache[k]){const c=mkCanvas(128,32),x=c.getContext("2d");x.font="bold 22px monospace";x.textAlign="center";x.textBaseline="middle";x.lineWidth=5;x.strokeStyle="#000";x.strokeText(text,64,17);x.fillStyle=col;x.fillText(text,64,17);lvCache[k]=new THREE.CanvasTexture(c);}
  const s=new THREE.Sprite(lvMat[k]||(lvMat[k]=new THREE.SpriteMaterial({map:lvCache[k],fog:false,depthTest:false,transparent:true})));s.scale.set(2.2,0.55,1);s.renderOrder=11;return s;}
function lvColor(lv){const d=lv-prog.lvl;return d<=-3?"#9aa4b0":d<=1?"#7dff7a":d<=3?"#ffe14a":"#ff5a4a";}
// un material por tinte (antes: un clon de voxMat por submalla de cada enemigo, que nunca se liberaba)
const TINTM={};
function tintModel(g,col){const m=TINTM[col]||(TINTM[col]=voxMat.clone());if(m.color.getHex()!==col)m.color.setHex(col);g.traverse(o=>{if(o.isMesh&&o.material===voxMat)o.material=m;});}
const HBMAT=new THREE.SpriteMaterial({color:0x000000,fog:false,depthTest:false}),HFMAT=new THREE.SpriteMaterial({color:0xff3050,fog:false,depthTest:false});
function spawnMob(c,slot){const type=c.type;
  for(let k=0;k<14;k++){const a=rr(0,6.283),r=rr(1,c.radius),x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;
    if(type==="rat"&&eOverlap({r:0.7,h:0.7,y:0},x,z))continue;if(type==="drone"&&eOverlap({r:0.8,h:0.6,y:2.6},x,z))continue;
    const m=type==="rat"?makeRat():makeDrone();tintModel(m,c.tint);m.scale.setScalar(c.scale);scene.add(m);
    const hb=new THREE.Sprite(HBMAT),hf=new THREE.Sprite(HFMAT);
    hb.visible=hf.visible=false;scene.add(hb);scene.add(hf);hb.renderOrder=hf.renderOrder=10;
    const lb=lvSprite("Lv "+c.lvl,lvColor(c.lvl));lb.visible=false;scene.add(lb);
    const hp=(type==="rat"?24:30)*(1+0.38*(c.lvl-1)),sc=c.scale;
    const e={type,camp:c,slot,lvl:c.lvl,sc,home:{x:c.x,z:c.z},aggro:type==="rat"?15:24,leash:c.radius+28,wt:rr(0,3),tx:x,tz:z,ret:false,prov:0,
      g:m,hb,hf,lb,x,y:type==="rat"?0:2.6,z,r:(type==="rat"?0.4:0.45)*sc,h:(type==="rat"?0.6:0.5)*sc,hp,max:hp,speed:type==="rat"?rr(5,6.4):3.2,cool:rr(0.5,2),kx:0,kz:0,stun:0,flash:0,dir:Math.random()<0.5?1:-1,ph:Math.random()*6,vx:0,vz:0};
    enemies.push(e);c.slots[slot]=e;return;}}
function removeEnemy(e){const i=enemies.indexOf(e);if(i>=0)enemies.splice(i,1);scene.remove(e.g);if(e.hb)scene.remove(e.hb,e.hf,e.lb);}
function updCamps(dt){for(const c of CAMPS){const d=Math.hypot(c.x-st.x,c.z-st.z);
  if(!c.active&&d<110){c.active=true;c.slots=[];for(let i=0;i<c.count;i++){c.slots[i]=null;spawnMob(c,i);}}
  else if(c.active&&d>165){for(const s of c.slots)if(s&&s.g)removeEnemy(s);c.active=false;c.slots=[];}
  else if(c.active){for(let i=0;i<c.count;i++){const s=c.slots[i];if(!s||(s.t!==undefined&&(s.t-=dt)<=0&&d>22))spawnMob(c,i);}}}}
let spawnT=0,flashK=0;const flashEl=$("flash");
function updCombat(dt){
  // enfriamientos y energía
  for(let i=0;i<4;i++)st.cd[i]=Math.max(0,st.cd[i]-dt);
  st.en=Math.min(enMax(),st.en+(10+prog.lvl*0.6)*dt);st.invuln-=dt;st.aimT-=dt;
  if(flashK>0){flashK=Math.max(0,flashK-dt*2.2);flashEl.style.opacity=flashK;}
  // aparición
  if(!campaign?.active())updCamps(dt);
  for(const e of enemies.slice())updEnemy(e,dt);
  // proyectiles propios
  for(const s of shots){if(!s.a)continue;s.life-=dt;const px=s.m.position.x+s.vx*dt,py=s.m.position.y+s.vy*dt,pz=s.m.position.z+s.vz*dt;
    let dead=s.life<=0;
    const steps=campaign?.active()?Math.max(1,Math.ceil(Math.hypot(s.vx,s.vy,s.vz)*dt/.32)):1;
    for(let step=1;!dead&&step<=steps;step++){
      const alpha=step/steps,x=lerp(s.m.position.x,px,alpha),y=lerp(s.m.position.y,py,alpha),z=lerp(s.m.position.z,pz,alpha);
      if(pointInBox(x,y,z,0)){dead=true;puff(x,y,z,6,0x7fe9ff,3,2);break;}
      for(const e of enemies){
        const ex=e.x-x,ey=e.y+e.h*0.5-y,ez=e.z-z;
        const hit=e.type==="zombie"
          ? ex*ex+ez*ez<(e.r+.18)**2&&y>=e.y&&y<e.y+e.h
          : ex*ex+ey*ey+ez*ez<(e.r+0.45)**2;
        if(!hit)continue;
        hitEnemy(e,s.dmg,s.vx,s.vz,5,0.2);puff(x,y,z,6,0x7fe9ff,3,2);dead=true;break;
      }
    }
    s.m.position.set(px,py,pz);if(dead){s.a=false;s.m.visible=false;}}
  // proyectiles enemigos
  for(const b of ebolts){if(!b.a)continue;b.life-=dt;const px=b.m.position.x+b.vx*dt,py=b.m.position.y+b.vy*dt,pz=b.m.position.z+b.vz*dt;let dead=b.life<=0;
    if(!dead&&pointInBox(px,py,pz,0))dead=true;
    if(!dead){const ex=st.x-px,ey=st.y+0.9-py,ez=st.z-pz;if(ex*ex+ey*ey+ez*ez<0.8*0.8){hurt(b.dmg||8);dead=true;}}
    b.m.position.set(px,py,pz);if(dead){b.a=false;b.m.visible=false;}}
  // pulso
  if(novaT>0){novaT-=dt;const k=1-novaT/0.32;nova.scale.setScalar(Math.max(0.1,k*6.8));nova.material.opacity=1-k;nova.position.set(st.x,st.y+0.15,st.z);if(novaT<=0)nova.visible=false;}
}

/* ================= Física (movimiento) ================= */
// Tipo de salto según la dirección pedida respecto a hacia dónde mira el personaje
// 0 normal · 1 salto largo (sprint) · 2 diagonal · 3 lateral · 4 voltereta atrás
function jumpKind(s,wx,wz,wm,sp0){
  if(wm<0.3||sp0<2.5)return {t:0,side:0};
  let d=Math.atan2(-wx,-wz)-s.face;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;
  const ad=Math.abs(d),side=d>0?-1:1;
  if(ad<0.6)return {t:(s.sprinting&&sp0>P.runSpeed*1.1)?1:0,side:0};
  if(ad<1.25)return {t:2,side};if(ad<1.95)return {t:3,side};return {t:4,side:0};}
function redirect(s,wx,wz,wm,keep){const sp1=Math.max(Math.hypot(s.vx,s.vz)*keep,P.runSpeed*0.85);s.vx=wx/wm*sp1;s.vz=wz/wm*sp1;}
function land(imp){if(imp>4){st.sq=1-Math.min(0.38,imp*0.028);st.sqv=0;st.shake=Math.max(st.shake,Math.min(0.3,imp*0.014));puff(st.x,st.y+0.05,st.z,Math.min(14,Math.round(imp)),0x8f7ad8,Math.min(5,imp*0.35),2);tone(180,60,0.12,"triangle",0.06);}}
function physics(dt,inp){
  const s=st;s.wallTouch=false;if(inp.reset)respawn();
  const athlete=campaign?.athlete;
  const jumpVelocity=P.jumpVel*(athlete?1.6:1);
  const speedBoost=athlete?1.18:1;
  const sp0=Math.hypot(s.vx,s.vz);
  const fx=-Math.sin(cam.yaw),fz=-Math.cos(cam.yaw),rx=Math.cos(cam.yaw),rz=-Math.sin(cam.yaw);
  let wx=rx*inp.ix+fx*inp.iz,wz=rz*inp.ix+fz*inp.iz;let wm=Math.hypot(wx,wz);if(wm>1){wx/=wm;wz/=wm;wm=1;}
  if(s.onGround){s.coyote=P.coyote;s.airJumps=1;s.dashes=1;}else s.coyote-=dt;
  s.buffer=inp.jumpPressed?P.buffer:s.buffer-dt;s.dashCd-=dt;s.wallT-=dt;s.dashT-=dt;s.slideT-=dt;
  if(inp.slidePressed&&s.onGround&&sp0>4&&!s.sliding){s.sliding=true;s.slideT=1.0;const sp=Math.min(sp0*P.slideBoost,P.runSpeed*1.8),k=sp/sp0;s.vx*=k;s.vz*=k;puff(s.x,s.y+0.05,s.z,8,0x8f7ad8,2.5,1.2);tone(300,120,0.22,"sawtooth",0.03);}
  if(s.sliding&&(!inp.slideHeld||!s.onGround||Math.hypot(s.vx,s.vz)<2.5||s.slideT<=0))s.sliding=false;
  // stamina y sprint continuo (mantener Shift)
  const spr=inp.sprintHeld&&wm>0.2&&!s.exh&&!s.sliding&&(s.onGround||sp0>P.runSpeed*0.9);s.sprinting=spr;
  if(spr){s.sta-=P.staDrain*(athlete?0.67:1)*dt;s.staDelay=0.6;}else{s.staDelay-=dt;if(s.staDelay<=0)s.sta=Math.min(100,s.sta+P.staRegen*(s.onGround?1:0.4)*dt);}
  if(s.sta<=0){s.sta=0;s.exh=true;}if(s.exh&&s.sta>=25)s.exh=false;
  const dashing=s.dashT>0;
  if(s.buffer>0&&!dashing){
    if(s.onGround||s.coyote>0){const K=jumpKind(s,wx,wz,wm,sp0);s.jt=K.t;s.jside=K.side;s.jlock=K.t>=3;s.vy=jumpVelocity;
      if(K.t===1){s.vy*=0.92;const k2=Math.min(1.06,P.sprintSpeed*1.15/Math.max(sp0,1));s.vx*=k2;s.vz*=k2;}
      else if(K.t>=2){redirect(s,wx,wz,wm,K.t===4?0.7:0.88);if(K.t===4){s.vy*=1.07;s.flipT=s.flipDur=0.62;s.flipAxis=0;s.flipDir=-1;}else if(K.t===3)s.vy*=0.97;}
      s.lead*=-1;s.onGround=false;s.coyote=0;s.buffer=0;s.rising=true;s.sq=1.22;s.sqv=0;s.sliding=false;tone(320,640,0.12,"square",0.04);puff(s.x,s.y+0.05,s.z,5,0x8f7ad8,2,1);}
    else if(s.wallT>0){const k=P.runSpeed*1.4;s.vx=s.wallNx*k+wx*2;s.vz=s.wallNz*k+wz*2;s.vy=jumpVelocity*0.95;s.wallT=0;s.jt=0;s.jlock=false;s.buffer=0;s.rising=true;s.airJumps=1;s.dashes=Math.max(s.dashes,1);s.face=Math.atan2(-s.wallNx,-s.wallNz);s.sq=1.2;tone(420,820,0.13,"square",0.045);puff(s.x,s.y+1,s.z,8,0xff2bd6,2.5,1.5);}
    else if(s.airJumps>0){const K=jumpKind(s,wx,wz,wm,sp0);s.vy=jumpVelocity*0.88;s.flipT=s.flipDur=0.55;s.flipDir=1;s.flipAxis=0;
      if(K.t===4){s.flipDir=-1;s.flipDur=s.flipT=0.6;redirect(s,wx,wz,wm,0.8);s.jt=4;s.jlock=true;}else if(K.t===2||K.t===3){s.flipAxis=1;s.jside=K.side;s.jt=K.t;s.jlock=true;redirect(s,wx,wz,wm,0.9);}
      s.airJumps--;s.buffer=0;s.rising=true;s.sq=1.18;tone(480,960,0.12,"triangle",0.05);puff(s.x,s.y+0.1,s.z,10,0x22e8ff,3,0.4);}}
  const sp=Math.hypot(s.vx,s.vz);
  if(dashing){}
  else if(s.sliding){const n=Math.max(0.0001,sp);const nv=Math.max(0,sp-P.slideFric*dt);s.vx=s.vx/n*nv;s.vz=s.vz/n*nv;s.vx+=wx*6*dt;s.vz+=wz*6*dt;if(Math.random()<0.4)puff(s.x,s.y+0.05,s.z,1,0x8f7ad8,1,1);}
  else if(s.onGround){
    const top=s.sprinting?P.sprintSpeed*(1+P.sprint*0.3*s.mom):P.runSpeed,tgt=wm*top*speedBoost;
    let hd=Math.atan2(-wx,-wz),h=Math.atan2(-s.vx,-s.vz),dA=hd-h;while(dA>Math.PI)dA-=6.283;while(dA<-Math.PI)dA+=6.283;
    s.skidT-=dt;s.cutA=0;s.plantT=(s.plantT||0)-dt;s.cutCool=(s.cutCool||0)-dt;
    if(!FP&&wm>0.3&&sp>4.5&&Math.abs(dA)>0.85&&Math.abs(dA)<=2.1&&s.cutCool<=0&&s.skidT<=0){s.plantT=0.26;s.plantDir=dA>0?1:-1;s.cutCool=0.42;s.vx*=0.9;s.vz*=0.9;puff(s.x,s.y+0.05,s.z,7,0xb9a6ff,3.2,1.2);tone(190,75,0.1,"sawtooth",0.035);s.shake=Math.max(s.shake,0.07);}
    if(!FP&&wm>0.3&&sp>P.skidMin&&Math.abs(dA)>2.1&&s.skidT<=-0.15){s.skidT=0.3;s.skidDir=hd;puff(s.x,s.y+0.05,s.z,12,0xffb347,4,1.5);tone(220,90,0.25,"sawtooth",0.04);s.shake=Math.max(s.shake,0.05);}
    if(s.skidT>0){const nv=Math.max(0,sp-P.skidDecel*dt),n=Math.max(0.0001,sp);s.vx=s.vx/n*nv;s.vz=s.vz/n*nv;s.mom=0;if(Math.random()<0.6)puff(s.x,s.y+0.05,s.z,1,0xffb347,1.5,0.8);if(nv<1.5)s.skidT=0;}
    else if(FP||sp<2.2||wm<0.05){const rate=wm>0.05?P.accel*(FP?1.5:0.85+0.4*clamp(sp/2.2,0,1)):P.friction*(FP?1:0.72);const t=toward(s.vx,s.vz,wx*top,wz*top,rate*dt);s.vx=t[0];s.vz=t[1];if(FP){if(s.sprinting&&wm>0.3)s.mom=Math.min(1,s.mom+dt/1.6);else s.mom=Math.max(0,s.mom-dt*0.8);}}
    else{
      const cutB=(1+1.5*clamp((Math.abs(dA)-0.7)/0.8,0,1))*(s.plantT>0?1.7:1),tr=lerp(P.turnSlow,P.turnFast,clamp((sp-2)/(P.sprintSpeed-2),0,1))*cutB;s.cutA=dA;
      const dt2=clamp(dA,-tr*dt,tr*dt);let nh=h+dt2;
      let ns=sp*(1-P.turnLoss*Math.abs(dt2)*(0.6+0.4*clamp(sp/P.sprintSpeed,0,1.5)));
      ns=ns<tgt?Math.min(tgt,ns+P.accel*lerp(0.6,1,clamp(sp/6.5,0,1))*((s.plantT<=0&&s.plantT>-0.2)?1.6:1)*dt):Math.max(tgt,ns-(sp>top*1.02?20:P.friction)*dt);
      s.vx=-Math.sin(nh)*ns;s.vz=-Math.cos(nh)*ns;
      if(s.sprinting&&Math.abs(dA)<0.35&&sp>P.runSpeed)s.mom=Math.min(1,s.mom+dt/1.6);else s.mom=Math.max(0,s.mom-dt*(0.2+Math.abs(dt2)/Math.max(dt,0.001)*0.35));}
  }
  else{if(sp<=P.runSpeed*1.02){const t=toward(s.vx,s.vz,wx*P.runSpeed,wz*P.runSpeed,P.airAccel*dt);s.vx=t[0];s.vz=t[1];}
    else{const nx=s.vx+wx*P.airAccel*0.6*dt,nz=s.vz+wz*P.airAccel*0.6*dt;const nl=Math.hypot(nx,nz)||1,keep=Math.max(P.runSpeed,sp-2.5*dt);s.vx=nx/nl*keep;s.vz=nz/nl*keep;}}
  if(dashing)s.vy=0;else s.vy-=P.gravity*dt;
  if(s.rising&&!inp.jumpHeld&&s.vy>0){s.vy*=P.jumpCut;s.rising=false;}if(s.vy<=0)s.rising=false;
  const hv=Math.hypot(s.vx,s.vz);if(hv<3)s.mom=0;
  if(hv>0.8&&!dashing&&s.aimT<=0){const tf=Math.atan2(-s.vx,-s.vz);let d=tf-s.face;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;s.face+=d*Math.min(1,(s.skidT>0?2:(s.jlock&&!s.onGround?0:(s.jt===2&&!s.onGround?4:16)))*dt);}
  const NB=qBoxes(s.x-2.5,s.x+2.5,s.z-2.5,s.z+2.5).slice();
  s.x+=s.vx*dt;
  for(const b of NB){if(!overlaps(b,s.x,s.y,s.z))continue;
    if(s.onGround&&b.y1-s.y<=STEP&&b.y1-s.y>EPS){s.y=b.y1;continue;}
    if(s.vx>0){s.x=b.x0-R-EPS*2;s.wallNx=-1;}else{s.x=b.x1+R+EPS*2;s.wallNx=1;}
    s.wallNz=0;if(!s.onGround&&b.y1>s.y+0.6){s.wallT=0.14;s.wallTouch=true;}s.vx=0;}
  s.z+=s.vz*dt;
  for(const b of NB){if(!overlaps(b,s.x,s.y,s.z))continue;
    if(s.onGround&&b.y1-s.y<=STEP&&b.y1-s.y>EPS){s.y=b.y1;continue;}
    if(s.vz>0){s.z=b.z0-R-EPS*2;s.wallNz=-1;}else{s.z=b.z1+R+EPS*2;s.wallNz=1;}
    s.wallNx=0;if(!s.onGround&&b.y1>s.y+0.6){s.wallT=0.14;s.wallTouch=true;}s.vz=0;}
  if(s.wallTouch&&!s.onGround&&s.vy<-P.wallSlide){s.vy=-P.wallSlide;if(Math.random()<0.3)puff(s.x,s.y+0.9,s.z,1,0xff2bd6,0.6,0.5);}
  const wasGround=s.onGround,vyb=s.vy;s.y+=s.vy*dt;s.onGround=false;
  for(const b of NB){if(!overlaps(b,s.x,s.y,s.z))continue;if(s.vy<=0){s.y=b.y1;s.vy=0;s.onGround=true;}else{s.y=b.y0-H;s.vy=0;s.rising=false;}}
  if(!wasGround&&s.onGround){const hvL=Math.hypot(s.vx,s.vz);s.jlock=false;
    if(s.flipT<=0&&hvL>4.5&&(-vyb>11.5||(s.jt===1&&-vyb>7))){s.flipT=s.flipDur=0.5;s.flipAxis=0;s.flipDir=1;land(-vyb*0.35);puff(s.x,s.y+0.1,s.z,10,0x8f7ad8,3,1.2);}
    else{if(s.flipT>0&&s.flipAxis===0&&s.flipDur>0.5)s.flipT=0;land(-vyb);}
    s.jt=0;}
  if(s.y<-30)respawn();
}

/* ================= Animación y cámara ================= */
function dogPose(dt,hv){
  const s=st,dx=dog.position.x-dg.px,dz=dog.position.z-dg.pz;dg.px=dog.position.x;dg.pz=dog.position.z;
  const raw=Math.min(Math.hypot(dx,dz)/Math.max(dt,0.001),40);dg.sp+=(raw-dg.sp)*Math.min(1,12*dt);const sp=dg.sp;dg.t+=dt;
  const wr=a=>{while(a>Math.PI)a-=6.283;while(a<-Math.PI)a+=6.283;return a;};
  if(!charge){let ty=dog.rotation.y;if(sp>0.7)ty=Math.atan2(-dx,-dz);else ty=Math.atan2(-(s.x-dog.position.x),-(s.z-dog.position.z));
    const d=wr(ty-dog.rotation.y);dog.rotation.y+=d*Math.min(1,(sp>0.7?12:3)*dt);}
  dg.yr+=(wr(dog.rotation.y-dg.pyaw)/Math.max(dt,0.001)-dg.yr)*Math.min(1,10*dt);dg.pyaw=dog.rotation.y;
  if(sp<0.5&&hv<0.8)dg.idle+=dt;else dg.idle=0;dg.sit+=((dg.idle>2.5?1:0)-dg.sit)*Math.min(1,4*dt);
  const a=clamp(sp/9,0,1.4),g=clamp((sp-5)/3,0,1),mv=sp>0.6?1:0;
  if(mv)dg.ph+=dt*(6+sp*2);
  const air=!dg.grounded&&!charge,sit=dg.sit,ph=dg.ph;
  const P4=[ph,ph+lerp(Math.PI,0.3,g),ph+lerp(Math.PI,2.83,g),ph+lerp(0,3.13,g)];
  const k=Math.min(1,16*dt);
  dL.forEach((l,i)=>{const front=i<2,p=P4[i];let up,lo;
    if(air){up=front?0.7:-0.5;lo=front?-0.5:-1.0;}
    else if(mv){const amp=0.3+0.55*a;up=(front?-0.05:0.25)+amp*Math.sin(p);lo=-((front?0.15:0.5)+(0.2+0.9*a)*Math.max(0,Math.cos(p)));}
    else{up=front?0:0.18;lo=front?0:-0.4;}
    if(sit>0&&!front){up=lerp(up,1.15,sit);lo=lerp(lo,-1.8,sit);}else if(sit>0){up=lerp(up,-0.3,sit);}
    l.up.rotation.x+=(up-l.up.rotation.x)*k;l.lo.rotation.x+=(lo-l.lo.rotation.x)*k;});
  const bob=mv&&!air?0.035*a*Math.abs(Math.sin(ph*(g>0.5?1:2)+0.4)):0;
  dB.position.y+=(bob-0.07*sit+(Math.sin(dg.t*2.2)*0.004)-dB.position.y)*Math.min(1,18*dt);
  const pitch=(mv&&!air?0.07*g*Math.sin(ph+0.6):0)+(air?clamp(-dg.vy*0.05,-0.3,0.3):0)+0.38*sit-0.05*a;
  dB.rotation.x+=(pitch-dB.rotation.x)*Math.min(1,14*dt);
  dB.rotation.z+=(clamp(-dg.yr*sp*0.012,-0.35,0.35)-dB.rotation.z)*Math.min(1,10*dt);
  dHeadG.rotation.x+=((-pitch*0.6)+(mv?0.05*Math.sin(ph*2):0)-0.1*a-dHeadG.rotation.x)*Math.min(1,12*dt);
  dHeadG.rotation.y+=((sp<0.6?0.45*Math.sin(dg.t*0.7):0)-dHeadG.rotation.y)*Math.min(1,5*dt);
  dTailG.rotation.x+=((-0.7+0.45*a-0.2*sit)-dTailG.rotation.x)*Math.min(1,8*dt);
  dTailG.rotation.y=Math.sin(dg.t*(sp<0.6?8:5+sp*0.4))*(sp<0.6?0.6:0.25);
  if(!charge&&dg.grounded&&sp>7&&Math.random()<0.1)puff(dog.position.x,dog.position.y+0.03,dog.position.z,1,0x6a5aa8,0.6,0.7);
}
function animate(dt,inp){
  const s=st,hv=Math.hypot(s.vx,s.vz);animT+=dt;
  s.sqv+=(1-s.sq)*180*dt;s.sqv*=Math.max(0,1-14*dt);s.sq+=s.sqv*dt;
  if(hv>0.8&&!s.sliding){let om=6.2832*lerp(0.5+0.4*hv,1.15+0.16*hv,clamp((hv-1.5)/2,0,1));
    if(hv>2.6&&s.onGround&&s.flipT<=0&&s.skidT<=0){ // pie de apoyo anclado: la fase avanza según la velocidad real
      const e=0.05,Lt=16*V,Ls2=15*V,fx=ff=>{const q=runLeg(ff,hv,0);return[Lt*Math.sin(q.th)+Ls2*Math.sin(q.th-q.kn),-(Lt*Math.cos(q.th)+Ls2*Math.cos(q.th-q.kn))];};
      const f=s.phase,a0=fx(f),a1=fx(f+e),b0=fx(f+Math.PI),b1=fx(f+Math.PI+e),useA=a0[1]<=b0[1],d=-(useA?(a1[0]-a0[0]):(b1[0]-b0[0]))/e;
      if(d>0.08)om=clamp(hv/d,om*0.8,om*1.35);
      if(s.lastA!==undefined&&useA!==s.lastA&&hv>3){const vv=clamp(hv/9,0.3,1);tone(105+Math.random()*45,50,0.07,"triangle",0.028*vv);puff(s.x,s.y+0.03,s.z,Math.round(1+2*vv)+(Math.abs(s.acc)>12?3:0),Math.abs(s.acc)>12?0xb9a6ff:0x6fd0ff,1.1+vv,0.5);}
      s.lastA=useA;}
    s.omS=(s.omS||om)+(om-(s.omS||om))*Math.min(1,16*dt);s.phase+=dt*s.omS;}
  if(s.wallTouch&&!s.onGround){const tf=Math.atan2(s.wallNx,s.wallNz);let d=tf-s.face;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;s.face+=d*Math.min(1,12*dt);}
  {let df=s.face-s.pface;while(df>Math.PI)df-=6.283;while(df<-Math.PI)df+=6.283;s.pface=s.face;s.turnV+=(df/Math.max(dt,0.001)-s.turnV)*Math.min(1,10*dt);
  s.acc+=((hv-s.phv)/Math.max(dt,0.001)-s.acc)*Math.min(1,9*dt);s.phv=hv;
  const tb=s.onGround?clamp(-s.turnV*hv*0.03,-0.5,0.5):0;s.bank+=(tb-s.bank)*Math.min(1,12*dt);}
  player.position.set(IP.x,IP.y,IP.z);player.rotation.y=s.face;player.scale.set(1,1,1);
  {const hasIn=Math.hypot(inp.ix,inp.iz)>0.1;if(hv>3.2&&s.onGround&&hasIn)s.runT=(s.runT||0)+dt;else if(hv<2.5)s.runT=0;else if(!hasIn)s.runT=Math.max(0,(s.runT||0)-dt*1.5);
   if(Math.abs(s.cutS||0)>1.1)s.runT=Math.max(0,(s.runT||0)-dt*0.9);} // frenar o cortar fuerte reinicia la fase de arranque
  poseCharacter(s,hv,dt,inp);footIK(dt,hv);
  if(FP||(st.invuln>0&&Math.floor(st.invuln*20)%2===0))player.visible=false;else player.visible=true;
  // perro
  if(charge&&!(campaign?.active()&&paused)){const e=charge.e;const tx=charge.ph===0?e.x:st.x,tz=charge.ph===0?e.z:st.z;let dx=tx-dog.position.x,dz=tz-dog.position.z;const d=Math.hypot(dx,dz)||1;const spd=charge.ph===0?34:20;
    dog.position.x+=dx/d*Math.min(d,spd*dt);dog.position.z+=dz/d*Math.min(d,spd*dt);dog.position.y+=((charge.ph===0?e.y:st.y)-dog.position.y)*Math.min(1,12*dt);dog.rotation.y=Math.atan2(-dx,-dz);
    if(charge.ph===0&&d<1.3){hitEnemy(e,45*dmgMul(),dx,dz,10,1.3);puff(dog.position.x,dog.position.y+0.5,dog.position.z,16,0xffe14a,5,3);tone(120,60,0.2,"sawtooth",0.06);charge.ph=1;}
    else if(charge.ph===1&&d<1.8)charge=null;
    charge&&(charge.t+=dt);if(charge&&charge.t>4)charge=null;
  }else{const fw=Math.sin(s.face),fz=Math.cos(s.face);const tx=s.x+fw*1.7+Math.cos(s.face)*0.9,tz=s.z+fz*1.7-Math.sin(s.face)*0.9;
    dg.vx+=((tx-dog.position.x)*220-dg.vx*26)*dt;dg.vz+=((tz-dog.position.z)*220-dg.vz*26)*dt;
    const dsp0=Math.hypot(dg.vx,dg.vz),mx=Math.max(8,hv*1.3+6);if(dsp0>mx){dg.vx*=mx/dsp0;dg.vz*=mx/dsp0;}
    dog.position.x+=dg.vx*dt;dog.position.z+=dg.vz*dt;
    if(s.onGround)dg.gY=s.y;const pa=!s.onGround;if(pa&&!dg.pAir&&s.vy>6)dg.hop=0.1;dg.pAir=pa;
    if(dg.hop>0){dg.hop-=dt;if(dg.hop<=0&&dg.grounded){dg.vy=5.4;dg.grounded=false;}}
    if(dg.grounded){const dy=dg.gY-dog.position.y;dog.position.y+=dy*(1-Math.exp(-12*dt));if(dy<-0.15){dg.grounded=false;dg.vy=0;}}
    else{dg.vy-=28*dt;dog.position.y+=dg.vy*dt;if(dog.position.y<=dg.gY&&dg.vy<=0){dog.position.y=dg.gY;dg.vy=0;dg.grounded=true;puff(dog.position.x,dog.position.y+0.05,dog.position.z,3,0x8f7ad8,1.2,0.6);}}
  }
  dogPose(dt,hv);
  if(s.onGround&&!s.sliding&&hv>7&&Math.random()<0.12)puff(s.x,s.y+0.03,s.z,1,0x6a5aa8,0.8,0.8);
}
let FP=false,fpG=true,fpVy=0,fpDip=0,fpEye=1.62,fpRoll=0;const PMIN=()=>FP?-1.45:-0.3,PMAX=()=>FP?1.45:1.25;
const fpGun=voxO(GUN,V*0.9,0,0,0);fpGun.position.set(0.2,-0.2,-0.5);fpGun.rotation.set(0.02,0.07,0);fpGun.visible=false;camera.add(fpGun);scene.add(camera);
function setFP(v){FP=v;fpGun.visible=v;cam.pitch=clamp(cam.pitch,PMIN(),PMAX());try{localStorage.setItem("cv_fp",v?"1":"0");}catch(e){}}
try{if(localStorage.getItem("cv_fp")==="1")setTimeout(()=>setFP(true),0);}catch(e){}
function updCamera(dt,inp){
  const s=st,hv=Math.hypot(s.vx,s.vz);cam.yaw+=inp.cx*2.2*P.sens*dt;cam.pitch=clamp(cam.pitch+inp.cy*1.4*P.sens*dt,PMIN(),PMAX());
  const kx=1-Math.exp(-14*dt),ky=1-Math.exp(-7*dt);cam.fx+=(s.x-cam.fx)*kx;cam.fz+=(s.z-cam.fz)*kx;cam.fy+=((s.y+1.3)-cam.fy)*ky;
  const targetDist=P.camDist+clamp(hv-P.runSpeed,0,12)*0.1;cam.dist+=(targetDist-cam.dist)*Math.min(1,4*dt);
  const cp=Math.cos(cam.pitch),dx=Math.sin(cam.yaw)*cp,dy=Math.sin(cam.pitch),dz=Math.cos(cam.yaw)*cp;let dist=cam.dist;
  // una sola consulta a la grilla para todo el tramo jugador→cámara (antes: 24 pointInBox por cuadro); mismos 24 puntos de muestra
  {const ex=cam.fx+dx*cam.dist,ez=cam.fz+dz*cam.dist,L=qBoxes(Math.min(cam.fx,ex)-0.26,Math.max(cam.fx,ex)+0.26,Math.min(cam.fz,ez)-0.26,Math.max(cam.fz,ez)+0.26);
   if(L.length)for(let t=0.08;t<=1.0001;t+=0.04){const px=cam.fx+dx*cam.dist*t,py=cam.fy+dy*cam.dist*t+0.2,pz=cam.fz+dz*cam.dist*t;let hit=false;
     for(const b of L)if(px>b.x0-0.25&&px<b.x1+0.25&&py>b.y0-0.25&&py<b.y1+0.25&&pz>b.z0-0.25&&pz<b.z1+0.25){hit=true;break;}
     if(hit){dist=Math.max(1.2,cam.dist*(t-0.06));break;}}}
  s.shake*=Math.max(0,1-9*dt);const sh=s.shake;
  camera.position.set(cam.fx+dx*dist+(Math.random()-0.5)*sh,cam.fy+dy*dist+0.2+(Math.random()-0.5)*sh,cam.fz+dz*dist+(Math.random()-0.5)*sh);
  if(FP){const bob=s.onGround?Math.sin(performance.now()*0.0125)*Math.min(hv,10)*0.0045:0;
    if(s.onGround&&!fpG&&fpVy<-4)fpDip=Math.min(0.28,-fpVy*0.014);fpG=s.onGround;fpVy=s.vy;fpDip*=Math.exp(-9*dt);
    fpEye+=((s.sliding?0.9:1.62)-fpEye)*Math.min(1,14*dt);
    camera.position.set(IP.x,IP.y+fpEye+bob-fpDip+(Math.random()-0.5)*sh,IP.z);
    camera.lookAt(IP.x-dx,camera.position.y-dy,IP.z-dz);
    {const fl=Math.hypot(dx,dz)||1,fx=-dx/fl,fz=-dz/fl,str=(s.vx*(-fz)+s.vz*fx)/P.sprintSpeed;fpRoll+=(clamp(str,-1,1)*0.035-fpRoll)*Math.min(1,8*dt);camera.rotateZ(-fpRoll);}}
  else camera.lookAt(cam.fx,cam.fy+0.35,cam.fz);
  const tf=(FP?78:62)+clamp(hv-P.runSpeed,0,16)*1.2+(s.dashT>0?6:0);cam.fov+=(tf-cam.fov)*Math.min(1,6*dt);
  if(Math.abs(camera.fov-cam.fov)>0.02){camera.fov=cam.fov;camera.updateProjectionMatrix();}
}
/* ---- ambiente ---- */
let tAmb=0,ventT=0;
let introT=0;
function updUse(){if(started&&!introT&&!campaign?.active()){introT=1;toast("ENTRA POR LAS PUERTAS CON NEÓN (PUNTOS AMARILLOS)","#ffd23f");}let best=null,bd=1e9;const targets=campaign?.active()?campaign.points.filter(point=>!point.used):[];if(!campaign?.arena())targets.push(...USE);for(const u of targets){const d=Math.hypot(st.x-u.x,st.z-u.z);if(d<u.r&&Math.abs(st.y-u.y)<(u.height||3)&&d<bd){bd=d;best=u;}}useCur=best;
  hintEl.style.display=(best&&started&&!paused)?"block":"none";if(best)hintEl.textContent=(TOUCHDEV?"TOCA · ":"E · ")+best.txt;if(TOUCHDEV){const u=$("tbU");if(u)u.style.display=best&&started&&!paused?"flex":"none";}
  let ins=false;for(const r of INTR){if(st.x>r.x0&&st.x<r.x1&&st.z>r.z0&&st.z<r.z1&&st.y>=r.y0&&st.y<r.y1){ins=true;break;}}rain.visible=!ins;}
// humo de los incendios: un solo THREE.Points (antes: 1 Sprite + 1 SpriteMaterial por bocanada, hasta 150)
let SMK=null;
function mkSmoke(){const n=SMOKE.length*5,g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("aSize",new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("aAlpha",new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,
    uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},color:{value:new THREE.Color(0x18161c)},uScale:{value:600}}]),
    vertexShader:"attribute float aSize;attribute float aAlpha;varying float vA;uniform float uScale;\n#include <fog_pars_vertex>\nvoid main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uScale/-mvPosition.z;gl_Position=projectionMatrix*mvPosition;vA=aAlpha;\n#include <fog_vertex>\n}",
    fragmentShader:"uniform sampler2D map;uniform vec3 color;varying float vA;\n#include <fog_pars_fragment>\nvoid main(){if(vA<0.002)discard;gl_FragColor=vec4(color,texture2D(map,gl_PointCoord).a*vA);\n#include <fog_fragment>\n}"});
  m.uniforms.map.value=smokeTex;SMK=new THREE.Points(g,m);SMK.frustumCulled=false;scene.add(SMK);}
function updFX(dt){const t=tAmb;
  for(const b of BEAMS){b.pv.rotation.y=b.yaw+Math.sin(t*b.speed+b.ph)*b.sweep;b.pv.rotation.x=b.tilt+Math.sin(t*0.37+b.ph)*0.07;}
  if(SMOKE.length){if(!SMK)mkSmoke();const P=SMK.geometry.attributes.position.array,Z=SMK.geometry.attributes.aSize.array,A=SMK.geometry.attributes.aAlpha.array;let j=0;
    for(const f of SMOKE){const near=Math.abs(f.x-st.x)<420&&Math.abs(f.z-st.z)<420;for(const p of f.sp){if(!near){A[j++]=0;continue;}const u=(t*0.05+p.ph)%1;
      P[j*3]=f.x+p.dx*u*6+u*u*14;P[j*3+1]=f.y+u*46*f.s;P[j*3+2]=f.z+p.dx*u*3;Z[j]=(3+u*17)*f.s;A[j]=0.55*(1-u)*Math.min(1,u*5);j++;}}
    SMK.material.uniforms.uScale.value=RH*0.5*camera.projectionMatrix.elements[5];
    for(const k of ["position","aSize","aAlpha"])SMK.geometry.attributes[k].needsUpdate=true;}
  for(const b of BLINK){const on=((t/b.per+b.ph)%1)<0.5;b.m.visible=on;b.g.visible=on;}
  if(CROSS.mats.length){const off=(Math.sin(t*21)>0.6&&Math.sin(t*1.3)>0.55)||((t*0.37)%1<0.04);const k=off?0.12:0.92+0.08*Math.sin(t*40);CROSS.mats[0].opacity=k;CROSS.mats[1].opacity=0.55*k;}}
function updAmbient(dt){tAmb+=dt;if(campaign?.arena()){updUse();rain.visible=true;}else{updFX(dt);updLights(dt);updZone(dt);updUse();}
  for(let i=0;i<RAIN;i++){const r=rainSeed[i];r[1]-=30*dt;if(r[1]<0)r[1]+=30;
    const x=st.x+r[0],z=st.z+r[2],y=r[1];const o=i*6;rainPos[o]=x;rainPos[o+1]=y;rainPos[o+2]=z;rainPos[o+3]=x-0.08;rainPos[o+4]=y-0.9;rainPos[o+5]=z;}
  rainGeo.attributes.position.needsUpdate=true;
  if(campaign?.arena())return;
  for(const f of flyers){const a=tAmb*f.sp+f.ph;const x=f.cx+Math.cos(a)*f.R,z=f.cz+Math.sin(a)*f.R;f.g.position.set(x,f.y+Math.sin(tAmb+f.ph)*0.8,z);f.g.rotation.y=-a-(f.sp>0?0:Math.PI)+(f.sp>0?Math.PI/2:-Math.PI/2)*0;f.g.rotation.y=Math.atan2(-Math.cos(a)*Math.sign(f.sp),Math.sin(a)*Math.sign(f.sp));}
  ventT-=dt;if(ventT<=0){ventT=0.16;for(const [x,z] of vents)puff(x,0.1,z,1,0x8a8aa8,0.25,2.4,-0.6,0.9);}
}
/* ================= HUD ================= */
const elSpd=$("spd"),elSt=$("st");
const skEl=SK.map((S,i)=>{const d=document.createElement("div");d.className="sk"+(i===3?" s4":"");d.innerHTML='<div class="n">'+S.n+'</div><div class="k">'+S.k+'</div><div class="cd"></div><div class="lk"></div>';$("skills").appendChild(d);return {d,cd:d.querySelector(".cd"),lk:d.querySelector(".lk")};});
// retrato pixelado
(function(){const c=$("portrait"),x=c.getContext("2d");x.imageSmoothingEnabled=false;const f=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a*4,b*4,w*4,h*4);};
  f("#1c1236",0,0,16,16);f("#2a8c8a",1,12,14,4);f("#1f6f6c",1,12,14,1);f("#dfe8f0",6,13,3,2);
  f("#3b1f6b",3,1,10,5);f("#3b1f6b",2,3,2,8);f("#3b1f6b",12,3,2,8);f("#5a2f9a",4,1,4,1);
  f("#c58c6a",4,5,8,7);f("#b07a5a",4,10,8,2);
  f("#ff8a1f",3,5,10,2);f("#ffd28a",4,5,2,1);f("#ffd28a",10,5,2,1);f("#1a1030",5,6,2,1);f("#1a1030",9,6,2,1);
  f("#7a3a30",7,10,3,1);f("#9a6a4a",7,8,2,1);})();
const mmc=$("mm").getContext("2d");let mmT=0;
function drawMM(){if(campaign?.arena()){campaign.drawMini();return;}const c=mmc,S=0.85,cx=70,cz=70;c.fillStyle="#06040f";c.fillRect(0,0,140,140);
  const X=x=>cx+(x-st.x)*S,Z=z=>cz+(z-st.z)*S,tc=q=>"#"+DIS[q].tint.toString(16).padStart(6,"0");
  c.fillStyle="#0c2e1a";c.globalAlpha=0.7;c.fillRect(X(PLZ.x0),Z(PLZ.z0),(PLZ.x1-PLZ.x0)*S,(PLZ.z1-PLZ.z0)*S);c.globalAlpha=1;c.fillStyle="#1e2436";for(const r of MR){if(r.ax==="x")c.fillRect(X(r.s0),Z(r.a0),(r.s1-r.s0)*S,r.w*S);else c.fillRect(X(r.a0),Z(r.s0),r.w*S,(r.s1-r.s0)*S);}
  c.fillStyle="#241a4a";c.strokeStyle="#22e8ff";c.lineWidth=1;
  for(const b of mmShapes){if(b.x1<st.x-85||b.x0>st.x+85||b.z1<st.z-85||b.z0>st.z+85)continue;c.fillRect(X(b.x0),Z(b.z0),(b.x1-b.x0)*S,(b.z1-b.z0)*S);c.strokeRect(X(b.x0),Z(b.z0),(b.x1-b.x0)*S,(b.z1-b.z0)*S);}
  if(!campaign?.active())for(const k of CAMPS){if(Math.abs(k.x-st.x)>70||Math.abs(k.z-st.z)>70)continue;c.strokeStyle=lvColor(k.lvl);c.beginPath();c.arc(X(k.x),Z(k.z),k.radius*S,0,6.283);c.stroke();}
  c.fillStyle="#20ffd0";c.fillRect(X(DOOR.x)-3,Z(DOOR.z)-3,6,6);
  c.fillStyle="#ffd23f";for(const a of ANX){if(Math.abs(a.dx-st.x)>56||Math.abs(a.dz-st.z)>56)continue;c.fillRect(X(a.dx)-2,Z(a.dz)-2,4,4);}
  c.fillStyle="#ff3050";for(const e of enemies){if(Math.abs(e.x-st.x)>60||Math.abs(e.z-st.z)>60)continue;c.fillRect(X(e.x)-1.5,Z(e.z)-1.5,3,3);}
  if(campaign?.active())campaign.drawMarkers(c,X,Z);
  c.save();c.translate(cx,cz);c.rotate(-st.face+Math.PI);c.fillStyle="#5dff6a";c.beginPath();c.moveTo(0,5);c.lineTo(-3.5,-3);c.lineTo(3.5,-3);c.closePath();c.fill();c.restore();}

/* ---- mapa grande (M) ---- */
const REFIMG="data:image/jpeg;base64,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";
const BM={on:false,zoom:1,ox:0,oz:0,ref:false,img:null,drag:false};
const bmEl=$("bigmap"),bmCv=$("bm"),bmx=bmCv.getContext("2d");
const MAPLBL=[["PLAZA DE MAIPÚ",200,-150],["METRO",312,-82],["BASE (GLORIETA)",405,-132],["TORRE MAIPÚ",TW.x,TW.z-20],["CENTRO COMERCIAL",-81,-100],["URGENCIAS",-81,100],["MUNICIPALIDAD",94,-300],["TEATRO",238,-300],["BOMBEROS",372,-320],["MERCADO MUNICIPAL",160,-375],["PISCINA",164,-440],["ESTADIO",571,-472],["UNIVERSIDAD",640,-120],["UNIVERSIDAD",560,90],["INSTITUTO",700,280],["TEMPLO VOTIVO",-890,-40],["PATIO FERROVIARIO",-830,220],["AV. 5 DE ABRIL",-300,-6],["AV. ESQUINA BLANCA",300,-6],["AV. LOS PAJARITOS",8,-480],["MONUMENTO",-140,-560],["HNOS. CARRENZ",-462,-560],["GRAL. ORDÓÑEZ",-700,-394],["HNOS. CARRERA",-700,-226],["EL CARMEN",-400,131],["ALBERTO LLONA",208,420],["CHACABUCO",446,-200],["CAMINO A RINCONADA",-880,-130]];
function bmScale(){return Math.min(bmCv.width/(WW+60),bmCv.height/(WD+60))*BM.zoom;}
function bmX(x){return bmCv.width/2+(x-BM.ox)*bmScale();}function bmZ(z){return bmCv.height/2+(z-BM.oz)*bmScale();}
function drawBigMap(){if(!BM.on)return;const dpr=window.devicePixelRatio||1,w=bmEl.clientWidth*dpr,h=bmEl.clientHeight*dpr;if(bmCv.width!==w||bmCv.height!==h){bmCv.width=w;bmCv.height=h;}
  if(campaign?.arena()){campaign.drawLarge(w,h);return;}
  const c=bmx,S=bmScale();c.setTransform(1,0,0,1,0,0);c.fillStyle="#07050f";c.fillRect(0,0,w,h);c.fillStyle="#1a1d28";c.fillRect(bmX(WX0),bmZ(WZ0),WW*S,WD*S);
  if(BM.ref&&BM.img&&BM.img.complete){c.globalAlpha=0.7;c.drawImage(BM.img,bmX(-737*1.4),bmZ(-432*1.4),1376*1.4*S,768*1.4*S);c.globalAlpha=1;}
  const va=BM.ref?0.45:1;c.globalAlpha=va;
  for(const l of MAPLOTS){c.fillStyle="#"+DIS[l[4]].tint.toString(16).padStart(6,"0");c.fillRect(bmX(l[0]),bmZ(l[2]),(l[1]-l[0])*S,(l[3]-l[2])*S);}
  c.fillStyle="#2a2f40";for(const r of MR){if(r.ax==="x")c.fillRect(bmX(r.s0),bmZ(r.a0),(r.s1-r.s0)*S,r.w*S);else c.fillRect(bmX(r.a0),bmZ(r.s0),r.w*S,(r.s1-r.s0)*S);}
  c.strokeStyle="#2a2f40";for(const d of DG){c.lineWidth=d.w*S;c.beginPath();d.pts.forEach((p,i)=>i?c.lineTo(bmX(p[0]),bmZ(p[1])):c.moveTo(bmX(p[0]),bmZ(p[1])));c.stroke();}
  c.strokeStyle="#6a7088";for(const p of PATHS){c.lineWidth=Math.max(1,p[4]*S);c.beginPath();c.moveTo(bmX(p[0]),bmZ(p[1]));c.lineTo(bmX(p[2]),bmZ(p[3]));c.stroke();}c.lineWidth=1;
  c.fillStyle="#3a4260";for(const b of mmShapes){if(b.x1-b.x0>300)continue;c.fillRect(bmX(b.x0),bmZ(b.z0),Math.max(1,(b.x1-b.x0)*S),Math.max(1,(b.z1-b.z0)*S));}
  c.globalAlpha=1;
  if(!campaign?.active())for(const k of CAMPS){c.strokeStyle=lvColor(k.lvl);c.lineWidth=2;c.beginPath();c.arc(bmX(k.x),bmZ(k.z),Math.max(5,k.radius*S),0,6.283);c.stroke();}c.lineWidth=1;
  c.fillStyle="#ffd23f";for(const a of ANX)c.fillRect(bmX(a.dx)-2,bmZ(a.dz)-2,4,4);
  c.fillStyle="#ff6a20";for(const f of FIRES)c.fillRect(bmX(f.x)-1.5,bmZ(f.z)-1.5,3,3);
  if(campaign?.active())campaign.drawMarkers(c,bmX,bmZ);
  c.fillStyle="#20ffd0";c.beginPath();c.arc(bmX(TW.x),bmZ(TW.z),6,0,6.283);c.fill();
  c.font="bold "+Math.round(11*dpr)+"px monospace";c.textAlign="center";c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=3;
  for(const [t,x,z] of MAPLBL){c.strokeText(t,bmX(x),bmZ(z));c.fillText(t,bmX(x),bmZ(z));}c.lineWidth=1;
  c.save();c.translate(bmX(st.x),bmZ(st.z));c.rotate(-st.face+Math.PI);c.fillStyle="#5dff6a";c.strokeStyle="#000";c.beginPath();c.moveTo(0,10);c.lineTo(-7,-7);c.lineTo(7,-7);c.closePath();c.fill();c.stroke();c.restore();}
function toggleBigMap(){if(campaign?.active()&&!$("backpack").hidden)return;BM.on=!BM.on;document.body.classList.toggle("bmo",BM.on);bmEl.style.display=BM.on?"block":"none";if(BM.on){paused=true;if(document.pointerLockElement)document.exitPointerLock();BM.zoom=1;BM.ox=WCX;BM.oz=WCZ;}else paused=false;}
bmCv.addEventListener("wheel",e=>{e.preventDefault();const z0=BM.zoom;BM.zoom=Math.max(0.6,Math.min(8,BM.zoom*(e.deltaY<0?1.2:1/1.2)));},{passive:false});
bmCv.addEventListener("mousedown",e=>{BM.drag=true;BM.lx=e.clientX;BM.ly=e.clientY;});addEventListener("mouseup",()=>{BM.drag=false;});
addEventListener("mousemove",e=>{if(BM.on&&BM.drag){const S=bmScale()/(window.devicePixelRatio||1);BM.ox-=(e.clientX-BM.lx)/S;BM.oz-=(e.clientY-BM.ly)/S;BM.lx=e.clientX;BM.ly=e.clientY;}});
addEventListener("keydown",e=>{if(!started||e.repeat||campaign?.complete)return;if(e.code==="KeyM"){toggleBigMap();}else if(BM.on&&e.code==="KeyR"){BM.ref=!BM.ref;if(BM.ref&&!BM.img){BM.img=new Image();BM.img.src=REFIMG;}}else if(BM.on&&e.code==="KeyC"){BM.ox=st.x;BM.oz=st.z;}else if(BM.on&&e.code==="Escape"){toggleBigMap();}});
let hudT=0;
function hud(dt){const s=st,hv=Math.hypot(s.vx,s.vz);
  elSpd.textContent=hv.toFixed(1);elSt.textContent=s.sliding?"DESLIZANDO":(s.wallTouch&&!s.onGround)?"PARED":!s.onGround?"EN EL AIRE":hv>1?(s.sprinting?"SPRINT":s.exh&&hv>5?"SIN ALIENTO":"CORRIENDO"):"QUIETO";
  $("hp").style.width=clamp(s.hp/hpMax()*100,0,100)+"%";$("hpt").textContent=Math.ceil(s.hp)+" / "+hpMax();
  $("sta").style.width=clamp(s.sta,0,100)+"%";$("sta").parentNode.classList.toggle("exh",s.exh);$("en").style.width=clamp(s.en/enMax()*100,0,100)+"%";$("ent").textContent=Math.floor(s.en);
  $("lvl").textContent="LVL "+prog.lvl+" · "+(campaign?.name||(prog.prof==="vet"?"VET":"SIN PROFESIÓN"));
  campaign?.updateHud();
  $("xpi").style.width=clamp(prog.xp/need(prog.lvl)*100,0,100)+"%";
  for(let i=0;i<4;i++){const u=skUnlocked(i);skEl[i].lk.style.display=u?"none":"flex";skEl[i].lk.textContent=SK[i].prof?"PROF.":"NIV "+SK[i].lvl;skEl[i].cd.style.height=(u?clamp(s.cd[i]/SK[i].cd,0,1)*100:0)+"%";skEl[i].d.style.opacity=(u&&s.en<SK[i].cost)?0.6:1;}
  if(toastT>0){toastT-=dt;if(toastT<0.5)toastEl.style.opacity=Math.max(0,toastT*2);}
  mmT-=dt;if(mmT<=0){mmT=0.07;drawMM();}drawBigMap();}
/* ---- panel, profesión ---- */
const panel=$("panel");let paused=false,started=false;
function togglePanel(){if(campaign?.active()&&!$("backpack").hidden)return;panel.classList.toggle("on");if(panel.classList.contains("on")&&document.pointerLockElement)document.exitPointerLock();}
$("btn").addEventListener("click",togglePanel);
const slWrap=$("sliders"),inputs={};
for(const [k,label,mn,mx,sp] of SLIDERS){const row=document.createElement("div");row.className="row";const lb=document.createElement("label");const sn=document.createElement("span");sn.textContent=label;const sv=document.createElement("span");lb.append(sn,sv);
  const inp=document.createElement("input");inp.type="range";inp.min=mn;inp.max=mx;inp.step=sp;inp.value=P[k];sv.textContent=P[k];
  inp.addEventListener("input",()=>{P[k]=parseFloat(inp.value);sv.textContent=P[k];saveP();});inp.addEventListener("pointerup",()=>inp.blur());row.append(lb,inp);slWrap.append(row);inputs[k]=[inp,sv];}
$("res").addEventListener("change",e=>{const [w,h]=e.target.value.split("x").map(Number);setRes(w,h);e.target.blur();});
$("reset").addEventListener("click",()=>{for(const k in P_DEF){P[k]=P_DEF[k];inputs[k][0].value=P[k];inputs[k][1].textContent=P[k];}saveP();});
$("copy").addEventListener("click",()=>{const txt=JSON.stringify(P);const ta=$("json");ta.value=txt;ta.style.display="block";try{navigator.clipboard.writeText(txt).then(()=>{},()=>{ta.select();});}catch(e){ta.select();}});
$("lvlup").addEventListener("click",()=>{addXP(need(prog.lvl)-prog.xp);$("lvlup").blur();});
$("wipe").addEventListener("click",()=>{prog.lvl=1;prog.xp=0;prog.prof=null;prog.kills=0;st.hp=hpMax();st.en=enMax();saveProg();toast("PROGRESO BORRADO","#ff8a1f");});
function openProf(){paused=true;$("prof").style.display="flex";if(document.pointerLockElement)document.exitPointerLock();}
$("prof").querySelector(".card.ok").addEventListener("click",()=>{prog.prof="vet";saveProg();$("prof").style.display="none";paused=false;toast("ERES VETERINARIO · VÍNCULO (4)","#ffe14a");tone(300,900,0.4,"triangle",0.06);});
function lockPtr(){try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(e){}}
function applyCampaignOutfit(id, role){
  const box=new THREE.BoxGeometry(1,1,1);
  const suit=new THREE.MeshLambertMaterial({color:role.suit});
  const dark=new THREE.MeshLambertMaterial({color:0x222736});
  const accent=new THREE.MeshLambertMaterial({color:role.color,emissive:role.color,emissiveIntensity:.42});
  function piece(parent,material,x,y,z,w,h,d){
    const mesh=new THREE.Mesh(box,material);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);
    return mesh;
  }
  chest.children[1].visible=false;
  hairG.visible=false;
  pglow.color.setHex(role.color);
  const portrait=$("portrait").getContext("2d");
  const cssColor=value=>"#"+value.toString(16).padStart(6,"0");
  portrait.fillStyle="#131b2a";portrait.fillRect(0,0,64,64);
  portrait.fillStyle=cssColor(role.suit);portrait.fillRect(9,39,46,20);
  portrait.fillStyle="#bc8e77";portrait.fillRect(21,17,22,25);
  portrait.fillStyle="#1d2737";portrait.fillRect(19,25,26,9);
  portrait.fillStyle=cssColor(role.color);portrait.fillRect(22,28,8,3);portrait.fillRect(34,28,8,3);
  portrait.fillRect(18,14,id==="engineer"?32:28,id==="singer"?10:6);
  portrait.fillRect(13,44,7,11);portrait.fillRect(44,44,7,11);
  const packWidth=id==="engineer"?.37:id==="athlete"?.21:.29;
  piece(chest,dark,0,.16,.28,packWidth,.34,.20);
  piece(chest,suit,0,.17,.385,packWidth*.95,.28,.04);
  piece(chest,accent,0,.17,.412,packWidth*.75,.035,.025);
  piece(chest,suit,0,.16,-.13,.36,.29,.11);
  for(const side of [-1,1]){
    piece(chest,dark,side*.128,.18,-.197,.035,.32,.028);
    const arm=side<0?armL:armR;
    piece(arm.sh,suit,0,-.09,0,id==="fighter"?.225:.175,.18,.18);
    piece(arm.el,accent,0,-.175,0,id==="fighter"?.16:.116,.055,.132);
  }
  if(id==="medic"){
    piece(chest,accent,0,.21,-.20,.14,.034,.028);
    piece(chest,accent,0,.21,-.20,.034,.137,.028);
    piece(head,suit,0,.352,.005,.285,.074,.28);
  }else if(id==="singer"){
    piece(head,suit,0,.36,0,.29,.125,.295);
    for(const x of [-.16,.16])piece(head,accent,x,.16,0,.05,.125,.13);
    piece(head,dark,.13,.095,-.154,.12,.025,.026);
  }else if(id==="secretary"){
    piece(head,accent,0,.20,-.173,.267,.064,.036);
    piece(head,dark,0,.23,.166,.18,.16,.125);
    piece(chest,suit,0,-.033,-.012,.37,.18,.28);
  }else if(id==="fighter"){
    piece(head,accent,0,.26,-.153,.281,.05,.05);
    for(const arm of [armL,armR])piece(arm.wr,suit,0,-.072,0,.16,.155,.156);
  }else if(id==="athlete"){
    piece(head,suit,0,.34,0,.30,.095,.286);
    piece(head,accent,0,.30,-.185,.245,.033,.14);
    for(const leg of [legL,legR])piece(leg.an,accent,0,-.045,-.055,.108,.055,.21);
  }else{
    piece(head,accent,0,.345,.003,.36,.11,.33);
    piece(head,dark,0,.288,-.003,.383,.035,.36);
    piece(head,accent,0,.325,-.187,.095,.064,.065);
    piece(chest,dark,.139,.34,.32,.031,.29,.036);
  }
}

function startGame(character){
  initAudio();
  if(TOUCHDEV){goFull();document.body.classList.add("playing");}
  $("start").style.display="none";started=true;lockPtr();
  if(character){
    Object.assign(prog,{lvl:1,xp:0,prof:null,kills:0});
    st.hp=hpMax();st.en=enMax();
    $("campaignHud").hidden=false;
    $("tbF").textContent="DISPARAR";
    $("help").querySelector(".attack-name").textContent="disparar";
    $("help").querySelector(".pad-attack-name").textContent="disparo";
    skEl[0].d.querySelector(".n").textContent="DISPARO";
    $("backpackOpen").hidden=false;
    $("campaignControls").hidden=false;
    applyCampaignOutfit(character,campaign.characters[character]);
    campaign.start(character);
  }else if(prog.lvl>=8&&!prog.prof)openProf();
}
$("start").addEventListener("click",e=>{
  const button=e.target.closest("button");
  if(button?.dataset.character)startGame(button.dataset.character);
  else if(button?.classList.contains("go"))startGame();
});
canvas.addEventListener("click",()=>{initAudio();if(started&&!paused&&!panel.classList.contains("on")&&!locked())lockPtr();});

/* ================= Controles táctiles ================= */
function goFull(){try{const d=document.documentElement,r=d.requestFullscreen?d.requestFullscreen({navigationUI:"hide"}):d.webkitRequestFullscreen?d.webkitRequestFullscreen():null;
  const lk=()=>{try{const p=screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape");if(p&&p.catch)p.catch(()=>{});}catch(e){}};if(r&&r.then)r.then(lk,()=>{});else lk();}catch(e){}}
function fitTouch(){if(!TOUCHDEV)return;const w=stage.clientWidth,h=stage.clientHeight;if(w<10||h<10)return;const H0=400,W0=Math.round(H0*w/h/2)*2;if(W0!==RW||H0!==RH)setRes(W0,H0);}
if(TOUCHDEV){document.body.classList.add("touch");$("start").querySelector(".go").textContent="TOCA PARA JUGAR";
  $("help").style.display="none";fitTouch();addEventListener("resize",()=>setTimeout(fitTouch,120));addEventListener("orientationchange",()=>setTimeout(fitTouch,300));
  document.addEventListener("gesturestart",e=>e.preventDefault());document.addEventListener("dblclick",e=>e.preventDefault());
  const look=$("tlook"),joy=$("tjoy"),knob=$("tknob");let jId=null,jx=0,jy=0;const lk={};
  const emPx=()=>parseFloat(getComputedStyle(stage).fontSize)||7;
  look.addEventListener("pointerdown",e=>{e.preventDefault();initAudio();const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    if(x<r.width*0.42&&jId===null){jId=e.pointerId;jx=x;jy=y;joy.style.left=x+"px";joy.style.top=y+"px";joy.classList.add("on");knob.style.transform="";}
    else lk[e.pointerId]={x:e.clientX,y:e.clientY};try{look.setPointerCapture(e.pointerId);}catch(_){}});
  look.addEventListener("pointermove",e=>{e.preventDefault();if(e.pointerId===jId){const r=stage.getBoundingClientRect(),R0=emPx()*6.5;let dx=e.clientX-r.left-jx,dy=e.clientY-r.top-jy;const l=Math.hypot(dx,dy);if(l>R0){dx*=R0/l;dy*=R0/l;}
      knob.style.transform="translate("+dx+"px,"+dy+"px)";const m=Math.min(1,l/R0),mm=Math.max(0,(m-0.12)/0.88);TCH.mx=l>0?dx/l*mm:0;TCH.mz=l>0?-dy/l*mm:0;return;}
    const p=lk[e.pointerId];if(!p)return;const W=stage.clientWidth||800,ks=5.2/W*(P.sens||1);cam.yaw-=(e.clientX-p.x)*ks;cam.pitch=clamp(cam.pitch+(e.clientY-p.y)*ks*0.8,PMIN(),PMAX());p.x=e.clientX;p.y=e.clientY;});
  const endP=e=>{if(e.pointerId===jId){jId=null;TCH.mx=TCH.mz=0;knob.style.transform="";joy.classList.remove("on");joy.style.left="";joy.style.top="";}delete lk[e.pointerId];};
  look.addEventListener("pointerup",endP);look.addEventListener("pointercancel",endP);look.addEventListener("lostpointercapture",endP);
  const hold=(id,on,off)=>{const el=$(id);el.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();initAudio();try{el.setPointerCapture(e.pointerId);}catch(_){}el.classList.add("on");on();});
    const up=e=>{el.classList.remove("on");if(off)off();};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("lostpointercapture",up);};
  hold("tbJ",()=>{TCH.jump=true;TCH.jumpP=true;},()=>{TCH.jump=false;});
  hold("tbS",()=>{TCH.slide=true;TCH.slideP=true;},()=>{TCH.slide=false;});
  hold("tbF",()=>{TCH.fire=true;},()=>{TCH.fire=false;});
  hold("tbU",()=>{if(useCur)useCur.fn();});
  $("tbR").addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();TCH.sprint=!TCH.sprint;$("tbR").classList.toggle("on",TCH.sprint);});
  $("tbR").addEventListener("pointerup",e=>{$("tbR").classList.toggle("on",TCH.sprint);});
  $("tbV").addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();setFP(!FP);});
  $("tbM").addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();toggleBigMap();});
  skEl.forEach((S,i)=>{const el=S.d;el.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();initAudio();if(i===0)TCH.fire=true;else TCH["s"+(i+1)]=true;try{el.setPointerCapture(e.pointerId);}catch(_){}});
    const up=()=>{if(i===0)TCH.fire=false;};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);});
  hintEl.style.pointerEvents="none";
  // mapa grande: arrastrar con el dedo y pellizcar para zoom
  const bt={};bmCv.style.touchAction="none";
  bmCv.addEventListener("pointerdown",e=>{bt[e.pointerId]={x:e.clientX,y:e.clientY};try{bmCv.setPointerCapture(e.pointerId);}catch(_){}});
  bmCv.addEventListener("pointermove",e=>{const p=bt[e.pointerId];if(!p)return;const ids=Object.keys(bt);
    if(ids.length===1){const S=bmScale()/(window.devicePixelRatio||1);BM.ox-=(e.clientX-p.x)/S;BM.oz-=(e.clientY-p.y)/S;}
    else{const o=bt[ids.find(k=>k!=String(e.pointerId))];const d0=Math.hypot(p.x-o.x,p.y-o.y),d1=Math.hypot(e.clientX-o.x,e.clientY-o.y);if(d0>20)BM.zoom=Math.max(0.6,Math.min(8,BM.zoom*d1/d0));}
    p.x=e.clientX;p.y=e.clientY;});
  const bEnd=e=>{delete bt[e.pointerId];};bmCv.addEventListener("pointerup",bEnd);bmCv.addEventListener("pointercancel",bEnd);
  $("bmh").textContent="MAPA · cerrar  |  arrastrar · mover  |  pellizcar · zoom";}
/* ================= Bucle ================= */
let last=performance.now(),acc=0;const FIX=1/60;const PS={x:0,y:0,z:0},IP={x:0,y:0,z:0};
const backpackView={
  panel:$("backpack"),title:$("backpackTitle"),items:$("backpackItems"),
  workshop:$("backpackWorkshop"),recipes:$("backpackRecipes")
};
backpack=createMetroBackpack(st,hpMax,enMax,toast,backpackView);
function openBackpack(atBench=false){
  if(!campaign?.active()||paused||campaign.complete)return;
  paused=true;
  mouseL=false;
  for(const key in keys)keys[key]=false;
  for(const key in pressedK)delete pressedK[key];
  if(locked())document.exitPointerLock();
  backpack.open(atBench);
  $("backpackClose").focus();
}
function closeBackpack(){
  if(backpackView.panel.hidden)return;
  backpack.close();
  paused=false;
  if(!TOUCHDEV)lockPtr();
}
$("backpackOpen").addEventListener("click",()=>openBackpack());
$("backpackClose").addEventListener("click",closeBackpack);
addEventListener("keydown",e=>{
  if(e.repeat||!campaign?.active()||campaign.complete)return;
  if(e.code==="KeyI"||e.code==="Escape"&&!backpackView.panel.hidden){
    e.preventDefault();
    if(backpackView.panel.hidden)openBackpack();else closeBackpack();
  }else if(e.code==="KeyH"&&!paused){
    backpack.use("medkit");
  }
});
campaign=createMetroCampaign({
  THREE,scene,st,enemies,moveEnemy,hurt,removeEnemy,hpMax,toast,respawnAt,
  enterArena(group){
    const retained=new Set([group,ambL,hemiL,player,dog,rain,camera,nova,
      pMesh,...shots.map(s=>s.m),...ebolts.map(b=>b.m)]);
    for(const model of scene.children.slice())if(!retained.has(model))scene.remove(model);
    scene.fog.color.setHex(FOG);scene.fog.density=.012;
    scene.background.setHex(FOG);
    $("bmh").textContent="M · cerrar mapa";
  },
  clearCombat(resetUse=true){
    for(const shot of [...shots,...ebolts]){shot.a=false;shot.m.visible=false;}
    charge=null;novaT=0;nova.visible=false;
    if(resetUse)useCur=null;
  },
  finish(deaths){
    paused=true;
    if(document.pointerLockElement)document.exitPointerLock();
    $("campaignResult").textContent="Llegaste a Vicente Valdés · "+deaths+" reapariciones";
    $("campaignEnd").hidden=false;
  },
  heading:$("campaignStation"),status:$("campaignStatus"),objective:$("campaignObjective"),
  mm:mmc,map:bmx,backpack,openBackpack
});
$("campaignReplay").addEventListener("click",()=>location.reload());
window.__cv={campaign,backpack,DUS,ALODM,updArq,dog,st,prog,enemies,P,addXP,trySkill,boxes,cam,spawnEnemy,scene,camera,legL,legR,FL,player,CJ,TJ,renderer,CAMPS,INTR,USE,ANX,FIRES,BEAMS,MR};
function frame(now){
  requestAnimationFrame(frame);
  let dt=(now-last)/1000;last=now;if(dt>0.1)dt=0.1;
  const inp=readInput();
  if(started&&!paused){
    acc+=dt;let first=true,n=0;
    while(acc>=FIX&&n<6){PS.x=st.x;PS.y=st.y;PS.z=st.z;const i2=first?inp:Object.assign({},inp,{jumpPressed:false,slidePressed:false,reset:false});physics(FIX,i2);first=false;acc-=FIX;n++;}
    if(n===6)acc=0;
    if(!panel.classList.contains("on")){if(inp.s1)trySkill(0);if(inp.s2)trySkill(1);if(inp.s3)trySkill(2);if(inp.s4)trySkill(3);}
    updCombat(dt);campaign.update(dt);
  }
  {const al=started&&!paused?clamp(acc/FIX,0,1):1,jx=st.x-PS.x,jy=st.y-PS.y,jz=st.z-PS.z;
   if(jx*jx+jy*jy+jz*jz>9||PS.x===0&&PS.z===0){IP.x=st.x;IP.y=st.y;IP.z=st.z;}else{IP.x=PS.x+jx*al;IP.y=PS.y+jy*al;IP.z=PS.z+jz*al;}}
  if(campaign.active()){gunM.visible=backpack.armed;fpGun.visible=FP&&backpack.armed;}
  animate(dt,inp);updCamera(dt,inp);updParts(dt);updAmbient(dt);updPopups(dt);hud(dt);
  if(!campaign?.arena())updArq(dt);renderPost(dt);
}
requestAnimationFrame(frame);
})();