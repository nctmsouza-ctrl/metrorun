/* Metrorunners · js/mundo/maipu-templo-ruina.js — viste el interior del Templo Votivo como quedó: saqueado, con gente que vivió adentro y con
   lo que botó el terremoto. Usa las piezas de maipu-templo-enseres.js. Coordenadas locales [u,v,h]. Script clásico. */
"use strict";
/* ---- alfombra roja: del portal al altar, arrollada y rasgada por tramos ---- */
function tvAlfombra(){
  if(SIN_DIBUJO)return;const R=aRand(301),c=0x7a2420,c2=0x68201c,w=1.15;
  const tira=(a,b,h)=>{const n=Math.max(1,Math.round((b-a)/0.8));for(let i=0;i<n;i++){const x=a+(b-a)*i/n,y=a+(b-a)*(i+1)/n;tvTapa("LIS",[[x,-w],[y,-w],[y,w],[x,w]],h,i%2?c:c2);}for(const s of [-1,1])tvTapa("LIS",[[a,s*w-0.05],[b,s*w-0.05],[b,s*w+0.05],[a,s*w+0.05]],h+0.004,0xa08040);};
  tira(34.35,37.05,TVP+0.012);for(let k=1;k<=5;k++){const u=TV_C+22.3+0.42*(k-1),h=TVP-0.16*k;tvCara("LIS",[[u+0.02,-w,h],[u+0.02,w,h],[u+0.02,w,h+0.172],[u+0.02,-w,h+0.172]],c2,{n:[1,0,0]});if(k<5)tira(u,u+0.43,h+0.012);}
  tira(38.75,47.2,0.026);tira(50,61.5,0.026);tira(66.4,79.2,0.026);
  // bordes rasgados y el tramo que arrancaron, hecho un rollo
  for(const [u,s] of [[47.2,1],[50,-1],[61.5,1],[66.4,-1]]){const P=[[u,-w]];for(let i=0;i<=8;i++)P.push([u+s*(0.1+R()*0.6),-w+2*w*i/8]);P.push([u,w]);tvTapa("LIS",P,0.025,c);}
  tvPieza("rollo",()=>{tvBarra("LIS",[64.3,-1.25,0.2],[65,1.05,0.2],0.2,c,12);tvBarra("LIS",[64.29,-1.27,0.2],[64.31,-1.2,0.2],0.14,0x3a1410,10);});
}
/* ---- piso: polvo, manchas, papeles, vidrio y ceniza ---- */
function tvSucio(){
  if(SIN_DIBUJO)return;const R=aRand(404),man=(u,v,r,h,c)=>{const P=[],g=R()*6;for(let i=0;i<11;i++){const a=i/11*6.283,q=r*(0.6+R()*0.6);P.push([u+q*Math.cos(a+g),v+q*Math.sin(a+g)]);}if(P[0])tvTapa("PIS",P.sort((a,b)=>Math.atan2(a[1]-v,a[0]-u)-Math.atan2(b[1]-v,b[0]-u)),h,c);};
  const en=()=>{if(R()<0.3){const a=R()*6.283,q=Math.sqrt(R())*5,s=R()<0.5?-1:1;if(R()<0.5)return [34.5+q*Math.cos(a)*0.9,s*(27+q*Math.sin(a)*1.3)];return [40.6+R()*5.5,s*(1.6+R()*13)];}for(;;){const u=42+R()*40,v=(R()-0.5)*56,a=Math.abs(v);if(u<68?a<TV_LAT(u)-1.2:a<12.5)return [u,v];}};
  for(let i=0;i<64;i++){const [u,v]=en();if(Math.abs(v)<2.6)continue;man(u,v,0.5+R()*1.5,0.014+i*0.00025,[0x7e776a,0x8c8474,0x6c6658,0xb0a894][i%4]);}
  for(let i=0;i<9;i++)man(24+R()*11,(R()-0.5)*20,0.4+R()*0.8,TVP+0.01+i*0.0005,[0x7e776a,0x6c6658][i%2]);
  tvAire(()=>{for(let i=0;i<520;i++){const [u,v]=en(),k=R(),h=0.03+R()*0.02,y=R()*6,g=tvGira(u,v,y),a=k<0.5?0.09:0.12,b=k<0.5?0.13:0.085;tvCara("LIS",[[...g(-a,-b),h],[...g(a,-b),h+R()*0.05],[...g(a,b),h],[...g(-a,b),h+R()*0.05]],k<0.5?[0xd8d4c4,0xc4bca4][i%2]:i%9===0?0x7a4038:i%9===4?0x44506a:[0xb8ac90,0xccc6b4][i%2],{n:[0,1,0]});}
    // vidrio bajo los vitrales y al pie del portal
    const vid=(u,v,r,n)=>{for(let i=0;i<n;i++){const x=u+(R()-0.5)*r*2,z=v+(R()-0.5)*r,y=R()*6,s=0.04+R()*0.12;tvCara("VIT",[[x,z,0.04],[x+s*Math.cos(y),z+s*Math.sin(y),0.035],[x+s*Math.cos(y+1),z+s*Math.sin(y+1),0.05]],0xe8e8f0,{n:[0,1,0],uv:[[0.1+i%4*0.25,0.2],[0.14+i%4*0.25,0.2],[0.14+i%4*0.25,0.24]]});}};
    tvAmbos(()=>{for(const s of [9.2,17.3,25.4]){const q=tvEn([[43.9,17.8],[69.5,30.6]],s);vid(q[0]+0.4,q[1]-1.1,0.9,26);}const c=TVO.bulbo;for(let i=1;i<5;i++){const a=TV_BRAZO-1.85+0.74*i;vid(c[0]+4.9*Math.cos(a),c[1]+4.9*Math.sin(a),0.7,18);}vid(81.6,4.2,1.2,30);vid(78.6,9,2,30);});});
}
/* ---- libros de misa y cascotes chicos entre las bancas ---- */
function tvMenudo(){
  if(SIN_DIBUJO)return;const R=aRand(808);for(let i=0;i<150;i++){const u=48+R()*20,v=(R()-0.5)*50;if(Math.abs(v)<2.4||Math.abs(v)>TV_LAT(u)-1.2||(u<51&&Math.abs(v)>6.8)||Math.abs(Math.abs(v)-TV_LIM(u))<0.8)continue;const y=R()*3,k=R();
    if(k<0.4){tvCaja("LIS",u,v,0.015,0.2,0.14,0.035,y,[0x3a2420,0x20303a,0x4a1c1c][i%3],{nc:true,nr:true});tvCaja("LIS",u,v,0.02,0.185,0.145,0.025,y,0xc8c0a8,{nc:true,nr:true});}else{const s=0.06+R()*0.16;tvCaja("SIL",u,v,0,s,s*0.8,s*0.6,y,k<0.7?TVC.CR2:TVC.SI2,{nc:true,nr:true});}}
}
/* ---- zócalo azul grisáceo de todos los pilares ---- */
function tvZocalos(){
  const z=P=>tvPrisma("LIS",P,0,3.5,TVC.ZOC,{nc:true,nr:true,tapa:true});
  tvAmbos(()=>{for(const [a,b] of [[7.36,8.66],[15.44,17.75]]){const q=(R,v,k)=>tvR(R,tvAng(R,v)+k);z([q(33.26,a,-0.001),q(33.26,b,0.001),q(35.94,b,0.001),q(35.94,a,-0.001)]);}
    z([[67.15,10.15],[69.55,10.15],[69.55,14.1],[67.15,14.1]]);});
}
/* ---- presbiterio: sede, sillas, candelabros, mantel, banderas y flores ---- */
function tvVestirAltar(){
  const R=aRand(51);
  if(!SIN_DIBUJO){tvSup("LIS",10,6,(s,t)=>{const x=(t-0.5)*3.0,v=-1.7+2.6*s,b=Math.abs(x)>1.12;return [31.4+(b?Math.sign(x)*(1.13+0.02*Math.sin(s*30)):x),v,TVP+1.205-(b?(Math.abs(x)-1.12)*(1.5+0.8*Math.sin(s*7)):0)];},0xc8c0ac,{n:[0,1,0],uv:[3,3],dos:true});tvVelas(31.4,1.3,TVP+1.21,12,0.35,R);tvVelas(31.2,-2.15,TVP+0.18,16,0.3,R);tvVelas(33.6,0.5,TVP+0.18,14,0.5,R);}
  for(const [u,v,c,y] of [[29.6,2.35],[29.6,-2.35],[33.7,2.35],[34.9,-3.1,1,0.7]])tvCandelabro(u,v,c?TVP+0.01:TVP+0.17,1.35,c,y);
  // sede de tres asientos y la hilera de sillas
  tvPieza("sede",()=>{const u=25.2,v=-6.6,y=-1.2,g=tvGira(u,v,y);tvCaja("MAD",u,v,TVP,2.9,1.1,0.16,y,TVC.MAD,{tag:"f"});for(const a of [-0.95,0,0.95]){const H=a?1.1:1.5;tvP("MAD",g,a,-0.05,TVP+0.16,0.72,0.6,0.42,y,0x5a3a22);tvP("LIS",g,a,0,TVP+0.58,0.6,0.5,0.07,y,0x7a2a24);tvP("MAD",g,a,-0.34,TVP+0.16,0.72,0.08,H,y,0x5a3a22);for(const k of [-0.34,0.34])tvP("MAD",g,a+k,-0.05,TVP+0.58,0.06,0.56,0.24,y,0x6e4a2c);}const b=g(0,-0.1);tvTope(b[0],b[1],TVP+0.16,2.7,0.7,1.1,y);});
  for(let i=0;i<5;i++)tvSilla(28.6+i*0.85,9.2+i*0.35,TVP,-Math.PI+0.35+(i===2?0.5:0),{caida:i===1||i===3});for(let i=0;i<4;i++)tvSilla(29.4+i*0.9,-9.4-i*0.35,TVP,-0.35+(i===3?0.7:0),{caida:i===2});
  // ambón: libro abierto y micrófono · cirio pascual caído
  if(!SIN_DIBUJO){const g=tvGira(33.2,5.2,0.4);tvCara("LIS",[[...g(-0.3,-0.22),TVP+1.17],[...g(0.3,-0.22),TVP+1.17],[...g(0.3,0.22),TVP+1.3],[...g(-0.3,0.22),TVP+1.3]],0xe0d8c0,{dos:true});tvBarra("MET",[...g(0.2,0.25),TVP+1.15],[...g(0.1,-0.05),TVP+1.55],0.012,0x202020,5);tvBarra("LIS",[35.2,5.6,TVP+0.08],[36,7,TVP+0.07],0.06,0xe4dcc4,9);tvBarra("MET",[35.0,5.2,TVP+0.14],[35.02,5.24,TVP+0.14],0.17,0xa08040,10);}
  // banderas de colores lisos en abanico, a los dos lados del retablo
  tvAmbos(s=>{const P=TVO.u.slice(3),L=tvLargo(P),C=[[0xa83028,0xd8d4c8,0x2c4a8a],[0x2c6a44,0xd8d4c8,0xa83028],[0xd0a830,0x2c4a8a,0xa83028],[0x5a8ab8,0xd8d4c8,0x5a8ab8],[0xd8d4c8,0xa83028,0xd8d4c8],[0xd0a830,0x2c6a44,0xa83028]];
    for(let i=0;i<10;i++){const q=tvEn(P,0.9+i*(L-1.8)/9),y=q[2],n=[Math.sin(y),-Math.cos(y)],t=[Math.cos(y),Math.sin(y)],k=R(),b=[q[0]+n[0]*0.1,q[1]+n[1]*0.1,6.15],rota=k<0.2;
      tvAire(()=>{const e=[b[0]+n[0]*1.1+t[0]*0.35,b[1]+n[1]*1.1+t[1]*0.35,b[2]+(rota?-1.2:2.7)];tvBarra("MAD",b,e,0.028,0x3a2a1e,5);tvBarra("MET",[b[0]-n[0]*0.12,b[1]-n[1]*0.12,b[2]-0.25],[b[0]+n[0]*0.08,b[1]+n[1]*0.08,b[2]+0.1],0.05,0x2c2a28,5);if(rota||SIN_DIBUJO)return;
        const c=C[(i+(s>0?0:3))%6],l=1.35+R()*0.35,f=R()*6;for(let z=0;z<3;z++)tvSup("LIS",2,6,(a,w)=>{const x=0.38+(z+a)/3*0.6,o=0.06*Math.sin(w*5+x*9+f)*w;return [b[0]+(e[0]-b[0])*x+t[0]*(0.1*w+o),b[1]+(e[1]-b[1])*x+t[1]*(0.1*w+o),b[2]+(e[2]-b[2])*x-w*l*(0.75+0.25*Math.sin(x*11+f))];},c[z],{dos:true,uv:[0.4,1.5]});});}});
  for(const [u,v,x] of [[17.9,2.9],[17.8,-2.8],[18.6,3.6,1],[28.3,3.2],[28.4,-3.3,1],[36,-4.2],[35.9,3.4,1]])tvFlores(u,v,u<20?TVP+0.48*(u<17.5?1:0):TVP,R,x);
}
/* ---- naves: confesionarios, Vía Crucis, lienzos, lámparas y reclinatorios ---- */
function tvVestirNaves(){
  const P=[[43.9,17.8],[69.5,30.6]],y=Math.atan2(12.8,25.6);
  tvAmbos(s=>{const en=(x,k)=>{const q=tvEn(P,x);return [q[0]+Math.sin(y)*k,q[1]-Math.cos(y)*k];};
    [13.2,21.3].forEach((x,i)=>{const q=en(x,0.98);tvConfesionario(q[0],q[1],y+Math.PI,(i+(s>0?0:1))%2===0);});
    [3.2,5.2,7.2,10.9,15.4,18.9,23.6].forEach((x,i)=>{const q=en(x,0.47),n=i+(s>0?0:7);tvEstacion(q[0],q[1],y+Math.PI,n,n===3||n===8||n===12);});
    for(const [x,k,c,a] of [[15.2,2.6,0.3,0],[23.4,2.5,1.2,1]]){const q=en(x,k);tvReclina(q[0],q[1],0,y+Math.PI+c,a);}
    // lienzos de color colgados de un cable entre el crucero y la torre, y otros dos en los pilares de la torre
    const a=[50.4,TV_LIM(50.4)],b=[67.1,TV_LIM(67.1)],Z=Math.atan2(b[1]-a[1],b[0]-a[0]);tvAire(()=>{let p=[...a,11.6];for(let i=1;i<=10;i++){const t=i/10,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,11.6-0.9*Math.sin(t*Math.PI)];tvBarra("MET",p,q,0.018,0x201e1c,4);p=q;}});
    [[0.16,0x9a3028,0],[0.36,0xd0a840,0],[0.6,0x2f4f8a,1],[0.82,0xd8d0bc,0]].forEach(([t,c,r],i)=>tvLienzo(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,11.55-0.9*Math.sin(t*Math.PI),1.5,r?3.2:5.4,Z,c,60+i+(s>0?0:9),{rota:r?1.3:0.6}));
    tvLienzo(67.05,12.1,14.5,1.7,8.5,Math.PI/2,s>0?0x2f4f8a:0x9a3028,71,{franja:0xd8d0bc});
  });
  // lámparas de la nave central: seis colgadas y dos en el suelo
  for(const [u,v,c] of [[53,4.6],[53,-4.6],[58.5,5.2],[58.5,-5.2,1],[63.5,5.6,1],[63.5,-5.6]]){const t=tvHC(Math.hypot(u-TV_C,v))-0.8;if(c)tvLampara(u,v<0?-1.3:3.1,0,0,true);else tvLampara(u,v,9.4,t);}
  tvAmbos(()=>{for(const u of [54,61]){const v=(TV_LIM(u)+TV_LAT(u))/2;tvLampara(u,v,8.6,tvHL(Math.hypot(u-TV_C,v))-0.6);}});
  // pilas de agua bendita y pila bautismal
  for(const v of [-2.9,2.9])tvPieza("pila"+v,()=>{tvCil("SIL",76.6,v,0.24,0,0.12,TVC.BLA,{n:12,r2:0.16});tvCil("SIL",76.6,v,0.13,0.12,0.82,TVC.BLA,{n:12,tapa:false,nr:true});tvCil("SIL",76.6,v,0.16,0.82,1.05,TVC.BLA,{n:14,r2:0.36,ct:0x4a4e4a,nr:true});tvTope(76.6,v,0,0.55,0.55,1.05,0);if(!SIN_DIBUJO)tvSup("SIL",14,1,(s,t)=>{const a=s*6.283;return [76.6+(0.36-0.07*t)*Math.cos(a),v+(0.36-0.07*t)*Math.sin(a),1.07];},TVC.BLA,{n:[0,1,0]});});
  tvPieza("pila bautismal",()=>{const u=43.2,v=-8.6;tvCil("LIS",u,v,1,0,0.16,TVC.BLA,{n:8,tag:"f"});tvCil("SIL",u,v,0.3,0.16,0.75,TVC.SI2,{n:8,tapa:false,nr:true});tvCil("SIL",u,v,0.3,0.75,1.1,TVC.SI2,{n:8,r2:0.62,ct:0x3e4642,nr:true});tvTope(u,v,0.16,1,1,0.94,0);});
}
/* ---- capillas de los brazos: ex votos, gruta de piedra y reja ---- */
function tvVestirCapillas(){
  tvAmbos(s=>{const R=aRand(s>0?91:92),c=TVO.bulbo,a=TV_BRAZO,p=(k,l)=>[c[0]+Math.cos(a)*k-Math.sin(a)*l,c[1]+Math.sin(a)*k+Math.cos(a)*l];
    for(const l of [-0.8,0.1,0.9]){const q=p(2.6,l);tvVelas(q[0],q[1],1.22,7,0.2,R);}{const q=p(2.2,1.75),w=p(2.1,-1.8);tvFlores(q[0],q[1],0.16,R);tvFlores(w[0],w[1],0.16,R,1);}
    {const q=p(3.95,0);tvLienzo(p(4.02,1.55)[0],p(4.02,1.55)[1],6.3,0.9,5,a+Math.PI/2,s>0?0x9a3028:0x2f4f8a,s+80);tvLienzo(p(4.02,-1.55)[0],p(4.02,-1.55)[1],6.3,0.9,5,a+Math.PI/2,s>0?0xd0a840:0xd8d0bc,s+84);void q;}
    // gruta con fotos y placas de gracias contra el muro poniente
    const A=[29.1,22.9],B=[26.8,27.8],w=Math.atan2(B[1]-A[1],B[0]-A[0]),n=[Math.sin(w),-Math.cos(w)],m=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],L=Math.hypot(B[0]-A[0],B[1]-A[1]);
    const k=m(0.5),g=tvGira(k[0]+n[0]*0.75,k[1]+n[1]*0.75,w+Math.PI);
    tvPieza("gruta"+s,()=>{const q=g(0,0);tvCaja("SIL",q[0],q[1],0,2.6,0.9,0.95,w,0x8c8474,{});tvTope(q[0],q[1],0,2.6,0.9,0.95,w);if(!SIN_DIBUJO){for(let i=0;i<13;i++){const t=i/12*Math.PI,x=0.62*Math.cos(t),z=0.95+1.05*Math.sin(t);tvP("SIL",g,x,-0.1,z-0.1,0.26,0.4,0.22,w,[0x9a9282,0x7e776a,0x8c8474][i%3]);}
        tvP("SIL",g,0,-0.33,0.95,1.3,0.08,1,w,0x5c564c);{const q=g(0,-0.08);tvSup("LIS",8,5,(x,t)=>{const r=[0.17,0.16,0.13,0.11,0.1,0.03][Math.round(t*5)],e=x*6.283;return [q[0]+r*Math.cos(e),q[1]+r*Math.sin(e),0.95+0.5*t];},s>0?0x3a302a:0xd8d0bc,{con:[q[0],q[1],1.2]});tvSup("LIS",7,4,(x,t)=>{const e=x*6.283,f=(t-0.5)*Math.PI;return [q[0]+0.075*Math.cos(f)*Math.cos(e),q[1]+0.075*Math.cos(f)*Math.sin(e),1.5+0.09*Math.sin(f)];},0xc09878,{con:[q[0],q[1],1.5]});}
        for(const x of [-0.95,0.95]){const q=g(x,0);tvVelas(q[0],q[1],0.96,9,0.24,R);}}});
    if(!SIN_DIBUJO)tvAire(()=>{const f=(x,y)=>{const t=0.5+x/L,q=m(t);return [q[0]+n[0]*0.29,q[1]+n[1]*0.29,y];};for(let i=0;i<110;i++){const x=(R()-0.5)*(L-0.5),y=1.1+R()*2.7;if(Math.abs(x)<0.95&&y<2.35)continue;const a=0.06+R()*0.12,b=0.07+R()*0.12,z=0.0015*(i%30),q=[f(x-a,y-b),f(x+a,y-b+R()*0.02),f(x+a,y+b),f(x-a,y+b)].map(v=>[v[0]+n[0]*z,v[1]+n[1]*z,v[2]]);tvCara("LIS",q,[0xd8d4c4,0xb8a890,0x8a7a6a,0x6a7a8a,0xc8b8a0,0x9a6a50][i%6],{n:[n[0],0.01,-n[1]*TVS]});}});
    {const q=g(-0.7,1.1),r=g(0.75,1.3);tvReclina(q[0],q[1],0,w+Math.PI,false);tvReclina(r[0],r[1],0,w+Math.PI+0.9,true);}
    for(const [x,v] of [[-1.5,0.75],[1.5,0.6]]){const q=g(x,v);tvFlores(q[0],q[1],0,R,x>0);}
  });
}
/* ---- camarín y deambulatorio: placas, bancos y arcón ---- */
function tvVestirCamarin(){
  const C=TV_CAM,R=aRand(66);if(!SIN_DIBUJO){tvAmbos(()=>{for(let i=0;i<7;i++)for(let j=0;j<7;j++){if(R()<0.12)continue;const v=1.85+i*0.42,h=C+0.7+j*0.36;tvCaja("LIS",15.08,v,h,0.36,0.03,0.27,Math.PI/2+(R()<0.08?0.1:0),[0xd0ccc0,0xb8b4a8,0xc4bca8][(i+j*2)%3],{nc:true,nr:true,base:true});}});for(let i=0;i<9;i++)tvCaja("LIS",14.2-R()*0.8,(R()<0.5?-1:1)*(2+R()*2.4),C,0.36*(0.5+R()*0.5),0.27,0.03,R()*3,0xc4bca8,{nc:true,nr:true});}
  tvVelas(14.1,1.9,C,16,0.35,R);tvVelas(8.2,-0.6,C+1,10,0.25,R);tvFlores(13.9,-2.3,C,R);tvFlores(9.1,2.1,C,R,1);
  tvBanca(10.9,2.9,2.2,Math.PI/2,{h:C});tvBanca(9.9,-5.6,2.2,Math.PI/2+0.5,{h:C,caida:true});tvReclina(12.9,-0.9,C,-Math.PI/2,false);tvReclina(12.6,1.1,C,-Math.PI/2+0.5,true);tvSaco(6.2,3.9,C,1.2,0x4a5a3a);
  if(!SIN_DIBUJO)for(let i=0;i<4;i++)tvCaja("MAD",8.2+0.31,-0.98+i*0.65,C+0.12,0.58,0.03,0.74,Math.PI/2,0x5a3a22,{nc:true,nr:true});
}
/* ---- tienda, vestíbulo y coro ---- */
function tvVestirVestibulo(){
  const R=aRand(73);tvRepisa(74.7,-9.3,0,0,1.6,aRand(3));tvRepisa(72.9,-9.3,0,0,1.6,aRand(4));
  tvPieza("repisa volcada",()=>{const g=tvGira(76.8,-7.8,0.4);tvP("MAD",g,0,0,0.02,1.9,1.5,0.04,0.4,0x6e4a2c);for(const b of [-0.73,0.73])tvP("MAD",g,0,b,0.02,1.9,0.05,0.38,0.4,TVC.MA2);for(let i=0;i<4;i++)tvP("MAD",g,-0.8+i*0.5,0,0.06,0.035,1.4,0.32,0.4,TVC.MA2);tvTope(76.8,-7.8,0,1.9,1.5,0.4,0.4);});
  if(!SIN_DIBUJO)for(let i=0;i<40;i++){const u=72+R()*5.5,v=-9-R()*-3.4;if(Math.hypot(u-76.8,v+7.8)<1.1)continue;tvCil("LIS",u,v,0.05,0.005,0.08+R()*0.12,[0xe8e0c8,0x9a3028,0x3c5a8c,0xb89850][i%4],{n:6,r2:R()*0.05,nc:true,nr:true});}
  tvCaja("MET",71.5,-6.2,1.0,0.42,0.4,0.28,1.4,0x3a3c40,{nc:true,nr:true});
  // folletero, tablero de avisos con papeles y paraguas olvidado
  tvPieza("tablero",()=>{const g=tvGira(70.1,7.9,Math.PI/2);tvP("MAD",g,0,0,0.7,1.7,0.06,1.15,Math.PI/2,0x6e4a2c);for(const a of [-0.8,0.8])tvP("MAD",g,a,0,0,0.07,0.07,1.95,Math.PI/2,0x5a3a22);for(const a of [-0.8,0.8])tvP("MAD",g,a,0,0,0.07,0.6,0.06,Math.PI/2,0x5a3a22);tvTope(70.1,7.9,0,1.75,0.3,1.95,Math.PI/2);if(!SIN_DIBUJO)for(let i=0;i<14;i++)tvP("LIS",g,-0.68+(i%7)*0.22,-0.035,0.82+(i/7|0)*0.5+R()*0.08,0.15,0.01,0.24,Math.PI/2,[0xd8d4c4,0xc8b890,0xa8b8c0][i%3]);});
  // coro: sillas, atriles con partituras y un órgano con todos sus tubos
  const C=TVT.coro;for(let i=0;i<9;i++)tvSilla(79,-8+i*1.15,C,Math.PI/2+(i%4===2?0.5:0),{caida:i===3||i===7,g:"silla coro"+i});
  for(const [v,x] of [[-5.4,0],[-1,0],[2.6,1]])tvPieza("atril"+v,()=>{const u=80.7;if(x){tvBarra("MET",[u,v,C+0.05],[u+1.1,v+0.3,C+0.08],0.025,0x2a2a2a,5);tvCaja("MET",u+1.2,v+0.3,C+0.02,0.5,0.36,0.03,0.4,0x2a2a2a,{nc:true,nr:true});return;}tvBarra("MET",[u,v,C],[u,v,C+1.1],0.02,0x2a2a2a,5);for(let i=0;i<3;i++)tvBarra("MET",[u,v,C+0.2],[u+0.25*Math.cos(i*2.1),v+0.25*Math.sin(i*2.1),C+0.02],0.015,0x2a2a2a,4);tvCara("LIS",[[u-0.05,v-0.24,C+1.05],[u-0.05,v+0.24,C+1.05],[u+0.12,v+0.24,C+1.38],[u+0.12,v-0.24,C+1.38]],0xd8d4c4,{dos:true});const w=tvW([u,v,C]);addBox(w[0],w[1],w[2],0.3,1.2,0.3,"b");});
  tvColchon(78.9,8.4,C,Math.PI/2);tvJaba(80.3,7.4,C,0.3,0.6,0.4,0.35,TVC.MA2,true);tvBidonAgua(80.4,8.3,C,0.6,0x3a5a8a);tvVelas(80.2,9,C,9,0.2,R);
}
/* ---- campamentos: ala sur, crucero sur y vestíbulo norte ---- */
const TV_CAMPO=[[61,-21.6,3.5],[43.6,-13.2,2.6],[43.2,-8.6,1.6],[75.6,10.4,2.4]];
// crucero y brazos: sillas apiladas y botadas, atriles, cascotes y bancas arrimadas
function tvVestirCrucero(){
  const R=aRand(4406),RD=aRand(4407);tvAmbos(s=>{const c=TVO.bulbo,a=TV_BRAZO,p=(k,l)=>[c[0]+Math.cos(a)*k-Math.sin(a)*l,c[1]+Math.sin(a)*k+Math.cos(a)*l];
    for(let i=0;i<5;i++){const q=p(-8.6-(i%2)*0.2,-4.6+i*0.95);tvSilla(q[0],q[1],0,a+Math.PI/2+(R()-0.5)*0.5,{caida:i===1||i===4,col:0x4e3422});}
    {const q=p(-6.3,-3.1),r=p(-6.6,2.7);tvBanca(q[0],q[1],2.6,a+Math.PI/2+0.35,{caida:s>0});tvBanca(r[0],r[1],2.6,a-0.2,{caida:s<0});}
    for(let i=0;i<3;i++){const q=p(-3.9,-4.2+i*0.1);if(i)tvSilla(q[0],q[1],0.46*(i-1)+0.46,a+0.1*i,{caida:true,g:"pila sillas"});else tvJaba(q[0],q[1],0,a,0.9,0.95,0.46,TVC.MA2);}
    tvCandelabro(p(1.2,2.7)[0],p(1.2,2.7)[1],0.16,1.35,false);tvCandelabro(p(-4.8,0.6)[0],p(-4.8,0.6)[1],0.01,1.35,true,a+1);
    if(!SIN_DIBUJO)for(let i=0;i<34;i++){const q=p(1.5-RD()*11,(RD()-0.5)*8),t=0.06+RD()*0.16;if(Math.hypot(q[0]-c[0],q[1]-c[1])<5.3)continue;tvCaja("SIL",q[0],q[1],0,t,t*0.8,t*0.6,RD()*3,RD()<0.5?TVC.CR2:TVC.SI2,{nc:true,nr:true});}
  });
}
function tvCampamentos(){
  const R=aRand(1201);
  tvToldo(62.6,-22.3,-0.46,2.9,2.3,2.1,0x4a5a48);tvColchon(62.3,-22.7,0,-0.46);tvSaco(62.8,-21.6,0,-0.46,0x8a4a2a,true);tvSaco(59.6,-23.2,0,0.5,0x3a4a6a);
  tvBidon(59.9,-20.6,0,0x6a4434,{fuego:true});if(!SIN_DIBUJO){const P=[];for(let i=0;i<12;i++){const a=i/12*6.283,q=0.7+R()*0.5;P.push([59.9+q*Math.cos(a),-20.6/TVS+q*Math.sin(a)]);}tvTapa("PIS",P,0.03,0x2a2622);}
  tvJaba(58.4,-20.1,0,0.4,0.8,0.5,0.45,TVC.MA2);tvJaba(58.3,-20.15,0.45,0.2,0.6,0.42,0.35,0x7a6a48,true);tvJaba(60.9,-19.1,0,1.2,0.7,0.45,0.4,0x6e5a3a,true);tvBidonAgua(58.9,-21.5,0,0.8,0x3a5a8a);tvBidonAgua(58.2,-21,0,0.3,0xc8c0a8);tvSilla(61.1,-20,0,2.6);tvSilla(59.1,-19.2,0,0.5,{caida:true});
  if(!SIN_DIBUJO){tvCil("MET",60.9,-20.5,0.16,0.005,0.2,0x4a4c4e,{n:10,nc:true,nr:true,ct:0x1a1816});for(let i=0;i<9;i++)tvCil("MET",58.2+R()*3.6,-19.2-R()*3.4,0.04,0.005,0.12,[0x8a8c88,0x9a3028,0x6a7a5a][i%3],{n:7,nc:true,nr:true});}
  tvVelas(61.6,-20.9,0.02,8,0.25,R);
  // crucero sur: donde atendían heridos
  tvColchon(43.9,-12.3,0,0.2,0xb0a898);tvColchon(43.5,-14.1,0,0.1);tvJaba(42.2,-13.2,0,0.1,0.6,0.45,0.5,0xb0aca0);tvSaco(41.9,-16.6,0,1.2,0x5a3a4a,true);if(!SIN_DIBUJO)for(let i=0;i<14;i++)tvCaja("LIS",42.4+R()*3,-11.6-R()*3.4,0.005,0.1+R()*0.14,0.07,0.03,R()*3,[0xd8d4c8,0xc8a8a0,0x8a3a34][i%3],{nc:true,nr:true});
  // vestíbulo norte: acopio junto a la puerta del torreón
  tvBidon(74.2,11.6,0,0x3a5a6a);tvBidon(74.9,11.7,0,0x6a4434);tvBidon(74.1,10.5,0,0x7a6a3a,{vol:true,yaw:0.5});for(const [u,v,h,y,L] of [[76.4,11.5,0,0.1,0.9],[77.4,11.4,0,-0.1,0.8],[76.8,11.5,0.5,0.2,0.8]])tvJaba(u,v,h,y,L,0.55,0.5,TVC.MA2);tvBidonAgua(75.9,10.5,0,0.4,0x3a5a8a);tvSaco(76.8,9.2,0,0.1,0x4a5a3a);
}
/* ---- derrumbes con su porqué: losas y vigas quebradas sobre cada montón, y el desprendimiento en el cielo ---- */
function tvDerrumbes(){
  const R=aRand(888);
  // bajada a la cripta: la losa del piso cedió y tapó la escala
  TVS=1;tvPieza("bajada a la cripta",()=>{for(const [u,v,r,al] of [[41,12.9,1.3,1.5],[42.6,13.1,1.4,1.8],[43.7,12.8,1,1.3],[40.4,13.9,0.9,1.1],[42.2,14.2,1,1.2]])tvEscombro(u,v,0,r,al,R,24);});
  tvPieza("bajada a la cripta",()=>{tvLosaRota([[39.9,12.2,0.3],[42.3,11.9,1],[42.6,14.3,1.6],[40.2,14.6,0.9]],0.22,TVC.PIS,5,0);tvLosaRota([[44.4,12,0.12],[44.5,14.2,0.16],[42.9,14.4,1.35],[42.8,12.2,1.3]],0.2,TVC.PIS,6,0);});
  // sacristía: media losa del techo
  tvPieza("losa caída",()=>{tvEscombro(21,17.8,0.9,1.1,0.9,R,14);tvLosaRota([[19.4,18.2,1.85],[21.8,19,1.75],[22.6,16.7,1.02],[20.6,16,1.08]],0.25,TVC.CR2,7,0.9);});
  // trozos de cornisa y vigas sobre los montones de la nave
  for(const [u,v,y,l] of [[58.2,3.7,0.5,2.2],[56.4,-19,1.9,2.4],[64.4,21.1,0.9,2.3]]){const g=tvGira(u,v,y),a=g(-l/2,-0.35),b=g(-l/2,0.35),c=g(l/2,0.3),d=g(l/2,-0.4);tvPieza("escombro",()=>tvLosaRota([[...a,0.68],[...b,0.76],[...c,0.1],[...d,0.06]],0.28,TVC.CR2,u|0,0));}
  // cielo desprendido: el hormigón de adentro y los fierros colgando
  if(!SIN_DIBUJO)for(const [u,v,r,f] of [[58,3.6,1.5,q=>tvHC(q)-0.93],[56.5,-19,1.4,q=>tvHL(q)-0.62],[64.5,21,1.3,q=>tvHL(q)-0.62]]){const P=[];for(let i=0;i<9;i++){const a=i/9*6.283,q=r*(0.7+R()*0.5);P.push([u+q*Math.cos(a),v+q*Math.sin(a)]);}const H=(a,b)=>f(Math.hypot(a-TV_C,b))-0.12;tvTapa("SIL",P,H,0x6a6458,false);tvAire(()=>{for(let i=0;i<9;i++){const a=R()*6.283,q=r*R()*0.8,x=u+q*Math.cos(a),z=v+q*Math.sin(a),h=H(x,z)+0.1;tvBarra("MET",[x,z,h],[x+(R()-0.5)*0.8,z+(R()-0.5)*0.8,h-0.5-R()*0.9],0.014,0x6a4630,4);}});}
}
/* ---- mirador ---- */
function tvVestirMirador(){
  const M=TVH.MIR,R=aRand(56);for(const v of [-5.2,5.4])tvPieza("catalejo"+v,()=>{const u=81.9;tvCil("MET",u,v,0.2,M,M+0.06,0x3a4a5a,{n:10,nc:true,nr:true});tvCil("MET",u,v,0.07,M+0.06,M+1.15,0x3a4a5a,{n:8,nc:true,nr:true});tvBarra("MET",[u-0.28,v,M+1.24],[u+0.32,v,M+1.36],0.12,0x6a8a9a,10,0.09);tvTope(u,v,M,0.4,0.4,1.4,0);});
  for(const [u,v] of [[74.2,-8.2],[77.6,-8.2]])tvPieza("banco"+u,()=>{for(const a of [-0.7,0.7])tvCaja("LIS",u+a,v,M,0.14,0.42,0.42,0,TVC.SI2,{nc:true,nr:true});tvCaja("MAD",u,v,M+0.42,1.9,0.46,0.07,0,TVC.MA2,{nc:true,nr:true,base:true});tvTope(u,v,M,1.9,0.46,0.49,0);});
  tvColchon(79.6,7.6,M,0.1);tvJaba(77.4,7.8,M,0.2,0.6,0.4,0.38,0x7a6a48,true);tvBidonAgua(76.7,8,M,0.5,0xc8c0a8);tvVelas(78,6.9,M,8,0.2,R);
}
function tvRuina(){
  tvZona("int",()=>{tvAlfombra();tvSucio();tvMenudo();tvZocalos();tvVestirAltar();tvVestirNaves();tvVestirCapillas();tvVestirCamarin();tvVestirVestibulo();tvVestirCrucero();tvCampamentos();tvDerrumbes();});tvZona("torre",tvVestirMirador);
}
