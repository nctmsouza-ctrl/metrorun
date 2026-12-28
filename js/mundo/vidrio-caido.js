/* Metrorunners · js/mundo/vidrio-caido.js — lo que deja un paño de vidrio quebrado: puntas que siguen tomadas al marco y, a los dos lados, pedazos y granza en el suelo.
   Lo piden los frentes a los que les falta un vidrio. Usa el vidrio y la porcelana de siempre; solo dibujo. Azar propio: no gasta el del local. Va antes de maipu-b-piezas.js. Script clásico. */
"use strict";
const VCAIDO_EN=[]; // dónde quedó cada paño quebrado [x, alto, z], para revisar
const VCAIDO_CANTO=[0.27,0.36,0.32],VCAIDO_BRILLO=[0.66,0.76,0.71]; // el canto quebrado es verde oscuro, y a ratos toma la luz
// P(t, alto, d): punto del marco; t a lo largo, d hacia un lado del vidrio. Vano t0..t1 × y0..y1; y: suelo. o.fondo: hasta dónde se alejan los pedazos a cada lado [menos d, más d]
function vidrioCaido(P,t0,t1,y0,y1,y,o={}){
  if(SIN_DIBUJO||t1-t0<0.15||y1-y0<0.15)return;
  const s0=WP(...P(t0,y0,0)),R=aRand((Math.abs(s0[0]*71+s0[1]*13+s0[2]*37)*10|0)+5),r=(a,b)=>a+(b-a)*R(),W=t1-t0,H=y1-y0,V=C3(0x9db4b0),K=()=>R()<0.38?cmul(VCAIDO_BRILLO,r(0.7,1.1)):cmul(VCAIDO_CANTO,r(0.7,1.3)),[fa,fb]=o.fondo||[0.8,0.8];VCAIDO_EN.push(s0);
  const tira=(a,b)=>{const x=b[0]-a[0],h=b[1]-a[1],l=Math.hypot(x,h);if(l<0.01||R()<0.12)return;const G=r(0.0013,0.003),u=-h/l*G,v=x/l*G,c=K();for(const e of [-0.003,0.003]){const q=[P(a[0]-u,a[1]-v,e),P(b[0]-u,b[1]-v,e),P(b[0]+u,b[1]+v,e),P(a[0]+u,a[1]+v,e)];lq("porc",...(e<0?q:q.reverse()),c);}};
  // puntas: por cada canto del marco, dientes desparejos; más largos en las esquinas y abajo. en(q,k): q a lo largo del canto, k hacia adentro del vano
  const lado=(L,max,en)=>{let q=0;while(q<L-0.02){const w=Math.min(L-q,r(0.07,0.3)),es=Math.max(0,1-Math.min(q+w/2,L-q-w/2)/0.3),k=R()<0.16?0.012:max*(0.05+0.3*R()*R()+0.55*es*R()+(R()<0.12?0.4:0)),m=q+w*r(0.15,0.85),k2=k*r(0.25,0.7),m2=clamp(m+w*r(-0.5,0.5),q,q+w),A=en(q,0),B=en(q+w,0),C=en(m,k),D=en(m2,k2);
    const izq=m2<m;lq("glass",P(A[0],A[1],0),P(B[0],B[1],0),P(...(izq?C:D),0),P(...(izq?D:C),0),V);tira(A,izq?D:C);tira(D,C);tira(izq?C:D,B);q+=w;}};
  lado(W,H*0.42,(q,k)=>[t0+q,y0+k]);lado(W,H*0.34,(q,k)=>[t0+q,y1-k]);lado(H,W*0.42,(q,k)=>[t0+k,y0+q]);lado(H,W*0.42,(q,k)=>[t1-k,y0+q]);
  if(o.solo)return;
  // en el suelo: pocos grandes, muchos chicos, más juntos al pie
  const plano=(t,d,l,h,inc,g)=>{const n=4,Q=[];for(let i=0;i<n;i++){const a=g+(i+r(-0.33,0.33))/n*6.283,k=l*r(0.45,1);Q.push([t+Math.cos(a)*k,h+inc*Math.sin(a-g)*k+Math.abs(inc)*l,d+Math.sin(a)*k*0.7]);}
    // cara hacia arriba, sea cual sea el sentido del marco
    const w=Q.map(q=>WP(...P(...q))),s=w.reduce((a,p,i)=>{const b=w[(i+1)%n];return a+(b[2]-p[2])*(b[0]+p[0]);},0);if(s<0)Q.reverse();const mate=R()<0.88;lq(mate?"porc":"glass",...Q.map(q=>P(...q)),mate?cmul([0.2,0.25,0.23],r(0.6,1.3)):V); // el vidrio acostado refleja puro cielo y parecía loza: casi todo va oscuro y sin transparencia
    if(l>0.035)for(let i=0;i<n;i++){if(R()<0.25)continue;const a=Q[i],b=Q[(i+1)%n],e=l*0.025+0.0016,x=b[0]-a[0],z=b[2]-a[2],m=Math.hypot(x,z)||1,cx=t,cz=d,s1=((cx-a[0])*-z+(cz-a[2])*x)>0?1:-1,ux=-z/m*e*s1,uz=x/m*e*s1;lq("porc",P(a[0],a[1]+0.002,a[2]),P(b[0],b[1]+0.002,b[2]),P(b[0]+ux,b[1]+0.002,b[2]+uz),P(a[0]+ux,a[1]+0.002,a[2]+uz),K());}};
  const area=W*H,N=Math.round(clamp(area*13,10,36));
  for(const [e,f] of [[-1,fa],[1,fb]]){if(!f)continue;
    for(let i=0;i<N;i++){const k=R(),l=k<0.18?r(0.1,0.19):k<0.5?r(0.045,0.1):r(0.018,0.045);plano(t0+W*r(-0.06,1.06),e*(0.1+l+f*Math.pow(R(),1.7)),l,y+0.007+i*0.0006,r(-0.2,0.2),R()*6.283);}
    for(let i=0;i<N*2;i++){const l=r(0.004,0.011),t=t0+W*r(-0.1,1.1),d=e*(0.08+f*1.15*Math.pow(R(),1.6)),g=R()*3.14,c=Math.cos(g)*l,s=Math.sin(g)*l,q=[[t-c,y+0.009,d-s],[t+s,y+0.009,d-c],[t+c,y+0.012,d+s],[t-s,y+0.012,d+c]],w=q.map(p=>WP(...P(...p)));if(w.reduce((a,p,i)=>{const b=w[(i+1)%4];return a+(b[2]-p[2])*(b[0]+p[0]);},0)<0)q.reverse();lq("porc",...q.map(p=>P(...p)),cmul(VCAIDO_BRILLO,r(0.45,1.1)));}}
}
// el mismo, para los frentes del mall y del centro médico, que miden en este y norte (pySal)
const vcSal=(s,c)=>{const o=s==="n"||s==="e"?1:-1;return (t,h,d)=>s==="n"||s==="s"?pyP3(t,h,c+o*d):pyP3(c+o*d,h,t);};
// ventanal de n paños en la cara s: un solo choque, como siempre, y alguno de los vidrios quebrado. Devuelve los tramos quebrados, para no pegar afiches en el aire. d: a cuánto del plano va el vidrio; y: suelo
function vcPanos(s,c,x0,x1,y0,y1,n,d,y,col){const P=vcSal(s,c),F=pySal(s,c),rotos=[],R=aRand((Math.abs(x0*53+c*19)*10|0)+3),A=P(x0,y0,d-0.007),B=P(x1,y1,d+0.008);
  acolW(Math.min(A[0],B[0]),y0,Math.min(A[2],B[2]),Math.max(A[0],B[0]),y1,Math.max(A[2],B[2]));
  for(let i=0;i<n;i++){const u=x0+(x1-x0)*i/n,v=x0+(x1-x0)*(i+1)/n;if(v-u>0.5&&R()<0.24){rotos.push([u,v]);vidrioCaido((t,h,e)=>P(t,h,d+e),u+0.05,v-0.03,y0+0.05,y1-0.05,y,{fondo:[0.7,0.9]});}else F(u,v,y0,y1,d-0.007,d+0.008,"glass",col);}
  return rotos;}
