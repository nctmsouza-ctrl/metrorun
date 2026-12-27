/* Metrorunners · js/mundo/maipu-pajaritos-saqueo.js — el mall grande y su torre médica, saqueados: mercadería botada, góndolas volcadas, pasillos
   sucios, pocas cajas de botín y escondidas. Lo que no tiene fotos ni planos públicos (casi toda la torre y parte del estacionamiento) no se
   inventa: queda quemado, derrumbado o clausurado. De la torre solo siguen en pie los recintos que usa la misión.
   Ejes reales: e = este, n = norte (m). Script clásico: el orden de carga de index.html importa. */
"use strict";
const PJ_QUEDA=0.28; // parte de la mercadería que sigue en los estantes
/* ---- botín: solo en bodegas, trastiendas y tras los mesones. La caja va al rincón del fondo (d: derecho, i: izquierdo) ---- */
const PJ_CON_CAJA={102:"i",104:"d",106:"i",109:"d",113:"i",201:"d",203:"i",206:"d",209:"i",212:"d",214:"d",302:"d",304:"d",306:"d"};
function pjRincon(L,lado){const m=mlMarco({e0:L[1],n0:L[2],e1:L[3],n1:L[4],front:L[5]}),o=PF;PF=m.pf;const p=pmap(lado==="i"?0.6:m.W-0.6,0.6);PF=o;return p;}
const pjNicho=(id,W)=>!PJ_CON_CAJA[id]?[]:PJ_CON_CAJA[id]==="i"?[[0,0,1.15,1.15]]:[[W-1.15,0,W,1.15]];
/* ---- piezas botadas, en el marco del local (ML). Solo donde el piso está libre ---- */
function pjCajaAbierta(x,z,w,h,d){const c=C3(0xb08e60),i=C3(0x6a5232);pb("caj",x,0,z,x+w,0.012,z+d,i);for(const [a,b,e,f] of [[x,z,x+w,z+0.012],[x,z+d-0.012,x+w,z+d],[x,z+0.012,x+0.012,z+d-0.012],[x+w-0.012,z+0.012,x+w,z+d-0.012]])pb("caj",a,0.012,b,e,h,f,c);
  const q=(a,b,e,f,s)=>{const A=pmap(a,b),B=pmap(e,f),n=s==="x"?[0,0.16]:[0.16,0],C=pmap(e+n[0],f+n[1]),D=pmap(a+n[0],b+n[1]);for(const r of [[A,B,C,D],[B,A,D,C]])lq("caj",[r[0][0],PY+(r[0]===A||r[0]===B?h:h-0.06),r[0][1]],[r[1][0],PY+h,r[1][1]],[r[2][0],PY+h-0.06,r[2][1]],[r[3][0],PY+h-0.06,r[3][1]],c);};q(x,z+d,x+w,z+d,"x");}
const PJ_TIRADO={super:"abarrote",conveniencia:"snack",cafe:"neutro",hamburguesas:"neutro",comida:"neutro",farmacia:"remedio",optica:"neutro",medico:"remedio",bodega:"abarrote",fundas:"juguete",joyas:"neutro",zapatillas:"neutro",
  lentes_sol:"neutro",bazar:"juguete",belleza:"belleza",maquillaje:"belleza",manicure:"belleza",calzado_ninos:"juguete",juegos:"snack",vacio:"neutro"},PJ_TELA={moda:1,ropa_interior:1,calcetines:1,hogar:1};
// dens: piezas por m² de piso
function pjRegados(R,ru,dens){const W=ML.W,D=ML.D,env=PJ_ENV[PJ_TIRADO[ru]]||PJ_ENV.neutro,ya=[],cabe=(x,z,w,d)=>{if(!mlLibre(x-0.03,z-0.03,x+w+0.03,z+d+0.03))return false;for(const o of ya)if(x<o[2]&&x+w>o[0]&&z<o[3]&&z+d>o[1])return false;ya.push([x,z,x+w,z+d]);return true;};
  PF=ML.pf;const N=Math.min(130,Math.round(W*D*(dens||0.8)));
  for(let i=0;i<N;i++){const x=0.1+R()*(W-0.9),z=0.1+R()*(D-0.9),r=R();
    if(r<0.14){const w=0.35+R()*0.2,d=0.28+R()*0.14;if(cabe(x,z,w,d+0.16))pjCajaAbierta(x,z,w,0.2+R()*0.12,d);}
    else if(r<0.24){const w=0.5+R()*0.3,d=0.4+R()*0.2;if(cabe(x,z,w,d))pb("caj",x,0.002,z,x+w,0.014,z+d,cmul(C3(0xa8865a),0.8+R()*0.3));} // cartón aplastado
    else if(PJ_TELA[ru]&&r<0.75){const w=0.3+R()*0.25,d=0.25+R()*0.25;if(!cabe(x,z,w,d))continue;const c=cmul(pjC(R,PJ_ENV.neutro),0.8+R()*0.4);pb("fab",x,0.002,z,x+w,0.03,z+d*0.6,c);pb("fab",x+w*0.2,0.002,z+d*0.6,x+w*0.85,0.045,z+d,c);}
    else if(r<0.8){const w=0.07+R()*0.1,d=0.06+R()*0.14;if(cabe(x,z,w,d))pb("plas",x,0.002,z,x+w,0.04+R()*0.09,z+d,pjC(R,env));}
    else{const w=0.15+R()*0.08;if(cabe(x,z,w,0.21))pb("lac",x,0.002,z,x+w,0.006,z+0.21,C3(0xd4d0c4));}}}
// góndola volcada de frente: queda el respaldo hacia arriba y la mercadería desparramada al borde
function pjGondolaCaida(x,z,largo,h,R,env){return mlSuelta(x,z,h,largo,0,(w,d)=>{const c=cmul(PJB,0.85);pb("lac",0,0.4,0,w,0.43,d,c);pb("met",0,0.02,0,0.12,0.4,d,PJO);for(let a=0.4;a<w;a+=0.38)pb("met",a,0.02,0.03,a+0.02,0.4,d-0.03,c);for(const b of [0,d-0.03])pb("lac",0.12,0.02,b,w,0.4,b+0.03,c);pcol(0,0,w,d,0.43);});}
/* ---- escombro y restos quemados, en ejes reales ---- */
function pjMonton(e,n,r,h,y,R,col){const N=9,c=col||C3(0x6a665e),P=(k,t,q)=>{const a=k/N*6.2832;return pyP3(e+Math.cos(a)*r*t*q[k%N],0,n+Math.sin(a)*r*t*q[k%N]);},q0=[],q1=[],h1=[];for(let i=0;i<N;i++){q0.push(0.82+R()*0.18);q1.push(0.4+R()*0.2);h1.push(h*(0.5+R()*0.3));}
  const A=[],B=[];for(let i=0;i<N;i++){const a=P(i,1,q0),b=P(i,1,q1);a[1]=y;b[1]=y+h1[i];A.push(a);B.push(b);}const T=pyP3(e,y+h,n);
  for(let i=0;i<N;i++){const j=(i+1)%N,k=cmul(c,0.75+R()*0.45);lq("conc",A[i],A[j],B[j],B[i],k);lq("conc",B[i],B[j],T,T,cmul(k,1.1));}
  for(let i=0;i<5;i++){const a=R()*6.2832,d=r+0.12+R()*0.2,w=0.08+R()*0.12,x=e+Math.cos(a)*d,z=n+Math.sin(a)*d;pyB("conc",x,z,x+w,z+w*0.8,y,y+w*0.7,cmul(c,0.8+R()*0.4));}
  for(let i=0;i<3;i++){const a=R()*6.2832;aseg("met",pyP3(e+Math.cos(a)*r*0.3,y+h*0.55,n+Math.sin(a)*r*0.3),pyP3(e+Math.cos(a)*r*0.75,y+h*0.9+R()*0.35,n+Math.sin(a)*r*0.75),0.025,C3(0x5a3a28));}
  const s=r*0.68,t=r*0.36;pyCol(e-s,n-s,e+s,n+s,y,y+h*0.5);pyCol(e-t,n-t,e+t,n+t,y+h*0.5,y+h*0.9);}
// trozo de losa caído: un borde en el piso (n0) y el otro todavía arriba (n1)
function pjLosaCaida(e0,n0,e1,n1,y,h,col){const g=0.22,p=(e,n,t)=>pyP3(e,y+t,n),a=p(e0,n0,0),b=p(e1,n0,0),c=p(e1,n1,h-g),d=p(e0,n1,h-g),A=p(e0,n0,g),B=p(e1,n0,g),C=p(e1,n1,h),D=p(e0,n1,h),o=n1>n0;
  const q=(k,u)=>{if(!o)u.reverse();lq(k,u[0],u[1],u[2],u[3],col);};q("conc",[A,B,C,D]);q("conc",[b,a,d,c]);q("conc",[a,b,B,A]);q("conc",[c,d,D,C]);q("conc",[b,c,C,B]);q("conc",[d,a,A,D]);
  for(let i=0;i<5;i++){const t0=i/5,t1=(i+1)/5,u=n0+(n1-n0)*t0,v=n0+(n1-n0)*t1;pyCol(e0,Math.min(u,v),e1,Math.max(u,v),y,y+g+(h-g)*t1);}}
// vidrios de las vitrinas a la calle: [mira al norte, desde, hasta, plano]
const PJ_VIDRIOS=[...[[-103.5,-97.7],[-96.3,-90.2],[-88.8,-82.7],[-81.3,-75.2],[-73.8,-67.7],[-66.3,-58.9]].map(q=>[true,...q,-17.45]),...[[-45.3,-43.7],[-41.9,-40.1],[-38.9,-36.4],[-34.6,-31.9]].map(q=>[false,...q,-39.95])];
// cómo quedó cada paño: V null si está entero; si no, los dientes [dónde, alto abajo, alto arriba]. Con azar propio, porque el vinilo pregunta lo mismo
function pjQuiebres(a0,a1,c){const R=aRand(Math.round(119300+a0*10+c)+7),n=Math.max(1,Math.round((a1-a0)/1.5)),q=(a1-a0)/n,L=[];
  for(let i=0;i<n;i++){if(R()<0.25){L.push({b:a0+i*q,q,V:null});continue;}const V=[];let t=0;while(t<1){V.push([t,0.12+Math.pow(R(),1.6)*0.8,R()<0.45?0.005:0.05+Math.pow(R(),2)*0.62]);t+=0.025+Math.pow(R(),1.8)*0.24;}V.push([1,0.3+R()*0.5,0.2+R()*0.4]);L.push({b:a0+i*q,q,V});}return L;}
// hasta qué alto queda vidrio en ese punto, para que lo pegado al vidrio no flote donde ya no está
function pjVidrioAlto(hz,a,c){for(const [h,a0,a1,k] of PJ_VIDRIOS)if(h===hz&&Math.abs(k-c)<0.8&&a>=a0-0.02&&a<=a1+0.02)for(const {b,q,V} of pjQuiebres(a0,a1,k)){const t=(a-b)/q;if(t<-0.02||t>1.02)continue;if(!V)return 9;for(let j=0;j+1<V.length;j++)if(t<=V[j+1][0]||j+2===V.length){const f=clamp((t-V[j][0])/(V[j+1][0]-V[j][0]||1),0,1);return V[j][1]+(V[j+1][1]-V[j][1])*f;}}return 9;}
// vitrina a la calle: casi todos los paños reventados (queda el borde de abajo y lo de arriba), con los trozos en la vereda
function pjVidrioCalle(hz,a0,a1,c,y,y1){const R=aRand(Math.round(119300+a0*10+c)),vi=PJC.vidrio,B=(k,b0,b1,d0,d1,h0,h1,col)=>hz?pyB(k,b0,c+d0,b1,c+d1,h0,h1,col):pyB(k,c+d0,b0,c+d1,b1,h0,h1,col),
    X=(u,h,d)=>hz?pyP3(u,h,c+d):pyP3(c+d,h,u),D=(u,w,h0,h1,h2,h3)=>{const L=[[u,h0],[w,h1],[w,h3],[u,h2]],f=(d,o)=>{const v=(o?L.slice().reverse():L).map(k=>X(k[0],k[1],d));lq("glass",...v,vi);};f(0.018,!hz);f(0.012,hz);},
    // canto del quiebre: el grosor del vidrio se ve verdoso y claro
    F=(u,w,h0,h1,g)=>{const l=Math.hypot(w-u,h1-h0)||1,du=-(h1-h0)/l*g,dh=(w-u)/l*g,c=cmul(C3(0xb4d6c8),0.62+R()*0.38),a=[X(u,h0,0.019),X(w,h1,0.019),X(w+du,h1+dh,0.019),X(u+du,h0+dh,0.019)];lq("porc",...a,c);lq("porc",a[1],a[0],a[3],a[2],c);};
  for(const {b,q,V} of pjQuiebres(a0,a1,c)){if(!V){B("glass",b,b+q,0,0.03,y,y1,vi);if(hz)pyCol(b,c,b+q,c+0.03,y,y1);else pyCol(c,b,c+0.03,b+q,y,y1);continue;}
    // lo que queda en el marco son dientes: cada uno comparte su borde con el siguiente, así no se leen como tiras
    let m=0;for(let j=0;j+1<V.length;j++){const [u,h,g]=V[j],[w,k,l]=V[j+1];m=Math.max(m,h,k);D(b+u*q,b+w*q,y,y,y+h,y+k);F(b+u*q,b+w*q,y+h,y+k,-0.009);if(g+l>0.02){D(b+u*q,b+w*q,y1-g,y1-l,y1,y1);F(b+u*q,b+w*q,y1-g,y1-l,0.008);}}
    if(hz)pyCol(b,c,b+q,c+0.03,y,y+m);else pyCol(c,b,c+0.03,b+q,y,y+m);
    // astillas en la vereda: pedazos de tres y cuatro puntas de todos los portes, más juntas cerca del vano
    for(let j=0;j<16;j++){const u=b+0.1+R()*(q-0.2),d=0.3+Math.pow(R(),1.7)*1.3,g=0.015+Math.pow(R(),2.5)*0.085,z=R()*6.3,h=y+0.012+R()*0.006,G=[0,1.1+R()*0.9,2.4+R()*0.9,4+R()*1.6],K=[1,0.45+R()*1.1,0.7+R()*0.9,0.3+R()*0.8],P=n=>{const f=z+G[n],r=g*K[n];return hz?pyP3(u+Math.cos(f)*r,h,c+d+Math.sin(f)*r):pyP3(c+d+Math.cos(f)*r,h,u+Math.sin(f)*r);},A=P(0),E=P(1),F=P(2),H=P(3);lq("porc",A,E,F,H,cmul(C3(0x8fa79f),0.38+R()*0.4));}}}
// papeles y cartones aplastados en los pasillos de los tres niveles
function pjPasillosSucios(){const R=aRand(1191),[F1,F2,F3]=PJ_F;let i=0;for(const [e0,n0,e1,n1,y,N] of [[-98,-30.6,-52,-26.6,F1,60],[-81.5,-66,-80.6,-32,F1,16],[-69.4,-66,-66.8,-32,F1,34],[-50,-30,-42.5,-22,F1,26],[-83.4,-30.6,-52,-26.6,F2,44],[-83.3,-66,-80.6,-32,F2,30],[-69.4,-66,-64.6,-32,F2,40],[-92.6,-60,-91.9,-25,F3,10],[-81,-60,-68,-54,F3,16]])
    for(let k=0;k<N;k++){const e=e0+R()*(e1-e0-0.6),n=n0+R()*(n1-n0-0.5),q=y+0.011+(i++%40)*0.0002;if(R()<0.2)pyPlano("caj",e,n,e+0.4+R()*0.2,n+0.3+R()*0.2,q,true,cmul(C3(0xa8865a),0.7+R()*0.3));else pyPlano("lac",e,n,e+0.15+R()*0.06,n+0.21,q,true,cmul(C3(0xd4d0c4),0.75+R()*0.25));}}
// estacionamiento: del tercio poniente no hay datos, así que su losa está en el suelo
function pjEstacCaido(){const R=aRand(1192),y=PJ_F[0],c=C3(0x7a776f),h=PJ_F[1]-PJ_LOSA-y;pjLosaCaida(-94.4,-72.6,-90.2,-79.2,y,h-0.02,c);pjLosaCaida(-99.3,-73.4,-95.5,-79.2,y,h-0.02,cmul(c,0.9));
  for(const [e,n,r,a] of [[-98.2,-70.2,1.3,1.5],[-91.2,-70.7,1.4,1.2],[-87.3,-77.2,1.4,1.6],[-87.3,-73,1.2,0.9]])pjMonton(e,n,r,a,y,R,c);}
/* ---- la torre ---- */
const PT_ABRE={2:["W1","W4","SC","NA"],5:["W2","W5","NA","NC"]}; // recintos en pie: los que usa la misión. Los demás pisos están quemados
const PT_HOLLIN=()=>C3(0x484440); // más oscuro que esto, ni la linterna lo levanta y el piso entero se ve negro
// botín de la torre: [id, piso, recinto] en su rincón del fondo, o [id, piso, e, n] en un piso quemado
const PT_BOTIN=[["2W4",2,"W4"],["5NC",5,"NC"],["3S",3,-48,-64.4],["6N",6,-65.3,-21.3]];
function ptCajaEn(q){if(typeof q[2]==="number")return [pyX(q[2]),pyZ(q[3])];const m=ptMarco(q[2]),o=PF;PF=m.pf;const p=pmap(m.W-0.6,0.6);PF=o;return p;}
// piso quemado: sin tabiques, con perfiles sueltos, cielo colgando y escombro; en 3 y 6 cayó además parte de la losa de arriba
function ptQuemado(k){const y=ptY(k),yc=y+PT.CIELO,{W,X,E,S,N,M}=PT,R=aRand(1400+k),ho=PT_HOLLIN(),me=C3(0x5c5650);
  for(const r of ptPlanta()){pyPlano("conc",r[0],r[1],r[2],r[3],y+0.005,true,C3(0x7a746b));pyPlano("conc",r[0],r[1],r[2],r[3],yc,false,C3(0x59544d));}
  let i=0;for(const f of [["n",N,W,X],["e",X,M,N],["n",M,X,E],["e",E,-46,M],["e",E,S,-53],["s",S,W,E],["w",W,S,N]])ptVentanal(f[0],f[1],f[2],f[3],y,1310+k*10+i++,k===1&&f[0]==="w",true);
  const ya=[[-60,-53.6,-52,-48.2],...(PT_ESCENA_Z[k]||[])],cabe=(a,b,c,d)=>{for(const o of ya)if(a<o[2]&&c>o[0]&&b<o[3]&&d>o[1])return false;ya.push([a,b,c,d]);return true;};
  for(const q of PT_BOTIN)if(q[1]===k&&typeof q[2]==="number")ya.push([q[2]-0.8,q[3]-0.8,q[2]+0.8,q[3]+0.8]);
  if(k%3===0){const a=k===3?[-65.8,-65.4,-61.2,-60.2]:[-56.4,-28.6,-51.6,-33.6];cabe(Math.min(a[0],a[2]),Math.min(a[1],a[3])-0.6,Math.max(a[0],a[2])+0.3,Math.max(a[1],a[3])+0.6);pjLosaCaida(a[0],a[3],a[2],a[1],y,PT.CIELO-0.02,C3(0x55514b));}
  const Z=[[-65.6,-65.2,-57.4,-20.6],[-65.6,-65.2,-57.4,-20.6],[-57,-65.2,-47.2,-54.2],[-57,-45.2,-47.2,-28.8]],en=(w,d)=>{const z=Z[Math.floor(R()*4)%4];return [z[0]+R()*Math.max(0,z[2]-z[0]-w),z[1]+R()*Math.max(0,z[3]-z[1]-d)];};
  for(let m=0,t=0;m<8&&t<60;t++){const r=0.8+R()*0.7,[e,n]=en(2*r+0.9,2*r+0.9);if(!cabe(e,n,e+2*r+0.9,n+2*r+0.9))continue;m++;pjMonton(e+r+0.45,n+r+0.45,r,0.5+R()*0.8,y,R,C3(0x6a655d));}
  // claridad fría de los ventanales, a los dos lados: marca dónde termina el piso aunque no se apunte la linterna
  for(const [e,n] of [[W+1.6,-57],[W+1.6,-43],[W+1.6,-29],[E-2,-59],[E-2,-37]])alit(0x86a4d4,pyX(e),y+1.9,pyZ(n),5).noche=1;
  // perfiles de los tabiques que se quemaron
  for(let m=0,t=0;m<9&&t<60;t++){const hz=R()<0.5,l=1.8+Math.floor(R()*3)*0.6,[e,n]=en(hz?l:0.1,hz?0.1:l);if(!cabe(e-0.1,n-0.1,e+(hz?l:0.1)+0.1,n+(hz?0.1:l)+0.1))continue;m++;pyB("met",e,n,e+(hz?l+0.04:0.07),n+(hz?0.07:l+0.04),y,y+0.05,me);
    for(let a=0;a<=l+0.01;a+=0.6){const h=R()<0.3?yc-y:0.4+R()*1.9,x=e+(hz?a:0.01),z=n+(hz?0.01:a);pyB("met",x,z,x+0.04,z+0.04,y+0.05,y+h,me);}pyCol(e,n,e+(hz?l+0.04:0.07),n+(hz?0.07:l+0.04),y,y+1.2);}
  // planchas del cielo colgando de un lado
  for(let m=0;m<16;m++){const [e,n]=en(1.2,0.6),c=0.25+R()*0.5,a=pyP3(e,yc-0.01,n),b=pyP3(e+1.2,yc-0.01,n),d=pyP3(e+1.2,yc-c,n+0.5),f=pyP3(e,yc-c,n+0.5),col=cmul(ho,0.8+R()*0.9);lq("lac",a,b,d,f,col);lq("lac",b,a,f,d,col);}
  for(let m=0;m<40;m++){const [e,n]=en(0.6,0.5);pyPlano("dark",e,n,e+0.2+R()*0.4,n+0.15+R()*0.3,y+0.008+m*0.0002,true,cmul(ho,0.5+R()*0.6));}}
// recinto clausurado en un piso que sigue en pie: tablas cruzadas en el vano y, detrás, hollín y escombro
function ptClausura(q,k){const m=mlMarco({e0:q[1]+0.08,n0:q[2]+0.08,e1:q[3]-0.08,n1:q[4]-0.08,front:q[5]}),R=aRand(1450+k*20+q[1]+q[2]),c=m.W/2,D=m.D;PF=m.pf;PY=ptY(k);
  for(const [h,a,b] of [[0.35,0.62,0.58],[0.95,0.58,0.64],[1.5,0.63,0.6],[1.95,0.57,0.62]])pb("wood",c-a,h,D+0.16,c+b,h+0.16+R()*0.05,D+0.185,cmul(C3(0x8a6a44),0.75+R()*0.4));
  pb("dark",c-0.55,0.004,D-0.6,c+0.55,0.008,D,PT_HOLLIN());pcol(c-0.55,D-0.02,c+0.55,D+0.17,2.15);PY=0;
  const p=[(q[1]+q[3])/2,(q[2]+q[4])/2],r=Math.min(q[3]-q[1],q[4]-q[2])*0.36;pjMonton(p[0],p[1],r,1.7,ptY(k),R,C3(0x4a4641));}
