/* Metrorunners · js/mundo/maipu-oriente-base.js — herramientas para la hilera de Alberto Llona (lado oriente de la Plaza Mayor real).
   Esa hilera está girada 3,4° respecto de los ejes: cada edificio se dibuja en su propio marco girado (a = al oriente, b = al sur,
   desde su esquina norponiente) y sus choques se parten en cajas chicas alineadas a los ejes.
   Aquí van el marco, los muros con vanos, las escaleras y los escombros. Script clásico: el orden de carga de index.html importa. */
"use strict";
const OR_ANG=0.0594,OR_C=Math.cos(OR_ANG),OR_S=Math.sin(OR_ANG);
const OR_HECHOS=new Set([57]); // siluetas que ya van hechas a mano (maipu-real.js se las salta)
function orFr(x,z){FE=[OR_C,OR_S];FF=[-OR_S,OR_C];FO=[x,z];FY=0;AY0=0;AU0=Math.floor(x/16)*16;AV0=Math.floor(z/16)*16;PF={ou:0,ov:0,k:0};PY=0;}
// caja en un marco girado: mismas caras y mismos bits de "skip" que abx
function albGir(k,u0,y0,v0,u1,y1,v1,col,skip){let t;
  if(u0>u1){t=u0;u0=u1;u1=t;}if(v0>v1){t=v0;v0=v1;v1=t;}if(y0>y1){t=y0;y0=y1;y1=t;}
  if(!(skip&1))lq(k,[u1,y0,v1],[u1,y0,v0],[u1,y1,v0],[u1,y1,v1],col);
  if(!(skip&2))lq(k,[u0,y0,v0],[u0,y0,v1],[u0,y1,v1],[u0,y1,v0],col);
  if(!(skip&4))lq(k,[u0,y1,v1],[u1,y1,v1],[u1,y1,v0],[u0,y1,v0],col);
  if(!(skip&8))lq(k,[u0,y0,v0],[u1,y0,v0],[u1,y0,v1],[u0,y0,v1],col);
  if(!(skip&16))lq(k,[u0,y0,v1],[u1,y0,v1],[u1,y1,v1],[u0,y1,v1],col);
  if(!(skip&32))lq(k,[u1,y0,v0],[u0,y0,v0],[u0,y1,v0],[u1,y1,v0],col);}
// choque en un marco girado: los muros, en tramos de 2 m; las losas, en paños de 3 m que se traslapan para no dejar rendijas
function acolGir(u0,y0,v0,u1,y1,v1){let t;if(u0>u1){t=u0;u0=u1;u1=t;}if(v0>v1){t=v0;v0=v1;v1=t;}
  const du=u1-u0,dv=v1-v0,g=Math.abs(FE[0])>Math.abs(FE[1]),q=Math.min(Math.abs(FE[0]),Math.abs(FE[1])),losa=Math.min(du,dv)>0.7;
  const paso=q>0.3?0.5:losa?3:2,nu=Math.max(1,Math.ceil(du/paso)),nv=Math.max(1,Math.ceil(dv/paso)),e=losa&&nu*nv>1?q*1.5:0,hu=du/nu/2+e,hv=dv/nv/2+e,hx=g?hu:hv,hz=g?hv:hu;let b=null;
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const p=WP(u0+du*(i+0.5)/nu,0,v0+dv*(j+0.5)/nv);b=acolW(p[0]-hx,FY+y0,p[2]-hz,p[0]+hx,FY+y1,p[2]+hz);}
  return b;}
/* ---- piezas: (a0,b0)-(a1,b1) en planta, y0..y1 en altura ---- */
function orB(k,a0,b0,a1,b1,y0,y1,col,skip){if(a1-a0<1e-3||b1-b0<1e-3||y1-y0<1e-3)return;alb(k,a0,y0,b0,a1,y1,b1,col,skip);}
function orCol(a0,b0,a1,b1,y0,y1){if(a1-a0>1e-3&&b1-b0>1e-3)acol(a0,y0,b0,a1,y1,b1);}
function orBC(k,a0,b0,a1,b1,y0,y1,col,skip){orB(k,a0,b0,a1,b1,y0,y1,col,skip);orCol(a0,b0,a1,b1,y0,y1);}
// cara vertical que mira a "s" ("n","s","e","w"), en el plano c, de t0 a t1
function orCara(k,s,c,t0,t1,y0,y1,col,X){
  const q=s==="s"?[[t0,c],[t1,c]]:s==="n"?[[t1,c],[t0,c]]:s==="e"?[[c,t1],[c,t0]]:[[c,t0],[c,t1]];
  lq(k,[q[0][0],y0,q[0][1]],[q[1][0],y0,q[1][1]],[q[1][0],y1,q[1][1]],[q[0][0],y1,q[0][1]],col,X);}
function orPlano(k,a0,b0,a1,b1,y,arriba,col){if(arriba)lq(k,[a0,y,b1],[a1,y,b1],[a1,y,b0],[a0,y,b0],col);else lq(k,[a0,y,b0],[a1,y,b0],[a1,y,b1],[a0,y,b1],col);}
// vidrio de lejos con interior simulado: se oculta al cargar el detalle
function orFalso(s,c,t0,t1,y0,y1,dep,sd){const w=t1-t0,h=y1-y0+0.5,V=(t,y)=>[t-t0,y-y0+0.2,w,h,dep,sd,0,(t-t0)/w,(y-y0)/(y1-y0)];orCara("gfake",s,c,t0,t1,y0,y1,AWHT,[V(t0,y0),V(t1,y0),V(t1,y1),V(t0,y1)]);}
// muro con vanos [[t0,t1,y0,y1],…]: s = lado de afuera, c = plano de afuera, g = espesor hacia adentro
function orMuro(k,s,c,t0,t1,y0,y1,vanos,col,g){g=g||0.2;const m=s==="s"||s==="e"?c-g:c,M=m+g;
  for(const r of rectMinus(t0,t1,y0,y1,(vanos||[]).map(v=>({a0:v[0],a1:v[1],y0:v[2],y1:v[3]})))){
    if(s==="n"||s==="s")orBC(k,r[0],m,r[1],M,r[2],r[3],col);else orBC(k,m,r[0],M,r[1],r[2],r[3],col);}}
// losa con huecos [[a0,b0,a1,b1],…]
function orLosa(k,a0,b0,a1,b1,y0,y1,huecos,col){for(const r of rectMinus(a0,a1,b0,b1,(huecos||[]).map(h=>({a0:h[0],a1:h[2],y0:h[1],y1:h[3]}))))orBC(k,r[0],r[2],r[1],r[3],y0,y1,col);}
/* ---- un mueble o un trozo en su propio marco: fn dibuja en (x, y, z) desde (a,b), girado "ang"; y es el piso ---- */
function orEn(a,b,ang,y,fn){const o=[FO,FE,FF,PF,PY],c=Math.cos(ang),s=Math.sin(ang),p=WP(a,0,b);
  FE=[o[1][0]*c+o[2][0]*s,o[1][1]*c+o[2][1]*s];FF=[o[2][0]*c-o[1][0]*s,o[2][1]*c-o[1][1]*s];FO=[p[0],p[2]];PF={ou:0,ov:0,k:0};PY=y;fn();[FO,FE,FF,PF,PY]=o;}
/* ---- tramo de escalera a lo largo de b: sube hacia el norte ("n") o el sur ("s") ---- */
function orTramo(a0,b0,a1,b1,dir,y0,y1,N,col,bar){const h=(y1-y0)/N,p=(b1-b0)/N;
  for(let i=0;i<N;i++){const y=y0+h*(i+1),b=dir==="s"?b0+p*i:b1-p*(i+1);orBC("conc",a0,b,a1,b+p,y-0.3,y,col);orB("goma",a0+0.02,dir==="s"?b:b+p-0.05,a1-0.02,dir==="s"?b+0.05:b+p,y,y+0.006,C3(0x3a3c3e),8);}
  const B=t=>dir==="s"?b0+(b1-b0)*t:b1-(b1-b0)*t,Y=t=>y0+h+(y1-y0-h)*t;
  for(const a of bar||[]){for(const q of [1,0.68,0.36])aseg("met",[a,Y(0)+q,B(0)],[a,Y(1)+q,B(1)],q===1?0.05:0.025,C3(0xd8d8d4));for(const t of [0.02,0.34,0.66,0.98])aseg("met",[a,Y(t)-0.05,B(t)],[a,Y(t)+1,B(t)],0.035,C3(0xd8d8d4));}}
// baranda metálica recta de (a0,b0) a (a1,b1)
function orBaranda(a0,b0,a1,b1,y,col){const L=Math.hypot(a1-a0,b1-b0),n=Math.max(1,Math.round(L/1.3)),c=col||C3(0xd8d8d4);
  for(const q of [1,0.68,0.36])aseg("met",[a0,y+q,b0],[a1,y+q,b1],q===1?0.05:0.025,c);for(let i=0;i<=n;i++){const t=i/n;aseg("met",[a0+(a1-a0)*t,y,b0+(b1-b0)*t],[a0+(a1-a0)*t,y+1,b0+(b1-b0)*t],0.035,c);}
  orCol(Math.min(a0,a1)-0.04,Math.min(b0,b1)-0.04,Math.max(a0,a1)+0.04,Math.max(b0,b1)+0.04,y,y+1.02);}
/* ---- derrumbe: trozos de losa girados y fierros; el choque es un montón escalonado ---- */
function orEscombro(a,b,ra,rb,y,h,n,R,cols){const pal=cols||[0x9a948a,0x86807a,0xaaa49a];
  for(let i=0;i<n;i++){const q=R()*6.283,r=Math.sqrt(R()),s=0.2+R()*0.5*(1.2-r),x=a+Math.cos(q)*r*ra*0.8,z=b+Math.sin(q)*r*rb*0.8,al=y+Math.max(0.04,h*(1-r)*(0.5+R()*0.5));
    orEn(x,z,R()*3.14,y,()=>{const w=s*(0.7+R()*0.6),d=s*(0.5+R()*0.5),e=R()*0.35,c=C3(pal[Math.floor(R()*pal.length)%pal.length]),t=0.1+R()*0.16,P=(u,v,k)=>[u*w,al+(u+1)*e*w+k*t,v*d];
      lq("conc",P(-1,1,1),P(1,1,1),P(1,-1,1),P(-1,-1,1),c);lq("conc",P(-1,1,0),P(1,1,0),P(1,1,1),P(-1,1,1),c);lq("conc",P(1,-1,0),P(-1,-1,0),P(-1,-1,1),P(1,-1,1),c);
      lq("conc",P(1,1,0),P(1,-1,0),P(1,-1,1),P(1,1,1),c);lq("conc",P(-1,-1,0),P(-1,1,0),P(-1,1,1),P(-1,-1,1),c);
      if(i%4===0)for(let j=0;j<3;j++)aseg("met",P(0.9,-0.6+j*0.6,0.5),[w*(1.2+R()*0.3),al+e*w*2+R()*0.4,(-0.6+j*0.6)*d+R()*0.2],0.022,C3(0x6a4632));});}
  for(const f of [1,0.62,0.32])orCol(a-ra*f,b-rb*f,a+ra*f,b+rb*f,y,y+h*(1.02-f)*0.9+0.08);}
// papeles y basura chica en el suelo
function orPapeles(a0,b0,a1,b1,y,n,R){for(let i=0;i<n;i++){const a=a0+R()*(a1-a0),b=b0+R()*(b1-b0),g=R()*3.14,yy=y+0.016+i%7*0.0015;orEn(a,b,g,0,()=>lq("lac",[0,yy,0.297],[0.21,yy,0.297],[0.21,yy,0],[0,yy,0],C3([0xe6e3da,0xd6d1c2,0xc9d4da,0xb8b09c][i%4])));}}
/* ---- registro de un edificio de la hilera: parte fija, versión de lejos y detalle ---- */
function orEdificio(o){const c=o.W/2,d=o.L/2;orFr(o.x,o.z);const p=WP(c,0,d),hx=c*OR_C+d*OR_S,hz=d*OR_C+c*OR_S;
  const b={cx:p[0],cz:p[2],W:o.W,D:o.L,face:"s",kind:o.kind,op:[],lv:[],seed:o.id,noDet:false,gen:function*(){ACH="";ACM=[1,1,1];AIN=null;AGR=0;orFr(o.x,o.z);for(const _ of o.dentro()){pyFr();yield;orFr(o.x,o.z);}pyFr();}};
  const u=duOf(p[0],p[2],hx,hz,true);u.blds.push(b);
  AS=ASTAT;ACH="@or"+o.id;ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;o.fuera();ACELL=u.id;o.lejos();ACELL=-1;AS=null;ACH="";
  mmAdd(p[0],p[2],o.W,o.L);
  const rec={x0:p[0]-c+0.6,x1:p[0]+c-0.6,z0:p[2]-d+0.5,z1:p[2]+d-0.5,y0:-1,y1:o.alto,kind:o.kind,dia:o.dia};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);
  for(const q of o.botin||[]){const w=WP(q.a,0,q.b);CONFIG.botin.cajas.push({id:q.id,rotulo:q.rotulo,x:+w[0].toFixed(2),y:q.y,z:+w[2].toFixed(2),tabla:q.tabla,da:{}});}
  pyFr();return u;}
function mrOriente(){smapaConstruir();}
