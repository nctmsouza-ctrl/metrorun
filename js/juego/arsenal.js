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
  abrirMueble(c,()=>{ // la primera arma que no tengas, lo fijo del lugar y balas
    const id=c.armas.find(k=>ARMAS[k].lanza||!b.quantity(k)),todo={};
    for(const L of [id?{[id]:1}:{},c.da||{},botinViaje(b,BOT.armarioMunicion,BOT.armarioFiltro),tirarBotin(c.botin,BOT.armarioTiradas,simRnd)])for(const k in L)todo[k]=(todo[k]||0)+L[k];
    return todo;
  },reponeEn());
}
// algo que llevaba el enemigo e, a veces
function sueltaEquipo(e,b){
  const azar=simRnd(),cual=simRnd(),L=e.isBoss?ARS.suelta.jefe:ARS.suelta[e.variant]||ARS.suelta.otros;
  if(!e.isBoss&&azar>ARS.sueltaProb)return;
  const i=Math.floor(cual*L.length),id=darUna(b,[...L.slice(i),...L.slice(0,i)]);
  if(!id||id==="lleno")return;
  recogido([ARMAS[id].nombre]);sfx("recoge");
}
for(const q of ARS.cajas){
  const c={...q,abre:0,puerta:null,g:null},cs=Math.cos(q.giro),sn=Math.sin(q.giro),gira=Math.abs(sn)>0.7;
  const piso=q.y||0;
  addBox(q.x,piso,q.z,gira?0.55:1.1,1.9,gira?1.1:0.55,"b");
  ARMARIOS.push(c);
  USE.push({x:q.x+sn*0.7,y:piso,z:q.z+cs*0.7,r:2.2,txt:"ARMARIO · "+q.rotulo,propia:true,mano:{x:q.x+cs*0.4+sn*0.3,y:piso+1,z:q.z-sn*0.4+cs*0.3,tipo:"manilla"},fn:()=>abrirArmario(c)});
  if(SIN_DIBUJO)continue;
  // mueble de metal con puerta, rejilla y rótulo: giro 0 mira hacia +z
  const g=new THREE.Group(),met=metalViejo(new THREE.MeshStandardMaterial({color:0x4a5a56,roughness:0.6,metalness:0.45})),osc=new THREE.MeshStandardMaterial({color:0x23282a,roughness:0.8,metalness:0.2}),lat=new THREE.MeshStandardMaterial({color:0xc9a24a,roughness:0.45,metalness:0.6});
  const pieza=(w,h,d,m,x,y,z,p=g)=>{const r=new THREE.Mesh(cajaBisel(w,h,d),m);r.position.set(x,y,z);r.castShadow=r.receiveShadow=true;p.add(r);return r;};
  pieza(1.1,1.9,0.06,met,0,0.95,-0.24);pieza(0.05,1.9,0.5,met,-0.525,0.95,0);pieza(0.05,1.9,0.5,met,0.525,0.95,0);
  pieza(1.1,0.05,0.5,met,0,1.875,0);pieza(1.1,0.1,0.5,met,0,0.05,0);pieza(1,0.03,0.44,osc,0,0.62,-0.01);pieza(1,0.03,0.44,osc,0,1.3,-0.01);pieza(1,1.75,0.01,osc,0,0.95,-0.2);
  const pu=new THREE.Group();pu.position.set(-0.5,0,0.24);g.add(pu);c.puerta=pu;
  pieza(1,1.74,0.035,met,0.5,0.97,0,pu);pieza(0.05,0.2,0.05,lat,0.9,1,0.03,pu);
  for(let i=0;i<5;i++)pieza(0.6,0.02,0.01,osc,0.5,1.5+i*0.06,0.022,pu);
  const br=glow(0xffd9a0,1.6,0.9,0.35);br.position.set(0,2.06,0.3);g.add(br);
  lightAt(0xffd0a0,q.x+sn*1.1,piso+2.3,q.z+cs*1.1,0.5);
  g.position.set(q.x,piso,q.z);g.rotation.y=q.giro;scene.add(g);c.g=g;
}
// la puerta se cierra cuando el armario vuelve a tener cosas
function updArmarios(dt){
  for(const c of ARMARIOS)if(c.g){
    c.g.visible=Math.hypot(c.x-st.x,c.z-st.z)<45;
    c.puerta.rotation.y+=((abreEn(c)?-1.9:0)-c.puerta.rotation.y)*Math.min(1,4*dt);
  }
}
