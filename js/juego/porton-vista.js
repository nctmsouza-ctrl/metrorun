/* Metrorunners · js/juego/porton-vista.js — el portón de PM-01 visto por el que sale y por el que vuelve. Por dentro, arriba de la escalera, el mismo cartón del dato
   (recibe-vista.js) con una flecha a tiza que apunta de verdad hacia allá; por fuera, la placa en el paño fijo, al lado de la hoja que corre (js/mundo/cierre-pm01.js); y faroles bajando la escalera.
   Junto a la placa, el puesto de guardia: silla con manta, radio y un tazón que humea.
   Números, en CONFIG.volver.porton. No suma luces a la escena. Solo navegador. Script clásico: va después de recibe-vista.js. */
"use strict";
const PTN={g:null,hoja:null,flecha:null,clave:"",vapor:[]};
const PTN_=()=>CONFIG.volver.porton;
// resplandor pintado sobre una superficie
function portonLava(w,h,k){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:glowTex,color:0xff9a3c,transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4}));m.material.color.multiplyScalar(k);return m;}
// lo que alumbra en el suelo, sea pasto, peldaños o tarimas: una malla que se acuesta sobre el terreno
function portonCharco(x,y,z,r,k){
  const m=portonLava(r*2,r*2,k),g=m.geometry=new THREE.PlaneGeometry(r*2,r*2,22,22).rotateX(-Math.PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,groundYAt(x+p.getX(i),z+p.getZ(i),y)-y+0.03);
  m.position.set(x,y,z);return m;
}
// un farol colgado de un clavo: el grupo mira hacia afuera del muro (z local)
function portonFarol([x,y,z],giro,piso,poste){ // poste: no hay muro, el clavo va en un palo enterrado
  const g=new THREE.Group(),f=rubenFarol(),clavo=new THREE.Mesh(new THREE.CylinderGeometry(0.005,0.005,0.13,8),new THREE.MeshStandardMaterial({color:0x5b5a55,roughness:0.5,metalness:0.8})),l=portonLava(2.8,2.6,2.6),m=f.userData.mancha;
  f.traverse(o=>{o.castShadow=false;});f.position.z=0.105;clavo.rotation.x=Math.PI/2;clavo.position.set(0,0.312,0.06);l.position.set(0,-0.1,0.012);
  if(piso===undefined)m.visible=false;else{m.scale.setScalar(0.5);m.position.set(0,(piso-y)/f.scale.y+0.012,0.5);}
  if(poste){const p=new THREE.Mesh(new THREE.BoxGeometry(0.075,poste,0.075),new THREE.MeshStandardMaterial({color:CIE.MAD,roughness:0.95}));p.position.set(0,0.42-poste/2,-0.038);p.rotation.z=0.03;p.castShadow=p.receiveShadow=true;g.add(p);l.visible=false;m.visible=false;}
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
// una manta tejida, doblada sobre el respaldo y el asiento: cae por atrás y cuelga del borde
function portonManta(){
  const cv=mkCanvas(256,512),c=cv.getContext("2d"),azar=azarDe(415),F=["#5a2f28","#3d4a46","#8a7448","#2c2a28","#6b5a48"];let y=0,i=0;
  while(y<512){const h=[46,10,18,10,46,24][i%6];c.fillStyle=F[[0,2,3,2,1,4][i%6]];c.fillRect(0,y,256,h);y+=h;i++;}
  for(let k=0;k<5200;k++){c.fillStyle=k%2?"rgba(0,0,0,.13)":"rgba(255,240,210,.09)";c.fillRect(azar()*256,azar()*512,1+azar()*2,2+azar()*5);} // el tejido
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const P=[[0.4,-0.285],[0.62,-0.29],[0.86,-0.282],[0.905,-0.25],[0.87,-0.215],[0.68,-0.2],[0.52,-0.185],[0.475,-0.13],[0.468,0.05],[0.468,0.2],[0.45,0.258],[0.38,0.272],[0.24,0.268]].map(([y,z])=>new THREE.Vector3(0,y,z)),K=new THREE.CatmullRomCurve3(P),NU=16,NV=44,pos=[],uv=[],ix=[];
  for(let v=0;v<=NV;v++){const q=K.getPointAt(v/NV),t=K.getTangentAt(v/NV);for(let u=0;u<=NU;u++){const s=u/NU-0.5,o=0.006+0.007*Math.sin(u*1.35+v*0.16)*Math.sin(v*0.31+0.6)+0.004*Math.sin(u*2.9),borde=Math.max(0,Math.abs(s)-0.44)*0.35;pos.push(s*0.45+0.012*Math.sin(v*0.2),q.y+t.z*o-borde,q.z-t.y*o);uv.push(u/NU,v/NV);if(u<NU&&v<NV){const a=v*(NU+1)+u;ix.push(a,a+1,a+NU+1,a+1,a+NU+2,a+NU+1);}}}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,roughness:1,side:THREE.DoubleSide,emissive:0xffb060,emissiveMap:tex,emissiveIntensity:0.6}));m.castShadow=m.receiveShadow=true;return m;
}
// quien estaba de guardia recién se paró: nadie nuevo, solo lo que dejó
function portonGuardia(g){
  const G=PTN_().guardia,pon=(o,[x,y,z,r=0])=>{o.position.set(x,y,z);o.rotation.y=r;g.add(o);return o;};
  const mueble=(n,k)=>{const o=new THREE.Mesh(...muebleGLB(n));o.scale.setScalar(k);o.castShadow=o.receiveShadow=true;return o;};
  const silla=new THREE.Group();silla.add(mueble("prop_silla",1),portonManta());pon(silla,G.silla);pon(mueble("prop_radiobase",0.52),G.radio);pon(tazaMalla(),[...G.tazon,-0.6]);
  const f=pon(rubenFarol(),G.farol);f.userData.mancha.visible=false;f.traverse(o=>{o.castShadow=false;});portonAlambre(g,[G.farol[0],G.farol[1]+0.32,G.farol[2]],[G.farol[0],G.farol[1]+0.6,G.farol[2]]);
  const l=portonLava(1.1,2.3,1.25);l.position.set(66.33,-0.5,-58.225);g.add(l);
  for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TX_HUMO,color:0xcfc8ba,transparent:true,depthWrite:false,opacity:0}));g.add(s);PTN.vapor.push(s);}
}
function portonAlambre(g,a,b){const m=new THREE.Mesh(new THREE.CylinderGeometry(0.003,0.003,b[1]-a[1],6),new THREE.MeshStandardMaterial({color:0x2a2c2c,roughness:0.6,metalness:0.6}));m.position.set(a[0],(a[1]+b[1])/2,a[2]);g.add(m);} // el alambre del que cuelga
function portonVapor(){
  const [x,y,z]=PTN_().guardia.tazon;PTN.vapor.forEach((s,i)=>{const t=(performance.now()/2600+i/3)%1;s.position.set(x+Math.sin(t*5+i*2)*0.012+t*0.03,y+0.09+t*0.24,z);s.scale.setScalar(0.05+t*0.13);s.material.opacity=0.3*Math.sin(Math.PI*t);s.material.rotation=i*2+t;});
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
  for(const [x,z,giro,pasa] of P.postes){const y=groundYAt(x,z,2)+0.9;g.add(portonFarol([x,y,z],giro,undefined,0.6),portonCharco(x+Math.sin(giro)*pasa,y+0.2,z+Math.cos(giro)*pasa,3.1,0.95));} // en el prado, camino a la calle
  const {sitio:[x,y,z],ancho:w,flecha}=P.carton,h=w*0.7,canto=new THREE.MeshStandardMaterial({color:0x92754c,roughness:0.95}),k=PTN.hoja=new THREE.Group();
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.006),Array.from({length:6},(_,i)=>i===4?new THREE.MeshStandardMaterial({map:HOJ.tex,roughness:0.95,emissive:0xffc27a,emissiveMap:HOJ.tex,emissiveIntensity:0.12}):canto));
  m.rotation.z=-0.02;m.receiveShadow=true;const f=PTN.flecha=portonFlecha();f.scale.setScalar(flecha);f.position.set(0,-h/2-flecha*0.56,0.002);
  k.add(m,f);k.position.set(x,y,z);k.rotation.y=Math.PI;k.visible=false;g.add(k);
  // la lámpara del dintel, con su halo y lo que alumbra en el piso
  const L=P.lampara,halo=glow(0xffc98a,L.halo,L.halo,0.5),piso=portonLava(L.piso,L.piso,1.3);halo.position.set(...L.sitio);piso.rotation.x=-Math.PI/2;piso.position.set(L.sitio[0],L.suelo,L.sitio[2]+0.9);g.add(halo,piso);
  const pl=portonPlaca(),[px,py,pz]=P.placa;pl.position.set(px,py,pz);g.add(pl);if(hasModel("prop_silla")&&hasModel("prop_radiobase"))portonGuardia(g);juntarGrupo(g,[k],true);scene.add(g);
}
function updPorton(){
  const g=PTN.g;if(!g)return;const L=PTN_().lampara.sitio;g.visible=!st.pm&&!red.duelo&&Math.hypot(L[0]-st.x,L[2]-st.z)<60;if(!g.visible)return;portonVapor();
  const b=perdidaHay(),i=datoHay(),q=b||CAJAS[i];PTN.hoja.visible=!!q&&!!HOJ.g?.visible;if(!q)return;
  const k=q.x+","+q.z;if(k===PTN.clave)return;PTN.clave=k;const [x,,z]=PTN_().carton.sitio;PTN.flecha.rotation.z=-portonRumbo(q.x-x,q.z-z);
}
