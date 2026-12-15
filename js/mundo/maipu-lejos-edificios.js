/* Metrorunners · js/mundo/maipu-lejos-edificios.js — las casas, galpones, colegios y muros del Maipú real fuera del sector de la plaza.
   La planta y el lugar son reales (MAIPU_LEJOS, huellas abiertas); el alto, los colores, las puertas y las ventanas son estimados.
   Todo va cerrado (nivel C): los lugares con nombre se hacen a mano después y sacan de aquí su huella con LJ_SIN. Script clásico. */
"use strict";
// recuadros [x0,x1,z0,z1] hechos a mano en otros archivos: ahí no va ningún edificio genérico (se agrega con LJ_SIN.push)
const LJ_SIN=[];
const LJ_MURO=[0xb9ad94,0xa99f8c,0xc2b79f,0x9c8f7c,0xa8a59c,0xb59a7c,0x8f9a94,0xb08f80,0xc4bda9,0x97866c],LJ_TEJA=[0x7a4636,0x6d3f34,0x85523f,0x5f4a42],LJ_ZINC=[0x7f7f78,0x8c7a68,0x6c6f6e,0x93624c];
const ljAzar=(x,z)=>aRand((Math.round(x*10)*73856093^Math.round(z*10)*19349663)>>>0);
// ocupación por celdas de 8 m: para que un poste o un árbol no nazca dentro de una casa
function ljAnota(P){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1]);}
  for(let i=Math.floor(x0/8);i<=Math.floor(x1/8);i++)for(let j=Math.floor(z0/8);j<=Math.floor(z1/8);j++){const k=(i+512)*1024+j+512;let a=LJ.H.get(k);if(!a)LJ.H.set(k,a=[]);a.push(P);}}
const ljPol=(x,z,P)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r;}return r;};
function ljOcupa(x,z,r){const a=LJ.H.get((Math.floor(x/8)+512)*1024+Math.floor(z/8)+512);if(!a)return false;for(const P of a){if(ljPol(x,z,P))return true;for(let i=0,j=P.length-1;i<P.length;j=i++)if(segDist(x,z,P[j][0],P[j][1],P[i][0],P[i][1])<r)return true;}return false;}
// estuco y ladrillo a la vista para las casas, pintados a mano; ljQ los guarda por trozos de 500 m
function ljMateriales(){if(SIN_DIBUJO||MATB.LJ_EST)return;const R=aRand(4410),r=(a,b)=>a+(b-a)*R();
  MATB.LJ_EST=pzTex(512,(x,S)=>{x.fillStyle=pzGris(206);x.fillRect(0,0,S,S);for(let i=0;i<9000;i++){x.fillStyle=pzGris(R()<0.5?150:240,r(0.05,0.2));x.fillRect(R()*S,R()*S,r(1,3),r(1,3));}
    for(let i=0;i<46;i++){const a=R()*S,b=R()*S,q=r(40,130),g=x.createRadialGradient(0,0,2,0,0,q);g.addColorStop(0,pzGris(R()<0.6?70:250,r(0.04,0.11)));g.addColorStop(1,pzGris(90,0));x.save();x.translate(a,b);x.scale(0.6,1.3);x.fillStyle=g;x.fillRect(-q,-q,q*2,q*2);x.restore();}
    x.strokeStyle=pzGris(80,0.35);x.lineWidth=1;for(let i=0;i<3;i++){let a=R()*S,b=R()*S;x.beginPath();x.moveTo(a,b);for(let k=0;k<9;k++)x.lineTo(a+=r(-14,14),b+=r(4,20));x.stroke();}},{strength:1.5,ns:0.6,roMin:0.62,roMax:0.95});
  MATB.LJ_LAD=pzTex(512,(x,S)=>{x.fillStyle=pzGris(150);x.fillRect(0,0,S,S);const n=24,h=S/n,w=S/8;for(let j=0;j<n;j++)for(let i=-1;i<8;i++){x.fillStyle=pzGris(r(165,225)|0);x.fillRect(i*w+(j%2)*w/2+1.5,j*h+1.5,w-3,h-3);}for(let i=0;i<5000;i++){x.fillStyle=pzGris(R()<0.5?90:240,r(0.05,0.18));x.fillRect(R()*S,R()*S,2,2);}},{strength:2.4,ns:0.8,roMin:0.6,roMax:0.95});}
const LJ_ESC={LJ_EST:5,LJ_LAD:2};
// "d|color": detalle chico, en trozos de 125 m que se ocultan pasado CONFIG.mundo.radioMenudo
function ljQ(k,a,b,c,d,nx,ny,nz){if(SIN_DIBUJO)return;if(k[0]==="d"){const B=bat("R@c"+Math.floor((a[0]+1200)/125)+"."+Math.floor((a[2]+800)/125)),K=vcOf("r"+k.slice(1)),n=B.n,u=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/3,v=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])/3;
    [a,b,c,d].forEach((p,q)=>{B.pos.p3(p[0],p[1],p[2]);B.nor.p3(nx,ny,nz);B.col.p3(K[1],K[2],K[3]);B.uv.p2(q%3?u:0,q>1?v:0);});B.idx.p3(n,n+1,n+2);B.idx.p3(n,n+2,n+3);B.n+=4;return;}
  const i=k.indexOf("|");if(!LJ_ESC[k.slice(0,i)])return quad(k,a,b,c,d,nx,ny,nz);const m=k.slice(0,i),e=LJ_ESC[m],B=bat(m+"@"+Math.floor((a[0]+1200)/500)+"."+Math.floor((a[2]+800)/500)),K=pzCol(+k.slice(i+1)),L=Math.hypot(nx,nz)||1,n=B.n;
  for(const p of [a,b,c,d])pzV(B,p,[nx,ny,nz],(p[0]*nz-p[2]*nx)/L/e,p[1]/e,K);B.idx.p3(n,n+1,n+2);B.idx.p3(n,n+2,n+3);B.n+=4;}
const ljSin=(x,z)=>LJ_SIN.some(q=>ljEn(q,x,z));
function ljChoque(P,h){for(const f of mrFranjas(P.flat(),1))for(const [a,b] of f.tr)if(b-a>0.05)addBox((a+b)/2,0,(f.z0+f.z1)/2,b-a,h,f.z1-f.z0,"b");}
function ljEdificios(){ljMateriales();
  for(const [X,Z,w,d,g,t,n] of MAIPU_LEJOS.casas)if(!ljSin(X/10,Z/10))ljCasa(X/10,Z/10,w/10,d/10,g*Math.PI/1800,t,n);
  for(const [t,n,Q] of MAIPU_LEJOS.vol){const P=[];let x=0,z=0;for(let i=0;i<Q.length;i+=2){P.push([Q[i]/10,Q[i+1]/10]);x+=Q[i]/10;z+=Q[i+1]/10;}if(!ljSin(x/P.length,z/P.length))ljVolumen(P,t,n);}
  const K=[0x9a9285,0xa39a86,0x8c857a];for(const [a,b,c,d] of MAIPU_LEJOS.muros){const ax=a/10,az=b/10,bx=c/10,bz=d/10,x=(ax+bx)/2,z=(az+bz)/2;if(ljSin(x,z))continue;const L=Math.hypot(bx-ax,bz-az),m=Math.max(1,Math.ceil(L/3)),R=ljAzar(x,z),g=Math.atan2(-(bz-az),bx-ax);
    for(let i=0;i<m;i++){if(R()<0.07)continue;const X=lerp(ax,bx,(i+0.5)/m),Z=lerp(az,bz,(i+0.5)/m);if(ljD(X,Z)<0.4||ljOcupa(X,Z,0))continue;addBox(X,0,Z,Math.abs(bx-ax)/m+0.14,2.1,Math.abs(bz-az)/m+0.14,"b");if(!SIN_DIBUJO)ljCaja(X,0,Z,L/m,2.05+(i%3)*0.04,0.14,g,"r|"+hx(K[i%3]));}}}
/* una construcción de planta rectangular: (x,z) centro, w a lo largo de su eje, d de fondo, g giro; t: 0 cobertizo, 1 casa, 2 local, 3 colegio, 4 block, 5 galpón */
function ljCasa(x,z,w,d,g,t,n){
  if(d>w){const q=w;w=d;d=q;g+=Math.PI/2;} // w siempre es el lado largo: la cumbrera corre por ahí
  const c=Math.cos(g),s=Math.sin(g),W=w/2,D=d/2,Q=(a,b)=>[x+a*c-b*s,z+a*s+b*c],E=[Q(-W,-D),Q(W,-D),Q(W,D),Q(-W,D)],R=ljAzar(x,z),gable=t===1||t===5;
  const H=t===0?2.3+R()*0.4:t===5?5+R()*1.6:t===1?2.6*n+0.25:3*n+0.5,sube=gable?Math.min(t===5?1.6:2.2,D*(t===5?0.28:0.5)):0,ruina=R()<(t===1?0.1:0.05);
  ljAnota(E);ljChoque(E,H+(ruina?0:sube*0.45));if(typeof mmAdd==="function")mmAdd(x,z,Math.abs(w*c)+Math.abs(d*s),Math.abs(w*s)+Math.abs(d*c));const P=(a,y,b)=>{const q=Q(a,b);return [q[0],y,q[1]];},NOR=[[-s,c],[s,-c],[c,s],[-c,-s]],len=[w,w,d,d];
  // qué cara mira a la calle: ahí van la puerta, el portón y la reja del antejardín
  let fr=0,m=1e9;for(let l=0;l<4;l++){const o=(l<2?D:W)+2.5,q=ljD(x+NOR[l][0]*o,z+NOR[l][1]*o);if(q<m){m=q;fr=l;}}
  if(t===1&&ljD(x,z)<26)ljReja(ljAzar(z,x),fr,len,NOR,x,z,W,D,P);
  if(SIN_DIBUJO)return;
  const muro=ruina?0x3c3733:LJ_MURO[Math.floor(R()*10)],MA=(t===1||t===3)&&R()<0.36?"LJ_LAD|":"LJ_EST|",K=MA+(ruina?0x4a4440:dimc(MA==="LJ_LAD|"?[0x8a4c38,0x9a5c40,0x7c4636][Math.floor(R()*3)]:muro,0.82+R()*0.25)),Z="r|"+hx(dimc(muro,0.55));
  // cara: lado 0 (+b), 1 (-b), 2 (+a), 3 (-a); tramo t0..t1 medido de izquierda a derecha mirando desde afuera
  const cara=(k,l,t0,t1,y0,y1,e)=>{const L=len[l]/2,f=l===0?u=>[u,D+e]:l===1?u=>[-u,-D-e]:l===2?u=>[W+e,-u]:u=>[-W-e,u],p=f(t0-L),q=f(t1-L);ljQ(k,P(p[0],y0,p[1]),P(q[0],y0,q[1]),P(q[0],y1,q[1]),P(p[0],y1,p[1]),NOR[l][0],0,NOR[l][1]);};
  for(let l=0;l<4;l++)cara(K,l,0,len[l],0,H,0);
  if(t===1||t===0){for(let l=0;l<4;l++)cara(Z,l,0,len[l],0,0.45,0.015);}
  const VID="r|"+hx(ruina?0x0e0d0c:0x1b2226),MAR="d|"+hx([0xb8b4a8,0x4a3a2c,0x6a6f70][Math.floor(R()*3)]),TAB="d|"+hx(0x6f5638);
  if(t===1){const pu=0.6+R()*Math.max(0.1,len[fr]-2.4);cara(MAR,fr,pu-0.07,pu+0.97,0,2.2,0.025);cara("r|"+hx([0x5a3a26,0x3f4a44,0x6c2f2a,0x8a8578][Math.floor(R()*4)]),fr,pu,pu+0.9,0.05,2.12,0.035);
    for(let p=0;p<n;p++)for(let l=0;l<4;l++){const L=len[l];if(L<2.6||(l!==fr&&R()<0.35))continue;const q=Math.max(1,Math.floor(L/3.1));for(let i=0;i<q;i++){const u=L*(i+0.5)/q,v=0.5+R()*0.25,y=p*2.6+1.05;if(p===0&&l===fr&&u+v>pu-0.25&&u-v<pu+1.15)continue;cara(MAR,l,u-v-0.07,u+v+0.07,y-0.07,y+1.12,0.022);cara(VID,l,u-v,u+v,y,y+1.05,0.032);
        if(R()<0.3){for(let j=0;j<3;j++)cara(TAB,l,u-v-0.12,u+v+0.12,y+0.08+j*0.34,y+0.28+j*0.34,0.05+j*0.004);}else cara(MAR,l,u-0.025,u+0.025,y,y+1.05,0.04);}}}
  else if(t===5||t===2){const L=len[fr],p=Math.min(L-0.8,t===5?4.2:3);if(p>1.6)for(let i=0,q=t===5?1:Math.max(1,Math.floor(L/4.6));i<q;i++){const u=L*(i+0.5)/q;cara(MAR,fr,u-p/2-0.08,u+p/2+0.08,0,t===5?4:2.72,0.025);cara("r|"+hx([0x6f7a7c,0x7a6a50,0x5c6460,0x7c4a3c][Math.floor(R()*4)]),fr,u-p/2,u+p/2,0,t===5?3.9:2.62,0.04);}}
  else if(t===0)cara(TAB,fr,len[fr]/2-0.45,len[fr]/2+0.45,0,2,0.03);
  else{const u=len[fr]/2;cara(MAR,fr,u-1.2,u+1.2,0,2.5,0.025);cara(VID,fr,u-1.1,u+1.1,0,2.4,0.04);}
  // colegios, blocks y segundos pisos de locales: ventanas corridas por piso
  if(t>1&&t<5)for(let p=t===2?1:0;p<n;p++)for(let l=0;l<4;l++){const L=len[l],q=Math.floor(L/(t===4?2.6:3.4));for(let i=0;i<q;i++){const u=L*(i+0.5)/q,v=t===4?0.6:1.2,y=p*3+(t===4?1.05:1.15),h=t===4?1.1:1.35;if(p===0&&l===fr&&Math.abs(u-len[fr]/2)<v+1.4)continue;cara(MAR,l,u-v-0.06,u+v+0.06,y-0.06,y+h+0.06,0.022);if(R()<0.16)cara("r|"+hx(0x4f3f2c),l,u-v,u+v,y,y+h,0.035);else cara(VID,l,u-v,u+v,y,y+h,0.032);for(let j=1;j<(t===4?2:3);j++){const a=u-v+2*v*j/(t===4?2:3);cara(MAR,l,a-0.025,a+0.025,y,y+h,0.04);}}}

  const col=ruina?0x2b2826:dimc(t===1&&R()<0.5?LJ_TEJA[Math.floor(R()*4)]:LJ_ZINC[Math.floor(R()*4)],0.8+R()*0.3),T="q|"+hx(col);
  if(gable){const o=t===5?0.15:0.4,y0=H-sube*o/D,y1=H+sube,falta=ruina?(R()<0.5?1:2):0;
    const cx=W+o;if(falta!==1)quad(T,P(-cx,y0,D+o),P(cx,y0,D+o),P(cx,y1,0),P(-cx,y1,0),-s*sube/Math.hypot(sube,D),D/Math.hypot(sube,D),c*sube/Math.hypot(sube,D));if(falta!==2)quad(T,P(cx,y0,-D-o),P(-cx,y0,-D-o),P(-cx,y1,0),P(cx,y1,0),s*sube/Math.hypot(sube,D),D/Math.hypot(sube,D),-c*sube/Math.hypot(sube,D));
    // la cara de abajo de los aleros y los dos hastiales
    const B="r|"+hx(0x2c2824);if(falta!==1)quad(B,P(cx,y0-0.03,D+o),P(-cx,y0-0.03,D+o),P(-cx,y1-0.03,0),P(cx,y1-0.03,0),0,-1,0);if(falta!==2)quad(B,P(-cx,y0-0.03,-D-o),P(cx,y0-0.03,-D-o),P(cx,y1-0.03,0),P(-cx,y1-0.03,0),0,-1,0);
    const M=K;ljQ(M,P(W,H,D),P(W,H,-D),P(W,y1,0),P(W,y1,0),c,0,s);ljQ(M,P(-W,H,-D),P(-W,H,D),P(-W,y1,0),P(-W,y1,0),-c,0,-s);
    if(falta)quad("r|"+hx(0x1a1816),P(-W,H-0.5,D),P(W,H-0.5,D),P(W,H-0.5,-D),P(-W,H-0.5,-D),0,1,0);}
  else{quad(t===0?T:roofKey([0x3a3c40,0x44403a,0x4a4640][Math.floor(R()*3)]),P(-W,H-(t?0.35:0),D),P(W,H-(t?0.35:0),D),P(W,H-(t?0.35:0),-D),P(-W,H-(t?0.35:0),-D),0,1,0);
    if(t){const A=hx(0x7c776c);for(let l=0;l<4;l++){const L=len[l];cara("r|"+A,l,-0.06,L+0.06,H-0.22,H+0.04,0.06);const i=l===0?u=>[u,D]:l===1?u=>[-u,-D]:l===2?u=>[W,-u]:u=>[-W,u],a=i(-L/2),b=i(L/2),k=0.22,nx=l<2?0:(l===2?-k:k),nz=l<2?(l===0?-k:k):0;ljQ("d|"+A,P(a[0],H+0.04,a[1]),P(b[0],H+0.04,b[1]),P(b[0]+nx,H+0.04,b[1]+nz),P(a[0]+nx,H+0.04,a[1]+nz),0,1,0);ljQ("d|"+A,P(b[0]+nx,H-0.35,b[1]+nz),P(a[0]+nx,H-0.35,a[1]+nz),P(a[0]+nx,H+0.04,a[1]+nz),P(b[0]+nx,H+0.04,b[1]+nz),-NOR[l][0],0,-NOR[l][1]);}}}}
// antejardín: reja o pandereta baja entre la casa y la vereda. Choca, con huecos donde se cayó; la pandereta baja se salta
function ljReja(R,fr,len,NOR,x,z,W,D,P){const tipo=R();if(tipo<0.35)return;const o=fr<2?D:W,n=NOR[fr];let f=0;for(let q=o+1;q<o+9;q+=0.5)if(ljD(x+n[0]*q,z+n[1]*q)<3.7){f=q;break;}if(f<o+1.4)return;
  const L=len[fr]/2+0.6,T=u=>{const a=fr===0?[u,f]:fr===1?[-u,-f]:fr===2?[f,-u]:[-f,u];return P(a[0],0,a[1]);},K="d|"+hx([0x2c3a34,0x3a3d40,0x5a3a2e,0x77746a][Math.floor(R()*4)]),N=Math.max(2,Math.round(L));
  if([-L,0,L].some(u=>{const p=T(u);return !ljNuevo(p[0],p[2])||ljOcupa(p[0],p[2],0.2);}))return;const Y=LJ.Y,up=(p,h)=>[p[0],Y+h,p[2]];
  for(let i=0;i<N;i++){const a=T(-L+2*L*i/N),b=T(-L+2*L*(i+1)/N);if(R()<0.22)continue;const g=Math.atan2(-(b[2]-a[2]),b[0]-a[0]),l=Math.hypot(b[0]-a[0],b[2]-a[2]);addBox((a[0]+b[0])/2,0,(a[2]+b[2])/2,Math.abs(b[0]-a[0])+0.1,Y+(tipo<0.6?1:1.5),Math.abs(b[2]-a[2])+0.1,"b");if(SIN_DIBUJO)continue;ljCaja((a[0]+b[0])/2,Y,(a[2]+b[2])/2,l,tipo<0.6?1:0.35,0.12,g,"r|"+hx(0x8f877a));if(tipo<0.6)continue;
    for(const h of [0.55,1.35])ljBarra(up(a,h),up(b,h),0.02,K);for(let j=0;j<6;j++){const t=(j+0.5)/6,p=[lerp(a[0],b[0],t),0,lerp(a[2],b[2],t)];ljBarra(up(p,0.35),up(p,1.5),0.013,K);}}}
/* planta irregular: muros con ventanas y techo plano con antepecho */
function ljVolumen(P,t,n){const H=t===5?5.5:t===1?2.6*n+0.25:3*n+0.5;let A=0,x=0,z=0;for(let i=0,j=P.length-1;i<P.length;j=i++){A+=P[j][0]*P[i][1]-P[i][0]*P[j][1];x+=P[i][0]/P.length;z+=P[i][1]/P.length;}
  ljAnota(P);ljChoque(P,H);if(SIN_DIBUJO)return;const R=ljAzar(x,z),MA=R()<0.3?"LJ_LAD|":"LJ_EST|",K=MA+dimc(MA==="LJ_LAD|"?0x8a4c38:LJ_MURO[Math.floor(R()*10)],0.85+R()*0.2),MAR="d|"+hx(0x5c605e),VID="r|"+hx(0x1b2226),pisos=t===5?0:n,N=P.length,pt=k=>P[A<0?k%N:(2*N-1-k)%N],O="r|"+hx(0x7c776c);
  for(let k=0;k<N;k++){const a=pt(k),b=pt(k+1),L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<0.05)continue;const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,e=0.04;ljQ(K,[a[0],0,a[1]],[b[0],0,b[1]],[b[0],H,b[1]],[a[0],H,a[1]],nx,0,nz);const V=(k,t0,t1,y0,y1,e)=>{const u=(b[0]-a[0])/L,v=(b[1]-a[1])/L,X=t=>[a[0]+u*t+nx*e,a[1]+v*t+nz*e],p=X(t0),q=X(t1);ljQ(k,[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],nx,0,nz);};
    for(let p=0;p<pisos;p++)for(let i=0,q=Math.floor(L/3.4);i<q;i++){const u=L*(i+0.5)/q,y=p*3+1.15;V(MAR,u-1.26,u+1.26,y-0.06,y+1.41,0.022);V(R()<0.15?"r|"+hx(0x4f3f2c):VID,u-1.2,u+1.2,y,y+1.35,0.032);V(MAR,u-0.025,u+0.025,y,y+1.35,0.04);}quad(O,[a[0]+nx*e,H-0.22,a[1]+nz*e],[b[0]+nx*e,H-0.22,b[1]+nz*e],[b[0]+nx*e,H+0.02,b[1]+nz*e],[a[0]+nx*e,H+0.02,a[1]+nz*e],nx,0,nz);}
  const T=[];for(let k=0;k<N;k++){const a=pt(k);T.push(new THREE.Vector2(a[0],a[1]));}const C=t===5?"q|"+hx(LJ_ZINC[Math.floor(R()*4)]):roofKey(0x44403a);
  for(const f of THREE.ShapeUtils.triangulateShape(T,[])){let [a,b,c]=f.map(i=>T[i]);if((b.y-a.y)*(c.x-a.x)-(b.x-a.x)*(c.y-a.y)<0)[b,c]=[c,b];quad(C,[a.x,H,a.y],[b.x,H,b.y],[c.x,H,c.y],[c.x,H,c.y],0,1,0);}}
