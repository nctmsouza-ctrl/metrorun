/* Metrorunners · js/mundo/maipu-templo-exterior.js — la obra gruesa del Templo Votivo: plataforma y escalinata, anillo del ábside,
   brazos, crucero, los mantos de cobre, las alas con sus terrazas y la torre hasta el piso del mirador. Cotas sacadas de la
   planta, el corte y las dos fachadas publicadas (ver maipu-templo-base.js). Script clásico: el orden de carga importa. */
"use strict";
const TVH={TIERRA:-3.9,TERR:-1.76,ANI:7,TAM:12.1,BRA:14.7,CRU:23.9,MIR:56.6}; // suelo, terraza, techos del anillo, del tambor, de los brazos y del crucero; piso del mirador
const TV_HC=[[36,27.9],[40,30.6],[42.7,32.7],[45.9,36.3],[49.1,40.7],[50.3,43.1],[51.9,47.1],[53.3,51],[54.2,54.6]]; // manto central: radio → alto
const TV_HL=[[35,21.4],[44,23.3],[50,25.8],[56,29.5],[61,34.1]]; // mantos de las alas
const tvHC=R=>tvInterp(TV_HC,R),tvHL=R=>tvInterp(TV_HL,R);
const TV_LIM=u=>0.3006*(u-47.1)+8;       // eje del muro entre la nave central y las alas
const TV_LAT=u=>0.5*(u-45.7)+18.7;       // muro exterior de las alas
const tvAng=(R,v)=>Math.asin(v/R);
// ángulo en que el radio R corta la línea v=f(u)
const tvCorta=(R,f)=>{let a=0,b=1.2;for(let i=0;i<30;i++){const m=(a+b)/2,p=tvR(R,m);if(p[1]<f(p[0]))a=m;else b=m;}return (a+b)/2;};
/* ---- contornos (mitad norte) ---- */
const TVO={
  ani:[...tvArco(26.4,Math.PI,Math.PI/2+0.375,14,[26.4,0]),[26.4,28.5]],                  // muro exterior del anillo
  tam:[...tvArco(21.7,Math.PI,Math.PI/2+0.146,14,[27.75,0]),[24.6,21.5],[29.4,22.4]],      // muro del tambor, con los nichos
  u:[[14.5,0],[14.6,3],[14.8,5.1],[16.8,8.6],[19,10.1],[21.4,11.4],[24.6,13.1],[27.8,14.6]], // muro en U del camarín
  bulbo:[31,33.2],
  frente:tvArco(84.7,0,0.4562,16).concat([[74.9,31]])                                     // borde del descanso de arriba
};
const TV_BRAZO=1.9897; // rumbo de los brazos: 114°, inclinados hacia el ábside
// contorno festoneado del brazo: cinco gajos con una ranura de vitral entre gajo y gajo
function tvBulbo(r,n){const P=[],c=TVO.bulbo;for(let i=0;i<=n*5;i++){const t=i/(n*5),a=TV_BRAZO-1.85+3.7*t;P.push([c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)]);}return P;}
/* ---- plataforma y escalinatas ---- */
function tvPlataforma(){
  const T=TVH.TIERRA,medio=[...TVO.ani,...tvBulbo(6,2).reverse(),[37.7,33.4],[40.5,27.2],[41.1,21.7],[43.9,17.8],[69.5,30.6],[74.9,31]];
  const der=medio.map(p=>[p[0],p[1]]),arc=tvArco(84.7,0.4562,-0.4562,30),izq=medio.slice(1).reverse().map(p=>[p[0],-p[1]]);
  tvPieza("plataforma",()=>tvPrisma("SIL",[...der,...arc,...izq],T,0,TVC.SIL,{mt:"PIS",ct:TVC.PIS,tag:"f",paso:0.5}));
  // terraza baja, a 11 peldaños bajo la nave: abraza la escalinata y sigue hacia las columnatas
  tvAmbos(()=>{tvPieza("terraza",()=>{
    const P=[[40.5,27.2],...[[458,455],[445,430],[745,295],[712,280]].map(p=>tvK(...p)),tvK(1032,145),tvK(1108,250),...tvArco(97.4,0.5,0.2,10),...tvArco(88.8,0.2,0.4562,10),[90.6,38],[74.9,31],[69.5,30.6],[43.9,17.8],[41.1,21.7]];
    tvPrisma("SIL",P,T,TVH.TERR,TVC.SI2,{mt:"PIS",ct:TVC.PI2,tag:"f",nr:true});
    tvChoque([tvK(700,400),tvK(1032,145),tvK(1108,250),...tvArco(97.4,0.5,0.4562,2),[90,36]],T,TVH.TERR,"f");});});
  tvPieza("terraza",()=>{const P=[...tvArco(97.4,0.2,-0.2,14),...tvArco(88.8,-0.2,0.2,14)];tvPrisma("SIL",P,T,TVH.TERR,TVC.SI2,{mt:"PIS",ct:TVC.PI2,tag:"f",nr:true});});
  tvPieza("escalinata",()=>{
    const arriba=[[74.9,31],...tvArco(84.7,0.4562,-0.4562,34),[74.9,-31]];
    tvGradas("SIL",arriba,11,0.16,0.45,0,TVH.TERR-0.1,TVC.SIL,-1);
    const abajo=[[115.2,52.2],...tvArco(97.4,0.5,-0.5,36),[115.2,-52.2]];
    tvGradas("SIL",abajo,12,0.1784,0.42,TVH.TERR,T-0.1,TVC.SIL,-1);
    // gradas que bajan al parque por los costados
    tvAmbos(s=>tvGradas("SIL",[tvK(712,280),tvK(1032,145)],12,0.1784,0.3,TVH.TERR,T-0.1,TVC.SIL,-s*s));
  });
  // jardineras a lo largo de las alas
  tvAmbos(()=>{for(const [a,b,d] of [[[500,536],[775,408],12],[[448,428],[742,297],12]]){const A=tvK(...a),B=tvK(...b),L=Math.hypot(B[0]-A[0],B[1]-A[1]),n=4,c=(B[0]-A[0])/L,q=(B[1]-A[1])/L;
      for(let i=0;i<n;i++)tvPieza("jardinera",()=>{const t0=i*L/n+0.1,t1=(i+1)*L/n-0.1,p=(t,k)=>[A[0]+c*t-q*k,A[1]+q*t+c*k];
        tvPrisma("SIL",[p(t0,-0.6),p(t1,-0.6),p(t1,0.6),p(t0,0.6)],TVH.TERR,TVH.TERR+0.75,TVC.SI2,{mt:"PAS",ct:TVC.TIE});
        if(!SIN_DIBUJO)tvZona("det",()=>{const R=aRand(i*31+d+a[0]+TVS);for(let k=0;k<9;k++){const t=t0+0.4+R()*(t1-t0-0.8),w=p(t,(R()-0.5)*0.7),h=0.2+R()*0.5;tvMata(w[0],w[1],TVH.TERR+0.72,h,R()<0.5?TVC.PAS:0x8a7c4a,R);}});});}});
}
// mata seca: hojas finas en abanico
function tvMata(u,v,h,al,col,R){if(!TVAIRE)return tvAire(()=>tvMata(u,v,h,al,col,R));for(let i=0;i<7;i++){const a=R()*6.283,l=al*(0.5+R()*0.6),c=Math.cos(a),s=Math.sin(a);tvCara("PAS",[[u-s*0.03,v+c*0.03,h],[u+s*0.03,v-c*0.03,h],[u+c*l*0.7,v+s*l*0.7,h+l]],col,{n:[0.2,0.9,0.1],dos:true});}}
/* ---- ventana vertical con alféizar: vidrio oscuro hundido o vitral ---- */
function tvVidrio(u,v,h0,h1,w,yaw,o){
  o=o||{};const c=Math.cos(yaw)*w/2,s=Math.sin(yaw)*w/2,R=aRand((u*71+v*13+h0*7)|0);if(SIN_DIBUJO)return;
  const n=o.n||1;for(let i=0;i<n;i++){if(R()<(o.roto==null?0.22:o.roto))continue;const a=h0+(h1-h0)*i/n+0.04,b=h0+(h1-h0)*(i+1)/n-0.04,q=o.vit;
    tvCara(q==null?"OSC":"VIT",[[u-c,v-s,a],[u+c,v+s,a],[u+c,v+s,b],[u-c,v-s,b]],q==null?TVC.OSC:0xe8e8e8,{dos:q==null,n:[1,0,0.3],uv:q==null?null:(()=>{const k=((q%4)+0.04)/4,e=0.23*Math.min(1,w/2.5),j=R()*0.5,d=(b-a)/8;return [[k,j],[k+e,j],[k+e,j+d],[k,j+d]];})()});}
  for(let i=1;i<n;i++){const y=h0+(h1-h0)*i/n;tvCara("LIS",[[u-c,v-s,y-0.05],[u+c,v+s,y-0.05],[u+c,v+s,y+0.05],[u-c,v-s,y+0.05]],TVC.CR2,{dos:true});}
}
// punto medio y rumbo a la distancia s de un recorrido
function tvEn(P,s){for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=L||i+2===P.length)return [a[0]+(b[0]-a[0])*s/L,a[1]+(b[1]-a[1])*s/L,Math.atan2(b[1]-a[1],b[0]-a[0])];s-=L;}}
const tvLargo=P=>{let s=0;for(let i=0;i+1<P.length;i++)s+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);return s;};
/* ---- ábside: anillo de dos pisos y tambor ---- */
function tvAbside(){
  const vent=[0,7.2,13.8,19.6,24.4],tub=[0,4.8,10.2,15,19.4,23.4]; // ejes de las ventanas, medidos sobre el muro desde el centro
  const A=TVO.ani,ent=[...A.slice(1).reverse().map(p=>[p[0],-p[1]]),...A],La=tvLargo(A);
  const vs=[];for(const s of vent)for(const k of s?[-1,1]:[1]){const w=s<8?0.95:s<20?0.75:0.5;vs.push({s:[La+k*s-w,La+k*s+w],h:[2.4,6.1]});}
  tvPieza("anillo",()=>{
    tvMuro("SIL",ent,0,TVH.ANI,TVC.SIL,vs,{e:0.5,d:-0.25,mi:"LIS",ci:TVC.CRE});
    tvAmbos(()=>{const P=[...A,[29.4,22.4],...TVO.tam.slice().reverse().slice(1)];tvTapa("COB",P,(u,v)=>TVH.ANI+0.42-(tvFuera(u,v)?0.22:0),TVC.COB);tvTapa("LIS",P,TVH.ANI-0.02,TVC.CR2,false);
      for(let i=0;i+1<A.length;i++){const a=A[i],b=A[i+1],o=(p,k)=>[p[0]+(p[0]-26.4)/26.4*k,p[1]+p[1]/26.4*k];tvCara("COB",[[...o(a,0.35),7],[...o(b,0.35),7],[...o(b,0.35),7.22],[...o(a,0.35),7.22]],TVC.CO2,{con:[26.4,0,7]});tvCara("COB",[[...a,7.21],[...b,7.21],[...o(b,0.35),7.2],[...o(a,0.35),7.2]],TVC.COB,{n:[0,1,0]});tvCara("SIL",[[...a,7],[...b,7],[...o(b,0.35),7],[...o(a,0.35),7]],TVC.SI2,{n:[0,-1,0]});}});
  });
  for(const s of vent)for(const k of s?[-1,1]:[1]){const p=tvEn(ent,La+k*s),w=s<8?1.9:s<20?1.5:1;tvVidrio(p[0]+0.2*Math.sin(p[2]),p[1]-0.2*Math.cos(p[2]),2.4,6.1,w,p[2],{n:2,roto:0.3});
    if(!SIN_DIBUJO){const f=tvEn(ent,La+k*s);tvCaja("SIL",f[0]-0.06*Math.sin(f[2]),f[1]+0.06*Math.cos(f[2]),2.2,w+0.5,0.4,0.2,f[2],TVC.SI2,{nc:true,nr:true});
      tvCara("OSC",[[-w/2,-2.3],[w/2,-2.3],[w/2,-1.35],[-w/2,-1.35]].map(([a,h])=>[f[0]+a*Math.cos(f[2])-0.03*Math.sin(f[2]),f[1]+a*Math.sin(f[2])+0.03*Math.cos(f[2]),h]),TVC.OSC,{con:[26.4,0,-2]});}}
  const B=TVO.tam.slice(0,-1),ent2=[...B.slice(1).reverse().map(p=>[p[0],-p[1]]),...B],Lb=tvLargo(B),vt=[];
  for(const s of tub)for(const k of s?[-1,1]:[1]){const w=s<16?0.65:0.3;if(s)vt.push({s:[Lb+k*s-w,Lb+k*s+w],h:[7.7,11.9]});else vt.push({s:[Lb-w,Lb+w],h:[7.7,11.9]});}
  tvPieza("tambor",()=>{
    tvMuro("SIL",ent2,TVH.ANI-0.25,TVH.TAM-0.05,TVC.SIL,vt,{e:0.5,mi:"LIS",ci:TVC.CRE});
    tvAmbos(()=>tvMuro("SIL",[[24.6,21.5],[29.4,22.4]],TVH.ANI-0.25,TVH.TAM-0.05,TVC.SIL,[],{e:0.5,mi:"LIS",ci:TVC.CRE}));
    tvAmbos(()=>{const Q=[...TVO.tam.map(p=>p[0]<27.6?[p[0]+(p[0]-27.75)*0.02,p[1]*1.02]:p),[32.8,16.9],[33,15.3],...TVO.u.slice().reverse()];tvTapa("COB",Q,TVH.TAM+0.25,TVC.COB);tvTapa("LIS",Q,TVH.TAM-0.05,TVC.CR2,false);
      for(let i=0;i+1<B.length;i++){const a=B[i],b=B[i+1],o=p=>[p[0]+(p[0]-27.75)*0.02,p[1]*1.02];tvCara("COB",[[...o(a),TVH.TAM-0.05],[...o(b),TVH.TAM-0.05],[...o(b),TVH.TAM+0.25],[...o(a),TVH.TAM+0.25]],TVC.CO2,{con:[27.75,0,12]});}});
  });
  for(const v of vt){const s=(v.s[0]+v.s[1])/2,p=tvEn(ent2,s);tvVidrio(p[0],p[1],7.7,11.9,v.s[1]-v.s[0],p[2],{n:3,vit:3,roto:0.18});}
}
const tvFuera=(u,v)=>Math.hypot(u-26.4,v)>26||(u>16&&v>24.5);
/* ---- brazos del crucero: bulbos festoneados con ranuras de vitral ---- */
function tvBrazo(){
  const c=TVO.bulbo,H=TVH.BRA,ran=[];
  tvPieza("brazo",()=>{
    for(let i=0;i<5;i++){const a=TV_BRAZO-1.85+0.74*i,P=[];for(let k=0;k<=6;k++){const t=a+0.09+(0.74-0.18)*k/6,r=6+0.38*Math.sin(Math.PI*k/6);P.push([c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)]);}
      tvMuro("SIL",P.reverse(),0,H,TVC.SIL,[],{e:0.5,d:-0.25,mi:"LIS",ci:TVC.CRE,pc:0.6});
      if(i)ran.push(a);}
    tvMuro("SIL",[[29.4,22.4],[26.5,28.6]],0,H,TVC.SIL,[],{e:0.5,mi:"LIS",ci:TVC.CRE});
    tvMuro("SIL",[[26.5,28.6],[c[0]+6*Math.cos(TV_BRAZO+1.76),c[1]+6*Math.sin(TV_BRAZO+1.76)]],0,H,TVC.SIL,[],{e:0.5,mi:"LIS",ci:TVC.CRE});
    tvMuro("SIL",[[40.5,27.2],[c[0]+6*Math.cos(TV_BRAZO-1.76),c[1]+6*Math.sin(TV_BRAZO-1.76)]].reverse(),0,H,TVC.SIL,[],{e:0.5,mi:"LIS",ci:TVC.CRE});
    // puerta del costado hacia la terraza
    tvMuro("SIL",[[40.6,26.9],[41.1,21.7]],0,H,TVC.SIL,[{s:[1.2,4],h:[0,4.6]}],{e:0.6,mi:"LIS",ci:TVC.CRE});
    tvMuro("SIL",[[41.1,21.9],[44.2,17.9]],0,H,TVC.SIL,[],{e:0.6,mi:"LIS",ci:TVC.CRE});
    for(const a of ran){const p=[c[0]+5.75*Math.cos(a),c[1]+5.75*Math.sin(a)];for(const [h0,h1] of [[0,1.4],[13.4,H]])tvCaja("SIL",p[0],p[1],h0,1.15,0.55,h1-h0,a+Math.PI/2,TVC.SI2);tvChoque([[p[0]-0.45,p[1]-0.45],[p[0]+0.45,p[1]-0.45],[p[0]+0.45,p[1]+0.45],[p[0]-0.45,p[1]+0.45]],1.4,13.4);}
    const Q=[[29.4,22.4],[26.5,28.6],...tvBulbo(6.75,2).reverse(),[41,27.4],[41.5,21.9],[44.2,17.9],[44.2,17],[29,17]];
    tvPrisma("COB",Q,H+0.02,H+0.34,TVC.CO2,{nc:true,nr:true,ct:TVC.COB,base:true,mb:"LIS",cb:TVC.CR2});
  });
  for(const a of ran)tvVidrio(c[0]+5.8*Math.cos(a),c[1]+5.8*Math.sin(a),1.4,13.4,1.05,a+Math.PI/2,{n:5,vit:a>TV_BRAZO?2:1,roto:0.15});
}
/* ---- crucero: caja alta con el muro escalonado que recibe el manto ---- */
const TV_ESCAL=[[0,2.3,28.7],[2.3,5.8,28.1],[5.8,8,27.1],[8,10,26.4],[10,12.2,24.9],[12.2,14.7,23.4],[14.7,17.8,21.8]];
function tvCrucero(){
  const H=TVH.CRU;
  tvPieza("crucero",()=>{
    // muro transversal (arco de radio 34,6): vano central, dos menores y el borde de arriba en escalones
    const R=34.6,N=26,P=tvArco(R,-tvAng(R,17.8),tvAng(R,17.8),N),L=tvLargo(P),S=v=>L/2+R*tvAng(R,Math.min(17.8,Math.abs(v)))*Math.sign(v)*(L/2)/(R*tvAng(R,17.8));
    const esc=s=>{const v=Math.abs(R*Math.sin((s-L/2)/R));for(const [a,b,h] of TV_ESCAL)if(v<=b+1e-3){const al=Math.floor((v-a)/((b-a)/2));return h-(al===1&&a>0?0.5:0);}return 21.8;};
    // cada tramo lleva alto parejo: se corta en los escalones
    const cortes=[0,L];for(const [a,b] of TV_ESCAL)for(const v of [a,(a+b)/2])for(const k of v?[-1,1]:[1])cortes.push(S(k*v));cortes.sort((a,b)=>a-b);
    const VA=[{s:[S(-7.3),S(7.3)],h:[0,20.9],arco:14},{s:[S(8.7),S(15.4)],h:[0,14.4],arco:8},{s:[S(-15.4),S(-8.7)],h:[0,14.4],arco:8}];
    for(let i=0;i+1<cortes.length;i++){const a=cortes[i],b=cortes[i+1];if(b-a<0.05)continue;const h=esc((a+b)/2),Q=[tvEn(P,a).slice(0,2)];let s=0;for(let k=0;k+1<P.length;k++){s+=Math.hypot(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1]);if(s>a+0.02&&s<b-0.02)Q.push(P[k+1]);}Q.push(tvEn(P,b).slice(0,2));
      const l=tvLargo(Q);tvMuro("SIL",Q,0,h,TVC.SIL,VA.map(v=>tvVanoTramo(v,a,a+l)),{e:2.6,mi:"LIS",ci:TVC.CRE,pc:1});}
    // costados altos y losa
    tvAmbos(()=>{tvMuro("SIL",[[28.8,17.6],[46,17.6]],TVH.BRA,H+0.6,TVC.SIL,[],{e:0.5,mi:"LIS",ci:TVC.CRE,nc:true});});
    const at=tvArco(22.6,-tvAng(22.6,17.4),tvAng(22.6,17.4),16),ad=tvArco(33.3,tvAng(33.3,17.4),-tvAng(33.3,17.4),16);
    tvPrisma("COB",[...at,...ad],H-0.5,H,TVC.CO2,{nc:true,ct:TVC.COB,base:true,mb:"ART",cb:TVC.CRE});
    // muro del fondo, con el arco del presbiterio: lo corona el borde del segundo manto
    const Rb=22.3,Pb=tvArco(Rb,-tvAng(Rb,17.6),tvAng(Rb,17.6),24),Lb=tvLargo(Pb);
    tvMuro("SIL",Pb,TVH.BRA+0.4,H+0.5,TVC.SIL,[{s:[Lb/2-Rb*tvAng(Rb,14.4),Lb/2+Rb*tvAng(Rb,14.4)],h:[TVH.BRA,26.6],arco:26}],{e:0.6,mi:"LIS",ci:TVC.CRE,nc:true});
  });
}
// recorta un vano con arco a un tramo del muro, conservando su curva (por trozos)
function tvVanoTramo(v,a,b){return {s:[v.s[0]-a,v.s[1]-a],h:v.h,arco:v.arco};}
/* ---- mantos de cobre ---- */
const TV_M2=[[37.5,27.3],[29,23.3],[20.6,19.1],[18,16.6],[16.2,14.4],[15,12.4]]; // clave del segundo manto: u → alto
function tvManto2(d){ // d: espesor hacia adentro
  const C=s=>{const L=[0,0.3,0.58,0.74,0.88,1],k=L.findIndex(x=>s<=x+1e-9),i=Math.max(1,k),t=(s-L[i-1])/(L[i]-L[i-1]),a=TV_M2[i-1],b=TV_M2[i];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
  const U=[[32.6,15.3],...TVO.u.slice().reverse()],LU=tvLargo(U);
  return (s,t)=>{const k=Math.abs(2*s-1),g=s<0.5?-1:1,f=k*Math.PI/2,c=C(t),b=tvEn(U,LU*Math.pow(t,1.15)*0.985),bh=TVH.TAM+(d?-0.5:0.1),sn=Math.sin(f),cs=Math.cos(f);
    return [c[0]+(b[0]-c[0])*sn*sn,g*Math.max(0,b[1]-d*0.05)*sn,bh+(c[1]-d-bh)*Math.pow(cs,0.82)];};
}
function tvMantos(){
  if(SIN_DIBUJO)return;
  const R0=35.9,R1=54.2,a=R=>tvCorta(R,TV_LIM);
  tvPieza("mantos",()=>{
    const fc=d=>(s,t)=>{const R=R0+(R1-R0)*t,k=2*s-1,q=tvR(R,a(R)*k);return [q[0],q[1],tvHC(R)+1.1*Math.pow(Math.abs(k),3)*Math.min(1,t*4)-2*k*k*Math.max(0,1-t*4)-d];};
    const tono=(s,t)=>0.86+0.2*Math.sin(s*23+t*5)*Math.sin(t*17)+0.06;
    tvSup("COB",14,22,fc(0),TVC.COB,{n:[-0.6,0.8,0],uv:[24,34],tono});
    tvSup("ART",12,20,fc(0.9),TVC.CRE,{n:[0.6,-0.8,0],uv:[20,34]});
    // alas
    tvAmbos(()=>{const b=R=>tvAng(R,tvInterp([[35,18.2],[60,27.4]],R)),fl=d=>(s,t)=>{const R=35.9+25.2*t,x=a(R)+(b(R)-a(R))*s,q=tvR(R,x);return [q[0],q[1],tvHL(R)+0.5*s*s-d];};
      tvSup("COB",10,14,fl(0),TVC.COB,{n:[-0.4,0.9,0],uv:[13,30],tono});tvSup("ART",10,14,fl(0.7),TVC.CRE,{n:[0.4,-0.9,0],uv:[12,30]});
      // faldón de afuera hasta el muro
      tvSup("SIL",1,14,(s,t)=>{const R=35.9+25.2*t,q=tvR(R,b(R));return [q[0],q[1],s?tvHL(R)+0.52:Math.min(16.2,tvHL(R))];},TVC.SIL,{con:[50,5,18],uv:[8,30],dos:true,m2:"LIS",c2:TVC.CRE});
      tvSup("COB",1,14,(s,t)=>{const R=35.9+25.2*t,q=tvR(R,b(R)),u=q[0],w=[u,Math.max(q[1]+0.1,TV_LAT(u)+0.3)];return s?[...w,16.1]:[q[0],q[1],16.35];},TVC.COB,{n:[0,1,0],uv:[3,30],dos:true,m2:"LIS",c2:TVC.CRE});});
    const f2=tvManto2(0);tvSup("COB",28,16,f2,TVC.COB,{n:[-0.3,0.9,0],uv:[44,26],tono});
    tvSup("LIS",28,16,tvManto2(0.7),TVC.CRE,{n:[0.3,-0.9,0],uv:[40,26]});
    // lucarna entre la losa del crucero y el borde del manto: paños de vitral con huecos
    tvSup("VIT",24,1,(s,t)=>{const q=f2(0.12+0.76*s,0),h=Math.max(TVH.CRU,q[2]-0.7);return [q[0]-0.15,q[1],t?h:Math.min(h,TVH.CRU)];},0xd8d8e8,{n:[1,0,0],uv:[12,1.5],salta:i=>i%7===3||i===12});
    // canto del arco, hacia el crucero
    const g2=tvManto2(0.7);tvSup("SIL",28,1,(s,t)=>(t?f2:g2)(s,0),TVC.SIL,{n:[1,0,0],uv:[44,0.8],dos:true});
  });
}
/* ---- muros entre la nave central y las alas: gran arco y paño hasta el manto ---- */
function tvIntermedio(){
  tvPieza("muro nave",()=>{const a=[49.7,TV_LIM(49.7)],b=[67.4,TV_LIM(67.4)],L=Math.hypot(b[0]-a[0],b[1]-a[1]),hs=s=>{const t=s/L,u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t;return tvHC(Math.hypot(u-TV_C,v))+1.2;};
    tvMuro("SIL",[a,b],0,hs,TVC.SIL,[{s:[0.6,L-0.5],h:[0,22.8],arco:17}],{e:0.8,mi:"LIS",ci:TVC.CRE,paso:1.4});});
}
/* ---- alas: muro exterior, fachada con puerta y cuatro terrazas de ventanas ---- */
const TV_TER=[[65.6,16.2,20.7,30.4],[64.6,20.7,25.2,29.4],[63.6,25.2,29.7,28.4],[62.6,29.7,34.1,27.4]]; // radio, alto inferior y superior, v exterior
function tvAla(){
  const ang=(R,v)=>tvAng(R,v);
  tvPieza("muro ala",()=>{
    const P=[[43.9,17.8],[69.5,30.6],[73.4,30.9]],nich=[9.2,17.3,25.4].map(s=>({s:[s-0.55,s+0.55],h:[1.6,13.4]}));
    tvMuro("SIL",P,0,16.1,TVC.SIL,nich,{e:0.6,mi:"LIS",ci:TVC.CRE});
    nich.forEach((n,i)=>{const p=tvEn(P,(n.s[0]+n.s[1])/2);tvVidrio(p[0],p[1],1.6,13.4,1.1,p[2],{n:5,vit:i,roto:0.14});});
  });
  // fachada: cuatro marcos que se abren hacia afuera
  tvPieza("fachada ala",()=>{
    const c=tvAng(64,23.5);
    [[62.9,2.2,8.6],[64.1,2.8,9.2],[65.3,3.4,9.8],[66.4,4,10.4]].forEach(([R,w,h],i)=>{const a0=ang(R,i?17.9:16.6),a1=ang(R,30.9),P=tvArco(R,a0,a1,8),L=tvLargo(P),s=(c-a0)*R;
      tvMuro("SIL",P.slice().reverse(),0,i===3?16.2:15.7,TVC.SIL,[{s:[L-s-w,L-s+w],h:[0,h]}],{e:1.2,mi:i?"SIL":"LIS",ci:i?TVC.SIL:TVC.CRE});});
    tvPrisma("SIL",[...tvArco(67.4,ang(67.4,17.9),ang(67.4,31.4),8),...tvArco(62.2,ang(62.2,31.2),ang(62.2,17.6),8)],15.75,16.2,TVC.SI2,{nc:true,nr:true,base:true});
  });
  for(const [R,h0,h1,vx] of TV_TER)tvPieza("terraza alta",()=>{
    const a0=ang(R,17.4),a1=ang(R,vx),P=tvArco(R,a1,a0,10),L=tvLargo(P),n=5,w=L/n,va=[];for(let i=0;i<n;i++)va.push({s:[i*w+0.32,(i+1)*w-0.32],h:[h0+0.75,h1-0.8]});
    tvMuro("SIL",P,h0+0.02,h1-0.35,TVC.SIL,va,{e:0.4,mi:"LIS",ci:TVC.CRE,nc:true});
    va.forEach((v,i)=>{const p=tvEn(P,(v.s[0]+v.s[1])/2);tvVidrio(p[0],p[1],v.h[0],v.h[1],v.s[1]-v.s[0],p[2],{n:1,vit:(i+(h0|0))%4,roto:0.2});});
    tvMuro("SIL",[tvR(R,a1),tvR(R-5,tvAng(R-5,vx-1.8))].reverse(),h0+0.02,h1-0.35,TVC.SIL,[],{e:0.4,mi:"LIS",ci:TVC.CRE,nc:true});
    tvPrisma("SIL",[...tvArco(R+0.6,ang(R+0.6,17.4),ang(R+0.6,vx+0.45),8),...tvArco(R-1.4,ang(R-1.4,vx+0.2),ang(R-1.4,17.4),8)],h1-0.35,h1,TVC.SI2,{nc:true,nr:true,base:true});
  });
}
