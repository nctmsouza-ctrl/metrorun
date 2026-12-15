// partirLote: al partir un lote pesado no se pierde ni se repite ningún triángulo, y solo lo menudo lleva distancia límite
const fs=require("fs"),vm=require("vm"),T=require("../vendor/three.min.js"),s=fs.readFileSync(__dirname+"/../js/mundo/ciudad.js","utf8");
const a=s.indexOf("const LOTE_MAX"),b=s.indexOf("function flushBatches"),partir=new Function("THREE","CONFIG",s.slice(a,b)+";return partirLote;")(T,{mundo:{radioMenudo:420}});
const P=[],I=[];for(let i=0;i<3000;i++){const x=(i*37)%500,z=(i*91)%400,w=i%3?2:0.03,n=P.length/3;P.push(x,0,z,x+w,0,z,x+w,3,z,x,3,z);I.push(n,n+1,n+2,n,n+2,n+3);}
const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setIndex(I);const m=new T.Mesh(g);m.name="R";m.castShadow=true;
const q=partir(m),K=l=>{const o=[];for(let i=0;i<l.length;i+=3)o.push(l[i]+","+l[i+1]+","+l[i+2]);return o;},j=[].concat(...q.map(h=>K(h.geometry.index.array))).sort().join(" "),fallas=[];
if(j!==K(I).sort().join(" "))fallas.push("triángulos distintos");if(q.length<10)fallas.push("no se partió");if(!q.every(h=>h.castShadow&&h.geometry.boundingSphere.radius<75))fallas.push("celda sin sombra o muy grande");
const f=q.filter(h=>h.userData.cerca).reduce((n,h)=>n+h.geometry.index.count/6,0);if(f!==1000)fallas.push("menudo: "+f+" de 1000");
console.log(fallas.length?"FALLA: "+fallas.join(" · "):"OK lotes: "+q.length+" celdas");process.exit(fallas.length?1:0);
