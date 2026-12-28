/* Metrorunners · js/juego/personajes-ragdoll.js — el cuerpo que cae sin fuerzas: al morir, desmayarse o caer en combate, el esqueleto pasa a ser
   quince puntos unidos por huesos que caen con su peso, chocan con el suelo y las cajas, y al rato quedan quietos del todo. Si el caído se arrastra,
   vuelve a la postura de personajes-caido.js. Solo dibujo: dónde está el jugador lo sigue diciendo la física. Medidas en CONFIG.ragdoll.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const RAG_=CONFIG.ragdoll;
// puntos: 0 cuello · 1 cabeza · 2,3 hombros · 4,5 codos · 6,7 muñecas · 8,9 caderas · 10,11 rodillas · 12,13 tobillos (izquierda, derecha) · 14 vientre
const RAG_R=[0.1,0.115,0.09,0.09,0.05,0.05,0.045,0.045,0.11,0.11,0.065,0.065,0.055,0.055,0.11];
// uniones [a,b,fuerza]: los huesos son rígidos; las del tronco ceden un poco, para que la espalda se doble
const RAG_U=[[0,2,1],[0,3,1],[2,3,1],[8,9,1],[2,4,1],[4,6,1],[3,5,1],[5,7,1],[8,10,1],[10,12,1],[9,11,1],[11,13,1],[0,1,1],[1,2,0.3],[1,3,0.3],[14,8,1],[14,9,1],[14,0,0.9],[14,2,0.8],[14,3,0.8],[0,8,0.25],[0,9,0.25],[2,8,0.25],[3,9,0.25],[2,9,0.15],[3,8,0.15]];
// distancias mínimas, para que nada se doble al revés ni se meta en el cuerpo
const RAG_M=[[2,6,0.2],[3,7,0.2],[8,12,0.3],[9,13,0.3],[10,11,0.14],[12,13,0.12],[4,14,0.2],[5,14,0.2],[6,14,0.17],[7,14,0.17],[1,14,0.4],[10,0,0.36],[11,0,0.36],[12,0,0.5],[13,0,0.5],[6,7,0.1]];
const _rv=Array.from({length:8},()=>new THREE.Vector3()),_rm=new THREE.Matrix4(),_rq=Array.from({length:8},()=>new THREE.Quaternion()),_rp=new THREE.Quaternion();
const RAG_NADA=new THREE.Quaternion();
const ragGrupos=K=>K.ragG||(K.ragG=[K.hips,K.spine,K.chest,K.neck,K.head,K.armL.sh,K.armL.el,K.armL.wr,K.armR.sh,K.armR.el,K.armR.wr,K.legL.th,K.legL.kn,K.legL.an,K.legL.to,K.legR.th,K.legR.kn,K.legR.an,K.legR.to]);
const RAG_PUNTA=new Set([7,10,13,14]); // manos, pie y punta: siguen a su hueso
const ragFoto=K=>ragGrupos(K).map(g=>g.quaternion.clone());
// la postura normal solo mueve algunos ejes de cada hueso: hay que dejar los demás en cero
function ragLimpia(K){for(const g of ragGrupos(K))g.rotation.set(0,0,0);K.hips.position.z=0;}
function ragEmpieza(s,K,pos){
  K.player.updateMatrixWorld(true);const p=new Float64Array(45),w=_rv[0],pon=(i,g,y)=>{w.set(0,y||0,0).applyMatrix4(g.matrixWorld);p[i*3]=w.x;p[i*3+1]=w.y;p[i*3+2]=w.z;};
  pon(0,K.neck);pon(1,K.head,0.12);pon(2,K.armL.sh);pon(3,K.armR.sh);pon(4,K.armL.el);pon(5,K.armR.el);pon(6,K.armL.wr);pon(7,K.armR.wr);
  pon(8,K.legL.th);pon(9,K.legR.th);pon(10,K.legL.kn);pon(11,K.legR.kn);pon(12,K.legL.an);pon(13,K.legR.an);pon(14,K.spine,0.06);
  // parte con el impulso que traía; parado, se va hacia atrás o de lado y las rodillas ceden hacia adelante
  const V=K.ragV||[0,0,0],hv=Math.hypot(V[0],V[2]),a=s.face+(Math.random()-0.5)*1.8,q=new Float64Array(p),h=RAG_.paso,em=RAG_.empuje*(K.caeW>0.5?0.15:hv>2?0.5:1),bx=Math.sin(a)*em,bz=Math.cos(a)*em,fx=-Math.sin(s.face),fz=-Math.cos(s.face),lado=Math.random()<0.5?1:-1;
  // corriendo: las rodillas ceden, un hombro se va adelante y el cuerpo sigue resbalando. Antes giraba tieso sobre los pies, como tabla
  const C=RAG_.corre,co=suave((hv-C.desde[0])/(C.desde[1]-C.desde[0])),vx=hv>0.1?V[0]/hv:0,vz=hv>0.1?V[2]/hv:0,cae=[0,0,0,0,0,0,0,0,C.cadera,C.cadera,C.rodilla,C.rodilla,0,0,C.cadera/2],va=[C.vuelca,C.vuelca*1.3,C.vuelca-C.gira,C.vuelca+C.gira,C.vuelca-C.gira,C.vuelca+C.gira,C.vuelca,C.vuelca,-C.gira/3,C.gira/3,C.adelante,C.adelante*0.4,-C.pie,-C.pie,0];
  for(let i=0;i<15;i++){const alto=i<8?1:i===14?0.5:0,ro=(i===10||i===11)&&em>0.5?0.9+Math.random()*0.5:0;
    q[i*3]-=(V[0]+bx*alto+fx*ro)*h;q[i*3+1]-=Math.min(2,V[1])*h;q[i*3+2]-=(V[2]+bz*alto+fz*ro)*h;
    if(co>0){const j=lado>0||i<2||i>13?i:i^1,m=va[j]*co*h;q[i*3]-=vx*m;q[i*3+2]-=vz*m;q[i*3+1]+=cae[i]*co*h;}}
  const L=RAG_U.map(([i,j])=>Math.hypot(p[i*3]-p[j*3],p[i*3+1]-p[j*3+1],p[i*3+2]-p[j*3+2]));
  K.rag={p,q,L,co,t:0,acc:0,calma:0,fin:false,de:ragFoto(K),pos:{x:pos.x,y:pos.y,z:pos.z},giro:s.face,lado:Math.random()<0.5?1:-1,pie:[0.6+Math.random()*0.8,0.6+Math.random()*0.8]};K.armL.palma=K.armR.palma=0;K.ragSal=null;K.fuPiso=K.fuArr=0;K.fuAnt=K.fuR=null;
}
/* el herido no yace como un muerto: se encoge de dolor. Son músculos que tiran de los mismos puntos de la caída, así todo sigue apoyado en el suelo:
   una mano va a la herida y se queda, una pierna se recoge y se vuelve a estirar, y a ratos intenta levantar la cabeza (ragCabeza). R.vive: s desde que quedó en el suelo */
function ragVive(R,h){
  const C=RAG_.vive,p=R.p,d=(i,j)=>Math.hypot(p[j*3]-p[i*3],p[j*3+1]-p[i*3+1],p[j*3+2]-p[i*3+2]);
  if(R.t<C.desde)return;if(!R.viv)R.viv={t:0,l:Math.random()<0.5?0:1,d:0,n:-1};
  const M=R.viv;M.t+=h;const n=Math.floor(M.t/C.cada),u=M.t/C.cada-n;
  if(n!==M.n){M.n=n;M.l=1-M.l;M.d=d(12+M.l,8+M.l);} // cada vez, la otra pierna
  const e=suave(clamp(u/C.recoge,0,1))*(1-suave(clamp((u-C.suelta)/(1-C.suelta),0,1))),w=suave(clamp(M.t/0.8,0,1));
  ragUne(p,12+M.l,8+M.l,M.d*(1-C.pierna*e),C.fuerza*w);
  const m=R.lado>0?7:6,k=d(m,14);if(k>C.mano)ragUne(p,m,14,C.mano,C.fuerza*0.6*w);
  R.alza=w*suave(clamp((u-0.2)/0.22,0,1))*(1-suave(clamp((u-0.6)/0.3,0,1)));
}
// levanta la cabeza hacia donde puede: boca abajo la echa atrás; de espaldas, mira hacia su pecho. Respira a tirones, con todo el tronco
function ragCabeza(K,R,qT){
  const C=RAG_.vive,y=_rv[5].set(0,0,-1).applyQuaternion(qT).y,a=(R.alza||0)*C.cabeza*(y<0?1:-1)*suave(Math.abs(y)/0.4),r=K.animT*C.jadeo,b=C.pecho*(Math.sin(r)+0.35*Math.sin(2*r+0.6));
  K.spine.rotateX(b*0.6+a*0.18);K.chest.rotateX(b*0.4+a*0.24);K.neck.rotateX(a*0.35-b);K.head.rotateX(a*0.45);
}
// un punto contra el suelo y las cajas: sube lo que es piso, vereda o peldaño; de lo demás sale por el lado más corto
function ragChoca(R,i,B,base){
  const p=R.p,q=R.q,k=i*3,r=RAG_R[i];let toca=false;
  for(const b of B){const x=p[k],y=p[k+1],z=p[k+2];if(x<=b.x0-r||x>=b.x1+r||z<=b.z0-r||z>=b.z1+r||y<=b.y0-r||y>=b.y1+r)continue;
    const up=b.y1+r-y;if(up<0.3||q[k+1]>b.y1){if(x>b.x0-r*0.5&&x<b.x1+r*0.5&&z>b.z0-r*0.5&&z<b.z1+r*0.5){p[k+1]=b.y1+r;toca=true;}continue;}
    const a=x-b.x0+r,c=b.x1+r-x,d=z-b.z0+r,e=b.z1+r-z,m=Math.min(a,c,d,e);if(m===a)p[k]=b.x0-r;else if(m===c)p[k]=b.x1+r;else if(m===d)p[k+2]=b.z0-r;else p[k+2]=b.z1+r;}
  if(p[k+1]<base+r){p[k+1]=base+r;toca=true;}
  if(toca){const f=lerp(RAG_.roce,RAG_.corre.roce,R.co*(1-suave(R.t/RAG_.corre.resbala)));q[k]=p[k]-(p[k]-q[k])*f;q[k+2]=p[k+2]-(p[k+2]-q[k+2])*f;q[k+1]=p[k+1];}
}
function ragUne(p,i,j,L,f){const a=i*3,b=j*3,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],d=Math.hypot(x,y,z)||1e-6,k=(d-L)/d*0.5*f;p[a]+=x*k;p[a+1]+=y*k;p[a+2]+=z*k;p[b]-=x*k;p[b+1]-=y*k;p[b+2]-=z*k;}
function ragPaso(R,h,B,base){
  R.abre=RAG_.estira*suave(clamp((R.t-0.22-RAG_.corre.estira*R.co)/0.45,0,1)); // ya en el suelo las piernas se estiran: no queda sentado sobre sus talones
  R.tiende=RAG_.tiende*suave(clamp((R.t-RAG_.tiendeDesde)/RAG_.tiendeDura,0,1)); // y las rodillas se alejan del pecho: no queda plegado en dos, con los pies junto a la cara
  const p=R.p,q=R.q,fr=1-RAG_.aire*h,g=RAG_.gravedad*h*h,sube=lerp(0.03,RAG_.corre.sube*h,R.co);
  for(let k=0;k<45;k++){const v=(p[k]-q[k])*fr,n=p[k]+clamp(v,-0.12,k%3===1?sube:0.12)-(k%3===1?g:0);q[k]=p[k];p[k]=n;}
  for(let it=0;it<8;it++){
    for(let u=0;u<RAG_U.length;u++)ragUne(p,RAG_U[u][0],RAG_U[u][1],R.L[u],RAG_U[u][2]);
    for(const [i,j,n] of RAG_M){const m=j===i+4&&i>7?n+R.abre:j===0?n+R.tiende:n,d=Math.hypot(p[j*3]-p[i*3],p[j*3+1]-p[i*3+1],p[j*3+2]-p[i*3+2]);if(d<m)ragUne(p,i,j,m,0.7);}
    // rodillas solo hacia adelante y codos solo hacia atrás: adelante = derecha × arriba del tronco, con signo cambiado
    const rx=p[9]-p[6]+p[27]-p[24],ry=p[10]-p[7]+p[28]-p[25],rz=p[11]-p[8]+p[29]-p[26],ux=p[0]-p[42],uy=p[1]-p[43],uz=p[2]-p[44];
    let fx=uy*rz-uz*ry,fy=uz*rx-ux*rz,fz=ux*ry-uy*rx;const l=Math.hypot(fx,fy,fz)||1;fx/=l;fy/=l;fz/=l;
    for(const [a,b,c,s] of [[8,10,12,1],[9,11,13,1],[2,4,6,-1],[3,5,7,-1]]){const A=a*3,C=b*3,D=c*3,o=((p[C]-(p[A]+p[D])/2)*fx+(p[C+1]-(p[A+1]+p[D+1])/2)*fy+(p[C+2]-(p[A+2]+p[D+2])/2)*fz)*s;
      if(o<0.012){const e=(0.012-o)*0.5*s;p[C]+=fx*e;p[C+1]+=fy*e;p[C+2]+=fz*e;for(const X of [A,D]){p[X]-=fx*e/2;p[X+1]-=fy*e/2;p[X+2]-=fz*e/2;}}}
    for(let i=0;i<15;i++)ragChoca(R,i,B,base);
  }
}
// marco [derecha, arriba, atrás] como cuaternión, desde el eje "arriba" y una derecha aproximada
function ragMarco(q,up,der){const y=_rv[5].copy(up).normalize(),x=_rv[6].copy(der).addScaledVector(y,-der.dot(y));if(x.lengthSq()<1e-8)x.set(1,0,0).addScaledVector(y,-y.x);x.normalize();return q.setFromRotationMatrix(_rm.makeBasis(x,y,_rv[7].crossVectors(x,y)));}
// de los puntos al esqueleto
function ragHuesos(K,s,pos){
  const R=K.rag,p=R.p,P=K.player,v=(o,a,b)=>o.set(p[b*3]-p[a*3],p[b*3+1]-p[a*3+1],p[b*3+2]-p[a*3+2]),[up,der,u,w,e]=_rv,[qP,qT,qM,qH,qA,qB,qZ]=_rq;
  P.position.set(pos.x,pos.y,pos.z);P.rotation.set(0,R.giro,0);P.scale.setScalar(K.alto||1);K.flipG.rotation.set(0,0,0);qZ.copy(P.quaternion);
  const loc=(g,padre,mundo)=>g.quaternion.copy(_rp.copy(padre).invert().multiply(mundo));
  e.set((p[24]+p[27])/2-pos.x,(p[25]+p[28])/2-pos.y,(p[26]+p[29])/2-pos.z).applyQuaternion(_rp.copy(qZ).invert()).divideScalar(K.alto||1);
  K.hips.position.set(e.x,e.y-K.flipG.position.y-K.rig.position.y,e.z);
  up.set(p[42]-(p[24]+p[27])/2,p[43]-(p[25]+p[28])/2,p[44]-(p[26]+p[29])/2);ragMarco(qP,up,v(der,8,9));loc(K.hips,qZ,qP);
  ragMarco(qT,v(up,14,0),v(der,2,3));qM.copy(qP).slerp(qT,0.5);loc(K.spine,qP,qM);loc(K.chest,qM,qT);
  ragMarco(qH,v(up,0,1),der);{ // tendido, la cabeza rueda hacia un lado: nadie queda mirando derecho al techo ni con la nariz en el suelo
    e.set(0,0,1).applyQuaternion(qH);const a=R.lado*0.95*suave((Math.abs(e.y)-0.35)/0.5)*suave(R.t/0.8);qH.multiply(_rp.setFromAxisAngle(TIR_Y,a));}
  qM.copy(qT).slerp(qH,0.5);loc(K.neck,qT,qM);loc(K.head,qM,qH);
  for(const [A,a,b,c,q,sg,x,y,z] of [[K.armL,2,4,6,qT,1,"sh","el","wr"],[K.armR,3,5,7,qT,1,"sh","el","wr"],[K.legL,8,10,12,qP,-1,"th","kn","an"],[K.legR,9,11,13,qP,-1,"th","kn","an"]]){
    v(u,b,a);v(w,c,b);e.set(1,0,0).applyQuaternion(q).multiplyScalar(0.02);der.crossVectors(u,w).multiplyScalar(sg).add(e); // eje de la bisagra: el doblez del codo o de la rodilla
    ragMarco(qA,u,der);ragMarco(qB,w,der);loc(A[x],q,qA);loc(A[y],qA,qB);
    const l=A===K.armL||A===K.legL?-1:1;if(sg<0)tirPie(A,l,R.pie[l<0?0:1],1);else tirFloja(K,A,l,qB,p[c*3+1]-R.piso);}
  MANOS.pide(K,0,"floja",suave(R.t/0.5));
  if(s.arrastra)ragCabeza(K,R,qT);
  const m=suave(clamp(R.t/0.14,0,1));if(m<1)ragGrupos(K).forEach((g,i)=>{const t=_rp.copy(g.quaternion);g.quaternion.copy(R.de[i]).slerp(t,m);});
}
// la llama animarCuerpo antes de las posturas. Devuelve true mientras el cuerpo cae o yace suelto: entonces nadie más lo mueve
function ragCuerpo(s,hv,dt,K,pos){
  K.ayT=K.ayuda&&s.inmovil?(K.ayT||0)+dt:0;if(!K.ayT)K.tocado=false;const toca=K.ayT>ACC_.reanima.vuelta.espera||K.tocado&&K.ayT>0.3;K.tocT=toca?(K.tocT||0)+dt:0; // recién lo dan vuelta cuando el otro alcanza a llegar
  if(s.inmovil&&toca)K.ragArr=true; // lo dan vuelta para levantarlo (personajes-caido.js)
  else if(!s.inmovil){K.ragArr=false;K.ragV=[s.vx,s.onGround?0:s.vy,s.vz];}
  else if(s.arrastra&&hv>0.2&&(K.rag?K.rag.t>RAG_.corre.dura||K.rag.quedo:!K.ragV))K.ragArr=true; /* el envión con que cayó no cuenta como arrastrarse: se saltaba la caída */ else if(K.rag&&hv<=0.2)K.rag.quedo=true; // empezó a arrastrarse: ya no está suelto hasta que muera o lo levanten
  else if(!s.arrastra&&K.ragArr&&!K.ayuda){K.ragArr=false;K.ragV=null;}
  if(K.rag&&s.inmovil)yaceMide(K);const R=K.rag,va=!!s.inmovil&&!K.ragArr&&RAG_.activo,lejos=R&&Math.hypot(pos.x-R.pos.x,pos.y-R.pos.y,pos.z-R.pos.z)>3;
  if(R&&(!va||lejos)){K.tirado=!lejos;K.ragSal=lejos?null:Object.assign(cuerpoFoto(K),{y:K.hips.position.y,u:1,w:ragGrupos(K).map(g=>g.getWorldQuaternion(new THREE.Quaternion()))});K.rag=null;ragLimpia(K);if(toca&&!lejos)K.giraU=1; /* lo dan vuelta de una, desde como cayó: antes pasaba primero a boca abajo */ K.caeU=lejos&&!s.inmovil?0:1;if(!lejos)K.hipY=K.ragSal.y;}
  if(!va){if(K.ragSal)ragLimpia(K);return false;}
  if(!K.rag)ragEmpieza(s,K,pos);
  const r=K.rag;r.pos.x=pos.x;r.pos.y=pos.y;r.pos.z=pos.z;K.caeU=K.caeW=1;if(!K.sinArma){K.armaVa=ragArmaDe(K);armaDeja(K);}
  if(!r.fin||s.arrastra){r.t+=dt;r.acc=Math.min(r.acc+dt,0.06);const p=r.p,cx=p[42],cz=p[44],h=RAG_.paso;
    const B=s.pm?[]:[...qBoxes(cx-1.6,cx+1.6,cz-1.6,cz+1.6)],base=s.pm?pos.y:enHondo(cx,cz)?-60:0;r.piso=Math.min(p[19],p[22],p[31],p[34],p[43])-0.05;
    while(r.acc>=h){r.acc-=h;if(s.arrastra)ragVive(r,h);ragPaso(r,h,B,base);let m=0;for(let k=0;k<45;k++)m=Math.max(m,Math.abs(p[k]-r.q[k]));r.calma=m<RAG_.quieto*h?r.calma+h:0;}
    const dx=pos.x-p[42],dz=pos.z-p[44],d=Math.hypot(dx,dz);const co=RAG_.correa+RAG_.corre.correa*r.co;if(d>co){const k=(d-co)/d*Math.min(1,6*dt);for(let i=0;i<15;i++)for(const Q of [p,r.q]){Q[i*3]+=dx*k;Q[i*3+2]+=dz*k;}} // no se aleja de donde el juego dice que está
    if(r.calma>0.3||r.t>RAG_.maximo)r.fin=true;}
  ragHuesos(K,s,pos);K.caeY=pos.y;ragArma(K,dt);K.player.updateMatrixWorld(true);armasPiso(K,true,dt);return true;
}
// al volver a la postura normal, de a poco desde como quedó tirado
function ragVuelve(K,dt){
  const S=K.ragSal;if(!S)return;const f=ragGira(K,S);S.u=Math.max(0,S.u-dt/(f===null?RAG_.volver:RAG_.vuelta));
  const c=S.yace?0:K.caeSube||0;S.p.y-=c; // la foto se sacó sobre el suelo y ahora el dibujo va c m más arriba: sin esto, el cuerpo tendido saltaba 13 cm al aire al empezar a moverse
  if(f===null)cuerpoDesde(K,S,1-suave(S.u));else if(S.u>0)ragRueda(K,S,f,1-S.u);S.p.y+=c;
  tirFrena(K,dt);ragPiso(K);if(f!==null&&S.u>0){ragPosa(K,S,1-S.u);ragBrazos(K,S,dt);}ragPiso(K);if(!S.u)K.ragSal=null;
}
// a medio camino entre como cayó y arrastrarse, con la rodilla doblada la canilla apuntaba al suelo y el pie se enterraba hasta 25 cm: cada hueso de la pierna se levanta lo justo
const _rpA=new THREE.Vector3(),_rpB=new THREE.Vector3(),_rpC=new THREE.Vector3(),_rpQ=new THREE.Quaternion(),_rpP=new THREE.Quaternion();
function ragPiso(K){
  K.player.updateMatrixWorld(true);
  for(const [g,h,m] of K.pisoH||(K.pisoH=[K.legL,K.legR].flatMap(L=>[[L.th,L.kn,0.07],[L.kn,L.an,0.08],[L.an,L.to,0.05]]))){
    g.getWorldPosition(_rpA);h.getWorldPosition(_rpB).sub(_rpA);const l=_rpB.length(),y=K.caeY+m-_rpA.y;if(_rpB.y>=y||l<1e-4)continue;
    const s=clamp(y/l,-1,1);_rpC.set(_rpB.x,0,_rpB.z);if(_rpC.lengthSq()<1e-6)_rpC.set(0,-1,0).applyQuaternion(K.hips.getWorldQuaternion(_rpQ)).setY(0);
    _rpC.normalize().multiplyScalar(Math.sqrt(1-s*s)).setY(s);_rpQ.setFromUnitVectors(_rpB.divideScalar(l),_rpC.normalize());
    g.parent.getWorldQuaternion(_rpP);g.quaternion.premultiply(_rpP).premultiply(_rpQ).premultiply(_rpP.invert());g.updateMatrixWorld(true);
  }
}
// ¿tendido y va a quedar tendido, pero mirando al otro lado o de espaldas? rad que gira en el suelo; si no, null
function ragGira(K,S){
  if(S.gira!==undefined)return S.gira;const q=K.hips.getWorldQuaternion(_rq[1]),a=_rv[0].set(0,1,0).applyQuaternion(S.h),b=_rv[1].set(0,1,0).applyQuaternion(q);
  return S.gira=Math.abs(a.y)>0.6||Math.abs(b.y)>0.6||q.angleTo(S.h)<1.2?null:giroCorto(Math.atan2(b.x,b.z)-Math.atan2(a.x,a.z));
}
/* se da vuelta como un tronco: cada hueso gira con el cuerpo en el plano del suelo y rueda sobre su propio largo, todos para el mismo lado. Hueso por hueso hacia su postura nueva, el cuerpo pasaba parado y con las piernas enterradas.
   f: rad que gira · u: 0 a 1, por dónde va */
const RAG_TRONCO=17,_rgQ=Array.from({length:RAG_TRONCO},()=>new THREE.Quaternion()); // hasta las canillas; manos y pies siguen a su hueso
function ragRueda(K,S,f,u){
  const L=ragGrupos(K),gira=suave(clamp(u/0.9,0,1)),rueda=suave(clamp((u-0.06)/0.74,0,1)),tarde=ACC_.reanima.vuelta.tarde,P=K.hips.getWorldPosition(_rv[3]);K.player.updateMatrixWorld(true);
  for(let i=0;i<RAG_TRONCO;i++){
    if(RAG_PUNTA.has(i))continue;
    const rueda=suave(clamp((u-0.06-tarde[i])/0.74,0,1)); // peso muerto: la cabeza, los brazos y las piernas llegan después que la cadera
    const Q=L[i].getWorldQuaternion(_rgQ[i]),W=S.w[i],q=_rq[0].setFromAxisAngle(TIR_Y,-f).multiply(Q),a=_rv[0].set(0,-1,0).applyQuaternion(W),b=_rv[1].set(0,-1,0).applyQuaternion(q);
    const s=_rq[1].setFromUnitVectors(a,b),t=_rq[2].copy(s).multiply(W).invert().multiply(q);let g=2*Math.atan2(t.y,t.w);g=giroCorto(g);
    if(!S.lado)S.lado=g<0?-1:1;if(Math.abs(g)>2&&g*S.lado<0)g+=S.lado*2*Math.PI; // el lado lo elige la cadera y no cambia
    Q.identity().slerp(s,rueda).multiply(W).multiply(_rq[3].setFromAxisAngle(TIR_Y,g*rueda)).premultiply(_rq[4].setFromAxisAngle(TIR_Y,f*gira));
  }
  P.lerp(_rv[2].copy(S.p).add(K.player.position),1-gira);K.hips.position.copy(K.hips.parent.worldToLocal(P));
  for(let i=0;i<L.length;i++){
    if(i<RAG_TRONCO&&!RAG_PUNTA.has(i)){L[i].quaternion.copy(L[i].parent.getWorldQuaternion(_rq[0]).invert().multiply(_rgQ[i]));}
    else{const t=_rq[0].copy(L[i].quaternion);L[i].quaternion.copy(S.q[i]).slerp(t,rueda);}
  }
}
// buscar el suelo tampoco es un latigazo: los brazos giran a lo más lo que da TIR_.giro, contado después de plantar las manos
function ragBrazos(K,S,dt){
  const B=ragGrupos(K).slice(5,11),A=S.br||(S.br=B.map(g=>g.quaternion.clone())),m=TIR_.giro*Math.PI/180*dt;
  B.forEach((g,i)=>{const d=A[i].angleTo(g.quaternion);if(d>m)g.quaternion.copy(_rq[0].copy(A[i]).slerp(g.quaternion,m/d));A[i].copy(g.quaternion);});K.tirA&&B.forEach((g,i)=>K.tirA[i+5].copy(g.quaternion));
}
// lo más bajo del cuerpo queda en el suelo; parte tan pegado al suelo como lo dejó la caída y se despega al ponerse de costado. Con el tronco tendido, hacia arriba no es la y de la cadera
function ragPosa(K,S,u){
  K.player.updateMatrixWorld(true);const b=cuerpoBajo(K);S.bajo??=Math.min(0,b-K.caeY);const w=K.hips.getWorldPosition(_rv[2]);w.y+=(K.caeY+S.bajo*(1-suave(clamp(u/0.4,0,1)))-b)*(1-suave(clamp((u-0.85)/0.15,0,1)));K.hips.position.copy(K.hips.parent.worldToLocal(w));
  // al pasar de costado busca el suelo con las manos y se afirma donde después se va a arrastrar
  const m=suave(clamp((u-0.38)/0.27,0,1));if(m<=0||!K.caeH)return;K.player.updateMatrixWorld(true);const yaw=K.player.rotation.y,F=_rv[3].set(-Math.sin(yaw),0,-Math.cos(yaw));
  for(const l of [1,-1]){const h=K.caeH[l],A=l>0?K.armR:K.armL;if(!h)continue;const W=_rv[4].set(h.x,K.caeY+TIR_.muneca+h.y,h.z),k=m*(1-suave(clamp((W.distanceTo(A.sh.getWorldPosition(_rv[0]))-0.5)/0.2,0,1)));if(k<=0)continue;
    tirAlcanza(K,l,W,tirPlana(_rq[5],_rv[1].set(F.x+F.z*l*0.22,0,F.z-F.x*l*0.22),l),[0.8,-0.35,0.35],k);MANOS.pide(K,l,"palma",k);}
}
// el arma no aparece en la espalda ni pasa por dentro del cuerpo: se le va de las manos con el envión que traía, cae, y la correa no la deja irse lejos. De ahí queda a su lado (armasPiso)
function ragArma(K,dt){
  const A=K.armaVa,q=K.colgadas?.[A?A.r:"principal"],u=q&&accLugar(K,q.id);if(!A){if(u&&!u.o){q.g.position.copy(u.p);q.g.quaternion.copy(u.q);}return;}A.t+=dt;if(!u||u.o||q.id!==A.id){K.armaVa=null;return;}
  if(A.r!=="principal"){const k=suave(Math.min(1,A.t/RAG_.arma));q.g.position.copy(A.p).lerp(u.p,k);q.g.position.y-=RAG_.armaCae*Math.sin(Math.PI*k);q.g.position.x+=RAG_.armaLado*Math.sin(Math.PI*k);q.g.quaternion.copy(A.q).slerp(u.q,k);if(k>=1)K.armaVa=null;return;}
  const S=RAG_.suelta,y0=K.caeY+FUS_.piso.alto,C=K.chest.getWorldPosition(_rv[0]);A.v.y-=RAG_.gravedad*dt;A.P.addScaledVector(A.v,dt);if(A.P.y<y0){A.P.y=y0;A.v.y=0;A.v.multiplyScalar(Math.exp(-S.roce*dt));}
  const d=_rv[1].copy(A.P).sub(C),l=d.length();if(l>S.correa){A.P.copy(C).addScaledVector(d,S.correa/l);if(A.P.y<y0)A.P.y=y0;}
  const f=_rv[2].set(0,0,-1).applyQuaternion(A.Q),n=_rv[3].copy(f).setY(f.y*(1-suave(A.t/S.acuesta))-S.pica*dt*(A.t<S.acuesta?1:0));if(n.lengthSq()>1e-4)A.Q.premultiply(_rq[0].setFromUnitVectors(f,n.normalize())); // se acuesta mientras cae
  q.g.position.copy(K.chest.worldToLocal(_rv[4].copy(A.P)));q.g.quaternion.copy(K.chest.getWorldQuaternion(_rq[1]).invert().multiply(A.Q));
  if(A.t>S.dura)K.armaVa=null;
}
// desde dónde sale: el lugar que tenía en la mano, visto desde el hueso del que va a colgar (p, q) y en el mundo (P, Q), con el envión del cuerpo
function ragArmaDe(K){
  const g=K.gunM,r=ARMAS[K.arma]?.ranura;if(!g||!g.visible||K.sinArma||!K.lleva||K===CUERPO&&FPC.on)return null;const u=accLugar(K,K.arma);if(!u||u.o)return null;
  const h=K[u.h];K.player.updateMatrixWorld(true);_rm.copy(h.matrixWorld).invert().multiply(g.matrixWorld);const V=K.ragV||[0,0,0],A={id:K.arma,r,t:0,p:new THREE.Vector3(),q:new THREE.Quaternion(),P:g.getWorldPosition(new THREE.Vector3()),Q:g.getWorldQuaternion(new THREE.Quaternion()),v:new THREE.Vector3(V[0],Math.min(V[1],0)-RAG_.suelta.cae,V[2])};_rm.decompose(A.p,A.q,_rv[0]);return A;
}
