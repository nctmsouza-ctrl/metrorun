// Centros médicos de la Plaza real (siluetas 118 y 2): corre sus constructores con primitivas de mentira (sin juego ni navegador) y revisa que no haya
// medidas inválidas, que cada nivel se alcance caminando desde la vereda, y que se llegue a cada caja de botín. Uso: node tests/medicos.js
const fs=require("fs"),vm=require("vm"),W=require("path").join(__dirname,"..","js","mundo")+"/";
const rd=f=>fs.readFileSync(W+f,"utf8"),t0=Date.now();
const arq=rd("arquitectura.js"),fn=(src,n)=>{const i=src.indexOf("function "+n+"(");if(i<0)throw Error("falta "+n);let j=src.indexOf("{",src.indexOf(")",i)),d=0;for(;;j++){if(src[j]==="{")d++;else if(src[j]==="}"&&--d===0)break;}return src.slice(i,j+1);};
const g=vm.createContext({console,Math,performance});
const pu=rd("maipu-pumay.js").split(/\r?\n/);
const pre=`"use strict";var SIN_DIBUJO=false,ASTAT={},AS,ACH,ACM,AIN,AGR,ACELL,ACOL=null,AWHT=[1,1,1],DUS=[],LS=[],INTR=[],scene={add(){}},THREE={Object3D:function(){}},camera={position:{}},CONFIG={botin:{cajas:[]},cityPoint:{hoyo:{x0:-78,x1:-15.1,z0:-126.8,z1:-95.4}}};
var T={},TB0={},malo=[];function mas(k,n,P){T[ACH]=(T[ACH]||0)+n;const q=ACH+"|"+k;TB0[q]=(TB0[q]||0)+n;for(const p of P||[])for(const v of p)if(!Number.isFinite(v)&&malo.length<5)malo.push(new Error("NaN "+k).stack);}
function C3(h){return [(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];}function cmul(c,f){return [c[0]*f,c[1]*f,c[2]*f];}
function setFr(){}function mmAdd(){}function alit(){}
function lq(k,a,b,c,d,col){if(!col)throw Error("sin color "+k);mas(k,c===d?1:2,[a,b,c,d,col]);}
function alb(k,x0,y0,z0,x1,y1,z1,col,skip){if(!col)throw Error("sin color "+k);let n=6;for(let s=skip||0;s;s>>=1)n-=s&1;mas(k,n*2,[[x0,y0,z0,x1,y1,z1],col]);if(x1<=x0||y1<=y0||z1<=z0)INV.push([k,x0,y0,z0,x1,y1,z1,new Error().stack.split("\\n").slice(2,6).join("<")]);}var INV=[];
function aseg(k,P,Q,s,col){mas(k,8,[P,Q,col]);}function acylL(k,x,y,z,r,h,n,col,cap){mas(k,n*(cap?3:2),[[x,y,z,r,h],col]);}
function LT(k,x,y,z,P,col,o){mas(k,P.length*(o&&o.seg||12)*2,[[x,y,z],col]);}function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function CY(k,x,y,z,r,h,col,s){mas(k,(s||12)*6,[[x,y,z,r,h],col]);}function SPH(k,x,y,z,r,col,n){mas(k,48*(n||2)*(n||2)/2,[[x,y,z],col]);}function RB(k,a,b,c,d,e,f,r,col,o){mas(k,140,[[a,b,c,d,e,f],col]);}
var COLS=[];function addBox(x,y,z,w,h,d){return acolW(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2);}function TB(k,P,r,col,o){mas(k,P.length*(o&&o.seg||8)*2,P);}function SH(k,a,b,f,col){mas(k,a*b*2,[f(0,0),f(1,1),col]);}var ATX={};function acolW(x0,y0,z0,x1,y1,z1){const b={x0,x1,y0,y1,z0,z1};for(const k in b)if(!Number.isFinite(b[k]))malo.push(new Error("col NaN").stack);COLS.push(b);return b;}function acol(a,b,c,d,e,f){return acolW(a,b,c,d,e,f);}
function duOf(cx,cz,hw,hd){const u={id:DUS.length+1,x0:cx-hw,x1:cx+hw,z0:cz-hd,z1:cz+hd,blds:[],st:0};DUS.push(u);return u;}
`;
let src=pre+fn(arq,"aRand")+"\n"+fn(arq,"ivMinus")+"\n"+fn(arq,"rectMinus")+"\n"+fn(rd("maipu-real.js"),"mrFranjas")+"\n";
const pz=rd("muebles-piezas.js");src+="var PF={ou:0,ov:0,k:0},PY=0;\n"+["pmap","pb","pcol"].map(n=>fn(pz,n)).join("\n")+"\n";
vm.runInContext(src,g);
vm.runInContext(rd("maipu-locales.js"),g,{filename:"locales"});
const ps=rd("maipu-pumay.js"),a=ps.indexOf("const PYC={"),b=ps.indexOf("};",a)+2;
vm.runInContext(ps.slice(a,b)+"\n"+pu.filter(l=>l.startsWith("const pyX=")).join("\n")+"\n"+["pyFr","pyB","pyCol","pyBC","pyCara","pyPlano","pyVidrioFalso","pyMuro","mlPuntoCaja"].map(n=>fn(ps,n)).join("\n")+"\n"+ps.slice(ps.indexOf("const pyVerde="),ps.indexOf("// reja negra colgada")),g,{filename:"pumay"});
const ps2=ps;vm.runInContext(["pySal","pumayClima"].map(n=>fn(ps,n)).join("\n")+"\n"+(ps.match(/^function pyMacetero[\s\S]*?\n(?=function)/m)||[""])[0],g);
for(const f of ["maipu-medicos-muebles.js","maipu-citypoint.js","maipu-citypoint-locales.js","maipu-citypoint-interior.js","maipu-meds.js","maipu-meds-interior.js"])vm.runInContext(rd(f),g,{filename:f});
vm.runInContext("mrCityPoint();mrMeds();for(const u of DUS){T={};for(const b of u.blds)for(const _ of b.gen(b));u.T=T;}",g);
const r=vm.runInContext("({U:DUS.map(u=>u.T),COLS,malo,INV,C:CONFIG.botin.cajas,TB0,ED:[{n:'City Point',LOC:CP_LOCALES,F:CP_F,r:[-111.4,104.7,-37.2,141.2]},{n:'MEDS',LOC:ME_LOCALES,F:ME_F,r:[-87.3,142.3,-35.8,176.8]}]})",g);
console.log("ms",Date.now()-t0,"unidades",JSON.stringify(r.U),"choques",r.COLS.length,"cajas",r.C.length);
console.log("NaN",r.malo.length,r.malo[0]||"","invertidas",r.INV.length);for(const i of r.INV.slice(0,12))console.log(JSON.stringify(i));
console.log(Object.entries(r.TB0).sort((x,y)=>y[1]-x[1]).slice(0,12).map(x=>x.join(" ")).join(" · "));
// caminata: celdas de 0,2 m, cuerpo de radio 0,26 y alto 1,56, peldaño 0,45; desde la vereda de Pajaritos
const HY=[-78,-15.1,-126.8,-95.4],S=0.2,X0=-90,Z0=-170,NX=420,NZ=430,RR=0.26,H=1.56,ST=0.3,B=new Map();
for(const c of r.COLS)for(let i=Math.floor((c.x0-RR-X0)/S);i<=Math.ceil((c.x1+RR-X0)/S);i++)for(let j=Math.floor((c.z0-RR-Z0)/S);j<=Math.ceil((c.z1+RR-Z0)/S);j++){if(i<0||j<0||i>=NX||j>=NZ)continue;const x=X0+i*S,z=Z0+j*S;
  if(x+RR>c.x0+1e-4&&x-RR<c.x1-1e-4&&z+RR>c.z0+1e-4&&z-RR<c.z1-1e-4){const k=i*1000+j;let l=B.get(k);if(!l)B.set(k,l=[]);l.push(c.y0,c.y1);}}
const piso=(i,j,y)=>{const l=B.get(i*1000+j)||[],x=X0+i*S,z=Z0+j*S;let h=x>HY[0]&&x<HY[1]&&z>HY[2]&&z<HY[3]?-99:0.15;for(let q=0;q<l.length;q+=2)if(l[q+1]<=y+ST+1e-6&&l[q+1]>h)h=l[q+1];if(h<-50)return null;for(let q=0;q<l.length;q+=2)if(l[q]<h+H-1e-4&&l[q+1]>h+1e-4)return null;return h;};
const V=new Map(),Q=[],put=(i,j,h,de=-1)=>{const k=i+","+j+","+Math.round(h*20);if(V.has(k))return;V.set(k,1);Q.push([i,j,h,de]);};
put(Math.round((-35+25-X0)/S),Math.round((12-121-Z0)/S),0.15);
for(let q=0;q<Q.length;q++){const [i,j,y]=Q[q];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b;if(u<0||v<0||u>=NX||v>=NZ)continue;const h=piso(u,v,y);if(h!=null&&h>y-0.6)put(u,v,h,q);}}
const cerca=(x,y,z,d)=>{for(const [i,j,h] of Q)if(Math.abs(h-y)<0.3&&Math.hypot(X0+i*S-x,Z0+j*S-z)<d)return true;return false;};
let fallas=0;
for(const c of r.C)if(!cerca(c.x,c.y,c.z,0.9))fallas++,console.log("NO SE LLEGA",c.id,c.rotulo,(c.x-25).toFixed(1),(12-c.z).toFixed(1),c.y);
for(const E of r.ED){const niv=E.F.map(y=>{let n=0;for(const [i,j,h] of Q){const e=X0+i*S-25,m=12-(Z0+j*S);if(Math.abs(h-y)<0.06&&e>E.r[0]&&e<E.r[2]&&m>E.r[1]&&m<E.r[3])n++;}return Math.round(n*S*S);});console.log(E.n,"m2 alcanzados por nivel",niv.join(" "));if(niv.some(n=>n<150))fallas++;
  E.LOC.forEach((l,p)=>{for(const q of l||[]){let n=0;for(const [i,j,h] of Q){const e=X0+i*S-25,m=12-(Z0+j*S);if(Math.abs(h-E.F[p])<0.1&&e>q[1]+0.2&&e<q[3]-0.2&&m>q[2]+0.2&&m<q[4]-0.2)n++;}const A=(q[3]-q[1])*(q[4]-q[2]),k=Math.round(100*n*S*S/A);if(k<15){console.log("poco espacio",p,q[0],q[6],k+"%");if(k<3)fallas++;}}});}
// hasta Catalina (CONFIG.rescates): la escala está trancada en la calle y caída antes del último nivel. El único camino pasa por la mecánica a las comidas y por la losa caída
{const e0=-64.5,n0=136.2,k=Q.findIndex(([i,j,h])=>Math.abs(h-19.9)<0.1&&Math.hypot(X0+i*S-25-e0,12-(Z0+j*S)-n0)<0.4),P=[];for(let q=k;q>=0;q=Q[q][3])P.push([X0+Q[q][0]*S-25,12-(Z0+Q[q][1]*S),Q[q][2]]);
  const por=(r,y0,y1)=>P.some(([e,n,h])=>e>r[0]&&n>r[1]&&e<r[2]&&n<r[3]&&h>y0&&h<y1),v={llega:k>=0,m:Math.round(P.length*S),mecanica:por([-74,129.1,-64,130.7],1,4),losa:por([-88.6,121,-81.8,122.8],17,19.5),tranca:por([-62.2,108.5,-56.4,111.7],0.1,4.6),caida:por([-62.2,108.5,-57.9,111.7],16.6,19.8)};
  console.log("camino a Catalina",JSON.stringify(v));if(!v.llega||!v.mecanica||!v.losa||v.tranca||v.caida)fallas++;
  if(process.env.CAMINO)console.log(P.reverse().filter((q,i)=>i%25===0).map(q=>q.map(v=>v.toFixed(1)).join()).join(" "));}
if(r.malo.length||r.INV.length)fallas++;
console.log("ms total",Date.now()-t0);console.log(fallas?"FALLA: "+fallas:"OK");process.exit(fallas?1:0);
