/* Metrorunners · js/mundo/ciudad-torres.js — ayudas de construcción, y cómo se lleva a alguien de un punto a otro.
   Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
const rn=(a,b)=>a+rng()*(b-a),pk=a=>a[(rng()*a.length)|0];
const hx=c=>"0x"+c.toString(16).padStart(6,"0");
function roofKey(c){return "r|"+hx(c);}
function mmAdd(x,z,w,d){mmShapes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});}
function topq(x,y,z,w,d,key){const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;quad(key,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],0,1,0,1,1);}
const INTR=[],USE=[];let useCur=null;
const hintEl=document.createElement("div");
hintEl.id="pista";
document.body.appendChild(hintEl);
// «E · Abrir»: la tecla va en su estación. El texto queda entero, con su punto, para quien lo lea
function pistaPone(t){
  if(hintEl._p===t&&hintEl.textContent===t)return;
  hintEl._p=t;const m=/^([^ ·]{1,8})( +· +)(.+)$/s.exec(t);
  if(!m){hintEl.textContent=t;return;}
  const k=document.createElement("span"),s=document.createElement("s");k.className="est";k.textContent=m[1];s.textContent=m[2];
  hintEl.replaceChildren(k,s,m[3]);
}
const tpFl=document.createElement("div");
tpFl.style.cssText="position:fixed;inset:0;background:#ece6d6;opacity:0;pointer-events:none;z-index:4";
document.body.appendChild(tpFl);
// lleva a un personaje (su estado "s") a otro punto y lo deja quieto
function ponerEn(s,x,y,z,yaw){
  s.x=x;
  s.y=y;
  s.z=z;
  s.vx=s.vz=s.vy=0;
  s.sliding=false;
  s.dashT=0;
  s.jt=0;
  s.jlock=false;
  s.flipT=0;
  if(yaw!=null)s.face=yaw;
}
// destello y cámara al llegar a otro punto
function tpVista(x,y,z,yaw){tpFl.style.transition="none";
tpFl.style.opacity=0.95;
requestAnimationFrame(()=>{
  tpFl.style.transition="opacity .6s";
  tpFl.style.opacity=0;
});
  if(yaw!=null)cam.yaw=yaw;
  cam.fx=x;
  cam.fy=y+1.3;
  cam.fz=z;
}
let tpCaptura=null; // en red: si es una lista, tpTo solo anota el destino (lo aplica redPaso, en js/core/red-comun.js)
function tpTo(x,y,z,yaw){
if(tpCaptura){tpCaptura.push([x,y,z,yaw]);return;}
  tpVista(x,y,z,yaw);
  ponerEn(st,x,y,z,yaw);
}
