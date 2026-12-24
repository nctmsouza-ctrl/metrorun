/* Metrorunners · js/mundo/maipu-avenidas-objetos.js — lo que está en pie (y lo que ya no) en Pajaritos y 5 de Abril: refugios del corredor,
   semáforos negros de visera blanca, postes de hormigón con sus cables, faroles altos, vallas verdes, toldos, rejillas, baches y barreras.
   Medidas y posiciones de la foto aérea y de las fotos del cruce. Su azar es propio: igual en servidor y navegador. Script clásico. */
"use strict";
// refugio de andén: losa plana de canto rojo sobre una fila de columnas al centro, con banca a ambos lados. eje: 0 a lo largo de x, 1 de z
function avRefugio(x,z,L,eje,est){
  const Y=PZM.Y,yaw=eje?Math.PI/2:0,h=2.65,n=Math.max(2,Math.round(L/3)),R=aRand((x*7+z*3+400)|0),P=(u,v)=>eje?[x+v,z+u]:[x+u,z+v],cae=est===2,w=3.1,ub=L/6+0.08,g=0.5,yc=u=>h-(u-ub)*Math.tan(g); // ub: donde se partió la losa; de ahí cuelga con g de caída
  for(let i=0;i<n;i++){const u=-L/2+0.8+i*(L-1.6)/(n-1),[a,b]=P(u,0),baja=cae&&i===n-1;pzCaja("PZ_MET",a,Y,b,0.14,baja?yc(u)-0.04:h,0.2,yaw,0x3a4044);pzChoca(a,Y,b,0.22,baja?yc(u):h,0.22);
    if(!baja)for(const s of [-1,1]){const q=P(u,s*1.2);pzBarra("PZ_MET",[a,Y+h-0.55,b],[q[0],Y+h,q[1]],0.035,0x3a4044);}}
  const tramo=(u0,u1,y,rol)=>{const [a,b]=P((u0+u1)/2,0);pzCaja("PZ_MET",a,y,b,u1-u0,0.2,w,yaw,0x74281f,{arriba:0x5f5d56,matArriba:"PZ_HOR",rol});pzCaja("PZ_MET",a,y-0.02,b,u1-u0-0.16,0.02,w-0.16,yaw,0x5a5c58,{rol});};
  if(cae){tramo(-L/2,ub,Y+h,0);{const l=L/2-ub,um=ub+l/2*Math.cos(g),[a,b]=P(um,0),y=Y+h-l/2*Math.sin(g),rol=eje?g:-g;pzCaja("PZ_MET",a,y,b,l,0.2,w,yaw,0x74281f,{arriba:0x5f5d56,matArriba:"PZ_HOR",rol});
    for(let i=0;i<5;i++){const u=ub+l*Math.cos(g)*(i+0.5)/5,q=P(u,0),e=l*Math.cos(g)/5;pzChoca(q[0],Y+yc(u)-0.1,q[1],eje?w:e,0.36,eje?e:w);}}pzChoca(...(q=>[q[0],Y+h,q[1]])(P(-L/6+0.04,0)),eje?w:L*2/3+0.08,0.2,eje?L*2/3+0.08:w);pzEscombros(...((q)=>[q[0],Y,q[1]])(P(L/2-0.6,0.3)),0.7,14,R,false);}else{tramo(-L/2,L/2,Y+h,0);pzChoca(x,Y+h,z,eje?w:L,0.2,eje?L:w);}
  for(const s of [-0.45,0.45]){const [a,b]=P(0,s);pzCaja("PZ_MET",a,Y+0.42,b,L*0.62,0.05,0.36,yaw,0x596064);for(const u of [-L*0.26,L*0.26]){const q=P(u,s);pzCaja("PZ_MET",q[0],Y,q[1],0.06,0.42,0.3,yaw,0x484e52);}}
  {const [a,b]=P(0,0),l=L*0.62;pzChoca(a,Y,b,eje?1.26:l,0.47,eje?l:1.26);}
  // vidrio a media altura entre columnas: casi todos rotos
  for(let i=0;i+1<n-(cae?1:0);i++){const u0=-L/2+0.8+i*(L-1.6)/(n-1),u1=u0+(L-1.6)/(n-1),e=1+(R()*3|0),a=P(u0+0.08,0),b=P(u1-0.08,0);pzQ("PZ_VID",[a[0],Y+0.7,a[1]],[b[0],Y+0.7,b[1]],[b[0],Y+2.2,b[1]],[a[0],Y+2.2,a[1]],0x768682,[[e*0.25+0.002,0],[e*0.25+0.248,0],[e*0.25+0.248,1],[e*0.25+0.002,1]]);const m=P((u0+u1)/2,0.8);pzQuiebre(m[0],Y,m[1],e*3,0.8,R);}
}
// cabeza de semáforo: tres luces apagadas, caja negra y ribete blanco. T lleva puntos locales al mundo
function avCabeza(x,y,z,yaw,rol,viva){
  pzCaja("PZ_MET",x,y,z,0.4,1.06,0.05,yaw,0xa8a89e,{rol});const c=Math.cos(yaw),s=Math.sin(yaw);pzCaja("PZ_MET",x+s*0.1,y+0.04,z+c*0.1,0.34,0.98,0.2,yaw,0x121314,{rol});
  for(let i=0;i<3;i++){const h=y+0.16+i*0.31,px=x+s*0.21,pz=z+c*0.21,on=viva&&i===2;pzCaja(on?"E":"PZ_MET",px,h,pz,0.2,0.2,0.02,yaw,on?0xc23420:[0x1c3a2a,0x4a3a18,0x451a16][i],{rol});pzCaja("PZ_MET",px+s*0.07,h+0.19,pz+c*0.07,0.26,0.025,0.16,yaw,0x0c0d0e,{rol,cab:0.2});}
  if(viva){lightAt(0xd03a20,x+s*0.8,y+0.7,z+c*0.8,0.22);glowAt(0xd03a20,x+s*0.3,y+0.88,z+c*0.3,0.8,0.8,0.25);}
}
// semáforo: yaw, hacia dónde miran las luces; brazo, largo del brazo (a la izquierda de quien las mira); cae, tumbado
function avSemaforo(x,z,y,yaw,o){
  o=o||{};const c=Math.cos(yaw),s=Math.sin(yaw),col=0x1d1f21,b=o.brazo||0,h=b?5.7:3.4;
  if(o.cae){const T=pzT(x,y+0.1,z,yaw,1.5);pzBarra("PZ_MET",T(0,0,0),T(0,h,0),0.075,col,8);const p=T(0,h-0.6,0);avCabeza(p[0],y+0.1,p[2],yaw+0.6,1.5);for(let i=0;i<4;i++){const q=T(0,0.7+i*h/4,0);pzChoca(q[0],y,q[2],0.6,0.25,0.6,"f");}pzEscombros(x,y,z,0.35,7,aRand(x*3|0),false);return;}
  pzBarra("PZ_MET",[x,y,z],[x,y+h,z],0.085,col,10,0.06);pzCaja("PZ_HOR",x,y,z,0.5,0.08,0.5,yaw,0x66635b);pzChoca(x,y,z,0.2,h,0.2);avCabeza(x+s*0.1,y+2.35,z+c*0.1,yaw,0,o.viva);
  if(o.peaton){avCabeza(x-c*0.14,y+2.1,z+s*0.14,yaw-1.57,0);}
  if(b){const e=[x+c*b,y+h+0.25,z-s*b];pzBarra("PZ_MET",[x,y+h-0.05,z],[x+c*b*0.25,y+h+0.2,z-s*b*0.25],0.06,col,8);pzBarra("PZ_MET",[x+c*b*0.25,y+h+0.2,z-s*b*0.25],e,0.05,col,8);avCabeza(e[0]-c*0.3,y+h-0.7,e[2]+s*0.3,yaw,o.cuelga?0.5:0);}
}
// poste de hormigón con cruceta y aisladores. Devuelve de dónde salen los cables
function avPoste(x,z,yaw,o){
  o=o||{};const Y=PZM.Y,h=9.6,T=pzT(x,o.cae?Y+0.15:Y,z,yaw,o.cae||0),c=0x75726a;
  pzBarra("PZ_HOR",T(0,-0.3,0),T(0,h,0),0.2,c,4,0.11);for(const y of [8.3,9.2])pzBarra("PZ_HOR",T(0,y,-1.1),T(0,y,1.1),0.06,0x5c5348);
  for(const y of [8.3,9.2])for(const k of [-1,-0.4,0.4,1])pzBarra("PZ_MET",T(0,y+0.05,k),T(0,y+0.24,k),0.045,0x8c8e8a,6,0.03);
  if(o.trafo){const p=T(0.34,6.9,0);pzBarra("PZ_MET",p,T(0.34,7.9,0),0.3,0x5c6468,12);for(const k of [-0.15,0.15])pzBarra("PZ_MET",T(0.34,7.9,k),T(0.34,8.15,k),0.04,0x8a7a60,6);}
  if(!o.cae)pzChoca(x,Y,z,0.36,h,0.36);else{for(let i=0;i<12;i++){const p=T(0,0.5+i*0.75,0);pzChoca(p[0],0,p[2],0.8,Math.max(0.3,p[1]+0.1),0.8,"f");}pzEscombros(x,Y,z,0.6,12,aRand(z|0),false);}
  return {alto:[-1,-0.4,0.4,1].map(k=>T(0,9.44,k)),bajo:T(0.05,6.2,0)};
}
const avCable=(a,b,comba,r,col)=>cableVivo(a,b,comba,r,col); // viento.js: se mecen
const avJersey=(x,y,z,yaw,o)=>{o=o||{};const [c,s]=pzGira(yaw),q=o.rol||0;pzCaja("PZ_HOR",x,y,z,2,0.28,0.6,yaw,0x7a766c,{rol:q*0.3});pzCaja("PZ_HOR",x,y+0.26,z,1.98,0.56,0.26,yaw,0x827e74,{rol:q*0.3});pzCaja("PZ_PIN",x,y+0.5,z,1.6,0.2,0.28,yaw,0x8c3a26,{sinBase:true});pzChoca(x,y,z,2*c+0.5*s,0.82,2*s+0.5*c);};
function avNeumatico(x,y,z,R,plano){const r=0.31,g=R()*6.3,n=10,P=i=>{const a=i/n*6.2832;return plano?[x+Math.cos(a)*r,y+0.1,z+Math.sin(a)*r]:[x+Math.cos(a)*r*Math.cos(g),y+r+0.06+Math.sin(a)*r,z-Math.cos(a)*r*Math.sin(g)];};for(let i=0;i<n;i++)pzBarra("PZ_HOR",P(i),P(i+1),0.1,0x17181a,6);}
function avObjetos(){
  const Y=PZM.Y,A=0x2f4f78,LI=0x6a5a80,V=0x3d6a4e,BL=0x7c7e7c;
  // refugios del corredor, con sus largos
  [[-147.7,-142.8],[-134.2,-125.3],[-110,-101],[-86,-77],[-66.5,-57.8],[-49,-42.5]].forEach(([a,b],i)=>avRefugio(2.5,(a+b)/2,b-a,1,i===3?2:0));
  [[75,80],[84,93],[108,117],[125,130]].forEach(([a,b],i)=>avRefugio((a+b)/2,-5.9,b-a,0,i===2?2:0));
  [[74,79],[87.5,96.5],[111.5,120.4],[124.5,129.6]].forEach(([a,b],i)=>avRefugio((a+b)/2,12.9,b-a,0,i===1?2:0));
  // rejillas del túnel a ras del andén
  for(const [x,z,w,d] of [[31.8,-6,9,3]]){pzCaja("PZ_HOR",x,Y-0.02,z,w+0.3,0.05,d+0.3,0,0x5e5b54,{sinBase:true});pzCaja("PZ_HOR",x,Y+0.01,z,w,0.03,d,0,0x08090a,{sinBase:true});for(let i=0;i<60;i++)if(i%17!==5)pzCaja("PZ_MET",x-w/2+0.08+i*0.15,Y+0.035,z,0.03,0.02,d,0,0x4c5256,{sinBase:true});for(const k of [-1.5,0,1.5])pzCaja("PZ_MET",x+k*2,Y+0.04,z,0.07,0.025,d,0,0x5c6266,{sinBase:true});}
  // semáforos del cruce, de Chacabuco y de Monumento
  avSemaforo(3.7,-13.6,Y,0,{brazo:4.2,peaton:1});avSemaforo(15.9,-14.6,Y,3.14,{brazo:4,viva:1});avSemaforo(15.6,-7.7,Y,1.57,{peaton:1});avSemaforo(11,13.6,Y,-1.57,{brazo:3.6,cuelga:1});avSemaforo(-8.4,-15.4,Y,0,{peaton:1});
  avSemaforo(-10.6,3.8,Y,1.57,{brazo:4});avSemaforo(-9.2,24.4,Y,3.14,{});avSemaforo(34.6,-14.2,Y,-1.57,{});avSemaforo(19.5,23.9,Y,1.57,{cae:1});
  avSemaforo(150.9,-3.4,Y,1.57,{brazo:4});avSemaforo(151,14.6,Y,-1.57,{peaton:1});avSemaforo(155.6,24.6,Y,3.14,{viva:1});avSemaforo(163.6,-20.6,Y,0,{brazo:3.6});
  avSemaforo(2.9,-160.6,Y,3.14,{brazo:4,cuelga:1});avSemaforo(23,-161.4,Y,3.14,{peaton:1});avSemaforo(-8.2,-157.6,Y,3.14,{});
  // postes y tendido: vereda poniente de Pajaritos y vereda sur de 5 de Abril
  const tira=(P,f)=>{const S=P.map(f);for(let i=0;i+1<S.length;i++){const a=S[i],b=S[i+1];[0,1,2,3].forEach(k=>{if((i*3+k)%5!==2)avCable(a.alto[k],b.alto[k],0.55+k*0.06);});avCable(a.bajo,b.bajo,0.9,0.035);avCable([a.bajo[0],a.bajo[1]-0.3,a.bajo[2]],[b.bajo[0],b.bajo[1]-0.25,b.bajo[2]],1.2,0.024);}return S;};
  const W=tira([-160.6,-133,-105,-77,-49,-21],(z,i)=>avPoste(-8.15,z,i===3?-0.45:0,{trafo:i===1||i===4,cae:i===3?1.5:0})),S=tira([[12.6,23.8],[40,23.2],[68,23.4],[96,23.5],[124,23.6],[149,23.8]],([x,z],i)=>avPoste(x,z,1.57,{trafo:i===2}));
  for(let k=0;k<4;k++)if(k!==1)avCable(W[5].alto[k],S[0].alto[k],1.3);avCable(W[5].bajo,S[0].bajo,1.5,0.05); // el tendido cruza la esquina en diagonal, como en las fotos
  avCable(S[3].alto[1],[91,0.05,16.6],0.4);avCable(W[1].alto[2],[1.4,0.2,-122],0.4);avCable(S[5].bajo,[152,0.05,9],0.6,0.03); // los cortados llegan al suelo
  // faroles altos de andén y el mástil de la isla
  const cr=0x7d7660;[-152,-138.5,-117,-94,-72,-38].forEach((z,i)=>pzFarol(2.2,z,Y,{h:8.6,yaw:1.57,col:cr,viva:i===1?1:i===4?-1:0,cae:i===3?0.32:0}));[[20.6,-6.2],[47,-6.4],[66,-6.2],[100,-5.8],[121,-5.6],[137,-5.2]].forEach(([x,z],i)=>pzFarol(x,z,Y,{h:8.6,col:cr,viva:i===2?1:0}));[[16,12.6],[44,12.6],[64,12.7],[83,12.8],[104,13.2],[134,14.4]].forEach(([x,z],i)=>pzFarol(x,z,Y,{h:8.6,col:cr,viva:i===0?-1:i===4?1:0,cae:i===2?1.45:0}));
  {const x=23.4,z=-18.2,h=15;pzBarra("PZ_MET",[x,Y,z],[x,Y+h,z],0.2,0x85867e,12,0.1);pzCaja("PZ_HOR",x,Y,z,0.9,0.3,0.9,0,0x6c685f);pzChoca(x,Y,z,0.9,0.3,0.9);pzChoca(x,Y,z,0.4,h,0.4);for(let i=0;i<6;i++){const a=i/6*6.283,p=[x+Math.cos(a)*0.95,Y+h-0.2,z+Math.sin(a)*0.95];pzBarra("PZ_MET",[x,Y+h-0.3,z],p,0.03,0x85867e);pzCaja("PZ_MET",p[0],p[1]-0.2,p[2],0.36,0.24,0.3,-a,0x4c5052,{rol:i===2?0.9:-0.3});}}
  pzPalma(19.1,-25.2,4.6,Y,617);
  // vallas verdes del borde de los andenes
  const o={alto:0.95,col:0x2a5440,paso:2,barr:0.16,malas:0.14,piso:()=>0},B=(a,b,f)=>pzBaranda([[a[0],Y,a[1]],[b[0],Y,b[1]]],Object.assign({rota:f},o));
  for(const [a,b] of [[-151,-136],[-122,-112],[-99,-88],[-71.5,-67],[-56,-50],[-41,-25]])B([-0.45,a],[-0.45,b],p=>Math.abs(p[2]+92)<1.1||Math.abs(p[2]+30)<1.1);
  for(const [a,b] of [[52,74],[94,107],[118,124]])B([a,-8.85],[b,-8.6],p=>Math.abs(p[0]-60)<1.1);for(const [a,b] of [[28,62],[80,87],[98,110],[131,138]])B([a,a<90?14.8:15.4],[b,b<90?15:15.7],p=>Math.abs(p[0]-41)<2.1);
  B([19,-28.2],[26.4,-20.4],p=>Math.abs(p[0]-23)<0.9);B([27.6,-19.2],[33.4,-15.2]);
  // feria ambulante de la vereda poniente y la sur: hoy, lonas vencidas
  [[-151,A,0],[-147.6,LI,1],[-141,A,1],[-137.5,A,0],[-128,LI,0],[-124.6,A,2],[-118,BL,0],[-112,A,1],[-99,A,0],[-95.5,LI,2],[-89,A,0],[-84,V,1],[-70,A,0],[-66.6,A,1],[-60,A,0],[-55,BL,2],[-43,A,0],[-39.4,A,1],[-33,A,0],[-27,LI,0]].forEach(([z,c,e],i)=>pzToldo(-9.55,z,c,(i%3-1)*0.04,e));
  [[28,LI,0],[45,A,1],[73,V,0],[78,V,0],[84,V,2],[102,A,0],[107,A,1],[112,A,0],[122,A,0],[128.5,LI,1],[135,A,0],[140,A,2]].forEach(([x,c,e])=>pzToldo(x,24.6,c,0,e));
  // barreras de hormigón corridas para cerrar el corredor, y neumáticos quemados
  [[6.3,-33,0.1],[8.45,-32.6,0.05],[12,-31.5,-0.5],[14.4,-32.4,0.2],[17.4,-34.6,0.9,1],[145.6,2.2,1.5],[145.8,5,1.62],[146.6,8.2,1.1,1],[-14.6,7.6,1.57],[-14.4,10.4,1.4]].forEach(([x,z,g,q])=>avJersey(x,0,z,g,{rol:q?0.5:0}));
  // bancas sueltas de los andenes
  for(const [x,z,g,r] of [[2.2,-120,1.57],[2.2,-91,1.57,1],[2.2,-54,1.57],[98.7,13.3,0],[101.8,13.3,0],[106.8,13.4,0,1],[58,12.8,0],[40,-6.2,0],[57,-6.2,0,1],[103,-5.9,0]])pzBanca(x,Y,z,2,g,{rota:r});
}
/* ---- la calle rota: parches, baches con agua, grietas, tapas, basura y maleza ---- */
function avBache(x,z,r,R){
  const n=13,f=R()*6,P=k=>{const a=k/n*6.2832;return (q=>[x+Math.cos(a)*r*q,z+Math.sin(a)*r*0.75*q])(0.78+0.22*Math.sin(a*3+f)+0.1*Math.sin(a*5+f*2));},M=(p,k)=>[lerp(x,p[0],k),lerp(z,p[1],k)],agua=R()<0.7;
  for(let i=0;i<n;i++){const a=P(i),b=P((i+1)%n);pzPiso("PZ_ASF",[a,b,M(b,1.25),M(a,1.25)],0.011,0x2c2d2f);pzPiso("G",[[x,z],a,b],0.013,0x2c2823);
    const g=R();if(g<0.75){const m=M([(a[0]+b[0])/2,(a[1]+b[1])/2],1.02+g*0.2);pzCaja("PZ_ASF",m[0],-0.02,m[1],0.25+g*0.4,0.07,0.2+g*0.3,R()*6,0x35373a,{rol:(R()-0.5)*0.4,cab:(R()-0.5)*0.4});}}
  if(agua)aguaCharco(x,z,0,r*0.98,r*0.74,1,0,Math.abs(Math.round(x+z))%4,0.018,0x1e2424);
}
function avDerrumbe(R){
  const Y=PZM.Y,r=(a,b)=>a+(b-a)*R(),calle=(x,z)=>(x>-7&&x<-1.4&&z>-196&&z<56||x>5.2&&x<21&&z>-196&&z<-14&&!(x>11&&x<13)||x>-30&&x<164&&z>-18&&z<21.5)&&!Object.values(AV_LOSAS).some(P=>[[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].some(([a,b])=>pzDentro(P,x+a,z+b)))&&!pzDentro(PZ_BORDE,x+1,z-1.6);
  const azar=()=>{for(let i=0;i<40;i++){const q=R(),p=q<0.3?[r(-7,-1.4),r(-196,50)]:q<0.6?[r(5,21),r(-196,-14)]:[r(-30,164),r(-18,21.5)];if(calle(p[0],p[1]))return p;}return [8,-60];};
  for(let i=0;i<46;i++){const [x,z]=azar(),lar=z<-20||x<0?1:0,w=r(0.8,2.2),d=r(1.2,4.6);pzCaja("PZ_ASF",x,0,z,lar?w:d,0.009,lar?d:w,r(-0.03,0.03),dimc(R()<0.6?0x2d2f32:0x45464a,0.85+R()*0.3),{sinBase:true});} // reposiciones de pavimento
  for(let i=0;i<70;i++){const [x,z]=azar();pzMancha(0,x,0,z,r(2.6,6.5),r(2.6,6.5),r(0,6.3),0x0c0c0d);}
  for(let i=0;i<34;i++){const [x,z]=azar();pzMancha(1,x,0,z,r(2,5),r(2,5),r(0,6.3),0x141414);} // aceite y hollín
  for(const [x,z,q] of [[8,-118,1.3],[16.6,-92,1.6],[-4.6,-60,0.9],[19,-58,1.1],[7.4,-47,1.2],[-3,-128,1],[2.6,-4,1.5],[-6.6,7,1.1],[9,18.5,1],[52,0.6,1.4],[88,7.4,1.5],[64,-13.6,1.1],[112,-16,1.2],[119,1.4,1.2],[74,18.6,1],[132,19.4,1.2],[157,4,1.6],[-24,10,1.2],[14,-148,1.2]])avBache(x,z,q,R);
  // el pavimento partido en el medio del cruce: losas de asfalto levantadas
  for(const [x,z,w,g,h] of [[1.2,4.4,1.8,0.3,0.26],[4,1.4,1.5,-0.5,0.2],[-2,7.6,1.6,0.9,0.22],[36,6.8,1.5,0.1,0.2],[9.4,-74,1.5,1.4,0.2]]){pzLosaRota(x,0,z,w,g,h,0x3c3e42);pzMata(x,0,z,0.7,0.45);}
  for(const [x,z,k,n] of [[-6.4,-79.4,0.7,16],[-8.4,-168,0.8,16],[12.4,-118,0.5,9],[12.2,-66,0.6,11],[60,4.2,0.6,10],[100,4.6,0.5,8],[21,16.8,0.7,14],[-11,21.6,0.8,16]])pzEscombros(x,0,z,k,n,R,false);
  for(const [x,z] of [[6.2,-100],[9.8,-132],[17.8,-76],[14.6,-112],[-5,-88],[-3,-40],[0,0],[12,2],[34,-12],[48,7],[70,0.8],[96,18.8],[110,-11.6],[126,7.6],[148,-13],[-20,12],[-17,-4]])avTapa(x,z,0.34);
  for(const [x,z,g] of [[-7.2,-140,1.57],[-7.2,-96,1.57],[-7.2,-52,1.57],[-7.2,-26,1.57],[5.1,-130,1.57],[5.1,-84,1.57],[5.1,-44,1.57],[21.1,-128,1.57],[21.1,-96,1.57],[21.1,-64,1.57],[60,-18.9,0],[92,-18.7,0],[126,-18.5,0],[50,-9.6,0],[104,-9.2,0],[50,21.9,0],[90,22.2,0],[130,22.4,0],[70,-3.2,0],[84,10.1,0]])avSumidero(x,z,g);
  // barricada quemada: neumáticos, ceniza y fierros
  for(const [x,z] of [[12.2,-35.4],[148.4,6.4],[-16.4,13]]){pzMancha(1,x,0,z,6,5,R()*6,0x060606);pzMancha(1,x+0.5,0,z,3.6,3.4,R()*6,0x3a3836);const N=[];for(let i=0;i<40&&N.length<9;i++){const p=[x+r(-2,2),z+r(-1.6,1.6)];if(N.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<0.9))continue;N.push(p);avNeumatico(p[0],0,p[1],R,R()<0.75);}for(let i=0;i<8;i++){const a=R()*6.3;pzBarra("PZ_MET",[x+r(-1,1),0.05,z+r(-1,1)],[x+Math.cos(a)*1.6,r(0.05,0.5),z+Math.sin(a)*1.4],0.012,0x4c3022);}}
  // dos siguen ardiendo: la del paso a City Point y la del cruce del mall. No usan fire(): gasta rng() y cambiaría el mapa
  for(const [x,z] of [[12.2,-35.4],[-16.4,13]]){FIRES.push({x,y:0.1,z,s:0.8});lightAt(0xff7a30,x,1.5,z,1.1);LS[LS.length-1].fire=true;glowAt(0xff6a10,x,1,z,4,4,0.4);if(nSmoke<30){nSmoke++;SMOKE.push({x,y:1.3,z,s:0.8,sp:[-0.8,-0.3,0.1,0.5,0.9].map((dx,i)=>({ph:i/5,dx}))});}}
  // maleza y hojas en soleras, separadores y juntas
  for(const k in AV_LOSAS){const P=AV_LOSAS[k];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],n=Math.hypot(b[0]-a[0],b[1]-a[1])*0.42|0;for(let j=0;j<n;j++){const t=R();pzMata(lerp(a[0],b[0],t)+r(-0.14,0.14),0,lerp(a[1],b[1],t)+r(-0.14,0.14),r(0.3,0.8),r(0.14,0.5),R()<0.5?0xc4b282:0xb0bc94);}}}
  for(const S of AV_SEP)for(let i=0;i+1<S.length;i++){const a=S[i],b=S[i+1],n=Math.hypot(b[0]-a[0],b[1]-a[1])*0.4|0;for(let j=0;j<n;j++){const t=R();pzMata(lerp(a[0],b[0],t)+(R()<0.5?-0.36:0.36),0,lerp(a[1],b[1],t)+r(-0.2,0.2),r(0.3,0.8),r(0.14,0.5),0xbcb084);}}
  for(let i=0;i<190;i++){const [x,z]=azar(),g=r(0,6),k=r(0.1,0.24),c=Math.cos(g)*k,s=Math.sin(g)*k;pzPiso("PZ_LON",[[x-c,z-s],[x+s,z-c],[x+c,z+s],[x-s,z+c]],0.018,[0x9a968a,0x7f7a68,0x5f6c74,0x8a7250][R()*4|0]);}
  for(let i=0;i<22;i++){const t=R();pzMancha(3,...(i%2?[r(-7,-6),0,lerp(-160,-20,t)]:[lerp(20,150,t),0,i%4?-18:21]),r(2,4),r(1.6,3),R()*6,0x5c4a2c);}
}
