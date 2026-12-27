/* Metrorunners · js/juego/pendientes-cosas.js — las cosas de «Lo pendiente», modeladas aquí mismo: lo que dejó cada uno, y lo que hay en el lugar donde iba (la mesita, los espejos,
   los puntos de ronda, los fajos y la cuna). Cada una se arma la primera vez que se va a ver. Medidas en metros, con la base en y=0 y el frente hacia +z.
   Solo dibujo. Script clásico: va antes de pendientes-vista.js. */
"use strict";
const _pcMats={};
const pcMat=(c,r=0.85,m=0)=>_pcMats[c+r+m]||(_pcMats[c+r+m]=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map:pcUso()}));
// el uso de los años, el mismo para todo lo que se modela aquí: mugre en los cantos y abajo, manchas, chorreados y rayones. Es un lienzo gris que se multiplica por el color de cada cosa
let _pcUso=null;
function pcUso(){
  if(_pcUso||SIN_DIBUJO)return _pcUso;
  const n=512,cv=document.createElement("canvas");cv.width=cv.height=n;const c=cv.getContext("2d"),r=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v);};
  c.fillStyle="#f1eee6";c.fillRect(0,0,n,n);
  for(let i=0;i<46;i++){const x=r(i)*n,y=r(i+90)*n,R=24+r(i+180)*92,q=c.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${74+r(i+7)*34|0},${58+r(i+8)*24|0},38,${0.1+r(i+270)*0.16})`);q.addColorStop(1,"rgba(80,62,40,0)");c.fillStyle=q;c.fillRect(x-R,y-R,2*R,2*R);}
  for(let i=0;i<11;i++){const x=r(i+400)*n,y=r(i+430)*n*0.5,l=150+r(i+460)*230,q=c.createLinearGradient(0,y,0,y+l);q.addColorStop(0,"rgba(58,42,26,0)");q.addColorStop(0.3,"rgba(58,42,26,.13)");q.addColorStop(1,"rgba(58,42,26,0)");c.fillStyle=q;c.fillRect(x,y,5+r(i+490)*16,l);}
  for(const [x0,y0,x1,y1,a,d] of [[0,n,0,n*0.62,0.4,1],[0,0,0,n*0.12,0.22,1],[0,0,n*0.09,0,0.27,1],[n,0,n*0.91,0,0.27,1]]){const q=c.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,`rgba(46,34,22,${a})`);q.addColorStop(1,"rgba(46,34,22,0)");c.fillStyle=q;c.fillRect(0,0,n,n);}
  c.lineCap="round";for(let i=0;i<52;i++){const x=r(i+600)*n,y=r(i+660)*n,a=r(i+720)*3.1,l=8+r(i+780)*58;c.strokeStyle=i%3?"rgba(255,252,240,.3)":"rgba(40,30,20,.2)";c.lineWidth=0.8+r(i+840)*1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke();}
  for(let i=0;i<900;i++){c.fillStyle=i%2?"rgba(40,30,20,.16)":"rgba(255,252,244,.2)";c.fillRect(r(i+1000)*n,r(i+2000)*n,1.5+r(i+3000)*2,1.5);}
  _pcUso=new THREE.CanvasTexture(cv);_pcUso.colorSpace=THREE.SRGBColorSpace;_pcUso.wrapS=_pcUso.wrapT=THREE.RepeatWrapping;_pcUso.anisotropy=8;return _pcUso;
}
// una cara dibujada: f(c, ancho, alto) en un lienzo
function pcCara(w,h,f,op={}){
  const cv=document.createElement("canvas");cv.width=w;cv.height=h;f(cv.getContext("2d"),w,h);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshStandardMaterial({map:t,roughness:0.9,...op});
}
const pcPone=(g,geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
// cajaBisel reparte el dibujo según el alto, y en una tabla delgada el uso se repetiría como rayas: aquí cada cara lo toma por su tamaño. Las de medio metro o más, entero, con sus cantos; las chicas, un pedazo distinto cada una
function pcUsoCaja(G,w,h,d,k){
  const P=G.attributes.position,U=G.attributes.uv,S=[w,h,d],r=n=>{const v=Math.sin((w*31+h*57+d*83+k*7.3+n)*127.1)*43758.5453;return v-Math.floor(v);};
  for(let i=0;i<P.count;i++){const e=i>>3,Q=[P.getX(i),P.getY(i),P.getZ(i)],f=(j,n)=>{const t=Math.min(1,S[j]/0.5);return(1-t)*(0.15+r(n+e)*0.7)+(Q[j]/S[j]+0.5)*t;};U.setXY(i,f(e===0?2:0,1),f(e===1?2:1,5));}
  return G;
}
const pcCaja=(g,w,h,d,x,y,z,mat,rx,ry,rz)=>{const G=cajaBisel(w,h,d);return pcPone(g,_pcUso&&mat.map===_pcUso?pcUsoCaja(G,w,h,d,x+y*3+z*5):G,mat,x,y,z,rx,ry,rz);};
const pcTubo=(g,r,l,x,y,z,mat,rx,ry,rz,n=14)=>pcPone(g,new THREE.CylinderGeometry(r,r,l,n),mat,x,y,z,rx,ry,rz);
const pcPlano=(g,w,h,x,y,z,mat,rx=-Math.PI/2,ry=0,rz=0)=>pcPone(g,new THREE.PlaneGeometry(w,h),mat,x,y,z,rx,ry,rz);
// papel viejo: manchas y bordes
function pcPapel(c,w,h,col="#d9cfb4"){
  c.fillStyle=col;c.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){c.fillStyle=`rgba(${90+i%3*20},${70+i%4*8},40,${0.02+(i%5)*0.008})`;c.beginPath();c.ellipse((i*137)%w,(i*89)%h,8+(i*31)%50,6+(i*17)%34,i,0,6.3);c.fill();}
  const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,"rgba(60,40,20,.22)");q.addColorStop(0.12,"rgba(60,40,20,0)");q.addColorStop(0.88,"rgba(60,40,20,0)");q.addColorStop(1,"rgba(60,40,20,.25)");c.fillStyle=q;c.fillRect(0,0,w,h);
}
const pcLetra=(c,t,x,y,n,col="#2a241c",f="'Segoe Print','Bradley Hand','Comic Sans MS',cursive",w)=>{c.font=n+"px "+f;c.fillStyle=col;c.fillText(t,x,y,w);};
const PC_IMP="'Arial Narrow',Bahnschrift,Arial,sans-serif";

let _pcTela=null,_pcTorneado=null;
// la tela del vestido: lunares claros y pliegues suaves
const pcTela=()=>_pcTela||(_pcTela=pcCara(512,512,(c,w,h)=>{c.fillStyle="#6b2f3a";c.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=(y/16%2)*16;x<w;x+=32){c.fillStyle="rgba(232,205,196,.55)";c.beginPath();c.arc(x+3,y+3,2.6,0,6.3);c.fill();}for(let i=0;i<9;i++){const q=c.createLinearGradient(i*57,0,i*57+34,0);q.addColorStop(0,"rgba(30,8,14,0)");q.addColorStop(0.5,`rgba(30,8,14,${0.1+i%3*0.06})`);q.addColorStop(1,"rgba(30,8,14,0)");c.fillStyle=q;c.fillRect(i*57,0,34,h);}},{roughness:0.97,side:THREE.DoubleSide}));
// un barrote torneado, de un metro: se achica al largo que toque
const pcTorneado=()=>_pcTorneado||(_pcTorneado=new THREE.LatheGeometry([[0,-0.5],[0.01,-0.5],[0.0105,-0.42],[0.0165,-0.405],[0.0165,-0.385],[0.0105,-0.37],[0.0125,-0.28],[0.0165,-0.1],[0.0165,0.1],[0.0125,0.28],[0.0105,0.37],[0.0165,0.385],[0.0165,0.405],[0.0105,0.42],[0.01,0.5],[0,0.5]].map(p=>new THREE.Vector2(...p)),14));
const PEND_COSA={
  rondas(g){ // libro de tapa dura, abierto en la última hoja
    const tapa=pcMat(0x24382f,0.7),hoja=pcMat(0xb9ad8c,0.95);
    for(const s of [-1,1]){pcCaja(g,0.215,0.008,0.3,s*0.109,0.004,0,tapa);pcCaja(g,0.2,0.022,0.285,s*0.102,0.019,0,hoja,0,0,s*0.03);
      pcPlano(g,0.196,0.28,s*0.103,0.0335,0,pcCara(300,430,(c,w,h)=>{pcPapel(c,w,h,"#b9ad8c");c.strokeStyle="rgba(70,90,120,.45)";for(let y=62;y<h-10;y+=26){c.beginPath();c.moveTo(12,y);c.lineTo(w-12,y);c.stroke();}
        pcLetra(c,s<0?"RONDA · HORA":"FIRMA",18,42,24,"#7a2c22",PC_IMP);for(let i=0;i<(s<0?14:13);i++)pcLetra(c,s<0?`${22+i%3>23?"0"+(i%3):22+i%3}:${(i*20)%60||"00"}  puerta ${1+i%3}`:"L. Catrileo",20,82+i*26,19,"#22305a");}),-Math.PI/2,0,0).rotation.y=s*0.03;}
    pcTubo(g,0.0045,0.15,0.13,0.043,0.05,pcMat(0x1d2a55,0.4),Math.PI/2,0,0.5,8);
  },
  telefono(g){ // boca arriba, con la pantalla prendida
    pcCaja(g,0.078,0.011,0.16,0,0.006,0,pcMat(0x15171a,0.35,0.4));
    const m=pcCara(180,380,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,"#8fb0bd");q.addColorStop(1,"#40606f");c.fillStyle=q;c.fillRect(0,0,w,h);c.textAlign="center";pcLetra(c,"04:12",w/2,84,46,"#dfe8ec",PC_IMP);c.fillStyle="rgba(230,236,236,.16)";c.fillRect(12,140,w-24,92);pcLetra(c,"1 mensaje de voz",w/2,176,20,"#eef2f2",PC_IMP);pcLetra(c,"0:04",w/2,210,24,"#eef2f2",PC_IMP);
      c.strokeStyle="rgba(235,240,245,.5)";c.lineWidth=1.4;for(let i=0;i<9;i++){c.beginPath();c.moveTo(150,300);c.lineTo(150+Math.cos(i*0.7)*(60+i*22),300+Math.sin(i*0.7)*(60+i*22));c.stroke();}},{emissive:0xffffff,emissiveIntensity:0.9,roughness:0.25});
    m.emissiveMap=m.map;pcPlano(g,0.07,0.148,0,0.0122,0,m);g.rotation.y=0.35;g.scale.setScalar(1.35); // algo más grande, para que se note
  },
  lista(g){ // la lista del curso, en su tabla con pinza
    pcCaja(g,0.235,0.006,0.325,0,0.003,0,pcMat(0x6b4a2c,0.8));
    pcPlano(g,0.212,0.29,0,0.0068,0.008,pcCara(420,580,(c,w,h)=>{pcPapel(c,w,h,"#e2dcc8");pcLetra(c,"CURSO · 22 NIÑOS",26,46,30,"#3a3228",PC_IMP);const N=["Agustina","Benjamín","Catalina","Diego","Emilia","Franco","Gabriela","Hugo","Isidora","Joaquín","Lucas"];
      for(let i=0;i<22;i++){const x=26+(i>10?200:0),y=88+(i%11)*42;pcLetra(c,(i+1)+" "+N[(i*4)%11],x,y,20,"#33302a");c.strokeStyle="#8a2f26";c.lineWidth=2.4;for(const k of [0,1]){c.beginPath();c.moveTo(x+146+k*14,y-8);c.lineTo(x+150+k*14,y-2);c.lineTo(x+158+k*14,y-16);c.stroke();}}pcLetra(c,"se retiró 12:00",208,566,20,"#22305a");}));
    pcCaja(g,0.11,0.016,0.028,0,0.012,-0.148,pcMat(0x9a9c98,0.35,0.8));
  },
  reloj(g){ // de pulsera, con la correa abierta
    const cuero=pcMat(0x74452a,0.7),oro=pcMat(0xa98a4c,0.32,0.85);
    for(const s of [-1,1])for(let i=0;i<4;i++)pcCaja(g,0.02-i*0.0012,0.0035,0.021,0,0.004+(i===0?0.002:0)+Math.max(0,i-2)*0.003,s*(0.029+i*0.019),cuero,s*(i>1?-0.14:0));
    pcTubo(g,0.021,0.009,0,0.0065,0,oro,0,0,0,32);pcPlano(g,0.036,0.036,0,0.0113,0,(()=>{const m=pcCara(256,256,(c,w)=>{c.clearRect(0,0,w,w);c.fillStyle="#e9e2cd";c.beginPath();c.arc(128,128,126,0,6.3);c.fill();c.strokeStyle="#2b241b";for(let i=0;i<12;i++){const a=i*Math.PI/6;c.lineWidth=i%3?4:9;c.beginPath();c.moveTo(128+Math.cos(a)*98,128+Math.sin(a)*98);c.lineTo(128+Math.cos(a)*118,128+Math.sin(a)*118);c.stroke();}c.lineCap="round";for(const [a,l,n] of [[-2.2,58,11],[0.9,88,7]]){c.lineWidth=n;c.beginPath();c.moveTo(128,128);c.lineTo(128+Math.cos(a)*l,128+Math.sin(a)*l);c.stroke();}},{transparent:true,roughness:0.35});return m;})());
    pcCaja(g,0.024,0.005,0.012,0,0.007,-0.093,oro);g.scale.setScalar(1.6); // algo más grande que uno de verdad, para que se note sobre la mesa
  },
  comida(g){ // cajón de feria con lo que juntó
    const mad=pcMat(0x9a7a4e,0.9),osc=pcMat(0x7d6140,0.92),W=0.58,D=0.38,H=0.24;
    pcCaja(g,W,0.012,D,0,0.008,0,osc);for(const y of [0.05,0.125,0.2])for(const s of [-1,1]){pcCaja(g,W,0.056,0.012,0,y,s*D/2,y===0.125?osc:mad);pcCaja(g,0.012,0.056,D-0.02,s*W/2,y,0,mad);}
    for(const a of [-1,1])for(const b of [-1,1])pcCaja(g,0.03,H,0.03,a*(W/2-0.022),H/2,b*(D/2-0.022),osc);
    const lata=(x,z,c,t,y=0.02)=>{pcTubo(g,0.04,0.115,x,y+0.0575,z,pcCara(256,128,(q,w,h)=>{q.fillStyle=c;q.fillRect(0,0,w,h);q.fillStyle="#e6dcc2";q.fillRect(0,38,w,52);q.textAlign="center";for(const k of [64,192])pcLetra(q,t,k,76,30,"#33281c",PC_IMP);q.fillStyle="rgba(90,50,20,.35)";for(let i=0;i<20;i++)q.fillRect((i*71)%w,(i*37)%h,9,3+i%5);},{roughness:0.5,metalness:0.25}),0,x*7,0,20);pcTubo(g,0.0385,0.004,x,y+0.116,z,pcMat(0xb1b2ac,0.35,0.85),0,0,0,20);};
    lata(-0.21,-0.1,"#7d2f26","ARVEJAS");lata(-0.115,-0.11,"#4d5f35","CHOCLO");lata(-0.02,-0.1,"#7d2f26","TOMATE");lata(-0.2,0.0,"#8a6a2a","POROTOS",0.03);lata(-0.1,-0.01,"#4d5f35","CHOCLO",0.03);lata(-0.17,-0.055,"#8a6a2a","POROTOS",0.14);
    const papa=pcMat(0x9b7b50,0.95);for(let i=0;i<19;i++){const o=pcPone(g,new THREE.IcosahedronGeometry(0.036+(i%4)*0.005,2),papa,0.06+(i*0.071)%0.19,0.07+(i%3)*0.045,-0.13+(i*0.097)%0.27,i,i*2,0);o.scale.set(1.25,0.85,1);}
    pcCaja(g,0.17,0.075,0.11,-0.13,0.09,0.11,pcCara(256,160,(q,w,h)=>{pcPapel(q,w,h,"#c9b48a");q.textAlign="center";pcLetra(q,"ARROZ",w/2,84,50,"#5a2a20",PC_IMP);pcLetra(q,"5 KG",w/2,126,28,"#3a3228",PC_IMP);}),0.05,0.1,0.04);
    pcPlano(g,0.13,0.08,0.13,0.15,D/2+0.008,pcCara(260,160,(q,w,h)=>{pcPapel(q,w,h);pcLetra(q,"40 porciones",18,60,34);pcLetra(q,"Jorge",22,112,30);q.strokeStyle="#7a2c22";q.lineWidth=5;q.beginPath();q.moveTo(16,104);q.lineTo(112,100);q.stroke();}),0,0,0.03);
  },
  vestido(g){ // doblado: la falda abajo y el cuerpo arriba, con su cuello, los botones, el cinturón y el nombre prendido
    const t=pcTela(),b=pcMat(0xd8c8b0,0.92),capa=(w,h,d,y,z,r)=>{const q=new THREE.CapsuleGeometry(h/2,w-h,4,10);q.rotateZ(Math.PI/2);q.scale(1,1,d/h);pcPone(g,q,t,0,y,z,0,r,0);};
    capa(0.34,0.03,0.33,0.015,0,0);capa(0.33,0.026,0.32,0.04,0.002,0.02);
    const s=new THREE.Shape();s.moveTo(-0.115,-0.15);s.lineTo(0.115,-0.15);s.quadraticCurveTo(0.128,-0.04,0.145,0.05);s.quadraticCurveTo(0.17,0.09,0.165,0.13);s.quadraticCurveTo(0.12,0.158,0.055,0.17);s.quadraticCurveTo(0,0.1,-0.055,0.17);s.quadraticCurveTo(-0.12,0.158,-0.165,0.13);s.quadraticCurveTo(-0.17,0.09,-0.145,0.05);s.quadraticCurveTo(-0.128,-0.04,-0.115,-0.15);
    const G=new THREE.ExtrudeGeometry(s,{depth:0.008,bevelEnabled:true,bevelSize:0.006,bevelThickness:0.007,bevelSegments:4,curveSegments:12}),P=G.attributes.position,U=G.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)*2.6+0.5,P.getY(i)*2.6+0.5);pcPone(g,G,t,0,0.058,0,-Math.PI/2);
    for(const k of [-1,1]){const c=new THREE.Shape();c.moveTo(0,0.092);c.quadraticCurveTo(k*0.045,0.115,k*0.062,0.176);c.lineTo(k*0.098,0.156);c.quadraticCurveTo(k*0.09,0.08,k*0.026,0.05);c.lineTo(0,0.092);pcPone(g,new THREE.ExtrudeGeometry(c,{depth:0.003,bevelEnabled:true,bevelSize:0.002,bevelThickness:0.002,bevelSegments:2}),b,0,0.0745,0,-Math.PI/2);
      const m=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.15,0.05],[0.138,0.0],[0.125,-0.03],[0.118,-0.1]].map(([x,y])=>new THREE.Vector3(k*x,0.0725,-y))),14,0.0028,6);pcPone(g,m,t,0,0,0);}
    for(let i=0;i<5;i++)pcTubo(g,0.0055,0.004,0,0.075,-0.03+i*0.032,b,0,0,0,14);pcCaja(g,0.246,0.006,0.02,0,0.0745,0.137,b);pcCaja(g,0.032,0.008,0.026,0.03,0.0765,0.137,pcMat(0xa98a4c,0.35,0.8));
    pcPlano(g,0.085,0.052,0.07,0.0765,0.05,pcCara(260,156,(c,w,h)=>{pcPapel(c,w,h,"#e4dcc4");pcLetra(c,"Sra. Olga",20,58,36);pcLetra(c,"SÁBADO · PAGADO",20,112,26,"#7a2c22",PC_IMP);}),-Math.PI/2,0,0.2);
  },
  foto(g){pcPlano(g,0.3,0.205,0,0.006,0,pcFoto(),-Math.PI/2,0,0.12);pcCaja(g,0.3,0.003,0.205,0,0.003,0,pcMat(0xd9d2bf,0.9),0,0.12,0);},
  carta(g){
    pcCaja(g,0.225,0.005,0.115,0,0.003,0,pcMat(0xcdbf9d,0.92));
    pcPlano(g,0.222,0.112,0,0.0062,0,pcCara(440,222,(c,w,h)=>{pcPapel(c,w,h,"#d8ccac");c.strokeStyle="rgba(80,60,30,.35)";c.beginPath();c.moveTo(0,0);c.lineTo(w/2,96);c.lineTo(w,0);c.stroke();pcLetra(c,"Pensión, al sur oriente",44,136,27);pcLetra(c,"(sin número)",44,170,22);c.strokeStyle="#7a2c22";c.lineWidth=3;c.strokeRect(w-96,16,74,84);c.fillStyle="#58708a";c.fillRect(w-88,24,58,68);pcLetra(c,"I I I · volver mañana",190,206,20,"#7a2c22");c.lineWidth=2.5;c.beginPath();c.arc(w-110,72,34,0,6.3);c.stroke();}));
  },
  caja(g){ // caja de ventas de fierro, abierta y casi vacía: cantos gastados, chapa con su llave y la cuenta del último día pegada en la tapa
    const v=pcMat(0x5c2a23,0.5,0.35),neg=pcMat(0x1c1f1e,0.7),a=pcMat(0x9a9c98,0.35,0.85),W=0.32,D=0.23,H=0.095;
    pcCaja(g,W,0.012,D,0,0.006,0,v);for(const s of [-1,1]){pcCaja(g,0.01,H,D,s*(W/2-0.005),H/2,0,v);pcCaja(g,W,H,0.01,0,H/2,s*(D/2-0.005),v);
      pcTubo(g,0.0045,D,s*(W/2-0.004),H,0,a,Math.PI/2,0,0,8);pcTubo(g,0.0045,W,0,H,s*(D/2-0.004),a,0,0,Math.PI/2,8);for(const q of [-1,1]){pcCaja(g,0.02,0.022,0.02,s*(W/2-0.008),0.012,q*(D/2-0.008),a);pcPone(g,new THREE.SphereGeometry(0.0055,8,6),a,s*(W/2-0.004),H,q*(D/2-0.004));}}
    pcCaja(g,0.05,0.042,0.005,0,0.058,D/2+0.001,a);pcTubo(g,0.0085,0.007,0,0.06,D/2+0.004,pcMat(0xa98a4c,0.35,0.85),Math.PI/2);pcCaja(g,0.0025,0.005,0.026,0,0.06,D/2+0.018,a);pcPone(g,new THREE.TorusGeometry(0.0085,0.002,6,16),a,0,0.06,D/2+0.037,0,Math.PI/2,0);
    for(const x of [-0.075,0,0.075])pcCaja(g,0.004,0.05,0.12,x,0.04,-0.045,neg);pcCaja(g,0.298,0.05,0.004,0,0.04,0.018,neg);pcCaja(g,0.298,0.003,0.205,0,0.0135,0,neg);
    // la tapa, abierta hacia atrás
    const T=new THREE.Group();T.position.set(0,H,-D/2);T.rotation.x=1.25;g.add(T);pcCaja(T,W,0.008,D,0,0.004,-D/2,v);for(const s of [-1,1]){pcCaja(T,0.008,0.024,D,s*(W/2-0.004),0.016,-D/2,v);pcTubo(T,0.004,D,s*(W/2-0.004),0.028,-D/2,a,Math.PI/2,0,0,8);pcTubo(g,0.0075,0.05,s*0.1,H,-D/2-0.003,a,0,0,Math.PI/2,12);}pcCaja(T,W,0.024,0.008,0,0.016,-D+0.004,v);pcTubo(T,0.004,W,0,0.028,-D+0.004,a,0,0,Math.PI/2,8);
    pcPlano(T,0.15,0.11,-0.045,0.0092,-0.115,pcCara(300,220,(c,w,h)=>{pcPapel(c,w,h,"#ddd3b8");["lunes  38.500","martes  21.000","miérc.  9.900","jueves  0"].forEach((s,i)=>pcLetra(c,s,24,52+i*46,29,i>2?"#7a2c22":"#2a241c"));}),-Math.PI/2,0,0.05).castShadow=false;
    for(let i=0;i<9;i++)pcTubo(g,0.011,0.0025,-0.11+(i%4)*0.071,0.0165+(i>>2)*0.003,-0.05+(i%3)*0.02,pcMat(i%2?0xb0a46c:0x9b9d98,0.35,0.8),0.1*(i%3),0,0,16);
    const f=new THREE.Group();pcFajo(f);f.position.set(-0.07,0.05,0.063);f.rotation.y=0.1;f.scale.setScalar(0.85);g.add(f);g.scale.setScalar(1.15);},
  barrotes(g){ // nueve, torneados, atados con pita
    const m=pcMat(0xb98f5c,0.6),p=pcMat(0x8d7a58,0.95);for(let i=0;i<9;i++){const o=pcPone(g,pcTorneado(),m,(i%3-1)*0.036+(i>5?0.014:0),0.018+(i/3|0)*0.032,(i%2)*0.012,Math.PI/2,(i%3-1)*0.02,0);o.scale.y=0.46;}
    for(const z of [-0.13,-0.122,0.14,0.148]){const o=pcPone(g,new THREE.TorusGeometry(0.058,0.0028,6,26),p,0.003,0.05,z,0,0,0);o.scale.y=0.88;}},
  grabadora(g){
    pcCaja(g,0.17,0.05,0.27,0,0.025,0,pcMat(0x2a2c2e,0.55,0.15));pcCaja(g,0.125,0.006,0.085,0,0.0515,-0.03,pcMat(0x101213,0.2,0.3));
    pcPlano(g,0.11,0.068,0,0.0552,-0.03,pcCara(330,204,(c,w,h)=>{c.fillStyle="#1a1c1d";c.fillRect(0,0,w,h);c.fillStyle="#cfc3a6";c.fillRect(24,16,w-48,104);pcLetra(c,"último capítulo",42,66,34);for(const x of [104,226]){c.fillStyle="#e6e0d0";c.beginPath();c.arc(x,140,25,0,6.3);c.fill();c.fillStyle="#1a1c1d";for(let i=0;i<6;i++){c.save();c.translate(x,140);c.rotate(i*1.047);c.fillRect(-3,8,6,13);c.restore();}}},{roughness:0.4}));
    for(let i=0;i<5;i++)pcCaja(g,0.026,0.014,0.03,-0.058+i*0.029,0.052,0.112,pcMat(i===2?0x8a2f26:0xaeb0aa,0.45,0.4));
    pcPlano(g,0.13,0.06,0,0.0506,0.055,pcCara(260,120,(c,w,h)=>{c.fillStyle="#2d2f31";c.fillRect(0,0,w,h);c.fillStyle="#0c0d0e";for(let x=10;x<w;x+=11)for(let y=9;y<h;y+=11){c.beginPath();c.arc(x,y,3.2,0,6.3);c.fill();}}));
    pcTubo(g,0.0055,0.17,0,0.045,-0.155,pcMat(0xa9aba6,0.3,0.85),0,0,Math.PI/2,10);for(const s of [-1,1])pcCaja(g,0.009,0.012,0.04,s*0.083,0.042,-0.145,pcMat(0xa9aba6,0.3,0.85));
  },
  desfibrilador(g){
    const am=pcMat(0xb88a2c,0.6),n=pcMat(0x1e2122,0.6);pcCaja(g,0.27,0.085,0.24,0,0.0425,0,am);pcCaja(g,0.276,0.022,0.246,0,0.03,0,n);
    pcPlano(g,0.25,0.22,0,0.0857,0,pcCara(400,352,(c,w,h)=>{c.fillStyle="#b88a2c";c.fillRect(0,0,w,h);c.fillStyle="#1e2122";c.fillRect(24,24,150,100);c.fillStyle="#7fae86";c.fillRect(34,34,130,80);c.strokeStyle="#12331a";c.lineWidth=4;c.beginPath();c.moveTo(36,80);for(const [x,y] of [[70,80],[80,58],[92,104],[104,70],[112,80],[162,80]])c.lineTo(x,y);c.stroke();
      c.fillStyle="#2f6b48";c.beginPath();c.moveTo(290,150);c.bezierCurveTo(200,90,250,20,290,62);c.bezierCurveTo(330,20,380,90,290,150);c.fill();c.fillStyle="#f0e6c8";c.beginPath();for(const [i,[x,y]] of [[298,52],[272,98],[290,98],[280,134],[310,86],[292,86]].entries())i?c.lineTo(x,y):c.moveTo(x,y);c.fill();pcLetra(c,"DESFIBRILADOR",30,212,46,"#1e2122",PC_IMP);pcLetra(c,"CARGADO · 100 %",30,260,32,"#1e2122",PC_IMP);for(const [x,q] of [[60,"#2f6b48"],[150,"#9c5a24"]]){c.fillStyle=q;c.beginPath();c.arc(x,308,24,0,6.3);c.fill();}}));
    pcTubo(g,0.012,0.15,0,0.11,-0.112,n,0,0,Math.PI/2,12);for(const s of [-1,1])pcCaja(g,0.02,0.045,0.02,s*0.075,0.095,-0.112,n);
  }
};
// once personas en el escenario, y una movida porque se reía
let _pcFoto=null;
const pcFoto=()=>_pcFoto||(_pcFoto=pcCara(720,492,(c,w,h)=>{
  c.fillStyle="#e3dcc8";c.fillRect(0,0,w,h);c.save();c.beginPath();c.rect(24,24,w-48,h-48);c.clip();const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,"#4a3a2c");q.addColorStop(0.6,"#8a7253");q.addColorStop(1,"#5e4b36");c.fillStyle=q;c.fillRect(0,0,w,h);
  for(let x=20;x<w;x+=34){c.fillStyle=x%68<34?"rgba(40,20,14,.42)":"rgba(120,80,54,.25)";c.fillRect(x,0,34,h*0.62);}
  const uno=(x,y,s,i,a=1)=>{c.globalAlpha=a;const ropa=["#2c2620","#6e5a41","#3b2f27","#8d7756","#4c3d2f"][i%5];c.fillStyle=ropa;c.beginPath();c.moveTo(x-31*s,y+190*s);c.quadraticCurveTo(x-37*s,y+48*s,x-14*s,y+37*s);c.lineTo(x+14*s,y+37*s);c.quadraticCurveTo(x+37*s,y+48*s,x+31*s,y+190*s);c.fill();c.fillStyle="#c9ab84";c.fillRect(x-7*s,y+20*s,14*s,22*s);c.beginPath();c.ellipse(x,y+4*s,17*s,22*s,0,0,6.3);c.fill();
    c.fillStyle=["#241a14","#3a2a1e","#1c1511"][i%3];c.beginPath();c.ellipse(x,y-9*s,19*s,15*s,0,Math.PI,6.3);c.fill();if(i%3===0){c.fillRect(x-19*s,y-10*s,6*s,36*s);c.fillRect(x+13*s,y-10*s,6*s,36*s);}c.fillStyle="#3d2a1e";for(const k of [-6,6]){c.beginPath();c.arc(x+k*s,y+2*s,1.9*s,0,6.3);c.fill();}c.strokeStyle="#5e3426";c.lineWidth=1.8*s;c.beginPath();c.arc(x,y+9*s,6*s,0.3,2.84);c.stroke();c.globalAlpha=1;};
  for(let i=0;i<6;i++)uno(84+i*110,150+(i%2)*9,1,i);for(let i=0;i<5;i++)if(i!==3)uno(140+i*110,232+(i%2)*8,1.14,i+2);for(const d of [-13,-5,4,12])uno(140+3*110+d,232-Math.abs(d)*0.3,1.14,6,0.42);
  c.restore();const v=c.createRadialGradient(w/2,h/2,h*0.35,w/2,h/2,w*0.62);v.addColorStop(0,"rgba(30,18,8,0)");v.addColorStop(1,"rgba(30,18,8,.4)");c.fillStyle=v;c.fillRect(0,0,w,h);},{roughness:0.55}));
// billetes con un elástico; sin número ni cara de ninguna parte
function pcFajo(g){
  const lado=pcMat(0xb9b89a,0.95),m=_pcMats.fajo||(_pcMats.fajo=pcCara(320,150,(c,w,h)=>{c.fillStyle="#8f9c7c";c.fillRect(0,0,w,h);c.strokeStyle="#4e5b43";c.lineWidth=3;c.strokeRect(10,10,w-20,h-20);for(let i=0;i<16;i++){c.strokeStyle="rgba(60,76,54,.35)";c.lineWidth=1.4;c.beginPath();c.ellipse(w/2,h/2,18+i*8,8+i*4,0,0,6.3);c.stroke();}c.fillStyle="rgba(80,60,30,.18)";c.fillRect(40,0,34,h);}));
  pcCaja(g,0.155,0.022,0.072,0,0.011,0,lado);pcPlano(g,0.153,0.07,0,0.0226,0,m);pcCaja(g,0.012,0.0245,0.0745,0.02,0.0115,0,pcMat(0x9a4a34,0.7));
}
// mesita de madera, para dejar algo encima
function pcMesita(g){const m=pcMat(0x73543a,0.82),o=pcMat(0x5a402b,0.86);pcCaja(g,0.74,0.032,0.46,0,0.724,0,m);pcCaja(g,0.66,0.085,0.38,0,0.666,0,o);for(const x of [-0.32,0.32])for(const z of [-0.18,0.18])pcCaja(g,0.045,0.71,0.045,x,0.355,z,o);pcTubo(g,0.013,0.03,0,0.666,0.2,pcMat(0xa98a4c,0.4,0.8),Math.PI/2);}
// punto de ronda: la caja de fierro donde el guardia marca, con su número. La luz se prende al marcarlo
function pcRonda(g,n){
  const f=pcMat(0x5b6468,0.55,0.55);pcCaja(g,0.24,0.32,0.09,0,1.35,0.045,f);pcCaja(g,0.2,0.28,0.012,0,1.35,0.095,pcMat(0x6f797c,0.5,0.55));
  pcPlano(g,0.17,0.13,0,1.4,0.1025,pcCara(340,260,(c,w,h)=>{c.fillStyle="#d8cfae";c.fillRect(0,0,w,h);c.textAlign="center";pcLetra(c,"RONDA",w/2,66,54,"#3a3228",PC_IMP);pcLetra(c,String(n),w/2,226,170,"#7a2c22",PC_IMP);c.fillStyle="rgba(100,60,25,.25)";for(let i=0;i<16;i++)c.fillRect((i*61)%w,(i*i*13)%h,16,4);}),0);
  pcTubo(g,0.018,0.012,0,1.285,0.103,pcMat(0x15181a,0.5),Math.PI/2);for(let i=0;i<6;i++)pcTubo(g,0.004,0.028,0.07,1.33-i*0.025,0.105,pcMat(0x9a9c98,0.35,0.8),0,0,i%2?0.6:-0.6,6);
  const luz=pcTubo(g,0.011,0.012,-0.065,1.285,0.104,new THREE.MeshStandardMaterial({color:0x30351f,emissive:0x7fae4e,emissiveIntensity:0}),Math.PI/2);return luz;
}
// espejo de camarín, con sus ampolletas. suyo: el que tiene la marca de la foto
function pcEspejo(g,suyo,i){
  const mar=pcMat(0x3b2d22,0.75);pcCaja(g,1.02,1.18,0.05,0,1.52,0.025,mar);
  const vid=pcPlano(g,0.78,0.94,0,1.52,0.052,pcCara(390,470,(c,w,h)=>{const q=c.createLinearGradient(0,0,w,h);q.addColorStop(0,"#7f8c8d");q.addColorStop(0.45,"#4b5658");q.addColorStop(0.55,"#667375");q.addColorStop(1,"#333c3e");c.fillStyle=q;c.fillRect(0,0,w,h);
    for(let k=0;k<70;k++){c.fillStyle=`rgba(24,22,18,${0.05+k%4*0.03})`;c.beginPath();c.arc(k%2?(k*53)%w:(k%4?4:w-4),(k*97)%h,3+(k*7)%16,0,6.3);c.fill();}
    if(suyo){const x=112,y=136,W=168,H=116;c.fillStyle="rgba(196,206,204,.62)";c.fillRect(x,y,W,H);for(const [a,b,r] of [[x,y,-0.7],[x+W,y,0.7],[x,y+H,0.7],[x+W,y+H,-0.7]]){c.save();c.translate(a,b);c.rotate(r);c.fillStyle="#d8c793";c.fillRect(-25,-8,50,16);c.fillStyle="rgba(120,90,40,.3)";c.fillRect(-25,-8,8,16);c.restore();}}
    else if(i%2){c.strokeStyle="rgba(220,228,228,.75)";c.lineWidth=1.6;for(let k=0;k<11;k++){c.beginPath();c.moveTo(250,300);c.lineTo(250+Math.cos(k*0.57)*(90+k*30),300+Math.sin(k*0.57)*(90+k*30));c.stroke();}}
    else{c.fillStyle="rgba(122,44,50,.8)";c.font="54px 'Segoe Print','Bradley Hand',cursive";c.fillText("¡suerte!",92,400);}},{roughness:0.18,metalness:0.55}),0);
  for(let k=0;k<5;k++)for(const s of [-1,1]){const x=s*0.45,y=1.12+k*0.2,ok=(k*3+i+(s>0))%4!==0;pcTubo(g,0.017,0.02,x,y,0.058,pcMat(0x9a7c45,0.4,0.8),Math.PI/2);pcPone(g,new THREE.SphereGeometry(0.03,14,10),ok?pcMat(0xd8d2c0,0.25):pcMat(0x4a463e,0.3),x,y,0.088);}
  pcCaja(g,1.02,0.03,0.24,0,0.9,0.12,mar);const c=["#8a5a5a","#5f7a78","#8a7a4a"];for(let k=0;k<3;k++)pcTubo(g,0.018+k*0.004,0.07+k*0.015,-0.36+k*0.06+(i%2)*0.55,0.95,0.1+k%2*0.05,pcMat(new THREE.Color(c[(k+i)%3]).getHex(),0.4),0,0,0,14);
  return vid;
}
// la foto ya puesta en su espejo, sobre la marca
function pcFotoEspejo(g){pcPlano(g,0.336,0.232,0.002,1.602,0.0555,pcFoto(),0);for(const [x,y,r] of [[-0.166,1.716,-0.7],[0.17,1.716,0.7],[-0.166,1.488,0.7],[0.17,1.488,-0.7]])pcPlano(g,0.1,0.032,x,y,0.058,pcMat(0xd8c793,0.9),0,0,-r);}
// la cuna: el armazón está; los barrotes aparecen a medida que se arma. Devuelve la lista, en orden
function pcCuna(g){
  const m=pcMat(0xb08a58,0.72),o=pcMat(0x9a764a,0.75),L=[],W=1.06,D=0.56;
  for(const x of [-W/2,W/2]){for(const z of [-D/2,D/2])pcCaja(g,0.045,x<0?0.98:0.86,0.045,x,x<0?0.49:0.43,z,o);pcCaja(g,0.03,0.07,D-0.04,x,0.36,0,m);pcCaja(g,0.03,0.07,D-0.04,x,x<0?0.93:0.81,0,m);for(let i=0;i<4;i++)pcTubo(g,0.011,0.5,x,x<0?0.64:0.59,-0.17+i*0.113,m,0,0,0,10);}
  for(const z of [-D/2,D/2]){pcCaja(g,W-0.04,0.05,0.03,0,0.36,z,m);pcCaja(g,W-0.04,0.05,0.03,0,0.8,z,m);}
  pcCaja(g,W-0.04,0.02,D-0.04,0,0.375,0,o);pcCaja(g,W-0.1,0.07,D-0.08,0,0.42,0,pcMat(0xc4bda8,0.97));
  for(const z of [-D/2,D/2])for(let i=0;i<9;i++){const o=pcPone(g,pcTorneado(),pcMat(0xb98f5c,0.6),-0.43+i*0.1075,0.58,z);o.scale.y=0.42;L.push(o);}
  return L;
}
