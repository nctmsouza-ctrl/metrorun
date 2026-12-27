/* Metrorunners · js/juego/armas-recarga.js — la recarga a la vista: el cargador sale, baja con la mano izquierda y vuelve otro; el tambor
   del revólver se abre, el cerrojo queda atrás mientras entran las balas y la bombeo se bombea al final. El arma acusa cada golpe.
   Los tiempos son los de CONFIG.armas[id].pasos, los mismos del sonido (sfxPaso, en audio-armas.js). Solo dibujo y solo el jugador de este PC.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa (va después de armas-piezas.js). */
"use strict";
/* v: arma levantada y ladeada, 0 a 1 · mano: mano izquierda del apoyo (0) a la boca de carga (1) · baja: cuánto bajó a buscar munición · q: hacia dónde baja (m) ·
   pal: la mano en la palanca · sale: remate de la vocación al terminar · sola: lo vacío ya cayó al suelo · est: estilo de la vocación (CONFIG.primera.recarga)
   z: la mano corrida a lo largo del arma (cuerda de la ballesta) · abre: arma abierta · cierra: cerrojo o palanca al final · bomba: bombeo al final · cuerda, virote: ballesta */
const RV={id:"",v:0,mano:0,baja:0,q:[0,0,0],z:0,abre:0,cierra:0,bomba:0,cuerda:0,virote:false,trae:false,iba:false,fin:9,pal:0,sale:0,sola:false,est:null};
const REC_Q={pistol:[0,-0.22,0.072],subfusil:[-0.02,-0.24,0.04],fusil:[-0.02,-0.25,0.07],carabina:[-0.02,-0.22,0.05],clavadora:[-0.02,-0.24,0.05]},REC_Q0=[-0.05,-0.18,0.1];
// piezas que solo se mueven al recargar: se separan igual que las de armas-piezas.js. Ejes de giro en el arma
const REC_PIEZA=new Set(["cargador"]),_agrega=(id,n,f)=>(PIEZAS[id]||(PIEZAS[id]=[])).push([n,f]);
_agrega("pistol","cargador",(x,y,z)=>y<-0.085&&z>0);
_agrega("subfusil","cargador",(x,y,z)=>y<-0.06&&z<-0.1);
_agrega("fusil","cargador",(x,y,z)=>y<-0.04&&z<-0.1);
_agrega("carabina","cargador",(x,y,z)=>y<-0.01&&z<-0.085&&z>-0.135&&Math.abs(x)<0.013);
_agrega("clavadora","cargador",(x,y,z)=>y<-0.03&&z<-0.045);
const _tram=(t,a,d)=>_suave((t-a)/d);
// golpe de cada paso en las manos: 0 saca · 1 mete · 2 cierra
function recGolpe(k){
  const M=RCFG.modelo;accRecarga(CUERPO,k);
  if(k===1){muelleGolpe(RT.y,0.011*M);muelleGolpe(RT.rx,0.045*M);muelleGolpe(RT.rz,0.02*M);}
  else if(k===2){muelleGolpe(RT.z,0.012*M);muelleGolpe(RT.rx,0.03*M);muelleGolpe(RT.rz,-0.035*M);}
  else{muelleGolpe(RT.rx,-0.018*M);muelleGolpe(RT.rz,0.03*M);}
}
// cada cuadro, desde updArmas, antes de mover las piezas
function recVista(dt){
  if(SIN_DIBUJO)return;
  const id=AR.id,a=armaInfo(),r=AR.rec,P=a.pasos,uno=a.modo==="uno",k=v=>1-Math.exp(-v*dt);
  if(RV.id!==id)Object.assign(RV,{id,mano:0,baja:0,abre:0,cierra:0,bomba:0,cuerda:0,virote:false,trae:false,iba:false,fin:9,pal:0,sola:false,q:REC_Q[id]||REC_Q0});
  const E=RV.est=REC_.voc[prog.voc]||REC_.voc.otra;let pal=0;
  let alza=0,mano=0;RV.z=0;RV.sola=false;RV.cierra=0;RV.trae=false;
  if(r&&P){
    const t=r.t,D=r.dur,S=id==="ballesta"?1.25:P[0],M=P[1],C=P[2]||D;
    alza=uno||t<D-0.2?1:0;
    // cargador puesto, le da una palmada por debajo; si el arma quedó sin bala, la misma mano va a la palanca y la tira
    const carg=!!REC_Q[id]&&!uno,tira=carg&&REC_PAL[id]&&P[2]&&!r.conBala,pega=carg&&E.palmada>0&&(P[2]||D-0.1)-M>0.22;
    mano=uno||t<M+(tira?C-M+0.1:pega?0.24:0.06)?1:0;if(tira){const a=M+(pega?0.18:0.05);pal=_tram(t,a,Math.min(0.24,C-a-0.02))*(t<C+0.12?1:0);}
    RV.sola=carg&&!r.conBala&&t>S+0.07&&t<(S+M)/2;
    if(RV.sola&&r.cae!==true){r.cae=true;recCae(E);}
    if(pega){const u=t-M-0.05;if(u>0&&u<0.16)RV.palma=Math.sin(Math.PI*u/0.16)*E.palmada;else RV.palma=0;if(u>=0.13&&!r.pega){r.pega=true;muelleGolpe(RT.y,0.006*E.palmada*RCFG.modelo);muelleGolpe(RT.rx,0.025*E.palmada*RCFG.modelo);sfx("recoge",{v:0.22*E.palmada});}}else RV.palma=0;
    RV.baja=uno?1-_tram(t,M-0.17,0.17)+_tram(t,M+0.03,D-M-0.03):_tram(t,S,0.2)*(1-_tram(t,M-0.2,0.2));
    RV.trae=t<M&&t>(uno?0.02:(S+M)/2); // sube con la munición nueva en la mano
    if(id==="ballesta"){RV.cuerda=_tram(t,0.2,0.95);RV.virote=t>=M;RV.z=t<S+0.1?lerp(-0.145,0.025,RV.cuerda)*(1-_tram(t,S-0.1,0.2)):0;}
    if(P[2]&&!r.conBala&&t>=C)RV.cierra=_vaiven(t-C,0.17);
  }else{RV.cuerda=0;RV.virote=false;RV.palma=0;}
  RV.pal=Math.max(pal,RV.pal-RV.pal*k(14));if(RV.pal<0.004)RV.pal=0;
  RV.abre+=((r&&uno?1:0)-RV.abre)*k(16);
  if(RV.abre<0.002)RV.abre=0;
  RV.v+=(alza-RV.v)*k(11);if(RV.v<0.002)RV.v=0;
  RV.mano+=(mano-RV.mano)*k(mano?22:14);if(RV.mano<0.004)RV.mano=0;
  // terminó de cargar (no la cortó un disparo): la bombeo se bombea
  RV.fin=RV.iba&&!r&&RT.desde>0.1?0:RV.fin+dt;RV.iba=!!r;
  // remate: cada vocación vuelve a empuñar a su manera
  RV.sale=RV.fin<0.4&&a.mun?Math.sin(Math.PI*RV.fin/0.4)*E.remate:0;
  if(RV.mano>0.4)for(const K of [CUERPO,fpBrazos.K])if(K)MANOS.pide(K,-1,RV.pal>0.5?"garra":RV.palma>0.05?"palma":RV.sola?"abierta":REC_CART[id]?"pinza":"rollo",Math.min(1,RV.mano*1.2));
  recCaen(dt);
  RV.bomba=id==="bombeo"&&RV.fin<0.4?_suave(RV.fin/0.11)*(1-_tram(RV.fin,0.14,0.12)):0;
}
/* el cargador vacío: se suelta, cae al suelo y queda un rato. Con bala en la recámara no se bota: se guarda */
const REC_=CONFIG.primera.recarga,REC_PAL={fusil:[0.03,0.082,-0.12],subfusil:[0.03,0.082,-0.1],carabina:[0.022,0.06,-0.085]},CAEN=[];
const _cae={p:new THREE.Vector3(),q:new THREE.Quaternion(),e:new THREE.Vector3(),d:new THREE.Quaternion(),d3:new THREE.Vector3()};
function recCae(E){
  const g=FP&&fpArma.g?.visible?fpArma.g:CUERPO.armaG,o=g?.userData.id===RV.id&&g.userData.piezas?.cargador;if(!o)return;
  if(RV.id==="pistol")_cargadorPistola(o);
  o.updateWorldMatrix(true,false);o.matrixWorld.decompose(_cae.p,_cae.q,_cae.e);
  // el origen de la pieza es el del arma: se lleva al centro del cargador para que gire sobre sí mismo
  const c=new THREE.Box3();// solo los vértices de sus triángulos: la pieza comparte la lista con el arma entera
  o.traverse(m=>{if(!m.isMesh)return;const P=m.geometry.attributes.position,I=m.geometry.index;for(let i=0,n=I?I.count:P.count;i<n;i++)c.expandByPoint(_cae.d3.fromBufferAttribute(P,I?I.getX(i):i));});
  const m=c.getCenter(new THREE.Vector3()),t=c.getSize(new THREE.Vector3());
  const G=new THREE.Group();o.traverse(q=>{if(q.isMesh){const n=new THREE.Mesh(q.geometry,q.material);n.position.copy(m).negate();n.castShadow=true;n.receiveShadow=true;G.add(n);}});
  G.position.copy(m).applyMatrix4(o.matrixWorld);G.quaternion.copy(_cae.q);G.scale.copy(_cae.e);(player.parent||scene).add(G);
  const y=cam.yaw,l=E.lanza;CAEN.push({G,t:0,piso:st.onGround?st.y:groundYAt(st.x,st.z,st.y),alto:t.x/2+0.002,v:[st.vx*0.8-Math.cos(y)*l,-0.3+l*0.5,st.vz*0.8+Math.sin(y)*l],w:3+l*4,quieto:false});
  if(CAEN.length>REC_.quedan)CAEN.shift().G.removeFromParent();
}
// deja caer una copia de algo que estaba en la mano. alto: a cuánto del suelo queda su centro · l: con qué fuerza lo bota a la izquierda
function recSuelta(o,alto,l){
  o.updateWorldMatrix(true,true);const G=o.clone();o.matrixWorld.decompose(G.position,G.quaternion,G.scale);G.visible=true;(player.parent||scene).add(G);
  const y=cam.yaw;CAEN.push({G,t:0,piso:st.onGround?st.y:groundYAt(st.x,st.z,st.y),alto,v:[st.vx*0.8-Math.cos(y)*l,0.4,st.vz*0.8+Math.sin(y)*l],w:9,quieto:false});
  if(CAEN.length>REC_.quedan)CAEN.shift().G.removeFromParent();
}
function recCaen(dt){
  for(let i=CAEN.length-1;i>=0;i--){
    const c=CAEN[i],p=c.G.position;c.t+=dt;if(c.t>REC_.dura){c.G.removeFromParent();CAEN.splice(i,1);continue;}
    if(c.quieto)continue;
    c.v[1]-=9.8*dt;p.x+=c.v[0]*dt;p.y+=c.v[1]*dt;p.z+=c.v[2]*dt;c.G.quaternion.premultiply(_cae.d.setFromAxisAngle(_cae.e.set(0.6,0.2,0.77).normalize(),c.w*dt));
    if(p.y<=c.piso+c.alto){
      p.y=c.piso+c.alto;if(c.v[1]<-1){sfx("recoge",{v:0.18});c.v[1]*=-0.22;c.v[0]*=0.4;c.v[2]*=0.4;c.w*=0.4;}
      else{c.quieto=true; // queda de costado, con el rumbo que traía
        _cae.e.set(0,0,-1).applyQuaternion(c.G.quaternion);c.G.quaternion.setFromAxisAngle(_cae.p.set(0,1,0),Math.atan2(-_cae.e.x,-_cae.e.z)).multiply(_cae.d.setFromAxisAngle(_cae.p.set(0,0,1),Math.PI/2));}
    }
  }
}
// cartucho o bala que trae la mano: [radio, largo, color]
const REC_CART={bombeo:[0.0098,0.062,0x9a2a22],cerrojo:[0.006,0.068,0xc9a24a],revolver:[0.0055,0.036,0xc9a24a]};
const _cartG={};
function _cartucho(g,id){
  let m=g.userData.cart;if(m||!REC_CART[id])return m;
  const [r,l,c]=REC_CART[id],G=_cartG[id]||(_cartG[id]=[new THREE.CylinderGeometry(r,r,l,10).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:c,roughness:0.5,metalness:c===0xc9a24a?0.7:0})]);
  m=g.userData.cart=new THREE.Mesh(G[0],G[1]);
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
function recPiezas(g,rec=AR.rec){
  if(!g||g.userData.id!==RV.id)return;
  const id=RV.id,p=g.userData.piezas||{},b=RV.baja*(rec?1:0),q=RV.q;
  if(p.cargador){
    if(id==="pistol")_cargadorPistola(p.cargador);
    p.cargador.position.set(q[0]*b,q[1]*b,q[2]*b);p.cargador.visible=!(rec&&RV.sola);
  }
  if(p.palanca&&RV.cierra)p.palanca.position.z=Math.max(p.palanca.position.z,0.055*RV.cierra);
  if(p.tambor&&RV.abre){ // el tambor gira hacia la izquierda alrededor de la grúa, sin perder su propio giro
    const h=1.35*RV.abre,s=p.tambor.rotation.z+h,cx=-Math.sin(h)*0.03,cy=0.017+Math.cos(h)*0.03;
    p.tambor.rotation.z=s;p.tambor.position.x=cx+Math.sin(s)*0.047;p.tambor.position.y=cy-Math.cos(s)*0.047;
  }else if(p.tambor)p.tambor.position.z=0;
  const c=_cartucho(g,id),A=ARMAS3D.agarre(id);
  if(c){c.visible=!!rec&&RV.trae&&RV.mano>0.6;if(c.visible)c.position.copy(_recargaMano(A,A.c||[0,0,0],1,_recV));}
}

/* ---- la recarga de los demás jugadores ----
   Llega solo cuánto lleva recargando (recT, red-comun.js); con los tiempos de su arma se rehace lo mismo que se ve en uno. Lo del otro vive en K.rv, y mientras se le pone
   el arma en las manos ocupa el lugar de RV (conRV) */
const _rvMio={};
function conRV(K,fn){if(!K.rv)return fn();Object.assign(_rvMio,RV);Object.assign(RV,K.rv);try{return fn();}finally{Object.assign(RV,_rvMio);}}
function recOtro(K,recT,dt){
  if(SIN_DIBUJO)return;
  const id=K.arma,a=ARMAS[id],P=a&&a.pasos;if(!P||!recT&&!K.rv){K.recargando=0;return;}
  const D=a.recarga,uno=a.modo==="uno",k=v=>1-Math.exp(-v*dt);
  let R=K.rv;if(!R||R.id!==id)R=K.rv={id,v:0,mano:0,baja:0,q:REC_Q[id]||REC_Q0,z:0,abre:0,cierra:0,bomba:0,cuerda:0,virote:false,trae:false,pal:0,palma:0,sola:false,t:recT};
  if(recT>0){R.t=Math.abs(recT-R.t-dt)>0.12?recT:R.t+dt;}else R.t=0;
  let mano=0,pal=0;R.z=R.cierra=0;R.sola=R.trae=false;
  if(recT>0){
    const t=uno?R.t%D:Math.min(R.t,D),S=id==="ballesta"?1.25:P[0],M=P[1],C=P[2]||D,carg=!!REC_Q[id]&&!uno,tira=carg&&REC_PAL[id]&&P[2];
    K.recargando=clamp(t/D,0.001,1);mano=uno||t<M+(tira?C-M+0.1:0.06)?1:0;
    if(tira)pal=_tram(t,M+0.05,Math.min(0.24,C-M-0.07))*(t<C+0.12?1:0);
    R.sola=carg&&t>S+0.07&&t<(S+M)/2;R.trae=t<M&&t>(uno?0.02:(S+M)/2);
    R.baja=uno?1-_tram(t,M-0.17,0.17)+_tram(t,M+0.03,D-M-0.03):_tram(t,S,0.2)*(1-_tram(t,M-0.2,0.2));
    if(id==="ballesta"){R.cuerda=_tram(t,0.2,0.95);R.virote=t>=M;R.z=t<S+0.1?lerp(-0.145,0.025,R.cuerda)*(1-_tram(t,S-0.1,0.2)):0;}
    if(P[2]&&t>=C)R.cierra=_vaiven(t-C,0.17);
    for(let i=0;i<3;i++)if(P[i]>R.antes&&P[i]<=t)accRecarga(K,i);R.antes=t;
  }else{K.recargando=0;R.antes=9;R.baja=0;}
  R.pal=Math.max(pal,R.pal-R.pal*k(14));R.abre+=((recT>0&&uno?1:0)-R.abre)*k(16);R.mano+=(mano-R.mano)*k(mano?22:14);
  if(R.mano>0.4)MANOS.pide(K,-1,R.pal>0.5?"garra":R.sola?"abierta":REC_CART[id]?"pinza":"rollo",Math.min(1,R.mano*1.2));
  conRV(K,()=>recPiezas(K.armaG,recT>0));
  if(!recT&&R.mano<0.01&&R.abre<0.01&&R.pal<0.01)K.rv=null;
}
