/* Metrorunners · js/mundo/maipu-sur-galeria.js — el centro comercial de pasajes que cruza la cuadra (pasaje Padre Hurtado): de Pajaritos a Alberto Llona,
   con dos naves que salen a 5 de Abril. Todos sus locales, módulos e islas se recorren.
   Planta (satélite z20 y mapa, dic. 2026): pasaje norte techado, siete bloques de módulos espalda con espalda, pasaje sur con malla, hilera larga al sur,
   patio de lonas en cada punta, y las naves oriente y poniente que bajan desde 5 de Abril (id 48 + 1106, y 1111).
   Por dentro sigue las tres fotos del sitio del propio centro y su directorio (89 comercios: ropa, belleza, celulares, ópticas, juguetes, comida).
   Supuesto: qué rubro va en cada local y la medida de cada uno. Todo va en un marco girado 0,03 rad: a al oriente, b al sur. Sin marcas. Script clásico. */
"use strict";
const SG_A=0.03,SG_O=[30,68.6],sgP=(a,b)=>[+(SG_O[0]+a*Math.cos(SG_A)-b*Math.sin(SG_A)).toFixed(3),+(SG_O[1]+a*Math.sin(SG_A)+b*Math.cos(SG_A)).toFixed(3)];
/* ---- módulo chico (3 m de fondo): mesón a un lado, paso al otro ---- */
const SG_TIPOS=["ropa","celular","belleza","regalo","ropa","comida","celular","ropa","regalo"],SG_TABLA={ropa:"civilian",celular:"lab",belleza:"civilian",regalo:"civilian",comida:"commercial"};
B_RUBROS.modulo={rotulo:"MÓDULO",muro:0xd2d0c8,piso:["cerb",0xb4b1a6],arma(w,d,y,R,F){const C=BC,m=F.m,ml=w-1.35;
  if(m==="ropa"){for(const s of [0,1]){if(s&&w<2.8)continue;const x=s?w-0.32:0.32,z1=s?d-1.5:d-0.5;aseg("met",[x,y+1.75,0.35],[x,y+1.75,z1],0.03,C.metal);for(const z of [0.4,z1-0.05])aseg("met",[x,y,z],[x,y+1.75,z],0.03,C.metal);
      for(let z=0.5;z<z1-0.1;z+=0.16){if(R()<0.45)continue;const k=C.cosas[Math.floor(R()*7)%7],h=0.6+R()*0.35;orB("fab",x-0.2,z,x+0.2,z+0.035,y+1.68-h,y+1.68,k);}orCol(x-0.2,0.35,x+0.2,z1,y,y+1.7);}
    rbRepisa(0.1,d-0.42,0,w-0.25,y,R,0.35,0xd4d2ca);return;}
  if(m==="belleza"){for(let z=0.7;z+0.9<d;z+=1.15){orCara("glass","e",0.085,z,z+0.75,y+0.95,y+1.9,C.vidrio);orBC("lac",0.06,z-0.05,0.38,z+0.8,y+0.78,y+0.83,C.blanco);rbSilla(0.85,z+0.4,1.4+R()*0.6,y,0x24262a,R()<0.25);}rbRepisa(0.1,d-0.42,0,w-0.25,y,R,0.5,0xd8c8cc);return;}
  rbMeson(0.1,d-1.35,0,ml,y,m==="comida"?0xa83a2e:0x3a3e44,R,m!=="comida");if(R()<0.6)rbCaja(0.25,d-1.28,0,y);
  if(m==="comida"){rbRefri(0.1,1.2,-Math.PI/2,y,0xa83a2e,R);rbRepisa(0.1,d-0.42,0,w-0.25,y,R,0.3,0xb8bab6);return;}
  if(m==="celular"){orB("lac",0.08,d-0.14,w-0.08,d-0.11,y+0.7,y+2.3,C3(0xc9ccc8));for(let h=0.8;h<2.1;h+=0.27)for(let x=0.15;x<w-0.25;x+=0.17)if(R()<0.35)orB("caj",x,d-0.18,x+0.1,d-0.14,y+h,y+h+0.19,C.cosas[Math.floor(R()*7)%7]);
    for(let h=0.6;h<2;h+=0.28)for(let z=0.4;z<d-1.6;z+=0.2)if(R()<0.35)orB("caj",0.06,z,0.1,z+0.12,y+h,y+h+0.2,C.cosas[Math.floor(R()*7)%7]);return;}
  rbRepisa(0.1,d-0.42,0,w-0.25,y,R,0.6,0xc4b48c);if(w>2.9)rbRepisa(0.08,d-1.5,-Math.PI/2,Math.max(0.9,d-2),y,R,0.5,0xc4b48c);}};
/* ---- hileras: q = {n:[fondo], s:[fondo]}: locales seguidos a cada lado ---- */
const SG_HONDO=["ropa","soda","libreria","peluqueria","almacen","ropa","ferreteria","panaderia","tramites"],SG_TH={ropa:"civilian",soda:"commercial",libreria:"civic",peluqueria:"civilian",almacen:"commercial",ferreteria:"workshop",panaderia:"commercial",tramites:"civic"};
const SG_LETRA=[[0x24262a,0xd6d4cc],[0xd6d3c8,0x2a6a4a],[0xb84a7a,0xe6e2d6],[0x2f5a9a,0xd6d4cc],[0x2c6a44,0xe0dcc8],[0xd6d3c8,0xa83a2e],[0x3a3f44,0xd0a232]];
function sgHilera(id,a,b,W,L,lados,o){const p=sgP(a,b),R=aRand(id*19+7),F=[];o=o||{};let k=id;
  for(const s of Object.keys(lados)){const d=lados[s],n=Math.max(1,Math.round((W-0.6)/(d>4?4:3.25))),q=(W-0.6)/n;
    for(let i=0;i<n;i++,k++){const t0=+(0.35+q*i).toFixed(2),t1=+(0.25+q*(i+1)).toFixed(2),w=t1-t0,vit=R()<0.35,f={s,t0,t1,d,tipo:vit?"vitrina":"abierta",baja:R()*0.18,letrero:SG_LETRA[k%7],cortina:[0x8c9296,0xb4b6b2,0x3f5a52][k%3],marco:[0x24262a,0x2c5a44,0x9aa0a4][k%3]},con=k%4===0;if(vit&&s==="s")f.puerta=0.3;
      if(d>4){f.rubro=SG_HONDO[k%9];if(con)f.caja=[+(w*0.62).toFixed(2),+(d*0.5).toFixed(2),SG_TH[f.rubro]];}
      else{f.rubro="modulo";f.m=SG_TIPOS[k%9];if(con)f.caja=[+(w-0.6).toFixed(2),+(d-1.1).toFixed(2),SG_TABLA[f.m]];}
      F.push(f);}}
  return Object.assign({id,x:p[0],z:p[1],ang:SG_A,W,L,ye:3.35,yc:4.3,techo:"a",vuelo:0.3,v:2.45,col:0xcfccc2,zocalo:0x8a857a,colT:[0x9c9484,0xa69c8a,0x948c7e][id%3],frentes:F},o);}
// a = x - 30 a la altura de cada bloque
const SG_N=[[7.6,14.2],[24,14.4],[40.4,13],[56,17],[74.9,4.8],[81.5,11],[95,13.6]],SG_S=[[1.2,12.2],[13.6,16.8],[30.6,13.2],[44,12.6],[56.8,12.6],[69.6,12],[81.8,12.4],[94.4,12]];
const SG=[
  ...SG_N.map((q,i)=>sgHilera(1130+i,q[0],5.1,q[1],6.6,{n:3,s:3})),
  ...SG_S.map((q,i)=>sgHilera(1140+i,q[0],14.8,q[1],6.4,{n:5.8},i?{}:{fuera(E){ // falda de tejas rojas sobre los locales del patio
    const T=C3(0xb0503a);for(let a=0;a<12.2;a+=2.44){const P=[[a,3.1,-0.55],[a+2.44,3.1,-0.55],[a+2.44,5,0.5],[a,5,0.5]];lq("teja",...P,T);lq("wood",P[3],P[2],P[1],P[0],cmul(T,0.5));}orB("stuc",0,0.5,12.2,0.62,3.3,5,BC.blanco);}})),
  // último local del sur: farmacia en la esquina, con puerta al patio y a la calle
  sgHilera(1148,106.6,14.8,9.9,5,{},{frentes:[{s:"n",t0:0.5,t1:4.4,d:4.5,tipo:"abierta",baja:0.1,rubro:"farmacia",letrero:[0xd6d3c8,0x2a4fae],caja:[2.4,1.9,"medical"]},{s:"e",t0:0.6,t1:4.4,d:4,tipo:"vitrina",puerta:0.4,marco:0x2a4fae,rubro:"modulo",m:"regalo",letrero:[0x2a4fae,0xe6e2d6],caja:[3,1.9,"medical"]}]}),
  // lado norte del pasaje techado: muro blanco
  sgHilera(1105,6.7,-8.6,25.4,9.9,{s:6},{techo:"plano",ye:4.4,col:0xdad8d0}),
  sgHilera(1107,44.9,-5,23.5,6.3,{s:5.8},{techo:"plano",ye:4.4,col:0xdad8d0}),
  sgHilera(1108,84.3,-2.5,32.4,3.8,{s:3.2},{techo:"plano",ye:4.4,col:0xdad8d0}),
  // casa blanca entre la entrada de Pajaritos y el portal de tejas
  {id:1109,x:17.5,z:78.7,ang:0,W:10.9,L:7.6,ye:3.9,yc:4.9,techo:"a",vuelo:0.15,v:2.5,col:0xd8d6ce,colT:0xc9cac6,frentes:[{s:"n",t0:0.5,t1:5.2,d:6.8,tipo:"abierta",baja:0.1,rubro:"soda",letrero:[0x24262a,0xd6d4cc],caja:[2.4,3.6,"commercial"]},{s:"n",t0:5.6,t1:10.4,d:6.8,tipo:"vitrina",puerta:0.4,marco:0x2c5a44,rubro:"ropa",letrero:[0xb84a7a,0xe6e2d6],caja:[2.6,3.4,"civilian"]}]},
  // portal de tejas a Pajaritos: paso angosto que dobla al patio
  {id:1151,x:15.6,z:86.5,ang:0,W:13,L:4,ye:2.9,yc:3.6,techo:"a",vuelo:0.2,v:2.4,col:0x8a5a40,colT:0x8c6a50,frentes:[{s:"w",t0:0.5,t1:3.5,tipo:"abierta",baja:0},{s:"e",t0:0.5,t1:3.5,tipo:"abierta",baja:0}],
   fuera(E){const M=C3(0x5a3622),T=C3(0x93462f);for(const [p,q] of [[0,2],[2,4]]){const h=b=>3.1+2.6*(1-Math.abs(b-2)/2);for(const A of [[[-0.4,3.1,p],[-0.4,h(p),p],[-0.4,h(q),q],[-0.4,3.1,q]]]){lq("stuc",...A,C3(0xcfc7b2));lq("stuc",...A.slice().reverse(),C3(0xcfc7b2));}for(const d of [0,0.06]){const P=[[-0.9,h(p)+d,p],[-0.9,h(q)+d,q],[0.9,h(q)+d,q],[0.9,h(p)+d,p]];d?lq("teja",...P.reverse(),T):lq("teja",...P,cmul(T,0.7));}aseg("wood",[-0.9,h(p),p],[-0.9,h(q),q],0.16,M);}
     orB("wood",-0.5,0,0.1,4,2.75,3.1,M);for(const b of [0.15,3.85])orBC("wood",-0.5,b-0.12,-0.3,b+0.12,0.15,3.1,M);orBC("brick",13,3.8,15.4,4,0.15,3,C3(0x8a6444));}},
  // nave poniente: sigue del zaguán de 5 de Abril hasta el pasaje techado
  {id:1106,x:62.6,z:48.6,ang:SG_A,W:12.4,L:22.7,v:3.4,ye:5.2,yc:6.9,techo:"b",vuelo:0.25,col:0xc9c7be,colT:0xa7a698,huecos:[[2.5,0.7,3.9,11.7],[7.5,0.7,8.9,11.7],[12.5,0.7,13.9,11.7],[17.5,0.7,18.9,11.7]],gal:[0.3,0.5,12.1,22.2],pasillo:7.8,galPiso:0xb8b09a,puestos:{1:"civilian",6:"lab",11:"civilian"},
   frentes:[{s:"n",t0:2.5,t1:5.9,tipo:"abierta",baja:0},{s:"s",t0:2.6,t1:9.8,tipo:"abierta",baja:0}],fuera(E){sgLucarnas(E);},*dentro(E,R){sgCerchas(E,1);for(let b=3.2,i=0;b<19;b+=4.5,i++){sgIsla(4.8,b,2.8,3,E.Y,R,i);yield;}}}
];
const SG_ISLAS=[[66.9,54.6,"civilian"],[66.4,63.6,"lab"]]; // cajas de las islas de la nave poniente (mundo)
/* ---- piezas ---- */
// planchas traslúcidas en los vanos parejos del techo de una nave (E.huecos en el marco de bEdificio con techo "b")
function sgLucarnas(E){const T={L:E.W,ye:E.ye,yc:E.yc},m=E.W/2,K=C3(0xd2d6cc);for(const h of E.huecos)for(const [p,q] of [[h[1],m],[m,h[3]]]){const A=[[p,orAguaY(T,p),h[0]],[p,orAguaY(T,p),h[2]],[q,orAguaY(T,q),h[2]],[q,orAguaY(T,q),h[0]]];lq("plas",...A,K);lq("plas",...A.slice().reverse(),K);}}
// cerchas blancas de fierro y lámparas de campana
function sgCerchas(E,b0){const W=E.W,T={L:W,ye:E.ye,yc:E.yc},K=C3(0xd6d6ce);for(let b=b0;b<E.L-0.5;b+=5){const y=E.ye-0.15,S=(p,q,g)=>aseg("met",p,q,g||0.05,K);S([0.3,y,b],[W-0.3,y,b],0.08);S([0.3,E.ye,b],[W/2,E.yc-0.1,b],0.08);S([W-0.3,E.ye,b],[W/2,E.yc-0.1,b],0.08);
    for(let i=0;i<8;i++){const p=W*(i+0.5)/8,q=W*(i+1)/8;S([p,y,b],[q,Math.min(E.yc-0.1,orAguaY(T,q)-0.1),b]);S([q,orAguaY(T,q)-0.1,b],[q,y,b]);}sgCampana(W/2,b+2.4,E.ye-0.9,E.ye);}}
function sgCampana(a,b,y,t){aseg("goma",[a,y+0.3,b],[a,t,b],0.014,BC.negro);acylL("met",a,y+0.18,b,0.07,0.16,8,BC.grisO,true);acylL("met",a,y,b,0.2,0.18,12,C3(0xb0a890),true);alit(0xa8aca4,a,y-0.3,b,0.3);}
// isla de fierro verde: antepecho blanco, repisas, cenefa con letrero y la entrada por el norte
function sgIsla(a,b,w,l,y,R,i){const V=C3(0x23483a),B=BC.blanco,k=C3(SG_LETRA[i%7][0]);orEn(a,b,0,0,()=>{for(const p of [0,w-0.08])for(const q of [0,l-0.08])orBC("met",p,q,p+0.08,q+0.08,y,y+2.5,V);
  orBC("lac",0.08,l-0.08,w-0.08,l,y,y+0.85,B);orBC("lac",0,0.08,0.08,l-0.08,y,y+0.85,B);orBC("lac",w-0.08,0.08,w,l-0.08,y,y+0.85,B);orBC("lac",1.35,0,w-0.08,0.08,y,y+0.85,B);
  for(const [s,c,t] of [["n",-0.02,w],["s",l+0.02,w],["w",-0.02,l],["e",w+0.02,l]])suCenefa(s,c,0,t,y+2.2,y+2.75,B,k,0.06);orPlano("lac",0,0,w,l,y+2.74,true,BC.gris);orPlano("pint",0,0,w,l,y+2.5,false,B);
  if(i%3!==1)orCara("pytab","w",0.03,0.1,l-0.1,y+1.25+(i%2)*0.3,y+2.2,C3(0x7c8488));orCara("pytab","e",w-0.03,0.1,l-0.1,y+1.5-(i%2)*0.4,y+2.2,C3(0x7c8488));
  for(const h of [0.45,0.83]){orB("lac",0.08,l-0.5,w-0.08,l-0.08,y+h,y+h+0.025,B);for(let x=0.15;x<w-0.4;x+=0.24)if(R()<0.4)rbCosa(x,y+h+0.025,l-0.35,R);}for(let x=0.2;x<w-0.4;x+=0.19)if(R()<0.5)orB("fab",x,l-0.14,x+0.15,l-0.1,y+1.35+R()*0.2,y+2.1,BC.cosas[Math.floor(R()*7)%7]);rbSilla(w*0.6,l*0.45,R()*6,y,0x24262a,R()<0.4);});}
// mitad de un maniquí con pantalón, sobre tarima
function sgManiqui(a,b,y,c,caido){orEn(a,b,caido?1.2:0,y,()=>{const T=caido?(p,h,q)=>[h,y+0.13+q,p]:(p,h,q)=>[p,y+h,q];mnRopa("pantalon",T,c,a*5+b);mnTubo("plas",[[1.0,0,0,0.14,0.1],[1.05,0,0,0.136,0.097],[1.06,0,0,0.12,0.08],[1.062,0,0,0.002,0.002]],T,BC.blanco,{n:18});if(!caido){for(const s of [-1,1])acylL("plas",0.087*s,y,0,0.03,0.09,8,BC.blanco,true);}});} // medio cuerpo con pantalón: maniquies.js
// lona tendida entre cuatro orillas: hace bolsa entre un tubo y otro, con arrugas que tiran hacia las amarras, agua marcada en el fondo y la orilla deshilachada
function sgLona(a0,b0,a1,b1,y,col,sd){const L=a1-a0,A=b1-b0,p=3*L/Math.ceil(L/2.6),tubos=Math.max(1,Math.round(L/p)),paso=L/tubos,bolsa=i=>0.32+0.3*Math.abs(Math.sin(i*2.7+sd));
  const alto=(u,v)=>{const x=u*tubos,i=Math.min(tubos-1,Math.floor(x)),f=x-i,k=Math.sin(f*Math.PI)*(0.35+0.65*Math.sin(v*Math.PI));return [y-bolsa(i)*k-0.03*Math.sin(v*A*2.6+f*5+sd)*k-0.02*Math.sin((v*A+f*2)*7+i),f,k];};
  gasMalla("fab",tubos*12,Math.max(8,Math.round(A*2.2)),L,A,(u,v)=>{const o=(Math.abs(v-0.5)*2)**12,x=u*L;return [a0+x,alto(u,v)[0]-0.09*o*(1+Math.sin(x*3.1+sd)),b0+v*A+o*Math.sign(0.5-v)*(0.12+0.12*Math.sin(x*1.9+sd)+0.05*Math.sin(x*7.3))];},
    (u,v)=>{const [,f,k]=alto(u,v);return cmul(col,(1.02-0.34*k*k+0.07*Math.sin((v*A+f*2)*7)+0.06*Math.sin(u*L*2.3+v*A*1.7+sd))*(Math.min(f,1-f)<0.05?0.72:1));});
  for(let i=0;i<=tubos;i++)aseg("met",[a0+i*paso,y+0.03,b0],[a0+i*paso,y+0.03,b1],0.05,BC.grisO);}
/* ---- los pasajes y los patios: suelo, techos, lonas, muros de las dos bocas y muebles. Marco: a desde x 30, b desde z 68,6 ---- */
const SG_PASAJE={id:1129,x:SG_O[0]-12.9,z:SG_O[1],ang:SG_A,W:130,L:15};
function sgFuera(){const A=12.9,N=C3(0x26292a),Z=C3(0x9a9c98),R=aRand(1129); // A: la a=0 del conjunto dentro de este marco
  // suelo de adoquín con la pintura amarilla del paso
  orPlano("pybal",0.6,2.2,130,14.9,0.168,true,C3(0x8f8d88));orPlano("pybal",A+7,0.9,130,2.2,0.168,true,C3(0x8f8d88));const Y=C3(0xc4a23a);for(const b of [3.1,13.1])for(let a=A+9;a<A+115;a+=7.5){orPlano("lac",a,b,a+1.5,b+0.12,0.176,true,Y);lq("lac",[a+1.5,0.176,b+0.36],[a+2,0.176,b+0.06],[a+2,0.176,b+0.06],[a+1.5,0.176,b-0.24],Y);}
  // techo del pasaje norte: dos aguas de plancha con una franja traslúcida a cada lado de la cumbre
  for(let a=A+7.6;a<A+116;a+=3){const e=Math.min(A+116.4,a+3),S=[[1.1,4.5],[2.3,4.95],[3.25,5.3],[4.2,4.95],[5.3,4.5]];for(let i=0;i<4;i++){const [b0,y0]=S[i],[b1,y1]=S[i+1],luz=i===1||i===2,P=[[a,y1,b1],[e,y1,b1],[e,y0,b0],[a,y0,b0]];if(luz&&R()<0.12)continue;const k=luz?"plas":"zinc",c=luz?C3(0xd2d6cc):Z;lq(k,...P,c);lq(k,...P.slice().reverse(),cmul(c,luz?1:0.7));}
    for(const q of [[1.1,4.45],[5.3,4.45]])aseg("met",[a,q[1],q[0]],[a,5.25,3.25],0.05,BC.metal);aseg("met",[a,4.45,1.1],[a,4.45,5.3],0.05,BC.metal);if(Math.round(a)%2)orB("met",a,5.2,a+0.08,5.28,3.2,4.45,BC.metal);}
  // malla negra del pasaje sur, rota a tramos
  for(let a=A+9;a<A+106;a+=3.7){const q=aRand(Math.round(a*7));if(q()<0.2){if(q()<0.7)lq("fab",[a,3.3,11.6],[a+3,3.4,11.5],[a+2.6,2.3+q()*0.4,11.9],[a+0.6,2.5,12],N);continue;}const h=3.1+q()*0.15,e=a+3.7;for(const P of [[[a,h,13.2],[e,h,13.2],[e,3.4,11.4],[a,3.4,11.4]],[[a,3.4,15],[e,3.4,15],[e,h,13.2],[a,h,13.2]]]){lq("fab",...P,N);lq("fab",...P.slice().reverse(),cmul(N,0.8));}aseg("met",[a,3.45,11.2],[a,3.45,15.1],0.05,BC.grisO);}
  // patios: lona clara en las dos puntas y malla oscura en la entrada de Pajaritos
  sgLona(A-1.5,1.6,A+7.4,14.6,4.6,C3(0xb9ab92),31);sgLona(A+109,5.2,A+116.6,14.8,4.4,C3(0x4a4c4c),32);sgLona(0.6,2.6,A-1.5,10.2,3.9,C3(0x8f968c),33);
  for(const [a,b] of [[A-1.4,5.6],[A+5.6,12.4],[A+109.6,13.6]])orBC("met",a-0.06,b-0.06,a+0.06,b+0.06,0.15,4.6,BC.grisO);
  // reloj en la cabeza del primer bloque y postes con flechas
  orB("wood",A+7.2,7.2,A+7.34,8.5,2.7,3.95,C3(0x6a4628));{const S=24,p=t=>[A+7.19,3.32+Math.cos(t)*0.52,7.85+Math.sin(t)*0.52];const c=[A+7.19,3.32,7.85];for(let i=0;i<S;i+=2){const u=p(i*Math.PI*2/S),m=p((i+1)*Math.PI*2/S),v=p((i+2)*Math.PI*2/S);lq("lac",c,u,m,v,BC.blanco);lq("lac",c,v,m,u,BC.blanco);}aseg("lac",[A+7.17,3.32,7.85],[A+7.17,3.62,7.95],0.035,BC.negro);aseg("lac",[A+7.17,3.32,7.85],[A+7.17,3.12,8.22],0.028,BC.negro);}
  for(const [a,b] of [[A+5.4,6.2],[A+6.2,11.9],[A+110.5,8]]){acylL("met",a,0.15,b,0.05,2.9,10,C3(0x3a7a4a),true);orCol(a-0.08,b-0.08,a+0.08,b+0.08,0.15,2.9);for(let i=0;i<8;i++){const s=i%2?1:-1,h=1.2+i*0.2,k=C3([0x4a8a4a,0xc8b23a][i%2]);orB("lac",Math.min(a,a+s*0.5),b-0.012,Math.max(a,a+s*0.5),b+0.012,h,h+0.13,k);}}
  // mesas de madera con bancas, pizarra de pie, tarimas con maniquíes
  for(const [a,b,g] of [[A+3.2,7.4,0.1],[A+2.4,10.2,-0.15],[A+112.6,10.6,0.3]])orEn(a,b,g,0,()=>{const M=BC.madera;orB("wood",0,0.5,1.7,1.2,0.82,0.88,M);for(const q of [0,1.45])orB("wood",0,q,1.7,q+0.26,0.52,0.57,M);for(const u of [0.2,1.4]){orB("wood",u,0.05,u+0.1,1.65,0.42,0.5,cmul(M,0.8));aseg("wood",[u,0.15,0.35],[u,0.82,0.7],0.08,cmul(M,0.8));aseg("wood",[u,0.15,1.35],[u,0.82,1],0.08,cmul(M,0.8));}orCol(0,0,1.7,1.7,0.15,0.88);});
  orEn(A+0.4,9.4,0.5,0.15,()=>{orB("wood",0,0,0.6,0.04,0.15,1.3,C3(0xb85a8a));orB("dark",0.05,-0.006,0.55,0,0.25,1.22,N);orCol(0,-0.05,0.6,0.1,0.15,1.3);});
  for(const [a,b,n] of [[A+3.4,13.7,7],[2.6,3,5]]){orBC("wood",a,b-0.3,a+n*0.5,b+0.3,0.15,0.36,BC.negro);for(let i=0;i<n;i++)if(i!==2)sgManiqui(a+0.28+i*0.5,b,0.36,C3([0x3a4a6a,0x24262a,0x5a6a7a,0x6a4a34,0x2f3f5a][i%5]),i===4);}}
function* sgDentro(){const A=12.9,R=aRand(77);for(let a=A+10;a<A+114;a+=9){sgCampana(a,3.25,3.7,5.2);if(a<A+104)alit(0x9a9e98,a+3,2.8,13.2,0.25);yield;}for(const [a,b,i] of [[3.4,3,2],[6.6,3,4]]){sgIsla(a,b,2.6,2.4,0.168,R,i);yield;}
  orPapeles(1,3,A+115,5,0.17,90,R);yield;orPapeles(A,11.8,A+115,14.6,0.17,90,R);yield;}
// muro alto de plancha gris de Pajaritos, con las hojas abiertas, y la reja azul de la vereda
const SG_OESTE={id:1150,x:17.2,z:70.5,ang:0,W:0.25,L:16};
function sgOeste(){const G=C3(0x9c9f94),A=C3(0x2f4fa8);orMuro("zinc","w",0,0,16,0.15,7.2,[[0.7,7.7,0.15,3.2]],G,0.2);for(let b=0.6;b<16;b+=3.05)orB("met",-0.1,b,0,b+0.14,b>0.5&&b<7.7?3.2:0.15,7.2,BC.gris);orB("met",-0.06,0,0,16,5,5.1,BC.gris);
  for(const [a,b,h] of [[-0.05,0.62,1.6],[-0.05,7.72,1.75]]){orB("zinc",-h,b,-0.02,b+0.05,0.2,3.15,cmul(G,0.9));orCol(-h,b-0.02,-0.02,b+0.07,0.15,3.15);}
  for(const [a,b] of [[0.3,2.6],[7.4,9.6],[9.7,12.3],[12.5,15.6]])suRejaB(-3.4,a,-3.4,b,0.15,2.5,A,0.6);for(const b of [0.3,2.7,7.3,9.65,12.4,15.6])orBC("met",-3.46,b-0.06,-3.34,b+0.06,0.15,2.65,A);suRejaB(-3.4,2.7,-4.9,2.2,0.15,2.4,A,0.6);}
// boca de Alberto Llona: muro claro, hoja abierta y reja verde
const SG_ESTE={id:1152,x:146.9,z:73.2,ang:0,W:0.25,L:13.7};
function sgEste(){const V=C3(0x4f9a3c),K=C3(0xb9b9b0);orMuro("stuc","e",0.2,0,13.7,0.15,3.4,[[4,7.2,0.15,2.7]],K,0.2);for(const b of [2,9,11.4])orB("met",0.2,b,0.24,b+0.04,0.15,3.4,BC.gris);orB("zinc",0.24,7.24,1.9,7.29,0.2,2.65,BC.gris);orCol(0.24,7.2,1.9,7.32,0.15,2.65);orB("lac",0.2,7.6,0.24,8.6,1.5,2.1,BC.blanco);
  for(const b of [0.4,3.8,7.6,10.6,13.4])orBC("met",2.4,b-0.06,2.52,b+0.06,0.15,2.6,V);for(const [a,b] of [[0.4,3.7],[7.7,10.5],[10.7,13.4]])suRejaB(2.46,a,2.46,b,0.15,2.5,V,0.5);aseg("met",[2.46,2.6,0.4],[2.46,2.6,13.4],0.07,V);}
const sgSuelto=(E,alto,fuera,dentro)=>{orEdificio({id:E.id,x:E.x,z:E.z,ang:E.ang,W:E.W,L:E.L,alto,kind:"tienda",dia:()=>0.9,botin:[],fuera,lejos(){},dentro:dentro||function*(){yield;}});pyFr();};
function suGaleriaPH(){for(const E of SG)suB(E);sgSuelto(SG_PASAJE,4.4,sgFuera,sgDentro);sgSuelto(SG_OESTE,3,sgOeste);sgSuelto(SG_ESTE,3,sgEste);
  SG_ISLAS.forEach((q,i)=>CONFIG.botin.cajas.push({id:"b1106-i"+i,rotulo:"ISLA",x:q[0],y:0.2,z:q[1],tabla:q[2],da:{}}));}
suReserva(SG);suReserva([SG_PASAJE]);
