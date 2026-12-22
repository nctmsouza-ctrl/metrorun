/* Metrorunners · js/mundo/maipu-pajaritos-marcas.js — lo que quedó por dentro en los tres accesos de la torre médica: muebles apilados contra las puertas, del lado de
   adentro, y marcas de manos y hombros en el vidrio. Nadie lo explica: se entiende mirando. Los muebles chocan (corre también en el servidor) y dejan libre
   el camino de la horda (accesos[].ruta, maipu-pajaritos-mision.js); las marcas son solo dibujo y las pone avanzadas-vista.js.
   Medidas sobre la puerta: t = m a lo largo, d = m hacia afuera (negativo: adentro). Script clásico: va antes de maipu-pajaritos.js. */
"use strict";
// caja apoyada en y, de w × h × f, con su centro en (t, d) y volcada "rol" radianes a lo largo de la puerta
function mcCaja(l,k,t,y,d,w,h,f,col,rol=0){
  const c=Math.cos(rol),s=Math.sin(rol),alza=rol?Math.abs(s)*w/2:0,p=(a,b,g)=>{const u=(a-0.5)*w,v=b*h;return l.p(t+u*c-v*s,y+alza+u*s+v*c,d+(g-0.5)*f);};
  lq(k,p(1,0,1),p(0,0,1),p(0,1,1),p(1,1,1),col);lq(k,p(0,0,0),p(1,0,0),p(1,1,0),p(0,1,0),col);lq(k,p(0,0,1),p(0,0,0),p(0,1,0),p(0,1,1),col);
  lq(k,p(1,0,0),p(1,0,1),p(1,1,1),p(1,1,0),col);lq(k,p(1,1,1),p(0,1,1),p(0,1,0),p(1,1,0),col);lq(k,p(0,0,1),p(1,0,1),p(1,0,0),p(0,0,0),col);
}
function mcChoque(l,t0,t1,d0,d1,y1){const q=0.35,n=Math.ceil((t1-t0)/q),m=Math.ceil((d1-d0)/q);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const P=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]].map(([a,b])=>l.p(t0+(t1-t0)*a/n,0,d0+(d1-d0)*b/m)),X=P.map(p=>p[0]),Z=P.map(p=>p[2]);acolW(Math.min(...X),0.15,Math.min(...Z),Math.max(...X),y1,Math.max(...Z));}}
// escritorio volcado, con la cubierta contra la puerta
function mcEscritorio(l,t,d,w,col){const F=0.15,C=PJC;mcCaja(l,"wood",t,F,d,w,0.72,0.05,col);for(const s of [-1,1])for(const y of [0.04,0.62])mcCaja(l,"met",t+s*(w/2-0.05),F+y,d-0.36,0.05,0.05,0.68,C.alum);mcCaja(l,"wood",t+w*0.28,F+0.1,d-0.24,w*0.3,0.5,0.42,cmul(col,0.8));}
function mcSilla(l,t,y,d,rol,col){const C=PJC;mcCaja(l,"plas",t,y,d,0.42,0.05,0.42,col,rol);mcCaja(l,"plas",t+0.2*Math.cos(rol),y+0.05,d,0.05,0.44,0.4,col,rol);for(const s of [-0.17,0.17])mcCaja(l,"met",t-0.1,y,d+s,0.03,0.44,0.03,C.alum,rol+1.4);}
function pjTrancados(){
  const C=PJC,F=0.15,made=C3(0x7a5a3c),gris=C3(0x7c8488),azul=C3(0x4a6070),cart=C3(0x9c8058);
  const A=pjLin(PJ_EE,PJ_FF),B=pjLin(PJ_H,PJ_I),E=pjLin([PJ_E,-53.6],[PJ_E,-60.3]); // esquina, Pajaritos y boca del estacionamiento
  // esquina: a los dos lados del paso, como los dejó el empujón
  mcEscritorio(A,1.1,-0.52,1.5,made);mcCaja(A,"met",1.0,F+0.76,-0.62,0.5,1.5,0.45,gris,1.42);mcSilla(A,0.75,F+1.24,-0.72,0.5,azul);mcCaja(A,"caj",1.55,F+0.02,-1.35,0.5,0.36,0.4,cart,0.12);mcChoque(A,0.35,1.85,-1.25,-0.4,F+1.25);
  mcCaja(A,"met",4.55,F,-0.7,0.9,1.75,0.45,gris,0.09);mcCaja(A,"wood",4.5,F,-1.12,1,0.42,0.4,made);mcCaja(A,"wood",4.5,F+0.42,-1.12,0.9,0.4,0.38,cmul(made,0.85),-0.06);mcChoque(A,4.05,5.05,-1.3,-0.45,F+1.7);
  // Pajaritos: un estante acostado y una mesa parada contra la hoja
  mcCaja(B,"met",0.85,F,-0.62,0.42,1.05,0.4,gris);mcCaja(B,"wood",0.85,F+1.05,-0.6,1.15,0.06,0.62,made,0.1);mcSilla(B,0.6,F+1.16,-0.6,-0.4,azul);mcCaja(B,"caj",0.8,F,-1.05,0.6,0.42,0.42,cart,0.05);mcChoque(B,0.3,1.3,-1.25,-0.42,F+1.15);
  // estacionamiento: carros del súper, tarimas y un casillero cruzado, al lado norte
  mcCaja(E,"wood",0.95,F,-1.35,1.2,0.14,1,made);mcCaja(E,"wood",0.98,F+0.14,-1.33,1.2,0.14,1,cmul(made,0.9),0.02);mcCaja(E,"met",0.95,F+0.3,-1.2,0.5,1.35,0.45,azul,1.52);mcEscritorio(E,1.0,-0.68,1.25,made);mcCaja(E,"caj",1.2,F+0.82,-1.25,0.5,0.4,0.4,cart,-0.1);mcChoque(E,0.35,1.65,-1.85,-0.6,F+1.05);
  // restos por el suelo, sin choque: tablas y cajones
  for(const [l,t,d,g] of [[A,2.4,-1.7,0.5],[A,3.3,-2.3,0.35],[B,1.7,-1.5,0.4],[E,2.6,-1.2,0.6]])mcCaja(l,"wood",t,F+0.004,d,g*1.8,0.025,0.12,cmul(made,0.7));
}
/* ---- marcas de manos y de hombros ---- */
function mcTextura(){
  const cv=document.createElement("canvas"),g=cv.getContext("2d"),R=aRand(2207),r=(a,b)=>a+(b-a)*R(),S=512;cv.width=S*2;cv.height=S; // dos dibujos de 1,2 m
  const mano=(x,y,k,a,cae,izq)=>{ // palma y dedos, y lo que se corrió al bajar
    g.save();g.translate(x,y);g.rotate(a);g.scale(izq?-k:k,k);
    if(cae)for(const u of [-26,-12,2,16])if(R()<0.85){const L=cae*r(0.5,1),q=g.createLinearGradient(0,0,0,L);q.addColorStop(0,"rgba(52,22,15,.5)");q.addColorStop(1,"rgba(52,22,15,0)");g.fillStyle=q;g.fillRect(u,-20,r(6,12),L);}
    g.fillStyle="rgba(48,20,14,.72)";g.strokeStyle="rgba(48,20,14,.72)";g.lineCap="round";g.beginPath();g.ellipse(-2,16,25,29,0.1,0,6.3);g.fill();
    for(const [x0,y0,x1,y1,w] of [[-20,-10,-31,-46,11],[-8,-15,-11,-61,12],[5,-14,8,-62,12],[17,-8,25,-49,11],[20,18,47,-3,12]]){g.lineWidth=w;g.beginPath();g.moveTo(x0+(x1-x0)*0.22,y0+(y1-y0)*0.22);g.lineTo(x1,y1);g.stroke();}
    g.restore();
  };
  const hombro=(x,y,k)=>{g.save();g.translate(x,y);g.rotate(r(-0.3,0.3));g.scale(1,0.62);const q=g.createRadialGradient(0,0,8,0,0,k);q.addColorStop(0,"rgba(38,26,20,.62)");q.addColorStop(0.6,"rgba(38,26,20,.34)");q.addColorStop(1,"rgba(38,26,20,0)");g.fillStyle=q;g.beginPath();g.arc(0,0,k,0,6.3);g.fill();g.restore();
    for(let i=0;i<9;i++){g.fillStyle="rgba(38,26,20,"+r(0.08,0.2)+")";g.fillRect(x+r(-k,k)*0.7,y,r(3,9),r(30,120));}};
  for(const [o,H,M] of [[0,[[150,215,92],[350,180,78]],[[110,120,0.8,-0.15,120,1],[215,105,0.8,0.1,0],[330,300,0.76,0.25,150],[420,90,0.8,0.2,60],[250,330,0.7,-0.35,90,1]]],[S,[[260,200,104]],[[95,170,0.8,-0.2,160,1],[180,150,0.78,0.05,150],[375,120,0.8,0.12,0],[440,250,0.74,0.4,110],[310,350,0.66,0,0,1]]]]){
    for(const q of H)hombro(o+q[0],q[1],q[2]);for(const q of M)mano(o+q[0],q[1],...q.slice(2));}
  g.globalCompositeOperation="destination-out"; // la piel no toca parejo
  for(let i=0;i<2600;i++){g.fillStyle="rgba(0,0,0,"+r(0.15,0.7)+")";g.fillRect(r(0,S*2),r(0,S),r(1,4),r(1,4));}
  const t=new THREE.CanvasTexture(cv);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t;
}
// una sola malla con las cinco marcas
function pjMarcas(){
  const A=pjLin(PJ_EE,PJ_FF),B=pjLin(PJ_H,PJ_I),W=pjLin([-42.7,-60.7],[-40.3,-60.7]),pos=[],uv=[],idx=[];
  // [pared, t0, t1, y0, y1, d, dibujo]: vidrio de las hojas (por dentro) y el muro del lado del estacionamiento
  [[A,0.8,1.92,0.95,2.15,-0.19,0],[A,3.58,4.7,0.95,2.15,-0.19,1],[B,0.62,1.5,0.95,2.05,-0.19,1],[B,2.84,3.7,0.9,2.05,-0.19,0],[W,0.2,2.2,0.8,2.1,0.02,0]].forEach(([l,t0,t1,y0,y1,d,n],i)=>{
    for(const [t,y,u,v] of [[t0,y0,0,0],[t1,y0,1,0],[t1,y1,1,1],[t0,y1,0,1]]){pos.push(...l.p(t,y,d));uv.push((n+u)/2,v);}
    idx.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);});
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:mcTextura(),transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:0.9,polygonOffset:true,polygonOffsetFactor:-2}));m.renderOrder=2;return m;
}
