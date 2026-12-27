/* Metrorunners · js/juego/torre-cortina.js — las cortinas metálicas con que se cierran las tres entradas de la torre médica: dónde va cada una, quién la está bajando y cuánto lleva.
   Se bajan a mano: cada letra del minijuego es un tirón y la última la bota contra el suelo. Mientras tanto quien la baja camina hasta quedar frente a ella y no la suelta. Si falla, sube sola.
   Cerrada no la cruza nadie, pero la mitad de arriba es calada: se ve y se dispara al otro lado. Desde cualquiera de los dos lados se vuelve a levantar.
   c.baja: 0 arriba, 1 en el suelo. Las reglas de la torre están en avanzadas.js; lo que se ve, en torre-cortina-vista.js; los números, en CONFIG.avanzadas.cortina.
   Corre igual jugando solo y en el servidor. Script clásico: va después del mapa y antes de avanzadas.js. */
"use strict";
const CTN_=CONFIG.avanzadas.cortina,CTN_D=0.12; // CTN_D: m hacia afuera de la línea de la puerta por donde baja la cortina
// t: de dónde a dónde va, a lo largo de la puerta (m) · paso: el vano por donde se camina · agarra: dónde cuelgan los tiradores; quien la baja se para frente al más cercano
const CTN_Q=(()=>{
  const de=(P,Q,t,paso,agarra)=>{const l=pjLin(P,Q),o=l.p(0,0,0),a=l.p(1,0,0),b=l.p(0,0,1),n=[b[0]-o[0],b[2]-o[2]];
    return{t,paso,agarra,para:[agarra[0],agarra[agarra.length-1]],o:[o[0],o[2]],u:[a[0]-o[0],a[2]-o[2]],n,giro:Math.atan2(n[0],n[1])};}; // u: a lo largo · n: hacia la calle · giro: el que tiene quien mira hacia adentro
  return{sur:de(PJ_EE,PJ_FF,[0.72,4.78],[1.95,3.55],[2.75]),oeste:de(PJ_H,PJ_I,[0.5,3.83],[1.5,2.84],[2.17]),este:de([PJ_E,-53.6],[PJ_E,-60.3],[0.05,6.65],[0.05,6.65],[2.6,4.1,5.6])};
})();
const ctnPunto=(q,t,d,y=0.17)=>({x:q.o[0]+q.u[0]*t+q.n[0]*d,y,z:q.o[1]+q.u[1]*t+q.n[1]*d});
const ctnDonde=(q,x,z)=>{const a=x-q.o[0],b=z-q.o[1];return{t:a*q.u[0]+b*q.u[1],d:a*q.n[0]+b*q.n[1]};};
// dónde se para quien la toma y hacia dónde queda mirando. fuera: del lado de la calle
function ctnLugar(id,s){
  const q=CTN_Q[id],p=ctnDonde(q,s.x,s.z),fuera=p.d>CTN_D,t=q.agarra.reduce((a,b)=>Math.abs(b-p.t)<Math.abs(a-p.t)?b:a);
  return{t,fuera,x:0,z:0,g:q.giro+(fuera?0:Math.PI),ok:false,va:0,toma:0};
}
// arriba se pega a ella para alcanzar el tirador; con la barra al pecho se echa atrás
function ctnFrente(w,b){const l=lerp(CTN_.cerca,CTN_.lejos,clamp((b-0.25)/0.45,0,1)),e=ctnPunto(CTN_Q[w.cor],w.t,CTN_D+(w.fuera?l:-l));w.x=e.x;w.z=e.z;}
const ctnAlto=b=>lerp(CTN_.arriba,CTN_.abajo,b); // m del piso a la barra de abajo
// ¿hay alguien justo debajo?
function ctnOcupado(id,js){
  const q=CTN_Q[id],en=(x,z,r)=>{const p=ctnDonde(q,x,z);return Math.abs(p.d-CTN_D)<0.2+r&&p.t>q.paso[0]-r&&p.t<q.paso[1]+r;};
  return js.some(j=>j.st.y<3&&en(j.st.x,j.st.z,R))||enemies.some(e=>e.hp>0&&e.y<3&&en(e.x,e.z,e.r));
}
/* los choques: cajas chicas a lo largo del vano (la puerta va en diagonal y una sola caja dejaría un muro invisible lejos de ella), en tres alturas. Por la del medio pasan las balas */
function ctnCajas(id){
  const q=CTN_Q[id],L=q.paso[1]-q.paso[0]+0.2,n=Math.abs(q.u[0]*q.u[1])<0.01?1:Math.ceil(L/0.32),w=L/n+0.02,C=[],recta=n===1;
  for(let i=0;i<n;i++)for(const [y0,y1,reja] of [[0,CTN_.reja[0]],[CTN_.reja[0],CTN_.reja[1],true],[CTN_.reja[1],3]]){
    const p=ctnPunto(q,q.paso[0]-0.1+(i+0.5)*L/n,CTN_D),b=addBox(p.x,-60,p.z,recta&&Math.abs(q.u[0])<0.5?0.3:recta?w:0.3,1,recta&&Math.abs(q.u[0])<0.5?w:0.3,"b");
    b.cor=[y0,y1];if(reja)b.reja=true;C.push(b);}
  return C;
}
const ctnCajasPon=(L,hay)=>{for(const b of L){b.y0=hay?b.cor[0]:-60;b.y1=hay?b.cor[1]:-59;}};
// su perra entra con quien la cierra: la espera adentro, a un costado, y no queda del otro lado
function ctnPerro(j,w){
  const c=j.can;if(!c||c.pm||c.que!==PQ.sigue||c.guiaT>0.5)return;
  const s=j.st,q=CTN_Q[w.cor],e={...c,x:s.x,y:s.y,z:s.z};
  for(const [l,d] of [[1.1,1.9],[-1.1,1.9],[0.3,2.4]]){const p=ctnPunto(q,w.t+l,CTN_D+(w.fuera?d:-d));if(pesRecta(e,s.x,s.z,p.x,p.z)){perroGuiaA(c,p.x,s.y,p.z);return;}}
}
/* un paso de quien la está bajando o levantando. c: el acceso · w: su trabajo. Devuelve "gana" cuando toca el suelo, "abre" cuando quedó arriba, "falla", o "" si sigue */
function ctnTrabaja(c,j,w,dt){
  ctnPerro(j,w);ctnFrente(w,c.baja);const s=j.st,dx=w.x-s.x,dz=w.z-s.z,m=Math.hypot(dx,dz),g=w.juego;w.va+=dt;
  if(m>0.02){
    if(w.va<1.4){const v=Math.min(CTN_.anda,m*8);s.vx=dx/m*v;s.vz=dz/m*v;} // llega caminando
    else{const k=Math.min(1,7*dt);s.x+=dx*k;s.z+=dz*k;} // algo lo tenía trabado: se acomoda igual
  }else s.vx=s.vz=0;
  if(w.ok){s.x=w.x;s.z=w.z;s.vx=s.vz=0;} // ya la tiene tomada: se mueve con ella
  s.face+=giroCorto(w.g-s.face)*Math.min(1,10*dt);
  if(!w.ok)w.ok=m<0.1;
  if(g){mjPaso(g,dt);if(g.fin==="falla")return"falla";}
  if(!w.ok||(w.toma+=dt)<CTN_.toma)return"";
  if(!g){ // levantarla: parte pesada y termina liviana
    c.baja=Math.max(0,c.baja-CTN_.levanta*(0.45+1.4*(1-c.baja))*dt);
    return c.baja<=0?"abre":"";
  }
  if(g.fin==="gana"){c.baja=Math.min(1,c.baja+Math.max(CTN_.golpe*c.baja*c.baja,0.7)*dt);return c.baja>=1?"gana":"";}
  const meta=c.vida>0?1:0.84*g.n/g.total;if(c.baja<meta)c.baja=Math.min(meta,c.baja+Math.max(0.1,(meta-c.baja)*CTN_.jala)*dt);
  return"";
}
// sin nadie que la tenga: cerrada se queda, y si no, sube
function ctnSuelta(a,dt){
  for(const c of a.accesos){
    let tiene=false;for(const w of a.trabajos.values())if(w.cor===c.q.id)tiene=true;
    if(!tiene)c.baja=c.vida>0?1:Math.max(0,c.baja-CTN_.suelta*dt);
  }
}
// quiénes están en eso, para dibujarlos: jugando solo sale de los trabajos; en red lo manda el servidor (a.tiran)
const ctnTiran=a=>[...a.trabajos].filter(([,w])=>w.cor).map(([id,w])=>[id,w.cor,+w.t.toFixed(2),w.fuera?1:0,w.ok?1:0,w.juego?+(a.accesos.find(c=>c.q.id===w.cor).vida>0):2]);
// el último dato: 0 la baja · 1 ya estaba abajo y la traba de nuevo · 2 la levanta
