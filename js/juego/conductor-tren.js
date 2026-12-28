/* Metrorunners · js/juego/conductor-tren.js — el tren de la Línea 5 de «Último turno» y la cabina donde estaba encerrado don Washington: la puerta que se abre hacia adentro, lo que hay en su
   interior y cómo baja él hasta la vía. Solo dibujo: las reglas están en conductor.js. Script clásico: va antes de conductor-vista.js. */
"use strict";
// puerta: desde y hasta dónde va por el costado, desde el centro del coche hacia el frente · hueco: lo mismo para la cabina · piso, alto: m sobre la vía · abre: s y rad · baja: s de cada paso al salir y dónde pisa [hacia afuera desde el eje del coche, alto]
const CAB_={puerta:[7.12,7.84],hueco:[6.95,8.2],piso:0.92,alto:2.75,abre:[0.8,1.75],baja:[[0,0.1,0.92],[0.75,0.1,0.92],[1.35,1.12,0.92],[1.85,1.55,0.5],[2.4,CN_.don.baja[0]-CN_.tren.lado,0]]};

/* ---- el tren ---- */
// dos coches de la Línea 5 con el frente hacia +z y el origen en el centro del primero. Cada material es una sola malla de cajas.
// luz: ventanas y letrero · faro: focos · baliza: la ámbar del techo
// cabina: el varado la tiene de verdad, con su puerta (conCabina); el del andén va cerrado
function conTrenArma(cabina){
  const T=CN_.tren,A=T.ancho/2,L=T.coche,g=new THREE.Group(),m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e4=new THREE.Euler(),P=new Map();
  const pon=(m,x,y,z,w,h,d,rx=0)=>{if(!P.has(m))P.set(m,[]);P.get(m).push([x,y,z,w,h,d,rx]);};
  const mate=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:0.75,metalness:0.05,...o}),luz=c=>mate(0x20221f,{emissive:c,emissiveIntensity:0});
  // mugre: chorreras que bajan del techo y hollín abajo
  const C=document.createElement("canvas"),k=C.getContext("2d"),R=aRand(515);C.width=C.height=256;k.fillStyle="#fff";k.fillRect(0,0,256,256);
  for(let i=0;i<90;i++){const x=R()*256,h=30+R()*200,q=k.createLinearGradient(0,0,0,h);q.addColorStop(0,"rgba(70,52,36,"+(0.1+R()*0.25)+")");q.addColorStop(1,"rgba(70,52,36,0)");k.fillStyle=q;k.fillRect(x,0,1+R()*5,h);}
  const q=k.createLinearGradient(0,150,0,256);q.addColorStop(0,"rgba(40,36,32,0)");q.addColorStop(1,"rgba(40,36,32,.6)");k.fillStyle=q;k.fillRect(0,150,256,106);
  const mugre=new THREE.CanvasTexture(C);
  const blanco=mate(0xd6d8d2,{map:mugre}),azul=mate(0x1f5fa8,{map:mugre}),gris=mate(0x8d9396,{map:mugre,metalness:0.3,roughness:0.5}),negro=mate(0x16181b),rojo=mate(0x7a1512),vidrio=mate(0x0c1216,{roughness:0.15,metalness:0.4}),F={luz:luz(0xffdca0),faro:luz(0xfff0c8),baliza:luz(0xff9a20)};
  F.baliza.fog=false;
  for(let i=0;i<T.coches;i++){
    const z=-i*(L+0.7);
    pon(negro,0,0.68,z,T.ancho-0.2,0.35,L-0.1);if(cabina&&!i)conHueco(pon,{blanco,vidrio,gris,negro,azul},A,L);else{pon(blanco,0,1.25,z,T.ancho,0.8,L);pon(vidrio,0,2.2,z,T.ancho-0.08,1.1,L-0.06);}pon(blanco,0,2.95,z,T.ancho,0.4,L);pon(gris,0,3.27,z,T.ancho-0.25,0.26,L-0.1);
    for(const b of [-5.6,5.6]){pon(negro,0,0.42,z+b,2,0.36,2.9);for(const s of [-0.78,0.78])for(const r of [-0.95,0.95])pon(gris,s,0.4,z+b+r,0.14,0.5,0.5);pon(gris,0,3.48,z+b*0.6,1.5,0.18,2.6);} // bogies, ruedas y equipos del techo
    for(const s of [-1,1]){
      const x=s*A;if(cabina&&!i&&s>0){const c=CAB_.puerta,a=-L/2+0.02,b=L/2-0.02;pon(azul,x,1.42,(a+c[0])/2,0.05,0.34,c[0]-a);pon(azul,x,1.42,(b+c[1])/2,0.05,0.34,b-c[1]);}else pon(azul,x,1.42,z,0.05,0.34,L-0.04);
      for(let n=0;n<4;n++){ // puertas dobles, y entre ellas ventanas con su marco
        const c=z-L/2+2.4+n*4.07;
        for(const h of [-0.39,0.39]){pon(gris,x,1.82,c+h,0.09,1.95,0.75);pon(vidrio,x+s*0.03,2.15,c+h,0.06,0.95,0.48);}
        pon(negro,x+s*0.03,1.82,c,0.05,1.95,0.03);pon(F.luz,x,2.88,c,0.07,0.07,0.5);
        for(const h of [-0.86,0.86])pon(blanco,x,2.2,c+h,0.03,1.12,0.16);
        if(n<3)pon(F.luz,x-s*0.01,2.2,c+2.035,0.04,0.86,1.9);
      }
    }
    if(i)pon(negro,0,1.75,z+L/2+0.35,1.5,2.1,0.72);
  }
  // el frente: parabrisas inclinado, letrero, focos, luces rojas, enganche
  const f=L/2;
  pon(blanco,0,1.18,f+0.12,T.ancho-0.1,0.9,0.3);pon(azul,0,1.52,f+0.2,T.ancho-0.12,0.26,0.2);pon(vidrio,0,2.2,f+0.1,T.ancho-0.4,1.05,0.12,-0.12);pon(blanco,0,2.98,f+0.04,T.ancho-0.06,0.5,0.16);
  for(const s of [-1,1]){pon(blanco,s*(A-0.1),2.2,f+0.08,0.2,1.15,0.2);pon(negro,s*0.86,1.12,f+0.27,0.56,0.32,0.06);pon(F.faro,s*0.95,1.12,f+0.31,0.26,0.2,0.05);pon(rojo,s*0.68,1.12,f+0.31,0.14,0.14,0.04);pon(negro,s*0.4,1.95,f+0.2,0.03,0.6,0.03);}
  pon(negro,0,2.2,f+0.17,0.06,1.05,0.06,-0.12);pon(negro,0,0.62,f+0.4,0.3,0.24,0.7);pon(negro,0,0.38,f+0.16,2.1,0.4,0.1);
  pon(negro,A-0.25,3.5,f-0.3,0.26,0.12,0.26);pon(F.baliza,A-0.25,3.66,f-0.3,0.2,0.2,0.2);
  const geo=new THREE.BoxGeometry(1,1,1);
  for(const [m,L_] of P){const o=new THREE.InstancedMesh(geo,m,L_.length);L_.forEach(([x,y,z,w,h,d,rx],i)=>o.setMatrixAt(i,m4.compose(new THREE.Vector3(x,y,z),q4.setFromEuler(e4.set(rx,0,0)),new THREE.Vector3(w,h,d))));o.computeBoundingSphere();o.castShadow=o.receiveShadow=true;g.add(o);}
  // letrero de destino
  const D=document.createElement("canvas"),t=D.getContext("2d");D.width=512;D.height=64;t.fillStyle="#0c0d0e";t.fillRect(0,0,512,64);t.fillStyle="#ffb040";t.font="bold 44px monospace";t.textAlign="center";t.textBaseline="middle";t.fillText("PLAZA DE MAIPÚ",256,34);
  const tx=new THREE.CanvasTexture(D),l=new THREE.Mesh(new THREE.PlaneGeometry(1.7,0.21),new THREE.MeshBasicMaterial({map:tx}));l.position.set(0,2.98,f+0.13);g.add(l);
  return{g,...F,letrero:l.material,puerta:cabina?conPuerta(g,{blanco,azul,gris,negro,vidrio},A):null};
}
// n: cuánta corriente tiene, de 0 a 1 · b: baliza
function conTrenLuz(v,n,faro,b){v.luz.emissiveIntensity=n;v.faro.emissiveIntensity=faro;v.baliza.emissiveIntensity=b;v.letrero.color.setScalar(clamp(faro,0.12,1));}

/* ---- la cabina ---- el primer coche se arma en tres partes: el salón, la cabina hueca y el frente */
function conHueco(pon,M,A,L){
  const [a,b]=CAB_.hueco,[c,d]=CAB_.puerta,W=2*A,y=CAB_.piso;
  for(const [z0,z1] of [[-L/2,a],[b,L/2]]){pon(M.blanco,0,1.25,(z0+z1)/2,W,0.8,z1-z0);pon(M.vidrio,0,2.2,(z0+z1)/2,W-0.08,1.1,z1-z0-0.03);}
  pon(M.blanco,-A+0.03,1.25,(a+b)/2,0.06,0.8,b-a);pon(M.vidrio,-A+0.06,2.2,(a+b)/2,0.04,1.1,b-a);
  for(const [z0,z1] of [[a,c],[d,b]])pon(M.blanco,A-0.03,1.8,(z0+z1)/2,0.06,1.9,z1-z0);
  pon(M.negro,0,y-0.03,(a+b)/2,W-0.02,0.06,b-a);pon(M.gris,0,1.84,a+0.02,W-0.1,1.86,0.04);pon(M.gris,0,2.73,(a+b)/2,W-0.1,0.03,b-a);
  // el pupitre, el asiento y los estribos
  pon(M.negro,-0.15,1.2,b-0.17,1.9,0.56,0.32);pon(M.gris,-0.15,1.53,b-0.2,1.9,0.04,0.42,0.28);pon(M.negro,-0.45,1.78,b-0.06,0.5,0.34,0.06);
  pon(M.gris,-0.55,1.1,a+0.4,0.1,0.36,0.1);pon(M.azul,-0.55,1.32,a+0.4,0.46,0.1,0.44);pon(M.azul,-0.55,1.66,a+0.16,0.44,0.6,0.09,-0.1);
  for(const [s,h] of [[0.05,0.62],[0.09,0.32]])pon(M.gris,A+s,h,(c+d)/2,0.2,0.04,0.56);for(const z of [c+0.06,d-0.06])pon(M.gris,A+0.06,0.6,z,0.04,0.62,0.03);
  for(const z of [c-0.07,d+0.07])pon(M.gris,A+0.05,1.75,z,0.03,0.95,0.03); // pasamanos
}
// lo que se mueve y lo que dejó adentro en estas semanas. Devuelve la hoja, que gira en su canto de atrás
function conPuerta(g,M,A){
  const [c,d]=CAB_.puerta,[a,b]=CAB_.hueco,p=new THREE.Group(),w=d-c-0.02,y=CAB_.piso,h=CAB_.alto-y-0.02,q=new THREE.Group();p.position.set(A-0.03,y,c+0.01);
  const pon=(m,x,Y,z,W,H,D)=>pcPone(p,cajaBisel(W,H,D,0.008),m,x,Y,z);
  pon(M.blanco,0,0.36,w/2,0.05,0.72,w);pon(M.azul,0.008,0.5,w/2,0.05,0.34,w-0.004);pon(M.vidrio,0,1.2,w/2,0.02,0.94,w-0.12);pon(M.blanco,0,h-0.07,w/2,0.05,0.14,w);
  for(const z of [0.035,w-0.035])pon(M.blanco,0,1.2,z,0.05,0.98,0.07);pon(M.gris,0.045,0.8,w-0.09,0.04,0.03,0.13);pon(M.gris,-0.045,0.8,w-0.09,0.04,0.03,0.13);
  const cinta=pcMat(0xb9b2a0,0.9);for(const r of [0.5,-0.5]){const o=pcPone(p,new THREE.BoxGeometry(0.004,0.045,0.8),cinta,0.014,1.2,w/2);o.rotation.x=r+1.57;} // la trancó con cinta por dentro
  juntarGrupo(p,[],true);g.add(p);
  const tela=pcMat(0x7a4436,0.98),lata=pcMat(0x9aa39c,0.4,0.6),verde=pcMat(0x3f6b52,0.55,0.2),papel=pcMat(0xd8d0b6,0.95);
  pcPone(q,cajaBisel(0.62,0.1,0.42,0.04),tela,0.62,y+0.05,a+0.27,0,0.12);pcPone(q,cajaBisel(0.34,0.12,0.3,0.05),pcMat(0x46586a,0.98),0.78,y+0.15,a+0.24,0,-0.2,0.05); // la frazada y la chaqueta de almohada
  pcPone(q,new THREE.CylinderGeometry(0.045,0.045,0.25,16),verde,0.2,1.7,b-0.24);pcPone(q,new THREE.CylinderGeometry(0.036,0.042,0.06,16),lata,0.2,1.85,b-0.24);pcPone(q,new THREE.CylinderGeometry(0.035,0.03,0.07,14),lata,0.34,1.61,b-0.27); // termo y jarro
  for(let i=0;i<4;i++)pcPone(q,new THREE.CylinderGeometry(0.04,0.04,0.09,14),lata,-1+i*0.1,y+0.045,a+0.14+(i%2)*0.08,i===3?1.57:0);
  const hoja=pcCara(256,180,(k,W,H)=>{k.fillStyle="#ddd4ba";k.fillRect(0,0,W,H);k.strokeStyle="rgba(60,80,120,.25)";for(let i=24;i<H;i+=20){k.beginPath();k.moveTo(0,i);k.lineTo(W,i);k.stroke();}for(let i=0;i<31;i++){k.strokeStyle="#23211d";k.lineWidth=2.4;const x=18+(i%5)*9+(i/5|0)%4*58,Y=28+(i/20|0)*56;k.beginPath();if(i%5<4){k.moveTo(x,Y);k.lineTo(x+1,Y+30);}else{k.moveTo(x-44,Y+24);k.lineTo(x+1,Y+6);}k.stroke();}}); // los días, de a cinco
  const o=pcPone(q,new THREE.PlaneGeometry(0.3,0.21),hoja,-0.35,1.575,b-0.24,-1.3);o.rotation.z=0.1;
  juntarGrupo(q,[],true);g.add(q);
  const luz=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.025,0.12),new THREE.MeshStandardMaterial({color:0x2a2620,emissive:0xffc98a,emissiveIntensity:1.5}));luz.position.set(0.1,2.7,(a+b)/2);g.add(luz);
  const br=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffb070,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.3,fog:false}));br.scale.setScalar(1.5);br.position.set(0.2,2.3,(a+b)/2);g.add(br);
  return{g:p,luz,br,k:0,ve:false};
}
// un cuadro: abierta desde que lo sacan. Al llegar al túnel con eso ya hecho, está abierta de antes
function conPuertaAnda(p,dt,aca){
  const D=CON.g.varado.puerta,q=p.fase>=CON_FASE.escolta?1:0,t=performance.now()/1000;D.k=aca&&D.ve?clamp(D.k+(q?dt:-dt)/CAB_.abre[0],0,1):q;D.ve=aca;
  D.g.rotation.y=-CAB_.abre[1]*suave(D.k);const n=(Math.sin(t*19)*Math.sin(t*2.3)<-0.6?0.5:1)*(0.35+0.65*D.k);D.luz.material.emissiveIntensity=1.5*n;D.br.material.opacity=0.3*n*D.k;
}
// don Washington recién sacado: parado adentro, se asoma, pisa el estribo y queda en la vía. null cuando ya manda la regla (n.sale)
function conBaja(dt){
  if(!(CON.baja>=0))return null;const L=CAB_.baja,t=CON.baja+=dt;let i=1;while(i<L.length&&L[i][0]<t)i++;if(i>=L.length){CON.baja=-1;return null;}
  const [t0,x0,y0]=L[i-1],[t1,x1,y1]=L[i],u=(t-t0)/(t1-t0),x=lerp(x0,x1,u),y=y1<y0?lerp(y0,y1,suave(clamp(u*1.3-0.2,0,1))):y0;
  return{x:conX(CN_.tren.lado+x),y,z:conZ(CN_.don.baja[1]),vel:x1>x0?0.9:0,face:-Math.PI/2};
}
