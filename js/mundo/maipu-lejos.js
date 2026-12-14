/* Metrorunners · js/mundo/maipu-lejos.js — el suelo del Maipú real alrededor de la plaza: del Templo Votivo (x -961) al Estadio (x 899).
   Lee MAIPU_LEJOS (maipu-lejos-datos.js, generado por tools/maipu-lejos.js). Con las calles arma un campo de distancias en una grilla de
   2 m: lo que no es calzada lleva losa de 0,15 m, con la solera siguiendo el borde real de la calle. El sector de la plaza (VIEJO) no se toca,
   salvo el PARCHE del sur, donde faltaban calles. Todo plano. En la realidad el recinto del Templo está unos 9 m más abajo que el cruce (473 contra 482 m s.n.m.): para
   hacerlo, la bajada cabe pareja en 5 de Abril entre x -275 y x -540 (3,4 %), sumando una altura h(x) a las losas, casas y calles con x < -275.
   Corre igual en el servidor (solo choques). Script clásico. */
"use strict";
const LJ={C:2,Y:0.15,G:null,H:new Map(),COL:{9:0x67763f,1:0x6e6a64,2:0x5c6a40,3:0x8a6244,4:0x3f4144,5:0x2c5560,6:0x77736a,7:0x7c4434,8:0x6d6350}};
const LJ_TIERRA=[[-275,-165,-220,-30],[-275,-170,135,262],[-170,160,215,262]];
const ljEn=(q,x,z)=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3];
const ljNuevo=(x,z)=>!ljEn(MAIPU_LEJOS.VIEJO,x,z)||ljEn(MAIPU_LEJOS.PARCHE,x,z);
// el vaso de la piscina municipal va hundido: ahí no hay suelo, y las áreas que lo tocan se pintan por celdas
const ljHoyo=(x,z)=>enHoyo(CONFIG.piscinaReal.hoyo,x,z);
const ljTocaHoyo=P=>{const h=CONFIG.piscinaReal.hoyo;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<P.length;i+=2){a=Math.min(a,P[i]/10);b=Math.max(b,P[i]/10);c=Math.min(c,P[i+1]/10);d=Math.max(d,P[i+1]/10);}return a<h.x1&&b>h.x0&&c<h.z1&&d>h.z0;};
// saca del mapa real las losas del parche (aquí se vuelven a hacer, con sus calles)
function lejosSin(M){const q=MAIPU_LEJOS.PARCHE,corta=([a,b,c,d])=>{if(b<=q[0]||a>=q[1]||d<=q[2]||c>=q[3])return [[a,b,c,d]];
    const o=[],z0=Math.max(c,q[2]),z1=Math.min(d,q[3]);if(c<z0)o.push([a,b,c,z0]);if(d>z1)o.push([a,b,z1,d]);if(a<q[0])o.push([a,q[0],z0,z1]);if(b>q[1])o.push([q[1],b,z0,z1]);return o;};
  return Object.assign({},M,{veredas:M.veredas.flatMap(corta),plazas:M.plazas.flatMap(corta)});}
function maipuLejos(){QFINO=2;ljGrilla();ljChoques();barriosConstruir();ljEdificios();barriosPlazas();if(!SIN_DIBUJO)ljDibujo();ljCalle();ljArboles();LJ.G=null;LJ.H.clear();QFINO=0;}
/* ---- la grilla: d = distancia de cada nudo al borde de la calzada más cercana (negativa adentro) ---- */
function ljGrilla(){const [X0,X1,Z0,Z1]=MAIPU_LEJOS.R,C=LJ.C,nx=(X1-X0)/C,nz=(Z1-Z0)/C,W=nx+1,d=new Float32Array(W*(nz+1)).fill(9),T=new Uint8Array(nx*nz);
  for(const [w,,P] of MAIPU_LEJOS.calles){const r=w/20,m=r+7;for(let i=0;i+3<P.length;i+=2){const ax=P[i]/10,az=P[i+1]/10,bx=P[i+2]/10,bz=P[i+3]/10,u=bx-ax,v=bz-az,l=u*u+v*v||1;
    const i0=Math.max(0,Math.ceil((Math.min(ax,bx)-m-X0)/C)),i1=Math.min(nx,Math.floor((Math.max(ax,bx)+m-X0)/C)),j0=Math.max(0,Math.ceil((Math.min(az,bz)-m-Z0)/C)),j1=Math.min(nz,Math.floor((Math.max(az,bz)+m-Z0)/C));
    for(let j=j0;j<=j1;j++)for(let k=i0;k<=i1;k++){const x=X0+k*C,z=Z0+j*C,t=clamp(((x-ax)*u+(z-az)*v)/l,0,1),q=Math.hypot(x-ax-t*u,z-az-t*v)-r;if(q<d[j*W+k])d[j*W+k]=q;}}}
  LJ.G={X0,Z0,nx,nz,W,d,T};
  // tipo de suelo por celda: 0 fuera, 1 vereda, 8 sitio; después las áreas (parques, canchas, estacionamientos…)
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)T[j*nx+i]=ljNuevo(X0+i*C+1,Z0+j*C+1)&&!ljHoyo(X0+i*C+1,Z0+j*C+1)?((d[j*W+i]+d[j*W+i+1]+d[(j+1)*W+i]+d[(j+1)*W+i+1])/4<3.4?1:8):0;
  LJ.FINAS=[];LJ.CAN=MAIPU_LEJOS.areas.filter(a=>a[0]!==2&&a[0]!==6).map(a=>{const V=[];for(let i=0;i<a[1].length;i+=2)V.push([a[1][i]/10,a[1][i+1]/10]);return V;});for(const [k,P] of MAIPU_LEJOS.areas){
    // lo que cabe entero dentro de la manzana se dibuja con su borde exacto; lo demás pinta las celdas
    if(k!==6){let ok=!ljTocaHoyo(P);for(let i=0;i<P.length&&ok;i+=2)ok=ljNuevo(P[i]/10,P[i+1]/10)&&ljD(P[i]/10,P[i+1]/10)>1;if(ok){LJ.FINAS.push([k,P]);continue;}}
    let z0=1e9,z1=-1e9;for(let i=1;i<P.length;i+=2){z0=Math.min(z0,P[i]/10);z1=Math.max(z1,P[i]/10);}
    for(let j=Math.max(0,Math.floor((z0-Z0)/C));j<=Math.min(nz-1,Math.floor((z1-Z0)/C));j++){const z=Z0+j*C+1,xs=[];for(let i=0,q=P.length-2;i<P.length;q=i,i+=2){const zi=P[i+1]/10,zq=P[q+1]/10;if((zi>z)!==(zq>z))xs.push(P[i]/10+(z-zi)*(P[q]-P[i])/10/(zq-zi));}
      xs.sort((a,b)=>a-b);for(let s=0;s+1<xs.length;s+=2)for(let i=Math.max(0,Math.ceil((xs[s]-X0-1)/C));i<nx&&X0+i*C+1<xs[s+1];i++)if(T[j*nx+i]&&d[j*W+i]>2)T[j*nx+i]=k;}}}
const ljD=(x,z)=>{const G=LJ.G,u=(x-G.X0)/LJ.C,v=(z-G.Z0)/LJ.C,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=G.nx||j>=G.nz)return -1;const a=u-i,b=v-j,k=j*G.W+i,d=G.d;return (d[k]*(1-a)+d[k+1]*a)*(1-b)+(d[k+G.W]*(1-a)+d[k+G.W+1]*a)*b;};
// junta celdas iguales en rectángulos: val(i,j) -> número (0 = nada); f(i0,i1,j0,j1,valor)
function ljRects(nx,nz,val,f){let A=new Map();for(let j=0;j<=nz;j++){const B=new Map();if(j<nz)for(let i=0;i<nx;){const v=val(i,j);if(!v){i++;continue;}let e=i+1;while(e<nx&&val(e,j)===v)e++;const k=i*1e6+e*100+v,a=A.get(k);B.set(k,a===undefined?j:a);A.delete(k);i=e;}
    for(const [k,j0] of A)f(Math.floor(k/1e6),Math.floor(k%1e6/100),j0,j,k%100);A=B;}}
function ljChoques(){const G=LJ.G,{X0,Z0,nx,nz}=G,S=new Uint8Array(nx*2*nz*2);
  for(let j=0;j<nz*2;j++)for(let i=0;i<nx*2;i++)if(G.T[(j>>1)*nx+(i>>1)]&&ljD(X0+i+0.5,Z0+j+0.5)>0)S[j*nx*2+i]=1;
  ljRects(nx*2,nz*2,(i,j)=>S[j*nx*2+i],(a,b,c,d)=>addBox(X0+(a+b)/2,0,Z0+(c+d)/2,b-a,LJ.Y,d-c,"f"));}
// piezas sueltas, guardadas por trozos de 500 m como todo lo del motor: barra de cuatro caras y caja girada
function ljBarra(a,b,r,k){const u=b[0]-a[0],v=b[2]-a[2],E=Math.abs(b[1]-a[1])>Math.hypot(u,v)?[[r,0,0],[0,0,r]]:[[0,r,0],(()=>{const l=Math.hypot(u,v)||1;return [-v/l*r,0,u/l*r];})()],[e,f]=E,P=(p,s,t)=>[p[0]+e[0]*s+f[0]*t,p[1]+e[1]*s+f[1]*t,p[2]+e[2]*s+f[2]*t];
  for(const [s,t,q,w] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]]){const n=[(e[0]*(s+q)+f[0]*(t+w))/2/r,(e[1]*(s+q)+f[1]*(t+w))/2/r,(e[2]*(s+q)+f[2]*(t+w))/2/r];let A=P(a,s,t),B=P(a,q,w),C=P(b,q,w),D=P(b,s,t);
    const c=[(B[1]-A[1])*(D[2]-A[2])-(B[2]-A[2])*(D[1]-A[1]),(B[2]-A[2])*(D[0]-A[0])-(B[0]-A[0])*(D[2]-A[2]),(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])];if(c[0]*n[0]+c[1]*n[1]+c[2]*n[2]<0)[A,B,C,D]=[B,A,D,C];ljQ(k,A,B,C,D,n[0],n[1],n[2]);}}
function ljCaja(x,y,z,w,h,d,g,k,top){const c=Math.cos(g),s=Math.sin(g),P=(a,q,b)=>[x+a*c+b*s,q,z-a*s+b*c],W=w/2,D=d/2,H=y+h;
  ljQ(k,P(-W,y,D),P(W,y,D),P(W,H,D),P(-W,H,D),s,0,c);ljQ(k,P(W,y,-D),P(-W,y,-D),P(-W,H,-D),P(W,H,-D),-s,0,-c);ljQ(k,P(W,y,D),P(W,y,-D),P(W,H,-D),P(W,H,D),c,0,-s);ljQ(k,P(-W,y,-D),P(-W,y,D),P(-W,H,D),P(-W,H,-D),-c,0,s);ljQ(top||k,P(-W,H,D),P(W,H,D),P(W,H,-D),P(-W,H,-D),0,1,0);}
/* ---- dibujo del suelo ---- */
function ljDibujo(){const {X0,Z0,nx,nz,W,d,T}=LJ.G,C=LJ.C,Y=LJ.Y,K=k=>(k===1||k===4||k===6||k===7?"r|":"g|")+hx(LJ.COL[k]),SOLERA="d|"+hx(0x8b877d),CARA="d|"+hx(0x55524d);
  const lleno=(i,j)=>{const k=j*W+i;return d[k]>0&&d[k+1]>0&&d[k+W]>0&&d[k+W+1]>0;};
  ljRects(nx,nz,(i,j)=>T[j*nx+i]&&lleno(i,j)?T[j*nx+i]:0,(a,b,c,e,k)=>{const x0=X0+a*C,x1=X0+b*C,z0=Z0+c*C,z1=Z0+e*C;quad(K(k),[x0,Y,z1],[x1,Y,z1],[x1,Y,z0],[x0,Y,z0],0,1,0);});
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(!T[j*nx+i])continue;const x=X0+i*C,z=Z0+j*C,k=j*W+i;
    // borde con el sector viejo o con el fin del mapa: la cara de la losa
    for(const [a,b,p,q,nX,nZ] of [[-1,0,[x,z],[x,z+C],-1,0],[1,0,[x+C,z+C],[x+C,z],1,0],[0,-1,[x+C,z],[x,z],0,-1],[0,1,[x,z+C],[x+C,z+C],0,1]]){const u=i+a,v=j+b;if((u<0||v<0||u>=nx||v>=nz||!T[v*nx+u])&&ljD(p[0]+(q[0]-p[0])/2-nX*0.3,p[1]+(q[1]-p[1])/2-nZ*0.3)>0)ljQ(CARA,[p[0],0,p[1]],[q[0],0,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]],nX,0,nZ);}
    if(lleno(i,j))continue;
    // celda cortada por la calle: el pedazo de vereda y su solera
    const N=[[x,z+C,d[k+W]],[x+C,z+C,d[k+W+1]],[x+C,z,d[k+1]],[x,z,d[k]]];if(N.every(n=>n[2]<=0))continue;const P=[],B=[];
    for(let q=0;q<4;q++){const a=N[q],b=N[(q+1)%4];if(a[2]>0)P.push([a[0],a[1]]);if((a[2]>0)!==(b[2]>0)){const t=a[2]/(a[2]-b[2]),c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];P.push(c);B.push([c,a[2]>0]);}}
    for(let q=1;q+1<P.length;q+=2){const a=P[0],b=P[q],c=P[q+1],e=P[q+2]||c;quad(K(1),[a[0],Y,a[1]],[b[0],Y,b[1]],[c[0],Y,c[1]],[e[0],Y,e[1]],0,1,0);}
    if(B.length===2){const s=B.find(b=>b[1]),e=B.find(b=>!b[1]);if(!s||!e)continue;const p=s[0],q=e[0],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<0.02)continue;const nX=-(q[1]-p[1])/L,nZ=(q[0]-p[0])/L,g=0.16;
      ljQ(CARA,[p[0],0,p[1]],[q[0],0,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]],nX,0,nZ);
      ljQ(SOLERA,[p[0],Y+0.006,p[1]],[q[0],Y+0.006,q[1]],[q[0]-nX*g,Y+0.006,q[1]-nZ*g],[p[0]-nX*g,Y+0.006,p[1]-nZ*g],0,1,0);}}
  LJ.FINAS.forEach(([k,P],o)=>{const V=[];for(let i=0;i<P.length;i+=2)V.push(new THREE.Vector2(P[i]/10,P[i+1]/10));let y=Y+0.012;for(let q=0;q<o;q++){const F=LJ.FINAS[q][1],U=[];for(let i=0;i<F.length;i+=2)U.push([F[i]/10,F[i+1]/10]);if(ljPol(V[0].x,V[0].y,U)||ljPol((V[0].x+V[V.length>>1].x)/2,(V[0].y+V[V.length>>1].y)/2,U))y+=0.014;}
    for(const f of THREE.ShapeUtils.triangulateShape(V,[])){let [a,b,c]=f.map(i=>V[i]);if((b.y-a.y)*(c.x-a.x)-(b.x-a.x)*(c.y-a.y)<0)[b,c]=[c,b];quad(K(k),[a.x,y,a.y],[b.x,y,b.y],[c.x,y,c.y],[c.x,y,c.y],0,1,0);}});
  // sitios de tierra entre las casas del borde poniente y sur del sector de la plaza, que eran pura losa
  ljRects(nx,nz,(i,j)=>{const x=X0+i*C+1,z=Z0+j*C+1;return !T[j*nx+i]&&LJ_TIERRA.some(q=>ljEn(q,x,z))&&Math.min(d[j*W+i],d[j*W+i+1],d[(j+1)*W+i],d[(j+1)*W+i+1])>3?8:0;},(a,b,c,e)=>{const x0=X0+a*C,x1=X0+b*C,z0=Z0+c*C,z1=Z0+e*C,y=Y+0.011;quad(K(8),[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],0,1,0);});
  // senderos de plazas y parques
  for(const [w,P] of MAIPU_LEJOS.sendas)for(let i=0;i+3<P.length;i+=2){const ax=P[i]/10,az=P[i+1]/10,bx=P[i+2]/10,bz=P[i+3]/10,L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/6));
    for(let k=0;k<n;k++){const x=lerp(ax,bx,(k+0.5)/n),z=lerp(az,bz,(k+0.5)/n);if(!ljNuevo(x,z)||ljD(x,z)<0.6)continue;const u=(bx-ax)/L,v=(bz-az)/L,h=L/n/2,o=w/20,c=(a,b)=>[x+u*a-v*b,Y+0.055,z+v*a+u*b];quad("r|"+hx(0x8c8272),c(-h,o),c(h,o),c(h,-o),c(-h,-o),0,1,0);}}}
/* ---- árboles: en los parques y salteados en las veredas ---- */
function ljArboles(){const R=aRand(4403),pone=(x,z,h)=>{if(!ljEn([-952,890,-431,391],x,z)||!ljNuevo(x,z)||ljD(x,z)<1.1||ljOcupa(x,z,2.2)||ljSin(x,z)||LJ.AR.some(a=>Math.abs(a[0]-x)<4.5&&Math.abs(a[1]-z)<4.5))return;LJ.AR.push([x,z]);pzArbol(x,z,h,R()<0.2?2:R()<0.5?1:0,LJ.Y+0.002,5000+LJ.AR.length);};LJ.AR=[];PZ_LEVE=true;
  for(const [k,P] of MAIPU_LEJOS.areas){if(k!==2)continue;const V=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<P.length;i+=2){const x=P[i]/10,z=P[i+1]/10;V.push([x,z]);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}
    for(let i=0,n=Math.min(130,(x1-x0)*(z1-z0)/210);i<n;i++){const x=lerp(x0,x1,R()),z=lerp(z0,z1,R()),h=7+R()*5;if(ljPol(x,z,V)&&!LJ.CAN.some(c=>ljPol(x,z,c)))pone(x,z,h);}}
  for(const [w,cl,P] of MAIPU_LEJOS.calles){if(cl===0)continue;let t=R()*40;for(let i=0;i+3<P.length;i+=2){const ax=P[i]/10,az=P[i+1]/10,bx=P[i+2]/10,bz=P[i+3]/10,L=Math.hypot(bx-ax,bz-az);if(L<0.5)continue;const u=(bx-ax)/L,v=(bz-az)/L;for(;t<L;t+=18+R()*26){const l=R()<0.5?1:-1,o=w/20+1.7;pone(ax+u*t-v*l*o,az+v*t+u*l*o,5.5+R()*3.5);}t-=L;}}PZ_LEVE=false;}
/* ---- la calle: demarcación, cruces, postes, semáforos y paraderos ---- */
function ljCalle(){const R=aRand(4401),V=aRand(4402), // R: lo que choca (igual en el servidor); V: lo que solo se ve
    MARCA="r|"+hx(0x9a978c),Y=LJ.Y,FE="d|"+hx(0x4a4f52),tira=(x,z,u,v,l,w,y)=>quad(MARCA,[x-u*l-v*-w,y,z-v*l+u*w],[x+u*l+v*-w,y,z+v*l+u*w],[x+u*l+v*w,y,z+v*l-u*w],[x-u*l+v*w,y,z-v*l-u*w],0,1,0);
  const libre=(x,z,r)=>ljNuevo(x,z)&&!ljOcupa(x,z,r),poste=[];
  for(const [w,cl,P] of MAIPU_LEJOS.calles){let t=R()*20;for(let i=0;i+3<P.length;i+=2){const ax=P[i]/10,az=P[i+1]/10,bx=P[i+2]/10,bz=P[i+3]/10,L=Math.hypot(bx-ax,bz-az);if(L<0.5)continue;const u=(bx-ax)/L,v=(bz-az)/L;
      if(cl&&!SIN_DIBUJO)for(let s=4;s<L-4;s+=9){const x=ax+u*s,z=az+v*s;if(ljNuevo(x,z)&&V()>0.22)tira(x,z,u,v,1.6,0.06,0.02);}
      for(;t<L;t+=cl===0?46:34){const l=poste.length%2?1:-1,o=w/20+0.9,x=ax+u*t-v*l*o,z=az+v*t+u*l*o;if(ljEn([-955,893,-434,394],x,z)&&ljD(x,z)>0.3&&libre(x,z,0.5))poste.push([x,z,v*l,-u*l]);else poste.push(0);}t-=L;}}
  for(const p of poste){if(!p||R()<0.12)continue;const [x,z,a,b]=p,h=7;pzChoca(x,Y,z,0.3,h,0.3);if(SIN_DIBUJO)continue;const c=V()<0.1?1.6:0;ljBarra([x,Y,z],[x+c,Y+h,z+c*0.6],0.11,"r|"+hx(0x77746c));ljBarra([x+c,Y+h-0.3,z+c*0.6],[x+c+a*1.6,Y+h+0.1,z+c*0.6+b*1.6],0.035,FE);ljCaja(x+c+a*1.8,Y+h,z+c*0.6+b*1.8,0.22,0.12,0.5,Math.atan2(a,b),FE);}
  const cerca=(x,z)=>{let m=1e9,q=null;for(const [w,,P] of MAIPU_LEJOS.calles)for(let i=0;i+3<P.length;i+=2){const d=segDist(x,z,P[i]/10,P[i+1]/10,P[i+2]/10,P[i+3]/10);if(d<m){m=d;const L=Math.hypot(P[i+2]-P[i],P[i+3]-P[i+1])||1;q=[(P[i+2]-P[i])/L,(P[i+3]-P[i+1])/L,w/20];}}return q;};
  const L=(A,f)=>{for(let i=0;i<A.length;i+=2)f(A[i]/10,A[i+1]/10);};
  if(!SIN_DIBUJO)L(MAIPU_LEJOS.cruces,(x,z)=>{const [u,v,r]=cerca(x,z);for(let s=-r+0.5;s<r;s+=1)if(V()>0.12)tira(x-v*s,z+u*s,u,v,1.6,0.25,0.022);});
  L(MAIPU_LEJOS.semaforos,(x,z)=>{const [u,v,r]=cerca(x,z),l=R()<0.5?1:-1,X=x-v*l*(r+0.8),Z=z+u*l*(r+0.8);if(ljD(X,Z)<0.2||!libre(X,Z,0.4))return;pzChoca(X,Y,Z,0.25,3.4,0.25);if(SIN_DIBUJO)return;ljBarra([X,Y,Z],[X,Y+3.3,Z],0.06,"r|"+hx(0x3b4a3f));ljCaja(X,Y+2.5,Z,0.28,0.9,0.24,Math.atan2(u,v),"r|"+hx(0x1d1f20));});
  L(MAIPU_LEJOS.paraderos,(x,z)=>{const [u,v,r]=cerca(x,z);let n=0;for(const l of [1,-1]){const X=x-v*l*0.4,Z=z+u*l*0.4;if(ljD(X,Z)>1.2&&libre(X,Z,2.2)&&!n++){const g=Math.atan2(-v,u),T=(a,b)=>[X+u*a-v*b,Z+v*a+u*b];for(const a of [-1.9,1.9]){const p=T(a,0.5);pzChoca(p[0],Y,p[1],0.15,2.5,0.15);if(!SIN_DIBUJO)ljBarra([p[0],Y,p[1]],[p[0],Y+2.5,p[1]],0.05,FE);}
        const c=T(0,0.1),b=T(0,0.35);if(!SIN_DIBUJO){ljCaja(c[0],Y+2.5,c[1],4.2,0.08,1.5,g,"r|"+hx(0x6d2a26));ljCaja(b[0],Y+0.42,b[1],2.6,0.07,0.36,g,"r|"+hx(0x8b877d));}pzChoca(b[0],Y,b[1],Math.abs(u)*2.6+0.36,0.49,Math.abs(v)*2.6+0.36);}}});}
