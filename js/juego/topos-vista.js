/* Metrorunners · js/juego/topos-vista.js — el campamento de Los Topos en pantalla: sus luces y las del túnel, los dibujos del muro, la conversación en la entrada con su voto
   y lo que dicen (reglas en topos.js, el lugar en tunel-l5.js). Los focos son una sola malla y usan luces cercanas que ya existían (LS): no se crean luces de three.
   Probar directo: ?mision=conductor-topos (para decidir), conductor-quita y conductor-cambio (cómo queda el túnel). Solo navegador. Script clásico: va antes de conductor-vista.js. */
"use strict";
const TOPOV={g:null,como:null,caja:null};
const topoDice=(frase,urge)=>radio(frase,frase,urge?"#ff5060":"#c9d6b4","LOS TOPOS");
const topoPide=()=>nombreDe(topoCobra());

/* ---- luces ---- */
function topoFocos(){
  const F=TUNEL.focos,o=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial(),F.length),m=new THREE.Matrix4(),q=new THREE.Quaternion();
  F.forEach((f,i)=>{o.setMatrixAt(i,m.compose(new THREE.Vector3(f.x,f.y,f.z),q,new THREE.Vector3(f.w,f.h,f.f)));o.setColorAt(i,new THREE.Color(f.c));});
  o.computeBoundingSphere();scene.add(o);return o;
}
// "" como siempre · oscuro: sin zapata, solo la fogata · claro: hubo trato, prenden hasta los que estaban muertos
function topoLuces(p){
  const como=topoOscuro(p)?"oscuro":p.trato==="cambio"?"claro":"";if(como===TOPOV.como)return;TOPOV.como=como;
  const c=new THREE.Color(),o=TOPOV.g.focos;
  TUNEL.focos.forEach((f,i)=>{
    const on=como==="claro"||como===""&&!f.muerta;if(f.luz)f.luz.off=!on;
    o.setColorAt(i,c.setHex(!on?0x2b2c2b:como==="claro"&&!f.campo?0xe8b878:f.c));
  });
  o.instanceColor.needsUpdate=true;
}

/* ---- los dibujos del muro, a tiza ---- lo de la derecha es la pista del que pasó con bengalas: nadie la explica */
function topoDibujo(){
  const cv=document.createElement("canvas"),k=cv.getContext("2d"),R=aRand(77);cv.width=1024;cv.height=440;k.lineCap=k.lineJoin="round";
  const raya=(c,w,...P)=>{k.strokeStyle=c;for(let n=0;n<2;n++){k.lineWidth=w*(0.7+R()*0.5);k.globalAlpha=0.55+R()*0.25;k.beginPath();P.forEach(([x,y],i)=>k[i?"lineTo":"moveTo"](x+(R()-0.5)*5,y+(R()-0.5)*5));k.stroke();}};
  const redondo=(c,w,x,y,r)=>raya(c,w,...Array.from({length:15},(_,i)=>[x+Math.cos(i*0.449)*r,y+Math.sin(i*0.449)*r]));
  const gente=(c,x,y,h,cae=0)=>{redondo(c,4,x+cae*h*0.9,y-h*0.86,h*0.13);raya(c,5,[x+cae*h*0.75,y-h*0.72],[x+cae*h*0.2,y-h*0.32]);raya(c,4,[x+cae*h*0.2,y-h*0.32],[x-h*0.14,y]);raya(c,4,[x+cae*h*0.2,y-h*0.32],[x+h*0.16+cae*h*0.3,y-(cae?h*0.05:0)]);};
  const T="#e9e4d6",A="#e8c25a",B="#8fb4c9",N="#e8863a",J="#e0503c";
  redondo(A,5,90,80,34);for(let i=0;i<8;i++)raya(A,4,[90+Math.cos(i*0.785)*46,80+Math.sin(i*0.785)*46],[90+Math.cos(i*0.785)*66,80+Math.sin(i*0.785)*66]); // el sol
  raya(T,5,[190,350],[190,210],[270,140],[350,210],[350,350],[190,350]);raya(T,4,[250,350],[250,280],[290,280],[290,350]); // la casa de antes
  gente(B,400,380,150);gente(T,460,380,130);gente(A,515,380,85);gente(J,560,380,70);raya(T,3,[425,320],[445,325]);raya(T,3,[480,325],[505,340]); // la familia
  raya(T,3,[380,60],[640,48]);for(let i=0;i<6;i++)redondo(A,4,400+i*44,74-i*2,9); // sus ampolletas
  // el que pasó: torcido, con chaleco, una bengala en cada mano
  gente(T,820,385,210,0.42);for(const d of [0,8,16])raya(N,9,[866+d,228],[838+d,310]);
  raya(T,4,[880,240],[800,262],[768,232]);raya(T,4,[886,240],[952,276],[968,322]);
  for(const [x,y] of [[768,226],[970,330]])for(let i=0;i<9;i++){const a=i*0.7+R(),r=16+R()*22;raya(i%2?J:A,4,[x,y],[x+Math.cos(a)*r,y+Math.sin(a)*r]);}
  for(let i=0;i<6;i++)raya(J,3,[690+i*20,404+(i%2)*8],[700+i*20,408+(i%2)*8]); // por donde fue goteando
  const o=new THREE.Mesh(new THREE.PlaneGeometry(4.6,1.98),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,roughness:1}));
  o.position.set(conX(CN_.camara.medio-0.02),1.75,conZ(264.6));o.rotation.y=-Math.PI/2;scene.add(o);return o;
}
// con qué se alumbran después del trato: dos baterías sobre un cajón
function topoBaterias(){
  const g=new THREE.Group(),pon=(w,h,d,c,x,y,e=0)=>{const o=new THREE.Mesh(cajaBisel(w,h,d),conMat(c,e));o.position.set(x,y,0);g.add(o);};
  pon(1.2,0.4,0.6,0x54402c,0,0.2);pon(0.42,0.32,0.3,0x202326,-0.28,0.56);pon(0.42,0.32,0.3,0x202326,0.28,0.56);pon(0.05,0.05,0.32,0x203020,0.28,0.68,0x6fe08a);
  g.position.set(conX(7),0,conZ(265.6));scene.add(g);return g;
}

/* ---- la conversación ---- */
function toposInstalar(uso){ // la llama conductorInstalar
  TOPOV.g={focos:topoFocos(),dibujo:topoDibujo(),bat:topoBaterias()};
  const u=uso(USE,"trato","cambio","CAMBIAR LA ZAPATA   ·   Q · QUITÁRSELA");u.alt=()=>conHace("trato","quita");
  const c=TOPOV.caja=document.createElement("div");c.id="votoTopos";c.className="votoSala";c.hidden=true;
  c.innerHTML='<h3>ESA ZAPATA LES DA LUZ</h3><p><b></b><span>Cuesta '+topoPide()+', del alijo. El túnel queda con luz y no los atacan.</span></p><p><b></b><span>No cuesta nada. Quedan a oscuras, y el túnel también. No lo van a olvidar.</span></p><small></small>';
  stage.append(c);TOPOV.tit=[...c.querySelectorAll("b")];TOPOV.nota=c.querySelector("small");TOPOV.cuesta=c.querySelector("span");
}
function topoPanel(p){
  const c=TOPOV.caja,ver=topoHabla(p)&&conDentro(st)&&Math.hypot(st.x-conX(0),st.z-conZ(CN_.trato.d))<8;
  if(c.hidden===ver)c.hidden=!ver;if(!ver)return;
  wT(TOPOV.cuesta,"Cuesta "+topoPide()+", del alijo. El túnel queda con luz y no los atacan.");
  const V=[...p.votos.values()],n=enRed?red.jugadores.length:1,f=topoFalta(ciclo.alijo);
  ["CAMBIARLA","QUITÁRSELA"].forEach((t,i)=>{const q=V.filter(v=>v===TOPO_LADOS[i]).length;wT(TOPOV.tit[i],t+(n>1&&q?" · "+q:""));});
  wT(TOPOV.nota,!p.calma?"CON TIROS CERCA NO CONVERSAN":V.length?"VOTARON "+V.length+" DE "+n+" · "+Math.ceil(p.votoT)+" S":Object.keys(f).length?"PARA CAMBIARLA FALTA "+nombreDe(f).toUpperCase():n<2?"SE DECIDE UNA SOLA VEZ":"VOTA TODA LA SALA · SI EMPATAN, DECIDE "+misNombre(red.jugadores[0].id));
}
// lo que pasó con ellos (lo llama conSuceso). Devuelve true si era de aquí
function topoSuceso(e){
  const guarda=()=>{conductorGuardar();if(!enRed){inventario.refrescar();cicloGuardar();}};
  if(e.t==="alto")topoDice(topoSed()?"Hasta ahí no más. De esa agua tomábamos nosotros, y ustedes la cerraron. Si van a conversar, sale más caro.":CON.p.deja?"Ustedes dejaron volver a los míos. Por eso estamos conversando. Bajito, que hay gente durmiendo.":"Hasta ahí no más. Si vienen a conversar, conversen. Bajito, que hay gente durmiendo.");
  else if(e.t==="espera"){if(e.mio)toast("CON TIROS CERCA NO CONVERSAN","#ffb347",true);}
  else if(e.t==="falta"){if(e.mio!==false||!e.j)toast("FALTA EN EL ALIJO · "+nombreDe(e.f).toUpperCase(),"#ffb347",true);}
  else if(e.t==="voto"){
    if(enRed&&!e.mio){if(e.primero)toast(misNombre(e.j)+" VOTÓ QUÉ HACER CON LA ZAPATA · VOTA EN LA ENTRADA DEL CAMPAMENTO","#ffe2a8",true);}
    else if(enRed)toast("VOTASTE · "+(e.id==="cambio"?"CAMBIARLA":"QUITÁRSELA"),"#9dffc9",true);
  }else if(e.t==="trato"){
    if(e.id==="cambio"){
      sfx("recoge");topoDice("Con eso nos arreglamos. Sáquenla del mesón, y ojo con el cable, que de ahí cuelga la casa.");
      topoDice("Oigan. Hace poco pasó alguien con chaleco como el de ustedes. Caminaba raro y llevaba bengalas. Le hablamos y no contestó.");rubenDice("co_trato",true);
    }else topoDice("Entonces entren a buscarla.",true);
    guarda();
  }else if(e.t==="rompe"){if(e.trato)topoDice("¡Teníamos un trato!",true);guarda();}
  else return false;
  return true;
}
function updTopos(p,aca){ // en cada cuadro, desde updConductor
  const G=TOPOV.g;if(!G)return;
  G.focos.visible=G.dibujo.visible=aca;G.bat.visible=aca&&p.trato==="cambio";
  topoLuces(p);topoPanel(p);
}
