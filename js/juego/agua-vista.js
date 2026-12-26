/* Metrorunners · js/juego/agua-vista.js — lo que «Agua» cuenta sin pelear: la llave seca de PM-01, la fila de baldes de La Colonia, el silencio con la bomba armada, la calle inundada,
   las llaves dibujadas en el muro, la radio de El Ahogado y la vuelta a casa. La Cámara de Bombeo está en estanque-vista.js y las reglas en estanque.js.
   Las pistas del tren no se explican: después de «Agua» solo suena un motor lejos, en las cañerías, y Rubén cambia de tema.
   Solo navegador. Script clásico: va después de estanque-vista.js. */
"use strict";
CONFIG.agua={
  llave:{x:56.62,z:-63.55,r:4.2},     // la de la enfermería, al lado del puesto de Catalina. r: m a los que empieza
  fila:{x:50.5,z:171,paso:1.05,n:15}, // la llave de la calle; los baldes hacen la fila hacia el pozo
  calle:{r:64,alto:[-0.12,0.4]},      // m · alto del agua sobre la calle, seca e inundada
  oye:4,                              // s que se queda escuchando después de una compuerta
  silencio:0.9                        // s en que se apaga la música
};
const AGU_=CONFIG.agua,AGV={k:0,oye:0,lado:1,t:0,gota:0,aire:0,pasos:0,g:null,m:null,casa:0,seca:0,luces:null,muda:false};
// lo que ha oído, de 0 a 1: cuánto gira la cabeza (jefe-ahogado-vista.js)
const aguaOido=()=>Math.max(Math.min(1,AGV.oye),EV.e.susto);
// con la bomba armada y él escuchando, se corta la radio: lo que falte por decir espera (radio.js)
const aguaMuda=()=>EV.on&&!paused&&started&&EV.e.fase===1&&estanqueCalla(EV.e,st);

/* ---- piezas de la calle y del pozo ---- */
const AGU_NOMBRES=["SRA. ELIANA","DEPTO 14","LOS SOTO","CASA 7","PARA EL PERRO","DON LUCHO"];
function aguaCinta(txt){
  const c=mkCanvas(256,48),x=c.getContext("2d");x.fillStyle="#cfc6a8";x.fillRect(0,0,256,48);x.fillStyle="#22201c";x.font="bold 30px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(txt,128,26);
  return new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:0.9});
}
// quince baldes en fila frente a una llave que no da agua. Nadie los cuida
function aguaFila(){
  const F=AGU_.fila,g=new THREE.Group(),R=aRand(2207),y=groundYAt(F.x,F.z),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color(),mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.75});
  const B=Array.from({length:F.n},(_,i)=>{const x=F.x+(R()-0.5)*0.3,z=F.z+0.95+i*F.paso;return{x,z,y:groundYAt(x,z),a:R()*6.28,k:0.85+R()*0.3,cae:i===9};});
  const cubo=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17,0.13,0.32,16,1,true),new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.6,side:THREE.DoubleSide}),F.n),aro=new THREE.InstancedMesh(new THREE.TorusGeometry(0.17,0.012,6,18).rotateX(Math.PI/2),mat(0x8a8c86),F.n);
  const TONO=[0x6f8791,0x8a5a48,0x9a9484,0x4f6a5a,0x5a5f66];
  B.forEach((b,i)=>{q.setFromEuler(e.set(b.cae?1.45:0,b.a,0,"YXZ"));const h=(b.cae?0.15:0.16)*b.k,s=new THREE.Vector3(b.k,b.k,b.k);
    cubo.setMatrixAt(i,m4.compose(new THREE.Vector3(b.x,b.y+h,b.z),q,s));cubo.setColorAt(i,col.setHex(TONO[i%5]).multiplyScalar(0.85+R()*0.3));
    aro.setMatrixAt(i,m4.compose(new THREE.Vector3(0,0.16*b.k,0).applyQuaternion(q).add(new THREE.Vector3(b.x,b.y+h,b.z)),q,s));});
  for(const o of [cubo,aro]){o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();g.add(o);}
  AGU_NOMBRES.forEach((n,i)=>{const b=B[i*2],o=new THREE.Mesh(new THREE.PlaneGeometry(0.2,0.045),aguaCinta(n));o.position.set(b.x+0.158*b.k,b.y+0.2*b.k,b.z);o.rotation.set(0,Math.PI/2,0);g.add(o);});
  // la llave: un tubo parado con su manilla
  const pon=(geo,m,x,h,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(F.x+x,y+h,F.z+z);o.rotation.set(rx,0,rz);o.castShadow=true;g.add(o);return o;},cil=(r,h)=>new THREE.CylinderGeometry(r,r,h,12),fe=mat(0x6a7274),br=mat(0x8a6c3a),ce=mat(0x8a8a84);
  pon(new THREE.BoxGeometry(0.7,0.12,0.7),ce,0,0.06,0);pon(cil(0.035,1.05),fe,0,0.62,0);pon(cil(0.03,0.28),br,0,1.05,0.13,Math.PI/2);pon(cil(0.026,0.1),br,0,1,0.26);pon(cil(0.012,0.18),br,0,1.14,0.1,0,Math.PI/2);
  scene.add(g);USE.push({x:F.x,y,z:F.z+0.4,r:1.6,height:1.1,propia:true,si:()=>EV.e.fase!==3,txt:"ABRIR LA LLAVE",fn:()=>{sfx("cruje",{v:0.5});sfx("gas",{v:0.25});toast("NI UNA GOTA","#e8dcc0");}});
  return g;
}
// una llave de agua rayada muchas veces donde él apoyaba las manos: nadie la explica
function aguaDibujos(){
  const c=mkCanvas(1024,640),x=c.getContext("2d"),R=aRand(818);x.lineCap="round";
  for(let i=0;i<26;i++){
    const cx=70+R()*884,cy=60+R()*520,r=18+R()*46,g=R()*6.28,a=0.35+R()*0.45;x.strokeStyle=i%4?`rgba(196,200,188,${a})`:`rgba(34,40,38,${a+0.2})`;
    for(let n=0;n<2;n++){x.lineWidth=2.5+R()*2.5;x.beginPath();for(let k=0;k<=18;k++){const w=k/18*6.4+g,q=r*(0.96+R()*0.09);x[k?"lineTo":"moveTo"](cx+Math.cos(w)*q,cy+Math.sin(w)*q);}x.stroke();}
    for(let k=0;k<3;k++){const w=g+k*2.094;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(w)*r,cy+Math.sin(w)*r);x.stroke();}
    x.beginPath();x.moveTo(cx-r*0.2,cy+r);x.lineTo(cx-r*0.2,cy+r*1.7);x.moveTo(cx+r*0.2,cy+r);x.lineTo(cx+r*0.2,cy+r*1.7);x.stroke();
  }
  const o=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2.9),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,roughness:1}));
  o.position.set(esqX(39.6),EQ_.fondo+2.3,esqZ(23.455));o.rotation.y=Math.PI;o.renderOrder=1;scene.add(o);return o;
}
function aguaArma(){
  const C=AGU_.calle,h=EQ_.hoyo,g=AGV.g={fila:aguaFila(),dib:aguaDibujos()},ani=new THREE.RingGeometry(0.1,C.r,48,8).rotateX(-Math.PI/2),P=ani.attributes.position,tinte=new Float32Array(P.count*4);
  for(let i=0;i<P.count;i++)tinte.set([1,1,1,clamp((1-Math.hypot(P.getX(i),P.getZ(i))/C.r)*2.2,0,1)],i*4); // se pierde hacia el borde
  ani.setAttribute("color",new THREE.BufferAttribute(tinte,4));
  const olas=EV.p.olas.clone();olas.needsUpdate=true;olas.repeat.set(16,16);
  g.calle=new THREE.Mesh(ani,new THREE.MeshStandardMaterial({color:0x16302c,roughness:0.08,metalness:0.5,transparent:true,opacity:0.8,vertexColors:true,normalMap:olas,normalScale:new THREE.Vector2(0.5,0.5),envMapIntensity:1.5,depthWrite:false}));
  g.calle.position.set((h.x0+h.x1)/2,0,h.z0-6);g.calle.renderOrder=2;g.calle.visible=false;g.olas=olas;g.suelo=groundYAt(h.x0-6,h.z0-6);scene.add(g.calle);
  // su radio, al pie de la grieta
  const p=EV_P.radio,r=g.radio=new THREE.Group(),neg=new THREE.MeshStandardMaterial({color:0x23282a,roughness:0.6}),pon=(geo,m,a,b,c2,rx=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(a,b,c2);o.rotation.x=rx;o.castShadow=true;r.add(o);return o;};
  pon(new THREE.BoxGeometry(0.1,0.24,0.06),neg,0,0.12,0);pon(new THREE.CylinderGeometry(0.008,0.012,0.22,8),neg,0.035,0.34,0);pon(new THREE.BoxGeometry(0.075,0.07,0.004),new THREE.MeshStandardMaterial({color:0x4a4f48,roughness:0.9}),0,0.16,-0.031);
  g.led=pon(new THREE.SphereGeometry(0.008,8,8),new THREE.MeshBasicMaterial({color:0xff5030}),-0.03,0.225,-0.03);const l=glow(0xff7040,0.5,0.5,0.5);l.position.set(-0.03,0.24,-0.05);r.add(l);
  r.position.set(p.x,p.y,p.z);r.rotation.set(0,0.5,0.12);r.visible=false;scene.add(r);
}

/* ---- la llave de PM-01 ---- */
function aguaLlave(){
  const L=AGU_.llave,F=OFI_.medica.y,g=AGV.m=new THREE.Group(),mat=(c,r=0.6,m=0.1)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m}),cr=mat(0xa8acac,0.3,0.7),pon=(geo,m,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},cil=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n);
  pon(cajaBisel(0.46,0.16,0.62),mat(0xc4c6be,0.35),0,0.84,0);pon(cajaBisel(0.34,0.03,0.48),mat(0x6e7470,0.5),-0.01,0.916,0);pon(cil(0.045,0.055,0.78),mat(0x7a7e7a),0.06,0.4,0);
  pon(cil(0.018,0.018,0.3),cr,0.16,1.08,0);pon(cil(0.016,0.016,0.2),cr,0.07,1.21,0,0,Math.PI/2);pon(cil(0.013,0.013,0.06),cr,-0.02,1.18,0);pon(cil(0.03,0.03,0.03),mat(0x8a3a2a),0.16,1.24,0);
  const chorro=g.chorro=pon(cil(0.011,0.007,0.26,8),new THREE.MeshStandardMaterial({color:0xb8d0cc,transparent:true,opacity:0.65,roughness:0.1}),-0.02,1.03,0);chorro.castShadow=false;chorro.visible=false;
  // los bidones que cuenta: con agua hay uno
  const llenos=g.bidon=[];for(let i=0;i<5;i++){const x=-0.05-(i%2)*0.34,z=0.62+Math.floor(i/2)*0.36,b=pon(cil(0.14,0.15,0.4),new THREE.MeshStandardMaterial({color:0x9ab0b4,transparent:true,opacity:0.42,roughness:0.2}),x,0.2,z);pon(cil(0.045,0.05,0.06),mat(0x3a5a7a),x,0.43,z);
    const a=pon(cil(0.13,0.14,0.34),mat(0x2f5652,0.15),x,0.18,z);a.visible=i===0;b.renderOrder=2;llenos.push(a);}
  g.position.set(L.x,F,L.z);escenas.metroScene.add(g);
}
const aguaVio=k=>{try{return localStorage.getItem("mr_agua")===k;}catch(_){return AGV.vio===k;}},aguaMarca=k=>{AGV.vio=k;try{localStorage.setItem("mr_agua",k);}catch(_){}};
// entra a la enfermería: antes de «Agua» sale aire; después, corre
function aguaCasa(dt){
  const m=AGV.m,e=EV.e,L=AGU_.llave,cerca=Math.hypot(st.x-L.x,st.z-L.z)<L.r;if(!m)return;
  const con=e.fase===3,don=con&&e.destino==="grieta";m.bidon.forEach((b,i)=>b.visible=con||i===0);
  if(!con&&aguaVio("casa"))aguaMarca("");
  if(!con&&!AGV.seca&&cerca&&!e.fase&&!e.leida&&rubenCampana()&&rubenTorreGanada()&&pmLuz()&&oficioEsta("medica")&&!(LUZV.prende>0)&&!RADIO.va){
    AGV.seca=1;sfx("cruje",{v:0.6});sfx("gas",{v:0.3});audLuego(()=>sfx("burbujas",{v:0.4}),900);
    oficioDice("medica","Aire. Puro aire. Un bidón lleno y cuatro vacíos: con esta gente, agua para un día.");rubenAsigna();
  }
  if(con&&cerca&&!AGV.casa&&!aguaVio("casa")&&oficioEsta("medica")){AGV.casa=0.01;AGV.dicho=0;aguaMarca("casa");}
  if(AGV.casa>0){ // ella se lava las manos y no dice nada
    const a=AGV.casa+=dt;
    if(AGV.dicho<1&&a>7){AGV.dicho=1;tone(41,47,5,"sawtooth",0.05);tone(62,70,5,"sine",0.05);_noiseBurst(4.5,140,"lowpass",0.8,0.09,90);} // un motor, muy lejos, por las cañerías
    if(AGV.dicho<2&&a>12.5){AGV.dicho=2;if(!don)oficioDice("medica","Alcanzó para llenar los bidones. Después se cortó.");rubenDice("ag_motor",true);}
    if(AGV.dicho<3&&a>17){AGV.dicho=3;sfx("radio");sfx("radio");} // sube la radio
    if(a>26)AGV.casa=-1;
  }
  const seca=LIN_ON&&LIN.p.abierta&&LIN.p.fase<LIN_F.hecha&&AGV.casa<=0; // sin luz la bomba se para, hasta «La línea»
  m.chorro.visible=!seca&&don&&(AGV.casa>0||cerca)||!don&&AGV.casa>0&&AGV.casa<9;
  if(m.chorro.visible&&(AGV.gota-=dt)<0){AGV.gota=0.32;const d=Math.hypot(st.x-L.x,st.z-L.z);_noiseBurst(0.42,1900,"bandpass",0.7,0.028*clamp(1-d/14,0,1),1500);}
}

/* ---- lo que pasa abajo y arriba (lo llama evContar) ---- */
function aguaSuceso(ev){
  if(ev.t==="compuerta"){const e=enemies.find(q=>q.aho&&q.aho.acc==="grieta");if(e){AGV.oye=1+AGU_.oye/2;AGV.lado=Math.random()<0.5?-1:1;audLuego(()=>ahoOye(e,"cruje",0.8),700);}}
  else if(ev.t==="revienta"){st.shake=Math.max(st.shake,0.5);if(ev.mal)radio("DESPERTÓ","Lo despertaron. ¡Se abrió la pared! ¡Arriba, arriba!","#ff5060","RUBÉN");}
  else if(ev.t==="seca"){sfx("tapa");toast("LA CALLE SE SECÓ · AHORA SE ARRASTRA","#83ffd7",true);}
  else if(ev.t==="moja"){sfx("chapoteo");toast("EL AGUA VUELVE A SUBIR","#ffb347",true);}
  else if(ev.t==="rendido"){sfx("gorgoteo",{v:0.6});[0,900].forEach(q=>setTimeout(()=>{tone(1150,1720,0.22,"sine",0.06);setTimeout(()=>tone(1720,1180,0.34,"sine",0.06),240);},1400+q)); /* el silbido con que don Mario llamaba a su perro */rubenDice("ag_baja",true);}
  else if(ev.t==="entra"){sfx("chapoteo",{v:0.7});if(!enRed||ev.j===red.id)toast("AGUANTA · SI TE MUEVES, SE ABRE","#83ffd7");else toast(misNombre(ev.j)+" ESTÁ TAPANDO LA GRIETA","#83ffd7",true);}
  else if(ev.t==="suelta"){sfx("chapoteo");toast("LA GRIETA SE ABRIÓ · ALGUIEN TIENE QUE TAPARLA","#ffb347",true);}
  else if(ev.t==="frase")rubenDice("ag_aguanta"+(ev.n+1),true);
  else if(ev.t==="releva"){sfx("gorgoteo",{v:0.5});toast("SE LEVANTÓ · VUELVE A SU LUGAR","#e8dcc0",true);estanqueGuardar();}
  else if(ev.t==="radio"){
    if(ev.antes){sfx("radio");radio("","Aguanta un poco más... Aguanta un poco más...","#c9b48a","UNA VOZ GASTADA");return true;}
    sfx("radio");radio("","...cuchái, Mario? ...Ya sé que se quieren devolver. Ella tiene que estar ahí. Aguanta un poco más... Aguanta un poco más...","#c9b48a","UNA VOZ GASTADA");rubenDice("ag_radio",true);estanqueGuardar();
  }else return false;
  return true;
}

/* ---- un cuadro (lo llama updEstanque) ---- */
function updAgua(dt){
  if(!AGV.m)aguaLlave();
  if(escenas.current!=="superficie"){aguaCasa(dt);AGV.k=Math.max(0,AGV.k-dt);return;}
  if(!AGV.g)aguaArma();
  const e=EV.e,G=AGV.g,C=AGU_.calle,muda=aguaMuda(),calma=muda||EV.on&&estanqueCalla(e,st)||e.fase===4&&e.vencido;
  if(!paused){AGV.t+=dt;AGV.oye=Math.max(0,AGV.oye-dt/2);AGV.k=clamp(AGV.k+(calma?dt:-dt/2)/AGU_.silencio,0,1);}
  if(AGV.muda&&!muda&&!RADIO.va&&RADIO.cola.length)radioAbrir(RADIO.cola.shift()); // lo que esperaba
  AGV.muda=muda;
  // se corta la luz de la cámara cuando se abre la pared
  if(!AGV.luces)AGV.luces=LS.filter(l=>enPozo(l.x,l.z,1)&&l.y<2);
  const osc=estanqueCorre(e);if(AGV.osc!==osc){AGV.osc=osc;for(const l of AGV.luces)l.off=osc;}
  const k=e.fase===4?e.calle:e.fase===5&&G.nivel>0?0:e.fase===2?0.1:0;G.nivel=(G.nivel||0)+(k-(G.nivel||0))*(1-Math.exp(-1.5*dt));
  G.calle.visible=e.fase===4&&G.nivel>0.03;G.calle.position.y=G.suelo+lerp(C.alto[0],C.alto[1],G.nivel);G.olas.offset.set(AGV.t*0.05,AGV.t*0.07);
  G.radio.visible=e.fase===5&&e.av>=1;if(G.radio.visible)G.led.visible=e.oida||AGV.t%1.4<0.5;
  if(paused)return;
  if(G.calle.visible&&G.nivel>0.3&&st.onGround&&st.y<G.suelo+0.5&&Math.hypot(st.vx,st.vz)>1.5&&!enPozo(st.x,st.z)&&(AGV.pasos-=dt)<0){AGV.pasos=0.3;puff(st.x,G.calle.position.y+0.05,st.z,5,0xb8c8be,2.2,2);sfx("charco",{v:0.7});}
  if(e.en===0&&!st.inmovil)st.shake=Math.max(st.shake,0.04+0.05*e.av); // la fuerza del agua en la espalda
  if(calma&&e.fase!==4){ // gotas y tu respiración
    if((AGV.gota-=dt)<0){AGV.gota=1.1+Math.random()*2.2;sfx("drip");}
    if((AGV.aire-=dt)<0){AGV.dentro=!AGV.dentro;AGV.aire=AGV.dentro?1.5:2.1;_noiseBurst(AGV.dentro?0.8:1.1,AGV.dentro?900:620,"bandpass",1.3,0.016+0.012*e.susto,AGV.dentro?1500:380);}
  }
}
