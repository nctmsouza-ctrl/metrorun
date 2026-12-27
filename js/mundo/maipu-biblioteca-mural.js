/* Metrorunners · js/mundo/maipu-biblioteca-mural.js — el mural de la sala infantil de la biblioteca: un árbol con las manos de los niños por hojas, pintado sobre el muro y ya descascarado.
   Se llama desde maipu-biblioteca-interior.js mientras se arma la sala. M: el plano del muro (mira al poniente); b corre a lo largo y las alturas son absolutas.
   Lleva su propio azar, para no correr el del resto de la sala. Script clásico: va antes de maipu-biblioteca-interior.js. */
"use strict";
function bbMural(M,b0,b1){
  let n=Math.round(b0*37)+5,capa=0;const az=()=>{const v=Math.sin(++n*127.1+3.7)*43758.5453;return v-Math.floor(v);},ent=(a,b)=>a+(b-a)*az();
  // una pincelada: polígono de borde irregular. lados por vuelta, y cada una un pelo delante de la anterior
  const man=(b,y,rb,ry,c,irr=0.18,lados=14,g=0)=>{const X=M-0.002-(++capa)*0.00004,R=[],col=C3(c),k=0.92+az()*0.16;for(let i=0;i<=lados;i++)R.push(i===lados?R[0]:1-irr*az());const P=i=>{const t=i/lados*6.2832,u=Math.cos(t)*rb*R[i],v=Math.sin(t)*ry*R[i];return[X,y+u*Math.sin(g)+v*Math.cos(g),b+u*Math.cos(g)-v*Math.sin(g)];};
    for(let i=0;i<lados;i+=2)lq("pint",[X,y,b],P(i),P(i+1),P(i+2),cmul(col,k));};
  const trazo=(p,q,w0,w1,c)=>{const X=M-0.002-(++capa)*0.00004,dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,u=-dy/l,v=dx/l;lq("pint",[X,p[1]-v*w0,p[0]-u*w0],[X,q[1]-v*w1,q[0]-u*w1],[X,q[1]+v*w1,q[0]+u*w1],[X,p[1]+v*w0,p[0]+u*w0],cmul(C3(c),0.9+az()*0.2));};
  const L=b1-b0,dentro=(b,r)=>Math.min(b1-r,Math.max(b0+r,b));
  // el fondo, a brochazos, y los cerros
  orCara("pint","w",M,b0,b1,0.62,2.7,C3(0x6d8583));for(let i=0;i<26;i++){const r=ent(0.3,0.62);man(dentro(b0+L*az(),r),ent(1.6,2.6),r,ent(0.03,0.075),[0x7b9190,0x647c7c,0x84958f][i%3],0.35,16);}
  for(let i=0;i<7;i++){const r=Math.min(L*0.24,ent(0.55,0.9));man(dentro(b0+L*(i+0.5)/7,r),1.14,r,ent(0.24,0.5),[0x5b7164,0x667a68,0x52685d][i%3],0.12,18);}
  for(let i=0;i<14;i++){const r=ent(0.3,0.5);man(dentro(b0+L*(i+0.5)/14,r),0.86,r,0.235,[0x59693f,0x4e6040,0x647046][i%3],0.16,16);}
  for(let i=0;i<Math.round(L*20);i++){const b=b0+0.05+(L-0.1)*az(),y=ent(0.64,1.0);trazo([b,y],[b+ent(-0.03,0.03),y+ent(0.06,0.13)],0.008,0.002,i%3?0x43553a:0x7c8450);}
  // el sol, opaco
  const s=b0+L*0.14;man(s,2.28,0.21,0.21,0xa9853c,0.06,20);for(let i=0;i<11;i++){const t=i*0.571;trazo([s+Math.cos(t)*0.26,2.28+Math.sin(t)*0.26],[s+Math.cos(t)*0.35,2.28+Math.sin(t)*0.35],0.016,0.006,0xa07c38);}
  // el árbol: tronco, ramas y copa de manchas chicas, más oscuras abajo
  const t=b0+L*0.62,T=0x4b3d2e;for(const [p,q,a,c] of [[[0,0.7],[0.02,1.3],0.13,0.085],[[0.02,1.28],[-0.05,1.75],0.085,0.05],[[0.02,1.3],[0.36,1.72],0.05,0.022],[[0,1.38],[-0.42,1.78],0.045,0.02],[[-0.04,1.7],[0.12,2.15],0.04,0.016]])trazo([t+p[0],p[1]],[t+q[0],q[1]],a,c,T);
  for(let i=0;i<9;i++)trazo([t+ent(-0.08,0.06),ent(0.75,0.95)],[t+ent(-0.05,0.05),ent(1.1,1.3)],0.006,0.004,i%2?0x3a2f24:0x5e4e3a);
  const copa=[];for(let i=0;i<34;i++){const q=i*2.4,r=0.12+0.125*Math.sqrt(i);copa.push([t+Math.cos(q)*r*1.05,Math.min(2.52,2.02+Math.sin(q)*r*0.62)]);}copa.sort((a,b)=>a[1]-b[1]).forEach(([b,y],i)=>{const r=ent(0.13,0.2);man(dentro(b,r),y,r,r*0.8,i<12?[0x44573b,0x4c5f3e][i%2]:[0x5b6f45,0x677a4c,0x526640][i%3],0.3,12);});
  // las veintidós manos: palma y cinco dedos, cada una en su color y para su lado
  for(let i=0;i<22;i++){const q=i*2.4+0.6,r=0.14+0.142*Math.sqrt(i),b=dentro(t+Math.cos(q)*r*1.05,0.1),y=Math.min(2.56,2.04+Math.sin(q)*r*0.6),g=ent(-0.6,0.6),c=[0xa58a4a,0x8d4f3f,0x93a08d,0xb0a27e,0x5f7f86,0x9b6a4a][i%6],e=ent(0.85,1.1);
    man(b,y,0.034*e,0.037*e,c,0.1,12,g);[[1.02,0.06,-0.15],[0.62,0.078,0],[0.28,0.084,0],[-0.06,0.08,0],[-0.42,0.066,0]].forEach(([a,l],k)=>{const w=g-0.12+a*(i%2?1:-1)*(k?1:1.15),d=[-Math.sin(w),Math.cos(w)];trazo([b+d[0]*0.024*e,y+d[1]*0.024*e],[b+d[0]*l*e,y+d[1]*l*e],0.0088*e,0.0068*e,c);});}
  // la pintura saltada: el estuco a la vista con su borde de sombra, más abajo y en las orillas
  // de cada grupo va primero toda la sombra y después todo el estuco: así queda un solo hueco con un solo borde
  for(let i=0;i<Math.round(L*4);i++){const o=i%4,b=o===1?b0+az()*0.1:o===2?b1-az()*0.1:b0+L*az(),y=o===3?ent(1.2,2.6):o?ent(0.64,1.5):ent(0.62,0.8),R=ent(0.03,0.13),E=[];
    for(let k=0;k<12;k++){const q=az()*6.283,d=R*Math.sqrt(az())*(k?1.1:0),r=k<8?R*ent(0.32,0.6):ent(0.005,0.014),x=dentro(b+Math.cos(q)*d*(k<8?1.2:2),r);E.push([x,Math.max(0.62+r,Math.min(2.68-r,y+Math.sin(q)*d*(k<8?0.9:1.8))),r,ent(0.6,1)]);}
    for(const [x,Y,r,e] of E)man(x+0.0025,Y+0.004,r,r*e,0x4a4d40,0.34,18);for(const [x,Y,r,e] of E){const X=M-0.002-(++capa)*0.00004,P=t=>{const k=t%18,q=k/18*6.2832,u=1-0.34*Math.abs(Math.sin(k*12.9+x*91));return[X,Y+Math.sin(q)*r*e*u,x+Math.cos(q)*r*u];};for(let t=0;t<18;t+=2)lq("pint",[X,Y,x],P(t),P(t+1),P(t+2),C3(0x7b7869));}}
  for(let i=0;i<Math.round(L*2);i++){const b=b0+0.08+(L-0.16)*az(),y=ent(1.7,2.6);trazo([b,y],[b+ent(-0.02,0.02),y-ent(0.3,0.9)],0.003,0.007,0x5b675d);}
}
