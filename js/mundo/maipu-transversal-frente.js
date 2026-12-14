/* Metrorunners · js/mundo/maipu-transversal-frente.js — antejardines, rejas, árboles, postes y cables de la vereda oriente de Primera Transversal (Maipú real).
   Marcos: a = metros al oriente desde el eje de la calle, b = metros al sur desde el norte de cada tramo. Script clásico. */
"use strict";
const PT_T=[[[400,-104.2],[394.2,-28.2]],[[406.5,-178.1],[400,-104.2]],[[417,-290.7],[406.5,-178.1]]].map(([p,q])=>({X:p[0],Z:p[1],G:Math.atan2(p[0]-q[0],q[1]-p[1]),L:Math.hypot(q[0]-p[0],q[1]-p[1])}));
const ptW=(T,a,b)=>{const c=Math.cos(T.G),s=Math.sin(T.G);return [T.X+a*c-b*s,T.Z+a*s+b*c];};
// la franja entre la solera y la vereda es de esta cuadra: sin árboles sueltos del mapa general
for(const T of PT_T)for(let b=0;b<T.L;b+=8){const p=ptW(T,3.6,b),q=ptW(T,8.2,b+8);LJ_SIN.push([Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[1],q[1])]);}
function transversalFrente(){PT_T.forEach((T,i)=>estEn("@pt"+i,T.X,T.Z,T.G,()=>ptTramo(T,i)));estEn("@pt0",402,-28.5,-0.03,ptEsquina);}
function ptSeto(T,a0,b0,a1,b1,h,R,k){const L=Math.hypot(a1-a0,b1-b0),n=Math.round(L/0.8);for(let i=0;i<n;i++){const t=(i+0.5)/n,p=ptW(T,lerp(a0,a1,t)+(R()-0.5)*0.2,lerp(b0,b1,t));pzMata(p[0],0.15,p[1],1.2+R()*0.3,h*(0.8+R()*0.35),cmulHex(k,0.85+R()*0.3));}}
const cmulHex=(h,f)=>{const c=x=>Math.min(255,Math.round(x*f));return c(h>>16&255)<<16|c(h>>8&255)<<8|c(h&255);};
// murete con reja encima, de b0 a b1 sobre la línea de los sitios
function ptCerco(a,b0,b1,m,h,k,kr,R){orBC("stuc",a-0.08,b0,a+0.08,b1,0.1,0.15+m,k);for(const b of [b0,b1-0.28])orBC("stuc",a-0.14,b,a+0.14,b+0.28,0.1,0.15+m+h+0.1,k);if(h>0.2)caReja([[a,b0+0.3],[a,b1-0.3]],m+h,R,kr,0.15,0.05);}
function ptTramo(T,i){const R=aRand(6301+i),B=BC.blanco,N=C3(0x24262a),Y=0.15,W=8.3,lv=PZ_LEVE,arb=(a,b,h,t)=>{const p=ptW(T,a,b);pzArbol(p[0],p[1],h,t,Y+0.004,6310+i*40+(b|0));};PZ_LEVE=true;
  // pasto y tierra entre la solera y la vereda, por pedazos
  for(let b=2;b<T.L-8;b+=9.5){if(R()<0.25)continue;const l=5+R()*3;pzPiso("G",[[3.9,b],[6,b],[6,b+l],[3.9,b+l]].map(p=>ptW(T,...p)),Y+0.02,[0x6f6a44,0x7a6a4c,0x66703e][b*7%3|0]);for(let j=0;j<5;j++){const p=ptW(T,4.2+R()*1.5,b+R()*l);pzMata(p[0],Y,p[1],0.5+R()*0.5,0.2+R()*0.3,0x66763c);}}
  if(i===0){ // de las casas del medio a 5 de Abril
    ptCerco(W,11.5,19.5,0.8,0.7,C3(0xd4d0c4),C3(0x8a8460),R);caReja([[W,20],[W,27.5]],1.9,R,C3(0xc4c4c0),Y,0.08);caReja([[W,28.4],[W,32]],1.9,R,N,Y,0);ptCerco(W,32.4,40.5,0.7,0,C3(0xd4d0c4),N,R);ptSeto(T,W+0.9,33,W+0.9,40,1.6,R,0x3f5c34);ptSeto(T,W+0.8,12,W+0.8,19,1.5,R,0x46623a);
    // patio de la oficina: muro de ladrillo al fondo y marco negro en la entrada
    orBC("brick",W+6,41.2,W+6.2,50.6,0.1,2.3,C3(0x8e7a6c));orB("zinc",W+5.98,41.2,W+6.22,50.6,2.3,2.8,C3(0x8c8e8c));caReja([[W,41.2],[W,44]],1.8,R,N,Y,0);for(const b of [44.4,49.2])orBC("met",W-0.08,b,W+0.08,b+0.16,0.1,2.6,N);orB("met",W-0.06,44.4,W+0.06,49.36,2.45,2.6,N);ptSeto(T,W+0.7,41.5,W+0.7,43.8,1,R,0x3f5c34);
    arb(5,35,5.5,1);arb(5.2,12,5,2);arb(W+3.4,14.5,5.5,0);arb(W+2.6,36,6,0);arb(W+3.2,23,4.5,0);const p=ptW(T,W+2.2,25.2);pzPalma(p[0],p[1],3.2,Y,6391);}
  else if(i===1){ // de Capitán Viel a la tienda turquesa
    // rampa y baranda blanca del centro de atención
    for(const a of [4.2,5.9])for(const u of [0.5,0.95])aseg("met",[a,Y+u,56],[a,Y+u,59.4],0.045,B);for(const a of [4.2,5.9])for(const b of [56,57.7,59.4]){aseg("met",[a,Y,b],[a,Y+0.95,b],0.05,B);orCol(a-0.04,b-0.04,a+0.04,b+0.04,Y,Y+0.95);}
    caReja([[4,61.5],[4,68]],1,R,C3(0x2f4a3c),Y,0);for(const b of [7,9.4,13,15.6])ptSeto(T,5.4,b,5.4,b+1,1.1,R,0x6a5a3c);ptSeto(T,5,33.5,5,37,1,R,0x56703a);
    // par de postes con el transformador
    orBC("met",4.4,36.2,5,38.2,5.6,6.6,C3(0xb0b2ae));for(const b of [35.9,38.2]){acylL("conc",4.7,Y,b+0.15,0.16,8.6,8,C3(0xb4b0a4),true);orCol(4.54,b-0.01,4.86,b+0.31,Y,8);}orB("met",4.6,35.8,4.8,38.6,5.45,5.6,BC.grisO);
    arb(5.1,9.8,7,0);arb(5,66.5,6,2);arb(5.2,72,7,0);arb(W+0.9,27.4,5,0);}
  else{ // de Blanco Encalada a Capitán Viel
    for(const [p,q] of [[-6.5,-3],[2.5,7]])caReja([[W-1.6,p],[W-1.6,q]],1.3,R,C3(0xc4c4c0),Y,0.1);ptCerco(W,13,19.5,0.7,0.7,C3(0x8a5a48),N,R);caReja([[W,20],[W,25]],1.9,R,N,Y,0.05);
    ptCerco(W,34,42,0.9,0,C3(0xd6d2c6),N,R);for(const b of [34.2,37.8,41.6])orBC("stuc",W+1.8,b,W+2.05,b+0.25,0.1,2.5,C3(0xd6d2c6));suAlero("zinc",[[W-0.1,2.5,34],[W-0.1,2.5,42],[W+2.2,2.75,42],[W+2.2,2.75,34]].reverse(),C3(0x8f4a38));caReja([[W,42.4],[W,46]],1.8,R,N,Y,0);ptCerco(W,46.4,56,0.7,0.6,C3(0xd6d2c6),N,R);ptCerco(W,57,66,0.6,0.9,C3(0xc8c0ae),N,R);ptSeto(T,W+0.8,47,W+0.8,55.6,1.3,R,0x46623a);ptSeto(T,5.2,30,5.2,35,1.3,R,0x3f5c34);
    // cerco de la casa de teja: reja negra y portón de listones
    caReja([[W,82],[W,88.5]],1.9,R,N,Y,0);for(let j=0;j<14;j++)if(R()>0.1)orB("wood",W-0.03,89+j*0.42,W+0.03,89.34+j*0.42,Y+0.05,Y+1.85,cmul(C3(0x9a6a3c),0.8+R()*0.35));orCol(W-0.05,89,W+0.05,94.9,Y,Y+1.9);
    arb(5.1,84,7.5,0);arb(5.2,91,7.5,0);arb(W+3,85,6,0);}
  PZ_LEVE=lv;
  // postes propios con cruceta y cuatro cables que cuelgan; uno cortado por tramo
  const P=[];for(let b=3;b<T.L;b+=(T.L-6)/Math.round(T.L/30))P.push(b);P.forEach((b,j)=>{if(i===1&&Math.abs(b-37)<3)return;acylL("conc",4.1,Y,b,0.13,8,8,C3(0x8a8478),false);orCol(3.98,b-0.12,4.22,b+0.12,Y,8);orB("wood",3.4,b-0.06,4.8,b+0.06,7.4,7.52,C3(0x5c4a38));});
  for(let j=0;j+1<P.length;j++)for(const [a,y,f] of [[3.5,7.55,0.5],[4.1,7.55,0.6],[4.7,7.55,0.45],[4,6.2,0.9],[4.2,5.9,1.1]]){if(R()<0.08)continue;let q=null;for(let k=0;k<=5;k++){const t=k/5,c=[a,y-f*4*t*(1-t),lerp(P[j],P[j+1],t)];if(q)aseg("goma",q,c,0.022,BC.negro);q=c;}}}
// jardín y reja de la esquina de 5 de Abril (marco propio, a al oriente por la avenida)
function ptEsquina(){const R=aRand(6307),N=C3(0x24262a),T={X:402,Z:-28.5,G:-0.03};caReja([[-1.8,-20],[-1.8,0]],1.5,R,N,0.15,0.1);caReja([[-1.8,0],[1,0]],1.5,R,N,0.15,0);caReja([[4.2,0],[8,0]],1.5,R,N,0.15,0);ptSeto(T,-1.1,-19,-1.1,-0.8,1.1,R,0x3f5c34);ptSeto(T,4.4,-0.8,7.4,-0.8,1,R,0x3f5c34);
  caReja([[19.4,0],[23,0]],1.9,R,N,0.15,0);caReja([[26.6,0],[28.4,0]],1.9,R,N,0.15,0);const lv=PZ_LEVE;PZ_LEVE=true;const p=ptW(T,-0.4,-3);pzArbol(p[0],p[1],5.5,0,0.154,6399);PZ_LEVE=lv;}
