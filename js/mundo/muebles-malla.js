/* Cyber-Vet · mundo/muebles-malla.js — continuación de muebles.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- malla suave en el sistema del mueble ---- */
let FB=null;
function fbase(){
  const a=pmap(0,0),bx=pmap(1,0),bz=pmap(0,1),o=WP(a[0],PY,a[1]),X=WP(bx[0],PY,bx[1]),Z=WP(bz[0],
  PY,bz[1]);
  FB={o,ex:[X[0]-o[0],X[2]-o[2]],ez:[Z[0]-o[0],Z[2]-o[2]]};
}
function xfm(o){o=o||{};
const t=o.t||[0,0,0],sc=o.s||[1,1,1],ry=o.ry||0,rx=o.rx||0,rz=o.rz||0,cy=Math.cos(ry),sy=Math.sin(ry),
cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
  const rot=(x,y,z)=>{const x1=x*cz-y*sz,y1=x*sz+y*cz,y2=y1*cx-z*sx,z2=y1*sx+z*cx;return [x1*cy+z2*sy,y2,-x1*sy+z2*cy];};
  return {
    P:v=>{
      const r=rot(v[0]*sc[0],v[1]*sc[1],v[2]*sc[2]);
      return [r[0]+t[0],r[1]+t[1],r[2]+t[2]];
    },N:v=>rot(v[0]/sc[0],v[1]/sc[1],v[2]/sc[2])
  };
  }
function ftint(col,y,lamp){
  let f=1;
  if(!lamp){
    if(AGR)f*=1-0.3*Math.exp(-Math.max(0,y-AY0)*1.6);
    if(AIN){
      const t=Math.max(0,Math.min(1,(y-AIN[0])/(AIN[1]-AIN[0])));
      f*=AIN[2]+(AIN[3]-AIN[2])*t;
    }
  }
  const m=lamp?[1,1,1]:ACM;
  return [col[0]*f*m[0],col[1]*f*m[1],col[2]*f*m[2]];
}
// V,N en coordenadas locales de la pieza; UV opcional (si falta: proyección por eje dominante en el sistema del mueble)
function aemit(k,V,N,UV,idx,col,o,cols){fbase();const X=xfm(o),B=abat(k,false),i0=B.nv,ts=ATS[k]||1,lamp=k==="lamp",F=FB,W=[],WN=[];
  for(let j=0;j<V.length;j++){const p=X.P(V[j]),nn=X.N(N[j]),nl=Math.hypot(nn[0],nn[1],nn[2])||1,n=[nn[0]/nl,nn[1]/nl,nn[2]/nl];
    const w=[F.o[0]+F.ex[0]*p[0]+F.ez[0]*p[2],F.o[1]+p[1],F.o[2]+F.ex[1]*p[0]+F.ez[1]*p[2]],
    wn=[F.ex[0]*n[0]+F.ez[0]*n[2],n[1],F.ex[1]*n[0]+F.ez[1]*n[2]];
    W.push(w);
    WN.push(wn);
    B.p.p3(w[0],w[1],w[2]);B.n.p3(wn[0],wn[1],wn[2]);
    if(UV)B.uv.p2(UV[j][0],UV[j][1]);
    else{
      const ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);
      if(ay>=ax&&ay>=az)B.uv.p2(p[0]/ts,p[2]/ts);
      else if(ax>=az)B.uv.p2(p[2]/ts,p[1]/ts);
      else B.uv.p2(p[0]/ts,p[1]/ts);
    }
    const c=ftint(cols?cols[j]:col,w[1],lamp);B.c.p3(c[0],c[1],c[2]);B.ce.p1(ACELL);}
  // el material es de doble cara: el giro de cada triángulo debe coincidir con su normal o three la invierte
  for(let t=0;t<idx.length;t+=3){const a=idx[t],b=idx[t+1],c=idx[t+2],A=W[a],P=W[b],Q=W[c],
  ux=P[0]-A[0],uy=P[1]-A[1],uz=P[2]-A[2],vx=Q[0]-A[0],vy=Q[1]-A[1],vz=Q[2]-A[2];
    const gx=uy*vz-uz*vy,gy=uz*vx-ux*vz,gz=ux*vy-uy*vx,na=WN[a],nb=WN[b],nc=WN[c],d=gx*(na[0]+nb[0]+nc[0])+gy*(na[1]+nb[1]+nc[1])+gz*(na[2]+nb[2]+nc[2]);
    if(d<0)B.i.p3(i0+a,i0+c,i0+b);else B.i.p3(i0+a,i0+b,i0+c);}B.nv+=V.length;}
const gridIdx=(nu,nv)=>{
  const I=[];
  for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const a=j*nu+i;
  I.push(a,a+1,a+nu+1,a,a+nu+1,a+nu);
  }return I;
};
// caja redondeada (radio r, n segmentos por cuarto de vuelta) con tapas
function RB(k,x0,y0,z0,x1,y1,z1,r,col,o){o=o||{};
const hx=Math.abs(x1-x0)/2,hy=Math.abs(y1-y0)/2,hz=Math.abs(z1-z0)/2,n=o.n||(r<0.015?1:2);
r=Math.max(0.001,Math.min(r,hx,hy,hz));
const ax=hx-r,ay=hy-r,az=hz-r,V=[],N=[];
  const nu=4*(n+1)+1,nv=2*(n+1);
  for(let j=0;j<nv;j++){const h=j<=n?0:1,b=-Math.PI/2+(h+(j-h*(n+1))/n)*Math.PI/2,sy=h?1:-1;
    for(let c=0;c<nu;c++){const cc=c%(4*(n+1)),q=(cc/(n+1))|0,i=cc%(n+1),a=(q+i/n)*Math.PI/2,sx=(q===0||q===3)?1:-1,sz=q<2?1:-1;
      const nx=Math.cos(b)*Math.cos(a),ny=Math.sin(b),nz=Math.cos(b)*Math.sin(a);
      V.push([sx*ax+r*nx,sy*ay+r*ny,sz*az+r*nz]);
      N.push([nx,ny,nz]);
      }}
  const I=gridIdx(nu,nv),base=V.length;
  // tapas planas (arriba y abajo)
  for(const sy of (o.nb?[1]:[-1,1])){
    const k0=V.length;
    for(const [sx,sz] of [[1,1],[-1,1],[-1,-1],[1,-1]]){V.push([sx*ax,sy*hy,sz*az]);
    N.push([0,sy,0]);
    }I.push(k0,k0+1,k0+2,k0,k0+2,k0+3);
  }
  const cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;aemit(k,V,N,o.uv||null,I,col,{t:[cx,cy,cz],ry:o.ry,rx:o.rx,rz:o.rz,s:o.s});}
// torneado: perfil [[r,y],...] (repetir un punto = arista viva); sc escala x/z (óvalos)
function LT(k,x,y,z,prof,col,o){o=o||{};
const seg=o.seg||14,V=[],N=[],UV=[],np=prof.length,ts=ATS[k]||1;
let acc=0;
const len=[0];
for(let i=1;i<np;i++){
  acc+=Math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1]);
  len.push(acc);
}
  const tg=i=>{
    const p=prof[i],a=prof[Math.max(0,i-1)],b=prof[Math.min(np-1,i+1)];
    let d0=[p[0]-a[0],p[1]-a[1]],d1=[b[0]-p[0],b[1]-p[1]];
    if(i>0&&Math.hypot(d0[0],d0[1])<1e-6)return d1;
    if(i<np-1&&Math.hypot(d1[0],d1[1])<1e-6)return d0;
    return [b[0]-a[0],b[1]-a[1]];
  };
  const maxr=Math.max(...prof.map(p=>p[0]))||0.1;
  for(let i=0;i<np;i++){const t=tg(i),tl=Math.hypot(t[0],t[1])||1,nr=t[1]/tl,ny=-t[0]/tl;
    for(let s=0;s<=seg;s++){
      const a=s/seg*Math.PI*2+(o.a0||0),c=Math.cos(a),sn=Math.sin(a);
      V.push([prof[i][0]*c,prof[i][1],prof[i][0]*sn]);
      N.push([nr*c,ny,nr*sn]);
      UV.push([s/seg*maxr*6.283/ts,len[i]/ts]);
    }
    }
  aemit(k,V,N,o.flatUV?null:UV,gridIdx(seg+1,np),col,{t:[x,y,z],s:o.s||[1,1,1],ry:o.ry,rx:o.rx,rz:o.rz});}
// tubo por una polilínea (patas curvas, grifería, barandas)
function TB(k,pts,rad,col,o){o=o||{};const seg=o.seg||8,V=[],N=[],np=pts.length;let pn=null;
  for(let i=0;i<np;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(np-1,i+1)];
  let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];
  const dl=Math.hypot(...d)||1;
  d=d.map(v=>v/dl);
    if(!pn){pn=Math.abs(d[1])<0.9?[0,1,0]:[1,0,0];
    }let dp=pn[0]*d[0]+pn[1]*d[1]+pn[2]*d[2];
    let u=[pn[0]-d[0]*dp,pn[1]-d[1]*dp,pn[2]-d[2]*dp];
    const ul=Math.hypot(...u)||1;
    u=u.map(v=>v/ul);
    pn=u;
    const w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],rr=Array.isArray(rad)?rad[i]:rad;
    for(let s=0;s<=seg;s++){
      const an=s/seg*Math.PI*2,c=Math.cos(an),sn=Math.sin(an),nn=[u[0]*c+w[0]*sn,u[1]*c+w[1]*sn,
      u[2]*c+w[2]*sn];
      V.push([pts[i][0]+nn[0]*rr,pts[i][1]+nn[1]*rr,pts[i][2]+nn[2]*rr]);
      N.push(nn);
    }
    }
  aemit(k,V,N,null,gridIdx(seg+1,np),col,o);}
// lámina deformable f(u,v)->[x,y,z] (cortinas, toallas, toldos); normales por diferencias
function SH(k,nu,nv,f,col,o){o=o||{};
const V=[],N=[],UV=[],e=1e-3;
for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=i/(nu-1),v=j/(nv-1),p=f(u,v),pu=f(Math.min(1,
u+e),v),pv=f(u,Math.min(1,v+e)),qu=f(Math.max(0,u-e),v),qv=f(u,Math.max(0,v-e));
    const du=[pu[0]-qu[0],pu[1]-qu[1],pu[2]-qu[2]],dv=[pv[0]-qv[0],pv[1]-qv[1],pv[2]-qv[2]];
    let n=[du[1]*dv[2]-du[2]*dv[1],du[2]*dv[0]-du[0]*dv[2],du[0]*dv[1]-du[1]*dv[0]];
    if(o.flip)n=n.map(x=>-x);
    V.push(p);
    N.push(n);
    UV.push(o.uv?o.uv(u,v):[p[0]/(ATS[k]||1),p[1]/(ATS[k]||1)]);
    }
  aemit(k,V,N,UV,gridIdx(nu,nv),col,o.xf,o.cols?o.cols(V):null);}
// caja con cara frontal (+z) texturizada por UV explícito
function TBX(k,kf,x0,y0,z0,x1,y1,z1,col,uv,colF,o){const V=[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],
[x0,y1,z1]],UV=[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]];
  aemit(kf,V,[[0,0,1],[0,0,1],[0,0,1],[0,0,1]],UV,[0,1,2,0,2,3],colF||col,o);
  const F=[[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]],[[x0,y0,z0],[x0,y0,z1],[x0,
  y1,z1],[x0,y1,z0],[-1,0,0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]],[[x1,y0,
  z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]]];
  for(const f of F)aemit(k,f.slice(0,4),[f[4],f[4],f[4],f[4]],null,[0,1,2,0,2,3],col,o);}
// atajos
const CY=(k,x,y,z,r,h,col,seg)=>LT(k,x,y,z,[[0,0],[r,0],[r,0],[r,h],[r,h],[0,h]],col,{seg:seg||12});
const SPH=(k,x,y,z,r,col,n)=>RB(k,x-r,y-r,z-r,x+r,y+r,z+r,r,col,{n:n||2});
const LEG=(k,x,z,h,r0,r1,col)=>LT(k,x,0,z,[[0,0],[r1,0],[r1,0],[r0,h],[r0,h],[0,h]],col,{seg:8});
