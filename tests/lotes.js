// partirLote: al partir un lote pesado no se pierde ni se repite ningún triángulo, y solo lo menudo lleva distancia límite
const fs=require("fs"),vm=require("vm"),T=require("../vendor/three.min.js"),s=fs.readFileSync(__dirname+"/../js/mundo/ciudad.js","utf8");
const a=s.indexOf("const LOTE_MAX"),b=s.indexOf("function flushBatches"),partir=new Function("THREE","CONFIG",s.slice(a,b)+";return partirLote;")(T,{mundo:{radioMenudo:420}});
const P=[],I=[];for(let i=0;i<3000;i++){const x=(i*37)%500,z=(i*91)%400,w=i%3?2:0.03,n=P.length/3;P.push(x,0,z,x+w,0,z,x+w,3,z,x,3,z);I.push(n,n+1,n+2,n,n+2,n+3);}
const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setIndex(I);const m=new T.Mesh(g);m.name="R";m.castShadow=true;
const q=partir(m),K=l=>{const o=[];for(let i=0;i<l.length;i+=3)o.push(l[i]+","+l[i+1]+","+l[i+2]);return o;},j=[].concat(...q.map(h=>K(h.geometry.index.array))).sort().join(" "),fallas=[];
if(j!==K(I).sort().join(" "))fallas.push("triángulos distintos");if(q.length<10)fallas.push("no se partió");if(!q.every(h=>h.castShadow&&h.geometry.boundingSphere.radius<75))fallas.push("celda sin sombra o muy grande");
const f=q.filter(h=>h.userData.cerca).reduce((n,h)=>n+h.geometry.index.count/6,0);if(f!==1000)fallas.push("menudo: "+f+" de 1000");
// juntarBufer: cada lote dibuja los mismos triángulos desde el búfer común, y lo transparente queda como estaba
{const esc=new T.Scene(),mat=new T.MeshStandardMaterial(),vid=new T.MeshStandardMaterial({transparent:true}),L=[...partir(m),new T.Mesh(new T.BoxGeometry(2,3,4),mat),new T.Mesh(new T.BoxGeometry(1,1,1),mat),new T.Mesh(new T.BoxGeometry(1,1,1),vid)];
  L[L.length-3].geometry.clearGroups();L[L.length-2].geometry.clearGroups();L[L.length-1].geometry.clearGroups();for(const o of L){o.matrixAutoUpdate=false;esc.add(o);}
  const tri=o=>{const h=o.geometry,p=h.attributes.position.array,r=[],n=h.drawRange,f=Math.min(h.index.count,n.start+n.count);for(let i=n.start;i<f;i++){const k=h.index.array[i]*3;r.push(p[k],p[k+1],p[k+2]);}return r.join();},antes=L.map(tri);
  const n=new Function("THREE","scene",fs.readFileSync(__dirname+"/../js/mundo/lotes-juntos.js","utf8")+";return juntarBufer;")(T,esc)(L);
  if(n!==L.length-1||L[L.length-1].cvLote)fallas.push("juntó "+n+" de "+(L.length-1));if(L.some((o,i)=>tri(o)!==antes[i]))fallas.push("un lote junto dibuja otros triángulos");
  if(new Set(L.slice(0,-3).map(o=>o.geometry.index)).size!==1||L[0].cvLote===L[L.length-2].cvLote)fallas.push("búferes mal compartidos");}
console.log(fallas.length?"FALLA: "+fallas.join(" · "):"OK lotes: "+q.length+" celdas");process.exit(fallas.length?1:0);
