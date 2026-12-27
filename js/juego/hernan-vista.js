/* Metrorunners · js/juego/hernan-vista.js — Hernán en pantalla: tendido, en brazos de quien lo lleva (tercera y primera persona), en el suelo y en la camilla de PM-01; su mascarilla,
   el cilindro con la aguja, las tablillas y el reloj de aire. Reglas en hernan.js; la escena de Catalina, en rescates-escena.js; textos en CONFIG.rescates.quienes.medica.hernan.
   Es un solo cuerpo que cambia de lugar. Solo navegador. Script clásico: va después de rescates-escena.js. */
"use strict";
const HERV={K:null,e:null,cil:null,aguja:null,tubo:null,g:0,t:0,dobla:1,grito:9,como:"",manos:{},dicho:0,n:0,sombra:null}; // g: hacia dónde quedó tendido · grito: s desde que gritó · como: en qué estado se dibujó por última vez
const HER_NOMBRE=HER_.peso.nombre;
const HERV_={ // en brazos, desde el piso de quien lo lleva: m adelante y arriba, y hacia dónde van tronco, muslos y canillas [a su derecha, arriba, adelante]
  lejos:0.33,alto:1.0,tronco:[-0.8,0.6,0.02],frente:[0.42,0.85,-0.32],muslo:[0.8,0.58,0.16],canilla:[0.42,-0.9,0.12],
  hombro:[0.2,-0.95,-0.2],  // en primera persona, de dónde sale el brazo, desde el ojo
  espalda:[0,-0.02,0.15],corva:[0,-0.32,0.1], // dónde lo toman las manos: en la espalda, desde su pecho, y detrás de las rodillas, desde cada muslo
  dial:[-2.35,2.35]};       // rad de la aguja: lleno y vacío
const _hv=Array.from({length:12},()=>new THREE.Vector3()),_hq=Array.from({length:6},()=>new THREE.Quaternion()),_hm=new THREE.Matrix4(),HERV_0=new THREE.Quaternion();
const herMat=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:0.9,...o});

/* ---- lo que lleva puesto ---- */
function herDial(){ // la cara del manómetro: blanca, con el tramo rojo al final
  const c=mkCanvas(128,128),k=c.getContext("2d");k.fillStyle="#d9d5c6";k.fillRect(0,0,128,128);k.translate(64,64);
  const a=v=>-Math.PI/2-v; // de los radianes de la aguja a los del lienzo
  k.lineWidth=9;k.strokeStyle="#b03224";k.beginPath();k.arc(0,0,46,a(HERV_.dial[1]*0.62),a(HERV_.dial[1]),true);k.stroke();
  k.lineWidth=3;k.strokeStyle="#23282a";for(let i=0;i<=10;i++){k.save();k.rotate(-lerp(HERV_.dial[1],HERV_.dial[0],i/10));k.beginPath();k.moveTo(0,-52);k.lineTo(0,i%5?-44:-38);k.stroke();k.restore();}
  k.fillStyle="#23282a";k.font="700 17px sans-serif";k.textAlign="center";k.fillText("O₂",0,34);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
function herCilindro(){ // el portátil: de aluminio con franja verde, válvula y manómetro. De pie, la base en el origen
  const g=new THREE.Group(),al=herMat(0x9aa09c,{roughness:0.42,metalness:0.7}),ve=herMat(0x3f6a52,{roughness:0.5}),la=herMat(0xa58a48,{roughness:0.35,metalness:0.8}),ne=herMat(0x22272a,{roughness:0.6});
  const pon=(geo,m,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  pon(new THREE.CylinderGeometry(0.056,0.056,0.36,24),al,0,0.18,0);pon(new THREE.SphereGeometry(0.056,24,10,0,6.3,0,Math.PI/2),ve,0,0.36,0);pon(new THREE.CylinderGeometry(0.0568,0.0568,0.05,24),ve,0,0.32,0);
  pon(new THREE.CylinderGeometry(0.014,0.018,0.05,12),la,0,0.43,0);pon(new THREE.BoxGeometry(0.05,0.034,0.034),la,0,0.462,0);pon(new THREE.CylinderGeometry(0.017,0.017,0.018,8),ne,0,0.488,0);
  pon(new THREE.CylinderGeometry(0.0055,0.0055,0.04,8),la,-0.04,0.462,0,0,Math.PI/2);
  const d=new THREE.Group();d.position.set(0,0.462,0.04);g.add(d);const en=(geo,m,z)=>{const o=new THREE.Mesh(geo,m);o.position.z=z;d.add(o);return o;};
  const caja=en(new THREE.CylinderGeometry(0.031,0.031,0.022,24),ne,-0.006);caja.rotation.x=Math.PI/2;en(new THREE.CircleGeometry(0.0275,28),new THREE.MeshStandardMaterial({map:herDial(),roughness:0.5,emissive:0xffffff,emissiveMap:null,emissiveIntensity:0.05}),0.0056);
  const ag=HERV.aguja=new THREE.Group();ag.position.z=0.0068;d.add(ag);const p=new THREE.Mesh(new THREE.PlaneGeometry(0.0026,0.023),new THREE.MeshBasicMaterial({color:0x8e1d12}));p.position.y=0.0085;ag.add(p);en(new THREE.CircleGeometry(0.0038,12),ne,0.0074);
  HERV.dial=d;return g;
}
function herViste(K){
  const cu=new THREE.MeshPhysicalMaterial({color:0xcfe0da,roughness:0.28,transparent:true,opacity:0.52,side:THREE.DoubleSide,depthWrite:false}),go=herMat(0xb9c9c2,{roughness:0.5}),ne=herMat(0x5a6a64);
  const m=HERV.mascara=new THREE.Group(),pon=(p,geo,mt,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o;};
  // la mascarilla: una copa blanda sobre nariz y boca, su borde, la boquilla y el elástico
  const G=new THREE.SphereGeometry(0.045,22,12,0,6.3,0,1.45);G.rotateX(-Math.PI/2);G.scale(0.86,1.12,0.95);{const P=G.attributes.position;for(let i=0;i<P.count;i++)P.setX(i,P.getX(i)*(1-3.6*Math.max(0,P.getY(i))));G.computeVertexNormals();}
  pon(m,G,cu,0,0.092,-0.074,-0.14);const b=pon(m,new THREE.TorusGeometry(0.043,0.0042,8,26),go,0,0.092,-0.078,-0.14);b.scale.set(0.84,1.14,1);
  const n=pon(m,new THREE.CylinderGeometry(0.0095,0.012,0.022,12),go,0,0.084,-0.121,Math.PI/2+0.1);n.name="boquilla";HERV.boquilla=n;
  for(const s of [-1,1])pon(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.036,0.1,-0.086],[0.068,0.098,-0.055],[0.084,0.1,0],[0.07,0.105,0.06]].map(q=>new THREE.Vector3(s*q[0],q[1],q[2]))),14,0.0028,6),ne,0,0,0);
  K.head.add(m);
  // dos tablas a los lados de la canilla derecha y tres vueltas de venda
  const t=HERV.tablas=new THREE.Group(),ma=herMat(0x8a6a44,{roughness:0.85}),ve=herMat(0xc9c1ad,{roughness:0.97});
  for(const s of [-1,1]){const o=pon(t,new THREE.BoxGeometry(0.012,0.4,0.055),ma,s*0.076,-0.19,0.004,0,0,s*0.03);o.castShadow=true;}
  HERV.vendas=[];for(const y of [-0.05,-0.18,-0.31])for(let i=0;i<3;i++){const o=HERV.vendas[HERV.vendas.length]=pon(t,new THREE.TorusGeometry(0.078-0.012*(-y),0.0125,8,26),ve,0,y+(i-1)*0.018,0.004,Math.PI/2+(i-1)*0.07,0,0);o.scale.set(1.09,1.0,1.5);o.castShadow=true;}
  const sa=HERV.mancha=pon(t,new THREE.SphereGeometry(0.02,10,8),herMat(0x5c1a14,{roughness:0.9}),0.01,-0.18,-0.085);sa.scale.set(1.2,1.4,0.35);
  K.legR.kn.add(t);
}
// en la camilla de PM-01 hay dos frazadas dobladas a los pies: la que lo tapa pasa por encima de ellas y cae por los lados
function herArropa(o){
  const p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))<0.46)p.setY(i,Math.max(p.getY(i),lerp(0.205,0.34,suave(clamp((p.getZ(i)-0.2)/0.12,0,1))))); // nunca bajo el colchón ni bajo las dobladas; solo el borde cae
  p.needsUpdate=true;o.geometry.computeVertexNormals();
}
function herArma(){
  const K=HERV.K=iniciarPose(crearCuerpo(HER_.cuerpo));HERV.e=Object.assign(nuevoEstado(),{onGround:true,face:0,pface:0});K.gunM.scale.setScalar(1e-4);trajePone(K,1);herViste(K);
  HERV.frazada=reseFrazada();reseSabana(HERV.frazada,0.3);herArropa(HERV.frazada);HERV.frazada.scale.set(1.08,1.1,1);HERV.frazada.rotation.y=Math.PI/2;HERV.frazada.position.set(HER_.cama.x,HER_.cama.y+HER_.cama.alto-0.16,HER_.cama.z);
  HERV.cil=herCilindro();HERV.tubo=new THREE.Mesh(new THREE.BufferGeometry(),herMat(0xa9c4b8,{roughness:0.35,transparent:true,opacity:0.8}));HERV.tubo.frustumCulled=false;
}
// la manguera: de la mascarilla a la válvula, pasando por P (puntos del mundo)
function herManguera(S,...P){
  const a=HERV.boquilla.getWorldPosition(_hv[0]),b=HERV.cil.localToWorld(_hv[1].set(-0.06,0.462,0)),q=HERV.K.head.getWorldQuaternion(_hq[0]);
  const f=_hv[2].set(0,-0.55,-0.83).applyQuaternion(q).multiplyScalar(0.035).add(a),v=_hv[3].set(-0.07,0,0).applyQuaternion(HERV.cil.quaternion).add(b);
  HERV.tubo.geometry.dispose();HERV.tubo.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a,f,...P,v,b].map(p=>p.clone())),40,0.0045,7);
  if(HERV.tubo.parent!==S)S.add(HERV.tubo);
}

/* ---- las posturas ---- */
const herPon=(o,x=0,y=0,z=0)=>o.quaternion.setFromEuler(_herE.set(x,y,z)),_herE=new THREE.Euler();
// en brazos de C (el cuerpo de quien lo lleva): el tronco sobre el izquierdo, las rodillas sobre el derecho
function herEnBrazos(C,t){
  const K=HERV.K,P=C.player,F=P.rotation.y,r=_hv[4].set(Math.cos(F),0,-Math.sin(F)),f=_hv[5].set(-Math.sin(F),0,-Math.cos(F)),D=(v,q)=>v.set(0,0,0).addScaledVector(r,q[0]).addScaledVector(f,q[2]).setY(q[1]).normalize();
  const br=Math.sin(t*2.6)*0.012,a=D(_hv[6],HERV_.tronco),n=D(_hv[7],HERV_.frente);n.addScaledVector(a,-n.dot(a)).normalize();
  const z=_hv[8].copy(n).negate(),x=_hv[9].crossVectors(a,z);_hm.makeBasis(x,a,z);K.player.quaternion.setFromRotationMatrix(_hm);
  // sube y baja con el pecho de quien camina
  C.chest.getWorldPosition(_hv[10]);const c=_hv[10].y-P.position.y,al=HERV_.alto+(c-(C.herC??(C.herC=c)));C.herC+=(c-C.herC)*0.02;
  const pe=HERV.pelvis=(HERV.pelvis||new THREE.Vector3()).copy(P.position).addScaledVector(f,HERV_.lejos);pe.y+=al;if(FP&&C===CUERPO)pe.addScaledVector(f,0.07).y-=0.15; // en primera persona, más abajo: que deje ver
  K.player.position.copy(pe).addScaledVector(a,-H0);
  for(const o of [K.flipG,K.rig,K.hips,K.neck])o.quaternion.copy(HERV_0);K.rig.position.set(0,-0.86,0);K.flipG.position.set(0,0.86,0);K.hips.position.set(0,H0,0);
  herPon(K.spine,-0.16+br,0,0);herPon(K.chest,-0.2+br,0.06,0);herPon(K.neck,-0.1,0.2,0.1);herPon(K.head,-0.06+0.05*Math.sin(t*0.8),0.42,0.16); // la cabeza vencida hacia el hombro que lo carga
  const inv=_hq[1].copy(K.player.quaternion).invert(),L=(q,k)=>D(_hv[k],q).applyQuaternion(inv);
  for(const [G,s] of [[K.legR,1],[K.legL,-1]]){
    const u=L([HERV_.muslo[0],HERV_.muslo[1]+(s<0?0.05:0),HERV_.muslo[2]+(s<0?0.1:0)],10).clone(),v=L([HERV_.canilla[0]+(s>0?0.16:0),HERV_.canilla[1],HERV_.canilla[2]],11);
    tirMiembro(G.th,G.kn,u.x,u.y,u.z,v.x,v.y,v.z,-1,1);herPon(G.an,-0.45+0.04*Math.sin(t*4+s),0,0);G.to.quaternion.copy(HERV_0);
  }
  // las manos, sobre el cilindro que lleva en la guata
  tirMiembro(K.armR.sh,K.armR.el,0.2,-0.95,-0.24,-0.62,-0.16,-0.77,1,1);tirMiembro(K.armL.sh,K.armL.el,-0.3,-0.92,-0.25,0.7,-0.3,-0.65,1,1);
  for(const A of [K.armR,K.armL])herPon(A.wr,-0.25,0,0);MANOS.pide(K,0,"floja",1);
}
// las manos de quien lo carga: una bajo la espalda, la otra bajo las rodillas. La llama updHernan cuando él ya está en su lugar de este cuadro. C: el cuerpo de quien lo lleva; K: el mismo, o los brazos de la vista
function herSujeta(K,C=K){
  const H=HERV.K,w=K.bultoW=Math.min(1,(K.bultoW||0)+0.08),F=C.player.rotation.y,cx=Math.cos(F),sx=-Math.sin(F);
  K.player.updateWorldMatrix(true,false);K.chest.updateWorldMatrix(true,true);
  for(const s of [-1,1]){
    const p=_hv[0],n=_hv[2],d=_hv[1].set(sx*0.9-cx*s*0.35,0.12,-cx*0.9-sx*s*0.35); // d: hacia dónde van los dedos · n: hacia dónde mira la palma, contra él
    if(s<0){H.chest.localToWorld(p.set(...HERV_.espalda));n.set(0,0,-1).transformDirection(H.chest.matrixWorld);}
    else{H.legL.th.localToWorld(p.set(...HERV_.corva)).add(H.legR.th.localToWorld(_hv[3].set(...HERV_.corva))).multiplyScalar(0.5);n.set(0,0,-1).transformDirection(H.legR.th.matrixWorld);}
    d.addScaledVector(n,-d.dot(n)).normalize();ragMarco(_hq[2],_hv[3].copy(d).negate(),n.multiplyScalar(-s));
    p.addScaledVector(d,-0.085);if(C!==K){const S=(s>0?K.armR:K.armL).sh.position,q=K.chest.worldToLocal(_hv[3].copy(p)),P=AGARRE.FP.pecho,h=HERV_.hombro;S.set(s*h[0]-P[0],h[1]-P[1],h[2]-P[2]).sub(q).setLength(21*V).add(q);} // en la vista, el brazo sale casi estirado de abajo del ojo: el corte de la manga queda fuera de cuadro
    tirAlcanza(K,s,p,_hq[2],[0.75,-0.7,0.1],w);MANOS.pide(K,s,"abierta",0.8*w);}
}
const herMano=de=>HERV.manos[de]||(HERV.manos[de]={malla:new THREE.Group(),asa:[0,0,0],pose(){}});
// lo que piden piezas-vista.js y misiones-red.js para quien lo lleva
const herFP=()=>herMano("fp"),herBulto=o=>herMano(o?"o"+o.id:"yo");
// tendido: x, y, z del centro del cuerpo; g: hacia dónde tiene los pies (0: hacia +z)
function herTendido(x,y,z,g,dt){
  const K=HERV.K,e=HERV.e,t=HERV.t,h=HERV.grito,C=Math.sin(t*2.4);
  HERV.dobla+=((K.duerme?0.1:1)-HERV.dobla)*Math.min(1,dt*1.2); // dormido, la rodilla buena también se estira
  K.tiende=true;e.face=g;e.pface=g;e.x=x+Math.sin(g)*0.7;e.y=y;e.z=z+Math.cos(g)*0.7;
  for(const o of [K.flipG,K.rig])o.quaternion.copy(HERV_0);
  const d=K.duerme?0:h<2.6?1-suave(clamp((h-1.3)/1.3,0,1)):0,T=Math.sin(h*34)*0.05*d; // d: el grito, que lo arquea entero
  K.gesto={para:true,w:1,P:{spRX:0.03*C+0.2*d+T,chRX:0.05*C+0.24*d,nkRX:0.1*d,hdRX:0.04+0.34*d-(K.duerme?0:0.05*C),hdRY:K.duerme?0.45:0.12+0.22*Math.sin(t*0.5)*(1-d),hdRZ:0.06,shRX:0,
        thLX:0.3*HERV.dobla+0.35*d,knL:0.62*HERV.dobla+0.5*d,thLZ:-0.1,anL:-0.25,thRX:0.03,knR:0.05+0.05*d,thRZ:0.12,anR:-0.3,hipsRX:0}};
  if(d>0.3)MANOS.pide(K,0,"puno",d);
  for(const o of [K.player,K.legL.kn,K.legR.kn,K.neck])o.quaternion.copy(HERV_0); // animarCuerpo no les pone todos los giros: lo que quedó del cuadro anterior o de ir en brazos se borra aquí
  animarCuerpo(e,K,Math.min(dt,0.1),{ix:0,iz:0},e,false);
  if(HERV.chueca>0){K.legR.kn.rotateZ(0.38*HERV.chueca);K.legR.kn.rotateY(0.5*HERV.chueca);} // la canilla quebrada, vencida hacia afuera
  // una mano en la guata, la otra a un lado; con el grito, las dos se van hacia la pierna
  tirMiembro(K.armR.sh,K.armR.el,0.42,-0.9,0.04-0.35*d,lerp(-0.86,0.1,d),lerp(-0.3,-0.8,d),lerp(-0.34,-0.6,d),1,1);tirMiembro(K.armL.sh,K.armL.el,-0.42-0.2*d,-0.9,0.12-0.3*d,lerp(-0.2,0.2,d),-0.95,lerp(0.02,-0.5,d),1,1);
  herPon(K.armR.wr,-0.2*(1-d),0,0);herPon(K.armL.wr,0,0,0);if(d<0.3)MANOS.pide(K,0,"floja",1);
}

/* ---- un cuadro ---- después de animar a todos (updRescEscena). Dice dónde está y lo pone ahí */
function herQuien(){const h=herDe(RESCV.p);if(!h||h.e!==HER_E.brazos)return null;if(h.j===misId(players[0]))return{K:CUERPO,yo:true};const o=enRed&&otros.get(h.j);return o?{K:o.K,o}:null;}
function updHernan(dt){
  const p=RESCV.p,q=p.on&&!red.duelo&&p.q.medica,h=q&&q.h,F=RESC_FASE;if(!h){if(HERV.K)herEsconde();return;}
  const E=HER_E,aca=enMetro(players[0]),tr=q.f===F.casa?p.r.medica.trato:q.trato,L=herQuien(),x=L?L.K.player.position.x:h.e===E.cama?HER_.cama.x:h.x,z=L?L.K.player.position.z:h.e===E.cama?HER_.cama.z:h.z,y=L?L.K.player.position.y:h.e===E.cama?HER_.cama.y:h.y;
  // con Catalina ya en casa, al que se quedó arriba (o murió en la calle) no se lo vuelve a ver; las partidas de antes no saben de él
  const hay=h.e===E.cama||h.e===E.brazos&&!!L||h.e===E.muerto||h.e<E.cama&&(q.f!==F.casa||herVa(q)&&h.e!==E.queda||tr==="deja"&&!!RESCV.paciente);
  const ver=hay&&(h.e===E.cama||h.pm)===aca&&Math.hypot(x-st.x,z-st.z)<60&&Math.abs(y-st.y)<9&&!introCine();
  herReloj(q,h);if(!ver){if(HERV.K)herEsconde();return;}
  if(!HERV.K)herArma();
  const K=HERV.K,S=aca?escenas.metroScene:scene,como=h.e+":"+(L?L.K.player.id:0);HERV.t+=dt;HERV.grito+=dt;
  for(const o of [K.player,HERV.cil,HERV.frazada])if(o.parent!==S)S.add(o);K.player.visible=true;
  const firme=q.f===F.adios||q.f===F.sigue||q.f===F.casa,cama=h.e===E.cama;
  const venda=firme?1:q.f===F.ola&&h.antes>=HER_.grita?clamp((RESE.tira-3)/(HER_.ata-6),0,1):-1; // -1: todavía nada
  HERV.tablas.visible=venda>=0&&(firme||RESE.tira>2.2);HERV.vendas.forEach((o,i)=>o.visible=venda>(i+0.5)/9);HERV.mancha.visible=venda>0.6;HERV.chueca=firme||venda>=0?1-(firme?1:suave(clamp((RESE.tira-0.2)/1.1,0,1))):1;HERV.frazada.visible=cama;HERV.mascara.visible=HERV.cil.visible=HERV.tubo.visible=!cama;K.duerme=h.e===E.muerto||tr==="deja"&&(q.f!==F.adios||q.t2>8);
  HERV.aguja.rotation.z=lerp(HERV_.dial[1]*0.985,HERV_.dial[1]*0.7,clamp(h.aire/HER_.aire,0,1))+(K.duerme?0:0.02*Math.sin(HERV.t*2.4));
  if(L){
    K.tiende=false;K.gesto=null;herEnBrazos(L.K,HERV.t);K.player.updateMatrixWorld(true);if(L.K.bulto)herSujeta(L.K);if(L.yo&&FP&&fpBrazos.K&&fpBrazos.K.bulto)herSujeta(fpBrazos.K,L.K);HERV.g=L.K.player.rotation.y-Math.PI/2;
    K.spine.updateWorldMatrix(true,false);HERV.cil.position.copy(K.spine.localToWorld(_hv[0].set(0.05,-0.12,-0.2)));K.spine.getWorldQuaternion(HERV.cil.quaternion).multiply(_hq[3].setFromEuler(_herE.set(-0.1,Math.PI,-0.12)));
  }else{
    if(h.e===E.queda)HERV.g=0;
    const g=cama?Math.PI/2:HERV.g;if(HERV.como!==como)K.caeU=1;herTendido(x,y+(cama?HER_.cama.alto-0.12:h.e===E.queda?0.05:-0.02),z,g,dt);
    if(h.e===E.queda){HERV.cil.position.set(HER_.x+0.42,h.y,HER_.z-0.42);HERV.cil.rotation.set(0,0.35,0);}
    else{K.spine.updateWorldMatrix(true,false);HERV.cil.position.copy(K.spine.localToWorld(_hv[0].set(0.02,-0.16,-0.2)));K.spine.getWorldQuaternion(HERV.cil.quaternion).multiply(_hq[3].setFromEuler(_herE.set(0,Math.PI,-0.1)));}
  }
  HERV.como=como;K.player.updateMatrixWorld(true);HERV.cil.updateMatrixWorld(true);if(cama)return;
  const W=(o,k,a,b,c)=>o.localToWorld(_hv[k].set(a,b,c));K.head.updateWorldMatrix(true,true);
  if(h.e===E.queda&&!L)herManguera(S,W(K.head,4,-0.13,0.0,-0.09),_hv[5].set(HER_.x+0.27,h.y+0.09,HER_.z-0.5),_hv[6].set(HER_.x+0.31,h.y+0.12,HER_.z-0.42));
  else herManguera(S,W(K.chest,4,0.05,0.2,-0.21),W(K.chest,5,0.1,0.02,-0.2));
}
function herEsconde(){HERV.K.player.visible=HERV.frazada.visible=HERV.cil.visible=HERV.tubo.visible=false;}

/* ---- el reloj de aire ---- la misma aguja, a la vista mientras se lo llevan */
const herCaja=document.createElement("div");herCaja.id="aireHernan";herCaja.className="votoSala";herCaja.hidden=true;
herCaja.innerHTML='<h3>AIRE DE HERNÁN</h3><svg viewBox="-50 -50 100 62"><path class="a" d="M-40 0A40 40 0 0 1 40 0"/><path class="r" d="M-40 0A40 40 0 0 1 -35.6 -18.2"/><path class="f" d="M-3 0L0 -34L3 0Z"/><circle r="5"/></svg><small></small>';stage.append(herCaja);
const herFlecha=herCaja.querySelector(".f"),herNota=herCaja.querySelector("small");
function herReloj(q,h){
  const ver=q.f===RESC_FASE.sigue&&herVa(q)&&!h.pm;if(herCaja.hidden===ver)herCaja.hidden=!ver;if(!ver)return;
  const v=clamp(h.aire/HER_.aire,0,1),a=Math.round(lerp(-88,0,v));if(HERV.a!==a){HERV.a=a;herFlecha.setAttribute("transform","rotate("+a+")");herCaja.classList.toggle("poco",v<=HER_.avisa[1]);}
  wT(herNota,h.e===HER_E.brazos?h.j===misId(players[0])?"LO LLEVAS TÚ · A PM-01":"LO LLEVA "+misNombre(h.j):h.e===HER_E.suelo?"EN EL SUELO · CON CATALINA":"HAY QUE LEVANTARLO");
}

/* ---- lo que se hace y lo que pasa ---- */
function herHace(que){
  if(enRed){misionPide("resc","hernan",que);return;}
  const r=rescLugar(RESCV.p,"hernan",que)&&rescUsar(RESCV.p,players[0],"hernan",que);if(r)rescSuceso({...r,mio:true});
}
// E sin nada cerca (piezas-vista.js)
function herSuelta(){if(!herLleva(players[0]))return false;herHace("deja");return true;}
function herInstalar(){ // la llama rescEscenaInstalar
  const h=()=>herDe(RESCV.p),D=escenas.get("metro-pm01").interactables,si=(que,pm)=>{const L=ciclo.on&&!red.duelo&&rescLugar(RESCV.p,"hernan",que);return!!L&&!!L.pm===pm;};
  for(const pm of [false,true])(pm?D:USE).push({get x(){return h()?.x??1e6;},get y(){return h()?.y??0;},get z(){return h()?.z??1e6;},r:HER_.r,height:2.2,propia:true,mision:true,txt:"LEVANTAR A HERNÁN",si:()=>si("toma",pm)&&enMetro(players[0])===pm,
    fn:()=>{if(misionCarga(players[0])||pzOcupado(players[0])){toast("TIENES LAS MANOS OCUPADAS","#ffb347",true);return;}herHace("toma");}});
  const C=HER_.cama;D.push({x:C.x,y:C.y,z:C.z,r:C.r,height:2.5,propia:true,mision:true,txt:"ACOSTAR A HERNÁN",si:()=>!!herLleva(players[0]),fn:()=>herHace("acuesta")});
  D.push({x:C.x,y:C.y,z:C.z+0.7,r:1.7,height:2.5,propia:true,txt:"HABLAR CON HERNÁN",si:()=>h()?.e===HER_E.cama&&performance.now()>HERV.dicho,fn:()=>{HERV.dicho=performance.now()+6000;herDice(HER_.dichos[HERV.n++%HER_.dichos.length],true);}});
}
const herDice=(t,ya)=>ya?radioContesta(t,"#d8cfae",HER_NOMBRE):radio(t,t,"#d8cfae",HER_NOMBRE);
// true si el suceso era de aquí (la llama rescEscena)
function herSuceso(e){
  const cerca=reseCerca(RSC_.oyen),h=herDe(RESCV.p),junto=!!h&&Math.hypot(h.x-st.x,h.z-st.z)<45&&h.pm===enMetro(players[0]),M=RSC_.quienes.medica;
  if(e.t==="cuenta"){if(cerca)reseDice(M.cuenta);}
  else if(e.t==="grita"){HERV.grito=0;if(cerca){herGrita();st.shake=Math.max(st.shake||0,reseCerca(6)?0.2:0);}}
  else if(e.t==="tabla"){if(cerca)rescDice("medica",M.tabla);}
  else if(e.t==="alza"){if(e.mio){toast("LLEVAS A HERNÁN · E PARA DEJARLO EN EL SUELO","#83ffd7",true);sfx("clava",{v:0.4});}else toast((enRed?misNombre(e.j):"ALGUIEN")+" LLEVA A HERNÁN · CÚBRELO","#83ffd7",true);if(e.primera&&junto){rescDice("medica",HER_.alza);rescDice("medica",M.va);}}
  else if(e.t==="baja"){if(e.mio||e.cae)toast(e.cae&&!e.mio?"HERNÁN QUEDÓ EN EL SUELO":"DEJASTE A HERNÁN EN EL SUELO",e.cae?"#ffb347":"#e8dcc0",true);if(junto&&!h.pm&&performance.now()>(HERV.suelo||0)){HERV.suelo=performance.now()+25000;rescDice("medica",HER_.suelo[HERV.ns=((HERV.ns??-1)+1)%HER_.suelo.length]);}}
  else if(e.t==="aguja"){if(junto)rescDice("medica",HER_.aguja[e.n]);}
  else if(e.t==="muere"){if(RESCV.p.r.medica)RESCV.p.r.medica.trato="tarde";if(junto)reseDice(HER_.muere);toast("HERNÁN MURIÓ","#ff8a6a",true);conductorGuardar();}
  else if(e.t==="acuesta"){if(enRed?e.xp:true)addXP(e.xp||RSC_.xp);sfx("recoge");oficioDice("medica",HER_.cama_dice);toast("HERNÁN ESTÁ A SALVO","#83ffd7",true);conductorGuardar();if(!enRed)cicloGuardar();}
  else return false;
  return true;
}
function herGrita(){reseCorta();herDice(HER_.grito,true);}
