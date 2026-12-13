/* Metrorunners · js/mundo/torre-plano.js — la Torre Maipú por dentro y por fuera, con el mismo sistema de los mejores edificios del mapa
   (arquitectura.js, muebles-*.js): ventanas con marco y vidrio, 28 departamentos con living, cocina, baño y dormitorios, desgaste y ruina.
   maipu-torre.js pone lo que no cambia (muros que chocan, ascensor, luces); aquí va el plano, la fachada y el detalle que se arma al acercarse.
   No usa rng(): su azar es propio. También corre en el servidor (los muebles chocan). Script clásico: el orden de carga de index.html importa. */
"use strict";
// marco local: u = x - TW.x + 22 (oeste a este) · v = z - TW.z + 13 (norte a sur) · lados: f norte, b sur, l oeste, r este
const TORRE={b:null,u:null,piezas:[],CH:TORRE_CIELO[1],CH0:TORRE_CIELO[0],PAS:[11.35,14.65],ve:""};
const torreU=dx=>dx+22,torreV=dz=>dz+13;
/* ---- plano ---- */
// un departamento. U(a): a lo ancho desde su muro exterior · V(d): de la fachada (0) al pasillo (11,35) · pa: centro de su puerta
function torreDepto(L,w,pa,U,V,R){
  const a1=w*0.265,a2=w*0.67,e0=a1+1.7,ba=w*0.14,dm=6.2,dp=TORRE.PAS[0],pint=()=>pk2(R,APAL.pint);
  const sala=(t,a,b,c,d,x)=>L.rooms.push({t,u0:Math.min(U(a),U(b)),u1:Math.max(U(a),U(b)),v0:Math.min(V(c),V(d)),v1:Math.max(V(c),V(d)),lit:false,pc:pint(),...x});
  sala("bed",0,a1,0,dm);sala("liv",a1,a2,0,dm);sala("bed",a2,w,0,dm);
  sala("bat",0,ba,dm,dp);sala("kit",ba,e0,dm,dp);sala("liv",e0,a2,dm,dp,{fn:torreRecibidor});sala("bed",a2,w,dm,dp,{kids:1});
  const pu=(a,ancho,x)=>({c:U(a),w:ancho,...x}),pv=(d,ancho,x)=>({c:V(d),w:ancho,...x});
  const horiz=(d,a,b,doors)=>L.parts.push({o:"u",at:V(d),a0:Math.min(U(a),U(b)),a1:Math.max(U(a),U(b)),doors});
  const vert=(a,c,d,doors)=>L.parts.push({o:"v",at:U(a),a0:Math.min(V(c),V(d)),a1:Math.max(V(c),V(d)),doors});
  horiz(dm,0,w,[pu(ba*0.5,0.95),pu((e0+a2)/2,2.6,{arch:1,h:2.6})]);
  vert(a1,0,dm,[pv(4.9,1.05)]);vert(a2,0,dm,[pv(4.9,1.05)]);
  vert(ba,dm,dp);vert(e0,dm,dp,[pv(8.2,1.05)]);vert(a2,dm,dp,[pv(8.6,1.05)]);
  return {a1,a2,pa};
}
function planTorre(){
  const R=aRand(41507),W=44,D=26,[p0,p1]=TORRE.PAS;
  const b={W,D,tk:0.55,cx:TW.x,cz:TW.z,face:"s",seed:41507,kind:"torre",lv:[],op:[],flights:[],plates:[],rails:[],libres:[],roof:{t:"gable"},gen:torreDetalle,top:TW.NF*TW.FH+0.35,wtop:TW.NF*TW.FH+1.55,
    ext:{mat:"stuc",col:C3(0x9d978a),pl:C3(0x5c5953)}};
  const sala=(L,t,u0,u1,v0,v1,x)=>L.rooms.push({t,u0,u1,v0,v1,lit:false,pc:0xd9d4c6,...x});
  // vestíbulo: hall central, dos pasos a las entradas laterales y cuatro recintos de servicio
  const L0={y:0.02,ch:TORRE.CH0,fh:TW.FH+0.33,holes:[],blk:[],rooms:[],parts:[]};b.lv.push(L0);
  sala(L0,"lobby",8,36,0,D,{fn:torreVestibulo,big:1});
  for(const s of [0,1]){
    const u0=s?36:0,u1=s?44:8,uu=s?36:8;
    sala(L0,"hall",u0,u1,9.5,16.5,{fn:torreNada});sala(L0,s?"nave":"ofi",u0,u1,0,9.5);sala(L0,"ofi",u0,u1,16.5,D);
    L0.parts.push({o:"v",at:uu,a0:0,a1:9.5,doors:[{c:7.6,w:1.15,h:2.4}]},{o:"v",at:uu,a0:16.5,a1:D,doors:[{c:18.4,w:1.15,h:2.4}]},{o:"u",at:9.5,a0:u0,a1:u1},{o:"u",at:16.5,a0:u0,a1:u1});
  }
  opAdd(b,"b",0,17.5,26.5,0,4.43,"o");for(const s of "lr")opAdd(b,s,0,11,15,0,3.23,"o");
  for(const [a0,a1] of [[9.2,12.6],[13.2,16.6],[27.4,30.8],[31.4,34.8]])opAdd(b,"b",0,a0,a1,0.55,4.2,"s");
  for(const [a0,a1] of [[1.2,3.6],[4.4,6.8],[37.2,39.6],[40.4,42.8]])for(const s of "fb")opAdd(b,s,0,a0,a1,1,3.6,"w",{rj:1});
  for(const s of "lr")for(const [a0,a1] of [[2.4,4.8],[5.8,8.2],[18,20.4],[21.6,24]])opAdd(b,s,0,a0,a1,1,3.6,"w",{rj:1});
  // pisos 1 a 7
  for(let k=1;k<TW.NF;k++){
    const L={y:floorY(k)-0.15,ch:TORRE.CH,fh:TW.FH,holes:[],blk:[],rooms:[],parts:[]};b.lv.push(L);
    sala(L,"hall",0,W,p0,p1,{fn:torrePasillo});
    const deptos=[[19.6,10,a=>a,d=>d,"f",0],[19.6,10,a=>W-a,d=>d,"f",1],[22,11.2,a=>a,d=>D-d,"b",0],[22,11.2,a=>W-a,d=>D-d,"b",1]],puN=[],puS=[];
    for(const [w,pa,U,V,s,este] of deptos){
      const {a1,a2}=torreDepto(L,w,pa,U,V,R),op=(lado,a,c,y0,y1,t,x)=>opAdd(b,lado,k,Math.min(a,c),Math.max(a,c),y0,y1,t,x),lat=este?"r":"l";
      op(s,U(a1+0.9),U(a2-0.9),0.35,3.05,"s");                                  // ventanal del living
      op(s,U(a1/2-1.25),U(a1/2+1.25),0.95,3,"w");op(s,U((a2+w)/2-1.4),U((a2+w)/2+1.4),0.95,3,"w");
      op(lat,V(1.9),V(4.3),0.95,3,"w");op(lat,V(8.2),V(9.4),1.6,2.8,"w");       // dormitorio y baño por el costado
      (s==="f"?puN:puS).push({c:U(pa),w:1.3,h:2.35,ent:1});
    }
    L.parts.push({o:"u",at:p0,a0:0,a1:W,doors:puN},{o:"u",at:p1,a0:0,a1:W,doors:puS},{o:"v",at:19.6,a0:0,a1:p0},{o:"v",at:24.4,a0:0,a1:p0},{o:"v",at:22,a0:p1,a1:D});
    torreUsar(L,k);
    for(const s of "lr")opAdd(b,s,k,11.9,14.1,0.9,3,"w");
    b.libres[k]=CONFIG.avanzadas.torre.baterias.flatMap(q=>q.lugares).filter(l=>l.piso===k).map(l=>[torreU(l.x)-0.75,torreV(l.z)-0.75,torreU(l.x)+0.75,torreV(l.z)+0.75]); // donde puede haber una batería no van muebles
  }
  finishOps(b,R,false);
  for(const o of b.op)if(o.t!=="o"&&o.l>0){const r=R();o.br=r<0.13?2:r<0.36?1:0;if(o.t==="s"&&o.br===2)o.br=1;}
  // huella del incendio: piso 5, fachada sur, costado oriente
  for(const o of b.op)if(o.l===5&&o.s==="b"&&o.a0>29)o.br=1;
  return b;
}
/* ---- registro: se llama al final del mapa (maipu-ensamblado.js), para no correr el número de las puertas ni el azar de los demás ---- */
function torreRegistrar(){
  const b=TORRE.b=planTorre(),u=TORRE.u=duOf(b.cx,b.cz,b.W/2,b.D/2,true);u.blds.push(b);
  AS=ASTAT;ACH="@torre";setFr(b.cx,b.cz,b.W,b.D,b.face,0.15);ACM=[1,1,1];AIN=null;
  ACELL=u.id;lodShell(b,aRand(b.seed*7+3));
  ACELL=-1;detalleEdificio(b);torreFachada(b);torreAzotea(b);AGR=0;
  AS=null;ACH="";
}
/* ---- fachada: lo que se ve de lejos y de cerca ---- */
function torreFachada(b){
  const HOR=C3(0x8d8a83),HOR2=C3(0x6f6c66),LAD=C3(0xcdbfae),FE_=C3(0x23272c),PIE=C3(0x77726a),R=aRand(977),W=b.W,D=b.D,T=b.top,HO=[0.05,0.048,0.045];
  const EJES={f:[5.2,13.2,19.6,24.4,30.8,38.8],b:[5.8,14.7,22,29.3,38.2],l:[6.2,11.35,14.65,19.8],r:[6.2,11.35,14.65,19.8]};
  for(const s of "fblr"){
    const L=sideL(b,s),E=EJES[s];
    for(const a of E)sbx("conc",b,s,a-0.3,a+0.3,TW.FH,T+1.2,-0.34,0,HOR);                   // machones de piso a cielo
    sbx("conc",b,s,-0.35,L+0.35,TW.FH-0.28,TW.FH+0.12,-0.52,0,HOR2);                         // cornisa del zócalo
    const C=[0.9,...E,L-0.9];
    for(let k=1;k<TW.NF;k++){
      const y=floorY(k)-0.15;
      sbx("conc",b,s,-0.3,L+0.3,y-0.5,y-0.22,-0.42,0,HOR);                                   // losa a la vista
      for(let i=0;i+1<C.length;i++){const a0=C[i]+(i?0.32:0),a1=C[i+1]-(i+2<C.length?0.32:0);
        sbx("brick",b,s,a0,a1,y+3.45,y+4.95,-0.05,0,LAD);                                    // antepecho de ladrillo
        if(R()<0.5)manchaMuro(b,s,a0+0.1,a1-0.1,y+3.5,y+4.95,0,HO,-0.06);
        if(R()<0.2)manchaMuro(b,s,a0+0.2,Math.min(a1-0.2,a0+2.4),y+3.5,y+4.9,3,[0.2,0.18,0.16],-0.062);}
      for(const o of opsOf(b,s))if(o.l===k&&o.t==="s"){                                      // dintel y balcón
        sbx("conc",b,s,o.a0-0.1,o.a1+0.1,o.Y1+0.02,o.Y1+0.2,-0.12,0,HOR2);
        if((k+(o.a0>22?1:0))%2)continue;
        const a0=o.a0-0.5,a1=o.a1+0.5,yb=y-0.2;
        sbx("conc",b,s,a0,a1,yb,yb+0.24,-1.75,-0.3,HOR);
        const p=asp(b,s,a0,yb,-1.75),q=asp(b,s,a1,yb+0.24,0);acol(p[0],yb,Math.min(p[2],q[2]),q[0],yb+0.24,Math.max(p[2],q[2]));
        const roto=R()<0.35?a0+1+R()*2:1e9,yr=yb+0.24;                                        // a algunas barandas les falta un tramo
        for(const [c0,c1] of roto<1e8?[[a0,roto],[roto+1.7,a1]]:[[a0,a1]]){if(c1-c0<0.3)continue;
          sq("reja",b,s,[[c0,yr,-1.68],[c1,yr,-1.68],[c1,yr+0.98,-1.68],[c0,yr+0.98,-1.68]],FE_);sbx("met",b,s,c0,c1,yr+0.96,yr+1.02,-1.72,-1.64,FE_);
          for(let a=c0;a<=c1+0.01;a+=Math.max(0.5,(c1-c0)/3))sbx("met",b,s,a-0.025,a+0.025,yr,yr+0.98,-1.71,-1.65,FE_);}
        for(const a of [a0,a1]){sq("reja",b,s,[[a,yr,-1.68],[a,yr,-0.34],[a,yr+0.98,-0.34],[a,yr+0.98,-1.68]],FE_);sbx("met",b,s,a-0.03,a+0.03,yr+0.96,yr+1.02,-1.7,-0.34,FE_);}
        manchaMuro(b,s,a0+0.3,a1-0.3,yb-1.4,yb-0.3,0,HO,-0.063);
      }
    }
    // zócalo de piedra del primer piso, con pilastras
    const H=holesOf(b,s);AGR=1;wallF("conc",SDO[s],sideC(b,s)+(s==="f"||s==="l"?-0.08:0.08),0,L,0,TW.FH-0.28,H.map(h=>({...h,a0:h.a0-0.12,a1:h.a1+0.12,y1:h.y1+0.12})),PIE);AGR=0;
    for(const h of H)for(const [a0,a1,y0,y1] of [[h.a0-0.12,h.a0,h.y0,h.y1+0.12],[h.a1,h.a1+0.12,h.y0,h.y1+0.12],[h.a0,h.a1,h.y1,h.y1+0.12]])if(h.y0<3)sbx("met",b,s,a0,a1,y0,y1,-0.13,0,C3(0x3a342c));
  }
  // esquinas
  for(const u of [0,W])for(const v of [0,D])alb("conc",u-(u?0.62:0.5),0,v-(v?0.62:0.5),u+(u?0.5:0.62),T+1.5,v+(v?0.5:0.62),HOR);
  // incendio del piso 5
  {const y=floorY(5)-0.15;for(const o of opsOf(b,"b"))if(o.l===5&&o.a0>29)for(const q of [0,1])manchaMuro(b,"b",o.a0-0.5-q*0.4,o.a1+0.5+q*0.4,o.Y1-0.3,y+5+q*2.4,0,[0.02,0.02,0.02],-0.066-q*0.36);}
  // pórtico de acceso: marquesina con vigas, cuatro pilares y peldaño
  const ac=W/2;
  sbx("conc",b,"b",ac-9.8,ac+9.8,4.75,5.35,-5.4,-0.1,HOR);sbx("conc",b,"b",ac-10.1,ac+10.1,5.35,5.55,-5.7,-0.1,HOR2);sbx("met",b,"b",ac-10.12,ac+10.12,5.5,5.58,-5.74,-5.6,C3(0x3a342c));
  for(const x of [-8.8,-5.2,5.2,8.8]){sbx("conc",b,"b",ac+x-0.36,ac+x+0.36,0,4.6,-5.26,-4.54,HOR);sbx("conc",b,"b",ac+x-0.46,ac+x+0.46,0,0.5,-5.36,-4.44,HOR2);sbx("conc",b,"b",ac+x-0.2,ac+x+0.2,4.5,4.75,-5.2,-0.1,HOR2);}
  for(const a of [-6.8,0,6.8])sbx("met",b,"b",ac+a-0.6,ac+a+0.6,4.69,4.75,-3.4,-2.2,C3(0x4a4d50));
  for(let i=0;i<5;i++)manchaMuro(b,"b",ac-9.4+i*3.9,ac-6+i*3.9,4.78,5.34,0,HO,-5.42);
}
/* ---- azotea ---- */
function torreAzotea(b){
  const W=b.W,D=b.D,y=b.top,HOR=C3(0x9a968e),E=b.ext,GAL=C3(0x83888a),R=aRand(5150),FE_=C3(0x2a2c30),RUST=[0.3,0.17,0.09],DK=[0.06,0.058,0.055];
  const plano=(k,u,v,w,d,a,col,h,uv)=>{const c=Math.cos(a),s=Math.sin(a),P=(x,z)=>[u+x*c-z*s,y+h,v+x*s+z*c];lq(k,P(-w/2,d/2),P(w/2,d/2),P(w/2,-d/2),P(-w/2,-d/2),col,null,uv);};
  hq("memb",0,0,W,D,y,true,C3(0x8f8e88));
  for(let i=0;i<9;i++)alb("memb",0.3,y,1.2+i*2.95,W-0.3,y+0.012,1.32+i*2.95,C3(0x6c6b67));            // traslapos de la membrana
  // antepecho con coronación de hormigón
  wallF(E.mat,"+v",0.2,0.2,W-0.2,y,y+1.2,[],E.col);wallF(E.mat,"-v",D-0.2,0.2,W-0.2,y,y+1.2,[],E.col);wallF(E.mat,"+u",0.2,0.2,D-0.2,y,y+1.2,[],E.col);wallF(E.mat,"-u",W-0.2,0.2,D-0.2,y,y+1.2,[],E.col);
  for(const [a,c,d,e] of [[-0.1,-0.1,W+0.1,0.3],[-0.1,D-0.3,W+0.1,D+0.1],[-0.1,0.3,0.3,D-0.3],[W-0.3,0.3,W+0.1,D-0.3]])alb("conc",a,y+1.2,c,d,y+1.32,e,HOR);
  // pérgola de hormigón en los bordes norte y sur
  for(const v of [1.4,D-1.4]){
    for(const u of [0.6,11.2,22,32.8,43.4])alb("conc",u-0.3,y,v-0.3-(v<9?0.4:-0.4),u+0.3,y+4.2,v+0.3-(v<9?0.4:-0.4),HOR);
    for(const o of [-1.1,0,1.1])alb("conc",-0.5,y+4.2,v+o-0.16,W+0.5,y+4.6,v+o+0.16,HOR);
    for(let u=0.4;u<W;u+=1.35)if(R()>0.14)alb("wood",u-0.05,y+4.6,v-1.4,u+0.05,y+4.76,v+1.4,C3(0x6a5644));
  }
  // sala de máquinas del ascensor: ladrillo, alero, puerta de fierro y celosías
  alb("brick",1.8,y,10.4,6.2,y+3.8,15.6,C3(0xd8ccc0),8);alb("conc",1.5,y+3.8,10.1,6.5,y+4.1,15.9,HOR);
  alb("met",6.2,y,12.4,6.28,y+2.3,13.6,C3(0x4a5a5e));alb("met",6.2,y,12.3,6.31,y+2.4,12.4,FE_);alb("met",6.2,y,13.6,6.31,y+2.4,13.7,FE_);alb("met",6.2,y+2.3,12.3,6.31,y+2.4,13.7,FE_);alb("cromo",6.28,y+1.05,13.36,6.36,y+1.12,13.5,GAL);
  for(const v of [10.39,15.61])for(let k=0;k<7;k++)alb("met",3,y+2+k*0.16,v-0.05,5,y+2.06+k*0.16,v+0.05,FE_);
  lq("mugre",[6.215,y,15.4],[6.215,y,10.6],[6.215,y+3.7,10.6],[6.215,y+3.7,15.4],DK,null,celdaUV(1,2));
  // helipuerto: pintura vieja sobre la membrana
  const PIN=C3(0xb9ad84),cu=28.5,cv=13;
  alb("conc",cu-6.8,y,cv-6.8,cu+6.8,y+0.03,cv+6.8,C3(0x6c6b68));
  for(let i=0;i<32;i++){if(R()<0.16)continue;const a=(i+0.5)/32*6.2832;plano("pint",cu+Math.cos(a)*5.8,cv+Math.sin(a)*5.8,0.34,1.12,a,PIN,0.04);}
  for(const [u,v,w,d] of [[-1.7,0,0.7,5.6],[1.7,0,0.7,5.6],[0,0,2.7,0.7]])plano("pint",cu+u,cv+v,w,d,0,PIN,0.04);
  for(const [u,v] of [[-6.4,-6.4],[6.4,-6.4],[-6.4,6.4],[6.4,6.4]]){acylL("met",cu+u,y,cv+v,0.16,0.22,10,FE_,true);acylL("lac",cu+u,y+0.22,cv+v,0.11,0.1,10,C3(0xc08a3c),true);}
  // agua estancada, óxido y mugre
  for(let i=0;i<26;i++){const w=1.6+R()*3.4;plano("mugre",2+R()*(W-4),2+R()*(D-4),w,w*(0.6+R()*0.5),R()*6.28,R()<0.25?RUST:DK,0.045+i*0.0006,celdaUV(R()<0.6?3:1,2));}
  // ductos: de los equipos a la sala de máquinas
  const ducto=P=>{for(let i=0;i+1<P.length;i++)aseg("zinc",[P[i][0],y+0.45,P[i][1]],[P[i+1][0],y+0.45,P[i+1][1]],0.5,GAL);for(const [u,v] of P)alb("met",u-0.29,y,v-0.29,u+0.29,y+0.74,v+0.29,cmul(GAL,0.85));};
  ducto([[16.2,3.8],[8,3.8],[8,11.2],[6.4,11.2]]);ducto([[12.2,22.2],[8,22.2],[8,14.8],[6.4,14.8]]);
  for(const [u,v] of [[19,7],[20.2,18.6],[38.6,4.2],[37,21.6],[10.5,16.6]]){acylL("met",u,y,v,0.12,0.6,10,GAL);acylL("met",u,y+0.6,v,0.27,0.12,10,cmul(GAL,0.8),true);}
}
// equipaje que no cupo en el último helicóptero: en la fila del ascensor y junto al helipuerto (x, alto, z, giro)
const TORRE_MALETAS=[[-2.9,0.17,-8.6,1.5],[-2.9,0.17,-6.2,1.7],[-2.4,TW.NF*TW.FH+0.5,3.4,-1.2]];
/* ---- piezas de Blender repartidas por el edificio (modelos/prop_<id>.glb): una sola malla repetida por modelo ---- */
function torrePiezas(){
  const L=[],C=(id,dx,y,dz,giro)=>L.push([id,TW.x+dx,y,TW.z+dz,giro||0]),T=TW.NF*TW.FH+0.5;
  C("ascensor",0,0.17,-12.32);C("buzones",-9.4,0.17,-12.28);C("redhumeda",8.6,0.17,-12.34);for(const q of TORRE_MALETAS)C("maletas",...q);
  for(let k=1;k<TW.NF;k++){const F=floorY(k),s=k%2?1:-1;C("ascensor",0,F,-1.47);C("redhumeda",s*5,F,1.48,Math.PI);if(k%3&&!TORRE_USOS[k])C("maletas",-s*(15.6+k%3),F,-s*0.75,k*1.3);}
  for(const [x,z] of [[-4,-10.2],[4,-10.2],[-8,10.2]])C("clima",x,T,z,z>0?Math.PI:0);
  C("estanque",-11.5,T,-9.4,Math.PI);
  return L;
}
function torreArmarPiezas(){
  const G=TORRE.mallas=new THREE.Group(),por={},m=new THREE.Matrix4();
  for(const q of torrePiezas())(por[q[0]]||(por[q[0]]=[])).push(q);
  for(const id in por){
    if(!hasModel("prop_"+id))continue;
    const g=glbGeometry("prop_"+id),M=new THREE.InstancedMesh(g,matPiel(g,false),por[id].length);
    por[id].forEach((q,i)=>M.setMatrixAt(i,m.makeRotationY(q[4]).setPosition(q[1],q[2],q[3])));
    M.castShadow=id==="clima"||id==="estanque";M.receiveShadow=true;M.frustumCulled=false;M.name=id;G.add(conLOD(M));
  }
  G.add(torreLetreros());scene.add(G);
}
/* ---- qué pisos se dibujan: el interior del piso donde uno está, y de ese piso la mitad más cercana; en los demás, el vidrio con interior simulado ---- */
function torreVer(){
  const u=TORRE.u,C=camera.position,dentro=Math.abs(C.x-TW.x)<22&&Math.abs(C.z-TW.z)<13,p=C.y<5.4?0:Math.round((C.y-2.2)/TW.FH),lejos=Math.hypot(C.x-TW.x,C.z-TW.z);
  if(!TORRE.mallas&&lejos<160)torreArmarPiezas();
  if(TORRE.mallas){TORRE.mallas.visible=lejos<160;for(const M of TORRE.mallas.children)M.visible=M.name==="clima"||M.name==="estanque"||(M.name==="letreros"?dentro&&p<TW.NF:lejos<30);}
  if(!u||u.st!==2||!u.meshes){TORRE.ve="";return;}
  const du=C.x-TW.x,ve=p+(dentro?"d":"a")+(du<8?"o":"")+(du>-8?"e":"");if(TORRE.ve===ve)return;TORRE.ve=ve;
  for(const M of u.meshes){const c=M.userData.ch;if(!c)continue;const k=parseInt(c.slice(2)),la=c[c.length-1],si=dentro?k===p&&(la!=="o"&&la!=="e"||ve.includes(la)):k===0;M.visible=c[1]==="p"?si:!si&&!dentro;}
}
/* ---- detalle de cerca: se arma de a poco, como el de todos los edificios (arquitectura-unidades.js) ---- */
function* torreDetalle(b){
  const R=aRand(b.seed*13+5),pon=k=>{ACH=k;setFr(b.cx,b.cz,b.W,b.D,b.face,0.15);};
  pon("");ACM=[1,1,1];AIN=null;AGR=0;detShell(b,R);yield;
  for(let li=0;li<b.lv.length;li++){
    pon(li?"@f1":"@f0");for(const o of b.op)if(o.l===li&&(o.t==="w"||o.t==="s")&&o.br!==2)glassFake(b,o,o.Y0,o.Y1,o.a0,o.a1,0.08);
    for(const r of b.lv[li].rooms){pon("@p"+li+(li&&r.t!=="hall"?r.u1<=22.1?"o":"e":""));roomBuild(b,li,r,R);yield;}
    pon("@p"+li);partitions(b,li,R);yield;
  }
  ACH="";ACM=[1,1,1];AIN=null;
}
function torreNada(){}
// manchas de humedad y hollín sobre un muro interior de norte (dir 1) o sur (dir -1)
function torreManchas(I,lv,R,n){
  for(let i=0;i<n;i++){const s=R()<0.5,w=1+R()*2,u=I.u0+0.2+R()*Math.max(0.1,I.u1-I.u0-w-0.4),v=s?I.v0+0.02:I.v1-0.02,h=0.9+R()*1.5,ab=R()<0.5,y0=lv.y+(ab?0.1:lv.ch-h),c=R()<0.25?3:ab?1:0;
    if(RMI.wins[s?0:1].some(q=>{const a=s?u-I.u0:I.u1-u-w;return q[1]>a&&q[0]<a+w;}))continue;
    if(RMI.blk.some(q=>q[1]<v+0.3&&q[3]>v-0.3&&q[0]<u+w&&q[2]>u))continue;
    lq("mugre",[u,y0,v],[u+w,y0,v],[u+w,y0+h,v],[u,y0+h,v],[0.16,0.14,0.12],null,celdaUV(c,2));}
}
function torrePasillo(b,li,r,I,R){
  const lv=b.lv[li],V0=I.v0,V1=I.v1;
  RMI.blk.push([19.5,V0,24.5,V1]); // frente al ascensor, despejado
  // zócalo alto gastado, pasamanos de madera y placas de cada puerta
  for(const [s,c] of [["+v",V0+0.006],["-v",V1-0.006]]){
    const H=edgeSegs(b,li,r,I,s==="+v"?0:1).H.map(h=>({...h,a0:h.a0-0.1,a1:h.a1+0.1}));if(s==="+v")H.push({a0:20.8,a1:23.2,y0:lv.y,y1:lv.y+3});
    wallF("stuc",s,c,I.u0,I.u1,lv.y+0.09,lv.y+1.1,H,C3(TORRE_USOS[li]?TORRE_USOS[li].zoc:0x7d8a7e));
    for(const q of rectMinus(I.u0,I.u1,lv.y+1.1,lv.y+1.18,H))alb("wood",q[0],q[2],Math.min(c,c+(s==="+v"?0.05:-0.05)),q[1],q[3],Math.max(c,c+(s==="+v"?0.05:-0.05)),C3(0x6a4c34));
  }
  for(const p of lv.parts)if(p.o==="u"&&p.doors)for(const d of p.doors)if(d.ent){const n=p.at<13,v=n?V0+0.01:V1-0.01;
    alb("cromo",d.c+0.95,lv.y+1.6,Math.min(v,v+(n?0.02:-0.02)),d.c+1.25,lv.y+1.78,Math.max(v,v+(n?0.02:-0.02)),C3(0xb8a878));if(!TORRE_USOS[li])alb("fab",d.c-0.6,lv.y,n?V0+0.1:V1-0.7,d.c+0.6,lv.y+0.02,n?V0+0.7:V1-0.1,C3(pk2(R,[0x5a4434,0x4a4a44,0x6a3a30])));}
  torreManchas(I,lv,R,11);
  for(let i=0;i<3;i++){const u=3+i*15+R()*6,w=4.5;const J={u0:Math.max(I.u0,u-w),u1:Math.min(I.u1,u+w),v0:I.v0,v1:I.v1};roomRuins(J,lv,R);}
  for(const s of [2,3])onWall(s,0.5,0.5,1.2,0.1,()=>fPlant(1.2,R,true,0.25,0,0.25));
}
// entrada del departamento: comedor para cuatro, perchero y espejo
function torreRecibidor(b,li,r,I,R){
  const lv=b.lv[li],T=C3(pk2(R,APAL.wood)),F=C3(pk2(R,APAL.fab));
  for(let i=0;i<40;i++){const u=I.u0+0.8+R()*(I.u1-I.u0-3),v=I.v0+0.9+R()*(I.v1-I.v0-2.7),f=[u-0.5,v-0.6,u+1.9,v+1.45];if(!rFree(f))continue;RMI.blk.push(f);
    PF={ou:u,ov:v,k:0};fTable(1.4,0.85,0.75,T,T,R);
    for(const [x,z,k] of [[0.25,-0.5,0],[0.72,-0.5,0],[1.15,1.35,2],[0.68,1.35,2]]){if(R()<0.25)continue;PF={ou:u+x,ov:v+z,k};fChair(T,F);}break;}
  for(const s of sidesByLen(R))if(onWall(s,1.1,0.36,0.9,null,(w,d)=>fCabinet(w,0.85,d,C3(pk2(R,[0xd8d0c0,0x6a5040,0x8a9088])))))break;
  for(const s of sidesByLen(R))if(onWall(s,1,0.33,1.82,null,w=>fShelf(w,R)))break;
  for(const s of sidesByLen(R))if(cornerOn(s,0.5,1.3,()=>fPlant(1.1,R,true,0.25,0,0.25)))break;
  torreManchas(I,lv,R,2);
}
function torreVestibulo(b,li,r,I,R){
  const lv=b.lv[li],y=lv.y,HOR=C3(0x9a968e),MAD=C3(0x7a5638),MAR=C3(0xd8d2c6),F=C3(0x5a4a40),T=C3(0x4a3426),pone=(u,v,k,w,d,fn)=>{PF={ou:u,ov:v,k};RMI.blk.push(pfoot(PF,w,d));fn(w,d);};
  PY=y;
  // mesón de recepción (la caja que choca está en maipu-torre.js)
  PF={ou:17.5,ov:15.4,k:0};
  RB("dark",0.1,0,0.1,8.9,0.1,1.1,0.004,C3(0x1c1a18));RB("wlat",0,0.1,0.04,9,1.02,1.16,0.02,MAD);RB("marmol",-0.1,1.02,-0.06,9.1,1.1,1.26,0.02,MAR);
  for(let i=0;i<6;i++)RB("cromo",0.75+i*1.5,0.14,1.16,0.79+i*1.5,0.98,1.175,0.003,C3(0x8a7a58),{n:1});
  RMI.blk.push([17,14,27,17.2]);for(const u of [19.6,24.2]){PF={ou:u,ov:14.2,k:0};fOChair(C3(0x2e3034));}
  // pilares revestidos
  for(const [u,v] of [[10,9],[34,9],[10,18],[34,18]]){alb("marmol",u-0.62,y,v-0.62,u+0.62,y+2.7,v+0.62,MAR);alb("conc",u-0.58,y+2.7,v-0.58,u+0.58,y+lv.ch,v+0.58,HOR);alb("met",u-0.65,y+2.66,v-0.65,u+0.65,y+2.74,v+0.65,C3(0x6a5c40));alb("dark",u-0.64,y,v-0.64,u+0.64,y+0.14,v+0.64,C3(0x1c1a18));RMI.blk.push([u-0.7,v-0.7,u+0.7,v+0.7]);}
  // revestimiento de madera tras el tablero y los buzones, y vigas a la vista
  for(const [a0,a1] of [[8.8,20.6],[23.4,35.2]])wallF("wlat","+v",I.v0+0.012,a0,a1,y+0.1,y+3.2,[],C3(0xa48464));
  alb("wood",8.8,y+3.2,I.v0,20.6,y+3.28,I.v0+0.07,C3(0x5a3e2a));alb("wood",23.4,y+3.2,I.v0,35.2,y+3.28,I.v0+0.07,C3(0x5a3e2a));
  for(const v of [4.5,9,13.5,18,22.5])alb("conc",I.u0,y+lv.ch-0.42,v-0.2,I.u1,y+lv.ch,v+0.2,HOR);
  // dos salas de espera
  for(const s of [-1,1]){const u=22+s*9.2;
    PF={ou:u-1.7,ov:19.6,k:0};fRug(3.4,2.6,F,R);
    pone(u-1.05,18.9,0,2.1,0.9,(w,d)=>fSofa(w,d,F,R));pone(u+1.05,22.9,2,2.1,0.9,(w,d)=>fSofa(w,d,F,R));pone(u-0.55,20.6,0,1.1,0.6,(w,d)=>fTable(w,d,0.42,T,T,R));
    pone(u+s*2.9,20.4,s>0?1:3,0.8,0.8,()=>fArmchair(F,R));pone(u-s*2.6-0.25,24.6,0,0.5,0.5,()=>fPlant(1.5,R,true,0.25,0,0.25));}
  for(const u of [9,34.4])pone(u,1,0,0.5,0.5,()=>fPlant(1.6,R,true,0.25,0,0.25));
  pone(27,0.25,0,0.1,0.1,torreNada);
  for(const [u,v] of [[14.2,13.4],[27.6,9.6]])pone(u,v,0,1.8,0.5,(w,d)=>fBench(w,d));
  torreControl(y);
  // ruina: cielo caído, polvo, papeles
  RMI.blk.push([18.6,2,20.5,8.4],[16.6,0,27.6,5],[17.4,20,26.6,26]);
  torreManchas(I,lv,R,9);
  for(const [a,c] of [[8.5,1],[26,2],[9,12],[27,17]])roomRuins({u0:a,u1:a+8.5,v0:c,v1:c+8},lv,R);
  for(let i=0;i<9;i++){const u=I.u0+1.5+R()*25,v=I.v0+1.5+R()*22,a=R()*6.28;if(!rFree([u-0.5,v-0.5,u+0.5,v+0.5]))continue;lrb("pint",u,y+0.012+i*0.002,v,0.6+R()*0.5,0.03,0.5+R()*0.4,a,C3(0xb8b4aa));}
}
