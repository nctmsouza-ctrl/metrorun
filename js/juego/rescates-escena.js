/* Metrorunners · js/juego/rescates-escena.js — Catalina y su paciente: el cilindro que chilla durante la oleada y se calla, ella de rodillas al lado del cuerpo, la decisión de la sala
   (la hora o el aire) y la cámara, que se acerca sin quitarle el control a nadie: apenas alguien se mueve, vuelve. Reglas en rescates.js; textos en CONFIG.rescates.quienes.medica.adios.
   Solo navegador. Script clásico: va después de rescates-vista.js. */
"use strict";
const RESE={g:null,toma:null,k:0,tapa:0.46,bip:0,calla:0,vista:true,espera:[],zc:0.7,luz:null,x:0,z:0,mov:0}; // toma: {id, t, dura} · k: cuánto manda la cámara de la escena (0 a 1) · tapa: hasta dónde llega la sábana (0: le cubre la cara) · calla: s sin ofrecer nada, para oírla
const RESE_M=RSC_.quienes.medica,RESE_A=RESE_M.adios,RESE_CORTA=8; // m: más lejos, la escena no se ve de cerca
const RESE_NOMBRE=OFI_.medica.nombre.toUpperCase();
function reseDice(t){RADIO.cola=RADIO.cola.filter(m=>m.quien!==RESE_NOMBRE);if(RADIO.va?.quien===RESE_NOMBRE)radioAbrir(null);rescDice("medica",t);} // contesta al tiro, sin terminar lo que estaba diciendo
const reseHora=()=>{const h=((CICLO.ahora()%24)+24)%24,m=Math.floor(h%1*60);return Math.floor(h)+":"+String(m).padStart(2,"0");};
const reseCerca=r=>!st.pm&&Math.hypot(RESE_M.x-st.x,RESE_M.z-st.z)<r&&Math.abs(RESE_M.y-st.y)<2;

/* ---- el paciente ---- la forma del cuerpo de la cabeza (v=0) a los pies: [v, medio ancho, alto] */
const RESE_FAROL=[0.15,1.3];
const RESE_F=[[0,0.12,0.02],[0.04,0.16,0.33],[0.13,0.17,0.38],[0.19,0.17,0.31],[0.25,0.33,0.33],[0.38,0.36,0.34],[0.5,0.34,0.31],[0.62,0.3,0.3],[0.78,0.28,0.27],[0.86,0.27,0.31],[0.93,0.25,0.33],[0.97,0.18,0.1],[1,0.12,0.02]],RESE_L=2.02;
function rescPaciente(C,q){
  const g=new THREE.Group(),m=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:0.95,...o}),G=new THREE.PlaneGeometry(0.98,RESE_L,18,40);G.rotateX(-Math.PI/2);
  const s=new THREE.Mesh(G,m(0xa9a596,{side:THREE.DoubleSide})),c=new THREE.Mesh(new THREE.BoxGeometry(0.78,0.07,1.96),m(0x3d4a40));c.position.y=0.035;
  s.castShadow=s.receiveShadow=c.receiveShadow=true;g.add(s,c);
  if(hasModel("prop_suero")){const G=glbGeometry("prop_suero"),o=new THREE.Mesh(G,matPiel(G,false,1.5));o.position.set(1.12,0,-0.62);o.castShadow=true;g.add(o);}
  // el cilindro: acero verde, válvula, y la alarma que avisa que se acaba
  const cil=new THREE.Group(),pon=(geo,mat,x,y,z)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;cil.add(o);return o;};
  pon(new THREE.CylinderGeometry(0.09,0.09,0.62,18),m(0x3f6a52,{roughness:0.45,metalness:0.5}),0,0.31,0);pon(new THREE.SphereGeometry(0.09,18,10,0,6.3,0,Math.PI/2),m(0xd8d4c4,{roughness:0.5}),0,0.62,0);
  pon(new THREE.CylinderGeometry(0.022,0.022,0.1,10),m(0xa58a48,{roughness:0.35,metalness:0.8}),0,0.74,0);pon(new THREE.BoxGeometry(0.1,0.07,0.06),m(0x23282a),0.05,0.77,0);
  const l=glow(0xff4a34,0.5,0.5,0.8);l.position.set(0.1,0.79,0);cil.add(l);cil.position.set(0.62,0,-0.28);g.add(cil);
  // el farol con que atiende: en el suelo, a los pies de él, le da en la cara y en las manos
  const f=new THREE.Group(),en=(r,R,h,y,mt)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,R,h,16),mt);o.position.y=y;f.add(o);},ne=m(0x2b2d2c,{roughness:0.55,metalness:0.4});
  en(0.075,0.085,0.05,0.025,ne);en(0.055,0.055,0.13,0.115,new THREE.MeshBasicMaterial({color:0xffdca0}));en(0.03,0.08,0.05,0.205,ne);for(let i=0;i<4;i++){const o=new THREE.Mesh(new THREE.BoxGeometry(0.008,0.15,0.008),ne);o.position.set(Math.cos(i*1.571)*0.068,0.115,Math.sin(i*1.571)*0.068);f.add(o);}
  const as=new THREE.Mesh(new THREE.TorusGeometry(0.06,0.005,6,16,Math.PI),ne),hl=glow(0xffc27a,0.7,0.7,0.5);as.position.y=0.22;hl.position.y=0.12;f.add(as,hl);f.position.set(RESE_FAROL[0],0,RESE_FAROL[1]);g.add(f);
  g.position.set(C.x,q.y,C.z);scene.add(g);
  const K=iniciarPose(crearCuerpo("trabajador")),e=Object.assign(nuevoEstado(),{onGround:true,face:0,pface:0});K.tiende=true;K.gunM.scale.setScalar(1e-4);trajePone(K,1);
  RESE.g={g,s,cil,l,K,e,tapa:-1,t:0};
  LS.push(RESE.luz={x:C.x+RESE_FAROL[0],y:q.y+0.5,z:C.z+RESE_FAROL[1],col:0xffc88a,k:2.8,in:true,off:true});
  return g;
}
// la sábana, desde v (0: la cara tapada) hasta los pies. Al correrla se arruga en el borde
function reseSabana(v){
  const R=RESE.g,p=R.s.geometry.attributes.position;if(Math.abs(R.tapa-v)<0.002)return;R.tapa=v;
  for(let i=0;i<p.count;i++){
    const f=Math.floor(i/19)/40,u=v+(1-v)*f,x=(i%19/18-0.5)*0.98;let k=1;while(k<RESE_F.length-1&&u>RESE_F[k][0])k++;
    const a=RESE_F[k-1],b=RESE_F[k],t=suave(clamp((u-a[0])/(b[0]-a[0]),0,1)),w=lerp(a[1],b[1],t),h=lerp(a[2],b[2],t),d=Math.max(0,Math.abs(x)-w);
    p.setXYZ(i,x,0.085+(h+0.03)*Math.exp(-d*d*90)*(1-0.25*Math.min(1,Math.abs(x)/w)**2)+0.006*Math.sin(x*31+u*17)+0.005*Math.sin(u*61-x*13)+(v>0.02?0.035*Math.exp(-f*f*900):0),(u-0.5)*RESE_L);
  }
  p.needsUpdate=true;R.s.geometry.computeVertexNormals();
}
function resePaciente(q,dt){
  const R=RESE.g,tr=q.f===RESC_FASE.espera||q.f===RESC_FASE.ola?"":RESCV.p.r.medica?.trato;if(!R||!R.g.visible){if(R){R.K.player.visible=false;RESE.luz.off=true;}return;}
  const C=RESE_M.paciente,e=R.e,T=RESE.toma,sube=q.f===RESC_FASE.adios&&tr==="hora"?1-suave(clamp((q.t2-3.2)/2.6,0,1)):tr==="hora"?0:1;
  if(R.K.player.parent!==scene)scene.add(R.K.player);
  reseSabana(0.46*sube);R.K.player.visible=sube>0.1;
  if(R.t<2||T){R.t+=dt;e.x=C.x;e.y=RESE_M.y-0.02;e.z=C.z+RESE.zc;animarCuerpo(e,R.K,Math.min(dt,0.1),{ix:0,iz:0},e,false);} // ya tendido no se mueve más
  R.cil.visible=tr!=="aire";RESE.luz.off=false;
}

/* ---- la alarma del cilindro ---- por ella vienen. Al terminar la oleada se queda sin aire que contar y se calla */
function reseAlarma(q,dt){
  const R=RESE.g;if(!R)return;const on=q.f===RESC_FASE.ola&&RESE.g.g.visible;
  R.l.visible=on&&Math.sin(performance.now()/90)>-0.2;
  if(!on||(RESE.bip-=dt)>0)return;
  RESE.bip=0.62;const v=0.05*clamp(1.1-Math.hypot(RESE_M.x-st.x,RESE_M.z-st.z)/34,0,1);if(v>0.002){tone(1480,1470,0.13,"square",v*0.5);tone(1110,1105,0.2,"triangle",v);}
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
  USE.push({x:RESE_M.x,y:RESE_M.y,z:RESE_M.z,r:3,height:2.5,propia:true,txt:RESE_A.hora.op+"   ·   Q · "+RESE_A.aire.op,si:()=>ciclo.on&&!red.duelo&&!st.pm&&!!rescLugar(RESCV.p,"adios","hora"),fn:()=>reseHace("hora"),alt:()=>reseHace("aire")});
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
  if(e.t==="adios"){
    if(reseCerca(40)){tone(1480,240,1.5,"triangle",0.05);_noiseBurst(1.6,900,"bandpass",0.7,0.05,180);} // se vacía
    if(reseCerca(RSC_.oyen))rescDice("medica",RESE_A.dice);RESE.vista=false;return true;
  }
  if(e.t==="trato"){
    const q=RESCV.p.q.medica,A=RESE_A[e.id];if(RESCV.p.r.medica)RESCV.p.r.medica.trato=e.id;q.t2=0;
    if(reseCerca(RSC_.oyen))reseDice(A.dice.replace("{hora}",reseHora()));
    if(e.id==="aire"){if(reseCerca(RESE_A.r)&&!st.inmovil){ciclo.aire.cartucho.seg=Math.max(ciclo.aire.cartucho.seg,filtroLleno());ciclo.aire.ahogo=0;sfx("filtro");toast("FILTRO LLENO","#9dffc9",true);}}
    reseToma(e.id,A.dura-0.4);conductorGuardar();return true;
  }
  return false;
}

// desde que empieza la oleada hasta que ella parte, nadie más habla por la radio. Lo que no era urgente se dice después
function reseCalla(){const q=RESCV.p.q.medica;return!!(RESCV.p.on&&q&&(q.f===RESC_FASE.ola||q.f===RESC_FASE.adios||RESE.calla>0)&&reseCerca(RESE_A.r));}
function reseSolo(quien,m){
  if(!reseCalla()||m[2]==="#ff5060"||quien===RESE_NOMBRE)return false;
  RESE.espera.push(m);if(RESE.espera.length>3)RESE.espera.shift();return true;
}
/* ---- la cámara ---- [desde dónde, a qué mira], en m desde el pecho del paciente (x: hacia sus pies de costado, z: hacia los pies) */
const RESE_T={
  mira:[[1.25,0.62,0.75],[0.95,0.72,0.5],[-0.75,0.74,-0.12]], // desde el otro lado del cuerpo, a la altura de él: ella y la cara de él
  hora:[[0.95,1.02,-1.75],[0.55,1.25,-1.95],[-0.35,0.42,0]],  // sobre la cabeza de él, mientras ella sube la sábana
  aire:[[1.7,0.5,0.75],[1.5,0.55,0.55],[-0.3,0.55,-0.25]]};    // el lugar que deja el cilindro
const RESE_LUZ={x:RESE_M.paciente.x+0.55,y:RESE_M.y+1.15,z:RESE_M.paciente.z+0.75,col:0xffcf9c,k:1.5,d:4.5}; // la linterna de examen, apoyada: le da en la cara
// nota: la hoja que se está leyendo, de cerca (la llama rastroSuceso)
function reseNotaToma(q,i){
  const s=Math.sin(q.giro),c=Math.cos(q.giro),d=i===1?0.62:1,p=(a,y)=>[q.x+s*a,q.y+y,q.z+c*a];
  if(Math.hypot(q.x-st.x,q.z-st.z)<4)reseToma("nota",4.5,q.muro?[p(0.62,0.02),p(0.54,0),p(0,0)]:[p(0.3*d,0.56*d),p(0.26*d,0.5*d),p(0.01,0)]);
}
function reseToma(id,dura,V){
  if(!V&&!reseCerca(RESE_CORTA)||st.inmovil||introCine()||enemies.some(e=>e.hp>0&&Math.hypot(e.x-st.x,e.z-st.z)<14&&Math.abs(e.y-st.y)<3))return;
  const C=RESE_M.paciente;RESE.V=V||RESE_T[id].map(([x,y,z])=>[C.x+x,RESE_M.y+y,C.z+z]);RESE.id=id;
  RESE.toma={id,t:0,dura};RESE.x=st.x;RESE.z=st.z;RESE.mov=0;
}
const _reseA=new THREE.Vector3(),_reseB=new THREE.Vector3(),_reseQ=new THREE.Quaternion(),_reseP=new THREE.Vector3();
// un cuadro, justo después de updCamera
function updRescEscena(dt,inp){
  const T=RESE.toma;if(!T&&RESE.k<=0)return;
  if(T){
    T.t+=dt;RESE.mov=Math.hypot(inp.ix||0,inp.iz||0)>0.3?RESE.mov+dt:0;
    if(T.t>=T.dura||RESE.mov>0.12||Math.hypot(st.x-RESE.x,st.z-RESE.z)>0.6||st.inmovil||AR.ap>0.3||paused||panel.classList.contains("on")||!started)RESE.toma=null;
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

/* ---- Catalina ---- de rodillas junto a él mientras la buscan, durante la oleada y hasta que se decide */
function resePose(q,s,K){
  const rod=q.f===RESC_FASE.espera||q.f===RESC_FASE.ola||q.f===RESC_FASE.adios&&(q.trato!=="hora"||q.t2<7),F=s.face,fx=-Math.sin(F),fz=-Math.cos(F),h=F+Math.PI/2,t=performance.now()/1000;
  K.rea=rod?{p:{x:s.x+fx*CAI_.lado+Math.sin(h)*1.05,z:s.z+fz*CAI_.lado+Math.cos(h)*1.05},face:h}:null;
  if(!rod){K.gesto=null;return;}
  const sube=q.f===RESC_FASE.adios&&q.trato==="hora"?suave(clamp((q.t2-2.6)/1,0,1))*(1-suave(clamp((q.t2-6)/0.8,0,1))):0,mira=q.f===RESC_FASE.adios&&!q.trato?1:0;
  // las manos sobre él; al taparlo van del pecho hacia la cabeza. Cuando pregunta, levanta la vista
  const p=sube*suave(clamp((q.t2-3.2)/2.6,0,1));
  // mientras la buscan, las manos trabajan en él: ajusta, se detiene, vuelve
  const at=q.f===RESC_FASE.espera?Math.max(0,Math.sin(t*0.85)):0,m=at*Math.sin(t*5.3),n=at*Math.sin(t*5.3+1.1);
  K.gesto={para:true,w:1,P:{spRX:-0.34-0.12*sube,chRX:-0.26+0.03*Math.sin(t*1.6),hdRX:-0.34+0.42*mira,hdRZ:0.05,shLX:0.85+0.25*sube+0.09*m,elL:0.35+0.16*m,shLZ:0.1+0.3*p,shRX:0.8+0.3*sube-0.11*n,elR:0.4-0.2*n,shRZ:-0.1+0.3*p}};
}
function reseCuadro(dt){ // lo llama updRescates
  const q=RESCV.p.q.medica;if(!q)return;
  q.t2=q.f===RESC_FASE.adios&&q.trato?(q.t2||0)+dt:0;RESE.calla=Math.max(0,RESE.calla-dt);
  if(RESE.espera.length&&!reseCalla())for(const m of RESE.espera.splice(0))radio(...m);
  // la cámara espera a que estén a su lado, quietos y sin nadie encima
  if(q.f!==RESC_FASE.adios||q.trato)RESE.vista=true;else if(!RESE.vista&&!RESE.toma&&reseCerca(6)&&Math.hypot(st.vx,st.vz)<0.6){reseToma("mira",7);RESE.vista=!!RESE.toma;}
  reseAlarma(q,dt);resePaciente(q,dt);resePanel(q);
}
