/* Metrorunners · js/mundo/cruce-control.js — el puesto de control abandonado en el medio del cruce de Pajaritos con 5 de Abril, frente al mall: parapetos de sacos en
   media luna, barreras corridas, una torre de focos vencida, un toldo caído, cajones y dos tambores que todavía arden. Es lo que se mira al llegar al cruce.
   Los sacos, las barreras y los tambores chocan (sirven de cobertura) y dejan paso por los cuatro costados. Azar propio, no gasta rng().
   Dónde va: CONFIG.mundo.cruce. Lo llama maipu-avenidas.js; también corre en el servidor. Script clásico: ámbito global compartido. */
"use strict";
// saco de arena lleno: almohada aplastada con las puntas cosidas. Cae un poco distinto cada vez
function cruSaco(x,y,z,yaw,R){
  if(SIN_DIBUJO)return void [R(),R(),R()];
  const n=12,m=6,g=yaw+(R()-0.5)*0.2,c=Math.cos(g),s=Math.sin(g),col=pzCol(dimc(0x8a7b5c,0.72+R()*0.36)),k=0.94+R()*0.1,B=bat("PZ_LON@2.1"),b0=B.n,pw=(v,e)=>Math.sign(v)*Math.abs(v)**e;
  const P=(i,j)=>{const a=i/n*6.2832,b=(j/m-0.5)*3.1416,q=pw(Math.cos(b),0.55),u=0.3*k*pw(Math.cos(a),0.6)*q,w=0.165*pw(Math.sin(a),0.6)*q*(1-0.25*(Math.abs(u)/0.3)**4);return [x+u*c+w*s,y+0.095+0.105*pw(Math.sin(b),0.7)*(1-0.35*(Math.abs(u)/0.3)**3),z-u*s+w*c];};
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const p=P(i%n,j),a=(i%n)/n*6.2832,b=(j/m-0.5)*3.1416,u=Math.cos(a)*Math.cos(b)*0.6,w=Math.sin(a)*Math.cos(b),N=[u*c+w*s,Math.sin(b)*1.2,-u*s+w*c],l=Math.hypot(...N)||1,o=0.6+0.4*j/m;pzV(B,p,N.map(q=>q/l),i/n*0.4,j/m*0.12,col.map(q=>q*o));}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const o=b0+j*(n+1)+i,q=o+n+1;B.idx.p3(o,o+1,q);B.idx.p3(q,o+1,q+1);}
  B.n+=(m+1)*(n+1);
}
// parapeto de n sacos por alto, con traba; arriba faltan algunos
function cruSacos(x,z,yaw,n,alto,R){
  for(let j=0;j<alto;j++)for(let i=0;i<n-j%2;i++){const u=(i-(n-1)/2+(j%2)*0.5)*0.56;if(j===alto-1&&R()<0.35)continue;cruSaco(x+Math.cos(yaw)*u,j*0.17,z-Math.sin(yaw)*u,yaw,R);}
  const m=Math.ceil(n*0.56/0.4),h=(alto-0.5)*0.17;for(let i=0;i<m;i++){const u=((i+0.5)/m-0.5)*n*0.56;addBox(x+Math.cos(yaw)*u,0,z-Math.sin(yaw)*u,0.42,h,0.42,"b");} // choque en trozos: va en diagonal
}
function cruceControl(){
  const C=CONFIG.mundo.cruce;if(!C)return;const [X,Z]=C.centro,R=aRand(4127),r=(a,b)=>a+(b-a)*R(),VE=0x59604c;
  // sacos: tres tramos en arco que miran al poniente y al sur, uno a medio caer
  for(const [g,n,h] of [[2.5,5,5],[3.45,6,5],[4.5,5,3]]){const x=X+Math.cos(g)*4.2,z=Z+Math.sin(g)*4.2;pzMancha(1,x,0,z,4,3,g,0x2a241a);cruSacos(x,z,Math.PI/2-g,n,h,R);}
  for(let i=0;i<11;i++){const g=r(2.3,4.9),d=r(3,5.6);cruSaco(X+Math.cos(g)*d,0,Z+Math.sin(g)*d,r(0,6.3),R);} // los que se vinieron abajo: se pisan
  // barreras corridas en zigzag
  for(const [a,b,g,q] of [[5.4,-3.6,0.5,0],[6.6,-1,1.35,0],[2.2,6.6,0.15,0],[-1.2,-6.6,-0.2,1]])avJersey(X+a,0,Z+b,g,{rol:q?0.5:0});
  // tambores con fuego: la luz del cruce
  for(const [a,b] of C.fuegos){const x=X+a,z=Z+b;pzBarra("PZ_MET",[x,0,z],[x,0.86,z],0.3,0x3b2a22,14);for(const y of [0.28,0.57])pzBarra("PZ_MET",[x,y,z],[x,y+0.035,z],0.315,0x2a1e19,14);
    if(!SIN_DIBUJO){const T=[];for(let i=0;i<14;i++){const g=(i+0.5)/14*6.2832;T.push([x+Math.cos(g)*0.29,z+Math.sin(g)*0.29]);}pzPiso("PZ_MET",T,0.8,0x120b08);}
    pzChoca(x,0,z,0.5,0.86,0.5);pzMancha(1,x,0,z,3,3,r(0,6),0x0a0908);FIRES.push({x,y:0.72,z,s:0.55});lightAt(0xff7a30,x,2.1,z,C.luz);LS[LS.length-1].fire=true;glowAt(0xff6a10,x,1.3,z,3.4,3.4,0.35);}
  if(SIN_DIBUJO)return void pzToldo(X-1.4,Z-2.6,VE,0.5,2); // el toldo choca igual en el servidor
  pzToldo(X-1.4,Z-2.6,VE,0.5,2);
  // torre de focos vencida: el mástil doblado a media altura, con el travesaño y los focos muertos colgando
  const x=X+1.6,z=Z+3.4,q=[x-0.5,2.9,z-0.25],p=[x-2.6,4.3,z-1.5],F=0x6f6a4e;for(const g of [0.5,2.6,4.7])pzBarra("PZ_MET",[x,0.9,z],[x+Math.cos(g)*1.1,0,z+Math.sin(g)*1.1],0.035,F,6);
  pzBarra("PZ_MET",[x,0.1,z],q,0.06,F,8);pzBarra("PZ_MET",q,p,0.05,F,8);pzBarra("PZ_MET",[p[0]-0.45,p[1]+0.05,p[2]+0.85],[p[0]+0.45,p[1]-0.1,p[2]-0.85],0.04,F,6);
  for(const k of [-0.8,-0.28,0.28,0.8]){const a=[p[0]-k*0.5,p[1]-0.2,p[2]+k];pzCaja("PZ_MET",a[0],a[1]-0.2,a[2],0.14,0.34,0.4,0.53,0x23272a,{rol:k>0.5?0.9:0.35});pzCaja("PZ_LON",a[0]-0.09,a[1]-0.16,a[2],0.02,0.27,0.33,0.53,0x8f979a,{rol:k>0.5?0.9:0.35});}
  cableVivo([p[0],p[1]-0.1,p[2]],[x-1.2,0.05,z+0.6],0.5,0.016);cableVivo([x,1,z],[X+4.6,0.05,Z+5.4],0.3,0.014);
  // lo que dejaron: cajones, bidones chicos, mantas y papeles
  for(const [a,b,g,h] of [[-2.2,0.6,0.3,0],[-2.05,0.7,0.5,0.34],[-1.3,1.3,-0.5,0],[0.2,-1.6,1.1,0]]){pzCaja("PZ_HOR",X+a,h,Z+b,0.85,0.33,0.42,g,dimc(VE,r(0.75,1)));pzCaja("PZ_MET",X+a,h+0.33,Z+b,0.88,0.025,0.45,g,dimc(VE,0.6));}
  for(let i=0;i<4;i++)pzCaja("PZ_LON",X+r(-2.6,1.4),0,Z+r(-1.6,2),r(0.9,1.7),r(0.04,0.09),r(0.6,0.9),r(0,6.3),[0x5d6058,0x4a4f55,0x6a5f4c][i%3]);
  for(let i=0;i<46;i++){const g=r(0,6.3),d=r(0.6,7.5),a=X+Math.cos(g)*d,b=Z+Math.sin(g)*d,t=r(0,6.3),k=r(0.08,0.15),c=Math.cos(t)*k,s=Math.sin(t)*k;pzPiso("PZ_LON",[[a-c,b-s],[a+s,b-c],[a+c,b+s],[a-s,b+c]],0.019,[0x9a968a,0x8a8672,0x6f7470][i%3]);}
  for(let i=0;i<8;i++)pzMancha(i%2?1:0,X+r(-6,6),0,Z+r(-6,6),r(2.5,5),r(2.5,5),r(0,6.3),i%2?0x1a1610:0x0c0c0d);
}
