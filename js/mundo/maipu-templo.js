/* Metrorunners · js/mundo/maipu-templo.js — arma el Templo Votivo de Maipú en el mapa real (?prueba=real): suelo del recinto,
   la silueta que se adivina de lejos y, por partes, todo lo demás. maipuReal() llama a maipuTemplo(). Script clásico. */
"use strict";
// suelo del recinto: tierra y pasto a la altura de las veredas, con su solera; las calles vecinas quedan afuera
function tvRecinto(){
  const Y=TV_S;tvMundo(()=>tvZona("exp",()=>{for(const [x0,x1,z0,z1] of TEMPLO_DATOS.recinto){
    addBox((x0+x1)/2,0,(z0+z1)/2,x1-x0,Y,z1-z0,"f");if(SIN_DIBUJO)continue;
    const n=Math.max(1,Math.round((x1-x0)/30));
    for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n;tvCaraW("PAS",[[a,Y,z0],[b,Y,z0],[b,Y,z1],[a,Y,z1]],TVC.PAS,{n:[0,1,0]});}
    for(const [p,q,k] of [[[x0,z0],[x1,z0],[0,0,-1]],[[x0,z1],[x1,z1],[0,0,1]],[[x0,z0],[x0,z1],[-1,0,0]],[[x1,z0],[x1,z1],[1,0,0]]])tvCaraW("LIS",[[p[0],0,p[1]],[q[0],0,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]]],TVC.CR2,{n:k});}}));
}
// silueta lejana: los mismos volúmenes con pocas caras; se apaga al encenderse el templo de verdad
function tvLejos(){
  if(SIN_DIBUJO)return;const O={nc:true,nr:true},T=TVH.TIERRA,S="SIL",C=TVC.SIL;
  tvZona("lejos",()=>{
    const esp=P=>[...P.slice(1).reverse().map(p=>[p[0],-p[1]]),...P];
    tvPrisma(S,esp([...tvArco(26.4,Math.PI,Math.PI/2+0.375,6,[26.4,0]),[30,26]]),T,7.2,C,{...O,mt:"COB",ct:TVC.COB});
    tvPrisma(S,esp([...tvArco(21.7,Math.PI,Math.PI/2+0.146,6,[27.75,0]),[32,17]]),7.2,12.3,C,{...O,mt:"COB",ct:TVC.COB});
    tvPrisma(S,[[28.8,-17.6],[49,-17.6],[49,17.6],[28.8,17.6]],T,23.9,C,{...O,mt:"COB",ct:TVC.COB});
    tvAmbos(()=>{tvCil(S,31,33.2,6.2,T,15,C,{...O,n:8});tvPrisma(S,[[28,17],[42,17],[40,29],[27,29]],T,15,C,{...O});
      tvPrisma(S,[[43.9,17.8],[43.9,0],[78,0],[78,18],[75,31],[69.5,30.6]],T,16.2,C,O);
      TV_TER.forEach(([R,a,b,v])=>tvPrisma(S,[tvR(R,tvAng(R,12)),tvR(R,tvAng(R,v)),tvR(R-5,tvAng(R-5,v-2)),tvR(R-5,tvAng(R-5,10))],a,b,C,O));
      tvSup("COB",3,5,(s,t)=>{const R=35.9+25.2*t,a=tvCorta(R,TV_LIM),b=tvAng(R,tvInterp([[35,18.2],[60,27.4]],R)),q=tvR(R,a+(b-a)*s);return [q[0],q[1],tvHL(R)];},TVC.COB,{n:[0,1,0],uv:[13,30]});
      tvSup(S,1,5,(s,t)=>{const R=35.9+25.2*t,q=tvR(R,tvAng(R,tvInterp([[35,18.2],[60,27.4]],R)));return [q[0],q[1],s?tvHL(R):10];},C,{con:[50,5,18]});
      for(const [a,b,w] of [[0,34.1,18.4],[34.1,39.2,17.4],[39.2,44.2,16.7],[44.2,49.2,16],[49.2,54.2,15.3]])tvPrisma(S,tvRec(78.3,82.4,13,w),a,b,C,O);
      tvCil(S,84.4,11.5,3.3,T,56.4,C,{...O,n:10,r2:2.7});tvCil("COB",84.4,11.5,2.7,56.4,59.9,TVC.COB,{...O,n:10,r2:1.6});});
    tvPrisma(S,[[67.2,-14.2],[84,-14.8],[84,14.8],[67.2,14.2]],16,56.5,C,O);
    tvSup("COB",4,8,(s,t)=>{const R=35.9+18.3*t,a=tvCorta(R,TV_LIM),q=tvR(R,a*(2*s-1));return [q[0],q[1],tvHC(R)];},TVC.COB,{n:[-0.5,0.8,0],uv:[24,34]});
    tvAmbos(()=>tvSup(S,1,8,(s,t)=>{const R=35.9+18.3*t,q=tvR(R,tvCorta(R,TV_LIM));return [q[0],q[1],s?tvHC(R):15];},C,{con:[50,0,20]}));
    tvSup("COB",10,6,tvManto2(0),TVC.COB,{n:[-0.3,0.9,0],uv:[44,26]});
    tvCara("OSC",[[84.2,-6.2,19.6],[84.2,6.2,19.6],[84.2,6.2,45],[84.2,3.6,49.6],[84.2,-3.6,49.6],[84.2,-6.2,45]],0x2a3050,{n:[1,0,0]});
    tvPrisma(S,tvRec(84,89.9,-10.6,10.6),T,17,C,O);tvPrisma(S,tvRec(69.4,83.6,-9.2,9.2),56.5,63.6,C,O);tvPrisma(S,tvRec(70,80.8,-6.7,6.7),63.6,75.9,TVC.SI2,O);
    tvSup("COB",12,4,(s,t)=>{const r=[1,0.96,0.64,0.4,0.2][Math.round(t*4)],a=s*6.2832;return [75.4+5.6*r*Math.cos(a),6*r*Math.sin(a),[75.9,77.3,79.2,80.6,82.4][Math.round(t*4)]];},TVC.COB,{con:[75.4,0,76],uv:[38,9]});
    tvCaja(S,75.4,0,82,0.7,0.8,8,0,C,O);tvCaja(S,75.4,0,86.8,0.7,5.9,0.8,0,C,O);
  });
}
function maipuTemplo(){
  const t0=performance.now();tvMateriales();
  tvRecinto();tvLejos();
  tvPlataforma();tvAbside();tvAmbos(tvBrazo);tvCrucero();tvMantos();tvAmbos(tvIntermedio);tvAmbos(tvAla);
  tvTorreBase();tvCoro();tvMirador();tvCampanario();tvNave();tvExplanada();tvMundo(tvRejas);tvRutas();tvSolido();
  tvMallas();tvMallas.ms=performance.now()-t0;
}
