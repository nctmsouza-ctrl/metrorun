/* Metrorunners · js/core/entorno.js — lo que reflejan los materiales al aire libre: un cielo chico con los colores de la hora, el sol o la luna y el suelo.
   Se rehace cada cuarto de hora del juego sobre la misma textura. Bajo tierra manda ENV_METRO (render.js). Script clásico, después de ciclo-dia.js. */
"use strict";
const ENTORNO={paso:-1,rt:null,pm:null,c:null};
// colores de pantalla de la franja a la altura y (1 arriba, -1 abajo): los mismos tramos que pinta cielo.js
function entornoColor(E,y,haciaSol){const m=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),s=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);},d=E.dia,t=E.tarde,h=Math.max(0,y),
    cen=m(m([0.014,0.028,0.068],[0.30,0.35,0.405],d),[0.070,0.088,0.108],t*0.8),med=m(m([0.05,0.085,0.14],[0.49,0.50,0.485],d),m([0.140,0.146,0.152],[0.45,0.28,0.16],haciaSol),t*0.85),
    baj=m(m([0.10,0.115,0.14],[0.64,0.60,0.52],d),m([0.25,0.20,0.175],[0.95,0.45,0.13],haciaSol*haciaSol),t*0.9),sue=m([0.03,0.034,0.04],[0.20,0.185,0.16],d);
  if(y<0)return m(baj,sue,s(0,0.16,-y)).map(v=>v*(1-0.35*s(0.3,1,-y)));return m(m(baj,med,s(0.02,0.28,h)),cen,s(0.24,0.86,h));}
function updEntorno(ya){if(SIN_DIBUJO||!THREE.PMREMGenerator)return;const E=CICLO.estado,p=Math.floor(E.h*4);if(p===ENTORNO.paso&&!ya)return;ENTORNO.paso=p;
  const W=256,H=128,c=ENTORNO.c||(ENTORNO.c=mkCanvas(W,H)),x=c.getContext("2d"),q=E.alto>-0.05?E.sol:E.luna,A=Math.atan2(q[2],q[0]),px=(A/6.2832+0.5)*W,py=(0.5-Math.asin(clamp(q[1],-1,1))/3.1416)*H;
  const css=k=>"rgb("+k.map(v=>Math.round(clamp(v,0,1)*255)).join()+")";
  for(let i=0;i<32;i++){const az=(i+0.5)/32*6.2832-3.1416,hs=0.5+0.5*Math.cos(az-A),g=x.createLinearGradient(0,0,0,H);for(let k=0;k<=16;k++)g.addColorStop(k/16,css(entornoColor(E,Math.sin((0.5-k/16)*3.1416),hs)));x.fillStyle=g;x.fillRect(i*8,0,8,H);}
  const luz=(cx,cy,r,col,a)=>{for(const o of [-W,0,W]){const g=x.createRadialGradient(cx+o,cy,0,cx+o,cy,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(cx+o-r,cy-r,r*2,r*2);}};
  luz(px,py,E.dia>0.3?34:20,E.dia>0.3?"255,240,210":E.tarde>0.3?"255,170,90":"200,215,235",0.35+0.4*Math.max(E.dia,E.tarde)); // sol turbio, o luna
  if(E.noche>0.05)for(const [a,r,col] of [[38,30,"218,160,92"],[104,24,"140,150,165"],[156,32,"205,148,84"],[210,24,"150,115,82"]])luz(a,60,r,col,0.34*E.noche); // faroles y humo lejano
  const pm=ENTORNO.pm||(ENTORNO.pm=new THREE.PMREMGenerator(renderer)),t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;
  const rt=renderer.getRenderTarget();ENTORNO.rt=pm.fromEquirectangular(t,ENTORNO.rt);renderer.setRenderTarget(rt);t.dispose();
  if(scene.environment!==ENTORNO.rt.texture){ENV_CITY=scene.environment=ENTORNO.rt.texture;}}
