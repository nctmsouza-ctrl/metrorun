/* Cyber-Vet · js/core/render.js — renderer, escena, cámara, niebla y luces ambientales.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Render pixelado ================= */
const canvas=$("c");let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:"high-performance"});}
catch(e){$("err").style.display="flex";$("errmsg").textContent="Tu navegador no pudo abrir gráficos 3D (WebGL).";throw new Error("WebGL no disponible");}
renderer.setPixelRatio(1);
const scene=new THREE.Scene();const FOG=CONFIG.mundo.colorNiebla;
scene.background=new THREE.Color(FOG);scene.fog=new THREE.FogExp2(FOG,CONFIG.mundo.densidadNiebla);
const camera=new THREE.PerspectiveCamera(CONFIG.mundo.campoVision,16/9,0.1,CONFIG.mundo.distanciaMaxCamara);
let RW=1280,RH=720;
function setRes(w,h){RW=w;RH=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(typeof resizePost==="function")resizePost();}


const ambL=new THREE.AmbientLight(0x54708a,0.95),hemiL=new THREE.HemisphereLight(0x6a8aa8,0x10141c,0.5);scene.add(ambL);scene.add(hemiL);

