/* Metrorunners · js/juego/arsenal.js — de dónde salen las armas que nadie trae de inicio: un armario por lugar (bomberos, ferretería, retén…)
   que se abre con E, y lo que sueltan algunos enemigos. Qué hay y dónde: CONFIG.arsenal. En red cada jugador abre los suyos (propia:true):
   la mochila vive en su PC, igual que la munición que sueltan los enemigos.
   Se carga también en el servidor, porque los armarios son sólidos. Script clásico: el orden de carga de index.html importa. */
"use strict";
const ARS=CONFIG.arsenal,ARMARIOS=[];
const abreEn=c=>Math.max(0,Math.ceil((c.abre-performance.now())/1000));
// da una de esas armas que no tengas y te quepa. Devuelve su id, "lleno" si ninguna cabe, o null si ya las tienes todas
function darUna(b,lista){
  let lleno=false;
  for(const id of lista){
    if(ARMAS[id].lanza?b.add(id,1):!b.quantity(id)&&b.darArma(id))return id;
    if(!b.quantity(id))lleno=true;
  }
  return lleno?"lleno":null;
}
function abrirArmario(c){
  const b=enMano();if(!b)return;
  const s=abreEn(c);
  if(s){toast("ARMARIO VACÍO · VUELVE EN "+(s>90?Math.ceil(s/60)+" MIN":s+" S"),"#ffad95",true);return;}
  const id=darUna(b,c.armas),L=[];
  for(const k in c.da){const n=b.add(k,c.da[k]);if(n)L.push(b.items[k].name+(n>1?" ×"+n:""));}
  L.push(...darBotin(b,tirarBotin(c.botin,CONFIG.botin.armarioTiradas,simRnd)));
  if(id&&id!=="lleno")L.unshift(ARMAS[id].nombre);
  if(!L.length){toast(id==="lleno"?"NO TE CABE · DEJA ALGO EN LA MOCHILA (I)":"YA TIENES TODO LO DE ESTE ARMARIO","#ffb347",true);return;}
  toast(L.join(" · ").toUpperCase()+(id==="lleno"?" · UN ARMA NO TE CUPO":""),"#e8dcc0");
  if(id!=="lleno")c.abre=performance.now()+ARS.reponer*1000; // si un arma no cupo, se puede volver por ella
  sfx("recoge");
  if(id&&id!=="lleno"&&!ARMAS[id].lanza)sfxArma(id,"saca");
  if(typeof saveSession==="function")saveSession();
}
// algo que llevaba el enemigo e, a veces
function sueltaEquipo(e,b){
  const azar=simRnd(),cual=simRnd(),L=e.isBoss?ARS.suelta.jefe:ARS.suelta[e.variant]||ARS.suelta.otros;
  if(!e.isBoss&&azar>ARS.sueltaProb)return;
  const i=Math.floor(cual*L.length),id=darUna(b,[...L.slice(i),...L.slice(0,i)]);
  if(!id||id==="lleno")return;
  popup("+ "+ARMAS[id].nombre.toUpperCase(),e.x,e.y+1.1,e.z,"#ffe2a8");sfx("recoge");
}
for(const q of ARS.cajas){
  const c={...q,abre:0,puerta:null,g:null},cs=Math.cos(q.giro),sn=Math.sin(q.giro),gira=Math.abs(sn)>0.7;
  const piso=q.y||0;
  addBox(q.x,piso,q.z,gira?0.55:1.1,1.9,gira?1.1:0.55,"b");
  ARMARIOS.push(c);
  USE.push({x:q.x+sn*0.7,y:piso,z:q.z+cs*0.7,r:2.2,txt:"ARMARIO · "+q.rotulo,propia:true,fn:()=>abrirArmario(c)});
  if(SIN_DIBUJO)continue;
  // mueble de metal con puerta, rejilla y rótulo: giro 0 mira hacia +z
  const g=new THREE.Group(),met=new THREE.MeshStandardMaterial({color:0x4a5a56,roughness:0.6,metalness:0.45}),osc=new THREE.MeshStandardMaterial({color:0x23282a,roughness:0.8,metalness:0.2}),lat=new THREE.MeshStandardMaterial({color:0xc9a24a,roughness:0.45,metalness:0.6});
  const pieza=(w,h,d,m,x,y,z,p=g)=>{const r=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);r.position.set(x,y,z);r.castShadow=r.receiveShadow=true;p.add(r);return r;};
  pieza(1.1,1.9,0.06,met,0,0.95,-0.24);pieza(0.05,1.9,0.5,met,-0.525,0.95,0);pieza(0.05,1.9,0.5,met,0.525,0.95,0);
  pieza(1.1,0.05,0.5,met,0,1.875,0);pieza(1.1,0.1,0.5,met,0,0.05,0);pieza(1,0.03,0.44,osc,0,0.62,-0.01);pieza(1,0.03,0.44,osc,0,1.3,-0.01);pieza(1,1.75,0.01,osc,0,0.95,-0.2);
  const pu=new THREE.Group();pu.position.set(-0.5,0,0.24);g.add(pu);c.puerta=pu;
  pieza(1,1.74,0.035,met,0.5,0.97,0,pu);pieza(0.05,0.2,0.05,lat,0.9,1,0.03,pu);
  for(let i=0;i<5;i++)pieza(0.6,0.02,0.01,osc,0.5,1.5+i*0.06,0.022,pu);
  const cv=mkCanvas(512,96),x=cv.getContext("2d");
  x.fillStyle="#1b2022";x.fillRect(0,0,512,96);x.strokeStyle="#e0c894";x.lineWidth=5;x.strokeRect(7,7,498,82);
  x.fillStyle="#f0dcae";x.font="bold 58px ui-monospace,Consolas,monospace";x.textAlign="center";x.textBaseline="middle";x.fillText(q.rotulo,256,50);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.3,0.244),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));
  pl.position.set(0,2.06,0.2);g.add(pl);
  const br=glow(0xffd9a0,1.6,0.9,0.35);br.position.set(0,2.06,0.3);g.add(br);
  lightAt(0xffd0a0,q.x+sn*1.1,piso+2.3,q.z+cs*1.1,0.5);
  g.position.set(q.x,piso,q.z);g.rotation.y=q.giro;scene.add(g);c.g=g;
}
// la puerta se cierra cuando el armario vuelve a tener cosas
function updArmarios(dt){
  for(const c of ARMARIOS)if(c.g){
    c.g.visible=Math.hypot(c.x-st.x,c.z-st.z)<110;
    c.puerta.rotation.y+=((abreEn(c)?-1.9:0)-c.puerta.rotation.y)*Math.min(1,4*dt);
  }
}
