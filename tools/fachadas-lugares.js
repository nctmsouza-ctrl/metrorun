// Busca en el mapa armado dónde cabe algo en las fachadas y los techos, y escribe js/mundo/fachadas-muros-datos.js y fachadas-techos-datos.js.
// Mira con rayos cada muro que da a la calle: tiene que ser parejo, sin ventana ni letrero, con suelo abajo y cielo arriba. Repetir si cambian edificios.
// Uso: node tools/tester/mesa.js 3072 "?prueba=real&solo&intro=no&hora=17" . 1600   y, con el mapa listo: node tools/fachadas-lugares.js 3072 [archivo con los lugares ya buscados]
const fs=require("fs"),PIDE=`return await p.evaluate(()=>{if(!window.FQ){window.FQ=[];for(let x=-420;x<420;x+=70)for(let z=-520;z<420;z+=70)FQ.push([x,x+70,z,z+70]);}
const T0=performance.now(),MUR=new Set(),NO=new Set();for(const k in AQM){const b=k.replace("#","");if(["stuc","brick","pint","conc","zinc","pand"].includes(b))MUR.add(AQM[k]);if(["glass","gfake","mugre","hoja"].includes(b))NO.add(AQM[k]);}

const NN=new Set([AQM.glass,AQM["glass#"],AQM.gfake,AQM["gfake#"]]);
if(!window.FM){window.FM=[];scene.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.isBatchedMesh||m.isSkinnedMesh)return;const g=m.geometry,P=g.attributes.position;if(!P)return;const mt=Array.isArray(m.material)?m.material[0]:m.material;if(NO.has(mt)&&!NN.has(mt)||/PZ_(HOJ|HJR|DEC|AGU|CAB)|cielo|ceniza/.test(m.name))return;if(!g.boundingSphere)g.computeBoundingSphere();const s=g.boundingSphere.clone().applyMatrix4(m.matrixWorld);if(s.radius>3000)return;FM.push([m,s,MUR.has(mt)?1:0]);});window.FS={L:[],H:new Map()};}
const C=3,v=new THREE.Vector3(),out=[];
const tile=(X0,X1,Z0,Z1)=>{const mg=14,V=[],M=[],W=[],G=new Map(),x0=X0-mg,x1=X1+mg,z0=Z0-mg,z1=Z1+mg;
 for(const [m,s,mu] of FM){if(s.center.x+s.radius<x0||s.center.x-s.radius>x1||s.center.z+s.radius<z0||s.center.z-s.radius>z1)continue;const g=m.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count,E=m.matrixWorld.elements,A=P.array,st=P.isInterleavedBufferAttribute?0:P.itemSize;if(!st)continue;const id=E[0]===1&&E[12]===0&&E[13]===0&&E[14]===0&&E[10]===1;const q=new Float64Array(9);
  for(let i=0;i+2<n;i+=3){const k0=(I?I.array[i]:i)*st;if(id){const a=A[k0],c=A[k0+2];if(a<x0-60||a>x1+60||c<z0-60||c>z1+60)continue;}
   for(let j=0;j<3;j++){const k=(I?I.array[i+j]:i+j)*st;if(id){q[j*3]=A[k];q[j*3+1]=A[k+1];q[j*3+2]=A[k+2];}else{v.set(A[k],A[k+1],A[k+2]).applyMatrix4(m.matrixWorld);q[j*3]=v.x;q[j*3+1]=v.y;q[j*3+2]=v.z;}}
   const a0=Math.min(q[0],q[3],q[6]),a1=Math.max(q[0],q[3],q[6]),b0=Math.min(q[1],q[4],q[7]),b1=Math.max(q[1],q[4],q[7]),c0=Math.min(q[2],q[5],q[8]),c1=Math.max(q[2],q[5],q[8]);
   if(a1<x0||a0>x1||c1<z0||c0>z1||b1<-1||Math.max(a1-a0,b1-b0,c1-c0)<.12||a1-a0>400||c1-c0>400)continue;
   const t=M.length;for(let j=0;j<9;j++)V.push(q[j]);M.push(mu);for(let a=Math.floor(Math.max(a0,x0)/C);a<=Math.floor(Math.min(a1,x1)/C);a++)for(let b=Math.floor(Math.max(c0,z0)/C);b<=Math.floor(Math.min(c1,z1)/C);b++){const k=a*8192+b;let l=G.get(k);if(!l)G.set(k,l=[]);l.push(t);}
   if(mu){const ux=q[3]-q[0],uy=q[4]-q[1],uz=q[5]-q[2],wx=q[6]-q[0],wy=q[7]-q[1],wz=q[8]-q[2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,l=Math.hypot(nx,ny,nz);if(l/2>1.6&&Math.abs(ny/l)<.02)W.push([t,nx/l,nz/l,l/2]);}}}
 const ray=(ox,oy,oz,dx,dy,dz,max)=>{let best=max,bi=-1;const pr=k=>{const l=G.get(k);if(l)for(const i of l){const a=i*9,ex=V[a+3]-V[a],ey=V[a+4]-V[a+1],ez=V[a+5]-V[a+2],fx=V[a+6]-V[a],fy=V[a+7]-V[a+1],fz=V[a+8]-V[a+2],px=dy*fz-dz*fy,py=dz*fx-dx*fz,pz=dx*fy-dy*fx,D=ex*px+ey*py+ez*pz;if(D<1e-9&&D>-1e-9)continue;const tx=ox-V[a],ty=oy-V[a+1],tz=oz-V[a+2],u=(tx*px+ty*py+tz*pz)/D;if(u<-1e-5||u>1.00001)continue;const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex,w=(dx*qx+dy*qy+dz*qz)/D;if(w<-1e-5||u+w>1.00001)continue;const t=(fx*qx+fy*qy+fz*qz)/D;if(t>1e-4&&t<best){best=t;bi=i;}}};
  let x=Math.floor(ox/C),z=Math.floor(oz/C),t=0;const sx=dx>0?1:-1,sz=dz>0?1:-1,ax=Math.abs(dx)>1e-9?C/Math.abs(dx):1e9,az=Math.abs(dz)>1e-9?C/Math.abs(dz):1e9;let tx=ax<1e9?((x+(sx>0?1:0))*C-ox)/dx:1e9,tz=az<1e9?((z+(sz>0?1:0))*C-oz)/dz:1e9;
  while(t<=best){pr(x*8192+z);if(tx<tz){t=tx;tx+=ax;x+=sx;}else{t=tz;tz+=az;z+=sz;}if(t>1e8)break;}return bi<0?null:[best,M[bi]];};
 const R=aRand((X0*31+Z0*17|0)+991),r=(a,b)=>a+(b-a)*R(),L=FS.L,H=FS.H,hk=(x,z)=>Math.floor(x/12)*4096+Math.floor(z/12);
 const lejos=(k,x,y,z,d)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of H.get(hk(x+i*12,z+j*12))||[]){const e=Math.hypot(q[1]-x,q[2]-y,q[3]-z);if(e<(q[0]===k?d:1.1))return false;}return true;};
 const pon=(k,x,y,z,g,l=0)=>{const q=[k,x,y,z,g,l];L.push(q);const h=hk(x,z);(H.get(h)||H.set(h,[]).get(h)).push(q);};
 for(const [t,nx,nz,ar] of W){const a=t*9;const n=Math.min(6,Math.max(R()<ar/9?1:0,Math.round(ar/9)));for(let s=0;s<n;s++){let u=R(),w=R();if(u+w>1){u=1-u;w=1-w;}const sx=V[a]+(V[a+3]-V[a])*u+(V[a+6]-V[a])*w,sy=V[a+1]+(V[a+4]-V[a+1])*u+(V[a+7]-V[a+1])*w,sz=V[a+2]+(V[a+5]-V[a+2])*u+(V[a+8]-V[a+2])*w;
  if(sx<X0||sx>=X1||sz<Z0||sz>=Z1||sy>16)continue;const tx=nz,tz=-nx,g=Math.atan2(nx,nz);
  if(ray(sx+nx*.5,sy,sz+nz*.5,0,1,0,60)||ray(sx+nx*.05,sy,sz+nz*.05,nx,0,nz,3.5))continue;const d=ray(sx+nx*.7,sy,sz+nz*.7,0,-1,0,40);if(!d)continue;const gy=sy-d[0];if(gy<-1||gy>3||sy-gy<.4)continue;
  // ¿hay muro parejo en (e a lo largo, y)?
  const m=(e,y)=>{const q=ray(sx+tx*e+nx*.45,y,sz+tz*e+nz*.45,-nx,0,-nz,.5);return !!q&&q[1]===1&&Math.abs(q[0]-.45)<.025;};
  const pano=(e,y,hw,hh)=>m(e,y)&&m(e-hw,y-hh)&&m(e+hw,y-hh)&&m(e-hw,y+hh)&&m(e+hw,y+hh)&&m(e,y+hh)&&m(e,y-hh)&&m(e-hw,y)&&m(e+hw,y);
  let top=sy;while(top<30&&m(0,top+.25))top+=.25;const P=(e,o)=>[sx+tx*e+nx*o,sz+tz*e+nz*o];
  // techo, cerca de la orilla
  if(top-gy>2.8&&top<24){const o=-r(1,3.2),e=r(-.8,.8),[x,z]=P(e,o),q=ray(x,top+3.5,z,0,-1,0,5.2);if(q){const y=top+3.5-q[0];if([[.75,0],[-.75,0],[0,.75],[0,-.75]].every(([i,j])=>{const h=ray(x+i,top+3.5,z+j,0,-1,0,5.2);return h&&Math.abs(h[0]-q[0])<.05;})){const c=R(),k=c<.24?"estanque":c<.5?"antena":c<.66?"parabola":c<.84?"hongo":"motor";if(lejos(k,x,y,z,k==="estanque"?17:k==="antena"?13:9)&&lejos("",x,y,z,3))pon(k,x,y,z,g);}}}
  const alto=top-gy,c=R();
  if(c<.3&&alto>2.8){let e=0;const dir=R()<.5?1:-1,y=Math.min(top-.4,gy+2);while(Math.abs(e)<9&&m(e+dir*.4,y))e+=dir*.4;e-=dir*.05;if(m(e,y)){let y0=top,ok=true;for(let h=gy+.3;h<top;h+=.45)if(!m(e,h)||!m(e-dir*.14,h)){ok=false;break;}const [x,z]=P(e-dir*.07,0);if(ok&&lejos("bajada",x,gy+1,z,7))pon("bajada",x,gy,z,g,top-gy);}}
  else if(c<.5){const y=gy+r(2.5,Math.min(alto-.6,7));if(alto>3.2&&pano(0,y,.56,.5)&&lejos("clima",sx,y,sz,5.5))pon("clima",sx,y,sz,g);}
  else if(c<.66){const y=gy+1.45;if(alto>2.6&&pano(0,y,.3,.42)&&m(0,y+.8)&&m(0,y+1.1)&&lejos("tablero",sx,y,sz,11))pon("tablero",sx,y,sz,g,Math.min(alto-1.5,2.2));}
  else if(c<.76){const y=gy+r(2.3,Math.min(alto-.4,6));if(alto>2.8&&pano(0,y,.32,.3)&&lejos("rejilla",sx,y,sz,8))pon("rejilla",sx,y,sz,g);}
  else if(c<.86){const y=gy+r(2.7,3.4);if(y<top-.3&&pano(0,y,.15,.2)&&lejos("farol",sx,y,sz,10))pon("farol",sx,y,sz,g);}
  else{const y=gy+r(2.7,Math.min(alto-.3,4.6));if(alto>3.1&&m(0,y)){let a0=0,a1=0;while(a0>-9&&m(a0-.4,y)&&m(a0-.4,y-.35))a0-=.4;while(a1<9&&m(a1+.4,y)&&m(a1+.4,y-.35))a1+=.4;const l=a1-a0;const [x,z]=P((a0+a1)/2,0);if(l>3.5&&lejos("cable",x,y,z,7))pon("cable",x,y,z,g,l);}}
 }}
 return [M.length,W.length];};
let nt=0;while(FQ.length&&performance.now()-T0<55000){const q=FQ.shift();const o=tile(...q);nt+=o[0];}
const c={};for(const q of FS.L)c[q[0]]=(c[q[0]]||0)+1;return JSON.stringify({faltan:FQ.length,c,L:FQ.length?null:FS.L.map(q=>q.map(v=>typeof v==="number"?+v.toFixed(3):v))});});
`;
const LETRA={estanque:"e",antena:"a",parabola:"p",hongo:"h",motor:"m",bajada:"b",clima:"c",tablero:"t",rejilla:"r",farol:"f",cable:"l"},TECHO="eaphm";
(async()=>{
  let L=process.argv[3]&&JSON.parse(fs.readFileSync(process.argv[3],"utf8"));if(typeof L==="string")L=JSON.parse(L);
  while(!L){const t=await(await fetch("http://127.0.0.1:"+(process.argv[2]||3072)+"/",{method:"POST",body:PIDE})).text(),o=JSON.parse(JSON.parse(t.slice(0,t.lastIndexOf('"')+1)));console.log("faltan",o.faltan,JSON.stringify(o.c));L=o.L;}
  // más seguido cerca del centro, donde más se camina; azar fijo
  let s=77;const R=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const n=(v,k)=>{const t=Math.max(0,Math.round(v)).toString(36);if(t.length>k)throw Error("no cabe "+v);return t.padStart(k,"0");},sale={muros:[],techos:[]};
  for(const [k,x,y,z,g,l] of L){const d=Math.hypot(x,z+20),q=d<150?.85:d<270?.55:.28;if(R()>q)continue;const c=LETRA[k];
    sale[TECHO.includes(c)?"techos":"muros"].push(c+n((x+500)*100,4)+n((z+600)*100,4)+n((y+5)*100,3)+n(((g+6.28319)%6.28319)/6.28319*1295,2)+n(l*10,2));}
  for(const k in sale){const f="js/mundo/fachadas-"+k+"-datos.js",T=sale[k].sort(),F=[];for(let i=0;i<T.length;i+=100)F.push('"'+T.slice(i,i+100).join("")+'"');
    fs.writeFileSync(__dirname+"/../"+f,"/* Metrorunners · "+f+" — GENERADO por tools/fachadas-lugares.js, no se edita a mano. Cada 16 letras, una cosa: tipo, x, z, y en cm, giro y largo en dm (base 36). Lo lee fachadas.js. */\n\"use strict\";\nconst FACH_"+k.toUpperCase()+"=[\n"+F.join(",\n")+"\n].join(\"\");\n");
    console.log(f,T.length,fs.statSync(__dirname+"/../"+f).size);}
})();
