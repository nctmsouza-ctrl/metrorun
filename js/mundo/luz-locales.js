/* Metrorunners · js/mundo/luz-locales.js — la luz que entra por el frente de un local, punto por punto: los muebles hacen sombra hacia el fondo y todo lo que toca el piso
   o un muro lo oscurece alrededor. Parte los paños grandes (piso, muros, cubiertas) en una rejilla y mira desde cada punto cuánto se ve de la entrada, con los choques
   de los muebles como obstáculos. Se calcula una vez, al armar el local, y queda en el color de los vértices: en cada cuadro no cuesta luces ni sombras nuevas.
   Va antes de fondoPinta (interior-fondo.js), que después apaga hacia el fondo. CONFIG.mundo.luzLocal. Script clásico. */
"use strict";
const LLO_NO=/^(lamp|gfake|glass|mugre|afic)$/,LLO_D=[];
// direcciones cortas para lo que toca: medio globo, repartidas
for(let i=0;i<8;i++){const a=i*2.39996,z=0.15+0.75*(i+0.5)/8,r=Math.sqrt(1-z*z);LLO_D.push([Math.cos(a)*r,Math.sin(a)*r,z]);}
// ¿el tramo de p, con avance D, choca con alguna caja? Devuelve en qué parte del tramo (1: libre). Las cajas donde está metido el punto no cuentan
function lloTopa(C,x,y,z,dx,dy,dz){
  let m=1;for(const b of C){
    if(x>b.x0&&x<b.x1&&y>b.y0&&y<b.y1&&z>b.z0&&z<b.z1)continue;
    let a=0,e=m;const X=dx||1e-9,Y=dy||1e-9,Z=dz||1e-9;
    let t=(b.x0-x)/X,u=(b.x1-x)/X;if(t>u){const q=t;t=u;u=q;}if(t>a)a=t;if(u<e)e=u;if(a>=e)continue;
    t=(b.y0-y)/Y;u=(b.y1-y)/Y;if(t>u){const q=t;t=u;u=q;}if(t>a)a=t;if(u<e)e=u;if(a>=e)continue;
    t=(b.z0-z)/Z;u=(b.z1-z)/Z;if(t>u){const q=t;t=u;u=q;}if(t>a)a=t;if(u<e)e=u;if(a<e)m=a;}
  return m;}
// desde dónde empezaban los choques de este local
const luzMarca=()=>ACOL?ACOL.length:0;
function luzLocal(M,n0,w,d,y,h){
  const L=CONFIG.mundo.luzLocal;if(SIN_DIBUJO||!AS||!L||!ACOL)return;const [ox,oz]=FO,[ex,ez]=FE,[fx,fz]=FF,E=ex*ex+ez*ez||1,D=fx*fx+fz*fz||1,W=(u,v)=>[ox+ex*u+fx*v,oz+ez*u+fz*v],U=(x,z)=>[((x-ox)*ex+(z-oz)*ez)/E,((x-ox)*fx+(z-oz)*fz)/D];
  // obstáculos: los muebles, no los muros ni el cielo
  const C=[];for(let i=n0;i<ACOL.length;i++){const b=ACOL[i],[u,v]=U((b.x0+b.x1)/2,(b.z0+b.z1)/2);if(b.y1<y+0.12||b.y0>y+h-0.3||u<0.08||u>w-0.08||v<0.05||v>d-0.06||(b.x1-b.x0)*(b.z1-b.z0)>w*d*0.5)continue;C.push(b);}
  const T=[];for(const [a,b] of [[0.1,0.2],[0.1,0.75],[0.3,0.45],[0.5,0.15],[0.5,0.8],[0.7,0.45],[0.9,0.2],[0.9,0.75]]){const p=W(a*w,0.02);T.push([p[0],y+b*Math.min(h,2.6),p[1]]);}
  const paso=Math.max(L.paso,Math.sqrt(w*d/L.puntos)),luz=(x,Y,z,nx,ny,nz,Q,g)=>{
    x+=nx*0.03;Y+=ny*0.03;z+=nz*0.03;let s=0,k=0;
    for(const t of T){const dx=t[0]-x,dy=t[1]-Y,dz=t[2]-z,q=dx*dx+dy*dy+dz*dz+0.3,c=(dx*nx+dy*ny+dz*nz)/Math.sqrt(q);if(c<=0)continue;const p=(c+0.15)/q;k+=p;if(lloTopa(C,x,Y,z,dx,dy,dz)>=1)s+=p;}
    // lo que toca: base cualquiera sobre la normal
    let tx=ny*ny<0.9?-nz:1,tz=ny*ny<0.9?nx:0,o=0;const l=Math.hypot(tx,tz);tx/=l;tz/=l;const bx=ny*tz,by=nz*tx-nx*tz,bz=-ny*tx,r=L.cerca;
    if(Q.length)for(const q of LLO_D){const m=lloTopa(Q,x,Y,z,(tx*q[0]+bx*q[1]+nx*q[2])*r,(by*q[1]+ny*q[2])*r,(tz*q[0]+bz*q[1]+nz*q[2])*r);o+=1-m;}
    return (k?1-L.sombra*(1-s/k):1)*(L.base+g*s/(s+0.8))*(1-L.toca*Math.min(1,o/4));};
  for(const key in AS.B){const B=AS.B[key];if(B.x||LLO_NO.test(B.k))continue;const n=B.nv,n1=M.get(B)||0,N=[];
    // qué paños se parten: los de cuatro puntas, que en B.i son dos triángulos seguidos (q, q+1, q+2 y q, q+2, q+3)
    const I=B.i.a,ni=B.i.n;for(let e=0;e+5<ni;e+=3){const q=I[e];if(q<n1||I[e+1]!==q+1||I[e+2]!==q+2||I[e+3]!==q||I[e+4]!==q+2||I[e+5]!==q+3)continue;const P=B.p.a,g=q*3,ny=B.n.a[g+1];if(ny<-0.5)continue;
      const a=Math.hypot(P[g+3]-P[g],P[g+4]-P[g+1],P[g+5]-P[g+2]),b=Math.hypot(P[g+9]-P[g],P[g+10]-P[g+1],P[g+11]-P[g+2]);if(a*b<L.area||Math.min(a,b)<0.35)continue;
      const [u,v]=U((P[g]+P[g+6])/2,(P[g+2]+P[g+8])/2);if(u<0.03||u>w-0.03||v<0||v>d-0.02||P[g+1]>y+h)continue;N.push([q,a,b,e]);}
    for(const [q,a,b,at] of N){const g=q*3,P=B.p.a.slice(g,g+12),H=B.n.a.slice(g,g+3),V=B.uv.a.slice(q*2,q*2+8),K=B.c.a.slice(g,g+12),ce=B.ce.a[q],m=Math.max(1,Math.ceil(a/paso)),t=Math.max(1,Math.ceil(b/paso)),i0=B.nv;
      // cerca de este paño, qué hay; y un mueble recibe menos luz de más que el piso, o los claros se queman
      const J=k=>[Math.min(P[k],P[k+3],P[k+6],P[k+9])-L.cerca,Math.max(P[k],P[k+3],P[k+6],P[k+9])+L.cerca],[X0,X1]=J(0),[Y0,Y1]=J(1),[Z0,Z1]=J(2),Q=C.filter(b=>b.x1>X0&&b.x0<X1&&b.y1>Y0&&b.y0<Y1&&b.z1>Z0&&b.z0<Z1),ga=L.gana*(H[1]>0.9&&P[1]<y+0.1?1:a*b>w*1.2?0.7:0.35);
      const mez=(A,s,e,c,i,j)=>(A[c]*(1-i)+A[s+c]*i)*(1-j)+(A[3*s+c]*(1-i)+A[2*s+c]*i)*j;
      for(let j=0;j<=t;j++)for(let i=0;i<=m;i++){const e=i/m,f=j/t,x=mez(P,3,0,0,e,f),Y=mez(P,3,0,1,e,f),z=mez(P,3,0,2,e,f),s=luz(x,Y,z,H[0],H[1],H[2],Q,ga);
        B.p.p3(x,Y,z);B.n.p3(H[0],H[1],H[2]);B.uv.p2(mez(V,2,0,0,e,f),mez(V,2,0,1,e,f));B.c.p3(mez(K,3,0,0,e,f)*s,mez(K,3,0,1,e,f)*s,mez(K,3,0,2,e,f)*s);B.ce.p1(ce);B.nv++;}
      for(let e=1;e<6;e++)B.i.a[at+e]=q; // el paño entero ya no se dibuja
      // cada cuadrito se corta por la diagonal que deja la sombra más pareja
      const c=B.c.a,l=k=>c[k*3];for(let j=0;j<t;j++)for(let i=0;i<m;i++){const A=i0+j*(m+1)+i,G=A+1,R=A+m+2,S=A+m+1;if(Math.abs(l(A)-l(R))<=Math.abs(l(G)-l(S))){B.i.p3(A,G,R);B.i.p3(A,R,S);}else{B.i.p3(A,G,S);B.i.p3(G,R,S);}}}
  }
}
