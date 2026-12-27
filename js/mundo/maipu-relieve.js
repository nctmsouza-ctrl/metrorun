/* Metrorunners · js/mundo/maipu-relieve.js — desniveles del Maipú real: hunde una zona entera con todo lo que tiene encima.
   Cada zona de CONFIG.relieve es un rectángulo con una altura por punto (relZona), siempre 0 o menos, y 0 en el borde. Se construye todo
   a nivel, como siempre, y al final relAplicar baja dibujos, choques, luces, interiores y cajas de botín. Lo que se agregue después va a su
   altura final. La altura va en una grilla de líneas desiguales, partida en triángulos: así las capas del suelo no se cruzan entre sí y se agregan pocos.
   Corre igual en el servidor (solo choques). Script clásico. */
"use strict";
const REL={},RELS=[];
// X, Z: líneas donde el terreno puede quebrarse (incluyen los bordes de la zona); alto(x,z): cuánto baja en cada cruce
function relZona(id,X,Z,alto){const q=CONFIG.relieve[id],nx=X.length,nz=Z.length,g=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)g[j*nx+i]=Math.min(0,alto(X[i],Z[j]));
  RELS.push(REL[id]={x0:q.x0,x1:q.x1,z0:q.z0,z1:q.z1,calle:!!q.calle,X,Z,nx,nz,g});return REL[id];}
const relDe=(x,z)=>{for(const q of RELS)if(x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1)return q;return null;}; // va por lista: buscar el suelo la llama miles de veces por cuadro
const relLinea=(L,v)=>{let a=0,b=L.length-2;while(a<b){const m=(a+b+1)>>1;if(L[m]<=v)a=m;else b=m-1;}return a;};
function relEnZona(q,x,z){if(x<q.x0||x>q.x1||z<q.z0||z>q.z1)return 0;
  const i=relLinea(q.X,x),j=relLinea(q.Z,z),s=(x-q.X[i])/(q.X[i+1]-q.X[i]),t=(z-q.Z[j])/(q.Z[j+1]-q.Z[j]),k=j*q.nx+i,g=q.g,b=g[k+1],c=g[k+q.nx];
  if(s+t<=1)return g[k]+(b-g[k])*s+(c-g[k])*t;const d=g[k+q.nx+1];return d+(c-d)*(1-s)+(b-d)*(1-t);}
// cuánto baja el suelo en un punto (0 fuera de las zonas)
function relEn(x,z){const q=relDe(x,z);return q?relEnZona(q,x,z):0;}
/* ---- dibujos: cada triángulo se parte por la grilla solo donde el suelo se quiebra ---- */
function relPlano(q,A,B,C){ // ¿el triángulo ya sigue al suelo?
  const f=(x,z)=>relEnZona(q,x,z),a=f(A[0],A[1]),b=f(B[0],B[1]),c=f(C[0],C[1]),E=0.004;
  for(const [P,Q,h,k] of [[A,B,a,b],[B,C,b,c],[C,A,c,a]]){const T=[0,1],dx=Q[0]-P[0],dz=Q[1]-P[1];for(const [L,o,d] of [[q.X,P[0],dx],[q.Z,P[1],dz]])if(Math.abs(d)>1e-6)for(const v of L){const t=(v-o)/d;if(t>0&&t<1)T.push(t);}
    T.sort((u,v)=>u-v);for(let i=1;i<T.length;i++)for(const r of [0.33,0.67,1]){const t=T[i-1]+(T[i]-T[i-1])*r;if(t<1&&Math.abs(f(P[0]+dx*t,P[1]+dz*t)-h-(k-h)*t)>E)return false;}}
  const D=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(Math.abs(D)<0.02)return true;
  for(let j=0;j<q.nz;j++)for(let i=0;i<q.nx;i++){const x=q.X[i]-A[0],z=q.Z[j]-A[1],s=(x*(C[1]-A[1])-(C[0]-A[0])*z)/D,t=((B[0]-A[0])*z-x*(B[1]-A[1]))/D;if(s<0||t<0||s+t>1)continue;if(Math.abs(q.g[j*q.nx+i]-a-(b-a)*s-(c-a)*t)>E)return false;}
  return true;}
// recta por donde partir el triángulo: una línea de la grilla o, si ya cabe en una celda, su diagonal; [nx,nz,d] o null
function relCorte(q,T){const e=1e-3,lim=k=>{const v=T.map(p=>p[k]);return [Math.min(...v),Math.max(...v)];},dentro=(L,[a,b])=>{const D=L.filter(v=>v>a+e&&v<b-e);return D.length?D[D.length>>1]:null;};
  const X=lim(0),Z=lim(1),x=dentro(q.X,X),z=dentro(q.Z,Z);if(x!=null&&(z==null||X[1]-X[0]>=Z[1]-Z[0]))return [1,0,x];if(z!=null)return [0,1,z];
  const i=relLinea(q.X,(X[0]+X[1])/2),j=relLinea(q.Z,(Z[0]+Z[1])/2),w=q.X[i+1]-q.X[i],d=q.Z[j+1]-q.Z[j],n=[1/w,1/d,q.X[i]/w+q.Z[j]/d+1],s=T.map(p=>p[0]*n[0]+p[1]*n[1]-n[2]);return Math.min(...s)<-e&&Math.max(...s)>e?n:null;}
// B: {P, N, A:[[arreglo, tamaño]…], I, nuevo(n), tri(a,b,c)}; baja los vértices que caen en las zonas
function relMalla(P,I,nv,ni,N,mezcla,tri,listo){
  const Z=Object.values(REL),caen=Z.map(()=>[]);let hay=false;
  // casi todos quedan fuera de todas las zonas: se apartan en una sola pasada
  {const L=I(),p=P();for(let t=0;t<ni;t+=3){const a=L[t]*3,b=L[t+1]*3,c=L[t+2]*3,x0=Math.min(p[a],p[b],p[c]),x1=Math.max(p[a],p[b],p[c]),z0=Math.min(p[a+2],p[b+2],p[c+2]),z1=Math.max(p[a+2],p[b+2],p[c+2]);
    for(let k=0;k<Z.length;k++){const q=Z[k];if(!(x1<=q.x0||x0>=q.x1||z1<=q.z0||z0>=q.z1))caen[k].push(t);}}}
  for(let k=0;k<Z.length;k++)for(const t of caen[k]){const q=Z[k],L=I(),a=L[t],b=L[t+1],c=L[t+2],p=P(),ax=p[a*3],bx=p[b*3],cx=p[c*3],az=p[a*3+2],bz=p[b*3+2],cz=p[c*3+2];
    const x0=Math.min(ax,bx,cx),x1=Math.max(ax,bx,cx),z0=Math.min(az,bz,cz),z1=Math.max(az,bz,cz);if(x1<=q.x0||x0>=q.x1||z1<=q.z0||z0>=q.z1)continue;hay=true;const A=[ax,az,a],B=[bx,bz,b],C=[cx,cz,c];
    if(Math.max(x1-x0,z1-z0)<0.8||relPlano(q,A,B,C))continue;
    const cola=[[A,B,C]],sal=[],M=new Map();
    const medio=(U,V,s)=>{const k=U[2]<V[2]?U[2]+"|"+V[2]:V[2]+"|"+U[2];let w=M.get(k);if(w)return w;const t=s(U)/(s(U)-s(V));w=[U[0]+(V[0]-U[0])*t,U[1]+(V[1]-U[1])*t,mezcla(U[2],V[2],t)];M.set(k,w);return w;};
    while(cola.length&&sal.length<40000){const T=cola.pop();if(relPlano(q,...T)){sal.push(T);continue;}const L=relCorte(q,T);if(!L){sal.push(T);continue;}
      M.clear();const s=p=>{const v=p[0]*L[0]+p[1]*L[1]-L[2];return Math.abs(v)<1e-4?0:v;};
      for(const g of [1,-1]){const O=[];for(let i=0;i<3;i++){const U=T[i],V=T[(i+1)%3],u=s(U)*g,v=s(V)*g;if(u>=0)O.push(U);if(u*v<0)O.push(medio(U,V,s));}
        for(let i=1;i+1<O.length;i++)cola.push([O[0],O[i],O[i+1]]);}}
    sal.forEach((T,i)=>tri(i?-1:t,T[0][2],T[1][2],T[2][2]));}
  if(!hay)return;listo();const p=P(),n=N();
  for(let i=0;i<nv();i++){const x=p[i*3],z=p[i*3+2],q=relDe(x,z);if(!q)continue;const y=relEnZona(q,x,z);p[i*3+1]+=y;
    if(n[i*3+1]>0.9){const a=(relEnZona(q,x+0.5,z)-relEnZona(q,x-0.5,z)),b=(relEnZona(q,x,z+0.5)-relEnZona(q,x,z-0.5));if(a||b){const l=Math.hypot(a,1,b);n[i*3]=-a/l;n[i*3+1]=1/l;n[i*3+2]=-b/l;}}}}
// interpola un vértice nuevo entre u y v en los búferes C de un lote
const relMezcla=(B,C,kn)=>(u,v,t)=>{for(const [g,s] of C){if(g.n<B[kn]*s)continue;for(let k=0;k<s;k++)g.p1(g.a[u*s+k]+(g.a[v*s+k]-g.a[u*s+k])*t);}if(B.x)for(let k=0;k<9;k++)B.x.push(B.x[u*9+k]+(B.x[v*9+k]-B.x[u*9+k])*t);return B[kn]++;};
// lotes de búferes que crecen (ciudad.js y arquitectura.js); C: [[búfer, tamaño]…], el primero es la posición
function relLote(B,C,I,kn){const M=relMezcla(B,C,kn),T=(t,a,b,c)=>{if(t<0)I.p3(a,b,c);else{I.a[t]=a;I.a[t+1]=b;I.a[t+2]=c;}};
  if(REL_HUECO.length)relHuecoMalla(C[0][0],I,I.n,M,T);relMalla(()=>C[0][0].a,()=>I.a,()=>B[kn],I.n,()=>C[1][0].a,M,T,()=>{});}
// el Templo arma sus propias mallas (tvMallas): se bajan justo antes
function relTemplo(){for(const z in TVB)for(const m in TVB[z]){const B=TVB[z][m];if(!B.k)continue;
  relMalla(()=>B.p,()=>B.i,()=>B.k,B.i.length,()=>B.n,(u,v,t)=>{for(const [g,s] of [[B.p,3],[B.n,3],[B.u,2],[B.c,3]])for(let k=0;k<s;k++)g.push(g[u*s+k]+(g[v*s+k]-g[u*s+k])*t);return B.k++;},(t,a,b,c)=>{if(t<0)B.i.push(a,b,c);else{B.i[t]=a;B.i[t+1]=b;B.i[t+2]=c;}},()=>{});}}
/* ---- choques: el suelo se parte en paños de 7 a 10 cm de diferencia; lo alto, en tramos ---- */
function relRango(q,a,b,c,d){let m=0,M=-99;const X=[a,b],Z=[c,d];for(const v of q.X)if(v>a&&v<b)X.push(v);for(const v of q.Z)if(v>c&&v<d)Z.push(v); // los extremos están en esquinas y quiebres
  for(const z of Z)for(const x of X){const y=relEnZona(q,x,z);if(y<m)m=y;if(y>M)M=y;}return [m,M];}
const relRedondo=(a,b)=>{const w=b-a,p=w>12?5:w>3?1:0,m=(a+b)/2;return p?Math.round(m/p)*p:m;}; // cortes en números redondos, para que calcen entre losas vecinas
function relCajas(){const mas=[],suelo=[];
  for(const b of boxes)for(const k in REL){const q=REL[k];if(b.x1<=q.x0||b.x0>=q.x1||b.z1<=q.z0||b.z0>=q.z1)continue;
    const w=b.x1-b.x0,d=b.z1-b.z0,f=b.tag==="f",base=f&&b.y0<-0.5;if(!f&&Math.max(w,d)<2.4||b.pu){const y=relEn((b.x0+b.x1)/2,(b.z0+b.z1)/2);b.y0+=y-(f||b.pu?0:0.2);b.y1+=y;break;}
    const tol=f?(k==="templo"?0.1:0.07):0.3,min=base?1:f?0.3:1,P=[],cola=[[b.x0,b.x1,b.z0,b.z1]];
    while(cola.length){const [x0,x1,z0,z1]=cola.pop();let c=null;for(const e of [q.x0,q.x1])if(x0<e-1e-6&&x1>e+1e-6)c=["x",e];if(!c)for(const e of [q.z0,q.z1])if(z0<e-1e-6&&z1>e+1e-6)c=["z",e];
      let m=0,M=0;if(!c){if(x1>q.x0+1e-6&&x0<q.x1-1e-6&&z1>q.z0+1e-6&&z0<q.z1-1e-6){[m,M]=relRango(q,x0,x1,z0,z1);if(M-m>tol){const W=x1-x0,D=z1-z0,xm=relRedondo(x0,x1),zm=relRedondo(z0,z1);let dx=0,dz=0;for(const i of [0,0.5,1]){const r=relRango(q,x0,x1,z0+D*i,z0+D*i),s=relRango(q,x0+W*i,x0+W*i,z0,z1);dx=Math.max(dx,r[1]-r[0]);dz=Math.max(dz,s[1]-s[0]);}
        const puedeX=W>min*1.5&&dx>0.01,puedeZ=D>min*1.5&&dz>0.01;if(puedeX&&(!puedeZ||dx>=dz))c=["x",xm];else if(puedeZ)c=["z",zm];}}}
      if(c){if(c[0]==="x")cola.push([x0,c[1],z0,z1],[c[1],x1,z0,z1]);else cola.push([x0,x1,z0,c[1]],[x0,x1,c[1],z1]);continue;}
      P.push([x0,x1,z0,z1,m,M]);}
    const y0=b.y0,y1=b.y1;P.forEach(([a,c,e,g,m,M],i)=>{const o=i?{...b}:b;o.x0=a;o.x1=c;o.z0=e;o.z1=g;o.y0=y0+m-(m<0?(f?0.3:0.2):0);o.y1=y1+(f?(m+M)/2:M);if(i)mas.push(o);if(f&&P.length>1)suelo.push(o);});break;}
  for(const b of mas)boxes.push(b);
  // las franjas vecinas del mismo alto se juntan en una (el suelo lejano viene en tiras de 2 m)
  const N=new Map(),fuera=new Set(),n=v=>v.toFixed(2);suelo.sort((a,b)=>a.z0-b.z0);for(const b of suelo){const k=n(b.x0)+n(b.x1)+"|"+n(b.y0)+"|"+n(b.y1),a=N.get(k+n(b.z0));if(a){a.z1=b.z1;fuera.add(b);N.set(k+n(a.z1),a);}else N.set(k+n(b.z1),b);}
  if(fuera.size){let j=0;for(const b of boxes)if(!fuera.has(b))boxes[j++]=b;boxes.length=j;}}
/* ---- huecos en el suelo, para bajar a un subterráneo: REL_HUECO lleva polígonos convexos [[x,z]…]; se saca lo que esté a ras de suelo ---- */
const REL_HUECO=[];
function relHuecoMalla(P,I,ni,mezcla,tri){for(const H of REL_HUECO){const S=H.reduce((s,p,i)=>{const q=H[(i+1)%H.length];return s+p[0]*q[1]-q[0]*p[1];},0)>0?1:-1,x0=Math.min(...H.map(p=>p[0])),x1=Math.max(...H.map(p=>p[0])),z0=Math.min(...H.map(p=>p[1])),z1=Math.max(...H.map(p=>p[1])),N=I.n;
  for(let t=0;t<N;t+=3){const p=P.a,a=I.a[t]*3,b=I.a[t+1]*3,c=I.a[t+2]*3;if(p[a+1]>0.32||p[b+1]>0.32||p[c+1]>0.32||Math.max(p[a],p[b],p[c])<=x0||Math.min(p[a],p[b],p[c])>=x1||Math.max(p[a+2],p[b+2],p[c+2])<=z0||Math.min(p[a+2],p[b+2],p[c+2])>=z1)continue; // casi todos quedan lejos del hueco
    const v=[I.a[t],I.a[t+1],I.a[t+2]].map(i=>[p[i*3],p[i*3+2],i,p[i*3+1]]);if(v.some(q=>q[3]<-0.1))continue;
    let Q=v;const sal=[];for(let e=0;e<H.length&&Q.length>2;e++){const a=H[e],b=H[(e+1)%H.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),s=q=>{const w=((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))*S/l;return Math.abs(w)<1e-4?0:w;},D=[],F=[];
      for(let i=0;i<Q.length;i++){const u=Q[i],w=Q[(i+1)%Q.length],m=s(u),n=s(w);if(m>=0)D.push(u);if(m<=0)F.push(u);if(m*n<0){const k=m/(m-n),c=[u[0]+(w[0]-u[0])*k,u[1]+(w[1]-u[1])*k,mezcla(u[2],w[2],k),0];D.push(c);F.push(c);}}
      if(F.some(q=>s(q)<0))for(let i=1;i+1<F.length;i++)sal.push([F[0],F[i],F[i+1]]);Q=D.some(q=>s(q)>0)?D:[];}
    if(Q.length<3){if(!sal.length)continue;}tri(t,0,0,0);for(const T of sal)tri(-1,T[0][2],T[1][2],T[2][2]);}}}
function relHuecoCajas(){const dentro=(H,x,z)=>pzDentro(H,x,z);
  for(const H of REL_HUECO){const x0=Math.min(...H.map(p=>p[0])),x1=Math.max(...H.map(p=>p[0])),z0=Math.min(...H.map(p=>p[1])),z1=Math.max(...H.map(p=>p[1])),mas=[];
    for(let n=boxes.length-1;n>=0;n--){const b=boxes[n];if(b.y1>0.32||b.y0<-1.1||b.y1<-0.5||b.x1<=x0||b.x0>=x1||b.z1<=z0||b.z0>=z1)continue;
      const C=[[b.x0,b.x1,b.z0,b.z1]],P=[];while(C.length){const [p,q,s,t]=C.pop();if(q<=x0||p>=x1||t<=z0||s>=z1){P.push([p,q,s,t]);continue;}
        const c=p<x0-1e-6?["x",x0]:q>x1+1e-6?["x",x1]:s<z0-1e-6?["z",z0]:t>z1+1e-6?["z",z1]:null;if(!c){const n=[[p,s],[q,s],[p,t],[q,t],[(p+q)/2,(s+t)/2]].filter(k=>dentro(H,k[0],k[1])).length;if(n===5)continue;if(Math.max(q-p,t-s)<0.45){if(!dentro(H,(p+q)/2,(s+t)/2))P.push([p,q,s,t]);continue;}}
        const e=c||(q-p>t-s?["x",(p+q)/2]:["z",(s+t)/2]);if(e[0]==="x")C.push([p,e[1],s,t],[e[1],q,s,t]);else C.push([p,q,s,e[1]],[p,q,e[1],t]);}
      boxes[n]=boxes[boxes.length-1];boxes.pop();for(const [p,q,s,t] of P)mas.push({...b,x0:p,x1:q,z0:s,z1:t});}
    for(const b of mas)boxes.push(b);}}
/* ---- todo junto: después de maipuReal y antes de armar las mallas ---- */
function relAplicar(){
  if(!Object.keys(REL).length)return;
  for(const k in REL){const q=REL[k];if(SIN_DIBUJO||!q.calle)continue; // la calle de asfalto, que ahí se sacó del plano general (nivel.js); sin ella si todo va con vereda
    const W=WW+400,D=WD+400,B={n:0,pos:new GA(Float32Array),nor:new GA(Float32Array),uv:new GA(Float32Array),idx:new GA(Uint32Array)};
    for(const [x,z] of [[q.x0,q.z1],[q.x1,q.z1],[q.x1,q.z0],[q.x0,q.z0]]){B.pos.p3(x,0,z);B.nor.p3(0,1,0);B.uv.p2((x-WCX)/W+0.5,(WCZ-z)/D+0.5);B.n++;}B.idx.p3(0,1,2);B.idx.p3(0,2,3);
    relLote(B,[[B.pos,3],[B.nor,3],[B.uv,2]],B.idx,"n");const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(B.pos.f32(),3));g.setAttribute("normal",new THREE.BufferAttribute(B.nor.f32(),3));g.setAttribute("uv",new THREE.BufferAttribute(B.uv.f32(),2));g.setIndex(B.idx.idx(B.n));
    const m=new THREE.Mesh(g,floor.material);m.receiveShadow=true;scene.add(m);}
  if(!SIN_DIBUJO){for(const k in BATCH){const B=BATCH[k];if(B.n)relLote(B,[[B.pos,3],[B.nor,3],[B.uv,2],[B.col,3]],B.idx,"n");}
    for(const k in ASTAT.B){const B=ASTAT.B[k];if(B.nv)relLote(B,[[B.p,3],[B.n,3],[B.uv,2],[B.c,3],[B.ce,1]],B.i,"nv");}}
  relCajas();relHuecoCajas();SUELO.G.clear();SUELO.n=0;
  for(const k in MODEL_INST)for(const p of MODEL_INST[k].pl)p[1]+=relEn(p[0],p[2]);
  for(const l of [...LS,...FIRES])l.y+=relEn(l.x,l.z);for(const l of SMOKE)l.y+=relEn(l.x,l.z);
  for(const c of [...CONFIG.botin.cajas,...CONFIG.arsenal.cajas]){const y=relEn(c.x,c.z);if(y)c.y=(c.y??0.15)+y;}
  for(const r of INTR){const y=relEn((r.x0+r.x1)/2,(r.z0+r.z1)/2);r.y0+=y;r.y1+=y;}
  for(const u of DUS){const y=relEn((u.x0+u.x1)/2,(u.z0+u.z1)/2);if(y<-0.01)u.rel=y;} // el interior se dibuja al acercarse (stepDU)
  for(const l of TV_LUGARES)l[2]+=relEn(l[1],l[3]);}
// lo que se arma al acercarse: baja punto por punto, igual que lo fijo; los choques, con el alto del centro
function relUnidad(u){const y=u.rel;for(const k in u.S.B){const p=u.S.B[k].p;for(let i=0;i<p.n;i+=3)p.a[i+1]+=relEn(p.a[i],p.a[i+2]);}for(const c of u.cols){c.y0+=y;c.y1+=y;}for(const l of u.lights)l.y+=y;}
