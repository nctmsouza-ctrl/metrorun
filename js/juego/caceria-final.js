/* Metrorunners · js/juego/caceria-final.js — cómo cae cada jefe: el final de su cacería, distinto para cada uno. Reglas; lo que se ve, en caceria-final-vista.js.
   En la guarida no lo mata la última bala: va a repetir lo que dejó a medias, y ahí cae. No reconoce a nadie (Matías, 2026-12-26). Cae una sola vez por partida (A.caidos, en el alijo).
     El Ariete   nunca deja de ser enemigo. Embiste la puerta de un refugio hasta romperla y arrolla al que se cruce; las balas no lo paran. Adentro no queda nadie, porque salieron todos: se queda
                 quieto, y ahí se le da el último golpe. Si nadie se lo da, embiste al que tenga cerca y vuelve a la puerta
     El Ahogado  se tiende junto al plato seco de su perro y silba. Se le llena el plato y se le contesta el silbido tres veces, en la pausa
     El Tendido  sostiene las dos puntas del cable de un tablero y cuenta hasta tres. La palanca se baja justo en el tres; tres veces, una por cada parte de las luces
     El Sudario  se queda quieto con su lista. Hay que quedarse cerca y leerle los nombres, uno por uno; el último es el suyo
   p.si: {g, x, z, a} dónde está lo suyo (a: hacia la guarida), desde que escapa. p.ci: {k: paso, n: cuántas van, av: 0 a 1, t, at: quiénes sostienen, ok, solo, ab}.
   Corre igual jugando solo y en el servidor. Script clásico: va después de caceria-jefes.js; el orden de carga de index.html importa. */
"use strict";
CONFIG.cazaFinal={
  lejos:45,abandona:90,        // m a los que cuenta como acompañado · s solo antes de caer igual
  ariete:{vel:3.4,frente:5.2,r:3.6,vuelo:[7.5,14],golpes:3,apunta:0.6,topa:2.3,mira:2,quieto:14,pega:3.5}, // vuelo: m a los que toma impulso, lo menos y lo más · topa: s aturdido tras cada golpe · mira: s quieto antes de que se le pueda dar el último · quieto: s hasta que vuelve a embestir · pega: s entre golpes al que se le arrima
  ahogado:{vel:3.6,frente:3.3,r:3.2,llena:3.5,cada:4.6,silba:0.5,pausa:[1.5,4],veces:3,perro:7},
  tendido:{vel:3.4,frente:2.6,r:2.4,cuenta:[0.95,0.8,0.65],antes:0.3,tras:0.42,sigue:1.7,luz:5.5}, // cuenta: s entre un número y otro, cada vez más rápido
  sudario:{vel:2.6,frente:0,r:4.2,cada:1.7,luto:5.5,nombres:["Sra. Norma","Don Luis","El cabro del Mercado","Hna. Berta","El Nano","Pamela Cifuentes"]}
};
const CFN=CONFIG.cazaFinal,CFN_SITIO=new Map(),CFN_CAJAS=[];
// lo suyo queda cerca de la guarida, en suelo parejo y con espacio. El refugio del Ariete va derecho: es sólido
function cfinSitio(quien,g){
  const k=quien+g;if(CFN_SITIO.has(k))return CFN_SITIO.get(k);
  const F=CAZ_.jefes[quien].sitio;if(F){const si={g,...F};CFN_SITIO.set(k,si);return si;}
  const G=CAZ_.jefes[quien].guaridas[g],ar=quien==="ariete",y=groundYAt(G.x,G.z),L=ar?[-3,0,3,CFN.ariete.frente+0.4]:[0,CFN[quien].frente],cabe=(x,z,r)=>!ariTopa({r,h:3.4,pisa:0.5},x,z)&&Math.abs(groundYAt(x,z)-y)<0.25;
  let si=null,corto=null;
  busca:for(let r=ar?11:8;r<=26&&!si;r+=2)for(let b=0;b<16;b++){
    const q=b*0.3927+g*1.3,x=G.x+Math.cos(q)*r,z=G.z+Math.sin(q)*r;let a=Math.atan2(G.z-z,G.x-x);if(ar)a=Math.round(a/(Math.PI/2))*Math.PI/2;
    if(!L.every(l=>cabe(x+Math.cos(a)*l,z+Math.sin(a)*l,ar?2.3:2.7)))continue;
    const q2={g,x:red2(x),z:red2(z),a:+a.toFixed(3)};if(!ar){si=q2;break busca;}
    const [v0,v1]=CFN.ariete.vuelo;let l=L.at(-1);while(l<v1&&cabe(x+Math.cos(a)*(l+0.5),z+Math.sin(a)*(l+0.5),2))l+=0.5; // cuánto espacio hay para tomar impulso
    q2.l=+l.toFixed(1);if(l>=v0){si=q2;break busca;}if(!corto||l>corto.l)corto=q2;
  }
  si=si||corto;
  si=si||{g,x:G.x+3,z:G.z,a:Math.PI};CFN_SITIO.set(k,si);return si;
}
const cfinPunto=(si,l,s=0)=>[si.x+Math.cos(si.a)*l-Math.sin(si.a)*s,si.z+Math.sin(si.a)*l+Math.cos(si.a)*s]; // l m hacia la guarida y s m al lado
// el refugio del Ariete: dos costados, el fondo, el techo y la puerta. Bajo tierra cuando no toca
function cfinCajas(p){
  const si=p&&p.quien==="ariete"&&p.si;if(!si&&!CFN_CAJAS.length)return;
  if(si&&!CFN_CAJAS[si.g]){const y=groundYAt(si.x,si.z);CFN_CAJAS[si.g]=[[-0.15,-1.55,6,0.12,0,2.7],[-0.15,1.55,6,0.12,0,2.7],[-3.1,0,0.12,3.2,0,2.7],[-0.15,0,6.1,3.2,2.6,0.14],[2.95,0,0.16,3,0,2.6]].map(([l,s,w,d,h,alto])=>{const [x,z]=cfinPunto(si,l,s),de=Math.abs(Math.cos(si.a))>0.5,b=addBox(x,y+h,z,de?w:d,alto,de?d:w,"b");return{b,y0:b.y0,y1:b.y1};});}
  CFN_CAJAS.forEach((L,g)=>L.forEach((c,i)=>{const va=si&&si.g===g&&!(i===4&&p.ci&&p.ci.ab);c.b.y0=va?c.y0:-60;c.b.y1=va?c.y1:-59;}));
}

/* ---- parte y termina ---- */
function cfinEmpieza(e){
  const p=cazDe(),a=cazCuerpo(e);if(!p||p.e!==e||a.fin)return;
  a.huye=a.fin=true;p.fase=CAZ_F.final;p.ci={k:0,n:0,av:0,t:0,at:new Map(),ok:false,solo:0,ab:false};
  if(!p.si||p.si.g!==p.g)p.si=cfinSitio(p.quien,p.g);
  p.cola.push({t:"fin",que:"cede"});
}
// lo que le entra en su final: nada, salvo que el suyo lo diga
const cfinGolpe=e=>{const p=cazDe();return p&&p.e===e&&p.ci&&CFIN[p.quien].golpe?.(e,p.ci,CFN[p.quien])||0;};
function cfinCae(e,p){const j=players.find(j=>p.van.has(j.id))||players[0];e.hp=0;killEnemy(e,j);}
const cfinPasa=(ci,k)=>{ci.k=k;ci.t=0;},cfinDice=(p,q,o)=>p.cola.push({t:"fin",que:q,...o});
const CFN_PONE={ariete:arietePoner,ahogado:ahoPoner,tendido:tenPoner,sudario:sudPoner};
// lo lleva hasta (x,z). -1: ya llegó. Si algo lo traba, pasa igual
function cfinVa(e,ci,x,z,vel,dt){
  const a=cazCuerpo(e),d=Math.hypot(x-e.x,z-e.z);let mv=0;
  if(d<0.35)mv=-1;else if(ci.t>9||d<1.2){const s=Math.min(d,vel*dt);e.x+=(x-e.x)/d*s;e.z+=(z-e.z)/d*s;ariEncara(e,Math.atan2(z-e.z,x-e.x),3,dt);mv=vel;}else mv=ariCamina(e,x,z,vel,dt);
  if(a.B){a.B.x=e.x;a.B.z=e.z;a.v=Math.max(0,mv);}return mv;
}
function cfinCorre(e,dt){
  const p=cazDe(),q=cazQuien(e);if(!p||p.e!==e||!p.ci){removeEnemy(e);return 0;}
  const ci=p.ci,a=cazCuerpo(e);
  if(q==="tendido"&&TEN_TRANSITO.includes(a.acc))return false; // termina el salto que traía
  if(!a.quedo){a.quedo=true;if(q==="ahogado")ahoSuelta(e,"anda");else if(q==="tendido"){a.ruta=[];tenSuelta(e,"anda");a.sup=0;a.B.y=groundYAt(e.x,e.z);}else if(q==="sudario")sudSuelta(e,"anda");else if(q==="ariete")arietePoner(e,"anda");}
  ci.t+=dt;ci.solo=players.some(j=>ahoSirve(j)&&Math.hypot(j.st.x-e.x,j.st.z-e.z)<CFN.lejos)?0:ci.solo+dt;
  for(const id of ci.at.keys())if(!players.some(j=>j.id===id&&cfinLlega(p,j)))ci.at.delete(id);
  if(ci.solo>CFN.abandona){cfinCae(e,p);return true;}
  const mv=CFIN[q].paso(e,ci,p,dt,CFN[q])||0;return q==="tendido"||q==="sudario"?true:Math.max(0,mv);
}
// ¿j alcanza lo que hay que tocar?
function cfinLlega(p,j){const D=CFN[p.quien],[x,z]=CFIN[p.quien].punto(p.si,D);return ahoSirve(j)&&Math.hypot(x-j.st.x,z-j.st.z)<D.r+MIS_.cerca&&Math.abs(j.st.y-groundYAt(x,z))<MIS_.alto;}
function cfinUsar(p,j,que,dato){
  const ci=p.ci;if(p.fase!==CAZ_F.final||!ci)return null;
  if(que==="suelta"){ci.at.delete(j.id);return null;}
  return j.st.inmovil||!cfinLlega(p,j)?null:CFIN[p.quien].usa(ci,p,j,que,CFN[p.quien],dato);
}
const cfinToma=(ci,j,v=1)=>{if(!ci.at.has(j.id))ci.at.set(j.id,v);return null;};
const cfinMira=(e,si,dt)=>ariEncara(e,si.a+Math.PI,3,dt); // de cara a lo suyo

const CFIN={
  ariete:{ // k: 0 toma distancia · 1 se agazapa · 2 embiste · 3 aturdido · 4 quieto ante la puerta rota. ci.j: a quién embiste (sin él, a la puerta)
    punto:(si,C)=>cfinPunto(si,C.frente-2),
    paso(e,ci,p,dt,C){
      const si=p.si,a=e.ari,R=ariRitmo(a),E=ARI.embestida,pone=k=>{cfinPasa(ci,k);arietePoner(e,k===1?"apunta":k===3?"aturdido":"anda");};
      ci.pega=(ci.pega??1)-dt;
      if(a.acc==="combo"){ci.t-=dt;return ARI_SIGUE.combo(e,dt,null,R)||0;}
      if(ci.k===0){
        const q=ci.pega<=0&&players.find(j=>ahoSirve(j)&&j.st.y<2.4&&Math.hypot(j.st.x-e.x,j.st.z-e.z)<ARI.combo.cerca);if(q){ci.pega=C.pega;ariEmpieza(e,"combo",q);return 0;} // al que se le arrima, le pega
        if(a.acc!=="anda")arietePoner(e,"anda");const mv=cfinVa(e,ci,...cfinPunto(si,ci.ab?C.frente:si.l),C.vel,dt);if(mv<0)pone(ci.ab?4:1);return Math.max(0,mv);
      }
      if(ci.k===1){
        if(a.acc==="apunta"){
          const [x,z]=ci.j?[ci.j.st.x,ci.j.st.z]:cfinPunto(si,C.frente),ang=Math.atan2(z-e.z,x-e.x),f=ariEncara(e,ang,ARI.giro*2.4,dt);if(ci.t<C.apunta||f>0.06&&ci.t<4)return 0;
          a.dir=ang;a.rec=0;[a.len,a.choca]=ci.j?ariBarre(e,ang,E.largo*0.7):[Math.hypot(x-e.x,z-e.z),true];
          a.o={x:e.x,z:e.z,a:ang,len:a.len,w:E.ancho,wind:E.aviso/R,v:E.vel,frena:a.choca?0:Math.min(E.frena,a.len*0.35)};ZA.franja(e,a.o);arietePoner(e,"planta");
        }else{ariEncara(e,a.dir,4,dt);if(a.t>=a.o.wind){a.dados.clear();cfinPasa(ci,2);arietePoner(e,"carga");}}
        return 0;
      }
      if(ci.k===2){
        const va=ariAvance(a.o,a.t),d=va-a.rec;a.rec=va;e.x+=Math.cos(a.dir)*d;e.z+=Math.sin(a.dir)*d;ariArrolla(e,d+0.6,e.r+0.9,E.ancho+0.2,ariDano(e,E.dano),E.empuje,9);
        if(a.rec>=a.len-0.01){
          if(ci.j){ci.j=null;pone(3);}
          else{ci.n++;ci.av=ci.n/C.golpes;ci.ab=ci.n>=C.golpes;cfinDice(p,ci.ab?"abre":"topa",{n:ci.n});pone(ci.ab?4:3);}
        }
        return d/dt;
      }
      if(ci.k===3){if(ci.t>=C.topa)pone(0);return 0;}
      cfinMira(e,si,dt);if(ci.t>=C.mira&&ci.t-dt<C.mira)cfinDice(p,"vacio");
      if(ci.t>=C.quieto){const q=players.filter(ahoSirve).sort((p,q)=>Math.hypot(p.st.x-e.x,p.st.z-e.z)-Math.hypot(q.st.x-e.x,q.st.z-e.z))[0];if(q&&Math.hypot(q.st.x-e.x,q.st.z-e.z)<CFN.lejos){ci.j=q;cfinDice(p,"otra");pone(1);}}
      return 0;
    },
    golpe:(e,ci,C)=>ci.k===4&&ci.t>=C.mira?e.hp+1:0, // el último golpe: solo cuando ya no le queda puerta que romper
    usa:()=>null
  },
  ahogado:{
    punto:si=>[si.x,si.z],
    paso(e,ci,p,dt,C){
      if(ci.k===0){const mv=cfinVa(e,ci,...cfinPunto(p.si,C.frente),C.vel,dt);if(mv>=0)return mv;cfinPasa(ci,1);ahoPoner(e,"yace");return 0;}
      cfinMira(e,p.si,dt);
      if(ci.k<3&&ci.t%C.cada>=C.silba&&(ci.t-dt)%C.cada<C.silba){ci.ok=false;cfinDice(p,"silba");}
      if(ci.k===1){if(ci.at.size)ci.av=Math.min(1,ci.av+dt*ci.at.size**0.6/C.llena);if(ci.av>=1){cfinPasa(ci,2);ci.at.clear();ci.ok=true;cfinDice(p,"lleno");}}
      else if(ci.k===2){if(ci.n>=C.veces){cfinPasa(ci,3);cfinDice(p,"perro");}}
      else if(ci.t>=C.perro)cfinCae(e,p);
      return 0;
    },
    usa(ci,p,j,que,C){
      if(ci.k===1&&que==="toma")return cfinToma(ci,j);
      if(ci.k!==2||que!=="toca")return null;
      const u=ci.t%C.cada;if(ci.ok||u<C.pausa[0]||u>C.pausa[1])return{t:"fin",que:"espera",j};
      ci.ok=true;ci.n++;return{t:"fin",que:"responde",j,n:ci.n};
    }
  },
  tendido:{
    punto:si=>[si.x,si.z],
    paso(e,ci,p,dt,C){
      if(ci.k===0){const mv=cfinVa(e,ci,...cfinPunto(p.si,C.frente),C.vel,dt);if(mv>=0)return mv;cfinPasa(ci,1);tenPoner(e,"sostiene");return 0;}
      cfinMira(e,p.si,dt);
      if(ci.k===1){
        const s=C.cuenta[ci.n];for(let i=1;i<4;i++)if(ci.t>=1.2+s*i&&ci.t-dt<1.2+s*i)cfinDice(p,"cuenta",{n:i});
        if(ci.t>=1.2+s*3+C.sigue){ci.t=0;ci.ok=false;}
      }else if(ci.t>=C.luz)cfinCae(e,p);
      return 0;
    },
    usa(ci,p,j,que,C){
      if(ci.k!==1||que!=="toca"||ci.ok)return null;const d=ci.t-1.2-C.cuenta[ci.n]*3;
      if(d<-C.antes||d>C.tras){ci.ok=true;ci.t=Math.max(ci.t,1.2+C.cuenta[ci.n]*3);return{t:"fin",que:"chispa",j};} // antes o después: chispazo, y cuenta de nuevo
      ci.n++;if(ci.n>=C.cuenta.length){cfinPasa(ci,2);return{t:"fin",que:"luz",j,n:ci.n};}
      ci.t=0;return{t:"fin",que:"prende",j,n:ci.n};
    }
  },
  sudario:{
    punto:si=>[si.x,si.z],
    paso(e,ci,p,dt,C){
      if(ci.k===0){const mv=cfinVa(e,ci,p.si.x,p.si.z,C.vel,dt);if(mv>=0)return mv;cfinPasa(ci,1);sudPoner(e,"lee");return 0;}
      ariEncara(e,p.si.a,2,dt);if(ci.k===2&&ci.t>=C.luto)cfinCae(e,p);return 0;
    },
    usa(ci,p,j,que,C){if(ci.k!==1||que!=="toca"||ci.t<C.cada)return null;ci.t=0;ci.n++;if(ci.n>=C.nombres.length)cfinPasa(ci,2);return{t:"fin",que:"nombre",j,n:ci.n};}
  }
};
