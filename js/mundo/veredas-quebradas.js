/* Metrorunners · js/mundo/veredas-quebradas.js — hormigón corrido que se levantó y se partió: pedazos con espesor, ladeados, con tierra y gravilla entre medio, y grietas largas que salen de ahí
   con la maleza creciendo en hilera. Usa los paños que orPlano avisa (vrotCubre, veredas-rotas.js). Solo dibujo, sin choque: nada sube más de 8 cm. CONFIG.mundo.veredasQuebradas.
   Va junto con el hormigón de veredas-radier.js (CONFIG.mundo.radier): sobre el antiguo los pedazos no calzan de color. Script clásico. */
"use strict";
// recorta el polígono P [[x,z]…] dejando el lado donde (p-o)·n < 0
function quebCorta(P,ox,oz,nx,nz){const S=[],d=p=>(p[0]-ox)*nx+(p[1]-oz)*nz;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],u=d(a),v=d(b);if(u<=0)S.push(a);if(u<0&&v>0||u>0&&v<0){const t=u/(u-v);S.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}return S;}
const quebSolo=(x,z,y,r)=>{for(const b of qBoxes(x-r,x+r,z-r,z+r))if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r&&b.y1>y+0.05&&b.y0<y+1.6)return false;return true;};
// hormigón parejo en el punto, a la altura y
const quebPiso=(x,z,y)=>{const v=vrotPiso(x,z);return v!==null&&Math.abs(v-y)<0.012&&vrotBajo(x,z,y);};
// un quiebre con centro en x, z; rx, rz: medio largo y medio ancho; g: giro; c: color del paño
function quebrada(x,z,y,rx,rz,g,c,R){
  const r=(a,b)=>a+(b-a)*R(),C=Math.cos(g),S=Math.sin(g),en=(a,b)=>[x+a*C-b*S,z+a*S+b*C],O=[],m=11;
  for(let i=0;i<m;i++){const a=i/m*6.2832+r(-0.15,0.15),k=r(0.86,1.05);O.push([Math.cos(a)*rx*k,Math.sin(a)*rz*k]);}
  // la tierra que quedó a la vista
  const T=O.flatMap((p,i)=>{const o=O[(i+1)%m];return [0,0.35,0.7].map(t=>{const k=t?r(0.9,1.04):r(0.95,1.03),q=en((p[0]+(o[0]-p[0])*t)*k,(p[1]+(o[1]-p[1])*t)*k);return [q[0],y+0.011,q[1]];});}).reverse(),t0=pzCol(dimc(0x6b5540,r(0.7,0.95)));pzP("VR_TIE",T,t0);
  const n=Math.round(clamp(rx*rz*6.5,6,15)),P=[...Array(n)].map((_,i)=>{const a=i*2.4+r(-0.4,0.4),k=Math.sqrt((i+0.4)/n)*0.92;return [Math.cos(a)*rx*k,Math.sin(a)*rz*k];}),falta=R()<0.75?R()*3|0:-1;
  P.forEach((s,i)=>{let A=O;P.forEach((o,j)=>{if(j!==i&&A.length){const dx=o[0]-s[0],dz=o[1]-s[1],l=Math.hypot(dx,dz);A=quebCorta(A,(s[0]+o[0])/2-dx/l*0.013,(s[1]+o[1])/2-dz/l*0.013,dx/l,dz/l);}});
    if(A.length<3)return;const k=Math.min(1,Math.hypot(s[0]/rx,s[1]/rz));
    if(i===falta||R()<0.08){for(let e=0;e<7;e++){const q=en(s[0]+r(-0.16,0.16),s[1]+r(-0.16,0.16)),w=r(0.015,0.06);debrisChunk(R,q[0],y+0.002,q[1],w,w*0.9,w*0.7,dimc(0x9a9488,r(0.55,0.95)),{k:5});}return;}
    // cada canto, quebrado: un punto extra corrido hacia adentro
    const B=[];A.forEach((p,e)=>{const q=A[(e+1)%A.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);B.push(p);if(l>0.2){const f=r(0.3,0.7),h=r(0.004,0.03),mx=p[0]+(q[0]-p[0])*f,mz=p[1]+(q[1]-p[1])*f,L=Math.hypot(mx-s[0],mz-s[1])||1;B.push([mx-(mx-s[0])/L*h,mz-(mz-s[1])/L*h]);}});
    // se alza hacia el medio y muere a ras en la orilla
    const alza=0.024+(1-k)*r(0.03,0.065),ix=(1-k*0.4)*r(-0.07,0.07)-s[0]/rx*0.07*k,iz=(1-k*0.4)*r(-0.07,0.07)-s[1]/rz*0.07*k,H=p=>y+clamp(alza+(p[0]-s[0])*ix+(p[1]-s[1])*iz,0.015,0.085),v=r(0.9,1.06),a=c.map(q=>q*v),b=[0.5,0.46,0.4].map(q=>q*v),b1=b.map(q=>q*0.45);
    const D=B.map(p=>{const q=en(p[0],p[1]);return [q[0],H(p),q[1]];}),N=D.length;pzP("VR_RAD",[...D].reverse(),a);
    for(let e=0;e<N;e++){const p=D[e],q=D[(e+1)%N];pzQ("PZ_HOR",q,p,[p[0],y+0.002,p[2]],[q[0],y+0.002,q[2]],0,null,[b,b,b1,b1]);}
  });
  pzMancha(1,x,y+0.006,z,rx*2.5,rz*2.5,-g,0x1a1510);
  // matas en las ranuras: a medio camino entre dos pedazos vecinos
  for(let i=0;i<4;i++){const s=P[R()*n|0];let o=null,d=9;for(const e of P){const l=e===s?9:Math.hypot(e[0]-s[0],e[1]-s[1]);if(l<d){d=l;o=e;}}const q=en((s[0]+o[0])/2,(s[1]+o[1])/2);pzMata(q[0],y+0.01,q[1],r(0.2,0.42),r(0.12,0.3),R()<0.55?0x9aa06a:0xb8ad78);}
  // migas y arena alrededor: el corte no termina en seco
  for(let i=0;i<16;i++){const a=R()*6.283,k=r(0.88,1.25),q=en(Math.cos(a)*rx*k,Math.sin(a)*rz*k),w=r(0.008,0.032);debrisChunk(R,q[0],y,q[1],w,w*0.9,w*0.7,dimc(0x9a9488,r(0.5,0.9)),{k:4});}
  return en;
}
// una grieta abierta que parte en x, z hacia g: cinta de tierra oscura que se angosta, con matas chicas en hilera
function quebGrieta(x,z,y,g,L,R){
  const r=(a,b)=>a+(b-a)*R(),n=Math.max(4,Math.round(L/0.24)),I=[],D=[];let G=g;
  for(let i=0;i<=n;i++){if(!quebPiso(x,z,y)||!quebSolo(x,z,y,0.05))break;const w=(0.022+R()*0.02)*(1-i/n*0.85)+0.003,nx=-Math.sin(G),nz=Math.cos(G);I.push([x+nx*w,y+0.012,z+nz*w]);D.push([x-nx*w,y+0.012,z-nz*w]);
    if(R()<0.42&&i<n*0.85)pzMata(x,y,z,r(0.1,0.24),r(0.07,0.2)*(1-i/n*0.5),R()<0.6?0x93a068:0xb8ad78);
    G+=(R()-0.5)*1.5;G+=(g-G)*0.25;x+=Math.cos(G)*L/n;z+=Math.sin(G)*L/n;}
  const c=pzCol(0x3a2f24);for(let i=0;i+1<I.length;i++)pzQ("VR_TIE",I[i],I[i+1],D[i+1],D[i],c);
}
function veredasQuebradas(){
  const C=CONFIG.mundo.veredasQuebradas;if(SIN_DIBUJO||!C||!RAD.on)return;const V=new Set();for(const l of VROT.T.values())for(const q of l)V.add(q);const az=PZM.R,H=[];let n=0;
  for(const q of V){if(q.y<0.1||q.y>0.3)continue;const X=q.P.map(p=>p[0]),Z=q.P.map(p=>p[1]),a=Math.hypot(X[1]-X[0],Z[1]-Z[0]),b=Math.hypot(X[3]-X[0],Z[3]-Z[0]);if(Math.min(a,b)<1.7)continue;
    const R=aRand((Math.abs(X[0]*41+Z[0]*67)|0)+7),r=(e,f)=>e+(f-e)*R();if(R()>a*b/C.cada)continue;PZM.R=R;
    // se parte desde una junta: el centro cae cerca de un borde del paño
    for(let k=0;k<4;k++){const e=R()*4|0,t=r(0.2,0.8),d=r(0.1,0.32),cx=(X[0]+X[2])/2,cz=(Z[0]+Z[2])/2,bx=lerp(X[e],X[(e+1)%4],t),bz=lerp(Z[e],Z[(e+1)%4],t),x=lerp(bx,cx,d),z=lerp(bz,cz,d),rx=r(0.75,1.5),rz=rx*r(0.5,0.8),g=Math.atan2(Z[(e+1)%4]-Z[e],X[(e+1)%4]-X[e])+r(-0.5,0.5);
      if(H.some(h=>Math.hypot(h[0]-x,h[1]-z)<4)||ARB.L.some(o=>Math.abs(o.x-x)<rx+1.2&&Math.abs(o.z-z)<rx+1.2)||!quebSolo(x,z,q.y,rx*0.85))continue;
      let ok=true;for(let i=0;i<8&&ok;i++){const w=i*0.785,u=Math.cos(w)*rx*1.06,v=Math.sin(w)*rz*1.06;ok=quebPiso(x+u*Math.cos(g)-v*Math.sin(g),z+u*Math.sin(g)+v*Math.cos(g),q.y);}if(!ok)continue;
      const c=q.col?(typeof q.col==="number"?pzCol(q.col):q.col):[0.56,0.54,0.49];const en=quebrada(x,z,q.y,rx,rz,g,[c[0]*0.92*C.tono,c[1]*0.9*C.tono,c[2]*0.85*C.tono],R);H.push([x,z]);n++;
      for(let i=0,m=2+(R()*2|0);i<m;i++){const w=i*6.283/m+r(-0.5,0.5),p=en(Math.cos(w)*rx*0.95,Math.sin(w)*rz*0.95);quebGrieta(p[0],p[1],q.y,g+w,r(1.4,3.6),R);}
      break;}}
  PZM.R=az;VROT.q=n;VROT.H=H;
}
