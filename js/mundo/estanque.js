/* Metrorunners · js/mundo/estanque.js — Cámara de Bombeo 3: un pozo de 9 m bajo la plaza de La Colonia, con dos piscinas de agua,
   la sala del medio, pasillos, escaleras y lo que dejó Marisol, la operadora que la mantuvo andando. Aquí va lo que no cambia (lo que
   choca y lo que se ve quieto) y las dos balsas, que también chocan. El agua y lo que se mueve: js/juego/estanque-vista.js.
   Los muros son mallas finas con su desgaste pintado vértice a vértice (esqTono): hasta dónde llegó el agua, sarro, algas, chorreos y óxido; encima va la foto de hormigón de los edificios.
   No usa rng(): su azar es propio. También corre en el servidor. Script clásico: el orden de carga de index.html importa. */
"use strict";
/* marco local: u = x - hoyo.x0 (0 a 44, oeste a este) · v = z - hoyo.z0 (0 a 24, norte a sur) · y en metros del mapa */
const ESQ={C:CONFIG.estanque,W:44,D:24,balsas:{},
  // escaleras: se sube por ellas desde el fondo de cada piscina y desde el pasillo a la calle
  PELD:0.45,GRADAS:17};
const esqX=u=>ESQ.C.hoyo.x0+u,esqZ=v=>ESQ.C.hoyo.z0+v;
// caja que solo choca
function esqC(u0,u1,y0,y1,v0,v1){addBox(esqX((u0+u1)/2),y0,esqZ((v0+v1)/2),u1-u0,y1-y0,v1-v0,"b");}
// caja que se ve, por sus bordes, en el marco del pozo; con choca, también choca
function esqB(k,u0,u1,y0,y1,v0,v1,col,choca){if(!SIN_DIBUJO)orB(k,u0,v0,u1,v1,y0,y1,col);if(choca)esqC(u0,u1,y0,y1,v0,v1);}
/* ---- mallas finas ---- */
const esqN=(x,y)=>{const f=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s);},i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return lerp(lerp(f(i,j),f(i+1,j),u),lerp(f(i,j+1),f(i+1,j+1),u),v);};
const esqS=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);},esqMz=(c,d,k)=>[0,1,2].map(i=>c[i]+(d[i]-c[i])*k);
// superficie f(i,j) -> [u,y,v], por el lado de n0. col(p) da el color de cada vértice
function esqPano(k,n,m,W,H,f,col,n0,suave){
  if(SIN_DIBUJO)return;n=Math.max(1,Math.round(n));m=Math.max(1,Math.round(m));const B=abat(k),ts=ATS[k]||1,w=n+1,L=[],o=B.nv;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)L.push(f(i/n,j/m));
  const q=(i,j)=>L[clamp(j,0,m)*w+(suave?(i+n)%n:clamp(i,0,n))];let sg=0;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const p=L[j*w+i],a=q(i+1,j),b=q(i-1,j),d=q(i,j+1),g=q(i,j-1),x=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],y=[d[0]-g[0],d[1]-g[1],d[2]-g[2]];
    let N=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];const l=Math.hypot(...N)||1,c0=typeof n0==="function"?n0(i/n,j/m):n0;if(!sg)sg=N[0]*c0[0]+N[1]*c0[1]+N[2]*c0[2]>=0?1:-1;N=N.map(e=>e/l*sg);
    const P=WP(p[0],p[1],p[2]),c=col(p);B.p.p3(P[0],P[1],P[2]);B.n.p3(FE[0]*N[0]+FF[0]*N[2],N[1],FE[1]*N[0]+FF[1]*N[2]);if(ALI)B.uv.p2(ALI[0],ALI[1]);else B.uv.p2(i/n*W/ts,j/m*H/ts);B.c.p3(c[0]*ACM[0],c[1]*ACM[1],c[2]*ACM[2]);B.ce.p1(ACELL);}
  B.nv+=w*(m+1);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=o+j*w+i,b=a+1,c=a+w+1,d=a+w;if(sg>0){B.i.p3(a,b,c);B.i.p3(a,c,d);}else{B.i.p3(a,c,b);B.i.p3(a,d,c);}}
}
/* el color de un punto del hormigón: a lo largo del muro (a) y alto (y). Hasta donde llegó el agua está oscuro y con algas; en cada nivel quedó una costra despareja; desde arriba bajan chorreos y óxido */
function esqTono(a,y,s=0,seco){
  const n=(x,z)=>esqN(x+s*17.3,z+s*9.1),g=n(a*0.35,y*0.4)*0.6+n(a*1.3,y*1.1)*0.4;let c=esqMz([0.62,0.61,0.57],[0.4,0.4,0.37],esqS(0.3,0.75,g));
  const ch=n(a*2.6,y*0.18)*0.7+n(a*6.5,y*0.3)*0.3;c=esqMz(c,[0.22,0.22,0.19],0.6*esqS(0.56,0.8,ch));
  const ox=n(a*0.9+40,y*0.12)*0.6+n(a*4.4+11,y*0.25)*0.4;c=esqMz(c,[0.4,0.21,0.1],0.7*esqS(0.66,0.8,ox));
  if(seco||y>-3.2)return c;
  const o=(n(a*0.8,3)-0.5)*0.34+(n(a*3.7,8)-0.5)*0.12,m=esqS(-3.75,-4.25,y+o);c=esqMz(c,esqMz([0.19,0.2,0.155],[0.3,0.3,0.24],n(a*1.1,y*1.6)),0.82*m);
  const al=n(a*1.7+5,y*1.9)*0.65+n(a*5.1,y*5.3)*0.35;c=esqMz(c,[0.085,0.13,0.05],0.8*m*esqS(0.48,0.72,al)*esqS(-8.9,-5,y));
  for(const l of [-4.1,-5.2,-6.45,-7.6]){const d=(y-l+o*0.55)/(l===-4.1||l===-6.45?0.1:0.05);c=esqMz(c,[0.66,0.6,0.47],(l===-4.1||l===-6.45?0.75:0.4)*Math.exp(-d*d)*esqS(0.25,0.6,n(a*2.2+l,1)));}
  return esqMz(c,[0.12,0.095,0.065],0.75*esqS(-8.1,-8.9,y+o));
}
// un muro: eje "v" corre a lo largo de u en v=c, eje "u" al revés. lado: hacia dónde mira (1 o -1)
function esqMuro(eje,c,a0,a1,y0,y1,lado,s,paso=0.34){
  const W=a1-a0,H=y1-y0,d=(a,y)=>lado*(0.022*(esqN(a*0.9+s,y*0.9)-0.5)-0.05*esqS(0.74,0.84,esqN(a*0.75+s*3,y*0.8+s))*esqN(a*6,y*6));
  esqPano("conc",W/paso,H/0.27,W,H,(i,j)=>{const a=a0+W*i,y=y0+H*j,q=c+d(a,y);return eje==="v"?[a,y,q]:[q,y,a];},p=>esqTono(eje==="v"?p[0]:p[2],p[1],s),eje==="v"?[0,0,lado]:[lado,0,0]);
}
// un piso: manchas de humedad y, en el fondo de las piscinas, barro
function esqPiso(u0,u1,v0,v1,y,s,barro){
  const W=u1-u0,H=v1-v0;esqPano("conc",W/0.42,H/0.42,W,H,(i,j)=>{const u=u0+W*i,v=v0+H*j,b=i%1&&j%1?1:0;return[u,y+(barro?0.05*esqN(u*0.5+s,v*0.5)*b:0.012*(esqN(u*0.8+s,v*0.8)-0.5)*b),v];},
    p=>{const u=p[0],v=p[2],g=esqN(u*0.45+s,v*0.45)*0.6+esqN(u*1.9,v*1.9+s)*0.4,h=esqN(u*0.3+s*5,v*0.3)*0.65+esqN(u*1.1,v*1.1+s)*0.35;
      if(barro){let c=esqMz([0.3,0.28,0.22],[0.13,0.105,0.07],esqS(0.35,0.62,g));c=esqMz(c,[0.09,0.13,0.055],0.6*esqS(0.55,0.72,h));return c;}
      let c=esqMz([0.5,0.49,0.45],[0.3,0.295,0.27],esqS(0.32,0.68,g));c=esqMz(c,[0.13,0.13,0.11],0.85*esqS(0.47,0.6,h));const ox=esqN(u*0.9+s*3,v*0.9)*0.6+esqN(u*3.7,v*3.7+s)*0.4;c=esqMz(c,[0.34,0.2,0.11],0.55*esqS(0.62,0.76,ox));const e=Math.min(u-u0,u1-u,v-v0,v1-v);return esqMz(c,[0.16,0.17,0.12],0.5*esqS(0.5,0,e+0.3*g));},[0,1,0]);
}
// cañería redonda por una lista de puntos, con óxido en manchas y una brida en cada codo
function esqCano(P,r,col,o={}){
  if(SIN_DIBUJO)return;const n=o.n||14,bri=(p,d,g=1)=>{const q=[p[0]+d[0]*0.05,p[1]+d[1]*0.05,p[2]+d[2]*0.05],w=[p[0]-d[0]*0.05,p[1]-d[1]*0.05,p[2]-d[2]*0.05];tubo(w,q,r*1.42*g,C3(0x4e3a2c),1);for(const e of [w,q])tapa(e,d,r*1.42*g);};
  const ejes=(a,b)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,D=d.map(x=>x/l),U=Math.abs(D[1])>0.9?[1,0,0]:[0,1,0],X=[D[1]*U[2]-D[2]*U[1],D[2]*U[0]-D[0]*U[2],D[0]*U[1]-D[1]*U[0]],xl=Math.hypot(...X),A=X.map(x=>x/xl),Bb=[D[1]*A[2]-D[2]*A[1],D[2]*A[0]-D[0]*A[2],D[0]*A[1]-D[1]*A[0]];return[D,A,Bb,l];};
  const tubo=(a,b,R,c,m)=>{const [D,A,Bb,l]=ejes(a,b);esqPano("fierro",n,m||Math.ceil(l/0.5),R*6.283,l,(i,j)=>{const g=i*6.2832,x=Math.cos(g)*R,y=Math.sin(g)*R;return[0,1,2].map(k=>a[k]+D[k]*l*j+A[k]*x+Bb[k]*y);},p=>{const t=esqN((p[0]+p[2])*1.3,p[1]*1.7+r*30)*0.6+esqN((p[0]-p[2])*5,p[1]*4)*0.4;return esqMz(c,[0.3,0.16,0.08],0.85*esqS(0.5,0.7,t));},i=>{const g=i*6.2832;return[0,1,2].map(k=>A[k]*Math.cos(g)+Bb[k]*Math.sin(g));},true);};
  const tapa=(p,d,R)=>{const [,A,Bb]=ejes(p,[p[0]+d[0],p[1]+d[1],p[2]+d[2]]),T=g=>[0,1,2].map(k=>p[k]+A[k]*Math.cos(g)*R+Bb[k]*Math.sin(g)*R);for(let i=0;i<n;i++)lq("fierro",p,p,T(i/n*6.2832),T((i+1)/n*6.2832),C3(0x4e3a2c));};
  for(let i=0;i<P.length-1;i++){tubo(P[i],P[i+1],r,col);const [D,,,l]=ejes(P[i],P[i+1]);if(o.liso)continue;if(i||o.punta)bri(P[i],D);if(i===P.length-2&&o.punta)bri(P[i+1],D);for(let k=3;k<l-1;k+=3.2)bri([0,1,2].map(q=>P[i][q]+D[q]*k),D,0.92);}
  for(let i=1;i<P.length-1;i++){const p=P[i];esqPano("fierro",n,8,1,1,(a,b)=>{const g=a*6.2832,h=(b-0.5)*Math.PI,R=r*1.12;return[p[0]+Math.cos(g)*Math.cos(h)*R,p[1]+Math.sin(h)*R,p[2]+Math.sin(g)*Math.cos(h)*R];},()=>col,(a,b)=>{const g=a*6.2832;return[Math.cos(g),0,Math.sin(g)];},true);}
}
// baranda de tubo, con un par de tramos vencidos. choca siempre
function esqBaranda(a,b,y,R,col=C3(0x9a8a4a)){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/1.7)),p=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
  esqC(Math.min(a[0],b[0])-0.04,Math.max(a[0],b[0])+0.04,y,y+1,Math.min(a[1],b[1])-0.04,Math.max(a[1],b[1])+0.04);if(SIN_DIBUJO)return;
  const ca=[0,0.02,-0.03].map(k=>k),h=Array.from({length:n+1},()=>R()<0.2?-0.06-R()*0.07:0);
  for(let i=0;i<=n;i++){const q=p(i/n);esqCano([[q[0],y,q[1]],[q[0],y+1+h[i],q[1]]],0.027,col,{n:8});esqB("met",q[0]-0.08,q[0]+0.08,y,y+0.014,q[1]-0.08,q[1]+0.08,C3(0x4e3a2c));if(i){const w=p((i-1)/n);for(const k of [0.52,1])esqCano([[w[0],y+k+h[i-1]*k,w[1]],[q[0],y+k+h[i]*k,q[1]]],k===1?0.027:0.02,col,{n:8});}}
}
// lámpara de obra, colgada de su cable, con jaula
function esqLampara(u,v,y,alto,k=0.6){
  const col=0xe0b478;lightAt(col,esqX(u),y-0.3,esqZ(v),k);if(SIN_DIBUJO)return;const fe=C3(0x3a3a36);
  esqCano([[u,y+0.16,v],[u,y+alto,v]],0.012,C3(0x15171a),{n:6});acylL("fierro",u,y+0.02,v,0.085,0.16,12,fe,true);acylL("fierro",u,y+0.0,v,0.19,0.025,16,fe,true);acylL("lamp",u,y-0.17,v,0.062,0.17,12,[1,0.78,0.5],true);
  for(let i=0;i<6;i++){const g=i/6*6.283,x=Math.cos(g)*0.11,z=Math.sin(g)*0.11;aseg("met",[u+x,y,v+z],[u+x,y-0.2,v+z],0.01,fe);aseg("met",[u+x,y-0.2,v+z],[u,y-0.25,v],0.01,fe);}
  glowAt(col,esqX(u),y-0.1,esqZ(v),1.1,1.1,0.2);
}

function estanqueConstruir(){
  const C=ESQ.C,F=C.fondo,P=C.pasillo,R=aRand(33071),CL=C3(0xa8a69c),OS=C3(0x6e6e66),OXI=C3(0x6a4632),FE=C3(0x4a4e50),AMA=C3(0xa88a3a),NEG=C3(0x1a1c1e),VER=[0.2,0.3,0.27],MAD=C3(0x6a5238);
  mmAdd(esqX(22),esqZ(12),44,24);
  orFr(C.hoyo.x0,C.hoyo.z0,0);AS=ASTAT;ACH="@estanque";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;
  /* ---- lo que choca: fondo, muros y los macizos hasta el nivel del pasillo ---- */
  esqC(0,44,F-1,F,0,24);esqC(0,44,F,0.15,0,0.5);esqC(0,44,F,0.15,23.5,24);esqC(0,0.5,F,0.15,0.5,23.5);esqC(43.5,44,F,0.15,0.5,23.5);
  const MAC=[[0.5,43.5,0.5,4],[18,26,4,23.5],[0.5,2,4,23.5],[42,43.5,4,23.5]];for(const [u0,u1,v0,v1] of MAC)esqC(u0,u1,F,P,v0,v1);
  /* ---- muros ---- */
  esqMuro("v",0.5,0.5,43.5,P,-0.3,1,1);esqMuro("v",23.5,2,18,F,-0.3,-1,2);esqMuro("v",23.5,26,42,F,-0.3,-1,3);esqMuro("v",23.5,18,26,P,-0.3,-1,4);for(const [a,b] of [[0.5,2],[42,43.5]])esqMuro("v",23.5,a,b,P,-0.3,-1,5);
  esqMuro("u",0.5,0.5,23.5,P,-0.3,1,6);esqMuro("u",43.5,0.5,23.5,P,-0.3,-1,7);
  esqMuro("v",4,2,18,F,P-0.16,1,8);esqMuro("v",4,26,42,F,P-0.16,1,9);
  esqMuro("u",2,4,23.5,F,P-0.16,1,10);esqMuro("u",18,4,23.5,F,P-0.16,-1,11);esqMuro("u",26,4,23.5,F,P-0.16,1,12);esqMuro("u",42,4,23.5,F,P-0.16,-1,13);
  // pisos: el fondo de cada piscina, la sala y los pasillos
  esqPiso(2,18,4,23.5,F,1,true);esqPiso(26,42,4,23.5,F,2,true);esqPiso(18,26,4,23.5,P,3);esqPiso(0.5,43.5,0.5,4,P,4);esqPiso(0.5,2,4,23.5,P,5);esqPiso(42,43.5,4,23.5,P,6);
  // coronación, con goterón, y por fuera lo que asoma sobre la plaza
  for(const [u0,u1,v0,v1] of [[0,44,0,0.62],[0,44,23.38,24],[0,0.62,0.62,23.38],[43.38,44,0.62,23.38]]){esqB("conc",u0,u1,-0.3,0.15,v0,v1,CL);}
  // losa del pasillo: asoma sobre el agua, con su cantonera de fierro pintada de amarillo, ya saltada
  for(const [u0,u1,v0,v1] of [[2,18,4,4.1],[26,42,4,4.1],[17.9,18,4.1,23.5],[26,26.1,4.1,23.5],[2,2.1,4.1,23.5],[41.9,42,4.1,23.5]]){
    const lar=u1-u0>v1-v0,L=lar?u1-u0:v1-v0,n=Math.round(L/0.8);esqB("conc",u0,u1,P-0.2,P-0.002,v0,v1,OS);
    for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,q=R(),c=q<0.45?AMA:q<0.7?cmul(AMA,0.6):OXI,e=0.008;lar?esqB("fierro",lerp(u0,u1,a),lerp(u0,u1,b),P-0.09,P+0.012,v0-0.05,v1+e,c):esqB("fierro",u0-e,u1+e,P-0.09,P+0.012,lerp(v0,v1,a),lerp(v0,v1,b),c);}
  }
  // contrafuertes en las piscinas, angostos abajo del agua y con zapata
  for(const [u0,u1,v0,v1] of [[2,2.34,6.6,7.3],[2,2.34,17.4,18.1],[41.66,42,7.2,7.9],[5,5.7,23.16,23.5],[8.2,8.9,23.16,23.5]]){
    esqC(u0,u1,F,P-0.2,v0,v1);const g=u1-u0<v1-v0,w=g?1:0;
    if(g){const c=u0<10?u1:u0,l=u0<10?1:-1;esqMuro("u",c,v0,v1,F,P-0.2,l,20+v0,0.24);esqMuro("v",v0,u0,u1,F,P-0.2,-1,21,0.17);esqMuro("v",v1,u0,u1,F,P-0.2,1,22,0.17);}
    else{const t=P+1.4;esqMuro("v",v0,u0,u1,F,t,-1,23+u0,0.24);esqMuro("u",u0,v0,v1,F,t,-1,24,0.17);esqMuro("u",u1,v0,v1,F,t,1,25,0.17);esqB("conc",u0,u1,t,t+0.06,v0,v1,CL);}
    esqB("conc",u0-(g?0.06:0.12),u1+(g?0.06:0.12),F,F+0.22,v0-(g?0.12:0.06),v1+(g?0.12:0.06),[0.2,0.19,0.15]);
  }
  /* ---- los dos pilares, cada uno con sus zunchos y su regla de nivel: 1 a 5 metros de agua ---- */
  for(const [u0,u1] of [[6,10],[34,38]]){
    const T=P+0.55;esqC(u0,u1,F,T,11,15);esqMuro("v",11,u0,u1,F,T-0.2,-1,30+u0);esqMuro("v",15,u0,u1,F,T-0.2,1,31+u0);esqMuro("u",u0,11,15,F,T-0.2,-1,32+u0);esqMuro("u",u1,11,15,F,T-0.2,1,33+u0);
    esqB("conc",u0-0.09,u1+0.09,T-0.2,T-0.004,10.91,15.09,CL);esqPiso(u0-0.09,u1+0.09,10.91,15.09,T,34+u0);
    for(const y of [F+1.55,F+3.3]){esqB("fierro",u0-0.035,u1+0.035,y,y+0.14,10.965,15.035,OXI);for(let i=0;i<5;i++)for(const v of [10.945,15.035])esqB("met",u0+0.4+i*0.8,u0+0.46+i*0.8,y+0.04,y+0.1,v,v+0.02,FE);}
    for(const [u,v] of [[u0,11],[u1,11],[u0,15],[u1,15]])esqB("fierro",u-0.03-(u===u1?0.04:0),u+0.07-(u===u1?0.04:0),F,T-0.2,v-0.03-(v===15?0.04:0),v+0.07-(v===15?0.04:0),OXI);
    const s=u0<10,c=s?u1+0.03:u0-0.03;esqB("pint",Math.min(c,c+(s?0.02:-0.02)),Math.max(c,c+(s?0.02:-0.02)),F+0.6,F+5.2,12.86,13.14,C3(0xb8b4a2));
    for(let i=0;i<23;i++){const y=F+0.7+i*0.2,w=i%5===2?0.15:0.07;esqB("met",Math.min(c,c+(s?0.026:-0.026)),Math.max(c,c+(s?0.026:-0.026)),y-0.012,y+0.012,13.13-w,13.13,i%5===2?C3(0x8a3a2a):NEG);}
  }
  /* ---- escaleras de las piscinas, contra el muro sur ---- */
  const alto=(P-F)/ESQ.GRADAS;
  for(let i=0;i<ESQ.GRADAS;i++){
    const t=F+(i+1)*alto,a=18-ESQ.GRADAS*ESQ.PELD+i*ESQ.PELD,b=26+ESQ.GRADAS*ESQ.PELD-i*ESQ.PELD,c=esqTono(a*1.7,t,40),d=esqTono(b*1.7,t,41);
    esqB("conc",a,a+ESQ.PELD,F,t,22,23.5,c,true);esqB("conc",b-ESQ.PELD,b,F,t,22,23.5,d,true);
    esqB("fierro",a-0.012,a+0.05,t-0.05,t+0.006,22,23.5,R()<0.5?AMA:OXI);esqB("fierro",b-0.05,b+0.012,t-0.05,t+0.006,22,23.5,R()<0.5?AMA:OXI);
  }
  for(const s of [-1,1]){const a=s<0?18:26,e=a+s*ESQ.GRADAS*ESQ.PELD,x=k=>lerp(a,e,k),y=k=>lerp(P,F,k);esqCano([[a,P+1,21.96],[e,F+1,21.96]],0.03,AMA,{n:8});esqCano([[a,P+0.55,21.96],[e,F+0.55,21.96]],0.02,AMA,{n:8});for(let i=0;i<=5;i++)esqCano([[x(i/5),y(i/5)-0.1,21.96],[x(i/5),y(i/5)+1,21.96]],0.027,AMA,{n:8});}
  /* ---- escalera a la calle y paso sobre la baranda ---- */
  for(let i=0;i<14;i++){const t=P+(i+1)*(0.15-P)/14,a=18-(i+1)*0.5;esqB("conc",a,a+0.5,P,t,0.5,2,esqTono(a*1.3,-1,42),true);esqB("fierro",a+0.45,a+0.512,t-0.05,t+0.006,0.5,2,R()<0.5?AMA:OXI);}
  esqB("conc",9.5,11,P,0.15,0.5,2,OS,true);                                             // descanso
  for(let u=11.6;u<18;u+=1.6){const y=P+(18-u)/7*(0.15-P);esqCano([[u,y,2.04],[u,y+1,2.04]],0.027,AMA,{n:8});}
  esqCano([[11,1.15,2.04],[18,P+1,2.04]],0.032,AMA,{n:8});
  // baranda en todo el borde (deja el paso de la escalera)
  const vigas=(u0,u1,v0,v1)=>{esqC(u0,u1,0.15,1,v0,v1);const hor=u1-u0>v1-v0,L=Math.max(u1-u0,v1-v0),n=Math.max(1,Math.round(L/2.2)),mu=(u0+u1)/2,mv=(v0+v1)/2,p=t=>hor?[u0+0.06+(L-0.12)*t,mv]:[mu,v0+0.06+(L-0.12)*t];
    for(let i=0;i<=n;i++){const q=p(i/n);esqCano([[q[0],0.15,q[1]],[q[0],1,q[1]]],0.032,FE,{n:8});}
    for(const y of [0.42,0.7,0.98])esqCano([[p(0)[0],y,p(0)[1]],[p(1)[0],y,p(1)[1]]],y>0.9?0.036:0.02,y>0.9?AMA:FE,{n:8});esqB("conc",u0,u1,0.15,0.24,v0+(hor?0.08:0),v1-(hor?0.08:0),OS);};
  vigas(0,9.5,0,0.45);vigas(11,44,0,0.45);vigas(0,44,23.55,24);vigas(0,0.45,0.45,23.55);vigas(43.55,44,0.45,23.55);
  // el paso: dos tablones por fuera y uno por dentro, que ella puso para cruzar sin abrir la baranda
  for(const [v0,v1,y] of [[-1,-0.5,0.57],[-0.5,0,0.99],[0,0.5,1],[0.5,1,0.57]]){esqC(9.5,11,0.15,y,v0,v1);for(let k=0;k<3;k++){const w=(v1-v0)/3;esqB("wood",9.46+R()*0.05,11.02-R()*0.05,y-0.05,y,v0+k*w+0.008,v0+(k+1)*w-0.008,cmul(MAD,0.8+R()*0.35));}for(const u of [9.55,10.85])esqB("wood",u,u+0.09,0.15,y-0.05,v0+0.06,v1-0.06,cmul(MAD,0.7));}
  for(const u of [9.45,11.02])esqCano([[u,0.15,-0.25],[u,2.2,-0.25]],0.03,AMA,{n:8});
  /* ---- barandas de los pasillos angostos: la sala del medio quedó sin ninguna, solo los pies cortados ---- */
  for(const q of [[[2.06,4.3],[2.06,21.6]],[[41.94,4.3],[41.94,21.6]],[[3,4.06],[12.4,4.06]],[[31.6,4.06],[41.9,4.06]]])esqBaranda(q[0],q[1],P,R);
  for(const u of [18.08,25.92])for(const v of [5,7.2,10.6,15.4,17.6,20.2]){const h=0.08+R()*0.3;esqCano([[u,P,v],[u+(R()-0.5)*0.14,P+h,v+(R()-0.5)*0.14]],0.027,OXI,{n:8});esqB("met",u-0.08,u+0.08,P,P+0.014,v-0.08,v+0.08,C3(0x4e3a2c));}
  /* ---- cañerías: bajan de la calle, corren por los muros y salen de la bomba. Ninguna cruza el paso ---- */
  for(const [y,r,c] of [[-1.15,0.15,VER],[-1.6,0.09,[0.36,0.3,0.22]],[-1.9,0.06,[0.3,0.31,0.3]]]){esqCano([[1,y,23.24],[43,y,23.24]],r,c);esqCano([[19,y+0.25,0.76],[43,y+0.25,0.76]],r*0.9,c);}
  for(let u=2.4;u<43;u+=3.1)for(const [v,d] of [[23.1,0.4],[0.5,0.42]]){if(v<1&&u<19)continue;esqB("fierro",u,u+0.06,-2.02+(v<1?0.25:0),-1+(v<1?0.25:0),v,v+d,OXI);}
  for(const [u,r] of [[3.4,0.13],[33.2,0.1],[41,0.15]])esqCano([[u,-1.15,23.24],[u,F+0.5+r,23.24],[u,F+0.5+r,22.5]],r,VER,{punta:true});
  for(const u of [21,27.5,40.2])esqCano([[u,-0.9,0.76],[u,P+0.02,0.76]],0.08,[0.36,0.3,0.22],{punta:true});
  // la de la bomba: sube, cruza por lo alto y se mete al muro, hacia PM-01; la otra chupa de la piscina A
  esqCano([[21.25,P+1.5,12.45],[21.25,P+3,12.45],[21.25,P+3,23.5]],0.2,VER,{punta:true});for(const v of [15.6,19.4]){esqB("fierro",21.2,21.3,P+3.2,3.1,v-0.03,v+0.03,OXI);}
  esqCano([[18.1,P-0.75,9.9],[17.5,P-0.75,9.9],[17.5,F+0.55,9.9]],0.19,VER);acylL("fierro",17.5,F+0.1,9.9,0.3,0.5,14,OXI,true);esqC(17.2,18,F,P-0.5,9.6,10.2);
  esqB("fierro",21.0,21.5,P+2.72,P+3.28,23.4,23.5,OXI);
  for(const [t,u,cara] of [["A",18,"w"],["B",26,"e"]])tsign(t,"#c4b48e",esqX(u+(cara==="w"?-0.14:0.14)),P-0.75,esqZ(16.5),cara,1,0.25);
  // juntas de la losa, lo que se cayó, y los cables y la manguera que van del tablero a la bomba
  for(const v of [8.1,12.15,16.2,20.3])esqB("dark",19.05,25.85,P+0.001,P+0.013,v,v+0.022,NEG);esqB("dark",22.05,22.07,P+0.001,P+0.013,4.3,23.4,NEG);
  for(const [A,r,c] of [[[[25.2,10.9],[24.6,11.5],[23.6,11.35],[23.1,11.9],[22.6,12.0]],0.022,NEG],[[[25.2,10.75],[24.5,11.15],[23.5,11.05],[22.9,11.6],[22.5,11.9]],0.016,C3(0x5a2a22)]])esqCano(A.map(q=>[q[0],P+r,q[1]]),r,c,{n:7,liso:true});
  for(let i=0;i<26;i++){const g=i*0.52,h=(i+1)*0.52,q=t=>[19.7+Math.cos(t)*(0.36+0.02*Math.sin(t*3)),P+0.035+0.012*t*0.52,21.6+Math.sin(t)*(0.36+0.02*Math.cos(t*2))];esqCano([q(g),q(h)],0.03,C3(0x6a3326),{n:8});}
  // canaleta con rejilla a lo largo de la sala
  esqB("dark",18.75,19,P+0.002,P+0.012,4.6,15,NEG);for(let v=4.65;v<15;v+=0.11)esqB("met",18.74,19.01,P+0.01,P+0.026,v,v+0.035,C3(0x5a4636));
  /* ---- estructura del galpón: se vino abajo el techo y quedaron pilares, la viga grúa y dos paños colgando ---- */
  for(const u of [1.25,42.75])for(const v of [4.6,13,22.6]){
    esqC(u-0.22,u+0.22,P,3.4,v-0.22,v+0.22);const w=0.22;
    for(const [e,c,l] of [["v",v-w,-1],["v",v+w,1],["u",u-w,-1],["u",u+w,1]])esqPano("conc",2,22,0.44,7.4,(i,j)=>{const t=-w+2*w*i,y=P+7.4*j;return e==="v"?[u+t,y,c]:[c,y,v+t];},p=>esqTono(p[0]+p[2],p[1],50+v,true),e==="v"?[0,0,l]:[l,0,0]);
    esqB("fierro",u-0.27,u+0.27,P,P+0.9,v-0.27,v+0.27,R()<0.5?AMA:cmul(AMA,0.7));esqB("conc",u-0.36,u+0.36,P,P+0.16,v-0.36,v+0.36,OS);
    for(let k=0;k<5;k++)esqCano([[u-0.16+k*0.08,3.3,v+(k%2?0.14:-0.14)],[u-0.3+k*0.15+R()*0.1,3.8+R()*0.5,v+(R()-0.5)*0.4]],0.011,OXI,{n:6});
  }
  for(const v of [4.6,22.6]){esqB("fierro",1.2,42.8,3.3,3.345,v-0.16,v+0.16,OXI);esqB("fierro",1.2,42.8,2.94,2.985,v-0.16,v+0.16,OXI);esqB("fierro",1.2,42.8,2.985,3.3,v-0.02,v+0.02,FE);for(let u=2.5;u<42.5;u+=2)esqB("fierro",u,u+0.03,2.985,3.3,v-0.15,v+0.15,OXI);esqB("met",1.2,42.8,3.345,3.4,v-0.035,v+0.035,C3(0x8a8a86));}
  // peldaños de fierro: suben del agua al pasillo norte, al pilar de la B y a la sala (EV_PELD, js/juego/estanque.js). La grúa que corre por las vigas está en estanque-camara-vista.js
  for(const [u,v,hu,y1] of [[14,4.1,1,P],[30,4.1,1,P],[36,10.9,1,P+0.55],[26.1,8.4,0,P]])for(let y=F+0.35;y<y1;y+=0.36){const d=hu?(v<5?0.16:-0.16):0.16,A=hu?[u-0.24,y,v]:[u,y,v-0.24],D=hu?[u+0.24,y,v]:[u,y,v+0.24],m=q=>hu?[q[0],q[1],q[2]+d]:[q[0]+d,q[1],q[2]];esqCano([A,m(A),m(D),D],0.016,OXI,{n:6});}
  brokenSlab(R,esqX(27),3.05,esqZ(21.4),5.5,2.6,0.22,-0.35,-0.5,0x585c60);
  brokenSlab(R,esqX(5),F+0.25,esqZ(19.4),3.4,1.9,0.24,0.5,0.14,0x54585c);
  esqC(4.6,8,F,F+0.55,18.4,20.6);
  // derrumbe en los rincones, cascajo y charcos en el fondo seco de la B
  for(const [u,v,a,b,h,n] of [[27.6,5.6,1.3,1.2,0.55,13],[40.9,5.5,0.9,1.1,0.5,10],[3.2,5.4,1,1.1,0.5,10],[28,20.6,1.1,0.8,0.35,8]])orEscombro(u,v,a,b,F,h,n,R,[0x6e6a60,0x5c5a50,0x7c776a]);
  if(!SIN_DIBUJO){gasCascajo(31,9,4,3.5,F+0.03,60,[0x5c5a50,0x6e6a60,0x4a4036],R);gasCascajo(22,8,3,3,P,26,[0x7c776a,0x6e6a60],R);
    for(const [u,v,a,b,k] of [[30.5,10,2.3,1.5,0],[39.6,15.2,1.5,1.9,1],[32.4,17.8,1.7,1.1,2],[28.6,15.4,1.2,1.6,3],[38.4,19.2,2.4,1.5,0]])aguaCharco(esqX(u),esqZ(v),F,a,b,1,0,k,0.075);
    for(const [u,v,a,b,k] of [[20,18.4,1.1,0.8,1],[23.8,6.2,1.3,0.9,2],[27,2.6,1.4,0.7,3],[36,2.4,1.2,0.6,0]])aguaCharco(esqX(u),esqZ(v),P,a,b,1,0,k,0.02);}
  /* ---- focos de obra: las lámparas que ella colgó para trabajar de noche ---- */
  for(const [u,v,y,l] of [[22.6,11.2,P+2.5,4.4],[9,4.7,P+1.9,5],[35,4.7,P+1.9,5],[5,20,F+3.4,8.5],[40.6,19.6,F+4.2,8],[14,1.4,P+2.2,1.5],[39,1.6,P+2.2,1.5]])esqLampara(u,v,y,l,u>40?0.9:0.6);
  esqCano([[1.3,3,8.6],[42.7,3,8.6]],0.012,NEG,{n:6});
  /* ---- el rincón de Marisol, al final del pasillo: dormía ahí, con la bomba a la vista ---- */
  RB("fab",39.3,P,0.8,41.4,P+0.15,1.8,0.06,C3(0x4a5a6a));RB("fab",39.32,P+0.15,0.95,39.75,P+0.27,1.65,0.05,C3(0x9a948a));RB("fab",40.1,P+0.14,0.82,41.42,P+0.2,1.78,0.03,C3(0x6a3a2c));
  for(const [u,v] of [[42.4,1.2],[42.9,1.9],[42.5,2.7]]){acylL("plas",u,P,v,0.27,0.62,18,C3(0x2f5a78),true);for(const h of [0.2,0.42])acylL("plas",u,P+h,v,0.278,0.02,18,C3(0x264a64),true);acylL("plas",u,P+0.62,v,0.1,0.05,10,NEG,true);esqC(u-0.27,u+0.27,P,P+0.65,v-0.27,v+0.27);}
  for(const [u,v,h] of [[37.2,0.8,0.11],[37.45,1.05,0.06],[36.95,1.1,0.08]]){acylL("lac",u,P,v,0.045,h,10,C3(0xc4b690),true);acylL("lac",u,P,v,0.08,0.008,12,C3(0xb4a680),true);} // velas apagadas
  for(let i=0;i<5;i++)acylL("met",36+i*0.17,P,0.66+(i%2)*0.1,0.045,0.11+R()*0.05,10,i%2?OXI:C3(0x8a8a84),true); // tarros de comida
  // tabla de turnos pintada en el muro: la contó día por día
  esqB("dark",31,35.6,P+0.7,P+2.3,0.5,0.53,C3(0x20282a));
  for(let i=0;i<46;i++){const c=i%12,f=(i/12)|0,u=31.3+c*0.34+(c%5===4?-0.14:0),y=P+1.95-f*0.34+(R()-0.5)*0.03;c%5===4?aseg("lac",[u-1.02,y+0.02,0.537],[u+0.2,y+0.2+R()*0.04,0.537],0.022,C3(0xb8b4a6)):aseg("lac",[u,y,0.537],[u+(R()-0.5)*0.05,y+0.24,0.537],0.022,C3(0xb8b4a6));}
  /* ---- balsas: tablones sobre tambores azules. Ella las hizo para cruzar las piscinas con el agua arriba ---- */
  const y=C.balsa[2],yb=C.balsa[0];
  for(const [id,u0,top] of [["a",10,y],["b",26,yb]])ESQ.balsas[id]={u0,u1:u0+8,caja:addBox(esqX(u0+4),top-0.45,esqZ(13),8,0.45,2.2,"b")};
  // bomba, tablero de la palanca y volante: lo que choca (se dibujan en estanque-vista.js)
  esqC(20.3,22.9,P,P+1.5,11.85,12.9);esqC(25.1,25.75,P,P+1.05,10.1,11.1);esqC(18.95,19.25,P,P+0.95,16.45,16.75);
  ACELL=-1;AS=null;ACH="";pyFr();
}
