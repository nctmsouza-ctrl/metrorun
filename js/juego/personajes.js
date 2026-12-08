/* Cyber-Vet · js/juego/personajes.js — personajes de vóxeles, rig, animación e IK de piernas, perro.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Personajes de voxels ================= */
const PALH={h:"#6a3cd0",H:"#a77dff",o:"#ff8a1f",O:"#e89a86",s:"#dca07c",S:"#b4744f",e:"#120a24",m:"#9a3a40",
  a:"#ff3fd8",u:"#38f4ff",l:"#ffb030",x:"#3a4668",X:"#283250",
  j:"#2f7fa8",J:"#1f5878",w:"#e6eef5",b:"#34344a",y:"#ffd23f",p:"#566a3e",P:"#3f5030",q:"#6e8454",k:"#46322a",K:"#221619",r:"#ff3050",
  M:"#9a8a7a",N:"#6a5a4c",Y:"#ffe14a",c:"#22e8ff",R:"#ff2040",d:"#3d3458",D:"#5e5088",g:"#9a9ab8",t:"#6a5a7e",T:"#41304f",B:"#d8f4ff"};
const PAL={};for(const k in PALH){const c=new THREE.Color(PALH[k]);PAL[k]=[c.r,c.g,c.b];}
const FACE_DEFS=[
 {n:[1,0,0],g:[1,0,0],s:0.78,v:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]},
 {n:[-1,0,0],g:[-1,0,0],s:0.7,v:[[0,0,1],[0,1,1],[0,1,0],[0,0,0]]},
 {n:[0,1,0],g:[0,-1,0],s:1.08,v:[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]},
 {n:[0,-1,0],g:[0,1,0],s:0.5,v:[[0,0,1],[0,0,0],[1,0,0],[1,0,1]]},
 {n:[0,0,1],g:[0,0,1],s:0.62,v:[[1,0,1],[1,1,1],[0,1,1],[0,0,1]]},
 {n:[0,0,-1],g:[0,0,-1],s:0.95,v:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]}];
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
          const bx=x+F.g[0],by=y+F.g[1],bz=z+F.g[2];const a=has(bx+A[0],by+A[1],bz+A[2])?1:0,b=has(bx+B[0],by+B[1],bz+B[2])?1:0,cc=has(bx+A[0]+B[0],by+A[1]+B[1],bz+A[2]+B[2])?1:0;
          const lvl=(a&&b)?0:3-(a+b+cc);ao=[0.46,0.66,0.84,1][lvl];}
        const sh=(flat?1.15:F.s*nz)*ao;col.push(Math.min(1,c[0]*sh),Math.min(1,c[1]*sh),Math.min(1,c[2]*sh));}
      idx.push(vi,vi+1,vi+2,vi,vi+2,vi+3);vi+=4;}}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));geo.setAttribute("color",new THREE.Float32BufferAttribute(col,3));
  geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idx),1));return geo;}
const voxMat=new THREE.MeshLambertMaterial({vertexColors:true,color:0xe4e4e4});
function vox(part,v,ox,oy,oz){return new THREE.Mesh(voxGeo(part,v,ox||0,oy||0,oz||0),voxMat);}
// versión con contorno oscuro (tipo pixel-art) y piezas de neón que brillan por sí solas
const ACC="aulzc",glowMat=new THREE.MeshBasicMaterial({vertexColors:true,color:0x9a9a9a}),outMat=new THREE.MeshBasicMaterial({color:0x07030f,side:THREE.BackSide});
function voxO(part,v,ox,oy,oz){ox=ox||0;oy=oy||0;oz=oz||0;const g=new THREE.Group(),W=part.w,H=part.h,D=part.d;
  const solid={w:W,h:H,d:D,f:(x,y,z)=>{const k=part.f(x,y,z);return k&&ACC.indexOf(k)<0?k:null;}};
  const acc={w:W,h:H,d:D,f:(x,y,z)=>{const k=part.f(x,y,z);return k&&ACC.indexOf(k)>=0?k:null;}};
  g.add(new THREE.Mesh(voxGeo(solid,v,ox,oy,oz),voxMat));
  const ag=voxGeo(acc,v,ox,oy,oz,true);if(ag.index&&ag.index.count>0)g.add(new THREE.Mesh(ag,glowMat));
  const og=voxGeo(part,v,ox,oy,oz);og.computeBoundingBox();const bb=og.boundingBox,t=v*0.6;
  const sx=bb.max.x-bb.min.x,sy=bb.max.y-bb.min.y,sz=bb.max.z-bb.min.z,cx=(bb.max.x+bb.min.x)/2,cy=(bb.max.y+bb.min.y)/2,cz=(bb.max.z+bb.min.z)/2;
  const om=new THREE.Mesh(og,outMat);om.scale.set(1+2*t/sx,1+2*t/sy,1+2*t/sz);om.position.set(cx*(1-om.scale.x),cy*(1-om.scale.y),cz*(1-om.scale.z));g.add(om);return g;}
const CK=2,_cc=new Map(),ACCK="culaz";
function coarse(part){if(_cc.has(part))return _cc.get(part);
  const W=Math.ceil(part.w/CK),H=Math.ceil(part.h/CK),D=Math.ceil(part.d/CK),oy0=H*CK-part.h,ox0=Math.floor((W*CK-part.w)/2),oz0=Math.floor((D*CK-part.d)/2);
  const f=(X,Y,Z)=>{const cnt={};let n=0;
    for(let a=0;a<CK;a++)for(let b=0;b<CK;b++)for(let c=0;c<CK;c++){const x=X*CK+a-ox0,y=Y*CK+b-oy0,z=Z*CK+c-oz0;
      if(x<0||y<0||z<0||x>=part.w||y>=part.h||z>=part.d)continue;const k=part.f(x,y,z);if(k){cnt[k]=(cnt[k]||0)+1;n++;}}
    if(n<CK*CK*CK/3)return null;let best=null,bc=0,acc=null,ac=0;
    for(const k in cnt){if(ACCK.includes(k)){if(cnt[k]>ac){ac=cnt[k];acc=k;}}if(cnt[k]>bc){bc=cnt[k];best=k;}}
    return (acc&&ac>=3)?acc:best;};
  const r={w:W,h:H,d:D,f};_cc.set(part,r);return r;}
function voxK(part,v,ox,oy,oz){return voxO(coarse(part),v*CK,ox,oy,oz);}
function fromMaps(front,back,D){const h=front.length,w=front[0].length;return {w,h,d:D,f:(x,y,z)=>{const m=(z===0||!back)?front:back;const c=m[y][x];return c==="."?null:c;}};}
const KIT=fromMaps(["wwwwwww","wwwrwww","wwrrrww","wwwrwww","wwwwwww"],null,3);
const V=0.026,H0=35*V;
const rf=(a,b,t)=>a+(b-a)*t;
const hsh=(a,b,c)=>{let n=(a*374761393+b*668265263+c*1274126177)|0;n=Math.imul(n^(n>>>13),1274126177);return(((n^(n>>>16))>>>0)%1000)/1000;};
const camo=(x,y,z)=>{const n=hsh((x/2)|0,(y/3)|0,(z/2)|0);return n<0.26?"P":n<0.5?"q":"p";};
function lim(h,mrx,mrz,rxf,rzf,col){const w=2*Math.ceil(mrx)+1,d=2*Math.ceil(mrz)+1,cx=(w-1)/2,cz=(d-1)/2;
  return {w,h,d,f:(x,y,z)=>{const t=h>1?y/(h-1):0,rx=rxf(t),rz=rzf(t),dx=x-cx,dz=z-cz;if(dx*dx/(rx*rx)+dz*dz/(rz*rz)>1.04)return null;return col(x,y,z,dx,dz,t,h);}};}
const SHIN=lim(15,3.6,3.6,t=>2.2+1.5*Math.sin(Math.PI*clamp(t*1.2,0,1)),t=>2.2+1.4*Math.sin(Math.PI*clamp(t*1.2,0,1)),(x,y,z,dx,dz,t,h)=>{
  if(y>=h-6){if(y===h-6)return"u";return y===h-1?"K":"k";}   // bota con aro de neón
  if(y<=3)return"X";                                         // rodillera
  return"x";});
const THIGH=lim(16,4.6,4.6,t=>rf(4.3,3.2,t),t=>rf(4.2,3.1,t),(x,y,z,dx,dz,t,h)=>{
  const rx=rf(4.3,3.2,t);
  if(Math.abs(dx)>rx-1.4&&Math.abs(dz)<1.3&&y>=2&&y<=h-4)return"a";   // franja magenta lateral
  if(y>=h-3)return"X";return"x";});
const FOOT={w:5,h:4,d:8,f:(x,y,z)=>{if(y===3){return(x===0||x===4)&&z>=1&&z<=6?"u":"K";}if(z===0&&(y<2||x===0||x===4))return null;if(z===0&&y===2)return"K";if(y===0&&z>=2&&z<=4&&x===2)return"w";return"k";}};
const TOE={w:5,h:3,d:4,f:(x,y,z)=>{if(y===2)return"K";if(z===3&&(y===0||x===0||x===4))return null;if(z===3&&y===1)return"K";return"k";}};
const PELVIS=lim(6,6.8,4.4,t=>6.5,t=>4.2,(x,y,z,dx,dz)=>{if(y<=1){if(dz<-2.6&&Math.abs(dx)<=1.4)return"u";return"K";}return"x";});
const ABDO=lim(7,6.4,4.5,t=>rf(5.7,6.2,t),t=>rf(4,4.3,t),(x,y,z,dx,dz,t,h)=>{if(y>=h-2)return"u";if(dz<-3&&Math.abs(dx)<=0.6)return"u";return y>=h-3?"J":"j";});
const CHEST=lim(11,7.7,5.2,t=>t<0.13?rf(4.2,7.4,t/0.13):rf(7.4,5.9,(t-0.13)/0.87),t=>rf(4.3,4.7,t),(x,y,z,dx,dz,t,h)=>{
  if(y<=1&&Math.abs(dx)<4.8)return"w";                         // cuello alto blanco
  if(dz<-3.2&&Math.abs(dx)<=0.6&&y>=2)return"u";               // cierre de neón
  if(dz<-3){const px=Math.round(dx+4),py=y-4;                 // parche de cruz roja (pecho izq.)
    if(px>=-1&&px<=1&&py>=0&&py<=2)return(px===0||py===1)?"r":"w";}
  if(dz<-3&&Math.abs(Math.abs(dx)-2.2)<=0.5&&y>=2)return"a";   // ribete rosado junto al cierre
  if(y===h-1)return"a";                                        // ribete inferior
  if(y>=h-3&&dz<-1)return"J";
  if(Math.abs(dx)>6.2&&y>=2&&y<=3)return"a";                   // hombreras con neón
  return((x+y)%3===0&&hsh(x,y,z)>0.4)?"J":"j";});             // trama de tela
const NECK=lim(3,2.4,2.4,t=>2.1,t=>2.1,()=>"S");
// cabeza grande y estilizada: elipsoide con rostro pintado en la cara frontal
const HW=11,HH=13,HD=11;
const hsolid=(x,y,z)=>{const ty=Math.max(0,(y-8)/4.5),rx=5.6*(1-0.3*ty),rz=5.8*(1-0.16*ty);const dx=(x-5)/rx,dy=(y-5.9)/6.8,dz=(z-5.3)/rz;return dx*dx+dy*dy+dz*dz<=1.02;};
const HEAD={w:HW,h:HH,d:HD,f:(x,y,z)=>{
  if(!hsolid(x,y,z))return null;
  const front=!hsolid(x,y,z-1),ex=Math.abs(x-5);
  if(front&&y>=3&&y<=7&&ex<=4){                                            // visor con pantalla LED "CYB"
    if(y===3||y===7)return"K";const G=[["ccc","c.c","ccc"],["c.c",".c.",".c."],["ccc","cc.","ccc"]],gi=(x-1)/3|0,gx=(x-1)%3;
    if(x>=1&&x<=9){const ch=G[gi][y-4][gx];return ch==="c"?"c":"e";}return"K";}
  if(ex>=5&&y>=4&&y<=6){return y===5?"u":"K";}                             // sensor óptico lateral cian
  if(!front&&y===4)return"K";                                              // correa
  if(y<=2)return hsh(x,y,z)>0.72?"H":"h";                                  // pelo arriba
  if(y===3||(y<=6&&ex>=5)||(!front&&z>=8&&y<=10))return hsh(x,y,z)>0.78?"H":"h"; // pelo lados y nuca
  if(ex>=5&&y>=7&&y<=8)return y===8?"u":"s";                               // oreja con auricular
  if(front){
    if((x===2||x===3||x===7||x===8)&&(y===7||y===8)){return(y===7&&(x===2||x===7))?"B":"e";} // ojos
    if(x===5&&y===9)return"S";                                             // nariz
    if(y===10&&x>=4&&x<=6)return"m";                                       // boca
    if(y===9&&(x===1||x===9))return"O";                                    // rubor
  }
  if(y>=11)return"S";
  return"s";}};
const HAIR=lim(13,2,2,t=>rf(1.9,0.9,t),t=>rf(1.9,0.9,t),(x,y,z,dx,dz,t,h)=>{if(y>=h-3&&Math.abs(dx)<=0.6&&dz<0)return"a";return hsh(x,y,z)>0.78?"H":"h";});
const UARM=lim(11,3,3,t=>rf(2.8,2.3,t),t=>rf(2.8,2.3,t),(x,y,z,dx,dz,t,h)=>{if(y===4)return"a";return y>=h-2?"J":"j";});
const FARM=lim(11,2.6,2.6,t=>rf(2.3,1.7,t),t=>rf(2.3,1.7,t),(x,y,z,dx,dz,t,h)=>y<=6?"j":y===7?"a":y===8?"K":"K");
const HAND={w:4,h:6,d:3,f:(x,y,z)=>{if(y===5&&(x===0||x===3))return null;return y<=2?"K":(y===3?"D":"K");}};
const GUN={w:3,h:6,d:10,f:(x,y,z)=>{if(y<=2){if(z===0&&y===1&&x===1)return"c";if(y===0&&x===1)return"M";return(x===1||y===1)?"N":null;}if(z>=6&&z<=8&&y>=3&&x===1)return"N";return null;}};
// mochila de veterinario con cruz y luces
const PACK={w:9,h:10,d:5,f:(x,y,z)=>{
  if(y===0&&(x<=1||x>=7))return null;if(z===4&&y>=3&&y<=7&&x>=2&&x<=6){const px=x-4,py=y-5;return(px===0||py===0)?"r":"w";}
  if(z===4&&(x===0||x===8)&&y>=1&&y<=8)return"u";if(y===9)return"a";return y<=2?"X":"d";}};
const player=new THREE.Group();scene.add(player);
const flipG=new THREE.Group();flipG.position.y=1.0;player.add(flipG);
const rig=new THREE.Group();rig.position.y=-1.0;flipG.add(rig);
const hips=new THREE.Group();hips.position.y=H0;rig.add(hips);hips.add(voxK(PELVIS,V,0,-3*V,0));
const kitM=voxO(KIT,V*1.1,0,0,0);kitM.position.set(-8.4*V,-1.5*V,0);hips.add(kitM);
function mkLeg(sx){const th=new THREE.Group();th.position.set(sx*3.5*V,0,0);hips.add(th);th.add(voxK(THIGH,V,0,-16*V,0));
  const kn=new THREE.Group();kn.position.y=-16*V;th.add(kn);kn.add(voxK(SHIN,V,0,-15*V,0));
  const an=new THREE.Group();an.position.y=-15*V;kn.add(an);an.add(voxK(FOOT,V,0,-4*V,-1*V));
  const to=new THREE.Group();to.position.set(0,-1*V,-5*V);an.add(to);to.add(voxK(TOE,V,0,-3*V,-2*V));return {th,kn,an,to};}
const legL=mkLeg(-1),legR=mkLeg(1);
const spine=new THREE.Group();spine.position.y=3*V;hips.add(spine);spine.add(voxK(ABDO,V,0,0,0));
const chest=new THREE.Group();chest.position.y=7*V;spine.add(chest);chest.add(voxK(CHEST,V,0,0,0));chest.add(voxO(PACK,V,0,1*V,9*V));
const neck=new THREE.Group();neck.position.y=11*V;chest.add(neck);neck.add(voxK(NECK,V,0,-0.5*V,0));
const head=new THREE.Group();head.position.y=3*V;neck.add(head);head.add(voxK(HEAD,V,0,0,0));
const hairG=new THREE.Group();hairG.position.set(0,10.8*V,5.2*V);head.add(hairG);hairG.add(voxK(HAIR,V,0,-13*V,0));
const gogGlow=glow(0xffa133,0.5,0.22,0.55);gogGlow.position.set(0,7.6*V,-6.1*V);head.add(gogGlow);
function mkArm(sx){const sh=new THREE.Group();sh.position.set(sx*8.2*V,8.5*V,0);chest.add(sh);sh.add(voxK(UARM,V,0,-11*V,0));
  const el=new THREE.Group();el.position.y=-11*V;sh.add(el);el.add(voxK(FARM,V,0,-11*V,0));
  const wr=new THREE.Group();wr.position.y=-11*V;el.add(wr);wr.add(voxK(HAND,V,0,-6*V,0));return {sh,el,wr};}
const armL=mkArm(-1),armR=mkArm(1);
const gunM=voxO(GUN,V,0,-4*V,-2.5*V);armR.wr.add(gunM);
const pglow=new THREE.PointLight(0x9fe4ff,0.12,8,1.4);pglow.position.set(0,2.4,1.8);player.add(pglow);
const pfill=new THREE.PointLight(0xffd6f0,0.12,6,1.5);pfill.position.set(0,2.0,-1.8);player.add(pfill);
// ---- pose del esqueleto (ángulos suavizados) ----
const JN=["bob","hipsX","hipsRX","hipsRZ","hipsRY","spRX","spRZ","chRX","chRY","chRZ","nkRX","hdRX","hdRY","hdRZ","thLX","thLZ","thRX","thRZ","knL","knR","anL","anR","toL","toR","shLX","shLZ","shRX","shRZ","elL","elR","wrL","wrR","hair","hairZ"];
const CJ={},TJ={};JN.forEach(k=>{CJ[k]=0;TJ[k]=0;});let animT=0,hipY=H0;
/* Ciclo de carrera medido de mocap real (CMU, sujeto 9: 7 ciclos, 12 muestras por ciclo) */
const MC={"th":[0.563,0.446,0.324,0.2,-0.015,-0.252,-0.357,-0.258,-0.031,0.226,0.496,0.654],"kn":[0.83,0.57,0.525,0.614,0.55,0.417,0.646,0.934,1.373,1.691,1.755,1.512],"an":[-0.106,-0.074,-0.009,0.051,0.013,-0.147,-0.555,-0.576,-0.518,-0.407,-0.289,-0.224],"to":[0.0,0.0,0.0,0.0,0.0,0.0,0.184,0.204,0.152,0.051,0.0,0.0],"arm":[-0.693,-0.608,-0.467,-0.285,-0.112,-0.035,-0.159,-0.245,-0.371,-0.525,-0.671,-0.758],"elb":[1.677,1.7,1.726,1.785,1.851,1.932,1.883,1.803,1.698,1.62,1.604,1.638],"roll":[0.071,0.057,0.019,-0.036,-0.074,-0.091,-0.071,-0.057,-0.019,0.036,0.074,0.091],"yaw":[0.012,0.032,0.055,0.075,0.056,0.055,-0.012,-0.032,-0.055,-0.075,-0.056,-0.055],"syaw":[0.125,0.129,0.104,0.064,0.007,-0.082,-0.125,-0.129,-0.104,-0.064,-0.007,0.082],"lift":[0.034,0.001,0.0,0.0,0.0,0.041,0.034,0.001,0.0,0.0,0.0,0.041]};
MC.fp=MC.th.map((t,i)=>t-MC.kn[i]+MC.an[i]);
function cr(a,u){const n=12,x=((u%1)+1)%1*n,i=Math.floor(x),t=x-i,p0=a[(i+n-1)%n],p1=a[i],p2=a[(i+1)%n],p3=a[(i+2)%n];return 0.5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);}
function runLeg(f,hv,w){const u=f/6.2832,sc=clamp(0.6+0.13*hv,0.6,1.55),kK=clamp(0.72+0.1*hv,0.8,1.3);
  let th=0.19+(cr(MC.th,u)-0.19)*sc,kn=cr(MC.kn,u)*kK,fp=cr(MC.fp,u),to=cr(MC.to,u);
  if(w>0){const s=Math.sin(f),c=Math.cos(f);const wth=0.36*s,wkn=0.12+0.75*Math.max(0,-c*(s<0?1:0.35));th=lerp(th,wth,w);kn=lerp(kn,wkn,w);fp=lerp(fp,0,w*0.8);to=lerp(to,0.2*Math.max(0,-s),w);}
  return {th,kn,an:fp-(th-kn),to};}
function poseCharacter(s,hv,dt,inp){
  const a=clamp(hv/9,0,1.4),t=animT,dashing=s.dashT>0,air=!s.onGround,lead=s.lead>0;
  for(const k of JN)TJ[k]=0;
  const crouch=clamp((1-s.sq)*2.6,0,1);
  if(s.flipT>0){
    TJ.thLX=TJ.thRX=1.75;TJ.knL=TJ.knR=2.3;TJ.anL=TJ.anR=0.3;TJ.shLX=TJ.shRX=1.2;TJ.elL=TJ.elR=2.1;TJ.spRX=-0.5;TJ.chRX=-0.55;TJ.hdRX=-0.2;TJ.shLZ=-0.15;TJ.shRZ=0.15;TJ.hair=0.6;
  }else if(s.sliding){
    TJ.chRX=0.4;TJ.spRX=0.3;TJ.hdRX=-0.45;TJ.hipsRX=0.1;TJ.thLX=1.45;TJ.knL=0.12;TJ.anL=0.5;TJ.toL=0.2;TJ.thRX=0.5;TJ.knR=2.15;TJ.anR=-0.3;TJ.thRZ=0.25;
    TJ.shLX=-0.9;TJ.elL=0.35;TJ.shLZ=-0.55;TJ.shRX=0.8;TJ.elR=0.5;TJ.shRZ=0.5;TJ.hair=-0.9;
  }else if(dashing){
    TJ.spRX=-0.5;TJ.chRX=-0.5;TJ.hipsRX=-0.15;TJ.hdRX=0.75;TJ.thLX=1.15;TJ.knL=1.0;TJ.anL=-0.2;TJ.thRX=-0.95;TJ.knR=0.5;TJ.anR=-0.6;TJ.toR=0.7;
    TJ.shLX=-1.35;TJ.shRX=-1.35;TJ.elL=TJ.elR=0.5;TJ.shLZ=-0.2;TJ.shRZ=0.2;TJ.hair=-1.1;
  }else if(s.wallTouch&&air){
    TJ.chRX=0.1;TJ.hdRX=0.35;TJ.shLX=TJ.shRX=2.55;TJ.elL=TJ.elR=0.35;TJ.shLZ=-0.3;TJ.shRZ=0.3;
    TJ.thLX=0.7;TJ.knL=1.2;TJ.anL=0.6;TJ.thRX=1.0;TJ.knR=1.4;TJ.anR=0.7;TJ.hair=-0.1;
  }else if(air&&s.jt>=1){
    const rise=clamp((s.vy+1)/6,0,1),fall=1-rise,sd=s.jside,jt=s.jt;
    const lead2=jt===3||jt===2?(sd>0?1:-1):(lead?1:-1); // +1: pierna izquierda guía, -1: derecha
    const setLeg=(isL,th,kn,an,z)=>{if(isL){TJ.thLX=th;TJ.knL=kn;TJ.anL=an;TJ.thLZ=z;}else{TJ.thRX=th;TJ.knR=kn;TJ.anR=an;TJ.thRZ=z;}};
    if(jt===1){ // salto largo: zancada estirada, brazos arriba y adelante
      const l=lead?1:-1;setLeg(lead,1.15*rise+0.95*fall,0.35+0.3*fall,0.2,0);setLeg(!lead,-0.6*rise+0.35*fall,1.1-0.3*fall,-0.4*rise,0);
      TJ.shLX=(lead?-0.5:2.5)*rise+(lead?0.6:1.7)*fall;TJ.shRX=(lead?2.5:-0.5)*rise+(lead?1.7:0.6)*fall;TJ.elL=TJ.elR=0.4+0.4*fall;TJ.shLZ=-0.25;TJ.shRZ=0.25;
      TJ.spRX=-0.2;TJ.chRX=-0.3+0.15*fall;TJ.hipsRX=-0.1;TJ.hdRX=0.35;TJ.hair=-0.9;
    }else if(jt===2||jt===3){ // diagonal / lateral
      const w3=jt===3?1:0.55,ls=sd>0?false:true; // ls: la pierna guía es la izquierda (se mueve a la izquierda)
      setLeg(ls,(0.5+0.4*w3)*rise+0.35*fall,0.9*rise+0.5*fall,-0.2,sd*0.6*w3);setLeg(!ls,(0.1+0.1*w3)*rise,1.5*rise+0.6*fall,-0.3,sd*0.15*w3);
      TJ.shLX=TJ.shRX=0.5;TJ.elL=TJ.elR=0.6;
      TJ.shLZ=-0.3+sd*0.9*w3*(sd>0?0.6:1.2);TJ.shRZ=0.3+sd*0.9*w3*(sd>0?1.2:0.6);
      TJ.spRZ=-sd*0.28*w3;TJ.chRZ=-sd*0.14*w3;TJ.hipsRZ=-sd*0.1*w3;TJ.hdRZ=sd*0.3*w3;
      TJ.chRY=sd*(jt===2?0.45:0.15);TJ.hipsRY=-sd*(jt===2?0.25:0.08);TJ.spRX=-0.08;TJ.chRX=-0.1;TJ.hdRX=0.1;TJ.hair=-0.3;
    }else{ // atrás
      setLeg(true,0.9*rise+0.4*fall,1.5*rise+0.8*fall,-0.2,-0.05);setLeg(false,0.9*rise+0.3*fall,1.5*rise+0.8*fall,-0.2,0.05);
      TJ.shLX=TJ.shRX=1.7*rise+0.7*fall;TJ.elL=TJ.elR=0.5;TJ.shLZ=-0.35;TJ.shRZ=0.35;TJ.chRX=0.3;TJ.spRX=0.12;TJ.hdRX=-0.15;TJ.hair=0.5;
    }
  }else if(air){
    const rise=clamp((s.vy+1)/6,0,1),fall=1-rise,L=lead?1:-1;
    // subida: pierna guía flexionada, brazos en oposición
    const ltx=1.25,ltk=1.7,ttx=-0.35,ttk=0.95;
    TJ.thLX=(lead?ltx:ttx)*rise+(lead?0.55:-0.2)*fall;TJ.thRX=(lead?ttx:ltx)*rise+(lead?-0.2:0.55)*fall;
    TJ.knL=(lead?ltk:ttk)*rise+0.4*fall;TJ.knR=(lead?ttk:ltk)*rise+0.4*fall;TJ.anL=TJ.anR=-0.3*rise+0.2*fall;
    TJ.shLX=(lead?-0.8:1.2)*rise+0.35*fall;TJ.shRX=(lead?1.2:-0.8)*rise+0.35*fall;
    TJ.elL=TJ.elR=1.0*rise+0.45*fall;TJ.shLZ=-1.0*fall-0.15*rise;TJ.shRZ=1.0*fall+0.15*rise;
    TJ.spRX=-0.12*rise;TJ.chRX=-0.12*rise+0.05*fall;TJ.hdRX=0.1;TJ.hair=-0.2+clamp(-s.vy*0.06,0,1.1);
  }else if(hv<0.8){
    const b=Math.sin(t*1.9);TJ.spRX=0.015*b;TJ.chRX=0.02*b;TJ.hdRY=0.35*Math.sin(t*0.45);TJ.hdRX=0.06*Math.sin(t*0.8);TJ.hipsX=0.012*Math.sin(t*0.7);
    TJ.thLX=0.04;TJ.thRX=-0.03;TJ.knL=0.05;TJ.knR=0.08;TJ.shLX=0.06+0.04*b;TJ.shRX=0.06-0.04*b;TJ.elL=TJ.elR=0.3;TJ.shLZ=-0.1;TJ.shRZ=0.1;TJ.hair=-0.1;TJ.hairZ=0.05*Math.sin(t*1.3);
  }else{
    const fL=s.phase,fR=s.phase+Math.PI,w=clamp((2.4-hv)/1.4,0,1),l=runLeg(fL,hv,w),r=runLeg(fR,hv,w),u=fL/6.2832,aa=Math.min(a,1.3),sc=clamp(0.6+0.12*hv,0.6,1.4);
    // inclinación del torso (mocap: ~14-17° al trotar), repartida entre pelvis, columna y pecho
    // fase de arranque (inclinado) -> carrera sostenida (más vertical): D decae con el tiempo corriendo y sube al acelerar
    const D=Math.max(Math.exp(-(s.runT||0)/(s.sprinting?4.4:3.2)),clamp(s.acc/18,0,1)*0.9);s.driveD=D;
    const Ls=(0.14+0.62*D+0.03*aa)*(1-0.55*w);TJ.hipsRX=-0.3*Ls;TJ.spRX=-0.35*Ls;TJ.chRX=-0.35*Ls;TJ.hdRX=(Ls-0.1)/0.7;
    TJ.thLX=l.th-TJ.hipsRX;TJ.knL=l.kn;TJ.anL=l.an;TJ.toL=l.to;TJ.thRX=r.th-TJ.hipsRX;TJ.knR=r.kn;TJ.anR=r.an;TJ.toR=r.to;
    TJ.thLZ=-0.02;TJ.thRZ=0.02;
    // brazos: oscilan contra las piernas (datos reales: más hacia atrás que hacia adelante), codo ~100°
    const am=(x)=>(-0.35+(x+0.35)*sc*1.3*(1-0.6*w))+Ls;
    TJ.shLX=am(cr(MC.arm,u));TJ.shRX=am(cr(MC.arm,u+0.5));
    const ek=1-0.16*aa;TJ.elL=lerp(cr(MC.elb,u)*ek,0.5,w);TJ.elR=lerp(cr(MC.elb,u+0.5)*ek,0.5,w);TJ.shLZ=-0.1;TJ.shRZ=0.1;
    // pelvis: caída lateral y giro; los hombros giran en contra
    const ys=1-0.5*w,pw=0.9+0.7*aa;TJ.hipsRZ=cr(MC.roll,u)*ys*pw;TJ.hipsRY=cr(MC.yaw,u)*ys*pw;TJ.chRY=cr(MC.syaw,u)*ys*(1+0.6*aa)-TJ.hipsRY;TJ.hdRY=-0.5*cr(MC.syaw,u)*ys;
    TJ.hipsRX+=0.09*aa*ys*Math.sin(2*fL+0.6);TJ.spRX+=0.05*aa*ys*Math.sin(2*fL-0.4); // pelvis que empuja (glúteo) en cada zancada
    TJ.bob=cr(MC.lift,u)*(1+2.2*aa)*(1-w)+0.035*aa*(1-w)*Math.max(0,Math.sin(2*fL+0.9));TJ.bob-=0.035*D;TJ.thLX+=0.08*D;TJ.thRX+=0.08*D;
    TJ.hair=-(0.1+0.6*a)+0.12*Math.sin(2*fL)*a;TJ.hairZ=0.08*Math.sin(t*5)*(0.3+a);
  }
  // FRENADA: al soltar la tecla corriendo, las piernas se adelantan para frenar y el torso cae hacia atrás
  {const br=(!air&&!s.sliding&&s.flipT<=0&&s.skidT<=0&&Math.hypot(inp.ix,inp.iz)<0.1)?clamp((hv-2)/6,0,1)*clamp(-s.acc/22,0,1):0;s.brS=(s.brS||0)+(br-(s.brS||0))*Math.min(1,12*dt);const k=s.brS;
   if(k>0.02){TJ.thLX+=0.45*k;TJ.thRX+=0.3*k;TJ.knL+=0.35*k;TJ.knR+=0.5*k;TJ.chRX+=0.22*k;TJ.spRX+=0.1*k;TJ.hdRX-=0.12*k;TJ.shLX+=0.7*k;TJ.shRX+=0.7*k;TJ.shLZ-=0.3*k;TJ.shRZ+=0.3*k;TJ.bob-=0.03*k;}}
  // CORTE / carga lateral: apoyo de la pierna exterior, cuerpo hacia adentro, hombros abren la salida
  {const on=!air&&!s.sliding&&s.flipT<=0&&s.skidT<=0&&hv>3.5&&s.dashT<=0;const tgt=on?clamp(s.cutA||0,-1.9,1.9):0;s.cutS=(s.cutS||0)+(tgt-(s.cutS||0))*Math.min(1,9*dt);
   const cs=s.cutS,k=clamp(Math.abs(cs)/1.1,0,1)*clamp(hv/7,0.4,1.2),sg=cs>=0?1:-1; // sg>0: giro a la izquierda
   if(k>0.01){const out=sg>0; // pierna exterior = derecha si giras a la izquierda
     TJ.thLX+=0.32*k;TJ.thRX+=0.32*k;TJ.knL+=0.55*k;TJ.knR+=0.55*k;TJ.anL+=0.1*k;TJ.anR+=0.1*k;
     TJ.chRX-=0.16*k;TJ.spRX-=0.08*k;TJ.hdRX+=0.1*k;
     if(out){TJ.thRZ+=0.42*k;TJ.knR+=0.25*k;TJ.thLZ+=0.12*k;}else{TJ.thLZ-=0.42*k;TJ.knL+=0.25*k;TJ.thRZ-=0.12*k;}
     TJ.chRY+=sg*0.3*k;TJ.hdRY+=sg*0.45*k;TJ.hipsRY-=sg*0.12*k;
     if(out){TJ.shRZ+=0.7*k;TJ.shRX-=0.3*k;TJ.shLX+=0.5*k;TJ.shLZ+=0.15*k;}else{TJ.shLZ-=0.7*k;TJ.shLX-=0.3*k;TJ.shRX+=0.5*k;TJ.shRZ-=0.15*k;}
     TJ.bob-=0.05*k;}
   TJ.hipsRZ+=-s.bank*0.45;}
  // PASO LATERAL de corte: el pie exterior se planta ancho, el cuerpo baja y se lanza hacia la nueva dirección
  if(s.plantT>0&&!air&&!s.sliding&&s.flipT<=0){const kp=Math.sin(Math.PI*(1-s.plantT/0.26)),sg=s.plantDir||1,out=sg>0; // out: pierna derecha es la exterior
    if(out){TJ.thRZ+=0.62*kp;TJ.thRX+=0.15*kp;TJ.knR+=0.8*kp;TJ.thLX-=0.45*kp;TJ.knL+=1.1*kp;TJ.thLZ+=0.1*kp;TJ.shRZ+=0.5*kp;TJ.shLX+=0.4*kp;TJ.shRX-=0.3*kp;}
    else{TJ.thLZ-=0.62*kp;TJ.thLX+=0.15*kp;TJ.knL+=0.8*kp;TJ.thRX-=0.45*kp;TJ.knR+=1.1*kp;TJ.thRZ-=0.1*kp;TJ.shLZ-=0.5*kp;TJ.shRX+=0.4*kp;TJ.shLX-=0.3*kp;}
    TJ.bob-=0.1*kp;TJ.hipsRZ+=sg*0.25*kp;TJ.spRZ+=sg*0.2*kp;TJ.chRY+=sg*0.55*kp;TJ.hdRY+=sg*0.5*kp;TJ.chRX-=0.1*kp;}
  // inclinación por aceleración (adelante al acelerar, atrás al frenar)
  if(!air&&!s.sliding&&s.flipT<=0){const ac=clamp(s.acc*0.011,-0.22,0.34);TJ.chRX-=ac*0.55;TJ.spRX-=ac*0.45;TJ.hdRX+=ac*0.6;TJ.hdRY+=clamp(s.turnV*0.1,-0.5,0.5);TJ.chRY+=clamp(s.turnV*0.06,-0.4,0.4);}
  // derrape
  if(s.skidT>0&&!air&&!s.sliding){TJ.chRX=0.17;TJ.spRX=0.07;TJ.hdRX=-0.05;TJ.hipsRX=0.06;TJ.thLX=1.0;TJ.knL=0.35;TJ.anL=0.5;TJ.toL=0.2;TJ.thRX=0.15;TJ.knR=1.5;TJ.anR=-0.2;TJ.thLZ=-0.12;TJ.thRZ=0.2;TJ.shLX=0.5;TJ.shRX=0.6;TJ.shLZ=-1.15;TJ.shRZ=1.15;TJ.elL=TJ.elR=0.5;TJ.hair=0.5;}
  // aterrizaje
  if(!air&&!s.sliding&&crouch>0){TJ.thLX+=0.95*crouch;TJ.thRX+=0.95*crouch;TJ.knL+=1.8*crouch;TJ.knR+=1.8*crouch;TJ.anL+=0.2*crouch;TJ.anR+=0.2*crouch;TJ.chRX-=0.35*crouch;TJ.spRX-=0.2*crouch;TJ.shLX+=0.6*crouch;TJ.shRX+=0.6*crouch;TJ.hdRX+=0.3*crouch;}
  // apuntar (dardo)
  if(s.aimT>0&&!s.sliding&&!dashing&&s.flipT<=0){TJ.shRX=1.5;TJ.elR=0.08;TJ.shRZ=0.12;TJ.shLX=1.3;TJ.elL=0.95;TJ.shLZ=0.5;TJ.wrR=0;TJ.chRY+=-0.15;TJ.hdRX=0;TJ.hdRY=0.15;}
  // inclinación lateral al girar
  TJ.spRZ+=-s.bank*0.8-TJ.hipsRZ*0.6;TJ.chRZ+=-s.bank*0.4-TJ.hipsRZ*0.3;TJ.hdRZ=s.bank*0.5;
  TJ.wrL=-0.2*TJ.elL;TJ.wrR=TJ.wrR||-0.2*TJ.elR;TJ.nkRX=-TJ.hdRX*0.3;
  const k=1-Math.exp(-(air?16:(hv>0.8&&!s.sliding&&s.skidT<=0?48:24))*dt);for(const n of JN)CJ[n]+=(TJ[n]-CJ[n])*k;
  const C=CJ;
  legL.th.rotation.set(C.thLX,0,C.thLZ);legR.th.rotation.set(C.thRX,0,C.thRZ);legL.kn.rotation.x=-C.knL;legR.kn.rotation.x=-C.knR;
  legL.an.rotation.x=C.anL;legR.an.rotation.x=C.anR;legL.to.rotation.x=C.toL;legR.to.rotation.x=C.toR;
  armL.sh.rotation.set(C.shLX,0,C.shLZ);armR.sh.rotation.set(C.shRX,0,C.shRZ);armL.el.rotation.x=C.elL;armR.el.rotation.x=C.elR;armL.wr.rotation.x=C.wrL;armR.wr.rotation.x=C.wrR;
  hips.rotation.set(C.hipsRX,C.hipsRY,C.hipsRZ);hips.position.x=C.hipsX;spine.rotation.set(C.spRX,0,C.spRZ);chest.rotation.set(C.chRX,C.chRY,C.chRZ);
  neck.rotation.x=C.nkRX;head.rotation.set(C.hdRX,C.hdRY,C.hdRZ);hairG.rotation.set(C.hair,0,C.hairZ);
  // altura de la cadera: el pie más bajo toca el suelo
  const lh=(th,kn)=>16*V*Math.cos(th)+15*V*Math.cos(th-kn)+4*V;
  const target=(!air)?Math.max(lh(C.thLX+C.hipsRX,C.knL),lh(C.thRX+C.hipsRX,C.knR))+C.bob-(1-Math.cos(C.hipsRZ))*35*V*1.1:H0;
  hipY+=(target-hipY)*(1-Math.exp(-30*dt));hips.position.y=hipY;
  const piv=(s.onGround&&s.flipT>0)?0.55:1.0;flipG.position.y=piv;rig.position.y=-piv;
  if(s.flipT>0){s.flipT-=dt;const pr=1-Math.max(0,s.flipT)/(s.flipDur||0.55);if(s.flipAxis===1){flipG.rotation.x=0;flipG.rotation.z=-s.jside*pr*Math.PI*2;}else{flipG.rotation.z=0;flipG.rotation.x=-s.flipDir*pr*Math.PI*2;}}else{flipG.rotation.x=0;flipG.rotation.z=0;}
}

/* ===== Agarre al suelo: IK de piernas con pie de apoyo anclado en el mundo ===== */
const FL={L:{lock:null,w:0},R:{lock:null,w:0}},_fv=new THREE.Vector3(),_fT=new THREE.Vector3();
function footIK(dt,hv){const s=st,ok=s.onGround&&hv>2.2&&!s.sliding&&s.flipT<=0&&s.skidT<=0&&s.dashT<=0&&!s.wallTouch&&!FP;
  if(!ok){for(const k of["L","R"]){FL[k].lock=null;FL[k].w=0;}return;}
  player.updateMatrixWorld(true);hips.updateMatrixWorld(true);
  const L1=16*V,L2=15*V;
  for(const [k,leg] of [["L",legL],["R",legR]]){const F=FL[k];leg.an.getWorldPosition(_fv);
    const contact=_fv.y-player.position.y<4*V+0.07;
    if(contact){if(!F.lock){F.lock=_fv.clone();F.w=0;}F.w=Math.min(1,F.w+dt/0.04);}
    else{F.w=Math.max(0,F.w-dt/0.07);if(F.w<=0)F.lock=null;}
    if(!F.lock||F.w<=0.001)continue;
    _fT.set(_fv.x+(F.lock.x-_fv.x)*F.w,_fv.y,_fv.z+(F.lock.z-_fv.z)*F.w);
    hips.worldToLocal(_fT);let dx=_fT.x-leg.th.position.x,dy=_fT.y-leg.th.position.y,dz=_fT.z-leg.th.position.z;
    let dist=Math.hypot(dx,dy,dz);if(dist>(L1+L2)*0.985){F.lock=null;F.w=0;continue;}const dc=clamp(dist,Math.abs(L1-L2)+0.03,L1+L2-0.004);if(dist>0.0001){const r=dc/dist;dx*=r;dy*=r;dz*=r;dist=dc;}
    const kn=Math.acos(clamp((dist*dist-L1*L1-L2*L2)/(2*L1*L2),-1,1)),cy=-(L1+L2*Math.cos(kn)),cz=L2*Math.sin(kn);
    const Z=Math.asin(clamp(-dx/cy,-0.9,0.9));let X=Math.atan2(dz,dy)-Math.atan2(cz,cy*Math.cos(Z));
    const x0=leg.th.rotation.x;while(X-x0>Math.PI)X-=6.2832;while(X-x0<-Math.PI)X+=6.2832;
    const kn0=-leg.kn.rotation.x,pitch0=x0-kn0+leg.an.rotation.x;
    leg.th.rotation.set(X,0,Z);leg.kn.rotation.x=-kn;leg.an.rotation.x=pitch0-(X-kn);}}
// cyber-perro
const V2=0.06;
const DBODY={w:6,h:5,d:10,f:(x,y,z)=>{if(y===0&&(x===2||x===3)&&z%3!==2)return"c";if(z%5===0&&y>0)return"N";return y===4?"M":(y===0?"M":"M");}};
const DHEAD={w:5,h:6,d:5,f:(x,y,z)=>{if(y===0)return(x===0||x===4)?"N":null;if(z===0&&y===3)return"Y";if(z===0&&y===4&&(x===0||x===4))return"N";return y>=4?"M":"M";}};
const DUP={w:2,h:3,d:2,f:(x,y,z)=>y===2?"K":"N"},DLO={w:2,h:3,d:2,f:(x,y,z)=>y===0?"K":"N"},DTAIL={w:1,h:1,d:4,f:()=>"N"};
const dog=new THREE.Group();scene.add(dog);
const dB=new THREE.Group();dog.add(dB);
dB.add(voxO(DBODY,V2,0,6*V2,0));
const dHeadG=new THREE.Group();dHeadG.position.set(0,6.4*V2,-7.2*V2);dHeadG.add(voxO(DHEAD,V2,0,0,0));dB.add(dHeadG);
const dEyeG=glow(0xffe14a,0.55,0.55,0.7);dEyeG.position.set(0,3.3*V2,-3*V2);dHeadG.add(dEyeG);
const dTailG=new THREE.Group();dTailG.position.set(0,9*V2,5*V2);dTailG.rotation.x=-0.7;dTailG.add(voxO(DTAIL,V2,0,0,2*V2));dB.add(dTailG);
// patas: [delantera izq, delantera der, trasera izq, trasera der] con muslo + pantorrilla
const dL=[];for(const [lx,lz] of [[-2,-3.3],[2,-3.3],[-2,3.3],[2,3.3]]){const up=new THREE.Group();up.position.set(lx*V2,6*V2,lz*V2);up.add(voxO(DUP,V2,0,-3*V2,0));dB.add(up);
  const lo=new THREE.Group();lo.position.y=-3*V2;up.add(lo);lo.add(voxO(DLO,V2,0,-3*V2,0));dL.push({up,lo});}
const dg={ph:0,sp:0,px:0,pz:0,t:0,idle:0,sit:0,yr:0,pyaw:0,vx:0,vz:0,gY:0,vy:0,grounded:true,hop:0,pAir:false};

