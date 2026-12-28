/* Metrorunners · js/mundo/calle-caidos.js — lo que se vino abajo solo: pedazos de muro al pie de las fachadas, postes tumbados con sus cables y ramas grandes.
   Llena lo que dejaron vacío las escenas de calle, con las mismas reglas de espacio (escenas-calle.js). Lo que choca no pasa de 60 cm de alto: se salta o se rodea, y no tapa la vista.
   Los paños de muro están en muro-caido.js. Va antes de escenas-calle.js. CONFIG.mundo.escenas.caidos. Script clásico. */
"use strict";
// cable suelto: curva lisa por los puntos Q [a, alto, b] y, en la punta, los hilos de cobre abiertos
function caidoCable(M,Q,r){const n=Q.length,c=(a,b,d,e,t)=>0.5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t*t*t);let o=M.P(...Q[0]);
  for(let i=0;i<n-1;i++)for(let k=1;k<4;k++){const p=[0,1,2].map(e=>c(Q[Math.max(0,i-1)][e],Q[i][e],Q[i+1][e],Q[Math.min(n-1,i+2)][e],k/3));p[1]=Math.max(r*0.8,p[1]);const e=M.P(...p);pzBarra("PZ_MET",o,e,r,0x1b1b1a,4);o=e;}
  const u=Q[n-1],w=Q[n-2],g=Math.atan2(u[2]-w[2],u[0]-w[0]);for(let i=0;i<4;i++){const a=g+(i-1.5)*.35;pzBarra("PZ_MET",o,M.P(u[0]+Math.cos(a)*.07,.012+.012*i,u[2]+Math.sin(a)*.07),.003,0x8a4f2c,3);}}
// marco de una escena: a, a lo largo; b, desde el respaldo hacia el frente; h, alto
function caidoMarco(x,y,z,u,v,es){const yaw=Math.atan2(-v,u),P=(a,h,b)=>[x+u*a*es-v*b,y+h,z+v*a*es+u*b];
  return{P,yaw,y,es,k:1,choca:(a,b,w,h,d)=>{const p=P(a,0,b),q=Math.abs(u),s=Math.abs(v);pzChoca(p[0],y,p[2],q*w+s*d,h,s*w+q*d);}};}
// la misma escena, k veces más grande
const caidoEscala=(M,k)=>({...M,k,P:(a,h,b)=>M.P(a*k,h*k,b*k),choca:(a,b,w,h,d)=>M.choca(a*k,b*k,w*k,h*k,d*k)});
const CAIDO_GRIS=[0x8b867b,0x7d786d,0x979184,0x6f6b62];
// trozos irregulares: grandes al centro, chicos en la orilla
function caidoTrozos(M,R,n,a0,b0,ra,rb,k0,col){for(let i=0;i<n;i++){const g=R()*6.283,q=Math.pow(R(),.6),t=((1-q*.72)*k0*(.55+R()*.75)+.02)*Math.sqrt(M.k),a=a0+Math.cos(g)*q*ra,b=b0+Math.abs(Math.sin(g))*q*rb*(R()<.8?1:-.25),p=M.P(a,M.alto?M.alto(a,b):0,b);
  caidoPiedra(R,p[0],p[1]-t*.32,p[2],t*1.7,t*(.6+R()*.55),t*(1+R()*.6),dimc(col||CAIDO_GRIS[R()*4|0],.85+R()*.4),R()*6.283,(R()-.5)*.8,(R()-.5)*.8);}}
// paños de un muro caído: [a, b, largo, ancho, giro, inclinación, alto de la punta baja], en el marco de la escena
const CAIDO_PANOS=[[-.62,.5,1.35,1.1,.12,.27,-.05],[.6,.62,1.2,1.05,Math.PI-.16,.3,-.05],[.1,1.3,.95,.8,-1.45,.2,-.04]];
// alto del suelo que pide un paño por debajo: su cara de abajo, y desde la orilla cae en talud. Con grueso, el alto de su cara de arriba, solo encima del paño
function caidoApoyo(L,es){const Q=L.map(([a0,b0,l,w,g,t,h])=>({a0,b0,l,w,h,c:Math.cos(g),s:Math.sin(g),t:Math.sin(t)}));return (a,b,grueso)=>{let m=-9;for(let i=0;i<Q.length;i++){const {a0,b0,l,w,h,c,s,t}=Q[i],da=(a-a0)*es,db=b-b0,p=da*c+db*s,q=-da*s+db*c,P=clamp(p,-l/2,l/2*.93),R=clamp(q,-w/2*.9,w/2*.9),d=Math.hypot(p-P,q-R);
  if(!grueso||d<.02)m=Math.max(m,h+l/2*t+P*t+(grueso||-.012)-d*(.8+.12*Math.sin(a*7+b*5)));}return m;};}
// tipo: medio largo, fondo, dibujo(marco, azar)
const CAIDO_T={
  // se desprendió un paño de fachada: losas con fierros, trozos y polvo que se corrió hacia la calle
  muro:[1.9,1.7,(M,R)=>{M.choca(0,.6,2.5,.38,1.1);if(SIN_DIBUJO)return;
    const p=M.P(0,0,.75);pzMancha(1,p[0],M.y+.002,p[2],5.4*M.k,3.9*M.k,M.yaw+(R()-.5)*.4,0x5a544a);
    const c=CAIDO_GRIS[R()*4|0],es=PANO_ESTUCO[R()*5|0],r=(a,b)=>a+(b-a)*R(),g=M.k>1,L=CAIDO_PANOS.slice(0,g?3:2).map(q=>[q[0]+r(-.08,.08),q[1]+r(-.08,.08),q[2]*r(.92,1.08),q[3]*r(.92,1.08),q[4]+r(-.2,.2),q[5]+r(-.05,.05),q[6]]).filter((q,i)=>{const p=M.P(q[0],0,q[1]),t=-M.yaw+q[4],e=[p[0],p[2],Math.cos(t),Math.sin(t),q[2]*M.k/2,q[3]*M.k/2];if(i>1&&MATAS_YA.some(m=>caidoTapa(m[0],m[1],[e],.1)))return false;CAIDO_SOBRE.push(e);return true;});M={...M,alto:caidoLoma(R,M,1.75,1.15,.2,caidoApoyo(L,M.es))};
    for(const q of L){const p=M.P(q[0],q[6],q[1]);caidoPano(R,p[0],p[1],p[2],q[2]*M.k,q[3]*M.k,-M.yaw+q[4],q[5],es);}
    if(g){const s=R()<.5?-1:1;caidoCadena(R,M.P(s*1.5,.03,.75),M.P(s*.75,.05,1.45));}else caidoCadena(R,M.P(-1.15,.03,.85),M.P(-.75,.05,1.5));
    const m=g?1.7:1;caidoTrozos(M,R,7*m,0,.6,1.6,1.1,.2,c);caidoTrozos(M,R,24*m,0,.6,1.8,1.4,.11,c);caidoTrozos(M,R,60*m,0,.7,2.1,1.7,.045,c);
    for(let i=0;i<16*m;i++){const q=R()*6.283,l=Math.pow(R(),.7),a=Math.cos(q)*l*2.1,b=.6+Math.abs(Math.sin(q))*l*1.5,p=M.P(a,M.alto(a,b),b);caidoLadrillo(R,p[0],p[1],p[2]);}}],
  // poste de hormigón partido en la base, con la cruceta y los cables en el suelo
  poste:[3.9,1.25,(M,R)=>{M.choca(.2,.45,6.8,.27,.32);if(SIN_DIBUJO)return;const H=0x8a867c,b=t=>.42+t*.12,S=[-3.2,-1.1,1.2,3.6];
    for(let i=0;i<3;i++)pzBarra("PZ_HOR",M.P(S[i],.15-i*.012,b(i/3)),M.P(S[i+1],.14-i*.012,b((i+1)/3)),.15-i*.018,H,8,.132-i*.018);
    const q=M.P(-3.6,0,.42);debrisChunk(R,q[0],q[1],q[2],.27,.24,.42,0x827d72,{k:7,top:.8});for(let i=0;i<5;i++){const d=(i-2)*.05,z=.42+(i%2?.08:-.06);pzBarra("PZ_MET",M.P(-3.55,.34,z+d*.4),M.P(-3.2+R()*.35,.24+d,z+d+(R()-.5)*.2),.011,0x5a3826);}
    caidoTrozos(M,R,12,-3.4,.4,.7,.6,.1,H);
    // cruceta de fierro con sus aisladores, enterrada de punta
    pzBarra("PZ_MET",M.P(3.0,.05,-.1),M.P(3.15,.5,1.15),.045,0x4c4a45);for(const t of [.12,.5,.88]){const A=M.P(3+.15*t,.1+.45*t,-.1+1.25*t),B=[A[0],A[1]+.17,A[2]];pzBarra("PZ_HOR",A,B,.045,0x6e4a34,7,.03);}
    // cables: caen de la cruceta y serpentean por el suelo
    for(let k=0;k<3;k++){let a=3.05+k*.04,z=.1+k*.4,h=.35,g=2.6+R()*.9;const Q=[[a,h,z]];for(let i=0;i<13;i++){g+=(R()-.5)*1.5;const u=2.95+Math.sin(i*.95+g+k*2)*1.45;a+=Math.cos(u)*.4;z=clamp(z+Math.sin(u)*.36,-.1,1.7);h=Math.max(.012,h*.3);Q.push([a,h,z]);}
      caidoCable(M,Q,.012);}
    const c=M.P(.2,0,.5);pzMancha(1,c[0],M.y+.003,c[2],7.6,1,M.yaw,0x24211c);}],
  // rama gruesa que botó el viento, con las hojas todavía puestas, secándose
  rama:[2.1,1.5,(M,R)=>{M.choca(-.3,.7,3,.24,.5);if(SIN_DIBUJO)return;const C=0x473a2d,r=(a,b)=>a+(b-a)*R(),J=[[-2,.1,.5],[-1.1,.16,.72],[-.2,.14,.66],[.7,.2,.85],[1.6,.16,.7]].map(p=>[p[0]+r(-.1,.1),p[1],p[2]+r(-.1,.1)]);
    const s=M.P(.4,0,.75);pzMancha(1,s[0],M.y+.002,s[2],4*M.k,2.2*M.k,M.yaw,0x2b271f);
    caidoTronco(J.map(p=>M.P(...p)),[.1,.084,.066,.05,.03].map(k=>k*M.k),C,R);
    // el quiebre: astillas largas y desparejas, más claras que la corteza
    {const q=M.P(...J[0]),w=M.P(...J[1]),e=[0,1,2].map(i=>q[i]-w[i]),l=Math.hypot(...e);for(let i=0;i<9;i++){const g=i/9*6.283,k=.07*M.k*(i%3?1:.4),o=[q[0]-e[0]/l*.05+Math.cos(g)*k*-e[2]/l,q[1]+Math.sin(g)*k,q[2]-e[2]/l*.05+Math.cos(g)*k*e[0]/l],L=r(.06,.34)*M.k;pzBarra("PZ_LON",o,[o[0]+e[0]/l*L,o[1]+e[1]/l*L+r(-.02,.03),o[2]+e[2]/l*L],.024*M.k,dimc(0x7a6243,r(.6,1.05)),4,.003);}}
    const hoja=(p,L,g,inc)=>{const o=[Math.cos(g)*L,inc*L,Math.sin(g)*L],n=[-Math.sin(g)*L*.42,r(-.12,.12)*L,Math.cos(g)*L*.42],k=caidoHoja(R),t=[0xb9a276,0x9c9a68,0xa88758,0x8b9460][R()*4|0];
      pzHoja(k,[p[0]-n[0],p[1]-n[1],p[2]-n[2]],[p[0]+n[0],p[1]+n[1],p[2]+n[2]],[p[0]+n[0]+o[0],p[1]+n[1]+o[1],p[2]+n[2]+o[2]],[p[0]-n[0]+o[0],p[1]-n[1]+o[1],p[2]-n[2]+o[2]],dimc(t,.75),t);};
    const nr=M.k>1?17:11;for(let i=0;i<nr;i++){const t=.9+i/nr*3.05,j=Math.min(3,t|0),f=t-j,A=[0,1,2].map(e=>J[j][e]+(J[j+1][e]-J[j][e])*f),lado=i%2?1:-1,L=r(.5,1),g=r(.5,1.1)*lado,B=[A[0]+Math.cos(g)*L,Math.max(.05,A[1]+r(-.05,M.k>1?.62:.3)),A[2]+Math.sin(g)*L*(lado<0?.55:.8)];
      const a=M.P(...A),b=M.P(...B);pzBarra("PZ_LON",a,b,.03*M.k,C,5,.01);for(let q=0;q<4;q++){const w=.35+q*.2;hoja([a[0]+(b[0]-a[0])*w,Math.max(M.y+.05,a[1]+(b[1]-a[1])*w),a[2]+(b[2]-a[2])*w],r(.42,.68)*Math.sqrt(M.k),Math.atan2(b[2]-a[2],b[0]-a[0])+r(-.8,.8),r(-.05,.45));}}}],
  derrumbe:[3,2.6,(M,R)=>CAIDO_T.muro[2](caidoEscala(M,1.55),R)],
  ramaza:[3.4,2.4,(M,R)=>CAIDO_T.rama[2](caidoEscala(M,1.6),R)]
};
// tronco con corteza: tubo que se angosta, con surcos a lo largo en la forma y en el tono
function caidoTronco(P,A,col,R){const n=16,B=bat("PZ_LON@2.1"),b0=B.n,c=pzCol(col),m=(P.length-1)*3,su=[...Array(n)].map((_,i)=>(i%2?.92:1.06)+(R()-.5)*.1);
  for(let j=0;j<=m;j++){const t=j/3,k=Math.min(P.length-2,t|0),f=t-k,p=P[k].map((v,i)=>v+(P[k+1][i]-v)*f),a=A[k]+(A[k+1]-A[k])*f,d=P[k+1].map((v,i)=>v-P[k][i]),l=Math.hypot(d[0],d[2])||1,X=-d[2]/l,Z=d[0]/l;
    for(let i=0;i<=n;i++){const g=i/n*6.2832,q=su[i%n]*(1+.05*Math.sin(j*1.9+i*2.3)),x=Math.cos(g),y=Math.sin(g),s=(su[i%n]>1?1.18:.55)*(.86+.2*Math.sin(j*2.7+i*1.3))*(.72+.28*y);pzV(B,[p[0]+X*x*a*q,p[1]+y*a*q,p[2]+Z*x*a*q],[X*x,y,Z*x],i/n*.5,j*.13,c.map(v=>v*s));}}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=b0+j*(n+1)+i,b=a+n+1;B.idx.p3(a,b,a+1);B.idx.p3(b,b+1,a+1);}B.n+=(m+1)*(n+1);}
const caidoHoja=R=>[2,0,2,3][R()*4|0]; // celda de follaje: hojas de otoño y algo de quillay
// qué tipo va en cada parte: contra una fachada se cae el muro; en la calzada y su orilla, postes y ramas
function caidosReparte(C,R,prueba){
  const r=(a,b)=>a+(b-a)*R(),elige=(en,k)=>en==="muro"?(k%4<2?"derrumbe":"muro"):R()<.42?"poste":k%4<2?"ramaza":"rama"; // k: intento; primero se prueba lo grande
  // desde (x,z), hacia atrás de (u,v), hasta topar con una fachada: ahí va el respaldo
  const arrima=(x,z,u,v)=>{const y=comSuelo(x,z);if(!comLibre(x,z,y))return null;for(let d=.4;d<9;d+=.4){const X=x+v*d,Z=z-u*d,g=comSuelo(X,Z);if(!comLibre(X,Z,g))return [-1.2,0,1.2].every(a=>{const A=X+u*a+v*.15,B=Z+v*a-u*.15;return qBoxes(A-.2,A+.2,B-.2,B+.2).some(b=>b.y1>g+2.6&&b.y0<g+1);})?[x+v*(d-.35),z-u*(d-.35)]:null;}return null;};
  const intenta=(x,z,u,v,sola,k)=>{if(k==="muro"||k==="derrumbe"){const a=arrima(x,z,u,v);if(!a)return false;[x,z]=a;}return prueba(x,z,u,v,sola,k);};
  for(const [w,,P] of MAIPU_LEJOS.calles){const m=w/20;let t=r(6,C.cada);
    for(let i=0;i+3<P.length;i+=2){const ax=P[i]/10,az=P[i+1]/10,l=Math.hypot(P[i+2]/10-ax,P[i+3]/10-az);if(l<.5)continue;const u=(P[i+2]/10-ax)/l,v=(P[i+3]/10-az)/l;
      for(;t<l;t+=C.cada*r(.5,1.5))for(let k=0;k<C.intentos;k++){const s=R()<.5?1:-1,en=k%3===0&&m>4?"centro":k%3===1?"muro":"orilla",o=s*(m+(en==="centro"?-m*r(.35,1):en==="muro"?r(.6,2):r(-.45,.35))),q=t+r(-7,7),X=ax+u*q-v*o,Z=az+v*q+u*o;if(avFuera(X,Z))continue;
        if(intenta(X,Z,s>0?-u:u,s>0?-v:v,en==="centro",elige(en,k/3|0)))break;}
      t-=l;}}
  for(const q of CONFIG.mundo.escenas.zonas)for(let x=q[0];x<q[1];x+=C.cuadro)for(let z=q[2];z<q[3];z+=C.cuadro)for(let k=0;k<C.tantea;k++){const g=R()*4|0,sola=k>C.tantea*.6;if(intenta(x+R()*C.cuadro,z+R()*C.cuadro,[1,0,-1,0][g],[0,1,0,-1][g],sola,elige(sola?"centro":k%2?"muro":"orilla",k>>1)))break;}
}
