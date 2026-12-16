/* Metrorunners · js/juego/pesadillas-ruta.js — por dónde caminan las Pesadillas: si la línea recta está libre van derecho; si no, buscan camino alrededor
   de muros, rejas y esquinas (A* en celdas de 0,4 m, solo lo que haga falta mirar). Si no hay por dónde, acechan cerca en vez de empujar la pared.
   Cada paso se calculan pocas rutas (RUT.porPaso) para no cargar al servidor. Corre igual solo y en el servidor. Script clásico: va después de pesadillas.js. */
"use strict";
const RUT={c:0.4,R:70,max:9000,porPaso:2,ms:4,fichas:2,gasto:0,viejo:0,cel:new Map()}; // R: celdas a cada lado · max: celdas que revisa una ruta · viejo: cada 8 s olvida las celdas (las puertas cambian)
RUT.N=RUT.R*2+1;RUT.g=new Float32Array(RUT.N*RUT.N);RUT.f=new Int32Array(RUT.N*RUT.N);RUT.s=new Uint32Array(RUT.N*RUT.N);RUT.k=0;
const RUT_V=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
function pesRutaPaso(dt){RUT.fichas=RUT.porPaso;RUT.gasto=0;if((RUT.viejo+=dt)>8){RUT.viejo=0;RUT.cel.clear();}}
// 0 libre · 1 puerta cerrada (la echa abajo si está cazando) · 2 tapado
function pesCelda(e,M,ix,iz){
  const k=(ix+8192)*16384+iz+8192;let v=M.get(k);if(v!==undefined)return v;
  const x=(ix+0.5)*RUT.c,z=(iz+0.5)*RUT.c,r=e.r+0.03,y=groundYAt(x,z,e.y);v=0;
  if(x<WX0+4||x>WX1-4||z<WZ0+4||z>WZ1-4)v=2;
  else if(e.y>9&&y<9)v=2; // no salirse del piso de la torre
  else for(const b of qBoxes(x-r,x+r,z-r,z+r)){if(b.tag==="f"||!(x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&y+e.h>b.y0+0.25&&y+0.3<b.y1))continue;if(b.pu)v=1;else{v=2;break;}}
  M.set(k,v);return v;
}
// ¿cabe caminando derecho de (x0,z0) a (x1,z1)? Exacto: el tramo contra cada caja agrandada por su radio
function pesRecta(e,x0,z0,x1,z1){
  const dx=x1-x0,dz=z1-z0,r=e.r-0.01;
  for(const b of qBoxes(Math.min(x0,x1)-r,Math.max(x0,x1)+r,Math.min(z0,z1)-r,Math.max(z0,z1)+r)){
    if(b.tag==="f"||e.y+e.h<=b.y0+0.25||e.y+0.3>=b.y1||b.pu&&e.prov>0)continue;
    let a=0,c=1;
    if(Math.abs(dx)<1e-6){if(x0<=b.x0-r||x0>=b.x1+r)continue;}else{let p=(b.x0-r-x0)/dx,q=(b.x1+r-x0)/dx;if(p>q)[p,q]=[q,p];a=Math.max(a,p);c=Math.min(c,q);}
    if(Math.abs(dz)<1e-6){if(z0<=b.z0-r||z0>=b.z1+r)continue;}else{let p=(b.z0-r-z0)/dz,q=(b.z1+r-z0)/dz;if(p>q)[p,q]=[q,p];a=Math.max(a,p);c=Math.min(c,q);}
    if(a<c)return false;
  }
  return true;
}
// ¿llega derecho hasta alcanzar lo que está en (x,z)? La presa puede estar pegada a un muro donde el cuerpo no cabe: basta quedar al lado y sin pared de por medio
function pesDerecho(e,x,z){
  const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz)||1,l=Math.min(d,30),k=Math.max(0,d>30?l:d-e.r-0.55)/d;
  return pesRecta(e,e.x,e.z,e.x+dx*k,e.z+dz*k)&&(d>30||!tapado(e.x+dx*k,e.y+0.9,e.z+dz*k,x,e.y+0.9,z));
}
// camino a (x,z): quiebres [[x,z]...] y si llega. El borde de la ventana cuenta como salida cuando la meta queda más lejos
function pesTraza(e,x,z){
  const {c,R,N,g:G,f:F,s:S}=RUT,tipo=e.jx+e.r+(e.y>9?"@"+Math.round(e.y):"");let M=RUT.cel.get(tipo);if(!M)RUT.cel.set(tipo,M=new Map());
  const ox=Math.floor(e.x/c)-R,oz=Math.floor(e.z/c)-R,gi=Math.floor(x/c)-ox,gj=Math.floor(z/c)-oz,fuera=gi<0||gj<0||gi>=N||gj>=N,pu=e.prov>0;
  const cel=(i,j)=>{const v=pesCelda(e,M,ox+i,oz+j);return v===1&&!pu?2:v;},px=i=>(ox+i+0.5)*c,pz=j=>(oz+j+0.5)*c;
  const metaTapada=!fuera&&cel(gi,gj)===2,heur=(i,j)=>{const a=Math.abs(i-gi),b=Math.abs(j-gj);return Math.max(a,b)+0.414*Math.min(a,b);};
  const llega=(i,j)=>fuera?!i||!j||i===N-1||j===N-1:metaTapada?Math.abs(i-gi)<=4&&Math.abs(j-gj)<=4&&!tapado(px(i),e.y+0.9,pz(j),x,e.y+0.9,z):i===gi&&j===gj;
  let si=R,sj=R;
  if(cel(R,R)===2){let m=9;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const d=Math.hypot(i,j);if(d<m&&cel(R+i,R+j)!==2&&pesRecta(e,e.x,e.z,px(R+i),pz(R+j))){m=d;si=R+i;sj=R+j;}}if(m===9)return null;}
  const st=++RUT.k*2,H=[],pone=(f,k)=>{H.push([f,k]);let i=H.length-1;while(i){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p;}},
    saca=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){const a=2*i+1;let m=i;if(a<H.length&&H[a][0]<H[m][0])m=a;if(a+1<H.length&&H[a+1][0]<H[m][0])m=a+1;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m;}}return t[1];};
  const a0=sj*N+si;G[a0]=0;F[a0]=-1;S[a0]=st;pone(heur(si,sj),a0);let fin=-1,mej=a0,mh=heur(si,sj),n=0;
  while(H.length&&n++<RUT.max){
    const k=saca();if(S[k]===st+1)continue;S[k]=st+1;const i=k%N,j=k/N|0,h=heur(i,j);
    if(llega(i,j)){fin=k;break;}if(h<mh){mh=h;mej=k;}
    for(const [di,dj,w] of RUT_V){
      const p=i+di,q=j+dj;if(p<0||q<0||p>=N||q>=N)continue;const o=q*N+p;if(S[o]===st+1)continue;const v=cel(p,q);
      if(v===2||di&&dj&&(cel(p,j)===2||cel(i,q)===2))continue;
      const g=G[k]+w+v*6;if(S[o]===st&&G[o]<=g)continue;G[o]=g;S[o]=st;F[o]=k;pone(g+heur(p,q),o);
    }
  }
  const P=[];for(let k=fin<0?mej:fin;k>=0;k=F[k])P.push([px(k%N),pz(k/N|0)]);P.reverse();
  const L=[];let ax=e.x,az=e.z,i=0; // solo los quiebres
  while(i<P.length){let k=i;while(k+1<P.length&&pesRecta(e,ax,az,P[k+1][0],P[k+1][1]))k++;L.push(P[k]);[ax,az]=P[k];i=k+1;}
  return{L,llega:fin>=0};
}
const _rum=[0,0];
// a qué punto caminar ahora para terminar en (x,z). Deja en a.R.tope si no hay por dónde llegar
function pesRumbo(e,x,z,dt){
  const a=e.pes,R=a.R||(a.R={t:0,L:null,x,z,vence:0,tope:false,ace:0});_rum[0]=x;_rum[1]=z;R.t-=dt;R.vence-=dt;
  if(R.t<=0){
    R.t=0.18+(e.id%5)*0.02;
    if(pesDerecho(e,x,z)){R.L=null;R.tope=false;}
    else{
      const movio=Math.hypot(R.x-x,R.z-z);
      if((!R.L||R.vence<=0||!R.tope&&movio>1.2+Math.hypot(x-e.x,z-e.z)*0.1)&&RUT.fichas>0&&RUT.gasto<RUT.ms){
        RUT.fichas--;const t0=performance.now(),q=pesTraza(e,x,z);RUT.gasto+=performance.now()-t0;
        R.x=x;R.z=z;if(q){R.L=q.L;R.tope=!q.llega;R.vence=q.llega?2.5:4;}else{R.L=null;pesLibra(e);}
      }else if(R.L&&R.L.length>1&&pesRecta(e,e.x,e.z,R.L[1][0],R.L[1][1]))R.L.shift();
    }
  }
  if(!R.L)return _rum;
  while(R.L.length&&Math.hypot(R.L[0][0]-e.x,R.L[0][1]-e.z)<0.3){R.L.shift();if(!R.L.length&&!R.tope){R.L=null;R.t=0;return _rum;}}
  if(!R.L.length){ // hasta aquí se puede: ronda buscando la pasada, no se queda contra el muro
    if((R.ace-=dt)<=0){R.ace=simRR(0.6,1.8);for(let i=0;i<6;i++){const g=simRnd()*6.283,r=simRR(2,5),q=[e.x+Math.cos(g)*r,e.z+Math.sin(g)*r];if(pesRecta(e,e.x,e.z,q[0],q[1])){R.L.push(q);break;}}}
    if(!R.L.length){_rum[0]=e.x;_rum[1]=e.z;return _rum;}
  }
  _rum[0]=R.L[0][0];_rum[1]=R.L[0][1];return _rum;
}
