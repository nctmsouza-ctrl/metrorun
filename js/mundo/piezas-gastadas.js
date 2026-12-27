/* Metrorunners · js/mundo/piezas-gastadas.js — piezas de calle que antes eran cajas o planos: trozos de losa quebrados, toldos y lonas de tela con caída y bastidor, y el quiosco de fierro.
   Las usan orEscombro (maipu-oriente-base.js), suAlero y suQuioscos (maipu-sur-monumento.js) y los puestos tapados de maipu-sur-poniente.js. Solo dibujo: los choques los pone quien llama.
   Azar propio, sacado del lugar de cada pieza: retocar una no mueve a las demás ni al mapa. Script clásico. */
"use strict";
const gasAzar=(x,z,n)=>{const p=WP(x,0,z);return aRand(((p[0]*71+p[2]*43)|0)*2+(n||1));};
/* superficie curva en el marco local: f(u,v) da el punto, col(u,v) su color, por los dos lados. W y H: medidas en metros, para que la textura no se estire */
function gasMalla(k,n,m,W,H,f,col,hoyo){
  if(SIN_DIBUJO)return;const B=abat(k),ts=ATS[k]||1,P=[],w=n+1;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)P.push(WP(...f(i/n,j/m)));
  const q=(i,j)=>P[clamp(j,0,m)*w+clamp(i,0,n)],o=B.nv;
  for(const s of [1,-1])for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const p=P[j*w+i],a=q(i+1,j),b=q(i-1,j),d=q(i,j+1),g=q(i,j-1),ux=a[0]-b[0],uy=a[1]-b[1],uz=a[2]-b[2],vx=d[0]-g[0],vy=d[1]-g[1],vz=d[2]-g[2];
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=(Math.hypot(x,y,z)||1)*s;x/=l;y/=l;z/=l;const e=0.004,c=col(i/n,j/m);
    B.p.p3(p[0]+x*e,p[1]+y*e,p[2]+z*e);B.n.p3(x,y,z);if(ALI)B.uv.p2(ALI[0],ALI[1]);else B.uv.p2(i/n*W/ts,j/m*H/ts);B.c.p3(c[0]*ACM[0],c[1]*ACM[1],c[2]*ACM[2]);B.ce.p1(ACELL);}
  const N=w*(m+1);B.nv+=2*N;
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){if(hoyo&&hoyo(i,j))continue;const a=o+j*w+i,b=a+1,c=a+w+1,d=a+w;B.i.p3(a,b,c);B.i.p3(a,c,d);B.i.p3(a+N,c+N,b+N);B.i.p3(a+N,d+N,c+N);}
}
/* trozo de losa: contorno irregular, canto quebrado y cara de arriba despareja. P(u,v,k) es la caja que ocupaba, con u y v de -1 a 1 y k de 0 a 1 */
function gasCascote(P,col,R){
  if(SIN_DIBUJO)return;const n=10+(R()*4|0),g0=R()*6.283,A=[],claro=cmul(col,1.1),tierra=cmul(col,0.78);let r0=1;
  // casi rectangular por un lado y mordida por otro; el canto cae a plomo, con dientes, sin bisel parejo
  const mord=R()*6.283,hondo=0.2+R()*0.3;for(let i=0;i<n;i++){const g=g0+(i+(R()-0.5)*0.7)/n*6.283,c=Math.cos(g),s=Math.sin(g),m=Math.max(0,Math.cos(g-mord));r0=0.86+R()*0.16;const r=Math.min(1/Math.max(Math.abs(c),Math.abs(s)),1.3)*r0*(1-hondo*m*m),q=()=>r*(0.95+R()*0.09);let a=q(),b=q(),d=q();if(R()<0.22)a*=0.86;A.push([[c*a,s*a,0.9+R()*0.1],[c*b,s*b,0.3+R()*0.45],[c*d,s*d,0]]);}
  const m=[(R()-0.5)*0.4,(R()-0.5)*0.4,0.96+R()*0.06],V=q=>P(q[0],q[1],q[2]);
  for(let i=0;i<n;i++){const a=A[i],b=A[(i+1)%n],t=0.82+R()*0.3;lq("conc",V(b[0]),V(m),V(m),V(a[0]),col);lq("conc",V(a[0]),V(m),V(m),V(b[0]),col);
    lq("conc",V(b[1]),V(a[1]),V(a[0]),V(b[0]),cmul(claro,t));lq("conc",V(b[2]),V(a[2]),V(a[1]),V(b[1]),cmul(tierra,t));}
}
// lo menudo que queda alrededor de un montón: cascajo hundido en el suelo
function gasCascajo(a,b,ra,rb,y,n,pal,R){
  if(SIN_DIBUJO)return;for(let i=0;i<n;i++){const g=R()*6.283,r=0.55+R()*0.6,s=0.018+R()*R()*0.07,x=a+Math.cos(g)*r*ra,z=b+Math.sin(g)*r*rb,c=cmul(C3(pal[R()*pal.length|0]),0.75+R()*0.4),h=s*(0.5+R()*0.7),q=[];for(let j=0;j<5;j++){const t=g+j*1.2566+(R()-0.5)*0.7,e=s*(0.75+R()*0.5);q.push([x+Math.cos(t)*e,y,z+Math.sin(t)*e]);}
    const T=[x+(R()-0.5)*s*0.7,y+h,z+(R()-0.5)*s*0.7];for(let j=0;j<5;j++)lq("conc",q[(j+1)%5],q[j],T,T,c);}
}
/* toldo: P son sus cuatro puntas [muro, muro, afuera, afuera]. La tela cuelga entre los fierros, tiene faldón y a veces un pedazo menos */
function gasToldo(P,col){
  if(SIN_DIBUJO)return;if(P[0][1]+P[1][1]<P[2][1]+P[3][1])P=[P[2],P[3],P[0],P[1]];
  const [a,b,c,d]=P,R=gasAzar(a[0]+d[0],a[2]+d[2],5),W=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]),tr=Math.max(1,Math.round(W/1.6)),n=Math.min(48,tr*8),m=6,q=R()*9,caida=Math.min(0.13,W/tr*0.06),
    X=(u,v,h)=>{const s=[0,1,2].map(i=>(a[i]*(1-u)+b[i]*u)*(1-v)+(d[i]*(1-u)+c[i]*u)*v);s[1]-=h;return s;},
    pan=(u,v)=>Math.abs(Math.sin(u*tr*Math.PI)),baja=(u,v)=>caida*Math.pow(pan(u,v),0.8)*Math.sin(Math.min(1,v*0.9+0.12)*Math.PI*0.62)+0.012*Math.sin(v*9+u*tr*5+q)*v,
    tono=(u,v)=>cmul(col,(0.78+0.22*(1-pan(u,v)*v))*(0.92+0.1*Math.sin(u*tr*2.7+q))*(1-0.2*v)),rx=R()*n|0,roto=R()<0.35;
  gasMalla("fab",n,m,W,L,(u,v)=>X(u,v,baja(u,v)),tono,roto?(i,j)=>Math.abs(i-rx)<=(j-3)*0.6&&j>3:null);
  const f=0.17+R()*0.07;gasMalla("fab",n,2,W,f,(u,v)=>{const p=X(u,1,baja(u,1)+v*f*(0.82+0.18*Math.cos(u*W/0.28*6.283))),z=v*0.025*Math.sin(u*W*7+q),k=1/(L||1);p[0]+=(d[0]-a[0])*k*z;p[2]+=(d[2]-a[2])*k*z;return p;},(u,v)=>cmul(col,0.72+0.12*Math.sin(u*W*7+q)-0.15*v),roto?(i,j)=>Math.abs(i-rx)<2:null);
  // bastidor: un tubo en la orilla y un brazo cada paño
  aseg("met",X(0,1,0.012),X(1,1,0.012),0.028,BC.grisO);aseg("met",X(0,0.02,0.02),X(1,0.02,0.02),0.028,BC.grisO);for(let i=0;i<=tr;i++)aseg("met",X(i/tr,0,0.02),X(i/tr,1,0.02),0.024,BC.grisO);
}
/* puesto de feria tapado con lona: tela amarrada sobre el armazón, con pliegues que se abren hacia el suelo */
function gasLona(a0,b0,a1,b1,y0,y1,col){
  if(SIN_DIBUJO)return;const R=gasAzar(a0,b0,7),q=R()*9,W=a1-a0,L=b1-b0,per=2*(W+L),H=y1-y0,cx=(a0+a1)/2,cz=(b0+b1)/2,am=0.4+R()*0.18,r=0.09;
  // u recorre el contorno en metros; devuelve punto y normal hacia afuera, con las esquinas redondeadas
  const borde=u=>{let s=((u%1)+1)%1*per,x,z,nx=0,nz=0;if(s<W){x=a0+s;z=b0;nz=-1;}else if((s-=W)<L){x=a1;z=b0+s;nx=1;}else if((s-=L)<W){x=a1-s;z=b1;nz=1;}else{s-=W;x=a0;z=b1-s;nx=-1;}
    const ix=clamp(x,a0+r,a1-r),iz=clamp(z,b0+r,b1-r),dx=x-ix,dz=z-iz,l=Math.hypot(dx,dz);if(dx&&dz){nx=dx/l;nz=dz/l;x=ix+nx*r;z=iz+nz*r;}return [x,z,nx,nz];};
  const pl=(u,v)=>{const s=u*per;return 0.5*Math.sin(s*8.3+q+v*0.8)+0.32*Math.sin(s*14.7+q*2-v*1.4)+0.18*Math.sin(s*23+q*3);},cima=(x,z)=>{const u=clamp((x-a0)/W,0,1),v=clamp((z-b0)/L,0,1);return y1-0.11*Math.sin(v*Math.PI*2)**2*Math.sin(u*Math.PI)**0.5-0.03*Math.sin(v*Math.PI*2)**2;};
  const n=Math.round(per*11),m=9;
  gasMalla("fab",n,m,per,H,(u,v)=>{const [x,z,nx,nz]=borde(u),h=1-v,atado=Math.exp(-(((v-am)/0.09)**2)),o=(0.012+0.075*Math.pow(h,1.3))*(1-atado*0.75)*pl(u,v)+0.05*h*h-0.035*atado,y=y0+0.03+0.09*(0.5+0.5*Math.sin(u*per*1.9+q))*h;return [x+nx*o,lerp(y,cima(x,z)-0.004,v),z+nz*o];},(u,v)=>cmul(col,(0.74+0.24*pl(u,v)*(1-v*0.6)+0.16*v)*(v<0.12?0.72:1)));
  gasMalla("fab",8,20,W,L,(u,v)=>{const x=lerp(a1,a0,u),z=lerp(b0,b1,v),ix=clamp(x,a0+r,a1-r),iz=clamp(z,b0+r,b1-r),dx=x-ix,dz=z-iz,l=Math.hypot(dx,dz),k=dx&&dz?r/l:1,X=ix+dx*k,Z=iz+dz*k;return [X,cima(X,Z),Z];},(u,v)=>cmul(col,0.95+0.12*Math.sin(v*11+q)*Math.sin(u*5)));
  const Y=y0+H*am,K=28,so=i=>{const [x,z,nx,nz]=borde(i/K);return [x+nx*0.012,Y+0.02*Math.sin(i*1.7),z+nz*0.012];};for(let i=0;i<K;i++)aseg("goma",so(i),so(i+1),0.02,C3(0xa39a80));
}
/* quiosco de fierro, por fuera de su caja (a0..a1, b0..b1): perfiles, zócalo oxidado, techo de plancha ondulada, celosía, puerta con candado y bandeja. e: 1 si atiende hacia a1 */
function gasQuiosco(a0,b0,a1,b1,y0,y1,col,e){
  if(SIN_DIBUJO)return;const R=gasAzar(a0,b0,9),P=cmul(col,0.95),O=C3(0x5a3a28),N=BC.negro,t=0.022;
  for(const a of [a0-t,a1-0.05])for(const b of [b0-t,b1-0.05])orB("met",a,b,a+0.05+t,b+0.05+t,y0,y1,P);
  for(const [h,g,c] of [[y0,0.13,O],[y0+1.02,0.045,P],[y1-0.07,0.07,P]]){for(const b of [b0-0.016,b1])orB("met",a0+0.03,b,a1-0.03,b+0.016,h,h+g,c);for(const a of [a0-0.016,a1])orB("met",a,b0+0.03,a+0.016,b1-0.03,h,h+g,c);}
  for(const [b,s] of [[b0,-1],[b1,1]]){const Z=(p,g)=>s<0?[b-p-g,b-p]:[b+p,b+p+g],caja=(k,x0,x1,p,g,h0,h1,c)=>{const [i,j]=Z(p,g);orB(k,x0,i,x1,j,h0,h1,c);},x=a0+0.28+R()*0.25;
    if((s>0)===(R()<0.5)){ // puerta de servicio, algo descuadrada
      caja("met",x-0.05,x+0.85,0,0.02,y0+0.13,y1-0.12,P);caja("zinc",x,x+0.8,0.02,0.018,y0+0.17,y1-0.17,cmul(col,1.12));for(const h of [0.45,1.7])caja("met",x-0.03,x+0.05,0.03,0.03,y0+h,y0+h+0.1,N);
      caja("met",x+0.66,x+0.84,0.036,0.012,y0+1.04,y0+1.08,BC.grisO);caja("cromo",x+0.7,x+0.76,0.045,0.03,y0+0.96,y0+1.035,C3(0x8a7a4a));}
    else{caja("met",x-0.03,x+0.63,0,0.014,y1-0.62,y1-0.2,N);for(let i=0;i<6;i++){const h=y1-0.6+i*0.066,[i0,i1]=Z(0.012,0.045),p=s<0?i1:i0,q=s<0?i0:i1;for(const o of [1,-1]){const A=[[x,h,q],[x+0.6,h,q],[x+0.6,h+0.05,p],[x,h+0.05,p]];lq("met",...(o>0?A:A.reverse()),P);}}
      const c=x+0.85;if(c+0.24<a1){caja("met",c,c+0.22,0,0.1,y0+1.15,y0+1.5,BC.grisO);aseg("met",[c+0.11,y0+1.5,b+s*0.04],[c+0.11,y1,b+s*0.04],0.026,BC.grisO);}}}
  // bandeja del mostrador, plegada hacia afuera
  const c=e?a1:a0,o=e?1:-1;orB("met",Math.min(c,c+o*0.24),b0+0.08,Math.max(c,c+o*0.24),b1-0.08,y0+0.3,y0+0.325,BC.grisO);for(const b of [b0+0.2,b1-0.2])aseg("met",[c+o*0.22,y0+0.3,b],[c,y0+0.08,b],0.025,BC.grisO);
  // techo: plancha ondulada con caída y una esquina levantada, sobre un marco
  const x0=a0-0.24,x1=a1+0.24,z0=b0-0.17,z1=b1+0.17,L=z1-z0,W=x1-x0,q=R()*9,du=R()<0.5?0:1,dv=R()<0.5?0:1,al=0.04+R()*0.1;orB("met",a0-0.1,b0-0.08,a1+0.1,b1+0.08,y1,y1+0.055,cmul(P,0.6));
  gasMalla("zinc",10,Math.round(L/0.034),W,L,(u,v)=>[lerp(x0,x1,u),y1+0.075+0.07*(e?1-u:u)+0.013*Math.sin(v*L/0.136*6.283)+al*Math.pow(Math.max(0,1-Math.hypot(u-du,(v-dv)*1.3)/0.5),2)-0.012*Math.sin(u*5+q),lerp(z0,z1,v)],(u,v)=>cmul(col,0.85+0.12*Math.sin(v*L/0.136*6.283)+0.08*Math.sin(v*4+q)));
  for(let i=0;i<3;i++){const x=lerp(a0,a1,0.15+R()*0.7),z=lerp(b0,b1,0.12+i*0.36);orEn(x,z,R()*3,0,()=>orB("brick",-0.12,-0.06,0.12,0.06,y1+0.1,y1+0.2,C3(0x8a5540)));}
}
/* pie de un poste o pilar que llega al suelo: dado de hormigón comido, placa con pernos si es de fierro o madera, zócalo con el estuco reventado si es de albañilería, y la mugre que salpica la lluvia.
   Lo llama orBC cuando la caja tiene forma de poste. El dado baja hasta y0 y asoma sobre la vereda aunque el poste nazca más abajo */
// lo que sube desde el pie, comido a distinta altura por cada cara
function gasMoho(k,a0,b0,a1,b1,y,alto,e,col,R){
  const C=[[a0-e,b0-e],[a1+e,b0-e],[a1+e,b1+e],[a0-e,b1+e]],n=9,N=4*n,q0=R()*6.28,q1=R()*6.28,q2=R()*6.28,H=[];for(let i=0;i<N;i++){const t=i/N*6.283;H.push(alto*Math.max(0.12,0.42+0.24*Math.sin(t*2+q0)+0.16*Math.sin(t*5+q1)+0.1*Math.sin(t*9+q2)+(R()-0.5)*0.12+(i%n?0:0.1)));}
  for(let f=0;f<4;f++){const p=C[f],q=C[(f+1)%4];for(let i=0;i<n;i++){const X=t=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)],u=X(i/n),v=X((i+1)/n),h=H[f*n+i],g=H[(f*n+i+1)%N];lq(k,[v[0],y,v[1]],[u[0],y,u[1]],[u[0],y+h,u[1]],[v[0],y+g,v[1]],col);}}
}
const GAS_POSTE=/^(met|wood|stuc|conc|pint)$/;
function gasPoste(k,a0,b0,a1,b1,y0,y1,col){
  const w=a1-a0,d=b1-b0;if(SIN_DIBUJO||w>0.5||d>0.5||Math.max(w,d)>Math.min(w,d)*2.2||w<0.05||y0>0.32||y0<-0.1||y1-y0<1.9||!GAS_POSTE.test(k))return;
  const R=gasAzar(a0,b0,13),s=Math.max(y0+0.05,y0<0.16?0.185:y0+0.035),cx=(a0+a1)/2,cz=(b0+b1)/2,H=C3([0x8a857a,0x7d786e,0x948e80][R()*3|0]),fe=C3(0x4c3a2e),caja=(m,e,h0,h1,c)=>orB(m,a0-e,b0-e,a1+e,b1+e,h0,h1,c);
  if(k==="met"||k==="wood"){
    // dado: ocho lados, cada uno mordido distinto
    const e=0.07+R()*0.03,A=[];for(let i=0;i<10;i++){const g=(i+(R()-0.5)*0.5)/10*6.283,c=Math.cos(g),t=Math.sin(g),r=Math.min(1/Math.max(Math.abs(c),Math.abs(t)),1.28)*(0.93+R()*0.09);A.push([cx+c*r*(w/2+e),cz+t*r*(d/2+e),s-R()*0.012]);}
    for(let i=0;i<10;i++){const p=A[i],q=A[(i+1)%10],T=[cx,s+0.006,cz];lq("conc",[q[0],q[2],q[1]],T,T,[p[0],p[2],p[1]],H);lq("conc",[p[0],p[2],p[1]],T,T,[q[0],q[2],q[1]],H);
      const m=1.04,P=[cx+(p[0]-cx)*m,Math.min(y0,-0.03),cz+(p[1]-cz)*m],Q=[cx+(q[0]-cx)*m,Math.min(y0,-0.03),cz+(q[1]-cz)*m];lq("conc",Q,P,[p[0],p[2],p[1]],[q[0],q[2],q[1]],cmul(H,0.72));}
    caja("met",0.032,s+0.004,s+0.016,fe);for(const x of [a0-0.018,a1+0.018])for(const z of [b0-0.018,b1+0.018])orB("met",x-0.008,z-0.008,x+0.008,z+0.008,s+0.016,s+0.034,BC.grisO);
    // el fierro se come abajo; la madera se moja
    const x=k==="wood"?cmul(col,0.5):fe;gasMoho(k,a0,b0,a1,b1,s+0.014,0.3,0.0022,cmul(col,0.78),R);gasMoho(k,a0,b0,a1,b1,s+0.014,0.17,0.0042,x,R);
    caja("met",0.022,y1-0.05,y1-0.036,fe);
  }else{
    const h=s+0.16+R()*0.12;caja("conc",0.018,y0,h,cmul(H,0.82));gasMoho(k,a0,b0,a1,b1,h,0.55,0.003,cmul(col,0.8),R);
    // estuco reventado: el ladrillo a la vista en una esquina y los pedazos al pie
    if(R()<0.6){const x=R()<0.5?a0:a1,z=R()<0.5?b0:b1,q=0.09+R()*0.1,j=h+R()*0.3;for(let i=0;i<4;i++){const u=q*(0.55+R()*0.6),y=j+i*0.075;orB("brick",x-(x===a0?0.006:u),z-(z===b0?0.006:u),x+(x===a0?u:0.006),z+(z===b0?u:0.006),y,y+0.075,C3(0x8a5238));}
      gasCascajo(x,z,0.2,0.2,s-0.03,9,[0xa8a294,0x8a5a44,0x989284],R);}
  }
}
