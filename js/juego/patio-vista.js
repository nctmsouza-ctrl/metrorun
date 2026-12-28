/* Metrorunners · js/juego/patio-vista.js — señas de que en PM-01 vive gente, para el que vuelve: ropa tendida sobre la escalera, el humo de una estufa que sale por el techo y la hoja del portón pintada a brocha.
   No suma luces, gente ni choques. Números en CONFIG.volver.patio. Solo navegador. Script clásico: va después de letrero-vista.js. */
"use strict";
const PAT={g:null,ropa:[],humo:null};
// ---- la hoja del portón: óxido, pintura vieja y brochazos. Sin esto es lata pelada y la linterna la quema
function patioHoja(){
  const cv=mkCanvas(512,512),c=cv.getContext("2d"),a=azarDe(733);c.fillStyle="#6a4730";c.fillRect(0,0,512,512);
  for(let i=0;i<900;i++){c.fillStyle=["rgba(58,34,22,","rgba(134,82,44,","rgba(92,60,40,"][i%3]+(0.08+a()*0.22)+")";c.beginPath();c.ellipse(a()*512,a()*512,3+a()*26,2+a()*15,a()*3,0,6.3);c.fill();}
  c.globalAlpha=0.9;for(let i=0;i<150;i++){const x=a()*512,y=a()*430;c.strokeStyle=["#3f5552","#48605a","#37494a"][i%3];c.lineWidth=9+a()*13;c.beginPath();c.moveTo(x,y);c.lineTo(x+(a()-0.5)*10,y+50+a()*110);c.stroke();}c.globalAlpha=1; // a brocha
  for(let i=0;i<260;i++){const x=a()*512,y=a()*512,r=2+a()*a()*20;c.fillStyle=i%4?"#5d3a25":"#7d5231";c.beginPath();for(let k=0;k<9;k++){const t=k/9*6.283,q=r*(0.55+a()*0.6);c[k?"lineTo":"moveTo"](x+Math.cos(t)*q,y+Math.sin(t)*q*1.5);}c.fill();} // saltaduras
  for(let i=0;i<70;i++){const x=a()*512,y=a()*380,l=40+a()*150,q=c.createLinearGradient(0,y,0,y+l);q.addColorStop(0,"rgba(96,50,24,.6)");q.addColorStop(1,"rgba(96,50,24,0)");c.fillStyle=q;c.fillRect(x,y,2+a()*6,l);}
  const s=c.createLinearGradient(0,380,0,512);s.addColorStop(0,"rgba(40,28,18,0)");s.addColorStop(1,"rgba(40,28,18,.75)");c.fillStyle=s;c.fillRect(0,380,512,132);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function patioPintaHoja(){
  const m=CIERRE.hoja;if(!m)return;const p=m.geometry.attributes.position,u=m.geometry.attributes.uv,n=m.geometry.attributes.normal; // la pintura sigue de pieza en pieza
  for(let i=0;i<p.count;i++)Math.abs(n.getX(i))>0.7?u.setXY(i,p.getZ(i)/2.4,p.getY(i)/2.5):Math.abs(n.getY(i))>0.7?u.setXY(i,p.getX(i)/2.3+0.5,p.getZ(i)/2.4):u.setXY(i,p.getX(i)/2.3+0.5,p.getY(i)/2.5);
  u.needsUpdate=true;Object.assign(m.material,{map:patioHoja(),roughness:0.92,metalness:0.1});m.material.color.setRGB(1.45,1.4,1.35);m.material.needsUpdate=true;
}
// ---- ropa: silueta pintada con sus pliegues; el paño lleva ondas de verdad y se mece colgado del cordel
const PAT_ROPA={ // contorno de 0 a 1, desde arriba
  polera:[[0.3,0],[0.42,0.05],[0.58,0.05],[0.7,0],[1,0.2],[0.88,0.38],[0.77,0.3],[0.79,1],[0.21,1],[0.23,0.3],[0.12,0.38],[0,0.2]],
  pantalon:[[0.12,0],[0.88,0],[0.98,1],[0.58,1],[0.5,0.32],[0.42,1],[0.02,1]],
  pano:[[0.01,0],[0.99,0],[0.985,0.99],[0.5,1],[0.015,0.985]]
};
function patioTela(forma,color,semilla,franja){
  const S=256,cv=mkCanvas(S,S),c=cv.getContext("2d"),a=azarDe(semilla),P=PAT_ROPA[forma];c.beginPath();P.forEach(([x,y],i)=>c[i?"lineTo":"moveTo"](4+x*(S-8),4+y*(S-8)));c.closePath();c.save();c.clip();c.fillStyle=color;c.fillRect(0,0,S,S);
  if(franja)for(const y of [0.2,0.3,0.74,0.84]){c.fillStyle=franja;c.fillRect(0,y*S,S,S*0.05);}
  for(let i=0;i<34;i++){const x=a()*S,w=3+a()*14,q=c.createLinearGradient(x-w,0,x+w,0),k=i%2?"0,0,0":"255,240,215";q.addColorStop(0,`rgba(${k},0)`);q.addColorStop(0.5,`rgba(${k},${0.05+a()*0.12})`);q.addColorStop(1,`rgba(${k},0)`);c.fillStyle=q;c.fillRect(x-w,0,w*2,S);}
  for(let i=0;i<9;i++){c.fillStyle="rgba(50,36,22,"+(0.08+a()*0.14)+")";c.beginPath();c.ellipse(a()*S,a()*S,6+a()*20,5+a()*16,a()*3,0,6.3);c.fill();}
  c.restore();c.lineWidth=3;c.strokeStyle="rgba(0,0,0,.28)";c.stroke();return cv;
}
function patioPrenda([forma,ancho,alto,color,franja],semilla){
  const g=new THREE.PlaneGeometry(ancho,alto,18,10).translate(0,-alto/2,0),p=g.attributes.position,a=azarDe(semilla),f=a()*6;
  for(let i=0;i<p.count;i++){const x=p.getX(i)/ancho,y=-p.getY(i)/alto;p.setZ(i,(Math.sin(x*15+f+y*1.6)*0.034+Math.sin(x*7+f*2-y*2)*0.045)*(0.12+y));p.setX(i,p.getX(i)*(1-0.13*y)+Math.sin(y*3+f)*0.018*y);p.setY(i,p.getY(i)-0.03*alto*Math.cos(x*9+f)*y-(1-y)*0.02*Math.cos(x*12.6));}g.computeVertexNormals();
  const perros=[-1,1].map(s=>new THREE.BoxGeometry(0.012,0.06,0.02).translate(s*ancho*(forma==="polera"?0.17:0.36),-0.008,0));return {tela:patioTela(forma,color,semilla,franja),g,perros};
}
// toda la ropa tendida en una sola malla: cada prenda cuelga de su hueso, y sus pinturas van en una lámina de 4 por fila. La última casilla es la madera de los perros, clara porque siempre están a la sombra de la lona
function patioRopa(L,huesos){
  const S=256,F=Math.ceil((L.length+1)/4),cv=mkCanvas(S*4,S*F),c=cv.getContext("2d"),A={position:[],normal:[],uv:[],skinIndex:[],skinWeight:[]},I=[];
  const mete=(g,h,k,liso)=>{const p=g.attributes.position,b=A.position.length/3;for(let i=0;i<p.count;i++){const u=liso?0.5:g.attributes.uv.getX(i),v=liso?0.5:g.attributes.uv.getY(i);
      A.position.push(p.getX(i),p.getY(i),p.getZ(i));A.normal.push(g.attributes.normal.getX(i),g.attributes.normal.getY(i),g.attributes.normal.getZ(i));A.uv.push((k%4+u)/4,1-((k/4|0)+1-v)/F);A.skinIndex.push(h,0,0,0);A.skinWeight.push(1,0,0,0);}
    for(const i of g.index.array)I.push(b+i);g.dispose();};
  c.fillStyle="#f0cf98";c.fillRect(L.length%4*S,(L.length/4|0)*S,S,S);L.forEach((q,k)=>{c.drawImage(q.tela,k%4*S,(k/4|0)*S);mete(q.g,k,k);for(const b of q.perros)mete(b,k,L.length,true);});
  const t=new THREE.CanvasTexture(cv),g=new THREE.BufferGeometry();t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;for(const n in A)g.setAttribute(n,n==="skinIndex"?new THREE.Uint16BufferAttribute(A[n],4):new THREE.Float32BufferAttribute(A[n],n==="uv"?2:n==="skinWeight"?4:3));g.setIndex(I);
  const m=new THREE.SkinnedMesh(g,new THREE.MeshStandardMaterial({map:t,alphaTest:0.5,side:THREE.DoubleSide,roughness:1}));m.name="ropa";m.castShadow=m.receiveShadow=true;m.add(...huesos);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(huesos,huesos.map(()=>new THREE.Matrix4())),new THREE.Matrix4());
  m.computeBoundingSphere();m.boundingSphere.radius+=0.3;return m; // el viento la mece unos centímetros
}
// lona azul de feria: trama, dobleces marcados, borde cosido con ojetillos y un parche
function patioLonaTex(color="#2f5470",mugre=1){
  const cv=mkCanvas(768,256),c=cv.getContext("2d"),a=azarDe(640);c.fillStyle=color;c.fillRect(0,0,768,256);
  for(let i=0;i<768;i+=3){c.fillStyle="rgba(255,255,255,"+a()*0.05+")";c.fillRect(i,0,1,256);}for(let i=0;i<256;i+=3){c.fillStyle="rgba(0,0,0,"+a()*0.12+")";c.fillRect(0,i,768,1);}
  for(const x of [128,256,384,512,640]){c.fillStyle="rgba(190,214,226,.3)";c.fillRect(x,0,2,256);c.fillStyle="rgba(0,0,0,.25)";c.fillRect(x+2,0,4,256);}c.fillStyle="rgba(190,214,226,.25)";c.fillRect(0,127,768,2);
  for(let i=0;i<60;i++){c.fillStyle=i%2?"rgba(24,28,26,"+(0.08+a()*0.16)*mugre+")":"rgba(120,104,76,"+(0.06+a()*0.14)+")";c.beginPath();c.ellipse(a()*768,a()*256,8+a()*50,5+a()*24,a()*3,0,6.3);c.fill();}
  c.fillStyle="#6d6a58";c.fillRect(470,60,76,58);c.strokeStyle="#c9c2a4";c.setLineDash([7,5]);c.lineWidth=2;c.strokeRect(474,64,68,50);c.setLineDash([]);
  c.strokeStyle="#223d52";c.lineWidth=16;c.strokeRect(8,8,752,240);for(let x=20;x<768;x+=91)for(const y of [9,247]){c.fillStyle="#b9b6a6";c.beginPath();c.arc(x,y,5,0,6.3);c.fill();c.fillStyle="#111";c.beginPath();c.arc(x,y,2.4,0,6.3);c.fill();}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
// deja pasar algo de luz, por eso brilla un poco. Una lona amarrada de muro a muro, vencida al medio: la ropa se seca aunque llueva
function patioLona(A,B,{alto,fondo,cae}){
  const largo=A.distanceTo(B),g=new THREE.PlaneGeometry(largo,fondo,26,8).rotateX(-Math.PI/2),p=g.attributes.position,a=azarDe(812),f=a()*6;
  for(let i=0;i<p.count;i++){const u=p.getX(i)/largo+0.5,v=p.getZ(i)/fondo;p.setY(i,-cae*4*u*(1-u)*(1-v*v*1.2)-0.14*v+Math.sin(u*21+v*4+f)*0.02+Math.sin(u*9-v*8)*0.03);}g.computeVertexNormals();
  const T=patioLona.t||(patioLona.t=patioLonaTex()),G=new THREE.Group(),m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:T,emissive:0xffffff,emissiveMap:T,emissiveIntensity:1.1,side:THREE.DoubleSide,roughness:0.6}));G.add(m);
  for(const s of [-1,1])for(const v of [-1,1]){const c=new THREE.Mesh(new THREE.CylinderGeometry(0.009,0.009,0.5,6),new THREE.MeshStandardMaterial({color:0x8d8468,roughness:1}));c.position.set(s*(largo/2+0.2),-0.07*v+0.09,v*fondo/2);c.rotation.z=-s*1.1;G.add(c);}
  G.position.copy(A).add(B).multiplyScalar(0.5);G.position.y+=alto;G.rotation.y=Math.atan2(-(B.z-A.z),B.x-A.x);return G;
}
function patioInstalar(){
  const C=CONFIG.volver.patio,g=PAT.g=new THREE.Group(),cordel=new THREE.MeshStandardMaterial({color:0x8d8468,roughness:1});g.name="patio";patioPintaHoja();
  const prendas=[];C.cordeles.forEach(({de,a,cae,ropa},k)=>{const A=new THREE.Vector3(...de),B=new THREE.Vector3(...a),en=t=>{const p=A.clone().lerp(B,t);p.y-=cae*4*t*(1-t);return p;},yaw=Math.atan2(-(B.z-A.z),B.x-A.x);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:13},(_,i)=>en(i/12))),30,0.005,5),cordel));
    g.add(patioLona(A,B,C.lona));
    ropa.forEach(([t,...q],i)=>{const o=new THREE.Bone();prendas.push(patioPrenda(q,500+k*20+i));o.position.copy(en(t));o.rotation.order="YXZ";o.rotation.y=yaw;o.userData.f=k*2+i*1.7;PAT.ropa.push(o);});});
  g.add(patioRopa(prendas,PAT.ropa));
  // el cañón de la estufa, con su sombrero
  const [x,y,z]=C.estufa.sitio,zinc=new THREE.MeshStandardMaterial({color:0x4b4a46,roughness:0.75,metalness:0.4}),cil=(r0,r1,h,Y)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,16),zinc);m.position.set(x,Y,z);m.castShadow=true;g.add(m);};
  cil(0.075,0.075,C.estufa.alto,y+C.estufa.alto/2);cil(0.09,0.09,0.05,y+C.estufa.alto*0.55);cil(0.02,0.17,0.1,y+C.estufa.alto+0.13);for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(0.012,0.12,0.012),zinc);m.position.set(x+s*0.07,y+C.estufa.alto+0.05,z);g.add(m);}
  PAT.humo=patioHumoMalla(C.estufa.nubes);g.add(PAT.humo);
  const [fx,fz,fr,fk]=C.fondo;g.add(portonCharco(fx,PZM.YM+0.05,fz,fr,fk));juntarGrupo(g,[],true);scene.add(g); // abajo, la luz de la compuerta que llama
}
// las nubes del humo, en una sola malla: cuatro puntas cada una, mirando siempre a la cámara, con su color y su fuerza en los vértices
function patioHumoMalla(n){
  const g=new THREE.BufferGeometry(),I=[],m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:TX_HUMO,transparent:true,depthWrite:false,fog:false,vertexColors:true}));
  for(let i=0;i<n;i++)I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);
  g.setAttribute("position",new THREE.Float32BufferAttribute(n*12,3));g.setAttribute("color",new THREE.Float32BufferAttribute(n*16,4));g.setAttribute("uv",new THREE.Float32BufferAttribute(Array.from({length:n},()=>[0,0,1,0,1,1,0,1]).flat(),2));g.setIndex(I);
  const E=CONFIG.volver.patio.estufa,[x,y,z]=E.sitio;m.position.set(x,y+E.alto,z);m.updateMatrix();m.matrixAutoUpdate=false;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(E.viento/2,E.sube/2,0),Math.hypot(E.viento,E.sube)/2+E.abre+0.4);return m;
}
// el humo sube, se abre, se lo lleva el viento y se enfría de color: abajo lo tiñe la luz del letrero. Va de la nube más lejana a la más cercana
function patioHumo(m,seg){
  const E=CONFIG.volver.patio.estufa,n=E.nubes,P=m.geometry.attributes.position,C=m.geometry.attributes.color,e=camera.matrixWorld.elements,L=[];
  for(let i=0;i<n;i++){const t=(seg/E.dura+i/n)%1,x=t*t*E.viento+Math.sin(t*6+i)*0.12*t,y=0.16+t*E.sube,z=Math.cos(t*5+i*2)*0.1*t,o=m.position;L.push({i,t,x,y,z,d:Math.hypot(o.x+x-e[12],o.y+y-e[13],o.z+z-e[14])});}
  L.sort((a,b)=>b.d-a.d).forEach(({i,t,x,y,z},k)=>{const h=(0.22+t*E.abre)/2,w=i*1.7+t*1.2,c=Math.cos(w)*h,s=Math.sin(w)*h,u=Math.min(1,t*1.8),f=E.fuerza*Math.min(1,t*9)*(1-t)**1.3;
    [[-c+s,-s-c],[c+s,s-c],[c-s,s+c],[-c-s,-s+c]].forEach(([a,b],q)=>{P.setXYZ(k*4+q,x+e[0]*a+e[4]*b,y+e[1]*a+e[5]*b,z+e[2]*a+e[6]*b);C.setXYZW(k*4+q,lerp(1.7,0.75,u),lerp(1.15,0.68,u),lerp(0.7,0.64,u),f);});});
  P.needsUpdate=C.needsUpdate=true;
}
function updPatio(){
  const C=CONFIG.volver.patio,[x,,z]=C.estufa.sitio,d=Math.hypot(x-st.x,z-st.z),ver=ciclo.on&&CIERRE.on&&!st.pm&&!red.duelo&&d<140;
  if(ver&&!PAT.g&&ciclo.fuera)patioInstalar();const g=PAT.g;if(!g)return;g.visible=ver;if(!ver)return;const t=performance.now()/1000;
  patioHumo(PAT.humo,t);if(d<60)for(const o of PAT.ropa){const f=o.userData.f;o.rotation.x=C.mece*(0.6+Math.sin(t*0.9+f)*0.7+Math.sin(t*2.3+f*2)*0.3);o.rotation.z=C.mece*0.2*Math.sin(t*1.3+f);}
}
