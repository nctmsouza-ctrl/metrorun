/* Metrorunners · js/mundo/maipu-templo.js — arma el Templo Votivo de Maipú en el mapa real (?prueba=real): suelo del recinto
   y, por partes, todo lo demás. maipuReal() llama a maipuTemplo(). Script clásico. */
"use strict";
// suelo del recinto: tierra y pasto a la altura de las veredas, con su solera; las calles vecinas quedan afuera
function tvRecinto(){
  const Y=TV_S;tvMundo(()=>tvZona("exp",()=>{for(const [x0,x1,z0,z1] of TEMPLO_DATOS.recinto){
    addBox((x0+x1)/2,0,(z0+z1)/2,x1-x0,Y,z1-z0,"f");if(SIN_DIBUJO)continue;
    const n=Math.max(1,Math.round((x1-x0)/30));
    for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n;tvCaraW("PAS",[[a,Y,z0],[b,Y,z0],[b,Y,z1],[a,Y,z1]],TVC.PAS,{n:[0,1,0]});}
    for(const [p,q,k] of [[[x0,z0],[x1,z0],[0,0,-1]],[[x0,z1],[x1,z1],[0,0,1]],[[x0,z0],[x0,z1],[-1,0,0]],[[x1,z0],[x1,z1],[1,0,0]]])tvCaraW("LIS",[[p[0],0,p[1]],[q[0],0,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]]],TVC.CR2,{n:k});}}));
}
function maipuTemplo(){
  const t0=performance.now();tvMateriales();
  tvRecinto();
  tvPlataforma();tvAbside();tvAmbos(tvBrazo);tvCrucero();tvMantos();tvAmbos(tvIntermedio);tvAmbos(tvAla);
  tvTorreBase();tvCoro();tvMirador();tvCampanario();tvNave();tvExplanada();tvMundo(tvRejas);tvRutas();tvSolido();
  tvMallas();tvMallas.ms=performance.now()-t0;
}
