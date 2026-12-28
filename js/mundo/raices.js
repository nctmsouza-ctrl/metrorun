/* Metrorunners · js/mundo/raices.js — raíces a la vista en la taza de los árboles y montones de hojas con volumen contra un borde. Las raíces son una sola superficie lisa y nudosa que
   sale del tronco, medio enterrada: en baldosa siguen por debajo de los pastelones que levantaron; en hormigón se entierran antes de la solera. Las llama veredas-rotas.js.
   Solo dibujo; azar propio por árbol. Script clásico. */
"use strict";
// Q: puntos [x, y, z, radio] del eje; col: color [r,g,b]; W: azar. Tubo aplastado de 8 lados con vetas a lo largo
function raizTubo(Q,col,W){
  const S=[],n=Q.length,cr=(a,b,c,d,t)=>0.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  for(let i=0;i<n-1;i++){const a=Q[Math.max(0,i-1)],b=Q[i],c=Q[i+1],d=Q[Math.min(n-1,i+2)],m=b[3]>0.03?3:2;for(let k=0;k<m;k++)S.push([0,1,2,3].map(e=>cr(a[e],b[e],c[e],d[e],k/m)));}S.push(Q[n-1]);
  const K=8,x=Q[0][0],z=Q[0][2],B=bat("VR_TIE@v"+Math.floor((x+1200)/250)+"."+Math.floor((z+800)/250)),b0=B.n,g=[W()*6,W()*6],ve=[...Array(K)].map(()=>0.55+W()*0.6);let L=0;
  S.forEach((p,i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,ux=-dz/l,uz=dx/l;if(i)L+=Math.hypot(p[0]-S[i-1][0],p[2]-S[i-1][2]);
    for(let k=0;k<=K;k++){const A=(k%K)/K*6.2832,c=Math.cos(A),s=Math.sin(A),r=Math.max(0.004,p[3])*(1+0.13*Math.sin(A*3+g[0]+L*2.2)+0.1*Math.sin(L*17+g[1]+A)),v=ve[k%K]*(0.8+0.25*Math.sin(L*23+k*2.1+g[0]))*(s<0.1?0.5:1);
      pzV(B,[p[0]+ux*c*r*1.15,p[1]+s*r*0.85,p[2]+uz*c*r*1.15],[ux*c,s,uz*c],k*0.09,L*0.3,col.map(q=>q*v));}});
  const w=K+1;for(let i=0;i<S.length-1;i++)for(let k=0;k<K;k++){const a=b0+i*w+k,c=a+w;B.idx.p3(a,c,a+1);B.idx.p3(a+1,c,c+1);}B.n+=S.length*w;
}
// las raíces de un árbol. q: piso de baldosa vecino o null; g0: hacia dónde apuntan; Rr: hasta dónde llegan; taza: medio lado despejado
function raicesArbol(a,y,g0,Rr,taza){
  const W=aRand(Math.round(Math.abs(a.x*19+a.z*23))+1),b=clamp(a.h*0.032,0.12,0.42),col=pzCol({platano:0xa39880,otono:0x8c7d68,seco:0x8f8778}[a.esp]||0x75634f).map((v,i)=>v*[1.12,0.88,0.92][i]),n=9; // el sombreado de la tierra tira a verde
  for(let k=0;k<4;k++){const lejos=k<3,l=(lejos?Rr*0.98:0.75)/n;let g=(lejos?(k*6.283-g0)/3:g0+W()*6.283)+(W()-0.5)*0.4,x=a.x,z=a.z,w=b*(0.34+W()*0.16)*(lejos?1:0.7);const Q=[[x,y+0.24,z,w*1.3]];
    for(let i=1;i<=n;i++){g+=(W()-0.5)*0.7;const X0=x,Z0=z;x+=Math.cos(g)*l;z+=Math.sin(g)*l;const t=i/n,fuera=vrotPiso(x+Math.cos(g)*0.14,z+Math.sin(g)*0.14)===null||Math.max(Math.abs(x-a.x),Math.abs(z-a.z))>taza*0.5&&!vrotEn(x,z)||vrotBajo(x,z,y)&&i*l>taza*0.55,r=w*(1-t*0.82)*(0.85+W()*0.35);
      if(fuera){const u=Q[Q.length-1];if(i>1){u[1]-=u[3]*0.45;u[3]*=0.75;}Q.push([X0+(x-X0)*0.55,y-0.05,Z0+(z-Z0)*0.55,r*0.35]);break;} // se entierra antes de llegar a la solera o al hormigón
      Q.push([x,y+(i*l>taza?0.012-r*0.4:Math.max(0.02,0.1*(1-t)*(1-t)+0.02))+(W()-0.5)*0.03*(1-t),z,r]);
      if((i===3||i===5)&&lejos){let G=g+(k%2?1:-1)*(i===3?0.7:-0.8),X=x,Z=z,o=r*0.6;const H=[[X,Q[i][1],Z,o]];for(let m=1;m<4;m++){G+=(W()-0.5)*0.8;X+=Math.cos(G)*l*0.8;Z+=Math.sin(G)*l*0.8;o*=0.65;if(vrotPiso(X,Z)===null||!vrotEn(X,Z)&&Math.max(Math.abs(X-a.x),Math.abs(Z-a.z))>taza*0.5)break;H.push([X,y+0.045-m*0.022,Z,o]);}if(H.length>1){const u=H[H.length-1];H.push([u[0]+Math.cos(G)*0.05,y-0.05,u[2]+Math.sin(G)*0.05,0.006]);raizTubo(H,col,W);}}}
    raizTubo(Q,col,W);}
}
/* hojas amontonadas contra un borde vertical: del punto p al q [x,z], hacia n [x,z], sobre el alto y; d: cuánto se aleja, h: cuánto sube. Capas inclinadas que se cruzan, más altas al medio */
function hojasContra(p,q,n,y,d,h,W){
  const L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<0.25)return;const m=Math.max(2,Math.round(L/0.6)),alto=[...Array(m+1)].map((_,i)=>Math.sin(Math.PI*(0.12+0.76*i/m))*(0.55+W()*0.6));
  for(let c=0;c<2;c++)for(let i=0;i<m;i++){const D=d*(c?0.5:0.85)*(0.8+W()*0.4),e=c?1.35:0.8,P=(k,o,s)=>{const t=clamp(k/m,0,1);return [p[0]+(q[0]-p[0])*t+n[0]*o,y+s,p[1]+(q[1]-p[1])*t+n[1]*o];},f=W()<0.5,w=L/m/2.1,v=D/2.1,u0=(f?0.5:0)+W()*Math.max(0,0.5-w),v0=W()*Math.max(0,0.5-v),t=(0.62+W()*0.38)*255|0;
    pzQ("PZ_HJR",P(i,0,h*e*alto[i]+0.012),P(i,D,0.014+c*0.006),P(i+1,D,0.014+c*0.006),P(i+1,0,h*e*alto[i+1]+0.012),t<<16|(t*0.94|0)<<8|(t*0.84|0),[[u0,v0+v],[u0,v0],[u0+w,v0],[u0+w,v0+v]]);HJR.n++;}
}
