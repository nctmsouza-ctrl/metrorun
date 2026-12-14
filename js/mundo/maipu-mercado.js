/* Metrorunners · js/mundo/maipu-mercado.js — el Mercado de Maipú (Maipú real), abierto en 2022: nave de vidrio y fierro blanco envuelta en
   listones de madera rojiza, patio central bajo un lucernario, puestos en hileras y cocinerías al sur.
   Fuentes: planta de OpenStreetMap, satélite (techos, lucernarios, ductos, pérgolas y rampas) y once fotos de Wikimedia Commons (dic. 2022).
   Estimado: el reparto exacto de los puestos, los baños y las alturas. El estacionamiento subterráneo existe, pero aquí sus rampas están tapadas.
   Marco: a = al oriente (0 a 81,1), b = al sur (0 a 58,8). Por dentro: maipu-mercado-interior.js. Script clásico. */
"use strict";
LJ_SIN.push([296,400,-305,-203.6]);
const MER={X:311.1,Z:-280.3,ang:0.0247,W:81.1,L:58.8,Y:0.2,H:3.3,ALTO:9.5,
  PAT:[31.9,5,47.9,45.4],NAVES:[2.4,51.6],MOD:3.375,HIL:[6,15,24,33],COC:50.4, // patio; inicio de cada nave; ancho de un puesto; inicio de cada hilera doble; muro de las cocinerías
  P:{e:[[12.3,14.7],[30.3,32.7]],w:[[12.3,14.7],[30.3,32.7]],n:[[31.8,33.8],[46,48]],s:[[69.8,72.6]]}, // puertas
  // lucernarios chicos, en coordenadas del mundo
  LUC:[[332,-271],[324.4,-265.6],[369.6,-270.1],[377,-264.1],[331.6,-247.8],[323.8,-242.2],[369,-246.9],[376.4,-240.7]]};
const MERC={liston:C3(0x84402a),listonO:C3(0x6a3020),fierro:C3(0xc9cac4),poli:C3(0xa4b2b4),oliva:C3(0xa3905a),piedra:C3(0xa08c66),piso:C3(0xb3a27e),techo:C3(0xc2c6c6),bajo:C3(0x6e6a5e),rojo:C3(0x96321e),viga:C3(0x8a5c34),greda:C3(0x9a5232),horm:C3(0x93928c)};
const merHuecos=()=>MER.LUC.map(([x,z])=>{const u=x-MER.X,v=z-MER.Z,c=Math.cos(MER.ang),s=Math.sin(MER.ang),a=u*c+v*s,b=-u*s+v*c;return [a-3.8,b-3.2,a+3.8,b+3.2];});
const merTecho=b=>b<23?lerp(8.9,9.3,b/23):b<45.4?lerp(9.1,8.7,(b-23)/22.4):lerp(8.5,8.1,(b-45.4)/13.4);
function mercadoConstruir(){const B=merPuestos().filter(p=>p.caja).map(p=>{const a=p.s==="n"?p.a+2.6:p.a+0.75,b=p.s==="n"?p.b+2.1:p.b-2.1;return {id:"me-p"+p.i,rotulo:p.caja,a,b,y:MER.Y,tabla:p.k==="carne"||p.k==="verdura"?"civilian":"workshop"};});
  for(const i of MER_COC)B.push({id:"me-c"+i,rotulo:"COCINERÍA",a:0.5+7.6*i+1.2,b:52,y:MER.Y,tabla:"civilian"});B.push({id:"me-escena",rotulo:"CAJA DEL ESCENARIO",a:44.2,b:2.2,y:MER.Y+0.9,tabla:"civic"});
  orEdificio({id:320,x:MER.X,z:MER.Z,ang:MER.ang,W:MER.W,L:MER.L,alto:11,kind:"tienda",dia:()=>0.75,botin:B,fuera:merFuera,lejos(){},dentro:merDentro});
  merSuelo();}
/* ---- la envoltura ---- */
// recorre un lado: pilares, vidrios abajo, plancha translúcida arriba y la celosía de listones por fuera
function merLado(s,c,L,R){const C=MERC,Y=MER.Y,H=MER.H,T=MER.ALTO,e=s==="e"||s==="s"?1:-1,hz=s==="n"||s==="s",PU=MER.P[s],bx=(k,u0,u1,d0,d1,y0,y1,q)=>{const v0=Math.min(c+e*d0,c+e*d1),v1=Math.max(c+e*d0,c+e*d1);if(hz)orB(k,u0,v0,u1,v1,y0,y1,q);else orB(k,v0,u0,v1,u1,y0,y1,q);},ch=(u0,u1,d0,d1,y0,y1)=>{const v0=Math.min(c+e*d0,c+e*d1),v1=Math.max(c+e*d0,c+e*d1);if(hz)orCol(u0,v0,u1,v1,y0,y1);else orCol(v0,u0,v1,u1,y0,y1);};
  // arriba: muro de plancha translúcida, claro por los dos lados
  orCara("lac",s,c-e*0.1,0.1,L-0.1,H,T-0.3,C.poli);orCara("lac",{n:"s",s:"n",e:"w",w:"e"}[s],c-e*0.24,0.24,L-0.24,H,T-0.3,cmul(C.poli,1.12));ch(0,L,-0.24,-0.08,H,T);bx("met",0.1,L-0.1,-0.26,-0.04,H-0.14,H,C.fierro);
  const n=Math.round(L/4.05),p=L/n;for(let i=0;i<=n;i++){const t=clamp(i*p,0.16,L-0.16);if(s==="s"&&t>0.3&&t<69)continue;bx(s==="e"?"conc":"met",t-0.14,t+0.14,-0.3,s==="e"?0.3:0.02,Y,H-0.14,s==="e"?C.horm:C.fierro);ch(t-0.14,t+0.14,-0.3,0.02,Y,H);}
  if(s!=="s"){for(const r of PU.reduce((l,v)=>ivMinus(l,v[0],v[1]),[[0.3,L-0.3]])){const m=Math.max(1,Math.round((r[1]-r[0])/2)),q=(r[1]-r[0])/m;for(let i=0;i<m;i++){const a=r[0]+q*i,b=a+q,x=R();
        bx("met",a,a+0.05,-0.18,-0.08,Y,H-0.14,C.fierro);bx("met",a+0.05,b,-0.18,-0.08,Y,Y+0.08,C.fierro);if(s==="n"&&a>30&&b<50){bx("stuc",a,b,-0.2,-0.06,Y,H-0.14,C3(0xc6c5bb));}
        else if(x<0.1)for(let h=Y+0.3;h<H-0.2;h+=0.36)aseg("wood",orPt(s,c-e*0.04,a+0.04,h+R()*0.1),orPt(s,c-e*0.04,b-0.04,h+R()*0.1),0.17,cmul(BC.madera,0.6+R()*0.4));
        else if(x<0.24)for(let j=0;j<5;j++){const t=a+R()*(q-0.4),h=0.15+R()*0.7;lq("glass",orPt(s,c-e*0.13,t,Y+0.08),orPt(s,c-e*0.13,t+0.35,Y+0.08),orPt(s,c-e*0.13,t+0.25,Y+0.08+h),orPt(s,c-e*0.13,t+0.08,Y+0.08+h*0.6),BC.vidrio);}
        else orCara("glass",s,c-e*0.13,a+0.05,b,Y+0.08,H-0.14,BC.vidrio);ch(a,b,-0.18,-0.08,Y,H);
        if(i%3===1){aseg("met",orPt(s,c-e*0.22,a,Y),orPt(s,c-e*0.22,b,H-0.2),0.09,C.fierro);aseg("met",orPt(s,c-e*0.22,b,Y),orPt(s,c-e*0.22,a,H-0.2),0.09,C.fierro);}}}
    // puertas de vidrio: marco y una hoja abierta
    for(const v of PU){for(const t of [v[0],v[1]-0.07])bx("met",t,t+0.07,-0.2,-0.06,Y,H-0.14,C.fierro);bx("met",v[0]+0.07,v[1]-0.07,-0.2,-0.06,2.45,2.53,C.fierro);orCara("glass",s,c-e*0.13,v[0]+0.07,v[1]-0.07,2.53,H-0.14,BC.vidrio);ch(v[0],v[1],-0.2,-0.06,2.5,H);}}
  // celosía: costaneras y listones de alto irregular, algunos caídos
  for(const y of [3.55,5.5,7.4,9.3])bx("met",0,L,0.34,0.4,y,y+0.07,C.fierro);for(let t=p/2;t<L;t+=p)for(const y of [3.55,7.4])bx("met",t-0.03,t+0.03,0,0.34,y,y+0.06,C.fierro);ch(-0.4,L+0.4,0.3,0.6,3.25,T+0.3);
  for(let t=-0.4,i=0;t<L+0.4;t+=0.4,i++){const x=R();if(x<0.05)continue;const k=cmul(i%3?C.liston:C.listonO,0.85+R()*0.3),y0=3.15+(i%4===0?0.12:0),y1=9.65+(i%3)*0.12,f=c+e*0.6,g=c+e*0.42,V=(u,v,y)=>orPt(s,v,u,y);if(x<0.065){aseg("wood",V(t,c+e*0.5,6.6),V(t+0.5+R(),c+e*0.55,y1),0.1,k);continue;}
    const q=0.055,A=hz?(e>0?[t-q,t+q]:[t+q,t-q]):(e>0?[t+q,t-q]:[t-q,t+q]);lq("wood",V(A[0],f,y0),V(A[1],f,y0),V(A[1],f,y1),V(A[0],f,y1),k);lq("wood",V(A[1],f,y0),V(A[1],g,y0),V(A[1],g,y1),V(A[1],f,y1),cmul(k,0.8));lq("wood",V(A[0],g,y0),V(A[0],f,y0),V(A[0],f,y1),V(A[0],g,y1),cmul(k,0.8));}}
function merFuera(){const C=MERC,{W,L,Y,PAT:P}=MER,R=aRand(320);orBC("conc",0,0,W,L,0,Y,C.horm);for(const [s,c,l] of [["n",0,W],["s",L,W],["w",0,L],["e",W,L]])merLado(s,c,l,R);
  // techo en tres paños, con los ocho lucernarios chicos y el hueco del patio
  const H=merHuecos();for(const [b0,b1] of [[0.1,23],[23,45.4],[45.4,L-0.1]]){const q=(b1-b0)/4;for(const r of rectMinus(0.1,W-0.1,b0,b1,[...H,P].map(h=>({a0:h[0],a1:h[2],y0:h[1],y1:h[3]})))){const y=merTecho(r[2]+1e-4),z=merTecho(r[3]-1e-4);lq("zinc",[r[0],z+0.1,r[3]],[r[1],z+0.1,r[3]],[r[1],y+0.1,r[2]],[r[0],y+0.1,r[2]],C.techo);lq("pint",[r[0],y,r[2]],[r[1],y,r[2]],[r[1],z,r[3]],[r[0],z,r[3]],C.bajo);orCol(r[0],r[2],r[1],r[3],Math.min(y,z)-0.1,Math.max(y,z)+0.1);}}
  for(const b of [23,45.4])for(const r of [[0.1,P[0]],[P[2],W-0.1]])for(const s of ["n","s"])orCara("lac",s,b,r[0],r[1],Math.min(merTecho(b-0.01),merTecho(b+0.01)),Math.max(merTecho(b-0.01),merTecho(b+0.01))+0.1,C.poli);
  H.forEach((h,i)=>{const y=Math.max(merTecho(h[1]),merTecho(h[3]))+0.45;for(const [s,c,u,v] of [["n",h[1],h[0],h[2]],["s",h[3],h[0],h[2]],["w",h[0],h[1],h[3]],["e",h[2],h[1],h[3]]]){orCara("lac",s,c,u,v,y-0.8,y,C.poli);orCara("lac",{n:"s",s:"n",e:"w",w:"e"}[s],c,u,v,y-0.8,y,C.poli);}
    for(let j=0;j<4;j++){const u=h[0]+1.9*j;if(i===2&&j===1||i===5&&j===3)continue;orPlano("glass",u,h[1],u+1.86,h[3],y,true,C3(0xb9c0b4));orPlano("glass",u,h[1],u+1.86,h[3],y-0.02,false,C3(0xb9c0b4));}orCol(h[0],h[1],h[2],h[3],y-0.1,y);});
  // lucernario del patio: dos aguas de plancha clara sobre marcos; al sur el viento levantó las últimas
  {const m=(P[0]+P[2])/2,n=15,q=(P[3]-P[1])/n,ye=9.75,yc=11.4,al=b=>merTecho(b);for(const c of [P[0],P[2]]){const s=c===P[0]?"w":"e";for(const [b0,b1] of [[P[1],23],[23,P[3]]])for(const k of [s,s==="w"?"e":"w"])orCara("glass",k,c,b0,b1,Math.min(al(b0+0.01),al(b1-0.01)),ye,C.poli);orB("met",c-0.07,P[1],c+0.07,P[3],ye-0.12,ye,C.fierro);}
    for(let i=0;i<=n;i++){const b=P[1]+q*i;aseg("met",[P[0],ye,b],[m,yc,b],0.1,C.fierro);aseg("met",[m,yc,b],[P[2],ye,b],0.1,C.fierro);if(i%2===0){aseg("met",[P[0],ye,b],[P[2],ye,b],0.08,C.fierro);for(const t of [-4,0,4])aseg("met",[m+t,ye,b],[m+t,yc-Math.abs(t)*(yc-ye)/8,b],0.06,C.fierro);}}
    for(let i=0;i<n;i++)for(const d of [-1,1]){if(i>12||R()<0.1&&i>2)continue;const b0=P[1]+q*i+0.02,b1=b0+q-0.04,e=m+d*8,k=C3(R()<0.3?0xc2b98c:0xb7c0bc);if(d>0){lq("glass",[m,yc+0.06,b1],[e,ye+0.06,b1],[e,ye+0.06,b0],[m,yc+0.06,b0],k);lq("glass",[m,yc+0.04,b0],[e,ye+0.04,b0],[e,ye+0.04,b1],[m,yc+0.04,b1],k);}else{lq("glass",[e,ye+0.06,b1],[m,yc+0.06,b1],[m,yc+0.06,b0],[e,ye+0.06,b0],k);lq("glass",[e,ye+0.04,b0],[m,yc+0.04,b0],[m,yc+0.04,b1],[e,ye+0.04,b1],k);}}
    muDoble("zinc",[m+0.5,yc+0.2,P[3]-5.5],[m+6.5,ye+0.5,P[3]-5.2],[m+4.6,ye+2.6,P[3]-1.5],[m+0.2,yc+1.3,P[3]-2],C.techo,C.poli);for(const a of [P[0]+4,m,P[2]-4])aseg("met",[a,yc-Math.abs(a-m)*0.206,P[1]],[a,yc-Math.abs(a-m)*0.206,P[3]],0.06,C.fierro);
    for(const b of [P[1],P[3]])for(const [u,v] of [[P[0],m-4],[m-4,m+4],[m+4,P[2]]])orCol(u,b-0.1,v,b+0.1,merTecho(b),10);for(let i=0;i<6;i++)for(const d of [0,1])orCol(P[0]+d*8,P[1]+i*6.73,P[0]+8+d*8,P[1]+(i+1)*6.73,10.3,10.7);}
  // nueve ductos de las cocinerías
  for(let i=0;i<9;i++){const a=4.3+7.6*i,b=49.4;acylL("met",a,8,b,0.28,2.2,10,C.fierro,false);acylL("met",a,10.2,b,0.42,0.25,10,C.fierro,true);orB("met",a-0.3,b,a+0.3,b+6.5,8.5,8.8,C.techo);}
  merTerraza(R);merPatioSur(R);merPatioNorte(R);}
/* ---- afuera ---- */
// pérgola en su marco: largo l, ancho w, pies de hormigón; col de la madera
function merPergola(l,w,col,R,muro){const Y=0.15,n=Math.round(l/3.75),p=l/n,k=i=>cmul(col,0.85+(i%3)*0.1);for(let i=0;i<=n;i++)for(const b of muro?[0.2]:[0.2,w-0.2]){const a=clamp(i*p,0.16,l-0.16);orBC("conc",a-0.25,b-0.2,a+0.25,b+0.2,Y,Y+0.45,MERC.horm);orB("wood",a-0.12,b-0.12,a+0.12,b+0.12,Y+0.45,2.75,k(i));orCol(a-0.12,b-0.12,a+0.12,b+0.12,Y+0.45,2.75);}
  for(const b of [0.2,w-0.2])orB("wood",-0.3,b-0.07,l+0.3,b+0.07,2.75,3,k(1));for(let a=0,i=0;a<=l;a+=0.75,i++)if(R()>0.1)orB("wood",a-0.04,-0.25,a+0.04,w+0.2,3,3.2,k(i));orCol(-0.3,-0.2,l+0.3,w+0.2,2.8,3.2);}
function merBanca(a,b,g,y){orEn(a,b,g,0,()=>{const Y=y||0.15;for(let i=0;i<4;i++)orB("wood",0,i*0.12,1.6,i*0.12+0.1,Y+0.42,Y+0.46,BC.madera);for(let i=0;i<3;i++)orB("wood",0,-0.06,1.6,-0.02,Y+0.55+i*0.13,Y+0.65+i*0.13,BC.madera);for(const u of [0.12,1.43]){orB("met",u,0,u+0.05,0.46,Y,Y+0.42,BC.negro);orB("met",u,-0.02,u+0.05,0,Y+0.42,Y+0.95,BC.negro);}orCol(0,-0.06,1.6,0.5,Y,Y+0.9);});}
// tinaja de greda; "rota" le falta el cuello
function merTinaja(a,b,y,r,rota){const P=[[0.45,0],[0.85,0.35],[1,0.85],[0.9,1.3],[0.55,1.65],[0.62,1.8]].slice(0,rota?4:6),n=12,q=(j,i)=>{const t=i/n*6.2832,h=rota&&j===3?P[j][1]*(0.75+0.25*Math.sin(t*2)):P[j][1];return [a+Math.cos(t)*P[j][0]*r,y+h*r,b+Math.sin(t)*P[j][0]*r];};for(let j=0;j<P.length-1;j++)for(let i=0;i<n;i++){const k=cmul(MERC.greda,0.8+j*0.06+(i%3)*0.04);lq("conc",q(j,i+1),q(j,i),q(j+1,i),q(j+1,i+1),k);if(j>1)lq("conc",q(j,i),q(j,i+1),q(j+1,i+1),q(j+1,i),cmul(k,0.5));}orCol(a-r*0.8,b-r*0.8,a+r*0.8,b+r*0.8,y,y+r*1.6);}
function merTerraza(R){const C=MERC,L=MER.L,y=0.15,b1=L+4.4;orB("conc",0.4,L,69,b1,0.12,0.2,C.horm);orCol(0.4,L,69,b1,0.1,0.2);
  for(let i=0;i<=18;i++){const a=0.6+i*3.8;orBC("wood",a-0.08,b1-0.2,a+0.08,b1-0.04,0.2,2.85,C.rojo);aseg("wood",[a,3.1,L+0.62],[a,2.95,b1+0.3],0.12,C.rojo);if(i%2===0&&i<18&&R()>0.25){for(let j=0;j<9;j++)orB("wood",a-0.03,L+1.2+j*0.33,a+0.03,L+1.2+j*0.33+0.2,0.9,2.3,j%2?C.rojo:C.listonO);orCol(a-0.05,L+1.2,a+0.05,L+4.1,0.2,2.4);}}
  orB("wood",0.4,b1-0.22,69.2,b1-0.02,2.85,3,C.rojo);for(let a=0.6;a<69;a+=0.95)if(R()>0.12)orB("wood",a-0.03,L+0.65,a+0.03,b1+0.2,3.1,3.2,cmul(C.rojo,0.8+R()*0.3));orCol(0.4,L+0.6,69.2,b1+0.2,2.9,3.2);
  for(const i of [0,2,3,5,8]){const a=1+i*7.6;orBC("lac",a,b1-0.32,a+3.2,b1-0.24,0.2,0.55,BC.blanco);}
  for(const i of [2,6]){const a=4.5+i*7.6;lq("fab",[a,0.9,b1-0.1],[a+3.5,1.2,b1-0.1],[a+3.5,2.8,b1-0.1],[a,2.8,b1-0.1],C3(0xb8ad8c));lq("fab",[a+3.5,1.2,b1-0.12],[a,0.9,b1-0.12],[a,2.8,b1-0.12],[a+3.5,2.8,b1-0.12],C3(0xa89d7c));}}
function merPatioSur(R){const C=MERC;orEn(-2.6,69.2,0,0,()=>merPergola(80,2.7,C.viga,R,true));
  // muro de ladrillo entre machones, con pasos cada dos módulos
  for(let i=0;i<21;i++){const a=-2.4+i*3.8;orBC("conc",a-0.18,72.2,a+0.18,72.75,0.1,3.35,C.horm);if(i%2===0&&i<20){orBC("brick",a+0.18,72.35,a+3.62,72.6,0.1,2.75,C3(0x7c4c3a));orB("met",a+1.8,72.2,a+2,72.35,2,2.3,BC.negro);if(i%4===0)merBanca(a+2.8,72.1,Math.PI);}}
  orB("conc",-2.6,72.25,74.2,72.7,3.2,3.4,C.horm);orCol(-2.6,72.25,74.2,72.7,3.2,3.4);
  for(const [x,z] of [[325,-213.9],[354,-213]]){const u=x-MER.X,v=z-MER.Z,c=Math.cos(MER.ang),s=Math.sin(MER.ang);pileta(u*c+v*s,-u*s+v*c,0.15,1.5,3,C3(0xb0a68e));}
  merTinaja(6,67.6,0.15,0.55,false);merTinaja(33,68.2,0.15,0.5,true);merTinaja(62,67.8,0.15,0.55,false);}
function merPatioNorte(R){const C=MERC,A=MER.ang,en=(x,z,g,f)=>{const u=x-MER.X,v=z-MER.Z,c=Math.cos(A),s=Math.sin(A);orEn(u*c+v*s,-u*s+v*c,g-A,0,f);};
  en(311.4,-293.6,0.46,()=>{merPergola(12.6,3.8,C.viga,R);merBanca(2,1,0);merBanca(6,1,0);merTinaja(0.6,4.8,0.15,0.5,false);});en(366.2,-284.6,-0.44,()=>{merPergola(28,3,C3(0x4a3426),R);for(let i=0;i<4;i++)merBanca(2+i*6.6,0.8,0);});en(398.6,-294.5,Math.PI/2,()=>merPergola(17.5,3,C3(0x4a3426),R));
  // rampas del subterráneo: muros bajos, portón y derrumbe que tapa la bajada
  for(const [x,z,g,m] of [[306.6,-302.1,0.46,1],[368.8,-292.6,-0.46,0]])en(x,z,g,()=>{const l=26;for(const b of [0,5.2])orBC("conc",0,b,l,b+0.28,0.1,1.15,C.horm);const a=m?l-5:5,e=m?1:-1;orBC("conc",m?l-0.5:0,0.28,m?l:0.5,5.2,0.1,2.5,C.horm);orB("dark",m?l-0.53:0.5,0.6,m?l-0.5:0.53,4.9,0.2,2.2,BC.negro);orEscombro(a,2.75,3.6,2.2,0.15,2,34,R);for(let i=0;i<3;i++){const u=m?3+i*1.2:l-4-i*1.2;orBC("conc",u,0.8+i*1.3,u+0.35,2+i*1.3,0.15,0.95,C3(0x8c8a80));}});
  en(387.6,-284,0,()=>pileta(0,0,0.15,1.2,1,C3(0x6a665c)));for(const [x,z] of [[326,-285],[343,-291],[358,-292],[381,-282]])en(x,z,0,()=>{aseg("met",[0,0.15,0],[0.1,5.2,0],0.1,BC.metal);acylL("met",0.1,5.2,0,0.36,0.1,12,BC.grisO,true);orCol(-0.1,-0.1,0.1,0.1,0.15,4);});
  // fierros del letrero de la fachada oriente: quedan tres letras sueltas, en blanco
  orB("met",MER.W+0.62,20,MER.W+0.66,44,3.05,3.1,BC.grisO);for(const b of [22,23.4,38])orB("lac",MER.W+0.64,b,MER.W+0.74,b+0.8,3.1,4.1,BC.blanco);}
function merSuelo(){const Y=0.15,R=aRand(322),G=MER.ang,W=(a,b)=>[MER.X+a*Math.cos(G)-b*Math.sin(G),MER.Z+a*Math.sin(G)+b*Math.cos(G)],T=(k,a0,b0,a1,b1,h,c)=>pzPiso(k,[W(a0,b0),W(a1,b0),W(a1,b1),W(a0,b1)],Y+h,c);
  T("PZ_HOR",-8,0,0,77,0.014,0x8f8c82);T("PZ_HOR",81.1,0,88,77,0.014,0x8f8c82);T("PZ_HOR",88,-2,94,64,0.014,0x86837a);T("PZ_HOR",0,58.8,81.1,72.2,0.014,0x949086);T("PZ_HOR",0,72.2,81.1,77,0.014,0x8a877d);T("PZ_HOR",-8,-20,88,0,0.014,0x8f8c82);T("PZ_HOR",28,-9,56,-0.1,0.018,0xa4a198);T("G",-13,-4,-8,77,0.016,0x6a6042);
  for(let i=0;i<46;i++){const p=R()<0.5?W(-7+R()*94,59+R()*13):W(-7+R()*94,-18+R()*17);pzMancha(R()<0.7?0:1,p[0],Y+0.024,p[1],0.8+R()*2.4,0.8+R()*2.4,R()*6,R()<0.7?0x24211e:0x3e3428);}
  let s=3400;const lv=PZ_LEVE;PZ_LEVE=true;for(const [a,b,h] of [[-10.5,10,10],[-10.6,22,11],[-10.2,37,10],[-10.5,52,12],[-10.4,66,10],[85.6,12,10],[86,54,12],[60,70,8],[75,70,9]]){const p=W(a,b);pzArbol(p[0],p[1],h,1,Y+0.002,s++);}PZ_LEVE=lv;{const p=W(85.6,42);pzConifera(p[0],p[1],10,Y+0.002,s++);}
  for(let i=0;i<40;i++){const p=W(-12.6+R()*4,-3+R()*78);pzMata(p[0],Y+0.02,p[1],0.6+R()*0.8,0.3+R()*0.6,R()<0.5?0xb0a070:0x8a9a64);}}
