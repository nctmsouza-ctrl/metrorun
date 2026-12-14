/* Metrorunners · js/mundo/maipu-teatro-interior.js — el teatro de la Plaza de Maipú real por dentro, después del incendio.
   Hall con escala al segundo piso, sala con la gradería quemada, escenario con las varas caídas, y el ala sur (pasillo blanco, boletería y camarines).
   Mismo marco que maipu-teatro.js. Script clásico. */
"use strict";
// butaca quemada: queda el fierro y, a veces, un trozo del tapiz naranjo
function teButaca(a,b,g,y,R){orEn(a,b,g,y,()=>{const t=R(),k=t<0.22?C3(0x9a4a22):TEC.hollin,H=TEC.fierroQ;if(t>0.86){aseg("met",[-0.2,y+0.05,0],[0.25,y+0.08,0.1],0.05,H);aseg("met",[-0.1,y+0.04,-0.2],[0,y+0.3,0.2],0.04,H);return;}
  for(const u of [-0.25,0.22]){orB("met",u,-0.2,u+0.03,0.2,y,y+0.05,H);orB("met",u,-0.04,u+0.03,0.02,y+0.05,y+0.6,H);}orB("cuero",-0.21,-0.18,0.21,0.2,y+0.38,y+0.44,k);orB("cuero",-0.21,-0.24,0.21,-0.19,y+0.44,y+(t<0.5?0.95:0.75),k);});}
// cercha de acero de la sala: cuerda de abajo, agua y zigzag; "cae" = cuánto se descuelga un extremo
function teCercha(a,cae){const T=TE.T,L=T.L,k=cae?TEC.fierroQ:TEC.fierro,n=10,Y=b=>7.35-cae*Math.pow(b/L,2),P=b=>Math.max(Y(b)+0.35,orAguaY(T,b)-0.12-cae*Math.pow(b/L,2));
  for(let i=0;i<n;i++){const u=0.3+(L-0.6)*i/n,v=0.3+(L-0.6)*(i+1)/n,m=(u+v)/2;aseg("met",[a,Y(u),u],[a,Y(v),v],0.09,k);aseg("met",[a,P(u),u],[a,P(v),v],0.1,k);aseg("met",[a,Y(u),u],[a,P(m),m],0.05,k);aseg("met",[a,P(m),m],[a,Y(v),v],0.05,k);}}
// espejo de camarín con ampolletas
function teTocador(a,b,w,y,R){orEn(a,b,0,y,()=>{orB("lac",0,0,w,0.5,y+0.74,y+0.79,BC.blanco);for(const u of [0,w-0.05])orB("lac",u,0,u+0.05,0.48,y,y+0.74,BC.gris);orCol(0,0,w,0.5,y,y+0.79);const n=Math.max(1,Math.floor(w/1.3));
  for(let i=0;i<n;i++){const q=w/n,u=i*q+0.1,v=u+q-0.2;orB("met",u-0.03,0.005,v+0.03,0.03,y+0.95,y+1.95,BC.grisO);if(R()<0.6)orB("espejo",u,0.03,v,0.034,y+0.98,y+1.92,C3(0xb8c2c4));else for(let j=0;j<4;j++){const s=u+R()*(v-u-0.3);lq("espejo",[s,y+0.98,0.034],[s+0.25,y+0.98,0.034],[s+0.2,y+1.3+R()*0.5,0.034],[s+0.05,y+1.2,0.034],C3(0xb8c2c4));}
    for(let j=0;j<4;j++)for(const x of [u-0.015,v+0.015])if(R()<0.7)orB("lac",x-0.03,0.03,x+0.03,0.09,y+1.02+j*0.25,y+1.08+j*0.25,C3(0xd8d2b8));}
  for(let u=0.15;u<w-0.2;u+=0.35)if(R()<0.35)rbCosa(u,y+0.79,0.15,R);});}
function* teDentro(){const C=TEC,{Y,P2,ESC:E,T}=TE,R=aRand(2177),Q=[0x2a2624,0x3c3531,0x5a4c40];
  /* ---- hall, primer piso ---- */
  orPlano("cer",0.14,14.75,6.8,34.25,Y+0.004,true,C3(0x8d877d));
  orLosa("conc",0.25,14.75,6.8,34.25,3.5,P2,[[4.8,16.2,6.8,21.8]],C.ahum);orTramo(4.85,16.2,6.75,21.8,"n",Y,P2,20,C3(0x8c857b),[4.9]);
  orBaranda(4.76,16.3,4.76,21.8,P2,C.fierro);orBaranda(4.8,21.86,6.75,21.86,P2,C.fierro);
  rbMeson(1.1,25,Math.PI/2,3,Y,0x4a3a30,R,false);orB("met",4.4,14.8,6.6,14.9,1.2,2.4,C.fierro);
  for(const [a,b,g,c] of [[2,16.2,0.2,0],[2.7,16.4,-0.1,1],[3.4,16,0.4,0],[1.6,27.6,2.2,1],[4.2,27.2,1,0],[5.6,32.6,-1.6,0],[5.6,33.3,-1.5,0]])rbSilla(a,b,g,Y,0x24406a,!!c);
  for(const b of [17,23.6,30])acylL("met",3.6,Y,b,0.11,3.3,10,C.ahum,false),orCol(3.48,b-0.11,3.72,b+0.11,Y,3.5);
  for(let i=0;i<9;i++){const a=0.7+R()*3.6,b=15.2+R()*18;orEn(a,b,R()*3,0,()=>lq("pint",[0,Y+0.02,0.6],[0.6,Y+0.03,0.6],[0.6,Y+0.1,0],[0,Y+0.03,0],cmul(BC.gris,0.5+R()*0.4)));aseg("goma",[a,3.5,b],[a+R()*0.3,2.6+R()*0.6,b],0.016,C.negro);}
  orEscombro(2.2,21.4,0.9,0.8,Y,0.5,14,R,Q);orPapeles(0.6,15,4.4,33.8,Y,14,R);yield;
  /* ---- hall, segundo piso: se ve la sala por la ventana de la cabina ---- */
  orPlano("parq",0.25,21.9,6.8,34.25,P2+0.004,true,C3(0x4a3c32));orPlano("parq",0.25,14.75,4.74,21.9,P2+0.004,true,C3(0x4a3c32));orPlano("parq",4.74,14.75,6.8,16.2,P2+0.004,true,C3(0x4a3c32));
  orEn(6.1,25,Math.PI/2,P2,()=>{orB("lac",0,-0.6,3,0,P2+0.72,P2+0.78,C.ahum);for(const u of [0.05,2.9])orB("met",u,-0.55,u+0.05,-0.05,P2,P2+0.72,C.fierro);orCol(0,-0.6,3,0,P2,P2+0.78);RB("plas",0.4,0.79,-0.5,1.5,0.92,-0.08,0.03,C.negro);RB("plas",1.8,0.79,-0.45,2.3,1.02,-0.1,0.03,C.negro);});
  rbMesa(2,24.4,0.3,P2,0x3a3532,true);rbMesa(2.3,29.2,0.1,P2,0x3a3532,false);rbSilla(2.2,28.4,0.2,P2,0x24406a,false);rbSilla(3.4,30.1,1.4,P2,0x24406a,true);
  for(let i=0;i<8;i++){const b=15.6+i*2.4;aseg("met",[0.4,7.1,b],[6.6,7.1-(i===4?1.6:0),b],0.07,C.fierro);}orEscombro(5,32.4,1.2,1.2,P2,0.9,18,R,Q);orPapeles(0.6,22.4,5.6,31,P2,10,R);yield;
  /* ---- sala ---- */
  orPlano("conc",7.05,15.5,36.5,34.5,Y+0.004,true,C3(0x3a3431));
  // gradería retráctil con las butacas quemadas, mirando al escenario
  for(let i=0;i<5;i++){const a=13.6-i,h=Y+0.3*(i+1);orBC("wood",a-1,18,a,31,Y,h,cmul(C.hollin,1.5));orB("met",a-0.04,18,a+0.002,31.002,h-0.04,h+0.004,C.fierroQ);
    for(let b=18.5;b<30.8;b+=0.62)if(Math.abs(b-24.5)>0.5&&R()<0.86)teButaca(a-0.5,b,Math.PI/2+(R()-0.5)*0.15,h,R);}
  yield;
  for(const a of [9.5,13.1,16.7,20.3,23.9,27.5,31.1,34.7])orEn(0,15.25,0,0,()=>teCercha(a,a===20.3?3.4:a===23.9?1.5:0));
  for(const b of [17.5,20,22.4,27,29.4,31.8]){const y=orAguaY(T,b-15.25)-0.16;for(const [p,q] of b>20.4&&b<30.1?[[7.1,15.3],[26.6,36.4]]:[[7.1,36.4]])aseg("met",[p,y,b],[q,y,b],0.07,C.fierro);} // costaneras
  // cielo colgado: quedan perfiles y alguna plancha
  for(let i=0;i<26;i++){const a=8+R()*27,b=16.2+R()*17.4,y=6.3+R()*0.9;if(a>19&&a<25)continue;aseg("met",[a,7.35,b],[a+0.2,y-R()*1.2,b+(R()-0.5)],0.03,C.fierroQ);if(i%3===0)aseg("met",[a-0.8,y,b],[a+1,y-R()*0.7,b+0.4],0.04,C.fierroQ);if(i%4===0)aseg("goma",[a,7.3,b],[a+0.5,4.6+R()*1.2,b],0.025,C.negro);}
  // muros: paneles acústicos en damero y paños claros, ahumados hacia arriba
  for(const [s,c,e] of [["s",15.5,1],["n",34.5,-1]])for(let i=0;i<9;i++){const a=7.6+i*3.15;if(s==="n"&&(i===0||i===4))continue;
    if(i%2){for(let j=0;j<4;j++)for(let k=0;k<4;k++){if(R()<0.2)continue;const y=1.1+k*0.75,u=a+j*0.6;orB("fab",u,Math.min(c,c+e*0.05),u+0.57,Math.max(c,c+e*0.05),y,y+0.72,cmul(C3((j+k)%2?0x3d4a63:0x24262c),k>2?0.45:0.85));}}
    else{orCara("pint",s,c+e*0.01,a,a+2.4,Y+0.2,4,cmul(C.blanco,0.72));orCara("pint",s,c+e*0.012,a,a+2.4,2.9,4,C.ahum);}}
  for(const [s,c,e] of [["s",15.5,1],["n",34.5,-1]]){let h=4.6;for(let a=7.1;a<36.4;a+=0.9){const b=Math.min(36.45,a+0.9),k=Math.max(3.4,Math.min(5.8,h+(R()-0.5)*1.5));lq("dark",orPt(s,c+e*0.062,a,h),orPt(s,c+e*0.062,b,k),orPt(s,c+e*0.062,b,7.95),orPt(s,c+e*0.062,a,7.95),C.hollin);h=k;}}
  yield;
  // piso: capa de escombro quemado con pasos libres, planchas y cerchas dobladas
  for(const [a,b,ra,rb,h] of [[19,20,2,1.7,0.7],[23.2,27.4,2.6,1.9,1],[29.4,20.6,1.6,1.8,0.6],[30.6,30.8,1.7,1.5,0.7],[16.2,31.6,1.2,1.4,0.5]])orEscombro(a,b,ra,rb,Y,h,24,R,Q);
  for(let i=0;i<60;i++){const a=14.2+R()*21,b=16+R()*17.8;orEn(a,b,R()*3.1,0,()=>{const w=0.2+R()*0.7,d=0.1+R()*0.4,y=Y+0.012+i%9*0.003;lq(i%3?"dark":"zinc",[0,y,d],[w,y+R()*0.06,d],[w,y+R()*0.08,0],[0,y,0],i%3?C.hollin:C.fierroQ);});}
  for(let i=0;i<12;i++){const a=15+R()*18,b=17+R()*15;aseg("met",[a,Y+0.05,b],[a+(R()-0.5)*3,Y+0.05+R()*0.5,b+(R()-0.5)*3],0.06,C.fierroQ);}
  for(const [a,b] of [[26.4,24.2],[17.4,24.6],[33,25]])rbMesa(a,b,R()*3,Y,0x1e1b1a,true);
  yield;
  /* ---- escenario ---- */
  orB("wood",36.35,18.6,36.5,31,Y,E,C.hollin);orBC("conc",36.8,12.75,49.25,34.5,E-0.2,E,C.hollin);orPlano("parq",36.5,18.6,49.25,31,E+0.004,true,C3(0x1f1a17));orPlano("parq",36.8,12.75,49.25,18.6,E+0.004,true,C3(0x1f1a17));orPlano("parq",36.8,31,49.25,34.5,E+0.004,true,C3(0x1f1a17));
  for(let i=0;i<6;i++){const h=Y+(E-Y)/6*(i+1);orBC("conc",34.7+i*0.3,16.3,35+i*0.3,17.9,Y,h,C.ahum);}
  for(let i=0;i<7;i++){const a=38+i*1.6,y=10.4-(i%3)*0.2,c=i===2?5.5:i===5?3:0;aseg("met",[a,y,13.4],[a+0.2,y-c,33.6],0.06,C.fierroQ);for(const b of [15,24,32])if(!c)aseg("met",[a,11.9,b],[a,y,b],0.02,C.negro);}
  for(const [a,b0,b1] of [[37.1,18.7,20.6],[37.1,29.2,30.9],[41.4,13,15.6],[41.4,31.8,34.2],[45.6,13,15]]){const n=5;for(let i=0;i<n;i++){const p=b0+(b1-b0)*i/n,q=b0+(b1-b0)*(i+1)/n,z=E+0.3+R()*2.4;lq("fab",[a+(i%2)*0.14,z,p],[a+((i+1)%2)*0.14,z+R()*0.8,q],[a+((i+1)%2)*0.14,9.6,q],[a+(i%2)*0.14,9.6,p],C.telon);}} // telones rotos
  orEscombro(43.4,20.4,1.7,1.9,E,0.8,24,R,Q);orEscombro(47.2,28,1.3,1.6,E,0.7,16,R,Q);
  for(const [a,b] of [[39,30.2],[39.4,14]])orEn(a,b,R(),E,()=>{for(const [u,h] of [[0,0.9],[0.75,0.6]]){RB("plas",u,0,0,u+0.65,h,0.6,0.03,C.negro);orCol(u,0,u+0.65,0.6,E,E+h);}});
  orB("met",48.9,15,49.2,17.4,E,E+2,C.fierro);orCol(48.9,15,49.2,17.4,E,E+2);for(let i=0;i<6;i++)orB("lac",48.88,15.15+i*0.37,48.9,15.4+i*0.37,E+0.9,E+1.6,C3(0x3a3836));
  yield;
  /* ---- ala sur: pasillo blanco ---- */
  orPlano("cer",7.5,40.9,36.75,43.2,Y+0.004,true,C3(0xc4c3bd));orPlano("cer",7.5,34.75,36.75,40.9,Y+0.004,true,C3(0x9a968c));
  const V=[[8,9.9,Y,2.4],[14.4,15.4,Y,2.3],[20.4,21.4,Y,2.3],[26.6,27.6,Y,2.3],[32,33,Y,2.3]];orMuro("pint","s",40.9,7.5,36.75,Y,3.1,V,C3(0xd3d2cc),0.15);
  for(const v of V.slice(1)){for(const a of [v[0]-0.06,v[1]])orB("lac",a,40.91,a+0.06,40.94,Y,2.36,C3(0x9aa0a0));orB("lac",v[0],40.91,v[1],40.94,2.3,2.36,C3(0x9aa0a0));orCara("glass","s",40.93,v[0],v[1],2.4,2.95,C.vidrio);}
  for(const a of [10.3,17,24,30.5])orBC("pint",a,34.75,a+0.15,40.75,Y,3.1,C3(0xb9b5aa));
  for(let i=0;i<24;i++){const a=7.6+i*1.21;for(const [b0,b1] of [[40.95,42.05],[42.07,43.15]])if(R()<0.86)orPlano("pint",a,b0,a+1.19,b1,3.08,false,cmul(BC.blanco,0.82+R()*0.1));else if(R()<0.5)aseg("goma",[a+0.5,3.15,b0+0.4],[a+0.6,2.3+R()*0.4,b0+0.5],0.016,C.negro);}
  for(const r of [[10.45,17],[17.15,24],[24.15,30.5]])orPlano("pint",r[0],34.75,r[1],40.75,3.09,false,cmul(BC.blanco,0.7));
  for(let i=0;i<5;i++){const a=10+i*5;orB("met",a-0.6,41.98,a+0.6,42.14,3.02,3.08,BC.gris);}
  for(const [a,g] of [[11.6,0],[18.2,0.06],[24.2,-0.05],[29.2,0.5]])orEn(a,41.35,g,Y,()=>{orB("met",0,0.16,2.1,0.2,Y+0.36,Y+0.4,C.fierro);for(const u of [0.25,1.8])orB("met",u,0,u+0.05,0.4,Y,Y+0.36,C.fierro);for(let j=0;j<4;j++){if(j===2&&g)continue;RB("plas",0.04+j*0.52,0.42,-0.02,0.5+j*0.52,0.46,0.42,0.015,C.negro);RB("plas",0.04+j*0.52,0.5,-0.08,0.5+j*0.52,0.88,-0.04,0.015,C.negro);}orCol(0,-0.08,2.1,0.42,Y,Y+0.88);});
  for(const [a,c] of [[16.7,0],[22.4,1]]){orEn(a,c?42.1:42.6,c?0.5:0,Y,()=>{if(c){orB("plas",0,0,0.8,0.45,Y,Y+0.45,C.negro);orPlano("tierra",0.8,-0.2,1.5,0.6,Y+0.02,true,C3(0x4a3828));}else{RB("plas",-0.25,0,-0.25,0.25,0.75,0.25,0.04,C.negro);for(let j=0;j<7;j++){const q=j*0.9;aseg("wood",[0,Y+0.75,0],[Math.cos(q)*0.35,Y+1.2+R()*0.6,Math.sin(q)*0.35],0.018,C3(0x5a4630));}}orCol(-0.25,-0.25,c?0.8:0.25,c?0.45:0.25,Y,Y+(c?0.45:0.8));});}
  orPapeles(8,41.2,36,42.9,Y,22,R);orEscombro(35.8,36.4,0.8,1.4,Y,1.4,14,R);yield;
  /* boletería, camarín grande, camarín chico y la bodega derrumbada */
  orEn(10.45,34.75,0,Y,()=>{rbMeson(0.75,3.2,Math.PI/2,2.2,Y,0x3a5a66,R,false);rbEscritorio(1.8,1.4,0.1,Y,R);rbSilla(2.5,2.6,3,Y,0x24406a,true);for(let i=0;i<3;i++)orEn(0.1+i*0.5,0.08,0,Y,()=>{const c=C3(0x7c8278);orB("met",0,0,0.46,0.55,Y,Y+1.3,c);for(let k=0;k<4;k++)orB("met",0.02,0.55,0.44,0.57+(R()<0.4?0.25:0),Y+0.03+k*0.32,Y+0.32+k*0.32,cmul(c,1.12));orCol(0,0,0.46,0.57,Y,Y+1.3);});orPapeles(0.8,2,6,5.4,Y,16,R);});
  orEn(17.15,34.75,0,Y,()=>{teTocador(0.2,0.02,2.5,Y,R);teTocador(4.2,0.02,2.4,Y,R);for(const [x,z,g,c] of [[0.9,1.1,3,0],[2.2,1.3,2.6,0],[5,1.2,3.3,0],[5.6,2.6,1,1]])rbSilla(x,z,g,Y,0x2a2c30,!!c);
    const h=Y+1.6;aseg("cromo",[1,h,4.2],[3.2,h,4.4],0.03,BC.metal);for(const [u,v] of [[1,4.2],[3.2,4.4]]){aseg("cromo",[u,h,v],[u,Y,v],0.03,BC.metal);aseg("cromo",[u,Y+0.03,v-0.25],[u,Y+0.03,v+0.25],0.03,BC.metal);}
    for(let i=0;i<7;i++){const u=1.2+i*0.28,v=4.22+i*0.026,k=BC.cosas[(i*3)%7];if(i===3)continue;lq("fab",[u,h-1-R()*0.3,v-0.22],[u,h-1.1,v+0.22],[u+0.03,h-0.1,v+0.2],[u+0.03,h-0.1,v-0.2],k);}orCol(1,4,3.2,4.65,Y,h);
    for(let i=0;i<8;i++)orEn(3.8+R()*2.4,3+R()*2.4,R()*3,0,()=>lq("fab",[0,Y+0.02,0.5],[0.45,Y+0.03,0.4],[0.5,Y+0.07,0],[0.05,Y+0.02,0.05],BC.cosas[i%7]));});
  orEn(24.15,34.75,0,Y,()=>{teTocador(0.2,0.02,3.8,Y,R);rbSilla(1.1,1.2,3.1,Y,0x2a2c30,false);rbSilla(2.8,1.5,2.4,Y,0x2a2c30,true);RB("cuero",0.15,0,3,0.95,0.42,5.2,0.06,C3(0x5a2a2e));RB("cuero",0.1,0.42,3,0.35,0.85,5.2,0.06,C3(0x5a2a2e));orCol(0.1,3,0.95,5.2,Y,Y+0.85);orPapeles(1.2,1.6,5.8,5.4,Y,8,R);});
  orEscombro(33.4,36.6,2.3,1.6,Y,2.2,40,R);for(let i=0;i<5;i++)aseg("met",[31+i*1.1,3.1,35+R()],[31.4+i*1.1,0.9+R(),37.4+R()],0.05,C.fierroQ);
}
