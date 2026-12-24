/* Metrorunners · js/mundo/pasillo-acabado.js — terminaciones de los pasillos interiores: zócalo, esquineros, cielo de placas con las que faltan o cuelgan, ductos,
   cañerías, bandeja de cables, lo que va colgado en los muros y las luces de emergencia que aguantan. El edificio anota sus pasillos con pasilloAnota() mientras se arma
   y interiorPasillos() los viste al final, cuando ya se sabe dónde hay muro, puerta o ventana (lee los choques). Solo se ve: nada sobresale más de 14 cm bajo los 2,3 m
   y nada choca. No usa rng(): no mueve el mapa. Perillas en CONFIG.mundo.pasillo. Script clásico: va justo antes de interior-detalle.js. */
"use strict";
const PASA={puestos:0,luces:0,tramos:0}; // lo que se vistió: lo lee tests/visual.js
// rectángulo en metros del mundo; o.tipo: "placas" (cielo de placas) o "tubos" (cañerías a la vista) · o.franja: color del muro bajo · o.luz: cuántas luces de emergencia siguen vivas
// o.cielo: true si solo va el cielo (halls con vitrinas a los lados)
// o.muros: tabiques que arma otra unidad (con vanos ya descontados)
function pasilloAnota(x0,z0,x1,z1,y,alto,o){if(SIN_DIBUJO||!ACOL)return;(ACOL.pasillos||(ACOL.pasillos=[])).push({x0,z0,x1,z1,y,alto,ch:ACH,o:o||{}});}
// lo mismo en este y norte (edificios hechos con pyB)
const pasilloPY=(e0,n0,e1,n1,y,alto,o)=>pasilloAnota(pyX(e0),pyZ(n1),pyX(e1),pyZ(n0),y,alto,o);
function* interiorPasillos(u){const L=u.cols.pasillos;if(SIN_DIBUJO||!L)return;for(const p of L){pasilloViste(p,u.cols);yield;}ACH="";}
function pasilloViste(p,cols){
  const C=CONFIG.mundo.pasillo,o=p.o,H=p.alto,Y=p.y,ejeX=p.x1-p.x0>=p.z1-p.z0,L=ejeX?p.x1-p.x0:p.z1-p.z0,W=ejeX?p.z1-p.z0:p.x1-p.x0,R=aRand((Math.round(p.x0*13+p.z0*29+Y*71)|1)*3+11);
  ACH=p.ch;setFr(0,0,0,0,"s",0);
  // s: a lo largo · h: alto · d: a lo ancho
  const P=(s,h,d)=>ejeX?[p.x0+s,Y+h,p.z0+d]:[p.x0+d,Y+h,p.z0+s],caja=(k,s0,s1,h0,h1,d0,d1,c,sk)=>{const a=P(s0,h0,d0),b=P(s1,h1,d1);alb(k,a[0],a[1],a[2],b[0],b[1],b[2],c,sk);};
  const cara=(k,a,b,c,d,col,n)=>{const A=P(...a),B=P(...b),D=P(...d),v=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],w=[D[0]-A[0],D[1]-A[1],D[2]-A[2]],N=P(...n),O=P(0,0,0),q=(v[1]*w[2]-v[2]*w[1])*(N[0]-O[0])+(v[2]*w[0]-v[0]*w[2])*(N[1]-O[1])+(v[0]*w[1]-v[1]*w[0])*(N[2]-O[2]);
    if(q>=0)lq(k,A,B,P(...c),D,col);else lq(k,A,D,P(...c),B,col);}; // n: hacia dónde mira
  const barra=(k,a,b,g,c)=>aseg(k,P(...a),P(...b),g,c),tubo=(k,s0,s1,h,d,r,c,n=8)=>{for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,m=(a+b)/2;cara(k,[s0,h+Math.sin(a)*r,d+Math.cos(a)*r],[s1,h+Math.sin(a)*r,d+Math.cos(a)*r],[s1,h+Math.sin(b)*r,d+Math.cos(b)*r],[s0,h+Math.sin(b)*r,d+Math.cos(b)*r],c,[0,Math.sin(m),Math.cos(m)]);}};
  // dónde hay muro: choques del interior y los que ya están en el mapa
  const cerca=[...cols,...(o.muros||[]),...qBoxes(p.x0-0.5,p.x1+0.5,p.z0-0.5,p.z1+0.5)].filter(b=>b.x1>p.x0-0.5&&b.x0<p.x1+0.5&&b.z1>p.z0-0.5&&b.z0<p.z1+0.5&&b.y1>Y&&b.y0<Y+H),hay=(s,h,d)=>{const q=P(s,h,d);return cerca.some(b=>q[0]>b.x0&&q[0]<b.x1&&q[2]>b.z0&&q[2]<b.z1&&q[1]>b.y0&&q[1]<b.y1);};
  const tramos=(lado,altos,libre)=>{const T=[],d=lado?W+0.09:-0.09,f=lado?W-0.16:0.16;let a=-1;for(let s=0.05;s<=L+0.1;s+=0.1){const ok=s<L&&altos.every(h=>hay(s,h,d))&&!(libre&&(hay(s,1.3,f)||hay(s,1.9,f)));if(ok&&a<0)a=s-0.05;if(!ok&&a>=0){if(s-0.05-a>0.3)T.push([a,s-0.05]);a=-1;}}return T;};
  const gris=C3(0x3a3d3e),negro=C3(0x232526),alu=C3(0x8a8f90),blanco=C3(0xc9c6bb),en=(lado,k,s0,s1,h0,h1,a,b,c)=>caja(k,s0,s1,h0,h1,lado?W-b:a,lado?W-a:b,c);
  const LUZ=[];
  if(!o.cielo)for(const lado of [0,1]){const n=[0,0,lado?-1:1];
    for(const [a,b] of tramos(lado,[0.3])){en(lado,"goma",a,b,0,0.12,0,0.014,gris);PASA.tramos++;}
    for(const [a,b] of tramos(lado,[0.3,1.3,2.0],true)){
      if(o.franja!=null){const d=lado?W-0.006:0.006;cara("pint",[a,0.12,d],[b,0.12,d],[b,1.12,d],[a,1.12,d],C3(o.franja),n);en(lado,"lac",a,b,1.12,1.15,0,0.012,cmul(C3(o.franja),0.6));}
      for(const s of [a,b-0.05])if(s>0.2&&s<L-0.3)en(lado,"met",s,s+0.05,0.12,1.5,0,0.018,alu); // esquineros de los vanos
      if(a>0.3&&b-a>0.7&&R()<0.8)en(lado,"lac",a+0.16,a+0.38,1.5,1.64,0,0.012,cmul(blanco,0.9)); // placa de la sala, sin leyenda
      for(let s=a+0.75+R()*1.2;s<b-0.75;s+=C.cada*(0.7+R()*0.7)){const q=R();PASA.puestos++;
        if(q<0.2){ // extintor en su soporte, con su aviso
          const rojo=C3(0x7a2a22),r=0.065,d=lado?W-0.085:0.085;for(let i=0;i<8;i++){const A=i/8*6.2832,B=(i+1)/8*6.2832,m=(A+B)/2;cara("lac",[s+Math.cos(A)*r,0.72,d+Math.sin(A)*r],[s+Math.cos(B)*r,0.72,d+Math.sin(B)*r],[s+Math.cos(B)*r,1.16,d+Math.sin(B)*r],[s+Math.cos(A)*r,1.16,d+Math.sin(A)*r],rojo,[Math.cos(m),0,Math.sin(m)]);}
          en(lado,"met",s-0.02,s+0.02,1.16,1.25,0.06,0.11,negro);barra("goma",[s+0.03,1.2,d],[s+0.09,0.86,d],0.018,negro);en(lado,"lac",s-0.11,s+0.11,1.5,1.72,0,0.01,rojo);
        }else if(q<0.42){ // tablero eléctrico con su cañería al cielo
          const v=R()<0.4;en(lado,"met",s-0.24,s+0.24,1.15,1.8,0,0.1,cmul(alu,0.8));en(lado,"met",s-0.21,s+0.21,1.18,1.77,0.1,0.108,cmul(alu,v?0.35:0.95));for(const k of [-0.12,0,0.12])en(lado,"met",s+k-0.013,s+k+0.013,1.8,H-0.02,0.01,0.036,cmul(alu,0.75));
          if(v){for(let k=0;k<3;k++)barra("goma",[s-0.1+k*0.09,1.45,lado?W-0.11:0.11],[s-0.14+k*0.12,0.95-R()*0.3,lado?W-0.12:0.12],0.012,C3([0x5a2a22,0x2a3a55,0x4a4430][k]));}
        }else if(q<0.68){ // diario mural con papeles torcidos
          en(lado,"wood",s-0.55,s+0.55,1.12,1.86,0,0.02,C3(0x5a4632));en(lado,"fab",s-0.51,s+0.51,1.16,1.82,0.02,0.024,C3(0x7d6446));
          for(let k=0;k<6;k++){const x=s-0.45+(k%3)*0.32+R()*0.06,h=1.2+(k>2?0.32:0)+R()*0.04,w=0.17+R()*0.05,t=(R()-0.5)*0.05,d=lado?W-0.029:0.029;if(R()<0.25)continue;cara("lac",[x,h+t,d],[x+w,h,d],[x+w-t,h+0.25,d],[x-t,h+0.25+t,d],C3([0xb9b4a4,0xa9a698,0xb0a67e,0x93a3a5][R()*4|0]),n);}
        }else if(q<0.82){en(lado,"lac",s-0.06,s+0.06,1.05,1.32,0,0.1,blanco);en(lado,"plas",s-0.05,s+0.05,1.0,1.05,0.02,0.08,negro);en(lado,"lac",s-0.1,s+0.1,1.4,1.62,0,0.008,cmul(blanco,0.8)); // jabonera
        }else{en(lado,"lac",s-0.35,s+0.35,1.2,1.92,0,0.008,C3([0x6f7f82,0x8a8570,0x7c6a58][R()*3|0]));en(lado,"lac",s-0.3,s+0.3,1.5,1.86,0.008,0.012,C3(0xa9a698));} // afiche desteñido
      }
      for(let s=a+0.5;s<b-0.5;s+=3)LUZ.push([lado,s]);
    }}
  // luces de emergencia a batería: pocas siguen vivas, repartidas a lo largo; el resto queda apagado
  const vivas=o.luz??1,N=Math.max(vivas,Math.round(L/9));for(let i=0;i<N&&LUZ.length;i++){const m=(i+0.5)*L/N,[lado,s]=LUZ.reduce((a,b)=>Math.abs(b[1]-m)<Math.abs(a[1]-m)?b:a),viva=(i*vivas)%N<vivas,h=2.28,col=viva?C3(0xffdca8):C3(0x4a4a46);
    en(lado,"lac",s-0.17,s+0.17,h,h+0.12,0,0.07,blanco);for(const k of [-0.09,0.09]){en(lado,"plas",s+k-0.055,s+k+0.055,h+0.12,h+0.22,0.01,0.08,negro);en(lado,"lamp",s+k-0.042,s+k+0.042,h+0.132,h+0.208,0.08,0.084,col);}
    if(viva){const q=P(s,h-0.05,lado?W-0.45:0.45);alit(0xffd09a,q[0],q[1],q[2],C.luz);PASA.luces++;}}
  if(o.tipo==="tubos"){ // cañerías a la vista: ducto de aire, agua contra incendio y bandeja de cables con uno que cayó
    const w=0.44,a=W-0.1-w,zn=C3(0x84898a);caja("zinc",0.1,L-0.1,H-0.36,H-0.06,a,a+w,zn);for(let s=0.8;s<L-0.3;s+=1.6){caja("zinc",s,s+0.035,H-0.385,H-0.035,a-0.025,a+w+0.025,cmul(zn,0.8));if(R()<0.35)caja("dark",s+0.5,s+1,H-0.363,H-0.36,a+0.08,a+w-0.08,negro);}
    tubo("met",0,L,H-0.17,0.2,0.045,C3(0x7c3026));tubo("met",0,L,H-0.13,0.34,0.03,C3(0x7a7f80));for(let s=1.1;s<L;s+=2.7){caja("met",s,s+0.05,H-0.235,H,0.12,0.4,cmul(alu,0.6));tubo("met",s+0.6,s+0.75,H-0.17,0.2,0.06,C3(0x5a2620));barra("met",[s+1.3,H-0.17,0.2],[s+1.3,H-0.32,0.2],0.025,alu);}
    const b=0.5,bc=0.74;if(a-bc>0.05){caja("met",0,L,H-0.14,H-0.125,b,bc,cmul(alu,0.7));for(const d of [b,bc-0.012])caja("met",0,L,H-0.14,H-0.08,d,d+0.012,cmul(alu,0.7));for(let k=0;k<3;k++)caja("goma",0,L,H-0.12,H-0.095,b+0.03+k*0.06,b+0.055+k*0.06,k===1?gris:negro);}
    for(let s=2+R()*3;s<L-2;s+=4+R()*5)cuelga(s,(b+bc)/2,0.5+R()*0.5,H-0.13);
  }else{ // cielo de placas de 60 cm
    const m=0.6,ns=Math.floor(L/m),nd=Math.max(1,Math.round(W/m)),dd=W/nd,pf=C3(0x74756f),q=(s0,s1,d0,d1,h,c,k="met")=>cara(k,[s0,h,d0],[s1,h,d0],[s1,h,d1],[s0,h,d1],c,[0,-1,0]);
    for(let i=0;i<=ns;i++)q(i*m-0.014,i*m+0.014,0,W,H-0.016,pf);for(let j=1;j<nd;j++)q(0,L,j*dd-0.014,j*dd+0.014,H-0.016,pf);
    const f0=R()*20,f1=R()*20;for(let i=0;i<ns;i++)for(let j=0;j<nd;j++){const v=Math.sin(i*0.55+f0)+0.7*Math.sin(i*0.21+j*0.8+f1)+R()*1.1;if(v<C.faltan)continue;
      const s=i*m,d=j*dd;if(hay(s+m/2,H-0.1,d+dd/2))continue;q(s+0.014,s+m-0.014,d+0.014,d+dd-0.014,H-0.01,C3(0x0b0c0c),"dark");const r=R();
      if(r<0.22){const g=0.5+R()*0.8,S=s+Math.cos(g)*m,h=H-0.02-Math.sin(g)*m;for(const z of [1,-1])cara("pint",[s+0.02,H-0.02,d+0.02],[S,h,d+0.02],[S,h,d+dd-0.02],[s+0.02,H-0.02,d+dd-0.02],cmul(blanco,z>0?0.8:0.6),[0,z,0]);} // placa que cuelga
      else if(r<0.42)cuelga(s+m/2,d+dd/2,0.35+R()*0.6,H-0.02);
      if(R()<0.4){const x=s+(R()-0.5)*0.8,z=clamp(d+dd/2+(R()-0.5)*0.6,0.4,W-0.4),c=P(x,0,z);if(x>0.4&&x<L-0.4&&!hay(x,0.2,z))lrb("pint",c[0],c[1]+0.012,c[2],0.56,0.016,0.3+R()*0.25,R()*3,cmul(blanco,0.75));}} // y la que cayó
    tubo("met",0,L,H-0.09,0.17,0.035,C3(0x7c3026));for(let s=1.4;s<L;s+=3)caja("met",s,s+0.04,H-0.14,H,0.12,0.22,cmul(alu,0.6));
  }
  function cuelga(s,d,l,h){const n=5,e=(R()-0.5)*0.5,g=(R()-0.5)*0.3;let a=[s,h,d];for(let i=1;i<=n;i++){const t=i/n,b=[s+e*t*t+0.03*Math.sin(t*9),h-l*Math.sin(t*1.5),d+g*t*t];if(b[2]<0.05||b[2]>W-0.05)return;barra("goma",a,b,0.016,negro);a=b;}}
}
/* caja de escala: cañería de agua que sube, franja de color a la altura de la mano y una luz de emergencia por descanso. x,z: rincón; dx,dz: hacia adentro de la caja */
function escalaViste(x,z,dx,dz,pisos,tope,cadaLuz=1){if(SIN_DIBUJO)return;const rojo=C3(0x7c3026),X=x+dx*0.13,Z=z+dz*0.13,y0=pisos[0];aseg("met",[X,y0,Z],[X,tope,Z],0.1,rojo);aseg("met",[X+dx*0.14,y0,Z],[X+dx*0.14,tope,Z],0.05,C3(0x7a7f80));
  pisos.forEach((y,i)=>{for(const h of [1.1,2.4])alb("met",Math.min(x,x+dx*0.34),y+h,Math.min(Z,Z+dz*0.07),Math.max(x,x+dx*0.34),y+h+0.05,Math.max(Z,Z+dz*0.07),C3(0x54585a));
    if(i%cadaLuz)return;const a=x+dx*0.75,yy=y+2.35;alb("lac",a-0.17,yy,Math.min(z,z+dz*0.07),a+0.17,yy+0.13,Math.max(z,z+dz*0.07),C3(0xc9c6bb));alb("lamp",a-0.13,yy+0.03,Math.min(z+dz*0.07,z+dz*0.075),a+0.13,yy+0.1,Math.max(z+dz*0.07,z+dz*0.075),C3(0xffdca8));alit(0xffd09a,a,yy-0.05,z+dz*0.5,CONFIG.mundo.pasillo.luz);PASA.luces++;});}
// luz de emergencia en la cara de un pilar: x,z es el centro de la cara y (nx,nz) hacia dónde mira
function pilarLuz(x,z,nx,nz,y){if(SIN_DIBUJO)return;const B=(k,a0,a1,h0,h1,d0,d1,c)=>{const X=[x+nx*d0-nz*a0,x+nx*d1-nz*a1],Z=[z+nz*d0+nx*a0,z+nz*d1+nx*a1];alb(k,Math.min(...X),y+h0,Math.min(...Z),Math.max(...X),y+h1,Math.max(...Z),c);};
  B("lac",-0.19,0.19,0,0.13,0,0.08,C3(0xc9c6bb));for(const k of [-0.1,0.1]){B("plas",k-0.06,k+0.06,0.13,0.25,0.01,0.09,C3(0x232526));B("lamp",k-0.046,k+0.046,0.144,0.236,0.09,0.094,C3(0xffdca8));}B("met",-0.012,0.012,0.13,1.9,0,0.024,C3(0x7a7f80));
  alit(0xffd09a,x+nx*0.5,y-0.05,z+nz*0.5,CONFIG.mundo.pasillo.hall);PASA.luces++;}
