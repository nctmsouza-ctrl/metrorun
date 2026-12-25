/* Metrorunners · js/juego/saqueo.js — de dónde salen chatarra, circuitos, cartuchos de aire y energía: enemigos, armarios y
   cajas de saqueo. Cantidades y lugares en CONFIG.botin; las tablas, en botin.js. En red el botín es compartido: lo que deja un
   enemigo le llega igual a todos los que están cerca, y cada jugador abre su propia caja (propia:true), así nadie le quita a otro.
   Se carga también en el servidor (la lista USE tiene que ser la misma). Script clásico: el orden de carga de index.html importa. */
"use strict";
const BOT=CONFIG.botin,CAJAS=[];
const esSuministro=i=>i.kind==="material"||i.kind==="supply";
// suma {id:cantidad} a la mochila b; devuelve los nombres de lo que cupo
function darBotin(b,cosas){
  const L=[];
  for(const id in cosas){const n=b.add(id,cosas[id]);if(n)L.push(b.items[id].name+(n>1?" ×"+n:""));}
  return L;
}
const esDeCaja=i=>i.kind!=="weapon"; // los muebles de saqueo dan además chalecos y lanzables
// n tiradas de la tabla, solo materiales y suministros (las armas salen de los armarios)
function tirarBotin(tabla,n,rand,filtro=esSuministro){
  const c={};
  for(let i=0;i<n;i++){const x=rollLoot(tabla,rand,filtro);c[x.id]=(c[x.id]||0)+x.qty;}
  return c;
}
// balas para un arma que lleves, la que tenga menos en proporción a lo que cabe, y a veces un filtro de aire y un botiquín
function botinViaje(b,veces,filtro,botiquin=0){
  const c={},L=munFalta(b);
  if(L.length&&veces)c[L[0]]=MUNI[L[0]].suelta*veces;
  if(simRnd()<filtro)c.cartucho=1;
  if(simRnd()<botiquin)c.medkit=1;
  return c;
}
// azar fijo por enemigo: en red todos los navegadores sacan lo mismo del mismo enemigo
function azarDe(id){
  let n=0;
  return()=>{let t=Math.imul(id*31+(++n),0x85ebca6b);t^=t>>>13;t=Math.imul(t,0xc2b2ae35);return((t^(t>>>16))>>>0)/4294967296;};
}
function sueltaBotin(e){
  const b=enMano();if(!b)return;
  const azar=e.id?azarDe(e.id):simRnd;
  if(!e.isBoss&&azar()>BOT.enemigoProb)return;
  const L=darBotin(b,tirarBotin(MAIPU_MAP.lootTableAt(e.x,e.z),e.isBoss?BOT.jefeTiradas:1,azar));
  if(!L.length)return;
  recogido(L);sfx("recoge");
}
// lo que trae un mueble: lo fijo de ese punto, lo de su clase de lugar, unas tiradas de la tabla y lo que solo sirve en PM-01
function contenidoCaja(c,b,r=rachaMia()){
  const q=BOT.lugares[c.lugar||lugarDe(c)],todo=botinViaje(b,q.balas,q.filtro,q.botiquin);
  for(const L of [c.da||{},(nocheZona(c.x,c.y||0,c.z)?nocheTira:tirarBotin)(q.tabla,c.tiradas||q.tiradas,simRnd,esDeCaja)])for(const id in L)todo[id]=(todo[id]||0)+L[id];
  for(const id in q.valor)if(simRnd()<q.valor[id])todo[id]=(todo[id]||0)+1;
  const V=Object.keys(q.valor).filter(id=>id!=="antidoto");
  if(r&&V.length&&simRnd()<VOL_.racha.suerte*r){const id=V[simRnd()*V.length|0];todo[id]=(todo[id]||0)+1;} // la racha de salidas (pendientes.js)
  return todo;
}
function abrirCaja(c){
  const b=enMano();if(!b)return;
  abrirMueble(c,()=>contenidoCaja(c,b),reponeEn());
}
// s hasta que algo revisado vuelve a tener cosas: cada día del juego que pasa puede ser
function reponeEn(){const R=BOT.reponer;let d=1;while(d<R.maxDias&&simRnd()>=R.prob)d++;return d*CONFIG.cielo.diaMinutos*60;}
for(const q of BOT.cajas){
  const c={...q,abre:0,g:null,lugar:lugarDe(q)};
  CAJAS.push(c);
  if(!esAMano(c))USE.push({x:q.x,y:q.y||0,z:q.z,r:2.2,txt:"SAQUEAR · "+q.rotulo,propia:true,fn:()=>abrirCaja(c)});
  if(SIN_DIBUJO)continue;
  c.g={position:new THREE.Vector3(q.x,q.y||0,q.z),visible:false}; // el mueble y su luz verde se dibujan junto con los demás (updCajas)
}
/* Muebles de saqueo, sin choque (no estorban al correr). Son más de mil: cada tipo es una sola malla repetida, más la luz de los que tienen algo.
   Cada uno busca su muro la primera vez que su edificio está armado (lugarContraMuro). Sin modelos (pruebas chicas), el cajón verde de siempre */
const CAJA_VE=45,CAJA_PISO=7; // m a los que se dibuja el mueble, de lejos y de alto
const cajasProp={}; // prop -> malla repetida, o null si no hay modelo
function cajaProp(id){
  if(id in cajasProp)return cajasProp[id];
  if(typeof hasModel!=="function"||!hasModel("prop_"+id))return cajasProp[id]=null;
  const g=glbGeometry("prop_"+id),n=CAJAS.filter(c=>BOT.lugares[c.lugar].prop===id).length,m=new THREE.InstancedMesh(g,matPiel(g,false,1.5),Math.max(1,n));
  m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;m.name="saqueo_"+id;scene.add(conLOD(m));
  return cajasProp[id]=m;
}
// listo cuando el edificio que lo contiene ya tiene sus muros
function cajaUbica(c){
  if(c.du===undefined)c.du=DUS.find(u=>c.x>u.x0&&c.x<u.x1&&c.z>u.z0&&c.z<u.z1)||null;
  if(c.du&&c.du.st!==2)return false;
  const q=esAMano(c)?SUE.muebles[c.lugar]:BOT.lugares[c.lugar],p=lugarContraMuro(c.x,c.y||0,c.z,q.mide);
  c.giro=p.giro;c.g.position.x=p.x;c.g.position.z=p.z;
  return c.puesta=true;
}
let cajasMalla=null,cajasLuz=null,cajasVista="";
// luz redonda que siempre mira a la cámara, como un sprite, pero todas en un solo dibujo
function creaCajasLuz(){
  const m=new THREE.MeshBasicMaterial({map:glowTex,color:0x6dffb0,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.55,fog:false});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <project_vertex>","vec4 mvPosition=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);mvPosition.xy+=position.xy;gl_Position=projectionMatrix*mvPosition;");};
  const l=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5,1.5),m,Math.max(1,CAJAS.length));l.frustumCulled=false;l.count=0;scene.add(l);return l;
}
function creaCajasMalla(){
  const une=L=>{const p=[],n=[],u=[],ix=[];for(const [w,h,d,x,y] of L){const b=new THREE.BoxGeometry(w,h,d).translate(x,y,0),k=p.length/3;p.push(...b.attributes.position.array);n.push(...b.attributes.normal.array);u.push(...b.attributes.uv.array);for(const i of b.index.array)ix.push(i+k);}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(n,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g;};
  const malla=(L,o)=>{const m=new THREE.InstancedMesh(une(L),new THREE.MeshStandardMaterial(o),Math.max(1,CAJAS.length));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);return m;};
  return [malla([[0.95,0.45,0.6,0,0.23],[1,0.09,0.65,0,0.5]],{color:0x3f4a36,roughness:0.75,metalness:0.3}),
    malla([[0.08,0.57,0.67,-0.28,0.285],[0.08,0.57,0.67,0.28,0.285]],{color:0x9dbb8a,roughness:0.5,metalness:0.5})];
}
function updCajas(){
  if(SIN_DIBUJO)return;
  const ver=[];let clave="";
  CAJAS.forEach((c,i)=>{if(!c.g||esAMano(c))return;
    const d=Math.hypot(c.x-st.x,c.z-st.z);
    c.g.visible=d<110;
    if(c.g.visible){
      c.cerca=d<CAJA_VE&&Math.abs((c.y||0)-st.y)<CAJA_PISO&&(c.puesta||cajaUbica(c));
      ver.push(c);c.llena=!abreEn(c);clave+=i+(c.llena?",":"x,")+(c.cerca?"c":"");
    }
  });
  if(cajasLuz&&clave===cajasVista)return;
  cajasLuz=cajasLuz||creaCajasLuz();cajasVista=clave;
  const M=new THREE.Matrix4(),luz=ver.filter(c=>c.llena);
  luz.forEach((c,i)=>cajasLuz.setMatrixAt(i,M.makeTranslation(c.g.position.x,c.g.position.y+0.75,c.g.position.z)));cajasLuz.count=luz.length;cajasLuz.visible=luz.length>0;cajasLuz.instanceMatrix.needsUpdate=true;
  const por={},sin=[];
  for(const c of ver)if(c.cerca){const id=BOT.lugares[c.lugar].prop;if(cajaProp(id))(por[id]||(por[id]=[])).push(c);else sin.push(c);}
  const pon=(m,L)=>{L.forEach((c,i)=>m.setMatrixAt(i,M.makeRotationY(c.giro).setPosition(c.g.position.x,c.g.position.y,c.g.position.z)));m.count=L.length;m.visible=L.length>0;m.instanceMatrix.needsUpdate=true;};
  for(const id in cajasProp)if(cajasProp[id])pon(cajasProp[id],por[id]||[]);
  if(sin.length&&!cajasMalla)cajasMalla=creaCajasMalla();
  if(cajasMalla)for(const m of cajasMalla)pon(m,sin);
}
