/* Metrorunners · js/juego/rescates-escena.js — Catalina con Hernán, el herido de City Point: ella de rodillas mientras le endereza la pierna y la amarra, la decisión de la sala
   (llevarlo o dejarlo), cómo se despide si lo dejan, y la cámara, que se acerca sin quitarle el control a nadie: apenas alguien se mueve, vuelve. Reglas en rescates.js y hernan.js;
   el cuerpo de Hernán, en hernan-vista.js; textos en CONFIG.rescates.quienes.medica. Solo navegador. Script clásico: va después de rescates-vista.js. */
"use strict";
const RESE={g:null,toma:null,k:0,calla:0,vista:true,espera:[],luz:null,x:0,z:0,mov:0,tira:9}; // toma: {id, t, dura} · k: cuánto manda la cámara de la escena (0 a 1) · tira: s desde que le enderezó la pierna · calla: s sin ofrecer nada, para oírla
const RESE_M=RSC_.quienes.medica,RESE_A=RESE_M.adios,RESE_CORTA=8; // m: más lejos, la escena no se ve de cerca
const RESE_NOMBRE=OFI_.medica.nombre.toUpperCase();
function reseCorta(){RADIO.cola=RADIO.cola.filter(m=>m.quien!==RESE_NOMBRE);if(RADIO.va?.quien===RESE_NOMBRE)radioAbrir(null);}
function reseDice(t){reseCorta();rescDice("medica",t);} // contesta al tiro, sin terminar lo que estaba diciendo
const reseCerca=r=>!st.pm&&Math.hypot(RESE_M.x-st.x,RESE_M.z-st.z)<r&&Math.abs(RESE_M.y-st.y)<2;

/* ---- dónde lo atiende ---- la manta en que está tendido, el suero, el farol, y la frazada con que lo tapa si se queda. Su forma, de la cabeza (v=0) a los pies: [v, medio ancho, alto] */
const RESE_FAROL=[0.15,1.3];
const RESE_F=[[0,0.12,0.02],[0.04,0.16,0.33],[0.13,0.17,0.38],[0.19,0.17,0.31],[0.25,0.33,0.34],[0.38,0.38,0.4],[0.5,0.37,0.38],[0.62,0.32,0.33],[0.78,0.31,0.33],[0.88,0.3,0.36],[0.95,0.28,0.4],[0.985,0.22,0.2],[1,0.14,0.02]],RESE_L=2.02;
function reseFrazada(){ // de lana gris, con sus franjas y la trama gruesa
  const c=mkCanvas(256,512),k=c.getContext("2d");k.fillStyle="#57534c";k.fillRect(0,0,256,512);
  for(const [y,h,q] of [[28,20,"#7d3b2e"],[56,7,"#b7a888"],[430,20,"#7d3b2e"],[458,7,"#b7a888"],[418,5,"#2e3a3a"],[20,5,"#2e3a3a"]]){k.fillStyle=q;k.fillRect(0,y,256,h);}
  for(let y=0;y<512;y+=3)for(let x=0;x<256;x+=3){k.fillStyle=(x+y)%2?"rgba(0,0,0,.16)":"rgba(255,245,225,.07)";k.fillRect(x,y,2,2);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const G=new THREE.PlaneGeometry(0.98,RESE_L,18,40);G.rotateX(-Math.PI/2);const s=new THREE.Mesh(G,new THREE.MeshStandardMaterial({map:t,roughness:0.95,side:THREE.DoubleSide}));s.castShadow=s.receiveShadow=true;return s;
}
function rescPaciente(C,q){
  const g=new THREE.Group(),m=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:0.95,...o});
  const s=reseFrazada(),c=new THREE.Mesh(new THREE.BoxGeometry(0.78,0.07,1.96),m(0x3d4a40));c.position.y=0.035;
  c.receiveShadow=true;s.visible=false;g.add(s,c);
  if(hasModel("prop_suero")){const o=new THREE.Mesh(...muebleGLB("prop_suero"));o.position.set(1.12,0,-0.62);o.castShadow=true;g.add(o);}
  // el farol con que atiende: en el suelo, a los pies de él, le da en la cara y en las manos
  const f=new THREE.Group(),en=(r,R,h,y,mt)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,R,h,16),mt);o.position.y=y;f.add(o);},ne=m(0x2b2d2c,{roughness:0.55,metalness:0.4});
  en(0.075,0.085,0.05,0.025,ne);en(0.055,0.055,0.13,0.115,new THREE.MeshBasicMaterial({color:0xffdca0}));en(0.03,0.08,0.05,0.205,ne);for(let i=0;i<4;i++){const o=new THREE.Mesh(new THREE.BoxGeometry(0.008,0.15,0.008),ne);o.position.set(Math.cos(i*1.571)*0.068,0.115,Math.sin(i*1.571)*0.068);f.add(o);}
  const as=new THREE.Mesh(new THREE.TorusGeometry(0.06,0.005,6,16,Math.PI),ne),hl=glow(0xffc27a,0.7,0.7,0.5);as.position.y=0.22;hl.position.y=0.12;f.add(as,hl);f.position.set(RESE_FAROL[0],0,RESE_FAROL[1]);g.add(f);
  g.position.set(C.x,q.y,C.z);scene.add(g);RESE.g={g,s};
  LS.push(RESE.luz={x:C.x+RESE_FAROL[0],y:q.y+0.5,z:C.z+RESE_FAROL[1],col:0xffc88a,k:2.8,in:true,off:true});
  return g;
}
// la frazada, desde v (0: la cara tapada; 1: los pies). Al subirla se arruga en el borde
function reseSabana(s,v){
  const p=s.geometry.attributes.position;if(Math.abs((s.tapa??9)-v)<0.002)return;s.tapa=v;
  for(let i=0;i<p.count;i++){
    const f=Math.floor(i/19)/40,u=v+(1-v)*f,x=(i%19/18-0.5)*0.98;let k=1;while(k<RESE_F.length-1&&u>RESE_F[k][0])k++;
    const a=RESE_F[k-1],b=RESE_F[k],t=suave(clamp((u-a[0])/(b[0]-a[0]),0,1)),w=lerp(a[1],b[1],t),h=lerp(a[2],b[2],t),d=Math.max(0,Math.abs(x)-w);
    p.setXYZ(i,x,0.085+(h+0.03)*Math.exp(-d*d*90)*(1-0.25*Math.min(1,Math.abs(x)/w)**2)+0.006*Math.sin(x*31+u*17)+0.005*Math.sin(u*61-x*13)+(v>0.02?0.035*Math.exp(-f*f*900):0),(u-0.5)*RESE_L);
  }
  p.needsUpdate=true;s.geometry.computeVertexNormals();
}
const RESE_SUBE=9; // s de la despedida en que empieza a taparlo
function resePaciente(q){
  const R=RESE.g;if(!R)return;if(RESE.luz.off=!R.g.visible)return;
  const deja=q.f>=RESC_FASE.sigue&&RESCV.p.r.medica?.trato==="deja",k=!deja?0:q.f===RESC_FASE.adios?suave(clamp((q.t2-RESE_SUBE)/2.6,0,1)):1;
  R.s.visible=k>0.02;if(R.s.visible)reseSabana(R.s,lerp(0.95,0.27,k));
}

/* ---- la decisión ---- */
const reseVoto=document.createElement("div");reseVoto.id="votoHora";reseVoto.className="votoSala";reseVoto.hidden=true;
reseVoto.innerHTML="<h3></h3>"+RESC_TRATOS.map(k=>"<p><b>"+RESE_A[k].op+"</b><span>"+RESE_A[k].que+"</span></p>").join("")+"<small></small>";reseVoto.firstChild.textContent=RESE_A.titulo;stage.append(reseVoto);
const reseTit=[...reseVoto.querySelectorAll("b")],reseNota=reseVoto.querySelector("small");
function reseHace(id){
  if(enRed){misionPide("resc","adios",id);return;}
  const r=rescUsar(RESCV.p,players[0],"adios",id);if(r)rescSuceso({...r,mio:true});
}
function rescEscenaInstalar(){ // la llama rescInstalar
  USE.push({x:RESE_M.x,y:RESE_M.y,z:RESE_M.z,r:3,height:2.5,propia:true,txt:RESE_A.carga.op+"   ·   Q · "+RESE_A.deja.op,si:()=>ciclo.on&&!red.duelo&&!st.pm&&!!rescLugar(RESCV.p,"adios","carga"),fn:()=>reseHace("carga"),alt:()=>reseHace("deja")});
  herInstalar();
}
function resePanel(q){
  const ver=q.f===RESC_FASE.adios&&!q.trato&&reseCerca(RESE_CORTA)&&!RESE.toma;
  if(reseVoto.hidden===ver)reseVoto.hidden=!ver;if(!ver)return;
  const V=[...q.votos.values()],n=enRed?red.jugadores.length:1;
  RESC_TRATOS.forEach((k,i)=>{const c=V.filter(v=>v===k).length;wT(reseTit[i],RESE_A[k].op+(n>1&&c?" · "+c:""));});
  wT(reseNota,n<2?"SE DECIDE UNA SOLA VEZ":V.length?"VOTARON "+V.length+" · "+Math.ceil(q.votoT)+" S":"VOTAN LOS QUE ESTÁN CON ELLA");
}
// lo que pasó. Devuelve true si el suceso era de la escena
function rescEscena(e){
  if(e.t==="voto"){
    if(enRed)toast(e.mio?"ELEGISTE · "+RESE_A[e.id].op:misNombre(e.j)+" ELIGIÓ · "+RESE_A[e.id].op,e.mio?"#9dffc9":"#ffe2a8",true);return true;
  }
  if(e.t==="grita")RESE.tira=0;
  if(e.t==="adios"){if(reseCerca(RSC_.oyen))rescDice("medica",RESE_A.dice);RESE.vista=false;return true;}
  if(e.t==="trato"){
    const q=RESCV.p.q.medica,A=RESE_A[e.id];if(RESCV.p.r.medica)RESCV.p.r.medica.trato=e.id;q.t2=0;
    if(reseCerca(RSC_.oyen))reseDice(A.dice);
    reseToma(e.id,A.dura-0.4);conductorGuardar();return true;
  }
  return herSuceso(e);
}

// desde que empieza la oleada hasta que ella parte, nadie más habla por la radio. Lo que no era urgente se dice después
function reseCalla(){const q=RESCV.p.q.medica;return!!(RESCV.p.on&&q&&(q.f===RESC_FASE.ola||q.f===RESC_FASE.adios||RESE.calla>0)&&reseCerca(RESE_A.r));}
function reseSolo(quien,m){
  if(!reseCalla()||m[2]==="#ff5060"||quien===RESE_NOMBRE||quien===HER_NOMBRE)return false;
  RESE.espera.push(m);if(RESE.espera.length>3)RESE.espera.shift();return true;
}
/* ---- la cámara ---- [desde dónde, hasta dónde, a qué mira], en m desde el pecho de Hernán (x: hacia sus pies de costado, z: hacia los pies) */
const RESE_T={
  aguja:[[0.62,0.6,0.02],[0.53,0.55,-0.16],[0.41,0.46,-0.42]], // el manómetro, casi en cero
  mira:[[1.25,0.62,0.75],[0.95,0.72,0.5],[-0.75,0.74,-0.12]],  // desde el otro lado del cuerpo, a la altura de él: ella y la cara de él
  carga:[[1.5,0.85,1.1],[1.25,0.95,0.8],[-0.4,0.5,-0.1]],
  deja:[[0.95,0.95,-1.55],[0.5,1.2,-1.75],[-0.35,0.42,0]]};     // sobre la cabeza de él, mientras ella lo duerme y lo tapa
const RESE_LUZ={x:HER_.x+0.55,y:RESE_M.y+1.15,z:HER_.z+0.75,col:0xffcf9c,k:1.5,d:4.5}; // la linterna de examen, apoyada: le da en la cara
// nota: la hoja que se está leyendo, de cerca (la llama rastroSuceso)
function reseNotaToma(q,i){
  const s=Math.sin(q.giro),c=Math.cos(q.giro),d=i===1?0.62:1,p=(a,y)=>[q.x+s*a,q.y+y,q.z+c*a];
  if(Math.hypot(q.x-st.x,q.z-st.z)<4)reseToma("nota",4.5,q.muro?[p(0.62,0.02),p(0.54,0),p(0,0)]:[p(0.3*d,0.56*d),p(0.26*d,0.5*d),p(0.01,0)]);
}
function reseToma(id,dura,V){
  if(!V&&!reseCerca(RESE_CORTA)||st.inmovil||introCine()||enemies.some(e=>e.hp>0&&Math.hypot(e.x-st.x,e.z-st.z)<14&&Math.abs(e.y-st.y)<3))return;
  const C=HER_;RESE.V=V||RESE_T[id].map(([x,y,z])=>[C.x+x,RESE_M.y+y,C.z+z]);RESE.id=id;
  RESE.toma={id,t:0,dura};RESE.x=st.x;RESE.z=st.z;RESE.mov=0;
}
const _reseA=new THREE.Vector3(),_reseB=new THREE.Vector3(),_reseQ=new THREE.Quaternion(),_reseP=new THREE.Vector3();
// un cuadro, justo después de updCamera
function updRescEscena(dt,inp){
  updHernan(dt);reseManos(dt);
  const T=RESE.toma;if(!T&&RESE.k<=0)return;
  if(T){
    T.t+=dt;RESE.mov=Math.hypot(inp.ix||0,inp.iz||0)>0.3?RESE.mov+dt:0;
    if(T.t>=T.dura||RESE.mov>0.12||Math.hypot(st.x-RESE.x,st.z-RESE.z)>0.6||st.inmovil||AR.ap>0.3||paused||panel.classList.contains("on")||!started)RESE.toma=null;
    if(!RESE.toma&&T.t>=T.dura&&T.luego)reseToma(...T.luego);
    RESE.u=Math.min(1,T.t/T.dura);
  }
  RESE.k=clamp(RESE.k+(RESE.toma?dt/0.9:-dt/0.45),0,1);stage.classList.toggle("escena",!!RESE.toma);
  INT_LUCES.length=0;if(RESE.k<=0)return;
  if(!introCine())INT_LUCES.push(RESE.id==="nota"?{x:RESE.V[0][0],y:RESE.V[0][1]+0.35,z:RESE.V[0][2],col:0xdfe9ff,k:0.55*RESE.k,d:2.5}:{...RESE_LUZ,k:RESE_LUZ.k*RESE.k});
  const k=suave(RESE.k),[a,b,m]=RESE.V,u=suave(RESE.u);
  _reseP.copy(camera.position);_reseQ.copy(camera.quaternion);
  _reseA.set(lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u));_reseB.set(...m);
  camera.position.copy(_reseA);camera.lookAt(_reseB);
  if(k<1){camera.quaternion.slerp(_reseQ,1-k);camera.position.lerp(_reseP,1-k);}
  if(k>0.5)player.visible=Math.hypot(st.x-_reseA.x,st.z-_reseA.z)>1.1&&!FP; // quien mira no tapa la escena
}

/* ---- Catalina ---- de rodillas junto a él: le cuida el pecho mientras la buscan, le endereza la pierna y la amarra en la oleada, y levanta la vista cuando pregunta */
function resePose(q,s,K){
  const F_=RESC_FASE,h=q.h,E=HER_E,tr=q.trato,t=performance.now()/1000,suelo=q.f===F_.sigue&&(h.e===E.suelo||h.e===E.muerto)&&Math.hypot(h.x-q.x,h.z-q.z)<1.35&&Math.hypot(s.vx,s.vz)<0.4;
  const rod=q.f===F_.espera||q.f===F_.ola||q.f===F_.adios&&(tr!=="deja"||q.t2<12)||q.f===F_.sigue&&h.e===E.queda&&tr==="carga"||suelo;
  if(!rod){K.rea=null;K.gesto=null;return;}
  const F=s.face,fx=-Math.sin(F),fz=-Math.cos(F),g=F+Math.PI/2,pie=q.f===F_.ola?0.46:0,c=CAI_.lado+(suelo?0:0.24); // en la oleada está a la altura de la canilla
  K.rea={p:suelo?{x:h.x+Math.sin(g)*CAI_.pecho,z:h.z+Math.cos(g)*CAI_.pecho}:{x:s.x+fx*c+Math.sin(g)*(CAI_.pecho+pie),z:s.z+fz*c+Math.cos(g)*(CAI_.pecho+pie)},face:g};
  // el tronco; las manos las pone reseManos. Mira lo que hace, a los que la cuidan mientras amarra, y a la sala cuando pregunta
  const tira=reseTira(q),deja=q.f===F_.adios&&tr==="deja",tapa=deja?suave(clamp((q.t2-RESE_SUBE+0.6)/0.8,0,1)):0,pide=q.f===F_.adios&&!tr||q.f===F_.sigue&&h.e===E.queda?1:0;
  const ojea=q.f===F_.ola&&!tira?suave(clamp((Math.sin(t*0.6)-0.75)/0.15,0,1)):0,b=0.02*Math.sin(t*1.6),baja=q.f===F_.ola?1:0;
  K.gesto={para:true,w:1,P:{shLX:0.6,shRX:0.6,elL:0.6,elR:0.6,spRX:-0.5-0.16*baja+0.3*tira+0.14*pide-0.06*tapa,chRX:-0.44-0.14*baja+0.2*tira+0.14*pide+b,hdRX:-0.12+0.1*tira+0.5*pide+0.45*ojea-(h.e===E.muerto?0.22:0),hdRY:0.7*ojea,hdRZ:0.05}};
}
// cuánto está tirando de la pierna (0 a 1): de una vez, echándose atrás
const reseTira=q=>q.f===RESC_FASE.ola&&q.h.antes>=HER_.grita?Math.sin(Math.PI*clamp(RESE.tira/1.5,0,1)):0;
const RESE_MANOS={},_reseW=new THREE.Vector3(),_reseF=new THREE.Vector3(),_reseH=new THREE.Quaternion();
// dónde va cada mano, sobre el cuerpo de Hernán (ya animado). Devuelve [hueso, x, y, z, cuánto baja la mano, dedos] por mano: d derecha, i izquierda
function reseTareas(q){
  const F_=RESC_FASE,H=HERV.K,t=performance.now()/1000,kn=H.legR.kn,pecho=y=>[H.chest,0.06,y,-0.17,0.35,"palma"];
  if(q.f===F_.ola){
    const T=RESE.tira,ya=q.h.antes>=HER_.grita,tr=reseTira(q);
    if(!ya||T<1.6)return{i:[kn,0,-0.02,-0.11,0.5,"garra"],d:[kn,0,-0.33-0.07*tr,-0.1-0.05*tr,0.5,"garra"]}; // sujeta la rodilla y el tobillo, y tira
    const u=clamp((T-3)/(HER_.ata-6),0,1),y=-0.04-0.29*u,a=t*4.4; // la venda: una mano la pasa alrededor, la otra aguanta las tablas
    return{i:[kn,0.02,y+0.13>-0.02?y-0.14:y+0.13,-0.12,0.5,"garra"],d:[kn,0.13*Math.cos(a),y,-0.115-0.05*Math.abs(Math.sin(a)),0.35,"puno"],rollo:u<1};
  }
  if(q.f===F_.adios&&q.trato==="deja"){
    const T=q.t2;
    if(T<6.5)return{i:[H.armR.el,0,-0.12,-0.06,0.45,"garra"],d:[H.armR.sh,0.03,-0.17,-0.13+0.04*suave(clamp((T-2)/0.8,0,1)),0.6,"pinza"],jeringa:true};
    if(T<RESE_SUBE-0.4)return{i:pecho(0.2),d:[H.armR.wr,0,-0.05,-0.07,0.4,"garra"]}; // le toma la mano hasta que se duerme
    const y=lerp(-0.26,0.12,suave(clamp((T-RESE_SUBE)/2.6,0,1)));return{i:[H.spine,0.05,y+0.06,-0.21,0.3,"garra"],d:[H.spine,0.0,y-0.2,-0.21,0.3,"garra"]};
  }
  if(q.f===F_.espera){const m=Math.sin(t*1.7);return{i:[H.head,0.02,0.05+0.01*m,-0.17,0.3,"garra"],d:[H.chest,0.05,0.02+0.03*Math.sin(t*0.9),-0.18-0.012*m,0.35,"palma"]};}
  return{i:pecho(0.2),d:[H.armR.wr,0,-0.05,-0.07,0.4,"garra"]};
}
// las manos de Catalina sobre él: llegan de a poco y no saltan de una tarea a otra
function reseManos(dt){
  const v=RESCV.c.medica,q=RESCV.p.q.medica;if(!v||!q||dt<=0)return;
  const K=v.K,M=RESE_MANOS,hay=K.rea&&K.gesto&&K.reW>0.7&&K.player.visible&&HERV.K&&HERV.K.player.visible;M.w=clamp((M.w||0)+(hay?dt:-dt)/0.6,0,1);
  const T=hay?reseTareas(q):null;reseLleva(K,"rollo",!!T&&!!T.rollo);reseLleva(K,"jeringa",!!T&&!!T.jeringa);if(!T){M.d=M.i=null;return;}
  K.player.updateWorldMatrix(true,false);K.chest.updateWorldMatrix(true,true);const F=K.player.rotation.y;
  for(const [k,s] of [["d",1],["i",-1]]){
    const [o,x,y,z,baja,dedos]=T[k];o.updateWorldMatrix(true,false);o.localToWorld(_reseW.set(x,y,z));
    const p=M[k]||(M[k]=(s>0?K.armR:K.armL).wr.getWorldPosition(new THREE.Vector3()));p.lerp(_reseW,1-Math.exp(-dt*9));
    _reseF.set(-Math.sin(F),-baja*1.6,-Math.cos(F)).normalize();p.addScaledVector(_reseF,-0.07); // la muñeca queda detrás de la palma
    tirAlcanza(K,s,_reseW.copy(p),tirPlana(_reseH,_reseF,s,1),[0.8,-0.5,0.3],suave(M.w));p.addScaledVector(_reseF,0.07);MANOS.pide(K,s,dedos,0.9);
  }
}
// lo que tiene en la mano derecha: el rollo de venda o la jeringa
function reseLleva(K,que,ver){
  const M=RESE_MANOS;if(!M[que]){
    if(!ver)return;const g=M[que]=new THREE.Group(),m=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:0.9,...o}),en=(r,R,h,y,mt)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,R,h,14),mt);o.position.y=y;g.add(o);};
    if(que==="rollo"){en(0.028,0.028,0.07,0,m(0xc9c1ad));g.rotation.set(0,0,Math.PI/2);g.position.set(-0.01,-0.085,-0.045);}
    else{en(0.008,0.008,0.07,0,m(0xd8e4e0,{roughness:0.25,transparent:true,opacity:0.75}));en(0.0065,0.0065,0.035,-0.014,m(0xb9a55a,{roughness:0.3}));en(0.011,0.011,0.004,0.036,m(0xdfe3df));en(0.004,0.004,0.035,0.055,m(0xdfe3df));en(0.009,0.009,0.004,0.072,m(0xdfe3df));en(0.0009,0.0009,0.04,-0.055,m(0xc8ccd0,{metalness:0.9,roughness:0.3}));g.position.set(0,-0.12,-0.05);g.rotation.set(-0.5,0,0);}
  }
  const g=M[que];if(g.parent!==K.armR.wr)K.armR.wr.add(g);g.visible=ver;
}

function reseCuadro(dt){ // lo llama updRescates
  const q=RESCV.p.q.medica;if(!q)return;
  q.t2=q.f===RESC_FASE.adios&&q.trato?(q.t2||0)+dt:0;RESE.tira+=dt;RESE.calla=Math.max(0,RESE.calla-dt);
  if(RESE.espera.length&&!reseCalla())for(const m of RESE.espera.splice(0))radio(...m);
  // la cámara espera a que estén a su lado, quietos y sin nadie encima
  if(q.f!==RESC_FASE.adios||q.trato)RESE.vista=true;else if(!RESE.vista&&!RESE.toma&&reseCerca(6)&&Math.hypot(st.vx,st.vz)<0.6){reseToma("aguja",5.2);RESE.vista=!!RESE.toma;if(RESE.toma)RESE.toma.luego=["mira",10];} // primero la aguja, después ella esperando
  resePaciente(q);resePanel(q);
}
