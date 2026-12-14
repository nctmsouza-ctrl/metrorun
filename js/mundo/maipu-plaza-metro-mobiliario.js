/* Metrorunners · js/mundo/maipu-plaza-metro-mobiliario.js — mobiliario propio de la Plaza Mayor real: quitasoles, faroles, bancas, maceteros,
   paraderos, vallas, respiradero, plazoleta del agua, glorieta y toldos de feria. Todo a medida de la foto aérea y las fotos. Script clásico. */
"use strict";
// transforma puntos locales: gira yaw sobre su base y se tumba "cae" radianes hacia +x local
const pzT=(x,y,z,yaw,cae)=>{const c=Math.cos(yaw),s=Math.sin(yaw),k=Math.cos(cae||0),q=Math.sin(cae||0);return (a,h,b)=>{const u=a*k+h*q,v=-a*q+h*k;return [x+u*c+b*s,y+v,z-u*s+b*c];};};
// quitasol: torre de cuatro tubos con tres anillos y una pirámide invertida de 5,6 m
function pzQuitasol(x,z,o){
  o=o||{};const Y=PZM.Y,T=pzT(x,Y+(o.cae?0.3:0),z,o.yaw||0,o.cae),g=0x656b6f,e=[[-1,-1],[1,-1],[1,1],[-1,1]],b=0.42,h=3.35,H=4.85,W=2.8,R=aRand((x*31+z*17)|0);
  pzCaja("PZ_HOR",x,Y,z,1.25,0.08,1.25,0,PZC.HO2);
  for(const [i,k] of e)pzBarra("PZ_MET",T(i*b,0,k*b),T(i*b,h+0.2,k*b),0.045,g,8);
  for(const y of [0.9,2,3.1])for(let i=0;i<4;i++){const p=e[i],q=e[(i+1)%4];pzBarra("PZ_MET",T(p[0]*b,y,p[1]*b),T(q[0]*b,y,q[1]*b),0.03,g,6);}
  for(let i=0;i<4;i++){const p=e[i],q=e[(i+1)%4],roto=R()<0.3||o.cae&&i===1,col=i===1?0x66352b:[0x62666a,0,0x585c5f,0x6a6e70][i];
    const A=T(p[0]*b,h,p[1]*b),B=T(q[0]*b,h,q[1]*b),C=T(q[0]*W,H,q[1]*W),D=T(p[0]*W,H,p[1]*W),m=(u,v,t)=>u.map((n,j)=>n+(v[j]-n)*t);
    if(roto){pzQ("PZ_LON",A,m(A,B,0.5),m(D,C,0.36),D,col);const f=m(D,C,0.62),F=[f[0],f[1]-0.9-R()*0.8,f[2]];pzP("PZ_LON",[B,C,m(D,C,0.7)],col);pzP("PZ_LON",[m(D,C,0.36),m(A,D,0.8),F],dimc(col,0.8));}
    else pzQ("PZ_LON",A,B,C,D,col);
    if(o.cae)for(let a=0.25;a<1;a+=0.25)for(let t=0.2;t<1;t+=0.2){const q=m(m(A,D,a),m(B,C,a),t);if(q[1]<Y+2.4)pzChoca(q[0],Math.max(Y,q[1]-0.3),q[2],0.8,q[1]-Math.max(Y,q[1]-0.3)+0.05,0.8);} // la lona tumbada también estorba
    pzBarra("PZ_MET",A,D,0.035,g,6);pzBarra("PZ_MET",D,C,0.04,g,6);pzBarra("PZ_MET",m(A,B,0.5),m(D,C,0.5),0.022,g,6);}
  if(o.cae){for(let i=0;i<7;i++){const p=T(0,0.4+i*0.5,0);pzChoca(p[0],Y,p[2],1,Math.max(0.5,p[1]-Y+0.4),1);}}else pzChoca(x,Y,z,0.95,3.4,0.95);
}
// farol blanco de doble cabezal. viva: luz prendida
function pzFarol(x,z,y,o){
  o=o||{};const h=o.h||6,yaw=o.yaw||0,T=pzT(x,y,z,yaw,o.cae||0),c=o.col||0x7c8282;
  pzBarra("PZ_MET",T(0,0,0),T(0,h,0),0.075,c,10,0.045);pzCaja("PZ_HOR",x,y,z,0.42,0.1,0.42,yaw,PZC.HO2);
  for(const s of o.uno?[1]:[-1,1]){pzBarra("PZ_MET",T(0,h-0.1,0),T(0,h+0.12,s*0.75),0.03,c,6);const p=T(0,h+0.08,s*0.98);pzCaja("PZ_MET",p[0],p[1],p[2],0.2,0.09,0.55,yaw,c,{cab:s*-0.12});
    if(o.viva===s||o.viva===2){const q=T(0,h+0.04,s*0.98);pzCaja("E",q[0],q[1],q[2],0.15,0.03,0.42,yaw,0xcfc09a);lightAt(0xd8c8a0,q[0],q[1]-0.3,q[2],0.42);glowAt(0xd8c8a0,q[0],q[1],q[2],1.5,1.1,0.2);}}
  if(!o.cae)pzChoca(x,y,z,0.2,h,0.2);
}
// farol antiguo del parque: verde, con globo
function pzFarolito(x,z,viva){
  const Y=PZM.Y,c=0x24382e;pzBarra("PZ_MET",[x,Y,z],[x,Y+0.6,z],0.14,c,8,0.08);pzBarra("PZ_MET",[x,Y+0.6,z],[x,Y+3,z],0.05,c,8,0.04);pzCaja("PZ_MET",x,Y+3,z,0.2,0.06,0.2,0,c);
  for(let i=0;i<6;i++){const a=i/6*6.283,b=(i+1)/6*6.283;pzQ(viva?"E":"PZ_MET",[x+Math.cos(b)*0.11,Y+3.06,z+Math.sin(b)*0.11],[x+Math.cos(a)*0.11,Y+3.06,z+Math.sin(a)*0.11],[x+Math.cos(a)*0.17,Y+3.4,z+Math.sin(a)*0.17],[x+Math.cos(b)*0.17,Y+3.4,z+Math.sin(b)*0.17],viva?0xd8b070:0x8c9490);}
  pzBarra("PZ_MET",[x,Y+3.4,z],[x,Y+3.66,z],0.24,c,8,0.02);pzChoca(x,Y,z,0.22,3.4,0.22);if(viva){lightAt(0xffc880,x,Y+3,z,0.36);glowAt(0xffc880,x,Y+3.22,z,1.1,1.1,0.2);}
}
const pzGira=(yaw)=>[Math.abs(Math.cos(yaw)),Math.abs(Math.sin(yaw))];
// banca de hormigón sobre dos apoyos
function pzBanca(x,y,z,l,yaw,o){
  o=o||{};const q=o.rota?0.16:0,[c,s]=pzGira(yaw);
  pzCaja("PZ_HOR",x,y+0.33-(q?0.12:0),z,l,0.13,0.5,yaw,o.col||0x9b978d,{rol:q});for(const k of q?[-1]:[-1,1])pzCaja("PZ_HOR",x+Math.cos(yaw)*k*l*0.34,y,z-Math.sin(yaw)*k*l*0.34,0.22,0.34,0.4,yaw,PZC.HO2);
  pzChoca(x,y,z,l*c+0.5*s,0.45,l*s+0.5*c);
}
// macetero de hormigón con tierra y maleza
function pzMacetero(x,y,z,w,d,h,yaw,o){
  o=o||{};const [c,s]=pzGira(yaw),t=0.1,col=o.col||0x918d84,T=(a,b)=>[x+a*Math.cos(yaw)+b*Math.sin(yaw),z-a*Math.sin(yaw)+b*Math.cos(yaw)];
  for(const [a,b,ww,dd] of [[0,d/2-t/2,w,t],[0,-d/2+t/2,w,t],[w/2-t/2,0,t,d-t*2],[-w/2+t/2,0,t,d-t*2]]){const p=T(a,b);pzCaja("PZ_HOR",p[0],y,p[1],ww,h,dd,yaw,col,{sinBase:true});}
  pzPiso("G",[T(-w/2+t,-d/2+t),T(w/2-t,-d/2+t),T(w/2-t,d/2-t),T(-w/2+t,d/2-t)],y+h-0.09,0x4a4030);
  for(let i=0,n=o.n==null?Math.max(2,w*d*1.6|0):o.n;i<n;i++){const p=T((PZM.R()-0.5)*(w-0.5),(PZM.R()-0.5)*(d-0.5));pzMata(p[0],y+h-0.1,p[1],0.6+PZM.R()*0.6,0.4+PZM.R()*0.6);}
  pzChoca(x,y,z,w*c+d*s,h,w*s+d*c);
}
// paradero de Pajaritos: marco de acero, vidrio al fondo y cubierta de canto rojo
function pzParadero(z0,z1,est){
  const Y=PZM.Y,xa=23.6,xb=25.8,h=2.5,n=Math.max(2,Math.round((z1-z0)/1.7)),R=aRand(est*7+3),cz=(z0+z1)/2,L=z1-z0;
  for(let i=0;i<=n;i++){const z=lerp(z0+0.15,z1-0.15,i/n);pzCaja("PZ_MET",xb-0.1,Y,z,0.08,h,0.08,0,0x6c7276);pzChoca(xb-0.1,Y,z,0.1,h,0.1);if(i%2===0)pzBarra("PZ_MET",[xb-0.1,Y+h-0.5,z],[xa+0.6,Y+h,z],0.028,0x6c7276);}
  for(let i=0;i<n;i++){const a=lerp(z0+0.15,z1-0.15,i/n),b=lerp(z0+0.15,z1-0.15,(i+1)/n),e=R()*4|0;pzQ("PZ_VID",[xb-0.1,Y+0.25,b],[xb-0.1,Y+0.25,a],[xb-0.1,Y+2.2,a],[xb-0.1,Y+2.2,b],0x768682,[[e*0.25+0.002,0],[e*0.25+0.248,0],[e*0.25+0.248,1],[e*0.25+0.002,1]]);if(e<3)pzChoca(xb-0.1,Y+0.25,(a+b)/2,0.08,1.95,b-a);pzQuiebre(xb-0.6,Y,(a+b)/2,e*4,0.7,R);}
  pzCaja("PZ_MET",(xa+xb)/2,Y+h,cz,xb-xa,0.16,L,0,0x7f2a24,{arriba:0x5c6062,rol:est===2?0.1:0});pzCaja("PZ_MET",(xa+xb)/2,Y+h-0.02,cz,xb-xa-0.1,0.02,L-0.1,0,0x9a9d9c,{rol:est===2?0.1:0});
  pzChoca((xa+xb)/2,Y+h,cz,xb-xa,0.16,L);
  pzCaja("PZ_MET",xb-0.55,Y+0.45,cz,0.38,0.05,L*0.7,0,0x5b6266);for(const k of [-0.3,0.3])pzCaja("PZ_MET",xb-0.55,Y,cz+k*L,0.06,0.45,0.3,0,0x4c5255);pzChoca(xb-0.55,Y,cz,0.38,0.5,L*0.7);
}
// toldo de feria de 3 x 3: en pie, vencido o en el suelo
function pzToldo(x,z,col,yaw,est){
  const Y=PZM.Y,w=1.45,R=aRand((x*13+z*7)|0),falta=R()*7|0,T=(a,h,b)=>[x+a*Math.cos(yaw)+b*Math.sin(yaw),Y+h,z-a*Math.sin(yaw)+b*Math.cos(yaw)],e=[[-w,-w],[w,-w],[w,w],[-w,w]],H=est===2?[0.12,0.3,0.1,0.75]:est===1?[2.2,2.2,0.5,1.7]:[2.2,2.2,2.2,2.2],top=T(est?0.4:0,est===2?0.7:est===1?1.9:2.95,est?0.3:0);
  for(let i=0;i<4;i++){const [a,b]=e[i],[c,d]=e[(i+1)%4],A=T(a,H[i],b),B=T(c,H[(i+1)%4],d);
    if(i!==falta)pzP("PZ_LON",[A,B,top],dimc(col,0.85+i*0.06));const g=0.28;if(est<2)pzQ("PZ_LON",[A[0],A[1]-g,A[2]],[B[0],B[1]-g*(0.5+R()),B[2]],B,A,dimc(col,0.8));
    pzBarra("PZ_MET",A,B,0.018,0x9aa0a0);pzBarra("PZ_MET",T(a+(est?(R()-0.5)*0.6:0),0,b),A,0.022,0x9aa0a0);if(H[i]>1)pzChoca(T(a,0,b)[0],Y,T(a,0,b)[2],0.1,H[i],0.1);}
  if(est===2)pzChoca(x,Y,z,1.7,0.5,1.7);else if(est===1)pzChoca(T(1,0,1)[0],Y,T(1,0,1)[2],1,1,1); // la lona en el suelo se pisa; la esquina vencida no se atraviesa
  if(est<2){pzCaja("PZ_HOR",T(0.2,0,0.7)[0],Y+0.7,T(0.2,0,0.7)[2],2,0.04,0.7,yaw,0x6a5842,{rol:est?0.2:0});for(const k of [-0.8,0.8])pzCaja("PZ_HOR",T(0.2+k,0,0.7)[0],Y,T(0.2+k,0,0.7)[2],0.05,0.7,0.6,yaw,0x4c3f30);const p=T(0.2,0,0.7),[c,s]=pzGira(yaw);pzChoca(p[0],Y,p[2],2*c+0.7*s,0.74,2*s+0.7*c);
    for(let i=0;i<4;i++){const q=T(-1+i*0.66,0,-0.15-R()*0.95),v=R()<0.3;pzCaja("PZ_HOR",q[0],v?Y+0.13:Y,q[2],0.45,0.26,0.34,R()*3,[0x7a5a34,0x3c5a6a,0x6a6a60][i%3],{cab:v?0.9:0});}}
}
function plazaMobiliario(){
  const Y=PZM.Y,YE=PZM.YE,R=PZM.R;
  for(const [x,z] of [[50.4,-80],[56.9,-80.2],[43.9,-67.1],[50.6,-67],[37.5,-60.5],[57.2,-60.7],[50.6,-54.2],[57.1,-41.2]])pzQuitasol(x,z);
  pzQuitasol(50.6,-47.3,{cae:1.04,yaw:-0.35});
  // faroles: explanada, puente y bordes
  for(const [x,z,y,o] of [[83.7,-39.4,YE,{viva:1}],[97.5,-39.6,YE,{}],[72,-61,YE,{yaw:0.3,viva:2}],[97.2,-71.5,YE,{yaw:-0.78}],[111,-26.2,Y,{h:8,viva:-1}],[60.4,-69.5,Y,{yaw:1.57}],[60.4,-47,Y,{yaw:1.57,viva:1}],[46.6,-92.5,Y,{viva:1}],[29.4,-74,Y,{yaw:1.57,h:8}],[29.4,-98,Y,{yaw:1.57,h:8,viva:1}],[29.4,-124,Y,{yaw:1.57,h:8}],[29.8,-48,Y,{yaw:1.57,h:8,viva:-1}],[75,-21,Y,{h:8,viva:1}],[140,-21,Y,{h:8}],[167.4,-128,Y,{h:8,yaw:1.57}],[165.6,-70,Y,{h:8,yaw:1.57,viva:1}]])pzFarol(x,z,y,o);
  for(const t of [14,32,50,112,130,146]){const [x,z]=pzD(t,PZ_W+0.45);pzFarol(x,z,Y,{h:5,uno:1,yaw:0.78+1.57,viva:t===32||t===130?1:0});}
  [[70,-134],[86,-140],[101,-133],[121,-133],[138,-127],[92,-113.5],[112,-101.5],[128,-88],[143,-100],[146,-76],[133,-66],[152.7,-67.4],[57.4,-151.4],[108,-149],[148,-146]].forEach(([x,z],i)=>pzFarolito(x,z,i%4===1));
  // bancas y maceteros de la explanada y la terraza
  for(const [x,z,l,g,r] of [[74.5,-47,2.6,-0.78],[80.5,-53.2,2.6,-0.78],[90,-46.5,2.6,-0.78,1],[96.5,-51,2.6,-0.78],[74.6,-70.5,2.4,0.4],[82.6,-70.2,2.6,-0.78],[89,-74.5,2.4,0.78,1],[99,-60.5,2.6,0.6]])pzBanca(x,YE,z,l,g,{rota:r});
  for(const [x,z,l,g,r] of [[53.6,-73.6,2.4,0],[47.2,-73.6,2.4,0],[54,-50.8,2.4,1.57],[40.6,-70,2.4,1.57],[47,-57.5,2.4,0,1],[60.3,-56,2.2,1.57],[60.3,-76,2.2,1.57],[32.6,-82,2.4,1.57],[32.6,-45,2.4,1.57]])pzBanca(x,Y,z,l,g,{rota:r});
  for(const [x,z,w,d,h] of [[60.6,-36,1.2,3.4,0.55],[60.6,-63.5,1.2,3.4,0.55],[47.2,-86,1.3,3.2,0.55],[53.6,-86.4,3.4,1.3,0.55],[31.4,-57,1.3,3,0.55],[47,-34.6,3,1.2,0.55],[54.4,-34.2,3,1.2,0.55]])pzMacetero(x,Y,z,w,d,h,0);
  for(const [x,z] of [[78.2,-61.4],[93.6,-56.2],[86.4,-79.2]])pzMacetero(x,YE,z,1.5,1.5,0.6,-0.78);
  // basureros de rejilla
  for(const [x,y,z] of [[70.6,YE,-57],[84.4,YE,-43.6],[46,Y,-75.2],[58.8,Y,-52.8],[31.6,Y,-71],[130,Y,-74],[99,Y,-116]]){const c=R()<0.35;for(let i=0;i<14;i++){const a=i/14*6.283;pzBarra("PZ_MET",c?[x+0.1,y+0.22+Math.sin(a)*0.2,z+Math.cos(a)*0.2]:[x+Math.cos(a)*0.2,y+0.05,z+Math.sin(a)*0.2],c?[x+0.75,y+0.24+Math.sin(a)*0.23,z+Math.cos(a)*0.23]:[x+Math.cos(a)*0.24,y+0.75,z+Math.sin(a)*0.24],0.012,0x4a5052);}pzChoca(x,y,z,0.45,0.75,0.45);}
  [[-91,-86],[-71,-62],[-54,-49],[-144,-135],[-120,-111]].forEach(([a,b],i)=>pzParadero(a,b,i));
  pzVallas();pzRespiradero();pzPlazoleta();pzGlorieta();
  // jardineras largas del borde sur, con banca corrida
  for(const [a,b] of [[66,77],[81,90],[95,104],[110,118],[124,133]]){pzMacetero((a+b)/2,Y,-22.6,b-a,1.7,0.5,0,{n:(b-a)*1.6|0});}
  // bolardos de las esquinas
  for(const [x,z] of [[166,-30],[166.2,-33],[166.4,-36],[168.6,-118],[168.8,-121],[169,-124],[24.6,-38],[26.6,-34.6],[29.4,-31.4],[32.8,-28.2]]){pzBarra("PZ_HOR",[x,Y,z],[x,Y+0.75,z],0.13,0x7e7a70,10,0.11);pzChoca(x,Y,z,0.24,0.75,0.24);}
  // kiosco cerrado de la esquina surponiente
  {const x=27.6,z=-42.6;pzCaja("PZ_MET",x,Y,z,2,2.5,3,0,0x33483c);pzCaja("PZ_MET",x,Y+2.5,z,2.4,0.14,3.4,0,0x22302a);for(let i=0;i<17;i++)pzCaja("PZ_MET",x+1.02,Y+0.3+i*0.12,z,0.03,0.1,2.6,0,dimc(0x6a7274,0.8+R()*0.3),{cab:i>4&&i<11?(R()-0.5)*0.04:0});pzChoca(x,Y,z,2,2.6,3);mmAdd(x,z,2,3);}
  // feria: azules, lila y verdes; la mayoría ya no se sostiene
  const A=0x2f4f78,LI=0x6a5a80,V=0x3d6a4e;
  for(const [x,z,c,g,e] of [[70,-25.6,A,0,0],[73.4,-25.5,A,0.05,1],[84.6,-25.7,V,0,0],[88.2,-25.4,A,-0.06,2],[98.8,-25.5,LI,0.1,1],[114,-25.4,A,0,0],[117.5,-25.6,A,0.04,2],[129,-25.5,V,0,1],[47.4,-24.2,A,0,0],[51,-24,A,0.03,1],[54.6,-24.1,LI,0,0],[77.2,-25.6,A,0,0],[103.2,-25.4,LI,0.05,0],[106.8,-25.5,V,0,2],[139.6,-25.4,A,0,0],[152.6,-27,A,0.1,1],[156.4,-26.8,A,0,0],[156,-22.6,V,0,2],[29.5,-132.1,LI,0,0],[36.6,-122,LI,0.2,1],[46.6,-39.2,A,0,0],[46.8,-43.2,LI,0.12,1],[56.4,-31,A,0.2,0],[29.4,-129,A,0,0],[29.5,-125.95,A,-0.05,1],[29.6,-118,V,0.08,0],[29.4,-114.2,LI,0,2]])pzToldo(x,z,c,g,e);
}
// vallas peatonales verdes junto a la calzada
function pzVallas(){
  const o={alto:0.95,col:0x2f5a44,paso:2,barr:0.14,malas:0.1},Y=PZM.Y;
  for(const [a,b] of [[-134,-121.5],[-109.5,-92.5],[-84.5,-72.5],[-60.5,-55.5]])pzBaranda([[22.1,Y,a],[22.1,Y,b]],Object.assign({piso:()=>Y,rota:p=>Math.abs(p[2]+100)<1.2||Math.abs(p[2]+80)<1.1},o));
  for(const [a,b] of [[56,78],[86,108],[120,138.6],[144.2,152]])pzBaranda([[a,Y,-19.9],[b,Y,-19.5]],Object.assign({piso:()=>Y,rota:p=>Math.abs(p[0]-95)<1.1||Math.abs(p[0]-131)<2.2},o));
}
function pzRespiradero(){ // rejilla de ventilación del túnel, con murete
  const Y=PZM.Y,x=33.5,z=-156.2,w=4,d=7;
  for(const [a,b,c,e] of [[0,-d/2,w+0.3,0.3],[0,d/2,w+0.3,0.3],[-w/2,0,0.3,d],[w/2,0,0.3,d]]){pzCaja("PZ_HOR",x+a,Y,z+b,c,0.7,e,0,PZC.HOR);pzChoca(x+a,Y,z+b,c,0.7,e);}
  pzCaja("PZ_HOR",x,Y+0.35,z,w-0.2,0.02,d-0.2,0,0x08090a);for(let i=0;i<27;i++)if(i%9!==5)pzCaja("PZ_MET",x,Y+0.58,z-d/2+0.25+i*0.25,w-0.2,0.07,0.03,0,0x555c60);for(const k of [-1,0,1])pzCaja("PZ_MET",x+k*1.2,Y+0.56,z,0.05,0.06,d-0.2,0,0x484e52);
  addBox(x,Y,z,w-0.3,0.62,d-0.3,"f");
}
// plazoleta del agua: explanada celeste gastada de ocho lados, con un rombo al medio y bancas alrededor
function pzPlazoleta(){
  const Y=PZM.Y,cx=95.2,cz=-102,O=[[84,-112.5],[106.5,-112.5],[109,-107],[105.5,-99],[101.5,-93.6],[92,-92],[84,-99.5],[79,-105.5]],en=(k,i)=>[cx+(O[i%8][0]-cx)*k,cz+(O[i%8][1]-cz)*k],corta=P=>pzCorta(P,-0.7,0.714,-(PZ_W+0.7)-39.4*0.7-139.2*0.714);
  for(let i=0;i<8;i++){for(const [a,b,c] of [[0,0.45,0x48646c],[0.45,0.5,0x7c786f],[0.5,0.93,0x50707a],[0.93,1,0x6c4a44]])for(let q=0;q<3;q++){const m=(k,t)=>{const u=en(k,i),v=en(k,i+1);return [lerp(u[0],v[0],t),lerp(u[1],v[1],t)];},P=a?[m(a,q/3),m(b,q/3),m(b,(q+1)/3),m(a,(q+1)/3)]:[[cx,cz],m(b,q/3),m(b,(q+1)/3)];pzPiso("PZ_PAR",corta(P),Y+0.014,dimc(c,0.88+PZM.R()*0.24));}}
  for(let k=0;k<4;k++){const r=[[0,-3],[3,0],[0,3],[-3,0]],p=r[k],q=r[(k+1)%4],m=[cx+(p[0]+q[0])/2,cz+(p[1]+q[1])/2];pzCaja("PZ_HOR",m[0],Y,m[1],4.5,0.42,0.42,Math.atan2(-(q[1]-p[1]),q[0]-p[0]),0x7c786f);pzChoca(m[0],Y,m[1],3,0.42,3);}
  pzPiso("G",[[cx,cz-2.7],[cx+2.7,cz],[cx,cz+2.7],[cx-2.7,cz]],Y+0.34,0x4a4434);for(let i=0;i<16;i++)pzMata(cx+(PZM.R()-0.5)*2.4,Y+0.3,cz+(PZM.R()-0.5)*2.4,0.7,0.5+PZM.R()*0.6);
  for(const [x,z,g] of [[89,-113.6,0],[101,-113.6,0],[110.4,-103,1.16],[80.4,-109.8,-0.95]])pzBanca(x,Y,z,2.2,g,{rota:x>105});
}
// glorieta de hierro: base octogonal, ocho columnas y cúpula
function pzGlorieta(){
  const Y=PZM.Y,x=155.4,z=-87.5,V=0x2c4438,n=8,p=(i,r,y)=>[x+Math.cos((i+0.5)/n*6.2832)*r,y,z+Math.sin((i+0.5)/n*6.2832)*r],h=Y+0.6;
  for(let i=0;i<n;i++){pzQ("PZ_HOR",p(i+1,3.3,Y),p(i,3.3,Y),p(i,3.3,h),p(i+1,3.3,h),0x86827a);pzPiso("PZ_PAR",[[x,z],[p(i,3.3,0)[0],p(i,3.3,0)[2]],[p(i+1,3.3,0)[0],p(i+1,3.3,0)[2]]],h,0x8a6f60);
    pzBarra("PZ_MET",p(i,3,h),p(i,3,h+2.9),0.07,V,8,0.055);pzChoca(p(i,3,0)[0],h,p(i,3,0)[2],0.16,2.9,0.16);pzBarra("PZ_MET",p(i,3,h+2.9),p(i+1,3,h+2.9),0.07,V);pzBarra("PZ_MET",p(i,3,h+2.6),p(i+1,3,h+2.6),0.03,V);
    const C=[[3.45,2.9],[3,3.7],[2.1,4.35],[1,4.75],[0.12,4.9]];for(let k=0;k<4;k++){if(i===2&&k<3)continue;const [r0,y0]=C[k],[r1,y1]=C[k+1];pzQ("PZ_LON",p(i+1,r0,h+y0),p(i,r0,h+y0),p(i,r1,h+y1),p(i+1,r1,h+y1),dimc(0x566a60,0.8+k*0.08+(i%2)*0.07));}
    if(i!==7&&i!==3){const a=p(i,2.95,h),b=p(i+1,2.95,h);pzBaranda([a,b],{alto:0.9,col:V,barr:0.16,malas:0.15,paso:2.4});}}
  pzBarra("PZ_MET",[x,h+4.85,z],[x,h+5.6,z],0.06,V,6,0.01);for(let k=-6;k<=6;k++)addBox(x,Y,z+k*0.5,2*Math.min(3.2,Math.sqrt(Math.max(0.1,10.6-k*k*0.25))),0.6,0.5,"f");
  for(const s of [-1,1])for(const [k,d] of [[0.3,0.35],[0.15,0.7]]){const q=x+s*(3+d);pzCaja("PZ_HOR",q,Y,z,0.36,k+0.02,2.2,0,0x86827a);addBox(q,Y,z,0.36,k,2.2,"f");}mmAdd(x,z,6,6);
}
