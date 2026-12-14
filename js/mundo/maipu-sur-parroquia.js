/* Metrorunners · js/mundo/maipu-sur-parroquia.js — la parroquia de la calle Carmen Luisa Correa (silueta 104), nivel A: nave, altar y anexo.
   Fuentes (dic. 2026): Street View (paños de ladrillo entre pilares claros, acceso de madera y la torre de hojas triangulares al suroriente) y satélite
   (techo de dos paños con la cumbrera en diagonal y el anexo bajo al poniente). Supuesto: todo lo de adentro, según iglesias modernas del barrio. Script clásico. */
"use strict";
const SQ={x:-109,z:92,W:27,L:26,y:0.25,
  // techo: esquinas bajas, cumbrera en diagonal de norte a suroriente
  P:{no:[0,5.2,0],ne:[27,5.2,0],se:[27,6.2,26],so:[0,5.2,26],c1:[8.5,7.8,0],c2:[21.5,9.4,21]}};
function* sqDentro(){const R=aRand(1041),y=SQ.y,M=C3(0x7a5232),B=BC;
  for(let i=0;i<3;i++)orPlano("parq",0.35+i*8.77,0.35,0.35+(i+1)*8.77,25.65,y+0.004,true,C3(0x8a6a4a));yield;
  // presbiterio: tarima, altar de piedra, ambón y cruz de madera en el muro norte
  orBC("marmol",6,0.35,21,5.2,y,y+0.18,C3(0xb9b2a4));orBC("marmol",7,0.35,20,4.5,y+0.18,y+0.36,C3(0xc4bdaf));const h=y+0.36;orBC("marmol",11.6,2.6,15.4,3.6,h,h+0.95,C3(0xd0cabd));orB("marmol",11.4,2.5,15.6,3.7,h+0.95,h+1.07,C3(0xdcd6ca));
  orBC("wood",17.4,3.2,18,3.7,h,h+1.1,M);orB("wood",17.3,3.1,18.1,3.8,h+1.1,h+1.16,M);orB("wood",13.35,0.42,13.65,0.6,y+2.4,y+6.6,C3(0x5a3a22));orB("wood",12.2,0.42,14.8,0.6,y+4.9,y+5.2,C3(0x5a3a22));for(const a of [8,9.2,10.4]){orB("wood",a,0.8,a+0.7,1.4,h+0.42,h+0.5,M);orB("wood",a,0.8,a+0.7,0.86,h+0.5,h+1.3,M);orCol(a,0.8,a+0.7,1.4,h,h+1.3);}
  for(const a of [10.8,16]){acylL("cromo",a,h,3.4,0.12,0.03,12,C3(0xa8904a),true);acylL("cromo",a,h,3.4,0.025,1.2,8,C3(0xa8904a),true);}yield;
  // bancas en dos columnas; varias corridas, volcadas o hechas barricada
  const banca=(a,b,g,w,c)=>orEn(a,b,g,y,()=>{const k=cmul(M,0.8+R()*0.4);if(c){orB("wood",0,0,w,0.06,y+0.04,y+0.48,k);orB("wood",0,0.06,w,0.92,y+0.02,y+0.07,k);orCol(0,0,w,0.9,y,y+0.48);return;}orB("wood",0,0,w,0.42,y+0.42,y+0.47,k);orB("wood",0,0.4,w,0.45,y+0.5,y+0.95,k);for(const u of [0.1,w-0.16])orB("wood",u,0.02,u+0.06,0.44,y,y+0.9,k);orCol(0,0,w,0.46,y,y+0.95);});
  for(let i=0;i<10;i++){const b=7.4+i*1.45;for(const [a,w] of [[2.6,9.4],[15,9.4]]){const t=R();if(t<0.14)continue;banca(a+(t<0.4?R()*0.5:0),b+(t>0.8?0.2:0),t>0.75?(R()-0.5)*0.12:0,w*(t<0.5?1:0.62),t>0.88);}if(i%3===2)yield;}
  banca(17.4,23.2,0.3,3,true);banca(5.4,22.6,-0.2,3,false);
  // pila bautismal, confesionario, alcancía y velas
  acylL("marmol",3.2,y,3.6,0.22,0.8,12,C3(0xb4ada0),true);acylL("marmol",3.2,y+0.8,3.6,0.5,0.22,16,C3(0xc4bdaf),true);orCol(2.75,3.15,3.65,4.05,y,y+1.02);orEn(0.4,9.5,0,y,()=>{orB("wood",0,0,1.1,2.4,y,y+2.3,M);for(const b of [0.15,1.65])orB("dark",1.1,b,1.106,b+0.6,y+0.1,y+2,B.negro);orB("fab",1.1,0.95,1.12,1.5,y+0.3,y+2,C3(0x5a2a3a));orCol(0,0,1.1,2.4,y,y+2.3);});
  for(let i=0;i<9;i++)acylL("lac",24.6+(i%3)*0.3,y+0.9,2+Math.floor(i/3)*0.25,0.03,0.06+R()*0.14,6,C3(0xd8d0b8),true);orBC("met",24.3,1.8,25.6,2.8,y,y+0.9,B.grisO);
  orEscombro(24,20,2,1.6,y,1.3,30,R);orPapeles(2,6,25,24,y,60,R);yield;
  // vigas a la cumbrera y lámparas colgantes
  const V=SQ.P,al=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);for(const t of [0,0.25,0.5,0.75,1]){const c=al(V.c1,V.c2,t),o=al(V.no,V.so,t),e=al(V.ne,V.se,t);for(const q of [o,e])aseg("wood",[Math.min(26.6,Math.max(0.4,q[0])),q[1]-0.25,Math.min(25.6,Math.max(0.4,q[2]))],[c[0],c[1]-0.25,Math.max(0.4,c[2])],0.26,C3(0x6a4628));}aseg("wood",[V.c1[0],V.c1[1]-0.25,0.4],[V.c2[0],V.c2[1]-0.25,V.c2[2]],0.3,C3(0x5a3a22));
  for(const [a,b] of [[7,10],[19,10],[7,18],[19,18]]){aseg("goma",[a,6,b],[a,4.2,b],0.02,B.negro);acylL("met",a,3.9,b,0.3,0.3,12,C3(0x8a7a50),true);}alit(0xffd8a8,13.5,3.6,4);alit(0x9aa4b0,13.5,4.2,20);yield;}
function sqFuera(){const {W,L,y,P}=SQ,LA=C3(0xa0583e),PI=C3(0xc9bfa8),g=0.3;orBC("conc",0,0,W,L,0,y,BC.gris);
  const V={n:[],s:[[11.4,14.6,y,3],[2,9,4.1,4.9],[17,20,4.1,4.9]],w:[[19,20.2,y,2.5],[2,16,4.2,4.9]],e:[[2,10,4.2,4.9],[13,22,4.2,4.9]]};
  for(const s of ["n","s","w","e"]){const hz=s==="n"||s==="s",c=s==="e"?W:s==="s"?L:0,T=hz?W:L,o=s==="e"||s==="s"?1:-1;orMuro("brick",s,c,hz?g:0,hz?T-g:T,y,5.2,V[s],LA,g);
    for(let t=0;t<=T+0.1;t+=T/6){const a=Math.max(0,Math.min(T-0.5,t-0.25)),u=Math.min(c,c+o*0.22),v=Math.max(c,c+o*0.22);if(V[s].some(q=>q[2]<1&&a<q[1]&&a+0.5>q[0]))continue;if(hz)orBC("stuc",a,u,a+0.5,v,0.15,5.3,PI);else orBC("stuc",u,a,v,a+0.5,0.15,5.3,PI);}
    for(const q of V[s])if(q[2]>1){orCara("glass",s,c-o*0.14,...q,C3(0x8a9a70));const n=Math.round((q[1]-q[0])/1.2);for(let i=0;i<=n;i++){const t=q[0]+(q[1]-q[0])*i/n;aseg("met",orPt(s,c-o*0.14,t,q[2]),orPt(s,c-o*0.14,t,q[3]),0.05,BC.grisO);}}}
  // tímpanos sobre los muros y techo de paños
  const K=C3(0x9a8f80),Z=C3(0xa69c8c),T3=(k,a,b,c,col)=>{lq(k,a,b,c,c,col);lq(k,c,b,a,a,cmul(col,0.7));},q=P;T3("stuc",q.ne,q.no,q.c1,PI);T3("stuc",[0,5.2,26],[27,5.2,26],q.se,PI);T3("stuc",[27,5.2,26],[27,5.2,0],q.se,PI);
  const up=(p,d)=>[p[0],p[1]+d,p[2]];for(const [a,b,c,col] of [[q.no,q.so,q.c2,Z],[q.no,q.c2,q.c1,Z],[q.so,q.se,q.c2,K],[q.se,q.ne,q.c2,K],[q.ne,q.c1,q.c2,K]]){lq("zinc",up(a,0.15),up(b,0.15),up(c,0.15),up(c,0.15),col);lq("wood",c,b,a,a,C3(0x7a5a3a));}
  for(const [a,b] of [[q.no,q.so],[q.so,q.se],[q.se,q.ne],[q.ne,q.c1],[q.c1,q.no]])aseg("conc",up(a,0.05),up(b,0.05),0.3,PI);orCol(0,0,W,L,9.4,9.6);
  // portada de madera con alero
  const M=C3(0x7a4a2a);for(const a of [11.3,14.5])orB("wood",a,L-0.3,a+0.12,L+0.1,y,3,M);orB("wood",10.8,L-0.1,15.2,L+1.8,3.05,3.25,M);orB("wood",10.1,L+0.02,11.3,L+0.12,y,2.9,cmul(M,0.8));orEn(14.8,L+0.1,-0.9,0,()=>orB("wood",0,0,1.5,0.07,y,2.9,cmul(M,0.8)));orBC("conc",10.6,L,15.4,L+1.4,0,0.2,BC.gris);
  // torre: dos hojas triangulares que se juntan arriba, con cruz
  const A=[21.4,0.15,L+0.5],B=[25.6,0.15,L+0.5],C=[25.2,17,L+0.9],D=[26.4,0.15,L-1.4],H=BC.blanco;const hoja=(a,b,c,n,col)=>{const m=p=>[p[0]+n[0],p[1],p[2]+n[1]];lq("stuc",a,b,c,c,col);lq("stuc",c,b,a,a,col);lq("stuc",m(a),m(b),m(c),m(c),col);lq("stuc",m(c),m(b),m(a),m(a),col);for(const [p,q] of [[a,c],[b,c]]){lq("stuc",p,q,m(q),m(p),cmul(col,0.8));lq("stuc",m(p),m(q),q,p,cmul(col,0.8));}};
  hoja(A,B,C,[0,0.35],H);hoja(B,D,C,[0.4,0.1],C3(0x8a6a58));orCol(21.4,L+0.5,25.6,L+0.9,0,6);orCol(25.4,L+0.1,26.8,L+0.6,0,6);orCol(23,L+0.5,25.6,L+0.9,6,12);aseg("met",[25.2,16.8,L+1],[25.2,19,L+1],0.1,BC.grisO);aseg("met",[24.6,18.3,L+1],[25.8,18.3,L+1],0.1,BC.grisO);
  // pilares de ladrillo y reja a la calle
  for(const a of [-8,-3.5,1,5.5,10,16,20.5,25,29.5])orBC("brick",a-0.25,L+3.5,a+0.25,L+4,0.15,2.5,LA);for(const a of [-8,-3.5,1,5.5,16,20.5,25])suRejaB(a+0.25,L+3.75,a+4.25,L+3.75,0.15,2.1,BC.grisO);}
function suParroquia(){const e=SQ;orEdificio({id:104,x:e.x,z:e.z,ang:0,W:e.W,L:e.L,alto:9.4,kind:"civic",dia:()=>0.6,fuera:sqFuera,lejos(){},dentro:sqDentro,
    botin:[{id:"b104-altar",rotulo:"SAGRARIO",a:9.4,b:3,y:e.y+0.36,tabla:"civilian"},{id:"b104-colecta",rotulo:"COLECTA",a:15.6,b:25,y:e.y,tabla:"civic"},{id:"b104-acopio",rotulo:"AYUDA",a:24.4,b:7,y:e.y,tabla:"civilian"}]});
  // anexo: sacristía y salón
  suB({id:1041,x:-118,z:97.4,ang:0,W:8.8,L:19.4,ye:3.6,techo:"plano",v:2.5,col:0xc2b498,zocalo:0x8a6a50,frentes:[{s:"w",t0:3,t1:7,d:7.6,tipo:"abierta",baja:0,rubro:"tramites",caja:[2,4.4,"civic"]},{s:"w",t0:10,t1:16,d:7.6,tipo:"abierta",baja:0.1,rubro:"soda",caja:[3.4,3.6,"commercial"]}]});}
suReserva([SQ]);
