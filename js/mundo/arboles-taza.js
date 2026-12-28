/* Metrorunners · js/mundo/arboles-taza.js — la taza de cada árbol de calle: tierra que se levanta hacia el tronco, hundida y revuelta a los lados, con solera de hormigón en trozos
   (unos hundidos, otros ladeados, alguno que ya no está). La usan tree (maipu.js) y pzAlcorque (maipu-plaza-metro-arboles.js). Solo dibujo; azar propio por árbol. Script clásico. */
"use strict";
const ARB_TAZAS=new Map(); // las que pidió cada árbol: "x,z" y sus medidas. Se arman al final, cuando ya se sabe hasta dónde llega la vereda
// x, z: tronco; y: suelo; w, d: medidas de la taza; seca: tierra más clara
function arbolTaza(x,z,y,w,d,seca){if(!SIN_DIBUJO)ARB_TAZAS.set(x+","+z,[x,z,y,w,d,seca]);}
// X, Z: tronco; el resto igual, con el centro de la taza en x, z (en una vereda angosta queda corrida)
function arbolTazaArma(X,Z,x,z,y,w,d,seca){
  const tx=X-x,tz=Z-z,R=aRand((Math.abs(X*53+Z*91)|0)+11),r=(a,b)=>a+(b-a)*R(),g=[r(0,6),r(0,6)],n=9,B=bat("VR_TIE@v"+Math.floor((x+1200)/250)+"."+Math.floor((z+800)/250)),b0=B.n,c=seca?[0.5,0.42,0.33]:[0.4,0.32,0.245];
  const h=(a,b)=>{const q=Math.hypot(a-tx,b-tz),o=Math.max(Math.abs(a)/(w/2),Math.abs(b)/(d/2));return 0.036+0.085*Math.exp(-((q/0.42)**2))+0.016*Math.sin(a*6.1+g[0])*Math.sin(b*7.3+g[1])+0.009*Math.sin(a*15+g[1])*Math.sin(b*17+g[0])+0.012*clamp((o-0.75)*4,0,1);};
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=(i/n-0.5)*w,b=(j/n-0.5)*d,e=0.05,nx=h(a-e,b)-h(a+e,b),nz=h(a,b-e)-h(a,b+e),l=Math.hypot(nx,2*e,nz),t=(0.72+0.4*R())*(0.7+0.3*clamp(Math.hypot(a-tx,b-tz)*2.2,0,1));pzV(B,[x+a,y+h(a,b),z+b],[nx/l,2*e/l,nz/l],(x+a)/2.4,-(z+b)/2.4,c.map(v=>v*t));}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=b0+j*(n+1)+i,k=a+n+1;B.idx.p3(a,k,a+1);B.idx.p3(k,k+1,a+1);}B.n+=(n+1)*(n+1);
  // la solera, lado por lado
  for(const [L,o,yaw] of [[w,d/2,0],[w,-d/2,0],[d,w/2,1],[d,-w/2,1]]){const m=R()<0.5?2:3;let t=-L/2-0.05;const T=L/2+0.05;for(let i=0;i<m;i++){const f=i===m-1?T:Math.min(T-0.2,t+(T-t)/(m-i)*r(0.75,1.25)),l=f-t-0.012,q=(t+f)/2;t=f;if(R()<0.1)continue;
    const mal=R()<0.3,s=o+(mal?r(-0.03,0.03):0),k=r(0.6,0.98);pzCaja("PZ_HOR",x+(yaw?s:q),y+(mal?r(-0.02,0.005):0),z+(yaw?q:s),yaw?0.1:l,0.088,yaw?l:0.1,mal?r(-0.05,0.05):0,dimc(0x85817a,k),{sinBase:1,rol:mal?r(-0.05,0.05):0,cab:mal?r(-0.05,0.05):0,arriba:pzCol(dimc(0x98938a,k))});}}
  // hojas que el viento juntó contra la solera, por dentro y por fuera
  if(!seca){const E=[[-w/2+0.06,d/2-0.06,w/2-0.06,d/2-0.06,0,-1],[-w/2+0.06,-d/2+0.06,w/2-0.06,-d/2+0.06,0,1],[w/2-0.06,-d/2+0.06,w/2-0.06,d/2-0.06,-1,0],[-w/2+0.06,-d/2+0.06,-w/2+0.06,d/2-0.06,1,0]],o=R()*4|0;
    for(const k of [o,(o+1)%4]){const e=E[k],a=r(0,0.35),b=r(0.65,1),P=t=>[x+e[0]+(e[2]-e[0])*t,z+e[1]+(e[3]-e[1])*t];hojasContra(P(a),P(b),[e[4],e[5]],y+0.045,r(0.3,0.5),0.07,R);}
    const e=E[(o+2)%4],P=t=>[x+e[0]+(e[2]-e[0])*t-e[4]*0.12,z+e[1]+(e[3]-e[1])*t-e[5]*0.12],m=P(0.5),v=vrotPiso(m[0]-e[4]*0.45,m[1]-e[5]*0.45);if(v!==null&&Math.abs(v-y)<0.05)hojasContra(P(r(0,0.2)),P(r(0.8,1)),[-e[4],-e[5]],v,r(0.35,0.6),0.075,R);}
  for(let i=0;i<3;i++){const a=r(-0.42,0.42)*w,b=r(-0.42,0.42)*d,s=r(0.025,0.06);if(Math.hypot(a-tx,b-tz)>0.35)debrisChunk(R,x+a,y+h(a,b)-0.004,z+b,s,s*0.8,s*0.7,dimc(0x8d887c,r(0.55,0.95)),{k:5});}
}
// los árboles que cada calle puso por su cuenta tenían un cuadrado café pintado en el suelo, o nada: aquí reciben su taza, si salen de baldosa o de hormigón. Lo llama veredasRotas, que sabe dónde los hay
function arbolesTazas(){
  for(const a of ARB.L){if(ARB_TAZAS.has(a.x+","+a.z)||a.esp==="cipres"||a.esp==="palma"||enPrado(a.x,a.z))continue;const y=vrotPiso(a.x,a.z);if(y===null||Math.abs(y-a.y)>0.12)continue;const m=1.24+(Math.abs(a.x*7+a.z*3)%1)*0.4;arbolTaza(a.x,a.z,y-0.012,m,m,a.esp==="seco");}
  for(const [x,z,y,w,d,seca] of ARB_TAZAS.values()){
    const y0=vrotPiso(x,z),hay=(i,j)=>{if(y0===null)return losaEn(i,j)>0;const v=vrotPiso(i,j);return v!==null&&Math.abs(v-y0)<0.012;};
    // cada lado llega hasta donde sigue la vereda: nunca cuelga sobre la calzada
    const lado=(i,j,t)=>{let e=0.2;while(e<t&&hay(x+i*(e+0.09),z+j*(e+0.09)))e+=0.04;return Math.min(e,t);},e0=lado(-1,0,w/2),e1=lado(1,0,w/2),f0=lado(0,-1,d/2),f1=lado(0,1,d/2);
    if(Math.min(e0+e1,f0+f1)<0.6)continue;arbolTazaArma(x,z,x+(e1-e0)/2,z+(f1-f0)/2,y,e0+e1,f0+f1,seca);}
}
