/* Metrorunners · js/juego/estanque-vista.js — la Cámara de Bombeo 3 en pantalla: balsas, la bomba, la palanca, piezas, puntos de uso, radio,
   panel y guardado. Las reglas están en estanque.js; en red las corre el servidor (js/core/red-misiones.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const EV={via:null,ruido:0,on:false,listo:false,e:nuevoEstanque(),g:null,p:null,usos:[],manos:null,t:0,acum:0};
const EV_NO={ya:"YA ESTÁ LISTO",rodete:"LE FALTA EL RODETE · ESTÁ ABAJO, EN LA PISCINA SECA",manos:"TIENES LAS MANOS OCUPADAS",falta:"LA BOMBA NO TIENE RODETE · ESTÁ ABAJO, EN LA PISCINA SECA"};
// lo que se lleva en las manos va por el mismo camino que las piezas (piezas-alza.js). baja: con el rodete acostado, lo que su centro queda sobre el piso · piso: dónde se toma acostado
const EV_RODETE={id:"rodete",kg:EQ_.rodetePeso,baja:0.05,piso:[0.29,0.13,0.17]};
const _cargarBultoBase=cargarBulto;
cargarBulto=(K,m)=>_cargarBultoBase(K,m||(K===CUERPO?PZV.bulto:null));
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
    else if(c.isMesh&&!c.material.transparent&&!c.material.vertexColors&&(!c.material.map||c.material.txsv))(por.get(c.material)||por.set(c.material,[]).get(c.material)).push(c);
  }
  for(const [m,L] of por){
    if(L.length<2)continue;
    const pos=[],nor=[],uv=[];
    for(const c of L){c.updateMatrix();const g=c.geometry.toNonIndexed().applyMatrix4(c.matrix);pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);if(g.attributes.uv)uv.push(...g.attributes.uv.array);o.remove(c);}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));if(uv.length*3===pos.length*2)g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
    const r=new THREE.Mesh(g,m);r.castShadow=r.receiveShadow=true;o.add(r);
  }
}
/* ---- el tramo inundado del túnel (tunel-l5.js): agua detrás de un tablado; al secarse quedan bengalas gastadas, iguales a las de la intro ---- */
function viaArma(){
  const V=CN_.via,fin=CN_.largo+CN_.camara.largo,g=EV.via=new THREE.Group(),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),R=aRand(4141),mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85});
  const varios=(geo,m,L)=>{const o=new THREE.InstancedMesh(geo,m,L.length);L.forEach(([p,r,s],i)=>o.setMatrixAt(i,m4.compose(new THREE.Vector3(...p),q.setFromEuler(e.set(...r)),new THREE.Vector3(...s))));o.computeBoundingSphere();o.receiveShadow=true;return o;};
  const seco=g.seco=new THREE.Group(),mojado=g.mojado=new THREE.Group(),cubo=new THREE.BoxGeometry(1,1,1),x=conX(V.lado),w=2*V.medio;g.add(seco,mojado);
  const a=new THREE.Mesh(new THREE.PlaneGeometry(w,V.largo-1.1),EV.p.aguaLisa);a.rotation.x=-Math.PI/2;a.position.set(x,V.agua,conZ(fin+V.largo/2+0.55));a.renderOrder=2;mojado.add(a);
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
  const g=EV.g=new THREE.Group(),C=EQ_,mat=(c,r=0.75,m=0.3)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m}),viejo=(c,v=1,r=0.75,m=0.3)=>metalViejo(mat(c,r,m),v);
  const fierro=viejo(0x4a5054),oxido=viejo(0x6a4a34,1,0.85),tambor=mat(0x2e5a78,0.5,0.05),tabla=mat(0x6a5238,0.9,0),rojo=viejo(0x8a3426,2,0.65),VERDE=viejo(0x3c5c50,1,0.6),goma=mat(0x17191c,0.9,0),bronce=mat(0x9a7638,0.36,0.85),crema=mat(0xbab49e,0.6,0.1);
  const pon=(p,geo,m,x,y,z,rx,ry,rz)=>{const r=new THREE.Mesh(geo,m);r.position.set(x,y,z);r.rotation.set(rx||0,ry||0,rz||0);r.castShadow=r.receiveShadow=true;p.add(r);return r;};
  const caja=(p,w,h,d,m,x,y,z,ry)=>pon(p,cajaBisel(w,h,d),m,x,y,z,0,ry,0);
  const cil=(p,r0,r1,h,m,x,y,z,rx,rz,n)=>pon(p,new THREE.CylinderGeometry(r0,r1,h,n||20),m,x,y,z,rx,0,rz);
  const aro=(p,r,t,m,x,y,z,rx)=>pon(p,new THREE.TorusGeometry(r,t,12,36),m,x,y,z,rx||0);
  const grupo=(q,p)=>{const o=new THREE.Group();if(q)o.position.set(q.x,q.y,q.z);(p||g).add(o);return o;};
  const brillo=(p,col,x,y,z,t)=>{const l=glow(col,t,t,0.6);l.position.set(x,y,z);p.add(l);return l;};
  // modelos de tools/blender/torre.py (ya cargados: no pesan de nuevo); si faltan, una caja del mismo porte
  const GEO={};
  const modelo=(p,id,medida,x,y,z,ry)=>{
    if(!hasModel("prop_"+id))return caja(p,...medida,fierro,x,y+medida[1]/2,z,ry);
    const G=GEO[id]||(GEO[id]=glbGeometry("prop_"+id));return conLOD(pon(p,G,matPiel(G,false),x,y,z,0,ry,0));
  };
  EV.p={};
  // agua: una por piscina y otra para cuando rebalsa los pasillos
  EV.p.olas=evOlas();
  EV.p.aguaLisa=new THREE.MeshStandardMaterial({color:0x0f2f2c,roughness:0.06,metalness:0.55,transparent:true,opacity:0.82,normalMap:EV.p.olas,normalScale:new THREE.Vector2(0.55,0.55),envMapIntensity:1.6,depthWrite:false});
  const aguaM=evaMaterial(EV.p.olas),agua=(u0,u1,v0,v1)=>{const m=pon(g,new THREE.PlaneGeometry(u1-u0,v1-v0),aguaM,esqX((u0+u1)/2),0,esqZ((v0+v1)/2),-Math.PI/2);m.castShadow=false;m.renderOrder=2;return m;};
  EV.p.aguaA=agua(2,18,4,23.5);EV.p.aguaB=agua(26,42,4,23.5);EV.p.inunda=agua(0.5,43.5,0.5,23.5);
  // balsas: tablero de tablas sueltas sobre tres tambores, amarrado con cuerda
  EV.p.balsa=["a","b"].map(id=>{const B=ESQ.balsas[id],o=grupo(null),R=aRand(id==="a"?5:6);o.position.set(esqX(B.u0+4),0,esqZ(13));
    for(let i=0;i<18;i++)caja(o,0.4,0.09,2.1+R()*0.12,tabla,-3.78+i*0.445,-0.05,(R()-0.5)*0.06,(R()-0.5)*0.03);
    for(const z of [-0.8,0.8])caja(o,7.9,0.08,0.14,oxido,0,-0.14,z);
    for(const x of [-3,-1,1,3]){cil(o,0.3,0.3,1.9,tambor,x,-0.45,0,Math.PI/2);for(const z of [-0.6,0.6])aro(o,0.31,0.025,goma,x,-0.45,z);}
    for(const x of [-3.9,3.9])cil(o,0.05,0.05,0.5,fierro,x,0.2,0.95);
    return o;});
  // el volante de la sala: abre el rebalse y la cámara se vacía más rápido
  {const o=grupo(EV_P.valvula);cil(o,0.085,0.085,0.9,VERDE,0,0.45,0);cil(o,0.24,0.26,0.07,oxido,0,0.035,0);cil(o,0.15,0.15,0.05,oxido,0,0.82,0);
    for(let i=0;i<6;i++)cil(o,0.018,0.018,0.05,fierro,Math.cos(i*1.047)*0.2,0.085,Math.sin(i*1.047)*0.2,0,0,6);
    const v=EV.p.volante=grupo(null,o);v.position.y=1.0;aro(v,0.36,0.024,rojo,0,0,0,Math.PI/2);cil(v,0.06,0.07,0.12,bronce,0,0,0);cil(v,0.016,0.016,0.16,fierro,0,0.07,0);
    for(let i=0;i<5;i++){const a=i*1.2566;cil(v,0.014,0.02,0.33,rojo,Math.cos(a)*0.19,0,Math.sin(a)*0.19).rotation.set(0,-a,Math.PI/2);}}
  // rodete: disco, álabes curvos y cubo
  const rodete=p=>{const o=grupo(null,p);cil(o,0.36,0.36,0.05,bronce,0,0.03,0,0,0,20);cil(o,0.09,0.11,0.2,bronce,0,0.15,0);
    for(let i=0;i<7;i++){const a=i/7*6.283;caja(o,0.25,0.13,0.022,bronce,Math.cos(a)*0.2,0.11,-Math.sin(a)*0.2,a+0.7);}aro(o,0.34,0.025,bronce,0,0.18,0,Math.PI/2);return o;};
  EV.p.rodete=grupo(EV_P.rodete);rodete(EV.p.rodete);EV.p.rodeteLuz=brillo(EV.p.rodete,0xffc060,0,0.5,0,1.2);
  // bomba: sobre su dado de hormigón, el caracol abierto hacia el que llega, el motor con sus aletas y el tubo que sube (esqCano, js/mundo/estanque.js)
  {const o=grupo(evDe(21.6,12.4,EQ_.pasillo)),x=-0.35,y=0.95;
    caja(o,2.6,0.2,1.06,mat(0x6a6860,0.95,0),0,0.1,0);caja(o,2.3,0.09,0.8,oxido,0,0.24,0);for(const a of [-1.05,1.05])for(const b of [-0.32,0.32])cil(o,0.03,0.03,0.09,fierro,a,0.32,b,0,0,6);
    aro(o,0.43,0.235,VERDE,x,y,0);cil(o,0.44,0.44,0.16,VERDE,x,y,-0.17,Math.PI/2,0,36);aro(o,0.43,0.05,oxido,x,y,0.2);for(let i=0;i<10;i++){const a=i*0.6283;cil(o,0.02,0.02,0.06,fierro,x+Math.cos(a)*0.43,y+Math.sin(a)*0.43,0.25,Math.PI/2,0,6);}
    cil(o,0.21,0.21,0.5,VERDE,x,1.55,0.05);aro(o,0.235,0.04,oxido,x,1.5,0.05,Math.PI/2);caja(o,0.5,0.45,0.3,VERDE,x,0.42,-0.05);
    cil(o,0.34,0.34,1,VERDE,0.72,0.9,-0.02,0,Math.PI/2,28);for(let i=0;i<11;i++)aro(o,0.345,0.014,fierro,0.3+i*0.084,0.9,-0.02).rotation.y=Math.PI/2;cil(o,0.3,0.34,0.14,oxido,1.28,0.9,-0.02,0,-Math.PI/2,28);
    caja(o,0.3,0.2,0.24,fierro,0.72,1.3,-0.02);caja(o,0.8,0.5,0.34,oxido,0.72,0.5,-0.02);cil(o,0.018,0.018,1.3,goma,0.95,0.72,-0.42,0.5,0,8);
    // las dos agujas: presión y motor
    EV.p.aguja=[0,1].map(i=>{const q=grupo(null,o);q.position.set(0.52+i*0.34,1.52,0.02);cil(q,0.1,0.1,0.05,fierro,0,0,0,Math.PI/2,0,24);cil(q,0.085,0.085,0.008,crema,0,0,0.027,Math.PI/2,0,24);cil(q,0.014,0.014,0.2,bronce,0,-0.16,0);const n=grupo(null,q);n.position.z=0.034;caja(n,0.008,0.07,0.004,rojo,0,0.028,0);return n;});
    EV.p.puesto=grupo(null,o);EV.p.puesto.position.set(x,y,0.12);const r=rodete(EV.p.puesto);r.rotation.x=Math.PI/2;EV.p.giro=r;
    EV.p.tapa=grupo(null,o);{const t=cil(EV.p.tapa,0.44,0.44,0.05,VERDE,-1.02,0.42,0.42,Math.PI/2-0.2,0,36);t.rotation.order="XYZ";}
    EV.p.luzBomba=brillo(o,0x8fe0a0,0.72,1.5,0.1,0.5);EV.p.bomba=o;}
  // la palanca: un tablero bajo que mira hacia él, con la palanca al costado y su ampolleta
  {const o=grupo({x:esqX(25.42),y:EQ_.pasillo,z:esqZ(10.6)});caja(o,0.5,0.9,0.86,VERDE,0.06,0.45,0);const t=caja(o,0.56,0.05,0.94,fierro,0.04,0.98,0);t.rotation.z=-0.32;
    caja(o,0.014,0.5,0.6,fierro,-0.196,0.5,0);for(const [b,c] of [[-0.3,0x8a3426],[-0.18,0x3a6a4a],[-0.06,0xb08a30]])cil(o,0.026,0.026,0.03,mat(c,0.4,0.05),-0.02,1.03,b,0,-0.32,16);
    for(const b of [0.12,0.3]){const q=cil(o,0.07,0.07,0.03,crema,0.02,1.02,b,0,-0.32,24);q.rotation.z=-0.32;}
    const l=EV.p.palanca=grupo(null,o);l.position.set(-0.08,0.86,0.5);cil(l,0.05,0.05,0.1,fierro,0,0,0,Math.PI/2);cil(l,0.018,0.022,0.62,fierro,0,0.31,0);cil(l,0.032,0.032,0.16,rojo,0,0.66,0);
    EV.p.luzNo=brillo(o,0xffb050,0.05,1.14,-0.36,0.45);EV.p.luzSi=brillo(o,0x8fe0a0,0.05,1.14,-0.36,0.45);}
  // lo de Marisol: su bitácora sobre un cajón, botiquín y repuestos
  {const o=grupo(EV_P.bitacora);modelo(o,"cajon",[1.3,0.6,0.75],0,0,-0.5,0.15);modelo(o,"bitacora",[0.42,0.05,0.3],0,0.62,-0.4,0.3);EV.p.bit=brillo(o,0xffe2a0,0,0.85,-0.4,0.8);}
  {const o=grupo(evDe(41.2,0.62,EQ_.pasillo));modelo(o,"botiquin",[0.8,0.62,0.2],0,1.1,0,0);}
  {const o=grupo(evDe(2.4,1.2,EQ_.pasillo));modelo(o,"cajon",[1.3,0.6,0.75],0,0,0,0.3);modelo(o,"cajon",[1.3,0.6,0.75],1.5,0,0.1,-0.1);modelo(o,"cajon",[1.3,0.6,0.75],0.6,0.62,0.05,0.5);}
  {const o=grupo(evDe(22,0.66,EQ_.pasillo));modelo(o,"fusibles",[0.86,1.5,0.26],0,0.3,0,0);modelo(o,"redhumeda",[0.9,1,0.2],2.4,0,0,0);}
  EV.p.premio=grupo(EV_P.premio);modelo(EV.p.premio,"cajon",[1.3,0.6,0.75],0,0,0,0.2);brillo(EV.p.premio,0x8fe0a0,0,1,0,1.6);
  // lo de Marín, junto a la bitácora: su caja con el nombre en cinta, la llave francesa y una goma con el sello a medio cortar, con el cuchillo todavía adentro
  {const o=grupo(evDe(34.4,2.7,EQ_.pasillo));caja(o,0.62,0.26,0.3,rojo,0,0.13,0,0.2);cil(o,0.018,0.018,0.4,fierro,0,0.33,0,0,Math.PI/2);
    const c=mkCanvas(256,64),x=c.getContext("2d");x.fillStyle="#cfc6a8";x.fillRect(0,0,256,64);x.fillStyle="#22201c";x.font="bold 42px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("MARÍN",128,34);
    pon(o,new THREE.PlaneGeometry(0.42,0.105),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:0.9}),0.03,0.15,0.156,0,0.2);
    caja(o,0.44,0.02,0.07,fierro,0.62,0.012,0.12,0.7);cil(o,0.06,0.06,0.03,fierro,0.79,0.015,-0.02);
    cil(o,0.34,0.34,0.02,goma,0.5,0.012,0.72,0,0,24);const a=pon(o,new THREE.TorusGeometry(0.17,0.012,6,20,3.5),tabla,0.5,0.026,0.72,Math.PI/2);a.castShadow=false; // el corte llega hasta la mitad
    caja(o,0.2,0.012,0.03,bronce,0.6,0.04,0.86,0.9);caja(o,0.13,0.03,0.035,tabla,0.71,0.04,0.99,0.9);}
  {const mano=()=>{const m=new THREE.Group(),o=rodete(m);o.rotation.x=-Math.PI/2;o.position.z=0.05;return{malla:m,asa:[0.3,0.15,0.13],radio:0.025,parada:true};};EV.mano=mano;EV.manos={tp:mano(),fp:mano()};}
  evFundir(g);camArma(g);scene.add(g);return g;
}

/* ---- usar ---- */
function evUsar(que,dato){
  if(enRed){misionPide("estanque",que,dato);return;}
  const r=estanqueUsar(EV.e,players[0],que);
  if(typeof r==="string")toast(EV_NO[r],"#ffb347",true);else{estanqueRuido(r);evContar(r);}
}
function evBitacora(){
  EV.e.leida=true;if(enRed)misionPide("estanque","bitacora");
  radio("BITÁCORA DE MARISOL · «MIENTRAS DUERMA, EL AGUA NO SE VA»",
    "Soy Marisol, operadora de la cámara tres. Algo grande se metió en el desagüe de la piscina seca y se quedó dormido ahí, tapándolo con la espalda. Saqué el rodete de la bomba para que nadie la partiera, y se me cayó al lado suyo. Si bajan a buscarlo, bajen caminando. Oye.","#ffe2a0","MARISOL · BITÁCORA");
  estanqueGuardar();
}
function evPremio(){
  const P=EQ_.premio,b=enMano();if(!b)return;
  const id=darUna(b,P.armas),L=[...darBotin(b,P.da),...darBotin(b,EQ_.destino[EV.e.destino]?.da||{}),...darBotin(b,tirarBotin(P.tabla,P.tiradas,simRnd))];
  if(id&&id!=="lleno")L.unshift(ARMAS[id].nombre);
  if(!L.length){toast("NO TE CABE NADA · DEJA ALGO Y VUELVE","#ffb347",true);return;}
  EV.e.premio=true;recogido(L);sfx("recoge");estanqueGuardar();
}
{
  const e=()=>EV.e,uso=(id,fn,si,txt,r)=>{const u={...EV_P[id],r:r||1.7,height:1.2,propia:true,fn,si};if(typeof txt==="function")Object.defineProperty(u,"txt",{get:txt});else u.txt=txt;EV.usos.push(u);};
  uso("rodete",()=>evUsar("rodete"),()=>estanqueRodete(e()),"LEVANTAR EL RODETE · CON LAS DOS MANOS");
  uso("bomba",()=>evUsar("bomba"),()=>!e().fase,()=>e().lleva.has(0)?"MONTAR EL RODETE":"LA BOMBA · LE FALTA EL RODETE",1.9);
  uso("palanca",()=>evUsar("palanca"),()=>e().fase<2&&!e().tira,()=>e().fase?"TIRAR LA PALANCA":"LA PALANCA DE LA BOMBA",1.5);
  uso("bitacora",evBitacora,()=>true,"LEER LA BITÁCORA DE MARISOL");
  uso("radio",()=>evUsar("radio"),()=>e().fase===3&&e().destino==="grieta",()=>e().oida?"OÍRLA OTRA VEZ":"LEVANTAR SU RADIO",1.4);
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
const evAqui=()=>enPozo(st.x,st.z,14)&&escenas.current==="superficie"; // con compañeros, los avisos también le llegan a quien está lejos
function evContar(L){
  for(const ev of L){
    if(camSuceso(ev))continue;if(aguaSuceso(ev)&&ev.t!=="revienta")continue;
    if(ev.t==="carga")pzpDice("EL RODETE · LLÉVALO ARRIBA, A LA BOMBA DE LA SALA DEL MEDIO","#e8dcc0");
    else if(ev.t==="armada"){radio("LA BOMBA QUEDÓ ARMADA · FALTA TIRAR LA PALANCA","Con eso parte. Cuando tiren la palanca, la presión lo va a sacar de ahí. Tengan el arma a mano.","#83ffd7");sfx("interact");estanqueGuardar();}
    else if(ev.t==="oyo"){const q=evDe(EQ_.desague.u,EQ_.desague.v,EQ_.fondo);sfxEn("ruge",q,60,1);sfxEn("cruje",q,60,1.2);if(evAqui()&&ev.toca)toast("DORMIDO NO LE ENTRAN LAS BALAS · SÁCALO CON LA BOMBA","#ff8a5a",true);else if(evAqui()&&st.y<EQ_.pasillo-0.5)toast("TE OYÓ · ALÉJATE DE SU BRAZO","#ff8a5a",true);}
    else if(ev.t==="tira"){EV.tira=0;const q=EV_P.bomba;sfxEn("interact",EV_P.palanca,40,1.2);sfxEn("gas",q,70,0.8);audDesde(q,()=>{tone(38,96,EQ_.tira,"sawtooth",0.07);tone(57,150,EQ_.tira,"sine",0.06);_noiseBurst(EQ_.tira,240,"lowpass",0.8,0.1,900);},60);if(evAqui())toast("LA PRESIÓN SUBE · MIRA EL DESAGÜE","#ffe2a8",true);}
    else if(ev.t==="traga"){const q={x:ev.x,y:ev.h,z:ev.z};puff(q.x,q.y+0.1,q.z,26,CAM_AGUA[1],3.5,4,9,0.6);camOye("chapoteo",q,1.2);}
    else if(ev.t==="revienta"){toast("LA PRESIÓN LO ARRANCÓ · QUÉDATE ARRIBA DEL AGUA","#ff7a5a",true);const q=evDe(EQ_.desague.u,EQ_.desague.v,EQ_.fondo);for(const k of ["boom","chapoteo","ruge"])sfxEn(k,q,80,1.4);puff(q.x,q.y+1.6,q.z-1,60,CAM_AGUA[1],9,7,12,0.9);}
    else if(ev.t==="apagada")toast("LA BOMBA SE CORTÓ · PUEDES PARTIRLA DE NUEVO","#e8dcc0",true);
    else if(ev.t==="andando"){
      sfxEn("tapa",evDe(EQ_.desague.u,EQ_.desague.v,EQ_.fondo),80,1.2);toast("LA PRESIÓN PEGÓ LA TAPA · PM-01 TIENE AGUA","#83ffd7",true);
      rubenDice("bo_fin",true);if(CON.p.fase===CON_FASE.hecha)viaPasable();
      addXP(enRed?ev.xp[red.id]||0:EQ_.xp);sfxEn("boom",EV_P.bomba,80);estanqueGuardar();
    }
  }
}

/* ---- panel ---- */
const evEl=document.createElement("div");evEl.id="estanque";evEl.hidden=true;
evEl.innerHTML='<h3></h3><p><b>BOMBA</b><span></span></p><p><b>ÉL</b><span></span></p><small></small>';
stage.append(evEl);
const evTit=evEl.querySelector("h3"),[evUno,evDos]=evEl.querySelectorAll("span"),[evA,evB]=evEl.querySelectorAll("b"),evNota=evEl.querySelector("small");
function evPanel(){
  const e=EV.e,h=EQ_.hoyo,ver=EV.on&&e.fase!==3&&Math.hypot(st.x-(h.x0+h.x1)/2,st.z-(h.z0+h.z1)/2)<34;
  if(evEl.hidden===ver)evEl.hidden=!ver;
  if(!ver)return;
  wT(evTit,"AGUA · CÁMARA 3");
  if(estanqueCorre(e)){const [a,n]=camPanel(e);wT(evA,"AGUA");wT(evUno,a);wT(evB,"BOMBA");wT(evDos,"ANDANDO");wT(evNota,n);return;}
  const z=enemies.find(q=>q.aho),su=z&&z.aho.acc==="manotea"?1:e.susto;
  wT(evA,"BOMBA");wT(evUno,e.tira?"SUBE LA PRESIÓN":e.fase?"ARMADA":e.lleva.size?"EL RODETE VA EN CAMINO":"SIN RODETE");wT(evB,"ÉL");wT(evDos,su>=1?"TE OYÓ":su>0.25?"SE MUEVE":"DUERME");
  wT(evNota,e.tira?"AGÁRRATE":e.fase===1?tramoOfrece("estanque",{estanque:e})?TRM_.de.estanque.panel:"TIRA LA PALANCA, EN LA SALA DEL MEDIO":
    e.lleva.has(0)?"SÚBELO A LA BOMBA, EN LA SALA DEL MEDIO · SIN CORRER":"BAJA A LA PISCINA SECA Y SACA EL RODETE · CAMINANDO");
}

/* ---- un cuadro (lo llama el bucle) ---- */
function updEstanque(dt,inp){
  if(!started)return;
  if(!EV.listo)estanqueEmpezar();
  const e=EV.e,h=EQ_.hoyo,cerca=escenas.current==="superficie"&&Math.hypot(st.x-(h.x0+h.x1)/2,st.z-(h.z0+h.z1)/2)<170;
  EV.g.visible=cerca;viaVer();updAgua(dt);
  if(!paused&&EV.on&&!enRed){
    const L=estanquePaso(e,dt);estanqueRuido(L);evContar(L);
  }
  if(!paused&&cerca&&!enRed)estanqueNada(e,st,dt); // en red, el agua es parte de redPaso
  if(EV.on&&e.lleva.has(0)&&!st.inmovil&&!enRed)st.peso=(backpack.weight()+avanzadaKilos()+estanqueKilos())/backpack.maxWeight();
  evPanel();
  if(!cerca)return;
  EV.t+=dt;const P=EV.p;
  P.olas.offset.set(EV.t*0.013,EV.t*0.021);P.hebra.offset.y=EV.t*1.9%1;
  const sobre=Math.max(estanqueAgua(e,0),estanqueAgua(e,1)),inunda=EV.on&&estanqueCorre(e)&&sobre>EQ_.pasillo;
  P.aguaA.position.y=estanqueAgua(e,0);P.aguaB.position.y=estanqueAgua(e,1);P.aguaA.visible=P.aguaB.visible=!inunda;
  P.aguaA.material.envMapIntensity=0.6*(1-0.8*pesNoche());P.aguaLisa.envMapIntensity=1.5*(1-0.85*pesNoche()); // de noche no refleja el atardecer
  P.inunda.visible=inunda;P.inunda.position.y=sobre;
  P.balsa.forEach((o,i)=>o.position.y=e.balsa[i]);
  if(camHace(e,"valvula"))P.volante.rotation.y+=dt*2.4;
  P.rodete.visible=estanqueRodete(e);P.rodeteLuz.visible=e.fase===0;P.tapa.visible=e.fase===0;
  // la bomba: toma vuelo en los segundos de la palanca y después tiembla parejo
  const anda=e.fase===2||e.fase===4||e.fase===3,va=EV.va=clamp((EV.va||0)+(e.tira?dt/EQ_.tira:anda?dt:-dt),0,1);
  P.giro.rotation.z+=dt*26*va*va;P.bomba.position.y=EQ_.pasillo+0.006*va*Math.sin(EV.t*61);P.aguja.forEach((o,i)=>o.rotation.z=2.1-3.6*va*(i?0.8:1)+va*0.06*Math.sin(EV.t*(31+i*9)));
  P.luzBomba.visible=va>0.5;P.palanca.rotation.z+=((e.tira||e.fase>1?-0.95:0.75)-P.palanca.rotation.z)*(1-Math.exp(-11*dt));P.luzNo.visible=e.fase===1&&!e.tira;P.luzSi.visible=!!e.tira||e.fase>1;
  if(e.tira&&!paused){const q=evDe(EQ_.desague.u,EQ_.desague.v,EQ_.fondo);if(evAqui())st.shake=Math.max(st.shake,0.05+0.16*va);if(Math.random()<dt*30*va)puff(q.x+simRR(-1.4,1.4),q.y+0.6+Math.random()*2,q.z-0.3,2,CAM_AGUA[1],2+4*va,2,8,0.5);}
  camPinta(e,dt);
  P.bit.visible=!e.leida;P.premio.visible=e.fase===3&&!e.premio;
}
