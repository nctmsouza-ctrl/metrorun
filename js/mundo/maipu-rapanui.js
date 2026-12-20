/* Metrorunners · js/mundo/maipu-rapanui.js — las canchas de tenis y la plaza Rapa Nui, entre el teatro y la biblioteca (norte de la Plaza de Maipú real).
   Fuentes (dic. 2026): satélite (canchas, caseta, senderos, avioncito, juego de escalar, pérgola, muro curvo) y una foto del muro curvo con su baranda verde.
   En la realidad el círculo está hundido y baja en rampa; aquí el suelo es plano, así que va a nivel. Los autos estacionados no se incluyen.
   Coordenadas del mundo: a = x, b = z. Script clásico. */
"use strict";
const RN={Y:0.15,C:[128.9,-179.3],verde:C3(0x3f7d4a),ocre:C3(0xa35c42),ocreO:C3(0x7e4632),arcilla:C3(0xa85230),linea:C3(0xd6cdbb),tierra:0xa8946c,pasto:0x5f6b42,lona:C3(0x274a35)};
function rapaNuiConstruir(){
  bEdificio({id:211,x:96,z:-197,ang:0,W:4.2,L:8.8,ye:2.9,yc:4,v:2.3,techo:"b",vuelo:0.4,col:0xc9bfa6,zocalo:0x6c4a3c,colT:0x7c4a44,frentes:[{s:"e",t0:0.6,t1:4.4,d:3.7,tipo:"abierta",baja:0.15,rubro:"club",cortina:0x5a6a60,caja:[0.6,3.1,"civilian"]},{s:"e",t0:5,t1:8.2,tipo:"tapiada"}]});
  const en=(n,f)=>{orFr(0,0,0);AS=ASTAT;ACH=n;ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;f();ACELL=-1;AS=null;ACH="";pyFr();};
  en("@rapanui",rnTenis);en("@rapanui",rnPlaza);rnVerde();}
/* ---- canchas ---- */
function rnTenis(){const R=aRand(2201),Y=RN.Y,M=C3(0x5d6763),L=(x0,z0,x1,z1)=>orPlano("pint",Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1),Y+0.014,true,cmul(RN.linea,0.8+R()*0.25));
  
  for(const [x0,z0] of [[83.9,-203.3],[102.3,-202.6]]){const x1=x0+10.97,z1=z0+23.77,g=0.05,s=x0+1.37,e=x1-1.37,m=(x0+x1)/2,q=(z0+z1)/2;
    for(const z of [z0,z1])L(x0,z-g,x1,z+g);for(const x of [x0,s,e,x1])for(let i=0;i<6;i++)if(R()>0.08)L(x-g,z0+23.77*i/6,x+g,z0+23.77*(i+1)/6);for(const z of [q-6.4,q+6.4])L(s,z-g,e,z+g);L(m-g,q-6.4,m+g,q+6.4);
    for(const x of [x0-0.9,x1+0.9]){acylL("met",x,Y,q,0.05,1.1,8,RN.verde,true);orCol(x-0.06,q-0.06,x+0.06,q+0.06,Y,1.25);}
    if(x0>100){ // red en pie, con un tajo
      const N=24,w=(x1-x0+1.8)/N,yv=i=>Y+1.07-0.16*Math.sin(Math.PI*i/N);for(let i=0;i<N;i++){const a=x0-0.9+w*i;lq("lino",[a,yv(i)-0.07,q],[a+w,yv(i+1)-0.07,q],[a+w,yv(i+1),q],[a,yv(i),q],BC.blanco);if(i>14&&i<18)continue;for(let k=0;k<6;k++)aseg("goma",[a,Y+0.1+k*0.15,q],[a+w,Y+0.1+k*0.15,q],0.012,BC.negro);aseg("goma",[a,Y+0.05,q],[a,yv(i)-0.05,q],0.012,BC.negro);}
      orCol(x0-0.9,q-0.04,x0-0.9+w*15,q+0.04,Y,1.1);orCol(x0-0.9+w*18,q-0.04,x1+0.9,q+0.04,Y,1.1);}
    else for(let i=0;i<14;i++){const a=x0-0.6+i*0.85,b=q+Math.sin(i*1.3)*0.5+0.5;aseg("goma",[a,Y+0.03,b],[a+0.85,Y+0.03,q+Math.sin((i+1)*1.3)*0.5+0.5],0.1,BC.negro);lq("lino",[a,Y+0.04,b+0.1],[a+0.8,Y+0.04,b+0.14],[a+0.8,Y+0.05,b],[a,Y+0.05,b],BC.blanco);}}
  // reja con lonas verdes, rasgadas; se entra por el portón del sur, que quedó abierto, y por un paño caído al oriente
  const reja=(x0,z0,x1,z1,n,hueco)=>{for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;acylL("fierro",x,Y,z,0.04,3.1,6,M,true);orCol(x-0.05,z-0.05,x+0.05,z+0.05,Y,3.2);if(i===n||(hueco||[]).includes(i))continue;
      const u=x0+(x1-x0)*(i+1)/n,v=z0+(z1-z0)*(i+1)/n;for(const y of [0.2,1.65,3.2])aseg("fierro",[x,y,z],[u,y,v],0.035,M);orCol(Math.min(x,u)-0.03,Math.min(z,v)-0.03,Math.max(x,u)+0.03,Math.max(z,v)+0.03,Y,3.2);
      const p=R();if(p<0.16){for(let k=1;k<9;k++){const s=k/9;aseg("fierro",[x+(u-x)*s,0.2,z+(v-z)*s],[x+(u-x)*s,3.2,z+(v-z)*s],0.012,M);}continue;}
      const k=cmul(RN.lona,0.8+R()*0.35),b=p<0.4?1.1+R():0.25;lq("fab",[x,0.25,z],[u,b,v],[u,3.1,v],[x,3.1,z],k);}};
  reja(82.9,-209.1,114.1,-209.1,10);reja(114.1,-209.1,114.1,-172.4,12,[7]);reja(80.5,-172.4,96.5,-172.4,5);reja(99.4,-172.4,114.1,-172.4,5);reja(80.5,-186.2,80.5,-172.4,5);
  orEn(99.4,-172.5,-1.9,0,()=>{for(const y of [0.3,1.7,2.9])aseg("met",[0,y,0],[-2.7,y,0],0.045,M);for(let i=0;i<=9;i++)aseg("met",[-i*0.3,0.3,0],[-i*0.3,2.9,0],i%9?0.014:0.045,M);orCol(-2.7,-0.04,0,0.04,0.2,2.9);});
  // silla del juez volcada, bancas y pelotas viejas
  orEn(98.2,-185.4,0.5,0,()=>{for(const u of [0,0.7])for(const v of [0.2,1.0])aseg("met",[u,Y+0.1+v*0.3,0],[u,Y+0.1+v*0.5,2.1],0.04,RN.verde);for(let i=0;i<5;i++)aseg("met",[0,Y+0.2,0.3+i*0.4],[0.7,Y+0.2,0.3+i*0.4],0.03,RN.verde);orCol(0,0,0.7,2.1,Y,0.75);});
  for(const [x,z,g] of [[101,-194,Math.PI/2],[95.3,-199.6,0.1]])rnBanca(x,z,g);for(let i=0;i<16;i++)orEn(84+R()*29,-206+R()*32,0,0,()=>RB("plas",-0.033,Y+0.01,-0.033,0.033,Y+0.076,0.033,0.03,C3(0xa8ac4a)));}
// banca de listones verdes con respaldo
function rnBanca(x,z,g){orEn(x,z,g,0,()=>{const V=RN.verde,Y=RN.Y;for(const u of [-0.7,0.66]){orB("met",u,-0.2,u+0.05,-0.15,Y,Y+0.85,BC.grisO);orB("met",u,0.2,u+0.05,0.25,Y,Y+0.42,BC.grisO);orB("met",u,-0.15,u+0.05,0.2,Y+0.36,Y+0.42,BC.grisO);}
  for(let i=0;i<4;i++)orB("wood",-0.9,-0.14+i*0.11,0.9,-0.05+i*0.11,Y+0.42,Y+0.455,V);for(let i=0;i<3;i++)orB("wood",-0.9,-0.22,0.9,-0.2,Y+0.5+i*0.13,Y+0.6+i*0.13,V);orCol(-0.9,-0.22,0.9,0.28,Y,Y+0.86);});}
/* ---- plaza ---- */
const rnP=(c,t,r)=>[c[0]+Math.cos(t)*r,c[1]+Math.sin(t)*r];
// muro curvo: alto h(t), grueso g
function rnMuro(c,r,t0,t1,n,g,h,col,tapa){for(let i=0;i<n;i++){const a=t0+(t1-t0)*i/n,b=t0+(t1-t0)*(i+1)/n,P=rnP(c,a,r),Q=rnP(c,b,r),p=rnP(c,a,r-g),q=rnP(c,b,r-g),y=RN.Y,ha=h(a),hb=h(b),k=cmul(col,0.92+((i*7)%5)*0.035);
    lq("stuc",[Q[0],y,Q[1]],[P[0],y,P[1]],[P[0],ha,P[1]],[Q[0],hb,Q[1]],k);lq("stuc",[p[0],y,p[1]],[q[0],y,q[1]],[q[0],hb,q[1]],[p[0],ha,p[1]],k);
    const u=rnP(c,a,r+0.05),v=rnP(c,b,r+0.05),w=rnP(c,a,r-g-0.05),z=rnP(c,b,r-g-0.05);lq("conc",[w[0],ha+0.06,w[1]],[z[0],hb+0.06,z[1]],[v[0],hb+0.06,v[1]],[u[0],ha+0.06,u[1]],tapa);lq("conc",[v[0],hb-0.02,v[1]],[u[0],ha-0.02,u[1]],[u[0],ha+0.06,u[1]],[v[0],hb+0.06,v[1]],tapa);lq("conc",[w[0],ha-0.02,w[1]],[z[0],hb-0.02,z[1]],[z[0],hb+0.06,z[1]],[w[0],ha+0.06,w[1]],tapa);
    if(i===0)lq("stuc",[P[0],y,P[1]],[p[0],y,p[1]],[p[0],ha,p[1]],[P[0],ha,P[1]],k);if(i===n-1)lq("stuc",[q[0],y,q[1]],[Q[0],y,Q[1]],[Q[0],hb,Q[1]],[q[0],hb,q[1]],k);
    const m=Math.max(1,Math.ceil(Math.hypot(Q[0]-P[0],Q[1]-P[1])/0.6));for(let j=0;j<m;j++){const s=rnP(c,a+(b-a)*(j+0.5)/m,r-g/2);orCol(s[0]-0.3,s[1]-0.3,s[0]+0.3,s[1]+0.3,y,Math.min(ha,hb)+0.04);}}}
function rnBaranda(c,r,t0,t1,n,y0){const K=C3(0x5c8f3c);for(let i=0;i<n;i++){const a=rnP(c,t0+(t1-t0)*i/n,r),b=rnP(c,t0+(t1-t0)*(i+1)/n,r),y=y0+RN.Y;aseg("met",[a[0],y,a[1]],[b[0],y,b[1]],0.07,K);aseg("met",[a[0],y-0.32,a[1]],[b[0],y-0.32,b[1]],0.045,K);if(i%3===0)aseg("met",[a[0],y0>1.2?1:RN.Y,a[1]],[a[0],y,a[1]],0.05,K);}}
// tubo de secciones [z, y, radio x, radio y] (el fuselaje del avioncito)
function rnTubo(k,S,col){const N=10;for(let i=0;i<S.length-1;i++)for(let j=0;j<N;j++){const f=(q,t)=>{const s=S[q],a=t/N*6.2832;return [Math.cos(a)*s[2],s[1]+Math.sin(a)*s[3],s[0]];};lq(k,f(i,j),f(i,j+1),f(i+1,j+1),f(i+1,j),col);}}
function rnPlaza(){const R=aRand(2202),Y=RN.Y,C=RN.C,gr=Math.PI/180;
  // círculo: piso gris con rayos rojos, muro curvo por fuera y murete con baranda por dentro
  for(let i=0;i<36;i++){const a=rnP(C,i*10*gr,8.8),b=rnP(C,(i+1)*10*gr,8.8),m=rnP(C,(i*10+5)*gr,8.8);lq("pybal",[C[0],Y+0.02,C[1]],[b[0],Y+0.02,b[1]],[m[0],Y+0.02,m[1]],[a[0],Y+0.02,a[1]],C3(0x5f605d));}
  for(let i=0;i<12;i++)orEn(C[0],C[1],i*30*gr,0,()=>orPlano("pybal",2.4,-0.06,6.4,0.06,Y+0.026,true,C3(0x8a5040)));
  rnMuro(C,9,150*gr,375*gr,44,0.3,t=>Y+2.2+1.1*Math.sin(Math.max(0,Math.min(1,(t/gr-150)/190))*Math.PI*0.62),RN.ocre,RN.ocreO);
  const D=[C[0]-0.5,C[1]+0.6];rnMuro(D,6.9,188*gr,342*gr,28,0.28,()=>Y+0.85,RN.ocre,RN.ocreO);rnBaranda(D,6.76,188*gr,342*gr,24,1.25);rnBaranda(C,8.55,160*gr,340*gr,30,0.95);
  rnMuro([129.3,-178.8],2.1,0,360*gr,20,0.2,()=>Y+0.38,C3(0x9a6a4c),C3(0x8a8378));
  for(const g of [215,265,310]){const p=rnP(D,g*gr,5.9);rnBanca(p[0],p[1],g*gr+Math.PI/2);}
  orPapeles(124,-182,134,-174,Y+0.03,12,R);
  // avioncito de exhibición sobre su base
  orEn(126.2,-203.6,0.06,0,()=>{const B=C3(0xc9c7bd),J=C3(0xa83a2c),G=BC.grisO;orBC("conc",-1.3,-2.6,1.3,2.2,Y,Y+0.3,BC.gris);for(const [x,z] of [[-0.5,1],[0.5,1],[0,-1.9]]){aseg("met",[x*0.6,1.5,z],[x,0.45,z],0.08,G);orCol(x-0.06,z-0.06,x+0.06,z+0.06,0.45,1.5);}
    rnTubo("lac",[[2.6,1.75,0.05,0.05],[2.45,1.75,0.3,0.3],[1.6,1.78,0.42,0.44],[0.2,1.8,0.42,0.5],[-1.4,1.85,0.28,0.34],[-3.4,1.95,0.1,0.14],[-3.5,1.95,0.01,0.01]],B);
    for(const s of [-1,1]){RB("lac",s<0?-2.6:0.4,1.5,-0.1,s<0?-0.4:2.6,1.6,0.95,0.04,B);RB("lac",s<0?-2.7:2.2,1.49,-0.12,s<0?-2.2:2.7,1.61,0.97,0.04,J);RB("lac",s<0?-1:0.08,1.95,-3.4,s<0?-0.08:1,2.01,-2.9,0.02,J);}
    lq("lac",[0,2.05,-2.7],[0,2.02,-3.5],[0,2.85,-3.6],[0,2.75,-3.2],J);lq("lac",[0,2.02,-3.5],[0,2.05,-2.7],[0,2.75,-3.2],[0,2.85,-3.6],J);
    rnTubo("glass",[[0.75,2.18,0.05,0.02],[0.4,2.2,0.28,0.3],[-0.3,2.2,0.27,0.28],[-0.8,2.15,0.04,0.04]],BC.vidrio);aseg("wood",[-0.75,1.2,2.64],[0.7,2.3,2.64],0.09,BC.maderaO);orCol(-2.6,-0.1,2.6,0.95,1.45,1.65);orCol(-0.42,-3.4,0.42,2.6,1.4,2.3);});
  // juego de escalar: costillas de fierro, con su resbalín verde
  orEn(163.1,-189.2,0.42,0,()=>{const T=C3(0x7c8a86),n=8,F=(i,j)=>{const z=-3.4+6.8*i/n,w=1.5*Math.sqrt(Math.max(0.05,1-Math.pow(z/3.7,2))),a=Math.PI*j/6;return [Math.cos(a)*w,Y+Math.sin(a)*(0.8+w*0.95),z];};
    for(let i=0;i<=n;i++)for(let j=0;j<6;j++){aseg("met",F(i,j),F(i,j+1),0.045,i%4?T:RN.verde);if(i<n&&!(j===2&&i===3))aseg("met",F(i,j),F(i+1,j),0.035,T);}
    for(const [z,w,h] of [[0,1.3,2.1],[-2.2,0.95,1.7],[2.2,0.95,1.7]])orCol(-w,z-1.1,w,z+1.1,Y,h);
    for(let i=0;i<8;i++){const a=i/8*1.5,b=(i+1)/8*1.5,q=t=>[2.2+Math.cos(t)*1.6-0.3,2-t*1.2,-2.6-Math.sin(t)*1.6],u=t=>[2.2+Math.cos(t)*1.05-0.3,2-t*1.2,-2.6-Math.sin(t)*1.05];lq("plas",u(a),q(a),q(b),u(b),RN.verde);lq("plas",q(a),u(a),u(b),q(b),cmul(RN.verde,0.7));aseg("plas",[q(a)[0],q(a)[1]+0.12,q(a)[2]],[q(b)[0],q(b)[1]+0.12,q(b)[2]],0.06,RN.verde);}
    orCol(2,-4.3,3.6,-2.6,Y,1.6);for(let i=0;i<6;i++)aseg("met",[3.1,Y+0.3+i*0.3,-2.5],[3.6,Y+0.3+i*0.3,-2.5],0.03,T);for(const x of [3.1,3.6])aseg("met",[x,Y,-2.5],[x,2.5,-2.5],0.045,T);});
  // pérgola verde, con un paño vencido, y el resto del mobiliario
  for(const x of [140.4,144.2,148])for(const z of [-176.4,-174]){acylL("met",x,Y,z,0.06,2.5,8,RN.verde,false);orCol(x-0.07,z-0.07,x+0.07,z+0.07,Y,2.6);}
  for(const z of [-176.4,-174])aseg("met",[140.2,2.65,z],[148.2,2.65,z],0.08,RN.verde);for(let i=0;i<=16;i++)if(R()>0.15)aseg("met",[140.2+i*0.5,2.72,-176.7],[140.2+i*0.5+(i===5?0.4:0),i===5?1.1:2.72,-173.7],0.045,RN.verde);
  for(const [x,z,g] of [[133.4,-208.8,0],[138.4,-207.2,0.5],[158.4,-200.1,0.6],[164,-181.2,-2.6],[155.6,-179.6,2.5],[142.4,-177.6,0],[146,-172.8,3.1]])rnBanca(x,z,g);
  rnMuro([133.3,-198.4],2.4,0,360*gr,18,0.22,()=>Y+0.35,C3(0x8f8a80),C3(0x7c776e));
  for(let i=0;i<24;i++){const x=116.6+i*2.75;if(i%9===6)continue;aseg("met",[x,Y,-213.1],[x,1.05,-213.1],0.05,RN.verde);for(const y of [0.55,1.02])aseg("met",[x,y,-213.1],[x+2.75,y,-213.1],0.04,RN.verde);orCol(x,-213.15,x+2.75,-213.05,Y,1.05);}}
// prado, senderos de maicillo y árboles
function rnVerde(){const Y=RN.Y,R=aRand(2203),T=(P,h,c)=>pzPiso("G",P,Y+h,c);
  T([[114.6,-213],[182,-213],[182,-165],[114.6,-165]],0.006,RN.pasto);
  for(const P of [[[118,-210],[133,-209.5],[139,-205],[138,-196],[132,-187],[120,-187],[116,-200]],[[146,-165],[158,-165],[167,-183],[160,-186]],[[160,-186],[167,-183],[170,-200],[170,-207],[159,-207]],[[170,-207.5],[182,-207.5],[182,-202],[170,-200]],[[159,-207],[170,-207.4],[170,-209],[158,-208.6]],[[161,-177],[164,-180.5],[169,-174],[166,-170]],[[137,-178],[150,-178],[150,-171],[136,-171]]])T(P,0.012,RN.tierra);
  T([[82.7,-209],[114,-209],[114,-172.6],[82.7,-172.6]],0.008,0x9c5436);T([[80.6,-186.4],[82.7,-186.4],[82.7,-172.6],[80.6,-172.6]],0.008,0x9c5436); // arcilla
  let s=2300;for(const [x,z,h] of [[116.4,-211,13],[117,-197.5,14],[116.6,-190.6,12],[116.2,-174,11],[141.8,-192.4,12],[151.6,-211,13],[176,-211.4,12],[174.6,-178.4,11]])pzConifera(x,z,h,Y,s++,s%5===0);
  for(const [x,z,h,t] of [[117.2,-204.6,9,1],[116.6,-182.6,8,1],[142.6,-210.6,9,1],[147.6,-204.6,9,2],[154.4,-205.6,9,1],[145.4,-198,10,1],[153.4,-197.2,10,0],[148.4,-190.4,9,1],[154.6,-189.6,10,0],[143.6,-184,9,1],[151,-182.6,8,2],[166,-211.6,9,1],[173.8,-196.6,10,0],[176.8,-189.6,9,1],[171.4,-187.6,8,2],[171,-168.6,8,0],[179,-172.6,8,1]])pzArbol(x,z,h,t,Y,s++);
  for(const [x,z,h] of [[129.3,-178.8,4.6],[132.6,-198.9,6.5],[134.4,-197.6,4],[179.4,-199,7],[131.8,-211.2,5]])pzPalma(x,z,h,x<130||z>-200&&x<135?Y+0.2:Y+0.005,s++);
  for(const [x,z,v] of [[131,-190.6,false],[141.2,-203.8,false],[158.6,-194,true],[168.8,-196,false],[160.2,-171.4,false]])pzFarolito(x,z,v);
  for(let i=0;i<150;i++){const x=115.4+R()*66,z=-212.6+R()*46,d=Math.hypot(x-RN.C[0],z-RN.C[1]);if(d<9.6&&Math.hypot(x-129.3,z+178.8)>1.7)continue;const w=0.6+R(),h=0.25+R()*0.55;if((x>119&&x<138&&z<-188)||(x>158&&x<171&&z>-209)||(x>146&&z>-182&&x<166))if(i%6)continue;pzMata(x,Y+0.02,z,w,h,R()<0.45?0xb8a878:0x96a474);}}
