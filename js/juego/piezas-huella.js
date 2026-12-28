/* Metrorunners · js/juego/piezas-huella.js — lo que queda donde la pieza ya no está: su huella limpia en el polvo, por dónde la arrastraron y un aviso escrito a mano que dice adónde la
   llevaron: en una silla, pegado al muro o apoyado en lo que había ahí. Cada pieza está en uno de tres lugares, así que lo normal es llegar primero a uno de estos. Se arma la primera vez que toca verlo. Las frases, en CONFIG.piezas.nota.
   Medidas en metros, con la base en y=0 y el frente hacia +z. Solo dibujo. Script clásico: va después de piezas-alza.js y de pendientes-cosas.js. */
"use strict";
const _pzhPolvo={}; // una marca por pieza: es del porte de lo que había
// el polvo de años alrededor y el piso limpio donde estuvo, con la forma de cada cosa: patas, ruedas o tizne. Lo que pesa dejó dos rayas al arrastrarlo; lo demás salió en brazos
function pzhHuella(g,id){
  const G=hasModel("prop_"+PZA_.lista[id].prop)?muebleGLB("prop_"+PZA_.lista[id].prop)[0]:null;if(G&&!G.boundingBox)G.computeBoundingBox();
  const b=G?.boundingBox,w=b?b.max.x-b.min.x:0.6,d=b?b.max.z-b.min.z:0.4,W=2.4,D=3,m=_pzhPolvo[id]||(_pzhPolvo[id]=pcCara(720,900,(c,A,B)=>{
    const k=A/W,x=A/2,y=B*0.36,R=aRand(id.length*31+7),pesa=PZA_.lista[id].kg>=26,redonda=id==="lampara",hoja=document.createElement("canvas");hoja.width=A;hoja.height=B;const q=hoja.getContext("2d");
    // más polvo junto a lo que había: ahí nadie barría
    q.fillStyle="#b3a180";for(let i=0;i<5200;i++){const a=R()*6.283,u=Math.pow(R(),0.75),r=u*A*0.46,s=5+R()*20;q.globalAlpha=0.1*(1-u);q.beginPath();q.ellipse(x+Math.cos(a)*r,y+Math.sin(a)*r*0.9+A*0.02,s,s*(0.45+R()*0.4),a*3,0,6.3);q.fill();}
    q.globalAlpha=1;q.globalCompositeOperation="destination-out";q.filter="blur(2.5px)"; // donde estuvo no cayó polvo: el borde es el del polvo, algo mordido, y no una raya
    q.beginPath();const P=[[-1,-1],[1,-1],[1,1],[-1,1]];P.forEach(([u,v],n)=>{const [e,f]=P[(n+1)%4];if(!redonda)for(let t=0;t<1;t+=0.08)q.lineTo(x+(u+(e-u)*t)*w*k/2+(R()-0.5)*7,y+(v+(f-v)*t)*d*k/2+(R()-0.5)*7);});if(redonda)q.arc(x,y,w*k*0.4,0,6.3);q.closePath();q.fill();
    if(pesa)for(const s of [-1,1]){q.lineWidth=0.06*k;q.beginPath();q.moveTo(x+s*w*k*0.36,y+d*k/2-4);q.bezierCurveTo(x+s*w*k*0.36,y+d*k,x+s*w*k*0.4+20,y+d*k+90,x+s*w*k*0.42+60,B-40);q.stroke();}
    q.globalCompositeOperation="source-over";q.filter="none";
    q.strokeStyle="rgba(24,17,10,.5)";if(pesa)for(const s of [-1,1])for(let i=0;i<5;i++){const e=(i-2)*4+R()*3;q.lineWidth=0.8+R()*1.4;q.setLineDash([60+R()*160,4+R()*26,20+R()*90,3+R()*14]);q.beginPath();q.moveTo(x+s*w*k*0.36+e,y+d*k/2);q.bezierCurveTo(x+s*w*k*0.36+e,y+d*k,x+s*w*k*0.4+20+e,y+d*k+90,x+s*w*k*0.42+60+e,B-60-R()*90);q.stroke();}q.setLineDash([]);
    // las cuatro patas, y lo que soltó cada una debajo: hollín la estufa, aceite lo del taller, óxido y agua lo demás. Una sola mancha de borde irregular, con salpicaduras
    q.fillStyle="rgba(22,15,9,.55)";if(id!=="sueros"&&!redonda)for(const [u,v] of P){q.beginPath();q.ellipse(x+u*w*k*0.4,y+v*d*k*0.38,0.022*k,0.018*k,0,0,6.3);q.fill();}
    if(redonda)for(let a=0;a<5;a++){q.beginPath();q.ellipse(x+Math.cos(a*1.257)*w*k*0.36,y+Math.sin(a*1.257)*w*k*0.36,0.03*k,0.011*k,a*1.257+1.2,0,6.3);q.fill();} // las cinco ruedas
    if(id==="estufa"){const z=q.createRadialGradient(x,y,w*k*0.15,x,y,w*k*0.95);z.addColorStop(0,"rgba(16,14,13,.6)");z.addColorStop(0.55,"rgba(16,14,13,.28)");z.addColorStop(1,"rgba(16,14,13,0)");q.fillStyle=z;q.fillRect(x-w*k,y-w*k,w*k*2,w*k*2);} // el tizne
    const col=id==="estufa"?"18,16,15":/^(prensa|torno|cambio)$/.test(id)?"26,17,8":"92,58,30",mx=x+(R()-0.5)*w*k*0.4,my=y+(R()-0.3)*d*k*0.5,r0=Math.min(w,d)*k*0.3,f=[R()*6,R()*6,R()*6];
    q.filter="blur(2px)";for(const [e,al] of [[1,.3],[0.82,.3],[0.5,.25]]){q.fillStyle=`rgba(${col},${al})`;q.beginPath();for(let a=0;a<6.28;a+=0.12){const r=r0*e*(1+0.22*Math.sin(a*2+f[0])+0.13*Math.sin(a*5+f[1])+0.06*Math.sin(a*11+f[2]));q.lineTo(mx+Math.cos(a)*r*1.35,my+Math.sin(a)*r);}q.closePath();q.fill();}
    q.filter="none";for(let i=0;i<34;i++){const a=R()*6.283,r=r0*(1.1+R()*1.3),s=1+R()*R()*7;q.fillStyle=`rgba(${col},${0.25+R()*0.3})`;q.beginPath();q.ellipse(mx+Math.cos(a)*r*1.35,my+Math.sin(a)*r,s*(1+R()),s,a,0,6.3);q.fill();}
    c.drawImage(hoja,0,0);
  },{roughness:1,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  const o=pcPlano(g,W,D,0,0.007,D*0.14,m);o.castShadow=false;return w;
}
// el aviso, escrito con plumón en lo que había a mano: cartón de caja, una tapa blanca en la enfermería, o un papel si va en el muro
const PZH_LETRA="'Permanent Marker','Segoe Print','Bradley Hand',cursive";if(!SIN_DIBUJO)document.fonts?.load("60px 'Permanent Marker'").catch(()=>{}); // desde el principio: un lienzo no espera a la letra
const PZH_FONDO={carton:"#b8a88c",tapa:"#cfcabb",papel:"#d6ccb0"};
function pzhCarton(g,id,l,de="carton",mano=0){
  const D=PZA_.lista[id],a=("a "+pzCorto(D.lugares[l])).replace(/^a el /,"al "),o=/^el /.test(D.la)?"Lo":/^los /.test(D.la)?"Los":/^las /.test(D.la)?"Las":"La",m=pcCara(1024,768,(c,w,h)=>{
    const R=aRand(id.length*17+l*5+3);
    if(de==="carton"){c.fillStyle=PZH_FONDO.carton;c.fillRect(0,0,w,h);for(let x=0;x<w;x+=11){c.fillStyle=x%22?"rgba(70,46,22,.07)":"rgba(255,236,196,.06)";c.fillRect(x,0,6,h);}for(let i=0;i<900;i++){c.fillStyle=i%2?"rgba(60,40,20,.07)":"rgba(240,222,184,.07)";c.fillRect((i*97.3)%w,(i*61.7)%h,18+i%30,1.5);}c.fillStyle="rgba(60,40,22,.22)";c.fillRect(0,h*0.5,w,3);}
    else pcPapel(c,w,h,PZH_FONDO[de]);
    const q=c.createLinearGradient(0,h*0.78,0,h);q.addColorStop(0,"rgba(50,32,16,0)");q.addColorStop(1,"rgba(50,32,16,.3)");c.fillStyle=q;c.fillRect(0,0,w,h);
    // tres manos distintas: una escribe al centro y subraya; otra, pegada a la izquierda y cuesta arriba, en azul; otra se equivoca, tacha y encierra el lugar
    const T=["#15110d","#1c2747","#2a1512"][mano],W=w-110,izq=mano===1,sube=[0,-0.035,0.012][mano];
    const pone=(t,y,n)=>{c.save();c.translate(izq?58:w/2+(R()-0.5)*18,y+(izq?26:0));c.rotate(sube+(R()-0.5)*0.03);c.textAlign=izq?"left":"center";c.font=n+"px "+PZH_LETRA;const an=c.measureText(t).width;pcLetra(c,t,0,0,Math.floor(n*Math.min(1,W/an)),T,PZH_LETRA);c.restore();};
    const parte=(t,n)=>{const L=[""];for(const p of t.split(" ")){if((L.at(-1)+p).length>n&&L.length<2)L.push("");L[L.length-1]+=(L.at(-1)?" ":"")+p;}return L;},trazo=(col,n,f)=>{c.strokeStyle=col;c.lineWidth=n;c.lineCap="round";c.beginPath();f();c.stroke();};
    const La=D.la[0].toUpperCase()+D.la.slice(1),son=/^l[ao]s /.test(D.la)?"n":"",L=parte(izq?"en "+pzCorto(D.lugares[l]):a,15),dos=L.length>1,y=dos?492:424;
    pone(La,118,98);pone(izq?"ahora está"+son:o.toLowerCase()+(mano===2?" llevaron":" llevamos"),212,86);L.forEach((t,i)=>pone(t,(dos?338:380)+i*126,130));
    if(mano===2){trazo(T,9,()=>{for(let i=0;i<9;i++)c.lineTo(w-190+i*17,i%2?176:214);});trazo("#8c1c14",9,()=>{for(let a=0.3;a<6.75;a+=0.1)c.lineTo(w/2+Math.cos(a)*w*0.455,(dos?356:336)+Math.sin(a+0.05)*(dos?142:92)+a*3);});}
    else trazo("#8c1c14",11,()=>{c.moveTo(izq?60:w*0.17,y+(izq?28:6));c.quadraticCurveTo(w*0.5,y-(izq?2:10),w*(izq?0.7:0.84),y+(izq?-4:4));});
    const N=parte(PZA_.nota[id]||"",22);N.forEach((t,i)=>pone(t,(N.length>1?606:640)+i*94,84));
  });
  if(de!=="papel")pcCaja(g,0.52,0.39,0.007,0,0.195,-0.0045,pcMat(de==="tapa"?0xb9b4a6:0x9c8a6e,0.95));pcPlano(g,0.52,0.39,0,0.195,0.002,m,0);
}
const pzhNace=()=>({g:null,halo:null,l:-1});
// dónde cabe lo que sostiene el aviso (r: su medio ancho): a un lado de la huella, o detrás; [x, z] en el marco del lugar. null: no cabe
function pzhLado(q,w,r=0.26){
  const c=Math.cos(q.giro||0),s=Math.sin(q.giro||0),va=([x,z])=>{const X=q.x+x*c+z*s,Z=q.z-x*s+z*c;return ![r+0.04,0.6,0.95].some(h=>pointInBox(X,q.y+h,Z,r))&&qBoxes(X-0.05,X+0.05,Z-0.05,Z+0.05).some(b=>X>b.x0&&X<b.x1&&Z>b.z0&&Z<b.z1&&Math.abs(b.y1-q.y)<0.08)&&pzhSeVe(q,x,z,0.6);};
  const a=w/2+0.36+r;return [[a,-0.08],[-a,-0.08],[a,0.3],[-a,0.3],[a+0.3,0],[-a-0.3,0],[a-0.2,0.1],[0.2-a,0.1],[a,0.7],[-a,0.7],[a+0.6,0.2],[-a-0.6,0.2],[a,1.1],[-a,1.1],[a+0.6,0.9],[-a-0.6,0.9]].find(va)||null;
}
// ¿se ve desde todos los sitios donde uno se para a mirar el lugar? (x, z, en su marco; h: a qué altura está el aviso · r: m que nada se le acerca al camino de la vista · lado: hasta cuánto se corre quien mira)
function pzhSeVe(q,x,z,h,r=0.02,lado=0.9){
  const c=Math.cos(q.giro||0),s=Math.sin(q.giro||0),da=(x,z,h,r)=>pointInBox(q.x+x*c+z*s,q.y+h,q.z-x*s+z*c,r);
  return [[0,2.1],[0,1.4],[lado,1.2],[-lado,1.2],[0,1]].filter(([u,v])=>!da(u,v,0.6,0.25)&&!da(u,v,1.2,0.25)).every(([u,v])=>{for(let t=0.05;t<0.93;t+=0.03)if(da(u+(x-u)*t,v+(z-v)*t,1.5+(h-1.5)*t,r))return false;return true;});
}
// un pedazo de muro parejo, a la vista y sin muebles delante, donde pegar el papel: [x, z, giro] en el marco del lugar. null: no hay. Entre los que sirven, el más holgado: con muro de sobra a los
// lados (un pilar o una puerta tapan más que su choque) y lejos de lo que se cruza al mirarlo
function pzhMuro(q){
  const c=Math.cos(q.giro||0),s=Math.sin(q.giro||0),da=(x,z,h,r=0.001)=>pointInBox(q.x+x*c+z*s,q.y+h,q.z-x*s+z*c,r);let va=null,mejor=0;
  for(const [u,v,E] of q.papel?[[0,-1,[-q.papel]]]:[[0,-1,[0,0.15,-0.15,0.3,-0.3,0.45,-0.45,0.6,-0.6,0.75,-0.75,0.9,-0.9]],[1,0,[-0.2,-0.35,-0.5]],[-1,0,[-0.2,-0.35,-0.5]]]){ // el muro de atrás, y los de los lados solo hacia el fondo, donde caen a la vista; e: corrido del centro · papel (config-piezas.js): cuánto a la derecha, donde un mueble sin choque obliga a elegirlo a mano
    const P=(t,l)=>[u*t+v*l,v*t+u*u*l],mide=(l,h,m=2.2)=>{for(let t=0.3;t<m;t+=0.05)if(da(...P(t,l),h)){while(t>0.3&&da(...P(t-0.01,l),h))t-=0.01;return t;}return 9;};
    for(const e of E){
      const t=mide(e,1.35);if(t>2||t<(u?1.4:0.45))continue; // de lado y muy cerca se vería de canto
      const liso=l=>[1.1,1.35,1.68,2.15].every(h=>Math.abs(mide(e+l,h,t+0.05)-t)<0.015); // hasta 2,15 m: un camarote o un estante no son muro
      if(![-0.2,0.2].every(liso)||![-0.3,0,0.3].every(l=>[0.2,0.5,0.8].every(f=>![0.35,0.8].some(h=>da(...P(t-f,e+l),h,0.02)))))continue;
      const libre=[0.32,0.4,0.5,0.6].filter((w,i,L)=>L.slice(0,i+1).every(w=>liso(w)&&liso(-w))).at(-1);if(!libre)continue;
      if(libre+0.36-Math.abs(e)*0.1-(u?0.2:0)<=mejor)continue; // ni con la mejor vista le gana
      const ve=q.papel?0.02:[0.02,0.1,0.18].filter(r=>pzhSeVe(q,...P(t-0.05,e),1.35)&&[-0.24,0.24].every(l=>pzhSeVe(q,...P(t-0.05-r,e+l),1.35,r,0.4))).at(-1);if(!ve)continue;
      const [X,Z]=P(t,e),k=libre+ve*2-Math.abs(e)*0.1-(u?0.2:0)-(USE.some(o=>Math.hypot(o.x-q.x-X*c-Z*s,o.z-q.z+X*s-Z*c)<0.8&&Math.abs(o.y-q.y)<1.5)?0.4:0);if(k>mejor){mejor=k;va=[...P(t,e),Math.atan2(-u,-v)];}
    }
  }
  return va;
}
/* qué lo sostiene. En cada búsqueda se ven a lo más dos de estos avisos.
   m: el mueble y su escala · r: medio ancho · en: dónde va el aviso [y, z, inclinación, escala] */
const PZH_EN={silla:{m:"prop_silla",k:1,r:0.26,en:[0.47,-0.09,-0.2,1]},pallets:{m:"prop_pallets",k:0.62,r:0.36,en:[0.01,0.4,-0.26,1.2]},carrete:{m:"prop_carrete",k:0.72,r:0.36,en:[0.01,0.52,-0.24,1.2]},maletas:{m:"prop_maletas",k:0.62,r:0.42,en:[0.01,0.5,-0.28,1.2]},suero:{m:"prop_suero",k:0.95,r:0.28,en:[1.08,0.05,0,0.9]}},
  PZH_USA={taller:["pallets","muro","carrete","silla"],enfermeria:["suero","muro","silla","pallets"],anden:["carrete","muro","pallets","silla"],habitaciones:["maletas","muro","silla","pallets"]};
// con qué se avisa en cada lugar de una pieza, y dónde: [cómo, x, z, giro]. Se reparte entre todos a la vez, para que en una búsqueda no se repita. Si hay buen muro, ahí: es donde mejor se lee
function pzhComo(id,w){
  const Q=PZA_.lista[id].lugares,z=PZ_ZONA[id],L=PZH_USA[z]||PZH_USA.taller,n=Object.keys(PZA_.lista).filter(k=>PZ_ZONA[k]===z).indexOf(id);
  const cabe=Q.map((q,i)=>{const C=[];L.forEach((_,j)=>{const t=L[(i+n+j)%L.length];if(t==="muro"){const M=pzhMuro(q);if(M)C.push(["muro",...M]);return;}
    const P=hasModel(PZH_EN[t].m)&&pzhLado(q,w,PZH_EN[t].r);if(P)C.push([t,...P,(P[0]?-Math.sign(P[0])*0.25:0)+[0.12,-0.2,0.3][i%3]]);});C.sort((a,b)=>(b[0]==="muro")-(a[0]==="muro"));return C.length?C:[["silla",0,-0.1,0.12]];});
  let da=null,k=0;const anda=(i,D)=>{if(i===Q.length){const m=new Set(D.map(c=>c[0])).size;if(m>k){k=m;da=D;}return;}for(const c of cabe[i])if(k<Q.length)anda(i+1,[...D,c]);};anda(0,[]);
  return da;
}
const _pzhC=new THREE.Vector3();
function pzhArma(N,id,i,l){
  const q=PZA_.lista[id].lugares[i],g=new THREE.Group(),w=pzhHuella(g,id),[t,x,z,ry]=pzhComo(id,w)[i],s=new THREE.Group(),k=new THREE.Group();
  if(N.g)scene.remove(N.g);
  if(t==="muro"){k.position.set(0,1.16,0.012);k.rotation.z=[0.03,-0.045,0.02][i%3];pzhCarton(k,id,l,"papel",i%3);const c=pcMat(0xb9ab84,0.6);for(const [u,v,e] of [[-0.23,0.38,0.7],[0.23,0.38,-0.65]])pcPlano(k,0.11,0.035,u,v,0.004,c,0,0,e);} // con cinta en las puntas
  else{
    const E=PZH_EN[t];if(hasModel(E.m)){const [G,M]=muebleGLB(E.m),o=new THREE.Mesh(G,M);if(!G.boundingBox)G.computeBoundingBox();G.boundingBox.getCenter(_pzhC);o.scale.setScalar(E.k);o.position.set(-_pzhC.x*E.k,0,-_pzhC.z*E.k);o.castShadow=o.receiveShadow=true;s.add(o);}
    k.position.set(0,E.en[0],E.en[1]);k.rotation.x=E.en[2];k.scale.setScalar(E.en[3]);pzhCarton(k,id,l,t==="suero"?"tapa":"carton",i%3);
    if(t==="suero"){const p=pcMat(0x8a8578,0.8);for(const u of [-1,1])pcTubo(k,0.0025,0.37,u*0.115,0.52,-0.004,p,0,0,u*0.72,6);} // colgado con cordel de su gancho
  }
  s.add(k);s.position.set(x,0,z);s.rotation.y=ry;g.add(s);juntarGrupo(g,[],true);
  const h=new THREE.Sprite(ZONV.halo);h.scale.setScalar(0.9);h.position.set(x+(t==="muro"?Math.sin(ry)*0.15:0),t==="muro"?1.35:t==="suero"?1.25:0.7,z+(t==="muro"?Math.cos(ry)*0.15:0));g.add(h);
  g.position.set(q.x,q.y,q.z);g.rotation.y=q.giro||0;scene.add(g);Object.assign(N,{g,halo:h,l,como:t});
}
// un cuadro (la llama updTraidas): z, lo que se está buscando. Se queda ahí después de leerlo; el resplandor, no
function pzhVe(N,id,i,z){
  const q=PZA_.lista[id].lugares[i],va=!!z&&z.id===id&&z.l!==i;
  // el forro y los muebles del cuarto se arman al acercarse (arquitectura-unidades.js). Antes de eso no se sabe dónde cabe, y el papel quedaría detrás del forro
  if(va&&N.l!==z.l&&Math.hypot(st.x-q.x,st.z-q.z)<60){if(N.du===undefined)N.du=DUS.find(u=>q.x>u.x0&&q.x<u.x1&&q.z>u.z0&&q.z<u.z1)||null;if((!N.du||N.du.st===2)&&!pointInBox(q.x,q.y+0.6,q.z,0.1))pzhArma(N,id,i,z.l);}
  if(N.g){N.g.visible=va&&N.l===z.l;N.halo.visible=z?.e===0&&!z.v&&!z.no.includes(i);}
}
