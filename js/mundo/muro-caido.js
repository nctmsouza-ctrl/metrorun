/* Metrorunners · js/mundo/muro-caido.js — un pedazo de muro de albañilería que se vino abajo: paño de ladrillo con su estuco, ladrillos sueltos y trozo de cadena con fierros.
   Lo usa calle-caidos.js. Solo dibujo; el choque lo pone la escena. Medidas del ladrillo chileno de 29 x 14 x 9 cm. Script clásico. */
"use strict";
const panoLote=(x,z)=>bat("PZ_HOR@f"+Math.floor((x+1200)/125)+"."+Math.floor((z+800)/125)); // el mismo lote que usa pzP
// paño de muro caído, con el estuco hacia arriba: hiladas de ladrillo con traba que asoman en el canto quebrado y donde el estuco se soltó. a: a lo largo de L, b: a lo ancho, h: grosor
const PANO_ESTUCO=[0xd8d1c0,0xcfcabf,0xd6c39c,0xc9b7a2,0xb9c0bd];
// ladrillo con más o menos polvo de mortero encima
const panoLad=R=>{const c=pzCol([0x9c5a42,0xa8654a,0x8c4f3d,0xa3705a][R()*4|0]),k=.15+R()*R()*.6,t=.72+R()*.38;return c.map((v,i)=>(v*(1-k)+[.6,.56,.49][i]*k)*t);};
function caidoPano(R,x,y,z,L,W,yaw,tilt,col){const B=panoLote(x,z),T=.14,HI=.105,LA=.3,JU=.019,ct=Math.cos(tilt),st=Math.sin(tilt),cr=Math.cos(yaw),sr=Math.sin(yaw),r=(a,b)=>a+(b-a)*R(),sube=L/2*st+.01,UE=Math.max(3,L/.72),VE=Math.max(3,W/.5),
  P=(a,h,b)=>{const q=a*ct-h*st;return [x+q*cr-b*sr,y+h*ct+a*st+sube,z+q*sr+b*cr];},
  // cuadrilátero con normal hacia n (en el marco del paño)
  cara=(A,n,c,cb)=>{const V=A.map(q=>P(...q)),o=P(0,0,0),e=P(...n).map((v,i)=>v-o[i]),s=(i,k)=>V[i][k]-V[0][k],N=(s(1,1)*s(2,2)-s(1,2)*s(2,1))*e[0]+(s(1,2)*s(2,0)-s(1,0)*s(2,2))*e[1]+(s(1,0)*s(2,1)-s(1,1)*s(2,0))*e[2],b=B.n;
    A.forEach((q,i)=>pzV(B,V[i],e,.5+q[0]/UE,.235+(q[2]+q[1]*.5)/VE,i>1&&cb?cb:c));for(let i=1;i+1<A.length;i++)N>0?B.idx.p3(b,b+i,b+i+1):B.idx.p3(b,b+i+1,b+i);B.n+=A.length;};
  const nf=Math.max(3,Math.round(W/HI)),E=[],mor=pzCol(0x8d877a);let a0=r(-.1,.1),a1=r(-.1,.1);
  for(let j=0;j<nf;j++){a0=clamp(a0+r(-.17,.17),-.05,.4);a1=clamp(a1+r(-.17,.17),-.05,.4);const o=Math.max(0,1-Math.min(j,nf-1-j)/2.2)*.22;E.push([-L/2+a0+o*R(),L/2-a1-o*R()]);}
  // orilla del estuco: más adentro que el ladrillo, con mordidas
  const g0=R()*6.283,g1=R()*6.283,n=34,S=[];for(let i=0;i<n;i++){const g=i/n*6.283,c=Math.cos(g),s=Math.sin(g);let q=0;for(let k=1;k<40;k++){const t=k*L/60,j=Math.floor((s*t+W/2)/HI);if(j<0||j>=nf||c*t<E[j][0]||c*t>E[j][1])break;q=t;}
    const m=Math.max(0,Math.cos(g-g0)),w=Math.max(0,Math.cos(g-g1));q*=1-.36*m*m*m*m-.2*w*w*w*w*w-(R()<.3?r(.06,.17):r(.02,.07));S.push([c*q,s*q]);}
  const tapa=(a,b)=>{const g=(Math.atan2(b,a)+6.283)%6.283/6.283*n,i=g|0,p=S[i%n],q=S[(i+1)%n],d=Math.hypot(a,b);return d<Math.min(Math.hypot(...p),Math.hypot(...q))-.02;};
  for(let j=0;j<nf;j++){const b0=-W/2+j*HI,b1=b0+HI-JU,[e0,e1]=E[j];
    cara([[e0+.018,T-.006,b0-JU],[e1-.018,T-.006,b0-JU],[e1-.018,T-.006,b1],[e0+.018,T-.006,b1]],[0,1,0],mor);
    // mortero al fondo de las juntas del canto: sin él los ladrillos quedaban separados, como teclas
    for(const [e,s] of [[e0+.018,-1],[e1-.018,1]])cara([[e,T-.006,b0-JU],[e,T-.006,b1],[e,0,b1],[e,0,b0-JU]],[s,0,0],mor.map(v=>v*.8),mor.map(v=>v*.45));
    for(const [k,b,s] of [[j-1,b0+.014,-1],[j+1,b1-.014,1]])if(!E[k])cara([[e0+.02,T-.006,b],[e1-.02,T-.006,b],[e1-.02,0,b],[e0+.02,0,b]],[0,0,s],mor.map(v=>v*.8),mor.map(v=>v*.45));cara([[e0+.03,0,b0-JU],[e1-.03,0,b0-JU],[e1-.03,0,b1],[e0+.03,0,b1]],[0,-1,0],mor.map(v=>v*.45));
    const ab=(k)=>!E[k]?[0,0]:E[k],[p0,p1]=ab(j-1),[q0,q1]=ab(j+1);
    for(let a=e0-((e0+L)%LA)-(j%2?LA/2:0);a<e1;a+=LA){const u=Math.max(a,e0),v=Math.min(a+LA-JU,e1);if(v-u<.05)continue;const ini=u-e0<.02||a<=e0,fin=e1-v<.03;
      const sinT=[[u,b0],[v,b0],[u,b1],[v,b1]].every(q=>tapa(...q)),c=panoLad(R),o=c.map(v=>v*.55),d=r(-.004,.004),s0=ini?r(-.045,.045):0,s1=fin?r(-.045,.045):0,z0=b0+r(-.02,.012),z1=b1+r(-.012,.02);
      if(!sinT)cara([[u+s0,T+d,u<p0||v>p1?z0:b0],[v+s1,T+d,u<p0||v>p1?z0:b0],[v-s1,T+d,u<q0||v>q1?z1:b1],[u-s0,T+d,u<q0||v>q1?z1:b1]],[0,1,0],c);
      if(ini)cara([[u+s0,T+d,b0],[u-s0,T+d,b1],[u-s0,0,b1],[u+s0,0,b0]],[-1,0,0],c,o);if(fin)cara([[v+s1,T+d,b0],[v-s1,T+d,b1],[v-s1,0,b1],[v+s1,0,b0]],[1,0,0],c,o);
      if(u<p0||v>p1)cara([[u+s0,T+d,z0],[v+s1,T+d,z0],[v+s1,0,z0],[u+s0,0,z0]],[0,0,-1],c,o);if(u<q0||v>q1)cara([[u-s0,T+d,z1],[v-s1,T+d,z1],[v-s1,0,z1],[u-s0,0,z1]],[0,0,1],c,o);}}
  // estuco: capa de 2 cm con el canto claro del mortero fresco y la pintura gastada hacia la orilla
  const H=T+.02,pi=pzCol(col).map(v=>v*.86),ga=pi.map((v,i)=>(v*.72+mor[i]*.28)*.9),fr=pzCol(0xb7b0a2),A=S.map(p=>[p[0]*.62,H+.002,p[1]*.62]);
  for(let i=0;i<n;i++){const k=(i+1)%n,p=S[i],q=S[k],t=r(.85,1.08),C=ga.map(v=>v*t);cara([[p[0],H,p[1]],[q[0],H,q[1]],A[k],A[i]],[0,1,0],C,pi);cara([[p[0],H,p[1]],[q[0],H,q[1]],[q[0]*1.01,T-.004,q[1]*1.01],[p[0]*1.01,T-.004,p[1]*1.01]],[(p[0]+q[0])/2,0,(p[1]+q[1])/2].map((v,_,l)=>v/Math.hypot(...l)),fr,fr.map(v=>v*.7));}
  const b0=B.n,up=P(0,1,0).map((v,i)=>v-P(0,0,0)[i]);[[0,H+.002,0],...A].forEach((q,i)=>pzV(B,P(...q),up,.5+q[0]/UE,.235+q[2]/VE,pi.map(v=>v*(i?.86+.14*Math.sin(i*1.2+g0):.85))));
  for(let i=0;i<n;i++)B.idx.p3(b0,b0+1+(i+1)%n,b0+1+i);B.n+=n+1;}
// ladrillo suelto, entero o partido
function caidoLadrillo(R,x,y,z){const w=R()<.45?.29:.1+R()*.12,p=R()<.3?[.07,.14]:[.14,.07];pzCaja("PZ_HOR",x,y-.012,z,w,p[1],p[0],R()*6.283,panoLad(R),{cab:(R()-.5)*.35,rol:(R()-.5)*.35});}
// pedazo de cadena de hormigón, con los cuatro fierros saliendo doblados por las dos puntas
function caidoCadena(R,P,Q){const r=(a,b)=>a+(b-a)*R(),d=[Q[0]-P[0],Q[1]-P[1],Q[2]-P[2]],L=Math.hypot(...d),e=d.map(v=>v/L),l=Math.hypot(e[0],e[2])||1,s=[-e[2]/l,0,e[0]/l],n=[s[1]*e[2]-s[2]*e[1],s[2]*e[0]-s[0]*e[2],s[0]*e[1]-s[1]*e[0]].map(v=>-v),B=panoLote(P[0],P[2]),A=.1,N=7,m=8,G=[];
  if(n[1]<0)for(let i=0;i<3;i++)n[i]=-n[i];
  const K=[[-1,-1],[0,-1.02],[1,-1],[1.02,0],[1,1],[0,1.02],[-1,1],[-1.02,0]];
  for(let j=0;j<=N;j++){const G1=[];for(let i=0;i<m;i++){const pu=j===0||j===N,t=j/N*L+(pu?r(-.09,.09):r(-.03,.03)),q=pu?r(.6,.95):r(.93,1.04)*(R()<.12?.8:1),a=K[i][0]*A*q,b=K[i][1]*A*q;G1.push([0,1,2].map(k=>P[k]+e[k]*t+s[k]*a+n[k]*b+(k===1?A:0)));}G.push(G1);}
  const c0=pzCol(0xa09a8d),uv=(q)=>[.5+((q[0]-P[0])*e[0]+(q[2]-P[2])*e[2]-L/2)/3,.2+(q[1]-P[1]+(q[0]-P[0])*s[0]+(q[2]-P[2])*s[2])/3];
  // triángulo con la normal hacia afuera de o
  const tri=(a,b,c,f,o)=>{const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);let N=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...N)||1,d=N[0]*(a[0]-o[0])+N[1]*(a[1]-o[1])+N[2]*(a[2]-o[2])<0?-1:1,b0=B.n;N=N.map(v=>v/l*d);for(const q of [a,b,c])pzV(B,q,N,...uv(q),c0.map(v=>v*f));d>0?B.idx.p3(b0,b0+1,b0+2):B.idx.p3(b0,b0+2,b0+1);B.n+=3;};
  const eje=t=>[0,1,2].map(k=>P[k]+d[k]*t+(k===1?A:0));
  for(let j=0;j<N;j++)for(let i=0;i<m;i++){const k=(i+1)%m,f=.6+.45*(K[i][1]+K[k][1]+2)/4+r(-.05,.05),o=eje((j+.5)/N);tri(G[j][i],G[j+1][i],G[j+1][k],f,o);tri(G[j][i],G[j+1][k],G[j][k],f,o);}
  for(const [g,w] of [[G[0],1],[G[N],-1]]){const c=[0,1,2].map(k=>g.reduce((a,p)=>a+p[k],0)/m+e[k]*w*.03);for(let i=0;i<m;i++)tri(c,g[i],g[(i+1)%m],1.05,eje(.5));}
  for(const [O,w] of [[P,-1],[Q,1]])for(const [a,b] of [[-.06,-.06],[.06,-.06],[.06,.06],[-.06,.06]]){if(R()<.2)continue;let p=[0,1,2].map(k=>O[k]+s[k]*a+n[k]*b+(k===1?A:0)-e[k]*w*.08),v=e.map(q=>q*w);const t=r(.3,.75);for(let i=0;i<4;i++){v=[v[0]+r(-.22,.22),v[1]+r(-.2,.12),v[2]+r(-.22,.22)];const q=p.map((o,k)=>o+v[k]*t/4);q[1]=Math.max(q[1],Math.min(P[1],Q[1])+.012);pzBarra("PZ_MET",p,q,.009,0x6a3d27,5);p=q;}}}
// el montón de mortero molido y tierra sobre el que cayó todo: loma despareja que se pierde en el suelo. Devuelve su alto en (a,b), para posar encima lo demás
function caidoLoma(R,M,ra,rf,alto){const g=[R()*6.283,R()*6.283,R()*6.283],h=(a,b)=>{const x=a/ra,z=(b-.55)/rf,t=Math.atan2(z,x),d=Math.hypot(x,z)/(1+.16*Math.sin(t*3+g[0])+.1*Math.sin(t*5+g[1])),k=Math.max(0,1-d),H=k*k*(3-2*k)*alto*(1+.28*Math.sin(a*4.1+g[2])*Math.sin(b*4.7+g[0]))+.016*Math.sin(a*11+g[1])*Math.sin(b*13+g[2])-.034;return H;},hunde=H=>H<.022?H-.06:H; // la orilla se hunde de golpe, bajo las manchas de mugre: si no, asoma como una franja;
  // con la tierra de la plaza: el hormigón muestra sus juntas y la gravilla se ve mojada en lo plano
  const c0=M.P(0,0,0),B=bat("VR_TIE@v"+Math.floor((c0[0]+1200)/250)+"."+Math.floor((c0[2]+800)/250)),n=26,m=18,b0=B.n,V=[],k=M.k,s=.05;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=(i/n*2-1)*ra*1.25,b=.55+(j/m*2-1)*rf*1.25,p=M.P(a,h(a,b),b),px=M.P(a+s,h(a+s,b),b),pz=M.P(a,h(a,b+s),b+s),u=px.map((v,q)=>v-p[q]),w=pz.map((v,q)=>v-p[q]);let N=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...N)*(N[1]<0?-1:1);N=N.map(v=>v/l);
    const t=.62+R()*.3,q=R()<.25?[.67,.5,.43]:[.7,.61,.55];const e=hunde(h(a,b))-h(a,b);p[1]+=e*k;pzV(B,p,N,p[0]/2.4,p[2]/2.4,q.map(v=>v*t*clamp(.75+h(a,b)*3,.75,1)));V.push(p);}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=b0+j*(n+1)+i,c=a+n+1,P=V[a-b0],Q=V[a+1-b0],W=V[c-b0];if(Math.max(P[1],Q[1],W[1],V[c+1-b0][1])<M.y-.012)continue;const y=(Q[2]-P[2])*(W[0]-P[0])-(Q[0]-P[0])*(W[2]-P[2]);y>0?B.idx.p3(a,a+1,c):B.idx.p3(a,c,a+1);y>0?B.idx.p3(a+1,c+1,c):B.idx.p3(a+1,c,c+1);}
  B.n+=(n+1)*(m+1);return (a,b)=>Math.max(0,h(a,b));}
