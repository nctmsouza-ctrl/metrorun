/* Metrorunners · js/mundo/maipu-barrios.js — abre las casas de los barrios del Maipú real: cada huella genérica de LB_ZONAS pasa a ser una casa o un taller con puerta, interior y, a veces, una caja.
   Corre dentro de maipuLejos(), con la grilla de calles lista y todo lo hecho a mano ya puesto. También los blocks de Hermanos Carrera y la plaza de su esquina.
   Fuentes (dic. 2026): huella, giro y tamaño del mapa abierto; blocks, patio y sitio eriazo, del satélite. Estimado: colores, ventanas, rejas e interiores. Script clásico. */
"use strict";
// [x0,x1,z0,z1]; quedan fuera 5 de Abril y su bajada (z -75..75), que se trabajan aparte
const LB_ZONAS=[[-560,-160,75,392],[-560,-160,-436,-75]];
// huellas del mapa que pisaban algo hecho a mano: [x,z] en décimas -> medida recortada
const LB_AJUSTE=[[-4370,939,[-4370,960,202,243]],[-2948,1127,[-2948,1144,187,100]]];
const lbEsq=(x,z,w,d,g,m)=>{const c=Math.cos(g),s=Math.sin(g),W=w/2+m,D=d/2+m;return [[-W,-D],[W,-D],[W,D],[-W,D]].map(([a,b])=>[x+a*c-b*s,z+a*s+b*c]);};
// dos rectángulos girados se pisan si ninguna de sus cuatro direcciones los separa
function lbPisa(P,Q){for(const R of [P,Q])for(let i=0;i<2;i++){const nx=R[i+1][1]-R[i][1],nz=R[i][0]-R[i+1][0],v=T=>T.map(p=>p[0]*nx+p[1]*nz),a=v(P),b=v(Q);if(Math.max(...a)<=Math.min(...b)||Math.max(...b)<=Math.min(...a))return false;}return true;}
function lbLocal(id,[x,z,w,d,g,t,n],s,caja){const c=Math.cos(g),q=Math.sin(g),R=aRand(id*53+7),hz=s==="n"||s==="s",N=hz?w:d,D=hz?d:w,u=Math.min(N-1.3,12),m=N/2,r=[["tallerinst","industrial"],["ferreteria2","industrial"],["almacen","commercial"],["bodegam","industrial"],["bazar2","commercial"]][Math.floor(R()*5)];LJ_SIN.push([x-0.6,x+0.6,z-0.6,z+0.6]);
  const h=Math.min(D-0.65,12),rub=r[0]==="ferreteria2"?"bodegam":r[0],ye=t===5?5.4:Math.max(4.2,3*n+0.5);bEdificio({id,x:x-w/2*c+d/2*q,z:z-w/2*q-d/2*c,ang:g,W:w,L:d,Y:0.2,v:2.8,ye,yc:ye+1.3,vuelo:0.2,techo:t===5?(w>=d?"a":"b"):"plano",mat:R()<0.2?"brick":"stuc",col:LJ_MURO[Math.floor(R()*10)],colT:LJ_ZINC[Math.floor(R()*4)],zocalo:0x6a665e,
    frentes:[{s,t0:m-2.1,t1:m+2.1,i0:m-u/2,i1:m+u/2,d:h,tipo:R()<0.35&&t!==5?"vitrina":"abierta",puerta:1.7,baja:0.1,marco:0x3a3d40,cortina:[0x6f7a7c,0x7a6a50,0x5c6460,0x7c4a3c][Math.floor(R()*4)],rubro:rub,caja:caja?[u/2,Math.max(1.6,h-3.4),r[1]]:undefined},...(N>14?[{s,t0:0.8,t1:Math.min(4.6,m-2.5),tipo:"cerrada",cortina:0x6c6f6e}]:[])],
    fuera(E,R){const q=scLado(E,s);if(t!==5&&n>1)suHilera(s,q,0.6,N-0.6,Math.max(2,Math.round(N/3.4)),4,5.5,id*7);if(ye>4)suCenefa(s,q,m-2.4,m+2.4,3.1,3.8,C3([0x3a4a5a,0x7a3a30,0x4a5a3a,0xb09a4a][Math.floor(R()*4)]),C3(0xd0cabc),0.1);}});}
function barriosConstruir(){const V=[],H=new Map(),cel=(x,z)=>Math.floor(x/24)*4096+Math.floor(z/24),pon=P=>{let x=0,z=0;for(const p of P){x+=p[0]/4;z+=p[1]/4;}const o={P,x,z},k=cel(x,z);if(!H.has(k))H.set(k,[]);H.get(k).push(o);return o;};
  for(const [x,z,N] of LB_AJUSTE){const q=MAIPU_LEJOS.casas.find(c=>c[0]===x&&c[1]===z);if(q)q.splice(0,4,...N);}
  // ocupado: lo que sigue genérico, más las casas y filas de La Colonia (así tampoco nace un árbol ni un muro adentro)
  for(const P of OR_PLANTAS.concat(LC_OCUPA)){ljAnota(P);pon(P);}
  for(const [,,Q] of MAIPU_LEJOS.vol)for(let i=0,j=Q.length-2;i<Q.length;j=i,i+=2){const ax=Q[j]/10,az=Q[j+1]/10,bx=Q[i]/10,bz=Q[i+1]/10;pon(lbEsq((ax+bx)/2,(az+bz)/2,Math.hypot(bx-ax,bz-az)||0.1,0.2,Math.atan2(bz-az,bx-ax),0));}
  MAIPU_LEJOS.casas.forEach((q,i)=>{const [X,Z,w,d,g]=q,x=X/10,z=Z/10;if(ljSin(x,z))return;const P=lbEsq(x,z,w/10,d/10,g*Math.PI/1800,0),o=pon(P);if(LB_ZONAS.some(b=>ljEn(b,x,z))&&q[5]!==0&&q[5]!==3&&q[5]!==4&&Math.min(w,d)>=56)V.push([i,q,o]);});
  const veci=(x,z,o)=>{const L=[];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(const p of H.get(cel(x+a*24,z+b*24))||[])if(p!==o)L.push(p.P);return L;};
  for(const [i,q,o] of V){const x=q[0]/10,z=q[1]/10,w=q[2]/10,d=q[3]/10,g=q[4]*Math.PI/1800,c=Math.cos(g),s=Math.sin(g),N=veci(x,z,o);if(N.some(P=>lbPisa(P,lbEsq(x,z,w,d,g,-0.1))))continue;
    // el frente es la cara más cercana a una calle que tenga paso libre delante de la puerta
    const K=[["s",-s,c,d,w],["n",s,-c,d,w],["e",c,s,w,d],["w",-c,-s,w,d]].map(([l,u,v,f,a])=>({l,u,v,f,a,k:ljD(x+u*(f/2+2.5),z+v*(f/2+2.5))})).filter(e=>{const P=lbEsq(x+e.u*(e.f/2+1),z+e.v*(e.f/2+1),1.6,1.8,Math.atan2(e.v,e.u),0);return e.a>=5.4&&!N.some(Q=>lbPisa(P,Q));}).sort((a,b)=>a.k-b.k),e=K[0];if(!e)continue;
    const caja=i%6===0,id=10000+i;if(q[5]!==1){lbLocal(id,[x,z,w,d,g,q[5],q[6]],e.l,caja);ljAnota(o.P);continue;}
    // la reja y el cobertizo solo van si el antejardín no topa con un vecino
    let dc=e.k+2.5;const F=Math.min(dc-1.35,4.6);if(F>0){const A=lbEsq(x+e.u*(e.f/2+F/2+0.1),z+e.v*(e.f/2+F/2+0.1),F+0.5,e.a+0.4,Math.atan2(e.v,e.u),0);if(N.some(Q=>lbPisa(A,Q)))dc=0;else pon(A),ljAnota(A);}
    lcCasa(id,[x,z,w,d,q[4]/10,Math.min(2,q[6]),e.l,dc],caja);ljAnota(o.P);}}
/* ---- blocks de Hermanos Carrera: cuatro pisos alrededor de un patio; abajo, dos departamentos abiertos por escalera ---- */
LJ_SIN.push([-408,-394,341,368],[-400,-373,331,343],[-375,-348,327,340],[-356,-342,338,364],[-356,-345,362,390],[-388,-376,356,381]);
function lbBlock(id,x,z,w,d,gr,s,cajas){const g=gr*Math.PI/180,c=Math.cos(g),q=Math.sin(g),n=Math.max(2,Math.round(w/8.2)),u=w/n,B=C3(0xa8604a);LC_OCUPA.push(lbEsq(x,z,w,d,g,0));bEdificio({id,x:x-w/2*c+d/2*q,z:z-w/2*q-d/2*c,ang:g,W:w,L:d,Y:0.2,v:2.45,ye:11.4,techo:"plano",col:0xc6beaa,zocalo:0x8a5a48,
  frentes:Array.from({length:n},(_,i)=>(i*2+id)%5===4?{s,t0:(i+0.5)*u-0.7,t1:(i+0.5)*u+0.7,tipo:"tapiada"}:{s,t0:(i+0.5)*u-0.7,t1:(i+0.5)*u+0.7,i0:i*u+(i?0.12:0.35),i1:(i+1)*u-(i===n-1?0.35:0.12),d:d-0.65,tipo:"abierta",baja:0,cortina:0x4a3a2c,rubro:"casa",luz:i===1,caja:cajas.includes(i)?[u/2+0.7,d-3.3,"civilian"]:undefined}),
  fuera(E,R){for(const l of ["n","s"]){const f=scLado(E,l);for(let p=0;p<4;p++)for(let i=0;i<n;i++)for(const k of [0.2,0.8]){if(!p&&l!==s&&k>0.5)continue;const t=(i+k)*u;if(R()<0.07){orB("wood",...lcQ(E,l,t-0.7,t+0.7,0.01,0.05),1.1+p*2.8,2.3+p*2.8,C3(0x8a6a48));continue;}suFalsaB(l,f,[t-0.65,t+0.65,1.15+p*2.8,2.25+p*2.8],2,id*11+p*40+i*4+(k>0.5?1:0)+(l===s?500:0));}
      for(let p=1;p<4;p++)orB("stuc",...lcQ(E,l,0.05,w-0.05,0.004,0.06),p*2.8+0.1,p*2.8+0.35,cmul(B,0.8));}
    for(let i=0;i<n;i++){const t=(i+0.5)*u;orB("brick",...lcQ(E,s,t-1.15,t-0.75,0.004,0.5),0.2,11.2,B);orB("brick",...lcQ(E,s,t+0.75,t+1.15,0.004,0.5),0.2,11.2,B);orB("conc",...lcQ(E,s,t-0.745,t+0.745,0.004,1.1),2.75,2.95,BC.gris);for(let p=1;p<4;p++)suFalsaB(s,scLado(E,s),[t-0.5,t+0.5,p*2.8+0.6,p*2.8+2.2],2,id*13+p*9+i);}}});}
function blocksConstruir(){lbBlock(590,-403.4,354.6,24.7,10.1,89.9,"n",[1]);lbBlock(591,-386.8,337.4,24.9,9.9,1,"s",[0]);lbBlock(592,-361.6,333.4,24.6,9.8,0.6,"s",[2]);lbBlock(593,-350.8,376.2,25.4,9.5,92,"s",[1]);lbBlock(594,-347.9,351.2,23.3,10,-89,"n",[]);lbBlock(595,-382.2,368.6,21.9,8.8,0.3,"n",[1]);estEn("@blk",0,0,0,lbPatio);}
// patio de los blocks: estacionamiento, tendederos, jardineras y contenedores
function lbPatio(){const R=aRand(5950),Y=0.15,N=C3(0x3a3c40);for(let i=0;i<8;i++)orB("pint",-392+i*3,346,-391.9+i*3,351,Y+0.004,Y+0.012,C3(0xb8b4a4));
  for(const [x,z] of [[-390,360.5],[-372,355]]){for(const u of [0,4.6]){aseg("met",[x+u,Y,z],[x+u,2.2,z],0.06,N);orCol(x+u-0.05,z-0.05,x+u+0.05,z+0.05,Y,2.2);aseg("met",[x+u,2.15,z-0.7],[x+u,2.15,z+0.7],0.05,N);}for(const v of [-0.6,0,0.6])aseg("met",[x,2.15,z+v],[x+4.6,2.1,z+v],0.012,BC.gris);for(let i=0;i<3;i++)if(R()<0.7){const a=x+0.5+i*1.3;lq("fab",[a,1.3,z],[a+0.8,1.35,z],[a+0.8,2.11,z],[a,2.12,z],C3([0x7a5a5a,0x5a6a7a,0xa8a08c][i]));lq("fab",[a+0.8,1.35,z],[a,1.3,z],[a,2.12,z],[a+0.8,2.11,z],C3(0x7a746a));}}
  for(const [x,z,g] of [[-366,344,0.1],[-363.8,344.2,-0.15]])orEn(x,z,g,0,()=>{orBC("plas",0,0,1.7,1,Y+0.1,1.3,C3(0x3f5a44));orEn(0,0,0,0,()=>orB("plas",-0.04,-0.04,1.74,1.04,1.3,1.38,C3(0x33483a)));});
  for(const [x,z] of [[-378,346],[-366,358]]){orBC("brick",x,z,x+4,z+1.4,0.1,0.6,C3(0x8a5a48));for(let i=0;i<4;i++)pzMata(x+0.6+i*0.9,0.55,z+0.7,0.7,0.5,0x66703c);}
  const lv=PZ_LEVE;PZ_LEVE=true;let s=5960;for(const [x,z,h,t] of [[-393,352.6,7,0],[-372,362,8,1],[-360,349,7,0],[-394,364,6,2]])pzArbol(x,z,h,t,Y+0.004,s++);PZ_LEVE=lv;orPapeles(-394,345,-360,362,Y+0.02,40,R);}
