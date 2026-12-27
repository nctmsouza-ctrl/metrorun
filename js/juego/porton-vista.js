/* Metrorunners · js/juego/porton-vista.js — el portón de PM-01 visto por el que sale y por el que vuelve. Por dentro, arriba de la escalera, el mismo cartón del dato
   (recibe-vista.js) con una flecha a tiza que apunta de verdad hacia allá; por fuera, la placa en el paño fijo, al lado de la hoja que corre (js/mundo/cierre-pm01.js); y faroles bajando la escalera.
   Números, en CONFIG.volver.porton. No suma luces a la escena. Solo navegador. Script clásico: va después de recibe-vista.js. */
"use strict";
const PTN={g:null,hoja:null,flecha:null,clave:""};
const PTN_=()=>CONFIG.volver.porton;
// resplandor pintado sobre una superficie
function portonLava(w,h,k){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:glowTex,color:0xff9a3c,transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4}));m.material.color.multiplyScalar(k);return m;}
// un farol colgado de un clavo: el grupo mira hacia afuera del muro (z local)
function portonFarol([x,y,z],giro,piso){
  const g=new THREE.Group(),f=rubenFarol(),clavo=new THREE.Mesh(new THREE.CylinderGeometry(0.005,0.005,0.13,8),new THREE.MeshStandardMaterial({color:0x5b5a55,roughness:0.5,metalness:0.8})),l=portonLava(2.8,2.6,2.6),m=f.userData.mancha;
  f.traverse(o=>{o.castShadow=false;});f.position.z=0.105;clavo.rotation.x=Math.PI/2;clavo.position.set(0,0.312,0.06);l.position.set(0,-0.1,0.012);
  if(piso===undefined)m.visible=false;else{m.scale.setScalar(0.5);m.position.set(0,(piso-y)/f.scale.y+0.012,0.5);}
  g.add(f,clavo,l);g.position.set(x,y,z);g.rotation.y=giro;return g;
}
// lata pintada con plantilla, saltada en los bordes y con óxido bajo los pernos
function portonPlaca(){
  const cv=mkCanvas(768,320),c=cv.getContext("2d"),azar=azarDe(611),tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const pinta=()=>{const a=azarDe(612);c.globalCompositeOperation="source-over";c.fillStyle="#2f3d3a";c.fillRect(0,0,768,320);
    c.textAlign="center";c.textBaseline="middle";c.fillStyle="#d9d2bd";c.font="700 262px 'Barlow Condensed',sans-serif";c.fillText("PM-01",384,170,680);
    c.fillStyle="#2f3d3a";for(const x of [156,300,434,560])c.fillRect(x,40,7,250); // los puentes de la plantilla
    for(let i=0;i<900;i++){c.fillStyle=i%3?"rgba(38,46,42,"+(0.25+a()*0.5)+")":"rgba(112,66,36,"+(0.15+a()*0.35)+")";c.fillRect(a()*768,a()*320,1+a()*7,1+a()*3);}
    for(let i=0;i<120;i++){const q=a()*2176,s=3+a()*13,[x,y]=q<768?[q,0]:q<1088?[768,q-768]:q<1856?[q-1088,320]:[0,q-1856];c.fillStyle="rgba(104,58,30,"+(0.4+a()*0.5)+")";c.beginPath();c.ellipse(x,y,s*1.4,s,a()*3,0,6.3);c.fill();}
    for(const x of [34,734])for(const y of [34,286]){const d=c.createLinearGradient(0,y,0,y+90);d.addColorStop(0,"rgba(110,58,26,.75)");d.addColorStop(1,"rgba(110,58,26,0)");c.fillStyle=d;c.fillRect(x-6,y,12,90);}
    tex.needsUpdate=true;};
  pinta();document.fonts?.load("700 262px 'Barlow Condensed'").then(pinta,()=>{});
  const g=new THREE.Group(),canto=new THREE.MeshStandardMaterial({color:0x3a4441,roughness:0.7,metalness:0.4}),m=new THREE.Mesh(new THREE.BoxGeometry(0.76,0.317,0.008),Array.from({length:6},(_,i)=>i===4?new THREE.MeshStandardMaterial({map:tex,roughness:0.72,metalness:0.2}):canto));
  const perno=new THREE.CylinderGeometry(0.013,0.013,0.012,6).rotateX(Math.PI/2);for(const x of [-0.348,0.348])for(const y of [-0.125,0.125]){const p=new THREE.Mesh(perno,canto);p.position.set(x,y,0.008);g.add(p);}
  m.castShadow=m.receiveShadow=true;g.rotation.z=(azar()-0.5)*0.03;g.add(m);g.name="placa_porton";return g;
}
// cuánto gira la flecha en el muro, en radianes y hacia la derecha: arriba es de frente al que sale (+z); a su derecha queda -x
const portonRumbo=(dx,dz)=>Math.atan2(-dx,dz);
function portonFlecha(){
  const cv=mkCanvas(384,384),c=cv.getContext("2d"),azar=azarDe(88);c.lineCap="round";
  rachaTiza(c,[192,330],[192,70],azar);rachaTiza(c,[192,62],[104,160],azar);rachaTiza(c,[192,62],[280,160],azar);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  return new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:tex,emissive:0xffe2b8,emissiveMap:tex,emissiveIntensity:0.35,transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6}));
}
function portonInstalar(){ // una vez, al crear las escenas
  if(!CIERRE.on||!HOJ.tex)return;const P=PTN_(),g=PTN.g=new THREE.Group();g.name="porton_vista";
  for(const [sitio,giro,piso] of P.faroles)g.add(portonFarol(sitio,giro,piso));
  const {sitio:[x,y,z],ancho:w,flecha}=P.carton,h=w*0.7,canto=new THREE.MeshStandardMaterial({color:0x92754c,roughness:0.95}),k=PTN.hoja=new THREE.Group();
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.006),Array.from({length:6},(_,i)=>i===4?new THREE.MeshStandardMaterial({map:HOJ.tex,roughness:0.95,emissive:0xffc27a,emissiveMap:HOJ.tex,emissiveIntensity:0.12}):canto));
  m.rotation.z=-0.02;m.receiveShadow=true;const f=PTN.flecha=portonFlecha();f.scale.setScalar(flecha);f.position.set(0,-h/2-flecha*0.56,0.002);
  k.add(m,f);k.position.set(x,y,z);k.rotation.y=Math.PI;k.visible=false;g.add(k);
  // la lámpara del dintel, con su halo y lo que alumbra en el piso
  const L=P.lampara,halo=glow(0xffc98a,L.halo,L.halo,0.5),piso=portonLava(L.piso,L.piso,1.3);halo.position.set(...L.sitio);piso.rotation.x=-Math.PI/2;piso.position.set(L.sitio[0],L.suelo,L.sitio[2]+0.9);g.add(halo,piso);
  const pl=portonPlaca(),[px,py,pz]=P.placa;pl.position.set(px,py,pz);g.add(pl);scene.add(g);
}
function updPorton(){
  const g=PTN.g;if(!g)return;const L=PTN_().lampara.sitio;g.visible=!st.pm&&!red.duelo&&Math.hypot(L[0]-st.x,L[2]-st.z)<60;if(!g.visible)return;
  const b=perdidaHay(),i=datoHay(),q=b||CAJAS[i];PTN.hoja.visible=!!q&&!!HOJ.g?.visible;if(!q)return;
  const k=q.x+","+q.z;if(k===PTN.clave)return;PTN.clave=k;const [x,,z]=PTN_().carton.sitio;PTN.flecha.rotation.z=-portonRumbo(q.x-x,q.z-z);
}
