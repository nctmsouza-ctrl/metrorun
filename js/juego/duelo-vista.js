/* Metrorunners · js/juego/duelo-vista.js — lo que se ve del duelo en este PC: marcador, armas repartidas por la arena, el aire contaminado que
   sube y volver a partir en cada ronda. Las reglas las lleva el servidor (js/core/red-duelo.js); la arena, js/mundo/duelo-arena.js.
   Script clásico: el orden de carga de index.html importa. */
"use strict";
const DUV={f:"espera",t:0,marcas:null,armas:[],capas:[],bolsa:null,gris:new THREE.Color(0x59622c)};
function dueloEntrar(){
  if(DUV.marcas)return;
  dueloArena();
  $("mm").hidden=true; // la arena no está en el mapa
  // marcador: la marca de uno y la del otro, con un tramo por ronda ganada
  const m=DUV.marcas=document.createElement("div");m.id="duelo";m.hidden=true;
  for(let i=0;i<2;i++){const s=document.createElement("span");for(let k=0;k<DU.gana;k++)s.append(document.createElement("i"));m.append(s);}
  stageEl.append(m);
  for(const a of ARENA.armas){
    const g=new THREE.Group();
    if(ARMAS[a.id]){const q=ARMAS3D.malla(a.id);q.position.y=0.75;g.add(q);}
    else for(const [w,h,c] of [[0.42,0.3,0xc9cdb4],[0.1,0.2,0xa83a2c],[0.24,0.09,0xa83a2c]]){const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,c===0xc9cdb4?0.2:0.22),new THREE.MeshLambertMaterial({color:c}));q.position.y=0.6;g.add(q);}
    const l=glow(0xffd9a0,1.5,1.5,0.4);l.position.y=0.7;g.add(l);
    g.position.set(ARENA.x+a.x,a.y,ARENA.z+a.z);scene.add(g);DUV.armas.push(g);
  }
  for(let i=0;i<3;i++){
    const q=new THREE.Mesh(new THREE.PlaneGeometry(2*ARENA.mx,2*ARENA.mz),new THREE.MeshBasicMaterial({color:0x6f7a38,transparent:true,opacity:0.34,depthWrite:false,side:THREE.DoubleSide}));
    q.rotation.x=-Math.PI/2;q.position.set(ARENA.x,0,ARENA.z);q.visible=false;q.renderOrder=4;scene.add(q);DUV.capas.push(q);
  }
}
function dueloEstado(d){
  DUV.f=d.f;DUV.t=d.t;
  DUV.marcas.hidden=d.f==="espera";
  const otro=red.jugadores.find(j=>j.id!==red.id);
  [red.id,otro&&otro.id].forEach((id,k)=>[...DUV.marcas.children[k].children].forEach((e,i)=>e.classList.toggle("si",i<(d.p[id]||0))));
  d.h.forEach((v,i)=>{DUV.armas[i].visible=!!v;});
}
// parte una ronda: la mochila vuelve a como entró al duelo, y el aire también
function dueloRonda(e){
  if(!$("invita").hidden)$("invitaCerrar").click();
  if(inventario.abierto)closeBackpack();
  if(DUV.bolsa)backpack.importState(DUV.bolsa);else DUV.bolsa=backpack.exportState();
  ciclo.aire=nuevoAire();st.en=enMax();st.cd.fill(0);
  AR.rec=null;AR.cd=AR.golpe=AR.golpeT=0;ZR.golpes.length=ZR.tiros.length=ZR.zonas.length=0;
  for(const s of VUELO)if(s.a){s.a=false;s.m.visible=false;}
  for(let i=ZONAS.length-1;i>=0;i--)if(ZONAS[i].jid)zonaBorra(i);
  const yo=e.l.find(q=>q[0]===red.id);
  if(yo){tpVista(yo[1],yo[2],yo[3],yo[4]);cam.pitch=0.2;}
  toast("RONDA "+e.n,"#e8dcc0",true);
}
function dueloToma(a){
  const b=backpack;
  if(!ARMAS[a.id])b.add(a.id,1);
  else{
    b.darArma(a.id);
    for(const k in a.mun)b.add(k,a.mun[k]);
    if(b.quantity(a.id)){b.ponerEnRanura(a.id,ARMAS[a.id].ranura);empunar(a.id);}
    else toast("NO TE CABE · DEJA ALGO EN LA MOCHILA (I)","#ffb347",true);
  }
  sfx("recoge");
}
// cada cuadro, después de que la hora y el barrio dejaron su niebla
function dueloVista(dt){
  if(!red.duelo||!DUV.marcas)return;
  DUV.t+=dt;
  for(const g of DUV.armas)g.rotation.y+=dt*0.9;
  const y=DUV.f==="espera"?-1:DUV.f==="pelea"?DUV.y=dueloAire(DUV.t):DUV.y??-1;
  DUV.capas.forEach((q,i)=>{q.visible=y>0;q.position.y=Math.max(0.03,y-i*0.45+Math.sin(performance.now()/900+i*2)*0.06);});
  if(y>0&&camera.position.y<y){scene.fog.density=Math.max(scene.fog.density,0.09);scene.fog.color.lerp(DUV.gris,0.75);scene.background.copy(scene.fog.color);}
}
