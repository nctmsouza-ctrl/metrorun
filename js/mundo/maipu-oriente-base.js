/* Metrorunners · js/mundo/maipu-oriente-base.js — herramientas para la hilera de Alberto Llona (lado oriente de la Plaza Mayor real).
   Esa hilera está girada 3,4° respecto de los ejes: cada edificio se dibuja en su propio marco girado (a = al oriente, b = al sur,
   desde su esquina norponiente) y sus choques se parten en cajas chicas alineadas a los ejes.
   Aquí van el marco, los muros con vanos, las escaleras y los escombros. Script clásico: el orden de carga de index.html importa. */
"use strict";
const OR_ANG=0.0594,OR_C=Math.cos(OR_ANG),OR_S=Math.sin(OR_ANG);
const OR_HECHOS=new Set([57,1,0,51,52,53,54,55,56]); // siluetas que ya van hechas a mano (maipu-real.js se las salta)
function orFr(x,z,ang){const c=ang==null?OR_C:Math.cos(ang),s=ang==null?OR_S:Math.sin(ang);FE=[c,s];FF=[-s,c];FO=[x,z];FY=0;AY0=0;AU0=Math.floor(x/16)*16;AV0=Math.floor(z/16)*16;PF={ou:0,ov:0,k:0};PY=0;}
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
function orB(k,a0,b0,a1,b1,y0,y1,col,skip){if(a1-a0<1e-3||b1-b0<1e-3||y1-y0<1e-3||k==="caj"&&utCaja(a0,b0,a1,b1,y0,y1,col))return;alb(k,a0,y0,b0,a1,y1,b1,col,skip);}
function orCol(a0,b0,a1,b1,y0,y1){if(a1-a0>1e-3&&b1-b0>1e-3)acol(a0,y0,b0,a1,y1,b1);}
function orBC(k,a0,b0,a1,b1,y0,y1,col,skip){orB(k,a0,b0,a1,b1,y0,y1,col,skip);gasPoste(k,a0,b0,a1,b1,y0,y1,col);orCol(a0,b0,a1,b1,y0,y1);}
// cara vertical que mira a "s" ("n","s","e","w"), en el plano c, de t0 a t1
function orCara(k,s,c,t0,t1,y0,y1,col,X){
  const q=s==="s"?[[t0,c],[t1,c]]:s==="n"?[[t1,c],[t0,c]]:s==="e"?[[c,t1],[c,t0]]:[[c,t0],[c,t1]];
  lq(k,[q[0][0],y0,q[0][1]],[q[1][0],y0,q[1][1]],[q[1][0],y1,q[1][1]],[q[0][0],y1,q[0][1]],col,X);}
function orPlano(k,a0,b0,a1,b1,y,arriba,col){if(arriba&&k==="conc"){const P=[WP(a0,y,b1),WP(a1,y,b1),WP(a1,y,b0),WP(a0,y,b0)];vrotCubre(P,col);if(radPano(P,P[3][1],col))return;} // vereda de hormigón: veredas-radier.js
  if(arriba)lq(k,[a0,y,b1],[a1,y,b1],[a1,y,b0],[a0,y,b0],col);else lq(k,[a0,y,b0],[a1,y,b0],[a1,y,b1],[a0,y,b1],col);}
// vidrio de lejos con interior simulado: se oculta al cargar el detalle
function orFalso(s,c,t0,t1,y0,y1,dep,sd){const w=t1-t0,h=y1-y0+0.5,V=(t,y)=>[t-t0,y-y0+0.2,w,h,dep,sd,0,(t-t0)/w,(y-y0)/(y1-y0)];orCara("gfake",s,c,t0,t1,y0,y1,AWHT,[V(t0,y0),V(t1,y0),V(t1,y1),V(t0,y1)]);}
// muro con vanos [[t0,t1,y0,y1],…]: s = lado de afuera, c = plano de afuera, g = espesor hacia adentro
function orMuro(k,s,c,t0,t1,y0,y1,vanos,col,g){g=g||0.2;const m=s==="s"||s==="e"?c-g:c,M=m+g;
  for(const r of rectMinus(t0,t1,y0,y1,(vanos||[]).map(v=>({a0:v[0],a1:v[1],y0:v[2],y1:v[3]})))){
    if(s==="n"||s==="s")orBC(k,r[0],m,r[1],M,r[2],r[3],col);else orBC(k,m,r[0],M,r[1],r[2],r[3],col);}}
/* ---- arcos de medio punto: v=[centro, ancho, y de abajo, y de arriba] ---- */
const orPt=(s,c,t,y)=>s==="n"||s==="s"?[t,y,c]:[c,y,t];
const orArcoY=(v,t)=>v[3]-v[1]/2+Math.sqrt(Math.max(0,v[1]*v[1]/4-(t-v[0])*(t-v[0])));
// lo que llena un arco (vidrio, cortina, tabla), de la parte p0 a la p1 de su ancho
function orRelleno(k,s,c,v,col,p0,p1,y0){const N=12,a=v[0]-v[1]/2,q0=p0||0,q1=p1==null?1:p1,yb=y0==null?v[2]:y0;
  for(let i=0;i<N;i++){const t=a+v[1]*(q0+(q1-q0)*i/N),u=a+v[1]*(q0+(q1-q0)*(i+1)/N),y=Math.max(yb,orArcoY(v,t)),z=Math.max(yb,orArcoY(v,u));if(y-yb>0.01||z-yb>0.01)lq(k,orPt(s,c,t,yb),orPt(s,c,u,yb),orPt(s,c,u,z),orPt(s,c,t,y),col);}}
// muro con vanos rectos y arcos
function orArcos(k,s,c,t0,t1,y0,y1,arcos,vanos,col,g){const d=s==="s"||s==="e"?c-g:c+g,N=12;
  orMuro(k,s,c,t0,t1,y0,y1,[...arcos.map(v=>[v[0]-v[1]/2,v[0]+v[1]/2,v[2],v[3]]),...(vanos||[])],col,g);
  for(const v of arcos)for(let i=0;i<N;i++){const A=Math.PI*(1-i/N),B=Math.PI*(1-(i+1)/N),r=v[1]/2,yc=v[3]-r,t=v[0]+r*Math.cos(A),u=v[0]+r*Math.cos(B),y=yc+r*Math.sin(A),z=yc+r*Math.sin(B);
    for(const p of [c,d])lq(k,orPt(s,p,t,y),orPt(s,p,u,z),orPt(s,p,u,v[3]),orPt(s,p,t,v[3]),col);lq(k,orPt(s,c,t,y),orPt(s,c,u,z),orPt(s,d,u,z),orPt(s,d,t,y),col);}}
// ventana de fierro en un arco: vidrios (faltan los de "rota") y palillos
function orVentana(s,c,v,n,vid,col,rota,R){const a=v[0]-v[1]/2,w=v[1]/n,yc=v[3]-v[1]/2,P=(t,y,u,z,g)=>aseg("met",orPt(s,c,t,y),orPt(s,c,u,z),g||0.035,col);
  for(let i=0;i<n;i++)for(const [y0,y1] of [[v[2],(v[2]+yc)/2],[(v[2]+yc)/2,yc]])if(R()>rota)orCara("glass",s,c,a+w*i,a+w*(i+1),y0,y1,vid);
  for(let i=0;i<n;i++)if(R()>rota)orRelleno("glass",s,c,v,vid,i/n,(i+1)/n,yc);
  for(let i=1;i<n;i++)P(a+w*i,v[2],a+w*i,orArcoY(v,a+w*i));for(const y of [v[2]+0.02,(v[2]+yc)/2,yc])P(a,y,a+v[1],y,y===yc?0.05:0.035);
  for(let i=0;i<10;i++){const A=Math.PI*i/10,B=Math.PI*(i+1)/10,r=v[1]/2-0.02;P(v[0]+r*Math.cos(A),yc+r*Math.sin(A),v[0]+r*Math.cos(B),yc+r*Math.sin(B),0.045);}
  for(const t of [a+0.02,a+v[1]-0.02])P(t,v[2],t,yc);
  if(s==="n"||s==="s")orCol(a,c-0.05,a+v[1],c+0.05,v[2],v[3]);else orCol(c-0.05,a,c+0.05,a+v[1],v[2],v[3]);}
/* ---- techo a dos aguas con la cumbrera a lo largo de a: T={L, ye (alero), yc (cumbre), vuelo} ---- */
const orAguaY=(T,b)=>T.yc-(T.yc-T.ye)*Math.abs(b-T.L/2)/(T.L/2);
function orTecho(T,a0,a1,huecos,cn,cs,ci){const m=T.L/2,b0=-T.vuelo,b1=T.L+T.vuelo,H=(huecos||[]).map(h=>({a0:h[0],a1:h[2],y0:h[1],y1:h[3]}));
  for(const [p,q,c] of [[b0,m,cn],[m,b1,cs]])for(const r of rectMinus(a0,a1,p,q,H)){const y=orAguaY(T,r[2]),z=orAguaY(T,r[3]);
    for(const [d,k] of [[0.06,c],[0,ci]])lq("zinc",[r[0],z+d,r[3]],[r[1],z+d,r[3]],[r[1],y+d,r[2]],[r[0],y+d,r[2]],k);
    for(const [u,v] of [[r[0],r[0]],[r[1],r[1]]])lq("met",[u,y,r[2]],[v,z,r[3]],[v,z+0.06,r[3]],[u,y+0.06,r[2]],ci);
    const n=Math.max(1,Math.ceil((r[3]-r[2])/1.8));for(let i=0;i<n;i++){const t=r[2]+(r[3]-r[2])*i/n,u=r[2]+(r[3]-r[2])*(i+1)/n,h=(orAguaY(T,t)+orAguaY(T,u))/2;orCol(r[0],t,r[1],u,h-0.3,h+0.06);}}
  const pc=H.length?2.4:a1-a0;for(let a=a0;a<a1-1e-6;a+=pc)if(!H.some(h=>h.y0<m&&h.y1>m&&a+pc>h.a0&&a<h.a1))for(const q of [-1,1]){const z=Math.min(a1,a+pc);lq("zinc",[a,T.yc+0.09,m],[z,T.yc+0.09,m],[z,T.yc-0.02,m+q*0.28],[a,T.yc-0.02,m+q*0.28],cn);}}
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
      gasCascote(P,c,aRand((w*9e5+d*7e5|0)*2+1));
      if(i%4===0)for(let j=0;j<3;j++)aseg("met",P(0.9,-0.6+j*0.6,0.5),[w*(1.2+R()*0.3),al+e*w*2+R()*0.4,(-0.6+j*0.6)*d+R()*0.2],0.022,C3(0x6a4632));});}
  gasCascajo(a,b,ra,rb,y,Math.round(n*2.5),pal,gasAzar(a,b,3));
  for(const f of [1,0.62,0.32])orCol(a-ra*f,b-rb*f,a+ra*f,b+rb*f,y,y+h*(1.02-f)*0.9+0.08);}
// papeles y basura chica en el suelo
function orPapeles(a0,b0,a1,b1,y,n,R){for(let i=0;i<n;i++){const a=a0+R()*(a1-a0),b=b0+R()*(b1-b0),g=R()*3.14,yy=y+0.016+i%7*0.0015;if(!SIN_DIBUJO)orEn(a,b,g,0,()=>orHoja(yy,i,a*7.3+b*3.1));}}
// una hoja mojada y vuelta a secar: tres franjas dobladas, una punta levantada, mugre despareja y a veces rota
function orHoja(y,i,q){
  const R=aRand(Math.abs(q*97|0)+i*13+7),r=(a,b)=>a+(b-a)*R(),w=0.21,l=0.297,c=C3([0xa39a86,0x8f856d,0x8d8d84,0x776a50][i%4]),g=[r(0,6),r(0,6),r(0,6)],am=r(0.0012,0.005),pu=R()*4|0,su=r(0.01,0.055),dob=R()<0.3?r(0.3,0.7):0,ses=r(-0.012,0.012);
  // hoja que se mojó y se secó: arrugada, con una punta levantada y a veces un doblez de lado a lado que hace de techo
  const f=(u,v)=>{const a=pu&1?1-u:u,b=pu&2?1-v:v,p=clamp((a+b-1.25)/0.75,0,1),m=Math.sin(u*5.1+v*3.3+g[0])*Math.sin(v*6.7-u*2.1+g[1]);return [(u-0.5)*w+ses*Math.sin(v*4+g[2])-(pu&1?-1:1)*p*p*0.02,y+0.004+am*(1+m)+su*p*p+(dob?0.028*Math.max(0,1-Math.abs(v-dob)*4):0),(v-0.5)*l];};
  const tono=(u,v)=>{const m=Math.sin(u*6+v*4+g[1])*Math.sin(v*9-u*3+g[2]),o=Math.min(u,1-u,v,1-v);return cmul(c,(0.82+0.2*m)*(o<0.1?0.72:1));};
  gasMalla("lac",4,5,w,l,f,tono);
  // lo impreso: titular, columnas de texto y una foto, en gris lavado
  const T=(u0,u1,v0,v1,k)=>{const P=(u,v)=>{const p=f(u,v);p[1]+=0.0055;return p;};lq("lac",P(u0,v1),P(u1,v1),P(u1,v0),P(u0,v0),cmul(c,k));};
  T(0.1,0.1+r(0.4,0.75),0.08,0.13,0.4);const n=i%2+1,an=0.8/n,fo=R()<0.5?R()*n|0:-1;
  for(let k=0;k<n;k++){const u=0.1+k*an;if(k===fo)T(u,u+an-0.05,0.2,0.42,0.5);for(let j=k===fo?6:0;j<13;j++)if(R()<0.93)T(u,u+(an-0.05)*(R()<0.2?r(0.4,0.8):1),0.2+j*0.055,0.218+j*0.055,0.62);}
}
/* ---- registro de un edificio de la hilera: parte fija, versión de lejos y detalle ---- */
const OR_PLANTAS=[]; // esquinas de todo edificio hecho con este kit: maipu-barrios.js no construye encima
function orEdificio(o){const c=o.W/2,d=o.L/2;orFr(o.x,o.z,o.ang);OR_PLANTAS.push([[0,0],[o.W,0],[o.W,o.L],[0,o.L]].map(([a,b])=>{const p=WP(a,0,b);return [p[0],p[2]];}));const p=WP(c,0,d),hx=c*OR_C+d*OR_S,hz=d*OR_C+c*OR_S;
  const b={cx:p[0],cz:p[2],W:o.W,D:o.L,face:"s",kind:o.kind,op:[],lv:[],seed:o.id,noDet:false,gen:function*(){ACH="";ACM=[1,1,1];AIN=null;AGR=0;orFr(o.x,o.z,o.ang);for(const _ of o.dentro()){pyFr();yield;orFr(o.x,o.z,o.ang);}pyFr();}};
  const u=duOf(p[0],p[2],hx,hz,true);u.blds.push(b);
  AS=ASTAT;ACH="@or"+Math.floor((o.x+1200)/150)+"."+Math.floor((o.z+800)/150);ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;o.fuera();ACELL=u.id;o.lejos();ACELL=-1;AS=null;ACH="";
  mmAdd(p[0],p[2],o.W,o.L);
  const rec={x0:p[0]-c+0.6,x1:p[0]+c-0.6,z0:p[2]-d+0.5,z1:p[2]+d-0.5,y0:-1,y1:o.alto,kind:o.kind,dia:o.dia};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);
  for(const q of o.botin||[]){const w=WP(q.a,0,q.b);CONFIG.botin.cajas.push({id:q.id,rotulo:q.rotulo,x:+w[0].toFixed(2),y:q.y,z:+w[2].toFixed(2),tabla:q.tabla,da:{}});}
  pyFr();return u;}
function mrOriente(){smapaConstruir();tesoreriaConstruir();patioConstruir();bibliotecaConstruir();albertoLlonaConstruir();teatroConstruir();rapaNuiConstruir();estacionamientoConstruir();municipalidadConstruir();mercadoConstruir();piscinaConstruir();ramirezConstruir();estadioConstruir();institutoConstruir();universidadConstruir();transversalConstruir();bomberosConstruir();abrilPonienteConstruir();abrilCarmenConstruir();rodriguezConstruir();abrilNorteConstruir();monumentoConstruir();chacabucoConstruir();obraConstruir();coloniaConstruir();coloniaPlazaConstruir();blocksConstruir();sitiosConstruir();rejasConstruir();}
