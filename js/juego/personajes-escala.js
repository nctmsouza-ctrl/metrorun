/* Metrorunners · js/juego/personajes-escala.js — trepar por una escala y pararse del suelo, con las manos y los pies apoyados en algo. Solo dibujo.
   Escala: cada mano y cada bota toma un peldaño de verdad y se queda ahí mientras el cuerpo sube; todo sale de la altura (s.y), así sirve igual para
   los compañeros y para bajar. El movimiento está en torre-mover.js y dónde van los peldaños en CONFIG.acciones.escala.
   Pararse: el cuerpo parte de como quedó tendido (sea cual sea la postura), apoya una mano, pone una rodilla y se levanta.
   Script clásico: comparte el ámbito global; va después de personajes-tirado.js (usa tirMiembro y tirAlcanza). */
"use strict";
const _esX=new THREE.Vector3(1,0,0),ESC_=CONFIG.acciones.escala,ALZ_=CONFIG.acciones.alza,_esV=Array.from({length:7},()=>new THREE.Vector3()),_esQ=Array.from({length:6},()=>new THREE.Quaternion()),_esM=new THREE.Matrix4(),_esU=new THREE.Vector3(1,1,1);
// los peldaños que se usan: trepa rápido, así que salta de a varios; de a uno, manos y piernas iban a cinco vueltas por segundo y no se entendía
const _esT=[],escalaTranco=n=>{const P=ESC_.peldanos[n]||ESC_.peldanos[0];return _esT[n]||(_esT[n]={...P,paso:P.paso*ESC_.salta});};
// la escala que tiene más cerca: {g: hacia dónde mira, x, z: su plano, P: peldaños}, y a cuántos metros del cuerpo queda
function escalaDe(s){
  let m=null,d0=2.5;TREPAS.forEach((T,n)=>{const q=T.q,D=trepaDe(q),d=Math.hypot(s.x-q.x,s.z-q.z);if(d<d0){d0=d;const P=escalaTranco(n);m={n:Math.floor((T.techo+P.sobra-P.y0)/P.paso),g:D.g,fx:D.fx,fz:D.fz,x:q.x+D.fx*P.lejos,z:q.z+D.fz*P.lejos,P,techo:T.techo,ult:0};{const f=ESC_.peldanos[n]||ESC_.peldanos[0];m.ult=f.y0+f.paso*Math.floor((T.techo+0.03-f.y0)/f.paso);m.bajo=m.ult-f.paso;} // ult: altura del último peldaño, bajo el techo
    m.D=(D.xT-m.x)*D.fx+(q.zTecho-m.z)*D.fz;}});return m;
}
// toma la escala con la izquierda mientras la derecha guarda el arma en su lugar; antes el arma saltaba a la espalda. Reusa el cambio de arma (personajes-acciones.js)
function escalaGuarda(K){if(K.cambio){if(K.cambio.a===K.arma)K.cambio=null;else accTermina(K);}armaGuarda(K);if(K.cambio){K.cambio.escala=true;K.cambio.v=ESC_.guarda;}}
const escalaGuardando=K=>!!K.cambio&&!!K.cambio.escala&&K.cambio.t<ACC_.cambio.guarda;
/* un miembro. alto: altura media de su peldaño sobre los pies del cuerpo · o: 0 o 1, qué peldaños le tocan (uno por medio).
   Devuelve la altura (mundo) y cuánto está en el aire (0 a 1). Al subir el cuerpo dos peldaños, el miembro se queda en el suyo la mitad del camino */
function escalaPaso(y,alto,o,P,N,a=ESC_.agarra){
  const c=(y+alto-P.y0)/P.paso/2-o/2,k=Math.round(c),e=c-k,t=e>a?(e-a)/(1-2*a):e<-a?(e+1-a)/(1-2*a):0,n=e<-a?k-1:k,u=P.y0+P.paso*(N-(N+o&1)); // t: del peldaño n al que sigue · u: el último que hay
  return {y:Math.min(u,P.y0+P.paso*(2*(n+suave(t))+o)),t,aire:t>0?Math.sin(Math.PI*t):0};
}
// postura del tronco: la llama poseCharacter. Los brazos y las piernas quedan cerca y los termina escalaPone
function escalaPose(s,K,TJ){
  const E=K.esc||(K.esc={w:0,u:0}),M=escalaDe(s),c=M?Math.cos(2*Math.PI*((s.y+ESC_.mano-M.P.y0)/M.P.paso/2)):0; // c: 1, la izquierda toma; -1, la derecha
  const f=s.trF|0,borde=f===3||f===4,sube=borde?ESC_.borde:null;
  Object.assign(TJ,{shLX:2.2+0.4*c,shRX:2.2-0.4*c,elL:0.7,elR:0.7,shLZ:-0.15,shRZ:0.15,thLX:0.75-0.35*c,knL:1.3-0.4*c,thRX:0.75+0.35*c,knR:1.3+0.4*c,
    spRX:-0.06,chRX:-0.05,hdRX:0.28,hair:-0.1});
  if(escalaGuardando(K)){TJ.shRX=ESC_.porta[0];TJ.elR=ESC_.porta[1];} // con el arma en la mano, la derecha no sube al peldaño: la llevaba sobre la cabeza
  if(sube){ // pasa el borde: empuja con los dos brazos, sube una pierna, después la otra, y estira para pisar
    const t=E.t=f===3?Math.min(1,s.trU||E.t+0.03):1-(s.trU||0),n=["thLX","knL","thRX","knR","spRX","chRX","shLX","elL","shRX","elR","hdRX"];
    let i=0;while(i<sube.length-2&&t>sube[i+1][0])i++;const A=sube[i],B=sube[i+1],k=suave(clamp((t-A[0])/(B[0]-A[0]),0,1)),w=suave(Math.min(t/0.12,1));
    n.forEach((q,j)=>{TJ[q]=lerp(TJ[q],lerp(A[j+1],B[j+1],k)*(f===4&&j<4?0.7:1),w);});TJ.hipsRY=TJ.hipsRZ=TJ.chRY=TJ.chRZ=0;
  }else E.t=0;
  TJ.anL=TJ.knL-TJ.thLX;TJ.anR=TJ.knR-TJ.thRX;
}
// en el aire los dedos van a medio abrir y se cierran antes de llegar: tan rápido como trepa, si esperaban el peldaño nunca alcanzaban a agarrarlo
const escalaDedos=A=>A.t>0.05&&A.t<0.4?"rollo":"peldano";
// altura del dibujo: al final de la escala el cuerpo deja de subir, porque las botas no pasan del último peldaño (la física llega 30 cm sobre el techo)
const escalaY=(y,M)=>{const a=M.techo-1.2;return y<=a?y:a+(y-a)-ESC_.cruza.agacha*Math.pow(Math.min(1,(y-a)/(1.2+TREPA_TOPE)),2);};
/* dónde va una mano. Hasta el techo toma peldaños; más arriba la escala no tiene (se pasa entre los largueros) y toma el larguero de su lado.
   k: cuánto es larguero · y: altura · ad, la: m hacia adelante desde el plano de la escala y al lado · d: dedos [adelante, arriba] */
function escalaMano(M,A,o={}){
  const k=o.k=suave(clamp((A.y-M.ult-0.05)/0.15,0,1));o.y=A.y-ESC_.muneca*(1-k);o.ad=lerp(-ESC_.palma-0.09*A.aire,-0.09-0.08*A.aire,k);o.la=lerp(ESC_.ancho[0],M.P.lados-ESC_.palma-0.03*A.aire,k);o.d=[lerp(0.5,0.95,k),lerp(0.87,0.3,k)];return o;
}
const _escM={d:[0,0]},escalaPalma=(v,M,l,k,rx,rz)=>v.set(-l*M.fx*(1-k)-rx*k,0,-l*M.fz*(1-k)-rz*k); // la palma: de frente al peldaño, o hacia afuera contra el larguero
/* pasar el borde: una bota al techo, el cuerpo encima, la otra, y se juntan, con las manos en los largueros. Antes se deslizaba por el aire con los pies juntos.
   t: 0 en la escala, 1 en el techo. Mueve el cuerpo (solo el dibujo) y devuelve dónde va cada tobillo: d (m desde la escala), y (altura) */
const _escF=[{},{}];
function escalaCruza(K,M,t,w,dt){
  const C=ESC_.cruza,P=M.P,p=K.player.position,y0=escalaY(M.techo+TREPA_TOPE,M),en=(a,b)=>suave(clamp((t-a)/(b-a),0,1)),pie=ESC_.suela,F=_escF;
  for(let o=0;o<2;o++)F[o].y0=Math.min(escalaPaso(y0,ESC_.pie,o,P,M.n,ESC_.pisa).y,o?M.bajo:M.ult)+pie;
  const g=F[1].y0<F[0].y0?1:0,A=F[g],B=F[1-g],techo=M.techo+0.02+pie,a=en(C.pisa[0],C.pisa[1]),j=en(C.junta[0],C.junta[1]),b=en(C.sigue[0],C.sigue[1]),pu=-ESC_.punta,m=C.pisa[2]*M.D;
  A.d=lerp(lerp(pu,m,a),M.D,j);A.y=lerp(A.y0,techo,a)+C.alza*Math.sin(Math.PI*a)+0.4*C.alza*Math.sin(Math.PI*j);A.s=a>=1?1-j:0; // parte la de más abajo, y la del último peldaño aguanta
  B.d=lerp(pu,M.D,b);B.y=lerp(B.y0,techo,b)+C.alza*Math.sin(Math.PI*b);B.s=b>=1?1:1-Math.min(1,b*3);
  const d=(p.x-M.x)*M.fx+(p.z-M.z)*M.fz,dv=lerp(-0.23-ESC_.separa,M.D,en(0.08,0.92)),q=(dv-d)*w;p.x+=M.fx*q;p.z+=M.fz*q;p.y=lerp(p.y,lerp(y0,M.techo+0.02,en(0,0.7)),w);
  // el cuerpo baja lo que haga falta para que la pierna que lo sostiene llegue
  K.player.updateMatrixWorld(true);let baja=0;const L=31*V*(K.alto||1)*C.estira;
  for(let o=0;o<2;o++){const h=(o?K.legR:K.legL).th.getWorldPosition(_esV[0]),x=dv-F[o].d,z=Math.sqrt(Math.max(0.05,L*L-x*x));baja=Math.max(baja,(h.y-F[o].y-z)*F[o].s);}
  const E=K.esc,v=C.cede*dt;baja=E.bj=E.bj==null?baja:clamp(baja,E.bj-v,E.bj+v); // la rodilla cede y empuja de a poco: antes el cuerpo saltaba de la zancada a estar derecho
  p.y-=baja*w;K.player.updateMatrixWorld(true);return F;
}
// una pierna hasta que el tobillo quede en W, con la rodilla hacia adelante y afuera; el pie queda plano y mirando al frente
function escalaPierna(K,L,l,W,yaw,w){
  K.hips.updateWorldMatrix(true,false);const qi=K.hips.getWorldQuaternion(_esQ[0]).invert(),C=L.th.getWorldPosition(_esV[0]),e=K.alto||1,a=16*V*e,b=15*V*e,d=_esV[1].copy(W).sub(C),n=Math.min(d.length(),(a+b)*0.995);d.normalize();
  const x=(a*a-b*b+n*n)/(2*n),h=Math.sqrt(Math.max(0,a*a-x*x)),p=_esV[2].set(-Math.sin(yaw)+l*0.3*Math.cos(yaw),0.35,-Math.cos(yaw)-l*0.3*Math.sin(yaw));p.addScaledVector(d,-p.dot(d)).normalize();
  const u=_esV[3].copy(d).multiplyScalar(x).addScaledVector(p,h),v=_esV[4].copy(d).multiplyScalar(n).sub(u);u.applyQuaternion(qi);v.applyQuaternion(qi);
  tirMiembro(L.th,L.kn,u.x,u.y,u.z,v.x,v.y,v.z,-1,w);
  L.kn.updateWorldMatrix(true,false);L.an.quaternion.slerp(L.kn.getWorldQuaternion(_esQ[1]).invert().multiply(_esQ[2].setFromAxisAngle(TIR_Y,yaw)),w);L.to.quaternion.slerp(RAG_NADA,w);
}
// con el cuerpo ya puesto: lo aleja lo que miden sus piernas y lleva cada mano y cada bota a su peldaño
function escalaPone(s,K,dt){
  const E=K.esc;if(!E)return;const M=s.trepa!=null?escalaDe(s):null,mio=K===CUERPO&&FPC.on;
  const cerca=M?Math.abs((s.x-M.x)*M.fx+(s.z-M.z)*M.fz):9,f=s.trF|0,borde=M&&(f===3||f===4&&E.t<ESC_.cruza.gira),pies=M&&(cerca<0.5&&(f===2||f===1)||borde),ok=M&&(cerca<0.8&&(f===2||f===1)||borde&&E.t<ESC_.cruza[f===4?"toma":"suelta"][1]); // las manos toman antes y sueltan después que los pies
  if(escalaGuardando(K)){E.d=0;const b=E.br||(E.br={p:new THREE.Vector3(),q:new THREE.Quaternion()}),R=K.armR.wr;R.updateWorldMatrix(true,false);K.chest.worldToLocal(R.getWorldPosition(b.p));R.getWorldQuaternion(b.q).premultiply(K.chest.getWorldQuaternion(_esQ[4]).invert());} // dónde va la mano que guarda el arma, en el marco del pecho
  else{E.d=Math.min(1,(E.d??1)+dt/(ESC_.llega*(s.trF===4?0.5:1)));if(E.br&&E.d>=1)E.br=null;} // la derecha toma el peldaño después, desde donde quedó
  E.w=clamp(E.w+(ok?dt:-dt)/ESC_.toma,0,1);E.wp=clamp((E.wp||0)+(pies?dt:-dt)/ESC_.toma,0,1);
  if(s.trepa==null){K.esc=null;for(const B of [K.armL,K.armR])if(B.sh0)B.sh.position.copy(B.sh0);return;}
  const w=suave(E.w),tc=borde?E.t:0;if(!(w||E.wp)||!M||mio)return;
  // quieto a medio paso no se queda con la mano en el aire: termina de tomar
  const quieto=Math.abs(s.y-(E.y??s.y))<0.002;E.y=s.y;E.q=clamp((E.q||0)+(quieto?dt:-dt)/0.2,0,1);
  // el tronco sigue a las manos en el mismo cuadro (por la postura llegaba tarde y se borraba): la cadera va a la bota que empuja, el hombro sube con la mano que busca y el cuerpo se pega al tirar
  {const G=ESC_.vive,a=Math.PI*(s.y+ESC_.mano-M.P.y0)/M.P.paso,c=Math.cos(a),m=suave(E.wp)*(1-suave(E.t||0)),q=1-0.6*suave(E.q||0),v=m*q,z=Math.cos(a-0.8),n=1-c*c;
    K.hips.position.x+=G.corre*z*v;K.hips.rotation.y+=G.cadera*c*v;K.hips.rotation.z+=G.ladea*0.6*c*v;K.spine.rotation.x-=G.tira*0.5*n*v;K.chest.rotation.x-=G.tira*0.5*n*v;K.chest.rotation.y-=G.pecho*c*v;K.chest.rotation.z-=G.ladea*c*v;K.head.rotation.x+=G.tira*0.6*n*v;K.head.rotation.y+=(G.pecho-G.cadera)*0.7*c*v;K.head.rotation.z+=G.ladea*0.4*c*v;
    for(const [l,B] of [[-1,K.armL],[1,K.armR]])if(B.sh0){B.sh.position.copy(B.sh0);B.sh.position.y+=G.hombro*(0.5+0.5*l*Math.sin(a))*m;}} // la clavícula sube cuando la mano llega arriba
  const P=M.P,p=K.player.position,wc=borde?suave(clamp((1-tc)/0.1,0,1))*(f===4?suave(clamp((ESC_.cruza.gira-tc)/0.26,0,1)):1):0,k=ESC_.separa*suave(E.wp)*(borde?0:1);p.x-=M.fx*k;p.z-=M.fz*k;K.player.updateMatrixWorld(true);
  const sy=escalaY(borde?M.techo+TREPA_TOPE:s.y,M);if(!borde){p.y+=(sy-s.y)*suave(E.wp);K.player.updateMatrixWorld(true);}
  if(!borde)E.bj=null;const cru=borde?escalaCruza(K,M,tc,wc,dt):null;
  const rx=Math.cos(M.g),rz=-Math.sin(M.g),q=suave(E.q);
  for(const l of [-1,1]){
    const o=l<0?0:1,L=l<0?K.legL:K.legR,F=escalaPaso(sy,ESC_.pie,o,P,M.n,ESC_.pisa),A=escalaPaso(sy,ESC_.mano,o,P,M.n+2),fin=(X)=>{if(X.t>0&&q>0){const r=P.y0+P.paso*(2*Math.round((X.y-P.y0)/P.paso/2-o/2)+o);X.y=lerp(X.y,r,q);X.aire*=1-q;}};fin(F);fin(A);F.y=Math.min(F.y,o?M.bajo:M.ult);
    if(cru)escalaPierna(K,L,l,_esV[5].set(M.x+M.fx*cru[o].d+rx*l*ESC_.ancho[1],cru[o].y,M.z+M.fz*cru[o].d+rz*l*ESC_.ancho[1]),M.g,wc);
    else{const by=Math.max(F.y+ESC_.suela,p.y+0.09),bd=-ESC_.punta-0.13*F.aire;escalaPierna(K,L,l,_esV[5].set(M.x+M.fx*bd+rx*l*ESC_.ancho[1],by+0.05*F.aire,M.z+M.fz*bd+rz*l*ESC_.ancho[1]),M.g,suave(E.wp));}
    if(borde)A.y=lerp(A.y,M.techo+lerp(ESC_.cruza.asa[0],ESC_.cruza.asa[1],suave(clamp((tc-0.15)/0.5,0,1))),suave(clamp(tc/ESC_.cruza.pasa,0,1)));const H=escalaMano(M,A,_escM);
    if(H.k>0){ // el fierro se toma a la altura que el brazo alcanza: antes la mano quedaba a 28 cm de él, en el aire
      const S=(l<0?K.armL:K.armR).sh.getWorldPosition(_esV[1]),e=20.6*V*(K.alto||1)*0.88,x=S.x-(M.x+M.fx*H.ad+rx*l*H.la),z=S.z-(M.z+M.fz*H.ad+rz*l*H.la),dy=Math.sqrt(Math.max(0,e*e-x*x-z*z));H.y=lerp(H.y,Math.min(clamp(H.y,S.y-dy,S.y+dy),M.techo+P.sobra-0.1),H.k);}
    const fd=_esV[1].set(M.fx*H.d[0],H.d[1],M.fz*H.d[0]),qm=ragMarco(_esQ[3],_esV[2].copy(fd).negate(),escalaPalma(_esV[3],M,l,H.k,rx,rz)); // dedos arriba, palma al peldaño
    const mu=_esV[6].set(M.x+M.fx*H.ad+rx*l*H.la,H.y,M.z+M.fz*H.ad+rz*l*H.la),kc=H.k*(borde?suave(clamp(tc/0.3,0,1)):0),codo=[lerp(0.75,0.55,H.k),lerp(-0.6-0.5*H.k,-0.3,kc),lerp(0.25,0.9,kc)]; // en el larguero el codo va hacia atrás, empujando
    if(l>0&&E.br){if(E.d<=0)continue;const e=suave(E.d),C=ESC_.rodea,S=_acPolo.principal; // de la espalda al peldaño, la mano rodea el costado
      K.chest.worldToLocal(mu);_esV[4].copy(E.br.p).multiplyScalar((1-e)*(1-e)).addScaledVector(_esV[3].set(...C),2*e*(1-e)).addScaledVector(mu,e*e);K.chest.localToWorld(mu.copy(_esV[4]));
      qm.slerp(_esQ[4].copy(E.br.q).premultiply(K.chest.getWorldQuaternion(_esQ[0])),1-e);codo.forEach((v,i)=>codo[i]=lerp(S.getComponent(i),v,e));}
    const S2=ESC_.cruza[f===4?"toma":"suelta"];tirAlcanza(K,l,mu,qm,codo,borde?w*(1-suave(clamp((tc-S2[0])/(S2[1]-S2[0]),0,1))):w,null,1-0.7*H.k);
    MANOS.pide(K,l,l>0&&E.d<0.6?"abierta":borde?"peldano":escalaDedos(A),w);
  }
}

/* primera persona: las manos de la vista toman los mismos peldaños que ven los demás. Todo se calcula en el mundo y se pasa al marco de la cámara: si uno mira
   para otro lado, las manos se quedan en la escala. El hombro cuelga bajo el ojo y se corre hacia la mano cuando no alcanza */
const _efV=Array.from({length:4},()=>new THREE.Vector3()),_efQ=[new THREE.Quaternion(),new THREE.Quaternion()];
// lo que se corre el ojo (m, por eje) para que las manos trabajen a la vista: en la escala se aleja, para que los peldaños no queden pegados a la cara; levantando a otro baja y se inclina sobre su pecho
function manosOjo(o){
  o.x=o.y=o.z=0;const K=CUERPO,E=K.esc,M=E&&st.trepa!=null&&E.w>0?escalaDe(st):null;
  if(M){const k=ESC_.fp.ojo*suave(E.w);o.x=-M.fx*k;o.z=-M.fz*k;}
  else if(K.reW>0&&K.reaU){const G=CONFIG.primera.reanima,C=reaPecho(_efV[3]),p=K.player.position,dx=p.x-C.x,dz=p.z-C.z,d=Math.hypot(dx,dz)||1,w=K.reW;
    o.x=(C.x+dx/d*G.ojo[0]-IP.x)*w;o.z=(C.z+dz/d*G.ojo[0]-IP.z)*w;o.y=(G.ojo[1]-1.48)*w;}
  const G=K.reG;if(!M&&G&&G.on){const k=1-(K.reW||0);o.x+=G.x*k;o.z+=G.z*k;} // el cuerpo camina hasta el caído (reaVa) y el ojo va con él: si no, se veía la propia nuca
  return o;
}
const reaPecho=v=>{const {p,face}=CUERPO.reaU;return v.set(p.x-Math.sin(face)*1.1,CUERPO.caeY+TIR_.pecho,p.z-Math.cos(face)*1.1);};
function escalaFP(ver){
  const K=fpBrazos.K,E=CUERPO.esc,M=ver&&K&&E&&E.w>0?escalaDe(st):null;if(!M)return;
  const P=M.P,G=ESC_.fp,w=suave(E.w),C=camera.position,rx=Math.cos(M.g),rz=-Math.sin(M.g);
  K.player.visible=true;
  for(const l of [-1,1]){
    const o=l<0?0:1,A=escalaPaso(st.y,ESC_.mano,o,P,M.n),q=suave(E.q||0);
    if(A.t>0&&q>0){A.y=lerp(A.y,P.y0+P.paso*(2*Math.round((A.y-P.y0)/P.paso/2-o/2)+o),q);A.aire*=1-q;} // quieto, termina de tomar
    const mundo=(v,ad,la,y)=>v.set(M.fx*ad+rx*l*la,y,M.fz*ad+rz*l*la),H=escalaMano(M,A,_escM);
    const W=mundo(_efV[0],H.ad,H.la,H.y-(1-w)*G.sube);W.x+=M.x-C.x;W.z+=M.z-C.z;W.y-=C.y;
    _manoFP(K,l,W,mundo(_efV[1],-G.hombro[2],G.hombro[0],G.hombro[1]),w,mundo(_efV[2],-H.d[0],0,-H.d[1]),escalaPalma(_efV[3],M,l,H.k,rx,rz),M.g);
    MANOS.pide(K,l,escalaDedos(A),1);
  }
}

// una mano de la vista. l: 1 derecha, -1 izquierda · W, S: muñeca y hombro respecto del ojo, en los ejes del mundo · w: cuánto llegó · arriba: contra los dedos · der: contra la palma por lado · g: hacia dónde mira el cuerpo · cy: cuánto cuelga el codo (en el suelo va al lado)
function _manoFP(K,l,W,S,w,arriba,der,g,cy=-0.75){
  const p=AGARRE.FP.pecho,B=l<0?K.armL:K.armR,qi=_efQ[0].copy(camera.quaternion).invert(),h=ragMarco(_efQ[1],arriba,der).premultiply(qi),d=_efV[2].copy(W).sub(S),n=d.length(),tope=2*11*V*0.95;
  if(n>tope){const u=Math.pow(w,8);S.addScaledVector(d,(1-tope/n)*u);W.addScaledVector(d,(tope/n-1)*(1-u));} // al llegar, la mano se estira; adelantar el hombro dejaría a la vista el brazo cortado
  for(const v of [W,S]){v.applyQuaternion(qi);v.x-=p[0];v.y-=p[1];v.z-=p[2];}
  const c=Math.cos(g),s=Math.sin(g),codo=_efV[2].set(0.2*s+0.6*l*c,cy,0.2*c-0.6*l*s).normalize().applyQuaternion(qi);
  B.sh.position.copy(S);_brazoIK(null,S,W,h,codo,undefined,1,null,true);_brazoPone(B,1,0);
}
/* primera persona, abatido: el arma se suelta y las dos manos se apoyan en el suelo; al arrastrarse avanzan por turnos con la misma brazada que ven los demás (K.caeF) */
function caidoFP(ver,hv){
  const K=fpBrazos.K,E=CUERPO;if(!ver||!K||!(E.caeW>0))return;
  const G=CONFIG.primera.abatido,w=E.caeW,g=cam.yaw,fx=-Math.sin(g),fz=-Math.cos(g),rx=Math.cos(g),rz=-Math.sin(g),mov=clamp(hv/0.4,0,1),t=performance.now()/1000;
  K.player.visible=true;
  for(const l of [-1,1]){
    const a=E.caeF+(l>0?Math.PI:0),aire=mov*Math.max(0,Math.cos(a)),ad=G.lejos+(l>0?G.dispar:0)*(1-mov)+G.brazada*Math.sin(a)*mov,la=l*(G.ancho+0.03*aire),y=IP.y+G.palma+G.alza*aire+0.004*Math.sin(t*23+l)*(1-mov)-(1-w)*0.3-camera.position.y;
    const W=_efV[0].set(fx*ad+rx*la,y,fz*ad+rz*la),S=_efV[1].set(-fx*G.hombro[2]+rx*l*G.hombro[0],G.hombro[1],-fz*G.hombro[2]+rz*l*G.hombro[0]);
    _manoFP(K,l,W,S,w,_efV[2].set(-fx+rx*l*G.dedos,0.12,-fz+rz*l*G.dedos),_efV[3].set(0,l,0),g,G.codo);
    MANOS.pide(K,l,"abierta",1);
  }
}

/* primera persona, levantando a otro: las dos manos en el pecho, una sobre la otra, con el mismo ritmo que ve el resto (tirRitmo).
   Mientras camina hasta él y se arrodilla la vista se vuelve hacia el pecho; después mira donde quiera, y si se da vuelta las manos salen de la vista */
function reanimaFP(ver,dt){
  const K=fpBrazos.K,E=CUERPO;if(!ver||!K)return;if(E.rea)E.reaU={p:E.rea.p,face:E.rea.face};if(!E.reaU)return;
  const G=CONFIG.primera.reanima,O=camera.position,C=reaPecho(_efV[3]),g=Math.atan2(O.x-C.x,O.z-C.z),d=giroCorto(g-cam.yaw);
  if(E.rea&&E.reU<1){const k=1-Math.exp(-G.vuelve*dt);cam.yaw+=d*k;cam.pitch+=(G.baja-cam.pitch)*k;}
  const w=E.reW*(1-suave(clamp((Math.abs(d)-0.35)/0.35,0,1)));if(w<0.02)return;
  const fx=-Math.sin(g),fz=-Math.cos(g),rx=Math.cos(g),rz=-Math.sin(g),e=ACC_.reanima.hunde[0]*tirRitmo()*(E.reP??1),x=C.x-O.x,y=C.y-O.y-e*G.hunde-(1-w)*0.3,z=C.z-O.z;
  K.player.visible=true;
  for(const l of [-1,1]){
    const c=tirCuello(g,E.reaU.face,l)*(E.reP??1),W=_efV[0].set(x-fx*(l>0?0.105:0.07)+rx*l*0.02-Math.sin(E.reaU.face)*c,y+0.045+G.sobre+(l>0?0.03:0)-c*G.cuello,z-fz*(l>0?0.105:0.07)+rz*l*0.02-Math.cos(E.reaU.face)*c),S=_efV[1].set(rx*l*G.hombro[0]-fx*G.hombro[2],G.hombro[1],rz*l*G.hombro[0]-fz*G.hombro[2]);
    _manoFP(K,l,W,S,w,_efV[2].set(-fx+rx*l*G.cruza,0.12,-fz+rz*l*G.cruza),_efV[3].set(0,l,0),g,G.codo);
    MANOS.pide(K,l,l>0?"entre":"palma",1);
  }
}

/* ---- pararse del suelo ---- */
const _alC=["thLX","knL","anL","toL","thRX","knR","anR","tr","chRY","shLX","elL","shLZ","shRX","elR","hdRX"];
// guarda cómo está el cuerpo ahora, en el mundo: de ahí parte la postura que venga. S.p va respecto de donde está el jugador
function cuerpoFoto(K,q,sube=0){ // sube: m que el cuerpo tendido iba sobre su lugar (personajes-caido.js)
  K.hips.updateWorldMatrix(true,false);const S={q:q||ragFoto(K),p:new THREE.Vector3(),h:new THREE.Quaternion()};K.hips.matrixWorld.decompose(S.p,S.h,_esV[0]);S.p.sub(K.player.position);S.p.y+=sube;return S;
}
// lleva el cuerpo de la foto S a la postura que ya tiene. m: 0, como en la foto; 1, la de ahora · mi: lo mismo para los miembros, si van más rápido que la cadera
function cuerpoDesde(K,S,m,mi=m){
  const L=ragGrupos(K);for(let i=1;i<L.length;i++){const t=_esQ[0].copy(L[i].quaternion);L[i].quaternion.copy(S.q[i]).slerp(t,mi);}
  const H=K.hips;H.updateWorldMatrix(true,false);H.matrixWorld.decompose(_esV[0],_esQ[1],_esV[1]);
  _esV[2].copy(S.p).add(K.player.position).lerp(_esV[0],m);_esQ[2].copy(S.h).slerp(_esQ[1],m);
  const I=_esM.copy(H.parent.matrixWorld).invert();H.position.copy(_esV[2].applyMatrix4(I));H.quaternion.copy(H.parent.getWorldQuaternion(_esQ[3]).invert().multiply(_esQ[2]));
}
// 0 a 1: cuánto lleva parándose. Partió tendido; mientras dura, K.caeW baja de 1 a 0
function alzaAnda(s,hv,dt,K){
  const A=K.para;if(A||K.esc)ragLimpia(K);if(!A)return;
  if(s.inmovil||K.boca||s.flipT>0||s.sliding||!s.onGround&&(K.tumba?s.vy<-3&&A.u>0.3:A.u>0.3||s.vy>2)){K.para=null;if(s.flipT>0)K.ruM={no:true};if(!s.inmovil&&!K.boca){K.caeU=K.caeW=K.vira=0;K.player.rotation.y=s.face;}return;} // el giro se quita en este mismo cuadro: en el siguiente, el cuerpo daba un tirón de hasta 50° · se paró de un salto o rodando: la inercia lo lleva (personajes-inercia.js). Antes seguía tendido y las piernas se enterraban
  A.u+=dt/ALZ_.dura*Math.min(ALZ_.prisa.tope,(A.v||1)*(1+clamp(hv/4,0,1)+(s.aimT>0?1:0)))/(A.ayu?LEV_.lento:1)*(K.tumba?1:A.atras?lerp(ALZ_.parteEspalda[0],1,suave((A.u-ALZ_.parteEspalda[1])/(ALZ_.parteEspalda[2]-ALZ_.parteEspalda[1]))):lerp(ALZ_.parte[0],1,suave(A.u/ALZ_.parte[1]))); // si ya corre o apunta, se para más rápido
  A.prisa=lerp(A.prisa??0,A.ayu?0:Math.max(s.aimT>0?1:0,suave((hv-1.5)/3)),1-Math.exp(-14*dt));A.va=A.ayu?0:suave((hv-1.5)/3); // prisa: apunta o corre · va: cuánto corre
  if(A.u>=1){K.para=null;K.caeU=K.caeW=0;return;}
  K.caeU=1-A.u;K.caeW=1-suave(A.u);
}
// se para apuntando: deja los pies donde los tiene, uno adelante, y de ahí pasa a la guardia. Antes los juntaba como poste y recién después abría la postura
const alzaFirme=(s,K)=>!!K.para&&!K.para.ayu&&s.aimT>0&&!(K.para.va>0.3)&&K.para.u>ALZ_.prisa.firme;
function alzaPose(s,hv,K){
  const P=ALZ_.prisa,T=K.para.ayu?ALZ_.ayuda.pose:ALZ_.pose,u=K.para.u,TJ=K.TJ;let i=0;while(i<T.length-2&&u>T[i+1][0])i++;const A=T[i],B=T[i+1],k=suave((u-A[0])/(B[0]-A[0])),w=(1-suave((u-0.76)/0.24))*(1-0.7*suave((hv-1.5)/3)*(K.para.ayu?1:suave((u-P.pasa[0])/(P.pasa[1]-P.pasa[0])))); // corriendo también junta los pies y se sienta antes de salir: si no, se levantaba arqueado como puente
  K.paso.on=false;if(K.sigPaso)K.sigPaso.on=false;
  _alC.forEach((n,j)=>{let v=lerp(A[j+1],B[j+1],k);if(n==="tr"){v*=1-P.tronco*(K.para.va||0);TJ.hipsRX=lerp(TJ.hipsRX,0.3*v,w);TJ.spRX=lerp(TJ.spRX,0.35*v,w);TJ.chRX=lerp(TJ.chRX,0.35*v,w);}else TJ[n]=lerp(TJ[n],v,w);});
}
// con el cuerpo puesto: parte de la foto y lo más bajo queda tocando el suelo
// aunque la cadera siga echada atrás, las piernas ya se paran según el suelo: si no, el pie de adelante quedaba en el aire
function alzaPiernas(K,w){
  if(w<=0)return;_esQ[1].setFromAxisAngle(TIR_Y,K.player.rotation.y).multiply(_esQ[2].setFromAxisAngle(_esX,K.TJ.hipsRX||0));const D=K.hips.getWorldQuaternion(_esQ[2]).invert().multiply(_esQ[1]);
  for(const L of [K.legL,K.legR]){const q=_esQ[3].copy(D).multiply(L.th.quaternion);L.th.quaternion.slerp(q,w);}K.hips.updateMatrixWorld(true);
}
// al mezclar con la foto, una pierna puede cambiar de lado en un cuadro y se llevaba la cadera de un tirón: ninguna gira más rápido que esto
function alzaFrena(K,A,dt){
  const Q=A.pi||(A.pi=[K.legL.th,K.legL.kn,K.legR.th,K.legR.kn].map(b=>({b,q:b.quaternion.clone()})));
  for(const o of Q){o.b.quaternion.copy(o.q.rotateTowards(o.b.quaternion,ALZ_.pierna*dt));}K.hips.updateMatrixWorld(true);
}
// el arma larga que lleva en la derecha no apunta al suelo mientras se para: la muñeca la sube hasta que la punta lo libra
function alzaArma(K,w){
  const g=K.gunM,A=K.armR;if(!g||!g.visible||!K.arma||ARMAS[K.arma]?.ranura!=="principal")return;K.armR.sh.updateWorldMatrix(true,true);
  const L=fierroLargo(K.arma)*(K.alto||1),p=g.getWorldPosition(_esV[0]),P=A.wr.parent.getWorldQuaternion(_esQ[1]),d=_esV[1].set(0,0,-1).applyQuaternion(g.getWorldQuaternion(_esQ[2])),yaw=K.player.rotation.y,y=clamp(Math.max(d.y,(K.player.position.y+ALZ_.punta-p.y)/L),-ALZ_.cae,0.3),f=ALZ_.frente*Math.hypot(d.x,d.z);
  const n=_esV[2].set(d.x-Math.sin(yaw)*f,0,d.z-Math.cos(yaw)*f);if(n.lengthSq()<0.02)n.set(-Math.sin(yaw),0,-Math.cos(yaw));n.normalize().multiplyScalar(Math.sqrt(1-y*y)).setY(y); // ni vertical ni atravesado sobre el brazo que se apoya: hacia adelante
  _esQ[2].setFromUnitVectors(d,n);const a=2*Math.acos(Math.min(1,_esQ[2].w));_esQ[3].identity().slerp(_esQ[2],w*Math.min(1,ALZ_.quiebra/Math.max(a,1e-3)));
  A.wr.quaternion.premultiply(P).premultiply(_esQ[3]).premultiply(P.invert());A.wr.updateMatrixWorld(true);
}
// ya sin apoyarse, la izquierda va al guardamano del arma larga: si no, colgaba hasta quedar de pie
function alzaToma(K,k){
  const g=K.gunM,A=K.arma&&ARMAS3D.agarre(K.arma);if(k<=0||!A||!A.c||!g||!g.visible||!K.agI||ARMAS[K.arma]?.ranura!=="principal")return;
  const T=AGARRE.TOMAS[A.tomas||"guardamano"],i=Math.min(K.tomaI||0,T.length-1);MANOS.calzaI(K,i);K.player.updateMatrixWorld(true);
  const q=g.getWorldQuaternion(_esQ[4]).multiply(T[i]),h=_esV[5].copy(K.agI).multiplyScalar(K.alto||1).applyQuaternion(q),S=K.armL.sh.getWorldPosition(_esV[4]),W=_esV[6];let d=9;
  for(let z=0;z<=ALZ_.corre&&d>0.45;z+=0.02)d=W.set(A.c[0],A.c[1],A.c[2]+z).applyMatrix4(g.matrixWorld).sub(h).distanceTo(S); // si el guardamano queda lejos, la toma más atrás
  tirAlcanza(K,-1,W,q,[0.8,-0.6,0.2],k*(1-suave((d-0.47)/0.1)));
}
/* el arma larga que quedó en el suelo no vuela a la espalda: sigue ahí hasta que la derecha llega a la empuñadura, y de ahí sube con la mano y se para con ella.
   A.rec: {p, q: dónde quedó en el mundo · P, G: dónde se dibuja · k: cuánto va ya con la mano}. La dibuja recogePone, al final del cuadro */
const _reM=new THREE.Matrix4(),_reN=new THREE.Matrix4(),_reP=new THREE.Vector3(),_reQ=new THREE.Quaternion(),_reE=new THREE.Vector3();
function alzaRecoge(s,K,A,dt){
  const u=A.u,R=A.ayu?LEV_.fusil:ALZ_.recoge,q=K.colgadas?.principal,g=K.gunM;
  if(A.rec===undefined){A.rec=null;if(q&&q.g.visible&&q.id===K.arma&&K.fuPiso>0.5&&g&&!K.tumba&&!K.bulto&&!K.libre){q.g.updateWorldMatrix(true,false);A.rec={p:q.g.getWorldPosition(new THREE.Vector3()),q:q.g.getWorldQuaternion(new THREE.Quaternion()),P:new THREE.Vector3(),G:new THREE.Quaternion(),k:0,id:q.id};}}
  const r=A.rec;if(!r)return;
  if(!A.ayu){const p=K.player.position,D=r.de||(r.de=p.clone());for(const o of [r.p,r.ult?.p])if(o){o.x+=p.x-D.x;o.z+=p.z-D.z;}D.copy(p);} // si sale corriendo, la correa lo arrastra con él: antes quedaba metros atrás, con la correa estirada como cable
  if(r.k>=1||K.arma!==r.id||K.cambio){if(r.k<1)A.rec=null;else if(A.ayu&&K.arma===r.id&&!K.cambio){K.player.updateMatrixWorld(true);levFusil(K,A);}return;}
  if(u>=R.toma)A.mano=true; // desde aquí poseArma ya la lleva en la mano (personajes-anim.js)
  const k=r.k=suave((u-R.toma)/R.sube),w=suave((u-R.parte)/(R.toma-R.parte)),W=K.armR.wr;K.player.updateMatrixWorld(true);
  if(A.ayu)levFusil(K,A);_reN.copy(W.matrixWorld).invert().multiply(g.matrixWorld); // el arma vista desde la muñeca
  g.matrixWorld.decompose(r.P,r.G,_reE);if(k<1){r.P.lerp(r.p,1-k);r.G.slerp(r.q,1-k);if(A.ayu)levPunta(K,r);}
  _reM.compose(r.P,r.G,_reE).multiply(_reN.invert()).decompose(_reP,_reQ,_reE);
  const c=r.codo||(r.codo={e:new THREE.Vector3(),va:new THREE.Vector3(),max:0});c.e.copy(c.va);c.max=ACC_.cambio.codo*dt; // el codo no cambia de lado en un cuadro
  tirAlcanza(K,1,_reP,_reQ,[0.7,-0.5,0.5],w,null,0.7,c);MANOS.pide(K,1,k>0||w>0.8?"rollo":"abierta",w*(1-k));
  K.player.updateMatrixWorld(true);
  if(k>0){g.matrixWorld.decompose(_reP,_reQ,_reE);const P=_esV[0].copy(r.P).lerp(_reP,suave(k*2)),G=_esQ[4].copy(r.G).slerp(_reQ,suave(k*2)),L=r.ult||(r.ult={p:r.p.clone(),q:r.q.clone()}),d=P.distanceTo(L.p),t=R.rapidez*dt; // nunca salta, aunque el brazo cambie de golpe
    if(d>t)P.lerpVectors(L.p,_esV[1].copy(P),t/d);G.copy(_esQ[5].copy(L.q).rotateTowards(G,R.giro*dt));L.p.copy(P);L.q.copy(G);r.P.copy(P);r.G.copy(G);if(A.ayu){levPunta(K,r);L.q.copy(r.G);}
    if(P.distanceTo(_reP)>0.03||G.angleTo(_reQ)>0.15)r.k=Math.min(k,0.999);} // recién cuando la alcanza queda en la mano
}
// el arma que está recogiendo se dibuja donde dijo alzaRecoge; cuando ya va con la mano, queda la de la mano
function recogePone(K){
  const r=K.para?.rec,q=K.colgadas?.principal;if(!r||!q)return false;if(r.k>=1){if(K.armaG)K.armaG.visible=true;q.g.visible=false;return false;}
  if(K.armaG)K.armaG.visible=false;q.g.visible=true;const o=q.g.parent;o.updateWorldMatrix(true,false);q.g.position.copy(o.worldToLocal(_reP.copy(r.P)));q.g.quaternion.copy(o.getWorldQuaternion(_reQ).invert().multiply(r.G));
  const u=accLugar(K,q.id),H=K.fusilH;if(H&&u){H.quaternion.copy(q.g.quaternion).multiply(_reQ.copy(u.q).invert());H.position.copy(q.g.position).sub(_reP.copy(u.p).applyQuaternion(H.quaternion));}
  return true;
}
// lo que haya quedado bajo el suelo después de frenar los giros, sale
function alzaSaca(K,sale){K.player.updateMatrixWorld(true);const f=(K.player.position.y-cuerpoBajo(K))/(K.alto||1);if(f>0.02)K.hips.position.y+=(f-0.02)*sale;}
// carga el peso en la mano: la cintura se ladea hasta que el hombro izquierdo le alcanza
function alzaCarga(K,W,m){
  const S=K.spine.getWorldPosition(_esV[0]),a=K.armL.sh.getWorldPosition(_esV[4]),falta=a.distanceTo(W)-ALZ_.espalda.brazo;if(falta<=0)return;
  const r=a.sub(S),b=_esV[1].copy(W).sub(S),l=r.length(),g=Math.min(r.angleTo(b)*0.8,falta/l*1.15,ALZ_.espalda.ladea)*m,e=r.cross(b).normalize(),P=K.spine.parent.getWorldQuaternion(_esQ[1]);
  e.applyQuaternion(_esQ[2].copy(P).invert());K.spine.quaternion.premultiply(_esQ[3].setFromAxisAngle(e,g));K.spine.updateMatrixWorld(true);
}
// la izquierda empuja sobre la rodilla de adelante mientras esa pierna lo levanta
function alzaRodilla(K,u,suelo=0){ // suelo: cuánto se apoya todavía en el suelo. Apurado y de espaldas va directo del suelo a la rodilla; si no, el brazo pasaba volando sobre la cabeza
  const R=ALZ_.rodilla,f=ALZ_.prisa.suelta*(K.para?.va||0),I=K.para?.atras&&!K.tumba?R.espalda:R.va,pr=K.para?.atras&&!K.tumba?(K.para.prisa||0)*(1-suelo)*suave((u-0.12)/0.08):0,k=Math.max(pr,suave((u-I[0])/(I[1]-I[0])))*(1-suave((u-R.va[2]-f)/(R.va[3]-R.va[2])));if(k<=0)return;
  const L=K.legR,a=L.th.getWorldPosition(_esV[0]),b=L.kn.getWorldPosition(_esV[1]),yaw=K.player.rotation.y,m=_esV[3].copy(b).sub(a).normalize(),n=_esV[2].set(-Math.sin(yaw),0.6,-Math.cos(yaw));n.addScaledVector(m,-n.dot(m)).normalize(); // m: a lo largo del muslo · n: hacia afuera de él
  const W=_esV[6].copy(b).addScaledVector(m,-R.sube*(K.alto||1)).addScaledVector(n,R.alto*(K.alto||1));
  tirAlcanza(K,-1,W,tirPlana(_esQ[4],m,-1),[0.9,0.1,-0.2],k);MANOS.pide(K,-1,"palma",k);
}
// la pierna de atrás queda clavada hasta que la de adelante carga el peso, y recién ahí se levanta y da el paso; antes el pie se arrastraba hasta quedar junto
function alzaPaso(K,A,u){
  const R=ALZ_.paso,k=suave((u-R.va[0])/0.06),L=K.legL;if(k<=0)return;
  K.player.updateMatrixWorld(true);const W=L.an.getWorldPosition(_esV[6]),q=L.an.getWorldQuaternion(_esQ[5]),yaw=K.player.rotation.y;
  if(!A.pi0){A.pi0=W.clone();A.piQ=q.clone();}
  const b=suave((u-R.va[1])/(R.va[2]-R.va[1])),y=W.y;W.lerp(A.pi0,1-b);W.y=lerp(A.pi0.y,y,b)+R.alza*Math.sin(Math.PI*b);
  escalaPierna(K,L,-1,W,yaw,k*(1-suave((u-R.va[2])/(1-R.va[2]))));
  L.kn.updateWorldMatrix(true,false);const g=_esQ[1].copy(A.piQ).slerp(_esQ[2].setFromAxisAngle(TIR_Y,yaw),suave(b*1.6)); // la punta sale última y el pie llega plano
  L.an.quaternion.slerp(L.kn.getWorldQuaternion(_esQ[3]).invert().multiply(g),k*(1-suave((u-R.va[2])/(1-R.va[2]))));K.hips.updateMatrixWorld(true);
}
function alzaPone(s,K,dt){
  levPisa(s,K,dt);const A=K.para;if(!A||K===CUERPO&&FPC.on)return;
  const u=A.u,sale=1-suave((u-0.8)/0.2),yaw=K.player.rotation.y,atras=A.atras??(A.atras=_esV[1].set(0,0,-1).applyQuaternion(A.S.h).y>0); // de espaldas
  cuerpoDesde(K,A.S,atras?suave((u-0.04)/lerp(ALZ_.espalda.vuelve,ALZ_.prisa.vuelve,A.va||0)):suave(u/ALZ_.vuelve),suave(u/ALZ_.junta));K.player.updateMatrixWorld(true);if(A.ayu)levPone(s,K,A);else if(atras)alzaPiernas(K,suave((u-0.14)/0.2));alzaFrena(K,A,dt);
  // el pie de adelante queda plano: si no, se para en la punta de los pies mientras la cadera sigue echada
  if(!A.ayu){const L=K.legR,w=suave((u-0.08)/0.2)*sale;L.an.quaternion.slerp(L.kn.getWorldQuaternion(_esQ[1]).invert().multiply(_esQ[2].setFromAxisAngle(TIR_Y,yaw)),w);L.an.updateMatrixWorld(true);}
  if(!A.ayu){const f=(K.player.position.y-cuerpoBajo(K))/(K.alto||1);K.hips.position.y+=f*(f>0?suave(u/0.05):suave(u/0.1))*sale;} // enterrado no queda ni un momento; de lo que flota baja de a poco
  if(!A.ayu)alzaPaso(K,A,u);
  // la mano izquierda al suelo: atrás si estaba de espaldas, adelante si estaba boca abajo
  const fin=A.ayu?LEV_.da[0]-0.12:atras?ALZ_.espalda.suelta:0.5,m=suave(u/0.12)*(1-suave((u-fin)/0.16));const arma=suave(u/0.2)*sale;if(m<=0){if(!A.ayu)alzaArma(K,arma);if(A.ayu)levDa(K,A,dt);else alzaRodilla(K,u);alzaToma(K,suave((u-ALZ_.rodilla.va[2]+ALZ_.prisa.antes*Math.max(0,(A.prisa||0)-(A.va||0)))/ALZ_.toma)*sale*(1-(A.ayu?.w||0)));tirFrena(K,dt*(1+(A.prisa||0)));alzaSaca(K,suave(u/0.1)*sale);alzaRecoge(s,K,A,dt);return;}
  if(A.de===undefined)A.de=atras?ALZ_.mano[1]:ALZ_.mano[2];
  K.player.updateMatrixWorld(true);const h=K.hips.getWorldPosition(_esV[5]),fx=-Math.sin(yaw),fz=-Math.cos(yaw),W=_esV[6].set(h.x+fx*A.de+fz*ALZ_.mano[0],K.player.position.y+TIR_.muneca,h.z+fz*A.de-fx*ALZ_.mano[0]);
  if(atras&&!K.tumba){if(!A.W0&&u>0.1)A.W0=W.clone();if(A.W0)W.lerp(A.W0,1-(A.va||0));} // clavada: el cuerpo pasa sobre ella y no al revés
  for(let i=0;i<2;i++)alzaCarga(K,W,m);
  if(!A.ayu)alzaArma(K,arma); // ya ladeada la cintura: antes la inclinaba después y el rifle quedaba parado de punta
  const lejos=W.distanceTo(K.armL.sh.getWorldPosition(_esV[4])),k=m*(1-suave((lejos-0.46)/0.12));
  if(k>0){tirAlcanza(K,-1,W,tirPlana(_esQ[4],_esV[3].set(fx+fz*0.4,0,fz-fx*0.4),-1),[0.8,-0.3,0.3],k);MANOS.pide(K,-1,"palma",k);}
  if(A.ayu)levDa(K,A,dt);else alzaRodilla(K,u,k);tirFrena(K,dt*(1+(A.prisa||0))); // ningún brazo da un latigazo al buscar o dejar el suelo
  alzaSaca(K,suave(u/0.1)*sale);alzaRecoge(s,K,A,dt);
}
