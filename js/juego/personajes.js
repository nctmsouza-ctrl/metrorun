/* Cyber-Vet · js/juego/personajes.js — constructor de mallas vóxel y esqueleto del jugador y perro.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
function voxGeo(part,v,ox,oy,oz,flat){
  const w=part.w,h=part.h,d=part.d,g=new Array(w*h*d);
  for(let z=0;z<d;z++)for(let y=0;y<h;y++)for(let x=0;x<w;x++)g[(z*h+y)*w+x]=part.f(x,y,z)||null;
  const has=(x,y,z)=>x>=0&&x<w&&y>=0&&y<h&&z>=0&&z<d&&g[(z*h+y)*w+x];
  const pos=[],nor=[],col=[],idx=[];let vi=0;
  for(let z=0;z<d;z++)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=g[(z*h+y)*w+x];if(!k)continue;const c=PAL[k]||[1,0,1];
    const nz=0.93+0.1*((((x*73856093)^(y*19349663)^(z*83492791))&255)/255);
    const bx0=(x-w/2)*v+ox,by0=(h-1-y)*v+oy,bz0=(z-d/2)*v+oz;
    for(const F of FACE_DEFS){if(has(x+F.g[0],y+F.g[1],z+F.g[2]))continue;
      const ax=F.n[0]?0:F.n[1]?1:2,t1=ax===0?1:0,t2=ax===2?1:2;
      for(const q of F.v){pos.push(bx0+q[0]*v,by0+q[1]*v,bz0+q[2]*v);nor.push(F.n[0],F.n[1],F.n[2]);
        let ao=1;if(!flat){const s1=q[t1]?1:-1,s2=q[t2]?1:-1,A=[0,0,0],B=[0,0,0];A[t1]=t1===1?-s1:s1;B[t2]=t2===1?-s2:s2;
          const bx=x+F.g[0],by=y+F.g[1],bz=z+F.g[2];
          const a=has(bx+A[0],by+A[1],bz+A[2])?1:0,b=has(bx+B[0],by+B[1],bz+B[2])?1:0,cc=has(bx+A[0]+B[0],
          by+A[1]+B[1],bz+A[2]+B[2])?1:0;
          const lvl=(a&&b)?0:3-(a+b+cc);ao=[0.46,0.66,0.84,1][lvl];}
        const sh=(flat?1.15:F.s*nz)*ao;col.push(Math.min(1,c[0]*sh),Math.min(1,c[1]*sh),Math.min(1,c[2]*sh));}
      idx.push(vi,vi+1,vi+2,vi,vi+2,vi+3);vi+=4;}}
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));
  geo.setAttribute("color",new THREE.Float32BufferAttribute(col,3));
  geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idx),1));return geo;}
const voxMat=new THREE.MeshLambertMaterial({vertexColors:true,color:0xe4e4e4});
function vox(part,v,ox,oy,oz){return new THREE.Mesh(voxGeo(part,v,ox||0,oy||0,oz||0),voxMat);}
// versión con contorno oscuro (tipo pixel-art) y piezas de neón a brillo pleno para destacar silueta en la oscuridad
const glowMat=new THREE.MeshBasicMaterial({vertexColors:true,color:0xffffff}),outMat=new THREE.MeshBasicMaterial({color:0x07030f,
side:THREE.BackSide});
function voxO(part,v,ox,oy,oz){ox=ox||0;oy=oy||0;oz=oz||0;const g=new THREE.Group(),W=part.w,H=part.h,D=part.d;
  const solid={w:W,h:H,d:D,f:(x,y,z)=>{const k=part.f(x,y,z);return k&&ACC.indexOf(k)<0?k:null;}};
  const acc={w:W,h:H,d:D,f:(x,y,z)=>{const k=part.f(x,y,z);return k&&ACC.indexOf(k)>=0?k:null;}};
  const m=new THREE.Mesh(voxGeo(solid,v,ox,oy,oz),voxMat);m.castShadow=true;m.receiveShadow=true;g.add(m);
  const ag=voxGeo(acc,v,ox,oy,oz,true);if(ag.index&&ag.index.count>0)g.add(new THREE.Mesh(ag,glowMat));
  const og=voxGeo(part,v,ox,oy,oz);og.computeBoundingBox();const bb=og.boundingBox,t=v*0.6;
  const sx=bb.max.x-bb.min.x,sy=bb.max.y-bb.min.y,sz=bb.max.z-bb.min.z,cx=(bb.max.x+bb.min.x)/2,
  cy=(bb.max.y+bb.min.y)/2,cz=(bb.max.z+bb.min.z)/2;
  const om=new THREE.Mesh(og,outMat);
  om.scale.set(1+2*t/sx,1+2*t/sy,1+2*t/sz);
  om.position.set(cx*(1-om.scale.x),cy*(1-om.scale.y),cz*(1-om.scale.z));
  g.add(om);
  return g;
  }
const CK=2,_cc=new Map();
function coarse(part){if(_cc.has(part))return _cc.get(part);
  const W=Math.ceil(part.w/CK),H=Math.ceil(part.h/CK),D=Math.ceil(part.d/CK),oy0=H*CK-part.h,
  ox0=Math.floor((W*CK-part.w)/2),oz0=Math.floor((D*CK-part.d)/2);
  const f=(X,Y,Z)=>{const cnt={};let n=0;
    for(let a=0;a<CK;a++)for(let b=0;b<CK;b++)for(let c=0;c<CK;c++){const x=X*CK+a-ox0,y=Y*CK+b-oy0,z=Z*CK+c-oz0;
      if(x<0||y<0||z<0||x>=part.w||y>=part.h||z>=part.d)continue;const k=part.f(x,y,z);if(k){cnt[k]=(cnt[k]||0)+1;n++;}}
    if(n<CK*CK*CK/3)return null;let best=null,bc=0,acc=null,ac=0;
    for(const k in cnt){if(ACCK.includes(k)){if(cnt[k]>ac){ac=cnt[k];acc=k;}}if(cnt[k]>bc){bc=cnt[k];best=k;}}
    return (acc&&ac>=3)?acc:best;};
  const r={w:W,h:H,d:D,f};_cc.set(part,r);return r;}
function voxK(part,v,ox,oy,oz){return voxO(coarse(part),v*CK,ox,oy,oz);}
/* ---- esqueleto del jugador ---- */
// arma un cuerpo completo: el del jugador de este PC y, en red, uno por cada compañero.
// CJ/TJ: ángulos actuales y buscados · FL: pies apoyados · los usa personajes-anim.js (antes de animarlo hay que pasar por iniciarPose)
function crearCuerpo(){
  const player=new THREE.Group();
  const flipG=new THREE.Group();flipG.position.y=0.86;player.add(flipG);
  const rig=new THREE.Group();rig.position.y=-0.86;flipG.add(rig);
  const hips=new THREE.Group();hips.position.y=H0;rig.add(hips);hips.add(voxK(PELVIS,V,0,-3*V,0));
  const kitM=voxO(KIT,V*1.1,0,0,0);kitM.position.set(-8.4*V,-1.5*V,0);hips.add(kitM);
  function mkLeg(sx){const th=new THREE.Group();th.position.set(sx*3.5*V,0,0);hips.add(th);th.add(voxK(THIGH,V,0,-16*V,0));
    const kn=new THREE.Group();kn.position.y=-16*V;th.add(kn);kn.add(voxK(SHIN,V,0,-15*V,0));
    const an=new THREE.Group();an.position.y=-15*V;kn.add(an);an.add(voxK(FOOT,V,0,-4*V,-1*V));
    const to=new THREE.Group();to.position.set(0,-1*V,-5*V);an.add(to);to.add(voxK(TOE,V,0,-3*V,-2*V));return {th,kn,an,to};}
  const legL=mkLeg(-1),legR=mkLeg(1);
  const spine=new THREE.Group();spine.position.y=3*V;hips.add(spine);spine.add(voxK(ABDO,V,0,0,0));
  const coatG=new THREE.Group();coatG.position.set(0,1*V,3.5*V);hips.add(coatG);
  const chest=new THREE.Group();chest.position.y=7*V;spine.add(chest);chest.add(voxK(CHEST,V,0,0,0));
  const packG=new THREE.Group();packG.position.set(0,6*V,6*V);chest.add(packG);
  const basePackM=voxO(PACK,V,0,-5*V,3*V);packG.add(basePackM);
  const packGlow=glow(0x38f4ff,0.44,0.28,0.68);packGlow.position.set(0,-1*V,6.8*V);packG.add(packGlow);
  const antG=new THREE.Group();antG.position.set(5.5*V,5*V,4.2*V);packG.add(antG);
  const neck=new THREE.Group();neck.position.y=11*V;chest.add(neck);neck.add(voxK(NECK,V,0,-0.5*V,0));
  const head=new THREE.Group();head.position.y=3*V;neck.add(head);head.add(voxK(HEAD,V,0,0,0));
  const hairG=new THREE.Group();hairG.position.set(0,10.8*V,5.2*V);head.add(hairG);hairG.add(voxK(HAIR,V,0,-13*V,0));
  const gogGlow=glow(0xffa838,0.62,0.28,0.76);gogGlow.position.set(0,7.6*V,-6.3*V);head.add(gogGlow);
  function mkArm(sx){const sh=new THREE.Group();sh.position.set(sx*8.2*V,8.5*V,0);chest.add(sh);sh.add(voxK(UARM,V,0,-11*V,0));
    const el=new THREE.Group();el.position.y=-11*V;sh.add(el);el.add(voxK(FARM,V,0,-11*V,0));
    const wr=new THREE.Group();wr.position.y=-11*V;el.add(wr);wr.add(voxK(HAND,V,0,-6*V,0));return {sh,el,wr};}
  const armL=mkArm(-1),armR=mkArm(1);
  const gunM=voxO(GUN,V,0,-4*V,-2.5*V);armR.wr.add(gunM);
  return {player,flipG,rig,hips,kitM,legL,legR,spine,coatG,chest,packG,antG,neck,head,hairG,armL,armR,gunM,
    CJ:{},TJ:{},animT:0,hipY:H0,FL:{L:{lock:null,w:0},R:{lock:null,w:0}}};
}
const CUERPO=crearCuerpo(),{player,hips,legL,legR,CJ,TJ,FL}=CUERPO;scene.add(player);
const pglow=new THREE.PointLight(0x9fe4ff,0.22,9,1.35);pglow.position.set(0,2.1,1.6);player.add(pglow);
const pfill=new THREE.PointLight(0xffd6f0,0.16,6.5,1.45);pfill.position.set(0,1.75,-1.6);player.add(pfill);
/* ---- cyber-perro ---- */
const dog=new THREE.Group();scene.add(dog);
const dB=new THREE.Group();dog.add(dB);
dB.add(voxO(DBODY,V2,0,6*V2,0));
const dHeadG=new THREE.Group();dHeadG.position.set(0,6.4*V2,-7.2*V2);dHeadG.add(voxO(DHEAD,V2,0,0,0));dB.add(dHeadG);
const dEyeG=glow(0xffe14a,0.55,0.55,0.7);dEyeG.position.set(0,3.3*V2,-3*V2);dHeadG.add(dEyeG);
const dTailG=new THREE.Group();
dTailG.position.set(0,9*V2,5*V2);
dTailG.rotation.x=-0.7;
dTailG.add(voxO(DTAIL,V2,0,0,2*V2));
dB.add(dTailG);
const dL=[];
for(const [lx,lz] of [[-2,-3.3],[2,-3.3],[-2,3.3],[2,3.3]]){const up=new THREE.Group();
up.position.set(lx*V2,6*V2,lz*V2);
up.add(voxO(DUP,V2,0,-3*V2,0));
dB.add(up);
  const lo=new THREE.Group();lo.position.y=-3*V2;up.add(lo);lo.add(voxO(DLO,V2,0,-3*V2,0));dL.push({up,lo});}
const dg={ph:0,sp:0,px:0,pz:0,t:0,idle:0,sit:0,yr:0,pyaw:0,vx:0,vz:0,gY:0,vy:0,grounded:true,hop:0,pAir:false};
