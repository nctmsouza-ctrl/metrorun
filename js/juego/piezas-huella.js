/* Metrorunners · js/juego/piezas-huella.js — lo que queda donde la pieza ya no está: su huella limpia en el polvo, por dónde la arrastraron y, en una silla, un cartón escrito a mano que dice adónde la
   llevaron. Cada pieza está en uno de tres lugares, así que lo normal es llegar primero a uno de estos. Se arma la primera vez que toca verlo. Las frases, en CONFIG.piezas.nota.
   Medidas en metros, con la base en y=0 y el frente hacia +z. Solo dibujo. Script clásico: va después de piezas-alza.js y de pendientes-cosas.js. */
"use strict";
const _pzhPolvo={}; // una marca por pieza: es del porte de lo que había
// el polvo de años alrededor, el piso limpio donde estuvo y las dos rayas del arrastre
function pzhHuella(g,id){
  const G=hasModel("prop_"+PZA_.lista[id].prop)?muebleGLB("prop_"+PZA_.lista[id].prop)[0]:null;if(G&&!G.boundingBox)G.computeBoundingBox();
  const b=G?.boundingBox,w=b?b.max.x-b.min.x:0.6,d=b?b.max.z-b.min.z:0.4,W=2.4,D=3,m=_pzhPolvo[id]||(_pzhPolvo[id]=pcCara(720,900,(c,A,B)=>{
    const k=A/W,x=A/2,y=B*0.36,R=aRand(id.length*31+7),hoja=document.createElement("canvas");hoja.width=A;hoja.height=B;const q=hoja.getContext("2d");
    q.fillStyle="#ab9672";for(let i=0;i<2600;i++){const a=R()*6.283,r=Math.pow(R(),0.6)*A*0.47,s=10+R()*26;q.globalAlpha=0.07*(1-r/(A*0.5));q.beginPath();q.ellipse(x+Math.cos(a)*r,y+Math.sin(a)*r*0.95+A*0.04,s,s*0.7,a,0,6.3);q.fill();}
    q.globalAlpha=1;q.globalCompositeOperation="destination-out";q.filter="blur(3px)";q.fillRect(x-w*k/2,y-d*k/2,w*k,d*k); // donde estuvo no cayó polvo
    for(const s of [-1,1]){q.lineWidth=0.075*k;q.beginPath();q.moveTo(x+s*w*k*0.36,y+d*k/2-4);q.bezierCurveTo(x+s*w*k*0.36,y+d*k,x+s*w*k*0.4+20,y+d*k+90,x+s*w*k*0.42+60,B-40);q.stroke();}
    q.globalCompositeOperation="source-over";q.filter="none";q.strokeStyle="rgba(38,28,18,.55)";q.lineWidth=3;q.strokeRect(x-w*k/2,y-d*k/2,w*k,d*k); // la mugre que se juntó en el borde
    q.fillStyle="rgba(24,17,10,.42)";q.fillRect(x-w*k/2,y-d*k/2,w*k,d*k);
    q.strokeStyle="rgba(24,17,10,.62)";for(const s of [-1,1])for(let i=0;i<5;i++){const e=(i-2)*4+R()*3;q.lineWidth=0.8+R()*1.4;q.beginPath();q.moveTo(x+s*w*k*0.36+e,y+d*k/2);q.bezierCurveTo(x+s*w*k*0.36+e,y+d*k,x+s*w*k*0.4+20+e,y+d*k+90,x+s*w*k*0.42+60+e,B-60-R()*160);q.stroke();}
    // lo que soltó cada una: hollín la estufa, aceite lo del taller, óxido y agua lo demás
    const col=id==="estufa"?"18,16,15":/^(prensa|torno|cambio)$/.test(id)?"26,17,8":"92,58,30",n=id==="estufa"?70:26;
    for(let i=0;i<n;i++){const u=x+(R()-0.5)*w*k*1.25,v=y+(R()-0.3)*d*k*1.3,s=(id==="estufa"?6:9)+R()*(i<4?52:16),z=q.createRadialGradient(u,v,0,u,v,s);z.addColorStop(0,`rgba(${col},.55)`);z.addColorStop(0.7,`rgba(${col},.4)`);z.addColorStop(1,`rgba(${col},0)`);q.fillStyle=z;q.beginPath();q.ellipse(u,v,s,s*0.8,0,0,6.3);q.fill();}
    c.drawImage(hoja,0,0);
  },{roughness:1,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  const o=pcPlano(g,W,D,0,0.007,D*0.14,m);o.castShadow=false;return w;
}
// el cartón: un pedazo de caja, escrito con plumón
function pzhCarton(g,id,l){
  const D=PZA_.lista[id],a=("a "+pzCorto(D.lugares[l])).replace(/^a el /,"al "),o=/^el /.test(D.la)?"Lo":/^los /.test(D.la)?"Los":/^las /.test(D.la)?"Las":"La",m=pcCara(1024,768,(c,w,h)=>{
    c.fillStyle="#a98559";c.fillRect(0,0,w,h);for(let x=0;x<w;x+=11){c.fillStyle=x%22?"rgba(70,46,22,.07)":"rgba(255,226,176,.06)";c.fillRect(x,0,6,h);}
    for(let i=0;i<900;i++){c.fillStyle=i%2?"rgba(60,40,20,.08)":"rgba(240,212,164,.07)";c.fillRect((i*97.3)%w,(i*61.7)%h,18+i%30,1.5);}
    const q=c.createLinearGradient(0,h*0.72,0,h);q.addColorStop(0,"rgba(50,32,16,0)");q.addColorStop(1,"rgba(50,32,16,.4)");c.fillStyle=q;c.fillRect(0,0,w,h);
    c.fillStyle="rgba(60,40,22,.3)";c.fillRect(0,h*0.47,w,3); // el doblez de la caja
    c.textAlign="center";const T="#17130f",W=w-90;pcLetra(c,D.la[0].toUpperCase()+D.la.slice(1),w/2,128,112,T,undefined,W);pcLetra(c,o.toLowerCase()+" llevamos",w/2,222,74,T,undefined,W);
    const P=a.split(" "),L=[""];for(const p of P){if((L.at(-1)+p).length>17&&L.length<2)L.push("");L[L.length-1]+=(L.at(-1)?" ":"")+p;}
    L.forEach((t,i)=>pcLetra(c,t,w/2,(L.length>1?345:395)+i*118,122,"#7a1712",undefined,W));c.fillStyle="rgba(122,23,18,.8)";c.fillRect(w*0.2,L.length>1?488:420,w*0.6,6);
    pcLetra(c,PZA_.nota[id]||"",w/2,640,70,T,undefined,W);
  });
  pcCaja(g,0.52,0.39,0.007,0,0.195,-0.0045,pcMat(0x94714a,0.95));pcPlano(g,0.52,0.39,0,0.195,0.002,m,0);
}
const pzhNace=()=>({g:null,halo:null,l:-1});
// dónde cabe la silla: a un lado de la huella, o detrás; [x, z] en el marco del lugar
function pzhLado(q,w){
  const c=Math.cos(q.giro||0),s=Math.sin(q.giro||0),va=([x,z])=>{const X=q.x+x*c+z*s,Z=q.z-x*s+z*c;return ![0.3,0.6,0.95].some(h=>pointInBox(X,q.y+h,Z,0.26))&&qBoxes(X-0.05,X+0.05,Z-0.05,Z+0.05).some(b=>X>b.x0&&X<b.x1&&Z>b.z0&&Z<b.z1&&Math.abs(b.y1-q.y)<0.08);};
  const a=w/2+0.62;return [[a,-0.08],[-a,-0.08],[a,0.3],[-a,0.3],[a+0.3,0],[-a-0.3,0],[a-0.2,0.1],[0.2-a,0.1],[a,0.7],[-a,0.7]].find(va)||[0,-0.1];
}
function pzhArma(N,id,i,l){
  const D=PZA_.lista[id],q=D.lugares[i],g=new THREE.Group(),w=pzhHuella(g,id),[x,z]=pzhLado(q,w),s=new THREE.Group();
  if(N.g)scene.remove(N.g);
  if(hasModel("prop_silla")){const o=new THREE.Mesh(...muebleGLB("prop_silla"));o.castShadow=o.receiveShadow=true;s.add(o);}
  const k=new THREE.Group();k.position.set(0,0.47,-0.09);k.rotation.x=-0.2;pzhCarton(k,id,l);s.add(k);
  s.position.set(x,0,z);s.rotation.y=(x?-Math.sign(x)*0.25:0)+[0.12,-0.2,0.3][i%3];g.add(s);juntarGrupo(g,[],true);
  const h=new THREE.Sprite(ZONV.halo);h.scale.setScalar(0.9);h.position.set(x,0.95,z);g.add(h);
  g.position.set(q.x,q.y,q.z);g.rotation.y=q.giro||0;scene.add(g);Object.assign(N,{g,halo:h,l});
}
// un cuadro (la llama updTraidas): z, lo que se está buscando. Se queda ahí después de leerlo; el resplandor, no
function pzhVe(N,id,i,z){
  const q=PZA_.lista[id].lugares[i],va=!!z&&z.id===id&&z.l!==i;
  if(va&&N.l!==z.l&&Math.hypot(st.x-q.x,st.z-q.z)<60&&!pointInBox(q.x,q.y+0.6,q.z,0.1))pzhArma(N,id,i,z.l); // de lejos el edificio es un bloque macizo: sin el cuarto hecho no se sabe dónde cabe la silla
  if(N.g){N.g.visible=va&&N.l===z.l;N.halo.visible=z?.e===0&&!z.v&&!z.no.includes(i);}
}
