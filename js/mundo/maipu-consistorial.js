/* Metrorunners · js/mundo/maipu-consistorial.js — el edificio consistorial de Pajaritos (Maipú real), nivel B: cinco pisos de hormigón en dos bloques con
   la caja de escalas al medio. Fuentes: planta de OpenStreetMap y Street View (mayo y julio de 2025). Celosías y lienzo azul al poniente, ventanales
   al oriente y el gran mural de los dos jinetes al sur, aquí descascarado y sin letras. Se entra al hall y a una oficina; los pisos altos van cerrados.
   El interior es estimado. Marco: a = al oriente (0 a 18,6), b = al sur (0 a 59,3), desde la esquina norponiente. Script clásico. */
"use strict";
const CN={X:38,Z:-377.6,W:18.6,L:59.3,Y:0.3,H:3.3,T:17,A:[0.4,25.4],B:[33.9,58.9]};
const CNC={horm:C3(0xb4b0a6),hormO:C3(0x8c887e),blanco:C3(0xd2d0c8),piedra:C3(0x6e5f50),celo:C3(0x8e9090),lona:C3(0x24406e),marco:C3(0xc2c2bc)};
function consistorialConstruir(){
  bEdificio({id:340,x:CN.X,z:CN.Z,ang:0,W:CN.W,L:CN.L,Y:CN.Y,v:2.7,ye:CN.T,techo:"plano",mat:"conc",col:0xb4b0a6,zocalo:0x8c887e,frentes:[
    {s:"w",t0:26.6,t1:32.8,i0:18.4,i1:40,d:11.4,tipo:"vitrina",puerta:2.4,rubro:"hallmuni",marco:0x2c3034,caja:[16.5,7.6,"civic"],luz:true},
    {s:"e",t0:10.9,t1:15,i0:5.4,i1:18,d:7.6,tipo:"vitrina",puerta:1.2,rubro:"tramites",marco:0x2c3034,caja:[9.2,6.2,"civic"]}],fuera(E,R){cnFachadas(R);cnMural(R);cnTecho(R);}});
  // caseta del guardia del estacionamiento
  bEdificio({id:341,x:29.2,z:-316,ang:0,W:2.8,L:5.2,v:2.3,ye:3.6,techo:"plano",col:0xc4c0b4,zocalo:0x24406e,frentes:[{s:"e",t0:0.5,t1:4.4,d:2.3,tipo:"abierta",baja:0.1,rubro:"cuidador",cortina:0x6f7a74,caja:[3.3,0.9,"workshop"]}]});}
// hall: pilares, módulos de atención a un lado, espera al otro y la escala al fondo, tapada por el derrumbe
B_RUBROS.hallmuni={rotulo:"HALL CONSISTORIAL",muro:0xc2beb0,piso:["marmol",0x8c867a],arma(w,d,y,R){const H=y+2.7;for(const a of [4.2,w-4.6])for(const b of [2.6,7.2])orBC("marmol",a,b,a+0.45,b+0.45,y,H,C3(0x9a948a));
  rbMeson(0.1,d*0.62,0,w*0.36,y,0x7a6244,R,false);for(let a=1.5;a<w*0.36-0.4;a+=1.5)orB("glass",a,d*0.62+0.05,a+0.02,d*0.62+0.45,y+1,y+1.5,BC.vidrio);for(const a of [0.6,3.2])rbEscritorio(a,d-1.5,0,y,R,0x9a8460);tsKardex(6.6,d-0.12,Math.PI,y,R);tsKardex(7.1,d-0.12,Math.PI,y,R);
  for(let f=0;f<3;f++)for(let i=0;i<6;i++)if(R()>0.12)rbSilla(w-4+i*0.62,1.3+f*1.5,0,y,0x2f5a7a,R()<0.25);rbMeson(w-4.2,d-2.4,0,3.4,y,0x5c6468,R,false);tsKardex(w-0.2,d-0.12,Math.PI,y,R);
  for(let i=0;i<8;i++)orBC("conc",w/2-1.6,d-2.9+i*0.3,w/2+1.4,d-2.6+i*0.3,y,y+0.18*(i+1),C3(0x8a867c));for(let i=0;i<9;i++){const a=w/2-1.4+(i%3)*0.95,b=d-2.6+Math.floor(i/3)*0.75;orBC("conc",a,b,a+0.8,b+0.6,y+0.2+Math.floor(i/3)*0.45,y+1.3+Math.floor(i/3)*0.3+R()*0.25,cmul(C3(0x8c887e),0.75+R()*0.35));}}};
function cnFachadas(R){const C=CNC,{W,L,Y,H,T}=CN;
  for(const s of ["w","e"]){const c=s==="w"?0:W,e=s==="w"?-1:1,bx=(k,t0,t1,d0,d1,y0,y1,col)=>orB(k,Math.min(c+e*d0,c+e*d1),t0,Math.max(c+e*d0,c+e*d1),t1,y0,y1,col);
    for(const [b0,b1] of [CN.A,CN.B]){for(let f=1;f<=5;f++)bx("conc",b0,b1,0,0.42,Y+f*H-0.24,Y+f*H,C.horm);
      for(let i=0;i<=5;i++){const b=lerp(b0,b1-0.36,i/5);bx("conc",b,b+0.36,0,0.46,Y-0.2,T,C.horm);orCol(Math.min(c,c+e*0.46),b,Math.max(c,c+e*0.46),b+0.36,Y-0.2,T);}
      for(let i=0;i<5;i++)for(let f=0;f<5;f++){const p=lerp(b0,b1-0.36,i/5)+0.36,q=lerp(b0,b1-0.36,(i+1)/5),y=Y+f*H,z=y+1.05,u=y+H-0.3;if(s==="e"&&f===0&&p<14&&q>12)continue;
        const bajo=f<2&&s==="e";orCara("stuc",s,c+e*0.02,p,q,y,z,cmul(bajo?C.piedra:C.blanco,0.82+R()*0.24));orCara("dark",s,c+e*0.02,p,q,z,u,cmul(C3(0x2a3238),0.6+R()*0.6));
        const n=4,w=(q-p)/n;for(let k=0;k<n;k++){if(R()<0.22)continue;orCara("glass",s,c+e*0.06,p+w*k,p+w*(k+1),z,u,BC.vidrio);if(R()<0.3)orCara("lino",s,c+e*0.035,p+w*k+0.05,p+w*(k+1)-0.05,z+R()*1.2,u,cmul(C.blanco,0.6+R()*0.3));}
        for(let k=0;k<=n;k++)orCara("stuc",s,c+e*0.075,Math.max(p,p+w*k-0.04),Math.min(q,p+w*k+0.04),z,u,C.marco);for(const h of [z,z+0.62,u-0.07])orCara("stuc",s,c+e*0.078,p,q,h,h+0.07,C.marco);
        if(bajo)for(let k=0;k<3;k++){const t=p+(q-p)*(k+0.7)/3.4;bx("stuc",t,t+0.3,0,0.14,y,u,C.piedra);}
        if(R()<0.16&&f)orB("met",Math.min(c+e*0.1,c+e*0.6),p+0.6,Math.max(c+e*0.1,c+e*0.6),p+1.5,y+0.4,y+1,BC.blanco);
        // humo de los pisos quemados
        if(R()<0.1)orCara("dark",s,c+e*0.024,p+0.3,q-0.4,u,u+0.28,BC.negro);}
      // celosías de los pisos tercero y cuarto; algunas cuelgan
      if(s==="w")for(let i=0;i<5;i++){const p=lerp(b0,b1-0.36,i/5)+0.4,q=lerp(b0,b1-0.36,(i+1)/5)-0.04,y0=Y+2*H+0.06,y1=Y+4*H-0.28,r=R();if(r<0.14)continue;const k=cmul(C.celo,0.8+R()*0.3);
        if(r<0.3){lq("pytab",[-0.5,y0+2.2,p],[-0.5,y0+0.3,q],[-0.5,y1-1.6,q],[-0.5,y1,p],k);continue;}orCara("pytab","w",-0.5,p,q,y0,y1,k);for(const t of [p,(p+q)/2,q-0.06])orB("met",-0.56,t,-0.48,t+0.06,y0,y1,BC.grisO);for(let h=y0;h<y1;h+=0.36)aseg("met",[-0.53,h,p],[-0.53,h,q],0.05,k);}}
    // caja de escalas
    const [m0,m1]=[CN.A[1],CN.B[0]];orCara("stuc",s,c+e*0.02,m0,m1,Y+3.1,T,cmul(C.blanco,0.95));if(s==="e")for(let f=1;f<5;f++)for(const b of [27.4,30.6]){orCara("dark",s,c+0.03,b,b+1.5,Y+f*H+1,Y+f*H+2.3,BC.negro);orCara("glass",s,c+0.05,b,b+1.5,Y+f*H+1,Y+f*H+2.3,BC.vidrio);}}
  // lienzo azul sin letras, rasgado, y el alero de la entrada
  for(const [p,q,y] of [[26.2,28.4,4.4],[28.4,30.2,7.2],[30.2,33,5]]){orCara("fab","w",-0.1,p,q,y,15.6,cmul(C.lona,0.85+R()*0.3));}for(let i=0;i<4;i++)orB("lac",-0.13,27+R()*0.6,-0.11,30.5+R()*2,8.2+i*1.5,8.5+i*1.5,cmul(C.blanco,0.7));
  orBC("conc",-2.6,25.8,-0.02,33.5,3.25,3.5,C.horm);for(const b of [26.1,33])orBC("conc",-2.5,b,-2.2,b+0.3,0,3.25,C.horm);orB("conc",-2.2,26.5,0,32.9,0,0.3,C.hormO);orCol(-2.2,26.5,0,32.9,0,0.3);orBC("conc",W,11,W+1.2,15,0,0.3,C.hormO);
  // baranda de la rampa y jardinera del frente
  for(const b of [24.2,25.6]){for(const y of [0.6,1.05])aseg("met",[-5.4,y,b],[-0.6,y,b],0.05,BC.metal);for(const a of [-5.4,-3,-0.6])aseg("met",[a,0.1,b],[a,1.05,b],0.05,BC.metal);orCol(-5.4,b-0.03,-0.6,b+0.03,0.15,1.05);}
  for(const [b0,b1] of [[1,23],[35,58]]){orBC("conc",-3.4,b0,-3.1,b1,0.15,0.85,C.hormO);for(let b=b0+0.6;b<b1;b+=1.5)pzMata(CN.X-1.9,0.17,CN.Z+b,1.2+R()*0.5,0.9+R()*0.6,0x6f8452);}}
/* ---- mural del sur: dos jinetes que se dan la mano, pintados con paños planos ---- */
function cnPinta(P,col,n){let A=0;for(let i=0,j=P.length-1;i<P.length;j=i++)A+=P[j][0]*P[i][1]-P[i][0]*P[j][1];const Q=A>0?P:P.slice().reverse(),z=CN.L+0.012+n*0.0035,v=p=>[p[0],p[1],z],k=C3(col).map(c=>c*0.8+0.05);for(let i=1;i+1<Q.length;i++)lq("pint",v(Q[0]),v(Q[i]),v(Q[i+1]),v(Q[i+1]),k);}
const cnOvalo=(x,y,rx,ry,n=14,g=0)=>Array.from({length:n},(_,i)=>{const t=i/n*6.2832,a=Math.cos(t)*rx,b=Math.sin(t)*ry;return [x+a*Math.cos(g)-b*Math.sin(g),y+a*Math.sin(g)+b*Math.cos(g)];});
function cnMural(R){const W=CN.W,p=cnPinta,o=cnOvalo,cielo=[0x5c4a44,0x7a5644,0xa8683c,0xc07a40,0xb88a5c,0x7c8a9a,0x5c7a9c],r=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
  cielo.forEach((c,i)=>p(r(0.3,W-0.3,0.6+i*2.3,0.6+(i+1)*2.3),c,0));
  // bandera al fondo a la izquierda, muralla rojiza y cordillera
  p([[0.3,11.6],[4.6,12.4],[4.2,16.6],[0.3,16.6]],0x24509a,1);p([[0.3,7.4],[3.4,8.6],[4.6,12.4],[0.3,11.6]],0x9a2c28,1);const E=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*0.6283,q=i%2?0.5:1.3;E.push([2.1+Math.cos(a)*q,14.4+Math.sin(a)*q]);}for(let i=0;i<10;i+=2)p([E[(i+9)%10],E[i],E[(i+1)%10],[2.1,14.4]],0xd6d4cc,2);p([E[1],E[3],E[5],E[7],E[9]],0xd6d4cc,2);
  p([[12.6,13],[15.2,15.6],[18.3,13.4],[18.3,9],[12.6,9]],0x8a7c76,1);p(r(7.6,10.4,9.4,15.4),0x7c3c2c,1);for(let i=0;i<5;i++)p(r(7.6,10.4,10.4+i,10.46+i),0x5c2c22,2);p([[7.4,15.2],[8.6,14.7],[9.9,15.3],[8.7,15]],0x1c1a1a,3);
  // jinete de la izquierda
  p([[1,1],[6,1],[6.6,9],[5.6,11.4],[3.4,11.8],[1.6,10.4],[0.8,6]],0x1f3c7c,3);p([[4.2,11.7],[5.2,11.5],[5.6,5],[4.6,4.6]],0xd4d2ca,4);p([[5.4,11],[6.4,9.4],[9.4,9.8],[9.5,10.9]],0x27488c,4);p(o(2.6,11,1.1,0.5,12,0.3),0xc09a3a,5);for(let i=0;i<5;i++)p([[1.8+i*0.36,10.7],[2+i*0.36,10.7],[1.9+i*0.36,9.9],[1.7+i*0.36,9.9]],0xa8842e,5);
  p(r(3.9,5,11.4,12.6),0x8a5a40,4);p(o(4.6,13.4,1.05,1.35),0x9a6a4c,5);p([[3.4,13.4],[3.6,14.7],[4.6,15.1],[5.6,14.6],[5.4,14.1],[4.2,14],[4,12.8],[3.6,12.6]],0x241c1a,6);p([[4,11.5],[5.2,11.4],[5.3,12],[3.9,12.1]],0xa83028,5);
  // jinete de la derecha
  p([[11.4,1],[17.4,1],[17.6,8],[16.4,11.4],[13.8,11.8],[12.2,10.4],[11.6,6]],0x1d4a92,3);p([[13.4,11.7],[14.4,11.5],[16.8,6],[15.8,5.4]],0x8ab0cc,4);p([[12.6,11],[12,9.2],[9.4,9.7],[9.4,10.8]],0x2a5aa4,4);p(o(16.2,11.2,1.1,0.5,12,-0.3),0xc09a3a,5);for(let i=0;i<5;i++)p([[15.3+i*0.36,10.9],[15.5+i*0.36,10.9],[15.6+i*0.36,10],[15.4+i*0.36,10]],0xa8842e,5);
  p(r(13.2,14.3,11.4,12.7),0xa87c5c,4);p(o(13.6,13.6,1.05,1.35),0xb88a68,5);p([[14.8,13.4],[14.7,14.8],[13.6,15.3],[12.6,14.8],[12.8,14.3],[14,14.2],[14.2,12.9],[14.6,12.7]],0x2c201a,6);p(o(9.5,10.25,0.75,0.5,10,0.1),0xb08060,6);p([[12.9,11.5],[14.2,11.4],[14.3,12],[12.9,12.1]],0xb89a4a,5);
  // caballo claro de frente y paño celeste con sol
  p([[4.6,0.8],[10.6,0.8],[11.2,4],[10,6.8],[8.2,8.2],[6.2,8],[5,5.6]],0xcfc8b6,7);p([[6,7.8],[6.4,9.2],[7.1,8.1]],0xbab29e,8);p([[7.8,8.1],[8.6,9.2],[8.8,7.9]],0xbab29e,8);p([[6,7.9],[7.6,8.2],[6.4,4.6],[5.2,2.6],[5,5.6]],0xe0dccc,8);for(const [x,y] of [[7.3,6.2],[9.6,5.7]])p(o(x,y,0.22,0.3),0x1c1816,9);p(o(9,2,1.3,0.9,12,0.2),0xa89a8c,8);for(const x of [8.5,9.6])p(o(x,2.1,0.2,0.28),0x3a2c26,9);
  for(const [a,b] of [[[5.4,6.4],[10.6,6.8]],[[6.6,3.4],[11,3.6]]])p([[a[0],a[1]],[b[0],b[1]],[b[0],b[1]+0.25],[a[0],a[1]+0.25]],0x5c3424,9);
  p([[12,0.8],[18.2,0.8],[18.2,5.4],[13.4,6.8]],0x7cb0d0,7);p([[12.6,2.6],[18.2,2.2],[18.2,3.9],[13,4.6]],0xd8d8d2,8);p(o(15.6,3.3,0.75,0.75,12),0xc89a2c,9);
  // pintura caída, chorreos, humo y rayados
  for(let i=0;i<60;i++){const x=0.6+R()*17.4,y=0.8+Math.pow(R(),2)*15,g=0.08+Math.pow(R(),3)*0.8,P=[];if([4.6,13.6].some(c=>Math.hypot(x-c,y-13.6)<2+g)||Math.hypot(x-9.5,y-10.2)<1.2+g)continue;for(let k=0;k<6;k++){const t=k/6*6.2832,q=g*(0.5+R()*0.7);P.push([clamp(x+Math.cos(t)*q*(0.7+g),0.3,18.3),clamp(y+Math.sin(t)*q*1.2,0.5,16.6)]);}p(P,[0x9a968c,0x8e8a80,0xa6a297][i%3],10);}
  // rasgos: perfil hacia el centro, ceja, ojo, patilla y cuello sombreado
  for(const [x,e,c] of [[4.6,1,0x7c5038],[13.6,-1,0x98694c]]){const f=L=>L.map(q=>[x+e*q[0],13.5+q[1]]);p(f([[0.85,0.3],[1.45,-0.25],[1.3,-0.4],[0.85,-0.35]]),e>0?0x9a6a4c:0xb88a68,6);p(f([[0.3,0.42],[0.9,0.5],[0.9,0.6],[0.3,0.54]]),0x1c1614,7);p(f([[0.45,0.18],[0.85,0.2],[0.85,0.34],[0.45,0.34]]),0xd0c8b8,7);p(f([[0.62,0.18],[0.8,0.19],[0.8,0.34],[0.62,0.34]]),0x1c1614,8);
    p(f([[0.55,-0.72],[1.1,-0.66],[1.1,-0.58],[0.55,-0.62]]),0x5a2c24,7);p(f([[-0.75,0.5],[-0.3,0.4],[-0.15,-0.55],[-0.5,-0.7]]),0x241c1a,7);p(f([[-0.9,-0.4],[0.1,-1.25],[0.7,-1.2],[0.2,-0.8]]),c,6);}
  // pliegues de las casacas y crin
  for(const [a,b,c,d,k] of [[1.4,2,2.2,9.6,0x17305f],[5.9,1.4,6.2,8.4,0x2c4f92],[3.1,1.4,3.4,9.4,0x17305f],[12.2,6.6,12.9,10.6,0x163c78],[16.6,6,17,10.4,0x163c78],[14.6,6.9,14.9,9,0x2c62ac]])p([[a,b],[a+0.32,b],[c+0.2,d],[c,d]],k,4);
  for(let i=0;i<7;i++)p([[5.4+i*0.3,8.1-i*0.05],[5.75+i*0.3,8.2-i*0.05],[5+i*0.22,4.6+(i%3)*0.5],[4.85+i*0.22,4.9+(i%3)*0.5]],i%2?0xa89c84:0xe4dfd0,9);
  for(let i=0;i<14;i++){const x=0.6+R()*17.2,y=15.8-R()*3,w=0.05+R()*0.12;p([[x,y],[x+w,y],[x+w*0.6,y-2-R()*4],[x+w*0.3,y-2-R()*4]],0x4a443e,11);}for(let i=0;i<18;i++){const x=1+R()*15,y=0.9+R()*1.5;p([[x,y],[x+0.3+R()*0.6,y+R()*0.5-0.2],[x+0.3+R()*0.6,y+R()*0.5-0.12],[x,y+0.08]],[0x1c1c20,0x7a2030,0xc8c4b8][i%3],12);}
  for(let i=0;i<5;i++){const a=3+i*3;aseg("met",[a,CN.T,CN.L-0.2],[a,CN.T+0.9,CN.L+0.7],0.05,BC.grisO);orB("met",a-0.18,CN.L+0.6,a+0.18,CN.L+0.85,CN.T+0.8,CN.T+1,BC.grisO);}}
function cnTecho(R){const C=CNC,T=CN.T,{W}=CN;orBC("stuc",4.4,25.6,14.4,33.7,T-0.6,T+3,C.blanco);orB("conc",4.2,25.4,14.6,33.9,T+3,T+3.2,C.horm);orB("dark",14.4,28,14.43,29.1,T-0.5,T+1.6,BC.negro);
  for(const [b0,b1] of [[1,24.5],[34.6,58.4]]){for(const a of [0.5,W-0.5])for(const y of [0.5,1])aseg("met",[a,T+y,b0],[a,T+y,b1],0.045,BC.metal);for(let b=b0;b<=b1+0.1;b+=(b1-b0)/6)for(const a of [0.5,W-0.5])aseg("met",[a,T,b],[a,T+1,b],0.045,BC.metal);}
  for(let i=0;i<6;i++){const b=i<3?5+i*6.5:38+(i-3)*6.5,a=5+R()*6;orBC("met",a,b,a+2,b+1.3,T-0.6,T+0.8,cmul(BC.metal,0.8+R()*0.3));}for(const b of [12,44]){acylL("plas",12.5,T-0.6,b,1,1.9,14,C3(0x34507a),true);orCol(11.8,b-0.7,13.2,b+0.7,T-0.6,T+1.3);}}
