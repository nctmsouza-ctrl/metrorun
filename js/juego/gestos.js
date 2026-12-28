/* Metrorunners · js/juego/gestos.js — los gestos de curarse: la mano izquierda deja el arma, saca algo del cinto y se lo pone en el antebrazo derecho.
   Botiquín y antídoto: un inyector que se aprieta contra el brazo; en tercera persona lo levanta y se lo clava en el muslo, que se entiende de lejos. Venda: da dos vueltas y queda puesta un rato.
   La cura es la de siempre, al instante (backpack.js): esto es solo dibujo y solo del jugador de este PC. Cualquier cosa que pida las manos (disparar, apuntar,
   recargar, cambiar de arma, caer) lo corta de inmediato. Sirve para los brazos de la vista (primera persona) y para el cuerpo. Números en CONFIG.primera.gestos.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa (va después de armas-recarga.js). */
"use strict";
const GES_=CONFIG.primera.gestos;
/* id: lo que se usa ("" nada) · t: s que lleva · pide, esp: lo que espera a que las manos se desocupen, y cuánto más · v: el arma se aparta, 0 a 1 · mano: cuánto manda el gesto en la izquierda
   lleva: del cinto (0) al antebrazo (1) · hunde: el inyector apretado · gira: vueltas de venda · venda: s que le quedan puesta */
const gesNuevo=()=>({id:"",t:0,pide:"",esp:0,arma:"",v:0,mano:0,lleva:0,hunde:0,gira:0,venda:0,puesta:0,hizo:0,pierna:false,alza:0,boto:0}),GES=CUERPO.ges=gesNuevo(); // cada amigo lleva el suyo en K.ges (red-gestos.js)
const gesParte=(G,id,arma,pierna)=>Object.assign(G,{id,pide:"",t:0,arma,lleva:0,hunde:0,gira:0,hizo:0,boto:0,alza:0,pierna:pierna&&GES_TIPO[id]==="inyector"});
const RGES=GES,GES_TIPO={medkit:"inyector",antidoto:"inyector",venda:"venda"};
// la llama la mochila al gastar algo (backpack.js, view.usado)
function gestoPide(id){if(!SIN_DIBUJO&&GES_TIPO[id]&&!GES.id){GES.pide=id;GES.esp=GES_.espera;}}
const _gesCorta=()=>st.inmovil||st.trepa!=null||!!CUERPO.bulto||!!AR.rec||AR.apunta||AR.apretado||AR.prep||AR.golpe>0||AR.golpeT>0||RT.desde<0.1||GES.id&&GES.arma!==AR.id||introCine();
const _gesTramo=(t,a,b)=>suave(clamp((t-a)/(b-a),0,1));
function updGesto(dt){ // cada cuadro, desde updArmas
  if(SIN_DIBUJO)return;
  if(GES.pide&&!inventario?.abierto){
    if(!_gesCorta()&&RT.desde>0.8&&!st.sliding&&st.flipT<=0){gesParte(GES,GES.pide,AR.id,!FPC.on);sfx("mochila",{v:0.7});}
    else if((GES.esp-=dt)<=0)GES.pide="";
  }
  gesAvanza(GES,dt,!!GES.id&&_gesCorta(),CUERPO,AR.apretado||AR.apunta||AR.rec);
}
function gesAvanza(GES,dt,corta,K,apura){
  let v=0;if(GES.venda>0)GES.venda-=dt;
  if(GES.id){
    GES.t+=dt;
    const T=GES_[GES_TIPO[GES.id]],t=GES.t,venda=GES_TIPO[GES.id]==="venda";
    v=t<T.fin-0.3?1:0;
    GES.lleva=_gesTramo(t,T.saca,T.llega)*(1-_gesTramo(t,T.suelta,T.fin));
    if(venda){if(!GES.boto&&t>T.suelta-0.12&&!corta&&K.acc){GES.boto=1;const Q=ACC_.cura.aprieta;muelleGolpe(K.acc.y,Q[0]);muelleGolpe(K.acc.x,-Q[1]);} // al final la aprieta de un tirón
      GES.gira=T.vueltas*_gesTramo(t,T.llega-0.05,T.suelta);if(t>T.llega&&!corta){GES.venda=GES_.dura;GES.puesta=clamp(GES.gira/T.vueltas,0.02,1);}}
    else GES.hunde=_gesTramo(t,T.llega,T.llega+0.09)*(1-_gesTramo(t,T.suelta-0.05,T.suelta+0.1));
    if(!GES.hizo&&t>=T.llega+0.05&&!corta){GES.hizo=1;if(K===CUERPO)sfx("botiquin",{v:0.8});if(GES.pierna&&K.acc){const Q=ACC_.cura.tiron;muelleGolpe(K.acc.y,Q[0]);muelleGolpe(K.acc.x,-Q[1]);}
      if(!venda&&K===CUERPO){const M=RCFG.modelo;muelleGolpe(RT.y,-0.006*M);muelleGolpe(RT.rx,-0.02*M);}}
    if(corta||t>=T.fin)GES.id="";
  }
  const k=1-Math.exp(-(v?11:apura?30:13)*dt);
  for(const q of ["v","mano"]){GES[q]+=(v-GES[q])*k;if(GES[q]<0.003)GES[q]=0;}
}
// el arma de la vista se baja y se cruza para dejar a la vista el antebrazo. La llama updFpArma antes del retroceso
function gestoArma(g){
  const v=GES.v;if(!v)return;const P=GES_.fp.arma;
  g.position.x+=P.p[0]*v;g.position.y+=P.p[1]*v;g.position.z+=P.p[2]*v;g.rotation.x+=P.r[0]*v;g.rotation.y+=P.r[1]*v;g.rotation.z+=P.r[2]*v;
}

/* ---- lo que lleva la mano ---- */
const _gesG={};
function _gesMalla(que){ // inyector: a lo largo de z, con la punta hacia el meñique (+z). venda: el rollo
  const G=_gesG[que]||(_gesG[que]=(()=>{
    const M=(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m||0}),cil=(r0,r1,l,z)=>new THREE.CylinderGeometry(r1,r0,l,14).rotateX(Math.PI/2).translate(0,0,z);
    if(que==="venda")return [[new THREE.CylinderGeometry(0.024,0.024,0.055,18).rotateX(Math.PI/2),_gesTela()],[new THREE.CylinderGeometry(0.007,0.007,0.0565,10).rotateX(Math.PI/2),M(0x6d6557,1)]];
    const c=que==="antidoto"?0xb98a35:0x4f7a5c;
    return [[cil(0.0125,0.0125,0.1,0),M(0xd6d3c8,0.5)],[cil(0.0131,0.0131,0.034,-0.006),M(c,0.6)],[cil(0.0095,0.012,0.018,0.058),M(c,0.55)],[cil(0.0085,0.0085,0.016,-0.057),M(0x3a3d40,0.5)]];})());
  const g=new THREE.Group();for(const [q,m] of G)g.add(new THREE.Mesh(q,m));g.userData.gesto=que;return g;
}
function _gesObjeto(K,ver,fp){
  const GES=fp?RGES:K.ges;  const L=K.gesObj||(K.gesObj={}),que=GES.id||K.gesQue;K.gesQue=que;
  if(que&&!L[que]){const m=L[que]=_gesMalla(que);m.position.copy(K.agI);m.traverse(o=>{o.castShadow=!fp;});K.armL.wr.add(m);}
  for(const k in L){L[k].visible=ver&&k===que;L[k].scale.setScalar(fp?1:k==="venda"?1.15:1.35);} // desde lejos, algo más grande: si no, no se ve
}
// gasa: hilos cruzados con huecos y las orillas más oscuras, para que se cuenten las vueltas. Se dibuja una vez
function _gesTela(){
  if(_gesG.tela)return _gesG.tela;
  const n=64,N=96,c=document.createElement("canvas");c.width=n;c.height=N;const x=c.getContext("2d"),I=x.createImageData(n,N);
  for(let j=0;j<N;j++)for(let i=0;i<n;i++){const u=i%4,v=j%4,h=u<2.5?1:0,k=v<2.5?1:0,e=(h&&k?1:h||k?0.86:0.6)*(0.93+0.07*Math.sin(i*12.9+j*78.2))*(1-0.5*Math.exp(-Math.min(j,N-1-j)/3.5)),q=(j*n+i)*4;I.data[q]=I.data[q+1]=I.data[q+2]=255*e;I.data[q+3]=255;}
  x.putImageData(I,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return _gesG.tela=new THREE.MeshStandardMaterial({color:0xa99d82,map:t,roughness:0.97,side:THREE.DoubleSide});
}
/* venda puesta: una faja que copia el contorno de la manga (o del protector) a esa altura del antebrazo, en el marco del codo */
function _gesFaja(K,fp){
  const GES=fp?RGES:K.ges;
  const clave=K.piel.map(m=>m?.geometry.uuid).join();
  if(K.fajaDe!==clave){
    K.fajaDe=clave;if(K.faja)K.faja.parent?.remove(K.faja),K.faja.geometry.dispose();
    // cuánto sale la manga del eje del antebrazo, por altura y por ángulo. Se mide desde el codo de la propia ropa, que no es el de las manos: con el otro la faja quedaba corrida y suelta
    const N=24,h=GES_.ancho/2,F=8,yc=-11*V*GES_.donde,R=Array.from({length:F*N},()=>[]),o=new THREE.Vector3();
    for(const m of K.piel){if(!m?.isSkinnedMesh)continue;const g=!fp&&m.geometry.userData.lodG?.[0]||m.geometry,H=g.userData.huesos,P=g.attributes.position,S=g.attributes.skinIndex,W=g.attributes.skinWeight,e=H.indexOf("elR");if(e<0)continue;
      o.setFromMatrixPosition(m.skeleton.boneInverses[e]);
      for(const i of new Set(g.index.array)){const y=P.getY(i)+o.y-yc;if(P.getX(i)<0||Math.abs(y)>h+0.02)continue;let w=0,t=1e-9;for(let k=0;k<4;k++){const p=W.getComponent(i,k);t+=p;if(S.getComponent(i,k)===e)w+=p;}
        if(w/t<0.5)continue;const x=P.getX(i)+o.x,z=P.getZ(i)+o.z,r=Math.hypot(x,z),s=Math.floor((Math.atan2(z,x)/6.28319+1)*N)%N,q=clamp((y/h+1)/2*F-0.5,0,F-1);if(r<0.12)for(const f of new Set([Math.floor(q),Math.ceil(q)]))R[f*N+s].push(r);}}
    // por casilla, casi lo más salido; lo que sobresale mucho del resto (una hebilla, un riel) asoma entre las vueltas en vez de inflar la faja
    const D=R.map(L=>L.sort((a,b)=>a-b)[Math.floor(L.length*(fp?0.92:0.99))]||0),R0=D.filter(r=>r>0).sort((a,b)=>a-b),med=R0[R0.length>>1]||0.045;
    for(let f=0;f<F;f++){const L=D.slice(f*N,f*N+N).filter(r=>r>0).sort((a,b)=>a-b),m=L[L.length>>1]||med;for(let i=0;i<N;i++)D[f*N+i]=clamp(D[f*N+i]||m,m*0.75,m*(fp?1.2:1.35));}
    for(let v=0;v<4;v++){const U=D.slice();for(let f=0;f<F;f++)for(let i=0;i<N;i++)D[f*N+i]=Math.max(U[f*N+i],(U[f*N+(i+1)%N]+U[f*N+(i+N-1)%N])/2*1.004);} // tirante: pasa derecha sobre los hundidos
    K.fajaR=Math.max(...D);
    const rad=(a,y)=>{const u=((a/6.28319%1)+1)%1*N-0.5,q=clamp((y/h+1)/2*F-0.5,0,F-1.001),f=Math.floor(q),i=Math.floor(u),v=u-i,l=f=>lerp(D[f*N+(i+N)%N],D[f*N+(i+1)%N],v);return lerp(l(f),l(f+1),q-f);};
    // una sola tira en espiral que se pisa a sí misma. Los triángulos van en el orden en que se enrolla: crece a medida que la mano gira
    const {tira:A,capas:C}=GES_,T=Math.round(C*30),J=6,p=[],uv=[],ix=[];
    for(let i=0;i<=T;i++){const t=i/T,a=t*C*6.28319+0.6,sube=lerp(h-A/2,-h+A/2,t);for(let j=0;j<=J;j++){const v=j/J-0.5,y=sube+v*A+0.0016*Math.sin(a*2.3+1),pl=0.0007*Math.sin(v*21+Math.sin(a*1.7)*1.6); // pliegues a lo largo
        const b=rad(a,y)+(fp?0.0022:0.006)+t*C*0.0015+pl+(v<0?0.0012:0)-(j===0||j===J?0.0006:0);p.push(Math.cos(a)*b,yc+y,Math.sin(a)*b);uv.push(t*C*11,j/J);}}
    const n=J+1;for(let i=0;i<T;i++)for(let j=0;j<J;j++){const a=i*n+j,b=a+n;ix.push(a,b,a+1,b,b+1,a+1);}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.userData.n=J*6;g.userData.t=T;
    K.faja=new THREE.Mesh(g,_gesTela());K.faja.userData.gesto="faja";K.faja.castShadow=false;K.faja.receiveShadow=true;K.armR.el.add(K.faja);
  }
  K.faja.visible=GES.venda>0;
  if(K.faja.visible)K.faja.geometry.setDrawRange(0,Math.ceil(K.faja.geometry.userData.t*GES.puesta)*K.faja.geometry.userData.n);
}

// la tira tensa entre el brazo y el rollo mientras lo rodea. Usa lo que dejó puesto gestoManos en _ge: E codo, f antebrazo, P el rollo, n y b el corte del brazo
function _gesTira(K,ver,r){
  let m=K.gesTi;if(!ver){if(m)m.visible=false;return;}
  if(!m){m=K.gesTi=new THREE.Mesh(new THREE.BoxGeometry(0.0025,1,GES_.tira),_gesTela());m.userData.gesto="tira";m.castShadow=true;K.chest.add(m);}
  const G=_ge;G.x.copy(G.E).addScaledVector(G.f,11*V*GES_.donde);G.y.copy(G.P).sub(G.x);G.y.addScaledVector(G.f,-G.y.dot(G.f)).normalize();G.z.crossVectors(G.f,G.y).multiplyScalar(-1);
  G.x.addScaledVector(G.y,r*0.35).addScaledVector(G.z,r*0.9); // sale por el costado del brazo, no por el frente
  G.y.copy(G.P).sub(G.x);const l=G.y.length();m.position.copy(G.x).addScaledVector(G.y,0.5);G.y.normalize();G.z.copy(G.f);_gesOrto(G.z,G.y);G.x.crossVectors(G.y,G.z);
  m.quaternion.setFromRotationMatrix(G.M.makeBasis(G.x,G.y,G.z));m.scale.y=l;m.visible=true;
}

/* ---- las manos ---- */
const _ge={E:new THREE.Vector3(),W:new THREE.Vector3(),f:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3(),d:new THREE.Vector3(),P:new THREE.Vector3(),C:new THREE.Vector3(),S:new THREE.Vector3(),x:new THREE.Vector3(),y:new THREE.Vector3(),z:new THREE.Vector3(),
  q:new THREE.Quaternion(),qa:new THREE.Quaternion(),qc:new THREE.Quaternion(),t:new THREE.Quaternion(),M:new THREE.Matrix4(),m:{dist:0,K:null}};
const _gesOrto=(v,n)=>v.addScaledVector(n,-v.dot(n)).normalize();
// giro de la mano izquierda: los dedos hacia d y el meñique (cola) o la palma hacia -n
function _gesMano(q,d,n,palma){const G=_ge;G.y.copy(d).negate();if(palma){G.x.copy(n).negate();G.z.crossVectors(G.x,G.y);}else{G.z.copy(n).negate();G.x.crossVectors(G.y,G.z);}return q.setFromRotationMatrix(G.M.makeBasis(G.x,G.y,G.z));}
const _gesPolo=new THREE.Vector3(...GES_.cuerpo.codo).normalize(); // vendándose, el codo izquierdo va abajo: antes subía a la altura del hombro, como un ala
/* después de poner el arma: K son los brazos de la vista (fp) o el cuerpo. Todo en el marco del pecho */
function gestoManos(K,fp){
  const GES=fp?RGES:K?.ges;if(!K||!GES||!K.ag||!K.agI)return;
  if(GES.venda>0||K.faja)_gesFaja(K,fp);
  const w=GES.mano;if(!(w>0)){if(K.gesObj)_gesObjeto(K,false,fp);if(K.gesTi)K.gesTi.visible=false;K.gesFi=K.gesFiR=undefined;return;}
  const G=_ge,Q=_aq,R=K.armR,I=K.armL,L=11*V,F=GES_[fp?"fp":"cuerpo"],venda=GES_TIPO[K.gesQue||GES.id]==="venda",T=fp?null:K.torso;
  Q.gr=K.M&&K.M.m&&K.M.m.el?1+(K.M.m.el-1)*2:1;
  if(!fp&&(K.ikW||0)<0.99){ // arma de una mano: el brazo derecho cuelga, así que se levanta delante de la guata
    G.W.set(...F.der);const y=G.y.set(...F.derDedos).normalize().negate(),x=_gesOrto(G.x.set(1,0.2,0),y);G.q.setFromRotationMatrix(G.M.makeBasis(x,y,G.z.crossVectors(x,y)));
    const S=R.sh0?G.S.copy(R.sh0):G.S.copy(R.sh.position),r=_brazoIK(T,S,G.W,G.q,AGARRE.POLO.R,K.gesFiR);K.gesFiR=r[0];_brazoPone(R,w*(1-(K.ikW||0)),0);
  }
  if(!fp&&(K.ikW||0)>0.5&&K.gunM){const A=venda?F.larga:F.pierna.larga;G.z.set(...A.mira).normalize().negate();_gesOrto(G.x.set(1,0,-0.3),G.z);G.q.setFromRotationMatrix(G.M.makeBasis(G.x,G.y.crossVectors(G.z,G.x),G.z));accSostiene(K,G.P.set(...A.p),G.q,w);}
  if(!fp&&!venda){_gesPierna(K,w);return;}
  // el antebrazo derecho, como quedó
  G.t.copy(R.sh.quaternion);G.E.set(0,-L,0).applyQuaternion(G.t).add(R.sh.position);G.t.multiply(R.el.quaternion);G.f.set(0,-1,0).applyQuaternion(G.t);
  G.n.set(...F.lado);_gesOrto(G.n,G.f);G.b.crossVectors(G.f,G.n);
  const r=K.fajaR||(fp?AGARRE.FP.manga:0.06);G.P.copy(G.E).addScaledVector(G.f,L*GES_.donde);
  G.d.set(...F.dedos);_gesOrto(G.d,G.n);
  if(venda){const a=GES.gira*6.28319,e=r+(fp?0.03:F.tira*Math.min(1,GES.gira*3)*(1-_gesTramo(GES.gira,GES_.venda.vueltas-0.25,GES_.venda.vueltas))+0.03);let c=Math.cos(a),s=Math.sin(a);if(!fp){c=F.va[0]+F.va[1]*c;s=Math.abs(s)*(G.b.z>0?-1:1);} // en el cuerpo va y viene por delante: por detrás está la guata
    G.P.addScaledVector(G.n,c*e).addScaledVector(G.b,s*e*F.ancho).addScaledVector(G.f,0.012*(GES.gira-1));
    _gesMano(G.q,G.d,G.n,true);G.q.premultiply(G.t.setFromAxisAngle(G.f,(fp?0.55:0.3)*s));}
  else{G.P.addScaledVector(G.n,r+0.068+0.05*(1-GES.hunde));_gesMano(G.q,G.d,G.n,false);}
  // del cinto al brazo, por un arco
  const u=GES.lleva;G.C.set(...F.cinto);_gesMano(G.qc,G.y.set(...F.cintoDedos).normalize().clone(),_gesOrto(G.x.set(-1,0,0),G.y.set(...F.cintoDedos).normalize()).clone(),true);
  G.C.lerp(G.P,u);G.C.y+=0.05*Math.sin(Math.PI*u);G.qc.slerp(G.q,u);
  const W=G.W.copy(K.agI).applyQuaternion(G.qc).multiplyScalar(-1).add(G.C);let S,H=T;
  if(fp){ // el hombro no se ve: se pone donde el brazo sale de cuadro casi estirado, detrás del antebrazo
    G.y.set(0,1,0).applyQuaternion(G.qc);G.z.set(...AGARRE.FP.dL).normalize();G.y.lerp(G.z,1-(1-F.sigue)*u).normalize();S=G.S.copy(W).addScaledVector(G.y,1.93*L);
    // mirando abajo sí se ve: sale del de verdad y esquiva el tronco
    const m=_fpMarco(K);if(m&&cam.pitch>0){H=m.T;const B=AGARRE.FP.baja,v=suave((cam.pitch-B[0])/(B[1]-B[0]));if(v>0){const d=W.distanceTo(m.S),R=2*L*0.97;G.y.copy(m.S);if(d>R)G.y.lerp(W,(d-R)/d);S.lerp(G.y,v);}}
    S=I.sh.position.lerp(S,w);Q.gr=1.6;}
  else S=_hombro(K,I,-1,W,{},G.S);
  const r2=_brazoIK(H,S,W,G.qc,fp?AGARRE.POLO.fpL:venda?_gesPolo:AGARRE.POLO.L,K.gesFi,!fp&&venda?0.4:1,null,!fp&&venda);K.gesFi=r2[0];_brazoPone(I,w);
  if(K.mano){K.mano.L.w*=1-w;MANOS.pide(K,-1,u<0.15?"abierta":venda?"rollo":"puno",w);}
  _gesObjeto(K,w>0.3&&u>0.03,fp);if(!fp)_gesTira(K,venda&&w>0.6&&u>0.97&&GES.gira>0.03&&GES.gira<GES_.venda.vueltas-0.02,r);
  G.m.K=K;G.m.falta=Math.max(0,W.distanceTo(S)-2*L*0.999);G.m.pen=r2[3];G.m.mun=r2[1];
}
/* ---- el inyector en el muslo: del cinto lo levanta, lo clava, lo aguanta y lo bota ---- */
const _GES_MUSLO={};
function _gesMuslo(K){ // cuánto sobresale la ropa del muslo izquierdo hacia donde llega la mano, en el marco del muslo
  const c=K.clave;if(_GES_MUSLO[c])return _GES_MUSLO[c];
  const F=GES_.cuerpo.pierna,O=PR.ORI.thL,y0=O[1]-Math.abs(K.legL.kn.position.y)*F.alto,k=1/Math.hypot(...F.lado),x0=F.lado[0]*k,z0=F.lado[2]*k;let r=0.06;
  for(const m of K.piel){const g=m.geometry,H=g.userData.huesos,P=g.attributes.position,S=g.attributes.skinIndex,W=g.attributes.skinWeight;if(!m.isSkinnedMesh||!H)continue;const e=H.indexOf("thL");if(e<0)continue;
    for(const i of new Set(g.index.array)){if(Math.abs(P.getY(i)-y0)>0.035)continue;let w=0;for(let q=0;q<4;q++)if(S.getComponent(i,q)===e)w+=W.getComponent(i,q);if(w<0.5)continue;
      const x=P.getX(i)-O[0],z=P.getZ(i)-O[2],a=x*x0+z*z0;if(Math.abs(x*z0-z*x0)<0.03&&a>r&&a<0.16)r=a;}}
  return _GES_MUSLO[c]={y:y0-O[1],r};
}
function _gesPierna(K,w){
  const GES=K.ges,G=_ge,F=GES_.cuerpo,Z=F.pierna,T=GES_.inyector,t=GES.id?K.gesT=GES.t:K.gesT??T.fin,I=K.armL,U=_gesMuslo(K),th=K.legL.th;
  const a=_gesTramo(t,T.saca*0.7,Z.sube),b=Math.pow(clamp((t-Z.espera)/(T.llega-Z.espera),0,1),2.2),c=_gesTramo(t,T.suelta,T.suelta+Z.sale);
  GES.alza=b*(1-c);
  // el muslo, en el marco del pecho
  th.updateWorldMatrix(true,false);K.chest.updateWorldMatrix(true,false);G.M.copy(K.chest.matrixWorld).invert().multiply(th.matrixWorld);
  G.n.set(...Z.lado).normalize();G.P.copy(G.n).multiplyScalar(U.r+0.07+0.012*(1-GES.hunde));G.P.y+=U.y;G.P.applyMatrix4(G.M);G.n.transformDirection(G.M);
  G.d.set(...Z.dedos);_gesOrto(G.d,G.n);_gesMano(G.q,G.d,G.n,false);
  // cinto, arriba, muslo, afuera
  G.C.set(...F.cinto);_gesMano(G.qc,G.y.set(...F.cintoDedos).normalize().clone(),_gesOrto(G.x.set(-1,0,0),G.y.set(...F.cintoDedos).normalize()).clone(),true);
  G.C.lerp(G.x.set(...Z.alza),a);G.C.x-=0.1*Math.sin(Math.PI*a);
  G.t.setFromAxisAngle(G.x.set(1,0,0),0.35);G.t.multiply(_gesMano(G.qa,G.y.set(0.3,0,-1).normalize().clone(),_gesOrto(G.z.set(-0.25,1,0),G.y).clone(),false));
  G.qc.slerp(G.t,a);G.C.lerp(G.P,b);G.C.x-=0.07*Math.sin(Math.PI*b);G.qc.slerp(G.q,b);G.C.lerp(G.x.set(...Z.fuera),c);
  const W=G.W.copy(K.agI).applyQuaternion(G.qc).multiplyScalar(-1).add(G.C),S=_hombro(K,I,-1,W,{},G.S),r=_brazoIK(K.torso,S,W,G.qc,AGARRE.POLO.L,K.gesFi);K.gesFi=r[0];_brazoPone(I,w);
  if(K.mano){K.mano.L.w*=1-w;MANOS.pide(K,-1,a<0.1||GES.boto?"abierta":"puno",w);}
  const ve=w>0.3&&a>0.03&&!GES.boto;_gesObjeto(K,ve,false);
  if(ve&&GES.id&&t>=T.suelta+Z.bota){GES.boto=1;recSuelta(K,K.gesObj[GES.id],0.014,1.1);_gesObjeto(K,false,false);}
  G.m.K=K;G.m.falta=Math.max(0,W.distanceTo(S)-2*11*V*0.999);G.m.pen=r[3];G.m.mun=r[1];
}
