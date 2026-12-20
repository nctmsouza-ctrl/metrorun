/* Metrorunners · js/mundo/maipu-estacionamiento.js — el estacionamiento detrás de la oficina del agua y los galpones del norte (Maipú real, lado oriente).
   Fuente (dic. 2026): satélite. En la foto está lleno de autos; aquí no hay ninguno: quedan las demarcaciones, los topes y lo que botaron.
   Las casas del oriente y los galpones no están en las fichas ni se sabe qué son por dentro: van cerrados y dañados. Script clásico. */
"use strict";
// zonas [x0,x1,z0,z1] donde los pasillos venían puestos como calles angostas y dejaban zanjas: se rellenan con una sola losa
const ES_LOSA=[[198,235,-113,-20],[177,190,-207,-173]];
const esEn=(x,z)=>ES_LOSA.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]);
function estacionamientoSin(M){
  const corta=r=>ES_LOSA.reduce((L,q)=>L.flatMap(([a,b,c,d])=>{if(b<=q[0]||a>=q[1]||d<=q[2]||c>=q[3])return [[a,b,c,d]];
    const o=[],z0=Math.max(c,q[2]),z1=Math.min(d,q[3]);if(c<z0)o.push([a,b,c,z0]);if(d>z1)o.push([a,b,z1,d]);if(a<q[0])o.push([a,q[0],z0,z1]);if(b>q[1])o.push([q[1],b,z0,z1]);return o;}),[r]);
  const parte=([w,P])=>{const o=[];for(let i=0;i+3<P.length;i+=2)if(!esEn((P[i]+P[i+2])/2,(P[i+1]+P[i+3])/2)&&!esEn(P[i],P[i+1])&&!esEn(P[i+2],P[i+3]))o.push([w,P.slice(i,i+4)]);return o;};
  return Object.assign({},M,{veredas:[...M.veredas.flatMap(corta),...ES_LOSA],plazas:M.plazas.flatMap(corta),senderos:M.senderos.flatMap(s=>s[1].some((v,i)=>i%2===0&&esEn(v,s[1][i+1]))?parte(s):[s]),arboles:M.arboles.filter(a=>!esEn(a[0],a[1]))});}
// caseta del cuidador: escritorio contra el fondo, silla volcada, tablero de llaves y conos apilados
B_RUBROS.cuidador={rotulo:"CASETA",muro:0xb9b294,piso:["conc",0x7e7a72],arma(w,d,y,R){rbEscritorio(0.15,d-1.02,0,y,R,0x8a7450);rbSilla(1.9,0.9,0.7,y,0x35506a,true);
  orB("wood",1.9,d-0.14,2.9,d-0.101,y+1.2,y+1.8,C3(0x7a5c3a));for(let i=0;i<14;i++)if(R()>0.4){const u=2+i%7*0.13,h=y+(i<7?1.65:1.38);orB("met",u,d-0.16,u+0.02,d-0.14,h-0.07,h,BC.metal);}
  for(let i=0;i<4;i++)acylL("plas",w-0.35,y+i*0.09,d-0.35,0.15-i*0.008,0.09,10,C3(i%2?0xc9c4b8:0xc2562a),true);orCol(w-0.5,d-0.5,w-0.2,d-0.2,y,y+0.36);}};
const ES_VENT=(n,p,y)=>Array.from({length:n},(_,i)=>[1.6+i*p,3+i*p,y,y+1.2]);
const ESE=[
  // caseta larga del medio del estacionamiento
  {id:212,x:207.3,z:-83.4,ang:0.03,W:2.8,L:6.4,v:2.4,ye:3.6,techo:"plano",col:0xc4b99c,zocalo:0x77705f,frentes:[{s:"e",t0:0.5,t1:4.4,d:2.3,tipo:"abierta",baja:0.12,rubro:"cuidador",cortina:0x6f7a74,caja:[3.3,0.9,"workshop"]},{s:"e",t0:4.7,t1:6.1,tipo:"tapiada"}]},
  // casas de teja del oriente
  {id:213,x:231.6,z:-98.4,ang:0.02,W:13,L:25,ye:3.3,yc:6.2,techo:"b",vuelo:0.6,col:0xcbbf9f,zocalo:0x7c4636,colT:0x9a5640,vanos:{w:ES_VENT(6,4,1.3),s:ES_VENT(3,4,1.3)},frentes:[]},
  {id:214,x:230.6,z:-69.2,ang:0.02,W:14.4,L:32,ye:3.3,yc:6.2,techo:"b",limas:true,vuelo:0.8,col:0xc8c8be,zocalo:0x8c8a82,colT:0x4c5054,vanos:{w:ES_VENT(3,4.2,1.3).concat(ES_VENT(3,4.2,1.3).map(v=>[v[0]+17,v[1]+17,v[2],v[3]]))},frentes:[{s:"w",t0:14.2,t1:16.6,tipo:"tapiada"}]},
  // anexo de la biblioteca: tres naves de estuco blanco a la calle, con fierros azules y el acceso en la del medio (Street View, 2025)
  ...[0,1,2].map(i=>({id:215+i,x:190.6-Math.sin(0.085)*8*i,z:-216+Math.cos(0.085)*8*i,ang:0.085,W:15.8,L:8,v:2.6,ye:3.9,yc:5.5,techo:"a",vuelo:0.02,col:0xdad6ca,zocalo:0xb4b0a4,colT:i===1?0x8f8a7c:0xa8a08e,palo:0x26365c,
    vanos:{w:i===0?[[1.6,3.6,1.1,2.7],[4.4,6.4,1.1,2.7]]:i===2?[[2.2,3.8,1.2,2.6],[4.2,5.8,1.2,2.6]]:[]},
    frentes:i===1?[{s:"w",t0:1.6,t1:5.4,i0:0.45,i1:7.55,d:9,tipo:"abierta",baja:0,rubro:"libreria",caja:[5.2,7.6,"civic"],luz:true}]:i===2?[{s:"s",t0:2,t1:5.6,tipo:"cerrada",cortina:0x6a6f6c},{s:"s",t0:9.4,t1:13,tipo:"tapiada"}]:[],
    fuera(){for(const b of i===2?[0.1,7.9]:[0.1]){acylL("lac",-0.07,0.15,b,0.06,3.6,8,ALAZ,false);orB("lac",-0.2,b-0.14,0,b+0.14,3.7,3.95,ALAZ);}
      if(i===1){orEn(-0.1,1.75,-2.5,0,()=>hojaRecta(1.7,2.4,ALAZ));orEn(-0.1,5.25,-Math.PI/2-0.15+Math.PI,0,()=>hojaRecta(1.7,2.4,ALAZ));orB("lac",-0.95,1.4,-0.88,5.6,3.15,3.85,C3(0x2c3038));for(const b of [1.6,3.5,5.4])aseg("met",[0,3.5,b],[-0.9,3.5,b],0.04,ALAZ);}}})),
  ...[0,1,2].map(i=>({id:218+i,x:210-Math.sin(0.085)*7*i,z:-212.4+Math.cos(0.085)*7*i,ang:0.085,W:6.6,L:7,ye:3.6,yc:5,techo:"a",vuelo:0.02,col:0xaea48e,colT:i===1?0xa39a86:0x857f72,vanos:{w:[[2,5,2.2,3.1]]},frentes:i===2?[{s:"s",t0:1.6,t1:5,tipo:"cerrada",cortina:0x7a5a44}]:[]})),
  {id:221,x:198,z:-186.6,ang:0.05,W:2.8,L:7.2,ye:2.9,techo:"plano",col:0x9a7a5e,mat:"zinc",frentes:[{s:"n",t0:0.4,t1:2.4,tipo:"tapiada"}]},
  {id:222,x:216.4,z:-188.2,ang:0.06,W:11.6,L:6.4,ye:3,yc:4.3,techo:"a",vuelo:0.35,col:0xc2b698,zocalo:0x6c4a3c,colT:0x8c5a48,vanos:{n:[[1.5,3,1.2,2.2],[8.4,9.9,1.2,2.2]]},frentes:[{s:"n",t0:4.6,t1:6.8,tipo:"tapiada"}]}
];
function estacionamientoConstruir(){for(const E of ESE)bEdificio(E);
  orFr(0,0,0);AS=ASTAT;ACH="@or9.4";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;esObjetos();ACELL=-1;AS=null;ACH="";pyFr();esSuelo();}
// árboles: [x, z, alto, tipo]
const ES_ARB=[[209.9,-96,9,1],[209.7,-88,8,0],[209.8,-72.4,9,1],[209.6,-62.6,9,0],[209.4,-51,8,1],[209.2,-44,7,2],[202.4,-107.4,11,1],[203.2,-98.4,9,0],[202,-90.6,9,1],[227.8,-101,10,1],[228.2,-89.6,10,0],[227.8,-80.8,10,1],[228.2,-71,9,0],[228,-60.4,10,1],[228.4,-50,8,2],[210.8,-27.6,9,1],[221.4,-24.4,7,2],[229.6,-26,11,1],
  [219,-209.6,10,0],[224.6,-204,8,1],[228.6,-196,9,1],[232,-189,9,0],[232.6,-206.4,8,2],[194.2,-184.4,9,0],[204.6,-186.2,8,1]];
function esSuelo(){const Y=0.15,R=aRand(2302),T=(k,P,h,c)=>pzPiso(k,P,Y+h,c),A=0x47494c;
  T("G",[[226,-112.6],[234.9,-112.6],[234.9,-20.2],[226,-20.2]],0.006,0x6f6a4c);T("G",[[206.4,-31.2],[226,-31.2],[226,-20.2],[206.4,-20.2]],0.006,0x6b6f4a);T("G",[[206.4,-30.4],[234.9,-30.4],[234.9,-27.6],[206.4,-27.6]],0.01,0xa8946c); // tierra, pasto y sendero
  for(let i=0;i<60;i++){const x=189.6+R()*44,z=-218+R()*37;if((x<208&&z<-190&&x<205.6)||(x>208&&x<217.6&&z<-189.6)||(x>215.6&&x<229&&z>-189.6)||(x>197&&x<202&&z>-188))continue;pzMata(x,Y+0.02,z,0.5+R(),0.3+R()*0.6,R()<0.6?0xb8a878:0x94a072);}
  T("G",[[198.2,-112.6],[209,-112.6],[200.9,-88.4],[200.9,-77],[200.4,-77],[200.4,-88.4]],0.005,0x5f5a44);
  T("PZ_ASF",[[197.5,-71.5],[225.8,-71.5],[226.4,-49],[225.4,-31.2],[196,-31.2]],0.012,A);T("PZ_ASF",[[200.6,-71.5],[200.6,-88],[207.6,-112.8],[221,-112.8],[225,-100],[225.8,-71.5]],0.012,A);T("PZ_ASF",[[199.8,-31.2],[206.2,-31.2],[206.2,-20],[199.8,-20]],0.012,A);
  for(let i=0;i<34;i++){const x=200+R()*25,z=-108+R()*75;if(Math.abs(x-209.5)<2)continue;pzCaja("PZ_ASF",x,Y+0.005,z,0.8+R()*2.4,0.013,0.8+R()*3,R()*0.2,dimc(R()<0.6?0x303235:0x5a5b5c,0.85+R()*0.3),{sinBase:true});}
  for(let i=0;i<40;i++){const x=200+R()*25,z=-108+R()*75;pzMancha(R()<0.5?0:R()<0.6?1:3,x,Y+0.022,z,1+R()*2.6,1+R()*2.6,R()*6,R()<0.7?0x1d1c1b:0x3a3026);}
  // patio de los galpones: tierra apisonada, maleza y árboles
  T("G",[[188.6,-218.8],[234.9,-218.8],[234.9,-179.4],[188.6,-179.4]],0.006,0x857558);T("PZ_ASF",[[216.9,-203],[220.2,-203],[220.2,-189],[216.9,-189]],0.012,0x77756e);
  let s=2310;pzPalma(221.8,-198.6,5,Y+0.005,2399);for(const [x,z,h,t] of ES_ARB)pzArbol(x,z,h,t,Y,s++);
  pzFarol(226.9,-75.6,Y,{});pzFarol(226.9,-42,Y,{});
  for(let i=0;i<90;i++){const t=R(),x=t<0.5?226.4+R()*3.6:t<0.8?207+R()*26:209.3+R()*0.6,z=t<0.5?-111+R()*80:t<0.8?-27+R()*6:-96+R()*56;if((x>229.8&&z<-34)||(x<211&&z>-85&&z<-75.8))continue;pzMata(x,Y+0.02,z,0.5+R()*0.9,0.25+R()*0.5,R()<0.5?0xb8a878:0x94a072);}}
function esObjetos(){const R=aRand(2301),Y=0.15,L=C3(0xb9b5a6),AM=C3(0xa88a34),Q=Y+0.02;
  const raya=(x,z,g,l)=>orEn(x,z,g,0,()=>{for(let i=0;i<4;i++)if(R()>0.14)orPlano("pint",l*i/4,-0.05,l*(i+1)/4,0.05,Q,true,cmul(L,0.7+R()*0.3));});
  const tope=(x,z,g)=>{if(R()<0.12)return;const k=R()<0.15?R()-0.5:0;orEn(x,z,g+k,0,()=>orBC("conc",-0.85,-0.08,0.85,0.08,Y,Y+0.13,cmul(BC.gris,0.8+R()*0.25)));};
  // la fila pegada a la oficina del agua, la del medio a ambos lados del bandejón y la del oriente
  for(let i=0;i<=14;i++){const z=-69.4+i*2.6,x=197.9-(z+69.4)*0.048;raya(x,z,0,4.4);if(i<14)tope(x+0.5,z+1.3,Math.PI/2);}
  for(let i=0;i<=19;i++){const z=-94+i*2.8;if(z>-87.5&&z<-75.6)continue;raya(208.3,z,Math.PI-0.45,4.6);raya(210.7,z,0.45,4.6);if(z<-42){tope(207.8,z+1.6,Math.PI/2-0.45);tope(211.2,z+1.6,Math.PI/2+0.45);}}
  for(let i=0;i<=23;i++){const z=-98+i*2.7;raya(220.6,z,-0.25,4.8);if(i<23)tope(225.1,z+0.2,Math.PI/2-0.25);}
  // bandejón con soleras y cuneta amarilla del sur
  for(const [z0,z1] of [[-97,-84.2],[-76.2,-40.4]]){const n=Math.round((z1-z0)/1);for(const x of [208.7,210.3])for(let i=0;i<n;i++){if(R()<0.07)continue;const a=z0+(z1-z0)*i/n;orBC("conc",x,a+0.01,x+0.14,a+(z1-z0)/n-0.01,0,Y+0.14+R()*0.015,cmul(BC.gris,0.75+R()*0.3));}orB("tierra",208.84,z0,210.3,z1,0,Y+0.1,C3(0x5a4c3a));}
  for(let i=0;i<20;i++){const a=206.4+i*0.98;if(R()<0.1)continue;orBC("conc",a,-31.3,a+0.95,-31.14,0,Y+0.14,i%3?AM:cmul(AM,0.7));}
  // flechas de circulación
  for(const [x,z,g] of [[203.4,-60,Math.PI],[203.4,-44,Math.PI],[217.4,-52,0],[217.4,-86,0]])orEn(x,z,g,0,()=>{orPlano("pint",-0.08,-1.2,0.08,0.6,Q,true,cmul(L,0.8));lq("pint",[-0.35,Q,-1.1],[0.35,Q,-1.1],[0.02,Q,-2],[-0.02,Q,-2],cmul(L,0.8));});
  // barrera de la entrada, partida, y el pedestal de los tickets
  orBC("met",199.6,-24.9,200,-24.5,Y,Y+1.05,AM);orBC("met",199.5,-23.6,199.9,-23.2,Y,Y+1.2,BC.metal);orB("dark",199.9,-23.52,199.91,-23.28,Y+0.75,Y+1,BC.negro);
  for(let i=0;i<4;i++)aseg("met",[200+i*0.4,1.05+i*0.22,-24.7],[200.4+i*0.4,1.27+i*0.22,-24.7],0.08,i%2?C3(0xa83a2c):BC.blanco);for(let i=0;i<5;i++)aseg("met",[202.2+i*0.5,Q+0.04,-25.6+i*0.16],[202.7+i*0.5,Q+0.04,-25.44+i*0.16],0.08,i%2?C3(0xa83a2c):BC.blanco);
  // carpas blancas junto al acceso norte: una en pie con la lona rajada y la otra en el suelo
  const pal=(x0,z0,x1,z1,cae)=>{for(const x of [x0,x1])for(const z of [z0,(z0+z1)/2,z1]){if(cae&&x===x1)continue;acylL("met",x,Y,z,0.04,2.4,8,BC.blanco,false);orCol(x-0.05,z-0.05,x+0.05,z+0.05,Y,2.5);}
    if(!SIN_DIBUJO)SH("lino",14,12,(u,v)=>{const y=cae?lerp(2.5,Y+0.1,Math.min(1,u*1.2))+0.12*Math.abs(Math.sin(u*8+v*6)):2.55+0.7*(1-Math.abs(u*2-1))-0.1*Math.sin(v*Math.PI*2)**2;return [lerp(x0,x1,u),y-(!cae&&u>0.92&&v>0.4&&v<0.7?0.9:0),lerp(z0,z1,v)];},C3(0xc9c6bb));
    if(!cae){for(const x of [x0,x1])aseg("met",[x,2.5,z0],[x,2.5,z1],0.04,BC.blanco);for(const z of [z0,(z0+z1)/2,z1]){aseg("met",[x0,2.5,z],[(x0+x1)/2,3.2,z],0.04,BC.blanco);aseg("met",[(x0+x1)/2,3.2,z],[x1,2.5,z],0.04,BC.blanco);}}};
  pal(206.4,-107.4,210.6,-100.4,false);pal(205.4,-99.2,208.4,-97.4,true);
  orEn(207.2,-105.8,0.3,0,()=>{orB("wood",0,0,1.8,0.7,0.87,0.91,C3(0x9a8058));for(const x of [0.06,1.7])for(const z of [0.05,0.62])orB("met",x,z,x+0.04,z+0.04,Y,0.87,BC.grisO);orCol(0,0,1.8,0.7,Y,0.91);});rbSilla(209,-103.4,1.1,Y,0xc9c4b4,true);
  // muro de panderetas al oriente, con paños caídos: deja ver las casas de teja
  for(let i=0;i<32;i++){const z=-110+i*2.4;orBC("pand",230,z-0.06,230.14,z+0.06,0,2.1,BC.gris);if(i===31)break;const f=R()<0.16;for(let j=0;j<4;j++){if(f&&j>0){if(j===1)orEn(229,z+0.2,R()*0.4,0,()=>orB("pand",-0.2,0,0.3,2,Y,Y+0.05,BC.gris));continue;}if(j===3&&R()<0.2)continue;orB("pand",230.05,z+0.06,230.1,z+2.34,Y+j*0.48,Y+j*0.48+0.465,cmul(BC.gris,0.82+R()*0.22));}orCol(230.03,z+0.06,230.12,z+2.34,Y,f?Y+0.47:2);}
  // conos, neumáticos, tambores y vidrio molido donde estuvieron los autos
  for(const [x,z,c] of [[203.6,-33.4,0],[205.2,-34,1],[214.6,-39.4,0],[218.2,-70.6,1],[204.8,-76.4,0]])orEn(x,z,R()*6,0,()=>{const k=C3(0xc2562a);if(c){aseg("plas",[0,Y+0.16,0],[0.62,Y+0.06,0],0.2,k);}else{orB("plas",-0.18,-0.18,0.18,0.18,Y,Y+0.04,k);acylL("plas",0,Y+0.04,0,0.12,0.22,10,k,true);acylL("lac",0,Y+0.26,0,0.085,0.12,10,BC.blanco,true);acylL("plas",0,Y+0.38,0,0.05,0.24,10,k,true);}});
  for(const [x,z,n] of [[199.2,-34.4,3],[213.8,-66.4,1],[222.6,-84.6,2],[205.4,-69.6,1],[224,-57.2,1]]){for(let j=0;j<n;j++)for(let i=0;i<12;i++){const a=i/12*6.2832,b=(i+1)/12*6.2832;aseg("goma",[x+Math.cos(a)*0.24+j*0.03,Y+0.11+j*0.2,z+Math.sin(a)*0.24],[x+Math.cos(b)*0.24+j*0.03,Y+0.11+j*0.2,z+Math.sin(b)*0.24],0.19,BC.negro);}orCol(x-0.32,z-0.32,x+0.32,z+0.32,Y,Y+0.2*n+0.02);}
  for(const [x,z] of [[214.2,-101.6],[214.9,-101.2],[201.6,-73.6]]){acylL("met",x,Y,z,0.29,0.88,14,C3(0x4c6a72),true);orCol(x-0.25,z-0.25,x+0.25,z+0.25,Y,Y+0.88);}
  for(let k=0;k<9;k++){const x=k<3?199.6:k<6?213:222.6,z=-92+k*6.4;for(let i=0;i<16;i++){const a=x+(R()-0.5)*1.6,b=z+(R()-0.5)*1.4;lq("glass",[a,Q+0.004,b+0.05],[a+0.06,Q+0.004,b+0.03],[a+0.05,Q+0.004,b-0.02],[a,Q+0.004,b],BC.vidrio);}}
  orPapeles(199,-100,224,-34,Q+0.004,70,R);orEscombro(228.6,-66,1.2,1.6,Y,0.45,14,R);}
