/* Metrorunners · js/mundo/edificio-vecinos.js — el refugio de los vecinos: el edificio de departamentos a 90 m al norte de la Torre Maipú.
   Mientras en la Torre se salvaban los que pagaron, aquí se organizaron los demás con lo que había en sus casas.
   Regla: cada objeto responde quién lo dejó y para qué. Hechos: primer nivel (entrada), segundo (enfermería) y tercero (taller); arriba siguen los departamentos.
   Solo cambia qué hay en los recintos: el edificio, sus escaleras y sus puertas son los del mapa. No usa rng(). Corre también en el servidor.
   Script clásico: el orden de carga de index.html importa (usa las piezas de torre-zonas.js). */
"use strict";
const VEC={x:-92,z:-317.5,b:null,letreros:null};
/* ---- piezas hechas con cosas de casa ---- */
function vColchon(w,d,R){
  RB("fab",0,0,0,w,0.17,d,0.05,C3(pk2(R,[0xb8b2a2,0xa8a498,0xc0b8a4])),{n:1});RB("fab",0.6,0.12,-0.02,w,0.22,d+0.02,0.04,C3(pk2(R,[0x6a3a34,0x44566a,0x5a6a4a,0x7a6a4a])),{n:1});RB("lino",0.08,0.16,0.16,0.48,0.28,d-0.16,0.05,C3(0xd8d4c8),{n:1});
}
function vCamilla(w,d){ // una puerta sacada de su marco, sobre cuatro cajones
  for(const x of [0.1,w-0.5])pb("wood",x,0,0.08,x+0.4,0.68,d-0.08,C3(0x7a5c3c));
  pb("wood",0,0.68,0,w,0.73,d,C3(0xb09a78));pb("cromo",w-0.12,0.73,d/2-0.05,w-0.06,0.77,d/2+0.05,TZ_CRO);RB("lino",0.2,0.73,0.05,w-0.25,0.77,d-0.05,0.015,C3(0xd4d0c4),{n:1});pcol(0,0,w,d,0.76);
}
function vPerchero(){ // suero colgado de un perchero de entrada
  CY("wood",0.2,0,0.2,0.16,0.04,C3(0x4a3426),10);pb("wood",0.18,0.04,0.18,0.22,1.8,0.22,C3(0x4a3426));for(const s of [-1,1])pb("wood",0.2+s*0.14-0.015,1.66,0.185,0.2+s*0.14+0.015,1.72,0.215,C3(0x4a3426));pb("wood",0.06,1.66,0.19,0.34,1.69,0.21,C3(0x4a3426));pb("lino",0.29,1.4,0.17,0.39,1.64,0.21,C3(0xc8d0cc));
}
function vBidones(w,d,R){ // agua guardada en tambores
  for(let i=0;i*0.6+0.55<=w;i++){const x=0.3+i*0.6,c=C3(pk2(R,[0x2f4f66,0x35566a,0x6a6f66]));CY("plas",x,0,0.3,0.27,0.86,c,14);for(const y of [0.28,0.56])CY("plas",x,y,0.3,0.28,0.03,cmul(c,0.8),14);CY("plas",x+0.12,0.86,0.3,0.04,0.03,TZ_OSC,8);}
  pcol(0,0.03,w,0.57,0.88);
}
function vParapeto(w,d,R){ // ropero volcado, sacos y tablas: se corría para dejar pasar
  RB("wood",0,0,0.1,w,0.62,d,0.02,C3(0x6a4c34),{n:1});pb("dark",0.04,0.3,d,w-0.04,0.32,d+0.004,TZ_OSC);
  for(let x=0.02;x+0.5<=w;x+=0.52)RB("fab",x,0.62,0.12,x+0.5,0.84,d-0.05,0.09,C3(pk2(R,[0x8a7c60,0x7a705a])),{n:2});for(let x=0.26;x+0.5<=w-0.2;x+=0.52)RB("fab",x,0.83,0.14,x+0.5,1.04,d-0.07,0.09,C3(pk2(R,[0x8a7c60,0x7a705a])),{n:2});
  pcol(0,0.1,w,d,1.04);
}
function vOllas(w,d,R){ // la mesa donde se repartía la comida
  fTable(w,d,0.8,C3(0x7a6044),C3(0x3a3026),R);for(const [x,r,h] of [[0.4,0.24,0.34],[1,0.2,0.26]]){if(x+r>w)continue;CY("met",x,0.8,d/2,r,h,C3(0x8a8c8c),16);CY("dark",x,0.8+h,d/2,r-0.02,0.004,TZ_OSC,16);for(const s of [-1,1])pb("met",x+s*(r+0.02)-0.02,0.8+h*0.7,d/2-0.05,x+s*(r+0.02)+0.02,0.83+h*0.7,d/2+0.05,TZ_MET);}
  for(let i=0;i<4;i++)CY("porc",w-0.18,0.8+i*0.022,d/2,0.12,0.02,C3(0xd8d4c8),12);pcol(0,0,w,d,0.82);
}
function vBici(w,d){ // bicicleta fija que cargaba una batería
  const z=d/2,rueda=(x,r)=>{let a=null;for(let i=0;i<=14;i++){const t=i/14*6.2832,p=pmap(x+Math.cos(t)*r,z),q=[p[0],PY+0.42+Math.sin(t)*r,p[1]];if(a)aseg("goma",a,q,0.045,TZ_OSC);a=q;}for(let i=0;i<4;i++){const t=i/4*3.1416,c=Math.cos(t)*r,s=Math.sin(t)*r,p=pmap(x-c,z),q=pmap(x+c,z);aseg("cromo",[p[0],PY+0.42-s,p[1]],[q[0],PY+0.42+s,q[1]],0.008,TZ_CRO);}};
  const tubo=(x0,y0,x1,y1,g)=>{const p=pmap(x0,z),q=pmap(x1,z);aseg("met",[p[0],PY+y0,p[1]],[q[0],PY+y1,q[1]],g||0.035,C3(0x6a3a30));};
  rueda(0.4,0.33);rueda(1.42,0.33);tubo(0.4,0.42,0.62,0.92);tubo(0.62,0.9,1.12,0.9);tubo(0.82,0.38,1.18,0.98);tubo(0.4,0.42,0.82,0.38);tubo(0.82,0.38,0.64,0.86);tubo(1.12,0.96,1.42,0.42);
  RB("cuero",0.5,0.95,z-0.08,0.76,1.02,z+0.08,0.03,TZ_OSC,{n:1});pb("met",1.14,1.02,z-0.24,1.18,1.06,z+0.24,TZ_OSC);for(const x of [0.2,0.6])pb("wood",x-0.04,0,0.08,x+0.04,0.42,0.14,C3(0x7a6044)),pb("wood",x-0.04,0,d-0.14,x+0.04,0.42,d-0.08,C3(0x7a6044));
  pb("plas",0,0,z-0.16,0.16,0.26,z+0.16,C3(0x2a2e34));pcol(0.1,z-0.2,w-0.1,z+0.2,0.95);
}
function vCostura(w,d,R){ // ropa y filtros cosidos a mano
  fTable(w,d,0.76,C3(0x8a6e4c),C3(0x3a3026),R);pb("met",0.25,0.76,0.15,0.6,0.8,0.33,TZ_OSC);pb("met",0.5,0.8,0.18,0.6,1.02,0.3,TZ_OSC);pb("met",0.27,0.96,0.2,0.6,1.04,0.28,TZ_OSC);
  for(let i=0;i<3;i++)RB("fab",w-0.55,0.76+i*0.05,0.1,w-0.1,0.81+i*0.05,0.45,0.02,C3(pk2(R,[0x5a6470,0x7a5a48,0x8a8a7a])),{n:1});pcol(0,0,w,d,0.8);
}
/* ---- recintos ---- */
const vSilla=R=>zMuro(R,0.5,0.5,0.9,()=>fChair(C3(pk2(R,APAL.wood)),null)); // sillas de casas distintas
const VZONA={
  control(b,li,r,I,R){zVarios(2,R,1.6,0.75,1.04,(w,d)=>vParapeto(w,d,R));zMuro(R,1.4,1.3,0.76,w=>{const f=PF;fDesk(w,0.7,false,R);const p=pmap(0.5,0.8);PF={ou:p[0],ov:p[1],k:f.k};fChair(C3(0x7a5236),null);});zMuro(R,1.8,0.5,0.5,(w,d)=>fBench(w,d));vSilla(R);},
  acopio(b,li,r,I,R){zVarios(2,R,1,0.33,1.82,w=>fShelf(w,R));zVarios(2,R,1.8,0.42,1.65,w=>fGondola(w,R,true));zMuro(R,1.8,0.6,0.9,(w,d)=>vBidones(w,d,R));},
  cocina(b,li,r,I,R){zMuro(R,2.6,0.62,0.9,w=>fKitchen(w,true,R));zMuro(R,1.8,0.7,1.2,(w,d)=>vOllas(w,d,R));zMuro(R,1.2,0.6,0.9,(w,d)=>vBidones(w,d,R));vSilla(R);},
  mesa(b,li,r,I,R){ // dos mesas juntas y cada silla de una casa
    zCentro(I,2.6,2,()=>{const f=PF,at=(x,z,k)=>{PF=f;const p=pmap(x,z);PF={ou:p[0],ov:p[1],k:(f.k+k)%4};};for(const [x,c] of [[0,0x7a6044],[1.3,0x9a7a54]]){at(x,0.6,0);fTable(1.28,0.8,0.75,C3(c),C3(0x3a3026),R);}
      for(const [x,z,k] of [[0.3,0,0],[1.1,0,0],[1.9,0,0],[0.75,2,2],[1.6,2,2],[2.4,2,2]]){at(x,z,k);fChair(C3(pk2(R,APAL.wood)),null);}});
    zMuro(R,0.9,0.45,0.9,(w,d)=>fCabinet(w,0.9,d,C3(0x9a8a70)));vSilla(R);
  },
  agua(b,li,r,I,R){zVarios(3,R,2.4,0.6,0.9,(w,d)=>vBidones(w,d,R));zMuro(R,1.2,0.6,0.9,(w,d)=>vBidones(w,d,R));},
  llegada(b,li,r,I,R){zVarios(4,R,1.95,0.9,0.4,(w,d)=>vColchon(w,d,R));zMuro(R,0.8,0.8,0.9,()=>fArmchair(C3(0x7a5a48),R));vSilla(R);}, // donde dormían los que recién llegaban
  atencion(b,li,r,I,R){zCentro(I,1.95,0.8,vCamilla);zMuro(R,0.4,0.4,1.8,vPerchero);zMuro(R,1.95,0.8,0.8,vCamilla);zMuro(R,0.9,0.45,1.2,(w,d)=>fCabinet(w,1.2,d,C3(0xc8b898)));zMuro(R,0.5,0.45,1.8,()=>fBasin());vSilla(R);},
  enfermos(b,li,r,I,R){for(let i=0;i<4;i++){if(!zMuro(R,1.95,1.35,0.4,()=>{const f=PF;vColchon(1.95,0.9,R);const p=pmap(0.05,0.92);PF={ou:p[0],ov:p[1],k:f.k};vPerchero();}))break;}zMuro(R,0.8,0.8,0.9,()=>fArmchair(C3(0x5a6470),R));},
  botica(b,li,r,I,R){zVarios(3,R,1,0.33,1.82,w=>fShelf(w,R));zVarios(2,R,0.9,0.45,1.2,(w,d)=>fCabinet(w,1.2,d,C3(pk2(R,[0xc8b898,0x8a9a94,0xb0a488]))));zMuro(R,1.3,0.7,0.8,(w,d)=>fTable(w,d,0.76,C3(0x8a6e4c),C3(0x3a3026),R));vSilla(R);},
  medico(b,li,r,I,R){zMuro(R,1.4,1.3,0.76,w=>{const f=PF;fDesk(w,0.7,false,R);const p=pmap(0.5,0.8);PF={ou:p[0],ov:p[1],k:f.k};fChair(C3(0x7a5236),null);});zMuro(R,1.95,0.9,0.4,(w,d)=>vColchon(w,d,R));zMuro(R,1,0.33,1.82,w=>fShelf(w,R));},
  taller(b,li,r,I,R){zVarios(2,R,2.1,0.75,2.1,(w,d)=>zBanco(w,d,R));zMuro(R,1.8,0.42,1.65,w=>fGondola(w,R,true));vSilla(R);},
  luz(b,li,r,I,R){zCentro(I,1.8,0.7,vBici);zVarios(2,R,1.8,0.7,1.1,vBici);zMuro(R,1.2,0.55,1.92,(w,d)=>zRackBat(w,d,R));}, // pedaleaban por turnos para tener luz
  desarme(b,li,r,I,R){zVarios(3,R,0.62,0.62,0.9,zLavadora);zMuro(R,1.6,0.75,2.1,(w,d)=>zBanco(w,d,R));zMuro(R,0.9,0.45,0.9,(w,d)=>fCabinet(w,0.9,d,C3(0x8a8c84)));},
  repuestos(b,li,r,I,R){zVarios(3,R,1.8,0.42,1.65,w=>fGondola(w,R,true));zMuro(R,1.2,0.5,1.85,w=>fLocker(w));},
  costura(b,li,r,I,R){zVarios(2,R,1.4,0.65,1.1,(w,d)=>vCostura(w,d,R));zMuro(R,1.2,0.6,2.05,w=>fWard(w,C3(0x7a5c3c)));vSilla(R);vSilla(R);}
};
/* por nivel: [letrero, recinto] de los seis recintos grandes, de a pares desde la escalera (hacia la calle, hacia el patio) */
const VEC_USOS=[
  [["CONTROL","control"],["MESA COMÚN","mesa"],["ALIMENTOS","acopio"],["AGUA","agua"],["COCINA","cocina"],["RECIÉN LLEGADOS","llegada"]],
  [["ATENCIÓN","atencion"],["ENFERMOS","enfermos"],["REMEDIOS","botica"],["ENFERMOS 2","enfermos"],["AISLADOS","enfermos"],["TURNO","medico"]],
  [["TALLER","taller"],["LUZ","luz"],["DESARME","desarme"],["REPUESTOS","repuestos"],["COSTURA","costura"],["HERRAMIENTAS","taller"]]
];
// se llama al final del mapa (maipu-ensamblado.js): el edificio ya existe y solo falta decir qué era cada recinto
function vecinosUsar(){
  const b=VEC.b=DUS.flatMap(u=>u.blds).find(b=>b.kind==="res"&&Math.hypot(b.cx-VEC.x,b.cz-VEC.z)<1);if(!b)return;
  VEC_USOS.forEach((P,li)=>P.forEach(([,n],i)=>{const r=b.lv[li].rooms[3+i];r.fn=VZONA[n];r.uso=n;}));
  const L=b.libres=[];setFr(b.cx,b.cz,b.W,b.D,b.face,0.15);
  for(const c of CONFIG.botin.cajas)if(c.vecinos!=null){const [u,v]=vecinosUV(b,c.x,c.z);(L[c.vecinos]||(L[c.vecinos]=[])).push([u-0.8,v-0.8,u+0.8,v+0.8]);}
}
// del mundo al marco del edificio (cara norte: u corre hacia el poniente y v hacia el norte)
const vecinosUV=(b,x,z)=>[b.W/2-(x-b.cx),b.D/2-(z-b.cz)];
/* letreros pintados a mano en el pasillo y la lista de la entrada; solo se dibujan de cerca */
function vecinosVer(){
  if(!VEC.b)return;
  const b=VEC.b,cerca=Math.hypot(camera.position.x-b.cx,camera.position.z-b.cz)<32;
  if(cerca&&!VEC.letreros){
    const L=[],pon=(t,u,v,y,s,w)=>L.push([t,b.cx+b.W/2-u,y+0.15,b.cz+b.D/2-v,s,w]);
    VEC_USOS.forEach((P,li)=>P.forEach(([t],i)=>{const r=b.lv[li].rooms[3+i],p=b.lv[li].parts.filter(p=>p.o==="u"&&p.doors&&p.doors.length===3)[i%2],c=p.doors[i>>1].c;pon(t,c,p.at+(i%2?-0.14:0.14),b.lv[li].y+2.52,i%2?1:-1,1.25);}));
    ["VECINOS · QUIÉN FALTA","201 COMPLETO","304 FALTA EL PAPÁ","402 SE FUE AL METRO","503 COMPLETO","604 FALTAN LOS NIÑOS","702 NO ABRE"].forEach((t,i)=>pon(t,8.6,6.29,1.95-i*0.17,-1,1.36));
    scene.add(VEC.letreros=letrerosMalla(L,{fondo:"#b9ad92",borde:"#8f8468",tinta:"#3a2a22",fuente:"600 36px 'Segoe Print','Comic Sans MS',cursive"}));
  }
  if(VEC.letreros)VEC.letreros.visible=cerca;
}
