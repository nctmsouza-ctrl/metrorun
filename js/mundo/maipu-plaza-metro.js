/* Metrorunners · js/mundo/maipu-plaza-metro.js — Plaza Mayor de Maipú a escala real: la explanada hundida al nivel del
   metro, el puente de la Gran Diagonal, rampas, graderías, prados en pendiente y los muros de adoquín por donde caía el agua.
   Medida sobre la planta y los cortes del proyecto (Mobil + Tri, 2012) y la foto aérea; el plano está en las notas de la investigación.
   maipuPlazaMetro() la llama maipuReal(). También corre en el servidor (choques). Script clásico: el orden de carga importa. */
"use strict";
if(MAIPU_REAL_ON){
  CONFIG.jugador.inicio={x:86,y:PZM.YE+0.05,z:-58}; // al centro de la explanada
  const c=CONFIG.botin.cajas.find(q=>q.id==="posta");if(c)Object.assign(c,{x:73,y:PZM.YE,z:-64.5}); // su lugar de siempre quedó en el aire, sobre la bajada al metro
}
/* ---- marcos: D, a lo largo del puente (t) y hacia el nororiente (s); E, a lo largo de la rampa suroriente ---- */
const pzD=(t,s)=>[39.4+0.714*t+0.7*s,-139.2+0.7*t-0.714*s];
const pzDt=(x,z)=>(x-39.4)*0.714+(z+139.2)*0.7,pzDs=(x,z)=>(x-39.4)*0.7-(z+139.2)*0.714;
const pzE=(t,s)=>[103+0.815*t+0.58*s,-60.5+0.58*t-0.815*s];
const pzEt=(x,z)=>(x-103)*0.815+(z+60.5)*0.58;
const PZ_W=4.4,PZ_V0=73.5,PZ_V1=98.5;                 // ancho del tablero y tramo en el aire
const pzPuenteY=t=>t<PZ_V0?lerp(0.16,0.8,clamp((t-26)/44,0,1)):lerp(0.8,0.16,clamp((t-PZ_V1)/50,0,1));
const pzRampaNO=t=>PZM.Y-2.5*clamp((t-3)/54,0,1);
const pzRampaSE=t=>PZM.YE+2.5*clamp(t/55.2,0,1);
const pzRampaNE=(x,z)=>PZM.YE+2.5*clamp(((x-109)*0.391-(z+77.3)*0.92)/32.5,0,1);
const pzCuesta=(x,z)=>PZM.YE+2.5*clamp(((x-101.3)*0.7-(z+84.7)*0.714)/8.1,0,1);
// prado poniente: del borde de la terraza (0,15) al murete que baja hacia las graderías
const pzMuretX=z=>z<-58.5?lerp(62.9,66,(z+74)/15.5):z<-42?lerp(66,68.4,(z+58.5)/16.5):z<-37.4?lerp(68.4,67.8,(z+42)/4.6):lerp(67.8,62.9,(z+37.4)/9.3);
const pzMuretY=z=>z<-58.5?lerp(0.1,-1.35,(z+74)/15.5):z<-42?lerp(-1.35,-2.1,(z+58.5)/16.5):z<-37.4?-2.1:lerp(-2.1,PZM.Y,(z+37.4)/9.3);
const pzPradoO=(x,z)=>{const e=pzMuretX(z);return lerp(PZM.Y,pzMuretY(z),clamp((x-62.8)/Math.max(0.05,e-62.8),0,1));};
function pzPradoNO(x,z){ // entre la rampa y la escalera norponiente
  const R=pzRampaNO(pzDt(x,z)),S=PZM.Y-2.5*clamp((x-55.9)/8.6,0,1),dr=Math.max(0.01,-4.1-pzDs(x,z)),ds=Math.max(0.01,(x-41.9)*-0.37+(z+109.3)*-0.93+0.2);
  return (R*ds+S*dr)/(dr+ds);
}
const pzPradoS=(x,z)=>PZM.YE+2.5*clamp((z+37.4)/9.1,0,1);
/* ---- escaleras: o, un punto del pie; d, hacia dónde suben; k, dónde va cada contrahuella ---- */
const pzGradas=(n,a,t0)=>Array.from({length:n},(_,i)=>(t0||0)+i*a);
const PZ_ESCALAS={
  sur:{P:[[67.8,-37.4],[96.9,-37.4],[102.7,-28.1],[62.9,-28.1]],o:[80,-37.4],d:[0,1],y:PZM.YE,dh:2.5/14,k:pzGradas(14,0.664)},
  noro:{P:[[64.3,-100],[55.9,-103.5],[53,-94.7],[62,-91.2]],o:[64.3,-100],d:[-0.967,-0.253],y:PZM.YE,dh:2.5/14,k:[...pzGradas(7,0.5),...pzGradas(7,0.5,4.9)]},
  nor:{P:[[101.3,-84.7],[107.3,-91.3],[111.3,-87.7],[107.3,-78.5]],o:[101.3,-84.7],d:[0.7,-0.714],y:PZM.YE,dh:2.5/14,k:pzGradas(14,0.62)},
  // bajada al metro: tres tramos de nueve con dos descansos; aquí "sube" hacia el sur
  metro:{P:[[66,-58.5],[69.5,-58.5],[66,-73.2],[62.75,-74]],o:[66.3,-71],d:[0.2,0.98],y:PZM.YM,dh:4.5/27,k:[...pzGradas(9,0.27),...pzGradas(9,0.27,5),...pzGradas(9,0.27,10)]},
  // dentro de los dos pabellones: 27 gradas hasta el descanso, 4,5 m más abajo
  pabA:{P:[[35.5,-87.5],[42.5,-87.5],[42.5,-77],[35.5,-77]],o:[39,-79.2],d:[0,-1],y:-4.35,dh:4.5/27,k:pzGradas(27,0.3)},
  pabB:{P:[[35.5,-51.5],[42.5,-51.5],[42.5,-41],[35.5,-41]],o:[39,-49.3],d:[0,1],y:-4.35,dh:4.5/27,k:pzGradas(27,0.3)}
};
const pzEscT=(e,x,z)=>(x-e.o[0])*e.d[0]+(z-e.o[1])*e.d[1];
function pzEscY(e,x,z){const t=pzEscT(e,x,z)+1e-6;let n=0;for(const k of e.k)if(t>=k)n++;return e.y+e.dh*n;}
/* ---- la explanada: contorno del piso a -2,35 (los muros inclinados llegan a este borde) ---- */
const PZ_EXPL=[[62,-91.2],[64.3,-100],[74.3,-97],pzD(57,-4.5),pzD(57,-1.45),pzD(75,-1.5),pzD(75,4.4),[101.3,-84.7],[107.3,-78.5],[110.7,-76.2],pzD(96.9,4.4),
  [105.8,-68.2],pzE(0,2.7),[103,-60.5],[135.4,-37.4],[67.8,-37.4],[68.4,-42],[66,-58.5],[69.5,-58.5],[69.5,-80],[69.2,-88]];
const PZ_RNO=[pzD(3,-3.6),pzD(3,0),pzD(57,-1.45),pzD(57,-4.6),[74.3,-97],pzD(7.5,-4.1)];
const PZ_RSE=[pzE(0,0),pzE(0,2.7),pzE(55.2,2.7),pzE(55.2,0)];
const PZ_RNE=[[107.3,-78.5],[110.7,-76.2],[123.3,-107.6],[120.4,-108.6]];
const PZ_CUE=[pzD(75,4.4),[101.3,-84.7],[107.3,-91.3],[103.8,-92.9]];
const PZ_PNO=[[41.9,-131],[41.9,-109.3],[55.9,-103.5],[64.3,-100],[74.3,-97]];
const PZ_PO=[[62.8,-74],[66,-58.5],[68.4,-42],[67.8,-37.4],[62.9,-28.1]];
const PZ_PE=[[69.5,-80],[69.5,-58.5],[66,-73.2]];
const PZ_PS=[[96.9,-37.4],[135.4,-37.4],pzE(54,0),[146,-28.1],[102.7,-28.1]];
const PZ_FOSO=[[62.7,-83.3],[69.2,-80],[66,-73.2],[62.75,-74]];
// piezas que hacen el suelo hundido: la primera que contiene el punto manda
const PZ_BAJO=[
  [PZ_ESCALAS.metro.P,(x,z)=>pzEscY(PZ_ESCALAS.metro,x,z),1],[PZ_FOSO,()=>PZM.YM],
  [PZ_ESCALAS.sur.P,(x,z)=>pzEscY(PZ_ESCALAS.sur,x,z),1],[PZ_ESCALAS.noro.P,(x,z)=>pzEscY(PZ_ESCALAS.noro,x,z),1],[PZ_ESCALAS.nor.P,(x,z)=>pzEscY(PZ_ESCALAS.nor,x,z),1],
  [PZ_ESCALAS.pabA.P,(x,z)=>pzEscY(PZ_ESCALAS.pabA,x,z),1],[PZ_ESCALAS.pabB.P,(x,z)=>pzEscY(PZ_ESCALAS.pabB,x,z),1],
  [PZ_PE,()=>-2.2],[PZ_EXPL,()=>PZM.YE],[PZ_RNO,(x,z)=>pzRampaNO(pzDt(x,z))],[PZ_RSE,(x,z)=>pzRampaSE(pzEt(x,z))],[PZ_RNE,pzRampaNE],[PZ_CUE,pzCuesta],
  [PZ_PNO,pzPradoNO],[PZ_PO,pzPradoO],[PZ_PS,pzPradoS]
];
// altura del suelo de la plaza en un punto (sin contar el puente)
function pzSuelo(x,z){for(const [P,h] of PZ_BAJO)if(pzDentro(P,x,z))return h(x,z);return PZM.Y;}
/* ---- contorno de la manzana ---- */
const PZ_BORDE=(()=>{const P=[[21.5,-160],[21.5,-46],[22.3,-41],[24,-36.5],[27,-31.8],[31,-27.4],[36,-23.8],[42,-21.2],[50,-19.4],[162,-18.4],[165.4,-19.6],[167.2,-23],[168.6,-60],[170.2,-105],[171.4,-138],[170.6,-144.5],[167.6,-149],[163,-151.6],[157,-152.6],[60,-160.6],[25,-163.6],[22.4,-162.8]];return P;})();
// ¿esta losa del mapa real la reemplaza la plaza hecha a mano? (maipu-real.js)
const PZ_TAPA=PZ_BORDE.map(([x,z])=>{const a=x-96,b=z+91,l=Math.hypot(a,b);return [x+a/l*3.2,z+b/l*3.2];});
const plazaMetroTapa=(x,z)=>pzDentro(PZ_TAPA,x,z);
const PLAZA_METRO_IDS=new Set([4,5,6,7,8,50]);        // volúmenes genéricos que van hechos a mano
// los datos del mapa real sin lo que la plaza hecha a mano reemplaza: losas, senderos, árboles y esos volúmenes
function plazaMetroSin(M){
  const lin=P=>{let n=0;for(let i=0;i<P.length;i+=2)if(plazaMetroTapa(P[i],P[i+1]))n++;return n*2>=P.length;};
  const losa=r=>!plazaMetroTapa((r[0]+r[1])/2,(r[2]+r[3])/2);
  M=lejosSin(estacionamientoSin(avenidasSin(M)));
  return Object.assign({},M,{veredas:M.veredas.filter(losa),plazas:M.plazas.filter(losa),senderos:M.senderos.filter(s=>!lin(s[1])),
    edificios:M.edificios.filter(e=>!PLAZA_METRO_IDS.has(e[0])),arboles:M.arboles.filter(a=>!plazaMetroTapa(a[0],a[1]))});
}
/* ================= choques: el suelo, en franjas de cajas ================= */
// recorre una malla y une las celdas de igual alto en franjas: f(x0,x1,z0,z1,alto)
function pzFilas(x0,x1,z0,z1,paso,alt,f){ // une celdas iguales en x y después en z
    let prev=new Map();
    for(let z=z0;z<z1-1e-6;z+=paso){const act=new Map();let ini=x0,h=null;
      for(let x=x0;x<=x1+1e-6;x+=paso){const v=x<x1-1e-6?alt(x+paso/2,z+paso/2):null;
        if(v!==h){if(h!=null){const k=ini.toFixed(2)+"|"+x.toFixed(2)+"|"+h.toFixed(3),p=prev.get(k);if(p){p[3]=z+paso;act.set(k,p);}else act.set(k,[ini,x,z,z+paso,h]);}ini=x;h=v;}}
      for(const [k,p] of prev)if(act.get(k)!==p)f(...p);
      prev=act;}
    for(const p of prev.values())f(...p);
  }
function pzChoques(){
  const H=PZM.hoyo,q=h=>h>=PZM.Y-0.03?PZM.Y:Math.round(h/0.08)*0.08,esc=(x,z)=>PZ_BAJO.some(b=>b[2]&&pzDentro(b[0],x,z));
  const caja=(y0,y1,x0,x1,z0,z1,t)=>addBox((x0+x1)/2,y0,(z0+z1)/2,x1-x0,y1-y0,z1-z0,t);
  // anillo de afuera del hoyo, a nivel
  pzFilas(20,172,-165,-18,1,(x,z)=>x>H.x0&&x<H.x1&&z>H.z0&&z<H.z1?null:pzDentro(PZ_BORDE,x,z)?PZM.Y:null,(a,b,c,d,h)=>caja(0,h,a,b,c,d,"f"));
  // dentro: piso a nivel (losa) con su macizo debajo, y el suelo hundido
  pzFilas(H.x0,H.x1,H.z0,H.z1,0.5,(x,z)=>esc(x,z)?null:q(pzSuelo(x,z)),(a,b,c,d,h)=>{
    if(h===PZM.Y){caja(-0.4,h,a,b,c,d,"f");caja(-7.6,-0.4,a,b,c,d,"b");}else caja(-7.6,h,a,b,c,d,"f");});
  // las escaleras, más finas
  for(const n in PZ_ESCALAS){const e=PZ_ESCALAS[n],X=e.P.map(p=>p[0]),Z=e.P.map(p=>p[1]),g=(v,f)=>f(v*2)/2;
    pzFilas(g(Math.min(...X),Math.floor),g(Math.max(...X),Math.ceil),g(Math.min(...Z),Math.floor),g(Math.max(...Z),Math.ceil),0.25,
      (x,z)=>esc(Math.floor(x*2)/2+0.25,Math.floor(z*2)/2+0.25)?(pzDentro(e.P,x,z)?pzEscY(e,x,z):pzDentro(e.P,Math.floor(x*2)/2+0.25,Math.floor(z*2)/2+0.25)?pzSuelo(x,z):null):null,
      (a,b,c,d,h)=>caja(-7.6,h,a,b,c,d,"f"));}
  // el tablero del puente; donde va en el aire, solo su espesor. El paño caído queda como rampa
  pzFilas(40,149,-139,-30,0.5,(x,z)=>{const t=pzDt(x,z),s=pzDs(x,z);if(t<26||t>148.5||s<0||s>PZ_W||pzRoto(t,s))return null;return Math.round(pzPuenteY(t)/0.06)*0.06;},
    (a,b,c,d,h)=>{const t=pzDt((a+b)/2,(c+d)/2);caja(t>PZ_V0&&t<PZ_V1?h-0.72:0,h,a,b,c,d,"f");});
  for(let i=0;i<16;i++){const t=91.6+i*0.36,y=pzCaidoY(t+0.18);for(const s of [0.55,1.6]){const [x,z]=pzD(t+0.18,s);addBox(x,y-0.3,z,0.95,0.3,0.95,"f");}}
}
/* paño vencido del puente: media pista entre el segundo par de columnas y el estribo suroriente */
const pzRoto=(t,s)=>t>91.5&&t<97.9&&s<2.15;
const pzCaidoY=t=>lerp(0.78,-2.2,clamp((t-91.5)/5.6,0,1));
/* ================= dibujo ================= */
const PZC={BEI:0x7d7467,AZU:0x56626c,TER:0x62666a,PAR:0x776959,ROS:0x7a564e,HOR:0x7c786f,HO2:0x625f58,ADO:0x66625d,PAS:0x5d6a3a,PAS2:0x7a7444,NEG:0x24262a,GAL:0x8f989c,ROJO:0x8e3026};
// muro entre una línea de pie y una de coronación, mirando hacia ref
function pzMuro(mat,pie,cor,ref,col,col2){
  if(SIN_DIBUJO)return;
  for(let i=0;i+1<pie.length;i++){let a=pie[i],b=pie[i+1],c=cor[i+1],d=cor[i];
    const nx=(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),nz=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
    if(nx*(ref[0]-a[0])+nz*(ref[1]-a[2])<0){[a,b,c,d]=[b,a,d,c];}
    const k=pzCol(col),k2=pzCol(col2||col);pzP(mat,[a,b,c,d],col,null,[k2,k2,k,k]);}
}
function pzDibujaEscala(e,col,junta){
  const n=e.k.length,[dx,dz]=e.d,o=e.o[0]*dx+e.o[1]*dz,R=PZM.R;
  const tmin=Math.min(...e.P.map(p=>p[0]*dx+p[1]*dz))-o-0.01,tmax=Math.max(...e.P.map(p=>p[0]*dx+p[1]*dz))-o+0.01;
  if(tmin<e.k[0]-0.05)pzPiso("PZ_AGR",pzFranja(e.P,dx,dz,o+tmin,o+e.k[0]),e.y,PZC.BEI);
  for(let i=0;i<n;i++){
    const t0=e.k[i],t1=i+1<n?e.k[i+1]:tmax,y=e.y+e.dh*(i+1),f=pzFranja(e.P,dx,dz,o+t0,o+t1),c=dimc(col,0.94+R()*0.12);if(f.length<3)continue;
    pzPiso("PZ_HOR",f,y,c);
    const b=f.filter(p=>Math.abs(p[0]*dx+p[1]*dz-o-t0)<0.004).sort((p,q)=>p[0]*-dz+p[1]*dx-(q[0]*-dz+q[1]*dx));if(b.length<2)continue;
    const A=b[0],B=b[b.length-1],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ref=[A[0]-dx*5,A[1]-dz*5];
    pzMuro("PZ_HOR",[[A[0],y-e.dh,A[1]],[B[0],y-e.dh,B[1]]],[[A[0],y,A[1]],[B[0],y,B[1]]],ref,dimc(c,0.86),dimc(c,0.7));
    if(junta)for(let u=0.5+(i%2)*0.45;u<L-0.2;u+=0.9){const q=u/L,x=lerp(A[0],B[0],q)-dx*0.006,z=lerp(A[1],B[1],q)-dz*0.006; // juntas entre bloques
      pzCaja("PZ_HOR",x,y-e.dh,z,0.014,e.dh+0.002,0.012,Math.atan2(dx,dz),0x3c3a37,{sinBase:true});}
    if(junta)for(const u0 of junta){const u=(u0+i*0.62)%(L-1)+0.5,q=u/L; // lamparitas embutidas, en diagonal
      pzCaja("PZ_MET",lerp(A[0],B[0],q)-dx*0.012,y-e.dh+0.035,lerp(A[1],B[1],q)-dz*0.012,0.3,0.1,0.03,Math.atan2(dx,dz),0x9aa2a6);
      pzCaja("PZ_HOR",lerp(A[0],B[0],q)-dx*0.03,y-e.dh+0.06,lerp(A[1],B[1],q)-dz*0.03,0.2,0.035,0.01,Math.atan2(dx,dz),0x1c1e20);}
  }
}
// polígono cualquiera, con huecos: triángulos que se reparten por zonas (parte(poli) -> [[poli, material, color], ...])
function pzRelleno(P,huecos,h,parte){
  if(SIN_DIBUJO)return;const V=q=>q.map(p=>new THREE.Vector2(p[0],p[1]));let C=V(P),HH=huecos.map(V);
  if(THREE.ShapeUtils.isClockWise(C))C.reverse();HH=HH.map(q=>THREE.ShapeUtils.isClockWise(q)?q:q.reverse());
  const T=[...C,...HH.flat()];for(const t of THREE.ShapeUtils.triangulateShape(C,HH))for(const [p,m,c] of parte(t.map(i=>[T[i].x,T[i].y])))pzPiso(m,p,h,c);
}
const pzCorte=(P,a,b,c)=>[pzCorta(P,a,b,c),pzCorta(P,-a,-b,-c)]; // [lado a*x+b*z<=c, el otro]
// las zonas de color de la explanada (planta y foto aérea): paños beige y gris azulado
function pzZonas(T){
  const rec=(P,p,q)=>{const a=-(q[1]-p[1]),b=q[0]-p[0];return pzCorte(P,a,b,a*p[0]+b*p[1]);}; // p→q hacia el este: [norte, sur]
  const out=[],B=p=>out.push([p,"PZ_AGR",PZC.BEI]),A=p=>out.push([p,"PZ_AGR",PZC.AZU]);
  const [lo,hi]=pzCorte(T,0.7,-0.714,-4.4+39.4*0.7+139.2*0.714);B(hi);
  const [n3,s3]=rec(lo,[68.9,-41.9],[108.1,-55.3]);A(s3);
  const [n2,s2]=rec(n3,[68.9,-58.8],[105.8,-70.2]);B(s2);
  const [o,e]=pzCorte(n2,1,0,78.5),[oN,oS]=rec(o,[69.5,-80],[78.5,-75.7]),[eN,eS]=rec(e,[78.5,-75.7],[90,-83.3]);B(oN);A(oS);B(eN);A(eS);
  return out;
}
// color del prado en un punto: el seco (b) entra de a poco en manchas irregulares. Antes cada cuadro de la malla tenía un solo color y se veían rayas en diagonal
function pzPasto(a,b){
  const A=pzCol(a),B=pzCol(b??a);
  return(x,z)=>{const h=Math.sin(Math.round(x*50)*12.9898+Math.round(z*50)*78.233)*43758.5453,g=h-Math.floor(h); // azar fijo por punto: las piezas vecinas coinciden
    const m=Math.sin(x*0.31+Math.sin(z*0.23)*1.7)*Math.sin(z*0.37-Math.sin(x*0.19+1.3)*1.9),k=b===undefined?0:clamp(0.3+m*0.55+(g-0.5)*0.3,0,1),f=0.9+m*0.07+(g-0.5)*0.12;
    return A.map((v,i)=>lerp(v,B[i],k)*f);};
}
// prado u otra superficie curva: se corta en una malla de "paso" metros
function pzMalla(mat,P,h,col,paso,col2){
  if(SIN_DIBUJO)return;const pinta=pzPasto(col,col2),V=P.map(p=>new THREE.Vector2(p[0],p[1]));if(THREE.ShapeUtils.isClockWise(V))V.reverse();
  for(const t of THREE.ShapeUtils.triangulateShape(V,[])){const T=t.map(i=>[V[i].x,V[i].y]),z0=Math.min(...T.map(p=>p[1])),z1=Math.max(...T.map(p=>p[1]));
    for(let z=Math.floor(z0/paso)*paso;z<z1;z+=paso){const F=pzFranja(T,0,1,z,z+paso);if(F.length<3)continue;const x0=Math.min(...F.map(p=>p[0])),x1=Math.max(...F.map(p=>p[0]));
      for(let x=Math.floor(x0/paso)*paso;x<x1;x+=paso)pzPiso(mat,pzFranja(F,1,0,x,x+paso),h,pinta);}}
}
function pzDibuja(){
  const C=PZC,Y=PZM.Y,YE=PZM.YE,YM=PZM.YM,A3=(p,y)=>[p[0],y,p[1]];
  /* ---- piso de arriba: terraza gris al poniente del puente, parque beige al nororiente ---- */
  const contorno=[pzD(3,-3.6),pzD(3,-0.15),pzD(PZ_V0,-0.15),pzD(PZ_V0,PZ_W),[103.8,-92.9],[107.3,-91.3],[111.3,-87.7],[120.4,-108.6],[123.3,-107.6],[112.4,-75.4],pzD(PZ_V1,PZ_W),pzD(PZ_V1,-0.2),
    [107.6,-66.6],pzE(2.6,4.1),pzE(55.2,2.7),pzE(55.2,0),[146,-28.1],[102.7,-28.1],[62.9,-28.1],[62.75,-74],[62.7,-83.3],[69.2,-80],[69.2,-88],[62,-91.2],[53,-94.7],[55.9,-103.5],[41.9,-109.3],[41.9,-131],pzD(7.5,-4.1)];
  pzRelleno(PZ_BORDE,[contorno,PZ_ESCALAS.pabA.P,PZ_ESCALAS.pabB.P],Y,T=>{const [a,b]=pzCorte(T,0.7,-0.714,PZ_W+39.4*0.7+139.2*0.714);return [[a,"PZ_BAL",C.TER],[b,"PZ_PAR",C.PAR]];});
  // solera: canto y franja de hormigón en todo el borde
  for(let i=0;i<PZ_BORDE.length;i++){const a=PZ_BORDE[i],b=PZ_BORDE[(i+1)%PZ_BORDE.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=[-dz/L,dx/L],s=(96-a[0])*n[0]+(-91-a[1])*n[1]>0?1:-1,q=(p,k)=>[p[0]+n[0]*s*k,p[1]+n[1]*s*k];
    const ama=i>=1&&i<=8;pzPiso("PZ_HOR",[a,b,q(b,0.28),q(a,0.28)],Y+0.008,ama?0x9a8440:C.HOR);
    pzMuro("PZ_HOR",[A3(a,0),A3(b,0)],[A3(a,Y+0.008),A3(b,Y+0.008)],[a[0]-n[0]*s*9,a[1]-n[1]*s*9],ama?0x8a7638:C.HO2,C.HO2);}
  /* ---- explanada ---- */
  pzRelleno(PZ_EXPL,[],YE,pzZonas);
  // rejillas de drenaje y juntas marcadas
  const rej=(a,b,w,col)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L*w/2,nz=(b[0]-a[0])/L*w/2;pzPiso("PZ_HOR",[[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]],YE+0.006,col);return [nx,nz,L];};
  for(const [a,b] of [[pzD(54,-4.4),pzD(97,-4.4)],[[107.3,-78.5],pzD(90,-4.4)],[[67.8,-37.6],[135,-37.6]]]){
    const [nx,nz,L]=rej(a,b,0.34,0x5d6468);for(let u=0.1;u<L;u+=0.14){const t=u/L,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);pzCaja("PZ_MET",x,YE+0.004,z,0.05,0.014,0.3,Math.atan2(-(b[1]-a[1]),b[0]-a[0]),0x767e82,{sinBase:true});}}
  for(const [a,b] of [[[68.9,-41.9],[106,-54.6]],[[69.5,-58.9],[105.4,-70]],[[69.5,-80],[78.5,-75.7]],[[78.5,-75.7],[90,-83.3]]])rej(a,b,0.05,0x35363a);
  // pastelones alargados en diagonal: la mitad eran luces embutidas; queda alguna prendida
  for(let i=-14;i<26;i++)for(let j=-14;j<16;j++){const x=86+i*2.9+(j%2)*1.3,z=-66+j*3.1,r=PZM.R(),r2=PZM.R();if(r<0.22)continue;
    if(!pzDentro(PZ_EXPL,x,z)||!pzDentro(PZ_EXPL,x+0.8,z+0.8)||!pzDentro(PZ_EXPL,x-0.8,z-0.8)||pzDs(x,z)>-5.2)continue;
    const luz=r2<0.5,viva=r2<0.035;pzCaja("PZ_HOR",x,YE-0.02,z,1.05,0.028,0.17,-0.785,viva?0x3f3d38:luz?0x6e706c:0x8e877b,{sinBase:true});if(viva)pzCaja("E",x,YE+0.006,z,0.94,0.004,0.05,-0.785,0x7d5c2a,{sinBase:true}),lightAt(0xd8c088,x,YE+0.5,z,0.16);}
  /* ---- rampas ---- */
  pzPiso("PZ_AGR",[pzD(3,-3.8),pzD(3,0),pzD(57,0),pzD(57,-4.6)],(x,z)=>pzRampaNO(pzDt(x,z)),C.BEI);pzPiso("PZ_AGR",[pzD(3,-3.8),pzD(57,-4.6),[74.3,-97]],(x,z)=>pzRampaNO(pzDt(x,z)),C.BEI);
  pzPiso("PZ_AGR",PZ_RSE,(x,z)=>pzRampaSE(pzEt(x,z)),C.BEI);pzPiso("PZ_AGR",PZ_RNE,pzRampaNE,C.BEI);pzPiso("PZ_AGR",PZ_CUE,pzCuesta,C.BEI);
  pzPiso("PZ_HOR",[[108.3,-78.4],[110,-77.2],[122.4,-107.9],[121.1,-108.3]],(x,z)=>pzRampaNE(x,z)+0.008,0x4d6a56); // franja verde gastada de la ciclovía
  // la franja rojiza gastada de la rampa suroriente
  pzPiso("PZ_HOR",[pzE(0.5,0.7),pzE(0.5,1.5),pzE(55,1.5),pzE(55,0.7)],(x,z)=>pzRampaSE(pzEt(x,z))+0.008,0x84625a);
  /* ---- escaleras ---- */
  pzDibujaEscala(PZ_ESCALAS.sur,0x68645c,[2,11,20,29]);pzDibujaEscala(PZ_ESCALAS.noro,0x68645c,[0.6,6.5]);pzDibujaEscala(PZ_ESCALAS.nor,0x68645c,[0.8,6]);
  pzDibujaEscala(PZ_ESCALAS.metro,0x66635b,null);pzDibujaEscala(PZ_ESCALAS.pabA,0x5e5c57,null);pzDibujaEscala(PZ_ESCALAS.pabB,0x5e5c57,null);
  for(const k of PZ_ESCALAS.metro.k){const e=PZ_ESCALAS.metro,n=e.k.indexOf(k),o=e.o[0]*e.d[0]+e.o[1]*e.d[1],f=pzFranja(e.P,e.d[0],e.d[1],o+k,o+k+0.05);pzPiso("PZ_HOR",f,e.y+e.dh*(n+1)+0.006,0x9c8a3a);} // canto amarillo gastado
  pzPiso("PZ_BAL",PZ_FOSO,YM,0x6c6e6e);
  /* ---- prados ---- */
  pzMalla("G",PZ_PNO,pzPradoNO,C.PAS,1.5,C.PAS2);pzMalla("G",PZ_PO,pzPradoO,C.PAS,1.5,C.PAS2);pzMalla("G",PZ_PE,()=>-2.2,C.PAS,2,C.PAS2);pzMalla("G",PZ_PS,pzPradoS,C.PAS,1.5,C.PAS2);
  /* ---- muros de adoquín inclinados (cae 55 cm por metro) ---- */
  const seg=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const no=seg(14,u=>{const t=lerp(6,PZ_V0,u),h=pzRampaNO(t);return [t,h];});
  pzMuro("PZ_ADO",[...no.map(([t,h])=>A3(pzD(t+(t>=PZ_V0?1.5:0),-0.15+0.55*(h-0)),h)),A3(pzD(75,PZ_W),YE),[103.8,0,-92.9]],[...no.map(([t])=>A3(pzD(t,-0.15),0.02)),A3(pzD(PZ_V0,PZ_W),0.02),[103.8,0.15,-92.9]],pzD(80,-30),C.ADO,0x4c4c46);
  pzMuro("PZ_ADO",[[110.7,YE,-76.2],[123.3,Y-0.02,-107.6]],[[112.4,0.02,-75.4],[123.35,Y,-107.6]],[105,-90],C.ADO,0x4c4c46);
  pzMuro("PZ_ADO",[[110.7,YE,-76.2],A3(pzD(96.9,PZ_W),YE),[105.8,YE,-68.2],...seg(12,u=>A3(pzE(u*54.5,2.7),pzRampaSE(u*54.5)))],
    [[112.4,0.02,-75.4],A3(pzD(PZ_V1,PZ_W),0.02),[107.6,0.34,-66.6],...seg(12,u=>{const t=u*54.5;return A3(pzE(t+(u?0:2.6),2.7+0.55*(0.34-pzRampaSE(t))),0.34);})],[96,-62],C.ADO,0x4c4c46);
  // jardinera suroriente: tierra y pasto sobre el muro, con su borde
  {const j=[pzD(PZ_V1,-0.2),[107.6,-66.6],pzE(2.6,4.15),pzE(54.5,2.95),pzD(150,-0.05)];pzMalla("G",j,()=>0.3,0x5a5a34,2,0x6e5c3c);
    for(const [a,b] of [[j[1],j[2]],[j[2],j[3]]])pzCaja("PZ_HOR",(a[0]+b[0])/2,0.22,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1]),0.2,0.22,Math.atan2(-(b[1]-a[1]),b[0]-a[0]),C.HOR);}
  /* ---- muros de hormigón ---- */
  const H=C.HOR,H2=C.HO2,vert=(a,b,y0a,y0b,y1a,y1b,ref,col,col2)=>pzMuro("PZ_HOR",[A3(a,y0a),A3(b,y0b)],[A3(a,y1a),A3(b,y1b)],ref,col||H,col2||H2);
  vert([62.7,-83.3],[62.75,-74],YM,YM,Y,Y,[68,-78],H,0x6a665e);                                   // foso, lado poniente
  for(let i=0;i<5;i++){const z0=-74+i*3.1,z1=z0+3.1;vert([i?pzMuretX(z0):62.74,z0],[pzMuretX(z1),z1],YM,YM,pzMuretY(z0)+0.16,pzMuretY(z1)+0.16,[69,-66]);} // corredor, lado poniente
  vert([66.09,-58.5],[68.49,-42],YE-0.05,YE-0.05,-1.4,YE+0.18,[74,-50]); // bajo el murete del prado: sin esto se ve el cielo entre la tapa y la explanada
  vert([69.5,-58.5],[66,-73.2],YM,YM,-2.02,-2.02,[60,-66]);vert([66,-73.2],[69.2,-80],YM,YM,-2.02,-2.02,[63,-78],H,0x6a665e);
  vert([62,-91.2],[53,-94.7],YE,YE,Y,Y,[58,-100]);vert([55.9,-103.5],[53,-94.7],YE,YE,Y-0.18,Y-0.18,[70,-97]);
  vert([111.3,-87.7],[120.4,-108.6],-1.6,Y-0.05,Y,Y,[125,-95]);vert([107.3,-91.3],[103.8,-92.9],YE,YE,Y-0.02,Y-0.02,[101,-85]);
  // tapa de los muretes
  const tapa=(a,b,ya,yb,w,col)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/L*w/2,z=(b[0]-a[0])/L*w/2,f=[[a[0]+x,ya,a[1]+z],[b[0]+x,yb,b[1]+z],[b[0]-x,yb,b[1]-z],[a[0]-x,ya,a[1]-z]],g=f.map(p=>[p[0],p[1]-0.45,p[2]]);
    pzP("PZ_HOR",f,col||H);pzQ("PZ_HOR",g[1],g[0],f[0],f[1],H2);pzQ("PZ_HOR",g[3],g[2],f[2],f[3],H2);pzQ("PZ_HOR",g[0],g[3],f[3],f[0],H2);pzQ("PZ_HOR",g[2],g[1],f[1],f[2],H2);};
  for(const z of [-74,-70.9,-67.8,-64.7,-61.6])tapa([pzMuretX(z)-0.1,z],[pzMuretX(z+3.1)-0.1,z+3.1],pzMuretY(z)+0.17,pzMuretY(z+3.1)+0.17,0.26);
  tapa([66,-58.5],[68.4,-42],-1.3,YE+0.28,0.26);tapa([68.4,-42],[67.75,-37.4],YE+0.28,YE+0.28,0.26);
  tapa([69.5,-58.5],[66,-73.2],-2.02,-2.02,0.2);tapa([66,-73.2],[69.2,-80],-2.02,-2.02,0.2);tapa([69.5,-80],[69.5,-58.5],YE+0.14,YE+0.14,0.14,0xa8a08f);
  tapa([67.7,-37.4],[62.8,-28.1],YE+0.3,Y+0.12,0.3);tapa([97,-37.4],[102.8,-28.1],YE+0.3,Y+0.12,0.3);tapa([97,-37.4],[135.4,-37.4],YE+0.1,YE+0.1,0.16,0xa8a08f);
  tapa([64.3,-100.1],[55.9,-103.6],YE+0.3,Y+0.12,0.28);tapa([64.3,-100],[74.3,-97],YE+0.12,YE+0.12,0.16,0xa8a08f);tapa([41.9,-131],[41.9,-109.3],Y+0.1,Y+0.1,0.2);tapa([41.9,-109.3],[55.9,-103.5],Y+0.1,Y+0.1,0.2);
  tapa([107.45,-78.4],[111.4,-87.6],-1.62,0.72,0.3);tapa([107.45,-78.4],[111.4,-87.6],-1.95,0.4,0.28);vert([107.35,-78.4],[111.3,-87.6],YE,YE,-1.9,0.4,[100,-85]);vert([107.6,-78.4],[111.5,-87.6],YE,YE,-1.9,0.4,[120,-80]);
  // murete exterior de la rampa suroriente
  for(let i=0;i<11;i++){const t0=i*5,t1=t0+5,y0=pzRampaSE(t0),y1=pzRampaSE(t1),a=pzE(t0,-0.12),b=pzE(t1,-0.12);tapa(a,b,y0+0.16,y1+0.16,0.24);vert(pzE(t0,-0.24),pzE(t1,-0.24),YE,YE,y0-0.1,y1-0.1,[100,-40]);}
  /* ---- bloque rojo del tercer acceso: el techo es terraza ---- */
  for(const [a,b,ref,n] of [[[62.6,-91.02],[69.2,-88],[70,-97],4],[[69.2,-88],[69.2,-80],[80,-84],5]]){
    vert(a,b,YE,YE,Y,Y,ref,C.ROJO,0x5e231c);const L=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),ox=(ref[0]>75?1:0)*0.03,oz=(ref[0]>75?0:-1)*0.03;
    for(let i=0;i<n;i++){const q=(i+0.5)/n,x=lerp(a[0],b[0],q)+ox,z=lerp(a[1],b[1],q)+oz,w=L/n-0.16;
      pzCaja("PZ_MET",x,YE+0.06,z,w,2,0.05,yaw,i%2?0x7a2a22:0x42474b);for(let k=0;k<9;k++)if(!(i%2))pzCaja("PZ_MET",x+ox*0.9,YE+0.14+k*0.2,z+oz*0.9,w-0.08,0.05,0.04,yaw,0x565d61,{sinBase:true});} // cortinas metálicas y paneles
    pzCaja("PZ_HOR",(a[0]+b[0])/2+ox,Y-0.34,(a[1]+b[1])/2+oz,L+0.1,0.36,0.14,yaw,H);}
  pzPuente();
  // barandas galvanizadas en los bordes
  const B=(P,o)=>pzBaranda(P,Object.assign({pas:true,piso:(x,z)=>pzSuelo(x,z)},o)),en=(p,y)=>A3(p,y);
  B([[62.5,Y,-91],[62.5,Y,-28.4]],{rota:(p)=>p[2]>-52.5&&p[2]<-49.2});B([[62.7,Y,-90.8],[69,Y,-87.9],[69,Y,-80.2],[62.7,Y,-83.2]]);B([[62.2,Y,-91],[53,Y,-94.6]]);
  B([[66,-2.04,-73.2],[69.1,-2.04,-79.8]]);B([[69.5,-2.04,-58.6],[66,-2.04,-73.2]]);
  B([en([64.2,-100.05],YE+0.25),en([55.9,-103.6],Y+0.1)],{barr:0});B([en([67.7,-37.4],YE+0.25),en([62.8,-28.2],Y+0.1)],{barr:0});B([en([97,-37.4],YE+0.25),en([102.8,-28.2],Y+0.1)],{barr:0});
  B([en(pzE(0.3,-0.12),YE+0.16),en(pzE(54.5,-0.12),Y+0.1)],{rota:p=>p[0]>118&&p[0]<121.5});
  B([en(pzD(7,-2.9),pzRampaNO(7)),en(pzD(52,-3.1),pzRampaNO(52))],{barr:0,malas:0.12});
  B([[101.4,YE,-84.8],[107.3,Y,-91.2]],{barr:0});B([[111.5,Y,-88],[120.4,Y,-108.4]]);B([[112.6,Y,-76],[123.5,Y,-107.4]],{rota:p=>p[2]<-92&&p[2]>-95.5});B([A3(pzD(PZ_V0-0.1,PZ_W+0.1),Y),[103.6,Y,-93.1]]);
}
/* ---- puente de la Gran Diagonal ---- */
function pzPuente(){
  const C=PZC,H=C.HOR,H2=C.HO2,P=(t,s,y)=>{const p=pzD(t,s);return [p[0],y,p[1]];};
  const tramo=(t0,t1,s0,s1,aire)=>{const a=pzPuenteY(t0),b=pzPuenteY(t1),o=s0===0,q=s1===PZ_W;
    pzQ("PZ_BAL",P(t0,s0,a),P(t1,s0,b),P(t1,s1,b),P(t0,s1,a),0x93928c);
    for(const [s,k,si] of [[s0,-1,o],[s1,1,q]]){const Q=(t,y,d)=>P(t,s+k*(d||0),y),c=(u,v,w,x,col)=>k<0?pzQ("PZ_HOR",u,v,w,x,col):pzQ("PZ_HOR",v,u,x,w,col);
      if(si){c(Q(t0,a-0.34,0.02),Q(t1,b-0.34,0.02),Q(t1,b+0.1,0.02),Q(t0,a+0.1,0.02),H);c(Q(t0,a-0.8,-0.14),Q(t1,b-0.8,-0.14),Q(t1,b-0.34,-0.14),Q(t0,a-0.34,-0.14),H2);
        pzBarra("PZ_MET",Q(t0,a-0.36,0.05),Q(t1,b-0.36,0.05),0.05,0x8f989c);                                    // canal galvanizado
        const g=[Q(t0,a+0.1,0.02),Q(t1,b+0.1,0.02),Q(t1,b+0.1,-0.24),Q(t0,a+0.1,-0.24)];k<0?pzP("PZ_HOR",g,H):pzP("PZ_HOR",g.reverse(),H);c(Q(t1,b,-0.24),Q(t0,a,-0.24),Q(t0,a+0.1,-0.24),Q(t1,b+0.1,-0.24),H2);}
      else c(Q(t0,a-0.5),Q(t1,b-0.5),Q(t1,b),Q(t0,a),0x5e5a54);}
    if(aire){pzQ("PZ_HOR",P(t0,s1,a-0.5),P(t1,s1,b-0.5),P(t1,s0,b-0.5),P(t0,s0,a-0.5),H2);
      for(const [s,si] of [[s0+0.14,o],[s1-0.5,q]])if(si){const u=s+0.36;pzQ("PZ_HOR",P(t0,u,a-0.8),P(t1,u,b-0.8),P(t1,s,b-0.8),P(t0,s,a-0.8),H2);const e=s<1?u:s;s<1?pzQ("PZ_HOR",P(t1,e,b-0.8),P(t0,e,a-0.8),P(t0,e,a-0.5),P(t1,e,b-0.5),H2):pzQ("PZ_HOR",P(t0,e,a-0.8),P(t1,e,b-0.8),P(t1,e,b-0.5),P(t0,e,a-0.5),H2);}}
  };
  for(let t=3;t<PZ_V0-0.1;t+=4.7)tramo(t,Math.min(PZ_V0,t+4.7),0,PZ_W);
  for(const [a,b] of [[73.5,79],[79,85],[85,91.5]])tramo(a,b,0,PZ_W,true);
  tramo(91.5,97.9,2.15,PZ_W,true);tramo(97.9,98.5,0,PZ_W,true);
  for(let t=PZ_V1;t<149.5;t+=5.1)tramo(t,Math.min(149.5,t+5.1),0,PZ_W);
  // cabezales y columnas inclinadas, de a pares
  for(const t of [81.5,90]){const y=pzPuenteY(t)-0.5;const [x,z]=pzD(t,PZ_W/2);pzCaja("PZ_HOR",x,y-0.5,z,0.55,0.5,PZ_W-0.5,Math.atan2(-0.7,0.714),H2);
    for(const [s,f,d] of [[1.1,-0.1,-0.35],[3.3,4.5,0.35]]){const a=P(t+d,f,PZM.YE),b=P(t,s,y-0.45);pzBarra("PZ_HOR",a,b,0.21,0x767168,14);addBox(a[0],PZM.YE,a[2],0.4,2.6,0.4,"b");
      pzCaja("PZ_HOR",a[0],PZM.YE,a[2],0.6,0.05,0.6,0.78,H2);}}
  // paño vencido: losa colgando de sus fierros, con el corte a la vista
  {const y=pzCaidoY,L=[[91.5,y(91.5)],[93.7,y(93.7)-0.1],[97.1,y(97.1)]],R=PZM.R;
    for(let i=0;i<2;i++){const [t0,a]=L[i],[t1,b]=L[i+1],s0=0.04,s1=2.05;pzQ("PZ_BAL",P(t0,s0,a),P(t1,s0,b),P(t1,s1,b),P(t0,s1,a),0x85847e);pzQ("PZ_HOR",P(t0,s1,a-0.42),P(t1,s1,b-0.42),P(t1,s0,b-0.42),P(t0,s0,a-0.42),H2);
      pzQ("PZ_HOR",P(t0,s0,a-0.42),P(t1,s0,b-0.42),P(t1,s0,b),P(t0,s0,a),H);pzQ("PZ_HOR",P(t1,s1,b-0.42),P(t0,s1,a-0.42),P(t0,s1,a),P(t1,s1,b),0x6a665e);}
    pzQ("PZ_HOR",P(97.1,0.04,L[2][1]-0.42),P(97.1,2.05,L[2][1]-0.42),P(97.1,2.05,L[2][1]),P(97.1,0.04,L[2][1]),0x6a665e);
    for(let i=0;i<14;i++){const s=0.15+i*0.14,q=P(97.9,s,pzPuenteY(97.9)-0.2);pzBarra("PZ_MET",q,[q[0]-0.3-R()*0.5,q[1]-0.2-R()*0.6,q[2]-0.3-R()*0.4],0.012,0x5a3826);}
    for(let i=0;i<22;i++){const t=91.8+i*0.28,q=P(t,2.15,pzPuenteY(t)-0.22);pzBarra("PZ_MET",q,P(t+(R()-0.5)*0.3,2.15-0.25-R()*0.5,q[1]-0.1-R()*0.35),0.011,0x5a3826);}}
  // barandas: al surponiente en todo el largo, al nororiente donde hay altura
  const B=(t0,t1,s)=>{const n=Math.max(1,Math.round((t1-t0)/12)),Q=[];for(let i=0;i<=n;i++){const t=lerp(t0,t1,i/n);Q.push(P(t,s,pzPuenteY(t)+0.1));}pzBaranda(Q,{pas:true,malas:0.05,piso:(x,z)=>pzSuelo(x,z)});};
  B(6,91.4,0.11);B(98,147,0.11);B(30,134,PZ_W-0.11);
}
/* ================= entrada ================= */
function maipuPlazaMetro(){
  PZM.cajas0=boxes.length;pzMateriales();pzChoques();pzDibuja(); // sin dibujo (servidor) quedan solo los choques
  plazaAccesos();plazaMobiliario();plazaArboles();plazaRuina();avenidas(); // avenidas: maipu-avenidas.js
}
