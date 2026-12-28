/* Metrorunners · js/mundo/carpas-feria.js — los puestos de la feria ambulante: carpa de cuatro patas con la lona colgando, mesón de tablas sobre caballetes y cajones de verdad.
   feCarpa() dibuja en el marco local en curso (orEn, estEn); la usan pzToldo (maipu-plaza-metro-mobiliario.js) y los puestos de Chacabuco (maipu-chacabuco.js).
   Solo dibujo: los choques los pone quien llama. Azar propio de cada puesto. Script clásico. */
"use strict";
// mugre de la lona, de 0 a 1: chorreras que bajan de la punta, y barro y verdín donde se junta el agua, cerca de la orilla. a, b: metros sobre la tela
const feMugre=(a,b,v,q)=>clamp(0.5*Math.pow(Math.abs(Math.sin(a*2.3+q)*Math.sin(a*5.9+q*2+b*0.6)),1.5)+0.62*Math.exp(-(((v-0.22)/0.17)**2))*(0.45+0.55*Math.sin(a*2.9+q*3))+0.16*Math.sin(a*7+b*5+q),0,0.85);
const feSucio=(c,k)=>[0.21,0.185,0.135].map((s,i)=>lerp(c[i],s*(0.6+0.5*(c[0]+c[1]+c[2])/1.5),k));
// paño triangular A-B-cima, con la tela colgando entre los fierros, arrugas que bajan de la punta y mugre donde se junta el agua. roto: [desde, hasta] del rajo que sube desde la orilla y se cierra cerca de la punta
function fePano(A,B,C,col,q,roto,floja,suelo=-99){
  const W=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),M=[0,1,2].map(i=>(A[i]+B[i])/2),L=Math.hypot(C[0]-M[0],C[1]-M[1],C[2]-M[2]),n=20,m=10,
    baja=(u,v)=>floja*Math.sin(u*Math.PI)*Math.pow(Math.sin(Math.min(1,v*0.92+0.08)*Math.PI),0.8)+(0.014+floja*0.06)*(1-v)*Math.sin(u*19+q+v*3)+0.01*Math.sin(u*9+v*11+q*2);
  const tono=(u,v)=>{const o=Math.sin(u*Math.PI)*Math.sin(v*Math.PI);return feSucio(cmul(col,(0.98-0.3*o-0.14*(1-v))*(0.93+0.09*Math.sin(u*13+q)+0.06*Math.sin(v*17+u*5+q))),feMugre(u*W,v*L,v,q));};
  // rota: dos trozos con la orilla deshilachada, uno a cada lado del rajo; los bordes sueltos se vencen
  const f=roto?v=>0.025*Math.sin(v*23+q)+0.018*Math.sin(v*51+q*3):null,c=roto?(roto[0]+roto[1])/2:0,k=v=>Math.min(1,v/0.82),trozos=roto?[[(u,v)=>u*(lerp(roto[0],c,k(v))+f(v)*(1-k(v))),u=>u],[(u,v)=>1-(1-u)*(1-lerp(roto[1],c,k(v))-f(v+3)*(1-k(v))),u=>1-u]]:[[u=>u,()=>0]];
  for(const [U,suelto] of trozos)gasMalla("fab",n,roto?16:m,W,L,(u0,v)=>{const u=U(u0,v),p=[0,1,2].map(i=>(A[i]*(1-u)+B[i]*u)*(1-v)+C[i]*v);p[1]-=baja(u,v)+0.22*Math.pow(suelto(u0),3)*(1-k(v))*(roto?1:0);if(p[1]<suelo)p[1]=suelo+0.02*Math.abs(Math.sin(u*31+v*23+q));return p;},(u,v)=>tono(U(u,v),v));
}
// faldón: tira que cuelga del borde, con ondas y la orilla despareja
function feFaldon(A,B,col,q,f,roto){
  const W=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),nx=(B[2]-A[2])/W,nz=-(B[0]-A[0])/W;
  gasMalla("fab",22,2,W,f,(u,v)=>{const o=v*(0.03*Math.sin(u*W*6.5+q)+0.018*Math.sin(u*W*13+q*2));return [A[0]+(B[0]-A[0])*u+nx*o,A[1]+(B[1]-A[1])*u-v*f*(0.86+0.14*Math.cos(u*W*22))-0.012,A[2]+(B[2]-A[2])*u+nz*o];},
    (u,v)=>cmul(col,0.84-0.24*v+0.1*Math.sin(u*W*6.5+q)),roto?(i,j)=>{const u=(i+0.5)/22;return u>roto[0]&&u<roto[1]&&(j||u<roto[1]-0.12);}:null);
}
// mesón de feria: cuatro tablas de distinto largo sobre dos caballetes. a, b: centro; y: suelo; w: largo; caido: un caballete cedió
function feMeson(a,b,y,w,R,caido){
  const h=0.72,F=0.7,m=C3(0x8a7050),alto=u=>y+h-(caido?Math.max(0,u-a+w/2)/w*0.42:0);
  for(let i=0;i<4;i++){const v=b-F/2+i*F/4+0.012,l=w/2+R()*0.07-0.02,d=R()*0.08-0.04,k=cmul(m,0.72+R()*0.4),x0=a-l+d,x1=a+l+d,g=F/4-0.022,e=(R()-0.5)*0.012,P=(x,z,s)=>[x,alto(x)+e+s,z];
    for(const [p,q,r,t] of [[P(x0,v+g,0.028),P(x1,v+g,0.028),P(x1,v,0.028),P(x0,v,0.028)],[P(x0,v,0),P(x1,v,0),P(x1,v+g,0),P(x0,v+g,0)],[P(x0,v+g,0),P(x1,v+g,0),P(x1,v+g,0.028),P(x0,v+g,0.028)],[P(x1,v,0),P(x0,v,0),P(x0,v,0.028),P(x1,v,0.028)],[P(x1,v+g,0),P(x1,v,0),P(x1,v,0.028),P(x1,v+g,0.028)],[P(x0,v,0),P(x0,v+g,0),P(x0,v+g,0.028),P(x0,v,0.028)]])lq("wood",p,q,r,t,k);}
  for(const s of [-1,1]){const u=a+s*w*0.36,H=alto(u)-0.004,ab=caido&&s>0?0.2:0,k=cmul(m,0.55+R()*0.2);
    aseg("wood",[u,H-0.03,b-F*0.46],[u,H-0.03,b+F*0.46],0.03,k);
    for(const z of [-1,1]){for(const e of [-1,1])aseg("wood",[u,H-0.03,b+z*F*0.36],[u+e*(0.17+ab),y,b+z*F*0.44],0.022,k);aseg("wood",[u-0.1-ab*0.5,y+0.26,b+z*F*0.41],[u+0.1+ab*0.5,y+0.26,b+z*F*0.41],0.015,k);}}
}
// un puesto entero, centrado en 0,0. est: 0 en pie, 1 con una esquina vencida, 2 en el suelo
function feCarpa(col,est,R,falta,y,w=1.45,wz=w){
  if(SIN_DIBUJO)return;const e=[[-w,-wz],[w,-wz],[w,wz],[-w,wz]],H=est===2?[0.03,0.2,0.03,0.6]:est===1?[2.2,2.2,0.5,1.7]:[2.2,2.2,2.2,2.2],T=[est?0.4:0,y+(est===2?0.5:est===1?1.9:2.95),est?0.3:0],P=e.map(([a,b],i)=>[a,y+H[i],b]),k=C3(col),q=R()*6,m=C3(0x9aa0a0);
  for(let i=0;i<4;i++){const A=P[i],B=P[(i+1)%4],s=0.25+R()*0.2,roto=i===falta?[s,s+0.4]:null;
    fePano(A,B,T,cmul(k,0.88+i*0.05),q+i*1.7,roto,est===2?0.34:est?0.17:0.075,est===2?y+0.015:-99);
    if(est<2){feFaldon(A,B,cmul(k,0.86),q+i,0.2+R()*0.07,roto);aseg("met",A,B,0.017,m);}
    const pie=[A[0]+(est?(R()-0.5)*0.6:0),y,A[2]];if(est<2)aseg("met",pie,A,0.021,m);
    aseg("met",A,[lerp(A[0],T[0],0.97),lerp(A[1],T[1],0.97)-0.03,lerp(A[2],T[2],0.97)],0.013,m); // las cuatro varillas que sostienen la punta
    if(est<2){acylL("met",pie[0],y,pie[2],0.06,0.012,8,m,true);for(const [o,z] of [[(i+1)%4,0.16],[(i+3)%4,0.16]])aseg("met",[lerp(pie[0],A[0],0.8),lerp(y,A[1],0.8),lerp(pie[2],A[2],0.8)],[lerp(A[0],P[o][0],z),lerp(A[1],P[o][1],z),lerp(A[2],P[o][2],z)],0.01,m);}}
}
// paño de cuatro puntas entre fierros, colgando un poco: los quitasoles grandes de la plaza. Puntas en el marco en curso
function feCuadro(A,B,C,D,col,q){
  const d=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),W=d(D,C),L=d(A,D);
  gasMalla("fab",16,10,W,L,(u,v)=>{const p=[0,1,2].map(i=>(A[i]*(1-u)+B[i]*u)*(1-v)+(D[i]*(1-u)+C[i]*u)*v),e=Math.abs(Math.sin(u*Math.PI*2));p[1]-=0.17*Math.pow(e,0.85)*Math.sin(Math.min(1,v*0.95+0.05)*Math.PI*0.72)*(0.3+v)+0.012*Math.sin(u*23+v*9+q);return p;},
    (u,v)=>feSucio(cmul(col,0.98-0.2*Math.abs(Math.sin(u*Math.PI*2))*v),feMugre(u*W,v*L,Math.abs(v-0.35),q)));
}
/* quitasol de terraza: gajos de tela tensos entre varillas, con la orilla en ondas y su faldón. (a,b): el poste; y: la punta; cae: cuánto baja la orilla; r: radio; K: tono de cada gajo, 0 si falta */
function feSombrilla(a,b,y,cae,r,col,K){
  if(SIN_DIBUJO)return;const n=K.length,q=a*1.7+b,P=(g,v)=>[a+Math.cos(g)*r*v,y-cae*Math.pow(v,1.25),b+Math.sin(g)*r*v],hub=y-cae-0.12,m=BC.grisO;
  for(let i=0;i<n;i++){const g0=i/n*6.2832,dg=6.2832/n,W=r*dg;aseg("met",P(g0,0.03),P(g0,0.5),0.011,m);aseg("met",P(g0,0.5),P(g0,0.99),0.009,m);aseg("met",[a,hub,b],P(g0,0.55),0.009,m);if(!K[i]){aseg("fab",P(g0,0.35),P(g0,0.8),0.03,cmul(col,0.6));continue;}
    const c=cmul(col,K[i]),X=(u,v)=>{const p=P(g0+dg*u,v*(1-0.07*Math.sin(u*Math.PI)*v));p[1]-=0.075*Math.sin(u*Math.PI)*v*(1.15-v*0.5)+0.006*Math.sin(u*17+v*9+q+i);return p;},t=(u,v)=>feSucio(cmul(c,0.98-0.16*Math.sin(u*Math.PI)*v),feMugre(u*W+i,(1-v)*r,(1-v)*0.8,q+i)*0.8);
    gasMalla("fab",8,6,W,r,(u,v)=>X(u,1-v),(u,v)=>t(u,1-v));
    gasMalla("fab",10,1,W,0.13,(u,v)=>{const p=X(u,1),o=v*0.02*Math.sin(u*14+q+i);p[1]-=v*(0.1+0.035*Math.abs(Math.sin(u*Math.PI*3)));p[0]+=Math.cos(g0+dg*u)*o;p[2]+=Math.sin(g0+dg*u)*o;return p;},(u,v)=>cmul(t(u,1),0.92-0.15*v));}
  aseg("met",[a,y-cae-0.2,b],[a,y+0.07,b],0.018,m);acylL("met",a,hub-0.05,b,0.04,0.09,8,m,true);
}
// lo que quedó debajo del puesto: cajones de listones, bolsas y papeles. x, z: mundo
function feCosas(x,y,z,g,R){if(!SIN_DIBUJO)escMete(R()<0.5?"-feria1":"-feria2",x,y+0.004,z,g,1);}
