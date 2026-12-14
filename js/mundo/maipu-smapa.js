/* Metrorunners · js/mundo/maipu-smapa.js — la oficina del agua en la esquina de Alberto Llona (silueta 57 de la Plaza de Maipú real), hecha a mano.
   Fuentes (dic. 2026): fotos públicas de la fachada poniente, del costado oriente y del hall de atención (Wikimedia Commons), y satélite.
   Tres pisos: zócalo, vidrio corrido y viga de hormigón abajo; arriba, celosía metálica que dobla las esquinas.
   Del segundo y el tercer piso no hay fotos: la mitad sur del segundo es una oficina común; el resto quedó derrumbado.
   Marco: a = al oriente (0 a 17,1), b = al sur (0 a 40,6), desde la esquina norponiente (maipu-oriente-base.js). Muebles: maipu-smapa-interior.js.
   Nada de marcas: los letreros van en blanco. Script clásico: el orden de carga de index.html importa. */
"use strict";
const SM={W:17.1,L:40.6,F:[0.15,4.65,8.15],T:11.65,HUECO:[1.1,31.1,4.4,36.3],VACIO:[7.2,35.2,16.2,39.7]};
const SMC={horm:C3(0xb3a899),hormO:C3(0x968c80),blanco:C3(0xe6e4de),gris:C3(0xa3a5a6),claro:C3(0xc9c7c0),metal:C3(0xc4c1b9),metalO:C3(0x83817c),vidrio:C3(0x9dbcb8),
  azul:C3(0x1f6fb0),celeste:C3(0x1a8aa8),rojo:C3(0x7c2823),persiana:C3(0x8fa6a2),negro:C3(0x1d1e20),oscuro:C3(0x34373a)};
// vanos de los pisos altos: cada 6,3 m, cinco paños entre machones
const SM_VANOS=[0,1,2,3,4,5].map(i=>[1.6+i*6.3,7.2+i*6.3]);
function smapaConstruir(){
  orEdificio({id:57,x:180.0,z:-71.0,W:SM.W,L:SM.L,alto:SM.T,kind:"ofi",fuera:smFuera,lejos:smLejos,dentro:smDentro,dia:(x,y,z)=>y>SM.F[1]?0.6:x<184?0.85:z>-38?0.8:0.45,
    botin:[{id:"sm-caja",rotulo:"CAJAS",a:14.6,b:17,y:SM.F[0],tabla:"civic"},{id:"sm-cocina",rotulo:"COCINA",a:15.9,b:6.9,y:SM.F[0],tabla:"civilian"},{id:"sm-of",rotulo:"OFICINA",a:15.2,b:20.2,y:SM.F[1],tabla:"civic"}]});
}
/* ---- lo que siempre se ve ---- */
function smFuera(){const C=SMC,{W,L,F}=SM,R=aRand(5701);
  // zócalo, pilares de esquina y viga de hormigón
  orBC("conc",0,0.55,0.28,L-0.55,0,1.05,C.horm);orB("conc",-0.03,0.55,0,L-0.55,0.42,0.46,C.hormO);
  for(const b of [0,L-0.55])orBC("conc",0,b,0.6,b+0.55,0,3.9,C.horm);
  orBC("conc",0,0,0.5,L,3.9,4.65,C.horm);orBC("conc",W-0.3,0,W,L,3.9,4.65,C.horm);orBC("conc",0.5,0,W-0.3,0.3,3.9,4.65,C.horm);orBC("conc",0.5,L-0.3,W-0.3,L,3.9,4.65,C.horm);
  for(let b=3.4;b<L;b+=6.3)orCara("conc","w",-0.006,b,b+0.03,3.9,4.65,C.hormO);
  // ventanal del primer piso: paños de 1,35 m sin marco; algunos rotos, con vidrio en los bordes
  const N=29,p=(L-1.1)/N,roto=new Set([3,4,9,15,16,17,23]);
  for(let i=0;i<N;i++){const b=0.55+i*p;
    if(!roto.has(i))orCara("glass","w",0.12,b+0.008,b+p-0.008,1.05,3.9,C.vidrio);
    else for(let j=0;j<5;j++){const q=R(),s=0.12+R()*0.5,t=b+q*(p-0.3),y=j<3?1.05:3.9,v=j<3?1:-1;lq("glass",[0.12,y,t],[0.12,y,t+0.2+R()*0.1],[0.12,y+v*s,t+R()*0.25],[0.12,y+v*s*0.8,t+0.02],C.vidrio);}
    orB("met",0.1,b-0.006,0.2,b+0.006,1.05,3.9,C.metalO);
    if(i%4===0&&i)acylL("met",0.36,1.05,b,0.045,2.85,8,C.metal,false);}
  orCol(0.06,0.55,0.2,L-0.55,1.05,3.9);
  // norte: muro blanco con ventana angosta, bajada de agua y puerta de servicio trabada
  orMuro("pint","n",0,0.6,W-0.3,0,3.9,[[1.2,2,0.7,3.4]],C.blanco,0.3);orCara("glass","n",0.12,1.2,2,0.7,3.4,C.vidrio);orCol(1.2,0.05,2,0.25,0.7,3.4);
  for(const a of [1.2,1.96])orB("met",a,0.02,a+0.04,0.2,0.7,3.4,C.oscuro);orB("met",1.2,0.02,2,0.2,2,2.05,C.oscuro);
  acylL("zinc",0.85,0,-0.07,0.05,3.9,8,C.claro,false);orB("zinc",0.72,-0.16,0.98,-0.01,3.7,3.95,C.claro);
  orB("met",12,-0.05,13,-0.005,0.1,2.25,C.rojo);orB("met",11.94,-0.03,13.06,0,0.1,2.31,C.oscuro);orB("cromo",12.1,-0.11,12.14,-0.05,1.05,1.2,C.metal);
  // oriente: hormigón ciego con celosías altas de ventilación
  const alto=[];for(let b=3;b<L-4;b+=6.3)alto.push([b,b+3.6,3,3.5]);
  orMuro("conc","e",W,0,L,0,3.9,alto,C.horm,0.3);
  for(const [b0,b1,y0,y1] of alto){for(let y=y0+0.04;y<y1-0.03;y+=0.1)orB("met",W-0.16,b0,W-0.06,b1,y,y+0.03,C.metalO);orCara("dark","e",W-0.2,b0,b1,y0,y1,C.negro);orCol(W-0.25,b0,W-0.05,b1,y0,y1);}
  for(let b=2;b<L;b+=3.15)orCara("conc","e",W+0.005,b,b+0.02,0,3.9,C.hormO);
  // sur: entrada del público, con la puerta corredera trabada a medio abrir
  orMuro("conc","s",L,0.6,W-0.3,0,3.9,[[0.9,6.3,1.05,3.6],[6.9,10.5,0,3.3],[11.1,16.2,1.05,3.6]],C.horm,0.3);
  for(const [a0,a1] of [[0.9,6.3],[11.1,16.2]]){for(let i=0;i<4;i++){const q=(a1-a0)/4;if(!(a0>5&&i===1))orCara("glass","s",L-0.14,a0+q*i,a0+q*(i+1),1.05,3.6,C.vidrio);orB("met",a0+q*i-0.02,L-0.2,a0+q*i+0.02,L-0.08,1.05,3.6,C.oscuro);}orCol(a0,L-0.2,a1,L-0.08,1.05,3.6);}
  orB("met",6.96,L-0.24,10.44,L-0.06,2.45,2.6,C.oscuro);orCara("glass","s",L-0.14,6.96,10.44,2.6,3.3,C.vidrio);for(const a of [6.9,10.44])orBC("met",a,L-0.24,a+0.06,L-0.06,0,3.3,C.oscuro);orCol(6.96,L-0.2,10.44,L-0.08,2.45,3.3);
  for(const [a0,a1] of [[6.97,7.85],[9.45,10.43]]){const c=0.16;orB("glass",a0+0.05,L-c-0.02,a1-0.05,L-c,0.25,2.44,C.vidrio);for(const a of [a0,a1-0.05])orB("met",a,L-c-0.04,a+0.05,L-c+0.02,0.15,2.44,C.oscuro);orB("met",a0+0.05,L-c-0.04,a1-0.05,L-c+0.02,0.15,0.25,C.oscuro);orCol(a0,L-c-0.04,a1,L-c+0.02,0.15,2.45);}
  // repisa sobre la viga, muro de los pisos altos con sus ventanas
  orPlano("conc",0,0,0.95,L,4.655,true,C.hormO);orPlano("conc",W-0.95,0,W,L,4.655,true,C.hormO);orPlano("conc",0.95,L-0.95,W-0.95,L,4.655,true,C.hormO);
  for(const y of [F[1],F[2]]){const ya=y+0.95,yb=y+2.75,H=SM_VANOS.map(v=>[v[0],v[1],ya,yb]),Y1=y+3.5;
    orMuro("stuc","w",0.9,0.35,L-0.9,y,Y1,H,C.horm,0.22);orMuro("stuc","e",W-0.9,0.35,L-0.9,y,Y1,H,C.horm,0.22);
    const HN=[[6.4,10.2,ya,yb],[11.2,15,ya,yb]],HS=[[2.2,7.4,ya,yb],[8.2,14.6,ya,yb]];
    orMuro("stuc","n",0.35,1.12,W-1.12,y,Y1,HN,C.horm,0.22);orMuro("stuc","s",L-0.9,1.12,W-1.12,y,Y1,HS,C.horm,0.22);
    for(const [s,c,V] of [["w",0.98,H],["e",W-0.98,H],["n",0.43,HN],["s",L-0.98,HS]])V.forEach(([t0,t1])=>{const n=Math.round((t1-t0)/1.12),q=(t1-t0)/n;
      for(let j=0;j<n;j++){if(R()<0.13)continue;orCara("glass",s,c,t0+q*j,t0+q*(j+1),ya,yb,C.vidrio);}
      const hz=s==="n"||s==="s",M=(u0,u1,h0,h1)=>hz?orB("met",u0,c-0.04,u1,c+0.04,h0,h1,C.metalO):orB("met",c-0.04,u0,c+0.04,u1,h0,h1,C.metalO);
      for(let j=0;j<=n;j++)M(Math.max(t0,t0+q*j-0.02),Math.min(t1,t0+q*j+0.02),ya+0.05,yb-0.05);M(t0,t1,ya,ya+0.05);M(t0,t1,yb-0.05,yb);
      if(hz)orCol(t0,c-0.05,t1,c+0.05,ya,yb);else orCol(c-0.05,t0,c+0.05,t1,ya,yb);
      // tercer piso y mitad norte del segundo: persianas abajo (adentro está derrumbado)
      if(y>F[1]||s==="n"||(!hz&&t0<13)){const d=s==="w"||s==="n"?0.08:-0.08;for(let j=0;j<n;j++){const baja=ya+(R()<0.3?R()*1.1:0);orCara("pytab",s,c+d,t0+q*j+0.03,t0+q*(j+1)-0.03,baja,yb,cmul(C.persiana,0.75+R()*0.3));}orCara("dark",s,c+d*1.5,t0,t1,ya,yb,C.negro);}
    });}
  smCelosia(R);
  // techo: losa con alero, plancha y la caja de la escalera
  orBC("conc",0,0,W,L,11.65,11.85,C.horm);orPlano("stuc",0.02,0.02,W-0.02,L-0.02,11.856,true,C.claro);orPlano("zinc",1.1,1.1,W-1.1,L-1.1,11.864,true,C3(0xb0a89c));
  orBC("stuc",1.6,29.6,5.4,37.4,11.85,14.3,C.blanco);orB("conc",1.5,29.5,5.5,37.5,14.3,14.42,C.claro);orB("met",5.4,32,5.45,32.95,11.9,13.95,C.oscuro);
  orBC("met",9.2,4.4,10.6,5.8,11.85,12.75,C.metal);orB("zinc",8.6,2.2,9.2,5,11.85,12.2,C.metal);
  // reja roja del paso norte: una hoja abierta
  const reja=(a0,b0,a1,b1,K)=>{K=K||C.rojo;const n=Math.round(Math.hypot(a1-a0,b1-b0)/0.13);for(let i=0;i<=n;i++){const t=i/n;aseg("met",[a0+(a1-a0)*t,0.12,b0+(b1-b0)*t],[a0+(a1-a0)*t,2.3,b0+(b1-b0)*t],0.022,K);}
    for(const y of [0.25,2.2])aseg("met",[a0,y,b0],[a1,y,b1],0.04,K);orCol(Math.min(a0,a1)-0.03,Math.min(b0,b1)-0.03,Math.max(a0,a1)+0.03,Math.max(b0,b1)+0.03,0,2.3);};
  reja(0.3,-1.5,0.3,-0.05);reja(0.35,-3.05,1.75,-3.05);
  // reja celeste delante de la fachada, con un paño botado (Street View, 2025)
  for(let b=0.6;b<38;b+=2.5)if(Math.abs(b-18)>1.3){reja(-1.25,b,-1.25,b+2.5,C3(0x4f86b4));aseg("met",[-1.25,0.1,b],[-1.25,2.45,b],0.07,C3(0x4f86b4));}
  // vereda: bolardos de hormigón, uno volcado, y tiras de celosía caídas
  for(let i=0;i<14;i++){const b=1.6+i*2.75;if(i===6)orEn(-4.3,b,0.6,0.15,()=>orBC("conc",0,0,0.75,0.26,0.15,0.41,C.claro));else{acylL("conc",-4.6,0.15,b,0.13,0.72,12,C.claro,true);orCol(-4.73,b-0.13,-4.47,b+0.13,0.15,0.87);}}
  for(let i=0;i<7;i++){const b=14+R()*6,a=-0.5-R()*1.6;orEn(a,b,1.2+R()*0.7,0.15,()=>aseg("met",[0,0.04+i*0.012,0],[1.2+R()*1.4,0.05+i*0.02,0],0.05,C.metalO));}
}
// celosía de tiras horizontales cada 17 cm, con sus montantes; un boquete en la fachada poniente y tiras colgando alrededor
function smCelosia(R){const C=SMC,{W,L}=SM,y0=4.8,y1=11.5,P=0.17,N=Math.floor((y1-y0)/P);
  const tira=(s,c,t0,t1,y)=>{const o=s==="w"||s==="n"?c:c-0.09;if(s==="n"||s==="s")orB("met",t0,o,t1,o+0.09,y,y+0.045,C.metal,s==="n"?19:35);else orB("met",o,t0,o+0.09,t1,y,y+0.045,C.metal,s==="w"?49:50);};
  const hoyo=(b,y)=>Math.hypot((b-16.8)/3.1,(y-7.6)/1.9)<1;
  for(const [s,c,t0,t1] of [["w",0.02,0,L],["n",0.02,0.12,5.6],["s",L-0.02,0.12,W-0.12],["e",W-0.02,0,L]]){const n=Math.max(1,Math.round((t1-t0)/4.05)),q=(t1-t0)/n,hz=s==="n"||s==="s";
    for(let k=0;k<=N;k++){const y=y0+k*P;for(let i=0;i<n;i++){const a=t0+q*i,b=a+q;
      if(R()<0.035){if(R()<0.4&&s==="w")aseg("met",[c-0.03,y,a],[c-0.12,y-0.5-R()*1.3,a+q*0.9],0.05,C.metalO);continue;}
      if(s!=="w"){tira(s,c,a,b,y);continue;}
      let m=null;const M=12;for(let j=0;j<=M;j++){const t=a+q*j/M,ok=j<M&&!hoyo(t+q/M/2,y);if(ok&&m===null)m=t;if(!ok&&m!==null){tira(s,c,m,t,y);m=null;}}}}
    const v=Math.round((t1-t0)/1.35),e=s==="w"||s==="n"?c+0.1:c-0.13;
    for(let i=0;i<=v;i++){const t=Math.min(t1-0.04,t0+(t1-t0)*i/v);
      if(s==="w"&&Math.abs(t-16.8)<2){orB("met",e,t,e+0.03,t+0.04,y0-0.1,5.6,C.metalO);orB("met",e,t,e+0.03,t+0.04,9.5,y1+0.15,C.metalO);continue;}
      if(hz)orB("met",t,e,t+0.04,e+0.03,y0-0.1,y1+0.15,C.metalO);else orB("met",e,t,e+0.03,t+0.04,y0-0.1,y1+0.15,C.metalO);}
    // escuadras que la sostienen desde el muro
    for(const y of [4.75,8.15,11.35]){if(hz)for(let t=t0+1;t<t1-1;t+=2.7)orB("met",t,s==="n"?c+0.1:L-0.9,t+0.05,s==="n"?0.35:c-0.1,y,y+0.05,C.metalO);
      else for(let t=t0+1.35;t<t1-1;t+=2.7)orB("met",s==="w"?c+0.1:W-0.9,t,s==="w"?0.9:c-0.1,t+0.05,y,y+0.05,C.metalO);}
    if(hz)orCol(t0,s==="n"?0:L-0.14,t1,s==="n"?0.14:L,4.65,11.65);else orCol(s==="w"?0:W-0.14,t0,s==="w"?0.14:W,t1,4.65,11.65);}
  for(let i=0;i<9;i++){const b=13.6+R()*6.4,y=8.2+R()*1.3;aseg("met",[0.02,y,b],[-0.1-R()*0.35,y-0.7-R()*1.3,b+(R()-0.5)*1.5],0.045,C.metalO);}}
/* ---- de lejos: interior simulado detrás de los vidrios ---- */
function smLejos(){const {W,L,F}=SM;let sd=5700;orFalso("w",0.2,0.6,L-0.6,1.05,3.9,5,sd++);orFalso("s",L-0.2,0.9,6.3,1.05,3.6,4,sd++);orFalso("s",L-0.21,6.97,10.43,0.2,3.3,5,sd++);orFalso("s",L-0.2,11.1,16.2,1.05,3.6,4,sd++);
  for(const [b0,b1] of SM_VANOS)if(b0>13){orFalso("w",1.1,b0,b1,F[1]+0.95,F[1]+2.75,5,sd++);orFalso("e",W-1.1,b0,b1,F[1]+0.95,F[1]+2.75,5,sd++);}
  for(const [a0,a1] of [[2.2,7.4],[8.2,14.6]])orFalso("s",L-1.1,a0,a1,F[1]+0.95,F[1]+2.75,5,sd++);}
