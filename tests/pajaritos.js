// Mall grande de Pajaritos (silueta 116): corre sus constructores con primitivas de mentira (sin juego ni navegador, ~3 s) y revisa que no haya
// medidas inválidas, que los tres niveles se alcancen caminando desde la vereda y que se llegue a cada caja de botín. Uso: node tests/pajaritos.js
const fs=require("fs"),vm=require("vm"),W=require("path").join(__dirname,"..","js","mundo")+"/";
const rd=f=>fs.readFileSync(W+f,"utf8"),t0=Date.now();
const arq=rd("arquitectura.js"),fn=(src,n)=>{const i=src.indexOf("function "+n+"(");if(i<0)throw Error("falta "+n);let j=src.indexOf("{",src.indexOf(")",i)),d=0;for(;;j++){if(src[j]==="{")d++;else if(src[j]==="}"&&--d===0)break;}return src.slice(i,j+1);};
const g=vm.createContext({console,Math,performance});
const pu=rd("maipu-pumay.js").split(/\r?\n/);
const pre=`"use strict";var SIN_DIBUJO=false,ASTAT={},AS,ACH,ACM,AIN,AGR,ACELL,ACOL=null,AWHT=[1,1,1],DUS=[],LS=[],INTR=[],scene={add(){}},THREE={Object3D:function(){}},camera={position:{}},CONFIG={botin:{cajas:[]},avanzadas:{torre:{premio:{}}}},MAIPU_REAL_ON=false;function pk2(R,a){return a[Math.floor(R()*a.length)];}function TB(k,P,r,col){mas(k,P.length*12,[...P,col]);}
var T={},TB0={},malo=[];function mas(k,n,P){T[ACH]=(T[ACH]||0)+n;const q=ACH+"|"+k;TB0[q]=(TB0[q]||0)+n;for(const p of P||[])for(const v of p)if(!Number.isFinite(v)&&malo.length<5)malo.push(new Error("NaN "+k).stack);}
function C3(h){return [(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];}function cmul(c,f){return [c[0]*f,c[1]*f,c[2]*f];}
function setFr(){}function mmAdd(){}function alit(){return {};}
function lq(k,a,b,c,d,col){if(!col)throw Error("sin color "+k);mas(k,c===d?1:2,[a,b,c,d,col]);}
function alb(k,x0,y0,z0,x1,y1,z1,col,skip){if(!col)throw Error("sin color "+k);let n=6;for(let s=skip||0;s;s>>=1)n-=s&1;mas(k,n*2,[[x0,y0,z0,x1,y1,z1],col]);if(x1<=x0||y1<=y0||z1<=z0)INV.push([k,x0,y0,z0,x1,y1,z1,new Error().stack.split("\\n").slice(2,6).join("<")]);}var INV=[];
function aseg(k,P,Q,s,col){mas(k,8,[P,Q,col]);}function acylL(k,x,y,z,r,h,n,col,cap){mas(k,n*(cap?3:2),[[x,y,z,r,h],col]);}
function LT(k,x,y,z,P,col,o){mas(k,P.length*(o&&o.seg||12)*2,[[x,y,z],col]);}function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function CY(k,x,y,z,r,h,col,s){mas(k,(s||12)*6,[[x,y,z,r,h],col]);}function SPH(k,x,y,z,r,col,n){mas(k,48*(n||2)*(n||2)/2,[[x,y,z],col]);}function RB(k,a,b,c,d,e,f,r,col,o){mas(k,140,[[a,b,c,d,e,f],col]);}
var COLS=[];function acolW(x0,y0,z0,x1,y1,z1){const b={x0,x1,y0,y1,z0,z1};for(const k in b)if(!Number.isFinite(b[k]))malo.push(new Error("col NaN").stack);COLS.push(b);return b;}function acol(a,b,c,d,e,f){return acolW(a,b,c,d,e,f);}
function duOf(cx,cz,hw,hd){const u={id:DUS.length+1,x0:cx-hw,x1:cx+hw,z0:cz-hd,z1:cz+hd,blds:[],st:0};DUS.push(u);return u;}
`;
let src=pre+fn(arq,"aRand")+"\n"+fn(arq,"ivMinus")+"\n"+fn(arq,"rectMinus")+"\n"+fn(rd("maipu-real.js"),"mrFranjas")+"\n";
const pz=rd("muebles-piezas.js");src+="var PF={ou:0,ov:0,k:0},PY=0;\n"+["pmap","pb","pcol"].map(n=>fn(pz,n)).join("\n")+"\n";
vm.runInContext(src,g);
vm.runInContext(rd("maipu-locales.js"),g,{filename:"locales"});
const ps=rd("maipu-pumay.js"),a=ps.indexOf("const PYC={"),b=ps.indexOf("};",a)+2;
vm.runInContext(ps.slice(a,b)+"\n"+pu.filter(l=>l.startsWith("const pyX=")).join("\n")+"\n"+["pyFr","pyB","pyCol","pyBC","pyCara","pyPlano","pyVidrioFalso","pyMuro","mlPuntoCaja"].map(n=>fn(ps,n)).join("\n")+"\n"+ps.slice(ps.indexOf("const pyVerde="),ps.indexOf("// reja negra colgada")),g,{filename:"pumay"});
for(const f of ["maipu-pajaritos-locales.js","maipu-pajaritos-terminaciones.js","maipu-pajaritos-saqueo.js","maipu-pajaritos-interior.js","maipu-pajaritos-escenas.js","maipu-pajaritos-torre.js","maipu-pajaritos-marcas.js","maipu-pajaritos.js","maipu-pajaritos-mision.js"])vm.runInContext(rd(f),g,{filename:f});
vm.runInContext("mrPajaritos();var FIJO=T['@pajaritos'];for(const u of DUS){T={};u.n0=COLS.length;for(const b of u.blds)for(const _ of b.gen(b));u.T=T;}",g);
const r=vm.runInContext("({FIJO,U:DUS.map(u=>u.T),COLS,malo,INV,C:CONFIG.botin.cajas,TB0})",g);
console.log("ms",Date.now()-t0,"fijo",r.FIJO,"unidades",JSON.stringify(r.U),"choques",r.COLS.length,"cajas",r.C.length);
console.log("NaN",r.malo.length,r.malo[0]||"","invertidas",r.INV.length);for(const i of r.INV.slice(0,8))console.log(JSON.stringify(i));
console.log(Object.entries(r.TB0).sort((x,y)=>y[1]-x[1]).slice(0,14).map(x=>x.join(" ")).join(" · "));
// caminata: celdas de 0,2 m, cuerpo de radio 0,26 y alto 1,56, peldaño 0,45; desde la vereda de la esquina
const S=0.2,X0=-84,Z0=24,NX=560,NZ=390,RR=0.26,H=1.56,ST=0.45,B=new Map();
for(const c of r.COLS)for(let i=Math.floor((c.x0-RR-X0)/S);i<=Math.ceil((c.x1+RR-X0)/S);i++)for(let j=Math.floor((c.z0-RR-Z0)/S);j<=Math.ceil((c.z1+RR-Z0)/S);j++){if(i<0||j<0||i>=NX||j>=NZ)continue;const x=X0+i*S,z=Z0+j*S;
  if(x+RR>c.x0+1e-4&&x-RR<c.x1-1e-4&&z+RR>c.z0+1e-4&&z-RR<c.z1-1e-4){const k=i*1000+j;let l=B.get(k);if(!l)B.set(k,l=[]);l.push(c.y0,c.y1);}}
const piso=(i,j,y)=>{const l=B.get(i*1000+j)||[];let h=0;for(let q=0;q<l.length;q+=2)if(l[q+1]<=y+ST+1e-6&&l[q+1]>h)h=l[q+1];for(let q=0;q<l.length;q+=2)if(l[q]<h+H-1e-4&&l[q+1]>h+1e-4)return null;return h;};
const V=new Map(),Q=[],put=(i,j,h)=>{const k=i+","+j+","+Math.round(h*20);if(V.has(k))return;V.set(k,1);Q.push([i,j,h]);};
const C=(x,z)=>[Math.round((x-X0)/S),Math.round((z-Z0)/S)];put(...C(-40+25,12+14),0);
for(let q=0;q<Q.length;q++){const [i,j,y]=Q[q];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b;if(u<0||v<0||u>=NX||v>=NZ)continue;const h=piso(u,v,y);if(h!=null&&h>y-1.2)put(u,v,h);}}
const cerca=(x,y,z,d)=>{for(const [i,j,h] of Q)if(Math.abs(h-y)<0.3&&Math.hypot(X0+i*S-x,Z0+j*S-z)<d)return true;return false;};
let fallas=0;const niv=[0,0,0];for(const [, ,h] of Q)for(let p=0;p<3;p++)if(Math.abs(h-[0.15,5.4,10.5][p])<0.06)niv[p]++;console.log("celdas alcanzadas por nivel (m2)",niv.map(n=>Math.round(n*S*S)));
for(const c of r.C)if(!cerca(c.x,c.y,c.z,0.9))fallas++,console.log("NO SE LLEGA",c.id,c.rotulo,(c.x-25).toFixed(1),(12-c.z).toFixed(1),c.y);
// cada local: ¿se pisa adentro?
const L=vm.runInContext("PJ_LOCALES",g);L.forEach((l,p)=>{for(const q of l){let n=0;const y=[0.15,5.4,10.5][p];for(const [i,j,h] of Q){const e=X0+i*S-25,m=12-(Z0+j*S);if(Math.abs(h-y)<0.06&&e>q[1]+0.4&&e<q[3]-0.4&&m>q[2]+0.4&&m<q[4]-0.4)n++;}const A=(q[3]-q[1])*(q[4]-q[2]);if(n*S*S/A<0.2)console.log("poco espacio",q[0],q[6],Math.round(100*n*S*S/A)+"%");}});
// la torre médica: todo lo de la misión se alcanza a pie (la azotea también, por la escala)
{const m=vm.runInContext("misionTorreMedica()",g),C=m.torre,P=[["bitácora",C.bitacora.x,0.15,C.bitacora.z],["tablero",C.tablero.x,0.15,C.tablero.z],["botiquín",C.botiquin.x,0.15,C.botiquin.z],["premio",C.premio.x,C.techo,C.premio.z],["trepa abajo",C.trepa.x,0,C.trepa.z],["trepa arriba",C.trepa.xTecho,C.techo,C.trepa.zTecho]];
  for(const q of C.fusibles)P.push([q.id,q.x,C.techo,q.z]);for(const q of C.baterias)for(const l of q.lugares)P.push([q.id+" piso "+l.piso,C.x+l.x,m.pisos.y(l.piso),C.z+l.z]);for(const q of C.accesos){P.push(["acceso "+q.id,q.x,0.15,q.z]);for(const p of q.ruta)P.push(["ruta "+q.id+" "+(p[0]-25).toFixed(1)+","+(12-p[1]).toFixed(1),p[0],0.15,p[1]]);}
  for(let k=0;k<=m.pisos.NF;k++){const l=m.pisos.llega(k);P.push(["ascensor "+k,l[0],l[1],l[2]]);}
  for(const p of P)if(!cerca(p[1],p[2],p[3],/ruta|ascensor|arriba/.test(p[0])?0.25:0.9))fallas++,console.log("NO SE LLEGA",...p);
  const pisos=[];for(let k=1;k<=m.pisos.NF;k++){let n=0;for(const [, ,h] of Q)if(Math.abs(h-m.pisos.y(k))<0.06)n++;pisos.push(Math.round(n*S*S));}console.log("torre: m2 por piso",pisos.join(" "));if(pisos.some(n=>n<150))fallas++;}
console.log("ms total",Date.now()-t0);
if(r.malo.length||r.INV.length||niv.some(n=>n*S*S<400))fallas++;
console.log(fallas?"FALLA: "+fallas:"OK");process.exit(fallas?1:0);
