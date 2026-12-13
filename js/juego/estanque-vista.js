/* Metrorunners · js/juego/estanque-vista.js — la Cámara de Bombeo 3 en pantalla: agua, balsas, compuertas, piezas, puntos de uso, radio,
   panel y guardado. Las reglas están en estanque.js. Solo corre jugando solo: en red el pozo queda quieto, con las piscinas a medias.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const EV={on:false,listo:false,e:nuevoEstanque(),g:null,p:null,usos:[],bulto:null,manos:null,fpBase:null,t:0,acum:0};
const EV_NO={ocupado:"TERMINA LO QUE ESTÁS HACIENDO",reventada:"LA CAÑERÍA REVENTÓ · SAL DE AHÍ",tope:"ESA PISCINA YA ESTÁ LLENA",ya:"YA ESTÁ LISTO",agua:"ESTÁ BAJO EL AGUA · VACÍA LA PISCINA",
  rodete:"LE FALTA EL RODETE",sello:"LE FALTA EL SELLO",falta:"LA BOMBA ESTÁ DESARMADA · ESTÁ EN EL FONDO DE LA PISCINA A"};
// lo que se lleva en las manos va por el mismo camino que las baterías de la Torre
const _cargarBultoBase=cargarBulto;
cargarBulto=(K,m)=>_cargarBultoBase(K,m||(K===CUERPO?EV.bulto:null));
const estanqueKilos=()=>EV.on&&EV.e.lleva.has(0)?EQ_.rodetePeso:0;
function estanqueGuardar(){if(EV.on){saveSession();GS.save({...(GS.load()||{}),estanque:estanqueGuardado(EV.e)});}}
const evDe=(u,v,y)=>({x:esqX(u),y,z:esqZ(v)});
const EV_P={compuertaA:evDe(19.4,6,EQ_.pasillo),compuertaB:evDe(24.6,21,EQ_.pasillo),sello:evDe(8,13,EQ_.pasillo+0.55),rodete:evDe(30,8,EQ_.fondo),
  bomba:evDe(5.4,8,EQ_.fondo),palanca:evDe(36,13,EQ_.pasillo+0.55),bitacora:evDe(36.4,3,EQ_.pasillo),premio:evDe(7,-2.4,0.15)};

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
function evMalla(){
  if(EV.g)return EV.g;
  const g=EV.g=new THREE.Group(),C=EQ_,mat=(c,r=0.75,m=0.3)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const fierro=mat(0x4a5054),oxido=mat(0x6a4a34,0.85),tambor=mat(0x2e4a66,0.6),tabla=mat(0x5a4632,0.9,0),ama=mat(0x9a7c2c,0.6),rojo=mat(0x7a3a2a,0.7),goma=mat(0x17191c,0.9,0),bronce=mat(0x8a6c3a,0.4,0.7);
  const pon=(p,geo,m,x,y,z,rx,ry,rz)=>{const r=new THREE.Mesh(geo,m);r.position.set(x,y,z);r.rotation.set(rx||0,ry||0,rz||0);r.castShadow=r.receiveShadow=true;p.add(r);return r;};
  const caja=(p,w,h,d,m,x,y,z,ry)=>pon(p,new THREE.BoxGeometry(w,h,d),m,x,y,z,0,ry,0);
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
  for(const [id,txt] of [["compuertaA","LLENAR A"],["compuertaB","LLENAR B"]]){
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
  // lo de Elba: su bitácora sobre un cajón, botiquín y repuestos
  {const o=grupo(EV_P.bitacora);modelo(o,"cajon",[1.3,0.6,0.75],0,0,-0.5,0.15);modelo(o,"bitacora",[0.42,0.05,0.3],0,0.62,-0.4,0.3);EV.p.bit=brillo(o,0xffe2a0,0,0.85,-0.4,0.8);}
  {const o=grupo(evDe(41.2,0.62,EQ_.pasillo));modelo(o,"botiquin",[0.8,0.62,0.2],0,1.1,0,0);}
  {const o=grupo(evDe(2.4,1.2,EQ_.pasillo));modelo(o,"cajon",[1.3,0.6,0.75],0,0,0,0.3);modelo(o,"cajon",[1.3,0.6,0.75],1.5,0,0.1,-0.1);modelo(o,"cajon",[1.3,0.6,0.75],0.6,0.62,0.05,0.5);}
  {const o=grupo(evDe(22,0.66,EQ_.pasillo));modelo(o,"fusibles",[0.86,1.5,0.26],0,0.3,0,0);modelo(o,"redhumeda",[0.9,1,0.2],2.4,0,0,0);}
  EV.p.premio=grupo(EV_P.premio);modelo(EV.p.premio,"cajon",[1.3,0.6,0.75],0,0,0,0.2);brillo(EV.p.premio,0x8fe0a0,0,1,0,1.6);
  {const mano=()=>{const m=new THREE.Group(),o=rodete(m);o.rotation.x=Math.PI/2;return{malla:m,asa:[0.36,0,0]};};EV.manos={tp:mano(),fp:mano()};}
  evFundir(g);scene.add(g);return g;
}

/* ---- usar ---- */
function evUsar(que){
  const e=EV.e,j=players[0],r=estanqueUsar(e,j,que);
  if(r===null){
    const w=e.trabajos.get(j.id);
    minijuegoAbrir(w.juego,que==="bomba"?"CENTRAR EL RODETE":"SECUENCIA DE PARTIDA",k=>mjTecla(w.juego,k),()=>e.trabajos.delete(j.id),"estanque");
  }else if(typeof r==="string")toast(EV_NO[r],"#ffb347");
  else evContar(r);
}
function evBitacora(){
  EV.e.leida=true;
  radio("BITÁCORA DE ELBA · «EL AGUA NO SE BOTA, SE CAMBIA DE LADO»",
    "Soy Elba, operadora de la cámara tres. Queda agua para dos piscinas a la mitad. Saqué el rodete para que nadie bombeara sin saber, y se me cayó en la piscina B. El sello quedó en el pilar de la A, seco. La bomba está en el fondo de la A.","#ffe2a0");
  toastT=9;estanqueGuardar();
}
function evPremio(){
  const P=EQ_.premio,b=enMano();if(!b)return;
  const id=darUna(b,P.armas),L=[...darBotin(b,P.da),...darBotin(b,tirarBotin(P.tabla,P.tiradas,simRnd))];
  if(id&&id!=="lleno")L.unshift(ARMAS[id].nombre);
  if(!L.length){toast("NO TE CABE NADA · DEJA ALGO Y VUELVE","#ffb347");return;}
  EV.e.premio=true;toast(L.join(" · ").toUpperCase(),"#9dffc9");sfx("recoge");estanqueGuardar();
}
{
  const e=()=>EV.e,uso=(id,fn,si,txt,r)=>{const u={...EV_P[id],r:r||1.7,height:1.2,sinRed:true,propia:true,fn,si};if(typeof txt==="function")Object.defineProperty(u,"txt",{get:txt});else u.txt=txt;EV.usos.push(u);};
  uso("compuertaA",()=>evUsar("compuertaA"),()=>e().fase!==2,"GIRAR · EL AGUA PASA DE B A A");
  uso("compuertaB",()=>evUsar("compuertaB"),()=>e().fase!==2,"GIRAR · EL AGUA PASA DE A A B");
  uso("sello",()=>evUsar("sello"),()=>!e().sello,"TOMAR EL SELLO");
  uso("rodete",()=>evUsar("rodete"),()=>estanqueRodete(e())&&estanqueVacia(e(),1),"LEVANTAR EL RODETE · CON LAS DOS MANOS");
  uso("bomba",()=>evUsar("bomba"),()=>!e().fase&&estanqueVacia(e(),0),()=>e().lleva.has(0)?"ARMAR LA BOMBA":"LA BOMBA · ESTÁ ABIERTA",2.2);
  uso("palanca",()=>evUsar("palanca"),()=>e().fase<2,"PALANCA · PARTIR LA BOMBA");
  uso("bitacora",evBitacora,()=>true,"LEER LA BITÁCORA DE ELBA");
  uso("premio",evPremio,()=>e().fase===3&&!e().premio,"ABRIR · LO QUE MANDÓ EL REFUGIO");
}

/* ---- partir (la primera vez que corre el juego) ---- */
function estanqueEmpezar(){
  EV.listo=true;EV.on=!enRed;
  EV.e=nuevoEstanque(EV.on&&!/[?&]reiniciaEstanque/.test(location.search)?GS.load()?.estanque:null);
  for(const u of EV.usos){const i=USE.indexOf(u);if(i>=0)USE.splice(i,1);}
  if(EV.on)USE.push(...EV.usos);
  evMalla();
}

/* ---- contar lo que pasó ---- */
function evContar(L){
  const h=EQ_.hoyo,cx=(h.x0+h.x1)/2,cz=(h.z0+h.z1)/2;
  for(const ev of L){
    if(ev.t==="compuerta"){toast("LA COMPUERTA CRUJE · EL AGUA CAMBIA DE PISCINA","#83ffd7");sfx("clava");sfx("boom");emitNoise(cx,cz,EQ_.ruido,"world");}
    else if(ev.t==="sello"){toast("SELLO DE LA BOMBA","#9dffc9");sfx("recoge");estanqueGuardar();}
    else if(ev.t==="carga"){toast("RODETE · LLÉVALO A LA BOMBA DE LA PISCINA A","#e8dcc0");sfx("recoge");}
    else if(ev.t==="armada"){radio("BOMBA ARMADA · LA PARTIDA ESTÁ EN EL PILAR DE LA B","Bomba armada. La partida está en el pilar de la piscina B.","#83ffd7");sfx("interact");estanqueGuardar();}
    else if(ev.t==="falla"){toast("SE TE ZAFÓ · EL GOLPE SE OYÓ ARRIBA","#ff8a5a");sfx("plaf");emitNoise(st.x,st.z,EQ_.ruido,"world");}
    else if(ev.t==="corta")toast("LO DEJASTE A MEDIAS","#ffb347");
    else if(ev.t==="revienta"){radio("¡REVENTÓ LA CAÑERÍA! · SAL A LA CALLE","La bomba partió, pero reventó la cañería. Sal de ahí, ahora.","#ff5060");sfx("boom");emitNoise(cx,cz,90,"world");}
    else if(ev.t==="ahogo"){hurt(EQ_.ahogo.dano);toast("TE AHOGAS · SUBE","#ff5060");}
    else if(ev.t==="apagada")toast("LA BOMBA SE CORTÓ · PUEDES PARTIRLA DE NUEVO","#e8dcc0");
    else if(ev.t==="andando"){radio("EL AGUA VA CAMINO AL REFUGIO","PM-01: está llegando agua. Elba tenía razón. Te dejamos algo junto a la escalera.","#83ffd7");toastT=7;addXP(EQ_.xp);sfx("boom");estanqueGuardar();}
  }
}

/* ---- panel ---- */
const evEl=document.createElement("div");evEl.id="estanque";evEl.hidden=true;
evEl.innerHTML='<h3></h3><p><b>AGUA</b><span></span></p><p><b>BOMBA</b><span></span></p><small></small>';
stage.append(evEl);
const evTit=evEl.querySelector("h3"),[evAgua,evBomba]=evEl.querySelectorAll("span"),evNota=evEl.querySelector("small");
const evNivel=n=>["SECA","A MEDIAS","LLENA"][n];
function evPanel(){
  const e=EV.e,h=EQ_.hoyo,ver=EV.on&&e.fase<3&&Math.hypot(st.x-(h.x0+h.x1)/2,st.z-(h.z0+h.z1)/2)<34;
  if(evEl.hidden===ver)evEl.hidden=!ver;
  if(!ver)return;
  wT(evTit,"CÁMARA DE BOMBEO 3"+(e.fase===2?" · SE INUNDA":""));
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
  EV.g.visible=cerca;
  if(!paused&&EV.on){
    const L=estanquePaso(e,dt);if(L.length)evContar(L);
    if(MJ.g&&MJ.dueno==="estanque"&&!e.trabajos.has(0))minijuegoCerrar();
  }
  if(!paused&&cerca&&!enRed){ // en red el servidor no conoce el agua: solo se ve
    if(estanqueNada(e,st,dt,inp.jumpHeld)&&EV.on&&ciclo.on)ciclo.aire.cartucho.seg=Math.max(0,ciclo.aire.cartucho.seg-EQ_.ahogo.filtro*dt);
  }
  const lleva=EV.on&&e.lleva.has(0)&&!st.inmovil;
  EV.bulto=lleva?EV.manos.tp:null;
  if(lleva){st.peso=(backpack.weight()+avanzadaKilos()+estanqueKilos())/backpack.maxWeight();if(!CUERPO.bulto)cargarBulto(CUERPO,null);
    if(AVZ.enManos){if(AVZ.enManos.fp!==EV.manos.fp)EV.fpBase=AVZ.enManos.fp;AVZ.enManos.fp=EV.manos.fp;}}
  else{if(CUERPO.bulto===EV.manos.tp)_cargarBultoBase(CUERPO,null);if(AVZ.enManos&&AVZ.enManos.fp===EV.manos.fp)AVZ.enManos.fp=EV.fpBase;}
  evPanel();
  if(!cerca)return;
  EV.t+=dt;const P=EV.p;
  P.olas.offset.set(EV.t*0.013,EV.t*0.021);
  const sobre=Math.max(estanqueAgua(e,0),estanqueAgua(e,1)),inunda=EV.on&&e.fase===2&&sobre>EQ_.pasillo;
  P.aguaA.position.y=estanqueAgua(e,0);P.aguaB.position.y=estanqueAgua(e,1);P.aguaA.visible=P.aguaB.visible=!inunda;
  P.inunda.visible=inunda;P.inunda.position.y=sobre;
  P.balsa.forEach((o,i)=>o.position.y=e.balsa[i]);
  for(const [id,i] of [["compuertaA",0],["compuertaB",1]]){const m=EQ_.balsa[i?2-e.nivel:e.nivel];if(Math.abs(m-e.balsa[i])>0.02&&e.fase<2)P.volante[id].rotation.y+=dt*3;}
  P.rodete.visible=estanqueRodete(e);P.rodeteLuz.visible=estanqueVacia(e,1);
  P.puesto.visible=e.fase>0;P.tapa.visible=e.fase===0;if(e.fase>1)P.giro.rotation.z+=dt*9;
  P.luzBomba.visible=e.fase>1;P.sello.visible=!e.sello;
  P.palanca.rotation.z=e.fase>1?2.2:0.3;P.luzNo.visible=e.fase===1;P.luzSi.visible=e.fase>1;
  P.bit.visible=!e.leida;P.premio.visible=e.fase===3&&!e.premio;
}
