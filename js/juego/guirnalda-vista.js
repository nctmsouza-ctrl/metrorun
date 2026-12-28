/* Metrorunners · js/juego/guirnalda-vista.js — la hilera de ampolletas que va del portón de PM-01 hasta arriba de las gradas. Cuelga entera desde el principio, apagada;
   cada mejora de la base prende un tramo más, desde el portón hacia la calle: marca por dónde se sube y muestra cuánto falta.
   No suma luces ni choca: lo que alumbra va pintado en el suelo (portonCharco). Números en CONFIG.volver.guirnalda. Solo navegador. Script clásico: va después de porton-vista.js. */
"use strict";
const GUI={g:null,P:[],vidrio:null,halos:null,suelo:[],n:-1,palo:null};
// de 0 a 1: cuántas de las mejoras que se pueden hacer en la base ya están
function guirnaldaVa(A){let va=0,de=0;for(const z in ZON_.misiones){const n=ZON_.misiones[z].length;de+=n;va+=Math.min(n,zonaNivel(A,z));}return de?va/de:0;}
// los puntos donde cuelga cada ampolleta, y el cable que los une: entre poste y poste cae como cadena
function guirnaldaTraza(){
  // el suelo de la calle no existe mientras se está en la base: por eso se espera a estar afuera
  const {nudos:N,cae,por}=CONFIG.volver.guirnalda,K=N.map(([x,z,alto,y])=>new THREE.Vector3(x,y??groundYAt(x,z,2)+alto,z)),cable=[],P=[];
  for(let i=0;i<K.length-1;i++)for(let k=0;k<=16;k++){const t=k/16,p=K[i].clone().lerp(K[i+1],t);p.y-=cae*4*t*(1-t);if(k<16||i===K.length-2)cable.push(p);}
  for(let i=0;i<K.length-1;i++)for(let k=0;k<por;k++){const t=(k+0.5)/por,p=K[i].clone().lerp(K[i+1],t);p.y-=cae*4*t*(1-t);P.push(p);}
  return {K,cable,P};
}
// una sola para todos los palos. Madera reusada: veta, nudos, agua que baja desde la punta y barro al pie
function guirnaldaPalo(){
  if(GUI.palo)return GUI.palo;
  const cv=mkCanvas(64,1024),c=cv.getContext("2d"),a=azarDe(77),q=c.createLinearGradient(0,0,0,1024);for(const [t,k] of [[0,"#4a4034"],[0.12,"#7a664c"],[0.6,"#6c5941"],[0.76,"#4b3c2b"],[0.84,"#2c231a"],[1,"#1d1712"]])q.addColorStop(t,k);c.fillStyle=q;c.fillRect(0,0,64,1024);
  for(let i=0;i<420;i++){c.fillStyle=i%3?"rgba(28,20,12,"+(0.1+a()*0.2)+")":"rgba(176,152,116,"+(0.06+a()*0.12)+")";c.fillRect(a()*64,a()*1024,0.6+a()*1.6,30+a()*190);}
  for(let i=0;i<7;i++){const x=8+a()*48,y=60+a()*760;for(let k=5;k>0;k--){c.fillStyle="rgba(30,20,12,"+(0.1+0.07*(5-k))+")";c.beginPath();c.ellipse(x,y,k*1.5,k*3.4,0,0,6.3);c.fill();}}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return GUI.palo=t;
}
function guirnaldaInstalar(){ // una vez, al salir por primera vez
  const G=CONFIG.volver.guirnalda,{K,cable,P}=guirnaldaTraza(),g=GUI.g=new THREE.Group(),M=new THREE.Matrix4(),negro=new THREE.MeshStandardMaterial({color:0x17181a,roughness:0.8}),palo=new THREE.MeshStandardMaterial({map:guirnaldaPalo(),roughness:0.95});g.name="guirnalda";GUI.P=P;
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cable),cable.length*2,0.009,5),negro));
  for(const [i,[x,z,alto,y]] of G.nudos.entries())if(y===undefined){const h=alto+0.55,m=new THREE.Mesh(new THREE.BoxGeometry(0.085,h,0.085),palo);m.position.set(x,K[i].y+0.06-h/2,z);m.rotation.set(0,2.3,0.012*(i%2?1:-1));m.castShadow=m.receiveShadow=true;g.add(m);}
  const casco=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.017,0.021,0.07,10).translate(0,-0.04,0),negro,P.length),v=GUI.vidrio=new THREE.InstancedMesh(new THREE.LatheGeometry([[0,-0.17],[0.02,-0.166],[0.036,-0.148],[0.041,-0.125],[0.034,-0.1],[0.019,-0.078],[0.017,-0.07]].map(q=>new THREE.Vector2(...q)),14),new THREE.MeshBasicMaterial({color:0xffffff}),P.length);
  P.forEach((p,i)=>{M.makeTranslation(p.x,p.y,p.z);casco.setMatrixAt(i,M);v.setMatrixAt(i,M);});casco.castShadow=true;g.add(casco,v);
  const b=new THREE.BufferGeometry().setFromPoints(P.map(p=>new THREE.Vector3(p.x,p.y-0.125,p.z)));
  GUI.halos=new THREE.Points(b,new THREE.PointsMaterial({map:glowTex,color:0xffa648,size:G.halo,sizeAttenuation:true,transparent:true,opacity:0.75,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));g.add(GUI.halos);
  GUI.suelo=G.suelo.map(([x,z,r,k,i])=>{const m=portonCharco(x,groundYAt(x,z,1)+0.2,z,r,k);m.userData.i=i*P.length;g.add(m);return m;});
  juntarGrupo(g,GUI.suelo,true);scene.add(g);
}
function guirnaldaPrende(n){ // n ampolletas, desde el portón
  GUI.n=n;const si=new THREE.Color(0xffc070).multiplyScalar(3.2),no=new THREE.Color(0x2b2a26);GUI.P.forEach((_,i)=>GUI.vidrio.setColorAt(i,i<n?si:no));GUI.vidrio.instanceColor.needsUpdate=true;
  GUI.halos.geometry.setDrawRange(0,n);GUI.halos.visible=n>0;for(const m of GUI.suelo)m.visible=n>m.userData.i;
}
function updGuirnalda(){
  const [x,z]=CONFIG.volver.guirnalda.nudos[2],d=Math.hypot(x-st.x,z-st.z),ver=ciclo.on&&CIERRE.on&&!st.pm&&!red.duelo&&d<110;if(ver&&!GUI.g&&ciclo.fuera&&groundYAt(x,z,2)<-1)guirnaldaInstalar();const g=GUI.g;if(!g)return;
  const n=Math.round(guirnaldaVa(ciclo.alijo)*GUI.P.length);if(n!==GUI.n&&(GUI.n<0||!g.visible||!ciclo.fuera))guirnaldaPrende(n);g.visible=ver; // cambia mientras no se ve
}
