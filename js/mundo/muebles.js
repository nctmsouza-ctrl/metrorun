/* Cyber-Vet · js/mundo/muebles.js — muebles, interiores y planos de casas, bloques y edificios.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= MUEBLES v2 · texturas finas + geometría suave (normales por vértice) ================= */
(function(){const R=aRand(4471),C=(al,i,r,g,b)=>{al[i*4]=r;al[i*4+1]=g;al[i*4+2]=b;};
  // tela tejida (trama y urdimbre visibles, pelusa) — 0,3 m
  ATS.fab=0.3;ATX.fab=mkTS(256,4,(S,al,hh,ro)=>{const n1=tnoise(S,6,4,R),n2=tnoise(S,64,2,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),cx=x&7,cy=y&7,ov=((x>>3)+(y>>3))&1,
    tw=ov?Math.sin(Math.PI*(cx+0.5)/8):Math.sin(Math.PI*(cy+0.5)/8),v=0.8+0.14*tw+(n1[i]-0.5)*0.08+(n2[i]-0.5)*0.06+(w-0.5)*0.05;C(al,i,236*v,236*v,236*v);hh[i]=tw*0.7+w*0.12;ro[i]=0.96;}});
  // lino de cama (tejido fino + arrugas suaves) — 1,2 m
  ATS.lino=1.2;ATX.lino=mkTS(512,5,(S,al,hh,ro)=>{const n1=tnoise(S,5,3,R),n2=tnoise(S,18,2,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),f=((x+y)&3)<2?1:0,
    wr=n1[i]*0.6+n2[i]*0.4,v=0.92+(wr-0.5)*0.05+f*0.02+(w-0.5)*0.02;C(al,i,242*v,240*v,236*v);hh[i]=wr*0.5+f*0.08;ro[i]=0.95;}});
  // cuero (grano de piel) — 0,35 m
  ATS.cuero=0.35;ATX.cuero=mkTS(256,5,(S,al,hh,ro)=>{const n1=tnoise(S,40,2,R),n2=tnoise(S,6,3,R);for(let i=0;i<S*S;i++){const w=R(),p=Math.abs(n1[i]-0.5)*2,v=0.86+p*0.12+(n2[i]-0.5)*0.1+(w-0.5)*0.03;
    C(al,i,232*v,226*v,220*v);hh[i]=1-p*p;ro[i]=0.42+p*0.18;}});
  // madera con veta recta (fibras + anillos) — 1,0 m, tinte por color de vértice
  ATS.wood=1.0;ATX.wood=mkTS(512,2.5,(S,al,hh,ro)=>{const nw=tnoise(S,3,4,R),nf=tnoise(S,128,1,R),PLK=[R(),R(),R(),R()];for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),pl=PLK[(y>>7)&3],
    ring=(y*0.07+nw[i]*0.8+Math.sin(x*0.012+pl*6)*0.35+pl*7)%1,late=Math.pow(Math.max(0,1-Math.abs(ring-0.5)*7),2),fib=(nf[i]-0.5),v=0.86+pl*0.07-late*0.1+fib*0.09+(w-0.5)*0.025;
    C(al,i,236*v,224*v,210*v);hh[i]=0.5-late*0.3+fib*0.3;ro[i]=0.5+late*0.15;}});
  // mármol blanco con vetas — 1,2 m
  ATS.marmol=1.2;ATX.marmol=mkTS(512,1.2,(S,al,hh,ro)=>{const n1=tnoise(S,3,6,R),n2=tnoise(S,8,4,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),
    t=Math.abs(Math.sin((x/S+y/S*0.6)*Math.PI*3+n1[i]*9)),vein=Math.pow(1-t,18)*0.5+Math.pow(Math.abs(Math.sin(n2[i]*20)),60)*0.25,v=0.95-vein*0.45+(n2[i]-0.5)*0.04;
    C(al,i,240*v,240*v,238*v);hh[i]=0.5;ro[i]=0.14+vein*0.1;}});
  // papel mural (líneas finas + motivo pequeño) — 0,6 m
  ATS.papel=0.64;ATX.papel=mkTS(256,1.5,(S,al,hh,ro)=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),xx=x&63,yy=y&63,str=(xx>29&&xx<34)?0.9:1,
    dx=Math.abs((x&127)-64),dy=Math.abs(((y+((x>>7)&1)*64)&127)-64),mot=(dx+dy<14&&dx+dy>9)?0.9:1,v=0.97*str*mot+(w-0.5)*0.02;C(al,i,240*v,238*v,232*v);hh[i]=(str<1||mot<1)?0.3:0.5+w*0.1;ro[i]=0.85;}});
  // listones de cajón de feria — 0,6 m
  ATS.caj=0.6;ATX.caj=mkTS(256,4,(S,al,hh,ro)=>{const nw=tnoise(S,4,3,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),yy=y&63,gap=yy<5,gr=0.5+0.5*Math.sin(x*0.08+nw[i]*10),v=gap?0.35:0.78+gr*0.12+(w-0.5)*0.06;
    C(al,i,214*v,180*v,130*v);hh[i]=gap?0:0.7+gr*0.1;ro[i]=0.85;}});
  // ---- texturas pintadas (UV explícito, sin repetición) ----
  const paint=(w,h,fn)=>{const c=mkCanvas(w,h),g=c.getContext("2d",{willReadFrequently:true});fn(g,w,h);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=ANISO;return {map:t};};
  const grain=(g,w,h,a)=>{const d=g.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const n=(R()-0.5)*a;p[i]+=n;p[i+1]+=n;p[i+2]+=n;}g.putImageData(d,0,0);};
  // lomos de libros: 8 variantes en u
  ATX.lomo=paint(512,256,(g,W,H)=>{for(let k=0;k<8;k++){const x=k*64;g.fillStyle="#e8e4dc";g.fillRect(x,0,64,H);const s=k%4;
    g.fillStyle=s===0?"#c8a040":s===1?"#2a2420":s===2?"#f4f0e8":"#8a2a2a";const bh=[14,8,22,10][s];g.fillRect(x,18,64,bh);g.fillRect(x,H-18-bh,64,bh);
    if(k&1){g.fillRect(x,40+bh,64,3);g.fillRect(x,H-44-bh,64,3);}g.fillStyle=s===1?"#f0e6c8":"#3a3430";for(let j=0;j<3+(k%3);j++)g.fillRect(x+22+(j%2)*6,70+j*22,12+((k*7+j*3)%9),5);
    g.fillStyle="rgba(0,0,0,.18)";g.fillRect(x,0,5,H);g.fillRect(x+59,0,5,H);}grain(g,W,H,16);});
  // cuadros: 8 obras en 4×2
  ATX.arte=paint(1024,512,(g,W,H)=>{const cw=256,ch=256,cell=(k,f)=>{g.save();g.translate((k%4)*cw,(k>>2)*ch);g.beginPath();g.rect(0,0,cw,ch);g.clip();f();g.restore();};
    const grd=(y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q;};
    cell(0,()=>{g.fillStyle=grd(0,170,"#2a1a4a","#f09048");g.fillRect(0,0,cw,ch);g.fillStyle="#3a2a3a";g.beginPath();g.moveTo(0,190);for(let x=0;x<=cw;x+=16)g.lineTo(x,120+Math.sin(x*0.05)*30+Math.sin(x*0.13)*14);g.lineTo(cw,ch);g.lineTo(0,ch);g.fill();
      g.fillStyle="#f4f0f4";for(const [x,y] of [[60,104],[150,96],[210,118]]){g.beginPath();g.moveTo(x-22,y+18);g.lineTo(x,y-4);g.lineTo(x+22,y+18);g.fill();}g.fillStyle="#1e2a1a";g.fillRect(0,214,cw,42);});
    cell(1,()=>{g.fillStyle=grd(0,140,"#86b8d8","#e8d8c0");g.fillRect(0,0,cw,140);g.fillStyle=grd(140,ch,"#2a6a8a","#123a52");g.fillRect(0,140,cw,116);g.fillStyle="#fff4d0";g.beginPath();g.arc(180,110,22,0,7);g.fill();
      g.strokeStyle="rgba(255,255,255,.5)";g.lineWidth=2;for(let i=0;i<14;i++){const y=150+i*7;g.beginPath();g.moveTo(10+i*13%60,y);g.lineTo(60+i*17%120,y);g.stroke();}});
    cell(2,()=>{g.fillStyle="#efe8da";g.fillRect(0,0,cw,ch);const C=["#c8302a","#1a3a8a","#e8b820","#1a1a1a"];g.fillStyle=C[0];g.fillRect(20,20,120,110);g.fillStyle=C[1];g.fillRect(150,140,86,96);g.fillStyle=C[2];g.fillRect(20,170,70,66);
      g.fillStyle=C[3];for(const [x,y,w,h] of [[140,0,8,ch],[0,130,cw,8],[90,130,8,126],[148,60,108,6]])g.fillRect(x,y,w,h);});
    cell(3,()=>{g.fillStyle="#2a3038";g.fillRect(0,0,cw,ch);g.fillStyle="#6a4a2a";g.beginPath();g.moveTo(100,250);g.lineTo(156,250);g.lineTo(168,180);g.lineTo(88,180);g.fill();g.strokeStyle="#3a6a2a";g.lineWidth=3;
      for(let i=0;i<9;i++){g.beginPath();g.moveTo(128,182);g.quadraticCurveTo(128+(i-4)*12,120,128+(i-4)*22,70+Math.abs(i-4)*8);g.stroke();}
      for(let i=0;i<9;i++){g.fillStyle=["#d83a4a","#f0c040","#f4f0e8","#e86a2a"][i%4];const x=128+(i-4)*22,y=70+Math.abs(i-4)*8;for(let p=0;p<6;p++){g.beginPath();g.arc(x+Math.cos(p)*7,y+Math.sin(p)*7,6,0,7);g.fill();}g.fillStyle="#3a2a10";g.beginPath();g.arc(x,y,4,0,7);g.fill();}});
    cell(4,()=>{g.fillStyle=grd(0,ch,"#a8c8b8","#4a6a4a");g.fillRect(0,0,cw,ch);for(let i=0;i<22;i++){const x=(i*47)%cw,s=40+(i*13)%50,y=ch-20-(i%3)*18;g.fillStyle=["#1e3a24","#2a4a2a","#355a30"][i%3];g.beginPath();g.moveTo(x-s/3,y);g.lineTo(x,y-s*1.6);g.lineTo(x+s/3,y);g.fill();}});
    cell(5,()=>{g.fillStyle=grd(0,ch,"#0a0a24","#3a1a4a");g.fillRect(0,0,cw,ch);for(let i=0;i<12;i++){const x=i*22,h=60+((i*53)%120);g.fillStyle="#141428";g.fillRect(x,ch-h,20,h);
      for(let yy=ch-h+6;yy<ch-6;yy+=9)for(let xx=x+3;xx<x+18;xx+=6)if(((xx*7+yy*3)%5)<2){g.fillStyle=["#ffd27a","#7ae8ff","#ff7ad8"][(xx+yy)%3];g.fillRect(xx,yy,3,4);}}});
    cell(6,()=>{g.fillStyle="#e8dcc4";g.fillRect(0,0,cw,ch);g.lineCap="round";for(let i=0;i<18;i++){g.strokeStyle=["#1a4a6a","#c84a2a","#e8a030","#2a2a2a","#6a8a5a"][i%5];g.lineWidth=4+(i%4)*5;g.globalAlpha=0.8;g.beginPath();
      g.moveTo((i*61)%cw,(i*37)%ch);g.bezierCurveTo((i*91)%cw,(i*17)%ch,(i*29)%cw,(i*73)%ch,(i*113)%cw,(i*53)%ch);g.stroke();}g.globalAlpha=1;});
    cell(7,()=>{g.fillStyle="#d8c8a8";g.fillRect(0,0,cw,ch);for(let r=0;r<6;r++)for(let c=0;c<6;c++){const x=c*44+22,y=r*44+22,col=["#8a1a1a","#1a1a1a","#e8e0d0"][(r+c)%3];g.fillStyle=col;g.beginPath();g.moveTo(x,y-18);g.lineTo(x+18,y);g.lineTo(x,y+18);g.lineTo(x-18,y);g.fill();
      g.fillStyle="#d8c8a8";g.beginPath();g.moveTo(x,y-7);g.lineTo(x+7,y);g.lineTo(x,y+7);g.lineTo(x-7,y);g.fill();}});
    g.strokeStyle="rgba(0,0,0,.25)";for(let i=0;i<1400;i++){g.lineWidth=0.5;g.beginPath();const x=R()*W,y=R()*H;g.moveTo(x,y);g.lineTo(x+R()*3,y+R()*3);g.stroke();}grain(g,W,H,14);});
  // alfombras: 4 diseños en 2×2 (borde, flecos, medallón)
  ATX.alfombra=paint(512,512,(g,W,H)=>{const P=[["#7a2a2a","#e8d8b8","#2a3a5a","#c89a4a"],["#2a3a4a","#d8d0c0","#8a5a3a","#5a7a8a"],["#c8c0b0","#4a4a4a","#8a8a80","#e8e4dc"],["#6a3a2a","#e0d4b8","#2a3a4a","#c8a860"]];
    for(let k=0;k<4;k++){const x0=(k&1)*256,y0=(k>>1)*256,p=P[k];g.save();g.translate(x0,y0);g.fillStyle=p[0];g.fillRect(0,0,256,256);g.fillStyle=p[1];g.fillRect(14,14,228,228);g.fillStyle=p[0];g.fillRect(22,22,212,212);
      if(k===2){for(let i=0;i<256;i+=16){g.fillStyle=(i/16)%2?p[1]:p[2];g.fillRect(28,28+i*0.78,200,6);}}
      else{g.fillStyle=p[2];g.beginPath();g.moveTo(128,40);g.lineTo(220,128);g.lineTo(128,216);g.lineTo(36,128);g.fill();g.fillStyle=p[3];g.beginPath();g.moveTo(128,76);g.lineTo(180,128);g.lineTo(128,180);g.lineTo(76,128);g.fill();
        g.fillStyle=p[1];for(const [a,b] of [[50,50],[206,50],[50,206],[206,206]]){g.beginPath();g.arc(a,b,10,0,7);g.fill();}g.fillStyle=p[0];g.beginPath();g.arc(128,128,14,0,7);g.fill();}
      g.fillStyle=p[1];for(let i=2;i<256;i+=4){g.fillRect(i,0,2,6);g.fillRect(i,250,2,6);}g.restore();}grain(g,W,H,22);});
  // envases de supermercado: 8 diseños en 4×2
  ATX.caja=paint(512,256,(g,W,H)=>{const C=[["#d8302a","#f4e8c8"],["#1a5ab8","#f0f0f0"],["#f0c020","#2a2a2a"],["#2a8a4a","#f8f0d8"],["#f4f4f0","#1a6ac8"],["#6a2a8a","#f0d040"],["#e86a1a","#ffffff"],["#3a2a1a","#e8c890"]];
    for(let k=0;k<8;k++){const x=(k%4)*128,y=(k>>2)*128,c=C[k];g.fillStyle=c[0];g.fillRect(x,y,128,128);g.fillStyle=c[1];g.fillRect(x+10,y+30,108,40);g.fillStyle=c[0];g.fillRect(x+18,y+40,60,8);g.fillRect(x+18,y+54,80,6);
      g.fillStyle=c[1];g.beginPath();g.arc(x+64,y+96,16,0,7);g.fill();g.fillRect(x+8,y+8,30,8);}grain(g,W,H,10);});
  // hojas (con transparencia)
  ATX.hoja=paint(256,256,(g,W,H)=>{g.clearRect(0,0,W,H);for(let k=0;k<4;k++){const x0=(k&1)*128,y0=(k>>1)*128;g.save();g.translate(x0+64,y0+124);
      for(let l=0;l<(k<2?7:5);l++){const a=-1.3+l*(2.6/((k<2?7:5)-1)),L=k<2?70+((l*13)%20):95;g.save();g.rotate(a*0.6);g.fillStyle=["#2e5a26","#3a6a2c","#24502a","#4a7a34"][(k+l)%4];
        g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(k<2?18:30,-L*0.5,0,-L);g.quadraticCurveTo(k<2?-18:-30,-L*0.5,0,0);g.fill();g.strokeStyle="rgba(200,230,160,.45)";g.lineWidth=1.2;g.beginPath();g.moveTo(0,0);g.lineTo(0,-L*0.95);g.stroke();g.restore();}g.restore();}});
})();
Object.assign(ANS,{fab:0.55,lino:0.15,cuero:0.6,wood:0.12,marmol:0.08,papel:0.25,caj:0.7});
Object.assign(AROUGH,{lac:0.32,plas:0.45,goma:0.9,cromo:0.16,espejo:0.04,porc:0.1,lomo:0.8,arte:0.85,alfombra:0.98,caja:0.6,hoja:0.65});
/* ---- malla suave en el sistema del mueble ---- */
let FB=null;
function fbase(){const a=pmap(0,0),bx=pmap(1,0),bz=pmap(0,1),o=WP(a[0],PY,a[1]),X=WP(bx[0],PY,bx[1]),Z=WP(bz[0],PY,bz[1]);FB={o,ex:[X[0]-o[0],X[2]-o[2]],ez:[Z[0]-o[0],Z[2]-o[2]]};}
function xfm(o){o=o||{};const t=o.t||[0,0,0],sc=o.s||[1,1,1],ry=o.ry||0,rx=o.rx||0,rz=o.rz||0,cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
  const rot=(x,y,z)=>{const x1=x*cz-y*sz,y1=x*sz+y*cz,y2=y1*cx-z*sx,z2=y1*sx+z*cx;return [x1*cy+z2*sy,y2,-x1*sy+z2*cy];};
  return {P:v=>{const r=rot(v[0]*sc[0],v[1]*sc[1],v[2]*sc[2]);return [r[0]+t[0],r[1]+t[1],r[2]+t[2]];},N:v=>rot(v[0]/sc[0],v[1]/sc[1],v[2]/sc[2])};}
function ftint(col,y,lamp){let f=1;if(!lamp){if(AGR)f*=1-0.3*Math.exp(-Math.max(0,y-AY0)*1.6);if(AIN){const t=Math.max(0,Math.min(1,(y-AIN[0])/(AIN[1]-AIN[0])));f*=AIN[2]+(AIN[3]-AIN[2])*t;}}const m=lamp?[1,1,1]:ACM;return [col[0]*f*m[0],col[1]*f*m[1],col[2]*f*m[2]];}
// V,N en coordenadas locales de la pieza; UV opcional (si falta: proyección por eje dominante en el sistema del mueble)
function aemit(k,V,N,UV,idx,col,o,cols){fbase();const X=xfm(o),B=abat(k,false),i0=B.nv,ts=ATS[k]||1,lamp=k==="lamp",F=FB,W=[],WN=[];
  for(let j=0;j<V.length;j++){const p=X.P(V[j]),nn=X.N(N[j]),nl=Math.hypot(nn[0],nn[1],nn[2])||1,n=[nn[0]/nl,nn[1]/nl,nn[2]/nl];
    const w=[F.o[0]+F.ex[0]*p[0]+F.ez[0]*p[2],F.o[1]+p[1],F.o[2]+F.ex[1]*p[0]+F.ez[1]*p[2]],wn=[F.ex[0]*n[0]+F.ez[0]*n[2],n[1],F.ex[1]*n[0]+F.ez[1]*n[2]];W.push(w);WN.push(wn);
    B.p.p3(w[0],w[1],w[2]);B.n.p3(wn[0],wn[1],wn[2]);
    if(UV)B.uv.p2(UV[j][0],UV[j][1]);else{const ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);if(ay>=ax&&ay>=az)B.uv.p2(p[0]/ts,p[2]/ts);else if(ax>=az)B.uv.p2(p[2]/ts,p[1]/ts);else B.uv.p2(p[0]/ts,p[1]/ts);}
    const c=ftint(cols?cols[j]:col,w[1],lamp);B.c.p3(c[0],c[1],c[2]);B.ce.p1(ACELL);}
  // el material es de doble cara: el giro de cada triángulo debe coincidir con su normal o three la invierte
  for(let t=0;t<idx.length;t+=3){const a=idx[t],b=idx[t+1],c=idx[t+2],A=W[a],P=W[b],Q=W[c],ux=P[0]-A[0],uy=P[1]-A[1],uz=P[2]-A[2],vx=Q[0]-A[0],vy=Q[1]-A[1],vz=Q[2]-A[2];
    const gx=uy*vz-uz*vy,gy=uz*vx-ux*vz,gz=ux*vy-uy*vx,na=WN[a],nb=WN[b],nc=WN[c],d=gx*(na[0]+nb[0]+nc[0])+gy*(na[1]+nb[1]+nc[1])+gz*(na[2]+nb[2]+nc[2]);
    if(d<0)B.i.p3(i0+a,i0+c,i0+b);else B.i.p3(i0+a,i0+b,i0+c);}B.nv+=V.length;}
const gridIdx=(nu,nv)=>{const I=[];for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const a=j*nu+i;I.push(a,a+1,a+nu+1,a,a+nu+1,a+nu);}return I;};
// caja redondeada (radio r, n segmentos por cuarto de vuelta) con tapas
function RB(k,x0,y0,z0,x1,y1,z1,r,col,o){o=o||{};const hx=Math.abs(x1-x0)/2,hy=Math.abs(y1-y0)/2,hz=Math.abs(z1-z0)/2,n=o.n||(r<0.015?1:2);r=Math.max(0.001,Math.min(r,hx,hy,hz));const ax=hx-r,ay=hy-r,az=hz-r,V=[],N=[];
  const nu=4*(n+1)+1,nv=2*(n+1);
  for(let j=0;j<nv;j++){const h=j<=n?0:1,b=-Math.PI/2+(h+(j-h*(n+1))/n)*Math.PI/2,sy=h?1:-1;
    for(let c=0;c<nu;c++){const cc=c%(4*(n+1)),q=(cc/(n+1))|0,i=cc%(n+1),a=(q+i/n)*Math.PI/2,sx=(q===0||q===3)?1:-1,sz=q<2?1:-1;
      const nx=Math.cos(b)*Math.cos(a),ny=Math.sin(b),nz=Math.cos(b)*Math.sin(a);V.push([sx*ax+r*nx,sy*ay+r*ny,sz*az+r*nz]);N.push([nx,ny,nz]);}}
  const I=gridIdx(nu,nv),base=V.length;
  // tapas planas (arriba y abajo)
  for(const sy of (o.nb?[1]:[-1,1])){const k0=V.length;for(const [sx,sz] of [[1,1],[-1,1],[-1,-1],[1,-1]]){V.push([sx*ax,sy*hy,sz*az]);N.push([0,sy,0]);}I.push(k0,k0+1,k0+2,k0,k0+2,k0+3);}
  const cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;aemit(k,V,N,o.uv||null,I,col,{t:[cx,cy,cz],ry:o.ry,rx:o.rx,rz:o.rz,s:o.s});}
// torneado: perfil [[r,y],...] (repetir un punto = arista viva); sc escala x/z (óvalos)
function LT(k,x,y,z,prof,col,o){o=o||{};const seg=o.seg||14,V=[],N=[],UV=[],np=prof.length,ts=ATS[k]||1;let acc=0;const len=[0];for(let i=1;i<np;i++){acc+=Math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1]);len.push(acc);}
  const tg=i=>{const p=prof[i],a=prof[Math.max(0,i-1)],b=prof[Math.min(np-1,i+1)];let d0=[p[0]-a[0],p[1]-a[1]],d1=[b[0]-p[0],b[1]-p[1]];if(i>0&&Math.hypot(d0[0],d0[1])<1e-6)return d1;if(i<np-1&&Math.hypot(d1[0],d1[1])<1e-6)return d0;return [b[0]-a[0],b[1]-a[1]];};
  const maxr=Math.max(...prof.map(p=>p[0]))||0.1;
  for(let i=0;i<np;i++){const t=tg(i),tl=Math.hypot(t[0],t[1])||1,nr=t[1]/tl,ny=-t[0]/tl;
    for(let s=0;s<=seg;s++){const a=s/seg*Math.PI*2+(o.a0||0),c=Math.cos(a),sn=Math.sin(a);V.push([prof[i][0]*c,prof[i][1],prof[i][0]*sn]);N.push([nr*c,ny,nr*sn]);UV.push([s/seg*maxr*6.283/ts,len[i]/ts]);}}
  aemit(k,V,N,o.flatUV?null:UV,gridIdx(seg+1,np),col,{t:[x,y,z],s:o.s||[1,1,1],ry:o.ry,rx:o.rx,rz:o.rz});}
// tubo por una polilínea (patas curvas, grifería, barandas)
function TB(k,pts,rad,col,o){o=o||{};const seg=o.seg||8,V=[],N=[],np=pts.length;let pn=null;
  for(let i=0;i<np;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(np-1,i+1)];let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const dl=Math.hypot(...d)||1;d=d.map(v=>v/dl);
    if(!pn){pn=Math.abs(d[1])<0.9?[0,1,0]:[1,0,0];}let dp=pn[0]*d[0]+pn[1]*d[1]+pn[2]*d[2];let u=[pn[0]-d[0]*dp,pn[1]-d[1]*dp,pn[2]-d[2]*dp];const ul=Math.hypot(...u)||1;u=u.map(v=>v/ul);pn=u;
    const w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],rr=Array.isArray(rad)?rad[i]:rad;
    for(let s=0;s<=seg;s++){const an=s/seg*Math.PI*2,c=Math.cos(an),sn=Math.sin(an),nn=[u[0]*c+w[0]*sn,u[1]*c+w[1]*sn,u[2]*c+w[2]*sn];V.push([pts[i][0]+nn[0]*rr,pts[i][1]+nn[1]*rr,pts[i][2]+nn[2]*rr]);N.push(nn);}}
  aemit(k,V,N,null,gridIdx(seg+1,np),col,o);}
// lámina deformable f(u,v)->[x,y,z] (cortinas, toallas, toldos); normales por diferencias
function SH(k,nu,nv,f,col,o){o=o||{};const V=[],N=[],UV=[],e=1e-3;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=i/(nu-1),v=j/(nv-1),p=f(u,v),pu=f(Math.min(1,u+e),v),pv=f(u,Math.min(1,v+e)),qu=f(Math.max(0,u-e),v),qv=f(u,Math.max(0,v-e));
    const du=[pu[0]-qu[0],pu[1]-qu[1],pu[2]-qu[2]],dv=[pv[0]-qv[0],pv[1]-qv[1],pv[2]-qv[2]];let n=[du[1]*dv[2]-du[2]*dv[1],du[2]*dv[0]-du[0]*dv[2],du[0]*dv[1]-du[1]*dv[0]];if(o.flip)n=n.map(x=>-x);V.push(p);N.push(n);UV.push(o.uv?o.uv(u,v):[p[0]/(ATS[k]||1),p[1]/(ATS[k]||1)]);}
  aemit(k,V,N,UV,gridIdx(nu,nv),col,o.xf,o.cols?o.cols(V):null);}
// caja con cara frontal (+z) texturizada por UV explícito
function TBX(k,kf,x0,y0,z0,x1,y1,z1,col,uv,colF,o){const V=[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],UV=[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]];
  aemit(kf,V,[[0,0,1],[0,0,1],[0,0,1],[0,0,1]],UV,[0,1,2,0,2,3],colF||col,o);
  const F=[[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]]];
  for(const f of F)aemit(k,f.slice(0,4),[f[4],f[4],f[4],f[4]],null,[0,1,2,0,2,3],col,o);}
// atajos
const CY=(k,x,y,z,r,h,col,seg)=>LT(k,x,y,z,[[0,0],[r,0],[r,0],[r,h],[r,h],[0,h]],col,{seg:seg||12});
const SPH=(k,x,y,z,r,col,n)=>RB(k,x-r,y-r,z-r,x+r,y+r,z+r,r,col,{n:n||2});
const LEG=(k,x,z,h,r0,r1,col)=>LT(k,x,0,z,[[0,0],[r1,0],[r1,0],[r0,h],[r0,h],[0,h]],col,{seg:8});

/* ---- interiores ---- */
const APAL={ext:[0xeadfc8,0xdccaa6,0xc9d6c2,0xe6cdb8,0xd2dade,0xeee0b0,0xcdb9a6,0xe8e4dc,0xbccdb2,0xdcbca2,0xc4d0d8,0xe8c8a8],
  pint:[0xf2eee6,0xe9e2d2,0xdfe5e0,0xe8dccb,0xd9e0e8,0xf0e2d4,0xe4e9da,0xf4f0e8],
  fab:[0x5a6470,0x7a5a48,0x4a5a4a,0x8a7a68,0x3a4458,0x6a3a3a,0xa89a80,0x405060,0x705868],
  wood:[0xc8a27a,0xa87a52,0x7a5236,0xdcc4a0,0x5a3a26]};
const RFL={liv:"parq",bed:"parq",kit:"cer",bat:"cer",hall:"cer",esc:"cer",ofi:"cer",aula:"cer",hosp:"cer",shop:"cer",lobby:"cer",merc:"conc",teatro:"parq",nave:"conc",res:"parq"};
function inr(b,r){const t=b.tk,e=0.05;return {u0:r.u0<0.01?t:r.u0+e,u1:r.u1>b.W-0.01?b.W-t:r.u1-e,v0:r.v0<0.01?t:r.v0+e,v1:r.v1>b.D-0.01?b.D-t:r.v1-e};}
// tramos de muro de un borde del recinto (0=v0,1=v1,2=u0,3=u1) y sus vanos
function edgeSegs(b,li,r,I,e){const lv=b.lv[li],ext=e===0?r.v0<0.01:e===1?r.v1>b.D-0.01:e===2?r.u0<0.01:r.u1>b.W-0.01,A0=e<2?I.u0:I.v0,A1=e<2?I.u1:I.v1;
  if(ext){const s="fblr"[e];return {segs:[[A0,A1]],H:b.op.filter(o=>o.s===s&&o.Y1>lv.y&&o.Y0<lv.y+lv.fh).map(o=>({a0:o.a0,a1:o.a1,y0:o.Y0,y1:o.Y1,o})),ext:s};}
  const at=[r.v0,r.v1,r.u0,r.u1][e],ori=e<2?"u":"v",segs=[],H=[];
  for(const p of lv.parts){if(p.o!==ori||Math.abs(p.at-at)>0.06)continue;const s0=Math.max(A0,p.a0),s1=Math.min(A1,p.a1);if(s1-s0>0.02)segs.push([s0,s1]);
    for(const d of p.doors||[])H.push({a0:d.c-d.w/2,a1:d.c+d.w/2,y0:lv.y,y1:lv.y+(d.h||2.05)});}
  return {segs,H,ext:null};}
// molduras: tira entre (ya, offset da) y (yb, offset db) a lo largo de un borde del recinto, respetando vanos
function trimP(e,c,a,y,d){return e===0?[a,y,c+d]:e===1?[a,y,c-d]:e===2?[c+d,y,a]:[c-d,y,a];}
function trimRun(e,c,a0,a1,ya,yb,da,db,H,k,col,cap){for(const q of rectMinus(a0,a1,ya,yb,H)){const t0=(q[2]-ya)/(yb-ya),t1=(q[3]-ya)/(yb-ya),d0=da+(db-da)*t0,d1=da+(db-da)*t1;
  lq(k,trimP(e,c,q[0],q[2],d0),trimP(e,c,q[1],q[2],d0),trimP(e,c,q[1],q[3],d1),trimP(e,c,q[0],q[3],d1),col);
  if(cap){if(q[3]>yb-1e-4)lq(k,trimP(e,c,q[0],q[3],0),trimP(e,c,q[1],q[3],0),trimP(e,c,q[1],q[3],d1),trimP(e,c,q[0],q[3],d1),col);
    for(const a of [q[0],q[1]])lq(k,trimP(e,c,a,q[2],0),trimP(e,c,a,q[2],d0),trimP(e,c,a,q[3],d1),trimP(e,c,a,q[3],0),col);}}}
function roomWalls(b,li,r,I,pc){const lv=b.lv[li],top=li===b.lv.length-1,y0=lv.y,y1=lv.y+((r.t==="esc"&&!top)?lv.fh:lv.ch),hs=Math.abs((r.u0*7.3+r.v0*13.1+li*5)|0);
  const acc=(r.t==="liv"||r.t==="bed"||r.t==="res")&&hs%3!==0?hs%4:-1,PC=C3([0xd8c8a8,0x9aa8a0,0xc8b4a8,0x8a9aa8,0xe0d4bc,0xa89888][hs%6]),BB=C3(0xeeebe4);
  const dry=r.t!=="bat"&&r.t!=="kit"&&r.t!=="esc",crown=dry&&(r.t==="liv"||r.t==="bed"||r.t==="res"||r.t==="ofi"||r.t==="lobby")&&lv.ch<3.6;
  for(let e=0;e<4;e++){const g=edgeSegs(b,li,r,I,e),c=[I.v0,I.v1,I.u0,I.u1][e],ori=["+v","-v","+u","-u"][e];
    const BL=r.t==="bat"?[[0,1.8,"azu",C3(0xf2f4f4)],[1.8,9,"pint",pc]]:r.t==="kit"?[[0,0.88,"pint",pc],[0.88,1.5,"azu",C3(0xeef0ec)],[1.5,9,"pint",pc]]:e===acc?[[0,9,"papel",PC]]:[[0,9,"pint",pc]];
    for(const [a0,a1] of g.segs){for(const [b0,b1,k,col] of BL){const ya=y0+b0,yb=Math.min(y1,y0+b1);if(yb>ya)wallF(k,ori,c,a0,a1,ya,yb,g.H,col);}
      if(dry)trimRun(e,c,a0,a1,y0,y0+0.09,0.014,0.014,g.H.filter(h=>h.y0<y0+0.1),"lac",BB,true);
      if(crown)trimRun(e,c,a0,a1,y1-0.07,y1,0,0.06,g.H.filter(h=>h.y1>y1-0.08),"pint",C3(0xf6f4ee),false);}}}
// alféizares, cortinas y enchufes (en el sistema del muro: x a lo largo, z hacia el recinto)
function roomDress(b,li,r,I,R){const lv=b.lv[li],cur=r.t==="liv"||r.t==="bed"||r.t==="res",plug=["liv","bed","res","kit","ofi","aula"].includes(r.t);PY=lv.y;
  for(let e=0;e<4;e++){const g=edgeSegs(b,li,r,I,e),L0=e<2?I.u0:I.v0,L1=e<2?I.u1:I.v1,rel=(a0,a1)=>e===0?a0-I.u0:e===1?I.u1-a1:e===2?I.v1-a1:a0-I.v0;
    if(g.ext)for(const h of g.H){if(h.o.t!=="w"||h.o.l!==li)continue;const a0=Math.max(h.a0,L0),a1=Math.min(h.a1,L1),w=a1-a0;if(w<0.3)continue;
      const ys=h.y0-lv.y,yt=h.y1-lv.y;PF=wallPF(I,e,rel(a0,a1));
      if(ys>0.3)RB(r.t==="bat"||r.t==="kit"||r.t==="hosp"?"porc":"marmol",-0.05,ys-0.03,-0.03,w+0.05,ys,0.045,0.006,r.t==="bat"||r.t==="kit"?C3(0xf2f2f0):C3(0xe8e4dc),{n:1});
      if(cur)fCurtains(w,ys,yt,lv.ch,R);}
    if(plug)for(const [a0,a1] of g.segs){if(a1-a0<1.4)continue;const a=a0+0.35;if(g.H.some(h=>h.a1>a-0.05&&h.a0<a+0.15&&h.y0<lv.y+0.5))continue;PF=wallPF(I,e,rel(a,a+0.085));fSocket(0.3,false);}}}
function railSeg(r){const C=C3(r.c||0x2a2c30),P=[r.u,r.ya+0.9,r.va],Q=[r.u,r.yb+0.9,r.vb];
  aseg("met",P,Q,0.045,C);aseg("met",[r.u,r.ya,r.va],P,0.04,C);aseg("met",[r.u,r.yb,r.vb],Q,0.04,C);
  lq("reja",[r.u,r.ya+0.05,r.va],[r.u,r.yb+0.05,r.vb],[r.u,r.yb+0.86,r.vb],[r.u,r.ya+0.86,r.va],C);}
function flight(b,f){const col=C3(f.col||0xb4b0a8),TC=C3(0x8a6444);
  for(let k=0;k<f.n-1;k++){const top=f.y+(k+1)*f.rise,va=f.v0+f.dir*k*f.run,vb=va+f.dir*f.run,v0=Math.min(va,vb),v1=Math.max(va,vb),yb=f.thin?Math.max(f.y,top-0.2):f.y;
    alb(f.mat,f.u0,yb,v0,f.u1,top-(f.cap?0.03:0),v1,col);if(f.cap)alb("wood",f.u0,top-0.03,v0-(f.dir<0?0.025:0),f.u1,top,v1+(f.dir>0?0.025:0),TC);acol(f.u0,yb,v0,f.u1,top,v1);}
  if(f.thin){const vE=f.v0+f.dir*(f.n-1)*f.run;lq(f.mat,[f.u0,f.y+f.rise-0.2,f.v0],[f.u1,f.y+f.rise-0.2,f.v0],[f.u1,f.y+(f.n-1)*f.rise-0.2,vE],[f.u0,f.y+(f.n-1)*f.rise-0.2,vE],cmul(col,0.9));}}
function plate(p){alb("conc",p.u0,p.y-0.2,p.v0,p.u1,p.y,p.v1,C3(p.col||0xb0aca4));acol(p.u0,p.y-0.2,p.v0,p.u1,p.y,p.v1);}
function partitions(b,li,R){const lv=b.lv[li],y0=lv.y,y1=lv.y+lv.ch,h=0.05,TR=C3(0xf0ece4);ACM=[0.85,0.85,0.85];AIN=null;
  for(const p of lv.parts){const LL=p.o==="u"?b.W:b.D,a0=p.a0<0.01?b.tk:p.a0,a1=p.a1>LL-0.01?LL-b.tk:p.a1,PP=(a,y,x)=>p.o==="u"?[a,y,p.at+x]:[p.at+x,y,a];
    const PB=(c0,c1,ya,yb)=>{if(c1-c0<0.01||yb-ya<0.01)return;if(p.o==="u")acol(c0,ya,p.at-h,c1,yb,p.at+h);else acol(p.at-h,ya,c0,p.at+h,yb,c1);};
    const BX=(k,c0,c1,ya,yb,x0,x1,col)=>{const A=PP(c0,ya,x0),B=PP(c1,yb,x1);alb(k,Math.min(A[0],B[0]),ya,Math.min(A[2],B[2]),Math.max(A[0],B[0]),yb,Math.max(A[2],B[2]),col);};
    const D=(p.doors||[]).slice().sort((x,y)=>x.c-y.c);let cur=a0;
    for(const d of D){const d0=d.c-d.w/2,d1=d.c+d.w/2,dh=y0+(d.h||2.05);PB(cur,d0,y0,y1);PB(d0,d1,dh,y1);cur=d1;
      for(const a of [d0,d1])lq("pint",PP(a,y0,-h),PP(a,y0,h),PP(a,dh,h),PP(a,dh,-h),TR);lq("pint",PP(d0,dh,-h),PP(d1,dh,-h),PP(d1,dh,h),PP(d0,dh,h),TR);
      for(const sg of [-1,1]){const x0=sg*h,x1=sg*(h+0.016);BX("wood",d0-0.07,d0,y0,dh+0.07,x0,x1,TR);BX("wood",d1,d1+0.07,y0,dh+0.07,x0,x1,TR);BX("wood",d0-0.07,d1+0.07,dh,dh+0.07,x0,x1,TR);}
      if(!d.arch){const lw=d.w-0.06,ang=(d.ent?1.2:1.45)+R()*0.25,H=PP(d0+0.03,0,h+0.03),E=PP(d0+0.03+Math.cos(ang)*lw,0,h+0.03+Math.sin(ang)*lw);
        const an=Math.atan2(E[2]-H[2],E[0]-H[0]),dc=d.ent?C3(0x6a4630):C3(pk2(R,[0xf2eee6,0xe8e2d6,0xd8c0a0]));PF={ou:H[0],ov:H[2],k:-1,a:an};PY=y0;fDoor(lw,dh-y0-0.02,dc,d.ent);}
      if(d1+0.36<a1&&!D.some(q=>q!==d&&q.c-q.w/2<d1+0.4&&q.c+q.w/2>d1))for(const sg of [R()<0.5?-1:1]){const P=PP(d1+0.2,0,sg*h);PF={ou:P[0],ov:P[2],k:-1,a:p.o==="u"?(sg>0?0:Math.PI):(sg>0?-Math.PI/2:Math.PI/2)};PY=y0;fSocket(1.05,true);}}
    PB(cur,a1,y0,y1);
    for(const a of [a0,a1])lq("pint",PP(a,y0,-h),PP(a,y0,h),PP(a,y1,h),PP(a,y1,-h),TR);}
  ACM=[1,1,1];}
function levelSlab(b,li){if(li===0)return;const lv=b.lv[li],pv=b.lv[li-1],H=lv.holes.slice();for(const r of lv.rooms)if(r.nofl)H.push({u0:r.u0,v0:r.v0,u1:r.u1,v1:r.v1});
  for(const q of rectMinus(0,b.W,0,b.D,H.map(h=>({a0:h.u0,a1:h.u1,y0:h.v0,y1:h.v1}))))acol(q[0],lv.y-0.25,q[2],q[1],lv.y,q[3]);
  const ya=pv.y+pv.ch,C=C3(0xeeebe4);ACM=[0.7,0.7,0.72];for(const h of lv.holes){fq("pint","+v",h.v0,h.u0,h.u1,ya,lv.y,C);fq("pint","-v",h.v1,h.u0,h.u1,ya,lv.y,C);fq("pint","+u",h.u0,h.v0,h.v1,ya,lv.y,C);fq("pint","-u",h.u1,h.v0,h.v1,ya,lv.y,C);}ACM=[1,1,1];}
function* detB(b){setFr(b.cx,b.cz,b.W,b.D,b.face,0.15);const R=aRand(b.seed*13+5);ACM=[1,1,1];AIN=null;AGR=0;
  detShell(b,R);yield;if(b.noInt)return;
  for(let li=0;li<b.lv.length;li++){for(const r of b.lv[li].rooms){roomBuild(b,li,r,R);yield;}partitions(b,li,R);levelSlab(b,li);yield;}
  ACM=[0.85,0.85,0.85];for(const f of b.flights)flight(b,f);for(const p of b.plates)plate(p);for(const r of b.rails)railSeg(r);
  if(b.colsG)for(const [u,v] of b.colsG){alb("conc",u-0.22,0.15,v-0.22,u+0.22,b.top-0.3,v+0.22,C3(0xc8c4bc));acol(u-0.22,0.15,v-0.22,u+0.22,b.top-0.3,v+0.22);}
  ACM=[1,1,1];AIN=null;}
function roomBuild(b,li,r,R){const lv=b.lv[li],I=inr(b,r),lit=!!r.lit,top=li===b.lv.length-1,pc=C3(r.pc||0xeeeae2);
  ACM=lit?[1.0,0.93,0.8]:(b.dmg?[0.32,0.33,0.38]:[0.56,0.58,0.66]);AIN=[0.15+lv.y,0.15+lv.y+lv.ch,0.8,1.0];
  const holesBelow=lv.holes,holesAbove=(b.lv[li+1]||{holes:[]}).holes;
  if(!r.nofl)floorF(RFL[r.t]||"cer",I.u0,I.v0,I.u1,I.v1,lv.y,true,holesBelow,r.t==="merc"||r.t==="nave"?C3(0x9a9690):AWHT);
  if(r.t!=="esc"||top)floorF("pint",I.u0,I.v0,I.u1,I.v1,lv.y+lv.ch,false,holesAbove,C3(0xf2f0ea));
  roomWalls(b,li,r,I,pc);
  // iluminación
  const cu=(I.u0+I.u1)/2,cv=(I.v0+I.v1)/2,yc=lv.y+lv.ch;
  if(lv.ch<3){if(r.t!=="esc"){PF={ou:cu,ov:cv,k:0};PY=lv.y;const hh=lv.ch;LT(lit?"lamp":"porc",0,hh-0.1,0,[[0,0],[0.1,0.003],[0.16,0.02],[0.19,0.05],[0.195,0.085],[0.195,0.1],[0,0.1]],lit?C3(0xfff0d0):C3(0xe8e6e0),{seg:22});LT("cromo",0,hh-0.014,0,[[0,0],[0.205,0],[0.205,0.014],[0,0.014]],C3(0xc8c4bc),{seg:22});if(lit)alit(0xffd2a0,cu,yc-0.4,cv,0.42);}}
  else{const sp_=r.big?7.2:3.6,nx=Math.max(1,Math.round((I.u1-I.u0)/sp_)),nz=Math.max(1,Math.round((I.v1-I.v0)/sp_));
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const u=I.u0+(i+0.5)*(I.u1-I.u0)/nx,v=I.v0+(j+0.5)*(I.v1-I.v0)/nz;alb(lit?"lamp":"porc",u-0.6,yc-0.04,v-0.15,u+0.6,yc,v+0.15,lit?C3(0xe8f0ff):C3(0xd0d0d0));alb("met",u-0.63,yc-0.05,v-0.18,u+0.63,yc-0.03,v+0.18,C3(0xc0c0c0),4);}
    if(lit)alit(0xdfe8ff,cu,yc-0.6,cv,r.big?0.9:0.5);}
  roomDress(b,li,r,I,R);
  RMI=rmInfo(b,li,r,I);PY=lv.y;amueblar(b,li,r,I,R,lit);ACM=[1,1,1];AIN=null;}
function curtain(b,o,R){const s=o.s,fc=C3(pk2(R,APAL.fab)),lc=cmul(fc,1.35).map(v=>Math.min(1,v)),d=b.tk+0.05,yt=o.Y1+0.16,yb=Math.max(o.Y0-0.12,b.lv[o.l].y+0.02);
  sbx("met",b,s,o.a0-0.2,o.a1+0.2,yt,yt+0.025,d+0.03,d+0.055,C3(0x6a6a6a));
  const open=0.25+R()*0.2;for(const [p0,p1] of [[o.a0-0.18,o.a0-0.18+open+0.18],[o.a1+0.18-open-0.18,o.a1+0.18]]){const n=5,w=(p1-p0)/n;for(let i=0;i<n;i++)sbx("fab",b,s,p0+i*w,p0+(i+1)*w,yb,yt,d+(i%2?0.015:0.04),d+(i%2?0.035:0.06),i%2?lc:fc);}}
/* ---- muebles: cada pieza en su propio sistema (x a lo ancho, z hacia el recinto, y arriba) ---- */
let RMI=null,PF={ou:0,ov:0,k:0},PY=0;
function pmap(x,z){const f=PF;if(f.a!=null){const c=Math.cos(f.a),s=Math.sin(f.a);return [f.ou+c*x-s*z,f.ov+s*x+c*z];}return f.k===0?[f.ou+x,f.ov+z]:f.k===1?[f.ou-z,f.ov+x]:f.k===2?[f.ou-x,f.ov-z]:[f.ou+z,f.ov-x];}
function pb(k,x0,y0,z0,x1,y1,z1,col,skip){const a=pmap(x0,z0),c=pmap(x1,z1);alb(k,Math.min(a[0],c[0]),PY+y0,Math.min(a[1],c[1]),Math.max(a[0],c[0]),PY+y1,Math.max(a[1],c[1]),col,skip);}
function pcol(x0,z0,x1,z1,h){const a=pmap(x0,z0),c=pmap(x1,z1);acol(Math.min(a[0],c[0]),PY,Math.min(a[1],c[1]),Math.max(a[0],c[0]),PY+h,Math.max(a[1],c[1]));}
function wallPF(I,s,at){return s===0?{ou:I.u0+at,ov:I.v0,k:0}:s===1?{ou:I.u1-at,ov:I.v1,k:2}:s===2?{ou:I.u0,ov:I.v1-at,k:3}:{ou:I.u1,ov:I.v0+at,k:1};}
function pfoot(pf,w,d){const o=PF;PF=pf;const a=pmap(0,0),c=pmap(w,d);PF=o;return [Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[0],c[0]),Math.max(a[1],c[1])];}
function rFree(f){const I=RMI.I;if(f[0]<I.u0-0.01||f[2]>I.u1+0.01||f[1]<I.v0-0.01||f[3]>I.v1+0.01)return false;for(const k of RMI.blk)if(f[2]>k[0]+0.01&&f[0]<k[2]-0.01&&f[3]>k[1]+0.01&&f[1]<k[3]-0.01)return false;return true;}
function edgeLen(s){const I=RMI.I;return s<2?I.u1-I.u0:I.v1-I.v0;}
function sidesByLen(R){return [0,1,2,3].map(s=>[s,edgeLen(s)+R()*0.3]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);}
// coloca una pieza contra el muro s; h = altura (evita ventanas si es más alta que el alféizar)
function onWall(s,w,d,h,pref,fn){const L=edgeLen(s);if(w>L+1e-6)return null;const C=[];if(pref==="c")C.push((L-w)/2);else if(pref!=null)C.push(pref);
  for(let t=0;t<=L-w+1e-6;t+=0.1)C.push(t);C.push(L-w);
  for(let at of C){if(at<-1e-6||at>L-w+1e-6)continue;at=Math.max(0,Math.min(L-w,at));const pf=wallPF(RMI.I,s,at),f=pfoot(pf,w,d);if(!rFree(f))continue;
    if(RMI.wins[s].some(q=>q[1]>at&&q[0]<at+w&&h>q[2]-0.03))continue;RMI.blk.push(f);PF=pf;fn(w,d);return {f,s,at};}
  return null;}
function freeAt(u,v,k,w,d,fn){const pf={ou:u,ov:v,k},f=pfoot(pf,w,d);if(!rFree(f))return null;RMI.blk.push(f);PF=pf;fn(w,d);return f;}
function rmInfo(b,li,r,I){const lv=b.lv[li],blk=[],wins=[[],[],[],[]];
  for(let e=0;e<4;e++){const g=edgeSegs(b,li,r,I,e),L0=e<2?I.u0:I.v0,L1=e<2?I.u1:I.v1;
    for(const h of g.H){const a0=Math.max(h.a0,L0),a1=Math.min(h.a1,L1);if(a1<=a0)continue;
      if(h.y0<lv.y+0.35){const m=0.15,dd=1.0;blk.push(e===0?[a0-m,I.v0,a1+m,I.v0+dd]:e===1?[a0-m,I.v1-dd,a1+m,I.v1]:e===2?[I.u0,a0-m,I.u0+dd,a1+m]:[I.u1-dd,a0-m,I.u1,a1+m]);}
      else if(h.y0<lv.y+lv.ch){const rel=e===0?[a0-I.u0,a1-I.u0]:e===1?[I.u1-a1,I.u1-a0]:e===2?[I.v1-a1,I.v1-a0]:[a0-I.v0,a1-I.v0];wins[e].push([rel[0]-0.12,rel[1]+0.12,h.y0-lv.y]);}}}
  for(const f of b.flights){if(f.y>=lv.y-0.01&&f.y<lv.y+lv.fh-0.01){const ve=f.v0+f.dir*(f.n-1)*f.run;blk.push([f.u0-0.15,Math.min(f.v0,ve)-1.0,f.u1+0.15,Math.max(f.v0,ve)+1.0]);}}
  for(const p of b.plates)if(Math.abs(p.y-lv.y)<0.02||p.y>lv.y&&p.y<lv.y+lv.ch)blk.push([p.u0,p.v0,p.u1,p.v1]);
  if(b.colsG)for(const [u,v] of b.colsG)blk.push([u-0.4,v-0.4,u+0.4,v+0.4]);
  return {I,blk,wins,r,lv};}
/* piezas (v2): x a lo ancho, z hacia el recinto (frente en z=d), y arriba */
const FACC=[0xc8643a,0xd8b040,0x3a6a8a,0x8a3a4a,0x5a7a5a,0xe8e0d0,0x2a3a4a,0xb87a5a];
function fPlant(h,R,big,px,py,pz){px=px||0;py=py||0;pz=pz||0;const pot=C3(pk2(R,[0xb8643a,0xe8e4dc,0x3a3a3c,0x8a7a6a,0x5a6a7a])),pr=big?0.2:0.11,ph=big?0.38:0.17;
  CY("dark",px,py+ph*0.86,pz,pr*0.93,0.01,C3(0x3a2a1e),12);
  LT("porc",px,py,pz,[[0,0],[pr*0.75,0],[pr*0.75,0],[pr,ph*0.92],[pr*1.06,ph],[pr*0.96,ph],[pr*0.96,ph*0.9],[0,ph*0.9]],pot,{seg:16});
  const lh=h-ph,n=big?9:5,LC=C3(0xd8e8c8);
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+R()*0.5,t=0.25+R()*0.35,s=(big?0.75:0.38)*(0.75+R()*0.4),q=(R()*4)|0,u0=(q&1)*0.5,v0=(q>>1)*0.5,hgt=lh*(0.65+R()*0.35);
    SH("hoja",2,2,(u,v)=>[(u-0.5)*s,v*hgt,0],LC,{uv:(u,v)=>[u0+u*0.5,1-(v0+0.5)+v*0.5],xf:{t:[px,py+ph*0.88,pz],ry:a,rx:-t}});}}
function fVase(R,x,y,z,s){s=s||1;const c=C3(pk2(R,[0x2a4a6a,0xe8e0d0,0xb8643a,0x3a3a3a,0x6a8a7a]));LT("porc",x,y,z,[[0,0],[0.04*s,0],[0.04*s,0],[0.06*s,0.06*s],[0.035*s,0.16*s],[0.03*s,0.2*s],[0.038*s,0.22*s],[0.028*s,0.22*s],[0.022*s,0.05*s]],c,{seg:14});}
function fBooks(x,y,z,n,R,lie,mw){mw=mw||0.6;let cx=x,cy=y;for(let i=0;i<n;i++){const c=C3(pk2(R,[0x8a2a22,0x2a4a6a,0x3a5a3a,0xc8b890,0x6a4a2a,0x1a1a1a,0xa86a2a,0xe0dcd0,0x4a3a6a])),v=(R()*8)|0;
  if(lie){const t=0.025+R()*0.02,w=0.15+R()*0.05,d=0.2+R()*0.04,o=R()*0.02;RB("lac",x+o,cy,z+o,x+o+w,cy+t,z+o+d,0.003,c,{n:1});RB("lino",x+o+0.004,cy+0.003,z+o+0.006,x+o+w-0.004,cy+t-0.003,z+o+d+0.002,0.001,C3(0xf0ead8),{n:1});cy+=t;}
  else{const t=0.022+R()*0.026,h=0.19+R()*0.09;if(cx+t>x+mw)break;TBX("lac","lomo",cx,y,z,cx+t,y+h,z+0.18+R()*0.04,cmul(c,0.8),[v/8+0.005,0,(v+1)/8-0.005,1],c);cx+=t+0.002;}}return lie?cy:cx;}
function fSofa(w,d,F,R){const L=C3(0x2a1e16),F2=cmul(F,1.06),k=R&&R()<0.25?"cuero":"fab";
  RB(k,0.04,0.14,0.06,w-0.04,0.44,d-0.02,0.05,cmul(F,0.92));RB(k,0,0.14,0,w,0.88,0.24,0.08,F);
  for(const x0 of [0,w-0.2])RB(k,x0,0.14,0.02,x0+0.2,0.64,d,0.08,F);
  const n=w>1.6?3:w>1.1?2:1,sw=(w-0.4)/n;
  for(let i=0;i<n;i++){const a=0.2+i*sw;RB(k,a+0.006,0.42,0.2,a+sw-0.006,0.56,d-0.01,0.06,F2,{n:3});RB(k,a+0.01,0.5,0.18,a+sw-0.01,0.88,0.36,0.07,F2,{n:3,rx:-0.14});}
  if(R){const P=C3(pk2(R,FACC));RB("fab",0.22,0.52,0.3,0.62,0.9,0.44,0.07,P,{n:3,rx:-0.45,ry:0.35});RB("fab",w-0.62,0.52,0.3,w-0.22,0.9,0.44,0.07,P,{n:3,rx:-0.45,ry:-0.35});}
  for(const x of [0.08,w-0.08])for(const z of [0.08,d-0.08])LT("wood",x,0,z,[[0,0],[0.018,0],[0.018,0],[0.026,0.14],[0.026,0.14],[0,0.14]],L,{seg:8});pcol(0,0,w,d,0.5);}
function fTable(w,d,h,T,L,R){const low=h<0.55;RB("wood",0,h-0.04,0,w,h,d,0.012,T);
  if(!low){for(const [x0,x1,z0,z1] of [[0.06,w-0.06,0.05,0.075],[0.06,w-0.06,d-0.075,d-0.05],[0.05,0.075,0.06,d-0.06],[w-0.075,w-0.05,0.06,d-0.06]])RB("wood",x0,h-0.13,z0,x1,h-0.04,z1,0.006,cmul(T,0.92));}
  else RB("wood",0.07,0.1,0.07,w-0.07,0.125,d-0.07,0.008,cmul(T,0.9));
  for(const x of [0.06,w-0.06])for(const z of [0.06,d-0.06])LT("wood",x,0,z,[[0,0],[0.018,0],[0.018,0],[0.028,h-0.04],[0.028,h-0.04],[0,h-0.04]],L||T,{seg:8});
  if(R&&low){fBooks(0.15,h,0.1,3,R,true);fVase(R,w-0.25,h,d/2,0.8);}
  if(R&&!low&&R()<0.6){const bw=C3(pk2(R,[0xe8e4dc,0x3a5a6a,0xb8643a]));LT("porc",w/2,h,d/2,[[0,0],[0.07,0],[0.07,0],[0.14,0.07],[0.13,0.075],[0.06,0.02],[0,0.02]],bw,{seg:18});
    for(let i=0;i<4;i++)SPH("plas",w/2+Math.cos(i*1.7)*0.05,h+0.06,d/2+Math.sin(i*1.7)*0.05,0.035,C3(pk2(R,[0xd83a2a,0xe8c020,0x8ac040,0xe86a1a])),2);}
  pcol(0,0,w,d,h);}
function fChair(T,F){RB("wood",0,0.42,0,0.44,0.46,0.44,0.012,T);if(F)RB("fab",0.02,0.46,0.04,0.42,0.5,0.43,0.02,F);
  for(const x of [0.04,0.4]){LT("wood",x,0,0.4,[[0,0],[0.014,0],[0.014,0],[0.019,0.42],[0.019,0.42],[0,0.42]],T,{seg:8});TB("wood",[[x,0,0.035],[x,0.45,0.03],[x,0.92,-0.02]],0.017,T,{seg:8});}
  for(let i=0;i<2;i++)RB("wood",0.04,0.62+i*0.16,0.0,0.4,0.7+i*0.16,0.03,0.012,T,{rx:-0.06});RB("wood",0.03,0.86,-0.02,0.41,0.93,0.02,0.015,T,{rx:-0.08});
  TB("wood",[[0.04,0.16,0.04],[0.04,0.16,0.4]],0.009,T,{seg:6});TB("wood",[[0.4,0.16,0.04],[0.4,0.16,0.4]],0.009,T,{seg:6});}
function fTV(w,lit,R){const B=C3(pk2(R||Math.random,[0xf0eee8,0x3a2e26,0x8a6a4a,0x2a2a2c])),K=C3(0x0e0e10);
  RB("lac",0,0.1,0,w,0.5,0.42,0.012,B);RB("dark",0.05,0,0.05,w-0.05,0.1,0.36,0.01,K);const nd=Math.max(2,Math.round(w/0.6));
  for(let i=0;i<nd;i++){const a=i*w/nd;RB("lac",a+0.006,0.115,0.415,a+w/nd-0.006,0.485,0.428,0.004,cmul(B,0.97));TB("cromo",[[a+w/nd/2-0.07,0.44,0.44],[a+w/nd/2+0.07,0.44,0.44]],0.006,C3(0xb8bcc0),{seg:6});}
  const tw=Math.min(1.25,w-0.2),x0=(w-tw)/2,th=tw*0.57;RB("dark",x0+tw/2-0.2,0.5,0.12,x0+tw/2+0.2,0.512,0.3,0.004,K);RB("dark",x0+tw/2-0.03,0.51,0.17,x0+tw/2+0.03,0.62,0.21,0.008,K);
  RB("porc",x0,0.6,0.15,x0+tw,0.6+th,0.19,0.008,C3(0x141416));
  SH(lit?"lamp":"porc",2,2,(u,v)=>[x0+0.012+u*(tw-0.024),0.612+v*(th-0.024),0.1915],lit?C3(0x2a4a72):C3(0x07080a),{cols:lit?(V=>V.map(p=>{const t=(p[1]-0.6)/th;return [0.12+0.2*t,0.22+0.2*t,0.35+0.25*t];})):null});
  RB("dark",x0+tw/2-0.36,0.5,0.31,x0+tw/2+0.36,0.565,0.39,0.025,K,{n:2});if(R&&x0>0.25){fVase(R,x0/2,0.5,0.22,0.9);}pcol(0,0,w,0.42,0.5);}
function fBed(w,l,WD,DU,R){const S=C3(0xf0eee8),HB=R&&R()<0.5?cmul(DU,0.55):cmul(WD,1);
  if(R&&R()<0.5)RB("fab",0,0.2,0,w,1.12,0.09,0.045,HB,{n:3});else{RB("wood",0,0.05,0,w,1.05,0.05,0.012,WD);RB("wood",0.03,0.6,0.045,w-0.03,1.0,0.06,0.01,cmul(WD,0.9));}
  RB("wood",0,0.12,0.06,w,0.32,l,0.025,WD);for(const x of [0.05,w-0.05])for(const z of [0.12,l-0.05])LT("wood",x,0,z,[[0,0],[0.022,0],[0.022,0],[0.026,0.12],[0,0.12]],cmul(WD,0.7),{seg:8});
  RB("lino",0.025,0.3,0.08,w-0.025,0.54,l-0.015,0.07,S,{n:3});
  RB("lino",0.0,0.4,0.7,w,0.6,l+0.035,0.09,DU,{n:3});RB("lino",0.015,0.555,0.6,w-0.015,0.625,0.86,0.035,S,{n:3});
  const np=w>1.2?2:1,pw=(w-0.16)/np;for(let i=0;i<np;i++)RB("lino",0.08+i*pw+0.02,0.53,0.1,0.08+(i+1)*pw-0.02,0.65,0.5,0.045,S,{n:3,rx:-0.3});
  if(R&&R()<0.7){const T=C3(pk2(R,FACC));RB("fab",-0.02,0.585,l-0.6,w+0.02,0.625,l-0.12,0.02,T,{n:2});}pcol(0,0,w,l,0.6);}
function fLamp(x,y,z,lit,R){const base=C3(pk2(R||Math.random,[0xe8e0d0,0x3a3a3a,0xb8643a,0x6a7a8a]));LT("porc",x,y,z,[[0,0],[0.06,0],[0.065,0.02],[0.07,0.08],[0.045,0.17],[0.012,0.2],[0.012,0.28],[0,0.28]],base,{seg:14});
  LT(lit?"lamp":"fab",x,y+0.26,z,[[0.13,0],[0.085,0.18],[0.085,0.18],[0.13,0]],lit?C3(0xffdcaa):C3(0xece4d2),{seg:16});}
function fNight(lit,WD,R){RB("wood",0,0.04,0,0.46,0.56,0.4,0.012,WD);RB("dark",0.03,0,0.03,0.43,0.05,0.37,0.008,C3(0x1a1410));
  RB("wood",0.02,0.33,0.395,0.44,0.53,0.41,0.008,cmul(WD,0.95));RB("wood",0.02,0.07,0.395,0.44,0.31,0.41,0.008,cmul(WD,0.95));for(const y of [0.43,0.19])SPH("cromo",0.23,y,0.425,0.013,C3(0xc8c0a8),1);
  fLamp(0.17,0.56,0.2,lit,R);if(R&&R()<0.5)RB("lac",0.33,0.56,0.12,0.43,0.59,0.3,0.004,C3(pk2(R,[0x8a2a22,0x2a4a6a,0xe0dcd0])),{n:1});}
function fWard(w,WD){RB("wood",0,0.08,0,w,2.0,0.58,0.008,WD);RB("dark",0.03,0,0.03,w-0.03,0.08,0.55,0.005,C3(0x1a1410));RB("wood",-0.015,2.0,-0.01,w+0.015,2.05,0.6,0.01,cmul(WD,0.92));
  const n=w>1.05?2:1,dw=w/n;for(let i=0;i<n;i++){const a=i*dw;RB("wood",a+0.004,0.1,0.58,a+dw-0.004,1.98,0.6,0.005,WD);
    for(const [y0,y1] of [[0.2,1.0],[1.1,1.88]]){for(const [x0,x1,yy0,yy1] of [[a+0.07,a+dw-0.07,y0,y0+0.03],[a+0.07,a+dw-0.07,y1-0.03,y1],[a+0.07,a+0.1,y0,y1],[a+dw-0.1,a+dw-0.07,y0,y1]])RB("wood",x0,yy0,0.598,x1,yy1,0.612,0.006,cmul(WD,1.04));}
    const hx=n>1?(i?a+0.06:a+dw-0.06):a+dw-0.07;TB("cromo",[[hx,0.92,0.6],[hx,0.92,0.63],[hx,1.18,0.63],[hx,1.18,0.6]],0.007,C3(0xb8b8b4),{seg:6});}pcol(0,0,w,0.6,2.0);}
function fKitchen(L,hasWin,R){const B=C3(pk2(R,[0xf2f0ea,0x8a6a4a,0xd8d0c0,0x5a6a74,0x2e3a2e,0xe8dcc8])),Tk=R()<0.6?"marmol":"conc",T=Tk==="marmol"?C3(pk2(R,[0xf0f0ee,0x3a3a3c,0xd8d0c4])):C3(0x8a8680),Wh=C3(0xf2f2f0),fw=0.7,ST=C3(0xc8ccd0);
  // refrigerador
  RB("porc",0.02,0.04,0.02,fw-0.02,1.8,0.68,0.035,Wh,{n:3});RB("dark",0.03,1.17,0.675,fw-0.03,1.185,0.69,0.004,C3(0x9a9a9a));for(const [y0,y1] of [[0.7,1.1],[1.25,1.62]])TB("cromo",[[fw-0.1,y0,0.68],[fw-0.1,y0,0.72],[fw-0.1,y1,0.72],[fw-0.1,y1,0.68]],0.011,ST,{seg:6});pcol(0,0,fw,0.7,1.8);
  const x=fw+0.01,cl=L-fw-0.01;if(cl<1.1)return;
  RB("lac",x,0.1,0,x+cl,0.86,0.56,0.004,cmul(B,0.85));RB("dark",x+0.01,0,0.04,x+cl-0.01,0.1,0.5,0.004,C3(0x1c1c1c));
  const cx=x+cl-0.62,hasOven=cx>x+0.7,sx=x+Math.min(cl-0.66,0.25+cl*0.3);
  for(let t=x;t<x+cl-0.05;t+=0.6){const t1=Math.min(x+cl,t+0.6);if(hasOven&&t>=cx-0.01)continue;RB("lac",t+0.003,0.12,0.558,t1-0.003,0.66,0.578,0.006,B);RB("lac",t+0.003,0.672,0.558,t1-0.003,0.84,0.578,0.006,B);
    TB("cromo",[[t+0.16,0.77,0.58],[t+0.16,0.77,0.605],[t1-0.16,0.77,0.605],[t1-0.16,0.77,0.58]],0.007,ST,{seg:6});TB("cromo",[[t+0.16,0.58,0.58],[t+0.16,0.58,0.605],[t1-0.16,0.58,0.605],[t1-0.16,0.58,0.58]],0.007,ST,{seg:6});}
  // cubierta con hueco de lavaplatos
  const sw0=sx,sw1=sx+0.6;RB(Tk,x,0.86,0,sw0,0.9,0.62,0.008,T);RB(Tk,sw1,0.86,0,x+cl,0.9,0.62,0.008,T);RB(Tk,sw0,0.86,0,sw1,0.9,0.1,0.004,T);RB(Tk,sw0,0.86,0.52,sw1,0.9,0.62,0.006,T);
  RB("cromo",sw0,0.7,0.1,sw1,0.72,0.52,0.02,cmul(ST,0.8),{n:1});for(const [a,b2,c,d2] of [[sw0,sw0+0.02,0.1,0.52],[sw1-0.02,sw1,0.1,0.52],[sw0,sw1,0.1,0.12],[sw0,sw1,0.5,0.52]])RB("cromo",a,0.7,c,b2,0.9,d2,0.006,ST,{n:1});
  CY("dark",sw0+0.3,0.72,0.31,0.03,0.004,C3(0x303438),12);
  CY("cromo",sw0+0.3,0.9,0.06,0.026,0.05,ST,12);TB("cromo",[[sw0+0.3,0.95,0.06],[sw0+0.3,1.22,0.06],[sw0+0.3,1.3,0.12],[sw0+0.3,1.26,0.25],[sw0+0.3,1.18,0.28]],0.013,ST,{seg:8});TB("cromo",[[sw0+0.33,1.0,0.06],[sw0+0.4,1.0,0.07]],0.007,ST,{seg:6});
  if(hasOven){RB("porc",cx,0.1,0,cx+0.6,0.86,0.6,0.01,C3(0xe8e8e6));RB("dark",cx+0.03,0.2,0.598,cx+0.57,0.62,0.606,0.01,C3(0x15171a));RB("glass",cx+0.07,0.26,0.606,cx+0.53,0.56,0.608,0.004,AWHT);
    TB("cromo",[[cx+0.08,0.66,0.6],[cx+0.08,0.66,0.63],[cx+0.52,0.66,0.63],[cx+0.52,0.66,0.6]],0.009,ST,{seg:6});for(let i=0;i<4;i++)LT("plas",cx+0.1+i*0.13,0.78,0.6,[[0,0],[0.018,0],[0.018,0],[0.018,0.025],[0.016,0.03],[0,0.03]],C3(0x2a2a2a),{seg:10,rx:Math.PI/2});
    RB("porc",cx,0.86,0,cx+0.6,0.9,0.6,0.008,C3(0x101012));for(const [a,c,rr] of [[0.16,0.16,0.07],[0.44,0.16,0.055],[0.16,0.43,0.055],[0.44,0.43,0.07]]){LT("cromo",cx+a,0.9,c,[[0,0],[rr,0],[rr,0.012],[rr*0.7,0.02],[0,0.02]],C3(0x3a3a3c),{seg:14});}
    LT("cromo",cx+0.44,0.92,0.43,[[0,0],[0.09,0],[0.1,0.02],[0.1,0.1],[0.085,0.13],[0.04,0.16],[0.04,0.17],[0,0.17]],C3(pk2(R,[0xc8ccd0,0xd83a2a,0x2a3a4a])),{seg:16});}
  if(!hasWin){RB("lac",x,1.42,0,x+cl,2.12,0.34,0.006,cmul(B,0.85));for(let t=x;t<x+cl-0.05;t+=0.6){const t1=Math.min(x+cl,t+0.6);RB("lac",t+0.003,1.425,0.338,t1-0.003,2.115,0.355,0.006,B);TB("cromo",[[t+0.3,1.45,0.355],[t+0.3,1.45,0.375],[t+0.3,1.6,0.375],[t+0.3,1.6,0.355]],0.006,ST,{seg:6});}
    if(hasOven){RB("cromo",cx+0.02,1.7,0,cx+0.58,1.78,0.48,0.02,ST);LT("cromo",cx+0.3,1.78,0.2,[[0.12,0],[0.1,0.28],[0.1,0.28],[0,0.28]],ST,{seg:4,a0:Math.PI/4,s:[1.4,1,1.2]});}}
  RB("wood",sw1+0.08,0.9,0.12,sw1+0.48,0.915,0.4,0.006,C3(0xb08a5a));if(sw0-0.3>x+0.1&&R()<0.7)fPlant(0.32,R,false,sw0-0.2,0.9,0.22);
  else if(sw0-0.3>x+0.1){LT("porc",sw0-0.2,0.9,0.25,[[0,0],[0.07,0],[0.07,0],[0.14,0.07],[0.13,0.075],[0.06,0.02],[0,0.02]],C3(0xe8e4dc),{seg:18});for(let i=0;i<4;i++)SPH("plas",sw0-0.2+Math.cos(i*1.7)*0.05,0.96,0.25+Math.sin(i*1.7)*0.05,0.035,C3(pk2(R,[0xd83a2a,0xe8c020,0x8ac040,0xe86a1a])),2);}
  pcol(0,0,L,0.62,0.9);}
function fToilet(){const W=C3(0xf6f6f4);LT("porc",0.2,0,0.4,[[0,0],[0.11,0],[0.11,0],[0.1,0.06],[0.09,0.2],[0.14,0.34],[0.17,0.39],[0.17,0.39],[0.14,0.395],[0,0.33]],W,{seg:18,s:[1,1,1.3]});
  LT("porc",0.2,0.39,0.4,[[0.17,0],[0.18,0.012],[0.17,0.025],[0.11,0.028],[0.1,0.012],[0.11,0]],W,{seg:18,s:[1,1,1.3]});
  RB("porc",0.02,0.4,0.02,0.38,0.78,0.2,0.035,W,{n:3});RB("porc",0.01,0.77,0.01,0.39,0.8,0.21,0.015,W);CY("cromo",0.2,0.8,0.11,0.025,0.008,C3(0xc0c4c8),12);
  RB("porc",0.04,0.4,0.19,0.36,0.82,0.215,0.02,W,{rx:-0.12});pcol(0.02,0.02,0.38,0.62,0.45);}
function fBasin(){const W=C3(0xf6f6f4);LT("porc",0.25,0,0.22,[[0,0],[0.1,0],[0.1,0],[0.07,0.05],[0.06,0.6],[0.09,0.7],[0,0.7]],W,{seg:16});
  LT("porc",0.25,0.66,0.24,[[0,0.05],[0.16,0.1],[0.22,0.17],[0.25,0.2],[0.24,0.215],[0.2,0.205],[0.14,0.15],[0.04,0.115],[0,0.115]],W,{seg:20,s:[1,1,0.8]});
  CY("cromo",0.25,0.86,0.05,0.022,0.05,C3(0xd0d4d8),12);TB("cromo",[[0.25,0.9,0.05],[0.25,0.98,0.05],[0.25,0.99,0.12],[0.25,0.95,0.16]],0.011,C3(0xd0d4d8),{seg:8});
  RB("cromo",-0.03,1.1,0,0.53,1.8,0.025,0.008,C3(0xc8ccd0));const am=(ACM[0]+ACM[1]+ACM[2])/3;
  SH("lamp",2,4,(u,v)=>[0.0+u*0.5,1.13+v*0.64,0.0265],null,{cols:V=>V.map(p=>{const t=(p[1]-1.13)/0.64,q=am*(0.55+0.3*t);return [q*0.82,q*0.9,q];})});RB("porc",0.0,1.04,0,0.5,1.06,0.12,0.008,W);
  fVase(aRand(7),0.08,1.06,0.06,0.5);}
function fShower(w,d){RB("porc",0,0,0,w,0.06,d,0.02,C3(0xeeeeec));CY("cromo",w/2,0.06,d/2,0.04,0.003,C3(0x909498),12);
  RB("glass",0.03,0.07,d-0.015,w-0.3,1.95,d-0.005,0.003,AWHT);TB("cromo",[[0.02,0.07,d-0.01],[0.02,1.96,d-0.01],[w-0.29,1.96,d-0.01],[w-0.29,0.07,d-0.01]],0.012,C3(0xb8bcc0),{seg:6});
  TB("cromo",[[w/2,1.95,0.0],[w/2,2.08,0.0],[w/2,2.08,0.22]],0.012,C3(0xc8ccd0),{seg:8});LT("cromo",w/2,2.02,0.25,[[0,0.06],[0.08,0.06],[0.09,0.05],[0.09,0.04],[0,0.035]],C3(0xc8ccd0),{seg:16});
  CY("cromo",w/2,1.1,0.0,0.035,0.03,C3(0xc8ccd0),12);}
function fTowel(w,R){const c=C3(pk2(R||Math.random,[0xf4f0e8,0x8aa8c8,0xe8c8b0,0x6a8a6a]));TB("cromo",[[0,1.25,0],[0,1.25,0.07],[w,1.25,0.07],[w,1.25,0]],0.01,C3(0xc0c4c8),{seg:6});
  SH("fab",6,8,(u,v)=>{const y=1.25-v*0.55,z=0.07+Math.sin(v*1.4)*0.012+Math.sin(u*18)*0.004;return [0.05+u*(w-0.1),y,z];},c,{});}
function fShelf(w,R){const W=C3(pk2(R,APAL.wood)),Hs=1.82;RB("wood",0,0,0,0.022,Hs,0.33,0.006,W);RB("wood",w-0.022,0,0,w,Hs,0.33,0.006,W);RB("wood",0,0,0,w,0.012,0.33,0.004,cmul(W,0.9));RB("wood",0.02,0.0,0.0,w-0.02,0.06,0.32,0.004,cmul(W,0.85));
  RB("wood",0.02,0.0,0.0,w-0.02,Hs,0.012,0.003,cmul(W,0.75));const ys=[0.06,0.48,0.9,1.32,Hs-0.025];for(const y of ys)RB("wood",0.022,y,0.012,w-0.022,y+0.022,0.33,0.004,W);
  for(let s=0;s<4;s++){const y=ys[s]+0.022;let x=0.035;
    if(R()<0.15){fVase(R,w*0.3,y,0.15);RB("lac",w*0.55,y,0.06,Math.min(w-0.04,w*0.55+0.2),y+0.14,0.26,0.01,C3(pk2(R,[0x2a3a4a,0xe8e0d0,0xa86a3a])));continue;}
    while(x<w-0.1){const free=w-0.03-x;if(free<0.08)break;const r=R();
      if(r<0.62){x=fBooks(x,y,0.03,40,R,false,Math.min(free,0.25+R()*0.45))+0.01;}
      else if(r<0.78&&free>0.24){fBooks(x+0.01,y,0.06,2+((R()*3)|0),R,true);x+=0.24;}
      else if(r<0.9&&free>0.16){fVase(R,x+0.07,y,0.17,0.7);x+=0.16;}
      else if(free>0.12){const bk=R()<0.5;if(bk){fBooks(x,y,0.03,6,R,false,0.12);}x+=0.14;}else break;}}
  pcol(0,0,w,0.33,Hs);}
function fDesk(w,d,lit,R){const T=C3(pk2(R,[0xe8e4dc,0xb08860,0x8a6a4a,0xf2f2f0])),M=C3(0x3a3a3c);RB("wood",0,0.72,0,w,0.75,d,0.008,T);
  for(const x of [0.04,w-0.04]){TB("met",[[x,0,0.05],[x,0.72,0.05]],0.016,M,{seg:4});TB("met",[[x,0,d-0.05],[x,0.72,d-0.05]],0.016,M,{seg:4});TB("met",[[x,0.03,0.05],[x,0.03,d-0.05]],0.014,M,{seg:4});}
  RB("met",0.04,0.66,0.04,w-0.04,0.7,0.06,0.006,M);RB("lac",w-0.46,0.06,0.04,w-0.06,0.7,d-0.06,0.006,cmul(T,0.95));for(const y of [0.5,0.28])RB("lac",w-0.455,y,d-0.065,w-0.065,y+0.18,d-0.055,0.004,T);
  const mx=w/2-0.05;RB("dark",mx-0.11,0.75,0.08,mx+0.11,0.758,0.22,0.004,C3(0x1a1a1c));TB("met",[[mx,0.758,0.12],[mx,1.0,0.12]],0.015,C3(0x2a2a2c),{seg:4});
  RB("porc",mx-0.3,0.95,0.1,mx+0.3,1.3,0.125,0.008,C3(0x121214));SH(lit?"lamp":"porc",2,2,(u,v)=>[mx-0.285+u*0.57,0.965+v*0.32,0.1265],lit?C3(0x2a4a6a):C3(0x08090c),{cols:lit?(V=>V.map(p=>[0.2+(p[1]-0.95)*0.6,0.32+(p[1]-0.95)*0.6,0.45+(p[1]-0.95)*0.5])):null});
  RB("plas",mx-0.22,0.75,0.3,mx+0.22,0.768,0.44,0.006,C3(0x2a2a2c));RB("plas",mx+0.3,0.75,0.33,mx+0.36,0.775,0.43,0.02,C3(0x2a2a2c),{n:1});
  if(R&&R()<0.6){CY("porc",0.18,0.75,0.25,0.04,0.1,C3(pk2(R,[0xe8e0d0,0x2a4a6a,0xd83a2a])),12);}if(R&&R()<0.5)RB("lino",0.1,0.75,0.4,0.31,0.756,0.69,0.002,C3(0xf4f4f0),{ry:0.2});pcol(0,0,w,d,0.75);}
function fOChair(F){const K=C3(0x1e1e20);for(let i=0;i<5;i++){const a=i/5*Math.PI*2,ex=0.22+Math.cos(a)*0.3,ez=0.22+Math.sin(a)*0.3;TB("plas",[[0.22,0.1,0.22],[ex,0.06,ez],[ex,0.0,ez]],[0.018,0.016,0.022],K,{seg:4});}
  LT("cromo",0.22,0.08,0.22,[[0.03,0],[0.03,0.2],[0.02,0.2],[0.02,0.38],[0,0.38]],C3(0x6a6a6e),{seg:8});
  RB("fab",0,0.43,0,0.46,0.52,0.46,0.04,F,{n:2});TB("plas",[[0.23,0.46,0.42],[0.23,0.55,0.47],[0.23,0.62,0.47]],0.018,K,{seg:4});RB("fab",0.02,0.58,0.42,0.44,1.06,0.5,0.045,F,{n:2,rx:0.1});
  for(const x of [-0.01,0.47]){TB("plas",[[x,0.5,0.25],[x,0.68,0.25]],0.012,K,{seg:4});RB("plas",x-0.025,0.68,0.12,x+0.025,0.705,0.36,0.012,K);}}
function fRug(w,d,F,R){const v=((R?R():Math.random())*4)|0,u0=(v&1)*0.5,v0=(v>>1)*0.5;SH("alfombra",2,2,(u,vv)=>[u*w,0.006,vv*d],AWHT,{uv:(u,vv)=>[u0+u*0.5,1-(v0+0.5)+vv*0.5],flip:true});}
function fPicture(w,h,y,R){const k=((R?R():Math.random())*8)|0,u0=(k%4)/4,v0=(k>>2)/2,FR=C3(pk2(R||Math.random,[0x2a2420,0xd8c8a0,0x1a1a1a,0xe8e4dc,0x8a6a4a]));
  for(const [x0,y0,x1,y1] of [[0,y,w,y+0.04],[0,y+h-0.04,w,y+h],[0,y,0.04,y+h],[w-0.04,y,w,y+h]])RB("wood",x0,y0,0,x1,y1,0.035,0.008,FR);RB("lino",0.035,y+0.035,0.004,w-0.035,y+h-0.035,0.012,0.002,C3(0xf4f2ec));
  SH("arte",2,2,(u,v)=>[0.09+u*(w-0.18),y+0.09+v*(h-0.18),0.0135],AWHT,{uv:(u,v)=>[u0+0.01+u*0.23,1-v0-0.49+v*0.48]});}
function fHospBed(iv){const F=C3(0xe8eaec),M=C3(0xd8e4ee),P=C3(0xc8d0d6);RB("met",0.03,0.18,0.05,0.92,0.26,2.0,0.02,F);for(const x of [0.08,0.87])for(const z of [0.12,1.93]){TB("cromo",[[x,0.05,z],[x,0.2,z]],0.015,C3(0xa0a4a8),{seg:5});SPH("goma",x,0.045,z,0.045,C3(0x2a2a2c),1);}
  RB("met",0.04,0.4,0.06,0.91,0.46,2.0,0.015,F);RB("fab",0.06,0.46,0.75,0.89,0.6,1.98,0.06,M,{n:2});RB("fab",0.06,0.46,0.07,0.89,0.6,0.78,0.06,M,{n:2,rx:-0.38});
  RB("lino",0.12,0.62,0.12,0.82,0.74,0.48,0.06,C3(0xf6f6f4),{n:2,rx:-0.38});RB("lino",0.04,0.52,0.95,0.91,0.64,2.02,0.06,C3(0xe8f0f4),{n:2});
  RB("plas",0.0,0.4,0.0,0.95,1.08,0.06,0.03,P);RB("plas",0.0,0.4,2.0,0.95,0.9,2.06,0.03,P);for(const x of [-0.02,0.97])TB("cromo",[[x,0.5,0.4],[x,0.82,0.4],[x,0.82,1.4],[x,0.5,1.4]],0.014,C3(0xb8bcc0),{seg:5});
  if(iv){TB("cromo",[[1.08,0,0.15],[1.08,1.95,0.15]],0.013,C3(0xb8bcc0),{seg:5});for(let i=0;i<5;i++){const a=i/5*6.283;TB("plas",[[1.08,0.07,0.15],[1.08+Math.cos(a)*0.2,0.03,0.15+Math.sin(a)*0.2]],0.012,C3(0x6a6a6e),{seg:5});}
  TB("cromo",[[0.96,1.9,0.15],[1.2,1.9,0.15]],0.008,C3(0xb8bcc0),{seg:5});RB("glass",1.12,1.62,0.1,1.2,1.85,0.2,0.03,AWHT);TB("plas",[[1.16,1.62,0.15],[1.1,1.0,0.2],[0.6,0.7,0.35]],0.003,C3(0xd8e8f0),{seg:4});}pcol(0,0,0.95,2.06,0.74);}
function fStall(w,d,R){const T=C3(0x7a5a3a),A=C3(pk2(R,[0x2a5aa8,0xa83a2a,0xc87a1a,0x2a8a6a,0x6a3ab8])),W2=C3(0xf0ece4);
  RB("wood",0,0.84,0,w,0.88,d,0.01,T);for(const x of [0.05,w-0.05])for(const z of [0.05,d-0.05])TB("wood",[[x,0,z],[x,0.84,z]],0.025,cmul(T,0.8),{seg:6});RB("wood",0.04,0.25,0.04,w-0.04,0.27,d-0.04,0.005,cmul(T,0.9));
  for(let x=0.06;x<w-0.4;x+=0.48)for(const z of [0.06,0.5]){if(z+0.4>d)continue;const c=C3(pk2(R,[0xd83a2a,0xe8b020,0x5a9a3a,0xe86a1a,0x8a2a5a,0x6aa83a]));
    RB("caj",x,0.88,z,x+0.42,1.03,z+0.38,0.006,C3(0xd8c09a),{nb:1,n:1});
    const sd=R()*6;SH("plas",7,7,(u,v)=>[x+0.02+u*0.38,1.03+0.065*Math.abs(Math.sin(u*Math.PI*4+sd)*Math.sin(v*Math.PI*3.5+sd))+0.03*Math.sin(u*Math.PI)*Math.sin(v*Math.PI),z+0.02+v*0.34],c,{flip:true,cols:V=>V.map(p=>cmul(c,0.62+(p[1]-1.03)*5.5))});}
  for(const x of [0.02,w-0.02])for(const z of [0.02,d+0.6])TB("met",[[x,0,z],[x,2.35,z]],0.02,C3(0x5a5a5a),{seg:6});TB("met",[[0.02,2.35,-0.15],[0.02,2.35,d+0.6]],0.016,C3(0x5a5a5a),{seg:6});TB("met",[[w-0.02,2.35,-0.15],[w-0.02,2.35,d+0.6]],0.016,C3(0x5a5a5a),{seg:6});
  SH("fab",22,6,(u,v)=>{const x=-0.1+u*(w+0.2),z=-0.2+v*(d+0.98),y=2.38+Math.sin(v*Math.PI)*0.12-v*0.15;return [x,y,z];},A,{cols:V=>V.map(p=>(((p[0]+0.1)/0.3)|0)%2?W2:A)});
  SH("fab",22,2,(u,v)=>{const x=-0.1+u*(w+0.2),z=d+0.78,y=2.23-v*0.2+(v>0.5?Math.abs(Math.sin(u*Math.PI*(w+0.2)/0.3))*0.06:0);return [x,y,z];},A,{cols:V=>V.map(p=>(((p[0]+0.1)/0.3)|0)%2?W2:A)});pcol(0,0,w,d,0.92);}
function fGondola(w,R,single){const M=C3(0xe2e2de),G=C3(0x7a7a7a),D=single?0.42:0.6;
  if(single)RB("met",0,0,0,w,1.62,0.02,0.004,M);else RB("met",0,0,0.27,w,1.62,0.33,0.006,M);for(const x of [0,w-0.04])RB("met",x,0,0,x+0.04,1.65,D,0.006,G);RB("dark",0.02,0,0.02,w-0.02,0.1,D-0.02,0.006,C3(0x2a2a2a));
  for(const y of [0.1,0.5,0.9,1.3]){RB("met",0.04,y,0,w-0.04,y+0.025,D,0.004,M,{n:1});RB("plas",0.04,y-0.03,D-0.006,w-0.04,y+0.025,D+0.002,0.002,C3(0xf0e8a0),{n:1});}
  for(const y of [0.125,0.525,0.925,1.325])for(const zs of (single?[0]:[0,1])){let x=0.06;const typ=R(),zb=single?0.04:zs?0.36:0.02;while(x<w-0.14){
    if(typ<0.45){const bw=0.11+R()*0.06,bh=0.14+R()*0.14,v=(R()*8)|0,z0=single?0.12:zs?0.38:0.02;TBX("lac","caja",x,y,z0,x+bw,y+bh,z0+0.2,C3(0xe8e4dc),[(v%4)/4+0.01,1-((v>>2)+1)/2+0.01,(v%4+1)/4-0.01,1-(v>>2)/2-0.01],AWHT,(!single&&!zs)?{t:[2*x+bw,0,0.24],ry:Math.PI}:{});x+=bw+0.012;}
    else if(typ<0.8){const c=C3(pk2(R,[0xd83a2a,0x2a6ab8,0x3a9a4a,0xf0f0e8,0xe8c020]));for(let k=0;k<2;k++){LT("plas",x+0.04,y,zb+0.06+k*0.09,[[0,0],[0.035,0],[0.035,0.16],[0.03,0.2],[0.012,0.23],[0.012,0.26],[0,0.26]],c,{seg:10});}x+=0.09;}
    else{const c=C3(pk2(R,[0xc8c8cc,0xd83a2a,0x2a5ab8]));CY("cromo",x+0.035,y,zb+0.06,0.033,0.12,c,10);CY("cromo",x+0.035,y,zb+0.15,0.033,0.12,c,10);x+=0.075;}}}
  pcol(0,0,w,D,1.62);}
function fSeatRow(n,F){const W=C3(0x5a3a26);for(let i=0;i<n;i++){const x=i*0.55;RB("fab",x+0.04,0.4,0.06,x+0.51,0.5,0.5,0.04,F,{n:1});RB("fab",x+0.04,0.42,0.0,x+0.51,0.98,0.1,0.045,F,{n:1,rx:0.12});
  RB("wood",x-0.01,0.0,0.04,x+0.04,0.66,0.52,0.012,W);}RB("wood",n*0.55-0.01,0,0.04,n*0.55+0.04,0.66,0.52,0.012,W);pcol(0,0,n*0.55,0.55,0.5);}
function fCounter(w,d,T){RB("lac",0,0.08,0,w,1.05,d,0.01,T);RB("dark",0.03,0,0.06,w-0.03,0.08,d-0.03,0.005,C3(0x1a1a1a));RB("marmol",-0.03,1.05,-0.04,w+0.03,1.1,d+0.05,0.012,C3(0xf0eeea));
  for(let x=0.1;x<w-0.05;x+=0.1)RB("lac",x-0.012,0.12,d-0.002,x+0.012,1.0,d+0.012,0.006,cmul(T,1.1));pcol(0,0,w,d,1.1);}
function fBoard(w){RB("cromo",0,0.86,0,w,2.1,0.03,0.012,C3(0xb8bcc0));RB("porc",0.025,0.885,0.02,w-0.025,2.075,0.032,0.003,C3(0xf6f8f8));RB("cromo",0.05,0.84,0,w-0.05,0.87,0.1,0.01,C3(0xb8bcc0));
  for(let i=0;i<3;i++)TB("plas",[[0.3+i*0.12,0.88,0.06],[0.42+i*0.12,0.88,0.06]],0.009,C3([0x1a1a1a,0x2a4ad8,0xd82a2a][i]),{seg:6});}
function fLocker(w){const n=Math.max(1,Math.round(w/0.4)),dw=w/n,C=C3(0x6a7a8a);RB("met",0,0.06,0,w,1.85,0.48,0.006,cmul(C,0.85));RB("dark",0.02,0,0.03,w-0.02,0.06,0.45,0.004,C3(0x222222));
  for(let i=0;i<n;i++){const a=i*dw;RB("met",a+0.004,0.08,0.478,a+dw-0.004,1.83,0.492,0.005,C);for(let j=0;j<4;j++)RB("dark",a+0.08,1.55+j*0.04,0.49,a+dw-0.08,1.565+j*0.04,0.495,0.004,C3(0x2a3038));
    RB("cromo",a+dw-0.07,0.95,0.49,a+dw-0.05,1.1,0.505,0.006,C3(0x9aa0a6));RB("porc",a+dw/2-0.04,1.68-0.3,0.49,a+dw/2+0.04,1.72-0.3,0.494,0.003,C3(0xf0f0f0));}pcol(0,0,w,0.5,1.85);}
function fArmchair(F,R){const k=R&&R()<0.4?"cuero":"fab";RB(k,0.04,0.14,0.06,0.76,0.44,0.78,0.05,cmul(F,0.92));RB(k,0,0.14,0,0.8,0.9,0.22,0.08,F);for(const x0 of [0,0.62])RB(k,x0,0.14,0.02,x0+0.18,0.62,0.8,0.08,F);
  RB(k,0.18,0.42,0.2,0.62,0.56,0.79,0.06,cmul(F,1.06),{n:3});RB(k,0.19,0.5,0.17,0.61,0.86,0.33,0.07,cmul(F,1.06),{n:3,rx:-0.15});for(const x of [0.08,0.72])for(const z of [0.08,0.72])LT("wood",x,0,z,[[0,0],[0.016,0],[0.016,0],[0.024,0.14],[0,0.14]],C3(0x2a1e16),{seg:8});pcol(0,0,0.8,0.8,0.5);}
function fFloorLamp(lit,R){LT("cromo",0,0,0,[[0,0],[0.14,0],[0.14,0.015],[0.1,0.03],[0,0.03]],C3(0x2a2a2c),{seg:16});TB("cromo",[[0,0.02,0],[0,1.45,0]],0.012,C3(0x2a2a2c),{seg:6});
  LT(lit?"lamp":"fab",0,1.38,0,[[0.2,0],[0.15,0.26],[0.15,0.26],[0.2,0]],lit?C3(0xffdcaa):C3(0xece4d2),{seg:18});}
function fBench(w,d){const T=C3(0x8a6a4a),M=C3(0x2a2a2c);for(let i=0;i<4;i++)RB("wood",0,0.42,i*d/4+0.005,w,0.46,(i+1)*d/4-0.005,0.008,T);for(const x of [0.12,w-0.12])TB("met",[[x,0,0.06],[x,0.42,0.06],[x,0.42,d-0.06],[x,0,d-0.06]],0.018,M,{seg:6});pcol(0,0,w,d,0.46);}
function fSocket(y,sw){RB("plas",0,y,0,0.085,y+(sw?0.12:0.085),0.012,0.006,C3(0xf2f2ee),{n:1});if(sw)RB("plas",0.022,y+0.03,0.01,0.063,y+0.09,0.018,0.005,C3(0xe6e6e2),{n:1});else RB("dark",0.024,y+0.033,0.011,0.061,y+0.052,0.0135,0.002,C3(0x3a3a3a),{n:1});}
function fDoor(lw,hh,dc,ent){const k=ent?"wood":"lac",pc=cmul(dc,ent?0.9:1.03),HC=C3(0xc8c4bc);RB(k,0,0.01,-0.02,lw,hh,0.02,0.004,dc,{n:1});
  for(const sz of [-1,1]){for(const [y0,y1] of [[0.14,hh*0.45],[hh*0.45+0.12,hh-0.14]])RB(k,0.1,y0,sz>0?0.018:-0.026,lw-0.1,y1,sz>0?0.026:-0.018,0.006,pc,{n:1});
    const z=sz*0.02;RB("cromo",lw-0.1,0.94,sz>0?z:z-0.008,lw-0.04,1.06,sz>0?z+0.008:z,0.004,HC,{n:1});TB("cromo",[[lw-0.07,1.0,z],[lw-0.07,1.0,z+sz*0.055],[lw-0.2,1.0,z+sz*0.06]],0.009,HC,{seg:6});}
  for(const y of [0.25,hh-0.3])RB("cromo",-0.012,y,-0.015,0.01,y+0.1,0.015,0.004,C3(0xa8a49a),{n:1});}
function fDrape(w,h,col,y0){y0=y0||0;const nu=Math.max(8,Math.ceil(w*16));SH("fab",nu,3,(u,v)=>[u*w,y0+v*h,Math.sin(u*w*Math.PI*2/0.3)*0.06*(0.55+0.45*v)],col,{});}
function fCurtains(w,ys,yt,top,R){const fc=C3(pk2(R,[0xe8e0d0,0xd8ccb4,0x8a9aa8,0x7a5a48,0x5a6470,0xc8b8a0,0x6a7a6a])),yr=Math.min(top-0.06,yt+0.14),yb=Math.max(0.03,ys-0.14),RC=C3(0x3a3a3a);
  TB("cromo",[[-0.3,yr,0.1],[w+0.3,yr,0.1]],0.012,RC,{seg:8});for(const x of [-0.3,w+0.3])SPH("cromo",x,yr,0.1,0.025,RC,2);for(const x of [-0.18,w+0.18])TB("cromo",[[x,yr,0],[x,yr,0.1]],0.008,RC,{seg:6});
  const op=Math.min(0.55,0.28+R()*0.22,w*0.3+0.15);
  for(const [p0,p1] of [[-0.26,-0.26+op],[w+0.26-op,w+0.26]]){const pw=p1-p0,nu=Math.max(8,Math.ceil(pw/0.1*5));
    SH("fab",nu,4,(u,v)=>{const x=p0+u*pw,fl=1+0.25*(1-v);return [p0+pw/2+(x-p0-pw/2)*fl,yb+v*(yr-0.03-yb),0.1+Math.sin(u*pw*Math.PI*2/0.11)*0.028+0.01];},fc,{});}}
function fSchoolDesk(w,d,T,M){RB("wood",0,0.7,0,w,0.725,d,0.006,T,{n:1});for(const x of [0.04,w-0.04]){TB("met",[[x,0,0.06],[x,0.7,0.06]],0.012,M,{seg:6});TB("met",[[x,0,d-0.06],[x,0.7,d-0.06]],0.012,M,{seg:6});TB("met",[[x,0.03,0.04],[x,0.03,d-0.04]],0.01,M,{seg:6});}
  RB("met",0.04,0.56,0.05,w-0.04,0.575,d-0.06,0.004,M,{n:1});pcol(0,0,w,d,0.73);}
function fSchoolChair(P,M){RB("plas",0.02,0.42,0.02,0.42,0.45,0.4,0.015,P);RB("plas",0.03,0.56,-0.02,0.41,0.82,0.012,0.015,P,{rx:-0.1});
  for(const x of [0.04,0.38]){TB("met",[[x,0,0.38],[x,0.42,0.37]],0.01,M,{seg:6});TB("met",[[x,0,0.04],[x,0.42,0.04],[x,0.6,0.0]],0.01,M,{seg:6});}}
function fCabinet(w,h,d,col){RB("lac",0,0.04,0,w,h,d,0.008,col);RB("dark",0.02,0,0.02,w-0.02,0.04,d-0.02,0.004,C3(0x2a2a2a),{n:1});RB("lac",0.015,h*0.62,d-0.002,w-0.015,h-0.015,d+0.01,0.005,cmul(col,1.04),{n:1});RB("lac",0.015,0.06,d-0.002,w-0.015,h*0.6,d+0.01,0.005,cmul(col,1.04),{n:1});
  for(const y of [h*0.8,h*0.45])RB("cromo",w/2-0.06,y-0.006,d+0.01,w/2+0.06,y+0.006,d+0.025,0.005,C3(0xb8bcc0),{n:1});pcol(0,0,w,d,h);}

/* amoblado por tipo de recinto */
function cornerOn(s,w,h,fn){const L=edgeLen(s);return onWall(s,w,w,h,0,fn)||onWall(s,w,w,h,L-w,fn);}
function amueblar(b,li,r,I,R,lit){const t=r.t,WD=C3(pk2(R,APAL.wood)),F=C3(pk2(R,APAL.fab)),Wd=I.u1-I.u0,Dd=I.v1-I.v0,area=Wd*Dd,SB=sidesByLen(R);
  const plantCorner=(n,h)=>{for(let i=0;i<n;i++)for(const s of sidesByLen(R))if(cornerOn(s,0.5,1.3,()=>fPlant(h||1.1,R,true,0.25,0,0.25)))break;};
  if(t==="liv"||t==="res"){let S=null;for(const s of SB){S=onWall(s,Math.min(2.1,edgeLen(s)-0.4),0.9,0.86,"c",(w,d)=>fSofa(w,d,F,R));if(S)break;}
    if(S){const ff=S.f,cu=(ff[0]+ff[2])/2,cv=(ff[1]+ff[3])/2,os=S.s^1,L=edgeLen(os),tw=1.6,at=os===0?cu-tw/2-I.u0:os===1?I.u1-cu-tw/2:os===2?I.v1-cv-tw/2:cv-tw/2-I.v0;
      const far=S.s<2?Dd:Wd;if(far>2.6)onWall(os,tw,0.42,0.5,Math.max(0,Math.min(L-tw,at)),(w,d)=>fTV(w,lit,R));
      const k=[0,2,3,1][S.s],T=C3(pk2(R,APAL.wood));
      const pos=S.s===0?[cu-0.5,ff[3]+0.42]:S.s===1?[cu+0.5,ff[1]-0.42]:S.s===2?[ff[2]+0.42,cv+0.5]:[ff[0]-0.42,cv-0.5];
      if(far>2.8){const rp=S.s===0?[cu-1.1,ff[3]+0.05]:S.s===1?[cu+1.1,ff[1]-0.05]:S.s===2?[ff[2]+0.05,cv+1.1]:[ff[0]-0.05,cv-1.1];PF={ou:rp[0],ov:rp[1],k};fRug(2.2,1.6,F,R);
        freeAt(pos[0],pos[1],k,1.0,0.55,(w,d)=>fTable(w,d,0.42,T,T,R));}
      const sw=S.s<2?ff[2]-ff[0]:ff[3]-ff[1],pa=S.at+(sw-1.0)/2;if(!RMI.wins[S.s].some(q=>q[1]>pa&&q[0]<pa+1.0)){PF=wallPF(I,S.s,pa);fPicture(1.0,0.7,1.3,R);}}
    if(area>13){const T=C3(pk2(R,APAL.wood));for(let tr=0;tr<40;tr++){const u=I.u0+0.9+R()*(Wd-1.8-1.4),v=I.v0+0.9+R()*(Dd-1.8-0.85);
      const f=[u-0.6,v-0.6,u+1.4+0.6,v+0.85+0.6];if(!rFree(f))continue;RMI.blk.push(f);PF={ou:u,ov:v,k:0};fTable(1.4,0.85,0.75,T,T,R);
      for(const [x,z,k] of [[0.25,-0.5,0],[0.72,-0.5,0],[1.15,1.35,2],[0.68,1.35,2]]){PF={ou:u+x,ov:v+z,k};fChair(T,F);}break;}}
    onWall(SB[1],Math.min(1.2,Math.max(0.8,edgeLen(SB[1])-1.6)),0.33,1.82,null,(w)=>fShelf(w,R));
    if(area>11)for(const s of sidesByLen(R))if(onWall(s,0.8,0.8,0.9,null,()=>fArmchair(F,R)))break;
    for(const s of sidesByLen(R))if(cornerOn(s,0.4,1.6,()=>{const p=pmap(0.2,0.2);PF={ou:p[0],ov:p[1],k:PF.k};fFloorLamp(lit,R);}))break;
    plantCorner(area>16?2:1);return;}
  if(t==="bed"){const dbl=Math.min(Wd,Dd)>=2.85&&!r.kids,bw=dbl?1.5:0.95,DU=C3(pk2(R,[0x8a3a3a,0x3a5a7a,0xd8c8a8,0x5a7a5a,0xe8e0d0,0x6a5a8a])),gw=bw+(dbl?0.95:0.5);
    let B=null;for(const s of SB){B=onWall(s,gw,2.05,1.0,"c",(w,d)=>{const pf=PF,at=x=>{PF=pf;const p=pmap(x,0);return {ou:p[0],ov:p[1],k:pf.k};};
      if(dbl){PF=at(0);fNight(lit,WD,R);}PF=at(dbl?0.475:0);fBed(bw,2.0,WD,DU,R);PF=at(dbl?0.475+bw+0.025:bw+0.05);fNight(lit,WD,R);});if(B)break;}
    if(B){const deep=(B.s<2?Dd:Wd)-0.15,rw=Math.min(gw+0.3,bw+1.2),ra=B.at+(gw-rw)/2,z0=0.9,z1=Math.min(deep,2.6);
      if(z1-z0>0.8){PF=wallPF(I,B.s,ra);const p=pmap(0,z0);PF={ou:p[0],ov:p[1],k:PF.k};fRug(rw,z1-z0,F,R);}
      const pa=B.at+(gw-0.9)/2;if(!RMI.wins[B.s].some(q=>q[1]>pa&&q[0]<pa+0.9)){PF=wallPF(I,B.s,pa);fPicture(0.9,0.6,1.35,R);}}
    const s2=SB[2];onWall(s2,Math.min(1.2,Math.max(0.9,edgeLen(s2)-1.2)),0.6,2.05,null,(w)=>fWard(w,WD))||onWall(SB[3],1.0,0.6,2.05,null,(w)=>fWard(w,WD));
    if(r.kids||R()<0.4)onWall(SB[1],1.1,0.55,0.75,null,(w,d)=>{fDesk(w,d,false,R);const pf=PF,p=pmap(0.77,0.95);PF={ou:p[0],ov:p[1],k:(pf.k+2)%4};fChair(WD,F);});
    if(area>10&&R()<0.6)plantCorner(1,0.9);return;}
  if(t==="kit"){let K=null;for(const s of SB){const L=edgeLen(s);for(let l=Math.min(L-0.05,3.4);l>=1.9;l-=0.3){const hw=RMI.wins[s].length>0;K=onWall(s,l,0.62,0.9,0,(w)=>fKitchen(w,hw,R));if(K)break;}if(K)break;}
    if(area>6.5){const T=C3(pk2(R,APAL.wood));for(let tr=0;tr<30;tr++){const u=I.u0+0.6+R()*(Wd-1.2-0.8),v=I.v0+0.6+R()*(Dd-1.2-0.7),f=[u-0.5,v-0.5,u+0.8+0.5,v+0.7+0.5];if(!rFree(f))continue;RMI.blk.push(f);
      PF={ou:u,ov:v,k:0};fTable(0.8,0.7,0.75,T,T,R);PF={ou:u+0.18,ov:v-0.45,k:0};fChair(T,null);PF={ou:u+0.62,ov:v+1.15,k:2};fChair(T,null);break;}}
    return;}
  if(t==="bat"){for(const s of SB){if(onWall(s,0.85,0.85,2.1,0,(w,d)=>fShower(w,d))||onWall(s,0.85,0.85,2.1,edgeLen(s)-0.85,(w,d)=>fShower(w,d)))break;}
    for(const s of SB)if(onWall(s,0.4,0.66,0.8,null,()=>fToilet()))break;for(const s of SB)if(onWall(s,0.5,0.45,1.8,null,()=>fBasin()))break;
    for(const s of sidesByLen(R))if(onWall(s,0.6,0.1,1.3,null,(w)=>fTowel(w,R)))break;
    for(let tr=0;tr<20;tr++){const u=I.u0+0.2+R()*(Wd-1.0),v=I.v0+0.2+R()*(Dd-0.8);if(rFree([u,v,u+0.7,v+0.45])){PF={ou:u,ov:v,k:0};RB("fab",0,0,0,0.7,0.012,0.45,0.006,C3(pk2(R,[0xe8e4dc,0x8aa8c8,0x6a8a7a,0xc8a890])),{n:1});break;}}
    return;}
  if(t==="ofi"){if(area>40){const pod=(u,v)=>{const f=[u-0.3,v-1.15,u+3.1,v+2.55];if(!rFree(f))return false;RMI.blk.push(f);
      for(const [du,dv,k] of [[1.4,0.7,2],[2.8,0.7,2],[0,0.7,0],[1.4,0.7,0]]){PF={ou:u+du,ov:v+dv,k};fDesk(1.4,0.7,lit&&R()<0.6,R);const p=pmap(0.48,0.75);PF={ou:p[0],ov:p[1],k};fOChair(F);}return true;};
      let np=0;for(let u=I.u0+1.3;u+3.1<I.u1-1.1;u+=4.2)for(let v=I.v0+2.0;v+2.6<I.v1-1.0;v+=4.6)if(np<2&&pod(u,v))np++;}
    for(let n=0;n<6;n++){let ok=false;for(const s of SB){if(onWall(s,1.4,0.7,0.76,null,(w,d)=>{fDesk(w,d,lit&&R()<0.5,R);const pf=PF,p=pmap(0.48,0.75);PF={ou:p[0],ov:p[1],k:pf.k};fOChair(F);})){ok=true;break;}}if(!ok)break;}
    onWall(SB[0],0.9,0.33,1.82,null,(w)=>fShelf(w,R));onWall(SB[1],0.8,0.45,1.1,null,(w,d)=>fCabinet(w,1.1,d,C3(0xd8d8d4)));
    if(area>30){const T=C3(0xd8d4cc);for(let tr=0;tr<30;tr++){const u=I.u0+1+R()*(Wd-2-2.4),v=I.v0+1+R()*(Dd-2-1.1),f=[u-0.7,v-0.7,u+2.4+0.7,v+1.1+0.7];if(!rFree(f))continue;RMI.blk.push(f);PF={ou:u,ov:v,k:0};fTable(2.4,1.1,0.74,T,C3(0x3a3a3c));
      for(let x=0.2;x<2.2;x+=0.75){PF={ou:u+x+0.46,ov:v-0.08,k:2};fOChair(F);PF={ou:u+x,ov:v+1.18,k:0};fOChair(F);}break;}
      for(const s of sidesByLen(R))if(onWall(s,2.4,0.1,2.1,null,(w)=>fBoard(w)))break;}
    plantCorner(area>20?2:1);return;}
  if(t==="aula"){let Bd=null;for(const s of SB){Bd=onWall(s,Math.min(3.6,edgeLen(s)-1),0.1,2.1,"c",(w)=>fBoard(w));if(Bd)break;}if(!Bd)return;
    const s=Bd.s,L=edgeLen(s),deep=s<2?Dd:Wd,T=C3(0xc8a878),M=C3(0x3a3a3c),P=C3(pk2(R,[0x2a5a8a,0x3a6a4a,0x8a3a2a,0x3a3a40]));
    {const pf=wallPF(I,s,0);PF=pf;const p=pmap(Math.max(0.3,Bd.at-1.5)+1.2,1.45);freeAt(p[0],p[1],(pf.k+2)%4,1.2,0.6,(w,d)=>fDesk(w,d,false,R));}
    for(let row=0;row<8;row++){const z=2.0+row*1.05;if(z+0.9>deep-0.3)break;for(let x=0.5;x+0.6<L-0.4;x+=0.95){const pf=wallPF(I,s,0);PF=pf;const p=pmap(x,z);
      freeAt(p[0],p[1],pf.k,0.6,0.45,(w,d)=>{fSchoolDesk(w,d,T,M);const q=pmap(0.52,0.85);PF={ou:q[0],ov:q[1],k:(PF.k+2)%4};fSchoolChair(P,M);});}}
    return;}
  if(t==="hosp"){for(let n=0;n<6;n++){let ok=false;for(const s of [0,1,2,3]){if(onWall(s,1.9,2.1,1.05,null,(w,d)=>{fHospBed(n%2===0);const pf=PF,p=pmap(1.45,0);PF={ou:p[0],ov:p[1],k:pf.k};fCabinet(0.4,0.78,0.42,C3(0xe8eaec));})){ok=true;break;}}if(!ok)break;}return;}
  if(t==="shop"){const T=C3(pk2(R,APAL.wood));for(const s of SB)if(onWall(s,2.0,0.6,1.1,null,(w,d)=>{fCounter(w,d,T);RB("dark",w-0.55,1.1,0.12,w-0.15,1.16,0.42,0.02,C3(0x1a1a1c));RB("porc",w-0.5,1.16,0.2,w-0.2,1.34,0.23,0.01,C3(0x121214),{rx:0.25});}))break;
    for(let tr=0;tr<60;tr++){const u=I.u0+1.1+R()*(Wd-2.2-2.4),v=I.v0+1.1+R()*(Dd-2.2-0.6),f=[u-1.0,v-1.0,u+2.4+1.0,v+0.6+1.0];if(!rFree(f))continue;RMI.blk.push(f);PF={ou:u,ov:v,k:0};fGondola(2.4,R);}
    for(let n=0;n<6;n++){let ok=false;for(const s of sidesByLen(R))if(onWall(s,1.8,0.42,1.8,null,(w)=>fGondola(w,R,true))){ok=true;break;}if(!ok)break;}return;}
  if(t==="merc"){for(let u=I.u0+2;u+2.4<I.u1-2;u+=4.4)for(let v=I.v0+2.5;v+1.0<I.v1-2;v+=4.2){const f=[u-0.2,v-0.3,u+2.6,v+1.9];if(!rFree(f))continue;RMI.blk.push(f);PF={ou:u,ov:v,k:0};fStall(2.4,1.0,R);}return;}
  if(t==="teatro"){const st=Math.min(8,Dd*0.25),sw=Math.min(Wd-4,36),su=(I.u0+I.u1)/2-sw/2,RC=C3(0x7a1a22),ch=Math.min(9,RMI.lv.ch-0.2);
    alb("wood",su,PY,I.v1-st,su+sw,PY+1.0,I.v1,C3(0x6a4a30));acol(su,PY,I.v1-st,su+sw,PY+1.0,I.v1);alb("dark",su,PY+0.02,I.v1-st-0.01,su+sw,PY+0.98,I.v1-st,C3(0x1a1416));
    for(const u of [su-0.5,su+sw*0.12,su+sw*0.78,su+sw+0.5-sw*0.1]){PF={ou:u,ov:I.v1-st-0.25,k:0};fDrape(sw*0.1,ch,RC);}
    PF={ou:su-0.5,ov:I.v1-st-0.4,k:0};fDrape(sw+1,1.4,cmul(RC,0.9),ch-1.4);
    const n=Math.floor((sw/2-1.2)/0.55);for(let v=I.v1-st-3.2;v>I.v0+3;v-=0.95){for(const side of [0,1]){const u=side?(I.u0+I.u1)/2+0.6:(I.u0+I.u1)/2-0.6-n*0.55;PF={ou:u,ov:v,k:0};fSeatRow(n,RC);}}
    alit(0xffe0b0,(I.u0+I.u1)/2,PY+6,I.v1-st/2,1.0);return;}
  if(t==="lobby"||t==="hall"&&r.big){const T=C3(0x3a3a40);for(const s of SB)if(onWall(s,3.0,0.7,1.1,"c",(w,d)=>fCounter(w,d,T)))break;
    for(let n=0;n<3;n++)for(const s of sidesByLen(R))if(onWall(s,1.8,0.5,0.5,null,(w,d)=>fBench(w,d)))break;plantCorner(2,1.4);return;}
  if(t==="nave"){for(let n=0;n<4;n++)for(const s of SB)if(onWall(s,2.0,0.5,1.85,null,(w)=>fLocker(w)))break;
    for(const s of SB)if(onWall(s,2.4,0.75,0.95,null,(w,d)=>{fTable(w,d,0.92,C3(0x6a5a4a),C3(0x3a3a3a));RB("met",0.2,0.92,0.15,0.6,1.1,0.45,0.01,C3(0xa83a2a));RB("wood",1.2,0.92,0.1,1.9,0.96,0.3,0.004,C3(0xb08a5a),{n:1});}))break;return;}}
/* ---- planos ---- */
function opAdd(b,s,l,a0,a1,y0,y1,t,x){const lv=b.lv[l];b.op.push(Object.assign({s,l,a0,a1,Y0:lv.y+y0,Y1:lv.y+y1,t},x||{}));}
function finishOps(b,R,dmg){for(const o of b.op){o.sd=R()*100;const ac=(o.a0+o.a1)/2,m=b.tk+0.5,pt=o.s==="f"?[ac,m]:o.s==="b"?[ac,b.D-m]:o.s==="l"?[m,ac]:[b.W-m,ac],r=roomOf(b,o.l,pt[0],pt[1]);o.lit=!!(r&&r.lit);
  if(dmg&&(o.t==="w"||o.t==="s"))o.br=R()<0.55?2:1;if(dmg&&o.t[0]==="d")o.open=0.5;}}
function planCasa(W,D,two,R,dmg){const tk=0.2,FH=2.7,CH=2.45,y0=0.15,b={W,D,tk,lv:[],op:[],flights:[],plates:[],rails:[]};
  const occ=!dmg&&R()<0.55,big=W>=9,Wl=big?W-3.0:W,vB=4.4;
  const L0={y:y0,ch:CH,fh:FH,holes:[],blk:two?[[0.1,0.2,1.35,4.3]]:[],rooms:[{t:"liv",u0:0,u1:Wl,v0:0,v1:vB},{t:"kit",u0:0,u1:3.0,v0:vB,v1:D},{t:"bat",u0:3.0,u1:4.6,v0:vB,v1:D},{t:"bed",u0:4.6,u1:W,v0:vB,v1:D}],
    parts:[{o:"u",at:vB,a0:0,a1:W,doors:[{c:two?2.05:1.5,w:1.1,arch:1},{c:3.8,w:0.7},{c:5.42,w:0.8}]},{o:"v",at:3.0,a0:vB,a1:D},{o:"v",at:4.6,a0:vB,a1:D}]};
  if(big){L0.rooms.push({t:"bed",u0:Wl,u1:W,v0:0,v1:vB,kids:1});L0.parts.push({o:"v",at:Wl,a0:0,a1:vB,doors:[{c:3.7,w:0.8}]});}
  b.lv.push(L0);
  const df=two?1.6:1.0,lw0=two?3.0:2.4;
  opAdd(b,"f",0,df,df+0.9,0,2.05,"d",{cano:1,dc:pk2(R,[0x5a3a26,0x3a2a22,0x2a3a4a,0x6a2a22,0x7a6a5a,0x8a8478])});
  opAdd(b,"f",0,lw0,Math.min(Wl-0.5,lw0+2.0),0.7,2.1,"w",{rj:1});if(big)opAdd(b,"f",0,Wl+0.6,W-0.6,0.9,2.1,"w",{rj:1});
  opAdd(b,"b",0,0.8,2.2,1.0,2.1,"w",{rj:1});opAdd(b,"b",0,3.5,4.1,1.5,2.05,"w",{rj:1});opAdd(b,"b",0,5.3,Math.min(W-0.7,6.9),0.9,2.1,"w",{rj:1});
  if(!two&&R()<0.5)opAdd(b,"l",0,1.4,2.8,0.9,2.1,"w",{rj:1});if(big&&R()<0.6)opAdd(b,"r",0,1.2,2.4,0.9,2.1,"w",{rj:1});
  if(two){b.lv.push({y:y0+FH,ch:CH,fh:FH,holes:[{u0:0.2,u1:1.15,v0:0.98,v1:3.86}],blk:[],
      rooms:[{t:"esc",u0:0,u1:1.25,v0:0,v1:vB},{t:"hall",u0:0,u1:W,v0:vB,v1:5.5},{t:"bed",u0:1.25,u1:W,v0:0,v1:vB},{t:"bat",u0:0,u1:2.0,v0:5.5,v1:D},{t:"bed",u0:2.0,u1:W,v0:5.5,v1:D,kids:1}],
      parts:[{o:"v",at:1.25,a0:0,a1:vB},{o:"u",at:vB,a0:1.25,a1:W,doors:[{c:2.4,w:0.8}]},{o:"u",at:5.5,a0:0,a1:W,doors:[{c:0.95,w:0.7},{c:3.0,w:0.8}]},{o:"v",at:2.0,a0:5.5,a1:D}]});
    opAdd(b,"f",1,0.4,1.0,1.2,2.0,"w");opAdd(b,"f",1,(1.25+W)/2-0.9,(1.25+W)/2+0.9,0.9,2.1,"w");opAdd(b,"b",1,0.7,1.3,1.5,2.05,"w");opAdd(b,"b",1,3.4,Math.min(W-0.7,5.2),0.9,2.1,"w");
    b.flights.push({u0:0.22,u1:1.13,v0:0.5,dir:1,y:y0,n:15,rise:FH/15,run:0.24,thin:false,mat:"stuc",col:0xe6e0d4,cap:1});
    b.rails.push({u:1.15,va:0.5,ya:y0+FH/15,vb:0.5+14*0.24,yb:y0+FH,c:0x3a2a20});b.bands=[y0+FH-0.22];}
  for(const lv of b.lv)for(const r of lv.rooms){r.lit=occ&&R()<0.55;r.pc=r.t==="bat"?0xf4f4f2:pk2(R,APAL.pint);}
  finishOps(b,R,dmg);for(const o of b.op)if(o.cano)o.lit=occ;
  b.wtop=b.top=y0+(b.lv.length-1)*FH+CH+0.2;b.occ=occ;return b;}
function planBloque(nf,R,dmg){const Wa=7.8,Ws=2.8,W=2*Wa+Ws,D=9.2,tk=0.2,FH=2.6,CH=2.35,y0=0.15,b={W,D,tk,lv:[],op:[],flights:[],plates:[],rails:[],bands:[]};
  const nr=16,rise=FH/nr,run=0.27,fl=(nr/2-1)*run,vE=1.5+fl+1.3;
  for(let i=0;i<nf;i++){const L={y:y0+i*FH,ch:CH,fh:FH,holes:[],blk:[],rooms:[],parts:[]};b.lv.push(L);
    for(const m of [0,1]){const occ=!dmg&&R()<0.62,M=(u0,u1)=>m?[W-u1,W-u0]:[u0,u1],mc=c=>m?W-c:c,RM=(t,u0,u1,v0,v1)=>{const [a,c]=M(u0,u1);L.rooms.push({t,u0:a,u1:c,v0,v1,lit:occ&&R()<0.55,pc:t==="bat"?0xf4f4f2:pk2(R,APAL.pint)});};
      RM("liv",0,Wa,0,4.4);RM("kit",0,3.0,4.4,D);RM("bat",3.0,4.6,4.4,D);RM("bed",4.6,Wa,4.4,D);
      L.parts.push({o:"u",at:4.4,a0:M(0,Wa)[0],a1:M(0,Wa)[1],doors:[{c:mc(1.5),w:1.1,arch:1},{c:mc(3.8),w:0.7},{c:mc(5.42),w:0.8}]},{o:"v",at:mc(3.0),a0:4.4,a1:D},{o:"v",at:mc(4.6),a0:4.4,a1:D},{o:"v",at:mc(Wa),a0:0,a1:D,doors:[{c:0.9,w:0.9,ent:1}]});
      const A=(a0,a1)=>m?[W-a1,W-a0]:[a0,a1],rj=i===0?{rj:1}:{};
      for(const [a0,a1] of [[1.0,2.8],[4.2,6.6]])opAdd(b,"f",i,...A(a0,a1),0.9,2.1,"w",rj);
      opAdd(b,"b",i,...A(0.8,2.2),1.0,2.1,"w",rj);opAdd(b,"b",i,...A(3.5,4.1),1.5,2.05,"w",rj);opAdd(b,"b",i,...A(5.2,6.8),0.9,2.1,"w",rj);
      opAdd(b,m?"r":"l",i,1.2,3.0,0.9,2.1,"w",rj);}
    L.rooms.push({t:"esc",u0:Wa,u1:W-Wa,v0:0,v1:vE,nofl:i>0?1:0,pc:0xe8e4dc,lit:i===0});L.parts.push({o:"u",at:vE,a0:Wa,a1:W-Wa});
    opAdd(b,"f",i,Wa+0.1,W-Wa-0.1,0,CH,"o",i>0?{rail:1}:{});
    if(i>0){b.plates.push({u0:Wa+0.05,u1:W-Wa-0.05,v0:0,v1:1.5,y:L.y});b.bands.push(L.y-0.12);}
    if(i<nf-1){const y=L.y;b.flights.push({u0:Wa+0.12,u1:Wa+1.32,v0:1.5,dir:1,y,n:nr/2,rise,run,thin:true,mat:"conc"},{u0:Wa+1.48,u1:W-Wa-0.12,v0:1.5+fl,dir:-1,y:y+FH/2,n:nr/2,rise,run,thin:true,mat:"conc"});
      b.plates.push({u0:Wa+0.05,u1:W-Wa-0.05,v0:1.5+fl,v1:vE-0.05,y:y+FH/2});
      b.rails.push({u:Wa+1.4,va:1.5,ya:y+rise,vb:1.5+fl,yb:y+FH/2},{u:Wa+1.4,va:1.5+fl,ya:y+FH/2+rise,vb:1.5,yb:y+FH});}}
  finishOps(b,R,dmg);b.top=y0+(nf-1)*FH+CH+0.25;b.wtop=b.top+0.6;b.tanks=[[Wa/2,D/2],[W-Wa/2,D/2]];return b;}
function planEdif(W,D,nf,o,R){const tk=0.3,FH=o.fh||3.6,CH=FH-0.45,y0=0.15,kind=o.kind||"ofi",b={W,D,tk,lv:[],op:[],flights:[],plates:[],rails:[],pil:[],bands:[]};
  const pocc=o.dmg?0:(o.occ!=null?o.occ:0.4),hasSt=nf>1&&D>=12,SW=hasSt?3.4:0,cv0=hasSt?D/2-1.1:0,cv1=hasSt?D/2+1.1:0,uS=SW,n=Math.max(1,Math.round((W-uS)/(o.mod||7.2))),mw=(W-uS)/n;
  const nr=Math.round(FH/0.17/2)*2,rise=FH/nr,nh=nr/2,run=0.28,fl=(nh-1)*run,vMid=cv1+fl,vE=Math.min(D-tk,vMid+1.45),back=hasSt&&D-tk-vE>1.2;
  const lit=()=>R()<pocc,pc=()=>pk2(R,APAL.pint),A=new Set([0,W]);
  for(let i=0;i<nf;i++){const L={y:y0+i*FH,ch:CH,fh:FH,holes:[],blk:[],rooms:[],parts:[]},kt=i===0&&o.g?o.g:kind;b.lv.push(L);
    if(!hasSt){L.rooms.push({t:kt,u0:0,u1:W,v0:0,v1:D,big:1,lit:lit(),pc:pc(),ch:CH});
      const nb=Math.max(1,Math.round(W/6)),bw=W/nb,tall=FH>5.5,nd=Math.max(1,Math.round(W/16));
      for(let j=0;j<nb;j++){const a=j*bw;A.add(a);const door=i===0&&(j===Math.floor(nb/2)||(nd>1&&j%Math.ceil(nb/nd)===0&&j>0));
        if(door)opAdd(b,"f",i,a+bw/2-1.0,a+bw/2+1.0,0,Math.min(CH-0.3,3.0),o.garage?"g":"d2",{cano:o.garage?0:1});
        else opAdd(b,"f",i,a+bw/2-Math.min(1.4,bw/2-0.6),a+bw/2+Math.min(1.4,bw/2-0.6),tall?FH*0.5:0.9,CH-0.45,"w",i===0&&!tall?{rj:1}:{});
        opAdd(b,"b",i,a+bw/2-Math.min(1.2,bw/2-0.6),a+bw/2+Math.min(1.2,bw/2-0.6),tall?FH*0.5:1.0,CH-0.45,"w");}
      const ns=Math.max(1,Math.round(D/6)),bs=D/ns;for(let j=0;j<ns;j++)for(const s of "lr")opAdd(b,s,i,j*bs+bs/2-Math.min(1.2,bs/2-0.6),j*bs+bs/2+Math.min(1.2,bs/2-0.6),tall?FH*0.5:1.0,CH-0.45,"w");
      if(W>16&&D>16&&i===0){b.colsG=[];const cx=Math.max(1,Math.round(W/7.2)),cz=Math.max(1,Math.round(D/7.2));for(let x=1;x<cx;x++)for(let z=1;z<cz;z++)b.colsG.push([x*W/cx,z*D/cz]);}
      continue;}
    L.rooms.push({t:"esc",u0:0,u1:SW,v0:0,v1:vE,nofl:i>0?1:0,lit:R()<0.5,pc:0xe8e4dc});
    if(back){L.rooms.push({t:kind==="shop"?"ofi":kind,u0:0,u1:SW,v0:vE,v1:D,lit:lit(),pc:pc()});L.parts.push({o:"u",at:vE,a0:0,a1:SW},{o:"v",at:SW,a0:vE,a1:D,doors:[{c:(vE+D)/2,w:0.9}]});}
    L.parts.push({o:"v",at:SW,a0:0,a1:back?vE:D,doors:[{c:(cv0+cv1)/2,w:2.0,arch:1,h:2.4}]});
    L.rooms.push({t:"hall",u0:uS,u1:W,v0:cv0,v1:cv1,lit:R()<0.6,pc:0xeae6de});
    const fd=[],bd=[];
    for(let j=0;j<n;j++){const u0=uS+j*mw,u1=u0+mw,kb=kt==="shop"?"ofi":kt;L.rooms.push({t:kt,u0,u1,v0:0,v1:cv0,lit:lit(),pc:pc()},{t:kb,u0,u1,v0:cv1,v1:D,lit:lit(),pc:pc()});
      fd.push({c:u0+1.0,w:0.9});bd.push({c:u0+1.0,w:0.9});if(j>0)L.parts.push({o:"v",at:u0,a0:0,a1:cv0},{o:"v",at:u0,a0:cv1,a1:D});
      const nb=Math.max(1,Math.round(mw/3.6)),bw=mw/nb;
      for(let k=0;k<nb;k++){const a=u0+k*bw,ww=Math.min(2.2,bw-1.2);A.add(a);
        if(i===0&&kt==="shop"){if(k===0)opAdd(b,"f",i,a+0.5,a+2.1,0,2.5,"d2",{});else opAdd(b,"f",i,a+0.4,a+bw-0.4,0.45,CH-0.5,"s",{});}
        else opAdd(b,"f",i,a+bw/2-ww/2,a+bw/2+ww/2,0.9,CH-0.45,"w",i===0?{rj:1}:{});
        opAdd(b,"b",i,a+bw/2-ww/2,a+bw/2+ww/2,0.9,CH-0.45,"w",i===0?{rj:1}:{});}
      if(i===0&&kt==="shop"&&nb===1)opAdd(b,"f",i,u0+2.4,u1-0.4,0.45,CH-0.5,"s",{});}
    A.add(uS);L.parts.push({o:"u",at:cv0,a0:uS,a1:W,doors:fd},{o:"u",at:cv1,a0:uS,a1:W,doors:bd});
    for(const [v0,v1] of [[0,cv0],[cv1,D]]){const ns=Math.max(1,Math.round((v1-v0)/3.6)),bs=(v1-v0)/ns;for(let k=0;k<ns;k++){const ww=Math.min(2.0,bs-1.2);if(ww>0.7)opAdd(b,"r",i,v0+k*bs+bs/2-ww/2,v0+k*bs+bs/2+ww/2,0.9,CH-0.45,"w",i===0?{rj:1}:{});}}
    if(cv0>2.2)opAdd(b,"l",i,0.7,cv0-0.5,0.9,CH-0.45,"w",i===0?{rj:1}:{});
    if(i===0)opAdd(b,"f",i,0.7,SW-0.7,0,2.5,"d2",{cano:1});else opAdd(b,"f",i,0.9,SW-0.9,0.9,CH-0.45,"w");
    if(i>0){b.plates.push({u0:tk,u1:SW-0.05,v0:tk,v1:cv1,y:L.y});b.bands.push(L.y-0.3);}
    if(i<nf-1){const y=L.y;b.flights.push({u0:tk+0.08,u1:tk+1.33,v0:cv1,dir:1,y,n:nh,rise,run,thin:true,mat:"conc"},{u0:tk+1.55,u1:SW-0.12,v0:vMid,dir:-1,y:y+FH/2,n:nh,rise,run,thin:true,mat:"conc"});
      b.plates.push({u0:tk,u1:SW-0.05,v0:vMid,v1:vE-0.05,y:y+FH/2});
      b.rails.push({u:tk+1.44,va:cv1,ya:y+rise,vb:vMid,yb:y+FH/2},{u:tk+1.44,va:vMid,ya:y+FH/2+rise,vb:cv1,yb:y+FH});}}
  finishOps(b,R,o.dmg);b.top=y0+(nf-1)*FH+CH+0.35;b.wtop=b.top+(o.roof==="none"?0:1.0);
  if(o.deco!==false){for(const a of A)for(const s of "fb")b.pil.push([s,a]);}
  if(hasSt)b.pent=[0,cv0,SW,vE];b.tanks=W>20&&o.roof!=="none"?[[W*0.7,D*0.35]]:null;return b;}
/* ---- constructores públicos ---- */
function lotParts(b,R){const L=b.lot;if(!L)return;const sb=L.sb,gl=L.gl,gr=L.gr,W=b.W,fv=-sb+0.12,door=b.op.find(o=>o.t==="d"&&o.s==="f"),g0=door?door.a0-0.15:W/2-0.6,g1=door?door.a1+0.15:W/2+0.6;
  const WC=L.wc,PC=C3(0xd8d4cc),RC=C3(L.rc),u0=-gl+0.05,u1=W+gr-0.05;
  // antejardín (pasto) y camino
  {const a=WP(u0,0,-sb+0.2),c=WP(u1,0,-0.2);topq((a[0]+c[0])/2,0.172,(a[2]+c[2])/2,Math.abs(c[0]-a[0]),Math.abs(c[2]-a[2]),"g|"+hx(pk([0x2a4a24,0x3a5228,0x4a4a2a,0x2e3e26])));}
  alb("conc",g0+0.1,0,-sb+0.2,g1-0.1,0.035,-0.6,C3(0xa8a49c));
  // muro bajo + pilares + reja, con portón alineado a la puerta
  const seg_=(a0,a1)=>{if(a1-a0<0.2)return;alb("stuc",a0,0,fv-0.08,a1,0.6,fv+0.08,WC);alb("conc",a0-0.02,0.6,fv-0.1,a1+0.02,0.65,fv+0.1,PC);
    const n=Math.max(1,Math.round((a1-a0)/2.4));for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;alb("stuc",a-0.15,0,fv-0.15,a+0.15,1.78,fv+0.15,WC);alb("conc",a-0.18,1.78,fv-0.18,a+0.18,1.84,fv+0.18,PC);}
    lq("reja",[a0,0.65,fv],[a1,0.65,fv],[a1,1.72,fv],[a0,1.72,fv],RC);alb("met",a0,1.68,fv-0.02,a1,1.72,fv+0.02,RC);acol(a0,0,fv-0.15,a1,1.84,fv+0.15);};
  seg_(u0,g0);seg_(g1,u1);
  {const gw=g1-g0,ang=1.1,p=[g0,fv],e=[g0+Math.cos(ang)*gw,fv+Math.sin(ang)*gw];lq("reja",[p[0],0.08,p[1]],[e[0],0.08,e[1]],[e[0],1.72,e[1]],[p[0],1.72,p[1]],RC);aseg("met",[p[0],1.72,p[1]],[e[0],1.72,e[1]],0.04,RC);aseg("met",[e[0],0.08,e[1]],[e[0],1.72,e[1]],0.04,RC);}
  // deslinde lateral
  if(L.side){alb("stuc",u0-0.05,0,fv,u0+0.07,0.9,0,WC);acol(u0-0.05,0,fv,u0+0.07,0.9,0);}}
function casa(cx,cz,face,o){const two=!!o.two,W=o.W,D=two?8.6:8.2,R=aRand(o.seed),b=planCasa(W,D,two,R,o.dmg);Object.assign(b,{cx,cz,face,seed:o.seed,kind:"casa",dmg:o.dmg,lot:o.lot});
  const brick=R()<0.3;b.ext={mat:brick?"brick":"stuc",col:brick?C3(0xf4eee8):C3(pk2(R,APAL.ext)),pl:C3(pk2(R,[0x8a8680,0x6a6660,0x9a8a7a,0x5a5a5e]))};if(o.dmg)b.ext.col=cmul(b.ext.col,0.5);
  const zinc=R()<0.6;b.roof={t:"gable",mat:zinc?"zinc":"teja",col:zinc?C3(pk2(R,[0xd0d4d8,0xa84a3a,0x4a7a5a,0x8a3a2a,0xb8bcc0,0x3a5a7a])):C3(0xffffff),p:zinc?0.3:0.45};
  if(o.lot){o.lot.wc=brick?C3(0xe8e2da):b.ext.col;o.lot.rc=pk2(R,[0x1e2024,0x2a3a2a,0x3a2a22,0xe8e8e8]);}b.extra=lotParts;return regB(b);}
function bloque(cx,cz,face,o){const R=aRand(o.seed),b=planBloque(o.nf||4,R,o.dmg);Object.assign(b,{cx,cz,face,seed:o.seed,kind:"bloque",dmg:o.dmg});
  b.ext={mat:"stuc",col:C3(pk2(R,[0xe8d8b8,0xd8c8a8,0xc8d4d0,0xe0c4b0,0xd4d8c4,0xeadcc8,0xbcc8d4])),pl:C3(0x7a7670)};if(o.dmg)b.ext.col=cmul(b.ext.col,0.5);
  b.bandc=cmul(b.ext.col,0.85);b.roof={t:"flat"};return regB(b);}
function edificio(cx,cz,w,d,nf,face,o){o=o||{};const seed=o.seed||((Math.round(cx*31)*7919+Math.round(cz*17)*104729)|0),R=aRand(seed),ns=face==="n"||face==="s",W=ns?w:d,D=ns?d:w,b=planEdif(W,D,nf,o,R);
  Object.assign(b,{cx,cz,face,seed,kind:o.kind,noDet:!!o.noDet,noInt:!!o.noInt,dmg:o.dmg});
  const mat=o.mat||pk2(R,["conc","stuc","brick","stuc"]);b.ext={mat,col:mat==="brick"?C3(0xf0e8e0):C3(o.col||pk2(R,[0xd8d4cc,0xe8dcc0,0xc8ccd0,0xe0d0b8,0xbfc4bc,0xd8c4a8])),pl:C3(0x6a6a6a)};if(o.dmg)b.ext.col=cmul(b.ext.col,0.5);
  b.roof={t:"flat"};return regB(b);}

