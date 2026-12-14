/* Metrorunners · js/mundo/maipu-universidad.js — la universidad de 5 de Abril con Las Terrazas (Maipú real), sin marca: dos pisos de ladrillo, encima un volumen
   de vidrio oscuro entre losas blancas, la terraza de acceso con su escala y el bloque blanco de atrás.
   Fuentes (dic. 2026): planta de OpenStreetMap, satélite y cuatro vistas de Street View (mayo de 2025 y enero de 2026). Interior, altos y fachadas norte y
   oriente del bloque de atrás, estimados. Se entra al hall, a una sala, a la biblioteca y al casino del oriente; arriba va cerrado.
   Marco: a = al oriente, b = al sur, desde la esquina norponiente del cuerpo principal, girado -1,6°. Script clásico. */
"use strict";
LJ_SIN.push([646,742,-81,-28]);
const UN={X:652.8,Z:-60,G:-0.0283,Y:0.15,P:1,W:66,L:21,LB:8.2,T:12.9};
const UNC={ladr:C3(0x8e8076),blanco:C3(0xc9c7be),vidrio:C3(0x22303e),marco:C3(0x40464a),gris:C3(0x5c6064),horm:C3(0x99958b)};
const unW=(a,b)=>{const c=Math.cos(UN.G),s=Math.sin(UN.G);return [UN.X+a*c-b*s,UN.Z+a*s+b*c];};
function universidadConstruir(){const m=(n,f)=>estEn(n,UN.X,UN.Z,UN.G,f),o=unW(4,-17.6),e=unW(68.6,2.4);
  bEdificio({id:370,x:UN.X,z:UN.Z,ang:UN.G,W:UN.W,L:UN.L,Y:UN.P+0.02,v:2.9,ye:UN.T-0.5,techo:"plano",mat:"brick",col:0x8e8076,zocalo:0x6a4a3c,frentes:[
    {s:"s",t0:28.6,t1:33.2,i0:22,i1:40,d:13,tipo:"vitrina",puerta:1.6,rubro:"hallcampus",marco:0x3a3d40,caja:[16.6,11.4,"civic"],luz:true},
    {s:"s",t0:44,t1:47,i0:41,i1:54,d:11,tipo:"vitrina",puerta:0.9,rubro:"aula",marco:0x3a3d40},
    {s:"s",t0:58,t1:61,i0:55,i1:65,d:14,tipo:"vitrina",puerta:0.9,rubro:"bibliocampus",marco:0x3a3d40,caja:[1,7.4,"civilian"]}],fuera(E,R){unFrente(R);unLados(R);}});
  bEdificio({id:371,x:o[0],z:o[1],ang:UN.G,W:45,L:17.4,Y:UN.P,v:2.9,ye:11.4,techo:"plano",mat:"stuc",col:0xb9b7ae,zocalo:0x8a8880,frentes:[],fuera(E,R){unAtras(R);}});
  bEdificio({id:372,x:e[0],z:e[1],ang:UN.G,W:14,L:15,Y:0.3,v:2.8,ye:4.1,techo:"plano",mat:"stuc",col:0x7a6c62,zocalo:0x5c5048,frentes:[{s:"s",t0:4,t1:10,i0:0.4,i1:13.6,d:11,tipo:"abierta",baja:0.15,rubro:"casinoinst",cortina:0x6c7478,caja:[8.6,7.6,"civilian"]}]});
  m("@un0",unTerraza);m("@un1",unRecinto);}
// banda de ventanas de un piso: vano oscuro, vidrios y palillos claros; s = cara, c = plano
function unBanda(s,c,t0,t1,y0,y1,n,R,k){const e=s==="s"||s==="e"?1:-1;for(let i=0;i<n;i++){const p=lerp(t0,t1,i/n),q=lerp(t0,t1,(i+1)/n);orCara("dark",s,c+e*0.02,p,q,y0,y1,cmul(UNC.vidrio,0.7+R()*0.6));if(R()>0.18)orCara("glass",s,c+e*0.06,p,q,y0,y1,BC.vidrio);else if(R()<0.4)for(let h=y0+0.15;h<y1-0.2;h+=0.4)aseg("wood",orPt(s,c+e*0.08,p+0.05,h),orPt(s,c+e*0.08,q-0.05,h+0.08),0.16,cmul(BC.madera,0.7+R()*0.4));
    if(R()<0.35)orCara("lino",s,c+e*0.035,p+0.05,q-0.05,y0+R()*0.7,y1,cmul(BC.blanco,0.65));}
  for(let i=0;i<=n;i++){const t=lerp(t0,t1,i/n);orCara("stuc",s,c+e*0.075,Math.max(t0,t-0.035),Math.min(t1,t+0.035),y0,y1,k);}for(const h of [y0,y0+(y1-y0)*0.62,y1-0.07])orCara("stuc",s,c+e*0.078,t0,t1,h,h+0.07,k);}
function unFrente(R){const {W,L,P,LB,T}=UN,C=UNC,K=C.marco,bx=(k,a0,a1,d0,d1,y0,y1,c,ch)=>(ch?orBC:orB)(k,a0,L+d0,a1,L+d1,y0,y1,c);
  // franjas de ventanas de los dos pisos de ladrillo, entre pilares blancos
  for(const [t0,t1,f0] of [[17.8,22.2,0],[22.5,26.8,0],[36.4,41,0],[41.3,50,1],[50.3,57.2,1],[57.5,65,1]]){if(!f0)unBanda("s",L,t0,t1,P+1,P+2.5,Math.round((t1-t0)/1.1),R,C.blanco);unBanda("s",L,t0,t1,P+4.2,P+5.9,Math.round((t1-t0)/1.1),R,C.blanco);}
  for(const t of [17.5,22.35,26.75,36.2,41.15,50.15,57.35])bx("stuc",t-0.15,t+0.15,0,0.14,P,LB-0.5,C.blanco);
  // paño blanco del lienzo, sin letras, y el balcón del poniente
  bx("stuc",0.6,12.6,0.01,0.05,P+2.5,P+4.6,cmul(C.blanco,0.95));bx("pint",1,4.6,0.05,0.055,P+2.9,P+4.2,C3(0xa8512c));lq("stuc",[9.6,P+4.6,L+0.06],[12.6,P+4.6,L+0.06],[12.2,P+3.2,L+0.5],[10.4,P+3.6,L+0.3],cmul(C.blanco,0.8));
  orCara("dark","s",L+0.02,14.2,17.2,P+0.05,LB-0.6,BC.negro);bx("stuc",13.9,14.2,0,1.3,P,LB-0.5,C.blanco,true);bx("stuc",13.9,17.4,0,1.3,P+3.3,P+3.6,C.blanco,true);for(const h of [0.5,1]){aseg("met",[14.2,P+3.6+h,L+1.25],[17.4,P+3.6+h,L+1.25],0.04,K);}for(let i=0;i<8;i++)aseg("met",[14.3+i*0.43,P+3.6,L+1.25],[14.3+i*0.43,P+4.6,L+1.25],0.03,K);
  // cuerpo de ladrillo del acceso, con su alero de fierro y la puerta
  bx("brick",26.95,28.5,0,1.2,P,LB+0.6,C.ladr,true);bx("brick",33.4,35.2,0,1.2,P,LB+0.6,C.ladr,true);bx("brick",28.5,33.4,0,1.2,P+3.2,LB-1.6,C.ladr,true);orCara("dark","s",L+0.05,28.6,33.3,LB-1.6,LB-0.5,BC.negro);unBanda("s",L+0.3,28.6,33.3,LB-1.6,LB-0.5,4,R,K);
  for(let i=0;i<=8;i++)aseg("met",[28+i*0.85,P+3.35,L+1.2],[28+i*0.85,P+3.5,L+3.6],0.07,K);for(const d of [1.4,2.5,3.6])aseg("met",[28,P+3.3+d*0.06,L+d],[34.8,P+3.3+d*0.06,L+d],0.08,K);for(const a of [28.4,34.4])aseg("met",[a,LB-1.2,L+1.2],[a,P+3.5,L+3.5],0.04,K);
  // letrero blanco de arriba, sin letras
  bx("stuc",26.6,36.4,1.62,1.75,LB+0.2,LB+2,C.blanco);bx("pint",27.2,28.8,1.75,1.756,LB+0.5,LB+1.7,C3(0x34506e));bx("pint",29.3,35.6,1.75,1.756,LB+0.95,LB+1.3,cmul(C3(0x34506e),0.9));for(const a of [27.5,35.4])orB("met",a,L+1.2,a+0.1,L+1.62,LB+0.9,LB+1,K);
  // losa blanca, volumen de vidrio y losa del techo que vuelan sobre la vereda
  for(const [p,q] of [[-0.6,26.95],[28.5,33.4],[35.2,W-1.4]])bx("conc",p,q,0,1.2,LB-0.5,LB,C.blanco);orCol(-0.6,L,W-1.4,L+1.2,LB-0.5,LB);const g0=0.2,g1=W-2.2,n=36;
  for(let i=0;i<n;i++){const p=lerp(g0,g1,i/n),q=lerp(g0,g1,(i+1)/n),b=L+0.7;for(const [y0,y1] of [[LB,LB+2.1],[LB+2.1,T-0.5]]){orCara("dark","s",b-0.1,p,q,y0,y1,cmul(C.vidrio,0.65+R()*0.7));if(R()>0.13)orCara("glass","s",b,p,q,y0,y1,BC.vidrio);}orCara("stuc","s",b+0.02,p,p+0.06,LB,T-0.5,K);}
  for(const y of [LB,LB+1,LB+2.08,LB+3.2,T-0.56])orCara("stuc","s",L+0.73,g0,g1,y,y+0.06,K);orCol(g0,L,g1,L+0.7,LB,T-0.5);for(const [a,s] of [[g0,"w"],[g1,"e"]])orCara("dark",s,a,L,L+0.7,LB,T-0.5,C.vidrio);
  bx("conc",-0.9,W-1.4,-0.1,2.2,T-0.5,T,C.blanco);orCol(-0.9,L,W-1.4,L+2.2,T-0.5,T);
  // marco blanco y muro de ladrillo que remata el oriente
  bx("stuc",W-2.2,W-1.4,0,1.7,P,T-0.5,C.blanco,true);bx("brick",W-1.4,W,0,1.5,P,T+0.5,C.ladr,true);
}
function unLados(R){const {W,L,P,LB,T}=UN,C=UNC;
  // poniente: losas blancas con su baranda y las ventanas de los tres pisos
  for(const y of [LB-0.5,T-0.5])orB("conc",-1,0,0,L,y,y+0.5,C.blanco);orCol(-1,0,0,L,T-0.5,T);orCol(-1,0,0,L,LB-0.5,LB);unBanda("w",0,11,20,LB+0.9,LB+3.2,7,R,C.marco);unBanda("w",0,11,20,P+4.2,P+5.9,7,R,C.blanco);for(const y of [0.5,1])aseg("met",[-0.95,LB+y,0],[-0.95,LB+y,L],0.04,C.marco);for(let i=0;i<=12;i++)aseg("met",[-0.95,LB,i*L/12],[-0.95,LB+1,i*L/12],0.03,C.marco);
  // oriente: ladrillo casi ciego, con los tubos de aire
  for(const y of [P+4.4,LB+1.4])unBanda("e",W,14.5,17,y,y+1.1,2,R,C.blanco);for(const b of [6,8.2])for(const y of [0,1]){orB("zinc",W+0.02,b,W+0.5,b+0.5,P,T-0.3,cmul(BC.metal,0.9));break;}
  // norte
  for(const [t0,t1] of [[50.5,64]])for(const y of [P+1,P+4.2,LB+0.9])unBanda("n",0,t0,t1,y,y+1.5,9,R,C.blanco);
  for(let i=0;i<6;i++){const a=6+i*9.5;orBC("met",a,6,a+2.6,7.8,T-1.1,T+0.5,cmul(BC.metal,0.75+R()*0.3));}for(const b of [2,15])aseg("zinc",[4,T-0.6,b],[58,T-0.6,b],0.4,BC.metal);}
// bloque blanco de atrás: tres pisos de ventanas, mirador de vidrio al poniente
function unAtras(R){const C=UNC,W=45,L=17.4,y0=UN.P;for(let f=0;f<3;f++){const y=y0+0.9+f*3.3;for(const [t0,t1] of [[4,9.4],[10.2,15.6]])unBanda("w",0,t0,t1,y,y+1.5,4,R,C.marco);for(let i=0;i<6;i++)unBanda("n",0,1.5+i*7.2,7.2+i*7.2,y,y+1.5,4,R,C.marco);for(const [t0,t1] of [[2,7.4],[9,15]])unBanda("e",W,t0,t1,y,y+1.5,4,R,C.marco);}
  for(const s of ["w","n"])for(let f=1;f<4;f++){if(s==="w")orB("conc",-0.12,0,0,L,y0+f*3.3-0.1,y0+f*3.3+0.1,C.blanco);else orB("conc",0,-0.12,W,0,y0+f*3.3-0.1,y0+f*3.3+0.1,C.blanco);}
  for(const [q,c,t0,t1] of [["w",-1.3,14.2,17.2],["n",14.2,-1.3,0],["s",17.2,-1.3,0]])for(let f=0;f<3;f++){const y=y0+f*3.3;orCara("dark",q,c,t0,t1,y+0.35,y+3,C.vidrio);orCara("glass",q,c+(q==="s"?0.03:-0.03),t0,t1,y+0.35,y+3,BC.vidrio);}for(let f=0;f<=3;f++)orB("conc",-1.4,14.1,0,17.3,y0+f*3.3-0.3,y0+f*3.3+0.35,C.blanco);orCol(-1.3,14.2,0,17.2,0,y0+10);
  for(let i=0;i<4;i++)orBC("met",4+i*10,6,6.4+i*10,7.6,10.8,12.1,cmul(BC.metal,0.8+R()*0.2));orBC("stuc",36,9,41,14,10.8,13.2,C.blanco);}
/* ---- terraza de acceso ---- */
function unTerraza(){const R=aRand(6201),{Y,P,L}=UN,C=UNC,b0=L,b1=L+5.4,a0=19,a1=66,h=(P-Y)/5;orCol(a0,b0,a1,b1,0,P);orCol(13,b0,a0,b0+1.4,0,P);orPlano("conc",13,b0,a0,b0+1.4,P,true,C.horm);orCara("conc","s",b0+1.4,13,a0,0,P,C.horm);orCara("conc","w",13,b0,b0+1.4,0,P,C.horm);
  for(let i=0;i<12;i++)for(let j=0;j<2;j++){const a=lerp(a0,a1,i/12),q=lerp(a0,a1,(i+1)/12),b=lerp(b0,b1,j/2);orPlano("conc",a,b,q,b+(b1-b0)/2,P,true,cmul(C.horm,0.85+R()*0.2));}
  for(let i=0;i<12;i++)orCara("conc","s",b1,lerp(a0,a1,i/12),lerp(a0,a1,(i+1)/12),0,P,cmul(C.gris,0.85+R()*0.15));orCara("conc","e",a1,b0,b1,0,P,C.gris);orCara("conc","w",a0,b0+1.4,b1,0,P,C.gris);
  for(let i=1;i<5;i++){const y=P-h*i;orBC("conc",a0-0.5*i,b0+1.4,a0-0.5*(i-1),b1,0,y,cmul(C.gris,0.95+R()*0.2));}for(const b of [b0+1.5,b1-0.1])aseg("met",[a0,P+0.9,b],[a0-2,Y+0.9,b],0.05,BC.metal),aseg("met",[a0,P,b],[a0,P+0.9,b],0.05,BC.metal),aseg("met",[a0-2,Y,b],[a0-2,Y+0.9,b],0.05,BC.metal);
  caReja([[a0,b1-0.08],[a1-0.1,b1-0.08],[a1-0.1,b0+1.6]],1.05,R,C.marco,P,0.1);
  // rayado sin letras en el muro y basura del acceso
  orEn(0,b1+0.002,0,0,()=>giRayado(48,56,0,0.2,0.95,R));orPapeles(21,b0+0.3,64,b1-0.3,P,50,R);
  for(const [a,b] of [[24,b0+3.6],[38.5,b0+3.4],[52,b0+3.8]])orEn(a,b,0,P,()=>{orB("conc",0,0,2.2,0.5,P,P+0.45,C.horm);orCol(0,0,2.2,0.5,P,P+0.45);});
  for(let i=0;i<6;i++)orEn(27+i*0.9,b0+2.2+(i%2)*0.4,R()*3,P,()=>rbSilla(0,0,0,P,0xa8582c,R()<0.7));}
/* ---- rejas, jardín y palmeras ---- */
function unRecinto(){const R=aRand(6202),{Y,L}=UN,C=UNC,K=C3(0x4c5054),pil=(a,b)=>orBC("brick",a-0.25,b-0.25,a+0.25,b+0.25,0,Y+2.2,C.ladr),b=L+5.6;
  // frente: portón del poniente entreabierto, y al oriente pilares de ladrillo con reja
  pil(-2.4,b-6);caReja([[-2.1,b-5.9],[6,b-3.4]],2.3,R,K,Y,0);orEn(6.2,b-3.2,-0.5,0,()=>caReja([[0,0],[4.2,0]],2.3,R,K,Y,0));
  for(let i=0;i<6;i++){const a=67+i*4.4;pil(a,b);if(i<5&&i!==2)caReja([[a+0.3,b],[a+4.1,b]],1.9,R,K,Y,0);}caReja([[89.3,b-0.3],[89.3,-4]],1.9,R,K,Y,0.1);
  // poniente: reja con pilares, matas y alambre de púas
  const P=[[-2.6,13],[-1.9,5],[-1.2,-3],[-0.4,-11],[0.4,-19]];for(let i=0;i<4;i++){pil(...P[i]);if(i!==1)caReja([[P[i][0]+0.02,P[i][1]-0.3],[P[i+1][0]-0.02,P[i+1][1]+0.3]],2,R,K,Y,0);}pil(...P[4]);caReja([[0.7,-19],[60,-19.4]],2,R,K,Y,0.1);
  for(const [p,q] of [[P[0],P[1]],[P[2],P[3]],[P[3],P[4]]])for(let i=0;i<18;i++){const t=i/18,u=(i+1)/18,f=x=>[lerp(p[0],q[0],x)+Math.sin(x*56)*0.12,Y+2.15+Math.cos(x*56)*0.16,lerp(p[1],q[1],x)];aseg("met",f(t),f(u),0.02,BC.metal);}
  const mata=(a,c,w,h,k)=>{const p=unW(a,c);pzMata(p[0],Y,p[1],w,h,k);};for(let i=0;i<22;i++)mata(67.6+R()*21,L+1.5+R()*3.2,1.2+R()*0.8,0.8+R()*0.8,R()<0.3?0x8a8252:0x56703c);for(let i=0;i<10;i++)mata(0.6+R()*2,-17+R()*14,1.1+R()*0.6,0.9+R()*0.7,0x56703c);for(let i=0;i<10;i++)mata(0.5+R()*9,L+1+R()*1.6,1.1+R()*0.8,0.8+R()*0.9,0x62763e);
  // jardinera de la esquina
  orBC("conc",-1.6,L+0.5,-1.4,L+4,Y,Y+0.5,C.horm);
  const pal=(a,c,h,s)=>{const p=unW(a,c);pzPalma(p[0],p[1],h,Y,s);};pal(70.5,L+3.2,5.5,6211);pal(2.4,-14,6,6212);pal(1,-7,2.6,6213);const lv=PZ_LEVE;PZ_LEVE=true;for(const [a,c,h,t] of [[8.5,L+4.6,4.5,0],[78,-6,6,0],[85,4,6.5,0],[84,15,6,1],[56,-9,6,0]]){const p=unW(a,c);pzArbol(p[0],p[1],h,t,Y+0.004,6220+a|0);}PZ_LEVE=lv;
  for(const [a,h] of [[67.6,8],[69,8.4]]){acylL("stuc",a,Y,L+4.4,0.05,h,8,BC.blanco,true);orCol(a-0.05,L+4.35,a+0.05,L+4.45,Y,Y+h);}lq("fab",[69.05,8.1,L+4.4],[70.2,7.8,L+4.7],[70,7,L+4.6],[69.05,6.9,L+4.4],C3(0x8a2f2c));
  // patio de atrás: toldos y contenedores de basura
  for(let i=0;i<3;i++){const a=14+i*9;orEn(a,-18.9,0,0,()=>{orB("plas",0,0,1.3,0.9,Y,Y+1.1,C3(0x3f5a44));orCol(0,0,1.3,0.9,Y,Y+1.1);});}orPapeles(50,-16,66,-2,Y+0.02,20,R);}
