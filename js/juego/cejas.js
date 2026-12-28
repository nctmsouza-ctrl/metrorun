/* Metrorunners · js/juego/cejas.js — cejas de pelo en las cabezas nuevas: mechoncitos que nacen en la piel, siguen el arco que dibuja caras.js y se acuestan hacia la sien.
   La pintura de caras.js queda debajo como sombra. Van en la misma malla que las hebras del pelo (peloArma), así que se guardan de lejos junto con él. Medidas: CONFIG.caras.cejas.
   Script clásico; va después de caras.js. */
"use strict";
function cejasNacen(g,id){
  const u=g.userData.cabeza;if(!u)return;
  const U=caraDe(id);if(!U)return;
  const D=CABEZA.d,B=CONFIG.caras.cejas,nino=CONFIG.caras.de[id].edad<15,fino=Math.pow(U.caA.value.x,0.6)*(nino?0.7:1),arco=U.caA.value.y,P=g.attributes.position.array,C=g.attributes.cvCara.array,I=g.index.array,v=(x,y,z)=>new THREE.Vector3(x,y,z);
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
  const lleno=peloLleno(),pos=[],nor=[],uv=[],col=[],ski=[],ix=[],hu=g.userData.huesos.indexOf("head"),{x:cR,y:cG,z:cB}=U.caC.value,PA=2,cla=0.86-0.08*clamp((cR+cG+cB)/1.5,0,1);let hechas=0;
  for(let m=0;m<B.hebras*400&&hechas<B.hebras*(nino?0.5:0.78);m++){
    const q=az()*S;let i=0,hi=ar.length-1;while(i<hi){const e=i+hi>>1;ar[e]<q?i=e+1:hi=e;}
    const t=T[i];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const o=1-e-f,x=t.q[0]*o+t.q[1]*e+t.q[2]*f,y=t.h[0]*o+t.h[1]*e+t.h[2]*f;
    // mismo arco y mismo grosor que la ceja pintada (caras.js, «cejas»)
    const w=(Math.abs(x)-0.0105)/0.0455;if(w<-0.05||w>(nino?0.8:0.97))continue;
    const ce=1.4985+0.0115*w-(0.0085+0.0016*arco)*w*w+0.0022*arco*w,th=0.0046*fino*(1-0.6*w)*clamp((w+0.12)/0.16,0.3,1)*(0.45+0.55*clamp((1.1-w)/0.4,0,1)),di=(y-ce)/th;
    const cp=_ctxS(0.5,0.95,w);if(di<-1.1-0.25*cp||di>0.5+0.2*cp||az()<0.82*(1-clamp((w+0.05)/0.24,0,1))||az()<0.75*cp)continue; // nacen abajo y en medio; ralas junto a la nariz
    const p=t.p[0].clone().multiplyScalar(o).addScaledVector(t.p[1],e).addScaledVector(t.p[2],f),sx=Math.sign(p.x)||1,acu=suave(clamp(w/0.35,0,1)),cae=suave(clamp(w/0.55,0,1));
    const d=v(sx*(0.35+0.65*acu),1-1.12*cae-0.35*di,0).normalize(),lar=(B.largo[0]+az()*(B.largo[1]-B.largo[0]))*(0.72+0.28*acu)*(1-0.4*cp),an=B.ancho*(0.7+0.6*az())*(1-0.35*w)*(0.7+0.3*acu);
    const gi=(az()-0.5)*(0.35+0.35*cp),gx=d.x;d.x=gx*Math.cos(gi)-d.y*Math.sin(gi);d.y=gx*Math.sin(gi)+d.y*Math.cos(gi);
    const fila=[];for(let j=0;j<=PA;j++){const z=alto(p.x,p.y);fila.push(v(p.x,p.y,(z===null?fila.length?fila[fila.length-1].z:p.z:z)-B.alza*(j?0.5+0.5*j/PA:-0.3)));p.x+=d.x*lar/PA;p.y+=d.y*lar/PA;d.y-=0.12;d.normalize();}
    const i0=pos.length/3,va=0.8+az()*0.45,cl=0.02*(1-acu*0.4),l=v(-d.y,d.x,0),N=t.n.z>0?t.n.clone().negate():t.n;
    fila.forEach((r,j)=>{const h=j/PA;const a2=an*(1-0.85*h*h)/2;for(const z of [-1,1]){const X=r.x+l.x*a2*z,Y=r.y+l.y*a2*z,Z=alto(X,Y);pos.push(X,Y,Z===null?r.z:Math.min(r.z,Z-B.alza*0.3*j));nor.push(N.x,N.y,N.z);uv.push(lleno[0],lleno[1]);col.push(cR*va*cla+cl,cG*va*cla+cl*0.7,cB*va*cla+cl*0.55);ski.push(hu,0,0,0);}if(j){const q=i0+j*2;ix.push(q-2,q-1,q,q-1,q+1,q);}});
    hechas++;
  }
  peloSuma(g,{pos,nor,uv,col,ski,ix});
}
// suma hebras a la malla de pelo de la persona, o la crea
function peloSuma(g,N){
  const V=g.userData.pelo;if(!V)return peloArma(g,N);
  const A=V.attributes,mas=(x,y)=>Array.from(x.array).concat(y),n=A.position.count;
  const J={pos:mas(A.position,N.pos),nor:mas(A.normal,N.nor),uv:mas(A.uv,N.uv),col:mas(A.color,N.col),ski:mas(A.skinIndex,N.ski),ix:Array.from(V.index.array).concat(N.ix.map(i=>i+n))};V.dispose();peloArma(g,J);
}
/* el nacimiento del pelo en la frente y las sienes: pelitos que salen de la piel delante del corte y se meten bajo él. Sin ellos el borde parece cortado a tijera.
   cvFoto.z dice a cuántos metros está el pelo de cada punto de la piel: nacen donde es poco y van hacia donde baja */
function nacimientoPelos(g,id){
  const u=g.userData.cabeza,F=g.attributes.cvFoto;if(!u||!F||!corteDe(id))return;
  const D=CABEZA.d,B=CONFIG.caras.nace,LA=B.lado[g.userData.corte?.n],P=g.attributes.position.array,C=g.attributes.cvCara.array,I=g.index.array,v=()=>new THREE.Vector3(),T=[],ar=[];let S=0;
  let s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,9)&0x7fffffff||1;const az=()=>(s=s*16807%2147483647)/2147483647;
  for(let t=0;t<I.length;t+=3){
    const L=[I[t],I[t+1],I[t+2]];if(L.some(i=>i<u.desde||i>=u.desde+D.nv||D.tipo[i-u.desde]))continue;
    const r=L.map(i=>F.getZ(i)),x=Math.abs(C[L[0]*4]),y=C[L[0]*4+1];if(Math.min(...r)>B.hasta||Math.max(...r)>0.05||C[L[0]*4+2]<0.0)continue;const sien=y<1.49||x>0.066&&y<1.515;if(sien&&(!LA||x<0.06||L.some(i=>C[i*4+1]<LA.y)||C[L[0]*4+2]<0.012))continue;
    const [a,b,c]=L.map(i=>v().fromArray(P,i*3)),e=b.clone().sub(a),f=c.clone().sub(a),n=e.clone().cross(f),dos=n.length();if(dos<1e-9)continue;n.divideScalar(dos);
    const d=f.clone().cross(n).multiplyScalar(r[1]-r[0]).add(n.clone().cross(e).multiplyScalar(r[2]-r[0])).divideScalar(-dos);if(d.length()<(sien?0.15:0.35))continue; // hacia el pelo
    d.normalize();if(sien)d.multiplyScalar(0.5).add(new THREE.Vector3(0,-0.25,1)).addScaledVector(n,-d.dot(n)).normalize(); // en la sien va peinado hacia atrás
    T.push({a,e,f,n,d,r});S+=dos/2*(sien?LA.tupe:1);ar.push(S);
  }
  if(!T.length)return;
  const pos=[],nor=[],uv=[],col=[],ski=[],ix=[],hu=g.userData.huesos.indexOf("head"),h=cabezaDe(id,g).cabH.value,lleno=peloLleno(),NH=LA?LA.hebras:B.hebras;let hechas=0;
  for(let m=0;m<NH*30&&hechas<NH;m++){
    const q=az()*S;let i=0,hi=ar.length-1;while(i<hi){const e=i+hi>>1;ar[e]<q?i=e+1:hi=e;}
    const t=T[i];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const r=t.r[0]*(1-e-f)+t.r[1]*e+t.r[2]*f;if(az()>Math.pow(Math.max(0,1-r/B.hasta),1.3))continue;
    const p=t.a.clone().addScaledVector(t.e,e).addScaledVector(t.f,f),d=t.d.clone().applyAxisAngle(t.n,(az()-0.5)*0.9),l=t.n.clone().cross(d),lar=r+B.largo[0]+az()*(B.largo[1]-B.largo[0]),an=B.ancho*(0.7+0.6*az())/2,i0=pos.length/3,va=0.8+az()*0.5;
    for(let j=0;j<2;j++){const an2=an*(j?1:0.25),o=p.clone().addScaledVector(d,j*lar).addScaledVector(t.n,j?-0.0011:0.0003);for(const z of [-1,1]){pos.push(o.x+l.x*an2*z,o.y+l.y*an2*z,o.z+l.z*an2*z);nor.push(t.n.x,t.n.y,t.n.z);uv.push(lleno[0],lleno[1]);col.push(h.x*va,h.y*va,h.z*va);ski.push(hu,0,0,0);}}
    ix.push(i0,i0+1,i0+2,i0+1,i0+3,i0+2);hechas++;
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
  const pos=[],nor=[],uv=[],col=[],ski=[],ix=[],hu=g.userData.huesos.indexOf("head"),lleno=peloLleno(),PA=3;
  for(let m=0,M=null;m<B.hebras;m++){
    if(m%B.junta===0){ // mechones: las hebras vecinas se juntan en la punta y llegan casi al mismo largo
      const q=az()*S;let k=0,hi=ar.length-1;while(k<hi){const e=k+hi>>1;ar[e]<q?k=e+1:hi=e;}
      const [a,b,c,i]=T[k];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const n=v().fromBufferAttribute(N,i),d=v().fromBufferAttribute(H,i);if(T[k][4])d.copy(T[k][4]);else{if(d.y>0)d.negate();d.y-=0.5;}d.addScaledVector(n,-d.dot(n)).normalize().applyAxisAngle(n,(az()-0.5)*0.4);
      M={i,p:a.clone().multiplyScalar(1-e-f).addScaledVector(b,e).addScaledVector(c,f),n,d,l:n.clone().cross(d),lar:B.largo[0]+Math.pow(az(),1.6)*(B.largo[1]-B.largo[0]),cu:(az()-0.5)*0.3};
    }
    const i=M.i,co=(az()-0.5)*B.mechon,lar=M.lar*cor*(0.8+0.3*az()),p=M.p.clone().addScaledVector(M.l,co),n=M.n.clone(),d=M.d.clone().addScaledVector(M.l,-co*B.punta/lar).normalize(),an=B.ancho*(0.7+0.6*az())/2,va=to[0]+az()*(to[1]-to[0]),cu=M.cu+(az()-0.5)*0.3,i0=pos.length/3;p.addScaledVector(n,0.0006+az()*0.0012);let r=p.distanceTo(O);
    for(let j=0;j<=PA;j++){const w=j/PA,l=n.clone().cross(d).normalize(),a2=an*(1-0.8*w*w);for(const z of [-1,1]){pos.push(p.x+l.x*a2*z,p.y+l.y*a2*z,p.z+l.z*a2*z);nor.push(n.x,n.y,n.z);uv.push(lleno[0],lleno[1]);col.push(C.getX(i)*va,C.getY(i)*va,C.getZ(i)*va);ski.push(hu,0,0,0);}
      if(j){const q=i0+j*2;ix.push(q-2,q-1,q,q-1,q+1,q);}p.addScaledVector(d,lar/PA);const o=p.clone().sub(O);r-=B.baja*w;p.copy(O).addScaledVector(o.normalize(),r);n.lerp(o,0.3).normalize();d.applyAxisAngle(n,cu/PA).addScaledVector(n,-d.dot(n)).normalize();}
  }
  peloSuma(g,{pos,nor,uv,col,ski,ix});
}
/* las sienes y patillas de esos mismos cortes: la lámina termina en un filo levantado de la piel. Hebras que nacen encima de ella, más atrás, y se posan en la piel cada una a su largo.
   Dos mapas de costado (alto y fondo, cada 2 mm) dicen cuánto sale la piel y cuánto el pelo */
function sienesPelos(g,id){
  const u=g.userData.cabeza,K=g.userData.corte,B=CONFIG.caras.sienes,F=g.attributes.cvFoto;if(!u||!K||!F||!B.de.includes(K.n))return;
  const D=CABEZA.d,P=g.attributes.position.array,C=g.attributes.cvCara.array,I=g.index.array,A=0.002,NY=80,NZ=80,L=caraLugar(id),y0=L.vuelve(1.42),{position:HP,color:HC,normal:HN}=K.g.attributes,J=K.g.index.array,mapa=()=>[new Float32Array(NY*NZ),new Float32Array(NY*NZ)],piel=mapa(),pelo=mapa(),de=[new Int32Array(NY*NZ).fill(-1),new Int32Array(NY*NZ).fill(-1)];
  const pinta=(M,q,i)=>{if(q[2][2]>0.03||Math.abs(q[0][0])<0.03)return;const s=q[0][0]>0?1:0,n=Math.ceil(Math.max(Math.hypot(q[1][1]-q[0][1],q[1][2]-q[0][2]),Math.hypot(q[2][1]-q[0][1],q[2][2]-q[0][2]),Math.hypot(q[2][1]-q[1][1],q[2][2]-q[1][2]))/A*1.5)||1;
    for(let a=0;a<=n;a++)for(let b=0;a+b<=n;b++){const p=[0,1,2].map(k=>(q[0][k]*(n-a-b)+q[1][k]*a+q[2][k]*b)/n),y=Math.floor((p[1]-y0)/A),z=Math.floor((p[2]+0.12)/A);if(y<0||y>=NY||z<0||z>=NZ)continue;const c=y*NZ+z,x=Math.abs(p[0]);if(x>M[s][c]){M[s][c]=x;if(i!==undefined)de[s][c]=i;}}};
  const T=[],ar=[];let S=0;const v=(M,i)=>[M[i*3],M[i*3+1],M[i*3+2]];
  for(let t=0;t<I.length;t+=3){const W=[I[t],I[t+1],I[t+2]];if(W.some(i=>i<u.desde||i>=u.desde+D.nv||D.tipo[i-u.desde]))continue;const q=W.map(i=>v(P,i));pinta(piel,q);
    const r=W.map(i=>F.getZ(i)),x=Math.abs(C[W[0]*4]),y=C[W[0]*4+1],z=C[W[0]*4+2];if(Math.min(...r)>B.hasta||x<0.062||y<1.455||y>1.512||z<0.012)continue; // más arriba, sobre la lámina clara, eran rayones
    const [a,b,c]=q.map(p=>new THREE.Vector3(...p)),e=b.clone().sub(a),f=c.clone().sub(a),n=e.clone().cross(f),dos=n.length();if(dos<1e-9)continue;n.divideScalar(dos);
    const d=f.clone().cross(n).multiplyScalar(r[1]-r[0]).add(n.clone().cross(e).multiplyScalar(r[2]-r[0])).divideScalar(-dos);if(d.length()<0.2)continue;T.push({a,e,f,n,r,d:d.normalize()});S+=dos/2;ar.push(S);}
  if(!T.length)return;for(let t=0;t<J.length;t+=3)pinta(pelo,[0,1,2].map(k=>v(HP.array,J[t+k])),J[t]);
  let s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&0x7fffffff||1;const az=()=>(s=s*16807%2147483647)/2147483647;
  const lee=(M,s,y,z)=>{const c=Math.floor((y-y0)/A)*NZ+Math.floor((z+0.12)/A);return M[s][c]||0;},pos=[],nor=[],uv=[],col=[],ski=[],ix=[],hu=g.userData.huesos.indexOf("head"),lleno=peloLleno(),PA=4;let hechas=0;
  for(let m=0;m<B.hebras*30&&hechas<B.hebras;m++){
    const w=az()*S;let k=0,hi=ar.length-1;while(k<hi){const e=k+hi>>1;ar[e]<w?k=e+1:hi=e;}
    const t=T[k];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const r=t.r[0]*(1-e-f)+t.r[1]*e+t.r[2]*f;if(r>B.hasta||az()>Math.pow(1-r/B.hasta,1.5))continue;
    const p=t.a.clone().addScaledVector(t.e,e).addScaledVector(t.f,f),l=p.x>0?1:0,d=t.d.clone();d.x=0;d.y+=B.cae;d.normalize();const gi=(az()-0.5)*0.35,dy=d.y*Math.cos(gi)-d.z*Math.sin(gi);d.z=d.y*Math.sin(gi)+d.z*Math.cos(gi);d.y=dy;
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
