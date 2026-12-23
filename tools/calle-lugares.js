// Busca en el Maipú real los lugares de la calle donde puede pasar un evento (js/juego/calle.js) y escribe js/mundo/maipu-calle.js.
// Un lugar sirve si se llega caminando desde el cruce de Pajaritos con 5 de Abril, está al aire libre, tiene espacio parejo alrededor y queda lejos de los focos de
// Pesadillas, de los refugios de las comunidades, de la zona segura y del borde.
// Uso: node tools/calle-lugares.js            revisa los que hay y dice cuáles ya no sirven (sale con 1)
//      node tools/calle-lugares.js --genera   los busca de nuevo. Hace falta si cambian los edificios o las calles
process.env.MAPA_PRUEBA = 'real';
const fs = require('fs'), path = require('path');
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
const SALE = path.join(__dirname, '../js/mundo/maipu-calle.js'), genera = process.argv.includes('--genera');
const r = JSON.parse(evaluar(`(()=>{
  const NX=Math.floor(WX1-WX0),NZ=Math.floor(WZ1-WZ0),H=new Float32Array(NX*NZ),L=new Uint8Array(NX*NZ),X=i=>WX0+i+0.5,Z=j=>WZ0+j+0.5,yo={r:0.42,h:1.8,y:0};
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const y=yo.y=groundYAt(X(i),Z(j)),k=j*NX+i;H[k]=y;L[k]=y>-2&&y<1.5&&!eOverlap(yo,X(i),Z(j))?1:0;}
  // hasta dónde se llega a pie
  const V=new Uint8Array(NX*NZ),Q=[Math.floor(-WZ0)*NX+Math.floor(-WX0)];V[Q[0]]=1;
  for(let n=0;n<Q.length;n++){const k=Q[n],i=k%NX,j=k/NX|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=i+a,q=j+b,o=q*NX+p;if(p<0||q<0||p>=NX||q>=NZ||V[o]||!L[o]||Math.abs(H[o]-H[k])>0.5)continue;V[o]=1;Q.push(o);}}
  const vale=(x,z)=>{
    const i=Math.floor(x-WX0),j=Math.floor(z-WZ0),y=H[j*NX+i];
    if(x<WX0+45||x>WX1-45||z<WZ0+45||z>WZ1-45)return"borde";
    for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++)if(Math.hypot(a,b)<=4.3){const o=(j+b)*NX+i+a;if(!V[o])return"tapado";if(Math.abs(H[o]-y)>0.35)return"desnivel";}
    if(MAIPU_MAP.interiorAt(x,0.5,z)||[...qBoxes(x-2,x+2,z-2,z+2)].some(q=>q.y0>y+2&&q.y0<y+14))return"techo";
    for(let a=0;a<6.28;a+=0.4)if(inSafe(x+Math.cos(a)*25,z+Math.sin(a)*25))return"segura";
    if(CAMPS.some(c=>Math.hypot(c.x-x,c.z-z)<c.radius+10))return"foco";
    if(COMUNIDADES.some(c=>!c.cfg.mision&&Math.hypot(c.cfg.x-x,c.cfg.z-z)<100))return"refugio";
    if(Math.hypot(x+774,z-20)<130)return"templo";
    return "";
  };
  if(!${genera})return JSON.stringify({n:Q.length,mal:CALLE_LUGARES.map(([x,z])=>[x,z,vale(x,z)]).filter(q=>q[2])});
  const R=aRand(4107),O=[],S=[];for(let k=0;k<Q.length;k+=3)O.push(Q[k]);
  for(let i=O.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[O[i],O[j]]=[O[j],O[i]];}
  for(const k of O){const x=Math.round(X(k%NX)),z=Math.round(Z(k/NX|0));if(S.some(q=>Math.hypot(q[0]-x,q[1]-z)<42)||vale(x,z))continue;S.push([x,z]);}
  return JSON.stringify({n:Q.length,S:S.sort((a,b)=>a[0]-b[0]||a[1]-b[1])});
})()`));
if (genera) {
  const f = []; for (let i = 0; i < r.S.length; i += 14) f.push('  ' + r.S.slice(i, i + 14).map(q => JSON.stringify(q)).join(','));
  fs.writeFileSync(SALE, `/* Metrorunners · js/mundo/maipu-calle.js — lugares de la calle donde puede pasar un evento: [x, z] en metros. No se edita a mano: lo escribe
   \`node tools/calle-lugares.js --genera\`, y sin --genera revisa que sigan sirviendo. Lo usa js/juego/calle.js. Script clásico: el orden de carga importa. */
"use strict";
const CALLE_LUGARES=[
${f.join(',\n')}
];
`);
  console.log(r.S.length + ' lugares · ' + r.n + ' m² caminables');
} else {
  for (const q of r.mal) console.log('✗ ' + q.join(' '));
  console.log(r.mal.length ? r.mal.length + ' lugares ya no sirven: node tools/calle-lugares.js --genera' : 'lugares de la calle OK'); process.exit(r.mal.length ? 1 : 0);
}
