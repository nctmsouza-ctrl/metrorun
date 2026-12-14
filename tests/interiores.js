// Interiores de los edificios que eran pura fachada (maipu-interior-*.js): muebles que no se atraviesan entre sí ni con tabiques, puertas y escalas;
// y caminando desde la calle se llega a todas las cajas y a todos los recintos de cada piso.
// Donde el terreno está hundido (maipu-relieve.js) se busca cada piso a su altura final.
// Uso: node tests/interiores.js [id …]
process.env.MAPA_PRUEBA='real';const t0=Date.now(),solo=process.argv.slice(2).map(Number),{evaluar}=require('../sim/cargar-mundo').cargarMundo((f,g)=>{if(f.endsWith('maipu-b-piezas.js'))require('vm').runInContext('var CI_FICHAS=[],bEd0=bEdificio;bEdificio=function(E){const u=bEd0(E);CI_FICHAS.push([E,u]);return u;}',g);});
let fallas=0;const mal=t=>{fallas++;console.log("✗ "+t);};
const D=evaluar(`(()=>{const malo=[],PZ=[],n0=CI_FICHAS.filter(([E])=>E.ci);
 const r=n0.map(([E,u])=>{orFr(E.x,E.z,E.ang);const P=E.ci,w=(a,b)=>{const p=WP(a,0,b);return [p[0],p[2]];},o={id:E.id,rel:relEn(...w(E.W/2,E.L/2)),W:E.W,L:E.L,Y:E.Y,v:E.v,alto:ciCielo(E,P,0)||E.ye,techos:P.pisos.map((_,p)=>ciCielo(E,P,p)||E.ye),esc:P.pisos.map((_,p)=>[...ciSube(P,p-1),...ciSube(P,p)]),ejes:[w(0,0),w(1,0),w(0,1)],pisos:P.pisos.map((N,p)=>({y:ciNivel(E,P,p),tab:N.tab||[],m:(N.m||[]).map(m=>[m[0],ciHuella(E,m),CIP[m[0]].h]),cajas:(N.cajas||[]).map(c=>[c[0],c[1]])})),pu:E.frentes.filter(f=>f.tipo==="abierta"||f.tipo==="vitrina").map(f=>[f.s,f.t0+0.15,f.t1-0.15]),B:[E.x-30,E.z-30,E.x+E.W+30,E.z+E.L+30]};pyFr();return o;});
 const CC=boxes.slice(),YA=new Set(boxes),cerca=(u)=>r.some(o=>u.x1>o.B[0]&&u.x0<o.B[2]&&u.z1>o.B[1]&&u.z0<o.B[3]);
 for(const u of DUS)if(cerca(u)){try{let n=0;while(!stepDU(u,performance.now(),1e9)&&n++<9999);for(const c of u.cols||[])if(!YA.has(c))CC.push(c);}catch(e){malo.push(e.stack.split("\\n").slice(0,4).join(" | "));}}
 return {malo,r,faltan:Object.keys(CI_PLAN).filter(k=>!n0.some(([E])=>E.id==k)),C:CC.map(b=>[b.x0,b.x1,b.y0,b.y1,b.z0,b.z1])};})()`);
for(const m of new Set(D.malo))mal(m);if(D.faltan.length)mal("plantas sin edificio: "+D.faltan);
const cruza=(a,b,e)=>a[0]<b[2]-e&&a[2]>b[0]+e&&a[1]<b[3]-e&&a[3]>b[1]+e,S=0.15,RR=0.26,H=1.56,ST=0.45;let cajas=0;
for(const E of D.r){if(solo.length&&!solo.includes(E.id))continue;const G=0.25,f0=fallas;if(typeof E.v!=="number")mal(E.id+": alto de vano inválido");
  E.pisos.forEach((N,p)=>{const X=[];for(const [e,c,a,b,V] of N.tab){let t=a;for(const v of [...(V||[]),1e9]){const q=Math.min(b,v);if(q>t)X.push(["tabique "+e+c,e==="v"?[c-0.1,t,c,q]:[t,c-0.1,q,c]]);t=v+0.9;}for(const v of V||[]){if(v<a-0.01||v+0.9>b+0.01)mal(E.id+" piso "+(p+1)+": puerta fuera del tabique "+e+c);X.push(["paso de puerta",e==="v"?[c-0.5,v+0.1,c+0.4,v+0.8]:[v+0.1,c-0.5,v+0.8,c+0.4],1]);}}
    for(const e of E.esc[p])X.push(["escala",e.slice(0,4)]);if(!p)for(const [s,a,b] of E.pu)X.push(["entrada",s==="w"?[0,a,0.8,b]:s==="e"?[E.W-0.8,a,E.W,b]:s==="n"?[a,0,b,0.8]:[a,E.L-0.8,b,E.L],1]);
    N.m.forEach(([n,r,h],i)=>{if(N.y+h>E.techos[p]+0.01&&n!=="estufa")mal(`${E.id} piso ${p+1}: ${n} atraviesa el cielo (${(N.y+h).toFixed(2)} contra ${E.techos[p].toFixed(2)})`);if(r[0]<G||r[1]<G||r[2]>E.W-G||r[3]>E.L-G)mal(`${E.id} piso ${p+1}: ${n} se sale ${r.map(v=>v.toFixed(2))}`);for(const [k,q] of X)if(cruza(r,q,0.012))mal(`${E.id} piso ${p+1}: ${n} [${r.map(v=>v.toFixed(2))}] choca con ${k} [${q.map(v=>v.toFixed(2))}]`);for(let j=0;j<i;j++)if(cruza(r,N.m[j][1],0.012))mal(`${E.id} piso ${p+1}: ${n} [${r.map(v=>v.toFixed(2))}] choca con ${N.m[j][0]} [${N.m[j][1].map(v=>v.toFixed(2))}]`);});
    if(!p&&E.alto!=null&&E.Y+E.v>E.alto+0.01)mal(E.id+": la puerta pasa el cielo ("+(E.Y+E.v).toFixed(2)+" contra "+E.alto.toFixed(2)+")");
    for(const c of N.cajas)for(const [n,r] of N.m)if(cruza([c[0]-0.3,c[1]-0.3,c[0]+0.3,c[1]+0.3],r,0.02))mal(`${E.id} piso ${p+1}: la caja ${c} choca con ${n}`);});
  // caminata por dentro y por fuera, en un radio de 30 m
  const [X0,Z0,X1,Z1]=E.B,NX=Math.round((X1-X0)/S),NZ=Math.round((Z1-Z0)/S),B=new Map();
  for(const c of D.C){if(c[1]<X0||c[0]>X1||c[5]<Z0||c[4]>Z1)continue;for(let i=Math.max(0,Math.ceil((c[0]-RR-X0)/S));i<=Math.min(NX-1,Math.floor((c[1]+RR-X0)/S));i++)for(let j=Math.max(0,Math.ceil((c[4]-RR-Z0)/S));j<=Math.min(NZ-1,Math.floor((c[5]+RR-Z0)/S));j++){const k=i*10000+j;let l=B.get(k);if(!l)B.set(k,l=[]);l.push(c[2],c[3]);}}
  const piso=(i,j,y)=>{const l=B.get(i*10000+j)||[];let h=E.rel<-0.01?-9:0;for(let q=0;q<l.length;q+=2)if(l[q+1]<=y+ST+1e-6&&l[q+1]>h)h=l[q+1];for(let q=0;q<l.length;q+=2)if(l[q]<h+H-1e-4&&l[q+1]>h+1e-4)return null;return h<-8?null:h;};
  const [o,ex,ez]=E.ejes,WPt=(a,b)=>[o[0]+(ex[0]-o[0])*a+(ez[0]-o[0])*b,o[1]+(ex[1]-o[1])*a+(ez[1]-o[1])*b],loc=(x,z)=>{const dx=x-o[0],dz=z-o[1];return [dx*(ex[0]-o[0])+dz*(ex[1]-o[1]),dx*(ez[0]-o[0])+dz*(ez[1]-o[1])];};
  // parte del borde: todo lo de la calle a nivel de suelo que quede libre en la orilla del cuadro
  const V=new Set(),Q=[],put=(i,j,h)=>{const k=(i*10000+j)*1000+Math.round(h*20);if(!V.has(k)){V.add(k);Q.push([i,j,h]);}};
  for(let i=0;i<NX;i++)for(const j of [0,NZ-1]){const h=piso(i,j,0.15);if(h!=null)put(i,j,h);}for(let j=0;j<NZ;j++)for(const i of [0,NX-1]){const h=piso(i,j,0.15);if(h!=null)put(i,j,h);}
  for(let q=0;q<Q.length;q++){const [i,j,y]=Q[q];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b;if(u<0||v<0||u>=NX||v>=NZ)continue;const h=piso(u,v,y);if(h!=null&&h>y-1.2)put(u,v,h);}}
  const DE=Q.map(([i,j,h])=>[...loc(X0+i*S,Z0+j*S),h]).filter(c=>c[0]>0&&c[1]>0&&c[0]<E.W&&c[1]<E.L);
  if(process.env.PLANO){const L=new Set(Q.filter(q=>q[2]<0.6).map(q=>q[0]+","+q[1]));for(let j=0;j<NZ;j+=3)console.log(Array.from({length:Math.floor(NX/2)},(_,i)=>{const [a,b]=loc(X0+i*2*S,Z0+j*S),d=a>0&&b>0&&a<E.W&&b<E.L;return L.has(i*2+","+j)?(d?"o":"."):piso(i*2,j,0.15)==null?"#":d?"?":"-";}).join(""));}
  E.pisos.forEach((N,p)=>{const C=DE.filter(c=>Math.abs(c[2]-N.y-E.rel)<0.1);for(const c of N.cajas){cajas++;if(!C.some(q=>Math.hypot(q[0]-c[0],q[1]-c[1])<0.9))mal(`${E.id} piso ${p+1}: no se llega a la caja ${c}`);}
    // recintos: se inunda la planta sin muebles y se exige pisar cada uno
    const g=0.1,nx=Math.floor(E.W/g),nz=Math.floor(E.L/g),M=new Int32Array(nx*nz).fill(0),T=[...N.tab.map(([e,c,a,b])=>e==="v"?[c-0.12,a-0.11,c+0.02,b+0.11]:[a-0.11,c-0.12,b+0.11,c+0.02]),...E.esc[p].map(e=>e.slice(0,4))];for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=(i+0.5)*g,b=(j+0.5)*g;if(a<G||b<G||a>E.W-G||b>E.L-G||T.some(r=>a>r[0]&&a<r[2]&&b>r[1]&&b<r[3]))M[i*nz+j]=-1;}
    let n=0;for(let s=0;s<nx*nz;s++){if(M[s])continue;n++;const q=[s];M[s]=n;let sa=0,sb=0;for(let k=0;k<q.length;k++){const i=Math.floor(q[k]/nz),j=q[k]%nz;sa+=i;sb+=j;for(const [u,v] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(u>=0&&v>=0&&u<nx&&v<nz&&!M[u*nz+v]){M[u*nz+v]=n;q.push(u*nz+v);}}
      if(q.length<60)continue;const pis=C.filter(c=>M[Math.floor(c[0]/g)*nz+Math.floor(c[1]/g)]===n).length*S*S,m2=q.length*g*g;if(pis<Math.min(0.5,m2*0.12))mal(`${E.id} piso ${p+1}: no se entra al recinto de ${m2.toFixed(1)} m² en ${(sa/q.length*g).toFixed(1)}, ${(sb/q.length*g).toFixed(1)} (${pis.toFixed(2)} m² pisables)`);}});
  if(fallas===f0)console.log("✓",E.id);}
console.log(fallas?"FALLA: "+fallas:"OK",D.r.length+" edificios,",cajas+" cajas,",Math.round((Date.now()-t0)/1000)+" s");process.exit(fallas?1:0);
