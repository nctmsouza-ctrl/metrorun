/* Metrorunners · js/mundo/maipu-templo-torre.js — la torre del Templo Votivo: pilares y contrafuertes escalonados, los dos torreones
   con su escala de caracol, el gran vitral, el coro, el mirador a 56 m, el campanario con el carillón, el cupulín y la cruz.
   Subida: por el torreón sur hasta el coro (más arriba se cayó), y por el torreón norte del coro al mirador. Script clásico. */
"use strict";
const TVT={c:[84.4,11.5],ri:2.25,r0:3.4,r1:2.7,coro:11,esc:[72.7,4.3]}; // torreón: centro, radio interior y exterior (abajo y arriba); piso del coro; caracol al campanario
function tvTorreBase(){
  tvPieza("torre",()=>{
    tvAmbos(()=>{
      tvPrisma("SIL",[[67.2,10.2],[69.5,10.2],[69.5,14.8],[67.2,14.3]],0,55.9,TVC.SIL);
      tvMuro("SIL",[[69.5,14.5],[79.2,15.5]],0,56.2,TVC.SIL,[{s:[0.3,8.7],h:[0,39],arco:4.6}],{e:0.9,mi:"LIS",ci:TVC.CRE});
      // contrafuerte: cada escalón se recoge 80 cm
      const W=[[0,34.1,18.6,18.2],[34.1,39.2,17.5,17.3],[39.2,44.2,16.8,16.6],[44.2,49.2,16.1,15.9],[49.2,54.2,15.4,15.2]];
      const pol=w=>[[78.3,13.2],[78.3,w-0.9],[81.7,w],[82.7,Math.min(w-0.2,14.6)],[82,13.2]];
      for(const [a,b,w,x] of W)tvPrisma("SIL",pol(w),a,b,TVC.SIL,{arr:pol(x)});
    });
    tvAmbos(s=>tvTorreon(s));
    tvFrente();
    // losa del mirador y pretil de la terraza alta
    tvPrisma("SIL",[[67.2,-14.4],[82.2,-15.4],[82.2,15.4],[67.2,14.4]],55.9,TVH.MIR,TVC.SI2,{mt:"PIS",ct:TVC.PI2,base:true,mb:"ART",cb:TVC.CRE,tag:"f",paso:2});
    tvPrisma("SIL",[[82.2,-8.8],[86,-8.8],[86,8.8],[82.2,8.8]],55.9,TVH.MIR,TVC.SI2,{mt:"PIS",ct:TVC.PI2,tag:"f",paso:2});
    tvAmbos(()=>{tvMuro("SIL",[[67.4,9.4],[67.4,14.2],[81.9,15.1]],TVH.MIR,TVH.MIR+1.25,TVC.SIL,[{s:[12.5,13.6],h:[TVH.MIR+0.5,TVH.MIR+1.25]}],{e:0.35});});
  });
}
/* ---- torreones: media caña hacia el oriente, ocho ventanitas y remate de almenas con cupulita ---- */
function tvTorreon(s){
  const [cu,cv]=TVT.c,M=TVH.MIR,tc=[cu,11.5],r=h=>TVT.r0+(TVT.r1-TVT.r0)*Math.min(1,h/56.2);
  const D=h=>{const q=r(h);return [[82,cv-q],[cu,cv-q],...tvArco(q,-Math.PI/2+0.16,Math.PI/2-0.16,16,tc),[cu,cv+q],[82,cv+q]];};
  tvSup("SIL",D(0).length-1,6,(a,t)=>{const h=56.2*t,P=D(h),i=Math.round(a*(P.length-1));return [...P[i],h];},TVC.SIL,{con:[82,cv,28],uv:[15,56.2]});
  // paredes: anillo interior abierto hacia el poniente, donde va la puerta
  const a0=Math.PI+0.44,P=tvArco(TVT.ri+0.1,a0,a0+6.2832-0.88,18,tc).reverse();
  tvMuro("SIL",P,0,M-0.02,TVC.SIL,[],{e:0.2,mi:"LIS",ci:TVC.CR2,nc:true,nr:true});
  tvChoqueF(82,cu+3.4,cv-3.4,cv+3.4,0,M,0.2,(u,v)=>{const d=Math.hypot(u-cu,v-cv);return d>TVT.ri-0.02&&(u<cu?Math.abs(v-cv)<3.2&&Math.abs(v-cv)>0.9:d<3.2);});
  const pu=[{s:[2.85,3.95],h:[0,2.3]},{s:[2.85,3.95],h:[TVT.coro,TVT.coro+2.3]}];if(s>0)pu.push({s:[2.85,3.95],h:[M,M+2.2]});
  tvMuro("SIL",[[82.1,cv+3.4],[82.1,cv-3.4]],0,M+2.6,TVC.SIL,pu,{e:0.5,mi:"LIS",ci:TVC.CR2});
  // ventanitas verticales (frente publicado: cada 5,05 m)
  for(const h of [13.8,20.3,25.3,30.5,35.6,40.7,45.9,50.9]){const q=r(h)+0.02,a=-0.1;tvCaja("SIL",cu+q*Math.cos(a),cv+q*Math.sin(a),h-0.15,1.05,0.14,2,Math.PI/2+a,TVC.SI2,{nc:true,nr:true});tvCaja("OSC",cu+q*Math.cos(a)+0.05,cv+q*Math.sin(a),h,0.66,0.12,1.7,Math.PI/2+a,TVC.OSC,{nc:true,nr:true});
    tvCara("OSC",tvArco(TVT.ri-0.02,-0.15,0.15,1,tc).flatMap((p,i)=>i?[[...p,h],[...p,h+1.7]]:[[...p,h+1.7],[...p,h]]),0x5a6a78,{ref:[cu,cv,h+1]});}
  // remate: anillo de almenas y casquete
  for(let i=0;i<14;i++){const a=i/14*6.283;if(Math.cos(a)<-0.86)continue;tvCaja("SIL",cu+2.5*Math.cos(a),cv+2.5*Math.sin(a),M,0.5,0.42,2.5,a+Math.PI/2,TVC.SIL,{nr:true});}
  tvCil("SIL",cu,cv,2.75,M+2.5,M+2.8,TVC.SI2,{nc:true,nr:true,base:true,n:24});
  tvSup("COB",20,4,(a,t)=>{const x=a*6.2832,q=2.7*Math.cos(t*1.5);return [cu+q*Math.cos(x),cv+q*Math.sin(x),M+2.8+1.05*Math.sin(t*1.5708)];},TVC.COB,{n:[0,1,0],uv:[17,3]});
  tvMuro("SIL",tvArco(2.6,-2.6,2.6,16,tc).reverse(),M,M+1,TVC.SIL,[],{e:0.3,nr:true});
  // caracol: sur entero hasta el coro; norte, del coro al mirador, con peldaños quebrados
  // sale del descanso (puerta al poniente) y llega a él: el giro por peldaño se ajusta al alto de cada tramo
  const ab=Math.PI+0.5,da=(h,k)=>(6.28319*k-0.95)/Math.round(h/0.18),C=TVT.coro,d1=da(C,3),d2=da(M-C,12);
  tvCil("SIL",cu,cv,0.32,0,s>0?M+2.5:C+3.4,TVC.CR2,{n:8,tapa:true,nr:true});
  const R=aRand(s>0?51:52),cara=(h0,h1,d,falta)=>tvCaracol("LIS",cu,cv,0.3,2.2,h0,h1,ab,TVC.CR2,{da:d,falta});
  if(s<0){cara(0,C,d1);cara(C,C+2.7,d1,i=>i>9);}
  else{cara(0,C-2.4,d1,i=>i<26||i%9===4);cara(C,M,d2,i=>i===71||i===150||i===203);}
  // descansos frente a las puertas
  for(const h of s>0?[TVT.coro,M]:[0.02,TVT.coro])if(h>1)tvPrisma("LIS",[[82.2,cv-0.85],[83.15,cv-0.85],[83.15,cv+0.85],[82.2,cv+0.85]],h-0.2,h,TVC.CR2,{base:true,tag:"f",nr:true});
  if(s<0)tvEscombro(cu-0.2,cv,TVT.coro+0.02,1.1,0.5,R,9);else tvEscombro(cu-1.6,cv,0,1.6,1.5,R,16,true);
}
/* ---- frente: portal, marquesina, coro, vitral y embocadura ---- */
function tvFrente(){
  const M=TVH.MIR;
  // portal: cuatro marcos que se abren hacia afuera y dos pilares
  [[83.3,6.1,8.7,0.8],[84.6,6.9,9.4,0.9],[85.8,7.5,10,0.9],[87,8.2,10.5,0.9]].forEach(([u,w,h,e],i)=>tvMuro("SIL",[[u,8.7],[u,-8.7]],0,i?12.4:11,TVC.SIL,[{s:[8.7-w,8.7+w],h:[0,h]}],{e:i?1.2:e,mi:"LIS",ci:TVC.CRE}));
  tvAmbos(s=>{tvPrisma("SIL",tvRec(82.95,84.1,2.25,3.15),0,8.75,TVC.SIL);
    tvPrisma("SIL",tvRec(87,88.5,8.6,12.6),0,12.3,TVC.SIL,{nr:true});
    for(const v of [1.55,4.7,7.7])tvPrisma("SIL",tvRec(87.6,91,v-0.18,v+0.18),10.9,12.3,TVC.SI2,{nc:true,nr:true,base:true});
    // mástiles inclinados
    tvCaja("SIL",89.3,10.7,10.7,1.2,1,2.1,0,TVC.SI2,{nr:true});tvBarra("MET",[89.4,10.7,11],s>0?[91.2,10.9,27]:[90.4,10.8,19.5],0.09,TVC.MET,8,0.04);
    if(s<0)tvBarra("MET",[90.4,10.8,19.5],[92.6,12.4,17.2],0.07,TVC.MET,8,0.04);
    for(let i=0;i<2;i++)tvCaja("LIS",88.54,9.9+i*1.5,1.6,0.9,0.06,0.7,Math.PI/2,TVC.BLA,{nc:true,nr:true});});
  tvPrisma("SIL",tvRec(86.4,91.2,-9.2,9.2),12.3,13,TVC.SIL,{mt:"COB",ct:TVC.COB,base:true,nr:true});
  // antepecho del coro: caja con cinco ventanitas y tejadillo de cinco peldaños
  const F=[];for(const v of [-6.2,-3.1,0,3.1,6.2])F.push({s:[10.6-v-0.28,10.6-v+0.28],h:[14.2,15.9]});
  tvMuro("SIL",[[89.6,10.6],[89.6,-10.6]],13,16.9,TVC.SIL,F,{e:0.5,mi:"LIS",ci:TVC.CRE,nr:true});
  for(const v of [-6.2,-3.1,0,3.1,6.2])tvVidrio(89.6,v,14.2,15.9,0.56,Math.PI/2,{n:1});
  tvAmbos(()=>{tvMuro("SIL",[[87,10.4],[89.8,10.4]],13,16.9,TVC.SIL,[],{e:0.5,nc:true,nr:true});});
  [[89.95,10.7,16.9],[88.8,9.6,17.6],[87.6,8.9,18.3],[86.4,8.3,19],[85.2,7.6,19.6]].forEach(([u,w,h],i)=>tvPrisma("SIL",w>8.4&&u>87.9?[[83.6,-8.3],[87.9,-8.3],[87.9,-w],[u,-w],[u,w],[87.9,w],[87.9,8.3],[83.6,8.3]]:tvRec(83.6,u,-Math.min(w,8.3),Math.min(w,8.3)),h-(i?0.72:0.1),h,TVC.SIL,{base:true,nr:true,paso:2,mb:"LIS",cb:TVC.CRE}));
  // muro del vitral, retirado, y el de la embocadura, al ras de los torreones
  tvMuro("SIL",[[83.4,8.8],[83.4,-8.8]],19.6,M-0.7,TVC.SIL,[{s:[8.8-6.2,8.8+6.2],h:[19.7,50.5],arco:6.2}],{e:0.7,mi:"LIS",ci:TVC.CRE,nc:true});
  tvMuro("SIL",[[85.7,9],[85.7,-9]],40,M,TVC.SIL,[{s:[1,17],h:[39,52.5],arco:8}],{e:0.6,nc:true});
  tvAmbos(()=>tvMuro("SIL",[[83.4,8.35],[86,8.35]],17.6,M,TVC.SIL,[],{e:0.7,nc:true,nr:true}));
  const ar=(w,c,sp)=>t=>{const a=Math.PI*t;return [w*Math.cos(a),sp+(c-sp)*Math.sin(a)];},g0=ar(6.25,50.5,44.3),g1=ar(8,52.5,44.5);
  tvSup("SIL",20,3,(t,q)=>{const a=g0(t),b=g1(t),k=1-Math.cos(q*1.5708);return [83.7+2*Math.sin(q*1.5708),a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];},TVC.SIL,{ref:[85,0,40],uv:[26,3]});
  tvVitral();
}
// el gran vitral: siete paños entre seis parteluces, celosía de cemento y huecos del terremoto
function tvVitral(){
  if(SIN_DIBUJO)return;const R=aRand(2010),u=83.3,top=v=>44.3+6.2*Math.sqrt(Math.max(0,1-(v/6.2)**2)),n=7,w=12.4/n;
  for(let i=0;i<n;i++){const a=-6.2+i*w,b=a+w;
    for(let j=0;j<20;j++){const h0=19.7+j*1.55,h1=h0+1.5,A=[a+0.1,b-0.1],c=[Math.min(h1,top(A[0])),Math.min(h1,top(A[1]))];if(c[0]<=h0+0.05&&c[1]<=h0+0.05)continue;
      const hueco=Math.hypot((i-4.6)*1.5,j-7)<2.6||Math.hypot((i-1.2)*1.6,j-13)<1.7||R()<0.06;if(hueco){if(R()<0.5)tvBarra("MET",[u,a+0.1+R(),h0],[u+(R()-0.5)*0.5,a+0.3+R(),h0+0.5+R()*0.6],0.025,TVC.MET,4);continue;}
      const q=0,k=(q+0.03)/4,uu=R()*0.06,vv=R()*0.8,P=[[u,A[0],h0],[u,A[1],h0],[u,A[1],Math.max(h0,c[1])],[u,A[0],Math.max(h0,c[0])]],oro=i===3&&j>4&&j<14;
      tvCara("VIT",P,oro?0xfff0c8:0xe4e4f0,{n:[1,0,0],uv:oro?[[0.27,vv],[0.46,vv],[0.46,vv+0.18],[0.27,vv+0.18]]:[[k+uu,vv],[k+uu+0.17,vv],[k+uu+0.17,vv+0.18*(c[1]-h0)/1.5],[k+uu,vv+0.18*(c[0]-h0)/1.5]]});}
    for(let h=24.5+(i%2)*1.7;h<44;h+=3.45)tvCaja("SIL",u,(a+b)/2,h,w,0.3,0.16,Math.PI/2,TVC.SI2,{nc:true,nr:true});
    if(i)tvPrisma("SIL",tvRec(u-0.45,u+0.45,a-0.13,a+0.13),19.7,Math.max(45,top(a)),TVC.SI2,{nc:true,nr:true});}
}
/* ---- coro alto: losa en gradas sobre el vestíbulo ---- */
function tvCoro(){
  const C=TVT.coro;
  tvPieza("torre",()=>{
    tvPrisma("LIS",[[77.7,-13],[82.2,-13],[82.2,13],[77.7,13]],C-0.55,C,TVC.CRE,{mt:"MAD",ct:TVC.MA2,base:true,tag:"f",paso:1});
    for(let i=0;i<8;i++)tvPrisma("LIS",tvRec(82.2+i*0.9-(i?0:0.1),83.1+i*0.9,-8.1,8.1),C-0.3+i*0.2,C+0.2+i*0.3,TVC.CRE,{mt:"MAD",ct:TVC.MA2,base:true,tag:"f",paso:1,nr:true});
    tvMuro("LIS",[[77.8,-13],[77.8,13]],C,C+1.05,TVC.CRE,[{s:[8.2,10.4],h:[C+0.05,C+1.05]}],{e:0.22});
  });
  // órgano: caja de madera y tres cuerpos de tubos; algunos doblados por el terremoto
  if(!SIN_DIBUJO)tvZona("int",()=>{const R=aRand(77),caja=TVC.MAD;for(const [v,w,H] of [[-3.35,2.2,3.6],[0,4.1,4.3],[3.35,2.2,3.6]]){for(const k of [-1,1])tvCaja("MAD",88.45,v+k*(w/2+0.06),C+2.3,0.12,0.8,H,Math.PI/2,caja,{nr:true,nc:true});tvCaja("MAD",88.45,v,C+2.3+H,w+0.34,0.9,0.16,Math.PI/2,caja,{nc:true,nr:true,base:true});tvCaja("MAD",88.75,v,C+2.3,w,0.08,H,Math.PI/2,0x3e2a1c,{nc:true,nr:true});
      const n=Math.round(w/0.2);for(let i=0;i<n;i++){const x=v-w/2+0.1+i*(w-0.2)/(n-1),q=Math.abs(i/(n-1)-0.5)*2,h=H*(0.55+0.32*q),k=R()<0.12?0.3:0;tvAire(()=>{tvBarra("MET",[88.35,x,C+2.82],[88.35,x,C+3.15],0.02,0x9a9a94,7,0.085);tvBarra("MET",[88.35,x,C+3.15],[88.35-k,x+k*0.3,C+2.6+h],0.085,0x9a9a94,7);});}}
    for(let k=0;k<2;k++)tvCaja("LIS",86.55-k*0.12,0,C+2.95+k*0.1-0.14,1.2,0.2,0.05,Math.PI/2,0xd8d0bc,{nc:true,nr:true,base:true});});
  tvZona("int",()=>tvPieza("órgano",()=>tvCaja("MAD",88.4,0,C+2.31,9.2,0.9,0.5,Math.PI/2,TVC.MAD,{})));
  tvZona("int",()=>tvCaja("MAD",86.9,0,C+2.32,1.7,0.7,0.95,Math.PI/2,0x5a3a22,{nr:true})); // consola: choca también en el servidor
}
/* ---- mirador: sala de ventanales a 56 m ---- */
function tvMirador(){
  const M=TVH.MIR,T=63.6;
  tvPieza("torre",()=>{
    tvAmbos(s=>{
      tvMuro("SIL",[[69.4,9.1],[83.6,9.1]],M,T,TVC.SIL,[{s:[9.2,10.4],h:[M,M+2.3]},...[1,3.2,5.4].map(a=>({s:[a,a+0.9],h:[M+1,M+4.8]}))],{e:0.35,mi:"LIS",ci:TVC.BLA});
      for(const a of [1,3.2,5.4])tvVidrio(69.4+a+0.45,9.1,M+1,M+4.8,0.9,0,{n:3,roto:0.4});
    });
    const V=[];for(let i=0;i<7;i++)V.push({s:[9.1-7+i*2+0.35,9.1-7+(i+1)*2-0.35],h:[M+0.55,M+5.3]});
    tvMuro("SIL",[[83.5,9.1],[83.5,-9.1]],M,M+5.6,TVC.SIL,V,{e:0.35,mi:"LIS",ci:TVC.BLA});
    tvMuro("SIL",[[69.4,-9.1],[69.4,9.1]],M,T,TVC.SIL,[-1.8,-0.6,0.6].map(v=>({s:[9.1+v+0.12,9.1+v+1.08],h:[M+0.8,M+4.5]})),{e:0.35,mi:"LIS",ci:TVC.BLA});
    for(const v of [-1.2,0,1.2])tvVidrio(69.4,v,M+0.8,M+4.5,0.96,Math.PI/2,{n:4,roto:0.3});
    // techo: faldón inclinado del frente y losa en torno al campanario
    tvSup("SIL",1,1,(a,t)=>[83.9-t*3.2,(a*2-1)*9.3,M+5.6+t*(T-M-5.6)],TVC.COB,{n:[0.6,0.8,0],uv:[18,3.4]});
    tvSup("LIS",1,1,(a,t)=>[83.5-t*3,(a*2-1)*9,M+5.4+t*(T-M-5.7)],TVC.BLA,{n:[-0.6,-0.8,0],uv:[18,3.4]});
    tvAmbos(()=>{for(const [x,y] of [[83.7,M+5.6],[80.7,T]])void x;tvCara("SIL",[[83.7,9.27,M+5.5],[80.7,9.27,M+5.5],[80.7,9.27,T]],TVC.SIL,{n:[0,0,-TVS]});
      tvPrisma("SIL",tvRec(69.2,80.9,6.5,9.3),T-0.3,T,TVC.SI2,{base:true,mb:"LIS",cb:TVC.BLA,paso:2});});
    tvPrisma("SIL",tvRec(69.2,70.2,-6.5,6.5),T-0.3,T,TVC.SI2,{base:true,mb:"LIS",cb:TVC.BLA,paso:2});
    // cielo en gradas invertidas hasta el tragaluz
    const B=66.5,E=TVT.esc,hueco=(u,v)=>Math.abs(u-E[0])<1.6&&Math.abs(v-E[1])<1.6;
    for(const [a,b,c,d] of [[70.2,80.7,-6.4,E[1]-1.6],[70.2,80.7,E[1]+1.6,6.4],[70.2,E[0]-1.6,E[1]-1.6,E[1]+1.6],[E[0]+1.6,80.7,E[1]-1.6,E[1]+1.6]]){const luz=c<-1.5&&d>1.4;
      const piso=(p,q,r,t)=>tvPrisma("SIL",tvRec(p,q,r,t),B-0.35,B,TVC.SI2,{mt:"PIS",ct:TVC.PI2,base:true,mb:"LIS",cb:TVC.BLA,tag:"f",paso:2,nr:true});
      if(!luz){if(d-c>0.1&&b-a>0.1)piso(a,b,c,d);continue;}piso(a,b,c,-1.5);piso(a,b,1.5,d);piso(a,74.8,-1.5,1.5);piso(77.8,b,-1.5,1.5);}
    tvPrisma("VID",tvRec(74.8,77.8,-1.5,1.5),B-0.2,B-0.05,0x9ab0b8,{base:true,tag:"f",paso:3,nr:true});
    tvMuro("MET",[[74.7,-1.6],[77.9,-1.6],[77.9,1.6],[74.7,1.6]],B,B+0.4,0x5a3c2a,[],{e:0.12,cerrado:true,nr:true});
    tvMuro("LIS",[[70.25,-6.45],[80.65,-6.45],[80.65,6.45],[70.25,6.45]],T-0.3,B-0.3,TVC.BLA,[],{e:0.3,cerrado:true,nc:true,nr:true});
    tvCaracol("MET",E[0],E[1],0.12,1.4,M,B,0.6,0x4a4642,{sube:0.19,da:0.42});tvCil("MET",E[0],E[1],0.12,M,B+1.1,0x4a4642,{n:8,nr:true});tvPrisma("MET",tvRec(E[0]-1.6,E[0]+0.2,E[1]-1.6,E[1]-0.75),B-0.12,B,0x4a4642,{base:true,tag:"f",nr:true});
    tvAmbos(s=>{if(s>0)tvMuro("MET",[[E[0]-1.65,E[1]-1.65],[E[0]-1.65,E[1]+1.65],[E[0]+1.65,E[1]+1.65]],B,B+1,0x4a4642,[],{e:0.06,nr:true});});
  });
  // rosa de los vientos, barandas y friso
  tvZona("torre",()=>{
    const c=[78.4,-1],Q=aRand(8);if(!SIN_DIBUJO){tvTapa("VID",tvArco(2.1,0,6.11,18,c),M+0.03,0x7aa0b0);tvSup("MET",24,1,(a,t)=>{const x=a*6.2832,q=2.1+t*0.12;return [c[0]+q*Math.cos(x),c[1]+q*Math.sin(x),M+0.04];},0xa88c50,{n:[0,1,0]});
      for(let i=0;i<16;i++){const a=i*Math.PI/8,L=i%4===0?1.95:i%2===0?1.3:0.8,w=0.16;for(const k of [-1,1])tvCara("MET",[[c[0],c[1],M+0.05],[c[0]+Math.cos(a+k*w)*L*0.32,c[1]+Math.sin(a+k*w)*L*0.32,M+0.05],[c[0]+Math.cos(a)*L,c[1]+Math.sin(a)*L,M+0.05]],k>0?0xb89a58:0x5c5040,{n:[0,1,0]});}
      for(let i=0;i<8;i++){if(i===2||i===3)continue;const a=i*Math.PI/4+0.2,b=a+Math.PI/4,p=[c[0]+2.5*Math.cos(a),c[1]+2.5*Math.sin(a)],q=[c[0]+2.5*Math.cos(b),c[1]+2.5*Math.sin(b)];tvBarra("MET",[...p,M],[...p,M+0.95],0.03,0xa88c50,6);tvBarra("MET",[...p,M],[...p,M+0.04],0.15,0xa88c50,8);if(i!==1&&i!==5)tvBarra("LIS",[...p,M+0.85],[(p[0]+q[0])/2,(p[1]+q[1])/2,M+0.6],0.025,0x8a2a2a,5),tvBarra("LIS",[(p[0]+q[0])/2,(p[1]+q[1])/2,M+0.6],[...q,M+0.85],0.025,0x8a2a2a,5);}
      for(const v of [0.95,0.55])tvBarra("MET",[82.9,-7.2,M+v],[82.9,v>0.6?7.2:3.1,M+v],0.035,0x5a3c2a,6);for(let i=0;i<8;i++)tvBarra("MET",[82.9,-7.2+i*2.05,M],[82.9,-7.2+i*2.05,M+0.95],0.03,0x5a3c2a,6);
      tvAmbos(()=>tvCara("MAD",[[69.65,8.9,M+5.2],[80.6,8.9,M+5.2],[80.6,8.9,M+6.1],[69.65,8.9,M+6.1]],0xc8a878,{ref:[75,0,M+5]}));
      for(let i=0;i<26;i++){const u=70.5+Q()*12,v=(Q()-0.5)*16;if(Math.hypot(u-TVT.esc[0],v-TVT.esc[1])<2)continue;tvCaja(Q()<0.5?"LIS":"OSC",u,v,M,0.1+Q()*0.4,0.08+Q()*0.25,0.02+Q()*0.1,Q()*3,Q()<0.5?TVC.BLA:0x5a6a70,{nc:true,nr:true});}}
    addBox(...tvCajaM(82.9,0,M,0.15,14.4,1));
  });
}
const tvCajaM=(u,v,h,du,dv,dh)=>{const w=tvW([u,v,h]);return [w[0],w[1],w[2],du,dh,dv,"b"];};
/* ---- campanario, cupulín y cruz ---- */
function tvCampanario(){
  const H0=63.6,H1=74.7,B=66.5,u0=70,u1=80.8,w=6.7;
  tvPieza("torre",()=>{
    for(const [a,b,c,d] of [[u1-1.1,u1,4.9,w],[u0,u0+0.9,5.6,w]])tvAmbos(()=>tvPrisma("SIL",tvRec(a,b,c,d),H0,H1,TVC.SIL,{nr:true}));
    for(const v of [-4.3,-2.58,-0.86,0.86,2.58,4.3])tvPrisma("SIL",tvRec(u1-0.5,u1+0.4,v-0.26,v+0.26),H0,H1,TVC.SIL,{nr:true});
    tvMuro("SIL",[[u1-0.2,5],[u1-0.2,-5]],H0,B+0.7,TVC.SIL,[],{e:0.4,nr:true});
    // parteluces y lamas de los tres lados cerrados
    tvAmbos(()=>{for(let i=1;i<5;i++)tvPrisma("SIL",tvRec(u0+i*1.75+0.6,u0+i*1.75+0.95,w-0.45,w-0.05),H0,H1,TVC.SIL,{nc:true,nr:true});addBox(...tvCajaM((u0+u1)/2,w-0.2,H0,u1-u0,0.4,H1-H0));});
    for(let i=-3;i<=3;i++)tvPrisma("SIL",tvRec(u0+0.05,u0+0.4,i*1.6-0.18,i*1.6+0.18),H0,H1,TVC.SIL,{nc:true,nr:true});addBox(...tvCajaM(u0+0.2,0,H0,0.4,2*w,H1-H0));
    const lama=(P,h,N)=>{const t=0.3,o=P.map(([u,v])=>[u+N[0]*1.7,v+N[1]*1.7]);tvCara("SIL",[[...P[0],h],[...P[1],h],[...o[1],h-0.85],[...o[0],h-0.85]],TVC.SIL,{n:[0,1,0]});tvCara("SIL",[[...P[0],h-t],[...P[1],h-t],[...o[1],h-0.85-t],[...o[0],h-0.85-t]],TVC.SI2,{n:[0,-1,0]});tvCara("SIL",[[...o[0],h-0.85],[...o[1],h-0.85],[...o[1],h-0.85-t],[...o[0],h-0.85-t]],TVC.SI2,{con:[75,0,h]});
      for(const k of [0,1])tvCara("SIL",[[...P[k],h],[...o[k],h-0.85],[...o[k],h-0.85-t],[...P[k],h-t]],TVC.SI2,{con:[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2,h-0.6]});};
    for(let i=0;i<9;i++){const h=H1-0.5-i*1.18;tvAmbos(s=>{if(s<0&&i===5)return;lama([[u0-0.2,w-0.1],[u1-1.2,w-0.1]],h,[0,0.5]);});if(i!==3)lama([[u0+0.1,-w-0.5],[u0+0.1,w+0.5]],h,[-1,0]);}
    tvMuro("SIL",[[u0+0.15,-w+0.15],[u1-0.15,-w+0.15],[u1-0.15,w-0.15],[u0+0.15,w-0.15]].reverse(),H1,75.9,TVC.SIL,[],{e:0.7,cerrado:true,nr:true,nc:true});
    for(const u of [72.6,75.4,78.2])tvPrisma("SIL",tvRec(u-0.2,u+0.2,-w,w),H1-0.1,H1+0.7,TVC.SI2,{nc:true,nr:true,base:true});
    // cupulín de cobre: base casi cuadrada que se va cerrando
    const PF=[[75.9,1],[77.3,0.96],[78.4,0.83],[79.2,0.64],[80,0.45],[81.1,0.32],[82,0.24]],c=[(u0+u1)/2,0];
    const sq=(a,k)=>{const x=Math.cos(a),y=Math.sin(a),e=Math.pow(Math.abs(x)**k+Math.abs(y)**k,-1/k);return [x*e,y*e];};
    tvSup("COB",40,12,(s,t)=>{const i=Math.min(5,Math.floor(t*6)),f=t*6-i,h=PF[i][0]+(PF[i+1][0]-PF[i][0])*f,r=PF[i][1]+(PF[i+1][1]-PF[i][1])*f,q=sq(s*6.28318,5-3*t);return [c[0]+q[0]*5.5*r,q[1]*5.95*r,h];},TVC.COB,{con:[75.4,0,76],uv:[38,9]});
    tvPrisma("SIL",tvRec(u0-0.2,u1+0.2,-w-0.2,w+0.2),75.7,75.95,TVC.SI2,{nc:true,nr:true,base:true,mb:"LIS",cb:TVC.CR2});
    tvCaja("SIL",75.4,0,82,1.6,1.6,0.9,0,TVC.SI2,{nc:true,nr:true});tvCaja("SIL",75.4,0,82.9,0.62,0.72,7.1,0,TVC.SIL,{nc:true,nr:true});tvCaja("SIL",75.4,0,86.85,0.6,5.9,0.72,0,TVC.SIL,{nc:true,nr:true});
  });
  // carillón: dos vigas de fierro con campanas de bronce; varias cayeron al piso
  tvZona("torre",()=>{
    const campana=(u,v,h,r,tum)=>{const PF=[[0,0.22],[0.1,0.42],[0.5,0.55],[0.8,0.72],[1,1]],k=r*1.7;tvPieza("campanas",()=>{if(tum)tvCil("MET",u,v,r*0.9,h,h+r*1.5,TVC.BRO,{nc:false,n:8,tapa:false,nr:true});});
      tvSup("MET",14,4,(s,t)=>{const a=s*6.2832,q=PF[Math.round(t*4)],y=-q[0]*k,rr=q[1]*r;return tum?[u+Math.cos(a)*rr*0.9+y*0.8,v+Math.sin(a)*rr,h+r*0.95+Math.cos(a)*rr*0.3]:[u+Math.cos(a)*rr,v+Math.sin(a)*rr,h+y];},TVC.BRO,{dos:true,con:[u,v,h-k*0.4],uv:[2,1]});};
    for(const u of [73.9,78.9]){tvCaja("MET",u,0,B+4.6,11.2,0.22,0.3,Math.PI/2,0x4a3a30,{nc:true,nr:true});tvAmbos(()=>tvCaja("MET",u,5.6,B,0.25,0.25,4.9,0,0x4a3a30,{}));}
    for(let i=0;i<6;i++)campana(78.9,-4.6+i*1.85,B+4.5,0.72-i*0.07);for(let i=0;i<6;i++)if(i!==2&&i!==4)campana(73.9,-4.6+i*1.5,B+4.5,0.42-i*0.03);
    campana(76.4,-4,B,0.62,true);campana(79.3,4.6,B,0.4,true);
  });
}
// trozo quebrado: caja de esquinas corridas, girada en cualquier dirección. c: centro [u,v,h], t: medias medidas, Q: azar del dibujo
function tvTrozo(m,c,t,Q,col){const a=Q()*6.283,b=(Q()-0.5)*1.5,d=(Q()-0.5)*1.5,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cd=Math.cos(d),sd=Math.sin(d),E=[];
  for(let i=0;i<8;i++){const q=()=>0.68+Q()*0.45,x=(i&1?1:-1)*t[0]*q(),y=(i&2?1:-1)*t[1]*q(),z=(i&4?1:-1)*t[2]*q(),y1=y*cb-z*sb,z1=y*sb+z*cb,x2=x*cd+z1*sd,z2=z1*cd-x*sd;E.push([c[0]+x2*ca-y1*sa,c[1]+x2*sa+y1*ca,c[2]+z2]);}
  for(const f of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])tvCara(m,f.map(i=>E[i]),col,{con:c});}
const TV_CASCOTE=[0xb9ad93,0xa39a88,0x8f897c,0xc6bba2];
// montón de escombros: un cuerpo continuo de ripio y polvo, con trozos de hormigón medio enterrados, ladrillos, ripio suelto al pie y fierros; tapa=true lleva choque de muro completo
function tvEscombro(u,v,h,r,al,R,n,tapa){
  for(let i=0;i<n;i++)R(); // el azar que reciben decide choques más adelante: se gasta igual con y sin dibujo
  if(!SIN_DIBUJO){const Q=aRand(Math.round(Math.abs(u*131+v*977+h*53))+n),f1=Q()*6,f2=Q()*6,f3=Q()*6,
      on=(a,t)=>1+0.16*Math.sin(a*3+f1)+0.1*Math.sin(a*5+f2+t*4),alto=(a,q)=>{const t=q/(r*1.08*on(a,1));return t>=1?0:al*0.8*Math.pow(1-t,1.15)*(1+0.2*Math.sin(a*4+f3+t*9)+0.12*Math.sin(a*9+t*17));};
    tvAire(()=>{tvSup("MAI",22,8,(s,t)=>{const a=s*6.28318,q=r*1.08*on(a,1)*t;return [u+q*Math.cos(a),v+q*Math.sin(a),t>=1?h-0.04:h+alto(a,q*0.999)+0.01];},0x8d8473,{n:[0,0,1],ref:[u,v,h+al+4],uv:[r*6.3,r*1.6],tono:(s,t)=>0.72+0.22*t+0.12*Math.sin(s*31+f2+t*13)});
    for(let i=0;i<n*3;i++){const a=Q()*6.283,g=i<n,q=r*(g?Math.sqrt(Q())*0.92:0.45+Q()*0.75),e=g?0.14+Q()*0.3*Math.min(1.3,r*0.6):0.03+Q()*0.07,y=h+alto(a,q),lad=!g&&Q()<0.35;
      tvTrozo(lad?"LAD":Q()<0.6?"SIL":"LIS",[u+q*Math.cos(a),v+q*Math.sin(a),y+(g?e*0.12:e*0.35)],lad?[0.14,0.07,0.045]:[e*(0.9+Q()*0.7),e*(0.6+Q()*0.4),e*(0.4+Q()*0.35)],Q,lad?0x9a5a44:TV_CASCOTE[Q()*4|0]);
      if(g&&Q()<0.3){const x=u+q*Math.cos(a),z=v+q*Math.sin(a),k=[x+(Q()-0.5)*0.7,z+(Q()-0.5)*0.7,y+e+Q()*0.45];tvBarra("MET",[x,z,y-0.05],k,0.014,0x6a4630,5);tvBarra("MET",k,[k[0]+(Q()-0.5)*0.6,k[1]+(Q()-0.5)*0.6,k[2]+(Q()-0.6)*0.4],0.014,0x6a4630,5);}}});}
  tvReg(tvArco(r*0.7,0,6.283,8,[u,v]).slice(0,-1).map(p=>{const w=tvW([p[0],p[1],0]);return [w[0],w[2]];}),tvW([0,0,h+0.1])[1],tvW([0,0,h+al*0.6])[1],{suelto:1});
  const c=tvW([u,v,h]);if(tapa){const b=r*1.5;addBox(c[0],c[1],c[2],b,Math.max(al,2.4),b,"b");}else if(al>0.45)addBox(c[0],c[1],c[2],r*0.9,al*0.5,r*0.9,"b");
}
