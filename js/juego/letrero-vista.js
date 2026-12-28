/* Metrorunners · js/juego/letrero-vista.js — el letrero prendido sobre el portón de PM-01: una plancha rescatada con las letras armadas a mano con ampolletas.
   Se lee desde lo alto de las gradas y dice dónde está la casa al que vuelve. Unas pocas quemadas y una que parpadea.
   No suma luces ni choca: lo que alumbra va pintado. Números en CONFIG.volver.letrero. Solo navegador. Script clásico: va después de porton-vista.js. */
"use strict";
const LTR={g:null,cara:null,halo:null,vidrio:null,piso:null,va:null,tic:0,si:null,no:null};
// trazos de cada letra: alto 1, desde abajo a la izquierda
const LTR_TRAZO={P:[0.58,[[0,0],[0,1],[0.46,1],[0.58,0.88],[0.58,0.62],[0.46,0.5],[0,0.5]]],M:[0.72,[[0,0],[0,1],[0.36,0.42],[0.72,1],[0.72,0]]],"-":[0.32,[[0,0.5],[0.32,0.5]]],
  "0":[0.56,[[0.13,0],[0,0.14],[0,0.86],[0.13,1],[0.43,1],[0.56,0.86],[0.56,0.14],[0.43,0],[0.13,0]]],"1":[0.24,[[0,0.78],[0.24,1],[0.24,0]]]};
// las letras puestas una al lado de la otra y centradas, en metros; a pulso, ninguna queda derecha
function letreroTrazos(txt,alto){
  const aire=0.28,z=azarDe(58),L=[...txt].map(c=>LTR_TRAZO[c]),W=L.reduce((s,q)=>s+q[0]+aire,-aire);let x=-W/2;
  return L.map(([w,P])=>{const r=P.map(([a,b])=>[(x+a+(z()-0.5)*0.07)*alto,(b-0.5+(z()-0.5)*0.08)*alto]);x+=w+aire;return r;});
}
// una ampolleta cada tanto a lo largo de cada trazo, sin repetir la de las esquinas
function letreroPuntos(T,paso){
  const P=[];for(const t of T)for(let i=0;i<t.length-1;i++){const [a,b]=[t[i],t[i+1]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/paso));for(let k=0;k<=n;k++){const q=[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)];if(!P.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<paso*0.6))P.push(q);}}
  return P;
}
function letreroPinta(T,w,h,luz){ // luz: solo lo que brilla; si no, la plancha con su pintura y su óxido
  const S=400,cv=mkCanvas(Math.round(w*S),Math.round(h*S)),c=cv.getContext("2d"),a=azarDe(921),W=cv.width,H=cv.height;
  const traza=(g,col)=>{c.lineWidth=g*S;c.strokeStyle=col;c.lineJoin=c.lineCap="round";for(const t of T){c.beginPath();t.forEach(([x,y],i)=>c[i?"lineTo":"moveTo"](W/2+x*S,H/2-y*S));c.stroke();}};
  c.fillStyle=luz?"#000":"#2c3734";c.fillRect(0,0,W,H);
  if(luz){for(const [g,k] of [[0.5,0.05],[0.36,0.08],[0.25,0.13]])traza(g,`rgba(255,150,60,${k})`);traza(0.112,"#ec9340");}
  else{for(let i=1;i<4;i++){c.fillStyle="rgba(12,16,15,.6)";c.fillRect(W*i/4-2,0,4,H);}
    c.fillStyle="rgba(122,96,58,.34)";c.fillRect(0,0,W/4-2,H);c.fillStyle="rgba(96,112,120,.3)";c.fillRect(W/2+2,0,W/4-4,H);c.fillStyle="rgba(116,66,36,.32)";c.fillRect(W*0.75+2,H*0.42,W/4,H); // planchas de distinto origen
    for(let i=0;i<1500;i++){c.fillStyle=i%3?"rgba(20,26,24,"+(0.1+a()*0.3)+")":"rgba(120,70,38,"+(0.08+a()*0.25)+")";c.fillRect(a()*W,a()*H,1+a()*9,1+a()*4);}
    for(let i=0;i<110;i++){const x=a()*W,y=a()<0.6?0:a()*H,l=40+a()*260,q=c.createLinearGradient(0,y,0,y+l);q.addColorStop(0,"rgba(104,56,28,.6)");q.addColorStop(1,"rgba(104,56,28,0)");c.fillStyle=q;c.fillRect(x,y,3+a()*9,l);}
    traza(0.135,"#161a19");traza(0.112,"#b9a273");}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
function letreroInstalar(){
  const C=CONFIG.volver.letrero,{sitio:[x,y,z],mide:[w,h],alto}=C,T=letreroTrazos("PM-01",alto),P=letreroPuntos(T,C.paso),g=LTR.g=new THREE.Group(),M=new THREE.Matrix4(),fierro=new THREE.MeshStandardMaterial({color:CIE.FIE,roughness:0.8,metalness:0.4});g.name="letrero";
  const pon=(a,b,c,X,Y,Z,r=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),fierro);m.position.set(X,Y,Z);m.rotation.x=r;m.castShadow=m.receiveShadow=true;g.add(m);};
  LTR.cara=new THREE.MeshStandardMaterial({map:letreroPinta(T,w,h),emissive:0xffffff,emissiveMap:letreroPinta(T,w,h,true),emissiveIntensity:C.fuerza,roughness:0.75,metalness:0.2});
  const cara=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.02),Array.from({length:6},(_,i)=>i===4?LTR.cara:fierro));cara.castShadow=true;g.add(cara);
  for(const s of [-1,1]){pon(0.05,h+0.06,0.06,s*(w/2),0,0.005);pon(w,0.05,0.06,0,s*h/2,0.005);pon(0.07,h+0.55,0.07,s*C.pata,-0.22,-0.055);pon(0.04,1.15,0.04,s*C.pata,-0.1,-0.4,0.62);}
  const vivas=P.filter((_,i)=>!C.quemadas.includes(i)),v=LTR.vidrio=new THREE.InstancedMesh(new THREE.SphereGeometry(0.027,10,8).scale(1,1,1.3).translate(0,0,0.035),new THREE.MeshBasicMaterial(),P.length);LTR.tic=C.quemadas[0]+1;
  LTR.si=new THREE.Color(0xffc478).multiplyScalar(3.4);LTR.no=new THREE.Color(0x2a2823);P.forEach(([a,b],i)=>{v.setMatrixAt(i,M.makeTranslation(a,b,0.01));v.setColorAt(i,vivas.includes(P[i])?LTR.si:LTR.no);});g.add(v);
  g.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(vivas.map(([a,b])=>new THREE.Vector3(a,b,0.07))),new THREE.PointsMaterial({map:glowTex,color:0xffa648,size:0.34,transparent:true,opacity:0.32,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})));
  // el cable que las une, suelto entre letra y letra, y los tensores a los postes del portón
  const cable=[];for(const t of T)cable.push(...t.map(([a,b],i)=>new THREE.Vector3(a+0.03,b-0.03-(i%2)*0.02,0.03)));cable.push(new THREE.Vector3(w/2-0.12,-h*0.2,0.05),new THREE.Vector3(w/2+0.05,-h/2-0.25,0.03),new THREE.Vector3(C.pata+0.06,-h/2-0.62,0.06));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cable,false,"catmullrom",0.15),220,0.006,4),new THREE.MeshStandardMaterial({color:0x111213,roughness:0.8})));
  for(const s of [-1,1]){const a=new THREE.Vector3(s*w*0.46,h/2,-0.03),b=new THREE.Vector3(s*(w/2+0.55),-h/2-0.28,-0.1),m=new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.008,a.distanceTo(b),5),fierro);m.position.copy(a).add(b).multiplyScalar(0.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());g.add(m);}
  // entibia la hoja del portón, que corre con ella
  if(CIERRE.hoja){const m=portonLava(2.9,3.4,C.entibia);m.position.set(0,2.05,0.1);m.geometry=new THREE.PlaneGeometry(2.1,2.4);const u=m.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,0.14+u.getX(i)*0.72,0.02+u.getY(i)*0.48);m.position.y=1.26;CIERRE.hoja.add(m);}
  LTR.halo=glow(0xff9a3c,w*1.9,h*3.2,C.halo);LTR.halo.position.z=0.2;g.add(LTR.halo);g.position.set(x,y,z);g.rotation.z=C.ladeo;juntarGrupo(g,[],true);scene.add(g);
  const [cx,cz,r,k]=C.suelo;LTR.piso=portonCharco(cx,groundYAt(cx,cz,-1)+0.1,cz,r,k);scene.add(LTR.piso);
}
function updLetrero(){
  const [x,,z]=CONFIG.volver.letrero.sitio,ver=ciclo.on&&CIERRE.on&&!st.pm&&!red.duelo&&Math.hypot(x-st.x,z-st.z)<140;
  if(ver&&!LTR.g&&ciclo.fuera&&groundYAt(68,-50,2)<-1)letreroInstalar();const g=LTR.g;if(!g)return;g.visible=LTR.piso.visible=ver;if(!ver)return;
  const t=performance.now()/1000,q=t%7,va=q<0.12||(q>0.2&&q<0.26)||(q>3.1&&q<3.16);if(va!==LTR.va){LTR.va=va;LTR.vidrio.setColorAt(LTR.tic,va?LTR.no:LTR.si);LTR.vidrio.instanceColor.needsUpdate=true;}
}
