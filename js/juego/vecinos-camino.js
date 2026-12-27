/* Metrorunners · js/juego/vecinos-camino.js — por dónde camina la gente de PM-01: una grilla del piso de la base, hecha una sola vez con los choques de la escena,
   y el camino más corto entre dos puntos, enderezado. Lo calcula cada PC, porque por la red solo viaja a qué lugar va cada persona (vecinos.js).
   Script clásico: va después de vecinos.js. Se carga también en Node, para la prueba (tests/vecinos-mapa.js). */
"use strict";
const VEV_=CONFIG.vecinosVista,VCAM={g:null};
// choques a la altura del cuerpo que tocan el punto, separándose r. Un colchón en el piso también cuenta: nadie lo pisa
const vcamToca=(L,x,z,r)=>L.some(b=>x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r);
function vcamColchones(){
  const [a,l]=VEV_.colchon,m=VEV_.radio-VEV_.niega; // la grilla se separa VEV_.radio de todo: de esto, solo VEV_.niega
  return VEC_.sitios.cama.filter(q=>q[4]<0.3).map(q=>({x0:q[0]-a/2+m,x1:q[0]+a/2-m,z0:q[1]-l/2+m,z1:q[1]+l/2-m}));
}
// L: los choques de la escena. g: 1 donde se puede pisar
function vcamArma(L){
  const F=VEV_.piso,[x0,z0,x1,z1]=VEV_.region,c=VEV_.celda,nx=Math.ceil((x1-x0)/c),nz=Math.ceil((z1-z0)/c),g=new Uint8Array(nx*nz);
  const cerca=L.filter(b=>b.x1>x0-1&&b.x0<x1+1&&b.z1>z0-1&&b.z0<z1+1),alto=cerca.filter(b=>b.y1>F+0.25&&b.y0<F+1.7).concat(vcamColchones()),suelo=cerca.filter(b=>Math.abs(b.y1-F)<0.07);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+(i+0.5)*c,z=z0+(j+0.5)*c;g[j*nx+i]=!vcamToca(alto,x,z,VEV_.radio)&&vcamToca(suelo,x,z,0)?1:0;}
  return VCAM.g={g,nx,nz,x0,z0,c,alto};
}
const vcamCelda=(G,x,z)=>[Math.floor((x-G.x0)/G.c),Math.floor((z-G.z0)/G.c)];
const vcamLibre=(G,x,z)=>{const [i,j]=vcamCelda(G,x,z);return i>=0&&j>=0&&i<G.nx&&j<G.nz&&G.g[j*G.nx+i]===1;};
// en línea recta de a a b sin salirse de lo que se puede pisar
function vcamVe(G,a,b,no){
  const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/(G.c*0.45));
  for(let k=0;k<=n;k++){const t=n?k/n:0,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(!vcamLibre(G,x,z)||no&&Math.hypot(x-no[0],z-no[1])<no[2])return false;}
  return true;
}
// de un sitio (una silla, el borde de una cama) a la casilla libre desde donde se llega con un paso, sin cruzar un mueble: la silla en que se sienta no cuenta
function vcamEntrada(G,x,z,sx,sz){
  let m=null,mejor=9;const suyos=G.alto.filter(b=>vcamToca([b],sx,sz,0.02)),L=G.alto.filter(b=>!suyos.includes(b));
  const [ci,cj]=vcamCelda(G,x,z),R=Math.ceil(1.6/G.c);
  for(let j=cj-R;j<=cj+R;j++)for(let i=ci-R;i<=ci+R;i++){
    if(i<0||j<0||i>=G.nx||j>=G.nz||!G.g[j*G.nx+i])continue;
    const X=G.x0+(i+0.5)*G.c,Z=G.z0+(j+0.5)*G.c,d=Math.hypot(X-x,Z-z);if(d>=mejor||d>1.6)continue;
    let ok=true;for(let k=0;k<=12&&ok;k++)if(vcamToca(L,x+(X-x)*k/12,z+(Z-z)*k/12,0.03))ok=false;
    for(let k=3;k<=12&&ok;k++)if(vcamToca(suyos,x+(X-x)*k/12,z+(Z-z)*k/12,-0.06))ok=false;
    if(ok){mejor=d;m=[X,Z];}
  }
  return m;
}
/* A*, en ocho direcciones y sin cortar esquinas. a, b: [x, z] · no: [x, z, r] que hay que rodear. Devuelve los puntos después de a, ya enderezados, o null */
function vcamBusca(G,a,b,no){
  if(vcamVe(G,a,b,no))return[b];
  const {g,nx,nz,x0,z0,c}=G,cerca=(x,z)=>{ // la casilla libre más próxima
    const [ci,cj]=vcamCelda(G,x,z);let m=-1,d0=1e9;
    for(let j=Math.max(0,cj-6);j<=Math.min(nz-1,cj+6);j++)for(let i=Math.max(0,ci-6);i<=Math.min(nx-1,ci+6);i++)if(g[j*nx+i]){const d=(i-ci)**2+(j-cj)**2;if(d<d0){d0=d;m=j*nx+i;}}
    return m;};
  const A=cerca(...a),B=cerca(...b);if(A<0||B<0)return null;
  const N=nx*nz,cu=new Float32Array(N).fill(1e9),de=new Int32Array(N).fill(-1),ya=new Uint8Array(N),H=[],bi=B%nx,bj=(B-bi)/nx;
  const h=k=>{const i=Math.abs(k%nx-bi),j=Math.abs(Math.floor(k/nx)-bj);return Math.max(i,j)+0.414*Math.min(i,j);};
  const mete=(k,f)=>{let i=H.push([f,k])-1;while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p;}};
  const saca=()=>{const r=H[0],u=H.pop();if(H.length){H[0]=u;let i=0;for(;;){let m=i;for(const q of[2*i+1,2*i+2])if(q<H.length&&H[q][0]<H[m][0])m=q;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m;}}return r[1];};
  const vale=(i,j)=>i>=0&&j>=0&&i<nx&&j<nz&&g[j*nx+i]===1&&!(no&&Math.hypot(x0+(i+0.5)*c-no[0],z0+(j+0.5)*c-no[1])<no[2]);
  cu[A]=0;mete(A,h(A));
  while(H.length){
    const k=saca();if(k===B)break;if(ya[k])continue;ya[k]=1;const i=k%nx,j=(k-i)/nx;
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      if(!u&&!v||!vale(i+u,j+v)||u&&v&&(!vale(i+u,j)||!vale(i,j+v)))continue;
      const q=(j+v)*nx+i+u,n=cu[k]+(u&&v?1.414:1);if(n<cu[q]){cu[q]=n;de[q]=k;mete(q,n+h(q));}
    }
  }
  if(A!==B&&de[B]<0)return null;
  const P=[b];for(let k=B;k>=0;k=de[k])P.unshift([x0+(k%nx+0.5)*c,z0+(Math.floor(k/nx)+0.5)*c]);
  const R=[];let e=a;for(let i=0;i<P.length;){let j=P.length-1;while(j>i&&!vcamVe(G,e,P[j],no))j--;R.push(e=P[j]);i=j+1;} // del punto en que va, al más lejano que se ve
  return R;
}
const vcamLargo=(a,P)=>P.reduce((d,p,i)=>d+Math.hypot(p[0]-(i?P[i-1]:a)[0],p[1]-(i?P[i-1]:a)[1]),0);
/* Sentarse sin que resbalen los pies: dónde queda la cadera sentada y dónde hay que pararse antes. q: un sitio de CONFIG.vecinos.sitios · al: alto de la persona (config-contextura.js) */
const VPIE={muslo:0.36,canilla:0.3375,tobillo:0.09,cadera:0.7875}; // m, con alto 1 (personajes-datos.js)
const VEC_SENTADO=["come","cose","naipes","sentado","cama"];
function vecAsiento(q,al){
  if(!VEC_SENTADO.includes(q[3]))return{x:q[0],z:q[1],giro:q[2],px:q[0],pz:q[1],hip:VPIE.cadera*al,f:0,sienta:false};
  const hip=q[4]+0.1*al,k=clamp((hip-(VPIE.canilla+VPIE.tobillo)*al)/(VPIE.muslo*al),-0.88,0.32),f=VPIE.muslo*al*Math.sqrt(1-k*k),fx=-Math.sin(q[2]),fz=-Math.cos(q[2]);
  const o=q[3]==="cama"?(q[4]>0.3?0.5:VEV_.colchon[0]/2)-0.12:0,x=q[0]+fx*o,z=q[1]+fz*o; // en la cama se sienta en el borde
  return{x,z,giro:q[2],px:x+fx*f,pz:z+fz*f,hip,f,sienta:true};
}
const vecAlto=id=>CONFIG.contextura[id]?.alto||1;
