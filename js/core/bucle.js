/* Cyber-Vet · js/core/bucle.js — inicio de la campaña, mochila, teclas globales y bucle principal (va al final).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Bucle ================= */
let last=performance.now(),acc=0;const FIX=1/60;const PS={x:0,y:0,z:0},IP={x:0,y:0,z:0};
const backpackView={
  panel:$("backpack"),title:$("backpackTitle"),items:$("backpackItems"),
  workshop:$("backpackWorkshop"),recipes:$("backpackRecipes")
};
backpack=createMetroBackpack(st,hpMax,enMax,toast,backpackView);
function openBackpack(atBench=false){
  if(!campaign?.active()||paused||campaign.complete)return;
  paused=true;
  mouseL=false;
  for(const key in keys)keys[key]=false;
  for(const key in pressedK)delete pressedK[key];
  if(locked())document.exitPointerLock();
  backpack.open(atBench);
  $("backpackClose").focus();
}
function closeBackpack(){
  if(backpackView.panel.hidden)return;
  backpack.close();
  paused=false;
  if(!TOUCHDEV)lockPtr();
}
$("backpackOpen").addEventListener("click",()=>openBackpack());
$("backpackClose").addEventListener("click",closeBackpack);
addEventListener("keydown",e=>{
  if(e.repeat||!campaign?.active()||campaign.complete)return;
  if(e.code==="KeyI"||e.code==="Escape"&&!backpackView.panel.hidden){
    e.preventDefault();
    if(backpackView.panel.hidden)openBackpack();else closeBackpack();
  }else if(e.code==="KeyH"&&!paused){
    backpack.use("medkit");
  }
});
campaign=createMetroCampaign({
  THREE,scene,st,enemies,moveEnemy,hurt,removeEnemy,hpMax,toast,respawnAt,
  enterArena(group){
    const retained=new Set([group,ambL,hemiL,player,dog,rain,camera,nova,
      pMesh,...shots.map(s=>s.m),...ebolts.map(b=>b.m)]);
    for(const model of scene.children.slice())if(!retained.has(model))scene.remove(model);
    scene.fog.color.setHex(FOG);scene.fog.density=.012;
    scene.background.setHex(FOG);
    $("bmh").textContent="M · cerrar mapa";
  },
  clearCombat(resetUse=true){
    for(const shot of [...shots,...ebolts]){shot.a=false;shot.m.visible=false;}
    charge=null;novaT=0;nova.visible=false;zClearCorpses();ZA.clear();
    if(resetUse)useCur=null;
  },
  finish(deaths){
    paused=true;
    if(document.pointerLockElement)document.exitPointerLock();
    $("campaignResult").textContent="Llegaste a Vicente Valdés · "+deaths+" reapariciones";
    $("campaignEnd").hidden=false;
  },
  heading:$("campaignStation"),status:$("campaignStatus"),objective:$("campaignObjective"),
  mm:mmc,map:bmx,backpack,openBackpack
});
$("campaignReplay").addEventListener("click",()=>location.reload());
window.__cv={campaign,backpack,DUS,ALODM,updArq,dog,st,prog,enemies,P,addXP,trySkill,boxes,cam,spawnEnemy,scene,camera,legL,legR,FL,player,CJ,TJ,renderer,CAMPS,INTR,USE,ANX,FIRES,BEAMS,MR};
function frame(now){
  requestAnimationFrame(frame);
  let dt=(now-last)/1000;last=now;if(dt>0.1)dt=0.1;
  const inp=readInput();
  if(started&&!paused){
    acc+=dt;let first=true,n=0;
    while(acc>=FIX&&n<6){PS.x=st.x;PS.y=st.y;PS.z=st.z;const i2=first?inp:Object.assign({},inp,{jumpPressed:false,slidePressed:false,reset:false});physics(FIX,i2);first=false;acc-=FIX;n++;}
    if(n===6)acc=0;
    if(!panel.classList.contains("on")){if(inp.s1)trySkill(0);if(inp.s2)trySkill(1);if(inp.s3)trySkill(2);if(inp.s4)trySkill(3);}
    updCombat(dt);campaign.update(dt);
  }
  {const al=started&&!paused?clamp(acc/FIX,0,1):1,jx=st.x-PS.x,jy=st.y-PS.y,jz=st.z-PS.z;
   if(jx*jx+jy*jy+jz*jz>9||PS.x===0&&PS.z===0){IP.x=st.x;IP.y=st.y;IP.z=st.z;}else{IP.x=PS.x+jx*al;IP.y=PS.y+jy*al;IP.z=PS.z+jz*al;}}
  if(campaign.active()){gunM.visible=backpack.armed;fpGun.visible=FP&&backpack.armed;}
  animate(dt,inp);updCamera(dt,inp);updParts(dt);updAmbient(dt);updPopups(dt);hud(dt);
  if(!campaign?.arena())updArq(dt);renderPost(dt);
}
requestAnimationFrame(frame);
