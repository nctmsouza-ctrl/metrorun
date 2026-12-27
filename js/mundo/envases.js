/* Metrorunners · js/mundo/envases.js — cajas y bolsas de los estantes: 16 envases impresos en una lámina (8 de farmacia, 8 de almacén), con palabras sueltas y nunca marcas,
   destiñidos por el sol. Es un material de edificio ("env"): va en las mallas del local, sin dibujos por producto. Lo usan maipu-pajaritos-terminaciones.js,
   maipu-pajaritos-locales.js y maipu-locales.js. Script clásico: va después de letreros.js. */
"use strict";
const ENV={tex:null,COLS:8,A:160,L:208,
  // [palabra, letra, fondo, franja, tinta, dibujo]
  D:[["TABLETAS","fjalla-one","#dfe3df","#3f6f96","#2a4258","pildora"],["JARABE","righteous","#e6dcc4","#a8483a","#5a2620","gota"],["VENDAS","anton","#e4e2d8","#7d9a86","#33483c","cruz"],["ALCOHOL","bebas-neue","#d5dde0","#4d7f93","#22414e","gota"],
    ["CREMA","lobster","#e8d8d2","#b07a86","#5c3540","hoja"],["GASAS","archivo-black","#e2e0d4","#6f86a0","#2f3f52","cruz"],["VITAMINAS","fjalla-one","#e6d9a8","#c07f35","#5c3a14","sol"],["TERMOMETRO","bebas-neue","#dcdcd6","#8a8f94","#3a3f44","pildora"],
    ["ARROZ","alfa-slab-one","#ded6c0","#a34236","#4c1d18","espiga"],["TE","lobster","#8f3f32","#d9c48e","#f0e2bc","hoja"],["HARINA","anton","#e4ddcb","#4f6f8c","#2b3d4e","espiga"],["SOPA","righteous","#c79a3f","#8a3527","#3c1a12","plato"],
    ["GALLETAS","lobster","#a86a3a","#e2cfa2","#f3e6c4","plato"],["AVENA","archivo-black","#d9c79a","#5d7148","#333f26","espiga"],["DETERGENTE","anton","#5f7f9c","#dcd6c4","#eef0ea","sol"],["AZUCAR","bebas-neue","#e6e4dc","#8c5a72","#47293a","hoja"]]};
function envTextura(){
  if(ENV.tex)return ENV.tex;const {A,L,COLS}=ENV,cv=mkCanvas(A*COLS,L*2),x=cv.getContext("2d"),R=aRand(5521),r=(a,b)=>a+(b-a)*R();
  ENV.D.forEach(([P,f,fondo,franja,tinta,dib],n)=>{
    x.save();x.translate(n%COLS*A,(n/COLS|0)*L);x.beginPath();x.rect(0,0,A,L);x.clip();x.fillStyle=fondo;x.fillRect(0,0,A,L);
    // franja de color: abajo, al medio o en curva
    const m=n%3,cx=A/2,cy=m===0?L*0.68:L*0.7;x.fillStyle=franja;if(m===0)x.fillRect(0,L*0.86,A,L);else if(m===1){x.fillRect(0,0,A,L*0.12);x.fillRect(0,L*0.93,A,L);}else{x.beginPath();x.moveTo(0,L*0.82);x.quadraticCurveTo(cx,L*0.98,A,L*0.78);x.lineTo(A,L);x.lineTo(0,L);x.fill();}
    x.fillStyle=x.strokeStyle=franja;x.lineWidth=7;
    if(dib==="pildora"){for(const [a,b,g] of [[-20,-6,0.5],[22,12,-0.6]]){x.save();x.translate(cx+a,cy-10+b);x.rotate(g);x.beginPath();x.roundRect(-24,-10,48,20,10);x.fill();x.fillStyle=tinta;x.beginPath();x.roundRect(0,-10,24,20,[0,10,10,0]);x.fill();x.fillStyle=franja;x.restore();}}
    else if(dib==="gota"){x.beginPath();x.moveTo(cx,cy-42);x.quadraticCurveTo(cx+34,cy,cx,cy+18);x.quadraticCurveTo(cx-34,cy,cx,cy-42);x.fill();}
    else if(dib==="cruz"){x.fillRect(cx-9,cy-36,18,54);x.fillRect(cx-27,cy-18,54,18);}
    else if(dib==="hoja"){for(const g of [-0.7,0,0.7]){x.save();x.translate(cx,cy+16);x.rotate(g);x.beginPath();x.ellipse(0,-28,9,26,0,0,6.3);x.fill();x.restore();}}
    else if(dib==="sol"){x.beginPath();for(let i=0;i<28;i++){const a=i/28*6.283,q=i%2?22:36;x.lineTo(cx+Math.cos(a)*q,cy-8+Math.sin(a)*q);}x.fill();}
    else if(dib==="espiga"){x.beginPath();x.moveTo(cx,cy+22);x.lineTo(cx,cy-34);x.stroke();for(let i=0;i<5;i++)for(const s of [-1,1]){x.beginPath();x.ellipse(cx+s*12,cy-34+i*11,5,10,s*0.7,0,6.3);x.fill();}}
    else{x.beginPath();x.ellipse(cx,cy,46,20,0,0,6.3);x.fill();x.fillStyle=fondo;x.beginPath();x.ellipse(cx,cy-3,34,12,0,0,6.3);x.fill();}
    // palabra, renglones y código de barras
    const F=[...(f==="lobster"?P[0]+P.slice(1).toLowerCase():P)].map(c=>letForma(f,c)).filter(Boolean),an=F.reduce((a,q)=>a+q.a+0.04,0),h=Math.min(46,(A-22)/an);let px=(A-an*h)/2;const py=m===1?L*0.38:L*0.33;x.fillStyle=tinta;
    for(const q of F){x.beginPath();for(const K of q.K){K.forEach((p,i)=>i?x.lineTo(px+p.x*h,py-p.y*h):x.moveTo(px+p.x*h,py-p.y*h));x.closePath();}x.fill("evenodd");px+=(q.a+0.04)*h;}
    x.globalAlpha=0.65;for(let i=0;i<2;i++)x.fillRect(A*0.2,py+9+i*8,A*r(0.35,0.6),3);x.globalAlpha=1;x.fillStyle="#e9e6da";x.fillRect(A-44,L-26,36,18);x.fillStyle="#26241f";for(let i=0;i<14;i++)x.fillRect(A-41+i*2.3,L-24,R()<0.5?1:1.7,14);
    // sol, polvo y cantos gastados
    const g=x.createLinearGradient(0,0,A*r(0,1),L);g.addColorStop(0,"rgba(190,186,170,.42)");g.addColorStop(1,"rgba(120,112,94,.2)");x.fillStyle=g;x.fillRect(0,0,A,L);
    for(let i=0;i<70;i++){x.fillStyle=`rgba(64,54,40,${r(0.06,0.3).toFixed(2)})`;x.beginPath();x.arc(r(0,A),L-L*R()**2,r(0.5,2.6),0,6.3);x.fill();}
    x.strokeStyle="rgba(40,34,26,.55)";x.lineWidth=4;x.strokeRect(0,0,A,L);x.strokeStyle="rgba(236,230,214,.35)";x.lineWidth=2;x.strokeRect(4,4,A-8,L-8);x.restore();});
  const t=ENV.tex=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;return t;
}
const envMaterial=()=>new THREE.MeshStandardMaterial({map:envTextura(),vertexColors:true,roughness:0.74,envMapIntensity:0.25,side:THREE.DoubleSide});
// lados de la caja: el fondo del envase, apagado
const envColor=n=>cmul(C3(parseInt(ENV.D[n&15][2].slice(1),16)),0.62);
// frente impreso del envase n sobre a, b, c, d (desde abajo a la izquierda, como se lo mira). acostado: la caja está tumbada
function envCara(a,b,c,d,n,tono,acostado){const k=n&15,u=k%ENV.COLS/ENV.COLS,v=k<8?0.5:0,w=1/ENV.COLS,e=0.002,q=[u+e,v+e,u+w-e,v+0.5-e],t=cmul(AWHT,tono||1);
  if(acostado)lq("env",b,c,d,a,t,null,q);else lq("env",a,b,c,d,t,null,q);}
