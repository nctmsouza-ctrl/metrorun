/* Metrorunners · js/juego/armas-recarga.js — la recarga a la vista: el cargador sale, baja con la mano izquierda y vuelve otro; el tambor
   del revólver se abre, el cerrojo queda atrás mientras entran las balas y la bombeo se bombea al final. El arma acusa cada golpe.
   Los tiempos son los de CONFIG.armas[id].pasos, los mismos del sonido (sfxPaso, en audio-armas.js). Solo dibujo.
   RV es la de este PC; cada amigo lleva la suya en K.rv (red-gestos.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa (va después de armas-piezas.js). */
"use strict";
/* v: arma levantada y ladeada, 0 a 1 · mano: mano izquierda del apoyo (0) a la boca de carga (1) · baja: cuánto bajó a buscar munición · q: hacia dónde baja (m) ·
   pal: la mano en la palanca · sale: remate de la vocación al terminar · sola: lo vacío ya cayó al suelo · est: estilo de la vocación (CONFIG.primera.recarga)
   z: la mano corrida a lo largo del arma (cuerda de la ballesta) · abre: arma abierta · cierra: cerrojo o palanca al final · bomba: bombeo al final · cuerda, virote: ballesta */
const recNuevo=()=>({id:"",v:0,mano:0,baja:0,q:[0,0,0],z:0,abre:0,cierra:0,bomba:0,cuerda:0,virote:false,trae:false,iba:false,fin:9,pal:0,palma:0,sale:0,sola:false,est:null,toma:null,gol:0}),RV=CUERPO.rv=recNuevo();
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
  recEstado(RV,dt,AR.id,armaInfo(),AR.rec,prog.voc,RT.desde,CUERPO);
  if(RV.mano>0.4)for(const K of [CUERPO,fpBrazos.K])if(K)recMano(K,RV);
  recCaen(dt);
}
const recMano=(K,RV)=>MANOS.pide(K,-1,RV.pal>0.05?RV.pal>0.7?"bala":"abierta":RV.gol>0.3?"palma":RV.toma?.bala?"bala":RV.sola||RV.toma&&RV.mano<0.75?"abierta":RV.toma&&_recDedos(K,RV)||"rollo",Math.min(1,RV.mano*1.2));
/* cómo toma la mano el cargador de cada arma: la palma contra su costado y los dedos por delante, medido en la pieza misma. En el arma: p, q: la barra de la mano y su giro ·
   b, qb: con la palma por debajo, para el golpe que lo asegura · forma: la caja donde se cierran los dedos (tocaDedos). REC_DEDOS: hacia dónde van los dedos y hacia dónde mira la palma */
const REC_DEDOS={otra:[[0.35,-0.25,-1],[1,0.1,0.35]],pistol:[[0.45,-0.1,-1],[1,0.25,0.45]]},_recTomas={};
/* balas y cartuchos: van entre las yemas del pulgar y el índice, y son las yemas las que llegan a la boca de carga. boca: dónde entra · d, n: como REC_DEDOS */
const REC_BOCA={bombeo:{boca:[0,0.007,-0.1],d:[1.4,-0.2,-0.5],n:[0,-1,0],fp:{boca:[0,0.007,-0.1],d:[0.35,0.3,-1],n:[-0.35,-1,0]}},revolver:{boca:[-0.052,0.05,0.012],d:[0.25,-0.1,-1],n:[-1,0.35,0]},cerrojo:{boca:[-0.022,0.08,-0.018],d:[0.8,0.3,-0.6],n:[-1,-0.2,0],fp:{boca:[-0.022,0.09,-0.012],d:[0.8,-0.2,-0.6],n:[-1,-0.2,0]}},
  ballesta:{boca:[0,0.054,-0.1],d:[1,-0.35,-0.25],n:[-0.2,1,0],fp:{boca:[0,0.054,-0.1],d:[0.7,0.35,-0.6],n:[-0.6,1,0]}}}; // la cuerda, y después el virote en su canal (RV.z los recorre). // fp: en primera persona, para que el brazo entre por abajo
// punto entre las yemas con la postura P.bala, en la muñeca izquierda
function _recYemas(K){
  if(K.yemas)return K.yemas;const L=manoHuesos(K);if(!L)return null;
  const G=Math.PI/180,o=MANOS.P.bala,q=new THREE.Quaternion(),r=new THREE.Quaternion(),X=new THREE.Vector3(1,0,0),v=new THREE.Vector3(),S=new THREE.Vector3();
  for(const f of [0,1]){const p=new THREE.Vector3().copy(L.pos[f*4]),j=1+f*4;q.setFromAxisAngle(X,o[j]*G);
    for(let k=0;k<3;k++){q.multiply(r.setFromAxisAngle(L.eje[f*3+k],o[j+1+k]*G));p.add(v.copy(L.pos[f*4+k+1]).applyQuaternion(q));}S.add(p);}
  return K.yemas=S.multiplyScalar(0.5);
}
// la mano con las yemas en B.boca
function _recPinza(K,B){
  const d=new THREE.Vector3(...B.d).normalize(),q=_gesMano(new THREE.Quaternion(),d,_gesOrto(new THREE.Vector3(...B.n),d),true),p=_recYemas(K).clone();
  p.x-=MANOS.palmaX();p.y-=K.agI.y;p.z-=K.agI.z;p.applyQuaternion(q).negate().add(new THREE.Vector3(...B.boca));return{p,q,b:p,qb:q};
}
function recToma(id,g,K){
  if(_recTomas[id])return _recTomas[id];
  if(!K||!K.agI||!_recYemas(K))return null;
  const B=REC_BOCA[id];
  if(B){const pone=B=>_recPinza(K,B);
    return _recTomas[id]=Object.assign(pone(B),{bala:true,fp:B.fp&&pone(B.fp)});}
  const o=g&&g.userData.id===id&&g.userData.piezas?.cargador,A=ARMAS3D.agarre(id);if(!o||!A.car)return null;
  const V3=THREE.Vector3,T=[],v=new V3();
  o.traverse(m=>{if(!m.isMesh||m.geometry===_cargP?.[0])return;const P=m.geometry.attributes.position,I=m.geometry.index;for(let i=0,n=I?I.count:P.count;i<n;i++)T.push(new V3().fromBufferAttribute(P,I?I.getX(i):i));});
  if(!T.length)return null;
  let y0=1e9,y1=-1e9;for(const t of T){y0=Math.min(y0,t.y);y1=Math.max(y1,t.y);}
  const corte=y=>{const b=new THREE.Box3();for(let i=0;i<T.length;i+=3)for(let k=0;k<3;k++){const a=T[i+k],c=T[i+(k+1)%3];if((a.y-y)*(c.y-y)<0)b.expandByPoint(v.copy(a).lerp(c,(y-a.y)/(c.y-a.y)));}return b;};
  const y=id==="pistol"?clamp(A.car[1],y0+0.004,y1-0.004):Math.min(y0+0.05,y1-0.01),e=Math.min(0.025,(y1-y0)*0.3),c=corte(y),C=c.getCenter(new V3()),h=c.getSize(new V3()).multiplyScalar(0.5);
  const eje=corte(Math.min(y1-0.003,y+e)).getCenter(new V3()).sub(corte(Math.max(y0+0.003,y-e)).getCenter(new V3())).normalize();if(!(eje.y>0.5))eje.set(0,1,0);
  const [D,N]=REC_DEDOS[id]||REC_DEDOS.otra,d=new V3(...D).normalize(),n=_gesOrto(new V3(...N).negate(),d),hueco=TOC_.hueco,al=Math.abs(n.x)*h.x+Math.abs(n.z)*h.z;
  const p=C.clone().addScaledVector(n,al+0.003-hueco).addScaledVector(d,-Math.max(0,0.034-h.z)),abajo=new V3(0,-1,0),db=new V3(0.6,0,-1).normalize();
  // la palanca, al costado izquierdo: la mano la toma entre el pulgar y el índice
  let tira=null;const L=REC_PAL[id]&&g.userData.piezas.palanca;
  if(L){const b=new THREE.Box3();L.updateMatrix();const z0=L.position.z;L.traverse(m=>{if(!m.isMesh)return;const P=m.geometry.attributes.position,I=m.geometry.index;for(let i=0,n=I?I.count:P.count;i<n;i++)b.expandByPoint(v.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(L.matrix));});
    const boca=[b.min.x+0.004,(b.min.y+b.max.y)/2,(b.min.z+b.max.z)/2-z0]; // la toma con las yemas desde la izquierda, con el dorso hacia afuera
    tira=_recPinza(K,{boca,d:[0.45,0.2,-1],n:[-1,0.5,0]});tira.fp=_recPinza(K,{boca,d:[0.5,0.35,-1],n:[-1,0.45,-0.2]});}
  return _recTomas[id]={tira,p,q:_gesMano(new THREE.Quaternion(),d,n,true),b:new V3(C.x,y0-0.003+hueco,C.z),qb:_gesMano(new THREE.Quaternion(),db,abajo,true),
    forma:{c:C.sub(p),q:new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),eje),h:new V3(h.x,0.12,Math.max(0.014,h.z*eje.y)),junta:true}};
}
// cuánto manda esa toma en la mano izquierda, y su giro en el arma
const recTomaW=RV=>RV.toma?Math.max(RV.mano,RV.toma.tira?RV.pal:0):0,recTomaQ=(RV,q,fp)=>{const T=RV.toma,M=fp&&T.fp||T;q.copy(M.q).slerp(M.qb,RV.gol);return T.tira&&RV.pal>0?q.slerp((fp?T.tira.fp:T.tira).q,RV.pal):q;};
function _recDedos(K,RV){
  const T=RV.toma,D=K.recD;if(D&&D.id===RV.id)return D.d;
  if(!K.mano||typeof tocaDedos!=="function")return null;
  const x=K.agI.x;K.agI.x=MANOS.palmaX();const d=tocaDedos(K,{forma:T.forma},T.q);K.agI.x=x;K.recD={id:RV.id,d};return d;
}
// r: {t, dur, conBala}, o nada si no recarga · desde: s desde su último tiro · K: de quién es
function recEstado(RV,dt,id,a,r,voc,desde,K){
  const mio=K===CUERPO,P=a.pasos,uno=a.modo==="uno",k=v=>1-Math.exp(-v*dt);
  if(RV.id!==id)Object.assign(RV,{id,mano:0,baja:0,abre:0,cierra:0,bomba:0,cuerda:0,virote:false,trae:false,iba:false,fin:9,pal:0,sola:false,q:REC_Q[id]||REC_Q0});
  RV.toma=REC_Q[id]&&!uno||REC_BOCA[id]?recToma(id,K&&K.armaG,K):null;
  const E=RV.est=REC_.voc[voc]||REC_.voc.otra;let pal=0,gol=0;
  let alza=0,mano=0;RV.z=0;RV.sola=false;RV.cierra=0;RV.trae=false;
  if(r&&P){
    const t=r.t,D=r.dur,S=id==="ballesta"?1.25:P[0],M=P[1],C=P[2]||D;
    alza=uno||t<D-0.2?1:0;
    // cargador puesto, le da una palmada por debajo; si el arma quedó sin bala, la misma mano va a la palanca y la tira
    const carg=!!REC_Q[id]&&!uno,tira=carg&&REC_PAL[id]&&P[2]&&!r.conBala,pega=carg&&E.palmada>0&&(P[2]||D-0.1)-M>0.22;
    mano=uno||t<M+(tira?C-M+0.1:pega?0.24:0.06)?1:0;if(tira){const a=M+(pega?0.18:0.05);pal=_tram(t,a,Math.min(0.24,C-a-0.02))*(t<C+Math.max(0.12,Math.min(0.2,D-C-0.08))?1:0);}
    RV.sola=carg&&!r.conBala&&t>S+0.07&&t<(S+M)/2;
    if(RV.sola&&r.cae!==true){r.cae=true;recCae(E,K,RV);}
    if(pega){const u=t-M-0.05;gol=_tram(t,M,0.1);if(u>0&&u<0.16)RV.palma=Math.sin(Math.PI*u/0.16)*E.palmada;else RV.palma=0;if(u>=0.13&&!r.pega){r.pega=true;if(mio){muelleGolpe(RT.y,0.006*E.palmada*RCFG.modelo);muelleGolpe(RT.rx,0.025*E.palmada*RCFG.modelo);sfx("recoge",{v:0.22*E.palmada});}}}else RV.palma=0;
    const em=REC_EMPUJA[id]||0,h=em?0.05:0; // el cartucho se arrima a la boca y el pulgar lo empuja hacia adelante
    RV.baja=uno?1-_tram(t,M-0.17-h/2,0.17-h/2)+_tram(t,M+0.03+h,D-M-0.03-h):_tram(t,S,0.2)*(1-_tram(t,M-0.2,0.2));
    RV.trae=t<M+h&&t>(uno?0.02:(S+M)/2); // sube con la munición nueva en la mano
    if(em)RV.z=em*(0.5-1.5*_tram(t,M-h,h*2));if(id==="bombeo")RV.entra=_tram(t,M-h*0.6,h*1.6);else RV.entra=0;if(id==="cerrojo"){RV.entra=_tram(t,M-h,h*2);const u=(t-M+0.01)/0.15;RV.palma=u>0&&u<1?0.24*Math.sin(Math.PI*u):0;} // la del cerrojo cae de los dedos a la recámara y la mano baja a empujarla
    if(id==="ballesta"){RV.cuerda=_tram(t,0.2,0.95);RV.virote=t>=M;RV.z=t<S+0.1?lerp(-0.145,0.025,RV.cuerda)*(1-_tram(t,S-0.1,0.2)):0;RV.z-=VIR_TOMA*_tram(t,S,0.2);} // tira de la cuerda, y vuelve con el virote tomado por el medio
    if(P[2]&&!r.conBala&&t>=C)RV.cierra=_vaiven(t-C,clamp(D-C-0.06,0.17,0.28)); // más lento se alcanza a leer
  }else{RV.cuerda=0;RV.virote=false;RV.palma=0;}
  RV.gol=mano?gol:Math.max(0,RV.gol-dt*8);
  RV.pal=Math.max(pal,RV.pal-RV.pal*k(14));if(RV.pal<0.004)RV.pal=0;
  if(id==="cerrojo"){ // la derecha toma la manija (der), abre, la sujeta mientras entran las balas y al final la empuja, la baja y vuelve a empuñar. Un tiro lo corta todo
    const va=!!(r&&uno),corta=!va&&desde<0.1,cerca=mio&&FPC.on; // en el cuerpo, la derecha vuelve a la empuñadura mientras entran las balas, para sostener el arma (armas-carga.js)
    if(!cerca&&va&&(RV.abre<1||RV.der>0.3))mano=0; // y la izquierda no suelta el arma hasta que la derecha vuelve: nunca queda en el aire
    RV.der=corta?0:clamp((RV.der||0)+((cerca?va||RV.abre>0:va?RV.abre<1:RV.abre>0)?dt/0.15:-dt/0.17),0,1);
    RV.abre=corta?0:va?Math.min(1,RV.abre+(RV.der>0.85?dt/0.13:0)):Math.max(0,RV.abre-(cerca||RV.der>0.85?dt/0.3:0));
  }else{RV.der=0;RV.abre+=((r&&uno?1:0)-RV.abre)*k(16);}
  if(RV.abre<0.002)RV.abre=0;
  RV.v+=(alza-RV.v)*k(11);if(RV.v<0.002)RV.v=0;
  RV.mano+=(mano-RV.mano)*k(mano?22:14);if(RV.mano<0.004)RV.mano=0;
  // terminó de cargar (no la cortó un disparo): la bombeo se bombea
  RV.fin=RV.iba&&!r&&desde>0.1?0:RV.fin+dt;RV.iba=!!r;
  // remate: cada vocación vuelve a empuñar a su manera
  RV.sale=RV.fin<0.4&&a.mun?Math.sin(Math.PI*RV.fin/0.4)*E.remate:0;
  RV.bomba=id==="bombeo"&&RV.fin<0.4?_suave(RV.fin/0.11)*(1-_tram(RV.fin,0.14,0.12)):0;
}
/* el cargador vacío: se suelta, cae al suelo y queda un rato. Con bala en la recámara no se bota: se guarda */
const REC_=CONFIG.primera.recarga,REC_PAL={fusil:1,subfusil:1,carabina:1},CAEN=[];
const _cae={p:new THREE.Vector3(),q:new THREE.Quaternion(),e:new THREE.Vector3(),d:new THREE.Quaternion(),d3:new THREE.Vector3()};
function recCae(E,K,RV){
  const mio=K===CUERPO,g=mio&&FP&&fpArma.g?.visible?fpArma.g:K.armaG,o=g?.userData.id===RV.id&&g.userData.piezas?.cargador;if(!o)return;
  if(RV.id==="pistol")_cargadorPistola(o);
  o.updateWorldMatrix(true,false);o.matrixWorld.decompose(_cae.p,_cae.q,_cae.e);
  // el origen de la pieza es el del arma: se lleva al centro del cargador para que gire sobre sí mismo
  const c=new THREE.Box3();// solo los vértices de sus triángulos: la pieza comparte la lista con el arma entera
  o.traverse(m=>{if(!m.isMesh)return;const P=m.geometry.attributes.position,I=m.geometry.index;for(let i=0,n=I?I.count:P.count;i<n;i++)c.expandByPoint(_cae.d3.fromBufferAttribute(P,I?I.getX(i):i));});
  const m=c.getCenter(new THREE.Vector3()),t=c.getSize(new THREE.Vector3());
  const G=new THREE.Group();o.traverse(q=>{if(q.isMesh){const n=new THREE.Mesh(q.geometry,q.material);n.position.copy(m).negate();n.castShadow=true;n.receiveShadow=true;G.add(n);}});
  G.position.copy(m).applyMatrix4(o.matrixWorld);G.quaternion.copy(_cae.q);G.scale.copy(_cae.e);
  _caeEcha(K,G,t.x/2+0.002,E.lanza,-0.3+E.lanza*0.5,3+E.lanza*4);
}
function _caeEcha(K,G,alto,l,sube,w){ // l: con qué fuerza lo bota a la izquierda
  const mio=K===CUERPO,p=K.player.position,y=mio?cam.yaw:K.player.rotation.y,vx=mio?st.vx*0.8:0,vz=mio?st.vz*0.8:0;(K.player.parent||scene).add(G);
  CAEN.push({G,t:0,mio,piso:mio&&st.onGround?st.y:mio?groundYAt(st.x,st.z,st.y):p.y,alto,v:[vx-Math.cos(y)*l,sube,vz+Math.sin(y)*l],w,quieto:false});
  if(CAEN.length>REC_.quedan)CAEN.shift().G.removeFromParent();
}
// deja caer una copia de algo que estaba en la mano de K. alto: a cuánto del suelo queda su centro
function recSuelta(K,o,alto,l){
  o.updateWorldMatrix(true,true);const G=o.clone();o.matrixWorld.decompose(G.position,G.quaternion,G.scale);G.visible=true;_caeEcha(K,G,alto,l,0.4,9);
}
function recCaen(dt){
  for(let i=CAEN.length-1;i>=0;i--){
    const c=CAEN[i],p=c.G.position;c.t+=dt;if(c.t>REC_.dura){c.G.removeFromParent();CAEN.splice(i,1);continue;}
    if(c.quieto)continue;
    c.v[1]-=9.8*dt;p.x+=c.v[0]*dt;p.y+=c.v[1]*dt;p.z+=c.v[2]*dt;c.G.quaternion.premultiply(_cae.d.setFromAxisAngle(_cae.e.set(0.6,0.2,0.77).normalize(),c.w*dt));
    if(p.y<=c.piso+c.alto){
      p.y=c.piso+c.alto;if(c.v[1]<-1){if(c.mio)sfx("recoge",{v:0.18});c.v[1]*=-0.22;c.v[0]*=0.4;c.v[2]*=0.4;c.w*=0.4;}
      else{c.quieto=true; // queda de costado, con el rumbo que traía
        _cae.e.set(0,0,-1).applyQuaternion(c.G.quaternion);c.G.quaternion.setFromAxisAngle(_cae.p.set(0,1,0),Math.atan2(-_cae.e.x,-_cae.e.z)).multiply(_cae.d.setFromAxisAngle(_cae.p.set(0,0,1),Math.PI/2));}
    }
  }
}
// cartucho o bala que trae la mano: [radio, largo, color]
const REC_CART={bombeo:[0.0098,0.062,0x7a1712],cerrojo:[0.006,0.068,0xa9803a],revolver:[0.0055,0.036,0xa9803a]};
const REC_EMPUJA={bombeo:0.03,cerrojo:0.012}; // m que avanza el cartucho al entrar al tubo
const VIR_TOMA=0.1,_cartG={};
function _cartucho(g,id){
  let m=g.userData.cart;if(m)return m;
  if(id==="ballesta"){m=g.userData.cart=new THREE.Mesh(ARMAS3D.geoVirote(),PR.mat);m.visible=false;g.add(m);return m;}
  if(!REC_CART[id])return m;
  const [r,l,c]=REC_CART[id],G=_cartG[id]||(_cartG[id]=[new THREE.CylinderGeometry(r,r,l,10).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:c,roughness:c===0xa9803a?0.3:0.5,metalness:c===0xa9803a?0.75:0})]);
  m=g.userData.cart=new THREE.Mesh(G[0],G[1]);
  if(id==="bombeo"){ // el culote de bronce, atrás
    const B=_cartG.culote||(_cartG.culote=[new THREE.CylinderGeometry(r*1.03,r*1.03,l*0.28,10).rotateX(Math.PI/2).translate(0,0,l*0.37),new THREE.CylinderGeometry(r*1.16,r*1.16,0.0022,10).rotateX(Math.PI/2).translate(0,0,l/2),new THREE.MeshStandardMaterial({color:0xb08a3a,roughness:0.42,metalness:0.7})]);
    m.add(new THREE.Mesh(B[0],B[2]),new THREE.Mesh(B[1],B[2]));
  }
  if(c===0xa9803a){ // vaina de bronce y punta de cobre: con ranura y culote atrás y cuello adelante
    if(!G[2])G.push(new THREE.LatheGeometry([[0,-0.5],[0.42,-0.5],[0.45,-0.488],[0.94,-0.5],[1.03,-0.485],[1.03,-0.462],[0.86,-0.452],[0.86,-0.43],[1,-0.415],[1,id==="cerrojo"?0.06:0.18],[id==="cerrojo"?0.86:1,0.11],[0.86,0.19]].map(([a,b])=>new THREE.Vector2(a*r,b*l)),14).rotateX(-Math.PI/2),new THREE.LatheGeometry([[0,0.32],[0.3,0.3],[0.62,0.2],[0.82,0.06],[0.84,-0.06],[1,-0.18]].map(([a,b])=>new THREE.Vector2(a*r,b*l+l*0.18)).reverse(),12).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0xa5623a,roughness:0.42,metalness:0.7}));
    m.geometry=G[2];m.add(new THREE.Mesh(G[3],G[4]));
  }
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
function recPiezas(g,RV,rec){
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
  if(c){c.visible=!!rec&&RV.trae&&RV.mano>0.6;if(c.visible)c.position.copy(_recargaMano(A,A.c||[0,0,0],1,_recV,RV));}
}
/* si el brazo no alcanza a bajar tanto como el cargador (cuerpos anchos, arma lejos), lo que trae va donde quedó la palma: nunca suelto en el aire.
   Con el arma y las manos ya puestas (accionManos). Junto al arma manda el arma, para que entre en su lugar */
// la bala entre las yemas, donde de verdad quedaron
function recBala(K,g,R){
  const t=g&&g.userData.cart;if(!t||!t.visible||!R.toma?.bala||!K||!K.yemas&&!_recYemas(K))return;
  g.updateWorldMatrix(true,false);K.armL.wr.updateWorldMatrix(true,false);g.worldToLocal(K.armL.wr.localToWorld(t.position.copy(K.yemas)));if(R.id==="ballesta")t.position.z+=VIR_TOMA+0.025;if(R.entra&&R.id==="bombeo"){const u=R.entra,o=t.position;o.set(o.x*(1-u),lerp(o.y,0.033,_suave(u*1.5)),lerp(o.z,-0.165,u));} // por la panza hasta el eje del tubo: se quedaba 2 cm abajo y desaparecía en el aire
  else if(R.entra){const u=R.entra,a=Math.min(1,u*2),b=Math.max(0,u*2-1),o=t.position;o.set(lerp(o.x,0.007,a),lerp(lerp(o.y,Math.max(o.y,0.079),a),0.056,b),lerp(o.z,-0.036,u));} // la ventana está arriba y a la derecha: pasa por encima del tubo y cae adentro
}
const _pegA=new THREE.Vector3(),_pegB=new THREE.Vector3();
function recPega(K){
  const R=K.rv,g=K.armaG;if(!R||!g||!K.agI||!(K.recargando>0)||g.userData.id!==R.id||!(R.baja>0.01)||R.mano<0.6)return;
  const A=ARMAS3D.agarre(R.id),c=_apoyoIzq(A,R.mano,R),o=g.userData.piezas?.cargador,t=g.userData.cart,w=clamp(R.baja*4,0,1)*suave((R.mano-0.6)/0.35);if(!c)return;
  g.updateWorldMatrix(true,false);K.armL.wr.updateWorldMatrix(true,false);
  _pegB.copy(c);g.worldToLocal(K.armL.wr.localToWorld(_pegA.copy(K.agI))).sub(_pegB).multiplyScalar(w);
  if(o&&!R.sola)o.position.add(_pegA);if(!t||!t.visible)return;t.position.add(_pegA);
}
// con el cuerpo ya quieto (después de inerciaPone): la bala va en los dedos todo el camino, también junto al arma
function recBalaPega(K){
  const R=K.rv,g=K.armaG;if(!R||!g||!K.agI||!(K.recargando>0)||g.userData.id!==R.id||!g.userData.cart?.visible)return;
  recBala(K,g,R);if(R.id==="revolver")g.userData.cart.scale.setScalar(1.35); // en el cuerpo, algo más grande que la real
}
