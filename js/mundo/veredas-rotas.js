/* Metrorunners · js/mundo/veredas-rotas.js — pastelones con relieve de verdad: los que levantaron las raíces de un árbol, los que cedieron en grupo y los que alguien sacó y dejó tirados.
   Calzan con la cuadrícula que dibuja el sombreado de VR_BAL (50 cm, por posición en el mundo): cada pieza va encima de su dibujo y lo tapa.
   Solo dibujo, sin choque: la parte más alta queda a menos de 10 cm. Va después de maipu-plaza-metro-base.js, que avisa los pisos de VR_BAL (vrotAnota). CONFIG.mundo.veredasRotas. Script clásico. */
"use strict";
const VROT={anota:true,G:new Map(),T:new Map(),n:0}; // anota: solo mientras se arma el mapa, no con las piezas de aquí
const VROT_L=0.5,VROT_K=(i,j)=>(i+4000)*8192+j+4000;
// un piso de pastelones recién puesto: polígono convexo [[x,y,z]…] parejo y su color
function vrotAnota(P,col){const y=P[0][1];if(P.some(p=>Math.abs(p[1]-y)>0.005))return;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[2]);d=Math.max(d,p[2]);}
  const q={P:P.map(p=>[p[0],p[2]]),y,col};for(let i=Math.floor(a/8);i<=Math.floor(b/8);i++)for(let j=Math.floor(c/8);j<=Math.floor(d/8);j++){const k=VROT_K(i,j);let l=VROT.G.get(k);if(!l)VROT.G.set(k,l=[]);l.push(q);}}
// hormigón corrido puesto encima de los pastelones: ahí no hay nada que levantar
function vrotCubre(P){if(SIN_DIBUJO||!VROT.anota)return;const X=P.map(p=>p[0]),Z=P.map(p=>p[2]),q={P:P.map(p=>[p[0],p[2]]),y:P[0][1]};for(let i=Math.floor(Math.min(...X)/8);i<=Math.floor(Math.max(...X)/8);i++)for(let j=Math.floor(Math.min(...Z)/8);j<=Math.floor(Math.max(...Z)/8);j++){const k=VROT_K(i,j);let l=VROT.T.get(k);if(!l)VROT.T.set(k,l=[]);l.push(q);}}
const vrotBajo=(x,z,y)=>{const l=VROT.T.get(VROT_K(Math.floor(x/8),Math.floor(z/8)));return !!l&&l.some(q=>q.y>y-0.004&&q.y<y+0.3&&pzDentro(q.P,x,z));};
// alto del piso duro en el punto, o null si ahí no hay baldosa ni hormigón
function vrotPiso(x,z){const l=VROT.T.get(VROT_K(Math.floor(x/8),Math.floor(z/8))),b=vrotEn(x,z);let y=b?b.y:null;if(l)for(const q of l)if((y===null||q.y>y)&&q.y<0.4&&pzDentro(q.P,x,z))y=q.y;return y;}
const vrotEn=(x,z)=>{const l=VROT.G.get(VROT_K(Math.floor(x/8),Math.floor(z/8)));return l&&l.find(q=>pzDentro(q.P,x,z))||null;};
// el pastelón entero (i,j) está en la vereda, y sin nada encima
function vrotLibre(i,j){const x=(i+0.5)*VROT_L,z=(j+0.5)*VROT_L,q=vrotEn(x,z);if(!q)return null;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const o=vrotEn(x+a*0.24,z+b*0.24);if(!o||vrotBajo(x+a*0.24,z+b*0.24,q.y)||Math.abs(o.y-q.y)>0.01)return null;}
  for(const b of qBoxes(x-0.3,x+0.3,z-0.3,z+0.3))if(b.x1>x-0.3&&b.x0<x+0.3&&b.z1>z-0.3&&b.z0<z+0.3&&b.y1>q.y+0.06&&b.y0<q.y+0.5)return null;return {x,z,y:q.y,col:q.col};}
// esquinas comidas, canto que no cae a plomo y, si está partido, una fractura con dientes. suelta: salió de su lugar, ya no calza con el dibujo del piso
function vrotLosa(q,alza,rx,rz,yaw,tono,mitad,suelta){
  const L=0.468,T=0.055,c=pzCol(q.col).map(v=>v*tono),w=mitad?L*0.5:L,sx=Math.sin(Math.max(Math.abs(rx),Math.abs(rz)))*w/2,R=aRand((Math.abs(q.x*911+q.z*577)|0)+5),r=(a,b)=>a+(b-a)*R(),y0=q.y+Math.max(0.004,alza+sx-T),W=w/2,D=L/2,A=[],dientes=()=>{for(let i=1;i<5;i++)A.push([W-r(0,0.035),-D+i*L/5+r(-0.02,0.02)]);};
  for(const [a,b,e] of [[-1,-1,0],[1,-1,1],[1,1,0],[-1,1,1]]){if(R()>(suelta?0.6:0.16)){A.push([a*W,b*D]);if(mitad&&a===1&&b===-1)dientes();continue;}
    const m=r(0.03,0.13),n=m*r(0.5,1.5),u=[a*W,b*(D-n)],v=[a*(W-Math.min(m,W*0.7)),b*D],k=[(u[0]+v[0])/2+a*m*0.12,(u[1]+v[1])/2+b*n*0.12];
    if(e){A.push(v);A.push(k,u);}else A.push(u,k,v);
    if(mitad&&a===1&&b===-1)dientes();}
  const ca=Math.cos(rx),sa=Math.sin(rx),cr=Math.cos(rz),sr=Math.sin(rz),C=Math.cos(yaw),S=Math.sin(yaw),P=(a,h,b)=>{const p=a*cr-h*sr,o=a*sr+h*cr,y=o*ca-b*sa,z=o*sa+b*ca;return [q.x+p*C+z*S,y0+y,q.z-p*S+z*C];};
  const cx=A.reduce((s,p)=>s+p[0],0)/A.length,cz=A.reduce((s,p)=>s+p[1],0)/A.length,n=A.length,M=A.map(p=>{const k=1-r(0.012,0.05);return [cx+(p[0]-cx)*k,cz+(p[1]-cz)*k];}),t=pzCol(dimc(0xf0e9da,tono)),t1=t.map(v=>v*0.55);
  pzP(suelta?"PZ_HOR":"VR_BAL",A.map(p=>P(p[0],T,p[1])).reverse(),c);
  for(let i=0;i<n;i++){const k=(i+1)%n,a=A[i],b=A[k],d=M[i],e=M[k];pzQ("PZ_HOR",P(a[0],T,a[1]),P(b[0],T,b[1]),P(e[0],0,e[1]),P(d[0],0,d[1]),0,null,[t,t,t1,t1]);} // son miles: un solo canto por lado
  VROT.n++;}
function veredasRotas(){
  const C=CONFIG.mundo.veredasRotas;if(SIN_DIBUJO||!C)return;const R=aRand(5107),r=(a,b)=>a+(b-a)*R(),ya=new Set(),tierra=(q,w)=>pzMancha(1,q.x+r(-0.05,0.05),q.y+0.002,q.z+r(-0.05,0.05),w,w,R()*6.283,dimc(0x2a231b,r(0.8,1.3)));
  VROT.anota=false;arbolesTazas();const pone=(i,j,f)=>{const k=VROT_K(i,j);if(ya.has(k))return;const q=vrotLibre(i,j);if(!q)return;ya.add(k);f(q);};
  const RA=[];
  // raíces: suben hacia el tronco y se ladean hacia afuera (azar propio por árbol: retocar uno no mueve a los demás)
  for(const a of ARB.L){const R=aRand(Math.round(Math.abs(a.x*31+a.z*17))+3),r=(a,b)=>a+(b-a)*R();if(R()>C.arboles||a.esp==="palma")continue;const Rr=r(1.9,3),n=Math.ceil(Rr/VROT_L),ci=Math.floor(a.x/VROT_L),cj=Math.floor(a.z/VROT_L),g0=R()*6.283;RA.push([a,g0,Rr]);
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const x=(ci+i+0.5)*VROT_L-a.x,z=(cj+j+0.5)*VROT_L-a.z,d=Math.hypot(x,z),g=Math.atan2(z,x),raiz=0.5+0.5*Math.cos(g*3+g0),u=1-d/(Rr*(0.65+0.45*raiz));if(u<0.05||R()<0.12||Math.max(Math.abs(x),Math.abs(z))<C.taza)continue; // la taza del árbol queda despejada
      pone(ci+i,cj+j,q=>{tierra(q,0.95);const t=Math.min(0.17,0.04+u*0.16)*(0.6+0.7*R()),alza=u*C.alto*(0.35+0.65*raiz);vrotLosa(q,alza,z/d*t+r(-0.03,0.03),-x/d*t+r(-0.03,0.03),r(-0.05,0.05),r(0.78,1.05));if(R()<0.16){const l=R()<0.5?-0.25:0.25,m=r(-0.2,0.2),e=R()<0.5;pzMata(q.x+(e?l:m),q.y-0.01,q.z+(e?m:l),r(0.16,0.3),r(0.1,0.26),R()<0.5?0x9aa06a:0xb8ad78);}});}} // el pasto nace en la junta
  // las raíces que hicieron eso: salen del tronco, cruzan la taza y se meten bajo los pastelones
  // (van aparte para no cambiar qué pieza se levanta)
  const hilo=(x,y,z,X,Y,Z,w,v,W)=>pzBarra("PZ_LON",[x,y,z],[X,Y,Z],w,dimc(0x6b5a48,0.7+W()*0.35),7,v);
  for(const [a,g0,Rr] of RA){const q=vrotEn(a.x+C.taza+0.3,a.z)||vrotEn(a.x-C.taza-0.3,a.z)||vrotEn(a.x,a.z+C.taza+0.3);if(!q)continue;const W=aRand(Math.round(Math.abs(a.x*19+a.z*23))+1);
    for(let k=0;k<3;k++){let g=(k*6.283-g0)/3+(W()-0.5)*0.3,x=a.x+Math.cos(g)*0.14,z=a.z+Math.sin(g)*0.14,y=q.y+0.13,w=0.085+W()*0.035;const n=7,l=Rr*0.98/n;for(let i=1;i<=n;i++){g+=(W()-0.5)*0.55;const t=i/n,X=x+Math.cos(g)*l,Z=z+Math.sin(g)*l,Y=q.y+(i*l<C.taza?0.115:0.1*(1-t)*(1-t)+0.035*(1-t))+(W()-0.5)*0.02,v=0.085*(1-t*0.8)*(0.8+W()*0.45);if(vrotPiso(X,Z)===null&&losaEn(X,Z)<=0)break;hilo(x,y,z,X,Y,Z,w,v,W);if(i*l<C.taza+l)hilo(x,q.y+0.03,z,X,q.y+0.03,Z,w,v,W); // hay tazas con la tierra a ras y otras 10 cm más altas: con cuerpo hasta abajo sirve en las dos
        if(i===3||i===5){let G=g+(k%2?1:-1)*(i===3?0.7:-0.8),a0=X,b0=Y,c0=Z,o=v*0.62;for(let m=0;m<3;m++){G+=(W()-0.5)*0.7;const a1=a0+Math.cos(G)*l*0.8,b1=q.y+0.022-m*0.018,c1=c0+Math.sin(G)*l*0.8,o1=o*0.62;if(vrotPiso(a1,c1)===null&&losaEn(a1,c1)<=0)break;hilo(a0,b0,c0,a1,b1,c1,o,o1,W);a0=a1;b0=b1;c0=c1;o=o1;}} // se abre en raicillas que se entierran
        x=X;y=Y;z=Z;w=v;}}}
  // grupos que cedieron, por toda la ciudad: se tantea en los pisos de vereda, más seguido donde hay más vereda
  const V=new Set();for(const l of VROT.G.values())for(const q of l)V.add(q);
  for(const q of V){let A=0;for(let i=0,j=q.P.length-1;i<q.P.length;j=i++)A+=q.P[j][0]*q.P[i][1]-q.P[i][0]*q.P[j][1];A=Math.abs(A)/2;let m=A/C.cada;m=(m|0)+(R()<m%1?1:0);
    for(;m>0;m--){const a=q.P[R()*q.P.length|0],b=q.P[R()*q.P.length|0],c=q.P[R()*q.P.length|0],s=R(),t=R()*(1-s),x=a[0]+(b[0]-a[0])*s+(c[0]-a[0])*t,z=a[1]+(b[1]-a[1])*s+(c[1]-a[1])*t;let i=Math.floor(x/VROT_L),j=Math.floor(z/VROT_L);
      const eje=R()*6.283,N=4+R()*8|0;let ult=null;for(let k=0;k<N;k++){pone(i,j,p=>{ult=p;tierra(p,0.95);if(k===1||k>4&&k%3===0){ // de aquí salió la que quedó tirada: un hoyo de tierra con cascotes
          const e=0.245,h=p.y+0.005,S=pzCol(dimc(0x5a4836,r(0.7,1)));pzPiso("VR_TIE",[[p.x-e,p.z+e],[p.x+e,p.z+e],[p.x+e,p.z-e],[p.x-e,p.z-e]],h,S);pzMancha(1,p.x-0.08,h,p.z-0.08,0.75,0.75,0,0x0e0c0a);for(let c=0;c<3;c++){const w=r(0.015,0.05);debrisChunk(R,p.x+r(-0.2,0.2),h-0.004,p.z+r(-0.2,0.2),w,w,w*0.7,dimc(0x8d8a80,r(0.5,0.95)),{k:5});}return;}const f=r(0.03,0.13);vrotLosa(p,r(0,0.018),Math.cos(eje)*f*(R()<0.75?1:-1),Math.sin(eje)*f*(R()<0.75?1:-1),r(-0.04,0.04),r(0.72,1.05));});if(R()<0.5)i+=R()<0.5?1:-1;else j+=R()<0.5?1:-1;}
      if(ult){const p={...ult,x:ult.x+r(-0.9,0.9),z:ult.z+r(-0.9,0.9)};if(vrotLibre(Math.floor(p.x/VROT_L),Math.floor(p.z/VROT_L))&&!ARB.L.some(a=>Math.abs(a.x-p.x)<C.taza+0.4&&Math.abs(a.z-p.z)<C.taza+0.4)){const yw=R()*3;pzMancha(1,p.x,p.y+0.003,p.z,0.8,0.8,yw,0x14110d);vrotLosa(p,0.055,r(-0.05,0.05),0,yw,r(0.8,1),R()<0.45,true);}
        for(let k=0;k<3;k++){const w=r(0.02,0.065);debrisChunk(R,ult.x+r(-0.7,0.7),ult.y-0.003,ult.z+r(-0.7,0.7),w,w*0.8,w*0.7,dimc(0x8d8a80,r(0.6,1.05)),{k:5});}}}}
  VROT.G.clear();VROT.T.clear();
}
