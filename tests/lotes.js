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
// juntarGrupo por aspecto: mismos triángulos en el mismo lugar y con su color, también los espejados y los de varios materiales; lo que se mueve o es de vidrio queda suelto
{const juntar=new Function("THREE","scene",fs.readFileSync(__dirname+"/../js/mundo/lotes-juntos.js","utf8")+";return juntarGrupo;")(T,new T.Scene()),C=[0xff0000,0x00ff00,0x0000ff],mat=(c,o)=>new T.MeshStandardMaterial({color:c,...o}),caja=()=>new T.BoxGeometry(1,2,3);
  const g=new T.Group(),h=new T.Group(),pon=(o,x,y=0,z=0)=>{o.position.set(x,y,z);o.rotation.set(x*0.3,y,z);return o;};g.position.set(5,1,-2);g.rotation.y=0.7;h.scale.set(-1,1,2);h.position.x=9;g.add(h);
  C.forEach((c,i)=>g.add(pon(new T.Mesh(caja(),mat(c)),i*3)));h.add(pon(new T.Mesh(new T.DodecahedronGeometry(1),mat(C[0])),2,1));g.add(pon(new T.Mesh(caja(),[0,1,2,0,1,2].map(i=>mat(C[i]))),-6));
  const vidrio=pon(new T.Mesh(caja(),mat(C[1],{transparent:true})),20),mueve=pon(new T.Mesh(caja(),mat(C[2])),30),lisa=pon(new T.Mesh(caja(),mat(C[2],{roughness:0.1})),40);g.add(vidrio,mueve,lisa);
  const lee=()=>{const r=[],v=new T.Vector3(),n=new T.Vector3(),K=[];g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isMesh)return;const q=o.geometry,P=q.attributes.position,t=q.attributes.color,G=Array.isArray(o.material)?q.groups:[{start:0,count:(q.index||P).count,materialIndex:0}],nm=new T.Matrix3().getNormalMatrix(o.matrixWorld);
      for(const s of G){const m=[].concat(o.material)[s.materialIndex];for(let i=s.start;i<s.start+s.count;i+=3){const L=[0,1,2].map(k=>{const j=q.index?q.index.getX(i+k):i+k;v.fromBufferAttribute(P,j).applyMatrix4(o.matrixWorld);n.fromBufferAttribute(q.attributes.normal,j).applyMatrix3(nm).normalize();const c=m.vertexColors?[t.getX(j),t.getY(j),t.getZ(j)]:m.color.toArray();return [...v.toArray(),...n.toArray(),...c,m.roughness].map(x=>(Math.round(x*500)/500+0).toFixed(3)).join();});
          if(o.matrixWorld.determinant()<0)L.reverse();const k=L.indexOf([...L].sort()[0]);r.push([L[k],L[(k+1)%3],L[(k+2)%3]].join("|"));}}});return r.sort().join("\n");};
  const antes=lee(),n=juntar(g,[mueve],true);let quedan=0;g.traverse(o=>{if(o.isMesh)quedan++;});
  if(n!==5||quedan!==4||vidrio.parent!==g||mueve.parent!==g||lisa.parent!==g)fallas.push("juntarGrupo juntó "+n+" y quedan "+quedan);if(lee()!==antes)fallas.push("juntarGrupo cambió triángulos, normales o colores");}
console.log(fallas.length?"FALLA: "+fallas.join(" · "):"OK lotes: "+q.length+" celdas");process.exit(fallas.length?1:0);
