/* Metrorunners · js/mundo/maipu-templo-explanada.js — el recinto del Templo Votivo: las dos columnatas en arco sobre su terraza, la
   explanada de maicillo, los muros de la capilla de la Victoria, el monumento ecuestre, los baños, el estacionamiento y los árboles.
   Trazado de OpenStreetMap y del plano del conjunto; coordenadas del mundo (x al este, z al sur). Script clásico. */
"use strict";
const TVX={
  // eje de cada columnata, de la escalinata hacia el oriente
  nor:[[-769.8,-27.2],[-758,-33.4],[-741.8,-41],[-719.5,-46.6],[-700.3,-48.8],[-680,-49],[-663,-47.4],[-650,-44.4],[-640,-40.4],[-631,-34.4],[-623.4,-28]],
  sur:[[-769.8,87.2],[-758,92.4],[-744,95.8],[-724,97.8],[-704,98],[-684,96.8],[-666,94.4],[-650,90.2],[-638.6,85.4],[-629.5,78.8],[-620.8,70]],
  capilla:[-636.4,-592,14.1,27.5],monumento:[-562,52.4],banos:[-853.5,105.3]
};
// recorrido suavizado con un punto cada "paso" metros: [x, z, normal hacia afuera, distancia]
function tvCurva(P,paso,lado){
  const C=[];for(let i=0;i+1<P.length;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<12;k++){const t=k/12,q=j=>0.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);C.push([q(0),q(1)]);}}C.push(P[P.length-1]);
  const L=tvLargo(C),n=Math.round(L/paso),O=[];for(let i=0;i<=n;i++){const q=tvEn(C,Math.min(L-1e-3,L*i/n));O.push([q[0],q[1],-Math.sin(q[2])*lado,Math.cos(q[2])*lado,L*i/n,q[2]]);}return O;
}
const tvCorre=(q,k)=>[q[0]+q[2]*k,q[1]+q[3]*k];
/* ---- una columnata: terraza, gradas al parque, 34 aletas dobles y losa plegada que vuela a ambos lados ---- */
function tvColumnata(P,lado,s){
  const D=TV_T-TV_S,T=TV_T,N=tvCurva(P,4.3,lado),R=aRand(s*17+900),n=N.length; // normal: hacia el parque
  const K=p=>{const w=[TV_X+p[0],TV_Z-p[1]*s];return w;};
  // terraza: del eje 3,2 m hacia afuera y 13 m hacia la explanada (menos en la punta)
  const dentro=q=>-(q[4]<24?13:13-5.5*clamp((q[4]-110)/40,0,1)),ext=N.map(q=>tvCorre(q,3.2)),F=N.filter(q=>q[4]>26),int=F.map(q=>tvCorre(q,dentro(q)));
  const pol=[K(tvK(1032,145)),...ext,...int.slice().reverse(),K([115.2,52.2]),K([100.1,46.7])];
  tvPieza("terraza",()=>{tvPrisma("SIL",pol,0,T,TVC.SI2,{mt:"PIS",ct:TVC.PI2,tag:"f",paso:0.6});});
  // prado angosto entre las columnas y la baranda
  tvPieza("jardinera",()=>{for(let i=2;i+3<F.length;i+=6){const A=F.slice(i,Math.min(F.length,i+5));if(A.length<3)continue;tvPrisma("SIL",[...A.map(q=>tvCorre(q,-5)),...A.slice().reverse().map(q=>tvCorre(q,-7.2))],T,T+0.4,TVC.SI2,{mt:"PAS",ct:TVC.PAS});}});
  tvPieza("escalinata",()=>{const G=ext.filter((_,i)=>N[i][4]>8&&N[i][4]<N[n-1][4]-3);tvGradas("SIL",G,12,D/12,0.3,T,0.02,TVC.SIL,lado*-1);
    // bajada a la explanada, al medio del arco, y otra en la punta
    const m=F.slice((F.length>>1)-1,(F.length>>1)+2).map(q=>tvCorre(q,dentro(q)));tvGradas("SIL",m,12,D/12,0.36,T,0.02,TVC.SIL,lado);
    const e=N[n-1];tvGradas("SIL",[tvCorre(e,3.1),tvCorre(e,-7)],12,D/12,0.36,T,0.02,TVC.SIL,lado);});
  // baranda verde al borde del muro
  if(!SIN_DIBUJO)tvZona("det",()=>{for(let i=0;i+1<int.length;i++){const k=F.length>>1;if(i===k-1||i===k)continue;const a=int[i],b=int[i+1],h=T,rota=R()<0.14;for(const y of rota?[0.5]:[1,0.5])tvBarraW("MET",[a[0],h+y,a[1]],[b[0],h+y-(rota?0.4:0),b[1]],0.035,TVC.VER,5,0.035);
      for(let j=0;j<3;j++){const t=j/3,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;tvBarraW("MET",[x,h,z],[x,h+1.02,z],0.03,TVC.VER,5,0.03);}}});
  for(let i=0;i+1<int.length;i++){const k=F.length>>1;if(i===k-1||i===k)continue;const a=int[i],b=int[i+1],m=Math.max(1,Math.ceil(Math.min(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))/0.5));for(let j=0;j<m;j++){const x0=lerp(a[0],b[0],j/m),x1=lerp(a[0],b[0],(j+1)/m),z0=lerp(a[1],b[1],j/m),z1=lerp(a[1],b[1],(j+1)/m);addBox((x0+x1)/2,T,(z0+z1)/2,Math.max(0.1,Math.abs(x1-x0)),1,Math.max(0.1,Math.abs(z1-z0)),"b");}}
  // columnas: dos láminas con ménsula; cada una gira con el arco
  const caida=s>0?[12,13,25]:[7,19,20];
  N.forEach((q,i)=>{if(i===0)return;const yaw=q[5]+Math.PI/2,rota=caida.includes(i)&&caida.includes(i-1);
    tvPieza("columna",()=>{const c=k=>[q[0]+Math.cos(q[5])*k,q[1]+Math.sin(q[5])*k];
      for(const k of [-0.17,0.17]){const p=c(k);tvCaja("SIL",p[0],p[1],T,1.75,0.15,rota?3.1+k*4:7.1,yaw,TVC.SIL,{nc:true,nr:true});
        if(!rota&&!SIN_DIBUJO){const u=[Math.cos(yaw),Math.sin(yaw)],o=(a,h,e)=>[p[0]+u[0]*a+Math.cos(q[5])*e,p[1]+u[1]*a+Math.sin(q[5])*e,h];for(const g of [-1,1])for(const e of [-0.075,0.075])tvCara("SIL",[o(g*0.85,T+5.6,e),o(g*2.1,T+7.35,e),o(g*2.1,T+7.5,e),o(g*0.6,T+7.1,e),o(g*0.85,T+5.6,e)],TVC.SIL,{dos:true});}}
      const w=rota?3:7.1,m=[[-0.85,-0.26],[0.85,-0.26],[0.85,0.26],[-0.85,0.26]].map(([a,b])=>[q[0]+a*Math.cos(yaw)-b*Math.sin(yaw),q[1]+a*Math.sin(yaw)+b*Math.cos(yaw)]);tvChoque(m,T,T+w,"b",0.4);tvReg(m,T,T+w-0.1);
      tvCaja("SIL",q[0],q[1],T,0.5,0.2,1.2,yaw,TVC.SI2,{nc:true,nr:true});});});
  // losa: pliegue en V abierta, tramo a tramo
  tvPieza("losa columnata",()=>{for(let i=1;i+1<n;i++){const a=N[i],b=N[i+1],E=[[-2.9,7.95],[-0.9,7.2],[0.9,7.2],[2.5,7.75]];
      if(caida.includes(i)){if(!SIN_DIBUJO)tvZona("exp",()=>{const L=4.2;for(let k=0;k<3;k++)tvCara("SIL",[[...tvCorre(a,E[k][0]),T+E[k][1]*0.98],[...tvCorre(b,E[k][0]-0.6),T+0.12+k*0.16],[...tvCorre(b,E[k+1][0]-0.6),T+0.12+(k+1)*0.16],[...tvCorre(a,E[k+1][0]),T+E[k+1][1]*0.98]],TVC.SI2,{dos:true});void L;});
        const c=[lerp(a[0],b[0],0.62),lerp(a[1],b[1],0.62)];addBox(c[0],T,c[1],3,2.6,3,"b");tvMundo(()=>tvEscombroW(c[0],c[1],T,1.8,0.8,R,12));continue;}
      const f=(q,j,e)=>[...tvCorre(q,E[j][0]),T+E[j][1]+e];
      for(let k=0;k<3;k++){tvCara("SIL",[f(a,k,0.2),f(b,k,0.2),f(b,k+1,0.2),f(a,k+1,0.2)],TVC.SI2,{n:[0,1,0]});tvCara("SIL",[f(a,k,0),f(b,k,0),f(b,k+1,0),f(a,k+1,0)],TVC.CRE,{n:[0,-1,0]});}
      for(const [j,k] of [[0,-1],[3,1]])tvCara("SIL",[f(a,j,0),f(b,j,0),f(b,j,0.2),f(a,j,0.2)],TVC.SIL,{n:[a[2]*k,0,a[3]*k]});
      for(const [q,k] of [[a,-1],[b,1]])tvCara("SIL",[f(q,0,0),f(q,1,0),f(q,2,0),f(q,3,0),f(q,3,0.2),f(q,2,0.2),f(q,1,0.2),f(q,0,0.2)],TVC.SI2,{n:[Math.cos(q[5])*k,0,Math.sin(q[5])*k]});
      const p=[tvCorre(a,-2.9),tvCorre(b,-2.9),tvCorre(b,2.5),tvCorre(a,2.5)];tvChoque(p,T+7.2,T+7.9,"b",1.2);tvReg(p,T+7.25,T+7.9);}});
  tvMundo(()=>{const q=N[n>>1];TV_LUGARES.push([s>0?"columnata norte":"columnata sur",...(c=>[c[0],T,c[1]])(tvCorre(N[(n>>1)+1],-3.6))]);void q;});
}
const tvEscombroW=(x,z,y,r,al,R,n,tapa)=>tvEscombro(x,z,y,r,al,R,n,tapa);
/* ---- suelo de la explanada, prados y senderos ---- */
function tvSuelos(){
  const Y=TV_S+0.015,N=tvCurva(TVX.nor,4.3,-1),S=tvCurva(TVX.sur,4.3,1),pie=tvArco(102.3,0.47,-0.47,24).map(p=>[TV_X+p[0],TV_Z-p[1]]);
  const a=N.filter(q=>q[4]>26).map(q=>tvCorre(q,-12.8+5.5*clamp((q[4]-110)/40,0,1))),b=S.filter(q=>q[4]>26).map(q=>tvCorre(q,-12.8+5.5*clamp((q[4]-110)/40,0,1)));
  tvTapa("MAI",[...pie,...b,[-626,61],[-575,60.5],[-575,39.4],[-549,38.6],[-549,-1],[-575,-1.2],[-575,-19],[-628,-18],...a.slice().reverse()],Y,TVC.MAI);
  // asfalto del estacionamiento, con las demarcaciones gastadas
  const E=[[-793.7,-19.5],[-768.5,-33],[-769.5,-36],[-764.5,-75.5],[-799,-83.5],[-801.6,-67],[-799.7,-38.2]];
  tvTapa("LIS",E,Y,0x46464a);if(!SIN_DIBUJO)for(let i=0;i<13;i++){const z=-76+i*2.9;tvCaraW("LIS",[[-798.5,Y+0.01,z],[-794,Y+0.01,z],[-794,Y+0.01,z+0.12],[-798.5,Y+0.01,z+0.12]],i%4===1?0x6a6a68:0xb4b2a8,{n:[0,1,0]});}
  // senderos del parque
  const senda=(P,w)=>{if(SIN_DIBUJO)return;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];tvCaraW("MAI",[[a[0]+n[0],Y,a[1]+n[1]],[b[0]+n[0],Y,b[1]+n[1]],[b[0]-n[0],Y,b[1]-n[1]],[a[0]-n[0],Y,a[1]-n[1]]],0xa08a62,{n:[0,1,0]});tvTapa("MAI",tvArco(w/2,0,5.5,7,b),Y+0.003,0xa08a62);}};
  senda([[-896,-53],[-883,-54],[-868,-50],[-852,-36],[-846,-22],[-858,-8],[-869,6],[-874,20],[-875,40],[-866,62],[-852,80],[-846,92]],3);
  senda([[-799,-30],[-815,-31],[-832,-28],[-846,-22]],3);senda([[-846,92],[-820,104],[-790,108],[-770,106]],3);
  // prados en torno a la capilla, con solera
  tvPieza("prado",()=>{for(const P of [[[-641.8,17],[-637.4,17],[-637.4,12.4],[-616.7,12.4],[-617,3.5],[-642.1,4.1]],[[-616.2,29.2],[-616,37.8],[-641,38.5],[-641.3,26.8],[-637.4,26.8],[-637.4,29.2]],[[-611.4,37.9],[-580.2,37.1],[-580.5,23.1],[-590.8,23.3],[-590.8,29.2],[-611.6,29.2]],[[-612.1,12.4],[-612.3,3.3],[-580.9,2.5],[-580.5,15.7],[-590.8,15.9],[-590.8,12.4]],[[-570.3,43.5],[-570,61.8],[-552.8,61.7],[-553,43]]])tvPrisma("LIS",P,TV_S,TV_S+0.14,TVC.CR2,{mt:"PAS",ct:TVC.PAS,tag:"f",paso:1});});
}
/* ---- capilla de la Victoria: los dos muros de ladrillo que quedaron en pie ---- */
function tvCapilla(){
  const [x0,x1,z0,z1]=TVX.capilla,R=aRand(1892),Y=TV_S,L=x1-x0,n=9,w=(L-4)/n;
  tvPieza("capilla de la Victoria",()=>{
    for(const [z,k] of [[z0,1],[z1,-1]]){const va=[];for(let i=0;i<n;i++)va.push({s:[2+i*w+w/2-1.15,2+i*w+w/2+1.15],h:[i===4?Y:Y+1.5,Y+6.6],arco:1.15});
      const q=[];for(let i=0;i<=44;i++)q.push(9.4-(i>(k>0?30:8)&&i<(k>0?36:15)?1.2+R()*1.9:R()*0.16));
      tvMuro("LAD",[[x0,z],[x1,z]],Y,s=>Y+q[Math.min(44,Math.round(s))],TVC.LAD,va,{e:0.95,paso:1});
      for(let i=0;i<=n;i++){const x=x0+2+i*w;if(i===0||i===n)continue;tvPrisma("LAD",tvRec(x-0.55,x+0.55,z-k*0.47-k*1.1,z-k*0.47),Y,Y+5.2,0x8e5039,{});tvPrisma("LAD",tvRec(x-0.45,x+0.45,z-k*0.47-k*0.65,z-k*0.47),Y+5.2,Y+8.2,0x8e5039,{nc:true});}
      // machones de los extremos, más altos, con remate
      for(const x of [x0+0.6,x1-0.6]){tvPrisma("LAD",tvRec(x-0.95,x+0.95,z-0.95,z+0.95),Y,Y+10.6,0x9a563e,{});tvPrisma("LIS",tvRec(x-1.1,x+1.1,z-1.1,z+1.1),Y+10.6,Y+10.95,TVC.SI2,{base:true,nc:true});}
      if(!SIN_DIBUJO)for(let i=0;i<44;i++){const h=Math.min(q[i],q[i+1]);if(h>9)tvPrisma("LAD",tvRec(x0+i*L/44,x0+(i+1)*L/44,z-0.62,z+0.62),Y+8.7,Y+8.95,0xa8664c,{nc:true,nr:true,base:true});}}
    tvTapa("PAS",tvRec(x0+1.6,x1-1.6,z0+0.5,z1-0.5),Y+0.03,0x7a7448);
  });
  // ladrillos caídos donde falta la coronación
  for(const [x,z] of [[x0+33,z0+2.2],[x0+12,z1-2.2],[x0+34.5,z0+3.6]]){if(!SIN_DIBUJO)for(let i=0;i<26;i++){const a=R()*6.3,q=Math.sqrt(R())*1.7;tvCaja("LAD",x+q*Math.cos(a),z+q*Math.sin(a),Y+Math.max(0,0.35-q*0.2)*R(),0.28+R()*0.3,0.16,0.1+R()*0.12,R()*3,0x8e5039,{nc:true,nr:true});}addBox(x,Y,z,1.3,0.28,1.3,"f");}
  // reja negra baja entre los dos muros, al oriente
  if(!SIN_DIBUJO)tvZona("det",()=>{for(let i=0;i<40;i++){if(i>16&&i<24)continue;const z=z0+0.8+i*0.3;tvBarraW("MET",[x1-0.6,Y,z],[x1-0.6+(i===25?0.3:0),Y+1.7,z],0.016,0x181818,4,0.012);}});
  for(const [a,b] of [[z0+0.8,z0+5.7],[z0+8,z1-0.8]])addBox(x1-0.6,Y,(a+b)/2,0.1,1.7,b-a,"b");
  TV_LUGARES.push(["capilla de la Victoria",x0+20,Y,21]);
}
/* ---- monumento ecuestre: pedestal de bloques grises y dos jinetes de bronce ---- */
function tvJinete(x,z,y,yaw,alza){
  if(SIN_DIBUJO)return;const c=Math.cos(yaw),s=Math.sin(yaw),B=TVC.BRO,p=(a,h,b)=>{const q=alza*Math.max(0,a+0.9);return [x+a*c-(b||0)*s,y+h+q*0.45,z+a*s+(b||0)*c];},t=(a,b,r,q)=>tvBarraW("MET",a,b,r,B,9,q==null?r:q);
  t(p(-1,1.55),p(0.1,1.5),0.44,0.42);t(p(0.1,1.5),p(0.95,1.65),0.42,0.36);t(p(0.85,1.75),p(1.5,2.5),0.34,0.19);t(p(1.45,2.55),p(1.95,2.2),0.18,0.1);t(p(1.42,2.6),p(1.42,2.82),0.06,0.02); // tronco, cuello, cabeza
  for(const b of [-0.24,0.24]){t(p(-0.95,1.4,b),p(-1.2,0.75,b),0.2,0.1);t(p(-1.2,0.75,b),p(-1.05,-alza*0.1,b),0.09,0.08);const m=b>0&&alza?0.55:0;t(p(0.85,1.4,b),p(1.05+m*0.7,0.8+m*0.3,b),0.16,0.09);t(p(1.05+m*0.7,0.8+m*0.3,b),p(0.95+m*0.3,m*1.1-alza*0.75*(1-m),b),0.08,0.07);}
  t(p(-1.35,1.7),p(-1.75,0.75),0.12,0.04);
  t(p(0,1.85),p(0.05,2.75),0.26,0.22);t(p(0.05,2.75),p(0.07,2.92),0.1);t(p(0.07,2.9),p(0.07,3.18),0.15,0.12);t(p(-0.2,3.18),p(0.34,3.18),0.1,0.06); // jinete y bicornio
  for(const b of [-1,1]){t(p(0,1.95,b*0.2),p(0.4,1.45,b*0.5),0.14,0.1);t(p(0.4,1.45,b*0.5),p(0.25,0.85,b*0.5),0.1,0.08);}
  t(p(0.05,2.65,0.25),p(0.6,2.9,0.45),0.09,0.07);t(p(0.6,2.9,0.45),p(1.1,3.35,0.5),0.07,0.05);t(p(0.05,2.6,-0.25),p(0.45,2.2,-0.3),0.09,0.06);
}
function tvMonumento(){
  const [x,z]=TVX.monumento,Y=TV_S+0.14,R=aRand(1818);
  tvPieza("monumento",()=>{tvPrisma("LIS",tvRec(x-4.6,x+4.6,z-3.4,z+3.4),Y,Y+0.3,TVC.SI2,{mt:"PIS",ct:TVC.PI2,tag:"f"});tvPrisma("LIS",tvRec(x-4,x+4,z-2.8,z+2.8),Y+0.3,Y+0.6,TVC.SI2,{mt:"PIS",ct:TVC.PI2,tag:"f"});
    for(let k=0;k<4;k++)for(let i=0;i<4;i++)tvPrisma("SIL",tvRec(x-3+i*1.5+0.01,x-1.5+i*1.5-0.01,z-1.5+k%2*0.04,z+1.5-k%2*0.04),Y+0.6+k*0.95,Y+1.54+k*0.95,[0x8a8c8c,0x7c7e80,0x949696][(i+k*2+(R()*2|0))%3],{nr:true});
    tvReg(tvRec(x-3,x+3,z-1.5,z+1.5),Y+0.6,Y+4.4);tvPrisma("SIL",tvRec(x-3.15,x+3.15,z-1.65,z+1.65),Y+4.4,Y+4.65,0x7c7e80,{base:true,nr:true});});
  tvJinete(x-0.7,z+0.72,Y+4.65,0.12,0);tvJinete(x+0.9,z-0.75,Y+4.65,-0.1,0.9);
  if(!SIN_DIBUJO){ // rueda de cañón y mástiles sin bandera
    const o=[x-2.4,Y+5.25,z-0.6];for(let i=0;i<12;i++){const a=i*Math.PI/6,b=a+Math.PI/6,q=t=>[o[0]+0.6*Math.cos(t),o[1]+0.6*Math.sin(t),o[2]];tvBarraW("MET",q(a),q(b),0.06,TVC.BRO,5,0.06);tvBarraW("MET",o,q(a),0.03,TVC.BRO,4,0.03);}tvBarraW("MET",[o[0]-0.8,Y+4.9,o[2]+0.4],[o[0]+0.9,Y+5.5,o[2]+0.4],0.17,TVC.BRO,9,0.12);}
  for(let i=0;i<3;i++){const p=[x-7,z-5+i*5];tvMundo(()=>tvPieza("mástil",()=>{tvCil("LIS",p[0],p[1],0.35,Y,Y+0.4,TVC.SI2,{n:10});}));tvBarraW("MET",[p[0],Y+0.4,p[1]],i===1?[p[0]+2.4,Y+6.3,p[1]+0.8]:[p[0],Y+10.5,p[1]],0.08,0x9a9c9c,8,0.04);}
}
/* ---- baños: cilindro con ventanas altas corridas; la puerta quedó trabada ---- */
function tvBanos(){
  const [x,z]=TVX.banos,Y=TV_S;tvPieza("baños",()=>{
    tvCil("SIL",x,z,8.2,Y,Y+2.5,TVC.SIL,{n:36,tapa:false});tvCil("OSC",x,z,8.05,Y+2.5,Y+3.1,TVC.OSC,{n:36,tapa:false,nc:true,nr:true});for(let i=0;i<18;i++){const a=i/18*6.283;tvCaja("SIL",x+8.1*Math.cos(a),z+8.1*Math.sin(a),Y+2.5,0.35,0.3,0.6,a+Math.PI/2,TVC.SIL,{nc:true,nr:true});}
    tvCil("SIL",x,z,8.2,Y+3.1,Y+3.4,TVC.SIL,{n:36,tapa:false,nr:true});tvCil("LIS",x,z,8.75,Y+3.4,Y+3.7,0x6a4c38,{n:36,base:true,nr:true});
    for(const a of [-1.2,-0.8]){const p=[x+8.24*Math.cos(a),z+8.24*Math.sin(a)];tvCaja("MET",p[0],p[1],Y,1.1,0.1,2.15,a+Math.PI/2,0x4a4038,{nc:true,nr:true});}});
  const R=aRand(105);tvMundo(()=>tvEscombro(x+9.6*Math.cos(-1),z+9.6*Math.sin(-1),Y,1,0.8,R,12));
}
/* ---- árboles propios (azar fijo): tipo 0 común, 1 palmera, 2 pimiento de ramas colgantes, 3 seco ---- */
function tvArbol(x,z,h,tipo,y,sem){tvAire(()=>tvArbolito(x,z,h,tipo,y,sem));}
function tvArbolito(x,z,h,tipo,y,sem){
  const R=aRand(sem),r=(a,b)=>a+(b-a)*R(),b=clamp(h*0.035,0.14,0.75),seco=tipo===3;
  addBox(x,y,z,b*1.7,h*(tipo===1?0.95:0.4),b*1.7,"b");if(TVREG)TVREG.push({g:"árbol",P:[[x-b,z-b],[x+b,z-b],[x+b,z+b],[x-b,z+b]],y0:y+0.16,y1:y+h*0.8});if(SIN_DIBUJO)return;
  const T=(p,q,a,c,n)=>tvBarraW("LIS",p,q,a,seco?0x5a5046:0x5c4c3a,n||6,c);
  if(tipo===1){T([x,y-0.1,z],[x+0.15,y+h,z],b*1.3,b,9);for(let i=0;i<26;i++){const a=i*2.4,t=i/26,L=r(2.6,3.4),c=Math.cos(a),s=Math.sin(a),k=t>0.7?-1.6:lerp(1.8,0.2,t);let p=[x+0.15,y+h,z];for(let j=1;j<=3;j++){const u=j/3,q=[x+0.15+c*L*u,y+h+k*u-1.5*u*u,z+s*L*u],w=0.42*(1-u*0.5);tvCaraW("PAS",[[p[0]-s*w,p[1],p[2]+c*w],[p[0]+s*w,p[1],p[2]-c*w],[q[0]+s*w*0.7,q[1]-0.1,q[2]-c*w*0.7],[q[0]-s*w*0.7,q[1]-0.1,q[2]+c*w*0.7]],t>0.7?0x8a7448:0x5c6c40,{n:[0,1,0],dos:true});p=q;}}return;}
  const la=r(0,6.3),li=h*0.04,F=[x+Math.cos(la)*li,y+h*0.36,z+Math.sin(la)*li],W=h*(tipo===2?0.4:0.3),C=tipo===2?[0x4e6448,0x84a070,0xb8cc98]:R()<0.35?[0x6e6242,0xb8a66a,0xe8d286]:[0x5c7260,0xa0ba9e,0xe4f0d8];
  T([x,y-0.1,z],F,b,b*0.72,8);const n=5+(h>12?3:0);
  for(let i=0;i<n;i++){const a=i/n*6.283+r(-0.3,0.3),e=[F[0]+Math.cos(a)*W*r(0.6,0.95),y+h*r(0.62,0.82),F[2]+Math.sin(a)*W*r(0.6,0.95)],m=[lerp(F[0],e[0],0.5),lerp(F[1],e[1],0.62),lerp(F[2],e[2],0.5)];T(F,m,b*0.5,b*0.3,5);T(m,e,b*0.3,b*0.1,4);
    if(seco){for(let j=0;j<3;j++){const g=a+r(-1.2,1.2),l=h*r(0.08,0.16);T(m,[m[0]+Math.cos(g)*l,m[1]+l*r(0.4,1),m[2]+Math.sin(g)*l],b*0.15,0.015,3);}continue;}
    const c=W*r(0.9,1.15);leafCard3D(e[0],e[1]+c*0.15,e[2],c*1.2,c,a+0.3,r(0.2,0.45),r(-0.2,0.2),C[1],C[2]);leafCard3D(e[0],e[1]+c*0.2,e[2],c*1.1,c,a+1.9,r(0.2,0.5),r(-0.2,0.2),C[1],C[2]);leafCard3D(m[0],m[1]+c*0.5,m[2],c*1.1,c,a+1.1,r(0.5,0.9),0,C[0],C[1]);
    if(tipo===2)for(let j=0;j<2;j++)leafCard3D(e[0]+Math.cos(a+j-0.5)*c*0.45,e[1]-c*0.4,e[2]+Math.sin(a+j-0.5)*c*0.45,c*0.8,c*1.1,a+j,-0.12,0,C[0],C[1]);}
  if(!seco)for(let i=0;i<4;i++){const c=W*r(0.95,1.2);leafCard3D(F[0]+r(-0.2,0.2)*W,y+h*0.88,F[2]+r(-0.2,0.2)*W,c*1.2,c*0.9,i*0.8,i===3?1.1:r(0.2,0.4),0,C[1],C[2]);}
}
function tvParque(){
  const Y=TV_S,puestos=[],va=(x,z,h,t)=>{puestos.push([x,z]);tvArbol(x,z,h,t,Y+(t===9?0.14:0),(Math.abs(x*31+z*17)|0)+3);};
  for(const [x,z,t,h] of TEMPLO_DATOS.arboles){if(x<-915||x>-548||z<-100||z>240)continue;let px=x,pz=z;
    if(z>61&&z<104&&x>-640)pz=z>80?104+(z-80)*0.3:64;if(px>-642&&px<-590&&pz>12&&pz<29.5)pz=pz>20?31.5:10.5;if(pz>56&&pz<104&&px<-626&&px>-775)pz=108;
    va(px,pz,h||(t===1?7.5+Math.abs(x%3):t===2?8:6.5),t);}
  // parque del poniente, del norte y del sur: hileras desordenadas, lejos de muros, sendas y terrazas
  const R=aRand(1974),libre=(x,z)=>{const u=x-TV_X,v=TV_Z-z,a=Math.abs(v);if(x<-909||x>-552||!TEMPLO_DATOS.recinto.some(r=>x>r[0]+3&&x<r[1]-3&&z>r[2]-1&&z<r[3]+1))return false;
    if(Math.hypot(u-26.4,v)<33||(u>0&&u<125&&a<70+Math.max(0,u-60)*0.35)||(x>-776&&z>-60&&z<110))return false;if(Math.hypot(x-TVX.banos[0],z-TVX.banos[1])<14||(x>-806&&x<-758&&z<-14))return false;
    for(const s of [[[-896,-53],[-868,-50],[-846,-22],[-869,6],[-875,40],[-852,80],[-846,92],[-790,108],[-770,106]],[[-799,-30],[-846,-22]]])for(let i=0;i+1<s.length;i++){const a=s[i],b=s[i+1],l=(b[0]-a[0])**2+(b[1]-a[1])**2,t=clamp(((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l,0,1);if(Math.hypot(x-a[0]-(b[0]-a[0])*t,z-a[1]-(b[1]-a[1])*t)<5)return false;}
    return !puestos.some(p=>Math.hypot(p[0]-x,p[1]-z)<8);};
  for(let i=0,n=0;i<900&&n<95;i++){const x=-910+R()*360,z=-100+R()*340,h=6+R()*6,t=R()<0.16?3:0;if(!libre(x,z))continue;va(x,z,h,t);n++;}
  // pasto alto y faroles apagados a lo largo de la explanada
  if(!SIN_DIBUJO)tvMundo(()=>tvZona("det",()=>{for(let i=0;i<420;i++){const x=-908+R()*140,z=-95+R()*240;if(libre(x,z)||R()<0.1&&libre(x+6,z))tvMata(x,z,Y,0.3+R()*0.5,R()<0.5?TVC.PAS:0x8a7c4a,R);}}));
  for(const [x,z,k] of [[-735,-12,0],[-735,66,1],[-700,-20,0],[-700,72,0],[-660,-14,1],[-660,66,0],[-615.7,-13,0],[-613.4,52,0]])tvMundo(()=>tvPieza("farol",()=>{tvCil("LIS",x,z,0.3,Y,Y+0.5,TVC.SI2,{n:8});tvBarraW("MET",[x,Y+0.5,z],k?[x+1.6,Y+4.6,z+0.5]:[x,Y+6.5,z],0.07,0x3a3c3c,7,0.05);if(!k)tvBarraW("MET",[x-0.7,Y+6.5,z],[x+0.7,Y+6.5,z],0.06,0x3a3c3c,6,0.06);}));
  // bancos de hormigón
  for(const [x,z,a] of [[-728,-4,1.6],[-728,58,1.5],[-690,-12,0.1],[-690,64,0],[-652,8,1.57],[-652,34,1.57]])tvMundo(()=>tvPieza("banco",()=>{tvCaja("LIS",x,z,Y,2.4,0.5,0.45,a,TVC.CR2,{});}));
}
function tvExplanada(){
  tvMundo(()=>tvZona("exp",()=>{tvSuelos();tvColumnata(TVX.nor,-1,1);tvColumnata(TVX.sur,1,-1);tvCapilla();tvMonumento();tvBanos();tvParque();}));
  TV_LUGARES.push(["baños, por fuera",-846,TV_S,94],["monumento",-562,TV_S+0.14,57.4],["estacionamiento",-785,TV_S,-50]);
}
