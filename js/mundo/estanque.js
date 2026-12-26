/* Metrorunners · js/mundo/estanque.js — Cámara de Bombeo 3: un pozo de 9 m bajo la plaza de La Colonia, con dos piscinas de agua,
   la sala central, pasillos, escaleras y lo que dejó Marisol, la operadora que la mantuvo andando. Aquí va lo que no cambia (lo que
   choca y lo que se ve quieto) y las dos balsas, que también chocan. El agua y lo que se mueve: js/juego/estanque-vista.js.
   No usa rng(): su azar es propio. También corre en el servidor. Script clásico: el orden de carga de index.html importa. */
"use strict";
/* marco local: u = x - hoyo.x0 (0 a 44, oeste a este) · v = z - hoyo.z0 (0 a 24, norte a sur) · y en metros del mapa */
const ESQ={C:CONFIG.estanque,W:44,D:24,balsas:{},
  // escaleras: se sube por ellas desde el fondo de cada piscina y desde el pasillo a la calle
  PELD:0.45,GRADAS:17};
const esqX=u=>ESQ.C.hoyo.x0+u,esqZ=v=>ESQ.C.hoyo.z0+v;
// caja por sus bordes. choca=false: solo se ve
function esqB(u0,u1,y0,y1,v0,v1,lado,techo,choca){box(esqX((u0+u1)/2),y0,esqZ((v0+v1)/2),u1-u0,y1-y0,v1-v0,lado,techo||lado,choca!==false);}
// caja que solo choca
function esqC(u0,u1,y0,y1,v0,v1){addBox(esqX((u0+u1)/2),y0,esqZ((v0+v1)/2),u1-u0,y1-y0,v1-v0,"b");}
function esqTubo(a,b,r,key,lados){woodSeg(esqX(a[0]),a[1],esqZ(a[2]),esqX(b[0]),b[1],esqZ(b[2]),r,r,lados||10,key);}

function estanqueConstruir(){
  const C=ESQ.C,F=C.fondo,P=C.pasillo,R=aRand(33071);
  const MURO=roofKey(0x666c6a),MURO2=roofKey(0x50575a),LOSA="p|"+hx(0x3a4244),FONDO="p|"+hx(0x252b2a),BORDE=roofKey(0x8a8c86),FE=roofKey(0x343a40),
    OXI=roofKey(0x6a4632),TUBO=roofKey(0x3c6a62),TUBO2=roofKey(0x7a5a34),SARRO=roofKey(0x2e3a30),AMA=roofKey(0x9a7c2c),NEG=roofKey(0x17191c),LONA=roofKey(0x3a4a5a),MADERA=roofKey(0x5a4632);
  mmAdd(esqX(22),esqZ(12),44,24);
  /* ---- excavación: fondo, muros de contención y coronación ---- */
  esqB(0,44,F-1,F,0,24,FONDO);
  esqB(0,44,F,0.15,0,0.5,MURO,BORDE);esqB(0,44,F,0.15,23.5,24,MURO,BORDE);
  esqB(0,0.5,F,0.15,0.5,23.5,MURO,BORDE);esqB(43.5,44,F,0.15,0.5,23.5,MURO,BORDE);
  /* ---- pasillo norte, sala central y pasillos laterales: macizos hasta el nivel del pasillo ---- */
  for(const [u0,u1,v0,v1] of [[0.5,43.5,0.5,4],[18,26,4,23.5],[0.5,2,4,23.5],[42,43.5,4,23.5]]){
    esqB(u0,u1,F,P,v0,v1,MURO2,LOSA);
  }
  // canto amarillo gastado en los bordes que dan al agua
  for(const [u0,u1,v0,v1] of [[2,18,3.8,4],[26,42,3.8,4],[17.8,18,4,23.5],[26,26.2,4,23.5],[2,2.2,4,23.5],[41.8,42,4,23.5]])esqB(u0,u1,P,P+0.012,v0,v1,AMA,AMA,false);
  // marcas de hasta dónde llegaba el agua: sarro en los muros de las dos piscinas, a cada nivel
  for(const [a,b] of [[2,18],[26,42]])for(const y of C.balsa){const h=y-0.25;
    esqB(a,b,h-0.16,h+0.05,4,4.02,SARRO,SARRO,false);esqB(a,b,h-0.16,h+0.05,23.48,23.5,SARRO,SARRO,false);
    esqB(a,a+0.02,h-0.16,h+0.05,4,23.5,SARRO,SARRO,false);esqB(b-0.02,b,h-0.16,h+0.05,4,23.5,SARRO,SARRO,false);
  }
  // chorreos bajo las juntas
  for(let i=0;i<34;i++){const oeste=R()<0.5,a=oeste?2.5:26.5,u=a+R()*14.5,y=P-1-R()*3,w=0.08+R()*0.3;esqB(u,u+w,y,P-0.02,4.021,4.03,SARRO,SARRO,false);}
  /* ---- pedestales en medio de cada piscina: el de la A tiene el sello, el de la B la palanca de partida ---- */
  for(const [u0,u1] of [[6,10],[34,38]]){
    esqB(u0,u1,F,P+0.55,11,15,MURO,LOSA);
    esqB(u0-0.06,u1+0.06,P+0.4,P+0.5,10.94,15.06,BORDE,BORDE,false);
    for(const y of [F+1.6,F+3.3])esqB(u0-0.03,u1+0.03,y,y+0.1,10.97,15.03,OXI,OXI,false);
  }
  /* ---- escaleras de las piscinas, contra el muro sur ---- */
  const alto=(P-F)/ESQ.GRADAS;
  for(let i=0;i<ESQ.GRADAS;i++){
    const t=F+(i+1)*alto,a=18-ESQ.GRADAS*ESQ.PELD+i*ESQ.PELD,b=26+ESQ.GRADAS*ESQ.PELD-i*ESQ.PELD;
    esqB(a,a+ESQ.PELD,F,t,22,23.5,MURO2,LOSA);esqB(a,a+0.07,t-0.04,t+0.006,22,23.5,AMA,AMA,false);
    esqB(b-ESQ.PELD,b,F,t,22,23.5,MURO2,LOSA);esqB(b-0.07,b,t-0.04,t+0.006,22,23.5,AMA,AMA,false);
  }
  /* ---- escalera a la calle y paso sobre la baranda ---- */
  for(let i=0;i<14;i++){const t=P+(i+1)*(0.15-P)/14,a=18-(i+1)*0.5;esqB(a,a+0.5,P,t,0.5,2,MURO,LOSA);esqB(a+0.43,a+0.5,t-0.04,t+0.006,0.5,2,AMA,AMA,false);}
  esqB(9.5,11,P,0.15,0.5,2,MURO,LOSA);                                                  // descanso
  for(let u=11.6;u<18;u+=1.6){const y=P+(18-u)/7*(0.15-P);esqTubo([u,y,2.04],[u,y+1,2.04],0.035,FE,6);}
  esqTubo([11,1.15,2.04],[18,P+1,2.04],0.045,AMA,6);
  // baranda en todo el borde (deja el paso de la escalera)
  const vigas=(u0,u1,v0,v1)=>{
    esqC(u0,u1,0.15,1,v0,v1);
    const largo=Math.max(u1-u0,v1-v0),hor=u1-u0>v1-v0,n=Math.max(1,Math.round(largo/2.2)),mu=(u0+u1)/2,mv=(v0+v1)/2;
    for(let i=0;i<=n;i++){const t=i/n,u=hor?u0+0.06+(largo-0.12)*t:mu,v=hor?mv:v0+0.06+(largo-0.12)*t;esqTubo([u,0.15,v],[u,1,v],0.05,FE,6);}
    for(const y of [0.58,0.97])esqTubo(hor?[u0,y,mv]:[mu,y,v0],hor?[u1,y,mv]:[mu,y,v1],0.045,y>0.9?AMA:FE,6);
    esqB(u0,u1,0.15,0.3,v0,v1,NEG,NEG,false);
  };
  vigas(0,9.5,0,0.45);vigas(11,44,0,0.45);vigas(0,44,23.55,24);vigas(0,0.45,0.45,23.55);vigas(43.55,44,0.45,23.55);
  // el paso: dos tablones por fuera y uno por dentro, que ella puso para cruzar sin abrir la baranda
  esqB(9.5,11,0.15,0.57,-1,-0.5,MADERA);esqB(9.5,11,0.15,0.99,-0.5,0,MADERA);esqB(9.5,11,0.15,1,0,0.5,MADERA);esqB(9.5,11,0.15,0.57,0.5,1,MADERA);
  for(const u of [9.45,11.02])esqTubo([u,0.15,-0.25],[u,2.2,-0.25],0.045,FE,6);
  for(const u of [3.2,7.2])esqTubo([u,0.15,-0.71],[u,2.15,-0.71],0.05,FE,6);
  /* ---- cañería entre las piscinas: cruza la sala central (se salta) y baja a cada fondo ---- */
  for(const v of [9.5,17.5]){
    esqTubo([15.6,P+0.34,v],[28.4,P+0.34,v],0.26,TUBO,12);esqC(18,26,P,P+0.62,v-0.27,v+0.27);
    for(const u of [18.6,22,25.4]){esqTubo([u,P+0.34,v],[u+0.14,P+0.34,v],0.34,OXI,12);esqB(u-0.1,u+0.1,P,P+0.14,v-0.3,v+0.3,FE,FE,false);}
    for(const [u,s] of [[15.6,-1],[28.4,1]]){esqTubo([u,P+0.34,v],[u+s*0.3,P,v],0.26,TUBO,12);esqTubo([u+s*0.3,P,v],[u+s*0.3,F+0.4,v],0.26,TUBO,12);
      for(const y of [F+1,F+3])esqTubo([u+s*0.3,y,v],[u+s*0.3,y+0.14,v],0.34,OXI,12);}
  }
  // matriz hacia el refugio: la que hay que volver a llenar
  esqTubo([22,P+1.5,23.4],[22,P+1.5,19.2],0.4,TUBO2,14);esqTubo([22,P+1.5,19.2],[22,P,19.2],0.4,TUBO2,14);esqC(21.6,22.4,P,P+1.9,18.8,23.5);
  for(const v of [20.6,22.4]){esqTubo([22,P+1.5,v],[22,P+1.5,v+0.16],0.5,OXI,14);esqB(21.9,22.1,P,P+1.15,v,v+0.16,FE,FE,false);}
  for(const [t,u,cara] of [["A",18,"w"],["B",26,"e"]])tsign(t,"#c4b48e",esqX(u+(cara==="w"?-0.03:0.03)),P-0.75,esqZ(13),cara,1.2,0.3); // solo la letra: las pistas hablan de la piscina A y la B
  /* ---- estructura del galpón: se vino abajo el techo y quedaron pilares, la viga grúa y dos paños colgando ---- */
  for(const u of [1.25,42.75])for(const v of [4.6,13,22.6]){
    esqB(u-0.22,u+0.22,P,3.4,v-0.22,v+0.22,MURO,BORDE);esqB(u-0.3,u+0.3,P,P+0.5,v-0.3,v+0.3,AMA,NEG,false);
    for(let k=0;k<3;k++)esqTubo([u-0.14+k*0.14,3.4,v],[u-0.3+k*0.26+R()*0.2,3.9+R()*0.5,v+(R()-0.5)*0.5],0.018,OXI,5);
  }
  for(const v of [4.6,22.6]){esqB(1.2,42.8,3,3.3,v-0.14,v+0.14,FE,FE,false);esqB(1.2,42.8,3.3,3.36,v-0.24,v+0.24,OXI,OXI,false);}
  // peldaños de fierro: suben del agua al pasillo norte, al pilar de la palanca y a la sala central (EV_PELD, js/juego/estanque.js). La grúa que corre por las vigas está en estanque-camara-vista.js
  for(const [u,v,hu,y1] of [[14,4.04,1,P],[30,4.04,1,P],[36,10.96,1,P+0.55],[26.04,8.4,0,P]])for(let y=F+0.35;y<y1;y+=0.36)esqTubo(hu?[u-0.24,y,v+0.09]:[u,y,v-0.24],hu?[u+0.24,y,v+0.09]:[u,y,v+0.24],0.022,OXI,6);
  brokenSlab(R,esqX(27),3.05,esqZ(21.4),5.5,2.6,0.22,-0.35,-0.5,0x585c60);
  brokenSlab(R,esqX(5),F+0.25,esqZ(19.4),3.4,1.9,0.24,0.5,0.14,0x54585c);
  esqC(4.6,8,F,F+0.55,18.4,20.6);
  for(let i=0;i<26;i++){const a=R()<0.5?2.6:27,u=a+R()*14,v=5+R()*16;debrisChunk(R,esqX(u),F,esqZ(v),0.12+R()*0.3,0.12+R()*0.3,0.08+R()*0.16,0x4a4c4e);}
  grimeField(esqX(3),esqX(41),esqZ(5),esqZ(21),22,F+0.012,4127);
  grimeField(esqX(2),esqX(42),esqZ(1),esqZ(3.6),10,P+0.014,4128);
  /* ---- tableros y focos de obra: las lámparas que ella colgó para trabajar de noche ---- */
  for(const [u,v,y] of [[22,13,P+3.2],[9,4.5,P+1.9],[35,4.5,P+1.9],[5,20,F+3.4],[39,20,F+3.4],[14,1.4,P+2.2],[39,1.6,P+2.2]]){
    const col=0xd8b27a;
    esqTubo([u,y,v],[u,y+0.5,v],0.012,NEG,4);esqB(u-0.16,u+0.16,y-0.08,y,v-0.16,v+0.16,"e|"+hx(col),null,false);esqB(u-0.2,u+0.2,y,y+0.14,v-0.2,v+0.2,FE,FE,false);
    lightAt(col,esqX(u),y-0.3,esqZ(v),0.6);glowAt(col,esqX(u),y-0.1,esqZ(v),1.3,1.3,0.2);
  }
  /* ---- el rincón de Marisol, al final del pasillo: dormía al lado de las compuertas para que nadie las tocara ---- */
  esqB(39.3,41.4,P,P+0.16,0.8,1.8,LONA);esqB(39.3,39.75,P+0.16,P+0.3,0.95,1.65,BORDE,BORDE,false);esqB(40.3,41.4,P+0.16,P+0.21,0.85,1.75,roofKey(0x6a3a2c),null,false);
  for(const [u,v] of [[42.4,1.2],[42.9,1.9],[42.5,2.7]]){esqTubo([u,P,v],[u,P+0.62,v],0.27,roofKey(0x2e4a66),12);esqTubo([u,P+0.62,v],[u,P+0.68,v],0.1,NEG,8);esqC(u-0.27,u+0.27,P,P+0.65,v-0.27,v+0.27);}
  for(const [u,v] of [[37.2,0.8],[37.45,1.05],[36.95,1.1]]){esqTubo([u,P,v],[u,P+0.11,v],0.05,roofKey(0xa89a7a),8);} // velas apagadas
  for(let i=0;i<5;i++)esqB(36+i*0.16,36.1+i*0.16,P,P+0.14+R()*0.1,0.6,0.68,OXI,OXI,false); // tarros de comida
  // tabla de turnos pintada en el muro: la contó día por día
  esqB(31,35.6,P+0.7,P+2.3,0.5,0.53,roofKey(0x20282a),null,false);
  for(let i=0;i<46;i++){const c=i%12,f=(i/12)|0,u=31.3+c*0.34+(c%5===4?-0.14:0),y=P+1.95-f*0.34;esqB(u,u+(c%5===4?0.3:0.035),y+(c%5===4?0.1:0),y+(c%5===4?0.135:0.24),0.531,0.536,BORDE,null,false);}
  /* ---- balsas: tablones sobre tambores azules. Ella las hizo para cruzar las piscinas con el agua arriba ---- */
  const y=C.balsa[C.nivelInicial],yb=C.balsa[2-C.nivelInicial];
  for(const [id,u0,top] of [["a",10,y],["b",26,yb]])ESQ.balsas[id]={u0,u1:u0+8,caja:addBox(esqX(u0+4),top-0.45,esqZ(13),8,0.45,2.2,"b")};
}
