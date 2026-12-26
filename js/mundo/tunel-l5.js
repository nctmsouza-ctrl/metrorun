/* Metrorunners · js/mundo/tunel-l5.js — el túnel poniente de la Línea 5, para «Último turno»: 236 m de vía con un tren varado y, al fondo, la subestación
   donde acampan Los Topos. Está lejos del mapa y a ras de suelo (CONFIG.conductor), como la arena del duelo: así los enemigos, los tiros y la física de la
   calle sirven igual. Se entra por el andén de PM-01. Lo arma igual el servidor, solo con sus choques. Los derrumbes que se despejan son cajas aparte
   (TUNEL.cajas) que cada sala pone como las tiene. Script clásico: el orden de carga de index.html importa. */
"use strict";
const CN_=CONFIG.conductor,TUNEL={on:false,ci:-1,cajas:[],tren:[],focos:[]}; // tren: el choque del varado · focos: las luces que se apagan o se prenden según lo que pase con Los Topos (topos-vista.js)
const conX=l=>CN_.x+l,conZ=d=>CN_.z0-d,conD=s=>CN_.z0-s.z; // de (lado, d) a metros del juego y vuelta
const enTunel=(x,z)=>x>CN_.x-CN_.camara.medio-1&&x<CN_.x+CN_.camara.medio+1&&z<CN_.z0+1&&z>CN_.z0-CN_.largo-CN_.camara.largo-CN_.via.largo-1;
const conDentro=s=>!s.pm&&enTunel(s.x,s.z);
function tunelArma(){
  const T=CN_,C=T.camara,k=roofKey,M=T.medio,L=T.largo,fin=L+C.largo,MURO=k(0x55585a),SUCIO=k(0x45474a),PISO=k(0x2c2d2e),RIEL=k(0x6a645c),DUR=k(0x4a4742),FIERRO=k(0x5a3a28),GRIS=k(0x6a6e72);
  const caja=(l,y,d,w,h,f,key,techo)=>stack(conX(l),y,conZ(d),w,h,f,key,techo||key); // se ve y choca
  const ve=(l,y,d,w,h,f,key)=>flat(conX(l),y,conZ(d),w,h,f,key);                       // solo se ve
  TUNEL.on=true;
  addBox(T.x,-1,conZ((fin+T.via.largo)/2),2*C.medio+4,1,fin+T.via.largo+4,"f");
  topq(T.x,0,conZ(L/2),2*M,L,PISO);topq(T.x,0,conZ(L+C.largo/2),2*C.medio,C.largo,PISO);
  // muros, techo y cierres
  for(const s of [-1,1]){
    caja(s*(M+0.3),0,L/2,0.6,T.alto,L,MURO);caja(s*(C.medio+0.3),0,L+C.largo/2,0.6,C.alto,C.largo,MURO);
    caja(s*(M+C.medio)/2,0,L+0.3,C.medio-M,C.alto,0.6,SUCIO);
    ve(s*(M-0.12),0,L/2,0.24,0.9,L,SUCIO);for(const y of [2.6,2.85,3.1])ve(s*(M-0.1),y,L/2,0.08,0.07,L,k(0x1c1d1e)); // zócalo y cables
  }
  caja(0,T.alto,L/2,2*M+1.2,0.6,L,SUCIO);caja(0,C.alto,L+C.largo/2,2*C.medio+1.2,0.6,C.largo,SUCIO);
  ve(0,T.alto,L+0.3,2*M,C.alto-T.alto,0.6,SUCIO);
  caja(0,0,-0.3,2*M+1.2,T.alto,0.6,SUCIO);tunelVia(caja,ve,fin,{MURO,SUCIO,PISO,RIEL,DUR,FIERRO});
  ve(3.4,0,0.06,1.8,2.5,0.12,k(0x6a5a2c));ve(3.4,2.55,0.1,2.1,0.12,0.16,"e|"+hx(0x9dffc9));lightAt(0x9fe0c0,conX(3.4),2.4,conZ(2),0.7); // la puerta de vuelta al andén
  for(let d=6;d<L;d+=12){for(const s of [-1,1])ve(s*(M-0.2),0,d,0.4,T.alto,0.7,SUCIO);ve(0,T.alto-0.4,d,2*M,0.4,0.7,SUCIO);} // costillas
  // dos vías
  for(const v of [-2.9,2.9]){for(const r of [-0.72,0.72])ve(v+r,0,L/2+4,0.08,0.16,L-8,RIEL);for(let d=1;d<L;d+=1.5)ve(v,0,d,2.3,0.07,0.28,DUR);}
  // luces de emergencia: una de cada tres está muerta. El foco lo dibuja topos-vista.js
  const foco=(l,y,d,w,h,f,c,k,o)=>{let luz=null;if(k){lightAt(c,conX(l-Math.sign(l)*0.75),y-0.2,conZ(d),k);luz=LS[LS.length-1];luz.off=!!o.muerta;}TUNEL.focos.push({x:conX(l),y,z:conZ(d),w,h,f,c,luz,...o});};
  for(let d=14,i=0;d<L;d+=16,i++){const s=i%2?1:-1,viva=i%3!==2,rojo=d>130&&d<185,c=rojo?0xff5a38:0xe8b878;foco(s*(M-0.15),3.58,d,0.14,0.16,0.9,c,0.75,{muerta:!viva});}
  // el tren varado, en la vía poniente: aquí solo su choque y las luces que lo dejan ver. El cuerpo lo arma conductor-vista.js
  const R=T.tren;
  for(let i=0;i<R.coches;i++){
    TUNEL.tren.push(addBox(conX(R.lado),0,conZ(R.d+R.coche/2+i*(R.coche+0.7)),R.ancho,R.alto,R.coche,"b"));
    if(i)TUNEL.tren.push(addBox(conX(R.lado),0.4,conZ(R.d+i*(R.coche+0.7)-0.35),1.4,2.4,0.7,"b"));
  }
  for(const b of TUNEL.tren)Object.assign(b,{movil:true,y00:b.y0,y11:b.y1}); // cuando el tren vuelve a andar, ya no está aquí
  for(const [l,y,d,k] of [[R.lado,2.6,R.d-3,1.1],[0.2,3,R.d+7,0.8],[0.2,3,R.d+25,0.7]])lightAt(0xffcf96,conX(l),y,conZ(d),k);
  // con qué cubrirse: carros de vía, tambores de cable y cajones. El lado por donde camina el conductor (3,4) queda libre
  for(const [l,d,w,h,f] of [[0.4,29.6,1.7,1.05,0.7],[-5.1,17,1.2,1.1,2.4],[-1,60,1.4,1.2,1.4],[-5.2,64,1.4,1.4,1.8],[0.2,97,1.6,1.1,1.6],[-3.8,101,1.8,1.3,2.4],[0.4,128,1.8,1.15,1],[-3.6,131,2.2,1.2,1.2],[5.3,118,1,1.3,1.6],[5.2,188,1.3,1.2,1.6],[1.6,196,1.8,1.2,1.4],[-3,206,2.2,1.3,3],[4.4,214,1.6,1.2,1.6],[-1.6,224,1.8,1.1,1.2]])caja(l,0,d,w,h,f,(d|0)%2?FIERRO:k(0x54402c));
  // subestación: transformadores, tableros y el campamento
  for(const [l,d] of [[-9.5,248],[10,247],[-3,257]]){caja(l,0,d,2.6,2.3,2,k(0x4c5a50));for(const a of [-0.8,0,0.8])ve(l+a,2.3,d,0.18,0.5,0.18,GRIS);}
  for(let l=-11;l<=11;l+=2.2)if(Math.abs(l-T.via.lado)>T.via.medio+0.9)ve(l,0,fin-0.35,1.9,2.4,0.6,k(Math.abs(l)>6?0x5d6a5c:0x525c52));
  caja(CN_.zapata.lado+1.2,0,CN_.zapata.d+1.2,2.4,0.85,0.9,k(0x54402c));
  for(const [l,d] of [[-11,256],[11.2,257]])caja(l,0,d,1.6,0.5,2.2,k(0x3c4438)); // camastros
  fire(conX(-6),0,conZ(263),0.6,false);fire(conX(5.2),0,conZ(170),0.45,false);
  lightAt(0xff9a50,conX(-6),3.4,conZ(262),0.95); // la fogata: es lo único que les queda si les quitan la zapata
  // aquí vive gente: más camas con frazadas, ropa tendida y una olla al fuego
  for(const [l,d] of [[11.7,253.6],[-11.9,263]])caja(l,0,d,1.6,0.5,2.2,k(0x3c4438));
  const TELA=[k(0x7a3f34),k(0x3f5866),k(0x8a7a52)];
  [[-11,256],[11.2,257],[11.7,253.6],[-11.9,263]].forEach(([l,d],i)=>{ve(l,0.5,d-0.3,1.64,0.09,1.5,TELA[i%3]);ve(l,0.5,d+0.8,1.1,0.14,0.4,TELA[2]);});
  ve(6.2,2.2,259,7.6,0.03,0.03,DUR);[[3,0.6,0.8],[3.9,0.45,0.55],[4.8,0.7,0.95],[6.1,0.5,0.6],[7,0.35,0.45],[7.8,0.65,0.85],[8.9,0.4,0.5]].forEach(([l,w,h],i)=>ve(l,2.2-h,259,w,h,0.04,TELA[i%3]));
  ve(-6,0.62,263,0.56,0.36,0.56,FIERRO);for(const s of [-1,1])ve(-6+s*0.42,0,263,0.06,1.25,0.06,FIERRO);ve(-6,1.2,263,0.9,0.05,0.05,FIERRO);ve(-6,0.95,263,0.03,0.28,0.03,FIERRO);
  // el cable: de la zapata, en el mesón, al techo y de ahí a sus ampolletas
  const zl=CN_.zapata.lado+1.2,zd=CN_.zapata.d+1.2,CABLE=k(0x1c1d1e);
  ve(zl,0.95,zd,0.05,2.65,0.05,CABLE);ve((zl-8)/2,3.6,zd,zl+8,0.05,0.05,CABLE);ve(-8,3.6,(zd+243)/2,0.05,0.05,zd-243,CABLE);ve(-0.5,3.6,251,15,0.05,0.05,CABLE);
  const amp=(l,d,k)=>{ve(l,3.4,d,0.03,0.2,0.03,CABLE);foco(l,3.32,d,0.13,0.16,0.13,0xffd08a,k,{campo:true});};
  for(let l=-6;l<=9;l+=3)amp(l,zd,l===9?0.95:0);for(let l=-5;l<=7;l+=3)amp(l,251,l===7?0.95:0);for(const d of [244,248,257])amp(-8,d,d===244?0.95:0);
  // derrumbes: solo el choque; el cascote lo dibuja conductor-vista.js
  const D=T.derrumbe;
  TUNEL.cajas=T.derrumbes.map(d=>Object.assign(addBox(conX((D.lado[0]+D.lado[1])/2),0,conZ(d),D.lado[1]-D.lado[0],D.alto,D.fondo,"b"),{movil:true,sinNav:true})); // movil: no cuenta en redHuella
  for(const d of T.derrumbes){ve(M-0.15,2.5,d,0.14,0.2,0.7,"e|"+hx(0xffc070));lightAt(0xffc070,conX(M-0.9),2.4,conZ(d),0.9);} // una lámpara marca el lado por donde se pasa
  tunelAnden(caja,ve,{SUCIO,FIERRO});
  const Q=T.pelea.carro;TUNEL.carro=Object.assign(addBox(conX(0),-60,conZ((Q.d+Q.llega)/2),9,1,Q.d+4,"b"),{movil:true,sinNav:true}); // el carro de Los Topos: nace del largo de su recorrido para quedar anotado en todos los cuadros por donde pasa (andCajas)
  // adentro no llueve ni entra el día
  for(const [m,d0,d1,y,l=0] of [[M,-0.5,L,T.alto],[C.medio,L,fin+0.5,C.alto],[T.via.medio,fin+0.5,fin+T.via.largo,T.via.alto,T.via.lado]]){const r={x0:T.x+l-m,x1:T.x+l+m,z0:conZ(d1),z1:conZ(d0),y0:-1,y1:y-0.1,kind:"tunel",name:"TÚNEL PONIENTE"};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(r);else INTR.push(r);}
  mmAdd(T.x,conZ(L/2),2*M,L);mmAdd(T.x,conZ(L+C.largo/2),2*C.medio,C.largo);
  // Los Topos: una comunidad más (humanos.js), que solo aparece cuando la misión la llama. mision: sin rondas, refuerzos ni eventos de la noche
  const pone=P=>P.map(([l,d,saco])=>{if(saco)sandbagRow(conX(l)-1.1,conZ(d)+1.2,conX(l)+1.1,conZ(d)+1.2,3);return{x:conX(l),z:conZ(d),f:Math.PI/2,saco:!!saco};});
  TUNEL.anden=pone(T.pelea.puestos);TUNEL.sitio=pone(T.sitio);TUNEL.campo=pone(T.campo.puestos);
  TUNEL.vuelta=[...TUNEL.sitio.slice(0,4),...TUNEL.campo.slice(-3)]; // si les quitaron la zapata, también esperan en el túnel
  TUNEL.ci=COMUNIDADES.length;
  COMUNIDADES.push({cfg:{id:"topos",mision:true,x:T.x,z:conZ(fin/2),lvl:T.topos.nivel[0],guardias:0,patrullas:[],ronda:[10,20],paz:j=>conPaz(j),golpeado:(e,j)=>conRompe(e,j),...T.topos},puestos:TUNEL.campo});
  flushBatches();
}
// la punta del andén de PM-01, a este lado del derrumbe: aquí se pelea con Los Topos (anden.js)
function tunelAnden(caja,ve,K){
  const P=CN_.puntaAnden,M=CN_.medio,w=M-P.x0,l=P.x0+w/2,L=P.hasta-P.desde,m=P.desde+L/2,k=roofKey,LOZA=k(0xb9bcb4),AZUL=k(0x2a5f9e),BORDE=k(0xd9b23a);
  caja(l,0,m,w,P.alto,L,K.SUCIO,k(0x77787a));ve(P.x0+0.09,P.alto,m,0.18,0.02,L,BORDE);
  for(const [d,s] of [[P.desde,-1],[P.hasta,1]])for(let i=0;i<3;i++){const h=P.alto*(3-i)/4;caja(l,0,d+s*(0.18+i*0.36),w,h,0.36,K.SUCIO);}
  ve(M-0.05,P.alto,m,0.1,1.9,L,LOZA);ve(M-0.07,P.alto+1.1,m,0.12,0.26,L,AZUL);for(let d=P.desde+2;d<P.hasta;d+=2)ve(M-0.105,P.alto,d,0.02,1.9,0.03,k(0x8b8e88)); // muro de loza con su franja
  for(const d of [10,22,32]){ve(M-0.5,3.4,d,0.5,0.12,1.7,"e|"+hx(0xdfeee2));lightAt(0xdff0e4,conX(M-1.4),3.1,conZ(d),0.85);}
  // con qué cubrirse arriba: una banca volcada, una máquina de boletos y un basurero
  caja(5.5,P.alto,27.5,0.9,0.75,0.5,K.FIERRO);caja(5.6,P.alto,18.5,0.7,1.15,0.7,AZUL);caja(5.4,P.alto,12,1.1,0.8,0.45,k(0x6a5a2c));
}
// el tramo que sigue a la subestación: una sola vía hasta la reja. El agua, el tablado que la contiene y las bengalas los pone estanque-vista.js
function tunelVia(caja,ve,fin,K){
  const T=CN_,C=T.camara,V=T.via,a=V.lado-V.medio,b=V.lado+V.medio,B=C.medio+0.6,m=fin+V.largo/2;
  caja((a-B)/2,0,fin+0.3,a+B,C.alto,0.6,K.SUCIO);caja((b+B)/2,0,fin+0.3,B-b,C.alto,0.6,K.SUCIO);caja(V.lado,V.alto,fin+0.3,2*V.medio,C.alto-V.alto,0.6,K.SUCIO);
  for(const l of [a-0.3,b+0.3])caja(l,0,m+0.3,0.6,V.alto,V.largo-0.6,K.MURO);
  caja(V.lado,V.alto,m+0.3,2*V.medio+1.2,0.6,V.largo-0.6,K.SUCIO);caja(V.lado,0,fin+V.largo+0.3,2*V.medio+1.2,V.alto,0.6,roofKey(0x0a0b0c));
  topq(conX(V.lado),0,conZ(m),2*V.medio,V.largo,K.PISO);
  for(const r of [-0.72,0.72])ve(V.lado+r,0,m-4,0.08,0.16,V.largo+4,K.RIEL);for(let d=fin-7;d<fin+V.largo-0.5;d+=1.5)ve(V.lado,0,d,2.3,0.07,0.28,K.DUR);
  for(const l of [a+0.03,b-0.03]){ve(l,0,m,0.06,V.agua,V.largo-1,roofKey(0x2e3a30));ve(l,V.agua,m,0.05,0.07,V.largo-1,roofKey(0x6a6a58));} // hasta dónde llegaba el agua
  for(let d=fin+8;d<fin+V.largo-V.reja;d+=10)for(const l of [a+0.12,b-0.12])ve(l,0,d,0.24,V.alto,0.6,K.SUCIO);
  for(const [d,k] of [[4,0.55],[20,0.6],[V.largo-V.reja-3,0.8]]){ve(b-0.1,3.3,fin+d,0.14,0.16,0.7,"e|"+hx(0xe8b878));lightAt(0xe8b878,conX(b-0.8),3.1,conZ(fin+d),k);}
  // la reja
  const R=fin+V.largo-V.reja;TUNEL.reja=Object.assign(addBox(conX(V.lado),0,conZ(R),2*V.medio,V.alto,0.16,"b"),{movil:true}); // se abre con la llave de Elisa: la dibuja filtro-vista.js y la pone filReja (filtro.js)
  TUNEL.dique=Object.assign(addBox(conX(V.lado),0,conZ(fin+0.9),2*V.medio,4,0.4,"b"),{movil:true}); // movil: no cuenta en redHuella. Lo pone viaPoner (estanque.js)
  mmAdd(conX(V.lado),conZ(m),2*V.medio,V.largo);
}
if(!PRUEBA||PRUEBA.includes("tunel"))tunelArma();
