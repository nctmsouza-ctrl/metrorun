/* Metrorunners · js/mundo/pie-muros.js — lo que el viento y la lluvia juntaron contra los muros en años sin barrer: un cordón bajo de tierra con la orilla
   despareja, piedrecillas, hojas y maleza que salió por la junta. Tapa la línea recta entre muro y vereda.
   Los lugares: los tramos «z» de remates-datos.js (muro que llega al suelo) y el frente de cada local (pieLocal). Solo dibujo, sin choque: no pasa de 15 cm.
   Va antes de los edificios, que avisan sus frentes; se arma al final, después de rematesArma. CONFIG.mundo.pieMuros. Script clásico. */
"use strict";
const PIEM={F:[],n:0};
// frente de un local, avisado por quien lo arma: dos puntas y un punto hacia la calle, en (x,z) del mundo
function pieLocal(a,b,f){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(SIN_DIBUJO||L<1.5)return;const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;PIEM.F.push([x,z,Math.atan2(f[0]-x,f[1]-z),L]);}
// ruido suave de una sola dimensión, propio de cada lugar del mapa: los tramos vecinos calzan
const pieR=t=>{const h=k=>{const s=Math.sin(k*127.1)*43758.5453;return s-Math.floor(s);},i=Math.floor(t),f=t-i,u=f*f*(3-2*f);return h(i)+(h(i+1)-h(i))*u;};
function pieMuros(){
  const C=CONFIG.mundo.pieMuros;if(SIN_DIBUJO||!C)return;const num=(i,n)=>parseInt(REMATES.substr(i,n),36),T=PIEM.F.map(q=>[...q,1]);
  for(let i=0;i<REMATES.length;i+=18)if(REMATES[i]==="z")T.push([num(i+1,4)/100-500,num(i+5,4)/100-600,num(i+12,3)/46655*6.28319,num(i+15,3)/100,0]);
  for(const [x,z,g,L,local] of T){
    const nx=Math.sin(g),nz=Math.cos(g),P=(e,o)=>[x+nz*e+nx*o,z-nx*e+nz*o],R=aRand(Math.round(Math.abs(x*83+z*47))+3),n=Math.max(2,Math.round(L/C.paso)),y0=hjSuelo(...P(0,0.25));
    if(y0>1.7||!cielo(...P(0,0.4),y0))continue;const o0=local?0.02:0.055;
    // e: posición a lo largo en metros del mapa, para que el ruido siga de un tramo al otro
    const s0=x*nz-z*nx+(x*nx+z*nz)*3.7,D=[];
    // en una entrada abierta se pisó siempre: la tierra se corta ahí y se junta a los lados
    const pasa=e=>local&&[-0.1,-0.3].every(o=>{const [X,Z]=P(e,o);return !qBoxes(X,X,Z,Z).some(b=>b.tag!=="f"&&b.x0<X&&b.x1>X&&b.z0<Z&&b.z1>Z&&b.y1>y0+0.35&&b.y0<y0+1.2);}),W=[];for(let i=0;i<=n;i++)W.push(pasa((i/n-0.5)*L));
    const libre=i=>{let d=4;for(let j=-3;j<4;j++)if(W[i+j])d=Math.min(d,Math.abs(j));return d/4;};
    for(let i=0;i<=n;i++){const e=(i/n-0.5)*L,s=s0+e,m=pieR(s*0.33)*0.62+pieR(s*1.13+50)*0.38,k=clamp((m-C.vacio)/(1-C.vacio)*1.7,0,1)*libre(i),j=pieR(s*4.7+9)*0.6+pieR(s*11.3+5)*0.4;D.push([e,k,k*(0.16+C.ancho*k*(0.45+0.8*j)),k*C.alto*(0.35+0.9*pieR(s*2.1+77))]);}
    for(let i=0;i<n;i++){const [a,ka,wa,ha]=D[i],[b,kb,wb,hb]=D[i+1];if(ka+kb<0.05)continue;const A=P(a,o0),B=P(b,o0),A1=P(a,o0+wa*0.45),B1=P(b,o0+wb*0.45),A2=P(a,o0+wa),B2=P(b,o0+wb),y=hjSuelo(...P((a+b)/2,o0+0.2)),yo=hjSuelo(...P((a+b)/2,o0+Math.max(wa,wb)));
      if(Math.abs(y-yo)>0.02||Math.abs(y-y0)>0.3)continue;const v=(q,h)=>[q[0],y+h,q[1]],t=0.8+0.3*pieR((s0+a)*0.7),c=k=>[0.62*k*t,0.53*k*t,0.42*k*t];
      pzQ("VR_TIE",v(A1,ha*0.55+0.006),v(B1,hb*0.55+0.006),v(B,hb+0.01),v(A,ha+0.01),0,null,[c(0.86),c(0.86),c(0.5),c(0.5)]);
      pzQ("VR_TIE",v(A2,0.003),v(B2,0.003),v(B1,hb*0.55+0.006),v(A1,ha*0.55+0.006),0,null,[c(0.95),c(0.95),c(0.86),c(0.86)]);PIEM.n++;}
    // polvo más allá del cordón, piedrecillas y trozos de estuco, hojas y maleza: donde hay más tierra
    for(let e=-L/2+R()*1.2;e<L/2;e+=0.9+R()*1.1){const q=D[Math.min(n,Math.round((e/L+0.5)*n))],k=q[1];if(k<0.12)continue;const [X,Z]=P(e,o0+q[2]*0.8),y=hjSuelo(X,Z);if(Math.abs(y-y0)>0.3)continue;
      pzMancha(1,X,y+0.001,Z,1.7+R(),0.55+q[2]*1.5,g,dimc(0x6a5c48,0.7+R()*0.4));
      for(let i=0,m=R()*8*k+k*4;i<m;i++){const w=0.014+R()*R()*0.075,[U,V]=P(e+(R()-0.5)*1.3,o0+q[2]*(0.3+R()*1.1)+R()*0.12);debrisChunk(R,U,y-0.004,V,w,w*(0.6+R()*0.5),w*0.8,dimc([0x8d8577,0x6f675b,0xa39a8b,0x7c4a38][R()*4|0],0.65+R()*0.4),{k:5});}
      if(R()<C.hojas*k){const w=1.2+R()*0.9,[U,V]=P(e,o0+w*0.33);hojarascaPone(R()<0.4?0:1,U,V,w,w*0.6,g+(R()-0.5)*0.3,0xb8a890,q[3]*0.4);}
      if(!local&&R()<C.maleza*k){const [U,V]=P(e+(R()-0.5)*0.5,o0+0.05);pzMata(U,y+0.01,V,0.26+R()*0.22,0.14+R()*0.26,R()<0.6?0x9aa06a:0xc0b27c);}}
  }
  // a cielo abierto: por dentro de un local, que tiene losa encima, sí hubo quien barriera
  function cielo(X,Z,y){for(const b of qBoxes(X,X,Z,Z))if(b.y0>y+1.8&&b.x0<X&&b.x1>X&&b.z0<Z&&b.z1>Z)return false;return true;}
}
