/* Metrorunners · js/core/rebote-obrero.js — la cuenta de la luz que rebota, en un hilo aparte (Worker): no comparte nada con los demás js/ y no va en index.html.
   Lo maneja js/core/rebote.js, que le manda triángulos, luces y desde dónde se mira. Aquí:
   1. los triángulos se vuelven bloques de 25 cm con su color (en trozos de 8 m que se guardan)
   2. para cada luz, qué celdas de 50 cm alcanza a ver: así una ampolleta no atraviesa el muro
   3. desde una sonda por metro salen rayos en todas direcciones; donde chocan se mira cuánta luz llega ahí (ampolletas, sol y lo ya rebotado) y de qué color la devuelve el muro
   4. cada celda de 50 cm junta solo las sondas que alcanza a ver, y el resultado va a la tarjeta como dos texturas 3D
   Todo se hace de a pedazos de unos 10 ms para poder atender mensajes, y se repite con otros rayos hasta que queda parejo. */
"use strict";
const W=128,H=24,NC=W*H*W,VX=256,VY=48,NV=VX*VY*VX,PW=64,PH=12,NP=PW*PH*PW,CH=8,CV=32,NCH=CV*CV*CV; // celdas, bloques, sondas y trozos
const RAYOS=64,VUELTAS=10,TOPE=4,LUCES=24,MAXS=330000; // TOPE: luz que vale 255 en la textura · MAXS: superficies que se recuerdan por vuelta
const trozos=new Map(),kT=(x,y,z)=>x+","+y+","+z;
const vox=new Uint32Array(NV),blo=new Uint8Array(32*6*32);   // color y brillo de cada bloque; ¿hay algo en cada cubo de 2 m?
const libre=new Uint8Array(NC),dentro=new Float32Array(NC*3); // celda con aire, y su punto de muestra (en bloques)
let masc=new Uint8Array(NC),ver=Array.from({length:LUCES},()=>null); // qué sondas ve cada celda; cuánto ve cada luz
let son=new Float32Array(NP*16),cuenta=new Uint8Array(NP);const pPos=new Float32Array(NP*3),pVa=new Uint8Array(NP);
const cel=new Float32Array(NC*16);
let O=null,metro=false,luces=[],sol=null,cielo=[0,0,0],cajas=null,cuartos=[],hojas=[],techo=null,gen=null,pide={},turno=0,vuelta=0,nuevas=false,borra=0,K={};
// ---- 1. triángulos a bloques: por cada columna del eje que más mira, un bloque donde pasa el plano (no deja agujeros a los rayos) ----
const lin=v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4,LIN=Float32Array.from({length:256},(_,i)=>lin(i/255));
let zona=null; // trozos que se están rehaciendo
function triangulo(T,i){const a=[T[i],T[i+1],T[i+2]],b=[T[i+3],T[i+4],T[i+5]],c=[T[i+6],T[i+7],T[i+8]],col=T[i+9]>>>0,br=T[i+10]>>>0,v=((br<<24)|col)>>>0;
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],m=n.map(Math.abs),e=m[0]>=m[1]&&m[0]>=m[2]?0:m[1]>=m[2]?1:2;
  if(m[e]<1e-9)return;const f=(e+1)%3,g=(e+2)%3,Z=[zona.x0,zona.y0,zona.z0],Y=[zona.x1,zona.y1,zona.z1];
  const f0=Math.max(Z[f],Math.min(a[f],b[f],c[f])),f1=Math.min(Y[f],Math.max(a[f],b[f],c[f])),g0=Math.max(Z[g],Math.min(a[g],b[g],c[g])),g1=Math.min(Y[g],Math.max(a[g],b[g],c[g]));
  const area=(b[f]-a[f])*(c[g]-a[g])-(b[g]-a[g])*(c[f]-a[f]),q=[0,0,0];if(Math.abs(area)<1e-9)return;
  for(let i=Math.ceil(f0*4-0.5);(i+0.5)/4<=f1;i++)for(let j=Math.ceil(g0*4-0.5);(j+0.5)/4<=g1;j++){const x=(i+0.5)/4,y=(j+0.5)/4;
    const s=((x-a[f])*(c[g]-a[g])-(y-a[g])*(c[f]-a[f]))/area,t=((b[f]-a[f])*(y-a[g])-(b[g]-a[g])*(x-a[f]))/area;if(s<-1e-6||t<-1e-6||s+t>1+1e-6)continue;
    q[f]=i;q[g]=j;q[e]=Math.floor((a[e]+s*u[e]+t*w[e])*4+1e-4);const o=trozos.get(kT(q[0]>>5,q[1]>>5,q[2]>>5));if(!o||!o.nuevo)continue;
    const k=((q[1]&31)*CV+(q[2]&31))*CV+(q[0]&31);if(!o.v[k]||(br>1&&(o.v[k]>>>24)<br))o.v[k]=v;}}
// ---- la ventana de 64 × 12 × 64 m alrededor de quien juega ----
const iv=(x,y,z)=>(y*VX+z)*VX+x,ic=(x,y,z)=>(y*W+z)*W+x,ip=(x,y,z)=>(y*PW+z)*PW+x;
function armar(){vox.fill(0);const X=O[0]*4,Y=O[1]*4,Z=O[2]*4;
  for(let cy=Y>>5;cy<=(Y+VY-1)>>5;cy++)for(let cz=Z>>5;cz<=(Z+VX-1)>>5;cz++)for(let cx=X>>5;cx<=(X+VX-1)>>5;cx++){const t=trozos.get(kT(cx,cy,cz));if(!t)continue;
    const x0=Math.max(0,cx*CV-X),x1=Math.min(VX,cx*CV+CV-X);for(let y=Math.max(0,cy*CV-Y),y1=Math.min(VY,cy*CV+CV-Y);y<y1;y++)for(let z=Math.max(0,cz*CV-Z),z1=Math.min(VX,cz*CV+CV-Z);z<z1;z++){
      const s=((y+Y-cy*CV)*CV+(z+Z-cz*CV))*CV+x0+X-cx*CV;vox.set(t.v.subarray(s,s+x1-x0),iv(x0,y,z));}}
  for(const h of hojas){const [x0,y0,z0,x1,y1,z1]=h.map((v,i)=>v*4-[X,Y,Z][i%3]); // puertas cerradas
    for(let y=Math.max(0,Math.floor(y0+0.5));y<Math.min(VY,y1);y++)for(let z=Math.max(0,Math.floor(z0));z<=Math.min(VX-1,Math.floor(z1));z++)for(let x=Math.max(0,Math.floor(x0));x<=Math.min(VX-1,Math.floor(x1));x++){const k=iv(x,y,z);if(!vox[k])vox[k]=0x01705a40;}}
  blo.fill(0);for(let y=0;y<VY;y++)for(let z=0;z<VX;z++){let k=iv(0,y,z);const b=((y>>3)*32+(z>>3))*32;for(let x=0;x<VX;x++,k++)if(vox[k])blo[b+(x>>3)]=1;}}
// Rayo por los bloques, desde (x,y,z) en bloques. Devuelve el índice del bloque que toca, -1 si no toca nada antes de tm, -2 si sale de la ventana; deja en R lo recorrido y la cara
const R={t:0,e:0,s:0,x:0,y:0,z:0};
function rayo(x,y,z,dx,dy,dz,tm){const ax=dx||1e-9,ay=dy||1e-9,az=dz||1e-9,rx=1/ax,ry=1/ay,rz=1/az,px=ax>0?1:0,py=ay>0?1:0,pz=az>0?1:0;let t=0,e=0,X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);
  for(let n=0;n<700;n++){if(X<0||Y<0||Z<0||X>=VX||Y>=VY||Z>=VX){R.t=t;return -2;}
    let tx,ty,tz;
    if(blo[((Y>>3)*32+(Z>>3))*32+(X>>3)]===0){tx=(((X>>3)+px)*8-x)*rx;ty=(((Y>>3)+py)*8-y)*ry;tz=(((Z>>3)+pz)*8-z)*rz;
      if(tx<ty&&tx<tz){t=tx;e=0;}else if(ty<tz){t=ty;e=1;}else{t=tz;e=2;}if(t>tm){R.t=tm;return -1;}
      const nx=x+ax*t,ny=y+ay*t,nz=z+az*t,X8=X>>3,Y8=Y>>3,Z8=Z>>3;
      if(e===0){X=px?X8*8+8:X8*8-1;Y=Math.min(Y8*8+7,Math.max(Y8*8,Math.floor(ny)));Z=Math.min(Z8*8+7,Math.max(Z8*8,Math.floor(nz)));}
      else if(e===1){Y=py?Y8*8+8:Y8*8-1;X=Math.min(X8*8+7,Math.max(X8*8,Math.floor(nx)));Z=Math.min(Z8*8+7,Math.max(Z8*8,Math.floor(nz)));}
      else{Z=pz?Z8*8+8:Z8*8-1;X=Math.min(X8*8+7,Math.max(X8*8,Math.floor(nx)));Y=Math.min(Y8*8+7,Math.max(Y8*8,Math.floor(ny)));}
      continue;}
    const k=(Y*VX+Z)*VX+X;if(vox[k]!==0&&n>0){R.t=t;R.e=e;R.x=X;R.y=Y;R.z=Z;R.s=e===0?(px?-1:1):e===1?(py?-1:1):(pz?-1:1);return k;}
    tx=(X+px-x)*rx;ty=(Y+py-y)*ry;tz=(Z+pz-z)*rz;
    if(tx<ty&&tx<tz){t=tx;e=0;X+=px?1:-1;}else if(ty<tz){t=ty;e=1;Y+=py?1:-1;}else{t=tz;e=2;Z+=pz?1:-1;}
    if(t>tm){R.t=tm;return -1;}}
  R.t=t;return -2;}
// Techo de cada columna de 2 m del mapa: lo que hay fuera de la ventana
function armarTecho(){const x0=-1400,z0=-900,nx=1600,nz=900,a=new Float32Array(nx*nz).fill(-50);techo={x0,z0,nx,nz,a};if(!cajas)return;
  for(let i=0;i<cajas.length;i+=6){const [p,y0,q,r,y1,s]=cajas.subarray(i,i+6);if(r-p<0.6&&s-q<0.6)continue;
    for(let j=Math.max(0,Math.floor((q-z0)/2+0.2)),j1=Math.min(nz-1,Math.floor((s-z0)/2-0.2));j<=j1;j++)for(let k=Math.max(0,Math.floor((p-x0)/2+0.2)),k1=Math.min(nx-1,Math.floor((r-x0)/2-0.2));k<=k1;k++){const m=j*nx+k;if(y1>a[m])a[m]=y1;}}}
const alto=(x,z)=>{const T=techo,i=Math.floor((x-T.x0)/2),j=Math.floor((z-T.z0)/2);return i<0||j<0||i>=T.nx||j>=T.nz?-50:T.a[j*T.nx+i];};
// cuánto cielo ve lo que dejó la ventana (x,y,z en metros del mundo): 1 cielo, 0,5 otra fachada o el suelo de afuera, 0 seguía bajo techo
function alCielo(x,y,z,dx,dy,dz){if(metro||y<alto(x,z)-0.3)return 0;const h=Math.hypot(dx,dz);if(h<0.05)return dy>0?1:0.5;
  for(let t=2/h;t<70;t+=2/h){const Y=y+dy*t;if(Y<-1||Y<alto(x+dx*t,z+dz*t)-0.3)return 0.5;if(Y>45&&dy>0)return 1;}return 1;}
// Mapa de lejos: qué partes de 2 m están bajo techo dentro de un recinto. Fuera de la ventana manda este dato
const FW=128,FH=16;
function lejos(){const F=[O[0]-96,O[1]-10,O[2]-96].map(v=>Math.floor(v/2)*2),a=new Uint8Array(FW*FH*FW);if(metro)a.fill(255);else for(const c of cuartos){
    const x0=Math.max(0,Math.ceil((c[0]-F[0])/2-0.5)),x1=Math.min(FW-1,Math.floor((c[3]-F[0])/2-0.5)),z0=Math.max(0,Math.ceil((c[2]-F[2])/2-0.5)),z1=Math.min(FW-1,Math.floor((c[5]-F[2])/2-0.5));if(x0>x1||z0>z1)continue;
    const y0=Math.max(0,Math.ceil((c[1]-F[1])/2-0.5));for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const t=Math.min(c[4]+1.5,alto(F[0]+x*2+1,F[2]+z*2+1)-0.25);for(let y=y0;y<FH&&F[1]+y*2+1<t;y++)a[(y*FW+z)*FW+x]=255;}}
  postMessage({t:"lejos",n:turno,o:F,a},[a.buffer]);}
// ---- 2. celdas y sondas: dónde hay aire, y qué ve qué ----
const ORD=[[0,0,0],[-1,0,0],[0,-1,0],[0,0,-1],[-1,-1,0],[-1,0,-1],[0,-1,-1],[-1,-1,-1]];
function puntoLibre(x,y,z,A,i){for(const [a,b,c] of ORD)if(!vox[iv(x+a,y+b,z+c)]){A[i*3]=x+a+0.5;A[i*3+1]=y+b+0.5;A[i*3+2]=z+c+0.5;return 1;}return 0;}
function* celdas(){for(let y=0;y<H;y++){for(let z=0;z<W;z++)for(let x=0;x<W;x++){const c=ic(x,y,z);libre[c]=puntoLibre(x*2+1,y*2+1,z*2+1,dentro,c);}yield;}
  for(let y=0;y<PH;y++){for(let z=0;z<PW;z++)for(let x=0;x<PW;x++){const p=ip(x,y,z);pVa[p]=puntoLibre(x*4+2,y*4+2,z*4+2,pPos,p);}yield;}
  const M=new Uint8Array(NC);for(let y=0;y<H;y++)for(let z=0;z<W;z++){for(let x=0;x<W;x++){const c=ic(x,y,z);if(!libre[c])continue;let m=0;const px=(x-1)>>1,py=(y-1)>>1,pz=(z-1)>>1,ax=dentro[c*3],ay=dentro[c*3+1],az=dentro[c*3+2];
        for(let k=0;k<8;k++){const i=px+(k&1),j=py+(k>>1&1),l=pz+(k>>2);if(i<0||j<0||l<0||i>=PW||j>=PH||l>=PW)continue;const p=ip(i,j,l);if(!pVa[p])continue;
          const dx=pPos[p*3]-ax,dy=pPos[p*3+1]-ay,dz=pPos[p*3+2]-az,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d<0.6||rayo(ax,ay,az,dx/d,dy/d,dz/d,d-0.01)===-1)m|=1<<k;}
        M[c]=m;}
      if((z&31)===31)yield;}
  masc=M;}
const azar=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s);};
// cuánto ve la luz s cada celda: dos rayos hacia una ampolleta de 40 cm. viejo: lo ya calculado, corrido (solo se cuentan las celdas nuevas)
function* verLuz(s,viejo,dx,dy,dz){const L=luces[s],V=new Uint8Array(NC),lx=(L.x-O[0])*4,ly=(L.y-O[1])*4,lz=(L.z-O[2])*4,r2=(L.r*4+3)**2;let n=0;
  for(let y=0;y<H;y++)for(let z=0;z<W;z++){for(let x=0;x<W;x++){const c=ic(x,y,z);
      if(viejo){const a=x+dx,b=y+dy,q=z+dz;if(a>=1&&b>=1&&q>=1&&a<W-1&&b<H-1&&q<W-1){V[c]=viejo[ic(a,b,q)];continue;}}
      if(!libre[c])continue;const ax=dentro[c*3],ay=dentro[c*3+1],az=dentro[c*3+2],qx=lx-ax,qy=ly-ay,qz=lz-az;if(qx*qx+qy*qy+qz*qz>r2)continue;let v=0;
      for(let k=0;k<2;k++){const a=azar(c+k*7919,s)*6.2832,u=azar(c,k+31+s)*2-1,w=Math.sqrt(1-u*u)*0.8,ex=qx+Math.cos(a)*w,ey=qy+u*0.8,ez=qz+Math.sin(a)*w,d=Math.sqrt(ex*ex+ey*ey+ez*ez);if(d<3||rayo(ax,ay,az,ex/d,ey/d,ez/d,d-2.6)<0)v+=127;}
      V[c]=v?v+1:0;n++;}
    if((z&15)===15)yield;}
  // el grano de los dos rayos se empareja con las celdas vecinas que tienen aire y se ven entre sí
  const B=new Uint8Array(NC),D=[1,-1,W,-W,W*W,-W*W];for(let y=0;y<H;y++){for(let z=0;z<W;z++)for(let x=0;x<W;x++){const c=ic(x,y,z);if(!libre[c]){let a=0,n=0;for(const d of D){const q=c+d;if(q>=0&&q<NC&&libre[q]){a+=V[q];n++;}}B[c]=n?a/n:0;continue;}
      let a=V[c]*2,n=2;for(let k=0;k<6;k++){const q=c+D[k];if(q<0||q>=NC||!libre[q]||k<2&&(q/W|0)!==(c/W|0))continue;
        const mx=(dentro[c*3]+dentro[q*3])>>1,my=(dentro[c*3+1]+dentro[q*3+1])>>1,mz=(dentro[c*3+2]+dentro[q*3+2])>>1;if(vox[iv(mx,my,mz)])continue;a+=V[q];n++;}B[c]=a/n;}yield;}
  L.mapa=B;const A=luces[s];if(A&&A!==L&&A.id===L.id&&A.x===L.x&&A.y===L.y&&A.z===L.z)A.mapa=B;return V;}
// ---- 3. lo que devuelve cada superficie ----
const idS=new Int32Array(NV),deS=new Int32Array(MAXS),hayS=new Uint8Array(MAXS),radS=new Float32Array(MAXS*6*4);let nS=0;
function limpiaS(){for(let i=1;i<=nS;i++)idS[deS[i]]=0;nS=0;}
const hecho=(id,cara)=>hayS[id]>>cara&1,o4=[0,0,0,0];
// luz que sale del bloque k por la cara (e,s): [r,g,b, cuánto cielo ve]
function superficie(k){const e=R.e,s=R.s,cara=e*2+(s>0?1:0);let id=idS[k];if(!id&&nS<MAXS-1){id=idS[k]=++nS;deS[id]=k;hayS[id]=0;}
  const at=(id*6+cara)*4;if(id&&hecho(id,cara)){o4[0]=radS[at];o4[1]=radS[at+1];o4[2]=radS[at+2];o4[3]=radS[at+3];return;}
  const v=vox[k],br=v>>>24,cr=LIN[v>>16&255],cg=LIN[v>>8&255],cb=LIN[v&255],n=[0,0,0];n[e]=s;const X=R.x+0.5+n[0]*1.02,Y=R.y+0.5+n[1]*1.02,Z=R.z+0.5+n[2]*1.02;let r=0,g=0,b=0,ab=0;
  if(br>1){const q=(br-1)/127;r=cr*q;g=cg*q;b=cb*q;}
  else if(X>0&&Y>0&&Z>0&&X<VX&&Y<VY&&Z<VX){const c=ic(X>>1,Y>>1,Z>>1);
    for(let i=0;i<luces.length;i++){const L=luces[i];if(!L||!L.mapa)continue;const m=L.mapa[c];if(!m)continue;const dx=(L.x-O[0])*4-X,dy=(L.y-O[1])*4-Y,dz=(L.z-O[2])*4-Z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-3,q=d/(L.r*4);if(q>=1)continue;
      const co=(dx*n[0]+dy*n[1]+dz*n[2])/d;if(co<=0)continue;const f=m/255*co*Math.pow(1-q,L.d*1.9);r+=L.c[0]*f;g+=L.c[1]*f;b+=L.c[2]*f;}
    if(sol){const co=sol.d[0]*n[0]+sol.d[1]*n[1]+sol.d[2]*n[2];if(co>0){const G=R.x,J=R.y,Q=R.z,q=rayo(X,Y,Z,sol.d[0],sol.d[1],sol.d[2],1e4);if(q===-2&&alCielo(O[0]+(X+sol.d[0]*R.t)/4,O[1]+(Y+sol.d[1]*R.t)/4,O[2]+(Z+sol.d[2]*R.t)/4,sol.d[0],sol.d[1],sol.d[2])===1){r+=sol.c[0]*co;g+=sol.c[1]*co;b+=sol.c[2]*co;}R.x=G;R.y=J;R.z=Q;}}
    if(vuelta>0){const i=c*16;ab=Math.max(0,cel[i+3]+cel[i+7+e*4]*s);for(let j=0;j<3;j++){const v=Math.max(0,cel[i+j]+cel[i+4+e*4+j]*s);if(j===0)r+=v;else if(j===1)g+=v;else b+=v;}}
    const mn=Math.min(cr,cg,cb),mx=Math.max(cr,cg,cb,0.02),z=ab*K.tinte; // el cielo que rebota toma el color del muro
    r=r*cr+z*cielo[0]*(cr-mn);g=g*cg+z*cielo[1]*(cg-mn);b=b*cb+z*cielo[2]*(cb-mn);ab*=0.55+0.3*Math.min(1,mx*2);}
  o4[0]=r;o4[1]=g;o4[2]=b;o4[3]=ab;if(id){hayS[id]|=1<<cara;radS[at]=r;radS[at+1]=g;radS[at+2]=b;radS[at+3]=ab;}}
const DIR=new Float32Array(RAYOS*3);
let nR=RAYOS;
function direcciones(v){nR=vuelta<1||nuevas?28:RAYOS;nuevas=false;const a0=v*2.39996,A=v*0.7548,ca=Math.cos(A),sa=Math.sin(A);for(let i=0;i<nR;i++){const y=1-(2*i+1)/nR,r=Math.sqrt(1-y*y),a=i*2.39996+a0,x=Math.cos(a)*r,z=Math.sin(a)*r;DIR[i*3]=x;DIR[i*3+1]=y*ca-z*sa;DIR[i*3+2]=y*sa+z*ca;}}
function* sondas(){direcciones(vuelta);limpiaS();const q=new Float32Array(16),lim=K.abre*4;let n=0;
  for(let p=0;p<NP;p++){if(!pVa[p])continue;q.fill(0);const x=pPos[p*3],y=pPos[p*3+1],z=pPos[p*3+2];
    for(let i=0;i<nR;i++){const dx=DIR[i*3],dy=DIR[i*3+1],dz=DIR[i*3+2],k=rayo(x,y,z,dx,dy,dz,1e4);let r=0,g=0,b=0,a=0;
      if(k>=0){const t=R.t;superficie(k);r=o4[0];g=o4[1];b=o4[2];a=metro?Math.min(1,t/lim):o4[3];}
      else a=metro?1:alCielo(O[0]+(x+dx*R.t)/4,O[1]+(y+dy*R.t)/4,O[2]+(z+dz*R.t)/4,dx,dy,dz);
      q[0]+=r;q[1]+=g;q[2]+=b;q[3]+=a;q[4]+=r*dx;q[5]+=g*dx;q[6]+=b*dx;q[7]+=a*dx;q[8]+=r*dy;q[9]+=g*dy;q[10]+=b*dy;q[11]+=a*dy;q[12]+=r*dz;q[13]+=g*dz;q[14]+=b*dz;q[15]+=a*dz;}
    const c=borra>0?0:Math.min(VUELTAS-1,cuenta[p]),w=1/(c+1),s=p*16;cuenta[p]=c+1;for(let j=0;j<16;j++)son[s+j]+=(q[j]/nR*(j<4?1:2)-son[s+j])*w;
    if((++n&127)===0)yield;}
  if(borra>0)borra--;}
// ---- 4. de las sondas a las celdas, y a la textura ----
const PES=[0.25,0.75] /* peso de la sonda de atrás en celdas pares e impares */,LLENA=new Uint8Array(NC);
function* repartir(){for(let y=0;y<H;y++)for(let z=0;z<W;z++){const py=(y-1)>>1,pz=(z-1)>>1,wy=PES[y&1],wz=PES[z&1];
      for(let x=0;x<W;x++){const c=ic(x,y,z),m=masc[c],i=c*16;LLENA[c]=0;if(!m)continue;const px=(x-1)>>1,wx=PES[x&1];let S=0;for(let j=0;j<16;j++)cel[i+j]=0;
        for(let k=0;k<8;k++)if(m>>k&1){const w=(k&1?1-wx:wx)*(k&2?1-wy:wy)*(k&4?1-wz:wz),s=ip(px+(k&1),py+(k>>1&1),pz+(k>>2))*16;S+=w;for(let j=0;j<16;j++)cel[i+j]+=son[s+j]*w;}
        for(let j=0;j<16;j++)cel[i+j]/=S;LLENA[c]=1;}
      if((z&31)===31)yield;}
  // lo que quedó dentro de un muro o sin sonda a la vista toma lo de sus vecinas
  for(let n=1;n<4;n++){for(let y=0;y<H;y++){for(let z=0;z<W;z++)for(let x=0;x<W;x++){const c=ic(x,y,z);if(LLENA[c])continue;let N=0;const i=c*16;
      for(let k=0;k<6;k++){const a=x+(k===0)-(k===1),b=y+(k===2)-(k===3),d=z+(k===4)-(k===5);if(a<0||b<0||d<0||a>=W||b>=H||d>=W)continue;const q=ic(a,b,d);if(!LLENA[q]||LLENA[q]>n)continue;if(!N)for(let j=0;j<16;j++)cel[i+j]=0;N++;for(let j=0;j<16;j++)cel[i+j]+=cel[q*16+j];}
      if(N){for(let j=0;j<16;j++)cel[i+j]/=N;LLENA[c]=n+1;}}yield;}}}
function* enviar(){const G=new Uint8Array(NC*16);for(let c=0;c<NC;c++){const i=c*16;if(!LLENA[c]){for(let p=1;p<4;p++)for(let j=0;j<4;j++)G[(p*NC+c)*4+j]=128;continue;}
    for(let j=0;j<4;j++){const v=Math.max(0,cel[i+j]);G[c*4+j]=j<3?Math.sqrt(Math.min(1,v/TOPE))*255+0.5:Math.min(1,v)*255+0.5;const d=v>1e-6?63.75/v:0;for(let p=1;p<4;p++)G[(p*NC+c)*4+j]=Math.max(0,Math.min(255,127.5+cel[i+p*4+j]*d+0.5));}
    if((c&16383)===0)yield;}
  postMessage({t:"luz",n:turno,o:O,g:G,vuelta},[G.buffer]);}
function* enviarVer(){const G=new Uint8Array(NC*LUCES);for(let s=0;s<LUCES;s++){const M=luces[s]&&luces[s].mapa,b=(s>>2)*NC*4+(s&3);if(M)for(let c=0,i=b;c<NC;c++,i+=4)G[i]=M[c];if((s&3)===3)yield;}
  postMessage({t:"ver",n:turno,o:O,g:G,ids:luces.map(l=>l?l.id:null)},[G.buffer]);}
// ---- el trabajo, en orden ----
function* trabajo(){for(;;){
    if(pide.ventana||pide.trozos||pide.hojas){const V=pide.ventana,antes=O,muevo=V&&antes&&!V.otra;let d=null;if(V){O=V.o;metro=V.metro;if(muevo)d=[0,1,2].map(i=>Math.round((O[i]-antes[i])*2));}const cambia=pide.trozos||pide.hojas||!antes||V&&V.otra;pide.ventana=pide.trozos=pide.hojas=null;
      armar();if(V)lejos();yield* celdas();
      const S=new Float32Array(NP*16),C=new Uint8Array(NP);if(antes&&!(V&&V.otra)){const q=d?d.map(v=>v>>1):[0,0,0];for(let y=0;y<PH;y++)for(let z=0;z<PW;z++)for(let x=0;x<PW;x++){const a=x+q[0],b=y+q[1],e=z+q[2];if(a<0||b<0||e<0||a>=PW||b>=PH||e>=PW)continue;const p=ip(x,y,z),r=ip(a,b,e);S.set(son.subarray(r*16,r*16+16),p*16);C[p]=cambia?Math.min(1,cuenta[r]):cuenta[r];}}
      son=S;cuenta=C;if(V&&V.otra)ver.fill(null);
      if(V&&V.otra)vuelta=0;pide.luces=false;for(let s=0;s<luces.length;s++)if(luces[s]){const v=!cambia&&!luces[s].nueva&&ver[s];luces[s].nueva=false;ver[s]=yield* verLuz(s,v,...(d||[0,0,0]));}yield* enviarVer();yield* repartir();if(antes)vuelta=Math.min(vuelta,1);nuevas=!!V;}
    if(pide.luces){pide.luces=false;for(let s=0;s<luces.length;s++)if(luces[s]&&luces[s].nueva){luces[s].nueva=false;ver[s]=yield* verLuz(s,null);}else if(!luces[s])ver[s]=null;yield* enviarVer();}
    if(pide.fuerza){const n=pide.fuerza===2?0:2;if(!n)borra=3;pide.fuerza=0;vuelta=Math.min(vuelta,1);for(let p=0;p<NP;p++)if(cuenta[p]>n)cuenta[p]=n;} // se prendió o apagó algo: se olvida lo anterior, también sus rebotes de rebotes
    if(!O||vuelta>=VUELTAS*2)return;
    yield* sondas();yield* repartir();vuelta++;yield* enviar();}}
let listo=false;const canal=new MessageChannel();canal.port1.onmessage=()=>{listo=false;if(!gen)return;const t0=performance.now();while(performance.now()-t0<10){if(gen.next().done){gen=null;return;}}sigue();};
function sigue(){if(!gen)gen=trabajo();if(!listo){listo=true;canal.port2.postMessage(0);}}
onmessage=({data:m})=>{
  if(m.t==="mapa"){cajas=m.cajas;cuartos=m.cuartos;armarTecho();cajas=null;K=m.k;return;}
  if(m.t==="zona"){zona=m;for(let y=Math.floor(m.y0/CH);y<Math.ceil(m.y1/CH);y++)for(let z=Math.floor(m.z0/CH);z<Math.ceil(m.z1/CH);z++)for(let x=Math.floor(m.x0/CH);x<Math.ceil(m.x1/CH);x++){const k=kT(x,y,z);if(m.k.includes(k))trozos.set(k,{v:new Uint32Array(NCH),nuevo:true});}return;}
  if(m.t==="tri"){for(let i=0;i<m.n;i+=11)triangulo(m.a,i);return;}
  if(m.t==="finZona"){for(const t of trozos.values())t.nuevo=false;zona=null;return;}
  if(m.t==="todo"){turno=m.n;trozos.clear();O=null;gen=null;pide={};luces=[];hojas=[];ver.fill(null);return;}
  if(m.t==="suelta"){for(const k of m.k)trozos.delete(k);return;}
  if(m.t==="rayo"){let r=null;if(O){const x=(m.p[0]-O[0])*4,y=(m.p[1]-O[1])*4,z=(m.p[2]-O[2])*4,k=rayo(x,y,z,...m.d,m.l*4);if(k>=0){const v=vox[k],n=[0,0,0];n[R.e]=R.s;r={p:m.p.map((q,i)=>q+m.d[i]*R.t/4),n,c:[LIN[v>>16&255],LIN[v>>8&255],LIN[v&255]]};}}postMessage({t:"rayo",r});return;}
  if(m.t==="luces"){const L=[];let nueva=false,salto=!sol!==!m.sol;const mira=(a,b)=>{const x=a[0]+a[1]+a[2],y=b[0]+b[1]+b[2];if(Math.abs(x-y)>0.35*Math.max(x,y)&&Math.max(x,y)>0.02)salto=true;};if(sol&&m.sol)mira(sol.c,m.sol.c);for(let s=0;s<LUCES;s++){const a=m.l[s],b=luces[s];if(!a){L.push(null);if(b){nueva=true;mira(b.c,[0,0,0]);}continue;}const igual=b&&b.id===a.id&&b.x===a.x&&b.y===a.y&&b.z===a.z&&b.r===a.r;a.mapa=igual?b.mapa:null;a.nueva=!igual||b.nueva;if(a.nueva)nueva=true;mira(a.c,igual?b.c:[0,0,0]);L.push(a);}
    luces=L;if(nueva)pide.luces=true;pide.fuerza=salto||pide.fuerza===2?2:1;sol=m.sol;cielo=m.cielo;}
  else if(m.t==="ventana"){pide.ventana={...m,otra:m.otra||pide.ventana&&pide.ventana.otra};if(m.sucio)pide.trozos=true;if(m.otra){O=null;gen=null;luces=[];}}
  else if(m.t==="hojas"){hojas=m.l;pide.hojas=true;}
  if(O||pide.ventana)sigue();};
