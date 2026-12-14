// Sur de 5 de Abril y poniente de Pajaritos (Maipú real): carga el mundo en Node, arma el detalle de cada edificio a mano y
// camina desde la vereda: se llega a cada botín, y en los edificios enteros a todos sus pisos.
// Uso: node tests/sur.js [--faltan] (--faltan lista los recintos adonde no se entra)
process.env.MAPA_PRUEBA='real';const t0=Date.now(),{evaluar}=require('../sim/cargar-mundo').cargarMundo();let fallas=0;const mal=t=>{fallas++;console.log("✗ "+t);};
// [nombre, x0, z0, x1, z1, inicio x, z]
const ZONAS=[["5 de Abril sur",-5,12,240,78,40,22.5],["Pajaritos sur",4,60,215,180,10,96],["poniente de Pajaritos",-125,12,-5,200,-12,124],["manzana 89",-240,12,-125,135,-132,30],["Monumento norte",-180,-170,-60,20,-132,0],["casas de Monumento",-170,128,-40,225,-141,170],["registro civil",108,171,215,230,160,200]];
const D=evaluar(`(()=>{const malo=[],CC=boxes.slice(),YA=new Set(boxes);for(const u of DUS){if(!u.blds.some(b=>b.cz>12||b.cx<25))continue;try{let n=0;while(!stepDU(u,performance.now(),1e9)&&n++<9999);for(const c of u.cols||[])if(!YA.has(c))CC.push(c);}catch(e){malo.push(e.stack.split("\\n").slice(0,4).join(" | "));}}
 return {malo,cajas:CONFIG.botin.cajas.map(c=>({id:c.id,x:c.x,y:c.y,z:c.z})),boxes:CC.map(b=>[b.x0,b.x1,b.y0,b.y1,b.z0,b.z1]),T:SU_TORRES.map(E=>({id:E.id,F:E.F,P:E.P,LOC:E.LOC}))};})()`);
for(const m of new Set(D.malo))mal(m);
const S=0.2,RR=0.26,H=1.56,ST=0.45;
for(const b of D.boxes)if(b.some(v=>!Number.isFinite(v))||b[1]<=b[0]||b[3]<=b[2]||b[5]<=b[4]){mal("choque inválido "+b.map(v=>+v.toFixed(2)));if(fallas>12)break;}
for(const [nom,X0,Z0,X1,Z1,ix,iz] of ZONAS){const NX=Math.round((X1-X0)/S),NZ=Math.round((Z1-Z0)/S),B=new Map();
  for(const c of D.boxes)for(let i=Math.max(0,Math.floor((c[0]-RR-X0)/S));i<=Math.min(NX-1,Math.ceil((c[1]+RR-X0)/S));i++)for(let j=Math.max(0,Math.floor((c[4]-RR-Z0)/S));j<=Math.min(NZ-1,Math.ceil((c[5]+RR-Z0)/S));j++){const x=X0+i*S,z=Z0+j*S;
    if(x+RR>c[0]+1e-4&&x-RR<c[1]-1e-4&&z+RR>c[4]+1e-4&&z-RR<c[5]-1e-4){const k=i*10000+j;let l=B.get(k);if(!l)B.set(k,l=[]);l.push(c[2],c[3]);}}
  const piso=(i,j,y)=>{const l=B.get(i*10000+j)||[];let h=0;for(let q=0;q<l.length;q+=2)if(l[q+1]<=y+ST+1e-6&&l[q+1]>h)h=l[q+1];for(let q=0;q<l.length;q+=2)if(l[q]<h+H-1e-4&&l[q+1]>h+1e-4)return null;return h;};
  const V=new Set(),Q=[],put=(i,j,h)=>{const k=(i*10000+j)*1000+Math.round(h*20);if(!V.has(k)){V.add(k);Q.push([i,j,h]);}};put(Math.round((ix-X0)/S),Math.round((iz-Z0)/S),0.15);
  for(let q=0;q<Q.length;q++){const [i,j,y]=Q[q];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b;if(u<0||v<0||u>=NX||v>=NZ)continue;const h=piso(u,v,y);if(h!=null&&h>y-1.2)put(u,v,h);}}
  const en=(x,z)=>x>X0&&x<X1&&z>Z0&&z<Z1,area=(r,y)=>{let k=0;for(const [i,j,h] of Q){if(Math.abs(h-y)>0.08)continue;const e=X0+i*S-25,n=12-Z0-j*S;if(e>r[0]&&e<r[2]&&n>r[1]&&n<r[3])k++;}return k*S*S;};
  let n=0,si=0;for(const c of D.cajas)if(/^(su|b)\d/.test(c.id)&&en(c.x,c.z)){n++;if(Q.some(([i,j,h])=>Math.abs(h-c.y)<0.35&&Math.hypot(X0+i*S-c.x,Z0+j*S-c.z)<1))si++;else mal("no se llega al botín "+c.id+" "+[c.x,c.y,c.z]);}
  console.log("✓",nom+": "+Q.length+" celdas,",si+"/"+n,"cajas");
  for(const E of D.T)if(en((E.P[0][0][0]+E.P[0][0][2])/2+25,12-(E.P[0][0][1]+E.P[0][0][3])/2))E.F.forEach((y,p)=>{const t=E.P[p].reduce((s,r)=>s+(r[2]-r[0])*(r[3]-r[1]),0),m=E.P[p].reduce((s,r)=>s+area(r,y),0);(m>t*0.22?t=>console.log("✓",t):mal)("edificio "+E.id+" piso "+(p+1)+": "+m.toFixed(0)+" de "+t.toFixed(0)+" m² caminables");
    for(const L of E.LOC[p]||[]){const a=area([L[1],L[2],L[3],L[4]],y);if(a<1&&!["dano","restos"].includes(L[6])&&L[7]&&L[7].b)mal("edificio "+E.id+" piso "+(p+1)+": no se entra a "+L[0]);else if(a<0.6&&process.argv.includes("--faltan"))console.log("  sin entrar:",E.id,p+1,L[0],L[6]);}});}
// galería Padre Hurtado: desde la boca de Pajaritos se sale a Alberto Llona y a 5 de Abril sin pisar la calle, y se entra a todos sus locales
{const X0=17.4,X1=146.7,Z0=29.6,Z1=93,B=new Map(),K=(i,j)=>i*10000+j;for(const c of D.boxes)for(let i=Math.max(0,Math.floor((c[0]-RR-X0)/S));i<=Math.min((X1-X0)/S,(c[1]+RR-X0)/S);i++)for(let j=Math.max(0,Math.floor((c[4]-RR-Z0)/S));j<=Math.min((Z1-Z0)/S,(c[5]+RR-Z0)/S);j++){const x=X0+i*S,z=Z0+j*S;if(x+RR>c[0]+1e-4&&x-RR<c[1]-1e-4&&z+RR>c[4]+1e-4&&z-RR<c[5]-1e-4){const k=K(i,j);if(!B.has(k))B.set(k,[]);B.get(k).push(c[2],c[3]);}}
 const libre=(i,j)=>{const l=B.get(K(i,j))||[];for(let q=0;q<l.length;q+=2)if(l[q]<1.7&&l[q+1]>0.65)return false;return true;},V=new Set(),Q=[],put=(i,j)=>{if(i>=0&&j>=0&&i<=(X1-X0)/S&&j<=(Z1-Z0)/S&&!V.has(K(i,j))&&libre(i,j)){V.add(K(i,j));Q.push([i,j]);}};put(Math.round((19-X0)/S),Math.round((74.5-Z0)/S));
 for(let q=0;q<Q.length;q++){const [i,j]=Q[q];put(i+1,j);put(i-1,j);put(i,j+1);put(i,j-1);}
 const cerca=(x,z,r)=>Q.some(([i,j])=>Math.hypot(X0+i*S-x,Z0+j*S-z)<r);for(const [n,x,z] of [["Alberto Llona",146,78.8],["5 de Abril poniente",66.6,30],["5 de Abril oriente",108,31.5]])(cerca(x,z,1.2)?t=>console.log("✓",t):mal)("galería: de Pajaritos a "+n);
 const L=evaluar(`SG.flatMap(E=>{orFr(E.x,E.z,E.ang);const o=E.frentes.filter(bEntra).map(F=>{const p=bPunto(E,F,(F.t1-F.t0)/2,0.9),w=WP(p[0],0,p[1]);return [E.id+F.s+F.t0,w[0],w[2]];});pyFr();return o;})`);let n=0;for(const [id,x,z] of L)cerca(x,z,0.8)?n++:mal("galería: no se entra al local "+id);console.log("✓ galería:",n+"/"+L.length,"locales");}
console.log(fallas?"FALLA: "+fallas:"OK",Math.round((Date.now()-t0)/1000)+" s");process.exit(fallas?1:0);
