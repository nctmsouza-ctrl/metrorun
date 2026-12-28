/* Metrorunners · js/juego/correas-mascara.js — las correas de las máscaras: venían con pocos puntos y para otra cabeza, así que hacían punta en el aire, zigzag en el cuello y se despegaban del pelo.
   Se tejen de nuevo tirantes: una cinta que sale de cada hebilla y rodea cabeza y pelo por el camino más corto, como un elástico. La llama gorroFino (cortes.js).
   Script clásico: comparte el ámbito global con los demás js/ (va después de cortes.js). */
"use strict";
const MCOR={tramos:32,sale:0.0028,grueso:0.0036,capucha:0.031,nuca:0.012,aprieta:0.0025,negra:"cristobal"}; // aprieta: cuánto hunde el pelo la cinta de la frente (m) · tramos por correa · cuánto se separa de lo que toca · grosor (m) · cuánto más adelante parte el elástico de las antiparras cuando pasa sobre la capucha, para que su borde no lo corte · cuánto se mete la de la nuca en la máscara · a quién se le tiñe el elástico como la máscara, porque el suyo salía blanco
// las dos vueltas de la máscara: la de arriba, sobre la coronilla, y la de la nuca
function mcorBusca(g,u){
  const P=g.attributes.position.array,R=_trajePartes(g),M=new Map(),L=[];
  for(const i of new Set(g.index.array)){if(i>=u.desde||P[i*3+1]<1.3)continue;const k=R(i);(M.get(k)||M.set(k,[]).get(k)).push(i);}
  // el barbijo de los cascos: dos varillas por lado y su nudo, que terminaban en el aire bajo la mandíbula
  {const lar=[],nu=[],ba=[];for(const V of M.values()){if(V.length!==48&&V.length!==300&&V.length!==150)continue;let a=9,b=-9,x=9,X=0;for(const i of V){a=Math.min(a,P[i*3+1]);b=Math.max(b,P[i*3+1]);x=Math.min(x,Math.abs(P[i*3]));X=Math.max(X,Math.abs(P[i*3]));}
      if(a>1.3&&b<1.375&&x>0.01&&X<0.09&&P[V[0]*3+2]<0){ba.push(V);continue;}if(a<1.35||b>1.49||x<0.068||X>0.13)continue;if(V.length===48&&b-a>0.045)lar.push(V);else if(V.length===300&&b-a<0.012&&a>1.41&&b<1.435)nu.push(V);}
    if(lar.length===4)L.push({V:[...lar,...nu,...ba].flat(),barba:true});}
  for(const V of M.values()){
    if(V.length<70||V.length>400)continue;const a=[9,9,9],b=[-9,-9,-9];for(const i of V)for(let k=0;k<3;k++){a[k]=Math.min(a[k],P[i*3+k]);b[k]=Math.max(b[k],P[i*3+k]);}
    const an=b[0]-a[0],al=b[1]-a[1],la=b[2]-a[2];if(V.length===364&&a[1]>1.47&&al<0.032&&a[2]<-0.09&&b[2]>0.1){L.push({V,luz:true});continue;} // la cinta de la linterna de frente
    if((V.length===258||V.length===364)&&a[1]>1.48&&al<0.06&&a[2]<-0.07&&b[2]>0.1){L.push({V,luz:true,cintillo:true});continue;} // el de Elisa y el de Camila: eran un aro que flotaba alrededor de la cabeza
    if(an<0.12||a[2]>-0.02||a[2]<-0.085||la<0.09)continue;
    if(a[1]>1.39&&a[1]<1.43&&al>0.09)L.push({V,alta:true});else if(a[1]>1.33&&b[1]<1.43&&al<0.06)L.push({V,alta:false});
    else if(a[1]>1.42&&al<0.055&&an>0.17&&b[2]>0.08)L.push({V,lente:true}); // el elástico de las antiparras
  }
  return L;
}
function mcorArma(g,u,id,L,z,X,T,mas,n0,fin,gorro,capucha,pt){
  const P=g.attributes.position.array,I=g.index.array,O=corteCentro(id),U=g.attributes.uv,S=[],pun=(A,i)=>[A[i*3],A[i*3+1],A[i*3+2]];
  // lo que aprieta: la cabeza sin orejas y el pelo sin la cola
  for(let t=0;t<I.length;t+=3){if(I[t]<u.desde)continue;const p=[0,1,2].map(k=>pun(P,I[t+k]));if(p.every(q=>q[2]>-0.075)&&!p.some(q=>Math.abs(q[0])>0.084&&q[1]<O.y+0.02&&q[1]>O.y-0.05&&q[2]>-0.01))S.push(p);}
  const piel=S.slice(),conCola=(g.userData.huesos||[]).includes("coleta0"); // el cintillo y la correa de la nuca van por debajo de la cola: aprietan la piel, más el grosor del pelo
  const H=g.userData.corte?.g,pelo=()=>{if(!H)return;S.length=piel.length;const A=H.attributes.position.array,J=H.index.array,W=H.attributes.skinWeight,B=H.attributes.skinIndex,hq=g.userData.huesos||[],co=hq.indexOf("coleta0"),cola=i=>{if(co<0)return false;let w=0;for(let k=0;k<4;k++){const h=B.getComponent(i,k);if(String(hq[h]).startsWith("coleta"))w+=W.getComponent(i,k);}return w>0.15;};
    for(let t=0;t<J.length;t+=3)if(!cola(J[t])&&!cola(J[t+1])&&!cola(J[t+2]))S.push([0,1,2].map(k=>pun(A,J[t+k])));};pelo();
  // de dónde sale el color: de la cara de afuera, en el medio; el revés viene oscuro
  const de=(i,v)=>Math.abs(P[i*3])<0.03?P[i*3+1]*v+P[i*3+2]:-9,tono=(V,v=0)=>V.reduce((m,i)=>de(i,v)>de(m,v)?i:m,V[0]),tinta=(V,v)=>{const i=tono(V,v);return [U.getX(i),U.getY(i)];},ma=L.find(l=>l.alta)||L.find(l=>!l.lente&&!l.luz&&!l.barba),uvM=ma&&tinta(ma.V,ma.alta?1:0); // las dos vueltas de la máscara, de la misma cinta
  const papada=()=>{let m=null;for(let i=u.desde;i<u.desde+CABEZA.d.nv;i++){const p=pun(P,i);if(Math.abs(p[0])<0.006&&p[2]<-0.038&&p[2]>-0.06&&p[1]>1.3&&p[1]<1.38&&(!m||p[1]<m[1]))m=p;}return m?[[0,m[1],m[2]]]:[];}; // debajo del mentón
  const go=[];for(const t of T)if(gorro(t))go.push([0,1,2].map(k=>X[fin(t[k])]));
  const bajo=go.reduce((m,p)=>p.reduce((n,q)=>q[2]>0.05?Math.min(n,q[1]):n,m),9); // el borde del gorro por atrás
  // la linterna misma no aprieta la cinta: es de piezas chicas, y el gorro no. Descartar todo el medio de la frente hundía la cinta en el gorro de Boris
  const R=_trajePartes(g),anc=new Map();for(const i of new Set(I)){if(i>=u.desde)continue;const k=R(i),q=anc.get(k)||anc.set(k,[9,-9]).get(k);q[0]=Math.min(q[0],P[i*3]);q[1]=Math.max(q[1],P[i*3]);}
  const chica=i=>{const q=i<u.desde&&anc.get(R(i));return !q||q[1]-q[0]<0.09;};
  for(const {V,luz,cintillo} of L)if(luz)mcorLuz(g,u,V,z,cintillo?piel:S,pt,T.filter(t=>gorro(t)&&!(gorro(t,1)===false&&chica(t[4]??t[0]))).map(t=>[0,1,2].map(k=>X[fin(t[k])])),X,T,mas,n0,tono(V),cintillo); // el gorro sin la linterna misma
  for(const {V,lente,alta,luz,barba} of L){if(luz)continue;
    const uv=lente&&!(uvM&&MCOR.negra.split(" ").includes(id))?tinta(V):uvM,SS=lente&&(capucha||V.reduce((m,i)=>P[i*3+2]>0.05?Math.max(m,P[i*3+1]):m,-9)-0.014>bajo)?S.concat(go):conCola&&!lente&&!alta&&!barba?piel:S; // las antiparras van por encima del gorro o del casco si se cruzan con él; si pasan por debajo de su borde, y siempre las de la máscara, aprietan el pelo
    const Q=V.map(i=>pun(P,i)),med=F=>[0,1,2].map(k=>F.reduce((s,p)=>s+p[k],0)/F.length),pta=s=>{const F=Q.filter(p=>p[0]*s>0.03),m=Math.min(...F.map(p=>p[2]));return med(F.filter(p=>p[2]<m+0.008));};
    const cima=s=>{const F=Q.filter(p=>p[0]*s>0),m=Math.max(...F.map(p=>p[1]));return med(F.filter(p=>p[1]>m-0.006));},D=barba?cima(1):pta(1),E=barba?cima(-1):pta(-1);if(capucha)for(const p of [D,E]){p[2]-=MCOR.capucha;p[0]=Math.sign(p[0])*0.113;}if(!lente&&!alta&&!barba)for(const p of [D,E]){p[2]-=MCOR.nuca;p[0]*=0.97;}const c=[0,(D[1]+E[1])/2,(D[2]+E[2])/2],F=barba?papada():Q.filter(p=>Math.abs(p[0])<0.03);if(!F.length)continue;
    const f=med(F),l=Math.hypot(f[1]-c[1],f[2]-c[2]),ey=(f[1]-c[1])/l,ez=(f[2]-c[2])/l,alto=p=>-ez*(p[1]-c[1])+ey*(p[2]-c[2]),lejos=p=>ey*(p[1]-c[1])+ez*(p[2]-c[2]),hs=F.map(alto),an=barba?0.0055:clamp((Math.max(...hs)-Math.min(...hs))/2,0.004,lente?0.011:0.007);
    // el corte de la cabeza en el plano de la correa, y su envoltura (con lo que queda entre ese canto y el medio de la cinta): el elástico no entra en los huecos
    const SC=SS.filter(p=>{const a=alto(p[0]),b=alto(p[1]),c=alto(p[2]);return Math.min(a,b,c)<=an+1e-6&&Math.max(a,b,c)>=-an-1e-6;}); // solo lo que cruza la cinta
    const canto=h=>{
      const C=[[D[0],0],[E[0],0]];for(const e of capucha?[1,0.75,0.5,0.25,0]:[1,0.5,0])for(const p of SC){const a=p.map(q=>alto(q)-h*e);for(let k=0;k<3;k++){const j=(k+1)%3;if(a[k]*a[j]>=0)continue;const w=a[k]/(a[k]-a[j]),y=lerp(lejos(p[k]),lejos(p[j]),w);if(y>(capucha?0.003:0.012)&&!(barba&&y>l))C.push([lerp(p[k][0],p[j][0],w),y]);}}
      C.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const lado=L=>{const B=[];for(const p of L){while(B.length>1){const [a,b]=B.slice(-2);if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break;B.pop();}B.push(p);}return B;},B=[...lado(C),...lado(C.slice().reverse())];
      let G=[...new Set(B.filter(p=>p[1]>0.001))].sort((a,b)=>Math.atan2(a[1],a[0])-Math.atan2(b[1],b[0]));G=[[D[0],0],...G,[E[0],0]];
      const d=[0];for(let i=1;i<G.length;i++)d.push(d[i-1]+Math.hypot(G[i][0]-G[i-1][0],G[i][1]-G[i-1][1]));let K=Array.from({length:MCOR.tramos+1},(_,i)=>{const s=d[d.length-1]*i/MCOR.tramos;let j=1;while(j<d.length-1&&d[j]<s)j++;const w=(s-d[j-1])/(d[j]-d[j-1]||1);return [lerp(G[j-1][0],G[j][0],w),lerp(G[j-1][1],G[j][1],w)];});
      for(let v=0;v<2;v++)K=K.map((p,i)=>i&&i<K.length-1?[0,1].map(k=>(K[i-1][k]+2*p[k]+K[i+1][k])/4):p);
      return K.map((p,i)=>{const a=K[Math.max(0,i-1)],b=K[Math.min(K.length-1,i+1)],x=b[1]-a[1],y=a[0]-b[0],r=Math.hypot(x,y)||1,n=[x/r,y/r],q=e=>[p[0]+n[0]*e,c[1]+ey*(p[1]+n[1]*e)-ez*h,c[2]+ez*(p[1]+n[1]*e)+ey*h];const s=MCOR.sale+(capucha?0.0015:0);return [q(s),q(s-MCOR.grueso)];});};
    const A=canto(-an),B=canto(an),o=tono(V);
    // el elástico de las antiparras aplasta la punta de la oreja: antes salía a través de la cinta como un cuerno
    if(lente&&!capucha){const M=canto(0).map(q=>[q[1][0],lejos(q[1])]);for(let i=u.desde;i<u.desde+CABEZA.d.nv;i++){const x=P[i*3],p=pun(P,i),h=alto(p),l=lejos(p);if(Math.abs(x)<0.07||h<-an-0.014||h>an+0.04)continue;
      let t=0;for(let k=1;k<M.length;k++){const [a,b]=[M[k-1],M[k]];if(a[0]*x>0&&b[0]*x>0&&(a[1]-l)*(b[1]-l)<=0)t=Math.max(t,Math.abs(lerp(a[0],b[0],(l-a[1])/(b[1]-a[1]||1))));}
      if(t&&Math.abs(x)>t-0.001)P[i*3]=Math.sign(x)*lerp(Math.abs(x),t-0.001,_ctxS(-an-0.014,-an,h));}}
    const fila=(R,k,e)=>R.map((p,i)=>{let m=9,a=o;for(let j=0;j<V.length;j++){const d=(Q[j][0]-p[k][0])**2+(Q[j][1]-p[k][1])**2+(Q[j][2]-p[k][2])**2;if(d<m){m=d;a=V[j];}}X.push(p[k]);mas.push({a,b:a,c:3,q:X.length-1,uv:[uv[0]+i*1.5e-4,uv[1]+e*3e-4]});return n0+mas.length-1;});
    for(const [r,s] of [[fila(A,1,0),fila(A,0,1)],[fila(A,0,1),fila(B,0,3)],[fila(B,0,3),fila(B,1,4)],...(capucha?[[fila(B,1,5),fila(A,1,6)]]:[])])for(let i=1;i<r.length;i++)T.push([r[i-1],r[i],s[i],z,o],[r[i-1],s[i],s[i-1],z,o]); // el canto lleva sus propios puntos: así el derecho queda plano. Sobre la capucha se alcanza a ver el revés
  }
}
// la cinta de la linterna: una vuelta entera, tirante sobre pelo, gorro, casco o capucha
function mcorLuz(g,u,V,z,S,de,go,X,T,mas,n0,o,cintillo){
  const P=g.attributes.position.array,I=g.index.array,U=g.attributes.uv,Q=V.map(i=>[P[i*3],P[i*3+1],P[i*3+2]]),N=64,SS=S.concat(go);
  for(let t=0;t<I.length;t+=3){if(I[t]<u.desde)continue;const p=[0,1,2].map(k=>[P[I[t+k]*3],P[I[t+k]*3+1],P[I[t+k]*3+2]]);if(p.some(q=>q[2]<=-0.075)&&p.every(q=>q[1]>1.47))SS.push(p);} // la frente
  // el plano de la vuelta: por el medio de la cinta adelante y atrás
  const me=F=>[1,2].map(k=>F.reduce((s,p)=>s+p[k],0)/F.length),z0=Math.min(...Q.map(p=>p[2])),z1=Math.max(...Q.map(p=>p[2])),a=me(Q.filter(p=>p[2]<z0+0.02)),b=me(Q.filter(p=>p[2]>z1-0.02)),l=Math.hypot(b[0]-a[0],b[1]-a[1]),ey=(b[0]-a[0])/l,ez=(b[1]-a[1])/l,c=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const alto=p=>ez*(p[1]-c[0])-ey*(p[2]-c[1]),lejos=p=>ey*(p[1]-c[0])+ez*(p[2]-c[1]),F=Q.filter(p=>p[2]>z1-0.02).map(alto),an=clamp((Math.max(...F)-Math.min(...F))/2,0.006,cintillo?0.0135:0.011);
  const canto=h=>{
    const C=[];for(const e of [1,0.5,0])for(const p of SS){const w=p.map(q=>alto(q)-h*e);for(let k=0;k<3;k++){const j=(k+1)%3;if(w[k]*w[j]>=0)continue;const f=w[k]/(w[k]-w[j]);C.push([lerp(p[k][0],p[j][0],f),lerp(lejos(p[k]),lejos(p[j]),f)]);}}
    C.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const lado=L=>{const B=[];for(const p of L){while(B.length>1){const [a,b]=B.slice(-2);if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break;B.pop();}B.push(p);}B.pop();return B;},G=[...lado(C),...lado(C.slice().reverse())];
    // siempre desde el medio de la frente, para que los dos cantos calcen
    const R=Array.from({length:N},(_,i)=>{const t=i/N*6.28319,x=Math.sin(t),y=-Math.cos(t);let r=0;for(let k=0;k<G.length;k++){const p=G[k],q=G[(k+1)%G.length],dx=q[0]-p[0],dy=q[1]-p[1],d=x*dy-y*dx;if(Math.abs(d)<1e-9)continue;const e=(p[0]*dy-p[1]*dx)/d,f=(p[0]*y-p[1]*x)/d;if(e>0&&f>=-1e-6&&f<=1+1e-6)r=Math.max(r,e);}return [x*r,y*r];});
    return R.map((p,i)=>{const a=R[(i+N-1)%N],b=R[(i+1)%N],x=b[1]-a[1],y=a[0]-b[0],r=Math.hypot(x,y)||1,n=[x/r,y/r],q=e=>[p[0]+n[0]*e,c[0]+ey*(p[1]+n[1]*e)+ez*h,c[1]+ez*(p[1]+n[1]*e)-ey*h];const s=cintillo?lerp(0.0035,0.0135,_ctxS(-0.075,-0.02,q(0)[2])):MCOR.sale;return [q(s),q(s-MCOR.grueso)];});};
  const A=canto(-an),B=canto(an);
  // la cinta aprieta el pelo: lo que queda bajo ella se hunde, y arriba y abajo vuelve de a poco a su altura. Sin esto el pelo la tapaba por atrás
  const H=g.userData.corte?.g;if(H){const Y=H.attributes.position.array,m=B.map((q,i)=>{const x=(A[i][1][0]+q[1][0])/2,y=(lejos(A[i][1])+lejos(q[1]))/2;return [Math.atan2(x,-y),Math.hypot(x,y)];}).sort((p,q)=>p[0]-q[0]),W=H.attributes.skinWeight,D=H.attributes.skinIndex,hq=g.userData.huesos||[];
    for(let i=0;i<Y.length/3;i++){const p=[Y[i*3],Y[i*3+1],Y[i*3+2]],h=Math.abs(alto(p));if(h>an+0.02)continue;let co=0;for(let k=0;k<4;k++)if(String(hq[D.getComponent(i,k)]).startsWith("coleta"))co+=W.getComponent(i,k);if(co>0.02||cintillo&&Math.abs(p[0])<0.034&&p[2]>0.06)continue; // el nacimiento de la cola pasa por encima
      const l=lejos(p),r=Math.hypot(p[0],l),t=Math.atan2(p[0],-l);let k=m.findIndex(q=>q[0]>t);if(k<0)k=0;const a=m[(k+m.length-1)%m.length],b=m[k],w=clamp((((t-a[0])%6.28319)+6.28319)%6.28319/((((b[0]-a[0])%6.28319)+6.28319)%6.28319||1),0,1),q=lerp(a[1],b[1],w)-MCOR.aprieta+0.007*_ctxS(an+0.001,an+0.02,h);
      if(r<=q)continue;const f=Math.max(q,r-(cintillo?0.009:0.004))/r,dl=l*f-l;Y[i*3]*=f;Y[i*3+1]+=ey*dl;Y[i*3+2]+=ez*dl;}H.attributes.position.needsUpdate=true;}
  // la linterna quedaba unos centímetros delante de la cinta: se corre hasta apoyarse en ella
  {const R=_trajePartes(g),M=new Map(),zf=(A[0][0][2]+B[0][0][2])/2;for(const i of new Set(I)){if(i>=u.desde||Math.abs(P[i*3+1]-a[0])>0.06)continue;const k=R(i);(M.get(k)||M.set(k,[]).get(k)).push(i);}
    const W=new Set();let za=-9;for(const L of M.values()){if(L.length<20)continue;const l=e=>L.reduce((m,i)=>{const v=de.has(i)?X[de.get(i)][e]:P[i*3+e];return [Math.min(m[0],v),Math.max(m[1],v)];},[9,-9]),x=l(0),y=l(1),q=l(2);if(x[1]-x[0]>0.08||y[1]-y[0]>0.08||Math.abs(x[0]+x[1])>0.03||q[0]>z0+0.012||q[1]>z0+0.03)continue;za=Math.max(za,q[1]);for(const i of L)W.add(i);}
    const d=zf-za+0.002,ya=new Set();if(W.size&&Math.abs(d)<0.06){for(const i of W){const j=de.get(i);if(j===undefined)P[i*3+2]+=d;else ya.add(j);}for(const m of mas)if(W.has(m.a)&&W.has(m.b))ya.add(m.q);for(const j of ya)X[j][2]+=d;}}
  const uv=[U.getX(o),U.getY(o)],fila=(R,k,e)=>Array.from({length:N+1},(_,i)=>{X.push(R[i%N][k]);mas.push({a:o,b:o,c:3,q:X.length-1,uv:[uv[0]+(N/2-Math.abs(i-N/2))*4e-5,uv[1]+e*3e-4]});return n0+mas.length-1;});
  for(const [r,s] of [[fila(A,1,0),fila(A,0,1)],[fila(A,0,1),fila(B,0,3)],[fila(B,0,3),fila(B,1,4)]])for(let i=1;i<=N;i++)T.push([r[i-1],s[i],r[i],z,o],[r[i-1],s[i-1],s[i],z,o]);
}
// la etiqueta rosada del filtro era una tablita plana que asomaba por arriba: se dobla sobre su curva
function mcorEtiqueta(g,u,fi){
  const f=fi[0];if(fi.length!==1)return;const P=g.attributes.position.array,R=_trajePartes(g),M=new Map(),x0=f.c[0];
  for(const i of new Set(g.index.array)){if(i>=u.desde||Math.abs(P[i*3]-x0)>0.03||Math.abs(P[i*3+1]-f.c[1])>0.06||P[i*3+2]>f.c[2]+0.05)continue;const k=R(i);(M.get(k)||M.set(k,[]).get(k)).push(i);}
  for(const V of M.values()){if(V.length<90||V.length>130)continue;const [y0,y1]=V.reduce((m,i)=>[Math.min(m[0],P[i*3+1]),Math.max(m[1],P[i*3+1])],[9,-9]);if(y1-y0>0.005||y0<f.c[1]+0.02)continue;
    const E=f.V.map(i=>filtroEje(f,[P[i*3],P[i*3+1],P[i*3+2]])),l=Math.hypot(f.a[1],f.a[2]),sy=Math.abs(f.a[2])/l,sz=-Math.sign(f.a[2])*f.a[1]/l;
    for(const i of V){const h=filtroEje(f,[P[i*3],P[i*3+1],P[i*3+2]])[0],ce=E.filter(e=>Math.abs(e[0]-h)<0.012),r=Math.max(f.r*0.9,...ce.map(e=>e[1]))+0.0014+(P[i*3+1]-y0)*0.5,w=(P[i*3]-x0)/r;
      P[i*3]=x0+f.a[0]*h+Math.sin(w)*r;P[i*3+1]=f.c[1]+f.a[1]*h+sy*Math.cos(w)*r;P[i*3+2]=f.c[2]+f.a[2]*h+sz*Math.cos(w)*r;}
  }
}
