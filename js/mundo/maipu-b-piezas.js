/* Metrorunners · js/mundo/maipu-b-piezas.js — piezas para los locales de calle del Maipú real (nivel B: fachada fiel y primer piso con botín).
   bEdificio(E) arma un edificio bajo desde su ficha: muros, techo, frentes de cada local y, adentro, el rubro que corresponda (maipu-b-rubros.js).
   Cada local se dibuja en su propio marco: x a lo ancho (0 a w), z hacia adentro (0 a d). Las alturas son del mundo. Script clásico. */
"use strict";
const BC={blanco:C3(0xd9d6cc),crema:C3(0xcfc09c),gris:C3(0x9c9d9a),grisO:C3(0x55595b),negro:C3(0x1a1b1d),metal:C3(0xb6b7b3),vidrio:C3(0x9db4b0),madera:C3(0x9a7046),maderaO:C3(0x5e4128),zinc:C3(0xa9aaa5),teja:C3(0x9a5a42),azulejo:C3(0xd5dad6),
  cosas:[0xa83a2e,0xd0a232,0x2f6a8a,0x3f7a4c,0xc9c4b4,0x7a4a7a,0xc8742e].map(C3)};
const B_G=0.25;let B_ALTO=2.9,B_LETRA=0.5; // espesor de los muros; alto de los vanos sobre el piso y alto del letrero (los fija cada edificio)
/* ---- frentes ---- */
// cortina metálica: "baja" = parte que tapa (1 = cerrada); a medio abrir queda doblada abajo
function bCortina(s,c,t0,t1,y0,y1,baja,col){const e=s==="w"||s==="n"?1:-1,hz=s==="n"||s==="s",yb=y1-(y1-y0)*baja,q=c+e*0.1;
  const caja=(u0,u1,v0,v1,h0,h1,k)=>hz?orB("met",u0,Math.min(v0,v1),u1,Math.max(v0,v1),h0,h1,k):orB("met",Math.min(v0,v1),u0,Math.max(v0,v1),u1,h0,h1,k);
  if(baja>0){orCara("pytab",s,q,t0+0.04,t1-0.04,yb+(baja<1?0.25:0),y1,col);if(baja<1)lq("pytab",orPt(s,q,t0+0.04,yb+0.25),orPt(s,q,t1-0.04,yb+0.25),orPt(s,q+e*0.28,t1-0.1,yb+0.05),orPt(s,q+e*0.12,t0+0.1,yb-0.1),col);else caja(t0+0.04,t1-0.04,q-e*0.02,q+e*0.02,y0,y0+0.08,cmul(col,0.7));}
  for(const t of [t0,t1-0.05])caja(t,t+0.05,c+e*0.05,c+e*0.15,y0,y1,BC.grisO);
  if(baja>=1){if(hz)orCol(t0,q-0.06,t1,q+0.06,y0,y1);else orCol(q-0.06,t0,q+0.06,t1,y0,y1);}else if(y1-yb>0.5){if(hz)orCol(t0,q-0.05,t1,q+0.05,yb+0.2,y1);else orCol(q-0.05,t0,q+0.05,t1,yb+0.2,y1);}}
// frente completo de un local en su vano t0..t1; F.tipo: abierta, cerrada, vitrina, tapiada, ventana
function bFrente(s,c,t0,t1,y,F,R){const e=s==="w"||s==="n"?1:-1,hz=s==="n"||s==="s",y1=y+B_ALTO,tr=B_ALTO>2.6?0.5:0.22,col=C3(F.cortina||0x8c9296),w=t1-t0;
  const bx=(k,u0,u1,d0,d1,h0,h1,q)=>{const v0=Math.min(c+e*d0,c+e*d1),v1=Math.max(c+e*d0,c+e*d1);if(hz)orB(k,u0,v0,u1,v1,h0,h1,q);else orB(k,v0,u0,v1,u1,h0,h1,q);},ch=(u0,u1,d0,d1,h0,h1)=>{const v0=Math.min(c+e*d0,c+e*d1),v1=Math.max(c+e*d0,c+e*d1);if(hz)orCol(u0,v0,u1,v1,h0,h1);else orCol(v0,u0,v1,u1,h0,h1);};
  if(F.tipo==="cerrada")bCortina(s,c,t0,t1,y,y1,1,col);
  else if(F.tipo==="abierta")bCortina(s,c,t0,t1,y,y1,F.baja==null?0.22:F.baja,col);
  else if(F.tipo==="vitrina"){ // antepecho, vidrios con marco y la puerta sin hoja; p = de qué lado va la puerta
    const pd=F.puerta==null?w-1.15:F.puerta,p0=t0+pd,p1=p0+1.1,M=C3(F.marco||0x3a3d40);for(const [u,v] of [[t0,p0],[p1,t1]]){if(v-u<0.3)continue;const n=Math.max(1,Math.round((v-u)/1.2)),q=(v-u)/n;
      bx("stuc",u,v,0.02,B_G-0.02,y,y+0.5,C3(F.zocalo||0x8a8378));ch(u,v,0.02,B_G-0.02,y,y+0.5);for(let i=0;i<n;i++){if(R()>0.4)orCara("glass",s,c+e*0.12,u+q*i,u+q*(i+1),y+0.5,y1-tr,BC.vidrio);else for(let j=0;j<4;j++){const t=u+q*i+R()*(q-0.25),h=0.12+R()*0.5;lq("glass",orPt(s,c+e*0.12,t,y+0.5),orPt(s,c+e*0.12,t+0.22,y+0.5),orPt(s,c+e*0.12,t+0.16,y+0.5+h),orPt(s,c+e*0.12,t+0.06,y+0.5+h*0.7),BC.vidrio);}bx("met",Math.max(u,u+q*i-0.02),u+q*i+0.02,0.09,0.15,y+0.5,y1-tr,M);}ch(u,v,0.07,0.17,y+0.5,y1);}
    bx("met",t0,t1,0.08,0.16,y1-tr,y1-tr+0.06,M);orCara("glass",s,c+e*0.12,t0,t1,y1-tr+0.06,y1,BC.vidrio);ch(t0,t1,0.07,0.17,y1-tr,y1);for(const t of [p0-0.04,p1])bx("met",t,t+0.04,0.07,0.17,y,y1-tr,M);}
  else if(F.tipo==="tapiada"){orCara("dark",s,c+e*0.16,t0,t1,y,y1,BC.negro);for(let h=y+0.12;h<y1-0.1;h+=0.3+R()*0.12)aseg("wood",orPt(s,c+e*0.06,t0+0.02,h+R()*0.06),orPt(s,c+e*0.06,t1-0.02,h+R()*0.1),0.16,cmul(BC.madera,0.6+R()*0.4));ch(t0,t1,0.02,0.18,y,y1);}
  else if(F.tipo==="ventana"){const n=Math.max(2,Math.round(w/0.45));orCara("dark",s,c+e*0.2,t0,t1,y,y1,BC.negro);orCara("glass",s,c+e*0.14,t0,t1,y,y1,BC.vidrio);for(let i=0;i<=n;i++)bx("wood",Math.max(t0,t0+w*i/n-0.03),Math.min(t1,t0+w*i/n+0.03),0.05,0.12,y,y1,C3(F.marco||0x1e1f22));for(let i=0;i<=5;i++)bx("wood",t0,t1,0.06,0.11,Math.max(y,y+B_ALTO*i/5-0.03),Math.min(y1,y+B_ALTO*i/5+0.03),C3(F.marco||0x1e1f22));ch(t0,t1,0.05,0.2,y,y1);}
  if(F.letrero){const L=F.letrero,a=t0+0.15,b=t1-0.15,h=y1+0.06;bx("met",a,b,-0.14,-0.02,h,h+B_LETRA,BC.grisO);bx("lac",a+0.04,b-0.04,-0.15,-0.14,h+0.04,h+B_LETRA-0.04,C3(L[0]));if(L[1])bx("lac",a+0.2,a+(b-a)*0.45,-0.156,-0.15,h+B_LETRA*0.3,h+B_LETRA*0.7,C3(L[1]));if(L[2])bx("lac",a+0.04,a+0.04+(b-a)*0.14,-0.154,-0.15,h+0.04,h+B_LETRA-0.04,C3(L[2]));}
  if(F.toldo){const k=C3(F.toldo),h=y1+0.12,n=Math.max(3,Math.round(w/0.5));for(let i=0;i<n;i++){if(R()<0.2)continue;const u=t0+w*i/n,v=t0+w*(i+1)/n;lq("fab",orPt(s,c-e*0.03,u,h),orPt(s,c-e*0.03,v,h),orPt(s,c-e*1.05,v,h-0.45),orPt(s,c-e*1.05,u,h-0.45),i%2?k:BC.blanco);lq("fab",orPt(s,c-e*1.05,u,h-0.45),orPt(s,c-e*1.05,v,h-0.45),orPt(s,c-e*1.05,v,h-0.65-R()*0.15),orPt(s,c-e*1.05,u,h-0.65),i%2?k:BC.blanco);}
    for(const t of [t0+0.05,t1-0.05])aseg("met",orPt(s,c,t,h-0.42),orPt(s,c-e*1.03,t,h-0.47),0.035,BC.grisO);aseg("met",orPt(s,c-e*1.03,t0,h-0.47),orPt(s,c-e*1.03,t1,h-0.47),0.035,BC.grisO);}}
/* ---- el edificio ----
   E={id,x,z,ang,W,L,Y,ye,yc,techo:"a"|"b"|"plano",vuelo,col,colT,g, frentes:[{s,t0,t1,tipo,rubro,d,caja:[x,z,tabla],…}], extra:{fuera,dentro}, cerrados:[[a0,b0,a1,b1]] } */
const bAncho=F=>F.i0==null?F:{...F,t0:F.i0,t1:F.i1}; // interior más ancho que su puerta
const bMarco=(E,F)=>F.s==="w"?[B_G,F.t1,-Math.PI/2]:F.s==="e"?[E.W-B_G,F.t0,Math.PI/2]:F.s==="n"?[F.t0,B_G,0]:[F.t1,E.L-B_G,Math.PI];
const bPunto=(E,F,x,z)=>F.s==="w"?[B_G+z,F.t1-x]:F.s==="e"?[E.W-B_G-z,F.t0+x]:F.s==="n"?[F.t0+x,B_G+z]:[F.t1-x,E.L-B_G-z];
// por dónde se entra, en el marco del local (a a lo ancho): lo que va pegado al frente tiene que dejarlo libre
function bVano(F){const Q=bAncho(F),p=F.t0+0.15+(F.puerta==null?F.t1-F.t0-0.3-1.15:F.puerta),[u,v]=F.tipo==="vitrina"?[p,p+1.1]:[F.t0,F.t1];return F.s==="w"||F.s==="s"?[Q.t1-v,Q.t1-u]:[u-Q.t0,v-Q.t0];}
const bMedidas=E=>{B_ALTO=E.v||2.9;B_LETRA=Math.min(0.5,E.ye-0.14-(E.Y+B_ALTO+0.06)+(E.techo==="plano"?0.1:0));};
const bEntra=F=>F.rubro&&(F.tipo==="abierta"||F.tipo==="vitrina");
function bEdificio(E){E.Y=E.Y||0.2;ciPone(E);if(typeof rubroReal==="function")rubroReal(E);const col=E.col,botin=(E.cajas||[]).slice();
  for(const F of E.frentes)if(bEntra(F)&&F.caja){const p=bPunto(E,bAncho(F),F.caja[0],F.caja[1]);botin.push({id:"b"+E.id+"-"+F.s+Math.round(F.t0),rotulo:B_RUBROS[F.rubro].rotulo,a:p[0],b:p[1],y:E.Y,tabla:F.caja[2]});}
  return orEdificio({id:E.id,x:E.x,z:E.z,ang:E.ang,W:E.W,L:E.L,alto:E.yc||E.ye,kind:"tienda",dia:()=>0.55,botin,
    fuera(){bMedidas(E);bFuera(E,aRand(E.id*37+5));if(E.fuera){const c=ACH;if(E.casa)ACH=c.replace("@or","@orq");SUC_LOCAL=E;E.fuera(E,aRand(E.id*41+3));SUC_LOCAL=null;ACH=c;}},
    lejos(){bMedidas(E);let sd=E.id*50+9000;for(const F of E.frentes)if(bEntra(F))orFalso(F.s,F.s==="w"||F.s==="n"?B_G+0.01:(F.s==="s"?E.L:E.W)-B_G-0.01,F.t0+0.16,F.t1-0.16,E.Y,E.Y+B_ALTO-0.5,4,sd++);},
    dentro:function*(){bMedidas(E);const R=aRand(E.id*43+11);for(const F of E.frentes)if(bEntra(F)){const Q=bAncho(F),m=bMarco(E,Q);orEn(m[0],m[1],m[2],E.Y,()=>bLocal(Q.t1-Q.t0,F.d,E.Y,F,R));yield;bMedidas(E);}if(E.dentro)yield* E.dentro(E,R);}});}
// paño con un lado que puede medir cero (la punta de un hastial): parte por un vértice que no esté repetido
function muTri(k,a,b,c,d,col){if(Math.abs(a[1]-d[1])<1e-4)lq(k,b,c,d,d,col);else lq(k,a,b,c,d,col);}
function bFuera(E,R){const {W,L,Y,ye}=E,k=C3(E.col),g=B_G,zo=C3(E.zocalo||0x77726a);
  orBC("conc",0,0,W,L,0,Y,BC.gris);
  for(const s of ["w","e","n","s"]){const c=s==="e"?W:s==="s"?L:0,hz=s==="n"||s==="s",t0=hz?g:0,t1=hz?W-g:L,FS=E.frentes.filter(f=>f.s===s),V=FS.map(f=>[f.t0+0.15,f.t1-0.15,Y,Y+B_ALTO]);
    orMuro(E.mat||"stuc",s,c,t0,t1,Y,ye,[...V,...(E.vanos&&E.vanos[s]||[])],FS.length?k:cmul(k,0.86),g);
    for(const r of V.reduce((l,v)=>ivMinus(l,v[0],v[1]),[[t0,t1]]))orCara("stuc",s,c+(s==="e"||s==="s"?0.004:-0.004),r[0],r[1],Y,Y+0.4,zo);
    for(const v of E.vanos&&E.vanos[s]||[]){const q=s==="e"||s==="s"?c-0.14:c+0.14;orCara("glass",s,q,...v,BC.vidrio);orCara("dark",s,s==="e"||s==="s"?q-0.05:q+0.05,...v,BC.negro);if(hz)orCol(v[0],q-0.05,v[1],q+0.05,v[2],v[3]);else orCol(q-0.05,v[0],q+0.05,v[1],v[2],v[3]);
      for(let i=1;i<3;i++){const t=v[0]+(v[1]-v[0])*i/3;aseg("met",orPt(s,q,t,v[2]),orPt(s,q,t,v[3]),0.035,E.palo?C3(E.palo):BC.grisO);}if(E.palo){const f=s==="e"||s==="s"?0.06:-0.06,n=Math.round((v[1]-v[0])/0.16);for(let i=0;i<=n;i++){const t=v[0]+(v[1]-v[0])*i/n;aseg("met",orPt(s,c+f,t,v[2]-0.04),orPt(s,c+f,t,v[3]+0.04),0.018,C3(E.palo));}for(const y of [v[2],(v[2]+v[3])/2,v[3]])aseg("met",orPt(s,c+f,v[0]-0.03,y),orPt(s,c+f,v[1]+0.03,y),0.028,C3(E.palo));}}
    for(const F of FS)bFrente(s,c,F.t0+0.15,F.t1-0.15,Y,F,R);}
  if(E.techo==="plano"){orBC("memb",g,g,W-g,L-g,ye-0.75,ye-0.6,C3(0x77726a));for(const r of [[-0.04,-0.04,W+0.04,g],[-0.04,L-g,W+0.04,L+0.04],[-0.04,g,g,L-g],[W-g,g,W+0.04,L-g]])orB("conc",...r,ye,ye+0.07,BC.gris);}
  else{const a=E.techo==="a",T={L:a?L:W,ye,yc:E.yc,vuelo:E.vuelo||0.35},n=a?W:L,go=()=>{orTecho(T,-(E.vuelo||0.35),n+(E.vuelo||0.35),E.huecos||[],C3(E.colT),cmul(C3(E.colT),0.86),C3(0x6a6258));
      for(const c of [0,n])for(let i=0;i<2;i++){const p=T.L*i/2,q=T.L*(i+1)/2;for(const d of [0,c?-0.2:0.2])muTri(E.mat||"stuc",[c+d,ye,p],[c+d,ye,q],[c+d,orAguaY(T,q),q],[c+d,orAguaY(T,p),p],k);orCol(c?c-0.2:0,p,c?c:0.2,q,ye,(ye+E.yc)/2);}};
    if(E.limas)bLimas(E);else if(a)go();else orEn(W,0,Math.PI/2,0,go);}}
// techo a cuatro aguas (E.limas): cumbrera a lo largo, con un faldón en cada punta
function bLimas(E){const {W,L,ye,yc}=E,v=E.vuelo||0.35,m=W/2,y=ye-(yc-ye)*v/m,A=[-v,y,-v],B=[W+v,y,-v],C=[W+v,y,L+v],D=[-v,y,L+v],P=[m,yc,m],Q=[m,yc,L-m],k=C3(E.colT),ci=C3(0x6a6258),b=p=>[p[0],p[1]-0.06,p[2]];
  for(const [p,q,r,s,f] of [[D,Q,P,A,1],[Q,C,B,P,0.86],[D,C,Q,Q,0.93],[B,A,P,P,0.93]]){lq("zinc",p,q,r,s,cmul(k,f));if(r===s)lq("zinc",b(q),b(p),b(r),b(r),ci);else lq("zinc",b(q),b(p),b(s),b(r),ci);}
  for(const [p,q] of [[A,P],[B,P],[C,Q],[D,Q],[P,Q]])aseg("zinc",p,q,0.14,cmul(k,0.8));
  for(let i=0;i<4;i++){const t=(i+0.5)/4*m,h=lerp(ye,yc,t/m);orCol(t-m/8,t-m/8,W-t+m/8,L-t+m/8,h-0.35,h);}}
// interior común de un local: piso, muros de los lados y del fondo, cielo con planchas caídas, tubos; después, el rubro
function bLocal(w,d,y,F,R){const B=B_RUBROS[F.rubro],h=y+B_ALTO+0.1,FM=fondoMarca(),LM=luzMarca(),K=C3(F.muro||B.muro);orPlano(B.piso[0],0,0,w,d,y+0.004,true,C3(B.piso[1]));
  orBC("pint",0,0,0.06,d,y,h,K);orBC("pint",w-0.06,0,w,d,y,h,K);orBC("pint",0.06,d-0.1,w-0.06,d,y,h,K);
  const nx=Math.max(2,Math.round(w/1.2)),nz=Math.max(2,Math.round(d/1.2)),roto=[R()*nx,1+R()*(nz-1)];
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=w*i/nx,b=d*j/nz;if(Math.hypot(i+0.5-roto[0],j+0.5-roto[1])<0.9||R()<0.06){if(R()<0.6)aseg("goma",[a+0.5,h+0.4,b+0.5],[a+0.4+R()*0.3,h-0.5-R()*0.5,b+0.5],0.016,BC.negro);orEn(a+0.2+R()*0.3,b+0.2+R()*0.3,R()*0.6,0,()=>lq("pint",[0,y+0.02,0.5],[0.6,y+0.03,0.5],[0.6,y+0.07,0],[0,y+0.02,0],BC.gris));continue;}orPlano("pint",a+0.01,b+0.01,a+w/nx-0.01,b+d/nz-0.01,h,false,cmul(BC.blanco,0.8+R()*0.1));}
  orCol(0,0,w,d,h,h+0.1);for(let j=0;j<Math.max(1,Math.floor(d/2.6));j++){const z=1.4+j*2.4,v=j===1&&F.luz;orB("met",w/2-0.6,z-0.07,w/2+0.6,z+0.07,h-0.05,h-0.005,BC.blanco);orB(v?"lamp":"lac",w/2-0.55,z-0.03,w/2+0.55,z+0.03,h-0.08,h-0.05,v?C3(0xdde6e4):C3(0x8c9090));if(v)alit(0x98a4a6,w/2,B_ALTO-0.5,z);}
  B.arma(w,d,y,R,F);utLocal(w,d,y,h,F.rubro);muroLocal(w,d,y,h);orPapeles(0.4,0.4,w-0.5,d-0.6,y,Math.round(w*d*0.35),R);luzLocal(FM,LM,w,d,y,h-y);fondoPinta(FM,w,d,y,h-y);fondoAnota(w,d,y,F.rubro);}
