/* Metrorunners · js/juego/zapata.js — la zapata colectora de «Último turno»: el patín de fierro que saca la corriente del riel. Va conectada al cable en el mesón de Los Topos; se levanta, se lleva,
   se suelta y se entrega con las dos manos, como las piezas (piezas-alza.js). Quién la lleva lo deciden las reglas (conductor.js); medidas y peso, en CONFIG.conductor.zapata.
   Solo dibujo. Script clásico: va después de pendientes-cosas.js y antes de conductor-vista.js. */
"use strict";
const ZAP_={id:"zapata",...CN_.zapata.peso},ZAPV={manos:null,suelo:null,cable:null};
/* base en y=0, el patín hacia +z. La viga de madera aislante es lo que se agarra; de ahí sale el brazo con su resorte, el patín gastado y la trenza de cobre cortada */
function zapataMalla(){
  const g=new THREE.Group(),fierro=pcMat(0x86705f,0.7,0.35),gastado=pcMat(0xc4c0b6,0.36,0.7),perno=pcMat(0x8b867c,0.45,0.75),cobre=pcMat(0xb06a3a,0.5,0.7),goma=pcMat(0x1d1c1b,0.85),L=ZAP_.asa[0]*2-0.1;
  const cil=(r,l,m,x,y,z,rx=0,rz=0,r2=r,n=18)=>pcPone(g,new THREE.CylinderGeometry(r2,r,l,n),m,x,y,z,rx,0,rz);
  const viga=pcCara(512,96,(c,w,h)=>{ // barniz rojo oscuro, saltado en los cantos y con la quemadura del arco al medio
    c.fillStyle="#8a3d26";c.fillRect(0,0,w,h);for(let i=0;i<70;i++){const y=(i*37)%h,a=0.05+(i%5)*0.03;c.fillStyle=i%3?`rgba(28,12,8,${a})`:`rgba(170,96,60,${a})`;c.fillRect((i*83)%w-60,y,120+(i*29)%240,1+i%2);}
    for(let i=0;i<26;i++){c.fillStyle="rgba(196,150,104,.55)";const b=i%2?h-5:0;c.fillRect((i*61)%w,b,8+(i*13)%34,3+i%4);}
    const q=c.createRadialGradient(w/2,h/2,4,w/2,h/2,90);q.addColorStop(0,"rgba(12,9,8,.85)");q.addColorStop(1,"rgba(12,9,8,0)");c.fillStyle=q;c.fillRect(0,0,w,h);
    c.fillStyle="#d8cfae";c.font="600 30px 'Barlow Condensed',Arial";c.fillText("LÍNEA 5",34,h*0.62);c.fillText("750 V",w-104,h*0.62);},{roughness:0.62});
  pcPone(g,cajaBisel(L,0.1,0.085,0.014),viga,0,0.17,-0.06);
  for(const s of [-1,1]){pcPone(g,cajaBisel(0.028,0.115,0.1,0.006),fierro,s*(L/2-0.012),0.17,-0.06); // conteras, y el asa de fierro de cada punta
    pcPone(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.052,0],[-0.056,0.04],[-0.045,0.05],[0.045,0.05],[0.056,0.04],[0.052,0]].map(([z,x])=>new THREE.Vector3(s*(L/2+x),0.17,-0.06+z)),false,'catmullrom',0.15),30,ZAP_.asa[3],10),fierro,0,0,0);
    pcPone(g,cajaBisel(0.022,0.17,0.13,0.006),fierro,s*0.095,0.145,0.02);cil(0.014,0.018,perno,s*0.112,0.17,-0.06,0,Math.PI/2,0.014,6);cil(0.017,0.02,perno,s*0.112,0.1,0.06,0,Math.PI/2,0.017,6);}
  cil(0.013,0.24,perno,0,0.1,0.06,0,Math.PI/2); // el eje
  // el brazo, y el patín con las puntas levantadas para montarse en el riel
  pcPone(g,cajaBisel(0.13,0.045,0.13,0.01),fierro,0,0.085,0.1,0.35);
  const p=new THREE.Shape();p.moveTo(-0.2,0.045);p.quadraticCurveTo(-0.165,0,-0.12,0);p.lineTo(0.12,0);p.quadraticCurveTo(0.165,0,0.2,0.045);p.lineTo(0.185,0.062);p.quadraticCurveTo(0.15,0.034,0.11,0.034);p.lineTo(-0.11,0.034);p.quadraticCurveTo(-0.15,0.034,-0.185,0.062);p.closePath();
  const pa=new THREE.ExtrudeGeometry(p,{depth:0.09,bevelEnabled:true,bevelSize:0.004,bevelThickness:0.004,bevelSegments:2,curveSegments:8});pcPone(g,pa,gastado,0,0.02,0.105);
  for(const s of [-1,1]){ // resortes, uno a cada lado
    const N=7,C=new THREE.CatmullRomCurve3(Array.from({length:N*10+1},(_,i)=>{const a=i/10*2*Math.PI;return new THREE.Vector3(Math.cos(a)*0.019,i/(N*10)*0.1,Math.sin(a)*0.019);}));
    pcPone(g,new THREE.TubeGeometry(C,N*10,0.0038,6),perno,s*0.055,0.075,0.035,0.5);}
  const T=new THREE.CatmullRomCurve3([[0.13,0.2,-0.02],[0.19,0.255,0.0],[0.235,0.235,0.05],[0.2,0.15,0.09],[0.12,0.07,0.12]].map(q=>new THREE.Vector3(...q)));pcPone(g,new THREE.TubeGeometry(T,28,0.0125,9),cobre,0,0,0); // la trenza
  cil(0.02,0.03,goma,0.13,0.195,-0.022,0.6);pcPone(g,cajaBisel(0.05,0.012,0.045,0.003),perno,0.12,0.066,0.125);
  juntarGrupo(g,[],true);return g;
}
function zapataMano(){const m=new THREE.Group(),o=zapataMalla();o.position.y=-ZAP_.baja;o.rotation.y=Math.PI;m.add(o);return{malla:m,asa:[ZAP_.asa[0],ZAP_.asa[1]-ZAP_.baja,ZAP_.asa[2]],radio:ZAP_.asa[3]};}
const zapataMia=()=>ZAPV.manos||(ZAPV.manos={tp:zapataMano(),fp:zapataMano()});
// dónde está apoyada: en el mesón o donde la dejaron. null si alguien la lleva o ya está en el tren
function zapataSitio(){
  const p=CON.p,c=CN_.don.casa;if(p.fase!==CON_FASE.refugio||p.lleva!==null)return null;
  if(p.puesta)return{x:c.x+0.75,y:c.y,z:c.z-0.25,g:-0.5,pm:true}; // entregada: a los pies de don Washington, hasta que la monta para probar el tren
  const q=conPieza(p),m=CN_.zapata.meson;return p.pieza?{x:q.x,y:q.y||0,z:q.z,g:q.g||0,pm:!!q.pm}:{x:conX(m[0]),y:m[1],z:conZ(m[2]),g:0,pm:false};
}
function zapataInstalar(){ // una vez (la llama conductorInstalar)
  ZAPV.suelo=[scene,escenas.metroScene].map(S=>{const o=zapataMalla();o.visible=false;S.add(o);return o;});
  // el cable con que Los Topos la tenían conectada: baja del techo y muerde el patín con dos pinzas; sin la zapata, cuelga suelto
  const g=ZAPV.cable=new THREE.Group(),m=CN_.zapata.meson,goma=pcMat(0x1d1c1b,0.85),pinza=pcMat(0xb8482f,0.6,0.2),t=(P)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(...q))),24,0.013,8);
  const dx=CN_.zapata.lado+1.2-m[0],dz=m[2]-(CN_.zapata.d+1.2);
  for(const s of [-1,1]){pcPone(g,t([[dx,0.12,dz],[dx*0.7,0.03+0.05*(s>0),dz*0.6],[0.34+0.02*s,0.02,0.1],[s*0.12+0.04,0.1,0.22]]),s>0?pcMat(0x7c2a20,0.8):goma,0,0,0);pcPone(g,cajaBisel(0.03,0.028,0.1,0.006),pinza,s*0.12+0.02,0.085,0.215,0.5,0.2*s);}
  juntarGrupo(g,[],true);g.position.set(conX(m[0]),m[1],conZ(m[2]));scene.add(g);
}
// un cuadro: la que está apoyada. La que va en las manos la mueve piezas-vista.js
function updZapata(aca,metro){
  const q=zapataSitio(),aire=pzpAire(ZAP_.id);
  ZAPV.suelo.forEach((o,i)=>{o.visible=!!q&&!aire&&!!q.pm===!!i&&(i?metro:!metro);if(o.visible){o.position.set(q.x,q.y,q.z);o.rotation.y=q.g;}});
  ZAPV.cable.visible=aca;
}
