/* Metrorunners · js/juego/cejas.js — cejas de pelo en las cabezas nuevas: mechoncitos que nacen en la piel, siguen el arco que dibuja caras.js y se acuestan hacia la sien.
   La pintura de caras.js queda debajo como sombra. Van en la misma malla que las hebras del pelo (peloArma), así que se guardan de lejos junto con él. Medidas: CONFIG.caras.cejas.
   Script clásico; va después de caras.js. */
"use strict";
function cejasNacen(g,id){
  const u=g.userData.cabeza;if(!u)return;
  const U=caraDe(id);if(!U)return;
  const D=CABEZA.d,B=CONFIG.caras.cejas,nino=CONFIG.caras.de[id].edad<15,fin0=Math.pow(U.caA.value.x,0.6)*(nino?0.7:1),fino=Math.max(B.fina,fin0),ralo=Math.min(1,fin0/fino), // una ceja delgada tiene menos pelos, no los mismos apretados en una raya
    arco=U.caA.value.y,P=g.attributes.position.array,C=g.attributes.cvCara.array,I=g.index.array,v=(x,y,z)=>new THREE.Vector3(x,y,z);
  let s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,5)&0x7fffffff||1;const az=()=>(s=s*16807%2147483647)/2147483647,W=0.0015,cara=new Map(),k=(x,y)=>Math.round(x/W)*1000+Math.round(y/W);
  const T=[],ar=[],a=v(),b=v(),c=v();let S=0;
  for(let t=0;t<I.length;t+=3){
    const L=[I[t],I[t+1],I[t+2]];if(L.some(i=>i<u.desde||i>=u.desde+D.nv||D.tipo[i-u.desde]||C[i*4+2]<0.02))continue;
    const q=L.map(i=>C[i*4]),h=L.map(i=>C[i*4+1]);if(Math.min(...h)>1.53||Math.max(...h)<1.475||Math.abs(q[0])>0.075)continue;
    a.fromArray(P,L[0]*3);b.fromArray(P,L[1]*3);c.fromArray(P,L[2]*3);
    const n=Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/W*1.5);
    for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const e=i/n,f=j/n,o=1-e-f,z=a.z*o+b.z*e+c.z*f,m=k(a.x*o+b.x*e+c.x*f,a.y*o+b.y*e+c.y*f);if(!(cara.get(m)<z))cara.set(m,z);}
    T.push({p:[a.clone(),b.clone(),c.clone()],q,h,n:b.clone().sub(a).cross(c.clone().sub(a)).normalize()});S+=b.clone().sub(a).cross(c.clone().sub(a)).length()/2;ar.push(S);
  }
  if(!T.length)return;
  const alto=(x,y)=>{let z=0,n=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const h=cara.get(k(x+i*W,y+j*W));if(h!==undefined){z+=h;n++;}}return n?z/n:null;};
  const lleno=peloLleno(),pos=[],nor=[],uv=[],col=[],ski=[],ix=[],pena=[],hu=g.userData.huesos.indexOf("head"),{x:cR,y:cG,z:cB}=U.caC.value,PA=2,cla=0.86-0.08*clamp((cR+cG+cB)/1.5,0,1);let hechas=0;
  for(let m=0;m<B.hebras*400&&hechas<B.hebras*(nino?0.62:0.78)*ralo;m++){
    const q=az()*S;let i=0,hi=ar.length-1;while(i<hi){const e=i+hi>>1;ar[e]<q?i=e+1:hi=e;}
    const t=T[i];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const o=1-e-f,x=t.q[0]*o+t.q[1]*e+t.q[2]*f,y=t.h[0]*o+t.h[1]*e+t.h[2]*f;
    // mismo arco y mismo grosor que la ceja pintada (caras.js, «cejas»)
    const w=(Math.abs(x)-0.0105)/0.0455;if(w<-0.05||w>(nino?0.8:0.97))continue;
    const ce=1.4985+0.0115*w-(0.0085+0.0016*arco)*w*w+0.0022*arco*w,th=0.0046*fino*(1-0.6*w)*clamp((w+0.12)/0.16,0.3,1)*(0.45+0.55*clamp((1.1-w)/0.4,0,1)),di=(y-ce)/th;
    const cp=_ctxS(0.5,0.95,w);if(di<-1.1-0.25*cp||di>0.5+0.2*cp||az()<0.82*(1-clamp((w+0.05)/0.24,0,1))||az()<0.75*cp)continue; // nacen abajo y en medio; ralas junto a la nariz
    const p=t.p[0].clone().multiplyScalar(o).addScaledVector(t.p[1],e).addScaledVector(t.p[2],f),sx=Math.sign(p.x)||1,acu=suave(clamp(w/0.35,0,1)),cae=suave(clamp(w/0.55,0,1));
    const d=v(sx*(0.35+0.65*acu),1-1.12*cae-0.35*di,0).normalize(),lar=(B.largo[0]+az()*(B.largo[1]-B.largo[0]))*(0.72+0.28*acu)*(1-0.4*cp),an=B.ancho*(0.55+0.45*ralo)*(0.7+0.6*az())*(1-0.35*w)*(0.7+0.3*acu);
    const gi=(az()-0.5)*(0.35+0.35*cp),gx=d.x;d.x=gx*Math.cos(gi)-d.y*Math.sin(gi);d.y=gx*Math.sin(gi)+d.y*Math.cos(gi);
    const fila=[];for(let j=0;j<=PA;j++){const z=alto(p.x,p.y);fila.push(v(p.x,p.y,(z===null?fila.length?fila[fila.length-1].z:p.z:z)-B.alza*(j?0.5+0.5*j/PA:-0.3)));p.x+=d.x*lar/PA;p.y+=d.y*lar/PA;d.y-=0.12;d.normalize();}
    const [px,py]=cejaPena(x,y);for(let j=0;j<(PA+1)*2;j++)pena.push(px,py);
    const i0=pos.length/3,va=(0.8+az()*0.45)*(1+0.7*(1-ralo)),cl=0.02*(1-acu*0.4),l=v(-d.y,d.x,0),N=t.n.z>0?t.n.clone().negate():t.n;
    fila.forEach((r,j)=>{const h=j/PA;const a2=an*(1-0.85*h*h)/2;for(const z of [-1,1]){const X=r.x+l.x*a2*z,Y=r.y+l.y*a2*z,Z=alto(X,Y);pos.push(X,Y,Z===null?r.z:Math.min(r.z,Z-B.alza*0.3*j));nor.push(N.x,N.y,N.z);uv.push(lleno[0],lleno[1]);col.push(cR*va*cla+cl,cG*va*cla+cl*0.7,cB*va*cla+cl*0.55);ski.push(hu,0,0,0);}if(j){const q=i0+j*2;ix.push(q-2,q-1,q,q-1,q+1,q);}});
    hechas++;
  }
  const desde=g.userData.pelo?g.userData.pelo.attributes.position.count:0;peloSuma(g,{pos,nor,uv,col,ski,ix});
  if(g.userData.pelo)g.userData.pelo.userData.cejas={desde,base:Float32Array.from(pos),pena:Float32Array.from(pena),k:0};
}
// cuánto se mueve la ceja con la pena entera (m), en la cara de base: la punta de adentro sube y se junta, la de afuera cae. CAB_V2 mueve igual la piel de abajo
function cejaPena(x,y){const w=(Math.abs(x)-0.0105)/0.0455,b=Math.exp(-(((y-1.499)/0.014)**2)),d=1-_ctxS(0,0.62,w);return [-Math.sign(x)*0.0016*d*_ctxS(0,0.009,Math.abs(x))*b,(0.0062*d-0.0016*_ctxS(0.45,1,w))*b];}
// lleva las hebras de las cejas del cuerpo K a la pena k (0 a 1). Solo escribe cuando cambia
function cejasMueve(K,k){
  if(k===K.cejaK)return;let G=null;K.player.traverse(m=>{if(m.isMesh&&m.userData.pelo&&m.geometry.userData.cejas)G=m.geometry;});K.cejaK=k;if(!G)return;
  const C=G.userData.cejas,A=G.attributes.position;if(C.k===k)return;C.k=k;for(let i=0;i<C.pena.length/2;i++)A.setXY(C.desde+i,C.base[i*3]+C.pena[i*2]*k,C.base[i*3+1]+C.pena[i*2+1]*k);
  A.clearUpdateRanges();A.addUpdateRange(C.desde*3,C.base.length);A.needsUpdate=true;
}
// suma hebras a la malla de pelo de la persona, o la crea
function peloSuma(g,N){
  const V=g.userData.pelo;if(!V)return peloArma(g,N);
  const A=V.attributes,mas=(x,y)=>Array.from(x.array).concat(y),n=A.position.count;
  const J={pos:mas(A.position,N.pos),nor:mas(A.normal,N.nor),uv:mas(A.uv,N.uv),col:mas(A.color,N.col),ski:mas(A.skinIndex,N.ski),ix:Array.from(V.index.array).concat(N.ix.map(i=>i+n))};V.dispose();peloArma(g,J);if(V.userData.cejas)g.userData.pelo.userData.cejas=V.userData.cejas;
}
/* el nacimiento del pelo en la frente y las sienes: pelitos que salen de la piel delante del corte y se meten bajo él. Sin ellos el borde parece cortado a tijera.
   cvFoto.z dice a cuántos metros está el pelo de cada punto de la piel: nacen donde es poco y van hacia donde baja */
function nacimientoPelos(g,id){
  const u=g.userData.cabeza,F=g.attributes.cvFoto;if(!u||!F||!corteDe(id))return;
  const D=CABEZA.d,B=CONFIG.caras.nace,LA=B.lado[g.userData.corte?.n],P=g.attributes.position.array,C=g.attributes.cvCara.array,I=g.index.array,v=()=>new THREE.Vector3(),T=[],ar=[];let S=0;
  let s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,9)&0x7fffffff||1;const az=()=>(s=s*16807%2147483647)/2147483647;
  for(let t=0;t<I.length;t+=3){
    const L=[I[t],I[t+1],I[t+2]];if(L.some(i=>i<u.desde||i>=u.desde+D.nv||D.tipo[i-u.desde]))continue;
    const r=L.map(i=>F.getZ(i)),x=Math.abs(C[L[0]*4]),y=C[L[0]*4+1];const sien=y<1.49||x>0.066&&y<1.515,ha=sien&&LA?.hasta||B.hasta;if(Math.min(...r)>ha||Math.max(...r)>0.05||C[L[0]*4+2]<0.0)continue;if(sien&&(!LA||x<0.06||L.some(i=>C[i*4+1]<LA.y)||C[L[0]*4+2]<(LA.fondo||0.012)))continue;
    const [a,b,c]=L.map(i=>v().fromArray(P,i*3)),e=b.clone().sub(a),f=c.clone().sub(a),n=e.clone().cross(f),dos=n.length();if(dos<1e-9)continue;n.divideScalar(dos);
    const d=f.clone().cross(n).multiplyScalar(r[1]-r[0]).add(n.clone().cross(e).multiplyScalar(r[2]-r[0])).divideScalar(-dos);if(d.length()<(sien?0.15:0.35))continue; // hacia el pelo
    d.normalize();if(sien)d.multiplyScalar(0.5).add(new THREE.Vector3(0,-0.25,1)).addScaledVector(n,-d.dot(n)).normalize(); // en la sien va peinado hacia atrás
    T.push({a,e,f,n,d,r,ha});S+=dos/2*(sien?LA.tupe:1);ar.push(S);
  }
  if(!T.length)return;
  const pos=[],nor=[],uv=[],col=[],ski=[],ix=[],hu=g.userData.huesos.indexOf("head"),h=cabezaDe(id,g).cabH.value,lleno=peloLleno(),NH=LA?LA.hebras:B.hebras;let hechas=0;
  for(let m=0;m<NH*30&&hechas<NH;m++){
    const q=az()*S;let i=0,hi=ar.length-1;while(i<hi){const e=i+hi>>1;ar[e]<q?i=e+1:hi=e;}
    const t=T[i];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const r=t.r[0]*(1-e-f)+t.r[1]*e+t.r[2]*f;if(az()>Math.pow(Math.max(0,1-r/t.ha),1.3))continue;
    const p=t.a.clone().addScaledVector(t.e,e).addScaledVector(t.f,f),d=t.d.clone().applyAxisAngle(t.n,(az()-0.5)*0.9),l=t.n.clone().cross(d),lar=r+B.largo[0]+az()*(B.largo[1]-B.largo[0]),an=B.ancho*(0.7+0.6*az())/2,i0=pos.length/3,va=0.8+az()*0.5;
    for(let j=0;j<2;j++){const an2=an*(j?1:0.25),o=p.clone().addScaledVector(d,j*lar).addScaledVector(t.n,j?-0.0011:0.0003);for(const z of [-1,1]){pos.push(o.x+l.x*an2*z,o.y+l.y*an2*z,o.z+l.z*an2*z);nor.push(t.n.x,t.n.y,t.n.z);uv.push(lleno[0],lleno[1]);col.push(h.x*va,h.y*va,h.z*va);ski.push(hu,0,0,0);}}
    ix.push(i0,i0+1,i0+2,i0+1,i0+3,i0+2);hechas++;
  }
  peloSuma(g,{pos,nor,uv,col,ski,ix});
}
/* patillas: en los cortes cortos la lámina termina de un tajo sobre la oreja. Pelos cortos en la piel, por delante de ella, que bajan, se angostan y se ralean. Medidas en la cara de base (cvCara) */
function patillaPelos(g,id){
  const u=g.userData.cabeza,K=g.userData.corte,V=CONFIG.caras.patilla.vello,ve=K&&V.de.includes(K.n),B=ve?{...CONFIG.caras.patilla,...V}:CONFIG.caras.patilla;if(!u||!K||!B.de.includes(K.n)||!ve&&(CONFIG.caras.de[id].sexo!=="m"||CONFIG.caras.de[id].edad<15))return; // vello: con el pelo tomado, solo unos pelitos finos bajo el filo
  const D=CABEZA.d,P=g.attributes.position.array,C=g.attributes.cvCara.array,I=g.index.array,v=()=>new THREE.Vector3(),T=[],ar=[],[y1,y0]=B.alto;let S=0,hechas=0;
  for(let t=0;t<I.length;t+=3){const L=[I[t],I[t+1],I[t+2]];if(L.some(i=>i<u.desde||i>=u.desde+D.nv||D.tipo[i-u.desde]||Math.abs(C[i*4])>0.0785))continue;
    const q=L.map(i=>C.slice(i*4,i*4+3));if(q.every(c=>c[2]<B.oreja)||q.every(c=>c[2]>B.oreja+B.ancho[0]*1.3)||q.every(c=>c[1]<y0)||q.every(c=>c[1]>y1)||Math.abs(q[0][0])<0.05)continue;
    const [a,b,c]=L.map(i=>v().fromArray(P,i*3)),e=b.clone().sub(a),f=c.clone().sub(a),n=e.clone().cross(f),dos=n.length();if(dos<1e-9)continue;T.push({a,e,f,q,n:n.divideScalar(dos)});ar.push(S+=dos/2);}
  if(!T.length)return;
  // las raíces pintadas llegan hasta donde hay pelos: sobre piel lisa la patilla eran rayas sueltas
  {const F=g.attributes.cvFoto;for(let i=0;i<D.nv;i++){const j=(u.desde+i)*4,x=Math.abs(C[j]);if(D.tipo[i]||x<0.05||x>0.0785)continue;const w=(y1-C[j+1])/(y1-y0),z=(C[j+2]-B.oreja)/(B.ancho[0]+(B.ancho[1]-B.ancho[0])*Math.pow(clamp(w,0,1),0.55));if(w<-0.2||w>1.1||z<-0.1||z>1.5)continue;
    const m=(1-_ctxS(0.55,1.1,w))*(1-_ctxS(0.85,1.5,z))*B.raiz;F.setZ(u.desde+i,Math.min(F.getZ(u.desde+i),0.026-0.023*m));}}
  let s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,33)&0x7fffffff||1;const az=()=>(s=s*16807%2147483647)/2147483647;
  const pos=[],nor=[],uv=[],col=[],ski=[],ix=[],hu=g.userData.huesos.indexOf("head"),h=cabezaDe(id,g).cabH.value,lleno=peloLleno(),PA=2;
  for(let m=0;m<B.hebras*30&&hechas<B.hebras;m++){
    const q=az()*S;let i=0,hi=ar.length-1;while(i<hi){const e=i+hi>>1;ar[e]<q?i=e+1:hi=e;}
    const t=T[i];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const co=k=>t.q[0][k]*(1-e-f)+t.q[1][k]*e+t.q[2][k]*f,w=(y1-co(1))/(y1-y0),z=(co(2)-B.oreja)/(B.ancho[0]+(B.ancho[1]-B.ancho[0])*Math.pow(w,0.55));
    if(w<0||w>1||z<0||z>1.25||az()>(1-_ctxS(0.45,1,w))*(1-_ctxS(0.75,1.25,z)))continue;
    const p=t.a.clone().addScaledVector(t.e,e).addScaledVector(t.f,f),d=v().set(0,-1,B.atras+B.peina*(1-_ctxS(0.05,0.75,w))*(0.7+0.6*az())+(az()-0.5)*0.5);d.addScaledVector(t.n,-d.dot(t.n)).normalize();
    const l=t.n.clone().cross(d),su=w>B.monta[4]&&w<B.monta[0]&&z<0.55&&az()<B.monta[1]?0.3+0.7*az():0,lar=(B.largo[0]+az()*(B.largo[1]-B.largo[0]))*(1-0.4*w)+su*B.monta[2],an=B.ancho[2]*(0.7+0.6*az())/2,va=0.6+az()*0.6,i0=pos.length/3;if(su)p.addScaledVector(d,-su*B.monta[2]).addScaledVector(t.n,su*B.monta[3]); // nace encima del filo de la lámina y baja a la piel: sin estos quedaba una repisa recta sobre la patilla
    for(let j=0;j<=PA;j++){const k=j/PA,a2=an*(1-0.75*k*k);for(const z of [-1,1]){pos.push(p.x+l.x*a2*z,p.y+l.y*a2*z,p.z+l.z*a2*z);nor.push(t.n.x,t.n.y,t.n.z);uv.push(lleno[0],lleno[1]);col.push(h.x*va,h.y*va,h.z*va);ski.push(hu,0,0,0);}
      if(j){const q=i0+j*2;ix.push(q-2,q-1,q,q-1,q+1,q);}p.addScaledVector(d,lar/PA).addScaledVector(t.n,su?(0.0006-su*B.monta[3])/PA:j?-0.0001:0.0007);}
    hechas++;
  }
  peloSuma(g,{pos,nor,uv,col,ski,ix});
}
/* melenas con partidura: la lámina del corte termina sobre la frente en un filo quebrado. Hebras largas que nacen en la piel, casi a lo largo del filo, y se peinan hacia el lado por encima del pelo.
   Un mapa redondo alrededor de la cabeza (cada 12 milésimas de radián) dice a cuánto están la piel y el pelo en cada dirección, para que ninguna se hunda ni flote */
function* melenaBorde(g,id){ // por tramos, como gorroFino (cortes.js)
  const u=g.userData.cabeza,K=g.userData.corte,TO=CONFIG.caras.orilla.tomado[K?.n],B=TO?{...CONFIG.caras.orilla,...TO}:CONFIG.caras.orilla;if(!u||!K||!TO&&!B.de.includes(K.n))return; // tomado: sin partidura, todo va hacia atrás
  const D=CABEZA.d,P=g.attributes.position.array,C=g.attributes.cvCara.array,I=g.index.array,O=corteCentro(id),A=0.012,NA=526,NE=190,piel=new Float32Array(NA*NE),pelo=new Float32Array(NA*NE),de=new Int32Array(NA*NE).fill(-1),v=()=>new THREE.Vector3();
  const cel=(x,y,z)=>{const a=Math.floor(Math.atan2(x,z)/A)+NA/2,e=Math.floor(Math.atan2(y,Math.hypot(x,z))/A)+70;return a<0||a>=NA||e<0||e>=NE?-1:e*NA+a;},celda=p=>cel(p.x-O.x,p.y-O.y,O.z-p.z);
  const pinta=(M,a,b,c,i)=>{const n=Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/0.0011)||1;for(let j=0;j<=n;j++)for(let k=0;j+k<=n;k++){const e=(n-j-k)/n,f=j/n,h=k/n,x=a.x*e+b.x*f+c.x*h-O.x,y=a.y*e+b.y*f+c.y*h-O.y,z=a.z*e+b.z*f+c.z*h-O.z,q=cel(x,y,-z),r=Math.sqrt(x*x+y*y+z*z);if(q>=0&&r>M[q]){M[q]=r;if(i!==undefined)de[q]=i;}}};
  const {position:HP,color:HC}=K.g.attributes,J=K.g.index.array,G=[{T:[],ar:[],S:0,n:B.hebras[0]},{T:[],ar:[],S:0,n:B.hebras[1]}],L0=caraLugar(id),mete=(G,a,b,c,r)=>{const e=b.clone().sub(a),f=c.clone().sub(a),n=e.clone().cross(f),dos=n.length();if(dos<1e-9)return;n.divideScalar(dos);if(n.dot(a.clone().sub(O))<0)n.negate();G.T.push({a,e,f,n,r});G.ar.push(G.S+=dos/2);};
  // la partidura: cada mitad traía su luz y se cortaban en una raya. Cerca del medio las dos miran al mismo lado
  const {normal:HN,cvHebra:HH}=K.g.attributes;if(!TO)for(let i=0;i<HP.count;i++){const x=Math.abs(HP.getX(i)-O.x),k=_ctxS(0,B.medio,x);if(k>=1||L0.y(HP.getY(i))<1.5)continue;const n=v().fromBufferAttribute(HN,i);n.x*=k;n.normalize();HN.setXYZ(i,n.x,n.y,n.z);if(HH)HH.setXYZ(i,HH.getX(i)||1,HH.getY(i)*k,HH.getZ(i)*k);}
  for(let t=0;t<J.length;t+=3){if(t%1500===0)yield;const [a,b,c]=[0,1,2].map(k=>v().fromBufferAttribute(HP,J[t+k]));pinta(pelo,a,b,c,J[t]);if(L0.y(a.y)>B.arriba[0]&&a.z<B.arriba[1])mete(G[1],a,b,c);}
  yield;let van=0;for(let t=0;t<I.length;t+=3){const L=[I[t],I[t+1],I[t+2]];if(L.some(i=>i<u.desde||i>=u.desde+D.nv||D.tipo[i-u.desde]))continue;
    if(++van%1500===0)yield;const [a,b,c]=L.map(i=>v().fromArray(P,i*3));pinta(piel,a,b,c);
    const y=C[L[0]*4+1];if(y<B.alto[0]||y>B.alto[1])continue;
    mete(G[0],a,b,c,1);}
  yield; // a cuántas celdas del pelo queda la piel libre, mirando desde afuera: en el centro la lámina flota separada y por distancia no se encontraba el borde
  const N0=Math.round(B.hasta/(A*0.1)),bor=new Uint8Array(NA*NE).fill(99);for(let q=0;q<NA*NE;q++)if(pelo[q]>piel[q])bor[q]=0;
  for(let k=1;k<=N0;k++)for(let q=NA;q<NA*(NE-1);q++)if(bor[q]===99&&[1,-1,NA,-NA].some(d=>bor[q+d]===k-1))bor[q]=k;
  yield;let s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,21)&0x7fffffff||1;const az=()=>(s=s*16807%2147483647)/2147483647;
  const pos=[],nor=[],uv=[],col=[],ski=[],ix=[],hu=g.userData.huesos.indexOf("head"),lleno=peloLleno();
  // el pelo más cercano hacia donde va, para tomarle el color
  const alto=q=>q<0?0:Math.max(piel[q],pelo[q]);
  for(const {T,ar,S,n:NH} of G)for(let m=0,hechas=0;T.length&&m<NH*30&&hechas<NH;m++){
    const q=az()*S;let i=0,hi=ar.length-1;while(i<hi){const e=i+hi>>1;ar[e]<q?i=e+1:hi=e;}
    const t=T[i];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const p=t.a.clone().addScaledVector(t.e,e).addScaledVector(t.f,f),c0=celda(p);if(c0<0)continue;
    // las primeras, en la piel libre; las otras, en la capa de pelo de más afuera
    if(t.r){const r=bor[c0];if(!r||r>N0||az()>Math.pow(1-(r-1)/N0,1.5))continue;}else if(p.distanceTo(O)<pelo[c0]-0.002)continue;
    const x=p.x-O.x,la=Math.min(1,Math.abs(x)/0.06),si=az()<0.5+x/0.012?1:-1;
    // cerca de la partidura sube y se abre; hacia la sien va cayendo a lo largo del borde
    const cos=_ctxS(0.055,0.08,Math.abs(x)),atr=_ctxS(0.02,0.09,p.z);
    const PA=t.r?4:p.z<0?3:2,d=v().set(si*(1-0.8*Math.max(cos,atr)),B.cae[0]+(t.r?0.35:0)+la*(B.cae[1]-B.cae[0])-1.6*Math.max(cos,atr),0.5*(1-atr));if(TO){const k=_ctxS(0.045,0.075,Math.abs(x));d.set(clamp(x/0.022,-1,1)*(1-0.7*k),0.75-0.5*la-0.25*k,0.3+0.9*k);}d.addScaledVector(t.n,-d.dot(t.n)).normalize().applyAxisAngle(t.n,(az()-0.5)*B.abre);const lar=(B.largo[0]+az()*(B.largo[1]-B.largo[0]))*(t.r?0.55+0.45*la:1)*(TO?1-0.65*_ctxS(0.04,0.07,Math.abs(x)):1),W=[p.clone()];if(TO&&az()<_ctxS(0.05,0.074,Math.abs(x)))continue; // tomado: hacia la sien, más cortas y ralas
    const dd=[d.clone()],cur=t.r&&!TO?(0.35+0.45*az())*la+(az()-0.5)*0.25:0; // las de la piel suben desde la raíz y se doblan hacia la sien: rectas parecían bigotes
    for(let j=1;j<=PA;j++){W.push(W[j-1].clone().addScaledVector(d,lar/PA));if(cur){d.y-=cur/PA*2;d.addScaledVector(t.n,-d.dot(t.n)).normalize();}dd.push(d.clone());} // y luego cada punto se lleva a su altura
    const R=W.map(w=>{const x=[0,0.0016,-0.0016].map(k=>alto(celda(w.clone().addScaledVector(d,k))));return Math.max(...x);});if(R.some(x=>!x))continue;
    let h=-1;for(let j=PA;j>0&&h<0;j--){const q=celda(W[j]);if(q>=0)h=de[q];}if(h<0)continue;
    const an=B.ancho*(0.7+0.6*az())/2,va=B.tono[0]+az()*(B.tono[1]-B.tono[0]),al=0.0004+az()*B.alza,i0=pos.length/3;
    for(let j=0;j<=PA;j++){const w=j/PA,o=W[j].clone().sub(O).normalize(),su=j&&j<PA?Math.max(R[j],(R[j-1]+R[j+1])/2):R[j],ra=j?su+al*Math.sin(Math.PI*Math.min(1,w*1.1)):W[0].distanceTo(O)+0.0002,l=o.clone().cross(dd[j]).normalize(),a2=an*(j?1-0.75*w*w:0.4);
      for(const z of [-1,1]){pos.push(O.x+o.x*ra+l.x*a2*z,O.y+o.y*ra+l.y*a2*z,O.z+o.z*ra+l.z*a2*z);nor.push(o.x,o.y,o.z);uv.push(lleno[0],lleno[1]);col.push(HC.getX(h)*va,HC.getY(h)*va,HC.getZ(h)*va);ski.push(hu,0,0,0);}
      if(j){const q=i0+j*2;ix.push(q-2,q-1,q,q-1,q+1,q);}}
    hechas++;
  }
  peloSuma(g,{pos,nor,uv,col,ski,ix});
}
// un punto macizo del dibujo de las hebras: las que son más finas que un pixel van enteras, y el suavizado de bordes las aclara solo
function peloLleno(){
  if(peloLleno.p)return peloLleno.p;const {data,width:w,height:h}=peloHebras().image;
  for(let y=40;y<h-40;y++)for(let x=8;x<w-8;x++){let ok=data[(y*w+x)*4]>150;for(let j=-1;j<2&&ok;j++)for(let i=-1;i<2&&ok;i++)ok=data[((y+j)*w+x+i)*4+3]>235;if(ok)return peloLleno.p=[(x+0.5)/w,(y+0.5)/h];}
  return peloLleno.p=[0.1,0.2];
}
/* flequillo: la lámina del corte termina en un tajo parejo sobre la frente, como un casco. Hebras que nacen más arriba, sobre la lámina, y la pasan cada una a su largo */
function flequilloPelos(g,id){
  const u=g.userData.cabeza,K=g.userData.corte,B=CONFIG.caras.fleco,J=K&&(K.base||K.g);if(K)delete K.base;if(!u||!K||!(K.n in B.de)||u.gorro&&K.n!=="long01"||B.sin.includes(id))return;const Z=B.de[K.n],cor=Z.l||Z,alt=Z.alto||B.alto,la=Z.lado,to=Z.tono||B.tono; // lado: en la melena, el borde que enmarca la cara, en vez de la frente
  const {position:P,normal:N,cvHebra:H,color:C,uv:V}=J.attributes,I=J.index.array,L=caraLugar(id),O=corteCentro(id),ar=[],T=[],v=()=>new THREE.Vector3();let S=0;
  let s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,3)&0x7fffffff||1;const az=()=>(s=s*16807%2147483647)/2147483647;
  for(let t=0;t<I.length;t+=3){const i=I[t],y=L.y(P.getY(i)),x=P.getX(i);if(y<alt[0]||y>alt[1]||(la?P.getZ(i)>la[2]||Math.abs(x)<la[0]||Math.abs(x)>la[1]:P.getZ(i)>-0.05||Math.abs(x)>0.068))continue;const a=v().fromBufferAttribute(P,i),b=v().fromBufferAttribute(P,I[t+1]),c=v().fromBufferAttribute(P,I[t+2]);S+=b.clone().sub(a).cross(c.clone().sub(a)).length()/2*(la?(1-_ctxS(alt[1]-0.045,alt[1],y))*(1-_ctxS(la[2]-0.03,la[2],P.getZ(i))):1+(B.borde-1)*(1-_ctxS(1.525,1.55,y)));ar.push(S);
    // en la melena, hacia donde baja la foto del pelo en ese triángulo: cayendo todas rectas se cruzaban con un peinado hacia atrás
    let g2=null;if(la){const j=I[t+1],k=I[t+2],u1=V.getX(j)-V.getX(i),v1=V.getY(j)-V.getY(i),u2=V.getX(k)-V.getX(i),v2=V.getY(k)-V.getY(i),D=u1*v2-u2*v1;if(Math.abs(D)>1e-9){g2=c.clone().sub(a).multiplyScalar(u1/D).addScaledVector(b.clone().sub(a),-u2/D).normalize();if(g2.y>0)g2.negate();}}
    T.push([a,b,c,i,g2]);} // más tupido en el borde: ahí se veía el canto de la lámina
  if(!T.length)return;
  const pos=[],nor=[],uv=[],col=[],ski=[],ix=[],hu=g.userData.huesos.indexOf("head"),lleno=peloLleno();
  for(let m=0,M=null,NH=Z.n||B.hebras;m<NH;m++){
    if(m%(la?3:B.junta)===0){ // mechones: las hebras vecinas se juntan en la punta y llegan casi al mismo largo
      const q=az()*S;let k=0,hi=ar.length-1;while(k<hi){const e=k+hi>>1;ar[e]<q?k=e+1:hi=e;}
      const [a,b,c,i]=T[k];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const n=v().fromBufferAttribute(N,i),d=v().fromBufferAttribute(H,i);if(T[k][4])d.copy(T[k][4]);else{if(d.y>0)d.negate();d.y-=0.5;}d.addScaledVector(n,-d.dot(n)).normalize().applyAxisAngle(n,(az()-0.5)*(la?0.2:0.4));
      M={i,p:a.clone().multiplyScalar(1-e-f).addScaledVector(b,e).addScaledVector(c,f),n,d,l:n.clone().cross(d),lar:B.largo[0]+Math.pow(az(),1.6)*(B.largo[1]-B.largo[0]),cu:la?(az()-0.5)*0.7:B.barre*(0.5+az())+(az()-0.5)*0.5};
    }
    const PA=la?3:4,i=M.i,co=(az()-0.5)*(la?0.006:B.mechon),atr=la?0:B.entra*az(),lar=M.lar*cor*(0.8+0.3*az())+atr,p=M.p.clone().addScaledVector(M.l,co).addScaledVector(M.d,-atr),n=M.n.clone(),d=M.d.clone().addScaledVector(M.l,-co*(la?0.3:B.punta)/lar).normalize(),an=B.ancho*(0.7+0.6*az())*(la?1:1.3)/2,va=to[0]+az()*(to[1]-to[0]),cu=M.cu+(az()-0.5)*(la?0.3:0.1),i0=pos.length/3;p.addScaledVector(n,0.0006+az()*0.0012);let r=p.distanceTo(O);
    for(let j=0;j<=PA;j++){const w=j/PA,l=n.clone().cross(d).normalize(),a2=an*(1-0.8*w*w);for(const z of [-1,1]){pos.push(p.x+l.x*a2*z,p.y+l.y*a2*z,p.z+l.z*a2*z);nor.push(n.x,n.y,n.z);uv.push(lleno[0],lleno[1]);col.push(C.getX(i)*va,C.getY(i)*va,C.getZ(i)*va);ski.push(hu,0,0,0);}
      if(j){const q=i0+j*2;ix.push(q-2,q-1,q,q-1,q+1,q);}p.addScaledVector(d,lar/PA);const o=p.clone().sub(O);r-=B.baja*w;p.copy(O).addScaledVector(o.normalize(),r);n.lerp(o,0.3).normalize();d.applyAxisAngle(n,cu/PA).addScaledVector(n,-d.dot(n)).normalize();}
  }
  if(la&&J.punta){ // el mechón de adelante terminaba en un tajo: de su borde cuelgan hebras, cada una a su largo y volviendo hacia el cuello
    const U=B.puntas,ni=CONFIG.caras.de[id].edad<15?U.nino:1,hp=g.userData.huesos.indexOf("hair"),SW=J.attributes.skinWeight;
    for(const at of [0,1]){ // at: el resto del ruedo, hacia la nuca, más corto y cayendo derecho: de atrás era un corte de papel
      const Q=[],su=[],lg=at?U.atras.largo:U.largo;let W=0;for(let t=0;t<I.length;t+=3){const L=[I[t],I[t+1],I[t+2]];if(L.some(i=>J.punta[i]!==at+1))continue;const [a,b,c]=L.map(i=>v().fromBufferAttribute(P,i));W+=b.clone().sub(a).cross(c.clone().sub(a)).length()/2;su.push(W);Q.push([a,b,c,L[0]]);}
      const NP=Math.min(at?U.atras.n:U.n,W*U.denso);for(let m=0,M=null;m<NP;m++){
        if(m%5===0){const q=az()*W;let k=su.findIndex(x=>x>=q);if(k<0)k=0;const [a,b,c,i]=Q[k];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const n=v().fromBufferAttribute(N,i);n.y=0;n.normalize();M={i,n,p:a.clone().multiplyScalar(1-e-f).addScaledVector(b,e).addScaledVector(c,f),t:v().set(-n.z,0,n.x),lar:(at?1:ni)*(lg[0]+az()**1.5*(lg[1]-lg[0])),z:at?(az()-0.5)*U.vuelve:(0.6+0.8*az())*U.vuelve,hu:hp>=0&&SW.getY(i)>0.5?hp:hu};}
        const {i,n,t}=M,co=(az()-0.5)*0.008,p=M.p.clone().addScaledVector(t,co).addScaledVector(n,at?0:-0.0012),lar=M.lar*(0.75+0.35*az()),an=B.ancho*(0.7+0.6*az())/2,va=0.8+az()*0.5,i0=pos.length/3,ha=t.z>0?1:-1,PB=at?3:4,so=at?az():0; // so: cuánto más abajo asoma de la lámina, para que no nazcan en fila
        for(let j=0;j<=PB;j++){const w=j/PB,a2=an*(1-0.8*w*w)*(at&&!j?0.4:1),o=p.clone().addScaledVector(t,-co*0.85*w+ha*M.z*(w-0.35*w*w)).addScaledVector(n,at?0.0008-(0.0014+0.0022*so)*(1-w)**1.5-U.atras.mete*w*w:U.mete*Math.sin(Math.PI*w)*(j&1?1:0.8));o.y-=lar*w;for(const z of [-1,1]){pos.push(o.x+t.x*a2*z,o.y,o.z+t.z*a2*z);nor.push(n.x,n.y,n.z);uv.push(lleno[0],lleno[1]);col.push(C.getX(i)*va,C.getY(i)*va,C.getZ(i)*va);ski.push(M.hu,0,0,0);}
          if(j){const q=i0+j*2;ix.push(q-2,q-1,q,q-1,q+1,q);}}
      }}}
  peloSuma(g,{pos,nor,uv,col,ski,ix});
}
/* melenas por la nuca: la capa de afuera se abre al medio y se veía la de adentro, estirada, con un corte recto a cada lado. Mechones que caen por encima desde arriba de la abertura.
   Un mapa de atrás (cada 3 mm) dice hasta dónde sale el pelo, para que lo sigan sin hundirse */
function nucaPelos(g,id){
  const K=g.userData.corte,B=CONFIG.caras.nuca;if(!K||!B.de.includes(K.n))return;
  const {position:P,normal:N,color:C,skinWeight:SW}=K.g.attributes,I=K.g.index.array,A=0.003,NX=48,NY=90,L=caraLugar(id),y0=L.vuelve(1.30),M=new Float32Array(NX*NY),de=new Int32Array(NX*NY).fill(-1),v=()=>new THREE.Vector3();
  for(let t=0;t<I.length;t+=3){const [a,b,c]=[0,1,2].map(k=>v().fromBufferAttribute(P,I[t+k]));if(a.z<0.04||Math.abs(a.x)>0.075)continue;const n=Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/A*1.5)||1;
    for(let j=0;j<=n;j++)for(let k=0;j+k<=n;k++){const e=(n-j-k)/n,f=j/n,h=k/n,x=Math.floor((a.x*e+b.x*f+c.x*h)/A)+NX/2,y=Math.floor((a.y*e+b.y*f+c.y*h-y0)/A),z=a.z*e+b.z*f+c.z*h;if(x<0||x>=NX||y<0||y>=NY)continue;const q=y*NX+x;if(z>M[q]){M[q]=z;de[q]=I[t];}}}
  const lee=(x,y)=>{let s=0,w=0,X=Math.floor(x/A)+NX/2,Y=Math.floor((y-y0)/A);for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const z=X+k<0||X+k>=NX||Y+j<0||Y+j>=NY?0:M[(Y+j)*NX+X+k];if(z){s+=z;w++;}}return w?s/w:0;};
  let s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,61)&0x7fffffff||1;const az=()=>(s=s*16807%2147483647)/2147483647,H=g.userData.huesos,hu=H.indexOf("head"),hp=H.indexOf("hair"),lleno=peloLleno(),pos=[],nor=[],uv=[],col=[],ski=[],ix=[],PA=6,fin=L.vuelve(corteArreglos(corteDe(id)).largo);
  for(let m=0,Q=null;m<B.hebras;m++){
    if(m%B.junta===0){const x=(az()+az()-1)*B.ancho;Q={x,y:L.vuelve(B.alto[0]+az()*(B.alto[1]-B.alto[0])),cae:fin+0.016-az()**1.5*B.baja,ab:x*0.12+(az()-0.5)*0.008,va:0.75+az()*0.4};}
    const x0=Q.x+(az()-0.5)*0.009,y1=Q.y+(az()-0.5)*0.008,an=B.grueso*(0.7+0.6*az())/2,va=Q.va*(0.85+az()*0.3),fila=[];let zz=0;
    for(let j=0;j<=PA;j++){const w=j/PA,x=x0+Q.ab*w-(x0-Q.x)*0.6*w*w,y=y1+(Q.cae-y1)*w,z=lee(x,y)||zz;if(!z)break;zz=z;fila.push([x,y,z+(j?0.0006+0.0012*Math.sin(w*3.14):-0.0015)]);}
    if(fila.length<=PA)continue;const X=Math.floor(x0/A)+NX/2,Y=Math.floor((y1-y0)/A),i=de[Y*NX+X];if(!(i>=0))continue;
    const i0=pos.length/3,h=hp>=0&&SW.getY(i)>0.5?hp:hu;fila.forEach(([x,y,z],j)=>{const w=j/PA,a2=an*(j?1-0.75*w**3:0.4);for(const k of [-1,1]){pos.push(x+a2*k,y,z);nor.push(N.getX(i),N.getY(i),N.getZ(i));uv.push(lleno[0],lleno[1]);col.push(C.getX(i)*va,C.getY(i)*va,C.getZ(i)*va);ski.push(h,0,0,0);}if(j){const q=i0+j*2;ix.push(q-2,q,q-1,q-1,q,q+1);}});
  }
  if(pos.length)peloSuma(g,{pos,nor,uv,col,ski,ix});
}
/* las sienes y patillas de esos mismos cortes: la lámina termina en un filo levantado de la piel. Hebras que nacen encima de ella, más atrás, y se posan en la piel cada una a su largo.
   Dos mapas de costado (alto y fondo, cada 2 mm) dicen cuánto sale la piel y cuánto el pelo */
function* sienesPelos(g,id){ // por tramos, como gorroFino (cortes.js)
  const u=g.userData.cabeza,K=g.userData.corte,B=CONFIG.caras.sienes,F=g.attributes.cvFoto;if(!u||!K||!F||!B.de.includes(K.n))return;
  const D=CABEZA.d,P=g.attributes.position.array,C=g.attributes.cvCara.array,I=g.index.array,A=0.002,NY=80,NZ=80,L=caraLugar(id),y0=L.vuelve(1.42),{position:HP,color:HC,normal:HN}=K.g.attributes,J=K.g.index.array,mapa=()=>[new Float32Array(NY*NZ),new Float32Array(NY*NZ)],piel=mapa(),pelo=mapa(),de=[new Int32Array(NY*NZ).fill(-1),new Int32Array(NY*NZ).fill(-1)];
  const pinta=(M,q,i)=>{if(q[2][2]>0.03||Math.abs(q[0][0])<0.03)return;const s=q[0][0]>0?1:0,n=Math.ceil(Math.max(Math.hypot(q[1][1]-q[0][1],q[1][2]-q[0][2]),Math.hypot(q[2][1]-q[0][1],q[2][2]-q[0][2]),Math.hypot(q[2][1]-q[1][1],q[2][2]-q[1][2]))/A*1.5)||1;
    for(let a=0;a<=n;a++)for(let b=0;a+b<=n;b++){const p=[0,1,2].map(k=>(q[0][k]*(n-a-b)+q[1][k]*a+q[2][k]*b)/n),y=Math.floor((p[1]-y0)/A),z=Math.floor((p[2]+0.12)/A);if(y<0||y>=NY||z<0||z>=NZ)continue;const c=y*NZ+z,x=Math.abs(p[0]);if(x>M[s][c]){M[s][c]=x;if(i!==undefined)de[s][c]=i;}}};
  const T=[],ar=[];let S=0,paso=0;const v=(M,i)=>[M[i*3],M[i*3+1],M[i*3+2]];
  for(let t=0;t<I.length;t+=3){const W=[I[t],I[t+1],I[t+2]];if(W.some(i=>i<u.desde||i>=u.desde+D.nv||D.tipo[i-u.desde]))continue;const q=W.map(i=>v(P,i));pinta(piel,q);if(++paso%500===0)yield;
    const r=W.map(i=>F.getZ(i)),x=Math.abs(C[W[0]*4]),y=C[W[0]*4+1],z=C[W[0]*4+2];if(Math.min(...r)>B.hasta||x<0.062||y<1.455||y>1.512||z<0.012)continue; // más arriba, sobre la lámina clara, eran rayones
    const [a,b,c]=q.map(p=>new THREE.Vector3(...p)),e=b.clone().sub(a),f=c.clone().sub(a),n=e.clone().cross(f),dos=n.length();if(dos<1e-9)continue;n.divideScalar(dos);
    const d=f.clone().cross(n).multiplyScalar(r[1]-r[0]).add(n.clone().cross(e).multiplyScalar(r[2]-r[0])).divideScalar(-dos);if(d.length()<0.2)continue;T.push({a,e,f,n,r,d:d.normalize()});S+=dos/2;ar.push(S);}
  if(!T.length)return;yield;for(let t=0;t<J.length;t+=3){pinta(pelo,[0,1,2].map(k=>v(HP.array,J[t+k])),J[t]);if(t%3000===2997)yield;}yield;
  let s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&0x7fffffff||1;const az=()=>(s=s*16807%2147483647)/2147483647;
  const lee=(M,s,y,z)=>{const c=Math.floor((y-y0)/A)*NZ+Math.floor((z+0.12)/A);return M[s][c]||0;},pos=[],nor=[],uv=[],col=[],ski=[],ix=[],hu=g.userData.huesos.indexOf("head"),lleno=peloLleno(),PA=4,PEI=new THREE.Vector3(0,...(B.hacia[K.n]||[-0.45,0.9]));let hechas=0; // PEI: hacia dónde se peina la sien entera; siguiendo solo la malla, cada triángulo las apuntaba a un lado y se cruzaban en cuadrícula
  for(let m=0;m<B.hebras*30&&hechas<B.hebras;m++){
    const w=az()*S;let k=0,hi=ar.length-1;while(k<hi){const e=k+hi>>1;ar[e]<w?k=e+1:hi=e;}
    const t=T[k];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const r=t.r[0]*(1-e-f)+t.r[1]*e+t.r[2]*f;if(r>B.hasta||az()>Math.pow(1-r/B.hasta,1.5))continue;
    const p=t.a.clone().addScaledVector(t.e,e).addScaledVector(t.f,f),l=p.x>0?1:0,d=t.d.clone();d.x=0;d.y+=B.cae;d.normalize();d.lerp(PEI,B.peina).normalize();const gi=(az()-0.5)*0.12+0.13*Math.sin(p.y*420+p.z*260),dy=d.y*Math.cos(gi)-d.z*Math.sin(gi);d.z=d.y*Math.sin(gi)+d.z*Math.cos(gi);d.y=dy;
    const lar=r+B.largo[0]+az()*(B.largo[1]-B.largo[0]),an=B.ancho*(0.7+0.6*az())/2,fila=[];let c=-1;
    for(let j=0;j<=PA;j++){const h=j/PA,y=p.y+d.y*lar*h,z=p.z+d.z*lar*h+0.0015*Math.sin(h*3.14),a=lee(piel,l,y,z),b=lee(pelo,l,y,z);if(b)c=de[l][Math.floor((y-y0)/A)*NZ+Math.floor((z+0.12)/A)];fila.push([y,z,a,b]);}
    if(c<0||fila.some(q=>!q[2]&&!q[3])||!fila[PA][3])continue;
    // la altura: posada en la piel en la punta y sobre la lámina atrás, sin escalón
    let X=fila.map(([, ,a,b],j)=>Math.max(a+0.0004,b?b+0.0008*(1-j/PA):0));X=X.map((x,j)=>j&&j<PA?Math.max(x,(X[j-1]+X[j+1])/2):x);if(X.some((x,j)=>j&&Math.abs(x-X[j-1])>0.009))continue;X[PA]-=0.0012;
    const i0=pos.length/3,va=0.75+az()*0.5;fila.forEach(([y,z],j)=>{const a2=an*(1-0.85*(1-j/PA)**2);for(const k of [-1,1]){pos.push((l?1:-1)*X[j],y-d.z*a2*k,z+d.y*a2*k);nor.push(HN.getX(c),HN.getY(c),HN.getZ(c));uv.push(lleno[0],lleno[1]);col.push(HC.getX(c)*va,HC.getY(c)*va,HC.getZ(c)*va);ski.push(hu,0,0,0);}
      if(j){const q=i0+j*2;ix.push(...(l?[q-2,q,q-1,q-1,q,q+1]:[q-2,q-1,q,q-1,q+1,q]));}});hechas++;
  }
  if(hechas)peloSuma(g,{pos,nor,uv,col,ski,ix});
}
