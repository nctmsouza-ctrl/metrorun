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
// n tiradas de la tabla, solo materiales y suministros (las armas salen de los armarios)
function tirarBotin(tabla,n,rand){
  const c={};
  for(let i=0;i<n;i++){const x=rollLoot(tabla,rand,esSuministro);c[x.id]=(c[x.id]||0)+x.qty;}
  return c;
}
// balas para un arma que lleves, la que tenga menos en proporción a lo que cabe, y a veces un filtro de aire
function botinViaje(b,veces,filtro){
  const c={},L=[...new Set(RANURAS.map(r=>ARMAS[b.ranura(r)]?.mun).filter(Boolean))].sort((p,q)=>b.quantity(p)/MUNI[p].limite-b.quantity(q)/MUNI[q].limite);
  if(L.length)c[L[0]]=MUNI[L[0]].suelta*veces;
  if(simRnd()<filtro)c.cartucho=1;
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
function abrirCaja(c){
  const b=enMano();if(!b)return;
  const s=abreEn(c);
  if(s){toast("YA LA REVISASTE · VUELVE EN "+(s>90?Math.ceil(s/60)+" MIN":s+" S"),"#ffad95",true);return;}
  const L=[...darBotin(b,botinViaje(b,BOT.cajaMunicion,BOT.cajaFiltro)),...darBotin(b,c.da),...darBotin(b,tirarBotin(c.tabla,c.tiradas||BOT.cajaTiradas,simRnd))];
  if(!L.length){toast("NO TE CABE NADA · GUARDA EN EL ALIJO O DEJA ALGO (I)","#ffb347",true);return;}
  c.abre=performance.now()+BOT.reponer*1000;
  recogido(L);sfx("recoge");
  if(typeof saveSession==="function")saveSession();
}
for(const q of BOT.cajas){
  const c={...q,abre:0,g:null};
  CAJAS.push(c);
  USE.push({x:q.x,y:q.y||0,z:q.z,r:2.2,txt:"SAQUEAR · "+q.rotulo,propia:true,fn:()=>abrirCaja(c)});
  if(SIN_DIBUJO)continue;
  c.g={position:new THREE.Vector3(q.x,q.y||0,q.z),visible:false}; // el cajón y su luz verde se dibujan junto con los demás (cajasMalla)
}
// cajón de suministros sin choque (no estorba al correr). Son más de mil: todos salen en tres mallas repetidas: cuerpo, flejes y la luz de los que tienen algo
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
  CAJAS.forEach((c,i)=>{if(!c.g)return;
    c.g.visible=Math.hypot(c.x-st.x,c.z-st.z)<110;
    if(c.g.visible){ver.push(c);c.llena=!abreEn(c);clave+=i+(c.llena?",":"x,");}
  });
  if(cajasMalla&&clave===cajasVista)return;
  cajasMalla=cajasMalla||creaCajasMalla();cajasLuz=cajasLuz||creaCajasLuz();cajasVista=clave;
  const M=new THREE.Matrix4(),luz=ver.filter(c=>c.llena);
  luz.forEach((c,i)=>cajasLuz.setMatrixAt(i,M.makeTranslation(c.x,c.g.position.y+0.75,c.z)));cajasLuz.count=luz.length;cajasLuz.visible=luz.length>0;cajasLuz.instanceMatrix.needsUpdate=true;
  for(const m of cajasMalla){ver.forEach((c,i)=>m.setMatrixAt(i,M.makeTranslation(c.g.position.x,c.g.position.y,c.g.position.z)));m.count=ver.length;m.visible=ver.length>0;m.instanceMatrix.needsUpdate=true;}
}
