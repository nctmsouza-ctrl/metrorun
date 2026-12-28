/* Metrorunners · js/mundo/frentes-mall.js — lo que se ve en los frentes de tienda de los dos centros comerciales: la palabra del rubro en el letrero y la mercadería de la vitrina.
   Lo usan pjFrente (maipu-pajaritos-interior.js) y pumayFrente (maipu-pumay.js). Nunca marcas: solo el rubro. Las letras del juego no traen K, W, X ni Ñ. Solo dibujo, sin choques. Azar propio de cada pieza. Script clásico. */
"use strict";
const MALL_PAL={farmacia:["FARMACIA"],medico:["CONSULTAS","SALUD"],salud:["SALUD"],dental:["DENTAL"],joyeria:["JOYERIA","JOYAS"],joyas:["JOYAS"],relojeria:["RELOJES"],optica:["OPTICA"],lentes_sol:["LENTES"],moda:["MODA","ROPA"],ropa_mujer:["MODA","VESTIDOS"],ropa_hombre:["ROPA","CAMISAS"],
  ropa_ninos:["INFANTIL"],bebe:["BEBES"],lenceria:["LENCERIA"],ropa_interior:["PIJAMAS","LENCERIA"],calzado:["CALZADO","ZAPATOS"],calzado_ninos:["ZAPATOS"],zapatillas:["ZAPATILLAS"],deportes:["DEPORTES"],telefonia:["CELULARES","TELEFONIA"],fundas:["FUNDAS"],electronica:["COMPUTACION","AUDIO"],
  belleza:["BELLEZA"],maquillaje:["MAQUILLAJE"],manicure:["MANICURE"],peluqueria:["PELUQUERIA"],libreria:["LIBRERIA","LIBROS"],cafeteria:["CAFETERIA","CAFE"],cafe:["CAFETERIA","CAFE"],donas:["DONAS"],comida_rapida:["COMPLETOS"],hamburguesas:["HAMBURGUESAS"],jugueteria:["JUGUETES"],
  cambio:["CAMBIO"],caja_comp:["SUCURSAL"],conveniencia:["ALMACEN"],super:["SUPERMERCADO"],calcetines:["CALCETINES"],hogar:["HOGAR"],bazar:["BAZAR","REGALOS"],pollo:["POLLO"],plancha:["CHURRASCOS"],completos:["COMPLETOS"],pizza:["PIZZA"],waffles:["POSTRES"],helados:["HELADOS"]};
// tinta que se lee sobre ese fondo ya sucio
const mallTinta=c=>c[0]*0.3+c[1]*0.59+c[2]*0.11>0.52?C3(0x2a2c30):C3(0xf2f0ea);
// la palabra centrada entre a0 y a1, a la altura yc; c + d: el plano de la caja del letrero
function mallLetra(s,c,d,a0,a1,yc,ru,col){
  const L=MALL_PAL[ru];if(SIN_DIBUJO||!L)return;const n=Math.floor((a1-a0)/5.5);if(n>1){for(let i=0;i<n;i++)mallLetra(s,c,d,a0+(a1-a0)*i/n,a0+(a1-a0)*(i+1)/n,yc,ru,col);return;} // en un frente largo se repite
  const H=0.34,w=Math.min((a1-a0)*0.82,H*8),a=(a0+a1-w)/2,rev=s==="n"||s==="w",o=s==="n"||s==="e"?1:-1;
  letrasPone(Math.round(Math.abs(a0*37+c*91+yc*13)),w,H,col,null,L,(x,v,k)=>{const q=rev?a+w-x:a+x,z=c+o*(d+k*0.6);return s==="e"||s==="w"?pyP3(z,yc-H/2+v,q):pyP3(q,yc-H/2+v,z);});
}
/* ---- mercadería, en el marco local: (0, y, 0) es el centro de donde va, con +b hacia el pasillo ---- */
const mvBola=(x,y,z,r,c,k=1,q=1)=>gasMalla("plas",10,7,r*6.3,r*3.1,(u,v)=>{const a=u*6.2832,b=(0.5-v)*3.1416;return [x+Math.cos(a)*Math.cos(b)*r,y+Math.sin(b)*r*k,z+Math.sin(a)*Math.cos(b)*r*q];},()=>c);
// zapato sobre su atril: horma de una pieza, suela clara y boca oscura. g: hacia dónde apunta
function mvZapato(x,y,z,g,c,h){
  const C=Math.cos(g),S=Math.sin(g),L=0.27,an=t=>0.036+0.012*Math.sin(clamp(t*1.25-0.2,0,1)*3.1416),al=t=>t<0.3?0.105-0.02*t:lerp(0.1,0.052,clamp((t-0.3)/0.45,0,1))*(t>0.86?Math.sqrt(Math.max(0.05,1-((t-0.86)/0.15)**2)):1),P=(t,a,b)=>{const d=(t-0.5)*L;return [x+C*d-S*a,y+h+b,z+S*d+C*a];};
  gasMalla("cuero",12,11,0.26,L,(u,v)=>{const a=u*6.2832,k=v<0.05||v>0.97?0.62:1,H=al(v);return P(v,Math.cos(a)*an(v)*k,Math.max(0,H*0.42+Math.sin(a)*H*0.58));},(u,v)=>{const s=Math.sin(u*6.2832);return s<-0.35?C3(0xb8b2a2):v<0.34&&s>0.8?cmul(c,0.18):cmul(c,0.82+0.2*s);});
  if(h>0.02){aseg("cromo",[x,y,z],[x,y+h,z],0.012,BC.metal);orB("lac",x-0.07,z-0.06,x+0.07,z+0.06,y+h-0.008,y+h,C3(0xc8c4ba));orB("lac",x-0.06,z-0.05,x+0.06,z+0.05,y,y+0.008,C3(0xc8c4ba));}
}
function mvFrasco(x,y,z,r,h,c,t){acylL("plas",x,y,z,r,h*0.72,10,c,true);acylL("plas",x,y+h*0.72,z,r*0.45,h*0.1,8,c,false);acylL("plas",x,y+h*0.82,z,r*0.55,h*0.18,8,t,true);lq("lino",[x-r*0.7,y+h*0.18,z+r*0.98],[x+r*0.7,y+h*0.18,z+r*0.98],[x+r*0.7,y+h*0.55,z+r*0.98],[x-r*0.7,y+h*0.55,z+r*0.98],C3(0xd0cabc));}
// caja de producto con su frente impreso
function mvCaja(x,y,z,w,h,d,c,g){const C=Math.cos(g),S=Math.sin(g),P=(a,b,v)=>[x+C*a-S*b,y+v,z+S*a+C*b],q=(k,a,b,e,f,m)=>lq(k,a,b,e,f,m),A=[[-w,d],[w,d],[w,-d],[-w,-d]].map(([a,b])=>[a/2,b/2]);
  for(let i=0;i<4;i++){const a=A[i],b=A[(i+1)%4];q("caj",P(a[0],a[1],0),P(b[0],b[1],0),P(b[0],b[1],h),P(a[0],a[1],h),cmul(c,i?0.8:1));}q("caj",P(...A[0],h),P(...A[1],h),P(...A[2],h),P(...A[3],h),cmul(c,0.9));
  const f=(a0,a1,v0,v1,m)=>q("lac",P(a0*w,d/2+0.002,v0*h),P(a1*w,d/2+0.002,v0*h),P(a1*w,d/2+0.002,v1*h),P(a0*w,d/2+0.002,v1*h),m);f(-0.42,0.42,0.3,0.86,cmul(c,0.45));f(-0.42,0.2,0.1,0.2,C3(0xd8d2c4));}
// busto de terciopelo con su collar
function mvBusto(x,y,z,c,oro){const F=[[0,0.085,0.05],[0.1,0.1,0.055],[0.19,0.105,0.05],[0.225,0.07,0.04],[0.245,0.036,0.034],[0.32,0.034,0.034]];
  gasMalla("lino",14,10,0.5,0.32,(u,v)=>{const t=v*5,i=Math.min(4,t|0),k=t-i,q=[0,1,2].map(j=>lerp(F[i][j],F[i+1][j],k)),a=u*6.2832;return [x+Math.cos(a)*q[1],y+q[0],z+Math.sin(a)*q[2]];},(u,v)=>cmul(c,0.9+0.2*v));
  let p=null;for(let i=0;i<=8;i++){const t=i/8*2-1,q=[x+t*0.062,y+0.235-0.09*(1-t*t),z+0.056-0.02*t*t];if(p)aseg("cromo",p,q,0.007,oro);p=q;}mvBola(x,y+0.135,z+0.06,0.012,oro);}
function mvLentes(x,y,z,c){mvBola(x,y+0.17,z,0.075,C3(0xb8b2a6),1.45,1.1);aseg("plas",[x,y,z],[x,y+0.09,z],0.05,C3(0xb8b2a6));
  for(const s of [-1,1]){let p=null;for(let i=0;i<=9;i++){const a=i/9*6.2832,q=[x+s*0.034+Math.cos(a)*0.027,y+0.19+Math.sin(a)*0.021,z+0.088];if(p)aseg("plas",p,q,0.006,c);p=q;}lq("glass",[x+s*0.034-0.024,y+0.172,z+0.087],[x+s*0.034+0.024,y+0.172,z+0.087],[x+s*0.034+0.024,y+0.208,z+0.087],[x+s*0.034-0.024,y+0.208,z+0.087],C3(0x2a2c2e));aseg("plas",[x+s*0.06,y+0.195,z+0.086],[x+s*0.08,y+0.195,z-0.01],0.006,c);}aseg("plas",[x-0.01,y+0.195,z+0.09],[x+0.01,y+0.195,z+0.09],0.006,c);}
function mvOso(x,y,z,c){const o=cmul(c,1.25);mvBola(x,y+0.1,z,0.085,c,1.15);mvBola(x,y+0.23,z+0.01,0.065,c);mvBola(x,y+0.215,z+0.065,0.028,o);for(const s of [-1,1]){mvBola(x+s*0.05,y+0.285,z,0.024,c);mvBola(x+s*0.085,y+0.12,z+0.045,0.032,c,1.4);mvBola(x+s*0.055,y+0.03,z+0.09,0.036,c,1,1.5);mvBola(x+s*0.022,y+0.245,z+0.07,0.007,C3(0x141210));}}
const MALL_COSA={ropa:["moda","ropa_mujer","ropa_hombre","ropa_ninos","lenceria","ropa_interior","deportes","calcetines"],zapato:["calzado","calzado_ninos","zapatillas"],frasco:["farmacia","belleza","maquillaje","manicure","peluqueria","salud","dental","medico"],busto:["joyeria","joyas","relojeria"],
  lentes:["optica","lentes_sol"],libro:["libreria"],oso:["jugueteria","bebe"]},MALL_TONO=[0x6a3230,0x2f4658,0x7a6a42,0x4c5a42,0x5e4058,0x3a3836,0x8a5a38].map(C3);
// lo que va en la vitrina s,c de la tienda ru, con centro en a y apoyado en y
function mallCosa(s,c,a,y,ru,col){
  if(SIN_DIBUJO)return;const R=aRand(Math.round(Math.abs(a*113+c*57+y*31))+5),o=s==="n"||s==="e"?1:-1,p=s==="e"||s==="w"?pyP3(c-o*0.3,0,a):pyP3(a,0,c-o*0.3),g={s:0,n:Math.PI,e:-Math.PI/2,w:Math.PI/2}[s],k=Object.keys(MALL_COSA).find(q=>MALL_COSA[q].includes(ru)),T=()=>MALL_TONO[R()*7|0];
  if(k==="ropa")return void rrManiqui(p[0],p[2],g+(R()-0.5)*0.7,y,R,false,true);
  orEn(p[0],p[2],g,y,()=>{
    if(k==="zapato"){const t=T(),h=R()*0.2;mvZapato(-0.08,y,0.02,(R()-0.5)*0.7+0.5,t,h);if(R()<0.75)mvZapato(0.13,y,-0.02,(R()-0.5)*0.7+0.5,R()<0.5?t:T(),0.02+R()*0.05);}
    else if(k==="frasco"){for(let i=0,n=3+R()*3|0;i<n;i++){const h=0.1+R()*0.13;if(R()<0.7)mvFrasco(-0.15+i*0.085,y,(R()-0.5)*0.12,0.022+R()*0.012,h,cmul(C3([0xd8d2c4,0xb8a07a,0x7a9088,0xa86a5a][R()*4|0]),0.85),C3(R()<0.5?0x2a2826:0xb8b2a6));else mvCaja(-0.15+i*0.085,y,(R()-0.5)*0.1,0.06,h,0.04,cmul(col,0.7),(R()-0.5)*0.6);}}
    else if(k==="busto"){mvBusto(0,y,0,C3(R()<0.5?0x2a2024:0x8c8474),C3(0xa88a48));if(R()<0.6)mvCaja(0.17,y,0.05,0.09,0.05,0.09,C3(0x3a2428),R());}
    else if(k==="lentes"){mvLentes(-0.05,y,0,C3(R()<0.6?0x1a1816:0x5a3020));if(R()<0.5)mvLentes(0.15,y,-0.04,C3(0x3a2a20));}
    else if(k==="libro"){let x=-0.16;for(let i=0;i<4+R()*3;i++){const w=0.025+R()*0.025;libroParado(x,y,-0.09,w,0.19+R()*0.07,0.15,LIBRO_C[R()*9|0],R()*8|0);x+=w+0.002;}mvCaja(0.1,y,0.03,0.15,0.03+R()*0.05,0.2,LIBRO_C[R()*9|0],0.3);}
    else if(k==="oso"){if(R()<0.6)mvOso(-0.04,y,0,cmul(C3([0x8a6a48,0xa89478,0x6a5a52][R()*3|0]),0.85));else mvBola(-0.05,y+0.11,0,0.11,T());if(R()<0.6)mvCaja(0.17,y,-0.05,0.14,0.2,0.09,T(),0.2);}
    else{let v=y;for(let i=0,n=1+R()*3|0;i<n;i++){const h=0.08+R()*0.09;mvCaja((R()-0.5)*0.05-0.05,v,0,0.2-i*0.03,h,0.14,R()<0.4?cmul(col,0.6):T(),(R()-0.5)*0.5);v+=h;}if(R()<0.6)mvCaja(0.16,y,0.04,0.08,0.15,0.03,T(),-0.2);}
  });
}
