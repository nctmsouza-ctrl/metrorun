/* Metrorunners · js/mundo/cantos-rotos.js — columnas, vigas, dinteles y aleros con el canto gastado y quebrado, en vez de cajas de filo perfecto.
   Lo llama abx (arquitectura.js) con cada caja larga y angosta de hormigón, estuco o pintura: mata un poco los cuatro cantos largos y les saca pedazos, a veces con el fierro a la vista.
   Solo dibujo: las medidas de afuera y el choque no cambian, y el azar sale de la posición. CONFIG.mundo.cantos. Script clásico: va justo después de arquitectura.js. */
"use strict";
const CANTO={n:0,m:0,F:[],K:{conc:1,stuc:1,pint:1,brick:1,met:1},col:[0.5,0.475,0.435],fierro:[0.3,0.15,0.08]};
// un canto: lista [t, cuánto entra por una cara, cuánto por la otra, ¿quebrado?] a lo largo de la pieza
// hasta: dónde deja de haber quiebres (lo de más arriba nadie lo ve de cerca)
// gran: este canto trae además una esquina reventada, cerca del suelo
function cantoPerfil(R,L,tope,C,hasta,pr,gran){
  const b=Math.min(C.bisel,tope*0.3),P=[[0,b,b,0]],H=Math.min(L,hasta),n=R()<pr?H/C.cada:0;let t=0;const N=Math.min(C.tope,(n|0)+(R()<n%1?1:0)),T=[];for(let i=0;i<N;i++)T.push(R()*H);const G=gran?0.45+R()*Math.min(1.6,H*0.45):-1;if(gran)T.push(G);T.sort((p,q)=>p-q);
  for(const c of T){const y=c===G,g=R(),l=y?Math.min(L*0.4,0.55+g*0.6):Math.min(L*0.7,0.07+g*g*0.6),d=y?tope*1.15:Math.min(tope,(0.35+0.65*R())*C.hondo*(0.4+0.9*g)),t0=c-l/2;if(t0<t+0.03||t0+l>L-0.03||!y&&gran&&Math.abs(c-G)<0.75)continue;
    // parte de golpe, entra y sale con dientes y es más hondo hacia un lado: si no, queda un rombo. El quinto número es cuánto se hunde el fondo
    const m=y?7:l<0.16?2:l<0.3?3:5,pico=0.2+R()*0.6,lado=y?0.8+R()*0.2:0.35+R()*0.65,otro=y?0.8+R()*0.2:0.35+R()*0.65;P.push([t0,b,b,1]);if(y)P.gran=[t0,t0+l,d];
    for(let i=0;i<m;i++){const u=i===0?0.03+R()*0.07:i===m-1?0.97-R()*0.12:(i+0.15+R()*0.7)/m,h=(u<pico?u/pico:(1-u)/(1-pico))*0.45+0.55,w=0.4+R()*0.6,v=0.4+R()*0.6;P.push([t0+l*u,Math.max(b,d*h*lado*w*1.35),Math.max(b,d*h*otro*v*1.35),1,0.55+R()*0.17]);}
    P.push([t0+l,b,b,0]);t=t0+l;}
  P.push([L,b,b,0]);return P;}
const cantoEn=(P,t,k)=>{for(let i=1;i<P.length;i++)if(t<=P[i][0]+1e-6){const a=P[i-1],b=P[i],s=b[0]-a[0]<1e-6?0:(t-a[0])/(b[0]-a[0]);return a[k]+(b[k]-a[k])*s;}return P[P.length-1][k];};
// los barrios de fondo (lotes «@orq») quedan con cajas: son miles y se ven de lejos
// caras de abx por eje: [eje, lado, bit de skip]
const CANTO_BIT=[[2,1],[8,4],[32,16]];
// o: {T: de la caja al mundo, q: con qué se dibuja cada cara, roto: material del quiebre, min: grueso mínimo}. Sin o, caja de abx derecha
function cantosRotos(k,mn,mx,col,skip,o){
  const q4=o&&o.q||aq,T3=o&&o.T,roto=o&&o.roto||"conc";
  const C=CONFIG.mundo.cantos;if(!C||ACH.startsWith("@orq")||!(o&&o.roto)&&!CANTO.K[k.replace("#","")])return false;
  const S=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]],fino=Math.min(...S),met=k==="met"||k==="met#",blo=Math.max(...S)<C.largo; // blo: un bloque suelto, más picado
  if(met&&(fino<0.28||S[1]<2||S[1]<Math.max(S[0],S[2])))return false; // de los pintados de fierro, solo los pilares gruesos: son de hormigón con pintura
  const mi=o&&o.min||(blo?0.2:C.min),lar=blo?0.6:C.largo;let e=0;for(let i=1;i<3;i++)if(S[i]>S[e])e=i;
  let f=(e+1)%3,g=(e+2)%3;if(S[e]<lar)return false;
  // un muro: solo sus esquinas de pie, sin matar el filo (los tramos seguidos se verían con una ranura) y con pedazos más separados
  let P0=blo?CANTO.bloque||(CANTO.bloque={...C,cada:0.4,hondo:C.hondo*0.8}):C;if(S[f]>C.max||S[g]>C.max){if(S[1]<lar)return false;e=1;f=2;g=0;P0=CANTO.muro||(CANTO.muro={...C,bisel:0.0005,cada:C.muro,hondo:C.hondo*1.3});}
  // arriba de C.alto la pieza queda como caja; y de los muros, solo algunos
  const L=S[e];if(mn[1]>C.alto||P0===CANTO.muro&&Math.abs(Math.sin(mn[0]*7.1+mn[2]*3.7)*4375.5)%1>C.muros||S[f]<mi||S[g]<mi)return false;
  const M0=T3?T3(mn):mn,R0=aRand(Math.round(Math.abs(M0[0]*77+M0[2]*31)*10)+5),pr=e===1&&!blo&&P0===C?C.pilar:C.canto,cual=e===1&&P0===C&&!blo&&mn[1]<2&&L>2&&Math.min(S[f],S[g])>=0.2&&R0()<C.grande?R0()*4|0:-1,R=aRand(Math.round(Math.abs(M0[0]*131+M0[2]*57+M0[1]*23)*10)+7),tope=Math.min(S[f],S[g])*0.4,ve=(o,s)=>!(skip&CANTO_BIT[o][s]);
  const X=(t,a,b)=>{const p=[0,0,0];p[e]=mn[e]+t;p[f]=a;p[g]=b;return T3?T3(p):p;},claro=col.map(v=>Math.min(1,v*1.12+0.02));
  // cuatro cantos: E[s][r], s lado en f, r lado en g. Si una de sus dos caras no se dibuja, el canto queda entero
  const E=[0,1].map(s=>[0,1].map(r=>ve(f,s)&&ve(g,r)?cantoPerfil(R,L,tope,P0,e===1?C.alto-mn[1]:1e9,pr,4*s+2*r===cual):null)),av=(P,t,k)=>P?cantoEn(P,t,k):0;
  const tira=(o,s)=>{if(!ve(o,s))return;const [P,Q]=o===f?[E[s][0],E[s][1]]:[E[0][s],E[1][s]],q=o===f?g:f,c=o===f?2:1; // c: cuánto se come esa cara
    const T=[...new Set([0,L,...(P||[]).map(p=>p[0]),...(Q||[]).map(p=>p[0])])].sort((a,b)=>a-b),z=s?mx[o]:mn[o],V=(t,w)=>o===f?X(t,z,w):X(t,w,z);
    for(let i=1;i<T.length;i++){const a=T[i-1],b=T[i];if(b-a<1e-5)continue;const A=V(a,mn[q]+av(P,a,c)),B=V(a,mx[q]-av(Q,a,c)),D=V(b,mx[q]-av(Q,b,c)),F=V(b,mn[q]+av(P,b,c));(o===f)===!!s?q4(k,A,B,D,F,col):q4(k,B,A,F,D,col);}};
  // las cuatro caras largas miran hacia afuera: el orden de los puntos sale de (e,f,g), que es siempre una terna derecha
  const cara=(o,s)=>{tira(o,s);};
  for(const o of [f,g])for(const s of [0,1])cara(o,s);
  // fierros: a lo largo (vara) y atravesados (estribo)
  const hierro=o&&o.q?"PZ_MET":"met",FE4=CANTO.fierro,vara=(t0,t1,a,b,z)=>{const Q=[[a-z,b-z],[a+z,b-z],[a+z,b+z],[a-z,b+z]];for(let i=0;i<4;i++){const c=Q[i],d=Q[(i+1)%4];q4(hierro,X(t0,...c),X(t0,...d),X(t1,...d),X(t1,...c),FE4);}},
    estribo=(t,a,b,c,d)=>{const z=0.005,l=Math.hypot(c-a,d-b)||1,u=-(d-b)/l*z,v=(c-a)/l*z;for(const [h,s] of [[z,1],[-z,-1]])q4(hierro,...(s>0?[X(t+h,a-u,b-v),X(t+h,c-u,d-v),X(t+h,c+u,d+v),X(t+h,a+u,b+v)]:[X(t+h,a+u,b+v),X(t+h,c+u,d+v),X(t+h,c-u,d-v),X(t+h,a-u,b-v)]),FE4);
      for(const s of [1,-1])q4(hierro,...(s>0?[X(t-z,a+u,b+v),X(t-z,c+u,d+v),X(t+z,c+u,d+v),X(t+z,a+u,b+v)]:[X(t-z,c-u,d-v),X(t-z,a-u,b-v),X(t+z,a-u,b-v),X(t+z,c-u,d-v)]),FE4);};
  for(const s of [0,1])for(const r of [0,1]){const P=E[s][r];if(!P)continue;const sf=s?1:-1,sg=r?1:-1,cf=s?mx[f]:mn[f],cg=r?mx[g]:mn[g];
    const uno=q=>X(q[0],cf-sf*q[1],cg),dos=q=>X(q[0],cf,cg-sg*q[2]),med=(q,h)=>X(q[0],cf-sf*q[1]*h,cg-sg*q[2]*h),pon=(m,a,b,c,d,w)=>sf*sg>0?q4(m,a,b,c,d,w):q4(m,b,a,d,c,w);
    for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(!a[3]){pon(k,dos(a),uno(a),uno(b),dos(b),claro);continue;}
      const h0=a[4]||0.5,h1=b[4]||0.5,w=(o&&o.tono?col:CANTO.col).map(v=>v*(0.72+R()*0.4));pon(roto,dos(a),med(a,h0),med(b,h1),dos(b),w);pon(roto,med(a,h0),uno(a),uno(b),med(b,h1),w);
      if(!P.gran&&i%5===3&&a[1]>C.hondo*0.4&&R()<C.fierro)vara((P[i-2]||a)[0],(P[i+1]||b)[0],cf-sf*a[1]*0.5,cg-sg*a[2]*0.5,0.007);}
    if(P.gran){const [t0,t1,d]=P.gran; // la enfierradura: dos barras de pie y los estribos, más afuera que el fondo del quiebre
      vara(t0-0.02,t1+0.02,cf-sf*d*0.36,cg-sg*d*0.36,0.009);vara(t0+0.05,t1-0.04,cf-sf*d*0.2,cg-sg*d*0.95,0.008);vara(t0+0.05,t1-0.04,cf-sf*d*0.95,cg-sg*d*0.2,0.008);
      for(let y=t0+0.1;y<t1-0.06;y+=0.17+R()*0.05)for(const [u,v] of [[0.02,0.95],[0.95,0.02]])estribo(y,cf-sf*d*0.36,cg-sg*d*0.36,cf-sf*d*(0.36+u),cg-sg*d*(0.36+v));
      const q=X(0,cf+sf*0.12,cg+sg*0.12);CANTO.F.push([q[0],T3?q[1]:mn[1],q[2],d]);}
    CANTO.m++;}
  // las dos puntas quedan como en la caja
  for(const s of [0,1])if(ve(e,s)){const b=(P,c)=>P?P[0][c]:0,n=[E[0][0],E[1][0],E[1][1],E[0][1]],t=s?L:0,Q=[];
    const p=(P,sf,sg)=>{const cf=sf>0?mx[f]:mn[f],cg=sg>0?mx[g]:mn[g];return [X(t,cf-sf*b(P,1),cg),X(t,cf,cg-sg*b(P,2))];};
    const a=p(n[0],-1,-1),c=p(n[1],1,-1),d=p(n[2],1,1),h=p(n[3],-1,1);Q.push([a[0],c[0],d[0],h[0]],[a[1],a[0],h[0],h[1]],[c[0],c[1],d[1],d[0]]);for(const [i,j,q,r] of Q)s?q4(k,i,j,q,r,col):q4(k,j,i,r,q,col);}
  CANTO.n++;if(P0===C)CANTO.c=(CANTO.c||0)+1;return true;
}
// lo que cayó de las esquinas reventadas, al pie de cada una
function cantosCascotes(){if(SIN_DIBUJO)return;const R=aRand(4409),r=(a,b)=>a+(b-a)*R();for(const [x,y,z,d] of CANTO.F){
  pzMancha(1,x,y+0.004,z,1.1,1,R()*6.283,dimc(0x8f887c,r(0.7,1)));for(let i=0;i<15;i++){const g=R(),w=0.012+g*g*g*d*0.75,a=R()*6.283,l=Math.sqrt(R())*0.55;debrisChunk(R,x+Math.cos(a)*l,y-0.004,z+Math.sin(a)*l,w,w*r(0.6,1),w*r(0.5,0.9),dimc(0x9a9488,r(0.6,1.05)),{k:5});}}
  CANTO.F.length=0;}
