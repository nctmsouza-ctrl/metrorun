/* Metrorunners · js/mundo/maipu-instituto-recinto.js — el recinto del instituto de Esquina Blanca (Maipú real): rejas, pasto, acceso del norte, estacionamiento
   de tierra al sur (sin autos), las dos canchas y el control de acceso que armó el ejército. Marco de maipu-instituto.js. Script clásico. */
"use strict";
// reja de barrotes a lo largo de una línea quebrada; h = alto, cae = cuántos paños faltan (de 0 a 1)
function caReja(P,h,R,k,Y,cae){for(let s=0;s+1<P.length;s++){const [a0,b0]=P[s],[a1,b1]=P[s+1],l=Math.hypot(a1-a0,b1-b0),n=Math.max(1,Math.round(l/2.5)),u=(a1-a0)/l,v=(b1-b0)/l,at=t=>[a0+u*t,b0+v*t];
  for(let i=0;i<n;i++){const t0=l*i/n,t1=l*(i+1)/n,p=at(t0),q=at(t1);orB("fierro",p[0]-0.035,p[1]-0.035,p[0]+0.035,p[1]+0.035,Y,Y+h+0.08,k);if(i===n-1&&s===P.length-2)orB("fierro",q[0]-0.035,q[1]-0.035,q[0]+0.035,q[1]+0.035,Y,Y+h+0.08,k);if(R()<(cae||0))continue;
    for(const y of [0.15,h-0.15])lq("fierro",[p[0],Y+y,p[1]],[q[0],Y+y,q[1]],[q[0],Y+y+0.05,q[1]],[p[0],Y+y+0.05,p[1]],k);const m=Math.round((t1-t0)/0.24);for(let j=1;j<m;j++){const c=at(lerp(t0,t1,j/m)),e=0.016;lq("fierro",[c[0]-u*e,Y+0.05,c[1]-v*e],[c[0]+u*e,Y+0.05,c[1]+v*e],[c[0]+u*e,Y+h,c[1]+v*e],[c[0]-u*e,Y+h,c[1]-v*e],k);lq("fierro",[c[0]-v*e,Y+0.05,c[1]+u*e],[c[0]+v*e,Y+0.05,c[1]-u*e],[c[0]+v*e,Y+h,c[1]-u*e],[c[0]-v*e,Y+h,c[1]+u*e],k);}
    const d=Math.max(1,Math.ceil((t1-t0)/1.3)),ob=Math.min(Math.abs(u),Math.abs(v))>0.1?d:1;for(let j=0;j<ob;j++){const c=at(lerp(t0,t1,j/ob)),e=at(lerp(t0,t1,(j+1)/ob));orCol(Math.min(c[0],e[0])-0.03,Math.min(c[1],e[1])-0.03,Math.max(c[0],e[0])+0.03,Math.max(c[1],e[1])+0.03,Y,Y+h);}}}}
const caPasto=(L,y,c)=>L.forEach((P,i)=>pzPiso("G",P.map(p=>inW(p[0],p[1])),y,c[i%c.length]));
function inRecinto(){const R=aRand(6101),Y=IN.Y,C=INC,K=C3(0x2c3032),rec=(a0,b0,a1,b1,n)=>Array.from({length:n},(_,i)=>[[lerp(a0,a1,i/n),b0],[lerp(a0,a1,(i+1)/n),b0],[lerp(a0,a1,(i+1)/n),b1],[lerp(a0,a1,i/n),b1]]);
  // pasto seco entre la reja y los bloques, y la vereda del acceso
  const V=[0x6c6c40,0x5f6a3c,0x726a44];caPasto(rec(-9.2,-8.2,21,-1.35,4),Y+0.02,V);caPasto(rec(47,-8.2,127,-1.35,10),Y+0.02,V);caPasto([...Array(6)].map((_,i)=>[[-9.2,-1.3+i*2.9],[-1.65,-1.3+i*2.9],[-1.65,1.6+i*2.9],[-9.2,1.6+i*2.9]]),Y+0.02,V);caPasto([...Array(6)].map((_,i)=>[[-9.2,37.2+i*2.9],[-1.65,37.2+i*2.9],[-1.65,40.1+i*2.9],[-9.2,40.1+i*2.9]]),Y+0.02,V);
  for(let i=0;i<11;i++)for(let j=0;j<2;j++)orPlano("conc",21.2+i*2.33,-8.2+j*2.5,23.5+i*2.33,-5.73+j*2.5,Y+0.025,true,cmul((i+j)%4?C.horm:C3(0x8a6c52),0.85+R()*0.15));
  // reja negra de la calle; el acceso del norte quedó abierto
  caReja([[-9.5,62],[-9.5,-8.5],[24,-8.5]],2.3,R,K,Y,0.06);caReja([[42,-8.5],[128,-8.5],[128,131]],2.3,R,K,Y,0.05);caReja([[-9,71],[-5,90],[0,110],[6,131]],2.3,R,K,Y,0.08);caReja([[6,131],[128,131]],2.3,R,K,Y,0.05);
  // hojas del acceso, una en el suelo
  orEn(24,-8.4,1.2,0,()=>caReja([[0,0],[4.4,0]],2.2,R,K,Y,0));orEn(35,-5.4,0.35,0,()=>{for(let i=0;i<=18;i++)orB("stuc",i*0.24,0,i*0.24+0.03,2.2,Y+0.05,Y+0.08,K);for(const b of [0.2,2])orB("stuc",0,b,4.35,b+0.05,Y+0.03,Y+0.05,K);});
  // astas, un letrero de piedra sin letras y faroles
  for(const [a,h] of [[14,10],[16,10.5],[18,10]]){acylL("stuc",a,Y,-5.5,0.06,h,8,BC.blanco,true);orCol(a-0.06,-5.56,a+0.06,-5.44,Y,Y+h);}lq("fab",[16.05,9.9,-5.5],[17.3,9.5,-5.2],[17.1,8.7,-5.3],[16.05,8.6,-5.5],C3(0x8a2f2c));
  orBC("conc",6,-6.4,9.6,-6,Y,Y+1.3,C.horm);orCara("lac","n",-6.404,6.2,9.4,Y+0.3,Y+1.1,C3(0x2a3a4c));
  for(const [a,b] of [[22,-7],[44,-7],[70,-7],[96,-7],[-8,30],[-8,52],[120,28],[120,60],[40,66],[6,76]]){acylL("stuc",a,Y,b,0.06,5.2,8,C3(0x4a4e50),false);orB("stuc",a-0.35,b-0.12,a+0.35,b+0.12,Y+5.2,Y+5.32,C3(0x4a4e50));orCol(a-0.07,b-0.07,a+0.07,b+0.07,Y,Y+5);}
  // control de acceso: carpa, sacos y barrera
  orEn(27,-7.2,0.05,0,()=>{const k=C3(0x55603f),H=Y+2.3;for(const a of [0,3.2])for(const b of [0,3.2]){aseg("met",[a,Y,b],[a,H,b],0.05,BC.grisO);orCol(a-0.04,b-0.04,a+0.04,b+0.04,Y,H);}for(const [p,q] of [[[0,0],[3.2,0]],[[3.2,0],[3.2,3.2]],[[3.2,3.2],[0,3.2]],[[0,3.2],[0,0]]])lq("fab",[p[0],H,p[1]],[q[0],H,q[1]],[1.6,H+0.9,1.6],[1.6,H+0.9,1.6],k);rbEscritorio(0.9,1.4,0,Y,R,0x6a6a58);});
  for(let i=0;i<9;i++)for(let j=0;j<(i<5?3:2);j++)RB("fab",32.2+i*0.62+(j%2)*0.2,Y+j*0.2,-7.9,32.8+i*0.62+(j%2)*0.2,Y+j*0.2+0.21,-7.5,0.08,cmul(C3(0x9a8c68),0.85+R()*0.25));orCol(32.2,-7.9,37.9,-7.5,Y,Y+0.55);
  // árboles de la reja
  let s=6110;const ar=(a,b,h,t)=>{const p=inW(a,b);pzArbol(p[0],p[1],h,t,Y+0.004,s++);};const lv=PZ_LEVE;PZ_LEVE=true;for(const [a,b,h,t] of [[-6,4,5.5,0],[-6,12,5,1],[-6,40,5.5,0],[-6,48,5,0],[4,-5,6,0],[52,-5,5.5,0],[62,-5,6,1],[74,-5,5.5,0],[86,-5,6,0],[100,-5,5.5,1],[112,-5,6,0],[123,10,6,0],[123,40,6,1]])ar(a,b,h,t);PZ_LEVE=lv;
  for(let i=0;i<30;i++){const a=i<18?50+R()*70:-9+R()*6,b=i<18?-3-R()*1.2:R()<0.5?R()*14:39+R()*18,p=inW(a,b);pzMata(p[0],Y,p[1],1+R()*0.7,0.6+R()*0.6,R()<0.4?0x8a8252:0x64743e);}}
/* ---- al sur: estacionamiento de tierra con su caseta, terraza de mesas y canchas ---- */
function inSur(){const R=aRand(6102),Y=IN.Y,C=INC;
  for(let i=0;i<9;i++)for(let j=0;j<9;j++){const a=8+i*6,b=70+j*6.6,o=[0x6f6250,0x786a56,0x66594a];if(a<b*0.3-26)continue;pzPiso("G",[[a,b],[a+6,b],[a+6,b+6.6],[a,b+6.6]].map(p=>inW(p[0],p[1])),Y+0.018,o[(i*5+j*3)%3]);}
  for(let j=0;j<4;j++)for(let i=0;i<16;i++){if(R()<0.35)continue;const a=13+i*3,b=74+j*14;orPlano("pint",a,b,a+0.1,b+4.6,Y+0.035,true,cmul(BC.blanco,0.6+R()*0.2));}
  for(let j=0;j<3;j++)for(let i=0;i<9;i++)if(R()>0.2)orBC("conc",14+i*5.2,81+j*14,15.8+i*5.2,81.18+j*14,Y,Y+0.16,C.hormO);
  // caseta y barrera de la entrada
  orEn(-4.6,62.6,0,0,()=>{orBC("stuc",0,0,2.2,2,Y,Y+1,BC.blanco);for(const [a,b] of [[0,0],[2.06,0],[0,1.86],[2.06,1.86]])orBC("stuc",a,b,a+0.14,b+0.14,Y+1,Y+2.4,BC.blanco);orBC("stuc",-0.2,-0.2,2.4,2.2,Y+2.4,Y+2.55,C3(0x34506e));orCara("glass","n",0.07,0.14,2.06,Y+1,Y+2.4,BC.vidrio);orCara("glass","w",0.07,0.14,1.86,Y+1,Y+2.4,BC.vidrio);});
  aseg("pint",[-5,Y+1,66],[-2.2,Y+0.15,70.6],0.1,C3(0xa83a2c));orBC("met",-5.2,65.8,-4.9,66.1,Y,Y+1.05,C3(0xb08a2c));
  // terraza de mesas con quitasoles, al sur del bloque suroriente
  for(let i=0;i<11;i++){const a=70+i*4.3,b=59.5+(i%2)*2.4,c=R()<0.35;orEn(a,b,R()*3,0,()=>{orB("wood",-0.7,-0.4,0.7,0.4,Y+0.72,Y+0.78,cmul(BC.madera,0.9));for(const v of [-0.85,0.6])orB("wood",-0.7,v,0.7,v+0.25,Y+0.42,Y+0.47,BC.madera);for(const u of [-0.5,0.45])orB("met",u,-0.8,u+0.05,0.8,Y,Y+0.42,BC.grisO);orB("met",-0.04,-0.04,0.04,0.04,Y,Y+(c?1.1:2.2),BC.grisO);orCol(-0.7,-0.85,0.7,0.85,Y,Y+0.75);
      if(!c)for(let j=0;j<6;j++){const t=j*1.0472,u=t+1.0472;if(R()<0.2)continue;lq("fab",[Math.cos(t)*1.3,Y+2,Math.sin(t)*1.3],[Math.cos(u)*1.3,Y+2,Math.sin(u)*1.3],[0,Y+2.5,0],[0,Y+2.5,0],cmul(C3(0xb0aa98),0.8+R()*0.2));}});}
  // las dos canchas: malla alrededor, arcos y líneas gastadas (marco propio: van casi derechas)
  orEn(67.4,77.2,-0.03,0,()=>{for(const q of [0,28]){const L=(a0,b0,a1,b1)=>{const n=Math.max(1,Math.round(Math.hypot(a1-a0,b1-b0)/3));for(let i=0;i<n;i++)if(R()>0.2){const a=q+lerp(a0,a1,i/n),b=lerp(b0,b1,i/n),c=q+lerp(a0,a1,(i+1)/n),d=lerp(b0,b1,(i+1)/n);orPlano("pint",Math.min(a,c)-0.04,Math.min(b,d)-0.04,Math.max(a,c)+0.04,Math.max(b,d)+0.04,Y+0.06,true,cmul(BC.blanco,0.75));}};
      L(1,1,26,1);L(1,46,26,46);L(1,1,1,46);L(26,1,26,46);L(1,23.5,26,23.5);for(const [b,e] of [[1,1],[46,-1]]){L(7,b,7,b+e*7);L(20,b,20,b+e*7);L(7,b+e*7,20,b+e*7);
        for(const a of [11,16]){aseg("stuc",[q+a,Y,b],[q+a,Y+2.1,b],0.09,BC.blanco);orCol(q+a-0.05,b-0.05,q+a+0.05,b+0.05,Y,Y+2.1);}aseg("stuc",[q+11,Y+2.1,b],[q+16,Y+2.1,b],0.09,BC.blanco);}}
    const M=C3(0x4c6a58);estReja(-0.2,-0.2,55.5,-0.2,4,R,M,Y);estReja(-0.2,47.3,55.5,47.3,4,R,M,Y);estReja(-0.2,3,-0.2,47.3,4,R,M,Y);estReja(27.5,4,27.5,47.3,3,R,M,Y);estReja(55.5,-0.2,55.5,47.3,4,R,M,Y);});}
