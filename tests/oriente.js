// Hilera de Alberto Llona (lado oriente de la Plaza Mayor real): corre los constructores con primitivas de mentira (sin juego ni navegador)
// y revisa que no haya medidas inválidas ni cajas al revés, que se camine desde la vereda hasta cada piso abierto y que se llegue al botín.
// Uso: node tests/oriente.js
const fs=require("fs"),vm=require("vm"),W=require("path").join(__dirname,"..","js","mundo")+"/";
const rd=f=>fs.readFileSync(W+f,"utf8"),arq=rd("arquitectura.js"),piz=rd("muebles-piezas.js");
const fn=(src,n)=>{const i=src.indexOf("function "+n+"(");if(i<0)throw Error("falta "+n);let j=src.indexOf("{",src.indexOf(")",i)),d=0;for(;;j++){if(src[j]==="{")d++;else if(src[j]==="}"&&--d===0)break;}return src.slice(i,j+1);};
const g=vm.createContext({console,Math});
vm.runInContext(`"use strict";var FO=[0,0],FE=[1,0],FF=[0,1],FY=0,AY0=0,AU0=0,AV0=0,PF={ou:0,ov:0,k:0},PY=0,ASTAT={},AS,ACH,ACM,AIN,AGR,ACELL,AWHT=[1,1,1],DUS=[],INTR=[],LUZ=0,CONFIG={botin:{cajas:[]}};
var TRI=0,POR={},malo=[],INV=[],COLS=[];function mas(k,n,P){TRI+=n;POR[k]=(POR[k]||0)+n;for(const p of P)for(const v of p)if(!Number.isFinite(v)&&malo.length<5)malo.push(new Error("NaN "+k).stack);}
function C3(h){return [(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];}function cmul(c,f){return [c[0]*f,c[1]*f,c[2]*f];}function mmAdd(){}function alit(){LUZ++;}
function abx(k,a,b,c,d,e,f,col,s){albGir(k,a,b,c,d,e,f,col,s);}function pyFr(){FE=[1,0];FF=[0,1];FO=[0,0];FY=0;PF={ou:0,ov:0,k:0};PY=0;}
function aq(k,a,b,c,d,col){if(!col||col.length!==3)throw Error("sin color "+k);mas(k,2,[a,b,c,d,col]);}
function aseg(k,P,Q,s,col){if(!col)throw Error("sin color "+k);mas(k,8,[P,Q,col]);}function acylL(k,x,y,z,r,h,n,col,cap){if(!col)throw Error("sin color "+k);mas(k,n*(cap?3:2),[[x,y,z,r,h],col]);}
function LT(k,x,y,z,P,col,o){mas(k,P.length*(o&&o.seg||12)*2,[[x,y,z],col]);}function RB(k,a,b,c,d,e,f,r,col){mas(k,140,[[a,b,c,d,e,f],col]);}
function TB(k,p,r,col,o){mas(k,p.length*16,[...p,col]);}function SH(k,u,v,f,col){if(!Number.isFinite(f(0.5,0.5)[1]))throw Error("lámina");mas(k,u*v*2,[col]);}var SIN_DIBUJO=false;function ptNada(){}var pzPalma=ptNada,pzTrozo=ptNada,pzTira=ptNada,pzMata=ptNada,pzPiso=ptNada,pzConifera=ptNada,pzArbol=ptNada,pzFarolito=ptNada,pzFarol=ptNada,lerp=(a,b,t)=>a+(b-a)*t,dimc=c=>c,pzMancha=ptNada,pzCaja=ptNada,pzBarra=ptNada,LJ_SIN=[],PZ_LEVE=false;function pzChoca(x,y,z,w,h,d){acolW(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2);}
function acolW(x0,y0,z0,x1,y1,z1){const b={x0,x1,y0,y1,z0,z1};if(x1<=x0||y1<=y0||z1<=z0)INV.push(new Error("choque al revés "+[x0,y0,z0,x1,y1,z1].map(v=>v.toFixed(2))).stack);for(const k in b)if(!Number.isFinite(b[k]))malo.push(new Error("choque NaN").stack);COLS.push(b);return b;}
function duOf(cx,cz,hw,hd){const u={id:DUS.length+1,blds:[]};DUS.push(u);return u;}
`+["aRand","ivMinus","rectMinus","WP","lq","alb","acol"].map(n=>fn(arq,n)).join("\n")+"\n"+arq.split(/\r?\n/).find(l=>l.startsWith("const girado=")),g);
const FUENTES=["maipu-oriente-base.js","maipu-smapa.js","maipu-smapa-interior.js","maipu-tesoreria.js","maipu-tesoreria-interior.js","maipu-patio.js","maipu-biblioteca.js","maipu-biblioteca-interior.js","maipu-b-piezas.js","maipu-b-rubros.js","maipu-alberto-llona.js","maipu-teatro.js","maipu-teatro-interior.js","maipu-rapanui.js","maipu-estacionamiento.js","maipu-municipalidad.js","maipu-municipalidad-recinto.js"];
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
// caminata: celdas de 0,2 m, cuerpo de radio 0,26 y alto 1,56, peldaño 0,45
const S=0.2,X0=24,Z0=-226,NX=1860,NZ=1080,RR=0.26,H=1.56,ST=0.45,B=new Map();
for(const c of r.COLS)for(let i=Math.floor((c.x0-RR-X0)/S);i<=Math.ceil((c.x1+RR-X0)/S);i++)for(let j=Math.floor((c.z0-RR-Z0)/S);j<=Math.ceil((c.z1+RR-Z0)/S);j++){if(i<0||j<0||i>=NX||j>=NZ)continue;const x=X0+i*S,z=Z0+j*S;
  if(x+RR>c.x0+1e-4&&x-RR<c.x1-1e-4&&z+RR>c.z0+1e-4&&z-RR<c.z1-1e-4){const k=i*2000+j;let l=B.get(k);if(!l)B.set(k,l=[]);l.push(c.y0,c.y1);}}
const piso=(i,j,y)=>{const l=B.get(i*2000+j)||[];let h=0.15;for(let q=0;q<l.length;q+=2)if(l[q+1]<=y+ST+1e-6&&l[q+1]>h)h=l[q+1];for(let q=0;q<l.length;q+=2)if(l[q]<h+H-1e-4&&l[q+1]>h+1e-4)return null;return h;};
const V=new Set(),Q=[],put=(i,j,h)=>{const k=i+","+j+","+Math.round(h*20);if(!V.has(k)){V.add(k);Q.push([i,j,h]);}};put(Math.round((184-X0)/S),Math.round((-26-Z0)/S),0.15);
for(let q=0;q<Q.length;q++){const [i,j,y]=Q[q];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b;if(u<0||v<0||u>=NX||v>=NZ)continue;const h=piso(u,v,y);if(h!=null&&h>y-1.2)put(u,v,h);}}
const cerca=(x,y,z,d)=>Q.some(([i,j,h])=>Math.abs(h-y)<0.3&&Math.hypot(X0+i*S-x,Z0+j*S-z)<d);let fallas=r.malo.length+r.INV.length;
const PZ=vm.runInContext("PZ",g),R2=q=>Math.hypot(q.hu,q.hv),pen=(A,B)=>{let m=Math.min(A.y1,B.y1)-Math.max(A.y0,B.y0);if(m<=0)return 0;const dx=B.x-A.x,dz=B.z-A.z,d=(p,q)=>Math.abs(p[0]*q[0]+p[1]*q[1]);
  for(const e of [A.e,A.f,B.e,B.f]){const o=A.hu*d(A.e,e)+A.hv*d(A.f,e)+B.hu*d(B.e,e)+B.hv*d(B.f,e)-Math.abs(dx*e[0]+dz*e[1]);if(o<=0)return 0;m=Math.min(m,o);}return m;};
const SUELTO=/Tirados/,VID=/^glass /,FIJA=/^(conc|stuc|pint|met|cromo|marmol) /,CR=new Map();for(let i=0;i<PZ.length;i++)for(let j=i+1;j<PZ.length;j++){const A=PZ[i],B=PZ[j];if(SUELTO.test(A.n)||SUELTO.test(B.n)||A.o===B.o&&(A.o||VID.test(A.n)||VID.test(B.n)||FIJA.test(A.n)&&FIJA.test(B.n)||A.n.split(" ")[0]===B.n.split(" ")[0])||Math.hypot(A.x-B.x,A.z-B.z)>R2(A)+R2(B))continue;const p=pen(A,B);if(p>(A.o||B.o?0.03:0.06)){const k=A.n+"  ×  "+B.n;if(!(CR.get(k)>p))CR.set(k,p);}}
for(const [k,p] of [...CR].sort((a,b)=>b[1]-a[1]).slice(0,40))console.log("SE CRUZA",p.toFixed(2)+" m",k);fallas+=CR.size;
for(const c of r.C){const ok=cerca(c.x,c.y,c.z,0.9);if(!ok)fallas++;console.log(ok?"se llega":"NO SE LLEGA",c.id,c.x,c.y,c.z);}
// zonas en el marco del edificio: [nombre, esquina x, z, a0,b0,a1,b1, y, m² mínimos]; mínimo 0 = debe quedar cerrada

for(const [n,x,z,a0,b0,a1,b1,y,min,A=0.0594] of [["hall",180,-71,5,9,12,34,.15,90],["espera",180,-71,.5,9,5,28,.15,25],["funcionarios",180,-71,13,9,16.5,34,.15,30],["archivo",180,-71,3.4,.5,9.8,7.8,.15,15],["cocina",180,-71,10.2,5,16.6,7.8,.15,6],["baños",180,-71,10.2,.5,16.6,4,.15,4],
  ["oficina piso 2",180,-71,1.3,15,10.2,34,4.65,60],["salas piso 2",180,-71,10.6,15,15.8,34.5,4.65,30],["sala de pagos",181.34,-146.53,13.3,.5,33,8,.15,90],["detrás de las ventanillas",181.34,-146.53,14,9.3,29,13.4,.15,35],["bóveda",181.34,-146.53,29.7,9.5,33.4,13.4,.15,6],["oficina de pagos",181.34,-146.53,.5,.5,12.8,9,.15,60],["archivo aplastado",181.34,-146.53,.5,9.4,12.8,13.4,.15,0],["patio",181.34,-146.53,9.5,-15.5,36,-.5,.15,280],["terraza de los toros",181.34,-146.53,37,-15,45,-1,1.65,0],
  ["sala de lectura",184.92,-176.99,.5,.5,15.8,13.7,.2,90,.08],["sala infantil",184.92,-176.99,16.3,.5,27,13.7,.2,85,.08],["auditorio",184.92,-176.99,27.6,.5,40,13.7,.2,0,.08],
  ["librería",182.2,-116,.5,.8,7,6,.2,14,.0434],["fuente de soda",182.2,-116,.5,12,8,17.6,.2,15,.0434],["peluquería",182.2,-116,.5,18.4,6.6,22.4,.2,10,.0434],["almacén",182.2,-116,.5,28.2,8,33.6,.2,18,.0434],["trámites",180.39,-129.75,2.4,.5,9.4,8.4,.2,22,.0637],["ferretería",192.6,-105.4,1.5,1.4,6.8,5.2,.2,7,.0434],
  ["estacionamiento",0,0,199,-108,229,-33,.15,1500,0],["caseta",207.3,-83.4,.4,.7,2.4,4.2,.2,2.5,0.03],["canchas",0,0,83,-206,113,-173,.15,700,0],["club",96,-197,.4,.9,3.8,4.2,.2,3,0],["círculo",0,0,124,-183,134,-174,.15,40,0],
  ["hall del teatro",33,-221.5,.4,15,6.6,34,.2,55,0],["hall, piso 2",33,-221.5,.4,15,6.6,34,3.9,45,0],["platea",33,-221.5,14,16,36,34,.2,170,0],["escenario",33,-221.5,37,13,49,34,1.3,120,0],["pasillo del teatro",33,-221.5,8,41,36.5,43.1,.2,25,0],["boletería",33,-221.5,10.6,35,16.8,40.6,.2,12,0],["camarín grande",33,-221.5,17.3,35,23.8,40.6,.2,14,0],["camarín chico",33,-221.5,24.3,35,30.3,40.6,.2,14,0],["techo de la sala",33,-221.5,8,16,36,34,8.5,0,0],
  ["despacho",303,-101.1,.4,7.4,4.7,13.6,.3,9,0],["secretaría",303,-101.1,.4,.4,4.7,7,.3,9,0],["hall municipal",303,-101.1,5.2,.4,9.8,13.8,.3,22,0],["archivo municipal",303,-101.1,10.2,.4,14.8,4.2,.3,4,0],["sala del concejo",303,-101.1,10.2,4.7,14.8,13.8,.3,14,0],["mansarda",303,-101.1,.5,2.2,14.7,12,3.55,50,0],["cocina municipal",303.4,-107.6,.4,.4,10,6.2,.3,25,0],
  ["atención pabellón",262,-91.8,.4,4.8,5,11.8,.2,10,-.016],["casino",262,-91.8,6,14.8,10.6,21.2,.2,8,-.016],["galpón de teja",299.2,-161.3,.8,19.8,7,25.2,.2,12,0],["oficinas grises",308.4,-164.6,1.6,.5,7.4,6,.2,9,0],["juzgado",368.1,-185.4,8.2,7,22.8,15.4,.2,60,.092],["sala de audiencias",368.1,-185.4,2.8,4.6,7.5,18,.2,16,.092],["custodia",368.1,-185.4,15.2,.5,22.8,6.4,.2,18,.092],["actuarios",368.1,-185.4,15.2,16.2,22.8,21.8,.2,14,.092],["juzgado chico",373.3,-147.3,1.9,.5,6.5,6,.2,7,.1],["parque",0,0,276,-84,384,-28,.15,3500,0],["puente",0,0,335.5,-58.2,338,-57,.93,1,0],
  ["derrumbe norte",180,-71,1.3,1,15.8,10,4.65,0],["piso 3",180,-71,1.3,1,15.8,39,8.15,0],["techo",180,-71,0,0,17,40,11.85,0]]){
  const ca=Math.cos(A),sa=Math.sin(A);let k=0;for(const [i,j,h] of Q){if(Math.abs(h-y)>0.06)continue;const dx=X0+i*S-x,dz=Z0+j*S-z,a=dx*ca+dz*sa,b=-dx*sa+dz*ca;if(a>a0&&a<a1&&b>b0&&b<b1)k++;}
  const m=k*S*S,ok=min?m>=min:m===0;if(!ok)fallas++;console.log(ok?"✓":"✗",n,m.toFixed(1)+" m²");}
console.log(fallas?"FALLA: "+fallas:"OK");process.exit(fallas?1:0);
