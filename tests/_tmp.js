// Hilera de Alberto Llona (lado oriente de la Plaza Mayor real): corre los constructores con primitivas de mentira (sin juego ni navegador)
// y revisa que no haya medidas inválidas ni cajas al revés, que se camine desde la vereda hasta cada piso abierto y que se llegue al botín.
// Uso: node tests/oriente.js
const fs=require("fs"),vm=require("vm"),W=require("path").join(__dirname,"..","js","mundo")+"/";
const rd=f=>fs.readFileSync(W+f,"utf8"),arq=rd("arquitectura.js"),piz=rd("muebles-piezas.js");
const fn=(src,n)=>{const i=src.indexOf("function "+n+"(");if(i<0)throw Error("falta "+n);let j=src.indexOf("{",src.indexOf(")",i)),d=0;for(;;j++){if(src[j]==="{")d++;else if(src[j]==="}"&&--d===0)break;}return src.slice(i,j+1);};
const g=vm.createContext({console,Math});
vm.runInContext(`"use strict";var FO=[0,0],FE=[1,0],FF=[0,1],FY=0,AY0=0,AU0=0,AV0=0,PF={ou:0,ov:0,k:0},PY=0,ASTAT={},AS,ACH,ACM,AIN,AGR,ACELL,AWHT=[1,1,1],DUS=[],INTR=[],LUZ=0,CONFIG={botin:{cajas:[]},piscinaReal:{hoyo:{x0:165,x1:191,z0:-294,z1:-244}}};
var TRI=0,POR={},malo=[],INV=[],COLS=[];function mas(k,n,P){TRI+=n;POR[k]=(POR[k]||0)+n;for(const p of P)for(const v of p)if(!Number.isFinite(v)&&malo.length<5)malo.push(new Error("NaN "+k).stack);}
function C3(h){return [(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];}function cmul(c,f){return [c[0]*f,c[1]*f,c[2]*f];}function mmAdd(){}function alit(){LUZ++;}
function abx(k,a,b,c,d,e,f,col,s){albGir(k,a,b,c,d,e,f,col,s);}function pyFr(){FE=[1,0];FF=[0,1];FO=[0,0];FY=0;PF={ou:0,ov:0,k:0};PY=0;}
function aq(k,a,b,c,d,col){if(!col||col.length!==3)throw Error("sin color "+k);mas(k,2,[a,b,c,d,col]);}
function aseg(k,P,Q,s,col){if(!col)throw Error("sin color "+k);mas(k,8,[P,Q,col]);}function acylL(k,x,y,z,r,h,n,col,cap){if(!col)throw Error("sin color "+k);mas(k,n*(cap?3:2),[[x,y,z,r,h],col]);}
function LT(k,x,y,z,P,col,o){mas(k,P.length*(o&&o.seg||12)*2,[[x,y,z],col]);}function RB(k,a,b,c,d,e,f,r,col){mas(k,140,[[a,b,c,d,e,f],col]);}
var ATX={};function TB(k,p,r,col,o){mas(k,p.length*16,[...p,col]);}function SH(k,u,v,f,col){if(!Number.isFinite(f(0.5,0.5)[1]))throw Error("lámina");mas(k,u*v*2,[col]);}var SIN_DIBUJO=false;function ptNada(){}var pzPalma=ptNada,pzTrozo=ptNada,pzTira=ptNada,pzMata=ptNada,pzPiso=ptNada,pzConifera=ptNada,pzArbol=ptNada,pzFarolito=ptNada,pzFarol=ptNada,lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dimc=c=>c,pzMancha=ptNada,pzMalla=ptNada,pzCaja=ptNada,pzBarra=ptNada,LJ_SIN=[],PZ_LEVE=false;function pzChoca(x,y,z,w,h,d){acolW(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2);}
function addBox(x,y,z,w,h,d){if(y+h>0)acolW(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2);}function acolW(x0,y0,z0,x1,y1,z1){const b={x0,x1,y0,y1,z0,z1};if(x1<=x0||y1<=y0||z1<=z0)INV.push(new Error("choque al revés "+[x0,y0,z0,x1,y1,z1].map(v=>v.toFixed(2))).stack);for(const k in b)if(!Number.isFinite(b[k]))malo.push(new Error("choque NaN").stack);COLS.push(b);return b;}
function duOf(cx,cz,hw,hd){const u={id:DUS.length+1,blds:[]};DUS.push(u);return u;}
`+["aRand","ivMinus","rectMinus","WP","lq","alb","acol"].map(n=>fn(arq,n)).join("\n")+"\n"+fn(rd("maipu-plaza-metro.js"),"pzFilas")+"\n"+arq.split(/\r?\n/).find(l=>l.startsWith("const girado=")),g);
const FUENTES=["maipu-oriente-base.js","maipu-smapa.js","maipu-smapa-interior.js","maipu-tesoreria.js","maipu-tesoreria-interior.js","maipu-patio.js","maipu-biblioteca.js","maipu-biblioteca-interior.js","maipu-b-piezas.js","maipu-b-rubros.js","maipu-alberto-llona.js","maipu-teatro.js","maipu-teatro-interior.js","maipu-rapanui.js","maipu-estacionamiento.js","maipu-municipalidad.js","maipu-municipalidad-recinto.js","maipu-mercado.js","maipu-mercado-interior.js","maipu-piscina.js","maipu-piscina-camarines.js","maipu-ramirez.js","maipu-consistorial.js","maipu-estadio.js","maipu-estadio-gimnasios.js","maipu-campus-rubros.js","maipu-instituto.js","maipu-instituto-recinto.js","maipu-universidad.js","maipu-medicos-muebles.js","maipu-sur-base.js","maipu-sur-rubros.js","maipu-sur-monumento.js","maipu-sur-casas.js","maipu-transversal.js","maipu-transversal-frente.js","maipu-bomberos.js","maipu-abril-poniente.js","maipu-abril-carmen.js","maipu-rodriguez.js","maipu-abril-norte.js","maipu-plaza-monumento.js","maipu-chacabuco.js","maipu-obra.js","maipu-rejas.js"];
for(const f of FUENTES)vm.runInContext(rd(f),g,{filename:f});
// cada caja queda anotada con su mueble (la llamada a orEn que la dibuja) para buscar piezas que se atraviesen
vm.runInContext(`var PZ=[],OBJ=0,NOBJ=0,orEn0=orEn,orB0=orB;orEn=function(a,b,c,y,f){const o=OBJ;OBJ=o||++NOBJ;const l=(new Error().stack.split("\\n").slice(2,4).map(s=>(s.match(/at ([^ ]+).*?:(\\d+):\\d+/)||[]).slice(1).join(":")).join(" < "));const v=NOM;if(!o)NOM=l+" ("+a.toFixed(1)+", "+b.toFixed(1)+")";orEn0(a,b,c,y,f);OBJ=o;NOM=v;};var NOM="";
orB=function(k,a0,b0,a1,b1,y0,y1,col,s){if(a1-a0>1e-3&&b1-b0>1e-3&&y1-y0>1e-3){const p=WP((a0+a1)/2,0,(b0+b1)/2);PZ.push({o:OBJ,n:NOM||k+" "+[a0,b0,a1,b1].map(v=>v.toFixed(1)),x:p[0],z:p[2],e:FE,f:FF,hu:(a1-a0)/2,hv:(b1-b0)/2,y0,y1});}orB0(k,a0,b0,a1,b1,y0,y1,col,s);};
// de los muebles con piezas redondeadas cuenta su volumen de choque, 3 cm más chico
var enTecho=false,orTecho0=orTecho;orTecho=function(...a){enTecho=true;orTecho0(...a);enTecho=false;};var orCol0=orCol;orCol=function(a0,b0,a1,b1,y0,y1){if(OBJ&&!enTecho&&a1-a0>0.1&&b1-b0>0.1){const p=WP((a0+a1)/2,0,(b0+b1)/2);PZ.push({o:OBJ,n:NOM,x:p[0],z:p[2],e:FE,f:FF,hu:(a1-a0)/2-0.03,hv:(b1-b0)/2-0.03,y0:y0+0.02,y1});}orCol0(a0,b0,a1,b1,y0,y1);};`,g);
vm.runInContext("mrOriente();var FIJO=TRI,NF=COLS.length;for(const u of DUS){TRI=0;for(const b of u.blds)for(const _ of b.gen(b));u.tri=TRI;}",g);
const r=vm.runInContext("({FIJO,NF,U:DUS.map(u=>u.tri),COLS,malo,INV,LUZ,C:CONFIG.botin.cajas,POR})",g);
console.log("triángulos fijos",r.FIJO,"detalle",r.U.join(),"choques",r.COLS.length,"(fijos "+r.NF+") luces",r.LUZ);
console.log(Object.entries(r.POR).sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>x.join(" ")).join(" · "));
for(const e of [...r.malo,...r.INV].slice(0,4))console.log(e);
const H=vm.runInContext("MAIPU_LEJOS.casas.filter(q=>!ljSin(q[0]/10,q[1]/10))",g);console.log("CASAS",H.length);
