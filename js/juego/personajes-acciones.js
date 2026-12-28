/* Metrorunners · js/juego/personajes-acciones.js — que ninguna acción se haga solo con los brazos: guardar y sacar el arma, recargar, curarse, saltar y caer con el cuerpo entero.
   Las armas que lleva y no están en la mano se ven colgadas: la larga cruzada a la espalda, la corta en la cadera derecha y el fierro en la izquierda. Al cambiar, la mano
   lleva una a su lugar y saca la otra: nada aparece ni desaparece. El lugar se mide en la ropa de cada quien, por fuera de mochilas y tanques.
   accionAnda va antes de la postura, accionPone después (y antes de plantar los pies) y accionManos con el arma ya puesta.
   Solo dibujo: no cambia cadencia, puntería, salto ni red. Números en CONFIG.acciones. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const ACC_=CONFIG.acciones,ACC_R=["principal","secundaria","cuerpo"];
/* K.acc · t: s en el aire · vy: a cuánto venía · salto: se impulsó (no se cayó de un borde) · tl: s desde que cayó · k: qué tan fuerte cayó · cae: cuánto está agachado por la caída
   flota: el arma llega tarde a los cambios de altura (m) · rec, cura: cuánto manda cada una · y, x, g: hundirse, doblarse y torcerse con cada tirón de la recarga */
const accDe=K=>K.acc||(K.acc={t:0,vy:0,aire:false,salto:false,tl:9,k:0,cae:0,flota:muelle(11,0.5),rec:0,cura:0,y:muelle(9,0.6),x:muelle(9,0.6),g:muelle(8,0.6),lado:0,br:muelle(...ACC_.cae.brazos.resorte),brA:0});

/* ---- dónde cuelga cada arma ---- */
const _aqb=new THREE.Matrix4(),_avx=new THREE.Vector3(),_avy=new THREE.Vector3(),_avz=new THREE.Vector3(),_ACC_LUGAR={},_ACC_PTS={};
// puntos de la ropa que no son de los brazos, en reposo
function _accPuntos(K){
  if(_ACC_PTS[K.clave])return _ACC_PTS[K.clave];
  const o=[],no=/^(sh|el|wr|d)[LR]|^dRi|^arco|^head|^hair|^neck/;
  for(const m of K.piel){const g=m.geometry,H=g.userData.huesos,P=g.attributes.position,S=g.attributes.skinIndex,W=g.attributes.skinWeight;if(!m.isSkinnedMesh||!H||!g.index)continue;
    const fuera=H.map(h=>no.test(h)),I=g.index.array,ya=new Uint8Array(P.count);
    for(let j=0;j<I.length;j++){const i=I[j];if(ya[i])continue;ya[i]=1;let w=0;for(let k=0;k<4;k++)if(fuera[S.getComponent(i,k)])w+=W.getComponent(i,k);if(w<0.3)o.push(P.getX(i),P.getY(i),P.getZ(i));}}
  return _ACC_PTS[K.clave]=o;
}
// {h: hueso, p: dónde va la empuñadura, q: giro, r: ranura} en el marco de ese hueso
function accLugar(K,id){
  const r=ARMAS[id]?.ranura;if(!ACC_R.includes(r)||!K.clave)return null;
  if(K.espalda?.id===id){const g=K.espalda.g;return {o:g.parent,p:g.position,q:g.quaternion,r};} // la que ya trae el traje
  const c=K.clave+"/"+id;if(_ACC_LUGAR[c])return _ACC_LUGAR[c];
  const b=new THREE.Box3().setFromObject(ARMAS3D.malla(id)),P=_accPuntos(K),q=new THREE.Quaternion(),p=new THREE.Vector3(),h=r==="principal"?"chest":"hips",O=PR.ORI[h];
  if(r==="principal"){ // el cañón abajo a la izquierda y la culata sobre el hombro derecho; de varias inclinaciones, la que queda más pegada a la espalda
    const med=(b.min.z+b.max.z)/2,lar=(b.max.z-b.min.z)/2,anc=Math.max(0.05,(b.max.y-b.min.y)/2),E=ACC_.espalda,cy=O[1]+E.alto,B=[];let mejor=1e9;
    for(let i=0;i<P.length;i+=3)if(P[i+2]>O[2]&&Math.abs(P[i+1]-cy)<lar)B.push(P[i]-O[0],P[i+1]-cy,P[i+2]-O[2]);
    for(const a of E.giros)for(const cx of E.x){
      const s=Math.sin(a),k=Math.cos(a),F=E.apega.map(()=>0);
      for(let i=0;i<B.length;i+=3){const x=B[i]-cx,l=x*s+B[i+1]*k;if(Math.abs(l)>lar||Math.abs(x*k-B[i+1]*s)>anc)continue;for(let j=0;j<F.length;j++){const z=B[i+2]-l*E.apega[j];if(z>F[j])F[j]=z;}}
      for(let j=0;j<F.length;j++){
        const t=E.apega[j],n=F[j]+0.1*Math.abs(cx)+0.12*Math.abs(t)+E.nuca[1]*Math.max(0,E.nuca[0]-cx-lar*s);if(n>=mejor)continue;mejor=n;const e=1/Math.hypot(1,t);
        _avz.set(s*e,k*e,t*e);_avx.set(0,0,-1).addScaledVector(_avz,t*e).normalize();q.setFromRotationMatrix(_aqb.makeBasis(_avx,_avy.crossVectors(_avz,_avx),_avz)); // t: cuánto se separa la culata por cada metro hacia arriba
        p.set(cx,E.alto,F[j]+Math.min(0.032,b.max.x)).addScaledVector(_avz,-med);
      }
    }
  }else{ // en la cadera: por fuera de lo que lleve al cinto
    const l=r==="cuerpo"?-1:1,E=ACC_[r==="cuerpo"?"fierro":"cadera"],an=E.giro,s=Math.sin(an),k=Math.cos(an),lar=-b.min.z;let f=0;
    for(let i=0;i<P.length;i+=3){const y=P[i+1]-O[1]-E.p[0],z=P[i+2]-O[2]-E.p[1],a=-y*k+z*s,d=y*s+z*k;if(a>-0.1&&a<lar&&Math.abs(d)<0.05&&P[i]*l>f)f=P[i]*l;}
    q.setFromRotationMatrix(_aqb.makeBasis(_avx.set(l,0,0),_avy.set(0,-l*s,-l*k),_avz.set(0,k,-s)));
    p.set(l*(f+0.02),E.p[0],E.p[1]);
  }
  return _ACC_LUGAR[c]={h,p,q,r};
}
// guardó una y todavía no toma la otra: la mano va vacía
const _accVacia=K=>(!!K.sinArma||!!K.bulto)&&!K.libre&&_accCuelgaEsta(K)||!!K.cambio&&K.arma===K.cambio.a&&(K.cambio.mete?K.cambio.t>=ACC_.cambio.guarda:K.cambio.t<ACC_.cambio.guarda+ACC_.cambio.pasa);
const _accCuelgaEsta=K=>!!K.lleva&&!!ARMAS[K.arma]&&K.lleva[ARMAS[K.arma].ranura]===K.arma; // trepando o en el suelo va colgada
// lo botaron: suelta el arma, que le queda colgada
function armaDeja(K){K.sinArma=true;if(K.gunM)K.gunM.visible=false;if(SIN_DIBUJO||!K.armaG)return;const v=!_accVacia(K);if(K.armaG.visible!==v){K.armaG.visible=v;if(K.lleva)accCuelga(K,K.lleva);}}
// va a necesitar las dos manos: la guarda, y no la vuelve a sacar hasta quedar libre
function armaGuarda(K){if(SIN_DIBUJO||K.cambio||K.sinArma||!K.armaG||!K.ag||K===CUERPO&&FPC.on||K.bulto||K.libre||!_accCuelgaEsta(K))return;K.cambio={de:K.arma,a:K.arma,t:0,mete:true};}
// las manos quedan libres otra vez: la saca de donde colgaba
function armaSaca(K){if(SIN_DIBUJO||K.cambio||!K.armaG||!K.ag||K===CUERPO&&FPC.on||K.bulto||!_accCuelgaEsta(K))return;K.cambio={de:K.arma,a:K.arma,t:0,v:ACC_.cambio.calma};}
// deja a la vista las armas que lleva y no tiene en la mano. ids: {ranura: arma}
function accCuelga(K,ids){
  const L=K.colgadas||(K.colgadas={}),ve=!(K===CUERPO&&FPC.on),va=_accVacia(K);
  for(const r of ACC_R){
    const id=ids[r],q=L[r];
    if(q&&(q.id!==id||q.de!==K.clave)){q.g.removeFromParent();L[r]=null;}
    if(id&&!L[r]){const u=accLugar(K,id);if(!u||u.o)continue;const g=ARMAS3D.malla(id);g.position.copy(u.p);g.quaternion.copy(u.q);K[u.h].add(g);L[r]={id,g,de:K.clave};}
    if(L[r])L[r].g.visible=ve&&(va||ARMAS[K.arma]?.ranura!==r);
  }
  correaPone(K,ids.principal,!!L.principal&&(va||ARMAS[K.arma]?.ranura!=="principal"),ve&&K.piel[0]?.visible!==false);
  if(K.espalda)K.espalda.g.visible=(va||K.arma!==K.espalda.id)&&(!ids.principal||ids.principal===K.espalda.id);
}
function accEquipo(K,propio){
  if(propio){const b=enMano(),L=K.lleva||(K.lleva={});for(const r of ACC_R){const id=b?.ranura(r);L[r]=ARMAS[id]?id:null;}}
  else if(ARMAS[K.arma]&&ACC_R.includes(ARMAS[K.arma].ranura))(K.lleva||(K.lleva={}))[ARMAS[K.arma].ranura]=K.arma; // de los demás se sabe lo que han ido mostrando
  if(K.lleva)accCuelga(K,K.lleva);
}

/* ---- cambiar de arma ---- */
// el arma id a la mano: si se puede ver, guardando una y sacando la otra; si no, de inmediato
function armaCambia(K,id){
  if(SIN_DIBUJO||K.arma===id&&!K.cambio||K.cambio?.a===id)return;
  if(!K.armaG||!K.ag||!K.player.visible||K===CUERPO&&FPC.on||K.libre||K.bulto||K.sinArma||typeof introCine==="function"&&introCine()){K.cambio=null;vestirArma(K,id);return;}
  const C=K.cambio;if(C&&C.t<ACC_.cambio.guarda){C.a=id;return;} // se arrepintió antes de sacarla
  K.cambio={de:K.arma,a:id,t:0};
}
// lo botaron a medio cambio: queda con la que iba a sacar
function accTermina(K){const a=K.cambio.a;K.cambio=null;K.cambioFi=undefined;vestirArma(K,a);if(K.armaG)K.armaG.visible=true;}
const _acT=new THREE.Quaternion(),_acP=new THREE.Vector3(),_acM=new THREE.Matrix4(),_acE=new THREE.Vector3(),_acT2=new THREE.Quaternion(),_acP2=new THREE.Vector3(),_acH=new THREE.Quaternion(),_acW=new THREE.Vector3(),_acS=new THREE.Vector3(),_acQ=new THREE.Quaternion();
const _acPolo={principal:new THREE.Vector3(0.75,0.35,-0.55).normalize(),secundaria:new THREE.Vector3(0.45,0.1,0.9).normalize(),cuerpo:new THREE.Vector3(0.6,-0.45,-0.65).normalize()};
// lugar de un arma guardada, en el marco del pecho
function _accEnPecho(K,id,q,p){
  const u=accLugar(K,id)||{h:"hips",...ACC_.bolso},o=u.o||K[u.h];o.updateWorldMatrix(true,false);K.chest.updateWorldMatrix(true,false);
  _acM.compose(_avx.copy(u.p),_acQ.copy(u.q),_avy.set(1,1,1)).premultiply(o.matrixWorld).premultiply(_aqb.copy(K.chest.matrixWorld).invert()).decompose(p,q,_acE);
  return u.r||"secundaria";
}
// cuánto va la mano al lugar (0 a 1) y a cuál de los dos
function _accCambio(C){
  const A=ACC_.cambio,t=C.t,g=A.guarda,m=g+A.pasa;
  return t<g?[suave(t/g),0]:t<m?[1,suave((t-g)/A.pasa)]:[1-suave((t-m)/A.saca),1];
}
const _acG=new THREE.Vector3(),_acR=new THREE.Quaternion(),_acPo=new THREE.Vector3(),_acC=new THREE.Vector3(),_acI=new THREE.Quaternion(),_acMi=new THREE.Quaternion();
// curva de a hasta b pasando cerca de c: el arma rodea el cuerpo en vez de cruzarlo
const _accCurva=(o,a,b,c,t)=>o.set(0,0,0).addScaledVector(a,(1-t)*(1-t)).addScaledVector(c,2*t*(1-t)).addScaledVector(b,t*t);
// el brazo derecho a donde haga falta para que el arma quede en _acP con el giro _acT (marco del pecho). Devuelve por dónde quedó el codo
function _accBrazoA(K,polo,m,fi,C){
  const Q=_aq,A=ARMAS3D.agarre(K.arma),R=K.armR;
  Q.gr=1;AGARRE.mano(_acH.copy(_acT),A);
  _acW.copy(K.gunB).applyQuaternion(_acH).multiplyScalar(-1).add(_acP);
  const S=_hombro(K,R,1,_acW,{wS:m},_acS),c=C&&(C.codo||(C.codo={e:new THREE.Vector3(),va:new THREE.Vector3(),max:0}));if(c){c.e.copy(c.va);c.max=ACC_.cambio.codo*(C.dt||1/60);} // cambiando de arma el codo gira de a poco: se daba vuelta de un cuadro a otro
  const b=_brazoIK(K.torso,S,_acW,_acH,polo,fi,1,c||null);_brazoPone(R,m);return b[0];
}
// la mano derecha sola sostiene el arma cerca de p con el giro q (marco del pecho), en la medida m. El arma va siempre en la mano: si la muñeca no da, gira menos
function accSostiene(K,p,q,m){
  const R=K.armR,g=K.gunM,L=11*V,A=ARMAS3D.agarre(K.arma);
  _acR.copy(R.sh.quaternion).multiply(R.el.quaternion);_acE.set(0,-L,0).applyQuaternion(R.sh.quaternion).add(R.sh.position).add(_avx.set(0,-L,0).applyQuaternion(_acR));_acR.multiply(R.wr.quaternion);
  _acP.copy(g.position).applyQuaternion(_acR).add(_acE).lerp(p,m);_acT.copy(_acR).multiply(g.quaternion).slerp(q,m);
  K.sosFi=_accBrazoA(K,AGARRE.POLO.R,Math.min(1,m*4),K.sosFi);
  AGARRE.mano(_acQ.identity(),A).invert();g.position.lerp(K.gunB,m);g.quaternion.slerp(_acQ,m);
}
// con el arma ya puesta: la mano derecha la lleva a su lugar, o la trae
function accionManos(K){
  recPega(K);
  const C=K.cambio;if(!C||!K.gunM||!K.ag)return;
  const [w,u]=_accCambio(C),Q=_aq,R=K.armR,I=K.armL,L=11*V,g=K.gunM,B=ACC_.cambio.rodea;if(w<0.002)return;
  let r=_accEnPecho(K,C.de,_acT,_acP);
  if(u>0){const r2=_accEnPecho(K,C.a,_acT2,_acP2);if(u<1){_accCurva(_acG,_acP,_acP2,_acC.set(...B[r===r2?r:"entre"]),u);_acP.copy(_acG);_acT.slerp(_acT2,u);}else{_acP.copy(_acP2);_acT.copy(_acT2);}if(u>0.5)r=r2;}
  // dónde está ahora el arma, en el marco del pecho, y el punto del camino que le toca
  const mano=()=>{_acR.copy(R.sh.quaternion).multiply(R.el.quaternion);_acE.set(0,-L,0).applyQuaternion(R.sh.quaternion).add(R.sh.position).add(_avx.set(0,-L,0).applyQuaternion(_acR));_acR.multiply(R.wr.quaternion);};
  mano();_acG.copy(g.position).applyQuaternion(_acR).add(_acE);_acQ.copy(_acR).multiply(g.quaternion);
  if(w<1){_accCurva(_avz,_acG,_acP,_acC.set(...B[r]),w);_acP.copy(_avz);const D=ACC_.cambio.apunta[r];
    if(D){_acMi.copy(_acQ).slerp(_acT,0.5);_acMi.premultiply(_acI.setFromUnitVectors(_avx.set(0,0,-1).applyQuaternion(_acMi),_avy.set(...D).normalize()));_acQ.slerp(_acMi,w);_acT.copy(_acQ.slerp(_acMi.slerp(_acT,w),w));} // a medio camino el cañón cuelga por fuera del brazo: derecho, pasaba a través del cuello
    else _acT.copy(_acQ.slerp(_acT,w));}
  const m=suave(Math.min(1,w*3.5));K.cambioFi=_accBrazoA(K,_acPo.copy(AGARRE.POLO.R).lerp(_acPolo[r],w).normalize(),m,K.cambioFi,C);
  // la izquierda suelta y espera a medio camino
  const z=u<1?w:suave(clamp((w-0.55)/0.4,0,1)),J=K.CJ; // z: al traerla, la izquierda ya va a esperarla donde la toma
  const es=ACC_.cambio.espera;I.sh.quaternion.slerp(_acI.setFromEuler(_qE.set(lerp(J.shLX,es[0],0.7),0,J.shLZ-0.1,"XYZ")),z);I.el.quaternion.slerp(_acI.setFromAxisAngle(Q.X,lerp(J.elL,es[1],0.7)),z);I.wr.quaternion.slerp(Q.uno,z);
  if(I.sh0)I.sh.position.lerp(I.sh0,z);if(K.mano)MANOS.pide(K,-1,"abierta",z);
  // el arma va justo por su camino, aunque a la mano le falte algo
  mano();_acR.invert();g.position.lerp(_acP.sub(_acE).applyQuaternion(_acR),m);g.quaternion.slerp(_acR.multiply(_acT),m);
  g.position.lerp(K.gunB,m*(1-suave((w-0.8)/0.15))); // entre la espalda y el pecho va siempre en la mano: el brazo no alcanza todo el camino y el arma se le iba hasta 10 cm
}

/* ---- cada cuadro, antes de la postura ---- */
function accionAnda(s,hv,dt,K,propio){
  if(SIN_DIBUJO)return;
  if(s.trepa!=null&&!K.trepaba)escalaGuarda(K);K.trepaba=s.trepa!=null;
  if(K.guardo){K.guardo.t+=dt;if(K.cambio||s.trepa==null||K.guardo.t>ACC_.cambio.guarda+ACC_.cambio.pasa+ACC_.cambio.saca)K.guardo=null;} // en la escala: el tronco vuelve de a poco después de guardar el arma
  const A=accDe(K),C=K.cambio,va=(n,a,v)=>{A[n]+=(a-A[n])*(1-Math.exp(-v*dt));};
  if(C){
    C.dt=dt;C.t+=dt*(s.aimT>0||K.golpeK>0?1.8:C.v||1); // si ya está disparando, se apura
    if(C.mete){if(K.sinArma){if(C.escala)K.guardo={de:C.de,a:C.a,t:ACC_.cambio.guarda+ACC_.cambio.pasa};K.cambio=null;}else if(C.escala){if(s.trepa==null){C.mete=C.escala=false;C.t=ACC_.cambio.guarda+ACC_.cambio.pasa;}}else if(!K.rea&&!K.toma){C.mete=false;C.t=ACC_.cambio.guarda+ACC_.cambio.pasa;}else C.t=Math.min(C.t,ACC_.cambio.guarda);}
    if(K.arma!==C.a&&C.t>=ACC_.cambio.guarda){const T=ACC_.cambio.tiron;muelleGolpe(A.y,T[0]);muelleGolpe(A.x,-T[1]);vestirArma(K,C.a);K.recW=0;}
    if(!C.llega&&C.t>ACC_.cambio.guarda+ACC_.cambio.pasa+ACC_.cambio.saca*0.7){const T=ACC_.cambio.tiron;C.llega=true;muelleGolpe(A.y,T[2]);muelleGolpe(A.x,-T[3]);}
    if(C.t>ACC_.cambio.guarda+ACC_.cambio.pasa+ACC_.cambio.saca||s.trepa!=null&&!C.escala||K.libre||K.bulto)accTermina(K);
  }
  if(K.armaG){const v=!_accVacia(K);if(K.armaG.visible!==v){K.armaG.visible=v;if(K.lleva)accCuelga(K,K.lleva);}}
  // saltar y caer
  const vuela=!s.onGround&&!s.inmovil&&s.trepa==null&&!(s.agT>0);
  if(vuela){if(!A.aire){A.t=0;A.parado=undefined;A.y0=A.yPiso??s.y;A.salto=s.vy>2;if(A.salto)muelleGolpe(A.flota,-ACC_.salto.arma[0]*(hv<1.5?ACC_.salto.impulso.arma:1));}A.t+=dt;A.vy=s.vy;}
  else if(A.aire&&s.onGround){A.k=clamp((-A.vy-ACC_.cae.desde)/ACC_.cae.hasta,0,1);A.tl=A.vy<-3&&!s.sliding&&!(s.flipT>0)?0:9;if(A.tl===0){muelleGolpe(A.flota,-lerp(ACC_.cae.arma[0],ACC_.cae.arma[1],A.k));muelleGolpe(A.x,-lerp(0.05,0.16,A.k));}}
  {const R=s.flipT>0&&s.onGround&&s.flipAxis===0&&s.flipDir>0;if(A.rueda&&!R&&s.onGround&&!s.sliding&&!s.inmovil){A.tl=ACC_.cae.baja;A.k=DES_.voltea.piso.agacha;}A.rueda=R;} // sale de rodar todavía agachado y se levanta corriendo
  A.aire=vuela;if(s.onGround)A.yPiso=s.y;if(!vuela&&K.imp)K.imp.w=K.imp.piso=0;A.tl+=dt;
  const F=ACC_.cae,q=A.tl,baja=F.baja,queda=baja+F.queda*A.k,sube=lerp(F.sube[0],F.sube[1],A.k);
  A.cae=q<9?lerp(F.hondo[0],F.hondo[1],A.k)*suave(q/baja)*(1-suave((q-queda)/sube)):0;
  const meta=vuela?clamp(-s.vy*ACC_.salto.arma[1],-ACC_.salto.arma[2],ACC_.salto.arma[3]):0;A.flota.x-=meta;muelleAnda(A.flota,dt);A.flota.x+=meta;
  {const B=F.brazos,m=vuela?clamp(-s.vy*B.flota,-0.12,0.45):0;if(q===0||q<=dt&&A.brQ!==1){if(q<9)muelleGolpe(A.br,-lerp(B.golpe[0],B.golpe[1],A.k));A.brQ=1;}else A.brQ=0;A.br.x-=m;muelleAnda(A.br,dt);A.br.x+=m;A.brA+=(A.cae-A.brA)*(1-Math.exp(-14*dt));} // los brazos pesan: siguen de largo y vuelven después que las piernas
  // recargar y curarse
  va("rec",K.recargando>0&&!s.sliding&&!vuela?1:0,K.recargando>0?10:6);va("cura",K.ges&&K.ges.mano>0.05&&!vuela?1:0,7);
  if(K.rv)va("lado",K.recargando>0?K.rv.mano*(0.35+0.65*K.rv.baja):0,12);
  for(const n of ["y","x","g"])muelleAnda(A[n],dt);
  // apuntar: el arma pasa un poco de largo al subir, las rodillas la reciben y al bajarla pesa
  const ap=K.apuntaT>0;if(ap!==A.ap){if(A.ap!==undefined&&!vuela&&hv<3){const T=ACC_.apunta[ap?0:1];muelleGolpe(A.y,T[0]);muelleGolpe(A.x,-T[1]);muelleGolpe(A.flota,T[2]);}A.ap=ap;}
  // agacharse y pararse: el tronco parte antes que la cadera y el peso llega después
  const S=!!s.sigilo;if(S!==A.sig){if(A.sig!==undefined&&!vuela){A.sigT=0;muelleGolpe(A.x,-CONFIG.sigilo.cuerpo.dobla[S?0:1]);}A.sig=S;}
  if(A.sigT!==undefined){A.sigT+=dt;if(A.sigT>=CONFIG.sigilo.cuerpo.llega[S?0:1]){A.sigT=undefined;if(!vuela){muelleGolpe(A.y,CONFIG.sigilo.cuerpo.hunde[S?0:1]);if(S)muelleGolpe(A.flota,-CONFIG.sigilo.cuerpo.arma);}}}
}
// tirón de cada paso de la recarga (recGolpe, armas-recarga.js) · k: 0 saca · 1 mete · 2 cierra
function accRecarga(K,k){const A=accDe(K),R=ACC_.recarga;muelleGolpe(A.y,R.hunde[k]);muelleGolpe(A.x,-R.dobla[k]);muelleGolpe(A.g,R.tuerce[k]);}

/* ---- después de la postura, antes de plantar los pies ---- */
function accionPone(s,hv,K){
  const A=K.acc;if(!A||K===CUERPO&&FPC.on||s.inmovil)return;
  const {hips,spine,chest,neck,head}=K,q=1-0.6*suave(clamp((hv-1)/4,0,1)); // andando, menos: los pies mandan
  let y=0,sx=0,cx=0,cy=0,cz=0,hx=0,hy=0;
  const r=A.rec*(1-(K.agaW||0)*0.5);
  if(r>0.004){const R=ACC_.recarga,b=A.lado*r;y+=R.baja*r;sx-=R.inclina*0.5*r;cx-=R.inclina*0.5*r;hx-=R.mira*r;hy+=0.14*r;cz+=R.ladea*b;cy+=R.gira*b;hy-=R.gira*0.5*b;hx-=0.1*b;}
  if(A.cura>0.004&&K.ges){const GES=K.ges,c=A.cura,R=GES.pierna?ACC_.cura.pierna:ACC_.cura.brazo,p=GES.pierna?GES.alza:1;y+=R[0]*c*p;sx-=R[1]*0.4*c*p;cx-=(R[1]*0.6-0.1*(1-p))*c;hx-=R[2]*c;hy+=R[3]*c;cy+=R[4]*c*p;cz+=R[5]*c*p;
    if(!GES.pierna&&GES.id){const Q=ACC_.cura.vuelta,g=GES.gira*6.28319,n=c*GES.lleva,v=Math.sin(g)*n,u=(1-Math.cos(g))*0.5*n;cy+=Q[0]*v;cz-=Q[1]*v;cx-=Q[2]*u;y+=Q[3]*u;}} // cada vuelta de venda la da con los hombros
  if(K.cambio||K.guardo){const C=K.cambio||K.guardo,[w,u]=_accCambio(C),de=ARMAS[C.de]?.ranura,a=ARMAS[C.a]?.ranura,P=ACC_.cambio.cuerpo,m=i=>w*lerp((P[de]||P.secundaria)[i],(P[a]||P.secundaria)[i],u);
    y+=m(0);cx+=m(1);cy+=m(2);cz+=m(3);hx+=m(4);hy+=m(5);const l=(m(6)+0)*q,e=m(7)*q;hips.position.x+=l;hips.rotation.y+=e;chest.rotation.y-=e*0.6;hips.rotation.z-=l*0.9;spine.rotation.z+=l*0.7;}
  if(A.cae>0.004){const d=ACC_.cae.dobla*A.cae*(1-(K.pk?K.pk.corre:0));sx-=0.5*d;cx-=0.5*d;hx+=0.25*d;} // al caer parado el tronco también recibe
  if(Math.abs(A.br.x)+A.brA>0.004&&!(K.golpeK>0)&&!K.cambio&&!K.ges){const B=ACC_.cae.brazos,b=A.br.x*q,c=Math.min(1,A.brA)*q,dos=ARMAS3D.INFO[K.arma]?.tipo==='dos'&&!K.sinArma;if(!dos)for(const [l,R] of [[-1,K.armL],[1,K.armR]]){
    const v=l<0?c:c*0.35;R.sh.rotation.z+=l*(b*B.abre+v*B.libre[1]);R.sh.rotation.x+=b*0.35+v*B.libre[0];R.el.rotation.x=Math.max(0.12,R.el.rotation.x+b*B.codo-v*0.35);}}
  y+=A.y.x;cx+=A.x.x;cy+=A.g.x;
  if(!(Math.abs(y)+Math.abs(cx)+Math.abs(cy)+Math.abs(cz)>1e-4))return;
  hips.position.y-=Math.max(-0.01,y)*q;spine.rotation.x+=sx*q+cx*0.3;chest.rotation.x+=cx*0.7;chest.rotation.y+=cy;spine.rotation.z+=cz*0.5;chest.rotation.z+=cz*0.5;hips.rotation.y+=cy*0.25*q;
  const h=1-0.45*(1-q);neck.rotation.x+=hx*0.35*h;head.rotation.x+=(hx*0.65-(cx+sx)*0.4)*h;head.rotation.y+=hy*h-cy*0.35;head.rotation.z-=cz*0.5;
}

/* ---- en el aire ---- */
// valor de la columna c de una tabla [[momento, ...]] en u, con curva pareja: pasa por cada fila sin detenerse
function _aireEn(T,u,c){
  const n=T.length-1;let i=0;while(i<n-1&&u>T[i+1][0])i++;
  const a=T[i],b=T[i+1],d=b[0]-a[0],k=clamp((u-a[0])/d,0,1),A=T[i-1]||a,B=T[i+2]||b,ma=i?(b[c]-A[c])/(b[0]-A[0])*d:b[c]-a[c],mb=i<n-1?(B[c]-a[c])/(B[0]-a[0])*d:b[c]-a[c],q=k*k,r=q*k;
  return (2*r-3*q+1)*a[c]+(r-2*q+k)*ma+(3*q-2*r)*b[c]+(r-q)*mb;
}
// postura del salto normal y de la caída, según cuánto va del vuelo (sale de la rapidez con que sube o baja): empuja, se recoge, se abre arriba y estira los pies a buscar el suelo
function airePose(s,hv,K,TJ,guia){
  const C=ACC_.salto,R=s.jt===1?C.largo:C.corre,c=suave(clamp((hv-1.5)/3.5,0,1)),u=clamp((C.v-s.vy)/(2*C.v),0,1.5),l=suave((u-1)/0.35),v=n=>lerp(_aireEn(C.parado,u,n),_aireEn(R,u,n),c);
  for(const m of [true,false]){ // la que guía sube la rodilla y es la que recibe; la otra empuja, queda atrás y vuelve
    const n=m?1:4,pat=l*C.patalea*Math.sin(K.animT*8+(m?0:Math.PI)),th=v(n)+pat,kn=v(n+1)+Math.abs(pat),an=v(n+2),z=0.03+0.06*suave((u-0.4)/0.4)+0.05*l;
    if(m===guia){TJ.thLX=th;TJ.knL=kn;TJ.anL=an;TJ.thLZ=-z;}else{TJ.thRX=th;TJ.knR=kn;TJ.anR=an;TJ.thRZ=z;}
  }
  const br=c*(1-suave((u-0.2)/0.4)),tu=(guia?-1:1)*v(12),t=v(10),ab=v(9); // corriendo, los brazos siguen el braceo contrario a las piernas hasta lo más alto
  TJ.shLX=v(7)+(guia?-0.8:1.2)*br;TJ.shRX=v(7)+(guia?1.2:-0.8)*br;TJ.elL=TJ.elR=v(8);TJ.shLZ=-ab;TJ.shRZ=ab;
  TJ.spRX=0.4*t;TJ.chRX=0.6*t;TJ.chRY+=tu;TJ.hdRY-=tu*0.8;TJ.hipsRZ=(TJ.hipsRZ||0)+0.35*tu;TJ.hipsRX=(TJ.hipsRX||0)+0.25*t;
  TJ.hdRX=v(11)-0.45*t;TJ.hair=-0.2+clamp(-s.vy*0.06,0,1.1);
  impulsoPose(K,TJ,1-c);
}
/* despegue parado: la física sube al tiro, el cuerpo se agacha con los pies en el piso, empuja y alcanza a la física. K.imp: {w: cuánto manda, piso: cuánto pisa todavía, baja: m que va detrás} */
function impulsoPose(K,TJ,c){
  const A=K.acc,I=ACC_.salto.impulso,t=A.t,o=K.imp||(K.imp={});c=A.parado??(A.parado=c); // parado o corriendo se decide al despegar: si frenaba en el aire, el cuerpo volvía a bajar al suelo
  const w=A.salto?c*(1-suave((t-I.empuja)/(I.alcanza-I.empuja))):0;o.w=w;if(w<=0)return;
  const e=suave((t-I.junta)/(I.empuja-I.junta)),m=(n,i)=>lerp(TJ[n],lerp(I.hondo[i],I.estira[i],e),w);
  TJ.thLX=m("thLX",0);TJ.thRX=m("thRX",0)-0.12*e*w;TJ.knL=m("knL",1);TJ.knR=m("knR",1);TJ.anL=m("anL",2);TJ.anR=m("anR",2);TJ.spRX=m("spRX",3);TJ.chRX=m("chRX",4);TJ.hdRX=m("hdRX",5);
  o.piso=w*(1-e);
}
// cuánto va el dibujo detrás de la física en el despegue
function impulsoBaja(s,K){
  const A=K.acc,o=K.imp;if(!A||!o||!A.aire||!(o.w>0)||K===CUERPO&&FPC.on)return 0;
  const I=ACC_.salto.impulso,x=clamp((A.t-I.junta)/(I.alcanza-I.junta),0,1);return clamp(s.y-A.y0,0,I.tope)*(1-x*x*(3-2*x))*Math.min(1,o.w*4);
}
