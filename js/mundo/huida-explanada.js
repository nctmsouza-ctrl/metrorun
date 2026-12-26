/* Metrorunners · js/mundo/huida-explanada.js — el comienzo de la huida: la explanada de maicillo del Templo Votivo, que estaba vacía.
   Quedó a medias una misa al aire libre: sillas plásticas en filas mirando al Templo, casi todas volcadas y con arena encima, y pañuelos blancos botados.
   Solo se ve y nada choca, porque por aquí se corre con cinco jefes detrás: el camino (CONFIG.intro.ruta) queda despejado y en él solo hay arena baja que se pisa.
   Azar propio, no gasta rng(). Perillas: CONFIG.mundo.explanada. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
const HX={sillas:0,dunas:0,panos:0,cerca:99},HX_PLAS=[0xb8b4a6,0xa9a698,0x9c988a,0x6f7f86];
// a cuántos metros del camino de la huida queda un punto
function hxCamino(x,z){const P=CONFIG.intro.ruta;let m=1e9;for(let i=0;i+1<P.length;i++)m=Math.min(m,segDist(x,z,P[i][0],P[i][1],P[i+1][0],P[i+1][1]));return m;}
let hxChoca=[]; // de todas las cajas de la ciudad, las de la explanada: recorrerlas todas por cada silla demoraba la carga más de un segundo
const hxLibre=(x,z,r)=>!hxChoca.some(b=>b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r);
// lengua de arena: lomo bajo y largo, con la cara del viento tendida y la otra más parada. yaw: hacia dónde corre el lomo
function hxDuna(x,z,l,w,h,yaw,R){
  const n=Math.max(8,l/0.8|0),m=10,f=R()*6.3,c=Math.cos(yaw),s=Math.sin(yaw),y=LJ.Y;HX.dunas++;
  const T=(i,j)=>{const t=clamp(i/n,0,1),k=clamp(j/m,0,1),e=Math.sin(t*Math.PI),u=(t-0.5)*l,v=(k-0.5)*w*(0.35+0.65*e)+0.35*Math.sin(t*5+f),q=k<0.62?k/0.62:(1-k)/0.38;
    return [x+u*c-v*s,y-0.012+h*e*(0.8+0.2*Math.sin(t*9+f))*q*q*(3-2*q)+0.012*Math.sin(k*26+t*l*0.6)*e*q,z+u*s+v*c];};
  const B=bat("HX_ARE@v"+Math.floor((x+1200)/250)+"."+Math.floor((z+800)/250)),b0=B.n,C=pzCol(TVC.MAI);
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const p=T(i,j),a=T(i+0.5,j),b=T(i-0.5,j),d=T(i,j+0.5),g=T(i,j-0.5),u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[d[0]-g[0],d[1]-g[1],d[2]-g[2]];
    const N=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]],L=Math.hypot(...N)||1,o=0.93+0.1*Math.sin(i*1.3+j*2.3+f);pzV(B,p,N.map(q=>q/L),p[0]/4,-p[2]/4,C.map(q=>q*o));}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const o=b0+j*(n+1)+i,q=o+n+1;B.idx.p3(o,q,o+1);B.idx.p3(q,q+1,o+1);}
  B.n+=(m+1)*(n+1);
}
// silla plástica. cae: 0 parada, 1 de espaldas, 2 de lado, 3 de boca. Se arma parada y se tiende girándola sobre el borde en que cayó
function hxSilla(x,z,yaw,cae,hunde,col){
  const y=LJ.Y,c=Math.cos(yaw),s=Math.sin(yaw),T=([a,h,b])=>{ // a: ancho · h: alto · b: hacia adelante
    if(cae===1)[h,b]=[b+0.24,-h];else if(cae===3)[h,b]=[0.24-b,h];else if(cae===2)[a,h]=[-h,a+0.23];
    return [x+a*c+b*s,y+h-hunde,z-a*s+b*c];};
  const Q=(P,k)=>pzP("PZ_LON",P.map(T),k),o=dimc(col,0.72);HX.sillas++;
  Q([[-0.21,0.44,0.21],[0.21,0.44,0.21],[0.2,0.42,-0.2],[-0.2,0.42,-0.2]],col);                                     // asiento
  Q([[-0.21,0.38,0.21],[0.21,0.38,0.21],[0.21,0.44,0.21],[-0.21,0.44,0.21]],o);                                     // su canto
  for(const k of [-1,1])Q([[k*0.21,0.37,-0.2],[k*0.21,0.37,0.21],[k*0.21,0.44,0.21],[k*0.2,0.42,-0.2]],o);
  for(let i=0;i<4;i++){const a=-0.2+i*0.104;Q([[a,0.44,-0.2],[a+0.085,0.44,-0.2],[a+0.085,0.78,-0.27],[a,0.78,-0.27]],col);} // respaldo de cuatro listones
  Q([[-0.215,0.75,-0.265],[0.215,0.75,-0.265],[0.2,0.85,-0.285],[-0.2,0.85,-0.285]],col);
  for(const [a,b] of [[-0.2,0.2],[0.2,0.2],[-0.2,-0.21],[0.2,-0.21]])pzBarra("PZ_LON",T([a,0.42,b*0.95]),T([a*1.12,0,b*1.18]),0.021,o,4);
}
function huidaExplanada(){
  const C=CONFIG.mundo.explanada;if(SIN_DIBUJO||!C)return;MATB.HX_ARE=TVM.MAI; // el mismo maicillo del suelo
  const R=aRand(7715),r=(a,b)=>a+(b-a)*R(),y=LJ.Y;
  {const Z=[...C.filas,C.arena.zona],x0=Math.min(...Z.map(q=>q[0]))-4,x1=Math.max(...Z.map(q=>q[1]))+4,z0=Math.min(...Z.map(q=>q[2]))-4,z1=Math.max(...Z.map(q=>q[3]))+4;hxChoca=boxes.filter(b=>b.y1>0.45&&b.y0<1.6&&b.x1>x0&&b.x0<x1&&b.z1>z0&&b.z0<z1);}
  for(const [x0,x1,z0,z1] of C.filas)for(let x=x0;x<x1;x+=C.fila[0])for(let z=z0;z<z1;z+=C.fila[1]){ // el frente mira al Templo, al poniente
    const lejos=hxCamino(x,z);if(R()<C.faltan+0.4*Math.abs((z-z0)/(z1-z0)*2-1)**2||lejos<C.libre)continue;const suelta=R()<0.6,px=x+(suelta?r(-0.7,0.7):r(-0.06,0.06)),pz=z+(suelta?r(-0.5,0.5):r(-0.05,0.05)),d=hxCamino(px,pz);if(d<C.libre||!hxLibre(px,pz,0.5))continue;
    HX.cerca=Math.min(HX.cerca,d);hxSilla(px,pz,-Math.PI/2+(suelta?r(-1.5,1.5):r(-0.09,0.09)),suelta?1+(R()*3|0):R()<0.3?1:0,suelta?r(0,0.09):r(0,0.05),dimc(HX_PLAS[R()<0.1?3:R()*3|0],r(0.8,1)));}
  const [a,b,c,d]=C.arena.zona;for(let i=0,t=0;i<C.arena.n&&t<C.arena.n*6;t++){const x=r(a,b),z=r(c,d),l=r(5,14),q=hxCamino(x,z);if(!hxLibre(x,z,2.5))continue;i++;hxDuna(x,z,l,r(1.6,3.8),q<6?r(0.05,0.1):r(0.14,0.34),0.5+r(-0.3,0.3),R);} // el viento viene siempre del mismo lado
  for(let i=0;i<C.panos;i++){const x=r(a,b),z=r(c,d),g=r(0,6.3),k=r(0.12,0.2),u=Math.cos(g)*k,v=Math.sin(g)*k;if(!hxLibre(x,z,0.3))continue;HX.panos++;pzP("PZ_LON",[[x-u,y+0.02,z-v],[x-v,y+r(0.02,0.08),z+u],[x+u,y+0.02,z+v],[x+v,y+0.02,z-u]],dimc(0xc9c4b4,r(0.7,1)));}
  for(let i=0;i<C.panos*0.4;i++)pzMancha(i%2?1:3,r(a,b),y,r(c,d),r(2.5,6),r(2.5,6),r(0,6.3),i%2?0x4a3d28:0x6b5836);
  hxChoca=[];
}
