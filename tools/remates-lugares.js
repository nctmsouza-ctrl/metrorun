// Busca en el mapa armado el borde de arriba y el pie de cada muro que da a la calle, y escribe js/mundo/remates-datos.js (lo lee remates.js). Repetir si cambian edificios.
// Mismos rayos que fachadas-lugares.js: r es un borde con cielo arriba; z, un muro parejo que llega al suelo; p, dónde cabe un pilar entero (el largo es su alto); c, una franja limpia a 3 m para la cadena de hormigón; v y d, el borde de abajo y el de arriba de cada ventana (alféizar y dintel); j, sus costados, si el vidrio está pegado al muro sin vano (el largo es su alto). Los que miden menos de un metro no van.
// Con CONFIG.mundo.remates en 0 mientras se busca: si no, encuentra los que ya puso.
// Uso: node tools/tester/mesa.js 3072 "?prueba=real&solo&intro=no&hora=17" . 1600   y, con el mapa listo: node tools/remates-lugares.js 3072
const fs=require("fs"),PIDE=`return await p.evaluate(()=>{if(!window.rmCo){window.rmCo=[];for(let x=-420;x<420;x+=70)for(let z=-520;z<420;z+=70)rmCo.push([x,x+70,z,z+70]);}
const MUR=new Set(),NO=new Set();for(const k in AQM){const b=k.replace("#","");if(["stuc","brick","pint","conc","zinc","pand"].includes(b))MUR.add(AQM[k]);if(["glass","gfake","mugre","hoja"].includes(b))NO.add(AQM[k]);}

const NN=new Set([AQM.glass,AQM["glass#"],AQM.gfake,AQM["gfake#"]]);
if(!window.FM){window.FM=[];scene.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.isBatchedMesh||m.isSkinnedMesh)return;const g=m.geometry,P=g.attributes.position;if(!P)return;const mt=Array.isArray(m.material)?m.material[0]:m.material;if(NO.has(mt)&&!NN.has(mt)||/PZ_(HOJ|HJR|DEC|AGU|CAB)|cielo|ceniza/.test(m.name))return;if(!g.boundingSphere)g.computeBoundingSphere();const s=g.boundingSphere.clone().applyMatrix4(m.matrixWorld);if(s.radius>3000)return;FM.push([m,s,MUR.has(mt)?1:NN.has(mt)||mt.type==="ShaderMaterial"&&!m.isPoints?2:0]);});}window.rmSa=window.rmSa||[];window.rmVi=window.rmVi||new Set();
const C=3,v=new THREE.Vector3(),out=[];
const tile=(X0,X1,Z0,Z1)=>{const mg=14,V=[],M=[],W=[],G=new Map(),x0=X0-mg,x1=X1+mg,z0=Z0-mg,z1=Z1+mg;
 for(const [m,s,mu] of FM){if(s.center.x+s.radius<x0||s.center.x-s.radius>x1||s.center.z+s.radius<z0||s.center.z-s.radius>z1)continue;const g=m.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count,E=m.matrixWorld.elements,A=P.array,st=P.isInterleavedBufferAttribute?0:P.itemSize;if(!st)continue;const id=E[0]===1&&E[12]===0&&E[13]===0&&E[14]===0&&E[10]===1;const q=new Float64Array(9);
  for(let i=0;i+2<n;i+=3){const k0=(I?I.array[i]:i)*st;if(id){const a=A[k0],c=A[k0+2];if(a<x0-60||a>x1+60||c<z0-60||c>z1+60)continue;}
   for(let j=0;j<3;j++){const k=(I?I.array[i+j]:i+j)*st;if(id){q[j*3]=A[k];q[j*3+1]=A[k+1];q[j*3+2]=A[k+2];}else{v.set(A[k],A[k+1],A[k+2]).applyMatrix4(m.matrixWorld);q[j*3]=v.x;q[j*3+1]=v.y;q[j*3+2]=v.z;}}
   const a0=Math.min(q[0],q[3],q[6]),a1=Math.max(q[0],q[3],q[6]),b0=Math.min(q[1],q[4],q[7]),b1=Math.max(q[1],q[4],q[7]),c0=Math.min(q[2],q[5],q[8]),c1=Math.max(q[2],q[5],q[8]);
   if(a1<x0||a0>x1||c1<z0||c0>z1||b1<-1||Math.max(a1-a0,b1-b0,c1-c0)<.12||a1-a0>400||c1-c0>400)continue;
   const t=M.length;for(let j=0;j<9;j++)V.push(q[j]);M.push(mu);for(let a=Math.floor(Math.max(a0,x0)/C);a<=Math.floor(Math.min(a1,x1)/C);a++)for(let b=Math.floor(Math.max(c0,z0)/C);b<=Math.floor(Math.min(c1,z1)/C);b++){const k=a*8192+b;let l=G.get(k);if(!l)G.set(k,l=[]);l.push(t);}
   if(mu===1){const ux=q[3]-q[0],uy=q[4]-q[1],uz=q[5]-q[2],wx=q[6]-q[0],wy=q[7]-q[1],wz=q[8]-q[2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,l=Math.hypot(nx,ny,nz);if(l/2>1.6&&Math.abs(ny/l)<.02)W.push([t,nx/l,nz/l,l/2]);}}}
 const ray=(ox,oy,oz,dx,dy,dz,max)=>{let best=max,bi=-1;const pr=k=>{const l=G.get(k);if(l)for(const i of l){const a=i*9,ex=V[a+3]-V[a],ey=V[a+4]-V[a+1],ez=V[a+5]-V[a+2],fx=V[a+6]-V[a],fy=V[a+7]-V[a+1],fz=V[a+8]-V[a+2],px=dy*fz-dz*fy,py=dz*fx-dx*fz,pz=dx*fy-dy*fx,D=ex*px+ey*py+ez*pz;if(D<1e-9&&D>-1e-9)continue;const tx=ox-V[a],ty=oy-V[a+1],tz=oz-V[a+2],u=(tx*px+ty*py+tz*pz)/D;if(u<-1e-5||u>1.00001)continue;const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex,w=(dx*qx+dy*qy+dz*qz)/D;if(w<-1e-5||u+w>1.00001)continue;const t=(fx*qx+fy*qy+fz*qz)/D;if(t>1e-4&&t<best){best=t;bi=i;}}};
  let x=Math.floor(ox/C),z=Math.floor(oz/C),t=0;const sx=dx>0?1:-1,sz=dz>0?1:-1,ax=Math.abs(dx)>1e-9?C/Math.abs(dx):1e9,az=Math.abs(dz)>1e-9?C/Math.abs(dz):1e9;let tx=ax<1e9?((x+(sx>0?1:0))*C-ox)/dx:1e9,tz=az<1e9?((z+(sz>0?1:0))*C-oz)/dz:1e9;
  while(t<=best){pr(x*8192+z);if(tx<tz){t=tx;tx+=ax;x+=sx;}else{t=tz;tz+=az;z+=sz;}if(t>1e8)break;}return bi<0?null:[best,M[bi]];};
 const N=new Map();
 // muros por plano: rumbo y distancia; se recorre cada uno cada 25 cm
 for(const [t,nx,nz,ar] of W){const a=t*9,tx=nz,tz=-nx,D=V[a]*nx+V[a+2]*nz,k=Math.round(Math.atan2(nx,nz)*180)+"|"+Math.round(D*20);let q=N.get(k);if(!q)N.set(k,q={nx,nz,D,T:[]});const e=[0,3,6].map(j=>V[a+j]*tx+V[a+j+2]*tz);q.T.push([Math.min(...e),Math.max(...e)]);}
 for(const q of N.values()){const {nx,nz,D}=q,tx=nz,tz=-nx,C2=new Set();for(const [a,b] of q.T)for(let i=Math.ceil(a/.25);i*.25<=b;i++)C2.add(i);
  const J=[...C2].sort((a,b)=>a-b);let S=null,B=null,K=null,ult=-1e9;const fin=(s,k)=>{if(s&&s.n>=4)rmSa.push([k,(s.a+s.b)/2*.25*tx+nx*D,(s.a+s.b)/2*.25*tz+nz*D,s.y,Math.atan2(nx,nz),(s.b-s.a+1)*.25]);};
  const VA=new Map(),cierra=(k,q)=>{if(q.b-q.a>=2){const y0=q.y0,y1=q.y1,s={a:q.a,b:q.b,n:9};if(q.s)fin({...s,y:y0},"v");if(q.t)fin({...s,y:y1},"d");if(q.f)for(const o of [q.a*.25-.09,q.b*.25+.09])rmSa.push(["j",o*tx+nx*D,o*tz+nz*D,y0,Math.atan2(nx,nz),y1-y0]);}VA.delete(k);};
  for(const i of J){const e=i*.25+.003,x=tx*e+nx*D,z=tz*e+nz*D;if(x<X0||x>=X1||z<Z0||z>=Z1)continue;const kk=Math.round(x*8)+","+Math.round(z*8)+","+Math.round(Math.atan2(nx,nz)*8);if(rmVi.has(kk))continue;rmVi.add(kk);
   const m=y=>{const h=ray(x+nx*.3,y,z+nz*.3,-nx,0,-nz,.36);return !!h&&h[1]===1&&Math.abs(h[0]-.3)<.03;};
   let top=null,gy=null;const dn=ray(x+nx*.35,40,z+nz*.35,0,-1,0,45);if(dn){gy=40-dn[0];if(gy>-1&&gy<3){let y=gy+.4,u=null;for(;y<26;y+=.5)if(m(y))u=y;if(u!=null){for(let f=.25;f>.012;f/=2)if(m(u+f))u+=f;top=u+.01;
     // arriba, cielo; atrás, techo más bajo o losa a ras
     if(top-gy<2.4||ray(x-nx*.06,top+.05,z-nz*.06,0,1,0,40)||ray(x+nx*.05,top+.06,z+nz*.05,-nx,0,-nz,.5))top=null;}}
     else gy=null;}
   const pie=gy!=null&&m(gy+.1)&&m(gy+.3)&&m(gy+.6)?gy:null;
   // ventanas: muro, hueco o vidrio más adentro, y muro otra vez. Un letrero o un tablero que sobresale no cuenta
   if(gy!=null){const hu=y=>{const h=ray(x+nx*.3,y,z+nz*.3,-nx,0,-nz,.42);return !h||h[1]===2&&h[0]>.2||h[0]>.3&&h[1]!==1;},afina=(a,b)=>{const w=m(a);for(let k=0;k<4;k++){const c=(a+b)/2;if(m(c)===w)a=c;else b=c;}return(a+b)/2;};
    // w: hasta dónde llegaba el muro; v: cuánto de lo que sigue es vidrio o hueco (el resto es marco)
    let w=null,v=0,f=0,ant=gy+.35;for(let y=gy+.35;y<Math.min(gy+13,top||99);y+=.15){if(!m(y)){if(w==null&&m(ant)&&ant!==y)w=afina(ant,y);if(hu(y)){v++;const h=ray(x+nx*.3,y,z+nz*.3,-nx,0,-nz,.42);if(h&&h[1]===2&&h[0]<.33)f++;}}
     else{if(w!=null){const y1=afina(ant,y),al=y1-w;if(al>.4&&al<4&&v*.15>al*.55){const k=[...VA.keys()].find(k=>{const q=VA.get(k);return q.b>=i-3&&q.b<i&&Math.abs(q.y0-w)<.08&&Math.abs(q.y1-y1)<.08;});if(k!=null){const q=VA.get(k);q.b=i;q.f||=f>v*.5;}else VA.set(i+"|"+y.toFixed(1),{a:i,b:i,y0:w,y1,s:true,t:true,f:f>v*.5});}}w=null;v=f=0;}ant=y;}}
   for(const [k,q] of VA)if(q.b<i-3)cierra(k,q);
   // pilar: todo el alto limpio y 35 cm a cada lado; cadena: franja limpia a 3 m
   if(top!=null&&pie!=null&&top-gy>3.4&&e-ult>4.6){const px=x,pz=z,lim=(o)=>{for(let y=gy+.15;y<top-.1;y+=.3){const h=ray(px+tx*o+nx*.3,y,pz+tz*o+nz*.3,-nx,0,-nz,.36);if(!h||h[1]!==1||Math.abs(h[0]-.3)>.03)return false;}return true;};if(lim(0)&&lim(-.34)&&lim(.34)){ult=e;rmSa.push(["p",x,z,gy,Math.atan2(nx,nz),top-gy]);}}
   const cad=gy!=null&&(top==null||top-gy>4.2)&&m(gy+2.85)&&m(gy+3)&&m(gy+3.2)?gy+2.9:null;
   if(K&&cad!=null&&i===K.b+1&&Math.abs(cad-K.y)<.04)K.b=i,K.n++;else{fin(K&&K.n>=12?K:null,"c");K=cad!=null?{a:i,b:i,y:cad,n:1}:null;}
   if(S&&top!=null&&i===S.b+1&&Math.abs(top-S.y)<.05)S.b=i,S.n++;else{fin(S,"r");S=top!=null?{a:i,b:i,y:top,n:1}:null;}
   if(B&&pie!=null&&i===B.b+1&&Math.abs(pie-B.y)<.04)B.b=i,B.n++;else{fin(B,"z");B=pie!=null?{a:i,b:i,y:pie,n:1}:null;}}
  for(const [k,q] of VA)cierra(k,q);fin(S,"r");fin(B,"z");fin(K&&K.n>=12?K:null,"c");}
 return [M.length,W.length];};
let nt=0,nk=0;while(rmCo.length&&nk++<12){const q=rmCo.shift();const o=tile(...q);nt+=o[0];}
const c={};for(const q of rmSa)c[q[0]]=(c[q[0]]||0)+1;return JSON.stringify({faltan:rmCo.length,c,L:rmCo.length?null:rmSa.map(q=>q.map(v=>typeof v==="number"?+v.toFixed(3):v))});});
`;
(async()=>{
  let L=null;while(!L){const t=await(await fetch("http://127.0.0.1:"+(process.argv[2]||3072)+"/",{method:"POST",body:PIDE})).text(),i=t.lastIndexOf('"');if(i<0)throw Error(t.slice(0,400));const o=JSON.parse(JSON.parse(t.slice(0,i+1)));console.log("faltan",o.faltan,JSON.stringify(o.c));L=o.L;}
  const n=(v,k)=>{const t=Math.max(0,Math.round(v)).toString(36);if(t.length>k)throw Error("no cabe "+v);return t.padStart(k,"0");};
  const T=L.map(([k,x,z,y,g,l])=>k+n((x+500)*100,4)+n((z+600)*100,4)+n((y+5)*100,3)+n(((g+6.28319)%6.28319)/6.28319*46655,3)+n(l*100,3)).sort(),F=[];for(let i=0;i<T.length;i+=100)F.push('"'+T.slice(i,i+100).join("")+'"');
  const f="js/mundo/remates-datos.js";fs.writeFileSync(__dirname+"/../"+f,"/* Metrorunners · "+f+" — GENERADO por tools/remates-lugares.js, no se edita a mano. Cada 18 letras, un tramo: tipo, x, z, y en cm, giro y largo en cm (base 36). Lo lee remates.js. */\n\"use strict\";\nconst REMATES=[\n"+F.join(",\n")+"\n].join(\"\");\n");
  console.log(f,T.length,fs.statSync(__dirname+"/../"+f).size);
})();
