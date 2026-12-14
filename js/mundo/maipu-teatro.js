/* Metrorunners · js/mundo/maipu-teatro.js — el teatro de Chacabuco con Pajaritos, al frente de la Plaza de Maipú real, hecho a mano.
   Fuentes (dic. 2026): fotos públicas de la fachada, la sala, el pasillo y las bambalinas (Wikimedia Commons), prensa del incendio de octubre
   de 2026 (cómo quedó por dentro) y satélite (los volúmenes). Va quemado: la sala sin cielo y con el techo abierto, el hall con los vidrios rotos.
   Sin datos, y por eso cerrados: el bloque norte y el segundo piso del ala sur. El mural de la esquina es un dibujo propio.
   Marco: a = al oriente, b = al sur, desde (33, −221,5). Interior: maipu-teatro-interior.js. Script clásico. */
"use strict";
const TE={x:33,z:-221.5,W:49.5,L:44.5,Y:0.2,P2:3.9,ESC:1.3,T:{L:19.5,ye:8,yc:9.3,vuelo:0}}; // T: techo de la sala, desde b=15,25
const TEC={blanco:C3(0xd6d4cd),ahum:C3(0x6e6860),hollin:C3(0x211e1c),piedra:C3(0xb7aa92),piedraO:C3(0x978b76),marco:C3(0xc9cac6),madera:C3(0xa2774a),vidrio:C3(0x8fa8a6),fierro:C3(0x4a4039),fierroQ:C3(0x6b4a36),negro:C3(0x141312),zinc:C3(0xa08a78),osb:C3(0xb08a52),telon:C3(0x241c22)};
const TE_VANOS=[0,1,2,3,4,5,6,7,8].map(i=>[8.4+i*3.1,10.9+i*3.1]);
function teatroConstruir(){
  orEdificio({id:210,x:TE.x,z:TE.z,ang:0,W:TE.W,L:TE.L,alto:12,kind:"ofi",fuera:teFuera,lejos:teLejos,dentro:teDentro,
    dia:(x,y,z)=>{const a=x-TE.x,b=z-TE.z;return b>40.9?0.8:b>34.4?0.3:a<7?0.8:a>36.5?0.45:0.6;},
    botin:[{id:"te-boleteria",rotulo:"BOLETERÍA",a:15.9,b:35.2,y:TE.Y,tabla:"civic"},{id:"te-camarin",rotulo:"CAMARÍN",a:29.6,b:35.2,y:TE.Y,tabla:"civilian"},{id:"te-tramoya",rotulo:"TRAMOYA",a:47.9,b:32.9,y:TE.ESC,tabla:"workshop"}]});
}
function teFuera(){const C=TEC,{Y,P2}=TE,R=aRand(2101);
  // pisos
  for(const r of [[0,14.5,7,34.5],[7,15.25,36.5,34.75],[7.5,34.75,37,43.5]])orBC("conc",...r,0,Y,C.ahum);
  /* hall: dos pisos de vidrio hacia Pajaritos */
  const N=14,p=20/N,puerta=i=>i===3||i===4||i===10||i===11,F=[[1,2.1],[2.1,3.3],[3.9,4.9],[4.9,5.8],[5.8,6.6]];
  for(let i=0;i<N;i++){const t=14.5+p*i,u=t+p;
    if(!puerta(i)){orB("stuc",0,t,0.14,u,Y,1,cmul(C3(0x9fb04a),0.8));orCol(0,t,0.14,u,Y,3.3);}else orCol(0,t,0.14,u,2.6,3.3);
    for(const [y0,y1] of F){const q=puerta(i)&&y0<3;if(q&&y0<2)continue;const h0=q?2.6:y0;
      if(R()<0.42)orCara("glass","w",0.07,t+0.03,u-0.03,h0,y1,C.vidrio);
      else for(let j=0;j<3;j++){const s=R()*(p-0.4)+0.05,h=0.1+R()*0.45,m=R()<0.6;lq("glass",[0.07,m?h0:y1,t+s],[0.07,m?h0:y1,t+s+0.3],[0.07,m?h0+h:y1-h,t+s+0.2],[0.07,m?h0+h*0.6:y1-h*0.7,t+s+0.05],C.vidrio);}}
    orCol(0.02,t,0.14,u,3.9,6.6);}
  for(let i=0;i<=N;i++){const t=Math.max(14.5,Math.min(34.42,14.5+p*i-0.04));if(i===4||i===11){orB("met",0,t,0.14,t+0.08,2.6,3.3,C.marco);orB("met",0,t,0.14,t+0.08,3.9,6.6,C.marco);continue;}orB("met",0,t,0.14,t+0.08,Y,3.3,C.marco);orB("met",0,t,0.14,t+0.08,3.9,6.6,C.marco);orCol(0,t,0.14,t+0.08,Y,3.3);}
  for(const y of [1,2.1,4.9,5.8])for(const [t0,t1] of y<3?[[14.58,18.74],[21.68,28.74],[31.68,34.42]]:[[14.58,34.42]])orB("met",0.02,t0,0.12,t1,y-0.03,y+0.03,C.marco);
  for(const [t0,t1] of [[18.82,21.6],[28.82,31.6]])orB("met",0.02,t0,0.12,t1,2.54,2.6,C.marco);
  orBC("wood",-0.04,14.5,0.2,34.5,3.3,3.9,C.madera); // canto del segundo piso
  for(let k=0;k<6;k++)orB("pytab",-0.06,14.5,0,34.5,6.6+k*0.22,6.8+k*0.22,cmul(C.blanco,k>3?0.62:0.95));orBC("stuc",0,14.5,0.25,34.5,6.6,7.95,C.blanco);
  for(let i=0;i<9;i++){const t=14.9+i*2.1+R()*0.8,w=0.7+R()*0.9,h=0.4+R()*0.95;lq("dark",[-0.07,6.6,t],[-0.07,6.6,t+w],[-0.07,6.6+h*0.8,t+w*0.85],[-0.07,6.6+h,t+w*(0.2+R()*0.3)],cmul(C.hollin,1+R()*1.6));} // lenguas de hollín sobre los vidrios
  // puertas: una hoja abierta, otra en el suelo
  for(const t of [18.9,28.9])orEn(0.2,t,1.25,0,()=>{for(const u of [0,1.2])orB("met",u,0,u+0.07,0.05,Y,2.5,C.marco);for(const y of [Y,1.1,2.43])orB("met",0.07,0,1.2,0.05,y,y+0.07,C.marco);orCol(0,0,1.27,0.06,Y,2.5);});
  orEn(-4.9,27.6,0.5,0.15,()=>{for(const u of [0,1.2])orB("met",u,0,u+0.07,2.3,0.16,0.21,C.marco);for(const v of [0,1.1,2.23])orB("met",0.07,v,1.2,v+0.07,0.16,0.21,C.marco);});
  orMuro("stuc","n",14.5,0.2,7,Y,7.95,[],C.blanco,0.25);orMuro("stuc","s",34.5,0.25,7,Y,7.95,[],C.blanco,0.25);
  orBC("memb",0.25,14.75,6.8,34.25,7.3,7.5,C.ahum);for(const [a,b,w,h] of [[1.6,18,2.4,1.1],[1.9,23,2,1.3],[2.2,28,2.6,0.9]]){orBC("met",a,b,a+w,b+2.6,7.5,7.5+h,C.ahum);orB("met",a+0.3,b+0.4,a+w-0.3,b+1.6,7.5+h,7.56+h,C.negro);}
  // cierre de la obra: planchas de madera con rayados, una volcada
  for(const [t0,t1] of [[14.6,18],[22.4,27.6],[32.2,34.6]]){const n=Math.round((t1-t0)/1.22);for(let i=0;i<n;i++){const q=(t1-t0)/n,t=t0+q*i;orBC("wood",-2.22,t+0.01,-2.18,t+q-0.01,0.15,2.55,cmul(C.osb,0.8+R()*0.25));
      for(let j=0;j<3;j++){const y=0.6+R()*1.3,s=t+0.1+R()*0.4;aseg("lac",[-2.235,y,s],[-2.235,y+(R()-0.4)*0.8,s+0.3+R()*0.4],0.07,BC.cosas[Math.floor(R()*7)%7]);}}
    for(let t=t0+0.1;t<t1;t+=1.6)aseg("wood",[-2.14,2.3,t],[-1.1,0.2,t],0.07,C.osb);}
  orEn(-3.6,19.2,0.35,0.15,()=>{orB("wood",0,0,1.2,2.4,0.16,0.2,C.osb);});
  /* torreón de piedra de la esquina, con mural propio */
  const cx=1.4,cz=39.6,r=3.9,M=28,pt=(i,q)=>[cx+Math.cos(i/M*6.2832)*(r+q),cz+Math.sin(i/M*6.2832)*(r+q)],H=[0,0.9,1.8,2.7,3.6,4.5,5.4,6.3,7.6];
  const cara=(k,i,j,y0,y1,q,c)=>{const a=pt(i,q),b=pt(j,q);lq(k,[b[0],y0,b[1]],[a[0],y0,a[1]],[a[0],y1,a[1]],[b[0],y1,b[1]],c);};
  for(let i=0;i<M;i++){const ang=i/M*360,ve=ang>80&&ang<100;for(let j=0;j<8;j++){if(ve&&j>0&&j<7){cara("dark",i,i+1,H[j],H[j+1],-0.15,C.negro);continue;}cara("conc",i,i+1,H[j],H[j+1],0,cmul(C.piedra,0.88+((i*7+j*5)%6)*0.035));}
    const a=pt(i,0),b=pt(i+1,0);lq("memb",[cx,7.2,cz],[b[0],7.2,b[1]],[a[0],7.2,a[1]],[cx,7.2,cz],C.ahum);cara("conc",i+1,i,7.2,7.6,-0.25,C.piedraO);const d=pt(i,-0.25),e=pt(i+1,-0.25);lq("conc",[b[0],7.6,b[1]],[a[0],7.6,a[1]],[d[0],7.6,d[1]],[e[0],7.6,e[1]],C.piedraO);}
  orB("conc",cx-r+0.3,cz-0.12,cx+r-0.3,cz+0.12,7.2,7.75,C.piedraO);
  const MU=[0x5b3a7a,0x8a4fa0,0xd8d2c4,0x2c2740,0xc86a3a,0x3d6a52,0xb03a5a].map(C3),g0=8,g1=17; // mural: ondas de fondo, tallos y hojas grandes, del poniente al sur
  const mp=(u,y,q)=>{const A=(g0+(g1-g0)*u)/M*6.2832;return [cx+Math.cos(A)*(r*0.994+q),y,cz+Math.sin(A)*(r*0.994+q)];},onda=(j,u)=>j<=0?0.5:j>=5?6.9:0.5+j*1.28+Math.sin(u*7+j*1.7)*0.42;
  for(let i=0;i<27;i++)for(let j=0;j<5;j++){const u=i/27,v=(i+1)/27;lq("pint",mp(v,onda(j,v),0.03),mp(u,onda(j,u),0.03),mp(u,onda(j+1,u),0.03),mp(v,onda(j+1,v),0.03),MU[[3,0,1,0,3][j]]);}
  const hoja=(u,y,l,g,c)=>{const n=5,w=l*0.3,P=(t,e)=>{const x=t*l,h=Math.sin(t*Math.PI)*w*e;return mp(u+(x*Math.cos(g)-h*Math.sin(g))/7.9,y+x*Math.sin(g)+h*Math.cos(g),0.05);};for(let i=0;i<n;i++)for(const e of [1,-1]){const q=[P(i/n,0),P((i+1)/n,0),P((i+1)/n,e),P(i/n,e)];if(e<0)q.reverse();if(i)lq("pint",q[1],q[0],q[3],q[2],cmul(c,e>0?1:0.78));else lq("pint",q[1],q[0],mp(u,y,0.05),q[2],cmul(c,e>0?1:0.78));}};
  for(const [u,y,l,g,c] of [[0.12,1,2.4,1.2,5],[0.16,1.2,2,0.5,5],[0.3,2.2,2.2,1.9,5],[0.34,2.4,1.9,0.7,4],[0.5,0.9,2.6,1.4,5],[0.55,1.4,1.9,0.4,5],[0.7,1.8,2.3,1.9,6],[0.74,2,2.1,0.8,5],[0.88,1,2.2,1.6,5]])hoja(u,y,l,g,MU[c]);
  for(const [u,y,l,k] of [[0.22,4.6,1.15,2],[0.62,4.9,1.3,2],[0.86,3.9,0.9,4],[0.42,5.2,0.7,6]])for(let i=0;i<6;i++)hoja(u,y,l,i*1.047+0.3,MU[k]);
  orCol(cx-2.8,cz-2.8,cx+2.8,cz+2.8,0,7.6);orCol(cx-3.9,cz-1.5,cx+3.9,cz+1.5,0,7.6);orCol(cx-1.5,cz-3.9,cx+1.5,cz+3.9,0,7.6);
  orBC("conc",4.2,34.5,7.5,44.5,0,7.1,C.piedra);for(let y=0.9;y<7;y+=0.9)orB("conc",5.6,44.5,7.5,44.505,y-0.01,y+0.01,C.piedraO);
  /* sala: muros ciegos y techo a dos aguas abierto por el fuego */
  const T=TE.T;orMuro("stuc","n",15.25,7,36.5,Y,8,[],C.blanco,0.25);orMuro("stuc","s",34.75,7,36.5,Y,8,[[8.2,9.9,Y,2.5],[20,21,Y,2.3]],C.ahum,0.25);
  orB("met",20.02,34.55,20.98,34.62,Y,2.3,C.fierroQ);orCol(20,34.5,21,34.75,Y,2.3); // puerta al camarín, trabada
  orMuro("stuc","w",6.8,14.75,34.25,Y,8,[[22.4,24,Y,2.5],[29,30.8,Y,2.5],[24.6,28.4,5,6.5]],C.blanco,0.25);
  orEn(0,15.25,0,0,()=>{orTecho(T,7,36.5,[[15.5,5.2,26.5,14.8],[28.6,1.8,33.4,7.4],[9.6,12,12.6,16.8]],cmul(C.zinc,0.72),cmul(C.zinc,0.6),C.hollin);
    for(let i=0;i<10;i++){const u=T.L*i/10,v=T.L*(i+1)/10;for(const a of [6.8,7.05])lq("stuc",[a,8,u],[a,8,v],[a,orAguaY(T,v),v],[a,orAguaY(T,u),u],C.blanco);if(i%5===0)orCol(6.8,u,7.05,u+T.L/2,8,8.6);}
    for(const [a,b] of [[16,5.2],[19.5,5.2],[24,5.2],[17.6,14.8],[22.4,14.8],[29.6,7.4],[31.8,7.4]]){const y=orAguaY(T,b),q=b>9?-1:1;aseg("zinc",[a,y,b],[a+0.3,y-0.7-R()*0.6,b+q*(0.5+R()*0.4)],0.35,C.fierroQ);}}); // bordes de plancha doblados hacia adentro
  /* torre del escenario */
  const E=TE.ESC;orMuro("stuc","w",36.5,12.5,34.75,0,12,[[16.3,17.9,E,3.5],[18.6,31,E,7.2]],C.ahum,0.3);
  orMuro("conc","e",49.5,12.5,34.75,0,12,[[21.5,25.5,3.2,7.4]],C3(0x574d45),0.25);orMuro("conc","n",12.5,36.8,49.25,0,12,[],C3(0x574d45),0.25);orMuro("conc","s",34.75,36.8,49.25,0,12,[[39,40.4,E,3.4]],C3(0x574d45),0.25);
  
  for(let i=0;i<9;i++)aseg("pytab",[49.4,7.4-i*0.16,21.6],[49.5+i*0.05,7.35-i*0.16-(i>5?0.5:0),25.4],0.12,C.fierroQ); // cortina de carga derretida
  lq("zinc",[36.4,12,34.85],[49.6,12,34.85],[49.6,12.5,12.4],[36.4,12.5,12.4],C3(0x8a6a58));lq("zinc",[36.4,11.95,12.4],[49.6,11.95,12.4],[49.6,11.95,34.85],[36.4,11.95,34.85],C.hollin);orCol(36.4,12.4,49.6,34.85,11.95,12.4);
  for(const [a0,b0,a1,b1] of [[36.4,12.35,49.6,12.4],[36.35,12.4,36.4,34.85],[49.6,12.4,49.65,34.85]])orB("zinc",a0,b0,a1,b1,11.9,12.5,C3(0x8a6a58));
  {const K=C3(0x9c8674);orCara("pytab","n",12.49,36.5,49.5,5.7,11.95,K);orCara("pytab","s",34.76,36.5,49.5,3.6,11.95,K);orCara("pytab","e",49.51,12.5,34.75,7.5,11.95,K);orCara("pytab","e",49.51,12.5,21.4,0.9,7.5,K);orCara("pytab","e",49.51,25.6,34.75,0.9,7.5,K);}
  orTramo(39,34.75,40.4,36.85,"n",0.15,E,6,C.ahum,[40.36]);
  /* bloque norte, cerrado */
  orBC("stuc",1,4.5,44,12.5,0,5.6,C.blanco);orBC("stuc",1,12.5,36.5,14.5,0,5.6,C.blanco);orBC("stuc",7,14.5,36.5,15.25,0,5.6,C.ahum);orBC("pytab",4,0,40.5,4.5,0,3.9,C3(0xb9b3a4));orB("zinc",3.8,-0.3,40.7,4.5,3.9,4.05,C.zinc);
  for(let i=0;i<9;i++){const a=5.2+i*3.9;orB("dark",a,-0.01,a+2.2,0,1.3,2.9,C.negro);for(let j=0;j<4;j++)aseg("wood",[a-0.1,1.45+j*0.4,-0.05],[a+2.3,1.4+j*0.4+R()*0.1,-0.05],0.17,cmul(BC.madera,0.6+R()*0.4));}
  orB("met",0.96,7,1,8.4,0.2,2.4,C.fierroQ);orB("memb",1.2,4.7,43.8,12.3,5.6,5.64,C.ahum);for(let i=0;i<5;i++){const a=15+i*3.4;orBC("met",a,9.6,a+1.9,11.2,5.6,6.6,BC.metal);acylL("met",a+0.95,6.6,10.4,0.55,0.05,14,BC.grisO,true);}
  /* ala sur: piedra abajo, ventanal corrido arriba y alero con cielo de madera */
  orMuro("conc","s",43.5,7.5,37,Y,3.5,[...TE_VANOS.map(v=>[v[0],v[1],1.05,2.9]).filter((v,i)=>i!==8),[33.6,35.2,Y,2.5]],C.piedra,0.3);
  orMuro("conc","e",37,34.75,43.2,Y,7,[],C.piedra,0.25);orBC("conc",7.5,34.75,36.75,43.2,3.2,3.5,C.ahum);
  orMuro("stuc","s",43.5,7.5,37,3.5,7,[[8,36.4,4.5,6.3]],C.blanco,0.25);
  for(const [a0,a1] of TE_VANOS.slice(0,8)){for(let j=0;j<2;j++)if(R()<0.6)orCara("glass","s",43.35,a0+j*1.25,a0+1.25+j*1.25,1.05,2.9,C.vidrio);for(const a of [a0,a0+1.23,a1-0.05])orB("met",a,43.3,a+0.05,43.4,1.05,2.9,C.marco);orB("met",a0+0.05,43.3,a1-0.05,43.4,2.2,2.25,C.marco);orCol(a0,43.3,a1,43.4,1.05,2.9);}
  for(let i=0;i<20;i++){const a=8+i*1.42;if(R()<0.55)orCara("glass","s",43.38,a,a+1.42,4.5,6.3,C.vidrio);orB("met",a,43.33,a+0.05,43.42,4.5,6.3,C.marco);}orCara("dark","s",43.3,8,36.4,4.5,6.3,C.hollin);orCol(8,43.25,36.4,43.42,4.5,6.3);
  orBC("zinc",7.5,34.75,37.2,44.6,7,7.16,C.zinc);orB("wood",7.5,43.5,37,44.5,6.94,7,C.madera);for(let a=9;a<37;a+=3.1)aseg("met",[a,6.95,44.4],[a,4.4,43.52],0.07,C.marco);
  for(const a of [11,18,25]){orB("met",a,44,a+2.2,44.4,3.05,3.1,C.fierro);orB("plas",a,43.52,a+2.2,44.4,3.1,3.16,C3(0x4d7c94));}
  orBC("stuc",37,41.5,44,44.2,0,4,C.blanco);orB("zinc",37,41.3,44.2,44.4,4,4.1,C.zinc);orB("met",39,44.2,40.6,44.24,0.2,2.5,C.fierroQ);
  // restos en la vereda: vidrio, montón de plancha quemada
  orEscombro(-1.2,25,0.8,1.5,0.15,0.5,14,R,[0x2c2826,0x4a423c,0x6a5a4c]);orEscombro(46.6,38,1.7,2,0.15,0.9,26,R,[0x2c2826,0x5a4234,0x77706a]);
}
/* ---- de lejos: adentro está negro ---- */
function teLejos(){const C=TEC;orCara("dark","w",0.3,14.8,34.2,TE.Y,3.3,C.hollin);orCara("dark","w",0.3,14.8,34.2,3.9,6.6,C.hollin);orCara("dark","s",43.1,8,36.5,TE.Y,3,C.hollin);orCara("dark","e",49.1,21.5,25.5,3.2,7.4,C.hollin);}
