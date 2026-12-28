/* Metrorunners · js/juego/encargos-lugares.js — lo que hay alrededor de dos encargos y cuenta de quién era: el rincón donde un papá cuidó a su guagua enferma (los antibióticos)
   y el muro del tío de Nacho, que manejaba una micro (el bidón). Usa las piezas de pendientes-cosas.js, pendientes-lugares.js y pendientes-oficios.js.
   Medidas en metros, con la base en y=0 y el frente hacia +z. Solo dibujo. Script clásico: va después de encargos-cosas.js. */
"use strict";
const euLana=(k,b,r,s)=>plMat("lana"+k,()=>pcCara(512,512,(c,w,h)=>{
  c.fillStyle=b;c.fillRect(0,0,w,h);for(const [a,n,q] of r){c.fillStyle=q;c.fillRect(a*w,0,n*w,h);if(s)c.fillRect(0,a*h,w,n*h);}
  for(let i=0;i<15000;i++){c.fillStyle=i%2?"rgba(18,14,10,.11)":"rgba(240,230,210,.07)";c.fillRect((i*97.3)%w,(i*61.7)%h,i%4<2?5:2,i%4<2?1.5:4);} // la trama
  for(const [x,y,R,a] of [[120,150,120,.2],[390,330,150,.16],[260,470,90,.22]]){const q=c.createRadialGradient(x,y,4,x,y,R);q.addColorStop(0,`rgba(44,32,20,${a})`);q.addColorStop(1,"rgba(44,32,20,0)");c.fillStyle=q;c.fillRect(0,0,w,h);}
},{roughness:1,side:THREE.DoubleSide}));
// frazada tirada: w por l, con pliegues que corren hacia un lado y orillas que no son rectas. alto(u, v): cuánto la levanta lo que tiene debajo, con u y v de -1 a 1
// pl: qué tan arrugada
function euFrazada(g,x,y,z,w,l,mat,s,alto,ry=0,pl=1){
  const G=new THREE.PlaneGeometry(1,1,70,70),V=G.attributes.position;
  for(let i=0;i<V.count;i++){
    const u=V.getX(i)*2,v=-V.getY(i)*2,o=Math.max(Math.abs(u),Math.abs(v)),b=1-Math.max(0,(o-0.86)/0.14);
    const p=Math.pow(Math.abs(Math.sin(u*3.1+Math.sin(v*2.3+s)*1.3+s)),3)*0.03+Math.pow(Math.abs(Math.sin(v*4.3+u*2.2+s*2)),4)*0.018+Math.sin(u*11+v*7+s)*0.0025;
    V.setXYZ(i,u*w/2*(1+0.05*Math.sin(v*4+s)),0.006+p*pl*(0.35+0.65*b)+(alto?alto(u,v):0),v*l/2*(1+0.06*Math.sin(u*3.4+s*1.7)));
  }
  G.computeVertexNormals();return pcPone(g,G,mat,x,y,z,0,ry);
}
// mamadera a medio tomar, con su tapa puesta al lado
function euMamadera(g,x,y,z){
  const le=pcMat(0xcfc8b4,0.5),go=pcMat(0xa9703c,0.55);
  plTorno(g,[[0,0.003],[0.024,0.003],[0.025,0.05],[0.022,0.052],[0,0.052]],le,x,y,z,18);
  const v=plTorno(g,[[0.026,0],[0.028,0.006],[0.028,0.055],[0.025,0.068],[0.028,0.082],[0.028,0.118],[0.022,0.13]],poVidrio(),x,y,z,20);v.castShadow=false;
  plTorno(g,[[0.026,0.126],[0.027,0.146],[0.014,0.15],[0.012,0.158],[0.0065,0.166],[0.006,0.182],[0,0.186]],go,x,y,z,18);
  pcTubo(g,0.0262,0.018,x,y+0.136,z,pcMat(0x5f7f86,0.6),0,0,0,20);
  plTorno(g,[[0.024,0],[0.024,0.045],[0.02,0.052],[0,0.054]],pcMat(0x5f7f86,0.6),x+0.068,y,z+0.022,18);
}
// lavatorio de fierro enlozado con agua y el paño para bajar la fiebre
function euLavatorio(g,x,y,z){
  plTorno(g,[[0,0.004],[0.1,0.004],[0.115,0.012],[0.155,0.085],[0.172,0.09],[0.172,0.094],[0.152,0.092],[0.11,0.018],[0,0.01]],plLoza(),x,y,z,34);
  pcPone(g,new THREE.TorusGeometry(0.171,0.004,8,34),pcMat(0x24405e,0.5),x,y+0.092,z,Math.PI/2);
  pcPone(g,new THREE.CircleGeometry(0.139,30),plMat("agua",()=>new THREE.MeshStandardMaterial({color:0x59655f,roughness:0.08,transparent:true,opacity:0.72})),x,y+0.062,z,-Math.PI/2).castShadow=false;
  euFrazada(g,x+0.125,y+0.07,z+0.03,0.17,0.13,euLana("pano","#a9a392",[[0.08,0.05,"#7c8f96"],[0.18,0.02,"#7c8f96"]]),2.1,(u,v)=>0.026-0.085*Math.max(0,u*0.9)**2-0.03*Math.max(0,-u)**2,0.3);
}
/* ---- la cuna: alguien durmió en el suelo, al lado, tres noches ---- */
function euCuna(g){
  // el colchoncito y la frazada corrida: ahí no quedó nadie
  pcCaja(g,0.98,0.075,0.47,0,0.417,0,pcMat(0xd2c9b2,0.97));
  plAlmohada(g,-0.36,0.455,0,0.2,0.36,0.05);
  euFrazada(g,0.17,0.462,0.01,0.62,0.43,euLana("guagua","#c9b178",[[0.1,0.05,"#d0c7ae"],[0.32,0.05,"#6c7f7c"],[0.54,0.05,"#d0c7ae"],[0.76,0.05,"#6c7f7c"]],true),0.7,(u,v)=>0.05*Math.exp(-((u+0.75)**2/0.05)-v*v*0.6));
  // la hoja de la fiebre, amarrada a la baranda: baja, y la última hora quedó en blanco
  const h=poGrupo(g,0.25,0.665,0.302,0);pcPlano(h,0.27,0.2,0,0,0.006,pcCara(540,400,(c,w,H)=>{
    pcPapel(c,w,H,"#d8cfb6");c.strokeStyle="rgba(60,90,120,.3)";c.lineWidth=2;for(let y=78;y<H;y+=62){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
    pcLetra(c,"fiebre",26,62,50,"#2a241c");for(const [i,[a,b,o]] of [["3:00","39,6","#7a2c22"],["11:00","39,1","#7a2c22"],["19:00","38,2","#22305a"],["3:00","","#22305a"]].entries()){pcLetra(c,a,36,128+i*62,44,"#22305a");pcLetra(c,b,220,128+i*62,48,o);if(i<3)pcLetra(c,"remedio ok",356,126+i*62,30,"#46545a");}
  },{side:THREE.DoubleSide}),-0.05,0,0.03).castShadow=false;
  for(const s of [-1,1])poLinea(h,[[s*0.115,0.085,0.008],[s*0.118,0.118,0.012],[s*0.116,0.15,0.008],[s*0.112,0.135,-0.03]],0.0022,pcMat(0x7a2c22,0.9),14);
  // su cama: cartones, la frazada corrida y una almohada
  const c=poGrupo(g,0.12,0,0.84,0.05),k=pcMat(0x8a6b45,0.97);
  pcCaja(c,0.92,0.012,0.6,-0.4,0.008,0,k,0,0.02);pcCaja(c,0.9,0.012,0.58,0.42,0.018,0.02,k,0,-0.05);plSombra(c,1.7,0.62,0,0.001,0);
  euFrazada(c,0.24,0.026,0.02,1.2,0.66,euLana("grande","#7d6f62",[[0.04,0.09,"rgba(110,58,46,.75)"],[0.2,0.008,"rgba(190,172,138,.6)"],[0.29,0.09,"rgba(110,58,46,.75)"],[0.45,0.008,"rgba(190,172,138,.6)"],[0.54,0.09,"rgba(110,58,46,.75)"],[0.7,0.008,"rgba(190,172,138,.6)"],[0.79,0.09,"rgba(110,58,46,.75)"],[0.95,0.008,"rgba(190,172,138,.6)"]],true),3.3,(u,v)=>0.13*Math.exp(-((u+0.66+v*0.25)**2)/0.03)*(1-0.4*v*v)+0.05*Math.exp(-((u-0.3+v*0.5)**2)/0.02),0.07,2.6);
  plAlmohada(c,-0.6,0.03,-0.01,0.36,0.56,0.1);
  euLavatorio(g,-0.72,0,0.52);
}
/* ---- el muro del tío: el volante de su micro, el letrero del recorrido y el embudo ---- */
function euTaller(g){
  const Z=-1.5,ne=pcMat(0x25231f,0.6),fi=pcMat(0x7d7f79,0.55,0.25),ma=pcMat(0x6d5238,0.9);
  // el volante, grande y casi plano, colgado de dos clavos, con la huincla donde iban las manos
  const v=poGrupo(g,0.02,1.42,Z+0.055);v.rotation.z=0.22;
  pcPone(v,new THREE.TorusGeometry(0.235,0.0135,12,60),ne,0,0,0);for(const a of [0.5,2.64])pcPone(v,new THREE.TorusGeometry(0.235,0.0165,10,16,0.62),pcMat(0x6a5a3e,0.98),0,0,0,0,0,a-0.31);
  for(const a of [Math.PI/2+Math.PI,0.42,Math.PI-0.42])pcCaja(v,0.2,0.03,0.008,Math.cos(a)*0.128,Math.sin(a)*0.128,-0.012,fi,0,0,a);
  const cu=pcTubo(v,0.052,0.03,0,0,0,ne,Math.PI/2,0,0,26);cu.castShadow=true;pcTubo(v,0.03,0.034,0,0,0.002,pcMat(0x8a2f26,0.5),Math.PI/2,0,0,22);
  for(const s of [-1,1])pcTubo(g,0.004,0.07,0.02+s*0.07,1.655,Z+0.035,fi,Math.PI/2,0,0,8);
  // el letrero que iba en el parabrisas, apoyado en el muro
  const t=poGrupo(g,0.62,0,Z+0.17);t.rotation.x=-0.19;pcCaja(t,0.78,0.5,0.014,0,0.25,0,ma);
  pcPlano(t,0.76,0.48,0,0.25,0.0085,pcCara(1140,720,(c,w,h)=>{
    c.fillStyle="#a79d80";c.fillRect(0,0,w,h);c.fillStyle="#742a20";c.fillRect(0,0,w,176);c.fillRect(0,h-34,w,34);c.textAlign="center";
    pcLetra(c,"MAIPÚ",w/2,142,150,"#e6dcc0",PC_IMP);for(const [i,x] of ["PAJARITOS","ESTACIÓN CENTRAL","ALAMEDA"].entries())pcLetra(c,x,w/2,318+i*150,i===1?116:128,i===1?"#8a2a20":"#1f2430",PC_IMP,w-90);
    for(let i=0;i<150;i++){c.fillStyle=i%3?"rgba(70,52,34,.16)":"rgba(222,212,184,.5)";const x=(i*173.3)%w,y=(i*97.7)%h;c.beginPath();c.ellipse(x,y,3+(i*7)%22,1.5+(i*5)%5,i,0,6.3);c.fill();} // pintura saltada
    for(const [x,y,r] of [[90,680,240],[1060,700,200],[600,10,180]])pnMancha(c,x,y,r,"52,38,24",0.45);
  }),0);
  plSombra(g,0.78,0.2,0.62,0.002,Z+0.14);
  // embudo y manguera, con lo que se llenaba el bidón
  const e=poGrupo(g,-0.4,0.074,Z+0.3,0.5);e.rotation.z=1.18;plTorno(e,[[0.011,-0.13],[0.013,-0.03],[0.09,0.055],[0.094,0.075],[0.09,0.075],[0.011,-0.028]],plMat("embudo",()=>new THREE.MeshStandardMaterial({color:0x7c8078,roughness:0.5,metalness:0.25,map:pcUso(),side:THREE.DoubleSide})),0,0,0,30);
  const P=[];for(let i=0;i<=46;i++){const a=i*0.42,r=0.17-i*0.0012+Math.sin(i*1.7)*0.006;P.push([-0.78+Math.cos(a)*r,0.013+Math.floor(i/15)*0.021+(i%15>12?0.007*(i%15-12):0),Z+0.32+Math.sin(a)*r*0.92]);}P.push([-0.56,0.02,Z+0.5],[-0.4,0.014,Z+0.56]);poLinea(g,P,0.0115,pcMat(0x2b2d2a,0.7),260);
  plSombra(g,0.4,0.36,-0.78,0.002,Z+0.32);
}
