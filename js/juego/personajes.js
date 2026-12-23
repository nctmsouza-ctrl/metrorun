/* Metrorunners · js/juego/personajes.js — esqueleto del jugador y del perro.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const voxMat=new THREE.MeshLambertMaterial({vertexColors:true,color:0xe4e4e4});
/* ---- esqueleto del jugador ---- */
// arma un cuerpo completo: el del jugador de este PC y, en red, uno por cada compañero. Aquí solo van los huesos (grupos);
// las mallas las pone vestirCuerpo (personajes-redondos.js) según la vocación, y se pueden cambiar después con la misma función.
// CJ/TJ: ángulos actuales y buscados · FL: pies apoyados · los usa personajes-anim.js (antes de animarlo hay que pasar por iniciarPose)
function crearCuerpo(voc){
  const G=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);p.add(g);return g;};
  const player=new THREE.Group();player.rotation.order="YXZ"; // primero se inclina y después gira: tendido, queda hacia donde miraba
  const flipG=G(player,0,0.86,0),rig=G(flipG,0,-0.86,0),hips=G(rig,0,H0,0),kitM=G(hips,-8.4*V,-1.5*V,0);
  function mkLeg(sx){const th=G(hips,sx*3.5*V,0,0),kn=G(th,0,-16*V,0),an=G(kn,0,-15*V,0),to=G(an,0,-1*V,-5*V);return {th,kn,an,to};}
  const legL=mkLeg(-1),legR=mkLeg(1);
  const spine=G(hips,0,3*V,0),coatG=G(hips,0,1*V,3.5*V),chest=G(spine,0,7*V,0),packG=G(chest,0,6*V,6*V),antG=G(packG,5.5*V,5*V,4.2*V),arcoG=G(packG);
  const neck=G(chest,0,11*V,0),head=G(neck,0,3*V,0),hairG=G(head,0,10.8*V,5.2*V);
  function mkArm(sx){const sh=G(chest,sx*8.2*V,8.5*V,0),el=G(sh,0,-11*V,0),wr=G(el,0,-11*V,0);return {sh,el,wr};}
  const armL=mkArm(-1),armR=mkArm(1),gunM=G(armR.wr);
  return contactoAnota(vestirCuerpo({player,flipG,rig,hips,kitM,legL,legR,spine,coatG,chest,packG,antG,arcoG,neck,head,hairG,armL,armR,gunM,piel:[],
    CJ:{},TJ:{},animT:0,hipY:H0,FL:{L:{lock:null,w:0},R:{lock:null,w:0}}},voc||PR.vocLocal()));
}
const CUERPO=crearCuerpo(),{player,hips,legL,legR,CJ,TJ,FL}=CUERPO;scene.add(player);
// van en un grupo aparte que sigue al personaje: si se apagaran con él (al recibir un golpe parpadea, al apuntar se esconde) cambiaría el número de luces
// y la tarjeta rehace todos los materiales: el juego se congelaba varios segundos con el primer golpe
const pluces=new THREE.Group();pluces.rotation.order=player.rotation.order;
const pglow=new THREE.PointLight(0x9fe4ff,0.22,9,1.35);pglow.position.set(0,2.1,1.6);pluces.add(pglow);
const pfill=new THREE.PointLight(0xffd6f0,0.16,6.5,1.45);pfill.position.set(0,1.75,-1.6);pluces.add(pfill);
function lucesSiguen(){if(player.parent&&pluces.parent!==player.parent)player.parent.add(pluces);pluces.position.copy(player.position);pluces.rotation.copy(player.rotation);}lucesSiguen();
/* ---- perro ---- */
const dog=new THREE.Group();scene.add(dog);
// cuerpo de perro sobre un grupo: lo usan el del Veterinario y los de la jauría (habilidades-vista.js)
function perroCuerpo(raiz){
  const dB=new THREE.Group();raiz.add(dB);
  const dHeadG=new THREE.Group();dHeadG.position.set(0,6.4*V2,-7.2*V2);dB.add(dHeadG);
  const dTailG=new THREE.Group();dTailG.position.set(0,9*V2,5*V2);dTailG.rotation.x=-0.7;dB.add(dTailG);
  const dL=[];
  for(const [lx,lz] of [[-2,-3.3],[2,-3.3],[-2,3.3],[2,3.3]]){
    const up=new THREE.Group();up.position.set(lx*V2,6*V2,lz*V2);dB.add(up);
    const lo=new THREE.Group();lo.position.y=-3*V2;up.add(lo);dL.push({up,lo});}
  PR.vestirPerro(dB,dHeadG,dTailG,dL);
  return {dB,dHeadG,dTailG,dL};
}
const {dB,dHeadG,dTailG,dL}=perroCuerpo(dog);
const dg={ph:0,sp:0,px:0,pz:0,t:0,idle:0,sit:0,yr:0,pyaw:0,vx:0,vz:0,gY:0,vy:0,grounded:true,hop:0,pAir:false};
