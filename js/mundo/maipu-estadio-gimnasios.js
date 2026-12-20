/* Metrorunners · js/mundo/maipu-estadio-gimnasios.js — el frente del estadio por 5 de Abril (Maipú real): los dos gimnasios municipales, la multicancha sobre
   su plataforma, las gradas de acceso, el muro con rayados y el portón de pilares blancos.
   Fuentes (dic. 2026): huellas de OpenStreetMap, satélite y tres vistas de Street View (enero de 2026). Los interiores son estimados: el nuevo quedó de
   albergue, con catres junto a las gradas; el viejo, de centro de acopio. El alto de la plataforma se midió a ojo en las fotos.
   Marco: a = al oriente, b = al sur, desde la esquina norponiente de la plataforma, girado 10,3°. Script clásico. */
"use strict";
const GI={X:801.5,Z:-98,G:0.18,HP:1.7,Y:0.15};
const GIC={chapa:C3(0x9a9c9a),chapaO:C3(0x7e8280),verde:C3(0x7f9468),blanco:C3(0xc4c4be),azul:C3(0x2f569a),naranja:C3(0xb4552a),horm:C3(0x99948a),piso:C3(0x9a744a)};
const giW=(a,b)=>{const c=Math.cos(GI.G),s=Math.sin(GI.G);return [GI.X+a*c-b*s,GI.Z+a*s+b*c];};
const giM=(x,z)=>{const c=Math.cos(GI.G),s=Math.sin(GI.G),u=x-GI.X,v=z-GI.Z;return [u*c+v*s,-u*s+v*c];};
// alto del suelo levantado; null donde manda el del mapa
function giH(x,z){const [a,b]=giM(x,z),H=GI.HP,Y=GI.Y;if(a>=-2.5&&a<62.5&&b>=-2.5&&(b<36||a>=19.5&&z<-37.2))return H;
  if(a>=-2.5&&a<19.5&&b>=36&&b<43.2)return H-(H-Y)/6*(Math.floor((b-36)/1.2)+1)+0.001;if(a>=-5&&a<-2.5&&b>=6&&b<26)return Y+(H-Y)*Math.min(1,(Math.floor((b-6)/1)+1)/18);return null;}
function gimnasiosConstruir(){giSuelo();const m=(n,f)=>estEn(n,GI.X,GI.Z,GI.G,f);m("@est8",giPlataforma);m("@est8",giCancha);estEn("@est9",0,0,0,giFrente);giNuevo();giViejo();}
function giSuelo(){const H=GI.HP,q=L=>L.map(p=>giW(p[0],p[1]));
  pzFilas(786,866,-101,-37,0.5,(x,z)=>{const h=giH(x,z);return h==null||h<=GI.Y+0.01?null:Math.round(h*100)/100;},(a,b,c,d,h)=>addBox((a+b)/2,0,(c+d)/2,b-a,h,d-c,"f"));
  for(let i=0;i<13;i++)for(let j=0;j<8;j++){const a=-2.5+i*5,b=-2.5+j*4.8125;pzPiso("PZ_HOR",q([[a,b],[a+5,b],[a+5,b+4.8125],[a,b+4.8125]]),H,dimc(0x8f8a80,0.92+((i*7+j*5)%6)*0.03));}
  const c0=giW(19.5,36),c1=giW(62.5,36);const at=(p,u)=>{const z=-37.25,t=(z-p[1])/Math.cos(GI.G);return [p[0]-t*Math.sin(GI.G),z];},d0=at(c0),d1=at(c1);for(let i=0;i<8;i++){const L=(p,r,t)=>[lerp(p[0],r[0],t),lerp(p[1],r[1],t)];pzPiso("G",[L(c0,c1,i/8),L(c0,c1,(i+1)/8),L(d0,d1,(i+1)/8),L(d0,d1,i/8)],H+0.005,i%3?0x56643a:0x66683c);}}
function giPlataforma(){const R=aRand(5101),H=GI.HP,Y=GI.Y,C=GIC;
  const muro=(s,c,t0,t1)=>{const n=Math.round((t1-t0)/3);for(let i=0;i<n;i++)orCara("conc",s,c,lerp(t0,t1,i/n),lerp(t0,t1,(i+1)/n),0,H,cmul(C.horm,0.82+R()*0.25));};
  muro("n",-2.5,-2.5,62.5);muro("w",-2.5,-2.5,36);muro("e",62.5,-2.5,52.5);muro("w",19.5,43.2,58.9);
  // gradas de acceso: seis escalones largos, con los costados cerrados
  for(let i=0;i<6;i++){const b=36+i*1.2,y=H-(H-Y)/6*(i+1),y1=y+(H-Y)/6;for(let j=0;j<4;j++){const a=-2.5+j*5.5,k=cmul(j%2?C3(0x8c6a50):C.horm,0.85+R()*0.22);orCara("conc","s",b,a,a+5.5,y,y1,k);if(i<5)orPlano("conc",a,b,a+5.5,b+1.2,y+0.004,true,cmul(k,1.05));}orCara("conc","w",-2.5,b,b+1.2,0,y,C.horm);orCara("conc","w",19.5,b,b+1.2,y,H,C.horm);}
  // rampa del poniente
  for(let i=0;i<20;i++){const b=6+i,y=Y+(H-Y)*Math.min(1,(i+1)/18);orPlano("conc",-5,b,-2.5,b+1,y+0.004,true,cmul(C.horm,0.9+R()*0.14));orCara("conc","n",b,-5,-2.5,y-(H-Y)/18,y,C.horm);orCara("conc","w",-5,b,b+1,0,y,cmul(C.horm,0.85));if(i===19)orCara("conc","s",b+1,-5,-2.5,0,y,C.horm);}
  // barandas de tubo naranjo, con las curvas de las fotos
  const bar=(P,c)=>{for(let i=0;i+1<P.length;i++){const p=P[i],q=P[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/2));for(const h of [0.55,1.05])aseg("met",[p[0],H+h,p[1]],[q[0],H+h,q[1]],0.055,C.naranja);for(let j=0;j<=n;j++)aseg("met",[lerp(p[0],q[0],j/n),H,lerp(p[1],q[1],j/n)],[lerp(p[0],q[0],j/n),H+1.05,lerp(p[1],q[1],j/n)],0.05,C.naranja);orCol(Math.min(p[0],q[0])-0.03,Math.min(p[1],q[1])-0.03,Math.max(p[0],q[0])+0.03,Math.max(p[1],q[1])+0.03,H,H+1.05);}};
  bar([[-2.4,-2.4],[62.4,-2.4]]);bar([[-2.4,-2.4],[-2.4,23.8]]);bar([[-2.4,26.4],[-2.4,35.9]]);bar([[19.6,36.1],[19.6,42.8]]);for(const a of [4.8,12.2])for(let i=0;i<6;i++){const y=H-(H-Y)/6*(i+1),b=36.6+i*1.2;aseg("met",[a,y,b],[a,y+0.95,b],0.05,C.naranja);if(i<5)aseg("met",[a,y+0.95,b],[a,y+0.95-(H-Y)/6,b+1.2],0.05,C.naranja);}
  // torres dobles de luz y un basurero
  for(const [a,b] of [[-1.6,1],[18.6,34.6]]){acylL("met",a,H,b,0.1,8.6,8,BC.metal,false);orCol(a-0.1,b-0.1,a+0.1,b+0.1,H,H+8);for(const e of [-0.5,0.5])orB("met",a+e-0.3,b-0.2,a+e+0.3,b+0.1,H+8.4,H+8.9,BC.grisO);}}
function giCancha(){const R=aRand(5102);orEn(0.9,2.6,0,0,()=>{const H=GI.HP;estPiso(17,30.4,H+0.012,C3(0x4d7a5c),C3(0x5c8064),R,false);estReja(0,0,17,0,3.2,R,ESC.malla,H);estReja(0,0,0,22.4,3.2,R,ESC.malla,H);estReja(0,25,0,30.4,3.2,R,ESC.malla,H);estReja(17,0,17,30.4,3.2,R,ESC.malla,H);});estAro(9.4,3.2,0,GI.HP);estAro(9.4,32.4,3.1416,GI.HP);}
/* ---- frente de 5 de Abril (coordenadas del mundo) ---- */
// rayados sin letras: fondo de color, formas hinchadas que se montan una en otra con contorno, brillo y sombra, y trazos encima
function giRayado(x0,x1,z,y0,y1,R){const PAL=[0x5a86a8,0xa85a78,0xb09444,0x6a4a86,0x4f8a6a,0x9c988e,0xa8623a,0x3c5f8c,0x8a3a3a],CO=()=>C3(PAL[Math.floor(R()*9)%9]);let capa=0;
  const mancha=(cx,cy,rx,ry,g,d,c,F)=>{const m=F.length,P=i=>{const t=i/m*6.2832,k=F[i%m],u=Math.cos(t)*rx*k,v=Math.sin(t)*ry*k;return [clamp(cx+u*Math.cos(g)-v*Math.sin(g),x0,x1),clamp(cy+u*Math.sin(g)+v*Math.cos(g),y0,y1),z+d];},o=[clamp(cx,x0,x1),clamp(cy,y0,y1),z+d];for(let i=0;i<m;i++)lq("pint",P(i),P(i+1),o,o,c);};
  for(let x=x0;x<x1-1;){const w=1.8+R()*2.6,c=CO(),e=CO(),n=3+Math.floor(R()*3),h=(y1-y0)*(0.62+R()*0.32),cy=y0+h*0.5+R()*(y1-y0-h),G=[0.8,1,1.1,0.9,1.05,0.85,1,1.15].map(v=>v*(0.85+R()*0.3));capa=0.006;
    mancha(x+w/2,cy,w*0.62,h*0.56,0,capa,cmul(e,0.55+R()*0.3),G);
    for(let i=0;i<n;i++){const F=Array.from({length:9},()=>0.72+R()*0.5),cx=x+w*(i+0.5)/n,rx=w/n*(0.72+R()*0.25),ry=h*(0.36+R()*0.16),g=(R()-0.5)*0.9,y=cy+(R()-0.5)*0.25,k=capa+0.003+i*0.0045;mancha(cx+0.05,y-0.05,rx*1.13,ry*1.11,g,k,C3(0x1a181f),F);mancha(cx,y,rx*0.94,ry*0.93,g,k+0.0015,cmul(c,0.72+i*0.11),F);mancha(cx-rx*0.2,y+ry*0.38,rx*0.3,ry*0.14,g,k+0.003,cmul(c,1.35),F);}
    for(let i=0;i<3;i++){let a=x+R()*w,b=y0+0.2+R()*(y1-y0-0.5);const t=R()<0.5?C3(0x1a181f):CO();for(let j=0;j<4;j++){const u=clamp(a+(R()-0.35)*0.5,x0,x1),v=clamp(b+(R()-0.5)*0.7,y0+0.05,y1-0.05);aseg("pint",[a,b,z+0.03],[u,v,z+0.03],0.035,t);a=u;b=v;}}
    for(let i=0;i<3;i++){const a=x+R()*w,b=cy-h*0.2;aseg("pint",[a,b,z+0.028],[a,Math.max(y0,b-0.3-R()*0.6),z+0.028],0.02,cmul(c,0.8));}x+=w*(0.82+R()*0.3);}}
function giFrente(){const R=aRand(5103),Y=GI.Y,C=GIC,B=C.blanco;
  // muro de contención, banda alta rosada y rayados
  for(let x=806;x<858.4;x+=3.3){const q=Math.min(x+3.3,858.6);orBC("stuc",x,-37.2,q,-36.85,0,2.1,cmul(C3(0xa8a094),0.88+R()*0.16));orBC("stuc",x,-37.25,q,-36.95,2.1,2.75,cmul(C3(0xb49a94),0.9+R()*0.14));}giRayado(806.4,858,-36.85,0.2,2.1,R);
  orBC("stuc",805.7,-37.2,806,-34.9,0,2.1,C.horm);
  // reja blanca de barrotes, desde el portón hasta el muro; un paño está en el suelo
  const reja=(x0,x1,z)=>{const n=Math.round((x1-x0)/2.6);for(let i=0;i<n;i++){const p=lerp(x0,x1,i/n),q=lerp(x0,x1,(i+1)/n);orBC("fierro",p-0.05,z-0.05,p+0.05,z+0.05,Y,Y+2.1,C.azul);if(i===4){orEn(p,z-0.3,0.1,0,()=>{for(let j=0;j<17;j++)aseg("fierro",[j*0.15,Y+0.05,-2],[j*0.15,Y+0.05,0],0.04,B);for(const d of [-1.8,-0.2])aseg("fierro",[0,Y+0.08,d],[2.5,Y+0.08,d],0.05,B);});continue;}for(let t=p+0.15;t<q-0.05;t+=0.16)aseg("fierro",[t,Y+0.1,z],[t,Y+2,z],0.04,B);for(const h of [0.25,1.85])aseg("fierro",[p,Y+h,z],[q,Y+h,z],0.05,B);orCol(p,z-0.03,q,z+0.03,Y,Y+2.05);}};
  reja(784.4,805.7,-35);
  // pilares blancos y hojas azules del portón; la del medio quedó abierta
  const pil=(x,z)=>{orBC("stuc",x-0.3,z-0.3,x+0.3,z+0.3,0,3,B);orB("stuc",x-0.36,z-0.36,x+0.36,z+0.36,3,3.12,cmul(B,0.9));};for(const [x,z] of [[764.4,-41.8],[767.6,-41.3],[778.6,-39.9],[781.6,-39.5],[784.2,-35]])pil(x,z);
  const hoja=(x0,z0,g,w)=>orEn(x0,z0,g,0,()=>{for(const h of [0.15,1.1,2.15])aseg("met",[0,Y+h,0],[w,Y+h,0],0.06,C.azul);for(let i=0;i<=Math.round(w/0.17);i++)aseg("met",[i*w/Math.round(w/0.17),Y+0.15,0],[i*w/Math.round(w/0.17),Y+2.15,0],0.03,C.azul);orCol(0,-0.03,w,0.03,Y,Y+2.2);});
  hoja(764.75,-41.75,0.155,2.5);hoja(767.95,-41.2,-1.2,5);hoja(773.9,-40.5,0.13,4.4);hoja(778.95,-39.85,0.13,2.3);
  orBC("stuc",781.5,-39.2,781.8,-34.9,0,2,cmul(B,0.9));orBC("stuc",781.8,-35.2,784,-34.9,0,2,cmul(B,0.9));
  // muro rosado del poniente, con la enredadera que dobla hacia el portón
  for(let x=735;x<756;x+=3){orBC("stuc",x,-34.2,x+3,-33.9,0,2.3,cmul(C3(0xb0948e),0.88+R()*0.16));}giRayado(735.4,755.6,-33.9,0.2,2.2,R);for(let i=0;i<5;i++){const x=756.4+i*1.65,z=-34.5-i*1.6;orEn(x,z,0.77,0,()=>orBC("stuc",-0.1,-0.15,2.2,0.15,0,2,cmul(C3(0xa39a8c),0.9+R()*0.1)));for(let j=0;j<3;j++)pzMata(x+0.5*j,1.1,z-0.5*j+0.35,1.5+R()*0.6,1.2+R()*0.6,0x5f7a44);}
  // astas y explanada de acceso
  for(let i=0;i<5;i++){const x=788+i*2.6;if(i===3){aseg("met",[x,Y+0.1,-42],[x+5.6,Y+0.12,-39.6],0.09,BC.metal);continue;}acylL("met",x,Y,-42,0.06,8.4,8,BC.metal,false);orCol(x-0.06,-42.06,x+0.06,-41.94,Y,Y+8);}
  bEdificio({id:353,x:785.6,z:-49,ang:0.18,W:4.4,L:4.6,v:2.2,ye:3.6,techo:"plano",col:0xc6c6c0,zocalo:0x2f569a,frentes:[{s:"w",t0:0.4,t1:4.2,d:3.6,tipo:"abierta",baja:0.12,rubro:"cuidador",cortina:0x8a8f90,caja:[1.2,2.6,"workshop"]}]});}
/* ---- casco común: muros de chapa con nervios, hastiales y techo a dos aguas con la cumbrera al oriente ---- */
function giCasco(G,k,R){const {W,L,Y,ye,yc,bajo}=G,T={L,ye,yc,vuelo:0.3};orBC("conc",0,0,W,L,0,Y,GIC.horm);
  for(const s of ["w","e","n","s"]){const c=s==="e"?W:s==="s"?L:0,hz=s==="n"||s==="s",t0=hz?0.25:0,t1=hz?W-0.25:L,e=s==="e"||s==="s"?1:-1,V=G.vanos[s]||[];orMuro("stuc",s,c,t0,t1,Y,Y+bajo,V.filter(v=>v[2]<Y+bajo),GIC.blanco,0.25);orMuro("stuc",s,c,t0,t1,Y+bajo,ye,V.filter(v=>v[2]>=Y+bajo),k,0.25);
    for(let t=t0+1;t<t1-0.4;t+=1.15){if(V.some(v=>t>v[0]-0.15&&t<v[1]+0.15&&v[2]>=Y+bajo))continue;const r=hz?[t,Math.min(c,c+e*0.07),t+0.12,Math.max(c,c+e*0.07)]:[Math.min(c,c+e*0.07),t,Math.max(c,c+e*0.07),t+0.12];orB("stuc",...r,Y+bajo,ye,cmul(k,0.8+R()*0.1));}
    for(const v of V){if(v[2]<Y+bajo)continue;const q=c-e*0.14;if(R()<0.6)orCara("glass",s,q,...v,BC.vidrio);const a=orPt(s,q,(v[0]+v[1])/2,v[2]),b=orPt(s,q,(v[0]+v[1])/2,v[3]);aseg("met",a,b,0.05,BC.grisO);const p=orPt(s,q-0.05,v[0],v[2]),u=orPt(s,q+0.05,v[1],v[3]);orCol(Math.min(p[0],u[0]),Math.min(p[2],u[2]),Math.max(p[0],u[0]),Math.max(p[2],u[2]),v[2],v[3]);}}
  orTecho(T,-0.3,W+0.3,G.huecos,G.ct,cmul(G.ct,0.86),C3(0x6f6c66));
  for(const c of [0,W])for(let i=0;i<10;i++){const p=L*i/10,q=L*(i+1)/10;for(const d of [0,c?-0.2:0.2])muTri("stuc",[c+d,ye,p],[c+d,ye,q],[c+d,orAguaY(T,q),q],[c+d,orAguaY(T,p),p],cmul(k,0.94));if(i%5===0)orCol(c?c-0.2:0,p,c?c:0.2,L*(i+5)/10,ye,(ye+yc)/2);}}
function giCerchas(G,n){const {W,L,ye,yc}=G,T={L,ye,yc,vuelo:0.3},F=C3(0x6a6e70);for(let i=1;i<n;i++){const a=W*i/n,m=8;aseg("met",[a,ye-0.5,0.3],[a,ye-0.5,L-0.3],0.14,F);for(let j=0;j<m;j++){const p=lerp(0.3,L-0.3,j/m),q=lerp(0.3,L-0.3,(j+1)/m);aseg("met",[a,orAguaY(T,p)-0.2,p],[a,orAguaY(T,q)-0.2,q],0.12,F);aseg("met",[a,ye-0.5,p],[a,orAguaY(T,(p+q)/2)-0.2,(p+q)/2],0.06,F);aseg("met",[a,orAguaY(T,(p+q)/2)-0.2,(p+q)/2],[a,ye-0.5,q],0.06,F);}}}
function giCatre(a,b,g,y,c,caido){orEn(a,b,g,0,()=>{const h=caido?0.12:0.42;for(const p of [0,0.75])aseg("met",[p,y+h,0],[p,y+h,1.9],0.04,BC.metal);for(const q of [0.1,1.8])for(const p of [0,0.75])aseg("met",[p,y,q],[p,y+h,q],0.04,BC.metal);orB("fab",0.02,0.02,0.73,1.88,y+h,y+h+0.07,C3(0xa8a498));lq("fab",[0.05,y+h+0.09,1.7],[0.9,y+h+0.02,1.6],[0.85,y+h+0.09,0.6],[0.05,y+h+0.1,0.7],C3(c));orCol(0,0,0.75,1.9,y,y+h+0.07);});}
/* ---- gimnasio nuevo: cancha de madera con gradas a los dos lados; quedó de albergue ---- */
const GN={W:40,L:42,Y:1.75,ye:11.6,yc:13.2,bajo:2.8,ct:C3(0xb2b4b0),huecos:[[22,6,28,12]],vanos:{w:[[17,20.4,1.75,4.35],[34.4,36.8,1.75,4.35]],e:[],n:[[8,10,9.6,10.4],[14,16,9.6,10.4],[20,22,9.6,10.4],[26,28,9.6,10.4],[32,34,9.6,10.4]],s:[[8,10,9.6,10.4],[14,16,9.6,10.4],[20,22,9.6,10.4],[26,28,9.6,10.4],[32,34,9.6,10.4]]}};
function giNuevo(){const p=giW(21,-0.5),G=GN,Y=G.Y;orEdificio({id:351,x:p[0],z:p[1],ang:GI.G,W:G.W,L:G.L,alto:13,kind:"ofi",dia:(x,y,z)=>0.6,botin:[{id:"gim-enfermeria",rotulo:"ENFERMERÍA DEL ALBERGUE",a:34.2,b:39.6,y:Y,tabla:"medical"},{id:"gim-bodega",rotulo:"IMPLEMENTOS DEPORTIVOS",a:34.2,b:2.4,y:Y,tabla:"civilian"}],
  fuera(){const R=aRand(5110),C=GIC;giCasco(G,C.chapa,R);
    // alero de la entrada y caseta azul en altura de la esquina surponiente
    orBC("met",-2.6,16.4,0,21,4.75,4.95,C.azul);for(const b of [16.6,20.6])orBC("met",-2.4,b,-2.2,b+0.2,Y-0.05,4.75,C.azul);orBC("stuc",-1.5,35.6,-0.02,42,4.9,8,C.azul);orB("met",-1.8,35.3,0.1,42.3,8,8.15,C.naranja);for(const [t0,t1] of [[36,37.8],[38,39.8],[40,41.7]]){orCara("dark","w",-1.515,t0,t1,5.9,7.4,BC.negro);orCara("glass","w",-1.53,t0,t1,5.9,7.4,BC.vidrio);}for(const b of [36,41.4])orBC("met",-1.4,b,-1.2,b+0.2,Y-0.05,4.9,BC.grisO);
    orBC("stuc",0.2,42.02,7.4,43.5,4.2,7.4,C.azul);for(let i=0;i<4;i++){orCara("dark","s",43.51,0.5+i*1.75,2+i*1.75,5.2,6.7,BC.negro);orCara("glass","s",43.52,0.5+i*1.75,2+i*1.75,5.2,6.7,BC.vidrio);}for(const a of [-0.6,7.8]){aseg("met",[a,4.2,42.1],[a,4.8,44.2],0.07,C.naranja);aseg("met",[a,4.8,44.2],[a,3,44.2],0.07,C.naranja);}
    // puertas: una hoja abierta en cada entrada
    for(const [b,w] of [[17,1.65],[34.4,1.15]])orEn(0.12,b,2.2,0,()=>{orB("met",0,-0.03,w,0.03,Y,Y+2.5,C.azul);orCol(0,-0.04,w,0.04,Y,Y+2.5);});},
  lejos(){orFalso("w",0.27,17.1,20.3,Y,4.3,8,5111);orFalso("w",0.27,34.5,36.7,Y,4.3,6,5112);},
  dentro:function*(){const R=aRand(5113),C=GIC;for(let i=0;i<10;i++)for(let j=0;j<10;j++){const a=0.3+i*3.94,b=0.3+j*4.14;orPlano("wood",a,b,a+3.94,b+4.14,Y+0.004,true,cmul(R()<0.08?C3(0x84633e):C.piso,0.86+R()*0.2));}yield;
    const L=(a0,b0,a1,b1)=>orPlano("pint",Math.min(a0,a1)-0.03,Math.min(b0,b1)-0.03,Math.max(a0,a1)+0.03,Math.max(b0,b1)+0.03,Y+0.012,true,cmul(C.blanco,0.85)),x0=12.5,x1=27.5,y0=7,y1=35;L(x0,y0,x1,y0);L(x0,y1,x1,y1);L(x0,y0,x0,y1);L(x1,y0,x1,y1);L(x0,21,x1,21);for(const [b,s] of [[y0,1],[y1,-1]]){L(17.5,b,17.5,b+s*5.8);L(22.5,b,22.5,b+s*5.8);L(17.5,b+s*5.8,22.5,b+s*5.8);}for(let i=0;i<16;i++){const t=i*0.3927,u=t+0.3927;aseg("pint",[20+Math.cos(t)*1.8,Y+0.01,21+Math.sin(t)*1.8],[20+Math.cos(u)*1.8,Y+0.01,21+Math.sin(u)*1.8],0.05,C.blanco);}
    estAro(20,5.8,0,Y);estAro(20,36.2,3.1416,Y,true);giCerchas(G,6);yield;
    // gradas de hormigón a los dos lados, con asientos de tabla y pasillos
    const grada=(e,b0,b1)=>{for(let f=0;f<7;f++){const y=Y+0.4*(f+1),u=7.2-f*0.95,a0=e?40-u:u-0.95,a1=a0+0.95;orBC("conc",a0,b0,a1,b1,Y,y,cmul(C.horm,0.85+R()*0.18));if(R()>0.1)for(let j=0;j<3;j++)if(R()>0.12){const p=lerp(b0,b1,j/3)+0.1,q=lerp(b0,b1,(j+1)/3)-0.1;orB("wood",a0+0.3,p,a0+0.65,q,y+0.02,y+0.08,cmul(f%2?C.azul:C.naranja,0.8+R()*0.3));}}};
    grada(0,6,15.6);grada(0,22.6,33);grada(1,8,20);yield;grada(1,21.6,33);
    // albergue: catres en hileras sobre la cancha, biombos de lona y bultos
    for(let i=0;i<4;i++)for(let j=0;j<6;j++){if(R()<0.28)continue;const a=13.4+i*3.6,b=9.6+j*4.1+(j>2?1.2:0);giCatre(a+R()*0.3,b+R()*0.3,(R()-0.5)*0.4,Y,[0x6a3a34,0x3c4a5c,0x5a5f48,0x7c6f58][(i+j)%4],R()<0.2);if(R()<0.5)orEn(a+1.25,b+0.4,R()*0.4,0,()=>{RB("fab",0,Y,0,0.5,Y+0.32,0.35,0.08,C3([0x4a3a5c,0x35513c,0x7a4a2c][(i*2+j)%3]));});}yield;
    for(const [a,b] of [[12.2,14.2],[19.4,22.2],[26.6,14.6]])orEn(a,b,0.05,0,()=>{for(const p of [0,1.6,3.2])aseg("met",[p,Y,0],[p,Y+1.8,0],0.04,BC.metal);for(let i=0;i<2;i++)if(R()<0.8){const p=i*1.6,q=p+1.58;lq("fab",[p,Y+0.15,0.01],[q,Y+0.15,0.01],[q,Y+1.75,0.01],[p,Y+1.75,0.01],ESC.lona2);lq("fab",[q,Y+0.15,-0.01],[p,Y+0.15,-0.01],[p,Y+1.75,-0.01],[q,Y+1.75,-0.01],ESC.lona2);}orCol(0,-0.03,3.2,0.03,Y,Y+1.8);});
    // rincones: enfermería al sur, bodega al norte, marcador caído
    for(const [b0,b1] of [[35,35.15],[5.85,6]]){orBC("stuc",31,b0,32.4,b1,Y,Y+2.6,C.blanco);orBC("stuc",33.8,b0,39.75,b1,Y,Y+2.6,C.blanco);orBC("stuc",32.4,b0,33.8,b1,Y+2.1,Y+2.6,C.blanco);}orBC("stuc",30.85,35,31,41.75,Y,Y+2.6,C.blanco);orBC("stuc",30.85,0.25,31,6,Y,Y+2.6,C.blanco);giCatre(37.6,37,0.1,Y,0xa8a49a,false);giCatre(35.6,36.6,-0.1,Y,0xa8a49a,false);rbRepisa(31.3,41.2,0,2.4,Y,R,0.25,0x7c8278);rbRepisa(31.3,0.4,0,2.4,Y,R,0.3,0x7c8278);for(let i=0;i<7;i++)orEn(33+R()*5.5,3.2+R()*2,0,0,()=>RB("plas",-0.12,Y+0.01,-0.12,0.12,Y+0.25,0.12,0.11,C3([0xa8582c,0xb4ac98,0x7a5a3a][i%3])));
    orEn(5.4,39.4,0.25,0,()=>{RB("met",0,Y,0,3.2,Y+0.3,1.6,0.05,BC.negro);orCol(0,0,3.2,1.6,Y,Y+0.3);});orPapeles(1,34,30,41,Y,50,R);orPapeles(9,8,30,34,Y,60,R);
    for(let i=0;i<6;i++)orEn(22.4+(i%3)*2+R()*0.2,6.5+Math.floor(i/3)*1.3+R()*0.2,(R()-0.5)*0.5,0,()=>orB("zinc",0,0,0.9+R()*0.7,0.5,Y+0.02+R()*0.1,Y+0.16,cmul(C.chapaO,0.8+R()*0.3)));}});}
/* ---- gimnasio viejo, de techo verde: centro de acopio saqueado ---- */
const GV={W:36,L:43,Y:0.2,ye:7.4,yc:9.8,bajo:2.6,ct:C3(0x7f9468),huecos:[[8,25,13,32],[25,4,29,9]],vanos:{w:[[19.4,22.6,0.2,2.75]],s:[[6,7.4,0.2,2.5]],e:[],n:[[6,10,5.4,6.3],[13,17,5.4,6.3],[20,24,5.4,6.3],[27,31,5.4,6.3]]}};
function giViejo(){const G=GV,Y=G.Y,C=GIC;orEdificio({id:352,x:819.5,z:-149,ang:0.189,W:G.W-2,L:G.L,alto:9.6,kind:"ofi",dia:()=>0.6,botin:[{id:"gim-acopio",rotulo:"CENTRO DE ACOPIO",a:29.5,b:38.6,y:Y,tabla:"civilian"},{id:"gim-herramientas",rotulo:"PAÑOL",a:30.6,b:4.2,y:Y,tabla:"workshop"}],
  fuera(){const R=aRand(5120),g=Object.assign({},G,{W:G.W-2});giCasco(g,C3(0xa9ad98),R);orBC("conc",-2.2,18,-0.02,24,2.95,3.15,C.horm);for(const b of [18.2,23.5])orBC("conc",-2.1,b,-1.8,b+0.3,0.15,2.95,C.horm);orEn(0.1,19.5,2.6,0,()=>{orB("met",0,-0.03,1.5,0.03,Y,2.65,C3(0x44603c));orCol(0,-0.04,1.5,0.04,Y,2.65);});giRayado2(R);},
  lejos(){orFalso("w",0.27,19.5,22.5,Y,2.7,8,5121);},
  dentro:function*(){const R=aRand(5123),W=G.W-2,k=C3(0x6f7f72);for(let i=0;i<8;i++)for(let j=0;j<10;j++)orPlano("cer",0.3+i*4.17,0.3+j*4.23,0.3+(i+1)*4.17,0.3+(j+1)*4.23,Y+0.004,true,cmul(k,0.86+R()*0.2));giCerchas(Object.assign({},G,{W}),5);yield;
    // estanterías de acopio en calles, casi vacías
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){const a=10.5+i*5.4,b=7+j*15.5;orEn(a,b,0,0,()=>{for(const p of [0,0.8])for(const q of [0,3.6,7.2,10.8])aseg("met",[p,Y,q],[p,Y+3,q],0.07,C3(0x3f5f8a));for(const h of [0.15,1.2,2.25]){for(let m=0;m<3;m++){if(R()<0.14)continue;orB("wood",0,m*3.6+0.05,0.8,m*3.6+3.55,Y+h,Y+h+0.04,BC.madera);if(R()<0.5){const q=m*3.6+0.4+R()*2;orB("caj",0.1,q,0.7,q+0.6,Y+h+0.04,Y+h+0.45,cmul(C3(0x9a7a4e),0.8+R()*0.3));}}for(const p of [0,0.8])aseg("met",[p,Y+h,0],[p,Y+h,10.8],0.05,C.naranja);}orCol(0,0,0.8,10.8,Y,Y+2.6);});yield;}
    // mesones de la entrada, pallets, bidones de agua vacíos y sacos
    rbMeson(4.6,16,Math.PI/2,3.2,Y,0x7a6244,R,false);rbMeson(4.6,24,Math.PI/2,3.2,Y,0x7a6244,R,true);
    for(let i=0;i<16;i++){const a=1.4+R()*6,b=i%2?2+R()*11:29+R()*11;orEn(a,b,R()*1.5,0,()=>{if(i%4===0){for(let j=0;j<5;j++)orB("wood",0,j*0.22,1.1,j*0.22+0.13,Y+0.1,Y+0.12,BC.madera);for(const d of [0,0.5,1])orB("wood",d,0,d+0.09,1,Y,Y+0.1,BC.madera);}else if(i%4<3){acylL("plas",0,Y,0,0.16,0.42,10,C3(0x5f8ab0),true);if(R()<0.5)acylL("plas",0.4,Y,0.1,0.16,0.42,10,C3(0x5f8ab0),true);}else RB("fab",0,Y,0,0.8,Y+0.24,0.5,0.1,C3(0xa89a7c));});}yield;
    // gradas de madera plegadas contra el muro norte y colchonetas
    for(let f=0;f<4;f++)orBC("wood",11+0.2,0.4+f*0.55,27,0.95+f*0.55,Y,Y+1.6-f*0.4,cmul(BC.madera,0.8+f*0.07));for(let i=0;i<3;i++)RB("fab",29,Y+i*0.2,1,31.6,Y+i*0.2+0.19,2.6,0.05,cmul(C.azul,0.8+i*0.1));orCol(29,1,31.6,2.6,Y,Y+0.6);estAro(17,41.6,3.1416,Y);orPapeles(2,3,32,41,Y,90,R);}});}
function giRayado2(R){for(let i=0;i<6;i++){const b=2+i*2.6;aseg("pint",[-0.012,0.7+R()*0.6,b],[-0.012,1.1+R()*0.8,b+1.6],0.07,C3([0x2c2a34,0x7a3050,0x35607a][i%3]));aseg("pint",[-0.012,1.6,b+0.2],[-0.012,0.8+R()*0.4,b+1],0.05,C3(0x2c2a34));}}
