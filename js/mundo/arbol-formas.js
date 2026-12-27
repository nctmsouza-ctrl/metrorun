/* Metrorunners · js/mundo/arbol-formas.js — la forma de cada árbol: primero se reparten las puntas de la copa, después cada punta se cuelga de la
   rama más cercana, y el grueso de cada rama sale de lo que sostiene. Al final, ramas de foto en las puntas. Cada forma tiene tres detalles:
   de cerca, a media distancia y de lejos. Medidas en metros. Azar propio. Solo dibujo; las reparte arboles.js. Script clásico. */
"use strict";
const V3={mas:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],res:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cruz:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  uni:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},dis:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])};
const arbMalla=()=>({p:[],n:[],u:[],c:[],f:[],i:[],k:0});
function arbPunto(G,p,n,u,v,c,f){G.p.push(p[0],p[1],p[2]);G.n.push(n[0],n[1],n[2]);G.u.push(u,v);G.c.push(c[0],c[1],c[2]);G.f.push(f[0],f[1],f[2]);return G.k++;}
/* rama: P [[punto, radio]…], K lados, col columna de corteza, raiz: el pie se abre en contrafuertes (palma), sigue: lo que devolvió arbTronco, para empalmar sin que se note */
function arbTubo(G,P,K,col,tono,raiz,sem=0,sigue=null){
  if(P.length<2)return;let t=V3.uni(V3.res(P[1][0],P[0][0])),u=sigue?sigue.u:V3.uni(V3.cruz(t,Math.abs(t[1])<0.9?[0,1,0]:[1,0,0])),largo=sigue?sigue.largo:0,ant=null;const R0=P[0][1],vueltas=sigue?sigue.vueltas:Math.max(1,Math.round(6.283*R0/0.9));
  for(let i=0;i<P.length;i++){const [p,r]=P[i];if(i){largo+=V3.dis(p,P[i-1][0]);t=V3.uni(V3.res(P[Math.min(i+1,P.length-1)][0],P[i-1][0]));}
    let w=V3.cruz(t,u);w=V3.uni(w);u=V3.cruz(w,t);const fila=[];
    for(let k=0;k<=K;k++){const a=k/K*6.2832,ca=Math.cos(a),sa=Math.sin(a),n=[u[0]*ca+w[0]*sa,u[1]*ca+w[1]*sa,u[2]*ca+w[2]*sa],y=Math.max(0,p[1]),q=raiz?r*(1+(0.55+0.42*Math.sin(a*5+sem))*Math.exp(-y/(R0*1.5))+0.05*Math.sin(a*3+y*2.3+sem)):r,s=raiz?0.62+0.38*Math.min(1,y/0.7):1;
      fila.push(arbPunto(G,V3.mas(p,n,q),n,k/K*vueltas,largo/1.8,[tono[0]*s,tono[1]*s,tono[2]*s],[1,0,col]));}
    if(ant)for(let k=0;k<K;k++)G.i.push(ant[k],fila[k+1],ant[k+1],ant[k],fila[k],fila[k+1]);ant=fila;}
}
/* el mismo camino con puntos intermedios: la rama dobla en curva y no en quiebres */
function arbSuave(P){
  const S=[],L=P.length-1,h=(p,q,u,v,t)=>q+0.5*t*(u-p+t*(2*p-5*q+4*u-v+t*(3*(q-u)+v-p)));
  for(let i=0;i<L;i++){const a=P[Math.max(0,i-1)][0],b=P[i],c=P[i+1],d=P[Math.min(L,i+2)][0];S.push(b);if(b[1]>0.035)S.push([[0,1,2].map(k=>h(a[k],b[0][k],c[0][k],d[k],0.5)),(b[1]+c[1])/2]);}
  S.push(P[L]);return S;
}
/* tronco principal: canales, nudos y pie abierto hacia las raíces, con más anillos cerca del suelo; P como en arbTubo. De cerca, además, raíces que asoman y se hunden */
function arbTronco(G,P,col,tono,sem,det,o={}){ // o: nudos · sig, el punto que viene después del último
  const R=aRand(sem*7+3),r=(a,b)=>a+(b-a)*R(),R0=P[0][1],T=[],nr=4+(R()*3|0),raiz=Array.from({length:nr},(_,i)=>[(i+r(-0.28,0.28))/nr*6.2832,r(0.6,1.15)]),nud=Array.from({length:o.nudos??5},()=>[r(0,6.283),r(0.5,P[P.length-1][0][1]*0.9),r(0.07,0.17),r(0.05,0.12)]);
  // puntos del eje, suavizados y más juntos abajo
  const L=P.length-1,y0=P[0][0][1],y1=P[L][0][1],paso=[[0.07,0.3],[0.2,0.7],[0.6,1.6]][det],en=y=>{let i=0;while(i<L-1&&P[i+1][0][1]<y)i++;const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(L,i+2)],t=clamp((y-b[0][1])/Math.max(1e-4,c[0][1]-b[0][1]),0,1),h=(p,q,u,v)=>q+0.5*t*(u-p+t*(2*p-5*q+4*u-v+t*(3*(q-u)+v-p)));return [[h(a[0][0],b[0][0],c[0][0],d[0][0]),y,h(a[0][2],b[0][2],c[0][2],d[0][2])],lerp(b[1],c[1],t)];};
  for(let y=y0;y<y1-0.02;y+=lerp(paso[0],paso[1],clamp(y/1.4,0,1)))T.push(en(y));T.push(P[L]);
  const K=[20,8,5][det],dA=(a,b)=>{const d=Math.abs(a-b)%6.2832;return Math.min(d,6.2832-d);};
  const radio=(a,y,q)=>{const yy=Math.max(0,y),pie=Math.exp(-yy/(R0*1.25)),lej=Math.exp(-yy/(R0*4));let k=1+0.12*lej;for(const [ra,f] of raiz)k+=f*pie*0.95*Math.exp(-((dA(a,ra)/0.36)**2))+f*lej*0.1*Math.exp(-((dA(a,ra)/0.5)**2));
    k+=0.045*Math.sin(a*3+y*0.9+sem)+0.03*Math.sin(a*5-y*1.7+sem*2)+0.022*Math.sin(a*2+y*4.1);for(const [na,ny,nt,nf] of nud){const d=(dA(a,na)*q/nt)**2+((y-ny)/nt)**2;if(d<6)k+=nf/q*0.32*(Math.exp(-d)-0.75*Math.exp(-d*7));}return q*k;};
  const vueltas=Math.max(1,Math.round(6.283*R0/0.9)),ultimo=T.length-1;let largo=0,ant=null,u=[1,0,0];
  T.forEach(([c,q],i)=>{if(i)largo+=V3.dis(c,T[i-1][0]);const t=V3.uni(i===ultimo&&o.sig?V3.res(o.sig,c):V3.res(T[Math.min(ultimo,i+1)][0],T[Math.max(0,i-1)][0]));let w=V3.uni(V3.cruz(t,u));u=V3.cruz(w,t);
    const cierra=clamp((ultimo-i)/(det?1:4),0,1),fila=[],hy=0.04;
    for(let k=0;k<=K;k++){const a=k/K*6.2832,ca=Math.cos(a),sa=Math.sin(a),rr=lerp(q,radio(a,c[1],q),cierra),da=(radio(a+0.09,c[1],q)-radio(a-0.09,c[1],q))/0.18/rr*cierra,dy=(radio(a,c[1]+hy,q)-radio(a,c[1]-hy,q))/(2*hy)*cierra,x=ca+sa*da,z=sa-ca*da,n=V3.uni([0,1,2].map(e=>u[e]*x+w[e]*z-t[e]*dy));
      // lo hundido entre raíces y junto al suelo recibe menos luz
      const hun=clamp(0.5+(rr/q-1.05)*1.5,0,1),s=lerp(lerp(0.5,0.95,hun),1,clamp(c[1]/0.5,0,1))*lerp(1,clamp(0.86+(rr/q-1)*1.6,0.72,1.12),cierra);
      fila.push(arbPunto(G,[0,1,2].map(e=>c[e]+(u[e]*ca+w[e]*sa)*rr),n,k/K*vueltas,largo/1.8,[tono[0]*s,tono[1]*s,tono[2]*s],[1,0,col]));}
    // la rama que sigue tiene la mitad de los lados: el último anillo se apoya en los de ella, o queda una rendija negra
    if(i===ultimo&&!det)for(let k=1;k<K;k+=2)for(let e=0;e<3;e++)G.p[fila[k]*3+e]=(G.p[fila[k-1]*3+e]+G.p[fila[k+1]*3+e])/2;
    if(ant)for(let k=0;k<K;k++)G.i.push(ant[k],fila[k+1],ant[k+1],ant[k],fila[k],fila[k+1]);ant=fila;});
  const fin={u,largo,vueltas};if(det)return fin;
  for(const [ra,f] of raiz){const D=R0*r(1.7,2.6)*f,g=r(-0.6,0.6),Q=[];for(let i=0;i<=6;i++){const t=i/6,a=ra+g*t*t,d=R0*0.8+D*t,q=R0*0.46*f*Math.pow(1-t*0.93,0.8);Q.push([[P[0][0][0]+Math.cos(a)*d,lerp(R0*0.12,-q*0.95,Math.pow(t,0.8))+(t>0.15&&t<0.9?r(-0.35,0.45)*q*0.5:0),P[0][0][2]+Math.sin(a)*d],q]);}
    arbTubo(G,Q,7,col,[tono[0]*0.8,tono[1]*0.78,tono[2]*0.76]);
    if(R()<0.6){const b=Q[2],a=ra+(R()<0.5?-1:1)*r(0.6,0.95),l=D*0.5;arbTubo(G,[0,0.4,1].map(t=>[[b[0][0]+Math.cos(a)*l*t,lerp(b[0][1],-b[1]*0.7,t),b[0][2]+Math.sin(a)*l*t],b[1]*(0.7-0.45*t)]),5,col,[tono[0]*0.76,tono[1]*0.74,tono[2]*0.72]);}}
  return fin;
}
/* matas chicas que crecen pegadas al pie, donde nadie corta */
function arbMatas(G,rad,sem,n){
  const R=aRand(sem*3+11),r=(a,b)=>a+(b-a)*R();for(let i=0;i<n;i++){const a=r(0,6.283),d=rad*r(1.05,2.3),L=r(0.16,0.4),uv=FOL_UV((R()<0.5?FOL_C.pasto:FOL_C.pastoSeco)[0]),g=r(0,3.14),v=r(0.42,0.66);
    for(const e of [0,1.57])arbHoja(G,[Math.cos(a)*d,-0.03,Math.sin(a)*d],[0,1,0],[Math.cos(g+e),0,Math.sin(g+e)],L,L*1.15,uv,()=>[[0,1,0],1],[v,v,v*0.95],0,1,0.35);}
}
/* rama de foto: base, hacia dónde crece, cara, largo, ancho, celda · luz(punto) → [normal, claridad] · cae: cuánto se dobla la punta · n tramos */
function arbHoja(G,b,d,cara,L,A,uv,luz,tono,cae,n,mueve=1){
  const s=V3.uni(V3.cruz(d,cara)),m=V3.uni(V3.cruz(s,d));let ant=null;
  for(let i=0;i<=n;i++){const t=i/n,c=V3.mas(V3.mas(b,d,L*t),m,Math.sin(t*3.14)*L*0.07);c[1]-=cae*L*t*t;const f=[];
    for(const e of [-0.5,0.5]){const p=V3.mas(c,s,e*A),[nn,k]=luz(p,m);f.push(arbPunto(G,p,nn,e<0?uv[0]:uv[2],lerp(uv[1],uv[3],t),[tono[0]*k,tono[1]*k,tono[2]*k],[0,mueve*(0.25+0.75*t),0]));}
    if(ant)G.i.push(ant[0],ant[1],f[1],ant[0],f[1],f[0]);ant=f;}
}
/* ---- árbol de copa ----
   o: h alto, W radio de la copa, f alto donde se abre (fracción), pie/techo de la copa (fracción), n puntas, hoja (m), celdas, col y tono de corteza, seco, cuelga */
function arbCopa(o,sem){
  const R=aRand(sem),r=(a,b)=>a+(b-a)*R(),h=o.h,b=clamp(h*0.032,0.12,0.42),C=[r(-0.05,0.05)*h,h*(o.pie+o.techo)/2,r(-0.05,0.05)*h],RY=h*(o.techo-o.pie)/2,N=[];
  const nodo=(p,par)=>{N.push({p,par,h:[],r:0,d:par<0?0:N[par].d+V3.dis(p,N[par].p)});if(par>=0)N[par].h.push(N.length-1);return N.length-1;};
  // tronco, con un quiebre suave
  const f=h*o.f,g=r(0,6.3),li=h*r(0.015,0.05);let u=-1;for(const t of [-0.015,0.03,0.09,0.2,0.4,0.6,0.8,1])u=nodo([Math.cos(g)*li*t*t+Math.sin(t*5+g)*0.009*h*t,f*t,Math.sin(g)*li*t*t+Math.cos(t*4+g)*0.009*h*t],u);
  const pieCopa=u-1;let guia=u;if(o.guia)for(let i=1;i<=4;i++)guia=nodo([C[0]*i/4+r(-0.03,0.03)*h,lerp(f,h*(o.techo-0.12),i/4),C[2]*i/4+r(-0.03,0.03)*h],guia);
  // puntas repartidas en la copa: dos tercios en la orilla, el resto adentro; la orilla tiene bultos y entradas
  const bul=[0,1,2,3,4].map(()=>[V3.uni([r(-1,1),r(-0.6,1),r(-1,1)]),r(-0.26,0.24)]),T=[];
  for(let i=0;i<o.n;i++){const y=1-2*(i+0.5)/o.n,a=i*2.39996+r(-0.3,0.3),q=Math.sqrt(1-y*y),d=[Math.cos(a)*q,y,Math.sin(a)*q];let k=(i%3===2?r(0.35,0.7):r(0.84,1));for(const [v,m] of bul)k*=1+m*Math.max(0,d[0]*v[0]+d[1]*v[1]+d[2]*v[2])**3;
    T.push([C[0]+d[0]*o.W*k,C[1]+d[1]*RY*k*(d[1]<0?0.8:1),C[2]+d[2]*o.W*k]);}
  const F=N[u].p;T.sort((a,c)=>V3.dis(a,F)-V3.dis(c,F));const puntas=[];
  for(const t of T){let m=1e9,e=u;for(let i=pieCopa;i<N.length;i++){const q=N[i],k=V3.dis(q.p,t)+0.42*q.d+Math.max(0,q.p[1]-t[1])*0.9;if(k<m){m=k;e=i;}}
    const q=N[e],pa=q.par>=0?V3.uni(V3.res(q.p,N[q.par].p)):[0,1,0],L=V3.dis(q.p,t),c=V3.mas(V3.mas(q.p,pa,L*0.35),[0,1,0],L*0.1),n=Math.max(1,Math.round(L/(h*0.075)));let j=e;
    for(let i=1;i<=n;i++){const s=i/n,z=(1-s)*(1-s),w=2*s*(1-s),v=s*s,x=i<n?L*0.035:0;j=nodo([q.p[0]*z+c[0]*w+t[0]*v+r(-x,x),q.p[1]*z+c[1]*w+t[1]*v+r(-x,x),q.p[2]*z+c[2]*w+t[2]*v+r(-x,x)],j);}puntas.push(j);}
  // grueso: de la punta hacia abajo, cada rama reúne lo de sus hijas
  const fino=0.009+h*0.0008;for(let i=N.length-1;i>=0;i--){const q=N[i];q.r=q.h.length?q.h.reduce((s,k)=>s+N[k].r**2.25,0)**(1/2.25):fino;q.r=Math.max(q.r,fino*(1+0.05*q.h.length));}
  const base=N[0].r;for(const q of N)q.r=fino+(q.r-fino)*(b*0.68-fino)/(base-fino);for(let i=0;i<8;i++)N[i].r=b*(1-0.32*i/7);
  const luz=(p,m)=>{const x=(p[0]-C[0])/o.W,y=(p[1]-C[1])/RY,z=(p[2]-C[2])/o.W,ro=Math.hypot(x,y,z),n=V3.uni([x*0.9+m[0]*0.22,y*0.8+0.28+m[1]*0.22,z*0.9+m[2]*0.22]),s=clamp((ro-0.3)/0.75,0,1),w=clamp((y+0.75)/1.3,0,1);return [n,lerp(0.5,1.08,s*s*(3-2*s))*lerp(0.72,1.05,w)];};
  return [0,1,2].map(det=>{const G=arbMalla(),Q=aRand(sem+77),q=(a,c)=>a+(c-a)*Q(),corte=[0,0.028+h*0.0007,0.07+h*0.001][det];
    const sigue=(i,ini)=>{let P=ini.slice();while(true){const v=N[i];P.push([v.p,v.r]);if(!v.h.length)break;const H=[...v.h].sort((x,y)=>N[y].r-N[x].r);for(const k of H.slice(1))if(N[k].r>=corte)sigue(k,[[v.p,Math.min(v.r*0.8,N[k].r*1.15)]]);if(N[H[0]].r<corte)break;i=H[0];}
      let emp=null;if(ini.length===0){let c=P.findIndex(q=>q[0][1]>=f*0.985);if(c<3)c=Math.min(7,P.length-1);const S=P.slice(c),q=det||S[0][1]<0.035?S:arbSuave(S);emp=arbTronco(G,P.slice(0,c+1),o.col,o.tono,sem,det,{sig:q[1]&&q[1][0]});P=S;if(!det)arbMatas(G,b,sem,o.matas??5);}
      const r0=P[0][1];arbTubo(G,det||r0<0.035?P:arbSuave(P),det===2?(emp||r0>0.1?5:3):det===1?(emp?8:r0>0.12?7:r0>0.05?4:3):emp?10:r0>0.12?9:r0>0.05?7:r0>0.025?5:3,o.col,o.tono,false,0,emp);};sigue(0,[]);
    const cel=o.celdas,tam=o.hoja*[1,1.5,2.4][det],por=o.por[det];
    puntas.forEach((k,j)=>{if(det===2&&j%3)return;const p=N[k].p,v=0.9+Q()*0.2,am=0.95+Q()*0.1,tono=[v*am,v,v*(2-am)*0.98],fu=V3.uni([(p[0]-C[0])/o.W,(p[1]-C[1])/RY+0.15,(p[2]-C[2])/o.W]);
      if(o.seco)for(let a=N[k].par,i=0;i<(det?1:3)&&a>7;i++,a=N[a].par){const L=tam*q(0.5,0.85),z=V3.uni([q(-1,1),q(-0.3,1),q(-1,1)]);arbHoja(G,N[a].p,V3.uni(V3.mas(fu,z,1.3)),V3.uni([q(-1,1),q(-1,1),q(-1,1)]),L,L*0.8,FOL_UV(cel[0]),luz,o.tonoRama,0,1,0.4);}
      for(let i=0;i<por;i++){const z=V3.uni([q(-1,1),q(-1,1),q(-1,1)]),L=tam*q(0.8,1.2),uv=FOL_UV(cel[Q()*cel.length|0]);
        if(o.cuelga){const g=q(0,6.3),x=V3.mas(p,[Math.cos(g),0,Math.sin(g)],q(0,0.3)*o.hoja);arbHoja(G,V3.mas(x,[0,1,0],L*0.16),V3.uni([fu[0]*0.2+z[0]*0.1,-1,fu[2]*0.2+z[2]*0.1]),V3.uni([fu[0]+z[0]*0.8,0.05,fu[2]+z[2]*0.8]),L,L*0.85,[uv[0],uv[3],uv[2],uv[1]],luz,tono,0,det?1:2,1.6);continue;}
        if(o.seco){arbHoja(G,p,V3.uni(V3.mas(V3.mas(fu,z,0.7),[0,1,0],0.35)),z,L,L,uv,luz,o.tonoRama,0,1,0.5);continue;}
        // dos de cada tres miran hacia afuera y cierran la copa; la otra sale como rama
        if(i%3<2||det){const c=V3.uni(V3.mas(fu,z,0.62)),d=V3.uni(V3.cruz(V3.cruz(c,V3.mas([z[1],0.55+z[2]*0.5,z[0]],fu,0.25)),c));arbHoja(G,V3.mas(p,d,-L*(det?0.45:0.3)),d,c,L,L*1.02,uv,luz,tono,0.12,det?1:2);}
        else arbHoja(G,V3.mas(p,fu,-L*0.15),V3.uni(V3.mas(fu,z,0.6)),z,L,L*0.95,uv,luz,tono,0.16,2);}});
    return G;});
}
/* ---- cedro: pisos de ramas planas que caen un poco y levantan la punta ---- */
function arbCedro(o,sem){
  return [0,1,2].map(det=>{const G=arbMalla(),R=aRand(sem),r=(a,b)=>a+(b-a)*R(),h=o.h,s=o.seco,P=[];for(const t of [-0.01,0.02,0.07,0.18,0.35,0.55,0.75,0.9,1])P.push([[Math.sin(t*4+sem)*0.012*h*t,h*0.97*t,Math.cos(t*3+sem)*0.012*h*t],lerp(clamp(h*0.026,0.14,0.36),0.025,Math.pow(Math.max(0,t),0.85))]);
    arbTronco(G,det===2?P.filter((_,i)=>i%2===0):P,2,s?[0.95,0.9,0.86]:[0.8,0.78,0.76],sem,det,{nudos:3});if(!det)arbMatas(G,P[0][1],sem,4);
    const eje=y=>{const t=y/(h*0.97);return [Math.sin(t*4+sem)*0.012*h*t,y,Math.cos(t*3+sem)*0.012*h*t];},pisos=Math.round(h*1.75),cel=s?FOL_C.cedroSeco:FOL_C.cedro;
    for(let i=0;i<pisos;i++){const t=i/(pisos-1),y=h*lerp(0.13,0.955,Math.pow(t,0.93)),L0=h*(o.ancho||0.29)*Math.pow(1-t,0.82)*(t<0.12?0.8:1)+0.4,m=t>0.85?4:6,a0=r(0,6.3);
      for(let k=0;k<m;k++){const az=a0+k/m*6.283+r(-0.28,0.28),L=L0*r(0.7,1.16),falta=R()<(s?0.4:0.05),yy=y+r(-0.16,0.16),v=r(0.86,1.12),z=R(),w=R();if(falta||det===2&&(i+k)%2)continue;
        const b=eje(yy),sube=lerp(-0.16,0.55,t*t),d=V3.uni([Math.cos(az),sube,Math.sin(az)]),uv=FOL_UV(cel[z*cel.length|0]),K=det===2?1.35:1,tono=[v,v,v*0.98];
        const luz=(p,mm)=>{const q=Math.hypot(p[0]-b[0],p[2]-b[2])/Math.max(0.3,L);return [V3.uni([Math.cos(az)*0.75*q,0.75,Math.sin(az)*0.75*q]),lerp(0.42,1.1,Math.min(1,q*1.15))*lerp(0.8,1.05,t)];};
        if(!det&&L>0.9)arbTubo(G,[[b,0.022+L*0.011],[V3.mas(b,d,L*0.5),0.014],[V3.mas(V3.mas(b,d,L*0.85),[0,-1,0],L*0.1),0.006]],3,2,[0.6,0.56,0.52]);
        const lado=[-Math.sin(az),0,Math.cos(az)],giro=(e)=>V3.uni(V3.mas([0,1,0],lado,e));
        arbHoja(G,V3.mas(b,d,0.02),d,giro((w-0.5)*0.5),L*K,L*0.86*K,uv,luz,tono,0.15,det?det===1?2:1:3,0.6);
        if(det<2){arbHoja(G,V3.mas(b,d,L*0.08),V3.uni(V3.mas(d,[0,-1,0],0.16)),giro(1.5),L*0.86,L*0.6,uv,luz,[v*0.86,v*0.86,v*0.84],0.12,det?1:2,0.6);arbHoja(G,V3.mas(b,d,L*0.08),V3.uni(V3.mas(d,[0,-1,0],0.16)),giro(-1.5),L*0.86,L*0.6,uv,luz,[v*0.86,v*0.86,v*0.84],0.12,det?1:2,0.6);}}}
    return G;});
}
/* ---- palmera: tronco con las cicatrices de las hojas, corona en arco y falda de hojas secas ---- */
function arbPalma(o,sem){
  return [0,1,2].map(det=>{const G=arbMalla(),R=aRand(sem),r=(a,b)=>a+(b-a)*R(),h=o.h,P=[],n=[Math.round(h/0.16),Math.round(h/0.7)+1,2][det];
    for(let i=0;i<=n;i++){const t=i/n,q=det?0:(i%2?0.022:-0.012);P.push([[Math.sin(t*2+sem)*0.02*h*t,h*t-(i?0:0.08),0],0.36-0.07*t+(t>0.88?(t-0.88)*0.9:0)+q]);}
    arbTubo(G,P,[14,9,5][det],3,[1.12,1.02,0.9],true,sem);const cima=P[n][0],N=[54,44,24][det],uv=FOL_UV(8,2);
    for(let i=0;i<N;i++){const t=(i+0.5)/N,az=i*2.39996+r(-0.14,0.14),seca=t>0.74||R()<0.05,L=o.L*r(0.88,1.08)*(t>0.74?0.82:1),el=lerp(1.32,-0.55,Math.pow(t,0.85))-(t>0.74?0.55:0),cae=lerp(0.5,1.05,Math.min(1,t*1.3)),v=r(0.88,1.1),tono=seca?[v*1.0,v*0.8,v*0.66]:[v*0.86,v*0.92,v*0.86],k=[7,4,2][det];
      const ca=Math.cos(az),sa=Math.sin(az),lado=[-sa,0,ca];let ant=null,p=V3.mas(cima,[ca*0.16,0.05,sa*0.16]),e=el;
      for(let j=0;j<=k;j++){const s=j/k,d=[ca*Math.cos(e),Math.sin(e),sa*Math.cos(e)],arr=V3.uni(V3.cruz(d,lado)),nn=arr[1]<0?arr.map(x=>-x):arr,A=0.62*(det===2?1.5:1),fila=[];
        const lz=lerp(0.62,1.1,s)*lerp(1.02,0.72,t),c=[tono[0]*lz,tono[1]*lz,tono[2]*lz],u=lerp(uv[0]+0.004,uv[2]-0.004,s),mv=[0,s*1.4,0];
        for(const q of det===2?[-1,1]:[-1,0,1]){const pp=V3.mas(V3.mas(p,lado,q*A),nn,Math.abs(q)*A*0.42);fila.push(arbPunto(G,pp,V3.uni([nn[0]+lado[0]*q*-0.35+ca*0.2,nn[1]+0.25,nn[2]+lado[2]*q*-0.35+sa*0.2]),u,lerp(uv[1],uv[3],q/2+0.5),c,mv));}
        if(ant)for(let q=0;q+1<fila.length;q++)G.i.push(ant[q],fila[q],fila[q+1],ant[q],fila[q+1],ant[q+1]);ant=fila;p=V3.mas(p,d,L/k);e-=cae/k*(0.6+s*1.3);}}
    return G;});
}
/* ---- catálogo: por especie, los portes que se modelan; cada árbol toma el más parecido y se escala ---- */
const ARB_CAT={
  platano:{H:[5.5,8,12,16],v:2,f:(h,s)=>arbCopa({h,W:h*0.43,f:0.34,pie:0.4,techo:1.02,n:h>10?112:86,hoja:0.72+h*0.03,por:[7,3,2],celdas:FOL_C.platano,col:1,tono:[0.78,0.76,0.72]},s)},
  otono:{H:[6.5,12],v:2,f:(h,s)=>arbCopa({h,W:h*0.41,f:0.34,pie:0.4,techo:1,n:h>10?100:78,hoja:0.72+h*0.03,por:[6,3,2],celdas:FOL_C.otono,col:1,tono:[0.78,0.76,0.72]},s)},
  quillay:{H:[5.5,8,12],v:2,f:(h,s)=>arbCopa({h,W:h*0.36,f:0.27,pie:0.3,techo:1.02,n:h>10?112:90,hoja:0.68+h*0.034,por:[6,3,2],celdas:FOL_C.quillay,col:0,tono:[0.98,0.94,0.9],guia:true},s)},
  pimiento:{H:[7,11],v:2,f:(h,s)=>arbCopa({h,W:h*0.46,f:0.3,pie:0.46,techo:0.98,n:78,hoja:1.3+h*0.06,por:[4,2,2],celdas:FOL_C.pimiento,col:0,tono:[0.95,0.88,0.82],cuelga:true},s)},
  seco:{H:[6,9,14],v:2,f:(h,s)=>arbCopa({h,W:h*0.4,f:0.34,pie:0.42,techo:0.98,n:78,hoja:0.6+h*0.04,por:[2,1,1],celdas:FOL_C.ramitas,col:0,tono:[1.12,1.06,1.02],tonoRama:[0.62,0.6,0.58],seco:true},s)},
  cedro:{H:[8,12,17],v:2,f:(h,s)=>arbCedro({h},s)},
  cedroSeco:{H:[11],v:1,f:(h,s)=>arbCedro({h,seco:true},s)},
  cipres:{H:[8.5],v:1,f:(h,s)=>arbCedro({h,ancho:0.075},s)},
  palma:{H:[1.5,3,4.6,6.6,9],v:1,f:(h,s)=>arbPalma({h,L:h<2?1.7:h<4?2.9:3.6},s)}
};
