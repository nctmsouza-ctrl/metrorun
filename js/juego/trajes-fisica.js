/* Metrorunners · js/juego/trajes-fisica.js — lo que cuelga de los trajes: capas, abrigos, ponchos, cintas, pañuelos, delantales, cadenas, mangueras.
   Cada cosa es una cadena corta de huesos que se mueve como péndulo (Verlet): pesa, el aire la arrastra (el viento y el propio correr son lo mismo: aire que
   pasa), frena sola, vuelve de a poco a su forma, no se dobla más que su tope y no atraviesa el cuerpo (cápsulas).
   Una tela ancha son varias cadenas hermanas (capaa, capab, capac): se mantienen a su distancia, así el paño no se abre ni se estira.
   El tipo de tela sale del nombre de la cadena (CONFIG.trajes.telas; convención en ESTANDAR.md); lo que no es tela usa los números que trae el modelo.
   La onda fina del ruedo va en la tarjeta gráfica (trajeOnda). Solo dibujo: no toca reglas ni red, y por eso no usa el azar de las reglas.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const _tv=new THREE.Vector3(),_tu=new THREE.Vector3(),_tw=new THREE.Vector3(),_tq=new THREE.Quaternion(),_tq2=new THREE.Quaternion(),_te=new THREE.Vector3();
/* cápsulas del cuerpo: [hueso a, punto, hueso b, punto, radio] con los puntos respecto de cada hueso (m). Las dos últimas (brazos) solo las siente el poncho */
const TRAJE_CAPS=[["hips",[0,-0.02,0],"chest",[0,0.14,0],0.165],["chest",[0,0.2,0],"head",[0,0.16,0],0.1],["thL",[0,0,0],"knL",[0,0,0],0.095],["thR",[0,0,0],"knR",[0,0,0],0.095],["knL",[0,0,0],"anL",[0,0,0],0.075],["knR",[0,0,0],"anR",[0,0,0],0.075],
  ["shL",[0,0,0],"elL",[0,0,0],0.065],["shR",[0,0,0],"elR",[0,0,0],0.065],["elL",[0,0,0],"wrL",[0,0,0],0.055],["elR",[0,0,0],"wrR",[0,0,0],0.055]],CAPS_CUERPO=6;
const TELA_BRAZOS=["poncho","capa","abrigo","lazo"]; // telas anchas que los brazos empujan (las cintas y pañuelos chicos, no: se enredarían en el brazo)
const TELA_ALIAS={ci:"cinta",cola:"cinta",del:"delantal"}; // nombres que ya ponen ribbon(), tails() y frontcloth() (tools/blender/trajes/piezas.py)
// nombre de la cadena -> {t: tipo de tela o null, grupo, letra}: "abrigo2b" es la segunda cadena del paño 2 de un abrigo
function telaDe(nombre){
  let p="";for(const k of [...Object.keys(CONFIG.trajes.telas),...Object.keys(TELA_ALIAS)])if(nombre.startsWith(k)&&k.length>p.length)p=k;
  if(!p)return {t:null};
  const m=/^(\d*)([a-z])$/.exec(nombre.slice(p.length));return {t:TELA_ALIAS[p]||p,grupo:m?p+m[1]:null,letra:m?m[2].charCodeAt(0):0};
}
const _telaNombre=q=>q.h[0].replace(/0$/,"");
// distancia del punto p a la cápsula c=[ax,ay,az,bx,by,bz]; deja el vector en _tv
function _capDist(px,py,pz,c){
  const ax=c[3]-c[0],ay=c[4]-c[1],az=c[5]-c[2],t=clamp(((px-c[0])*ax+(py-c[1])*ay+(pz-c[2])*az)/(ax*ax+ay*ay+az*az+1e-9),0,1);
  return _tv.set(px-c[0]-ax*t,py-c[1]-ay*t,pz-c[2]-az*t).length();
}
function trajeCadenas(cad,ori,voc,M){
  // el cuerpo en reposo: la tela modelada más cerca que la cápsula no se empuja hacia afuera, solo no puede entrar más de lo que ya estaba
  const reposo=TRAJE_CAPS.map(([a,pa,b,pb])=>{const A=ori(a),B=ori(b);return [A[0]+pa[0],A[1]+pa[1],A[2]+pa[2],B[0]+pb[0],B[1]+pb[1],B[2]+pb[2]];});
  const L=cad.map(c=>{const X=c.q.x,n=X.length,q=c.q,T=telaDe(_telaNombre(q));if(T.t==="cinta"&&/^(sh|el)[LR]$/.test(q.p))T.t="lazo"; // atada al brazo: al levantarlo cuelga del nudo
    const d=T.t&&CONFIG.trajes.telas[T.t];
    return {...c,n,T,k:d||{aire:(1-q.a)*60,roce:0.01,forma:q.r,tope:q.t},g:d?1:q.g,v:d||q.v?1:0,fase:(q.x[0][0]+q.x[0][2])*9,
      r:X.map(x=>new THREE.Vector3(x[0]-c.po[0],x[1]-c.po[1],x[2]-c.po[2])),fr:c.fo?new THREE.Vector3(X[n-1][0]-c.fo[0],X[n-1][1]-c.fo[1],X[n-1][2]-c.fo[2]):null,
      rad:X.map(x=>TRAJE_CAPS.map((C,i)=>i>=CAPS_CUERPO&&!TELA_BRAZOS.includes(T.t)?0:Math.min(C[4],Math.max(0.03,_capDist(x[0],x[1],x[2],reposo[i])-0.004)))),
      d:X.slice(1).map((x,i)=>new THREE.Vector3(x[0]-X[i][0],x[1]-X[i][1],x[2]-X[i][2])),l:X.slice(1).map((x,i)=>Math.hypot(x[0]-X[i][0],x[1]-X[i][1],x[2]-X[i][2])),
      N:T.t?X.map(x=>T.t==="capa"?new THREE.Vector3(0,0,1):new THREE.Vector3(x[0],0,x[2]+1e-4).normalize()):null,nw:new THREE.Vector3(),pq:new THREE.Quaternion(),
      toca:T.t&&CONFIG.trajes.telas[T.t].pano?new Uint8Array(n):null,roza:T.t==="cinta"?new Uint8Array(n):null,P:new Float64Array(n*3),A:new Float64Array(n*3),R:new Float64Array(n*3)};});
  // hermanas: vecinas por letra, y la última con la primera si el paño da la vuelta
  const G={},par=[],X=(c,i)=>c.q.x[Math.min(i,c.n-1)],lejos=(a,b,i)=>Math.hypot(X(a,i)[0]-X(b,i)[0],X(a,i)[1]-X(b,i)[1],X(a,i)[2]-X(b,i)[2]);
  for(const c of L)if(c.T.grupo)(G[c.T.grupo]||(G[c.T.grupo]=[])).push(c);
  const une=(a,b)=>{const m=Math.min(a.n,b.n),D=[];for(let i=1;i<m;i++)D.push(lejos(a,b,i));par.push({a,b,D,Q:a.k.pano?_trajePano(a,b,m,X,reposo):null});};
  for(const k in G){const H=G[k].sort((a,b)=>a.T.letra-b.T.letra);let paso=0;for(let i=1;i<H.length;i++){une(H[i-1],H[i]);paso=Math.max(paso,lejos(H[i-1],H[i],0));}
    if(H.length>3&&lejos(H[0],H[H.length-1],0)<paso*1.5)une(H[H.length-1],H[0]);}
  return {t:performance.now()/1000,acc:0,listo:false,caps:TRAJE_CAPS.map(()=>new Float64Array(6)),L,par,bulto:L.some(c=>c.T.t==="cinta")?_trajeBultoDe(voc,M,ori):null};
}
/* lo que se lleva a la espalda (CONFIG.trajes.bultos), en el hueso de la mochila: las cintas que cuelgan de la cabeza caen por encima. Sin esto entraban por arriba y salían por la tapa */
function _trajeBultoDe(voc,M,ori){
  const b=CONFIG.trajes.bultos[voc];if(!b)return null;
  const [fx,fz]=M&&M.t.pack||[1,1],o=ori("pack"),l=(q,s)=>[q[s]*fx-o[0],q[s+1]-o[1],q[s+2]*fz-o[2]];
  return {lo:l(b.caja[0],0),hi:l(b.caja[1],0),tubo:[...l(b.tubo,0),...l(b.tubo,3)],r:b.tubo[6]*Math.max(fx,fz),inv:new THREE.Matrix4(),m:null};
}
const BULTO_AIRE=0.012,_tm=new THREE.Vector3();
function _trajeBulto(c,B){
  const {P,A,n}=c,{lo,hi,r}=B,e=BULTO_AIRE;
  for(let i=1;i<n;i++)for(const u of [0.33,0.67,1]){const m=i*3,h=m-3,w=i>1?1-u:0;
    const p=_tm.set(lerp(P[h],P[m],u),lerp(P[h+1],P[m+1],u),lerp(P[h+2],P[m+2],u)).applyMatrix4(B.inv);let x=0,y=0,z=0;
    if(p.x>lo[0]-e&&p.x<hi[0]+e&&p.y>lo[1]&&p.y<hi[1]+e&&p.z>lo[2]&&p.z<hi[2]+e){ // sale por donde esté más cerca, con preferencia hacia atrás; nunca hacia el cuerpo
      const a=hi[2]+e-p.z,t=hi[1]+e-p.y,d=hi[0]+e-p.x,q=p.x-lo[0]+e,k=Math.min(a*0.5,t,d,q);if(k===a*0.5)z=a;else if(k===t)y=t;else if(k===d)x=d;else x=-q;}
    else{const l=_capDist(p.x,p.y,p.z,B.tubo);if(l<r+e&&l>1e-5){const s=(r+e-l)/l;x=_tv.x*s;y=_tv.y*s;z=_tv.z*s;}}
    if(!x&&!y&&!z)continue;
    c.roza[i]=1;if(w)c.roza[i-1]=1;_tv.set(x,y,z).transformDirection(B.m).multiplyScalar(Math.min(0.02,Math.hypot(x,y,z))/(u*u+w*w)); // de a 2 cm por vuelta: de una vez saltaba
    for(let k=0;k<3;k++){const g=_tv.getComponent(k);P[m+k]+=g*u;A[m+k]+=g*u;if(w){P[h+k]+=g*w;A[h+k]+=g*w;}}}
  for(let i=3;i<n*3;i+=3){const x=P[i],y=P[i+1],z=P[i+2];_trajeLargo(P,i,i-3,c.l[i/3-1]);A[i]+=P[i]-x;A[i+1]+=P[i+1]-y;A[i+2]+=P[i+2]-z;} // el empujón no la estira
}
/* el paño entre dos cadenas también choca con las piernas: sin esto, corriendo, la pantorrilla salía por el medio de la tela.
   Puntos de muestra: [fila, u entre a y b, v entre la fila de arriba y esta, y por cada cápsula de pierna cuánto no puede acercarse] */
const PIERNAS=[2,3,4,5],CAP_CULATA=TRAJE_CAPS.length;
function _trajePano(a,b,m,X,reposo){
  const Q=[],p=[0,0,0];
  for(let i=1;i<m;i++)for(const v of [0.5,1])for(const u of [0,0.25,0.5,0.75,1]){
    if(v===1&&(u===0||u===1))continue; // ese es el punto de la cadena: lo ve _trajeAta
    for(let j=0;j<3;j++)p[j]=lerp(lerp(X(a,i-1)[j],X(b,i-1)[j],u),lerp(X(a,i)[j],X(b,i)[j],u),v);
    Q.push([i,u,v,...PIERNAS.map(c=>Math.min(TRAJE_CAPS[c][4]+a.k.pano,Math.max(0.03,_capDist(p[0],p[1],p[2],reposo[c])-0.004))),0.075]);}
  return Q;
}
function _trajeEn(o,g,v){_tv.copy(v).applyMatrix4(g.matrixWorld);o[0]=_tv.x;o[1]=_tv.y;o[2]=_tv.z;}
const _tf=[0,0,0],_W=[0,0,0];
/* viento de la calle (m/s), el mismo para todos: sopla en una dirección que cambia despacio, en ráfagas. t: segundos */
function trajeViento(t,o=_W){
  const techo=typeof inInt!=="undefined"&&inInt?0.1:1,raf=0.5+0.28*Math.sin(t*0.53)+0.16*Math.sin(t*1.31+1)+0.06*Math.sin(t*3.7+2),a=0.7+0.5*Math.sin(t*0.11)+0.25*Math.sin(t*0.37);
  const f=CONFIG.trajes.viento*raf*techo;o[0]=f*Math.cos(a);o[1]=0;o[2]=f*Math.sin(a);o.raf=CONFIG.trajes.viento>0?(0.35+0.65*raf)*techo:0;return o;
}
// la culata del arma larga en la mano: corriendo cruza por debajo del faldón. Sin arma, o con una corta, nada
function _trajeCulata(K,C){
  if(!K.armaG||!K.armaG.visible||!K.gunM.visible||!ARMAS[K.arma]||ARMAS[K.arma].ranura!=="principal"||!C.par.some(p=>p.Q))return null;
  const c=C.culata||(C.culata=new Float64Array(6)),z=K.armaG.userData.fin||(K.armaG.userData.fin=_trajeFin(K.armaG));
  _trajeEn(_tf,K.gunM,_te.set(0,0,0.06));c[0]=_tf[0];c[1]=_tf[1];c[2]=_tf[2];_trajeEn(_tf,K.gunM,_te.set(0,-0.06,z));c[3]=_tf[0];c[4]=_tf[1];c[5]=_tf[2];return c;
}
const _trajeFin=g=>{let z=0.1;const i=g.parent.matrixWorld.clone().invert(),m=new THREE.Matrix4();g.traverse(o=>{if(!o.geometry)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();z=Math.max(z,o.geometry.boundingBox.clone().applyMatrix4(m.multiplyMatrices(i,o.matrixWorld)).max.z);});return z;};
// un cuadro. K: cuerpo ya puesto en su postura
function trajeFisica(K,dt){
  const C=K.cuelga;if(!C||!K.player.visible||!(dt>0))return;
  if(K!==CUERPO&&typeof camera!=="undefined"&&K.player.parent===scene&&K.player.position.distanceToSquared(camera.position)>CONFIG.trajes.lejos**2){if(C.listo){C.listo=false;for(const c of C.L)for(const g of c.G)g.quaternion.set(0,0,0,1);}return;}
  K.player.updateMatrixWorld(true);
  const G=C.gr||(C.gr=PR.grupos(K)),piso=(K.piso??K.player.matrixWorld.elements[13])+0.015;
  TRAJE_CAPS.forEach(([a,pa,b,pb],i)=>{const c=C.caps[i];_trajeEn(_tf,G[a],_te.set(...pa));c[0]=_tf[0];c[1]=_tf[1];c[2]=_tf[2];_trajeEn(_tf,G[b],_te.set(...pb));c[3]=_tf[0];c[4]=_tf[1];c[5]=_tf[2];});
  C.caps[CAP_CULATA]=_trajeCulata(K,C);if(C.bulto){C.bulto.m=G.pack.matrixWorld;C.bulto.inv.copy(C.bulto.m).invert();}
  let salto=!C.listo;
  for(const c of C.L){c.p.getWorldQuaternion(c.pq);for(let i=0;i<c.n;i++){_tv.copy(c.r[i]).applyMatrix4(c.p.matrixWorld);c.R[i*3]=_tv.x;c.R[i*3+1]=_tv.y;c.R[i*3+2]=_tv.z;}
    if(Math.hypot(c.R[0]-c.P[0],c.R[1]-c.P[1],c.R[2]-c.P[2])>1.5)salto=true;} // reaparición o ascensor: se acomoda de una vez
  if(salto){for(const c of C.L){c.P.set(c.R);c.A.set(c.R);}C.listo=true;C.acc=0;}
  C.acc=Math.min(C.acc+dt,0.05);const h=1/60,N=Math.floor(C.acc/h+1e-6);C.acc-=N*h;
  for(let s=0;s<N;s++){C.t+=h;trajeViento(C.t);for(const c of C.L)_trajeAire(c,C,h,1/(N-s));
    for(let it=0;it<4;it++){for(const p of C.par){_trajeUne(p);if(p.Q)_trajeCubre(p,C.caps);}for(const c of C.L){_trajeAta(c,C,piso);if(C.bulto&&c.T.t==="cinta")_trajeBulto(c,C.bulto);}}
    for(const c of C.L){if(c.toca)_trajeAquieta(c,c.toca,0.9);if(c.roza)_trajeAquieta(c,c.roza,0.5);}}
  TRAJE.onda.value.set(performance.now()/1000%1000,_W.raf||0);
  const u=clamp(C.acc/h,0,1);for(const c of C.L)_trajeGira(c,u,(c.toca||c.roza&&C.bulto)&&!salto?1-Math.exp(-dt*35):1); // entre paso y paso se dibuja el punto intermedio: a 120 o 144 Hz no tiembla
}
// peso, aire, roce y vuelta a la forma
function _trajeAire(c,C,h,u){
  const {P,A,R,n,k}=c;
  if(c.f)_trajeEn(c.fin||(c.fin=[0,0,0]),c.f,c.fr);
  const vx=(R[0]-P[0])*u,vy=(R[1]-P[1])*u,vz=(R[2]-P[2])*u;
  for(let j=0;j<3;j++)A[j]=P[j];P[0]+=vx;P[1]+=vy;P[2]+=vz;
  for(let i=1;i<n;i++){const q=i*3;
    let x=clamp(P[q]-A[q],-0.3,0.3),y=clamp(P[q+1]-A[q+1],-0.3,0.3),z=clamp(P[q+2]-A[q+2],-0.3,0.3);
    A[q]=P[q];A[q+1]=P[q+1];A[q+2]=P[q+2];
    // aire que pasa por la tela: el viento menos lo que ella se mueve. Mientras más rápido pasa, más flamea
    const s=c.v?1:0,ax=_W[0]*s-x/h,ay=-y/h,az=_W[2]*s-z/h,V=Math.hypot(ax,ay,az),t=C.t*(5+Math.min(9,V))+c.fase-i*1.1,fl=c.v?Math.min(V,9)*0.3*Math.sin(t)*i/n:0,fv=c.v?Math.min(V,9)*0.16*Math.sin(t*0.73+1.7)*i/n:0,e=k.aire*h*h,il=1/(Math.hypot(ax,az)||1);
    x+=(ax-az*il*fl)*e;y+=(ay*(k.sube??1)+fv)*e-9.8*c.g*(k.peso||1)*h*h;z+=(az+ax*il*fl)*e;
    if(k.sube)y=Math.min(y,vy+0.6*h); // al bajar la cabeza de golpe la cinta queda atrás, pero baja con ella: no se para como antena
    // roce propio, respecto de cómo se mueve el cuerpo del que cuelga: quita la gelatina sin frenar la carrera
    P[q]+=x+(vx-x)*k.roce;P[q+1]+=y+(vy-y)*k.roce;P[q+2]+=z+(vz-z)*k.roce;
    const f=k.forma*(1.2-i/n);P[q]+=(R[q]-P[q])*f;P[q+1]+=(R[q+1]-P[q+1])*f;P[q+2]+=(R[q+2]-P[q+2])*f;}
}
// dos cadenas hermanas: la tela se puede plegar entre ellas, pero no estirar
function _trajeUne({a,b,D}){
  for(let i=0;i<D.length;i++){const q=(i+1)*3,x=b.P[q]-a.P[q],y=b.P[q+1]-a.P[q+1],z=b.P[q+2]-a.P[q+2],l=Math.hypot(x,y,z)||1e-6,m=l>D[i]*1.03?D[i]*1.03:l<D[i]*0.7?D[i]*0.7:0;
    if(!m)continue;const e=(l-m)/l*0.45;a.P[q]+=x*e;a.P[q+1]+=y*e;a.P[q+2]+=z*e;b.P[q]-=x*e;b.P[q+1]-=y*e;b.P[q+2]-=z*e;}
}
// la pierna empuja el paño siempre hacia afuera, también si de un cuadro a otro alcanzó a pasar al otro lado. De a 12 mm por vuelta: de una vez, el ruedo pegaba saltos
function _trajeCubre({a,b,Q},caps){
  const A=a.P,B=b.P;
  for(const q of Q){const i=q[0]*3,h=i-3,u=q[1],v=q[2],w=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v];
    for(let j=0;j<=PIERNAS.length;j++){const r=q[3+j],cap=caps[j<PIERNAS.length?PIERNAS[j]:CAP_CULATA];if(!cap)continue;
      const x=A[h]*w[0]+B[h]*w[1]+A[i]*w[2]+B[i]*w[3],y=A[h+1]*w[0]+B[h+1]*w[1]+A[i+1]*w[2]+B[i+1]*w[3],z=A[h+2]*w[0]+B[h+2]*w[1]+A[i+2]*w[2]+B[i+2]*w[3];
      const l=_capDist(x,y,z,cap);if(l>=r||l<1e-5)continue;
      const N=_tw.copy(a.N[q[0]]).lerp(b.N[q[0]],u).normalize().applyQuaternion(a.pq),d=_tv.dot(N);
      if(d<0)_tv.addScaledVector(N,-2*d);
      const e=Math.min(d<0?r+l:r-l,0.012)/l/(w[0]*w[0]+w[1]*w[1]+w[2]*w[2]+w[3]*w[3])*0.6,t=q[0];a.toca[t]=b.toca[t]=1;if(t>1)a.toca[t-1]=b.toca[t-1]=1;
      for(let k=0;k<3;k++){const g=_tv.getComponent(k)*e;if(h){A[h+k]+=g*w[0];B[h+k]+=g*w[1];}A[i+k]+=g*w[2];B[i+k]+=g*w[3];}}}
}
// lo que la pierna tocó en este paso queda andando con el cuerpo y no rebota; y lo que se dibuja llega de a poco: sin esto el ruedo temblaba
function _trajeAquieta(c,toca,q){
  const {P,A}=c,n=c.n*3;
  for(let i=3;i<n;i++){const v=P[i%3]-A[i%3];if(toca[i/3|0])A[i]=P[i]-v-(P[i]-A[i]-v)*(1-q);}
  toca.fill(0);
}
// afuera del cuerpo y del piso, cada tramo con su largo y sin doblarse más que su tope
function _trajeAta(c,C,piso){
  const {P,A,R,n,q,k}=c;
  if(c.f){const m=(n-1)*3;P[m]=c.fin[0];P[m+1]=c.fin[1];P[m+2]=c.fin[2];for(let i=n-2;i>0;i--)_trajeLargo(P,i*3,(i+1)*3,c.l[i]);}
  for(let i=1;i<n;i++){const m=i*3,rad=c.rad[i],x0=P[m],y0=P[m+1],z0=P[m+2];
    if(q.c)for(let b=0;b<C.caps.length;b++){const r=rad[b];if(!r)continue;const l=_capDist(P[m],P[m+1],P[m+2],C.caps[b]);
      if(l<r&&l>1e-5){let e=(r-l)/l;if(c.toca&&b>1&&b<6){const N=_tw.copy(c.N[i]).applyQuaternion(c.pq),d=_tv.dot(N);if(d<0){_tv.addScaledVector(N,-2*d);e=(r+l)/l;}e=Math.min(e,0.012/l);c.toca[i]=1;} // el mismo lado que en _trajeCubre: si no, se lo pelean y el ruedo va y viene
        P[m]+=_tv.x*e;P[m+1]+=_tv.y*e;P[m+2]+=_tv.z*e;}}
    // una tela modelada por fuera del cuerpo (y de la mochila) no se mete hacia adentro: arriba casi nada, en el ruedo algo más para que caiga a plomo (suelta: no aplica, para cuerpos que se doblan entero y la tela tiene que colgar)
    if(c.N&&!k.suelta){const N=c.nw.copy(c.N[i]).applyQuaternion(c.pq),t=i/(n-1),capa=c.T.t==="capa",f=(P[m]-R[m])*N.x+(P[m+1]-R[m+1])*N.y+(P[m+2]-R[m+2])*N.z+(capa?0.1*t*t*t-0.025:0.004+0.1*t*t);if(f<0){P[m]-=N.x*f;P[m+1]-=N.y*f;P[m+2]-=N.z*f;}
      // la parte alta de una capa va apoyada en el bolso: casi no corre de lado (si no, lo que hay debajo asoma); el ruedo sí
      if(capa){const T=_tv.set(1,0,0).applyQuaternion(c.pq),e=(P[m]-R[m])*T.x+(P[m+1]-R[m+1])*T.y+(P[m+2]-R[m+2])*T.z,q=e-clamp(e,-0.01-0.5*t*t,0.01+0.5*t*t);if(q){P[m]-=T.x*q;P[m+1]-=T.y*q;P[m+2]-=T.z*q;}}}
    if(P[m+1]<piso)P[m+1]=piso;
    if(k.calma){A[m]+=(P[m]-x0)*k.calma;A[m+1]+=(P[m+1]-y0)*k.calma;A[m+2]+=(P[m+2]-z0)*k.calma;} // el cuerpo la aparta, no la lanza
    _trajeLargo(P,m,m-3,c.l[i-1]);if(k.dobla&&i>1)_trajeDobla(c,i,k.dobla);
    _tu.set(R[m]-R[m-3],R[m+1]-R[m-2],R[m+2]-R[m-1]);const L=_tu.length();_tu.divideScalar(L||1);_tv.set(P[m]-P[m-3],P[m+1]-P[m-2],P[m+2]-P[m-1]).normalize();
    const a=Math.acos(clamp(_tu.dot(_tv),-1,1));if(a>k.tope){_tw.crossVectors(_tu,_tv);if(_tw.lengthSq()>1e-9){_tu.applyAxisAngle(_tw.normalize(),k.tope).multiplyScalar(c.l[i-1]);P[m]=P[m-3]+_tu.x;P[m+1]=P[m-2]+_tu.y;P[m+2]=P[m-1]+_tu.z;}}}
}
// una cinta se curva, no se quiebra: el tramo i no se aparta del anterior más que "tope" respecto de cómo iban en reposo
function _trajeDobla(c,i,tope){
  const {P,R,l}=c,m=i*3,a=m-3,b=m-6;
  _tq.setFromUnitVectors(_tu.set(R[a]-R[b],R[a+1]-R[b+1],R[a+2]-R[b+2]).normalize(),_tv.set(P[a]-P[b],P[a+1]-P[b+1],P[a+2]-P[b+2]).normalize());
  _tu.set(R[m]-R[a],R[m+1]-R[a+1],R[m+2]-R[a+2]).normalize().applyQuaternion(_tq);_tv.set(P[m]-P[a],P[m+1]-P[a+1],P[m+2]-P[a+2]).normalize();
  if(Math.acos(clamp(_tu.dot(_tv),-1,1))<=tope)return;_tw.crossVectors(_tu,_tv);if(_tw.lengthSq()<1e-9)return;
  _tu.applyAxisAngle(_tw.normalize(),tope).multiplyScalar(l[i-1]);P[m]=P[a]+_tu.x;P[m+1]=P[a+1]+_tu.y;P[m+2]=P[a+2]+_tu.z;
}
// deja el punto k a la distancia L del punto o
function _trajeLargo(P,k,o,L){const x=P[k]-P[o],y=P[k+1]-P[o+1],z=P[k+2]-P[o+2],l=Math.hypot(x,y,z)||1e-6,e=L/l;P[k]=P[o]+x*e;P[k+1]=P[o+1]+y*e;P[k+2]=P[o+2]+z*e;}
function _trajeGira(c,u,s){
  const {P,A}=c,e=j=>A[j]+(P[j]-A[j])*u;c.p.getWorldQuaternion(_tq);
  for(let i=0;i<c.n-1;i++){const k=i*3;
    _tv.set(e(k+3)-e(k),e(k+4)-e(k+1),e(k+5)-e(k+2)).applyQuaternion(_tq2.copy(_tq).invert()).normalize();
    const Q=c.G[i].quaternion;if(s<1)Q.slerp(_tq2.setFromUnitVectors(_tu.copy(c.d[i]).normalize(),_tv),s);else Q.setFromUnitVectors(_tu.copy(c.d[i]).normalize(),_tv);_tq.multiply(Q);}
}

/* ---- onda fina del paño ---- cada vértice sabe cuánto ondula (cvTela): nada arriba, donde está cosida, y lo de su tela en el ruedo. Sale de los pesos, sin nada extra en el modelo */
function trajeOnda(g){
  const u=g.userData,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,n=g.attributes.position.count,o=new Float32Array(n),F=u.huesos.map(()=>0);
  for(const q of u.extras.cuelgan||[]){const t=telaDe(_telaNombre(q)).t;if(t)q.h.forEach((h,i)=>{F[u.huesos.indexOf(h)]=CONFIG.trajes.telas[t].onda*((i+0.6)/q.h.length)**1.3;});}
  for(let i=0;i<n;i++){let s=0,t=0;for(let k=0;k<4;k++){const w=sw.array[i*4+k];t+=w;s+=w*F[si.array[i*4+k]];}o[i]=s/(t||1);}
  g.setAttribute("cvTela",new THREE.BufferAttribute(o,1));return g;
}
// hacia afuera del cuerpo (igual para las dos caras del paño, así no se separan), con la luz acompañando a la onda
const TRAJE_ONDA_GLSL=s=>"attribute float cvTela;\nuniform vec2 cvOnda;\n"+s
  .replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
 vec3 cvD=normalize(vec3(position.x,0.,position.z)+vec3(0.,0.,1e-4));float cvA=cvTela*cvOnda.y;
 float cvF=position.y*13.+position.x*9.+cvOnda.x*5.3,cvG=position.y*7.-position.x*21.+cvOnda.x*3.1;
 objectNormal=normalize(objectNormal-dot(objectNormal,cvD)*cvA*(cos(cvF)*vec3(9.,13.,0.)+.6*cos(cvG)*vec3(-21.,7.,0.)));`)
  .replace("#include <begin_vertex>","#include <begin_vertex>\n transformed+=cvD*cvA*(sin(cvF)+.6*sin(cvG));");
