/* Metrorunners · js/juego/farol-mision-vista.js — el farol de Rubén, prendido en el suelo al lado de lo que toca usar en una misión: adentro, a varios metros, el mueble se perdía entre los demás.
   Es el mismo de «El dato de Rubén», sin el cartón. Pide prestada una de las luces de la escena (LS), así que no suma ninguna. El que ya cumplió queda apagado hasta que uno se aleja.
   No sale donde encontrar el lugar es el juego (la puerta de Raúl, los espejos de Camilo) ni donde la cosa ya alumbra (los tableros de los encargos). Números en CONFIG.ahora.farol. Solo navegador. Script clásico: va después de racha-vista.js. */
"use strict";
const FMV={L:[],t:0}; // L: {k: de qué punto, g: el farol, luz: la prestada, x, z, va}
// los puntos que se usan ahora: {k, x, y, z, giro, prop, an: medio ancho, si no es el del mueble}
function farolPuntos(){
  const A=ciclo.alijo,L=[],pon=(k,s,o)=>s&&s.y!==undefined&&L.push({k,x:s.x,y:s.y,z:s.z,giro:s.giro||0,prop:s.prop,...o});
  const q=pendCual(A),p=PENV.p,va=q&&p.id===q.id&&p.f===1;
  if(q&&!va)pon(q.id+"a",q.deja);else if(va&&q.modo!=="oido"&&q.modo!=="cual"&&pendMetas(p,q).includes(q.iba))pon(q.id+"b",q.iba);
  for(const o in ENCV.p){const p=ENCV.p[o],q=p.k&&!p.f&&encDe(A,o);if(!q)continue;
    if(q.modo==="rastro")p.k.v?pon(q.id+"b",q.iba):pon(q.id+"a",q.deja);
    else if(q.modo==="letras"){const M=q.muebles,m=M[M.length>>1];pon(q.id,m,{an:M.length*0.32});}
    else if(q.modo==="derrama"&&p.k.e===0)pon(q.id,q.deja);}
  const z=ZONV.p,s=zonaPasoDe(z);
  if(s?.t==="aguanta"){const f=s.modo==="fusible"&&z.q;if(f&&(f.f||f.n))pon(z.m+z.paso+"t",s.tablero);if(!f?.f)pon(z.m+z.paso,s);} // sin luz, el farol pasa al tablero, que está en otra sala; ya arreglado, quedan los dos
  else if(s?.t==="junta")s.que.forEach(q=>!z.h[q.id]&&pon(z.m+q.id,q));
  else if(s&&z.z&&z.z.e===0&&pzDe(z)){const D=PZA_.lista[z.z.id];D.lugares.forEach((q,i)=>(!z.z.v||i===z.z.l)&&pon(z.z.id+i,{...q,prop:D.prop}));}
  return L;
}
// en el suelo delante del mueble, a un lado: primero a la izquierda, que a la derecha lo tapa el arma. null si no cabe
function farolSitio(s){
  if(s.prop==="cajaevidencias")s={...s,an:0.62}; // la puerta se abre hacia la izquierda
  const B=hasModel("prop_"+s.prop)?muebleGLB("prop_"+s.prop)[0]:null;if(B&&!B.boundingBox)B.computeBoundingBox();
  const b=B?.boundingBox,a=s.an||(b?Math.max(-b.min.x,b.max.x):0.35),f=b?b.max.z:0.25,co=Math.cos(s.giro),se=Math.sin(s.giro),X=([x,z])=>[s.x+x*co+z*se,s.z-x*se+z*co];
  const cabe=([x,z])=>!qBoxes(x-0.14,x+0.14,z-0.14,z+0.14).some(b=>b.x0<x+0.14&&b.x1>x-0.14&&b.z0<z+0.14&&b.z1>z-0.14&&b.y1>s.y+0.05&&b.y0<s.y+0.5)&&Math.abs(groundYAt(x,z,s.y+0.3)-s.y)<0.12;
  const l=[[-a-0.2,f+0.25],[a+0.2,f+0.25],[-a*0.6,f+0.5],[a*0.6,f+0.5],[-a-0.25,0],[a+0.25,0],[0,f+0.6],[-a-0.5,f+0.1],[a+0.5,f+0.1],[0,f+1]].map(X).find(cabe);
  return l||null;
}
function farolPrende(o,si){o.va=si;o.g.userData.prende(si);o.luz.off=!si;}
// un cuadro (lo llama updZonasPM)
function updFarolMision(dt){
  if((FMV.t-=dt)>0)return;FMV.t=0.2;
  const C=CONFIG.ahora.farol,fuera=st.pm||red.duelo||!ciclo.on,d=s=>Math.hypot(s.x-st.x,s.z-st.z),P=fuera?[]:farolPuntos().filter(s=>d(s)<C.ve);
  for(const o of FMV.L){const va=P.some(s=>s.k===o.k);if(o.va&&!va)farolPrende(o,false);if(fuera||!va&&d(o)>C.ve){o.k="";o.g.visible=false;}}
  for(const s of P){
    let o=FMV.L.find(o=>o.k===s.k);
    if(!o){const q=farolSitio(s);if(!q)continue; // todavía no carga el lugar: se vuelve a mirar
      o=FMV.L.find(o=>!o.k);if(!o){if(FMV.L.length>=C.n)continue;o={g:rubenFarol(),va:false};o.g.userData.mancha.material.opacity=0.28;scene.add(o.g);FMV.L.push(o);}
      Object.assign(o,{k:s.k,x:s.x,z:s.z});o.g.visible=true;o.g.position.set(q[0],s.y,q[1]);o.g.rotation.y=s.giro;if(o.luz)LS.splice(LS.indexOf(o.luz),1);LS.push(o.luz={x:q[0],y:s.y+C.alto,z:q[1],col:0xff9a45,k:C.k,in:true,off:true});} // luz nueva: la prestada solo toma el lugar al pedirla (updLights)
    if(!o.va)farolPrende(o,true);
  }
}
