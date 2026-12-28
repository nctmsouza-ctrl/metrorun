/* Metrorunners · js/mundo/lona-caida.js — el toldo de feria que se vino abajo: la lona tirada sobre su propio armazón, con pliegues, agua sucia en los bajos y las patas dobladas asomando.
   feLona() dibuja en el marco local en curso; la usa feCarpa (carpas-feria.js) con est = 2. Solo dibujo: el choque lo pone pzToldo. Azar propio de cada toldo. Script clásico. */
"use strict";
function feLona(col,R,y,w,wz){
  if(SIN_DIBUJO)return;const r=(a,b)=>a+(b-a)*R(),q=R()*6,k=C3(col),m=C3(0x74797a),n=50;
  // el armazón caído: [desde, hasta, alto en cada punta]. La lona descansa encima y cae a los lados
  const g=r(-0.5,0.5),c=Math.cos(g),s=Math.sin(g),F=[[[-w*0.95,wz*r(-0.5,0)],[w*0.7,wz*r(0.1,0.5)],0.07,0.4],[[w*0.7*c,-wz*0.9],[w*r(-0.1,0.2),wz*0.8],0.1,0.33],[[-w*0.5,wz*0.85],[w*0.1,-wz*0.3],0.05,0.26]];
  const barra=(x,z,[a,b,h0,h1])=>{const u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),0,1),d=Math.hypot(a[0]+u*t-x,a[1]+v*t-z),h=lerp(h0,h1,t);return h*Math.exp(-d/(0.12+h*0.75));};
  // pliegues: lomos angostos que cruzan la tela, cada uno con su largo
  const P=[...Array(16)].map(()=>{const a=r(0,3.14);return [r(-w,w)*0.8,r(-wz,wz)*0.8,Math.cos(a),Math.sin(a),r(0.35,1.2),r(0.03,0.085),r(0.05,0.1)];});
  for(const [a,b,,h1] of F)for(let i=0;i<4;i++){const g=r(0,6.28),l=r(0.5,1);P.push([b[0]+Math.cos(g)*l*0.7,b[1]+Math.sin(g)*l*0.7,Math.cos(g),Math.sin(g),l,h1*0.17,r(0.05,0.08)]);} // los que irradian de cada punta del armazón
  const pliegue=(x,z)=>{let h=0;for(const [a,b,e,f,l,H,g0] of P){const u=(x-a)*e+(z-b)*f,v=(z-b)*e-(x-a)*f+0.08*Math.sin(u*3+q);h=Math.max(h,H*Math.exp(-Math.abs(v)/g0)*Math.max(0,1-(u/l)**2));}return h;};
  const alto=(x,z)=>{const a=F.map(f=>barra(x,z,f));return Math.max(...a)*0.85+(a[0]+a[1]+a[2])*0.1+pliegue(x,z)+0.008*Math.sin(x*9+q)*Math.sin(z*8+q*2);};
  // la orilla no quedó cuadrada: se recogió en unas partes y dos esquinas se doblaron
  const lado=(u,v)=>{const a=u*2-1,b=v*2-1,e=1-0.1*(1+Math.sin(b*4+q))*a*a-0.012*Math.sin(b*17+q),f=1-0.1*(1+Math.sin(a*3.4+q*2))*b*b-0.012*Math.sin(a*16+q*3),z=Math.pow(Math.abs(a*b),3);return [a*w*e*(1-0.04*z),b*wz*f*(1-0.04*z)];};
  const X=(u,v)=>{const [x,z]=lado(u,v),o=Math.max(Math.abs(u*2-1),Math.abs(v*2-1));return [x,y+0.014+alto(x,z)*(1-0.55*Math.pow(o,8)),z];};
  const tono=(u,v)=>{const [x,z]=lado(u,v),h=alto(x,z),o=Math.max(Math.abs(u*2-1),Math.abs(v*2-1)),bajo=Math.exp(-h/0.05),lomo=clamp(pliegue(x,z)/0.05,0,1);
    // el faldón va cosido alrededor; el barro se queda donde la tela toca el suelo
    return feSucio(cmul(k,(o>0.88?0.72:0.92)*(0.5+0.52*lomo)*(0.94+0.08*Math.sin(x*5+z*3+q))),clamp((o>0.88?0.45:0.62)*bajo*(0.75+0.25*Math.sin(x*4.1+q)*Math.sin(z*3.7+q))+0.22*Math.abs(Math.sin(x*6+z*2+q)),0,0.62));};
  // el rajo por donde se fue abajo: una fila de la malla que se abre al medio y se cierra en punta, en diagonal
  const j0=Math.round(n*r(0.3,0.65)),i0=Math.round(n*r(0.2,0.45)),ni=Math.round(n*0.36),md=(j0+0.5)/n,ancho=u=>{const t=(u*n-i0)/ni;return t<=0||t>=1?0:0.028*Math.sin(t*Math.PI)*(1+0.35*Math.sin(t*23+q));},
    G=(u,v)=>{const d=v-md,k=Math.abs(d)*n<0.6?Math.sign(d)*ancho(u)/2:Math.sign(d)*Math.max(ancho(u)/2,Math.abs(d));return clamp(md+k+0.07*Math.sin(u*6+q)*Math.sin(clamp(md+k,0,1)*Math.PI),0,1);},hoyo=(i,j)=>j===j0&&i>=i0&&i<i0+ni;
  gasMalla("fab",n,n,w*4.4,wz*4.4,(u,v)=>X(u,G(u,v)),(u,v)=>tono(u,G(u,v)),hoyo);
  // las patas: salen por la orilla, dobladas, con su zapata
  for(const [i,[a,b,h0,h1]] of F.entries()){const u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v),p=[a[0]-u/l*r(0.25,0.6),y+0.025,a[1]-v/l*r(0.25,0.6)],d=[a[0],y+h0+0.02,a[1]];aseg("met",p,d,0.021,m);aseg("met",d,[b[0],y+h1*0.8,b[1]],0.021,m);
    if(i<2)aseg("met",[p[0]-v/l*0.05,p[1],p[2]+u/l*0.05],[p[0]+v/l*0.05,p[1],p[2]-u/l*0.05],0.05,cmul(m,0.7));}
  const a=r(0,6.28),x=Math.cos(a)*w*1.02,z=Math.sin(a)*wz*1.02;aseg("met",[x,y+0.02,z],[x+Math.cos(a+1.2)*0.9,y+0.05,z+Math.sin(a+1.2)*0.9],0.013,m); // una varilla suelta al lado
}
