/* Metrorunners · js/juego/recibe-comida.js — que el hambre se vea en el comedor sin mirar el panel: la pizarra que cuelga sobre la mesa dice cuántos días de comida quedan y dónde hay más,
   la luz de la mesa baja si falta y sube cuando comen lo que trajiste, con vapor en la olla y los tazones. La mano en la guata y la espalda caída, en vecinos-falta.js. Números, CONFIG.volver.recibe.comida.
   Solo navegador. Script clásico: va después de recibe-animo.js. */
"use strict";
const RCM={g:null,tex:null,cv:null,clave:"",k:1,hambre:false,vapor:[],caras:{},cara:0,cede:0,farol:false,puesta:false,v:new THREE.Vector3(),c:new THREE.Color()}; // k: cuánta luz tiene la mesa · caras: a quién se la cambió · cara: fuerza de la lámpara sobre la gente · cede: cuánto se la deja a caraLuz · hambre: queda para menos de CONFIG.volver.gente.pocos días
// para cuántos días alcanza lo que hay, con lo guardado en el alijo
const comidaDias=(v,A)=>{const n=v?vecVivos(v).length:0;return n?(v.comida+(A.stock.conservas||0)*VEC_.caja)/n:0;};
// lo que dice la pizarra: días que hay y, si Rubén marcó algo, qué y dónde
function comidaTexto(v,A){
  const S=VOL_.gente.semana,d=Math.min(S,Math.floor(comidaDias(v,A))),i=datoHay(),q=i>=0&&["conservas","reserva"].includes(A.dat?.q)?CAJAS[i]:null;
  return{d,S,pie:d>=S?"Comida para la semana":!(v.comida+(A.stock.conservas||0)>0)?"No queda comida":d<1?"No alcanza para hoy":d===1?"Comida para un día":"Comida para "+d+" días",va:q?"Más en "+q.rotulo[0]+q.rotulo.slice(1).toLowerCase()+", a "+datoMetros(q)+" m":""};
}
// con tiza, a mano: una lata llena por día que hay y una vacía por día que falta
function comidaPinta({d,S,pie,va}){
  const c=RCM.cv.getContext("2d"),W=RCM.cv.width,H=RCM.cv.height,az=azarDe(d*31+7),t=()=>(az()-0.5)*5,tiza="#e9e4d2";
  c.fillStyle="#26302b";c.fillRect(0,0,W,H);for(let i=0;i<90;i++){c.fillStyle="rgba(220,225,210,"+(0.01+0.025*az())+")";c.beginPath();c.ellipse(az()*W,az()*H,40+az()*120,8+az()*26,az()-0.5,0,6.3);c.fill();}
  c.lineCap=c.lineJoin="round";c.fillStyle=c.strokeStyle=tiza;c.font="700 100px "+RAV.letra;if(d<VOL_.gente.pocos)c.fillStyle="#ff9a7a";c.fillText(pie,44,106,W-88);
  const a=(W-88)/S;for(let i=0;i<S;i++){
    const x=44+a*i+a*0.14+t(),y=146+t(),w=a*0.7,h=150,si=i<d;c.lineWidth=7;c.globalAlpha=si?1:0.85;c.strokeStyle=si?tiza:d<VOL_.gente.pocos?"#ff9a7a":"#9aa79c";
    c.beginPath();c.ellipse(x+w/2,y+14,w/2,13,0,0,6.3);c.moveTo(x,y+14);c.lineTo(x+t()*0.4,y+h);c.quadraticCurveTo(x+w/2,y+h+22,x+w,y+h);c.lineTo(x+w,y+14);c.stroke();
    if(si){c.lineWidth=9;for(let k=0;k<7;k++){c.globalAlpha=0.75;c.beginPath();c.moveTo(x+9,y+48+k*13+t());c.lineTo(x+w-9,y+40+k*13+t());c.stroke();}}
    else{c.beginPath();c.moveTo(x+14,y+44);c.lineTo(x+w-14,y+h-10);c.moveTo(x+w-14,y+44);c.lineTo(x+14,y+h-10);c.stroke();}
  }
  c.globalAlpha=1;if(va){c.fillStyle=c.strokeStyle="#ffcf5c";c.lineWidth=8;c.beginPath();c.moveTo(46,382);c.lineTo(100,382);c.moveTo(80,362);c.lineTo(102,382);c.lineTo(80,402);c.stroke();c.font="700 82px "+RAV.letra;c.fillText(va,124,408,W-164);}
  RCM.tex.needsUpdate=true;
}
function comidaInstalar(){
  const P=RCB_.comida.pizarra,[w,h]=P.mide,g=RCM.g=new THREE.Group(),cv=RCM.cv=document.createElement("canvas");cv.width=1024;cv.height=440;const tex=RCM.tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const palo=new THREE.MeshStandardMaterial({color:0x6b4c30,roughness:0.85}),fierro=new THREE.MeshStandardMaterial({color:0x2a2c2b,roughness:0.6,metalness:0.5}),pon=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  pon(new THREE.BoxGeometry(w,h,0.016),palo,0,0,-0.006);
  for(const s of[-1,1]){pon(new THREE.BoxGeometry(w+0.07,0.04,0.034),palo,0,s*(h/2+0.015),0);pon(new THREE.BoxGeometry(0.04,h,0.034),palo,s*(w/2+0.015),0,0);pon(new THREE.CylinderGeometry(0.004,0.004,P.cuelga,8),fierro,s*w*0.42,h/2+0.03+P.cuelga/2,0);}
  juntarGrupo(g,[],true);const cara=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:0.95,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:P.brilla}));cara.position.z=0.004;cara.receiveShadow=true;g.add(cara);
  g.position.set(...P.sitio);g.rotation.set(P.cae,P.giro,0,"YXZ");g.name="pizarra_comida";escenas.metroScene.add(g);
  const V=RCB_.comida.vapor;for(const [x,y,z,s] of V.sitios)for(let i=0;i<V.nubes;i++){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:TX_HUMO,color:0xffe2ba,transparent:true,opacity:0,depthWrite:false}));o.userData={x,y,z,s,f:i/V.nubes+x};o.visible=false;escenas.metroScene.add(o);RCM.vapor.push(o);}
}
// los que comen lo que trajiste, cuando llegas a la mesa: te miran, levantan el tazón y siguen comiendo. Una vez por comida, cada uno a su tiempo y con la cuchara abajo
function comidaBrinda(dt){
  const B=RCB_.comida.brinda,m=RCA.mesa,x=RCB_.mesa.caja[0]-st.x,z=RCB_.mesa.caja[2]-st.z;
  if(m&&!m.brindo&&Math.hypot(x,z)<B.cerca&&-(x*Math.sin(cam.yaw)+z*Math.cos(cam.yaw))>0){
    const orden=o=>{const x=st.x-o.x,z=st.z-o.z,d=Math.hypot(x,z);return d+(-(x*Math.sin(o.face)+z*Math.cos(o.face))>0.3*d?0:9);}; // primero los que te tienen de frente
    const L=Object.values(VECV.o).filter(o=>o.en==="mesa"&&o.fase==="hace"&&o.m>=1&&!o.sale&&!o.cha&&!o.tos).sort((a,b)=>orden(a)-orden(b));
    if(L.length>=Math.min(2,Object.keys(m.L).length||1)){m.brindo=true;CHA.te=Math.min(CHA.te??8,B.mira+1);L.forEach((o,i)=>{o.br=-B.sigue*i;o.gracias=B.gracias[i]||"";});
      for(const o of Object.values(VECV.o))if(o.fase==="hace"&&o.q?.[3]==="revuelve"&&!o.cha){o.br=-B.sigue;o.gracias="";}} // quien revuelve la olla no suelta el cucharón: te mira
  }
  for(const id in VECV.o){const o=VECV.o[id];if(o.br==null)continue;const lista=o.q?.[3]!=="come"||vecQuieta(o);
    if(o.br<0||o.br>0||lista)o.br+=dt;if(o.br>0&&o.br<dt*1.5&&!lista)o.br=0; // espera a que la cuchara baje
    o.brinda=_vpS(0,B.sube,o.br)*(1-_vpS(B.sube+B.queda,B.sube*2+B.queda,o.br));
    if(o.br>B.mira||o.sale||o.fase!=="hace"){o.br=null;o.brinda=0;}}
}
const comidaMira=o=>o.br!=null&&o.br>-0.5&&!CHA.d; // mientras dura, los ojos en ti
// la lámpara de la mesa, cuando estás cerca y mirándola: les da en la cara a los que comen. Es la luz de relleno del jugador, que en primera persona está apagada, así que no suma ninguna.
// También es la del farol, para quien sale a despedirte (CONFIG.volver.recibe.animo.espera.sale.luz).
// La comparte con caraLuz (piel-ojos.js), que manda solo mientras hablas con alguien; entre una y otra pasa de a poco. La llama camara.js después de caraLuz
function comidaLuz(dt){
  const F=RCB_.animo.espera.sale.luz;if(RCM.cara<0.01)RCM.farol=!!RCA.vec?.sale;const far=RCM.farol,C=far?F:RCB_.comida.cerca,[mx,,mz]=C.mesa,x=mx-st.x,z=mz-st.z,d=Math.hypot(x,z),mira=RCM.g?.visible&&far===!!RCA.vec?.sale&&FPC.on&&!introActiva(INT.p)&&-(x*Math.sin(cam.yaw)+z*Math.cos(cam.yaw))>0.4*d;
  const luz=far?F.luz:C.luz[RCM.hambre?0:1],pasa=1-Math.exp(-3*dt),L=CARAL;RCM.cara+=((mira?clamp((C.lejos-d)/1.5,0,1)*luz:0)-RCM.cara)*pasa;RCM.cede+=((CHA.d?1:0)-RCM.cede)*pasa;if(!FPC.on)RCM.cara=0;
  const a=RCM.cara*(1-RCM.cede);if(a<0.005){if(RCM.puesta&&!L.puesta&&L.color){pfill.color.copy(L.color.c);pfill.position.copy(L.color.p);pfill.distance=L.color.d;}RCM.puesta=false;return;}
  const b=L.puesta?pfill.intensity*(1-Math.min(1,a/luz)):0,k=a/(a+b);RCM.puesta=true;pluces.updateMatrixWorld();pluces.worldToLocal(RCM.v.set(...(C.desde||C.mesa))); // k: qué parte es de la lámpara
  RCM.c.setHex(far?F.color:C.color[RCM.hambre?0:1]);if(b>0){pfill.position.lerp(RCM.v,k);pfill.color.lerp(RCM.c,k);pfill.distance=lerp(pfill.distance,C.alcance,k);}else{pfill.position.copy(RCM.v);pfill.color.copy(RCM.c);pfill.distance=C.alcance;}
  pfill.intensity=a+b;
}
// un cuadro (lo llama updSalida)
function updComida(dt){
  const v=VECV.v;if(ciclo.fuera||!v||red.duelo){if(RCM.g)RCM.g.visible=false;for(const o of RCM.vapor)o.visible=false;return;}
  if(!RCM.g)comidaInstalar();RCM.g.visible=true;
  const C=RCB_.comida,A=ciclo.alijo,come=!!RCA.mesa;RCM.hambre=comidaDias(v,A)<VOL_.gente.pocos&&!come;
  const T=comidaTexto(v,A),k=JSON.stringify(T);if(k!==RCM.clave){RCM.clave=k;comidaPinta(T);}
  comidaBrinda(dt);
  // las caras: de pena con hambre; contentos los que comen lo que trajiste. A quien te espera en la compuerta lo lleva recibe-animo.js
  for(const id in VECV.o){const o=VECV.o[id],s=RCM.hambre?-C.cara[0]:come&&(o.en==="mesa"||o.br!=null)?C.cara[1]:0;if(RCA.vec?.id!==id&&(s||RCM.caras[id])){o.K.sonrie=s;RCM.caras[id]=!!s;}}
  const meta=C.luz[RCM.hambre?0:come?2:1];RCM.k+=clamp(meta-RCM.k,-dt*0.4,dt*0.4);
  const t=performance.now()/1000,f=clamp((RCM.k-1)/(C.luz[2]-1),0,1)*C.vapor.fuerza;for(const o of RCM.vapor){
    o.visible=f>0.01;if(!o.visible)continue;const u=o.userData,q=(t/C.vapor.dura+u.f)%1;o.position.set(u.x+0.03*Math.sin(q*5+u.f*9),u.y+q*C.vapor.sube*u.s,u.z+0.03*Math.cos(q*4+u.f*7));
    o.scale.setScalar((0.12+q*0.36)*u.s);o.material.rotation=u.f*5+q;o.material.opacity=f*Math.min(1,q*6)*(1-q)**1.4;}
}
