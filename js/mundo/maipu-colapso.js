/* Metrorunners · js/mundo/maipu-colapso.js — urgencias sin camas (Maipú real): lo que quedó afuera de cada lugar donde sale La Camilla.
   No alcanzaron las camillas: colchones y cartones en el suelo bajo un cordel con sueros, una puerta sobre cajones, sillas de espera convertidas en cama,
   una silla de ruedas y un catre pelado. Sin letreros y sin cuerpos. Su azar es propio: igual en servidor y navegador. Script clásico: va después de
   maipu-comunidades.js (usa comLibre y comSuelo) y se arma desde maipu-ensamblado.js cuando ya está la grilla de choques. */
"use strict";
const COLAPSO={puestos:[]}; // lo armado: {x,z,k}
const CLP_MANTA=[0x5d6a72,0x7a5a48,0x54624e,0x80796a,0x4d4a60],CLP_COLCHON=[0x8d8a7c,0x77807e,0x948870],CLP_SABANA=0xa5a092,CLP_CARTON=0x8a6a44;
// marco local: u a lo largo, v a lo ancho
function clpMarco(x,y,z,yaw){const c=Math.cos(yaw),s=Math.sin(yaw),P=(u,h,v)=>[x+u*c+v*s,y+h,z-u*s+v*c];
  return{P,yaw,caja:(m,u,h,v,w,a,d,col,o={})=>{const p=P(u,h,v);pzCaja(m,p[0],p[1],p[2],w,a,d,yaw+(o.giro||0),col,o);},barra:(m,a,b,r,col,n)=>pzBarra(m,P(...a),P(...b),r,col,n||5),
    choca:(u,v,w,h,d)=>{const p=P(u,0,v),q=Math.abs(c)>0.7;addBox(p[0],p[1]+h/2,p[2],q?w:d,h,q?d:w);}};}
// tela o relleno con volumen: cojín de bordes redondos, arrugado y con sombra en los pliegues. h: base · alto: cuánto sube al centro · arr: arrugas
function clpBlando(M,u,h,v,L,A,alto,arr,col,giro,R){
  if(SIN_DIBUJO)return;const n=Math.max(6,Math.round(L/0.07)),m=Math.max(5,Math.round(A/0.07)),c=Math.cos(giro||0),s=Math.sin(giro||0),q=[R()*6,R()*6,R()*6,5+R()*4,7+R()*5],B=bat("PZ_LON@2.1"),b0=B.n,k=pzCol(col);
  const borde=t=>Math.sqrt(Math.max(0,1-Math.abs(t)**5)),H=(a,b)=>{const x=a*L/2,z=b*A/2,w=Math.sin(x*q[3]+z*3+q[0]+1.6*Math.sin(z*q[4]+q[1]))*0.6+Math.sin(z*q[4]*1.7-x*4+q[2])*0.4;return borde(a)*borde(b)*(alto+arr*w);};
  const onda=t=>1+0.03*Math.sin(t*5+q[1]);
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*2-1,b=j/m*2-1,y=H(a,b),e=0.04,dx=(H(Math.min(1,a+e),b)-H(Math.max(-1,a-e),b))/(e*L),dz=(H(a,Math.min(1,b+e))-H(a,Math.max(-1,b-e)))/(e*A),X=a*L/2*onda(b),Z=b*A/2*onda(a*1.3+1),l=Math.hypot(dx,1,dz);
    const O=M.P(0,0,0),N=M.P(-(dx*c+dz*s)/l,1/l,-(-dx*s+dz*c)/l),som=clamp(0.82+0.18*y/(alto+0.001)-Math.max(0,-Math.sin(X*q[3]+Z*3+q[0]))*arr*4,0.45,1.1);
    pzV(B,M.P(u+X*c+Z*s,h+y,v-X*s+Z*c),[N[0]-O[0],N[1]-O[1],N[2]-O[2]],X*0.9,Z*0.9,[k[0]*som,k[1]*som,k[2]*som]);}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const o=b0+j*(n+1)+i;B.idx.p3(o,o+n+1,o+1);B.idx.p3(o+1,o+n+1,o+n+2);}
  B.n+=(n+1)*(m+1);
}
function clpSuero(M,u,h,v,hasta){M.caja("PZ_MET",u,h-0.26,v,0.13,0.22,0.05,0x97a184);M.caja("PZ_MET",u,h-0.05,v,0.09,0.04,0.03,0xa9ae9c);M.barra("PZ_MET",[u,h-0.26,v],[(u+hasta[0])/2,h*0.42,(v+hasta[2])/2],0.007,0x8f9477,3);M.barra("PZ_MET",[(u+hasta[0])/2,h*0.42,(v+hasta[2])/2],hasta,0.007,0x8f9477,3);}
function clpZapatos(M,u,v,R,col){for(const s of [-0.07,0.07])M.caja("PZ_LON",u+(R()-0.5)*0.05,0,v+s,0.26,0.08,0.09,col,{giro:(R()-0.5)*0.5});}
// cama en el suelo: colchón o cartones, manta corrida, almohada y los zapatos al lado
function clpSuelo(M,u,v,R){
  const carton=R()<0.35,g=(R()-0.5)*0.12,h=carton?0.035:0.15,mc=CLP_MANTA[R()*5|0];
  if(carton){M.caja("PZ_LON",u,0,v,1.95,0.02,0.95,CLP_CARTON,{giro:g});M.caja("PZ_LON",u+0.1,0.02,v+0.05,1.5,0.018,0.8,0x9a7850,{giro:g+0.16});}
  else{clpBlando(M,u,0,v,1.92,0.88,h,0.012,CLP_COLCHON[R()*3|0],g,R);clpBlando(M,u-0.15,h-0.03,v,1.45,0.9,0.045,0.012,CLP_SABANA,g,R);}
  clpBlando(M,u+0.34,h-0.02,v+0.05,1.1,0.98,0.085,0.03,mc,g+(R()-0.5)*0.3,R);clpBlando(M,u-0.02,h+0.03,v+0.1,0.5,0.8,0.1,0.035,mc,g+0.35,R);clpBlando(M,u-0.7,h-0.01,v,0.4,0.6,0.13,0.015,CLP_SABANA,g+(R()-0.5)*0.4,R);
  if(R()<0.75)clpZapatos(M,u+0.75,v+0.62,R,[0x2a2420,0x6f7a80,0x5a3a26][R()*3|0]);
}
// [largo, ancho, dibujo] · cada uno ocupa su rectángulo
const CLP={
  hilera:[6.4,3,(M,R)=>{ // cuatro en el suelo y un solo cordel para todos los sueros
    for(const s of [-1,1]){M.barra("PZ_MET",[s*3.1,0,-1.25],[s*3.05,2.15,-1.25],0.03,0x6a5a44,6);M.caja("PZ_HOR",s*3.1,0,-1.25,0.34,0.24,0.34,0x77746a,{giro:0.3*s});M.choca(s*3.1,-1.25,0.3,1.6,0.3);}
    for(let i=0;i<6;i++){const a=-3.05+i*6.1/6,b=a+6.1/6,y=u=>2.1-0.22*(1-(u/3.05)**2);M.barra("PZ_LON",[a,y(a),-1.25],[b,y(b),-1.25],0.008,0x3a352c,3);}
    for(let i=0;i<4;i++){const u=-2.25+i*1.5,N={...M,P:(a,h,v)=>M.P(u-v,h,a),caja:(m,a,h,v,w,e,d,c,o={})=>{const p=N.P(a,h,v);pzCaja(m,p[0],p[1],p[2],w,e,d,M.yaw-Math.PI/2+(o.giro||0),c,o);}};clpSuelo(N,0.1,0,R);const h=2.1-0.22*(1-(u/3.05)**2);clpSuero(M,u,h,-1.25,[u,0.22,-0.55]);}}],
  sillas:[2.7,1.3,(M,R)=>{ // cuatro asientos pegados: alguien durmió ahí
    for(const u of [-1.1,1.1])for(const v of [-0.2,0.2])M.barra("PZ_MET",[u,0,v],[u,0.42,v],0.018,0x6d7376,5);M.barra("PZ_MET",[-1.2,0.4,0],[1.2,0.4,0],0.025,0x6d7376,5);
    for(let i=0;i<4;i++){const u=-0.9+i*0.6;M.caja("PZ_LON",u,0.42,0,0.54,0.04,0.46,0x3f5d6b);M.caja("PZ_LON",u,0.46,-0.24,0.54,0.42,0.04,0x3f5d6b,{cab:-0.12});}
    clpBlando(M,0.2,0.455,0.02,1.5,0.58,0.09,0.03,CLP_MANTA[R()*5|0],0.05,R);M.caja("PZ_LON",0.5,0.1,0.29,0.8,0.38,0.02,CLP_MANTA[R()*5|0]);clpBlando(M,-0.95,0.455,0.02,0.36,0.46,0.12,0.015,CLP_SABANA,0.2,R);
    M.barra("PZ_MET",[-1.3,0,-0.3],[-1.28,1.75,-0.3],0.014,0x9a7a50,5);clpSuero(M,-1.28,1.75,-0.3,[-0.8,0.56,0]);clpZapatos(M,0.9,0.48,R,0x2a2420);M.choca(0,0,2.4,0.5,0.5);}],
  puerta:[2.3,1.4,(M,R)=>{ // una puerta arrancada sobre cajones hace de camilla
    for(const u of [-0.7,0.7]){M.caja("PZ_LON",u,0,0,0.42,0.58,0.6,0x6e5636);for(const h of [0.12,0.32])M.caja("PZ_LON",u,h,0,0.44,0.04,0.62,0x3c2e1c);}
    M.caja("PZ_LON",0,0.58,0,2.02,0.05,0.8,0x8c8576);M.barra("PZ_MET",[0.86,0.66,0.3],[0.98,0.66,0.3],0.018,0xa0a4a4,6);clpBlando(M,0.05,0.6,0,1.55,0.86,0.06,0.02,CLP_SABANA,0.04,R);M.caja("PZ_LON",0.2,0.34,0.425,0.9,0.3,0.015,CLP_SABANA);clpBlando(M,-0.75,0.62,0,0.36,0.58,0.13,0.015,CLP_SABANA,-0.1,R);
    M.barra("PZ_MET",[-1.08,0,-0.45],[-1.05,1.85,-0.45],0.016,0x9a7a50,5);clpSuero(M,-1.05,1.85,-0.45,[-0.6,0.72,0]);M.choca(0,0,2,0.64,0.8);}],
  catre:[2.2,1.2,(M)=>{ // camilla pelada: alguien se llevó hasta el colchón
    for(const v of [-0.32,0.32]){M.barra("PZ_MET",[-0.98,0.6,v],[0.98,0.6,v],0.022,0xa7adac,6);for(const u of [-0.85,0.85]){M.barra("PZ_MET",[u,0.1,v],[u,0.6,v],0.018,0x7d8484,5);M.caja("PZ_MET",u,0,v,0.12,0.12,0.04,0x1b1a19);}}
    for(let i=0;i<8;i++)if(i!==2&&i!==5)M.barra("PZ_MET",[-0.85+i*0.243,0.6,-0.32],[-0.85+i*0.243,0.6,0.32],0.01,0x7d8484,4);M.barra("PZ_MET",[-0.36,0.6,-0.32],[-0.3,0.08,0.1],0.01,0x7d8484,4);M.choca(0,0,1.95,0.6,0.66);}],
  ruedas:[1.1,1.1,(M,R)=>{ // silla de ruedas vacía, con su manta
    for(const v of [-0.3,0.3]){for(let i=0;i<12;i++){const a=i/12*6.2832,b=(i+1)/12*6.2832,p=q=>[-0.08+Math.cos(q)*0.3,0.31+Math.sin(q)*0.3,v];M.barra("PZ_MET",p(a),p(b),0.018,0x1c1b1a,4);if(i%2)M.barra("PZ_MET",[-0.08,0.31,v],p(a),0.005,0x9aa0a0,3);}
      M.barra("PZ_MET",[-0.25,0.45,v*0.84],[-0.32,0.98,v*0.84],0.014,0x9aa0a0,5);M.barra("PZ_MET",[-0.25,0.47,v*0.84],[0.28,0.47,v*0.84],0.014,0x9aa0a0,5);M.barra("PZ_MET",[0.28,0.47,v*0.84],[0.42,0.1,v*0.7],0.012,0x9aa0a0,5);M.caja("PZ_MET",0.46,0.08,v*0.6,0.16,0.02,0.14,0x26282a);M.caja("PZ_MET",0.28,0,v*0.84,0.14,0.14,0.03,0x1c1b1a);}
    M.caja("PZ_LON",0.02,0.46,0,0.44,0.035,0.48,0x23303c);M.caja("PZ_LON",-0.27,0.5,0,0.03,0.46,0.48,0x23303c,{rol:0.12});clpBlando(M,0.08,0.48,0.02,0.46,0.56,0.07,0.03,0x7a5a48,0.2,R);M.choca(0,0,0.7,0.6,0.66);}],
  suelo:[2.3,1.5,(M,R)=>clpSuelo(M,0,0,R)]
};
// ¿cabe el rectángulo a cielo abierto, parejo y fuera de las zonas protegidas?
function clpCabe(x,z,L,A,yaw,y0){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(let i=0;i<=Math.ceil(L/0.7);i++)for(let j=0;j<=Math.ceil(A/0.7);j++){const u=-L/2+L*i/Math.ceil(L/0.7),v=-A/2+A*j/Math.ceil(A/0.7),X=x+u*c+v*s,Z=z-u*s+v*c,y=comSuelo(X,Z);
    if(Math.abs(y-y0)>0.03||!comLibre(X,Z,y)||centroCivico(X,Z))return false;for(const b of qBoxes(X-0.1,X+0.1,Z-0.1,Z+0.1))if(b.y0>y+1.5&&b.x0<X&&b.x1>X&&b.z0<Z&&b.z1>Z)return false;}
  return true;
}
function colapsoConstruir(){
  for(const [,x,z,c] of ZCAMPS){
    if(c.pool[0]!=="camilla")continue;const R=aRand(Math.round(Math.abs(x*31+z*17))+5),RD=aRand(Math.round(Math.abs(x*7+z*3))+9),L=[]; // R decide dónde va (igual en el servidor); RD, solo el dibujo · L: lo ya puesto
    for(const k of ["hilera","sillas","puerta","ruedas","catre","suelo","suelo","sillas","suelo"]){
      const [l,a,f]=CLP[k];let q=null;
      for(let i=0;i<260&&!q;i++){const g=R()*6.2832,r=4.2+i/260*11,X=x+Math.cos(g)*r,Z=z+Math.sin(g)*r,w=(R()*4|0)*Math.PI/2,m=Math.hypot(l,a)/2;
        if(Math.hypot(X-x,Z-z)<m+1.6||L.some(p=>Math.hypot(p.x-X,p.z-Z)<p.m+m+0.5))continue;const y=comSuelo(X,Z);if(clpCabe(X,Z,l+0.5,a+0.5,w,y))q={x:X,z:Z,y,w,m,k};}
      if(!q)continue;L.push(q);f(clpMarco(q.x,q.y,q.z,q.w),RD);
    }
    COLAPSO.puestos.push(...L);
  }
}
