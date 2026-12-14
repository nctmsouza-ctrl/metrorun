/* Metrorunners · js/mundo/maipu-templo-rejas.js — las rejas del recinto del Templo Votivo (barrotes sobre zócalo, siguiendo el borde real), sus
   portones de fierro forjado, y los andamios de la restauración que quedaron botados: por ahí se escala el templo por fuera, de la tierra
   a la cruz. Coordenadas del mundo en las rejas, locales en los andamios. Script clásico. */
"use strict";
const TV_REJA=0x3c4a4e,TV_FORJA=0xb4c2c4,TV_ANDAMIOS=[];
const TV_PORTONES=[[-547.9,11,0,1],[-547.4,29,1,0],[-782,-81.5,0,0],[-896.3,-56,1,1],[-700,217.9,0,1]]; // x, z, hoja del lado a: abierta/caída · hoja del lado b
// paño de barrotes entre a y b: up es hacia dónde suben (vertical, inclinado o acostado)
function tvPano(a,b,up,alto,R,falta){
  const L=Math.hypot(b[0]-a[0],b[2]-a[2]),d=[(b[0]-a[0])/L,0,(b[2]-a[2])/L],n=[d[1]*up[2]-d[2]*up[1],d[2]*up[0]-d[0]*up[2],d[0]*up[1]-d[1]*up[0]],p=(s,h,k)=>[a[0]+d[0]*s+up[0]*h+n[0]*(k||0),a[1]+up[1]*h+n[1]*(k||0),a[2]+d[2]*s+up[2]*h+n[2]*(k||0)];
  for(const h of [0.14,alto-0.3])tvBarraW("MET",p(0,h),p(L,h),0.028,TV_REJA,4,0.028);
  const m=Math.max(2,Math.round(L/0.17));for(let i=1;i<m;i++){if(R()<falta)continue;const s=L*i/m,t=R()<0.04?(R()-0.5)*0.5:0,w=0.014;
    tvCaraW("REJ",[p(s-w,0),p(s+w,0),p(s+w+t,alto),p(s-w+t,alto)],TV_REJA);tvCaraW("REJ",[p(s,0,-w),p(s,0,w),p(s+t,alto,w),p(s+t,alto,-w)],TV_REJA);tvCaraW("REJ",[p(s+t-0.035,alto-0.02),p(s+t+0.035,alto-0.02),p(s+t,alto+0.15)],TV_REJA);}
}
// hoja de portón: marco, barrotes, rosetones, volutas y copete
function tvHoja(a,d,up,w,col){
  const p=(s,h)=>[a[0]+d[0]*s+up[0]*h,a[1]+d[1]*s+up[1]*h,a[2]+d[2]*s+up[2]*h],B=(s,h,t,k,r)=>tvBarraW("MET",p(s,h),p(t,k),r||0.016,col,5,r||0.016),aro=(s,h,r,n)=>{for(let i=0;i<n;i++){const x=i/n*6.283,y=(i+1)/n*6.283;B(s+r*Math.cos(x),h+r*Math.sin(x),s+r*Math.cos(y),h+r*Math.sin(y));}};
  const vol=(s,h,r,k)=>{let q=[s,h];for(let i=1;i<=9;i++){const t=i*0.62,e=r*(1-i/11),z=[s+k*(r-e*Math.cos(t)),h+e*Math.sin(t)];B(q[0],q[1],z[0],z[1]);q=z;}};
  B(0,0.05,0,3,0.045);B(w,0.05,w,3,0.04);for(const h of [0.08,0.95,1.1,2.75])B(0,h,w,h,0.028);for(let i=1;i<9;i++)B(w*i/9,1.1,w*i/9,2.75,0.013);
  for(let i=0;i<4;i++){const s=w*(i+0.5)/4;B(s-0.2,0.14,s+0.2,0.9);B(s+0.2,0.14,s-0.2,0.9);aro(s,0.52,0.11,8);}
  aro(w/2,1.95,0.3,12);aro(w/2,1.95,0.18,10);for(const k of [-1,1]){vol(w/2+k*0.32,1.5,0.14,k);vol(w/2+k*0.32,2.3,0.14,k);}
  let q=[0,2.95];for(let i=1;i<=8;i++){const s=w*i/8,z=[s,2.95+0.55*Math.sin(s/w*Math.PI*0.5)];B(q[0],q[1],z[0],z[1],0.024);B(s,2.75,s,z[1]+0.16);q=z;}vol(w*0.45,2.85,0.17,1);vol(w*0.8,2.95,0.2,-1);
}
function tvRejas(){
  const B=TEMPLO_DATOS.borde,P=[];for(let i=0;i<B.length;i+=2)P.push([B[i],B[i+1]]);if(Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])<0.1)P.pop();
  const n=P.length,c=[-730,60],A=P.reduce((s,p,i)=>{const q=P[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1];},0)>0?1:-1;
  // borde corrido 70 cm hacia adentro
  const N=P.map((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],u=(x,y)=>{const l=Math.hypot(y[0]-x[0],y[1]-x[1]);return [-(y[1]-x[1])/l*A,(y[0]-x[0])/l*A];},s=u(a,p),t=u(p,b),x=s[0]+t[0],y=s[1]+t[1],l=Math.hypot(x,y),k=0.7/Math.max(0.5,(s[0]*x+s[1]*y)/l);return [p[0]+x/l*k,p[1]+y/l*k];});void c;
  const R=aRand(1974001),RD=aRand(1974002),Y=TV_S; // RD: azar solo del dibujo; R decide los choques y debe gastarse igual en el servidor
  let k=0,ac=0,X=[1e9,-1e9,1e9,-1e9],zona="reja_0";const cierra=()=>{TV_CEN[zona]=X;k++;zona="reja_"+k;ac=0;X=[1e9,-1e9,1e9,-1e9];};
  const pilar=(x,z,g,h,y)=>tvPieza("reja",()=>{tvCaja("SIL",x,z,0,g,g,h,y,TVC.SI2,{});tvCaja("SIL",x,z,h,g+0.12,g+0.12,0.12,y,TVC.SIL,{nc:true,nr:true,base:true});});
  const muro=(a,b,h0,h1,e)=>{const m=Math.max(1,Math.ceil(Math.min(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))/0.35));for(let i=0;i<m;i++){const x0=lerp(a[0],b[0],i/m),x1=lerp(a[0],b[0],(i+1)/m),z0=lerp(a[1],b[1],i/m),z1=lerp(a[1],b[1],(i+1)/m);addBox((x0+x1)/2,h0,(z0+z1)/2,Math.max(e,Math.abs(x1-x0)),h1-h0,Math.max(e,Math.abs(z1-z0)),"b");}};
  for(let i=0;i<n;i++){const a=N[i],b=N[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],y=Math.atan2(d[1],d[0]),f=[-d[1]*A,d[0]*A],en=s=>[a[0]+d[0]*s,a[1]+d[1]*s];
    // portones de este lado
    const V=[];for(const g of TV_PORTONES){const s=(g[0]-a[0])*d[0]+(g[1]-a[1])*d[1],q=en(s);if(s>4&&s<L-4&&Math.hypot(q[0]-g[0],q[1]-g[1])<4)V.push([s-2.35,s+2.35,g]);}V.sort((p,q)=>p[0]-q[0]);
    const tr=[];let s=0;for(const v of V){tr.push([s,v[0]]);s=v[1];}tr.push([s,L]);
    for(const [s0,s1] of tr){const m=Math.max(1,Math.round((s1-s0)/2.6));for(let j=0;j<m;j++){const p=en(s0+(s1-s0)*j/m),q=en(s0+(s1-s0)*(j+1)/m),t=R(),caido=t<0.07,lad=t>0.93;ac+=2.6;X=[Math.min(X[0],p[0],q[0]),Math.max(X[1],p[0],q[0]),Math.min(X[2],p[1],q[1]),Math.max(X[3],p[1],q[1])];
        tvZona("exp",()=>{if(!(j===0&&s0>0))pilar(p[0],p[1],0.3,caido&&R()<0.4?1.3:2.5,y);tvPieza("reja",()=>{const g=0.11,z=[[p[0]-f[0]*g,p[1]-f[1]*g],[q[0]-f[0]*g,q[1]-f[1]*g],[q[0]+f[0]*g,q[1]+f[1]*g],[p[0]+f[0]*g,p[1]+f[1]*g]];tvPrisma("SIL",z,0,0.6,TVC.SI2,{nc:true});muro(p,q,0,0.6,0.22);});});
        if(!caido)muro(p,q,0.6,lad?2.1:2.5,0.1);
        if(!SIN_DIBUJO){const g=RD();tvZona(zona,()=>tvAire(()=>{const k=lad?0.28:0,o=0.16,u=[p[0]+d[0]*o,0.62,p[1]+d[1]*o],w=[q[0]-d[0]*o,0.62,q[1]-d[1]*o];if(caido){const e=g<0.5?1:-1,h=[f[0]*e*0.4,0,f[1]*e*0.4];tvPano([u[0]+h[0],Y+0.05,u[2]+h[2]],[w[0]+h[0],Y+0.05,w[2]+h[2]],[f[0]*e*0.998,0.05,f[1]*e*0.998],1.9,RD,0.1);}else tvPano(u,w,[f[0]*k,Math.sqrt(1-k*k),f[1]*k],1.85,RD,0.03);}));}
        if(ac>55)cierra();}}
    for(const [u,w,g] of V){tvZona("exp",()=>{for(const s of [u,w]){const q=en(s);pilar(q[0],q[1],0.62,3.5,y);}});
      [[u+0.36,1,g[2]],[w-0.36,-1,g[3]]].forEach(([s,k,cae],z)=>{const q=en(s),t=(0.9+R()*0.5),W=1.95;
        if(cae){const e=[q[0]+d[0]*k*0.2+f[0]*1.1,q[1]+d[1]*k*0.2+f[1]*1.1];if(!SIN_DIBUJO)tvZona("exp",()=>tvAire(()=>tvHoja([e[0],Y+0.06,e[1]],[d[0]*k,0,d[1]*k],[f[0],0.02,f[1]],W,TV_FORJA)));}
        else{const r=[d[0]*k*Math.cos(t)+f[0]*Math.sin(t),d[1]*k*Math.cos(t)+f[1]*Math.sin(t)];if(!SIN_DIBUJO)tvZona("exp",()=>tvAire(()=>tvHoja([q[0],Y,q[1]],[r[0],0,r[1]],[0,1,0],W,TV_FORJA)));muro(q,[q[0]+r[0]*W,q[1]+r[1]*W],Y,3.1,0.1);}void z;});
      const q=en((u+w)/2);TV_LUGARES.push(["portón "+g[0].toFixed(0),q[0]+f[0]*3.6,Y,q[1]+f[1]*3.6],["afuera del portón "+g[0].toFixed(0),q[0]-f[0]*2,0.15,q[1]-f[1]*2]);}
  }
  cierra();
}
/* ---- andamio: niveles de tablones a media planta, alternados, para subir a saltos ---- */
function tvAndamio(u,v,h,n,dh,yaw,o){
  o=o||{};const L=o.L||2.6,D=1.2,g=tvGira(u,v,yaw),H=h+n*dh,c=0x7a6a3c,R=aRand((u*13+v*7+h)|0);
  tvPieza("andamio"+u.toFixed(0)+v.toFixed(0)+h.toFixed(0)+TVS,()=>{
    for(let k=1;k<=n;k++){const s=k%2?-1:1,fin=k===n,w=L/2+0.05,q=fin?g(0,0):g(s*(L/4-0.02),0);tvCaja("MAD",q[0],q[1],h+k*dh-0.06,fin?L-0.1:w,D-0.08,0.06,yaw,TVC.MA2,{base:true,nc:true,nr:true});
      const P=fin?[g(-L/2+0.05,-D/2),g(L/2-0.05,-D/2),g(L/2-0.05,D/2),g(-L/2+0.05,D/2)]:[g(s<0?-L/2+0.05:0,-D/2),g(s<0?0:L/2-0.05,-D/2),g(s<0?0:L/2-0.05,D/2),g(s<0?-L/2+0.05:0,D/2)];tvChoque(P,h+k*dh-0.06,h+k*dh,"f",0.2);}
    // el último nivel deja libre la mitad por donde se llega
    if(!SIN_DIBUJO)tvAire(()=>{for(const a of [-L/2,L/2])for(const b of [-D/2,D/2])tvBarra("MET",[...g(a,b),h],[...g(a,b),H+(b*(o.lado||1)<0?0.95:0.05)],0.028,c,6);
      for(let k=1;k<=n;k++)for(const b of [-D/2,D/2])tvBarra("MET",[...g(-L/2,b),h+k*dh-0.09],[...g(L/2,b),h+k*dh-0.09],0.024,c,5);for(let k=1;k<=n;k++)for(const a of [-L/2,L/2])tvBarra("MET",[...g(a,-D/2),h+k*dh-0.09],[...g(a,D/2),h+k*dh-0.09],0.024,c,5);
      for(let k=0;k<n;k++){const b=(o.lado||1)*-D/2;if(R()<0.15)continue;tvBarra("MET",[...g((k%2?1:-1)*L/2,b),h+k*dh],[...g((k%2?-1:1)*L/2,b),h+(k+1)*dh],0.02,c,5);}});
    tvReg([g(-L/2,-D/2),g(L/2,-D/2),g(L/2,D/2),g(-L/2,D/2)].map(p=>{const w=tvW([p[0],p[1],0]);return [w[0],w[2]];}),tvW([0,0,h+0.1])[1],tvW([0,0,H])[1]);});
}
function tvRutas(){
  const T=TVH.TIERRA,q=Math.SQRT1_2;
  tvZona("exp",()=>{tvAmbos(()=>{tvAndamio(26.4-q*27.6,q*27.6,T,6,1.854,Math.PI/4,{lado:-1});tvAndamio(27.75-q*22.95,q*22.95,7.4,3,1.65,Math.PI/4,{lado:-1,L:2.2});});
    TVS=1;tvAndamio(91.95,-7.6,0,7,1.857,Math.PI/2,{lado:-1,L:2.4});tvAndamio(90.55,-8,13,2,1.95,Math.PI/2,{lado:-1,L:2.2});});
  tvZona("torre",()=>{tvAndamio(76.9,10.05,TVH.MIR,4,1.75,0,{lado:-1,L:2.2});tvAndamio(75.4,8.45,63.6,7,1.764,0,{lado:-1,L:2.4});
    tvPieza("tablón",()=>tvCaja("MAD",75.4,7.35,75.89,1.3,1.3,0.06,0,TVC.MA2,{base:true,tag:"f",nr:true}));
    for(const [k,h] of [[1,85.2]])tvCaja("MET",75.4+k*0.6,0,h-0.05,0.6,1.5,0.05,0,0x4a4642,{base:true,tag:"f",nr:true});});
}
