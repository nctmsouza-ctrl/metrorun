/* Metrorunners · js/mundo/maipu-plaza-metro-ruina.js — la capa de derrumbe de la Plaza Mayor real: grietas, losas levantadas, escombros al pie
   de los muros, agua estancada y verdín donde caía la cascada, maleza en las juntas y enredaderas. No cambia la forma: se le pone encima. */
"use strict";
// montón de escombros con polvo debajo. choca: si estorba el paso
function pzEscombros(x,y,z,r,n,R,choca,col){
  pzMancha(1,x,y,z,r*3.2,r*2.8,R()*6.3,0x57534c);
  for(let i=0;i<n;i++){const q=Math.pow(R(),0.75),a=R()*6.3,d=q*r*1.25,k=(1-q*0.75)*r*(0.28+R()*0.36)+0.05,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
    pzCaja("PZ_HOR",px,y+(1-q)*r*0.34*R()-k*0.12,pz,k*(1+R()),k*(0.4+R()*0.4),k*(0.7+R()*0.5),R()*6.3,dimc(col||0x847e73,0.62+R()*0.5),{cab:(R()-0.5)*0.9,rol:(R()-0.5)*0.9});}
  for(let i=0;i<n*0.18;i++){const a=R()*6.3,o=[x+(R()-0.5)*r,y+0.1+R()*0.2,z+(R()-0.5)*r];pzBarra("PZ_MET",o,[o[0]+Math.cos(a)*(0.3+R()*0.7),o[1]+R()*0.7,o[2]+Math.sin(a)*(0.3+R()*0.7)],0.011,0x5a3826);}
  if(choca)addBox(x,y-0.05,z,r*1.15,r*0.3+0.05,r*1.15,"f");
}
// bolsa de basura llena: panza que se aplasta en el suelo, pliegues que suben al nudo y normales suaves. No gasta azar: los pliegues salen de dónde está
function pzBolsa(x,y,z,k,col,cae){
  if(SIN_DIBUJO)return;
  const n=16,F=[[0,0.72],[0.1,0.96],[0.32,1.04],[0.58,0.92],[0.8,0.62],[0.96,0.26],[1.04,0.1],[1.16,0.17],[1.24,0.12]],q=x*3.7+z*5.3,B=bat("PZ_LON@2.1"),b0=B.n,m=F.length,c=pzCol(col);
  const P=(i,j)=>{const a=i/n*6.2832,[t,w]=F[clamp(j,0,m-1)],pl=1+(0.05+0.13*t)*Math.sin(a*5+q+t*1.5)+0.06*Math.sin(a*9-q),R=k*w*pl;return[x+Math.cos(a)*R+cae*t*t,y-0.02+k*1.1*t*(1+0.05*Math.sin(a*2+q)),z+Math.sin(a)*R*(0.86+0.1*Math.sin(q))];};
  for(let j=0;j<m;j++)for(let i=0;i<=n;i++){
    const p=P(i%n,j),a=P(i+0.5,j),b=P(i-0.5,j),d=P(i,j+1),e=P(i,j-1),u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[d[0]-e[0],d[1]-e[1],d[2]-e[2]],N=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]],l=Math.hypot(...N)||1,s=0.72+0.4*F[j][0]; // más oscura contra el suelo
    pzV(B,p,N.map(g=>g/l),i/n*0.6,F[j][0]*0.3,c.map(g=>g*s));}
  for(let j=0;j+1<m;j++)for(let i=0;i<n;i++){const a=b0+j*(n+1)+i,b=a+n+1;B.idx.p3(a,b,a+1);B.idx.p3(b,b+1,a+1);}
  B.n+=m*(n+1);
}
// mancha sobre un muro inclinado o vertical: a,b arriba; c,d abajo (en el mismo orden), separada apenas
function pzChorreo(k,a,b,c,d,n,col){const s=p=>[p[0]+n[0]*0.02,p[1]+n[1]*0.02,p[2]+n[2]*0.02],q=PZ_UV(k);pzP("PZ_DEC",[s(d),s(c),s(b),s(a)],col,[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]]);}
// losa levantada: un pastelón partido en dos que se apoyan
function pzLosaRota(x,y,z,w,yaw,al,col){
  const c=Math.cos(yaw),s=Math.sin(yaw);pzPiso("G",[[x-c*w*0.6-s*w*0.45,z+s*w*0.6-c*w*0.45],[x+c*w*0.6-s*w*0.45,z-s*w*0.6-c*w*0.45],[x+c*w*0.6+s*w*0.45,z-s*w*0.6+c*w*0.45],[x-c*w*0.6+s*w*0.45,z+s*w*0.6+c*w*0.45]],y+0.009,0x2e271e);
  for(const k of [-1,1])pzCaja("PZ_AGR",x+c*k*w*0.27,y+al*0.5-0.05,z-s*k*w*0.27,w*0.56,0.09,w*0.92,yaw,0x6e695f,{rol:-k*Math.atan2(al,w*0.56),matArriba:"PZ_AGR",arriba:col});
}
function plazaRuina(){
  const Y=PZM.Y,YE=PZM.YE,R=aRand(2019),r=(a,b)=>a+(b-a)*R(),enE=(x,z,m)=>pzDentro(PZ_EXPL,x,z)&&[[m,0],[-m,0],[0,m],[0,-m]].every(([a,b])=>pzDentro(PZ_EXPL,x+a,z+b));
  /* ---- bajo el puente: lo que se vino abajo con el paño ---- */
  for(const [t,s,k,n] of [[97.3,-0.3,1.25,34],[95.2,-1.4,0.85,20],[98.3,1.2,0.8,14],[93.6,0.6,0.6,12]]){const [x,z]=pzD(t,s);pzEscombros(x,YE,z,k,n,R,k>0.7&&t<98);}
  {const [x,z]=pzD(94.4,-0.9);pzCaja("PZ_HOR",x,YE+0.1,z,2.3,0.3,1.1,-0.5,0x7e796e,{rol:0.22,cab:0.12});addBox(x,YE,z,1.9,0.42,1.3,"f");}
  /* ---- la cascada seca: verdín que chorrea, sarro y agua detenida al pie ---- */
  for(let t=9;t<PZ_V0-1;t+=r(2.2,4.4)){const w=r(2.4,4.6),t1=Math.min(PZ_V0,t+w),h0=pzRampaNO(t),h1=pzRampaNO(t1),A=pzD(t,-0.15),B=pzD(t1,-0.15),C=pzD(t1,-0.15+0.55*h1),D=pzD(t,-0.15+0.55*h0);if(h0>-0.5)continue;
    const n=[-0.6,0.48,0.62];pzChorreo(2,[A[0],0,A[1]],[B[0],0,B[1]],[C[0],h1,C[1]],[D[0],h0,D[1]],n,R()<0.6?0x3e5230:0x8e8c7e);}
  for(let t=2;t<50;t+=r(2.4,5)){const t1=Math.min(54,t+r(2.4,4.4)),h=q=>pzRampaSE(q),A=pzE(t,2.7+0.55*(0.34-h(t))),B=pzE(t1,2.7+0.55*(0.34-h(t1))),C=pzE(t1,2.7),D=pzE(t,2.7);if(h(t1)>-0.6)continue;pzChorreo(2,[B[0],0.33,B[1]],[A[0],0.33,A[1]],[D[0],h(t),D[1]],[C[0],h(t1),C[1]],[-0.5,0.48,0.72],R()<0.6?0x44582f:0x8a887a);}
  const charco=(x,z,w,d,y,g)=>{for(let i=0;i<15;i++)R(); // el azar que gastaba el borde de antes: sin él cambia lo que sigue
    aguaCharco(x,z,y,w*1.25,d*1.25,Math.cos(g),-Math.sin(g),Math.abs(Math.round(x*3+z))%4,0.013,0x2c342c);pzMancha(1,x,y,z,w*2.9,d*2.9,g,0x39402c);};
  for(const [t,s,w,d] of [[61,-2.5,3.4,0.8],[68.5,-2.4,3.6,0.75],[78,-1.6,2.6,1],[88,-3.4,2.2,1]]){const [x,z]=pzD(t,s);charco(x,z,w,d,YE,-0.775);}
  for(const [x,z,w,d,g] of [[71.6,-52,1.8,1.1,0.4],[92,-62,2.1,1.2,1],[84,-41,1.7,0.8,0],[106,-57,1.4,0.9,-0.6],[104,-76.6,1.5,0.9,0.5]])charco(x,z,w,d,YE,g);
  for(const [x,z,w,d,g] of [[66,-77.4,1.3,0.9,0.3],[64.6,-75.2,0.8,0.6,0]])charco(x,z,w,d,PZM.YM,g);
  /* ---- suelo: grietas, mugre, losas levantadas y maleza en las juntas ---- */
  for(let i=0;i<46;i++){const x=r(64,134),z=r(-99,-38);if(!enE(x,z,1.8))continue;pzMancha(i%3?0:1,x,YE,z,r(2.4,5.2),r(2.4,5.2),r(0,6.3),i%3?0x1c1a17:0x4c463c);}
  for(let i=0;i<70;i++){const x=r(24,62),z=r(-158,-22);if(pzSuelo(x,z)!==Y||!pzDentro(PZ_BORDE,x-2,z)||!pzDentro(PZ_BORDE,x,z+2)||pzSuelo(x+2.6,z)!==Y)continue;pzMancha([0,1,3][i%3],x,Y,z,r(2,4.6),r(2,4.6),r(0,6.3),[0x1b1a18,0x46423a,0x6e5a38][i%3]);}
  for(let i=0;i<80;i++){const x=r(60,164),z=r(-152,-24);if(pzSuelo(x,z)!==Y||!pzDentro(PZ_BORDE,x+2,z)||!pzDentro(PZ_BORDE,x-2,z)||pzSuelo(x+2.4,z)!==Y||pzSuelo(x-2.4,z)!==Y||pzSuelo(x,z+2.4)!==Y||Math.abs(pzDs(x,z)-2.2)<4.4)continue;pzMancha([3,0,3,1][i%4],x,Y,z,r(2.2,5),r(2.2,5),r(0,6.3),[0x7a6238,0x1d1b18,0x5f5230,0x4a443a][i%4]);}
  for(const [x,z,w,a,h] of [[76.4,-65.2,1.5,0.4,0.22],[88.6,-51,1.3,-0.6,0.18],[99.6,-57.2,1.6,-0.2,0.24],[93.4,-77,1.4,0.9,0.2],[72.6,-84.4,1.4,0.1,0.2],[80.6,-90.4,1.6,-0.5,0.25],[112,-49.4,1.3,0.6,0.18]]){pzLosaRota(x,YE,z,w,a,h,0x8d867a);pzMata(x,YE,z,0.8,0.55);}
  for(const [x,z,w,a,h] of [[47.5,-74.4,1.3,0.2,0.18],[56,-62.6,1.4,-0.3,0.2],[40.2,-56.6,1.2,0.7,0.16],[30.6,-90,1.3,0,0.2],[52,-38,1.4,0.5,0.2]]){pzLosaRota(x,Y,z,w,a,h,0x85847e);pzMata(x,Y,z,0.8,0.5);}
  const junta=(a,b,y,n,h)=>{for(let i=0;i<n;i++){const t=R(),x=lerp(a[0],b[0],t)+r(-0.12,0.12),z=lerp(a[1],b[1],t)+r(-0.12,0.12);pzMata(x,typeof y==="function"?y(x,z):y,z,r(0.35,0.9),r(0.16,h),R()<0.4?0xcab888:0xbcc8a0);}};
  junta([68.9,-41.9],[106,-54.6],YE,30,0.45);junta([69.5,-58.9],[105.4,-70],YE,30,0.45);junta([69.5,-80],[78.5,-75.7],YE,9,0.4);junta([78.5,-75.7],[90,-83.3],YE,12,0.4);
  junta([69.7,-79],[69.7,-59.4],YE,22,0.7);junta([68.3,-37.75],[134,-37.75],YE,46,0.6);junta(pzD(58,-1.75),pzD(74,-1.75),YE,26,0.8);junta([62.2,-87],[62.2,-30],Y,40,0.5);junta([69.5,-87.6],[69.5,-80.4],YE,9,0.6);
  for(const e of [PZ_ESCALAS.sur])for(let i=0;i<46;i++){const x=r(66,98),z=r(-37.2,-28.4);if(pzDentro(e.P,x,z)){const k=Math.floor((z+37.4)/0.664);pzMata(x,YE+e.dh*(k+1),-37.4+k*0.664+0.6,r(0.3,0.7),r(0.14,0.42));}}
  // maleza crecida en los prados y la jardinera
  for(let i=0;i<250;i++){const b=i%5,[P,h,x0,x1,z0,z1]=[[PZ_PO,pzPradoO,62.8,68.4,-74,-28],[PZ_PNO,pzPradoNO,42,74,-131,-97],[PZ_PS,pzPradoS,97,146,-37,-28],[PZ_PNO,pzPradoNO,42,74,-131,-97],[PZ_PE,()=>-2.2,66,69.5,-80,-58.5]][b],x=r(x0,x1),z=r(z0,z1);if(pzDentro(P,x,z))pzMata(x,h(x,z),z,r(0.6,1.5),r(0.3,0.95),b===0&&R()<0.35?0xb49ac0:R()<0.45?0xc8b27e:0xb0bc94);}
  for(let i=0;i<46;i++){const t=r(4,48),s=r(3.6,4.8),[x,z]=pzE(t,s);if(pzDs(x,z)<-0.8)pzMata(x,0.28,z,r(0.6,1.3),r(0.35,0.9));}
  /* ---- muros: pedazos saltados y enredaderas ---- */
  for(const [t,n] of [[60,9],[66,12],[71.5,8]]){const [x,z]=pzD(t,-1.9);pzEscombros(x,YE,z,0.5,n,R,false,0x6c6862);}
  for(const [x,z,k,n] of [[70.2,-84,0.6,12],[70.2,-60,0.5,9],[100.6,-85.6,0.6,12],[110,-74.8,0.7,14],[105,-63.6,0.65,12],[69,-39.2,0.5,9]])pzEscombros(x,YE,z,k,n,R,false);
  for(const [x,z,k,n] of [[45,-74.9,0.6,12],[33.4,-53.4,0.7,14],[34,-36.2,0.6,10],[33.6,-93,0.7,14],[61.6,-40.6,0.4,8]])pzEscombros(x,Y,z,k,n,R,false);
  pzEscombros(64,PZM.YM,-81,0.8,16,R,false);pzEscombros(67.6,PZM.YM,-76.6,0.5,9,R,false);
  const cuelga=(a,b,y0,y1,ref,col)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/1.6)),nx=(b[1]-a[1])/L*ref*0.07,nz=-(b[0]-a[0])/L*ref*0.07;for(let i=0;i<n;i++){if(R()<0.22)continue;const p=i/n-0.04,q=(i+1)/n+0.04,l=r(0.5,1);pzHoja(FOL_C.hiedra[0],[lerp(a[0],b[0],p)+nx*1.8,y1-(y1-y0)*l,lerp(a[1],b[1],p)+nz*1.8],[lerp(a[0],b[0],q)+nx*1.8,y1-(y1-y0)*l,lerp(a[1],b[1],q)+nz*1.8],[lerp(a[0],b[0],q)+nx,y1+0.06,lerp(a[1],b[1],q)+nz],[lerp(a[0],b[0],p)+nx,y1+0.06,lerp(a[1],b[1],p)+nz],0xb8bcb0,0xe4e6dc);}};
  cuelga([62.78,-74],[62.7,-83.3],-5.2,Y+0.1,1);cuelga(pzD(74,0),pzD(91,0),-1.2,0.7,-1);cuelga(pzD(98,PZ_W),pzD(80,PZ_W),-0.9,0.7,-1);cuelga([69.2,-80.2],[69.2,-88],-1.4,Y+0.05,-1);cuelga([111.4,-87.5],[120.3,-108.2],-1.2,Y,-1);
  // sobre dos quitasoles y la glorieta
  for(const [x,z] of [[43.9,-67.1],[57.2,-60.7],[56.9,-80.2]])for(const [a,b] of [[[-2.8,-2.8],[2.8,-2.8]],[[2.8,-2.8],[2.8,2.8]],[[-2.8,2.8],[-2.8,-2.8]]])if(R()<0.75)cuelga([x+a[0],z+a[1]],[x+b[0],z+b[1]],2.9,5,1);
  /* ---- basura y restos de la gente que acampó ---- */
  const papel=(x,y,z)=>{const g=r(0,6),k=r(0.1,0.24),c=Math.cos(g)*k,s=Math.sin(g)*k;pzPiso("PZ_LON",[[x-c,z-s],[x+s,z-c],[x+c,z+s],[x-s,z+c]],y+0.016,[0x9a968a,0x7f7a68,0x5f6c74,0x8a7250][R()*4|0]);};
  for(let i=0;i<170;i++){const x=r(64,134),z=r(-97,-38);if(enE(x,z,0.4))papel(x,YE,z);}
  for(let i=0;i<190;i++){const x=r(24,62),z=r(-158,-21);if(pzDentro(PZ_BORDE,x,z)&&pzSuelo(x,z)===Y&&pzSuelo(x+0.5,z)===Y)papel(x,Y,z);}
  const bolsa=(x,y,z)=>{const k=r(0.22,0.4),c=R()<0.7?0x1c1e20:0x3a4650;pzBolsa(x,y,z,k,c,r(-0.08,0.08));};
  for(const [x,y,z,n] of [[84.6,YE,-43.2,5],[70.2,YE,-57.6,4],[46.4,Y,-75.6,5],[31.2,Y,-71.4,5],[59.4,Y,-33.6,6],[27,Y,-112,6],[90.6,YE,-78.8,4]])for(let i=0;i<n;i++)bolsa(x+r(-0.8,0.8),y,z+r(-0.7,0.7));
  for(const [x,y,z,g] of [[91.2,YE,-72.4,0.5],[77.2,YE,-39.8,0.1],[34.2,Y,-70.2,1.3]]){pzCaja("PZ_LON",x,y,z,1.9,0.12,0.85,g,0x5c5a50);pzCaja("PZ_LON",x+0.2,y+0.11,z,1.3,0.07,0.8,g+0.12,0x44524a);} // colchones
  // barrera de vallas arrastradas cerrando la escalera sur a medias
  pzBaranda([[84.6,YE,-39.3],[88.5,YE,-40.1]],{col:0x2f5a44,alto:0.95,paso:2,malas:0.5,piso:()=>YE});pzBaranda([[57,Y,-97.6],[58.4,Y,-95.9]],{col:0x2f5a44,alto:0.95,paso:2,malas:0.4,piso:()=>Y});
}
