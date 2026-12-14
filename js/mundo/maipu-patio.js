/* Metrorunners · js/mundo/maipu-patio.js — el patio de los toros, entre la oficina de pagos y la biblioteca de Alberto Llona (Plaza de Maipú real).
   Fuentes (dic. 2026): fotos públicas del patio (Wikimedia Commons) y satélite. Baldosa gastada, escudo pintado en el suelo, muro de piedra
   blanqueada con escalera roja, pabellón blanco con dos toros negros, palmeras, un ciprés y el toldo de ferias hecho tiras.
   La reja de la escalera queda cerrada: lo que hay detrás no es parte del juego. Marco de maipu-tesoreria.js (b negativo = hacia el norte). */
"use strict";
const PTO={B0:-16.2,E:36.3,Y:0.166,YT:1.65,ESC:[-11.2,-5.4]};
function ptMundo(a,b){const p=WP(a,0,b);return [p[0],p[2]];}
// toro de fierro negro sobre su pedestal, de 2,3 m de largo
function ptToro(a,b,ang,y){orEn(a,b,ang,y,()=>{const n=C3(0x1c1d1f),T=(p,r)=>TB("met",p,r,n,{seg:9});
  T([[-1.05,1.12,0],[-0.95,1.14,0],[-0.6,1.14,0],[-0.1,1.1,0],[0.35,1.16,0],[0.7,1.28,0],[0.95,1.3,0],[1.18,1.22,0],[1.3,1.12,0]],[0.02,0.2,0.31,0.3,0.34,0.36,0.27,0.19,0.1]);
  T([[1.2,1.28,0],[1.38,1.2,0],[1.55,1.03,0],[1.63,0.94,0],[1.66,0.92,0]],[0.08,0.16,0.12,0.09,0.01]);
  for(const s of [-1,1]){T([[1.3,1.32,s*0.1],[1.34,1.4,s*0.28],[1.44,1.55,s*0.34],[1.52,1.66,s*0.28]],[0.045,0.04,0.028,0.005]);
    T([[0.72,1.05,s*0.16],[0.78,0.66,s*0.17],[0.74,0.36,s*0.17],[0.77,0.04,s*0.17],[0.8,0,s*0.17]],[0.15,0.1,0.06,0.06,0.07]);T([[-0.72,1.05,s*0.17],[-0.84,0.68,s*0.18],[-0.72,0.4,s*0.18],[-0.78,0.04,s*0.18],[-0.75,0,s*0.18]],[0.18,0.11,0.06,0.055,0.07]);}
  T([[-1.02,1.22,0],[-1.2,1.3,0],[-1.32,1.05,0.04],[-1.3,0.7,0.08],[-1.32,0.6,0.08]],[0.04,0.03,0.025,0.05,0.005]);orCol(-0.9,-0.3,1.2,0.3,y,y+1.5);});}
// verja negra de barras, de un punto a otro
function ptVerja(a0,b0,a1,b1,y,h,c){const L=Math.hypot(a1-a0,b1-b0),n=Math.max(1,Math.round(L/0.14)),P=(t,q)=>[a0+(a1-a0)*t,y+q,b0+(b1-b0)*t];
  for(let i=0;i<=n;i++)aseg("met",P(i/n,0.06),P(i/n,h+(i%2?0.08:0)),i%Math.round(n/Math.max(1,Math.round(L/2.2)))?0.018:0.05,c);for(const q of [0.12,h*0.55,h-0.08])aseg("met",P(0,q),P(1,q),0.035,c);
  orCol(Math.min(a0,a1)-0.03,Math.min(b0,b1)-0.03,Math.max(a0,a1)+0.03,Math.max(b0,b1)+0.03,y,y+h);}
function patioConstruir(){const C=TSC,R=aRand(1441),{B0,E,Y,YT,ESC}=PTO,N=C3(0x1e2123),piedra=C3(0xcfcabd);
  orFr(TS.X,TS.Z);const m=WP(20,0,-8);AS=ASTAT;ACH="@or9.4";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;
  // baldosa, con el borde norte siguiendo el muro de la biblioteca
  for(let i=0;i<4;i++){const a=1.6+i*8.7,c=a+8.7,z=t=>-16.46+(t-1.6)*0.0268;lq("pybal",[a,Y,-0.02],[c,Y,-0.02],[c,Y,z(c)],[a,Y,z(a)],C3(0x8f8672));}
  for(const b of [-13.2,-9.9,-6.6,-3.3])orPlano("pygra",9.5,b-0.09,E-0.2,b+0.09,Y+0.003,true,C3(0x6c6558));
  // escudo pintado en el suelo, gastado: paño gris, borde rojo con filete y centro azul (sin letras)
  {const A=25.5,B=-8.2;orPlano("pint",A-3,B-2.3,A+3,B+2.3,Y+0.006,true,C3(0x7a8790));
    const U=(r,y,col)=>{const P=[[A-1.5*r-0.2,B-r],[A+0.2,B-r]];orPlano("pint",A-1.5,B-r,A+0.6,B+r,y,true,col);const S=t=>[A+0.59+Math.cos(t)*r,y,B+Math.sin(t)*r];for(let i=0;i<8;i++){const p=-Math.PI/2+Math.PI*i/8,e=Math.PI/16;lq("pint",[A+0.59,y,B],S(p+2*e),S(p+e),S(p),col);}return P;};
    U(1.7,Y+0.009,C3(0xb89a3c));U(1.62,Y+0.012,C3(0x8e2f2c));U(1.12,Y+0.015,C3(0xb89a3c));U(1.06,Y+0.018,C3(0x2f5672));
    for(const [x0,z0,x1,z1] of [[-0.9,-0.2,1.1,0.05],[-0.5,0.05,1.1,0.25],[0,0.25,1.1,0.42],[0.5,-0.8,1.15,-0.35]])orPlano("pint",A+x0,B+z0,A+x1,B+z1,Y+0.021,true,C3(0xc6c6be));
    for(let i=0;i<26;i++){const a=A-2.8+R()*5.4,b=B-2.1+R()*4;orEn(a,b,R()*3,0,()=>lq("pybal",[0,Y+0.024,0.1+R()*0.3],[0.1+R()*0.35,Y+0.024,0.2],[0.2+R()*0.2,Y+0.024,0],[0,Y+0.024,0],C3(0x8f8672)));}}
  // muro de piedra blanqueada y terraza, con la escalera roja entre medio
  const muro=(b0,b1)=>{orBC("conc",E,b0,E+0.4,b1,0,YT,piedra);for(let i=0;i<(b1-b0)*13;i++){const b=b0+R()*(b1-b0-0.4),y=0.2+R()*1.2,w=0.16+R()*0.28,h=0.1+R()*0.16,k=cmul(piedra,0.84+R()*0.26);RB("conc",E-0.05,y,b,E+0.05,y+h,b+w,0.04,k);}orB("conc",E-0.06,b0,E+0.46,b1,YT,YT+0.07,C.sucio);};
  muro(-15.4,ESC[0]);muro(ESC[1],-0.05);orBC("conc",E+0.4,-15.4,E+9,ESC[0],0,YT,C.gris);orBC("conc",E+0.4,ESC[1],E+9,-0.05,0,YT,C.gris);orBC("conc",E+2.7,ESC[0],E+9,ESC[1],0,YT,C.gris);
  for(let i=0;i<9;i++)orBC("cer",E+0.3+i*0.265,ESC[0],E+2.7,ESC[1],0.15+i*0.1666,0.15+(i+1)*0.1666,C3(i%2?0x8a3a2e:0x7c3227));
  for(const b of [ESC[0]+0.02,ESC[1]-0.06]){orB("stuc",E-0.12,b-0.1,E+0.28,b+0.14,0.15,2.5,C.blanco);aseg("met",[E+0.3,1.25,b],[E+2.8,2.65,b],0.05,N);for(const t of [0.1,0.9])aseg("met",[E+0.3+2.5*t,0.2+1.5*t,b],[E+0.3+2.5*t,1.25+1.4*t,b],0.04,N);}
  ptVerja(E-0.1,ESC[0]+0.2,E-0.1,ESC[1]-0.2,0.15,2.1,N);for(let i=0;i<8;i++)aseg("met",[E-0.16,1.2+Math.sin(i)*0.06,-8.6+i*0.09],[E-0.16,1.2+Math.sin(i+1)*0.06,-8.51+i*0.09],0.03,C.grisO);
  // pabellón blanco al fondo: puerta vidriada tapiada, alero y los pedestales de los toros
  const F=E+6.2;orArcos("stuc","w",F,-14.2,-1.4,YT,YT+3.3,[],[[-9.5,-7.1,YT,YT+2.4],[-13.2,-11.8,YT+1.3,YT+2.1],[-4.8,-3.4,YT+1.3,YT+2.1]],C.blanco,0.3);orBC("stuc",F+0.3,-14.2,F+2.8,-13.9,YT,YT+3.3,C.blanco);orBC("stuc",F+0.3,-1.7,F+2.8,-1.4,YT,YT+3.3,C.blanco);orBC("conc",F-0.5,-14.5,F+2.8,-1.1,YT+3.3,YT+3.5,C.sucio);orBC("stuc",F+2.5,-13.9,F+2.8,-1.7,YT,YT+3.3,C.sucio);
  orCara("dark","w",F+0.28,-9.5,-7.1,YT,YT+2.4,C.negro);for(const b of [-9.5,-8.7,-7.9,-7.16])orB("met",F+0.08,b,F+0.16,b+0.06,YT,YT+2.4,C3(0x23415c));orCol(F+0.05,-9.5,F+0.25,-7.1,YT,YT+2.4);for(let i=0;i<5;i++)aseg("wood",[F-0.03,YT+0.4+i*0.42,-9.7],[F-0.03,YT+0.3+i*0.42+R()*0.25,-6.9],0.12,C3(0x6a5236));
  for(const b of [-13.2,-4.8])orCara("dark","w",F+0.15,b,b+1.4,YT+1.3,YT+2.1,C.negro);
  for(const [b,s] of [[-14.55,1],[-0.75,-1]]){orBC("stuc",E+1,b-0.62,E+3.3,b+0.62,YT,YT+2.3,C.blanco);orB("conc",E+0.9,b-0.7,E+3.4,b+0.7,YT+2.3,YT+2.4,C.sucio);ptToro(E+2.15,b,s*0.35+Math.PI,YT+2.4);}
  acylL("met",E+5.2,YT,-6.4,0.05,7.6,8,C.metal,true);
  // jardineras de la entrada
  for(const [a0,b0,a1,b1] of [[2.4,-14.2,7.4,-8.6],[2.8,-5.8,8.8,-2]]){orB("pygra",a0,b0,a1,b1,0.15,0.3,C3(0x4a4632));for(const r of [[a0-0.14,b0-0.14,a1+0.14,b0],[a0-0.14,b1,a1+0.14,b1+0.14],[a0-0.14,b0,a0,b1],[a1,b0,a1+0.14,b1]])orBC("conc",...r,0.1,0.42,C.sucio);orCol(a0,b0,a1,b1,0,0.3);}
  // toldo de ferias: pórticos de fierro, dos paños rasgados que cuelgan y uno en el suelo
  const pa=[11.6,21.4,31.2],pb=[-14.4,-8.6,-2.4];for(const a of pa){for(const b of pb){acylL("met",a,0.15,b,0.06,b===-8.6?4.3:3.5,10,C.metal,false);orBC("conc",a-0.28,b-0.28,a+0.28,b+0.28,0.15,0.4,C.sucio);orCol(a-0.07,b-0.07,a+0.07,b+0.07,0.15,3.6);}aseg("met",[a,3.65,pb[0]],[a,4.45,pb[1]],0.07,C.metal);aseg("met",[a,4.45,pb[1]],[a,3.65,pb[2]],0.07,C.metal);}
  for(const b of pb)aseg("met",[pa[0],b===-8.6?4.45:3.65,b],[pa[2],b===-8.6?4.45:3.65,b],0.06,C.metal);
  const pano=(a0,a1,n,s,lim,rota)=>SH("lino",n,9,(u,v)=>{const w=v*lim,b=-8.6+s*w*6,y=4.48-w*0.8-Math.sin(u*Math.PI)*Math.sin(Math.min(1,v)*Math.PI)*0.35;return [a0+(a1-a0)*u,v>0.99?y-rota*(0.5+0.5*Math.sin(u*23)):y,b];},C3(0xb9b4a6));
  if(!SIN_DIBUJO){pano(pa[0],pa[1],30,1,1,0.1);pano(pa[1],pa[2],30,-1,0.62,1.1);for(const [a,b,l] of [[13,-14.4,1.6],[16.5,-14.4,0.9],[24,-2.4,1.8],[27,-2.4,1.2],[29.4,-2.4,2.1]])SH("lino",5,8,(u,v)=>[a+u*0.7+Math.sin(v*3)*0.1,3.62-v*l,b+Math.sin(v*4+u)*0.12],C3(0xaaa595));
    orEn(29,-5.6,0.4,0,()=>SH("lino",12,12,(u,v)=>[u*3.2,Y+0.03+0.12*Math.abs(Math.sin(u*9)*Math.cos(v*7)),v*2.2],C3(0xa8a292)));}
  // feria abandonada: mesas volcadas y cajas
  for(const [a,b,ang,c] of [[12.6,-12.9,0.2,0],[15.4,-13.2,-0.1,1],[23.4,-13.1,0.1,0],[33,-3.4,1.4,1]])orEn(a,b,ang,0,()=>{const w=C3(0x9a8058);if(c){orB("wood",0,0,1.8,0.05,0.17,0.9,w);for(const x of [0.1,1.66])for(const y of [0.25,0.8])aseg("met",[x,y,0.05],[x,y,0.72],0.03,C.grisO);orCol(0,0,1.8,0.1,0.15,0.9);}else{orB("wood",0,0,1.8,0.7,0.87,0.91,w);for(const x of [0.06,1.7])for(const z of [0.05,0.62])orB("met",x,z,x+0.03,z+0.03,0.15,0.87,C.grisO);orCol(0,0,1.8,0.7,0.15,0.91);}});
  ptVerja(0.35,-1.75,0.35,-0.12,0.15,2.4,N);orBC("stuc",0.2,-2.1,0.5,-1.78,0,2.6,C.blanco);
  orPapeles(9,-15,35,-1,Y+0.004,40,R);orEscombro(34.4,-14.6,1.1,0.8,0.15,0.5,16,R);orEscombro(10.6,-0.9,1.4,0.7,0.15,0.35,12,R);
  ACELL=-1;AS=null;ACH="";mmAdd(m[0],m[2],4,4);
  const T=(a,b)=>ptMundo(a,b),p1=T(E+2.1,-12.5),p2=T(E+2.1,-4),c=T(E+3.1,-9.9);pyFr();ptVerde(p1,p2,c);
}
// palmeras y ciprés de la terraza, y la maleza de las jardineras
function ptVerde(p1,p2,c){pzPalma(p1[0],p1[1],1.3,PTO.YT,811);pzPalma(p2[0],p2[1],1.6,PTO.YT,812);const R=aRand(813);pzChoca(c[0],PTO.YT,c[1],0.5,3,0.5);
  pzTrozo([c[0],PTO.YT,c[1]],[c[0],PTO.YT+8.6,c[1]],0.14,0.02,6,false);for(let i=0;i<120;i++){const t=i/120,y=PTO.YT+0.5+t*8.6,w=0.75*Math.sin(Math.min(1,(1-t)*1.5)*1.57)+0.12;pzTira(0,[c[0],y,c[1]],i*2.4,w,0.7,0.75,0.05,2,0x35452f,0x5f7352);}
  orFr(TS.X,TS.Z);const M=[];for(let i=0;i<46;i++){const g=i%2?[2.8,-5.6,8.6,-2.2]:[2.6,-14,7.2,-8.8],w=WP(g[0]+R()*(g[2]-g[0]),0,g[1]+R()*(g[3]-g[1]));M.push([w[0],w[2],0.5+R()*0.5,0.3+R()*0.5]);}pyFr();for(const q of M)pzMata(q[0],0.3,q[1],q[2],q[3],R()<0.4?0xb0a070:0x93a070);}
