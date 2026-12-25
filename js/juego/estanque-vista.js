/* Metrorunners · js/juego/estanque-vista.js — la Cámara de Bombeo 3 en pantalla: agua, balsas, compuertas, piezas, puntos de uso, radio,
   panel y guardado. Las reglas están en estanque.js; en red las corre el servidor (js/core/red-misiones.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const EV={via:null,ruido:0,on:false,listo:false,e:nuevoEstanque(),g:null,p:null,usos:[],bulto:null,manos:null,fpBase:null,t:0,acum:0};
const EV_NO={ocupado:"TERMINA LO QUE ESTÁS HACIENDO",reventada:"LA CAÑERÍA REVENTÓ · SAL DE AHÍ",tope:"ESA PISCINA YA ESTÁ LLENA",ya:"YA ESTÁ LISTO",agua:"ESTÁ BAJO EL AGUA · VACÍA LA PISCINA",
  rodete:"LE FALTA EL RODETE",manos:"TIENES LAS MANOS OCUPADAS",sello:"LE FALTA EL SELLO",falta:"LA BOMBA ESTÁ DESARMADA · ESTÁ EN EL FONDO DE LA PISCINA A"};
// lo que se lleva en las manos va por el mismo camino que las baterías de la Torre
const _cargarBultoBase=cargarBulto;
cargarBulto=(K,m)=>_cargarBultoBase(K,m||(K===CUERPO?EV.bulto||PZV.bulto:null));
const estanqueKilos=()=>EV.on&&EV.e.lleva.has(0)?EQ_.rodetePeso:0;
function estanqueGuardar(){if(EV.on&&!redAjena()){saveSession();GS.save({...(GS.load()||{}),estanque:estanqueGuardado(EV.e)});}}

/* ---- piezas ---- */
function evOlas(){ // relieve de agua quieta, hecho una vez
  const n=128,c=mkCanvas(n,n),x=c.getContext("2d"),img=x.createImageData(n,n),R=aRand(911);
  const O=Array.from({length:7},()=>{const kx=1+Math.floor(R()*5),kz=1+Math.floor(R()*5);return [kx*(R()<0.5?-1:1),kz,R()*6.283,0.5/Math.hypot(kx,kz)];});
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let dx=0,dz=0;for(const [kx,kz,f,a] of O){const d=Math.cos((i*kx+j*kz)/n*6.283+f)*a;dx+=d*kx;dz+=d*kz;}
    const k=(j*n+i)*4,l=Math.hypot(dx*0.25,dz*0.25,1);img.data[k]=128-dx*0.25/l*127;img.data[k+1]=128-dz*0.25/l*127;img.data[k+2]=128+127/l;img.data[k+3]=255;}
  x.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t;
}
// junta las mallas de un mismo material de cada grupo en una sola (menos llamadas de dibujo); lo que se mueve tiene su propio grupo
function evFundir(o){
  const por=new Map();
  for(const c of [...o.children]){
    if(c.children.length||c.isGroup)evFundir(c);
    else if(c.isMesh&&!c.material.transparent&&!c.material.vertexColors&&!c.material.map)(por.get(c.material)||por.set(c.material,[]).get(c.material)).push(c);
  }
  for(const [m,L] of por){
    if(L.length<2)continue;
    const pos=[],nor=[];
    for(const c of L){c.updateMatrix();const g=c.geometry.toNonIndexed().applyMatrix4(c.matrix);pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);o.remove(c);}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));
    const r=new THREE.Mesh(g,m);r.castShadow=r.receiveShadow=true;o.add(r);
  }
}
// la rotura del muro sur de la piscina B. Mientras El Ahogado la tapa, el agua se cuela por los bordes; al soltarla, entra a chorros
function evGrieta(g){
  const G=EQ_.grieta,z=esqZ(23.44),y0=EQ_.fondo,c=mkCanvas(256,512),x=c.getContext("2d"),R=aRand(3303),P=EV.p;
  x.fillStyle="#050707";x.beginPath();const lado=s=>Array.from({length:15},(_,i)=>{const t=i/14,w=Math.sin(Math.PI*Math.min(1,t*0.9+0.1))*(62+R()*34)+6;return[128+s*w,14+t*484];});
  const A=lado(-1),B=lado(1).reverse();[...A,...B].forEach(([a,b],i)=>x[i?"lineTo":"moveTo"](a,b));x.closePath();x.fill();
  x.strokeStyle="#0b0e0e";x.lineCap="round";for(let i=0;i<13;i++){let [a,b]=(i%2?A:B)[2+Math.floor(R()*11)];x.lineWidth=5;const s=i%2?-1:1;for(let k=0;k<4;k++){x.beginPath();x.moveTo(a,b);a+=s*(6+R()*18);b+=(R()-0.5)*40;x.lineTo(a,b);x.stroke();x.lineWidth*=0.6;}}
  const m=new THREE.Mesh(new THREE.PlaneGeometry(3.4,5.6),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),transparent:true,roughness:0.4,depthWrite:false}));m.position.set(esqX(G.u),y0+2.7,z);m.rotation.y=Math.PI;g.add(m);
  // un chorro cae en parábola desde el muro, en cuatro tramos
  const h=mkCanvas(64,128),hx_=h.getContext("2d"),Q=aRand(77); // hebras de agua que bajan: se corren solas (updEstanque)
  hx_.fillStyle="rgba(255,255,255,0.14)";hx_.fillRect(0,0,64,128);for(let i=0;i<90;i++){const l=20+Q()*90,x0=Q()*64,yy=Q()*128;hx_.fillStyle=`rgba(255,255,255,${0.12+Q()*0.4})`;for(const d of [0,-128])hx_.fillRect(x0,yy+d,0.6+Q()*2,l);}
  const hebra=P.hebra=new THREE.CanvasTexture(h);hebra.wrapS=hebra.wrapT=THREE.RepeatWrapping;hebra.repeat.set(2,1);
  const agua=new THREE.MeshStandardMaterial({color:0x9ab8b0,transparent:true,opacity:0.75,map:hebra,roughness:0.12,depthWrite:false});
  const chorros=L=>{const o=new THREE.Group();
    for(const [u,y,v,r] of L){const T=Math.sqrt(2*(y-y0)/9.8),c=new THREE.CatmullRomCurve3(Array.from({length:7},(_,i)=>{const t=T*i/6;return new THREE.Vector3(esqX(u),y-4.9*t*t,z-v*t);}));
      const g=new THREE.TubeGeometry(c,14,r/2,9),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),-uv.getX(i)*1.4);const m=new THREE.Mesh(g,agua);m.renderOrder=3;o.add(m);}
    g.add(o);return o;};
  P.fuga=chorros([[-1.15,3.9,1.1,0.05],[1.2,4.3,0.8,0.04],[-1.3,2.4,1.5,0.06],[1.35,2.9,1.2,0.05],[-0.9,5,0.6,0.04],[1,1.6,1.8,0.05]].map(([u,y,v,r])=>[G.u+u,y0+y,v,r]));
  P.chorro=chorros([[0,2.2,5.5,0.9],[-0.6,3.2,4.4,0.55],[0.6,3.9,3.6,0.5],[0.1,4.7,2.6,0.35],[-0.9,1.6,4.8,0.4]].map(([u,y,v,r])=>[G.u+u,y0+y,v,r]));
}
/* ---- el tramo inundado del túnel (tunel-l5.js): agua detrás de un tablado; al secarse quedan bengalas gastadas, iguales a las de la intro ---- */
function viaArma(){
  const V=CN_.via,fin=CN_.largo+CN_.camara.largo,g=EV.via=new THREE.Group(),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),R=aRand(4141),mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85});
  const varios=(geo,m,L)=>{const o=new THREE.InstancedMesh(geo,m,L.length);L.forEach(([p,r,s],i)=>o.setMatrixAt(i,m4.compose(new THREE.Vector3(...p),q.setFromEuler(e.set(...r)),new THREE.Vector3(...s))));o.computeBoundingSphere();o.receiveShadow=true;return o;};
  const seco=g.seco=new THREE.Group(),mojado=g.mojado=new THREE.Group(),cubo=new THREE.BoxGeometry(1,1,1),x=conX(V.lado),w=2*V.medio;g.add(seco,mojado);
  const a=new THREE.Mesh(new THREE.PlaneGeometry(w,V.largo-1.1),EV.p.aguaA.material);a.rotation.x=-Math.PI/2;a.position.set(x,V.agua,conZ(fin+V.largo/2+0.55));a.renderOrder=2;mojado.add(a);
  // tablones atravesados que contienen el agua, con dos puntales, y malla de fierro hasta arriba
  mojado.add(varios(cubo,mat(0x5a4632),[...Array.from({length:7},(_,i)=>[[x+(R()-0.5)*0.06,0.12+i*0.23,conZ(fin+0.85)],[0,0,(R()-0.5)*0.025],[w,0.215,0.09]]),...[-1.5,1.4].map(l=>[[x+l,0.75,conZ(fin+0.2)],[-0.7,0,0],[0.14,1.9,0.14]])]));
  mojado.add(varios(cubo,mat(0x3a3f42),[...Array.from({length:16},(_,i)=>[[x-V.medio+0.15+i*0.3,2.9,conZ(fin+0.85)],[0,0,0],[0.03,2.6,0.03]]),...[1.75,2.9,4.05].map(y=>[[x,y,conZ(fin+0.85)],[0,0,0],[w,0.04,0.04]])]));
  // todas miran hacia el fondo
  const cil=new THREE.CylinderGeometry(0.025,0.025,0.3,8),B=V.bengalas.map(([l,d])=>[conX(V.lado+l),conZ(fin+d)]);
  seco.add(varios(cil,mat(0x9c2f22),B.map(([x,z])=>[[x,0.03,z],[-Math.PI/2,0,0],[1,1,1]])),varios(cil,mat(0x141210),B.map(([x,z])=>[[x,0.031,z-0.17],[-Math.PI/2,0,0],[1.12,0.24,1.12]])));
  scene.add(g);
}
function viaVer(){
  if(!TUNEL.on||!CON.g)return;if(!EV.via)viaArma();
  if(!enRed)viaPoner(EV.e);
  const g=EV.via,aca=g.visible=conDentro(st),seca=EV.e.fase===3;if(!aca)return;
  g.seco.visible=seca;g.mojado.visible=!seca;if(!seca)EV.p.olas.offset.set(performance.now()/77000%1,performance.now()/48000%1);
  else if(FIL.p.fase===FIL_F.hecha&&conD(st)>CN_.largo+CN_.camara.largo+CN_.via.avisa)rubenDice("via_bengalas");
}
function evMalla(){
  if(EV.g)return EV.g;
  const g=EV.g=new THREE.Group(),C=EQ_,mat=(c,r=0.75,m=0.3)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const fierro=mat(0x4a5054),oxido=mat(0x6a4a34,0.85),tambor=mat(0x2e4a66,0.6),tabla=mat(0x5a4632,0.9,0),ama=mat(0x9a7c2c,0.6),rojo=mat(0x7a3a2a,0.7),TUBO_=mat(0x3c6a62,0.6),goma=mat(0x17191c,0.9,0),bronce=mat(0x8a6c3a,0.4,0.7);
  const pon=(p,geo,m,x,y,z,rx,ry,rz)=>{const r=new THREE.Mesh(geo,m);r.position.set(x,y,z);r.rotation.set(rx||0,ry||0,rz||0);r.castShadow=r.receiveShadow=true;p.add(r);return r;};
  const caja=(p,w,h,d,m,x,y,z,ry)=>pon(p,cajaBisel(w,h,d),m,x,y,z,0,ry,0);
  const cil=(p,r0,r1,h,m,x,y,z,rx,rz,n)=>pon(p,new THREE.CylinderGeometry(r0,r1,h,n||12),m,x,y,z,rx,0,rz);
  const aro=(p,r,t,m,x,y,z,rx)=>pon(p,new THREE.TorusGeometry(r,t,8,24),m,x,y,z,rx||0);
  const grupo=(q,p)=>{const o=new THREE.Group();if(q)o.position.set(q.x,q.y,q.z);(p||g).add(o);return o;};
  const brillo=(p,col,x,y,z,t)=>{const l=glow(col,t,t,0.6);l.position.set(x,y,z);p.add(l);return l;};
  // modelos de tools/blender/torre.py (ya cargados: no pesan de nuevo); si faltan, una caja del mismo porte
  const GEO={};
  const modelo=(p,id,medida,x,y,z,ry)=>{
    if(!hasModel("prop_"+id))return caja(p,...medida,fierro,x,y+medida[1]/2,z,ry);
    const G=GEO[id]||(GEO[id]=glbGeometry("prop_"+id));return conLOD(pon(p,G,matPiel(G,false),x,y,z,0,ry,0));
  };
  EV.p={};
  // agua: una por piscina y otra para cuando revienta la cañería
  EV.p.olas=evOlas();
  const agua=(u0,u1,v0,v1)=>{const m=pon(g,new THREE.PlaneGeometry(u1-u0,v1-v0),new THREE.MeshStandardMaterial({color:0x0f2f2c,roughness:0.06,metalness:0.55,transparent:true,opacity:0.82,
    normalMap:EV.p.olas,normalScale:new THREE.Vector2(0.55,0.55),envMapIntensity:1.6,depthWrite:false}),esqX((u0+u1)/2),0,esqZ((v0+v1)/2),-Math.PI/2);m.castShadow=false;m.renderOrder=2;return m;};
  EV.p.aguaA=agua(2,18,4,23.5);EV.p.aguaB=agua(26,42,4,23.5);EV.p.inunda=agua(0.5,43.5,0.5,23.5);
  // balsas: tablero de tablas sueltas sobre tres tambores, amarrado con cuerda
  EV.p.balsa=["a","b"].map(id=>{const B=ESQ.balsas[id],o=grupo(null),R=aRand(id==="a"?5:6);o.position.set(esqX(B.u0+4),0,esqZ(13));
    for(let i=0;i<18;i++)caja(o,0.4,0.09,2.1+R()*0.12,tabla,-3.78+i*0.445,-0.05,(R()-0.5)*0.06,(R()-0.5)*0.03);
    for(const z of [-0.8,0.8])caja(o,7.9,0.08,0.14,oxido,0,-0.14,z);
    for(const x of [-3,-1,1,3]){cil(o,0.3,0.3,1.9,tambor,x,-0.45,0,Math.PI/2);for(const z of [-0.6,0.6])aro(o,0.31,0.025,goma,x,-0.45,z);}
    for(const x of [-3.9,3.9])cil(o,0.05,0.05,0.5,fierro,x,0.2,0.95);
    return o;});
  // volantes de las compuertas, con su columna y un letrero que dice hacia dónde va el agua
  EV.p.volante={};
  for(const [id,txt] of [["compuertaA","A"],["compuertaB","B"]]){
    const o=grupo(EV_P[id]);cil(o,0.09,0.16,0.9,fierro,0,0.45,0);cil(o,0.22,0.22,0.06,oxido,0,0.03,0);
    const v=grupo(null,o);v.position.y=1.02;aro(v,0.34,0.035,rojo,0,0,0,Math.PI/2);cil(v,0.06,0.06,0.14,bronce,0,0,0);
    for(let i=0;i<3;i++)cil(v,0.022,0.022,0.66,rojo,0,0,0,Math.PI/2,0).rotation.set(Math.PI/2,0,i*Math.PI/3);
    const c=mkCanvas(256,64),x=c.getContext("2d");x.fillStyle="#c4b48e";x.fillRect(0,0,256,64);x.fillStyle="#1b1d1f";x.font="bold 40px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(txt,128,34);
    const m=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:0.8,side:THREE.DoubleSide});
    pon(o,new THREE.PlaneGeometry(0.8,0.2),m,0,0.72,0.17,-0.3);
    EV.p.volante[id]=v;
  }
  // rodete: disco, álabes curvos y cubo
  const rodete=p=>{const o=grupo(null,p);cil(o,0.36,0.36,0.05,bronce,0,0.03,0,0,0,20);cil(o,0.09,0.11,0.2,bronce,0,0.15,0);
    for(let i=0;i<7;i++){const a=i/7*6.283;caja(o,0.24,0.13,0.03,bronce,Math.cos(a)*0.2,0.11,-Math.sin(a)*0.2,a+0.7);}aro(o,0.34,0.025,bronce,0,0.18,0,Math.PI/2);return o;};
  EV.p.rodete=grupo(EV_P.rodete);rodete(EV.p.rodete);EV.p.rodeteLuz=brillo(EV.p.rodete,0xffc060,0,0.5,0,1.2);
  // bomba: base, caracol, motor y la tapa abierta donde va el rodete
  {const o=grupo({x:EV_P.bomba.x-1.4,y:EV_P.bomba.y,z:EV_P.bomba.z});
    caja(o,2,0.22,1.2,fierro,0,0.11,0);aro(o,0.46,0.24,mat(0x3c6a62,0.55),0.45,0.86,0);cil(o,0.3,0.3,0.34,oxido,0.45,0.86,0,Math.PI/2);
    cil(o,0.36,0.36,0.9,mat(0x3c6a62,0.55),-0.5,0.86,0,0,Math.PI/2,18);for(let i=0;i<8;i++)aro(o,0.37,0.018,fierro,-0.88+i*0.11,0.86,0).rotation.y=Math.PI/2;
    cil(o,0.17,0.17,1.4,mat(0x3c6a62,0.55),0.45,1.9,0);aro(o,0.19,0.04,oxido,0.45,1.5,0,Math.PI/2);
    EV.p.puesto=grupo(null,o);EV.p.puesto.position.set(0.45,0.86,0.2);const r=rodete(EV.p.puesto);r.rotation.x=Math.PI/2;EV.p.giro=r;
    EV.p.tapa=grupo(null,o);cil(EV.p.tapa,0.34,0.34,0.07,oxido,1.3,0.25,0.5,0,0.2);
    EV.p.luzBomba=brillo(o,0x8fe0a0,-0.5,1.5,0,0.7);}
  // sello: el anillo, sobre una caja estanca
  {const o=grupo(EV_P.sello);caja(o,0.5,0.22,0.36,ama,0,0.11,0);EV.p.sello=grupo(null,o);aro(EV.p.sello,0.14,0.04,goma,0,0.26,0,Math.PI/2);brillo(EV.p.sello,0xffc060,0,0.5,0,0.8);}
  // palanca de partida
  {const o=grupo(EV_P.palanca);modelo(o,"tablero",[2,2.05,0.4],1.1,0,0,-Math.PI/2);const l=grupo(null,o);l.position.set(0.82,1.4,0.5);modelo(l,"palanca",[0.2,0.34,0.05],0,0,0,-Math.PI/2);EV.p.palanca=l;
    EV.p.luzNo=brillo(o,0xffb050,0.8,2.2,0,0.8);EV.p.luzSi=brillo(o,0x8fe0a0,0.8,2.2,0,0.8);}
  // lo de Marisol: su bitácora sobre un cajón, botiquín y repuestos
  {const o=grupo(EV_P.bitacora);modelo(o,"cajon",[1.3,0.6,0.75],0,0,-0.5,0.15);modelo(o,"bitacora",[0.42,0.05,0.3],0,0.62,-0.4,0.3);EV.p.bit=brillo(o,0xffe2a0,0,0.85,-0.4,0.8);}
  {const o=grupo(evDe(41.2,0.62,EQ_.pasillo));modelo(o,"botiquin",[0.8,0.62,0.2],0,1.1,0,0);}
  {const o=grupo(evDe(2.4,1.2,EQ_.pasillo));modelo(o,"cajon",[1.3,0.6,0.75],0,0,0,0.3);modelo(o,"cajon",[1.3,0.6,0.75],1.5,0,0.1,-0.1);modelo(o,"cajon",[1.3,0.6,0.75],0.6,0.62,0.05,0.5);}
  {const o=grupo(evDe(22,0.66,EQ_.pasillo));modelo(o,"fusibles",[0.86,1.5,0.26],0,0.3,0,0);modelo(o,"redhumeda",[0.9,1,0.2],2.4,0,0,0);}
  EV.p.premio=grupo(EV_P.premio);modelo(EV.p.premio,"cajon",[1.3,0.6,0.75],0,0,0,0.2);brillo(EV.p.premio,0x8fe0a0,0,1,0,1.6);
  // la llave de salida, en la calle: hay que sostenerla mientras la bomba vacía el pozo
  {const o=grupo(EV_P.llave);o.position.z+=0.75;cil(o,0.2,0.2,0.7,TUBO_,0,0.2,0);aro(o,0.24,0.05,oxido,0,0.5,0,Math.PI/2);cil(o,0.16,0.16,2,TUBO_,1.1,0.2,0,0,Math.PI/2);cil(o,0.05,0.05,0.5,fierro,0,0.75,0);
    const v=EV.p.llave=grupo(null,o);v.position.y=1.02;aro(v,0.42,0.04,rojo,0,0,0,Math.PI/2);cil(v,0.07,0.07,0.14,bronce,0,0,0);for(let i=0;i<3;i++)cil(v,0.024,0.024,0.82,rojo,0,0,0).rotation.set(Math.PI/2,0,i*Math.PI/3);
    EV.p.luzLlave=brillo(o,0xffb050,0,1.5,0,1.2);}
  // lo de Marín, junto a la bitácora: su caja con el nombre en cinta, la llave francesa y una goma con el sello a medio cortar, con el cuchillo todavía adentro
  {const o=grupo(evDe(34.4,2.7,EQ_.pasillo));caja(o,0.62,0.26,0.3,rojo,0,0.13,0,0.2);cil(o,0.018,0.018,0.4,fierro,0,0.33,0,0,Math.PI/2);
    const c=mkCanvas(256,64),x=c.getContext("2d");x.fillStyle="#cfc6a8";x.fillRect(0,0,256,64);x.fillStyle="#22201c";x.font="bold 42px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("MARÍN",128,34);
    pon(o,new THREE.PlaneGeometry(0.42,0.105),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:0.9}),0.03,0.15,0.156,0,0.2);
    caja(o,0.44,0.02,0.07,fierro,0.62,0.012,0.12,0.7);cil(o,0.06,0.06,0.03,fierro,0.79,0.015,-0.02);
    cil(o,0.34,0.34,0.02,goma,0.5,0.012,0.72,0,0,24);const a=pon(o,new THREE.TorusGeometry(0.17,0.012,6,20,3.5),tabla,0.5,0.026,0.72,Math.PI/2);a.castShadow=false; // el corte llega hasta la mitad
    caja(o,0.2,0.012,0.03,bronce,0.6,0.04,0.86,0.9);caja(o,0.13,0.03,0.035,tabla,0.71,0.04,0.99,0.9);}
  evGrieta(g,oxido);
  {const mano=()=>{const m=new THREE.Group(),o=rodete(m);o.rotation.x=Math.PI/2;return{malla:m,asa:[0.36,0,0]};};EV.mano=mano;EV.manos={tp:mano(),fp:mano()};}
  evFundir(g);scene.add(g);return g;
}

/* ---- usar ---- */
const evTitulo=que=>que==="bomba"?"CENTRAR EL RODETE":"SECUENCIA DE PARTIDA";
function evUsar(que,dato){
  if(enRed){misionPide("estanque",que,dato);return;}
  const e=EV.e,j=players[0],r=estanqueUsar(e,j,que,dato);
  if(r===null){
    const w=e.trabajos.get(j.id);
    minijuegoAbrir(w.juego,evTitulo(que),k=>mjTecla(w.juego,k),()=>e.trabajos.delete(j.id),"estanque");
  }else if(typeof r==="string")toast(EV_NO[r],"#ffb347");
  else{estanqueRuido(r);evContar(r);}
}
function evBitacora(){
  EV.e.leida=true;if(enRed)misionPide("estanque","bitacora");
  radio("BITÁCORA DE MARISOL · «EL AGUA NO SE BOTA, SE CAMBIA DE LADO»",
    "Soy Marisol, operadora de la cámara tres. Queda agua para dos piscinas a la mitad. Saqué el rodete para que nadie bombeara sin saber, y se me cayó en la piscina B. El sello quedó en el pilar de la A, seco. La bomba está en el fondo de la A.","#ffe2a0","MARISOL · BITÁCORA");
  estanqueGuardar();
}
function evPremio(){
  const P=EQ_.premio,b=enMano();if(!b)return;
  const id=darUna(b,P.armas),L=[...darBotin(b,P.da),...darBotin(b,EQ_.destino[EV.e.destino]?.da||{}),...darBotin(b,tirarBotin(P.tabla,P.tiradas,simRnd))];
  if(id&&id!=="lleno")L.unshift(ARMAS[id].nombre);
  if(!L.length){toast("NO TE CABE NADA · DEJA ALGO Y VUELVE","#ffb347");return;}
  EV.e.premio=true;recogido(L);sfx("recoge");estanqueGuardar();
}
{
  const e=()=>EV.e,uso=(id,fn,si,txt,r)=>{const u={...EV_P[id],r:r||1.7,height:1.2,propia:true,fn,si};if(typeof txt==="function")Object.defineProperty(u,"txt",{get:txt});else u.txt=txt;EV.usos.push(u);};
  uso("compuertaA",()=>evUsar("compuertaA"),()=>!estanqueCorre(e()),"GIRAR · EL AGUA PASA DE B A A");
  uso("compuertaB",()=>evUsar("compuertaB"),()=>!estanqueCorre(e()),"GIRAR · EL AGUA PASA DE A A B");
  uso("sello",()=>evUsar("sello"),()=>!e().sello,"TOMAR EL SELLO");
  uso("rodete",()=>evUsar("rodete"),()=>estanqueRodete(e())&&estanqueVacia(e(),1),"LEVANTAR EL RODETE · CON LAS DOS MANOS");
  uso("bomba",()=>evUsar("bomba"),()=>!e().fase&&estanqueVacia(e(),0),()=>e().lleva.has(0)?"ARMAR LA BOMBA":"LA BOMBA · ESTÁ ABIERTA",2.2);
  uso("palanca",()=>evUsar("palanca"),()=>e().fase<2,"PALANCA · PARTIR LA BOMBA");
  uso("bitacora",evBitacora,()=>true,"LEER LA BITÁCORA DE MARISOL");
  uso("grieta",()=>evUsar("grieta"),()=>e().fase===5&&e().av<1&&e().en===null,"PONERTE EN LA GRIETA, EN SU LUGAR",2);
  uso("grieta",()=>evUsar("grieta","grieta"),()=>e().fase===5&&e().oida&&!e().destino,"DEJARLO TAPANDO LA GRIETA   ·   Q · CERRAR LA LLAVE",3);EV.usos.at(-1).alt=()=>evUsar("grieta","cierra");
  uso("radio",()=>evUsar("radio"),()=>e().fase===5&&e().av>=1,()=>e().oida?"OÍRLA OTRA VEZ":"LEVANTAR SU RADIO",1.6);
  uso("premio",evPremio,()=>e().fase===3&&!e().premio,"ABRIR · LO QUE DEJARON JUNTO A LA ESCALERA");
}

/* ---- partir (la primera vez que corre el juego) ---- */
function estanqueEmpezar(){
  EV.listo=true;EV.on=true;
  const q=conPide()&&conPruebaPozo(conPide()); // ?mision=bombeo…: no se guarda
  EV.e=q||nuevoEstanque(!redAjena()&&!/[?&]reiniciaEstanque/.test(location.search)?GS.load()?.estanque:null);
  for(const u of EV.usos){const i=USE.indexOf(u);if(i>=0)USE.splice(i,1);}
  if(EV.on)USE.push(...EV.usos);
  evMalla();
}

/* ---- contar lo que pasó ---- */
function evContar(L){
  for(const ev of L){
    const mio=aguaSuceso(ev);if(mio&&ev.t!=="revienta"&&ev.t!=="compuerta")continue;
    if(ev.t==="compuerta"){toast("LA COMPUERTA CRUJE · EL AGUA CAMBIA DE PISCINA","#83ffd7");sfx("clava");sfx("boom");}
    else if(ev.t==="sello"){toast("SELLO DE LA BOMBA","#9dffc9");sfx("recoge");estanqueGuardar();}
    else if(ev.t==="carga"){toast("RODETE · LLÉVALO A LA BOMBA DE LA PISCINA A","#e8dcc0");sfx("recoge");}
    else if(ev.t==="armada"){radio("BOMBA ARMADA · LA PARTIDA ESTÁ EN EL PILAR DE LA B","Bomba armada. La palanca está en el pilar de la B, a unos metros de él. No vayan a...","#83ffd7");sfx("interact");estanqueGuardar();}
    else if(ev.t==="falla"){toast("SE TE ZAFÓ · EL GOLPE SE OYÓ ARRIBA","#ff8a5a");sfx("plaf");}
    else if(ev.t==="corta")toast("LO DEJASTE A MEDIAS","#ffb347");
    else if(ev.t==="revienta"){if(!ev.mal)radio("¡SE ABRIÓ LA PARED! · SAL A LA CALLE","Estaba tapando una grieta con el cuerpo. ¡Sal de ahí, ahora!","#ff5060");sfx("boom");}
    else if(ev.t==="ahogo"){hurt(EQ_.ahogo.dano);toast("TE AHOGAS · SUBE","#ff5060");}
    else if(ev.t==="apagada")toast("LA BOMBA SE CORTÓ · PUEDES PARTIRLA DE NUEVO","#e8dcc0");
    else if(ev.t==="grieta"){const d=Math.hypot(st.x-esqX(EQ_.grieta.u),st.z-esqZ(EQ_.grieta.v));if(d<60){sfx("chapoteo",{v:1.5*clamp(1.2-d/60,0,1)});sfx("gorgoteo",{v:clamp(1.2-d/60,0,1)});}estanqueGuardar();}
    else if(ev.t==="afuera")radio("LA CALLE SE INUNDÓ · LA LLAVE LA SECA","Con agua no lo van a ver venir. La llave de la escalera seca la calle: uno la gira, el resto lo aleja.","#ffb347");
    else if(ev.t==="voto"){
      if(enRed&&ev.j!==red.id){if(ev.primero)toast(misNombre(ev.j)+" VOTÓ QUÉ HACER CON ÉL · VOTA JUNTO A LA GRIETA","#ffe2a8",true);}
      else if(enRed)toast("VOTASTE · "+EV_LADO[ev.id][0],"#9dffc9",true);
    }
    else if(ev.t==="andando"){
      if(ev.id==="grieta")toast("SE QUEDA TAPANDO · PM-01 TIENE AGUA","#83ffd7",true);
      else{sfx("clava");sfx("tapa",{v:0.6});toast("LLAVE CERRADA · DESCANSA","#e8dcc0",true);}
      rubenDice("bo_fin",true);if(CON.p.fase===CON_FASE.hecha)viaPasable();
      addXP(enRed?ev.xp[red.id]||0:EQ_.xp);sfx("boom");estanqueGuardar();
    }
  }
}

/* ---- panel ---- */
// qué se hace con él: título y lo que trae, a la vista antes de votar
const EV_LADO={grieta:["DEJARLO TAPANDO","PM-01 tiene agua todos los días y los cartuchos que limpia Catalina duran el doble. Él sigue ahí, y a veces sube."],
  cierra:["CERRAR LA LLAVE","Él descansa y no vuelve. PM-01 queda solo con lo que juntó, y no eran los únicos que tomaban de esa agua."]};
const evVoto=document.createElement("div");evVoto.id="votoAgua";evVoto.className="votoSala";evVoto.hidden=true;
evVoto.innerHTML='<h3>¿QUÉ HACEN CON ÉL?</h3>'+EQ_LADOS.map(k=>'<p><b></b><span>'+EV_LADO[k][1]+'</span></p>').join("")+'<small></small>';stage.append(evVoto);
const evVotoTit=[...evVoto.querySelectorAll("b")],evVotoNota=evVoto.querySelector("small");
function evVotoPanel(){
  const e=EV.e,p=EV_P.grieta,ver=EV.on&&e.fase===5&&e.oida&&st.y<-6&&escenas.current==="superficie"&&Math.hypot(st.x-p.x,st.z-p.z)<6;
  if(evVoto.hidden===ver)evVoto.hidden=!ver;if(!ver)return false;
  const V=[...e.votos.values()],n=enRed?red.jugadores.length:1;
  EQ_LADOS.forEach((k,i)=>{const q=V.filter(v=>v===k).length;wT(evVotoTit[i],EV_LADO[k][0]+(n>1&&q?" · "+q:""));});
  wT(evVotoNota,n<2?"SE DECIDE UNA SOLA VEZ":V.length?"VOTARON "+V.length+" DE "+n+" · "+Math.ceil(e.votoT)+" S":"VOTA TODA LA SALA · SI EMPATAN, DECIDE "+misNombre(red.jugadores[0].id));
  return true;
}
const evEl=document.createElement("div");evEl.id="estanque";evEl.hidden=true;
evEl.innerHTML='<h3></h3><p><b>AGUA</b><span></span></p><p><b>BOMBA</b><span></span></p><small></small>';
stage.append(evEl);
const evPozoCerca=()=>EV.e.fase===5?60:34;
const evTit=evEl.querySelector("h3"),[evAgua,evBomba]=evEl.querySelectorAll("span"),evNota=evEl.querySelector("small");
const evNivel=n=>["SECA","A MEDIAS","LLENA"][n];
function evPanel(){
  const e=EV.e,h=EQ_.hoyo,ver=!evVotoPanel()&&EV.on&&e.fase!==3&&Math.hypot(st.x-(h.x0+h.x1)/2,st.z-(h.z0+h.z1)/2)<evPozoCerca();
  if(evEl.hidden===ver)evEl.hidden=!ver;
  if(!ver)return;
  wT(evTit,"AGUA · CÁMARA 3"+(e.fase===2?" · SE INUNDA":""));
  if(e.fase===4){
    wT(evAgua,e.vencido?"BAJANDO":estanqueSeca(e)?"CALLE SECA":"CALLE INUNDADA");wT(evBomba,e.bomba===false?"SIN PARTIR":"ANDANDO");
    wT(evNota,e.vencido?"DEJÓ DE PELEAR":estanqueSeca(e)?"SE ARRASTRA · DENLE EN LA CARA":e.hay?"GIRANDO LA LLAVE":"LA LLAVE, JUNTO A LA ESCALERA, SECA LA CALLE");return;
  }
  if(e.fase===5){
    wT(evAgua,e.av>=1||e.en!==null?"QUIETA":"ENTRANDO");wT(evBomba,"ANDANDO");
    wT(evNota,e.av<1?e.en===null?"VUELVAN A LA GRIETA, ABAJO":e.en===0?"AGUANTA":"ALGUIEN LA ESTÁ TAPANDO":e.oida?"DECIDAN QUÉ HACER CON ÉL":"DEJÓ ALGO JUNTO A LA GRIETA");return;
  }
  wT(evAgua,"A "+evNivel(e.nivel)+" · B "+evNivel(2-e.nivel));
  wT(evBomba,e.fase?"ARMADA":(e.sello?"SELLO ✓":"SIN SELLO")+" · "+(e.lleva.has(0)?"LLEVAS EL RODETE":"SIN RODETE"));
  wT(evNota,e.fase===2?"SAL A LA CALLE POR LA ESCALERA":e.fase===1?"PARTE LA BOMBA DESDE EL PILAR DE LA B":!e.leida?"BUSCA LA BITÁCORA EN EL PASILLO":
    e.lleva.has(0)?"ARMA LA BOMBA EN EL FONDO DE LA A, SECA":"CAMBIA EL AGUA DE PISCINA CON LOS VOLANTES");
}

/* ---- un cuadro (lo llama el bucle) ---- */
function updEstanque(dt,inp){
  if(!started)return;
  if(!EV.listo)estanqueEmpezar();
  const e=EV.e,h=EQ_.hoyo,cerca=escenas.current==="superficie"&&Math.hypot(st.x-(h.x0+h.x1)/2,st.z-(h.z0+h.z1)/2)<170;
  EV.g.visible=cerca;viaVer();updAgua(dt);
  if(!paused&&EV.on&&!enRed){
    const L=estanquePaso(e,dt);estanqueRuido(L);evContar(L);
    if(MJ.g&&MJ.dueno==="estanque"&&!e.trabajos.has(0))minijuegoCerrar();
  }
  if(!paused&&cerca&&!enRed){ // en red, nadar es parte de redPaso
    if(estanqueNada(e,st,dt,inp.jumpHeld)&&EV.on&&ciclo.on)ciclo.aire.cartucho.seg=Math.max(0,ciclo.aire.cartucho.seg-EQ_.ahogo.filtro*dt);
  }
  const lleva=EV.on&&e.lleva.has(0)&&!st.inmovil;
  EV.bulto=lleva?EV.manos.tp:null;
  if(enRed&&!paused&&cerca&&ciclo.on&&estanqueAguaEn(e,st.x,st.y,st.z)!==null)ciclo.aire.cartucho.seg=Math.max(0,ciclo.aire.cartucho.seg-EQ_.ahogo.filtro*dt);
  if(lleva){if(!enRed)st.peso=(backpack.weight()+avanzadaKilos()+estanqueKilos())/backpack.maxWeight();if(!CUERPO.bulto)cargarBulto(CUERPO,null);
    if(AVZ.enManos){if(AVZ.enManos.fp!==EV.manos.fp)EV.fpBase=AVZ.enManos.fp;AVZ.enManos.fp=EV.manos.fp;}}
  else{if(CUERPO.bulto===EV.manos.tp)_cargarBultoBase(CUERPO,null);if(AVZ.enManos&&AVZ.enManos.fp===EV.manos.fp)AVZ.enManos.fp=EV.fpBase;}
  evPanel();
  if(!cerca)return;
  EV.t+=dt;const P=EV.p;
  P.olas.offset.set(EV.t*0.013,EV.t*0.021);P.hebra.offset.y=EV.t*1.9%1;
  const sobre=Math.max(estanqueAgua(e,0),estanqueAgua(e,1)),inunda=EV.on&&estanqueCorre(e)&&sobre>EQ_.pasillo;
  P.aguaA.position.y=estanqueAgua(e,0);P.aguaB.position.y=estanqueAgua(e,1);P.aguaA.visible=P.aguaB.visible=!inunda;
  P.inunda.visible=inunda;P.inunda.position.y=sobre;
  P.balsa.forEach((o,i)=>o.position.y=e.balsa[i]);
  for(const [id,i] of [["compuertaA",0],["compuertaB",1]]){const m=EQ_.balsa[i?2-e.nivel:e.nivel];if(Math.abs(m-e.balsa[i])>0.02&&e.fase<2)P.volante[id].rotation.y+=dt*3;}
  P.rodete.visible=estanqueRodete(e);P.rodeteLuz.visible=estanqueVacia(e,1);
  P.puesto.visible=e.fase>0;P.tapa.visible=e.fase===0;if(e.fase>1)P.giro.rotation.z+=dt*9;
  P.luzBomba.visible=e.fase>1;P.sello.visible=!e.sello;
  P.palanca.rotation.z=e.fase>1?2.2:0.3;P.luzNo.visible=e.fase===1;P.luzSi.visible=e.fase>1;
  P.fuga.visible=!e.rota||e.fase===5&&(e.en!==null||e.av>=1);P.chorro.visible=e.rota&&e.fase!==3&&!(e.fase===5&&(e.en!==null||e.av>=1))&&!(inunda&&sobre>EQ_.fondo+5.5);P.luzLlave.visible=e.fase===4;if(e.hay)P.llave.rotation.y+=dt*0.7;
  if(e.fase!==3&&(EV.ruido-=dt)<0){EV.ruido=e.rota?0.7:2.2;const d=Math.hypot(st.x-esqX(EQ_.grieta.u),st.y-EQ_.fondo,st.z-esqZ(23));if(d<24){sfx("chapoteo",{v:(e.rota?0.8:0.25)*(1-d/24)});if(!inunda)puff(esqX(EQ_.grieta.u)+simRR(-1,1),Math.max(EQ_.fondo,estanqueAgua(e,1))+0.1,esqZ(22),e.rota?14:3,0xb8c8be,e.rota?3:1,1.6);}}
  P.bit.visible=!e.leida;P.premio.visible=e.fase===3&&!e.premio;
}
