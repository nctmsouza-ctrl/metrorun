/* Metrorunners · js/mundo/interior-detalle.js — cosas botadas dentro de todos los edificios: papeles, yeso, cartones y ropa en el piso vacío; latas, libros y vasos
   sobre mesas y mesones. Último paso del armado de un interior (duGen): mira la geometría ya hecha, busca pisos y cubiertas despejadas y pone ahí montones de
   menudencias.js, en el mismo lote del piso que los sostiene, para que se oculten y se borren con él. Solo se ve: no choca. Script clásico. */
"use strict";
const IDET={bloques:0,vacios:0,puestos:0,mesas:0,merca:0,locales:[]}; // cuadros de piso mirados, los que no tenían nada y los que recibieron algo: lo lee tests/visual.js
const IDET_CASA=["casa1","casa2","casa3","casa4","casa5","casa6","casa7"],IDET_MESA=["mesa1","mesa2","mesa3","mesa4","mesa5"],IDET_BARATO=["casa2","casa5","casa6"],IDET_NO=/^(glass|lamp|mugre|gfake|hoja|bas|prop.*|memb|zinc|teja)$/;
function* interiorDetalle(u){
  if(SIN_DIBUJO)return;const C=CONFIG.mundo.interior,S=u.S,E=0.25,T=new Map(),K=(i,j)=>i*65536+j,X0=Math.floor(u.x0)-2,Z0=Math.floor(u.z0)-2;let cuenta=0;
  // 1. caras que miran hacia arriba, en una grilla de 25 cm: por celda, sus alturas y en qué trozo del edificio están
  for(const key in S.B){const B=S.B[key];if(!B.nv||IDET_NO.test(B.k))continue;const p=B.p.a,n=B.n.a,I=B.i.a,N=B.i.n,ch=B.ch||"";
    for(let t=0;t<N;t+=3){if(++cuenta>5000){cuenta=0;yield;}const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;if(n[a+1]<0.95||Math.abs(p[a+1]-p[b+1])+Math.abs(p[a+1]-p[c+1])>0.004)continue;
      const ax=(p[a]-X0)/E,az=(p[a+2]-Z0)/E,bx=(p[b]-X0)/E,bz=(p[b+2]-Z0)/E,cx=(p[c]-X0)/E,cz=(p[c+2]-Z0)/E,D=(bx-ax)*(cz-az)-(bz-az)*(cx-ax);if(Math.abs(D)<0.2)continue;const y=p[a+1];
      const i0=Math.ceil(Math.min(ax,bx,cx)-0.5),i1=Math.floor(Math.max(ax,bx,cx)-0.5),j0=Math.ceil(Math.min(az,bz,cz)-0.5),j1=Math.floor(Math.max(az,bz,cz)-0.5);if(i0<0||j0<0)continue;cuenta+=(i1-i0+1)*(j1-j0+1)>>3;
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i+0.5,z=j+0.5,s=((x-ax)*(cz-az)-(z-az)*(cx-ax))/D,q=((bx-ax)*(z-az)-(bz-az)*(x-ax))/D;if(s<-1e-6||q<-1e-6||s+q>1+1e-6)continue;const k=K(i,j);let l=T.get(k);if(!l)T.set(k,l=[]);if(!l.some(h=>Math.abs(h[0]-y)<0.01))l.push([y,ch]);}}}
  yield;
  // 2. lo que estorba: choques del interior y los que ya están en el mapa (muros, muebles de saqueo)
  const G=new Map();for(const b of u.cols){if(b.y1-b.y0<0.12)continue;for(let i=Math.floor(b.x0);i<=Math.floor(b.x1);i++)for(let j=Math.floor(b.z0);j<=Math.floor(b.z1);j++){const k=K(i-X0,j-Z0);let l=G.get(k);if(!l)G.set(k,l=[]);l.push(b);}}
  yield;
  const libre=(x,z,y,r,h)=>{const toca=b=>b.y1>y+0.06&&b.y0<y+h&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=G.get(K(Math.floor(x)+i-X0,Math.floor(z)+j-Z0));if(l&&l.some(toca))return false;}for(const b of qBoxes(x-r,x+r,z-r,z+r))if(toca(b))return false;return true;};
  const alto=(i,j,y)=>{const l=T.get(K(i,j));return !!l&&l.some(h=>Math.abs(h[0]-y)<0.015);},sobre=(i,j,y,h)=>{const l=T.get(K(i,j));return !!l&&l.some(q=>q[0]>y+0.02&&q[0]<y+h);};
  const R=aRand(((u.x0*31+u.z0*17)|0)*2+7),BL=new Map(),MS=[];let tris=0;
  // 3. pisos (techo a más de 1,9 m) por cuadros de 2 m, y cubiertas entre 40 cm y 1,2 m sobre un piso
  const n=Math.round(C.bloque/E);cuenta=0;
  for(const [k,l] of T){if(++cuenta>1500){cuenta=0;yield;}const i=Math.floor(k/65536),j=k%65536;l.sort((a,b)=>a[0]-b[0]);
    for(let q=0;q<l.length;q++){const [y,ch]=l[q],arriba=q+1<l.length?l[q+1][0]-y:9,abajo=q?y-l[q-1][0]:9;
      if(abajo>0.4&&abajo<1.25&&arriba>0.3&&q&&!(q>1&&l[q-1][0]-l[q-2][0]<1.5)){if(alto(i+1,j,y)&&alto(i,j+1,y)&&alto(i+1,j+1,y))MS.push([X0+(i+1)*E,Z0+(j+1)*E,y,ch]);continue;}
      if(q&&abajo<1.9)continue;const b=Math.floor(i/n)+"."+Math.floor(j/n)+"."+Math.round(y*4);let o=BL.get(b);if(!o)BL.set(b,o={L:[],y,ch,n:0,hay:0});o.n++;if(arriba<1.9){if(arriba>0.03)o.hay++;continue;}if(alto(i+1,j,y)&&alto(i-1,j,y)&&alto(i,j+1,y)&&alto(i,j-1,y))o.L.push([X0+(i+0.5)*E,Z0+(j+0.5)*E]);}}
  yield;
  const pon=(k,x,y,z,g,ch)=>{const M=mndMonton(k),luz=fondoLuz(S.locales,x,z,y),c=Math.cos(g),s=Math.sin(g);ACH=ch;const B=abat("bas"),b0=B.nv,N=M.p.length;for(let i=0,q=0;i<N;i+=3,q+=2){B.p.p3(x+M.p[i]*c+M.p[i+2]*s,y+0.004+M.p[i+1],z-M.p[i]*s+M.p[i+2]*c);B.n.p3(M.n[i]*c+M.n[i+2]*s,M.n[i+1],-M.n[i]*s+M.n[i+2]*c);B.uv.p2(M.u[q],M.u[q+1]);B.c.p3(M.c[i]*luz,M.c[i+1]*luz,M.c[i+2]*luz);}
    for(let i=0;i<M.i.length;i+=3)B.i.p3(b0+M.i[i],b0+M.i[i+1],b0+M.i[i+2]);B.nv+=N/3;tris+=M.i.length/3;};
  // locales a la calle: primero su mercadería, donde el montón entero tenga piso libre
  const usados=new Set(),entra=(k,x,z,y,g)=>{const [L,F]=MND_MONTON[k],c=Math.cos(g),s=Math.sin(g),V=[];let ch=null;for(let a=-L;a<=L+0.01;a+=L/3)for(let b=-F;b<=F+0.01;b+=F/2){const px=x+a*c+b*s,pz=z-a*s+b*c,i=Math.floor((px-X0)/E),j=Math.floor((pz-Z0)/E),k2=K(i,j),l=T.get(k2),h=l&&l.find(q=>Math.abs(q[0]-y)<0.02);if(!h||usados.has(k2)||sobre(i,j,y+0.02,1.2))return null;V.push(k2);ch=h[1];}
    if(!libre(x,z,y,F,1))return null;for(const v of V)usados.add(v);return ch;};
  // donde estuvo una pieza de misión el piso queda despejado: ahí se leen su huella y por dónde la sacaron (piezas-huella.js)
  for(const id in PZA_.lista)for(const q of PZA_.lista[id].lugares)if(q.x>u.x0&&q.x<u.x1&&q.z>u.z0&&q.z<u.z1){const g=q.giro||0,r=C.huella,x=q.x+Math.sin(g)*r[1],z=q.z+Math.cos(g)*r[1];for(let a=-r[0];a<=r[0];a+=E)for(let b=-r[0];b<=r[0];b+=E)if(a*a+b*b<=r[0]*r[0])usados.add(K(Math.floor((x+a-X0)/E),Math.floor((z+b-Z0)/E)));}
  IDET.merca+=fondoMerca(S.locales,entra,pon);if(S.locales)utSuelta(S.locales,entra);if(S.locales)IDET.locales.push(...S.locales);yield;
  const W=[...BL.values()].filter(o=>o.n>=n*n*0.45&&o.L.length>6),cabe=k=>Math.min(1,C.tope*0.75/(1+W.length*C.piso*k)),CASA=cabe(260)<1?IDET_BARATO:IDET_CASA,raro=cabe(CASA===IDET_CASA?260:165);cuenta=0; // un edificio enorme lleva las piezas más livianas
  for(const o of W){if(++cuenta>15){cuenta=0;yield;}IDET.bloques++;if(o.hay>1)continue;IDET.vacios++;if(R()>C.piso*raro)continue;
    for(let q=0;q<7;q++){const [x,z]=o.L[R()*o.L.length|0],i=Math.floor((x-X0)/E),j=Math.floor((z-Z0)/E);let ok=true;for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])if(!alto(i+a,j+b,o.y)||sobre(i+a,j+b,o.y,1.2)){ok=false;break;}
      if(!ok||usados.has(K(i,j))||!libre(x,z,o.y,0.34,1))continue;pon(CASA[R()*CASA.length|0],x,o.y,z,R()*6.2832,o.ch);IDET.puestos++;break;}}
  yield;
  // cubiertas: a lo más una cosa cada 70 cm
  const P=new Set(),m=Math.min(1,C.tope*0.25/(1+MS.length*0.12*90));cuenta=0;for(const [x,z,y,ch] of MS){if(++cuenta>120){cuenta=0;yield;}if(R()>C.mesa*m||tris>C.tope)continue;const i=Math.round((x-X0)/E),j=Math.round((z-Z0)/E);if(P.has(K(i>>1,j>>1)+"|"+Math.round(y*3)))continue;if([[0,0],[-1,0],[0,-1],[-1,-1]].some(([a,b])=>sobre(i+a,j+b,y,0.35)))continue;
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)P.add(K((i>>1)+a,(j>>1)+b)+"|"+Math.round(y*3));IDET.mesas++;pon(IDET_MESA[R()*IDET_MESA.length|0],x,y,z,R()*6.2832,ch);}
  ACH="";
}
