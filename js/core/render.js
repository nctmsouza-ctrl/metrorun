/* Metrorunners · js/core/render.js — renderer, escena, cámara, niebla y luces ambientales.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Render pixelado ================= */
const canvas=$("c");let renderer;
try{renderer=SIN_DIBUJO?window.CV_RENDERER:new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:"high-performance"});}
catch(e){
  $("err").style.display="flex";
  $("errmsg").textContent="Tu navegador no pudo abrir gráficos 3D (WebGL).";
  throw new Error("WebGL no disponible");
}
renderer.setPixelRatio(1);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();const FOG=CONFIG.mundo.colorNiebla;
scene.background=new THREE.Color(FOG);scene.fog=new THREE.FogExp2(FOG,CONFIG.mundo.densidadNiebla);
// brillos, letreros y mallas sueltas que están ocultos no recalculan su lugar en cada cuadro (son cientos); al mostrarse se calculan ese mismo cuadro
scene.updateMatrixWorld=function(force){for(const o of this.children)if(o.visible||force||o.children.length||!(o.isSprite||o.isMesh))o.updateMatrixWorld(force);};
const camera=new THREE.PerspectiveCamera(CONFIG.mundo.campoVision,16/9,0.1,CONFIG.mundo.distanciaMaxCamara);
let RW=1280,RH=720,RES=(function(){try{return localStorage.getItem("cv_res")||"";}catch(e){return "";}})()||String(CONFIG.mundo.resolucion||"nativa");
// tamaño de la imagen: sigue la forma de la ventana y, en "nativa", los puntos reales del monitor (antes: siempre 1280×720 estirado)
function ajustarRes(){
  const p=window.devicePixelRatio||1,w=(canvas.clientWidth||1280)*p,h=(canvas.clientHeight||720)*p;
  const k=RES==="nativa"?Math.min(1,Math.sqrt(CONFIG.mundo.resolucionMax/(w*h))):(+RES||720)/h;
  const nw=Math.max(2,Math.round(w*k)),nh=Math.max(2,Math.round(h*k));
  if(nw!==RW||nh!==RH)setRes(nw,nh);
}
function elegirRes(v){RES=v;try{localStorage.setItem("cv_res",v);}catch(e){}ajustarRes();}
function setRes(w,h){
  RW=w;
  RH=h;
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.updateProjectionMatrix();
  if(typeof resizePost==="function")resizePost();
}


const ambL=new THREE.AmbientLight(0x54708a,0.95),hemiL=new THREE.HemisphereLight(0x6a8aa8,
0x10141c,0.5);
scene.add(ambL);
scene.add(hemiL);
const sunL=new THREE.DirectionalLight(0xaec8ff,0.72),sunTarget=new THREE.Object3D();
scene.add(sunTarget);sunL.target=sunTarget;sunL.castShadow=true;
sunL.shadow.mapSize.set(1024,1024);sunL.shadow.camera.left=-58;sunL.shadow.camera.right=58;
sunL.shadow.camera.top=58;sunL.shadow.camera.bottom=-58;sunL.shadow.camera.near=1;sunL.shadow.camera.far=180;
sunL.shadow.bias=-0.0005;sunL.shadow.normalBias=0.025;scene.add(sunL);
const LUZ_DIR=new THREE.Vector3(32,68,26); // desde dónde viene la luz con sombras; la mueve js/mundo/ciclo-dia.js
function updShadow(px,pz){if(!sunL.castShadow)return;const sx=Math.round(px/2)*2,sz=Math.round(pz/2)*2;
  sunL.position.set(sx+LUZ_DIR.x,LUZ_DIR.y,sz+LUZ_DIR.z);sunTarget.position.set(sx,0,sz);sunTarget.updateMatrixWorld();}

/* ---- mapa de entorno PBR procedural (reflejos de cielo nocturno, faroles y neón sin pases extra) ---- */
let ENV_CITY=null,ENV_METRO=null;
(function(){
  if(!THREE.PMREMGenerator||SIN_DIBUJO)return;
  try{
    const pmrem=new THREE.PMREMGenerator(renderer);
    if(pmrem.compileEquirectangularShader)pmrem.compileEquirectangularShader();
    const mkEnv=(fn)=>{
      const c=document.createElement("canvas");c.width=256;c.height=128;
      const x=c.getContext("2d");fn(x,256,128);
      const t=new THREE.CanvasTexture(c);
      t.mapping=THREE.EquirectangularReflectionMapping;
      const rt=pmrem.fromEquirectangular(t);
      t.dispose();return rt.texture;
    };
    ENV_CITY=mkEnv((x,w,h)=>{
      const g=x.createLinearGradient(0,0,0,h);
      g.addColorStop(0,"#0f1620");g.addColorStop(0.38,"#1a2430");g.addColorStop(0.5,"#2a3038");
      g.addColorStop(0.56,"#14181e");g.addColorStop(1,"#080a0e");
      x.fillStyle=g;x.fillRect(0,0,w,h);
      // reflejos contenidos de sodio urbano, humo lejano y claridad lunar (sin neón cian/magenta)
      const spots=[[38,60,34,"rgba(218,160,92,.36)"],[104,58,28,"rgba(128,150,170,.24)"],
        [156,61,36,"rgba(205,148,84,.34)"],[210,59,28,"rgba(150,115,82,.22)"],
        [185,26,24,"rgba(182,198,216,.44)"]];
      for(const [cx,cy,r,col] of spots){
        const rg=x.createRadialGradient(cx,cy,0,cx,cy,r);
        rg.addColorStop(0,col);rg.addColorStop(1,"rgba(0,0,0,0)");
        x.fillStyle=rg;x.fillRect(cx-r,cy-r,r*2,r*2);
      }
    });
    ENV_METRO=mkEnv((x,w,h)=>{
      const g=x.createLinearGradient(0,0,0,h);
      g.addColorStop(0,"#2a363e");g.addColorStop(0.35,"#22303a");g.addColorStop(0.52,"#18222a");g.addColorStop(1,"#0a1016");
      x.fillStyle=g;x.fillRect(0,0,w,h);
      for(let i=16;i<w;i+=48){
        const rg=x.createRadialGradient(i,34,0,i,34,26);
        rg.addColorStop(0,"rgba(255,216,154,.65)");rg.addColorStop(1,"rgba(0,0,0,0)");
        x.fillStyle=rg;x.fillRect(i-26,8,52,52);
      }
      const rg2=x.createRadialGradient(128,60,0,128,60,40);
      rg2.addColorStop(0,"rgba(115,230,235,.42)");rg2.addColorStop(1,"rgba(0,0,0,0)");
      x.fillStyle=rg2;x.fillRect(88,20,80,80);
    });
    pmrem.dispose();
    scene.environment=ENV_CITY;
  }catch(e){}
})();


