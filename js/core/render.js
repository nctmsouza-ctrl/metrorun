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
// la tarjeta de video cortó el dibujo: sin esto quedaba todo blanco con el HUD encima y nada que hacer. Se recarga, porque lo que ya estaba en la tarjeta (sombras, luz que rebota) no vuelve solo
if(!SIN_DIBUJO)canvas.addEventListener("webglcontextlost",()=>{
  if(!enRed)paused=true;if(document.pointerLockElement)document.exitPointerLock();
  const e=$("err");e.style.display="flex";e.style.zIndex=90;e.querySelector("h2").textContent="La tarjeta de video cortó el dibujo";
  $("errmsg").textContent="Vuelve a cargar para seguir desde lo último guardado. Si se repite, cierra el navegador entero y ábrelo de nuevo.";
  const b=$("errOtra");b.hidden=false;b.onclick=()=>location.reload();b.focus();
});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
// las sombras se apagan de a poco al llegar al borde de su recuadro, en vez de cortarse en una línea
if(!SIN_DIBUJO&&THREE.ShaderChunk){const C=THREE.ShaderChunk,v="return mix( 1.0, shadow, shadowIntensity );",k="shadowmap_pars_fragment",i=C[k].indexOf(v);
  if(i<0)console.warn("render: cambió el shader de sombras");else C[k]=C[k].slice(0,i)+"vec2 bordeS=abs(shadowCoord.xy-.5)*2.;shadow=mix(shadow,1.,smoothstep(.84,1.,max(bordeS.x,bordeS.y)));"+C[k].slice(i);}
// lo que la sombra fina ya no cubre lo toma la de lejos, que viene en la segunda luz (sunF, negra: no alumbra nada; sombras.js). El cielo reflejado casi no suma luz pareja
// una luz que no toca este punto (cae por detrás o no alcanza) sumaba cero después de hacer toda la cuenta del brillo: con ocho faroles, casi siempre la mitad. La imagen es la misma
if(!SIN_DIBUJO&&THREE.ShaderChunk){const C=THREE.ShaderChunk,k="lights_physical_pars_fragment",a="vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );";
  if(!C[k].includes(a))console.warn("luz: cambió el shader "+k);C[k]=C[k].replace(a,"if ( irradiance.r + irradiance.g + irradiance.b <= 0.0 ) return;\n\t"+a);}
if(!SIN_DIBUJO&&THREE.ShaderChunk){const C=THREE.ShaderChunk,k="lights_fragment_begin",v="directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]",i=C[k].indexOf(v),fin=i<0?0:C[k].indexOf(";",i)+1;
  if(i<0)console.warn("render: cambió el shader de las luces");else C[k]=C[k].slice(0,fin)+`
#if ( UNROLLED_LOOP_INDEX == 0 ) && ( NUM_DIR_LIGHT_SHADOWS == 2 )
{vec3 cvQ=vDirectionalShadowCoord[ 0 ].xyz/vDirectionalShadowCoord[ 0 ].w;vec2 cvB=abs(cvQ.xy-.5)*2.;float cvK=smoothstep(.84,1.,max(cvB.x,cvB.y));
if(receiveShadow&&cvK>0.)directLight.color*=mix(1.,getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowIntensity, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ),cvK);
#ifdef USE_FOG
 if(cvNubes.z>0.)directLight.color*=cvNube(vNieB.xy);
#endif
}
#endif`+C[k].slice(fin);
  // el sol detrás de las nubes brilla ancho y suave: el destello en lo mojado no quema la calle
  const R="RE_Direct( directLight",j=C[k].indexOf(R,C[k].indexOf(v)),z=C[k].indexOf(";",j)+1;
  if(i<0||j<0)console.warn("render: cambió el shader de las luces");else{C[k]=C[k].slice(0,j)+"brAntes=reflectedLight.directSpecular;"+C[k].slice(j,z)+"brAntes=reflectedLight.directSpecular-brAntes;reflectedLight.directSpecular-=brAntes*(1.-1./(1.+dot(brAntes,vec3("+CONFIG.mundo.destelloSol.toFixed(2)+"))));"+C[k].slice(z);
    C[k]=C[k].replace("IncidentLight directLight;","IncidentLight directLight;\nvec3 brAntes;");}
  const e="envmap_physical_pars_fragment",a="return PI * cvLin( envMapColor.rgb * envMapIntensity );";if(!C[e].includes(a))console.warn("render: cambió el shader del reflejo");C[e]=C[e].replace(a,a.replace("PI *","PI * "+CONFIG.mundo.reflejoDifuso.toFixed(3)+" *"));}
// sombras de nubes: el sol se tapa y se destapa por manchas anchas que cruzan la ciudad. NUBES.u: corrimiento (m) en x y z, y cuánto tapan (0: nada); lo mueve ciclo-dia.js.
// El arreglo es el mismo para todos los materiales (three lo pasa sin copiar), así no hay que tocarlos uno por uno
const NUBES={u:new Float32Array(4)};
if(!SIN_DIBUJO&&THREE.ShaderChunk&&THREE.ShaderLib){const N=CONFIG.cielo.nubes;for(const k of ["lambert","phong","standard","physical","toon"])if(THREE.ShaderLib[k])THREE.ShaderLib[k].uniforms.cvNubes={value:NUBES.u};
  THREE.ShaderChunk.lights_pars_begin+=`
uniform vec4 cvNubes;
float cvNuH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float cvNuN(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(cvNuH(i),cvNuH(i+vec2(1.,0.)),f.x),mix(cvNuH(i+vec2(0.,1.)),cvNuH(i+vec2(1.,1.)),f.x),f.y);}
float cvNube(vec2 w){vec2 q=(w+cvNubes.xy)/${N.ancho.toFixed(1)}+400.;float n=cvNuN(q)*.68+cvNuN(q*2.7+9.)*.32;return 1.-cvNubes.z*(1.-smoothstep(${N.borde.map(x=>x.toFixed(2)).join()},n));}
`;}
const scene=new THREE.Scene();const FOG=CONFIG.mundo.colorNiebla;
scene.background=new THREE.Color(FOG);scene.fog=new THREE.FogExp2(FOG,CONFIG.mundo.densidadNiebla);
// la esfera de un cuerpo con huesos se saca de uno de cada 16 puntos y se agranda un poco: con todos, cada criatura nueva detenía el cuadro 20 ms
if(!SIN_DIBUJO){const v=new THREE.Vector3(),B=new THREE.Box3();THREE.SkinnedMesh.prototype.computeBoundingSphere=function(){const n=this.geometry.attributes.position.count,L=[];B.makeEmpty();
  for(let i=0;i<n;i+=n>800?16:1){this.getVertexPosition(i,v);B.expandByPoint(v);L.push(v.x,v.y,v.z);}
  const s=this.boundingSphere||(this.boundingSphere=new THREE.Sphere());B.getCenter(s.center);let r=0;for(let i=0;i<L.length;i+=3)r=Math.max(r,(L[i]-s.center.x)**2+(L[i+1]-s.center.y)**2+(L[i+2]-s.center.z)**2);s.radius=Math.sqrt(r)*1.12;};}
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
sunL.shadow.bias=-0.0005;sunL.shadow.normalBias=0.06;sunL.shadow.radius=1.8;scene.add(sunL);
// sombra de lejos: solo la ciudad quieta. Va en una luz negra para que Three la lleve a todos los materiales
const sunF=new THREE.DirectionalLight(0x000000,1);
{const L=CONFIG.mundo.sombraLejos.lado,c=sunF.shadow.camera;Object.assign(c,{left:-L,right:L,top:L,bottom:-L,near:1,far:1400});sunF.castShadow=true;sunF.shadow.mapSize.set(2048,2048);
  sunF.shadow.bias=-0.0009;sunF.shadow.normalBias=0.4;sunF.shadow.radius=1.6;scene.add(sunF,sunF.target);}
const LUZ_DIR=new THREE.Vector3(32,68,26); // desde dónde viene la luz con sombras; la mueve js/mundo/ciclo-dia.js
// el recuadro de sombras sigue al jugador, corrido 18 m hacia donde mira, y avanza de a 6 m justos en puntos del mapa de sombras: los bordes no hierven y la sombra de lo quieto se sigue guardando (sombras.js)
const SOM_A=new THREE.Vector3(),SOM_B=new THREE.Vector3(),SOM_C=new THREE.Vector3(),SOM_D=new THREE.Vector3();
function updShadow(px,pz){if(!sunL.castShadow)return;
  camera.getWorldDirection(SOM_C);const l=Math.hypot(SOM_C.x,SOM_C.z)||1;SOM_C.set(px+SOM_C.x/l*18,0,pz+SOM_C.z/l*18);
  SOM_D.copy(LUZ_DIR).normalize();SOM_A.set(SOM_D.z,0,-SOM_D.x).normalize();SOM_B.crossVectors(SOM_D,SOM_A);
  const p=(sunL.shadow.camera.right-sunL.shadow.camera.left)/sunL.shadow.mapSize.x,a=SOM_C.dot(SOM_A),b=SOM_C.dot(SOM_B);
  const n=Math.round(6/p)*p,u=Math.round(a/n)*n,v=Math.round(b/n)*n;
  SOM_C.set(0,0,0).addScaledVector(SOM_A,u).addScaledVector(SOM_B,v).addScaledVector(SOM_D,-SOM_B.y*v/SOM_D.y); // a ras de suelo: el mismo cuadro da siempre el mismo lugar
  sunL.position.copy(SOM_C).add(LUZ_DIR);sunTarget.position.copy(SOM_C);sunTarget.updateMatrixWorld();}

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


