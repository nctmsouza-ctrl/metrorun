/* Metrorunners · js/juego/armas-recarga.js — la recarga a la vista: el cargador sale, baja con la mano izquierda y vuelve otro; la recortada se quiebra, el tambor
   del revólver se abre, el cerrojo queda atrás mientras entran las balas y la bombeo se bombea al final. El arma acusa cada golpe.
   Los tiempos son los de CONFIG.armas[id].pasos, los mismos del sonido (sfxPaso, en audio-armas.js). Solo dibujo y solo el jugador de este PC.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa (va después de armas-piezas.js). */
"use strict";
/* v: arma levantada y ladeada, 0 a 1 · mano: mano izquierda del apoyo (0) a la boca de carga (1) · baja: cuánto bajó a buscar munición · q: hacia dónde baja (m) ·
   z: la mano corrida a lo largo del arma (cuerda de la ballesta) · abre: arma abierta · cierra: cerrojo o palanca al final · bomba: bombeo al final · cuerda, virote: ballesta */
const RV={id:"",v:0,mano:0,baja:0,q:[0,0,0],z:0,abre:0,cierra:0,bomba:0,cuerda:0,virote:false,trae:false,iba:false,fin:9};
const REC_Q={pistol:[0,-0.22,0.072],subfusil:[-0.02,-0.24,0.04],fusil:[-0.02,-0.25,0.07],carabina:[-0.02,-0.22,0.05],clavadora:[-0.02,-0.24,0.05],marcadora:[-0.1,-0.24,0.08]},REC_Q0=[-0.05,-0.18,0.1];
// piezas que solo se mueven al recargar: se separan igual que las de armas-piezas.js. Ejes de giro en el arma
const REC_PIEZA=new Set(["cargador","canones"]),_agrega=(id,n,f)=>(PIEZAS[id]||(PIEZAS[id]=[])).push([n,f]);
_agrega("pistol","cargador",(x,y,z)=>y<-0.085&&z>0);
_agrega("subfusil","cargador",(x,y,z)=>y<-0.06&&z<-0.1);
_agrega("fusil","cargador",(x,y,z)=>y<-0.04&&z<-0.1);
_agrega("carabina","cargador",(x,y,z)=>y<-0.01&&z<-0.085&&z>-0.135&&Math.abs(x)<0.013);
_agrega("clavadora","cargador",(x,y,z)=>y<-0.03&&z<-0.045);
_agrega("recortada","canones",(x,y,z)=>z<-0.145);
const _tram=(t,a,d)=>_suave((t-a)/d);
// golpe de cada paso en las manos: 0 saca · 1 mete · 2 cierra
function recGolpe(k){
  const M=RCFG.modelo;
  if(k===1){muelleGolpe(RT.y,0.011*M);muelleGolpe(RT.rx,0.045*M);muelleGolpe(RT.rz,0.02*M);}
  else if(k===2){muelleGolpe(RT.z,0.012*M);muelleGolpe(RT.rx,0.03*M);muelleGolpe(RT.rz,-0.035*M);}
  else{muelleGolpe(RT.rx,-0.018*M);muelleGolpe(RT.rz,0.03*M);}
}
// cada cuadro, desde updArmas, antes de mover las piezas
function recVista(dt){
  if(SIN_DIBUJO)return;
  const id=AR.id,a=armaInfo(),r=AR.rec,P=a.pasos,uno=a.modo==="uno",k=v=>1-Math.exp(-v*dt);
  if(RV.id!==id)Object.assign(RV,{id,mano:0,baja:0,abre:0,cierra:0,bomba:0,cuerda:0,virote:false,trae:false,iba:false,fin:9,q:REC_Q[id]||REC_Q0});
  let alza=0,mano=0;RV.z=0;RV.cierra=0;RV.trae=false;
  if(r&&P){
    const t=r.t,D=r.dur,S=id==="ballesta"?1.25:P[0],M=P[1],C=P[2]||D;
    alza=uno||t<D-0.2?1:0;mano=uno||t<M+0.06?1:0;
    RV.baja=uno?1-_tram(t,M-0.17,0.17)+_tram(t,M+0.03,D-M-0.03):_tram(t,S,0.2)*(1-_tram(t,M-0.2,0.2));
    RV.trae=t<M&&t>(uno?0.02:(S+M)/2); // sube con la munición nueva en la mano
    if(id==="recortada")RV.abre=_tram(t,0.02,0.15)*(1-_tram(t,C-0.12,0.12));
    if(id==="ballesta"){RV.cuerda=_tram(t,0.2,0.95);RV.virote=t>=M;RV.z=t<S+0.1?lerp(-0.145,0.025,RV.cuerda)*(1-_tram(t,S-0.1,0.2)):0;}
    if(P[2]&&!r.conBala&&t>=C)RV.cierra=_vaiven(t-C,0.17);
  }else{RV.cuerda=0;RV.virote=false;}
  if(id!=="recortada"||!r)RV.abre+=((r&&uno?1:0)-RV.abre)*k(16);
  if(RV.abre<0.002)RV.abre=0;
  RV.v+=(alza-RV.v)*k(11);if(RV.v<0.002)RV.v=0;
  RV.mano+=(mano-RV.mano)*k(mano?22:14);if(RV.mano<0.004)RV.mano=0;
  // terminó de cargar (no la cortó un disparo): la bombeo se bombea
  RV.fin=RV.iba&&!r&&RT.desde>0.1?0:RV.fin+dt;RV.iba=!!r;
  RV.bomba=id==="bombeo"&&RV.fin<0.4?_suave(RV.fin/0.11)*(1-_tram(RV.fin,0.14,0.12)):0;
}
// cartucho, bala o dardo que trae la mano: [radio, largo, color]
const REC_CART={bombeo:[0.0098,0.062,0x9a2a22],recortada:[0.0098,0.062,0x9a2a22],cerrojo:[0.006,0.068,0xc9a24a],revolver:[0.0055,0.036,0xc9a24a],pistBengala:[0.0098,0.06,0xd9682a],dardosCorta:[0.006,0.09,0xd86a3a],dardosLarga:[0.006,0.09,0xd86a3a]};
const _cartG={};
function _cartucho(g,id){
  let m=g.userData.cart;if(m||!REC_CART[id])return m;
  const [r,l,c]=REC_CART[id],G=_cartG[id]||(_cartG[id]=[new THREE.CylinderGeometry(r,r,l,10).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:c,roughness:0.5,metalness:c===0xc9a24a?0.7:0})]);
  m=g.userData.cart=new THREE.Mesh(G[0],G[1]);
  if(id==="recortada"){const o=new THREE.Mesh(G[0],G[1]);o.position.x=0.022;m.add(o);} // de a dos
  g.add(m);return m;
}
// el cargador de la pistola va dentro de la empuñadura: el modelo trae solo la base
let _cargP=null;
function _cargadorPistola(p){
  if(p.children.length)return;
  if(!_cargP)_cargP=[new THREE.BoxGeometry(0.019,0.094,0.03).rotateX(-0.3).translate(0,-0.047,0.014),new THREE.MeshStandardMaterial({color:0x3a3e43,roughness:0.45,metalness:0.6})];
  p.add(new THREE.Mesh(_cargP[0],_cargP[1]));
}
const _recV=new THREE.Vector3();
// las piezas del arma g (la del cuerpo o la de la vista), después de piezasMueve
function recPiezas(g){
  if(!g||g.userData.id!==RV.id)return;
  const id=RV.id,p=g.userData.piezas||{},b=RV.baja*(AR.rec?1:0),q=RV.q;
  if(p.cargador){
    if(id==="pistol")_cargadorPistola(p.cargador);
    p.cargador.position.set(q[0]*b,q[1]*b,q[2]*b);
  }
  if(p.canones)_giraX(p.canones,-0.62*RV.abre,0.03,-0.12);
  if(p.palanca&&RV.cierra)p.palanca.position.z=Math.max(p.palanca.position.z,0.055*RV.cierra);
  if(p.tambor&&RV.abre){ // el tambor gira hacia la izquierda alrededor de la grúa, sin perder su propio giro
    const h=1.35*RV.abre,s=p.tambor.rotation.z+h,cx=-Math.sin(h)*0.03,cy=0.017+Math.cos(h)*0.03;
    p.tambor.rotation.z=s;p.tambor.position.x=cx+Math.sin(s)*0.047;p.tambor.position.y=cy-Math.cos(s)*0.047;
  }else if(p.tambor)p.tambor.position.z=0;
  const c=_cartucho(g,id),A=ARMAS3D.agarre(id);
  if(c){c.visible=!!AR.rec&&RV.trae;if(c.visible)c.position.copy(_recargaMano(A,A.c||[0,0,0],1,_recV));}
}
