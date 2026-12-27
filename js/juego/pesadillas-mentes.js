/* Metrorunners · js/juego/pesadillas-mentes.js — qué hace cada Pesadilla (lo común está en pesadillas.js).
   apretados  tres pasajeros en uno; echan las cabezas atrás (frenada) y empujan: arrastran y aplastan contra el muro. Sin la cabeza del medio se parten en dos
   atrasado   patea dos veces el suelo y corre derecho; frena mal: si choca queda aturdido (daño ×2). Al derrapar gira el maletín
   balon      lento; tirita, silba y abraza. Al morir revienta a 6 m. Un tiro a la válvula desde lejos lo manda a volar
   sirena     vigila desde techos y plazas; alza los brazos, se estira y grita: llama a todas a 80 m y bota a los que estén a menos de 8 m
   dearriba   pegado al cielo raso; cae polvo y después él, sobre el último del grupo: lo inmoviliza y lo arrastra (forcejear: saltar varias veces)
   jauria     rodean; se callan, bajan la cabeza y muerden juntos: tres mordidas seguidas botan. Muerto el de la cadena, huyen
   polillas   van a la luz (linternas y focos, que apagan); toman forma de persona y envuelven. Sin linterna te pierden; un escopetazo las dispersa
   manoteo    suenan monedas, roba una cosa de la mochila y huye por los techos; si lo matan, vuelve lo robado
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const pesHacia=(e,st)=>Math.atan2(st.z-e.z,st.x-e.x);
const pesEmpieza=(e,acc,j)=>{e.obj=j;e.pes.dir=pesHacia(e,j.st);pesPoner(e,acc);return true;};
const pesEspera=acc=>(e,a,dt,C)=>{const v=pesQuieta(e,dt);if(a.t>=C[acc])pesListo(e);return v;};

/* ================= Los Apretados ================= */
PES_ES.apretados={
  nace(e,a){const v=e.max*PES_T.apretados.cabeza;a.cab=[v,v,v];a.x=[0,7|(simRnd()*120|0)<<3];}, // x: [mitad (0 entero, 1 izquierda, 2 derecha), cabezas vivas en 3 bits + el número que decide su pinta]
  // en grupo forman un muro: cada uno toma su lugar en una fila de frente al objetivo
  busca(e,a,j,d,C,dt){
    if((a.filaT=(a.filaT??0)-dt)<=0){a.filaT=0.5;const L=enemies.filter(o=>o.jx==="apretados"&&o.obj===j&&o.prov>0&&pesD(o,e)<14).sort((p,q)=>p.id-q.id);a.fila=(L.indexOf(e)-(L.length-1)/2)*C.fila;}
    if(d<2.4)return null;const g=pesHacia(e,j.st);return[j.st.x-Math.sin(g)*(a.fila||0),j.st.z+Math.cos(g)*(a.fila||0),a.x[0]?0.6:1];
  },
  ataca:(e,a,j,d,C)=>d<C.llega&&pesEmpieza(e,"frenada",j),
  golpe(e,a,dmg,z,j,C){
    if(!z)return dmg;const n=dmg*C.debil;if(!(a.x[1]&1<<z-1))return dmg;
    if((a.cab[z-1]-=n)>0||n>=e.hp)return n;
    a.x[1]&=~(1<<z-1);
    if(!a.x[0]&&z===2&&(a.x[1]&7)===5){const pinta=a.x[1]&~7; // sin el del medio no queda nada que los una
      const v=e.max*C.mitadVida,o=spawnZombieAt("apretados",e.x,e.z,{lvl:e.lvl,owner:e.camp?null:e,camp:e.camp,y:e.y,forzar:true}),c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y);
      for(const [q,m,l] of [[e,1,-1],[o,2,1]]){Object.assign(q,{hp:v+(q===e?n:0),max:v,r:0.45,blanco:0.5,prov:12,stun:0.5,xpMul:C.xp/2});q.pes.x=[m,(m===1?1:4)|pinta];q.x+=c*l*0.5;q.z-=s*l*0.5;q.pes.cab=[v,v,v];q.pes.pausa=1.6;}
      o.g.rotation.y=e.g.rotation.y;o.obj=e.obj;o.lastX=e.lastX;o.lastZ=e.lastZ;pesPoner(e,"recupera");pesPoner(o,"recupera");
    }else if(!(a.x[1]&7))return e.hp+1;
    return n;
  },zona:true
};
PES_HACE.apretados={
  frenada(e,a,dt,C){if(a.t<C.frenada*0.7&&e.obj)a.dir=pesHacia(e,e.obj.st);const v=pesQuieta(e,dt,a.dir,2.4);if(a.t>=C.frenada){a.dir=-e.g.rotation.y-Math.PI/2;pesPoner(e,"empujon");a.ya=new Map();}return v;},
  empujon(e,a,dt,C){
    const c=Math.cos(a.dir),s=Math.sin(a.dir),k=a.x[0]?0.7:1,V=C.empujaVel*k*(1-0.5*a.t/C.empuja),q=pesMueve(e,c*V,s*V,dt);
    for(const j of pesAlFrente(e,a.dir,C.r+0.9,C.r+0.35)){
      const st=j.st,ya=a.ya.get(j);if(!ya){if(!pesPega(e,j,C.dano*k))continue;a.ya.set(j,1);}
      if(j.npc)continue;st.vx=c*V*1.05;st.vz=s*V*1.05; // lo lleva por delante
      if(ya===1&&pointInBox(st.x+c*0.55,st.y+1,st.z+s*0.55,0.1)){a.ya.set(j,2);pesAbre(st);pesPega(e,j,C.aplasta*k);st.shake=0.6;}
    }
    if(a.t>=C.empuja||q<0.2&&a.t>0.15)pesPoner(e,"recupera");return V;
  },
  recupera:pesEspera("recupera")
};

/* ================= El Atrasado ================= */
PES_ES.atrasado={
  ataca:(e,a,j,d,C)=>d<C.llega&&pesEmpieza(e,"maletin",j),
  lejos:(e,a,j,d,C)=>d>C.desde&&d<C.largo-3&&Math.abs(j.st.y-e.y)<3&&pesEmpieza(e,"patea",j),
  golpe:(e,a,dmg,z,j,C)=>a.acc==="aturdido"?dmg*C.aturdidoMul:dmg
};
PES_HACE.atrasado={
  patea(e,a,dt,C){const st=e.obj&&e.obj.st;if(st&&a.t<C.patea*0.8)a.dir=ariAdelanta(e,st,0.35);pesQuieta(e,dt,a.dir,6);if(a.t>=C.patea){a.dir=-e.g.rotation.y-Math.PI/2;a.rec=0;pesPoner(e,"carga");a.ya=new Set();}return 0;},
  carga(e,a,dt,C){
    const c=Math.cos(a.dir),s=Math.sin(a.dir),V=C.carga*Math.min(1,0.4+a.t*2.5),k=pesMueve(e,c*V,s*V,dt);a.rec+=V*k*dt;
    for(const j of pesAlFrente(e,a.dir,1.3,0.9))if(!a.ya.has(j)&&pesPega(e,j,C.dano*0.8,9,4))a.ya.add(j);
    if(k<0.45&&a.t>0.1){pesPoner(e,"aturdido");return 0;} // poste, reja o muro
    const st=e.obj&&e.obj.st,pasó=st&&(st.x-e.x)*c+(st.z-e.z)*s<-1.5;
    if(a.rec>=C.largo||pasó||a.ya.size&&a.t>0.5)pesPoner(e,"derrapa");
    return V;
  },
  derrapa(e,a,dt,C){ // sigue de largo mientras gira y barre con el maletín
    const V=C.carga*0.8*Math.max(0,1-a.t/C.derrapa)**1.5;pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);e.g.rotation.y+=Math.min(1,1.6*(1-a.t/C.derrapa))*7*dt;
    if(a.t>0.18&&a.t<0.6){a.ya=a.ya||new Set();for(const j of pesBlancos(e.x,e.z,C.llega))if(!a.ya.has(j)&&Math.abs(j.st.y-e.y)<1.6&&pesPega(e,j,C.dano,10,3))a.ya.add(j);}
    if(a.t>=C.derrapa)pesPoner(e,"recupera");return V;
  },
  maletin(e,a,dt,C){ // de cerca: lo levanta y lo deja caer
    if(a.t<C.maletin*0.75&&e.obj)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir,5);
    if(a.t>=C.maletin&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,a.dir,C.llega,1.1))pesPega(e,j,C.dano,7);}
    if(a.t>=C.maletin+0.5)pesListo(e);return 0;
  },
  aturdido:(e,a,dt,C)=>{pesQuieta(e,dt);if(a.t>=C.aturde)pesListo(e);return 0;},
  recupera:pesEspera("recupera")
};

/* ================= El Balón ================= */
// explosión: la ven todos; el daño lo pone quien lleva la partida
ZA.estalla=o=>{
  if(!SIN_DIBUJO)pesEstalla(o);
  if(enRed)return null;
  for(const j of pesBlancos(o.x,o.z,o.r)){const st=j.st,d=Math.hypot(st.x-o.x,st.y+1-o.y,st.z-o.z);if(d>o.r||!j.npc&&st.dashT>0||golpeTapado(o.x,o.y,o.z,st))continue;
    if(!j.npc)pesAbre(st);danoDe(o);hurt(Math.round(o.dmg*(1-0.6*d/o.r)),j);if(!j.npc&&st.hp>0){const q=Math.hypot(st.x-o.x,st.z-o.z)||1;st.vx+=(st.x-o.x)/q*11;st.vz+=(st.z-o.z)/q*11;st.vy=Math.max(st.vy,6);}}
  for(const q of enemies.slice())if(q.pes&&q.hp>0){const d=Math.hypot(q.x-o.x,q.y+(q.air||0)+q.h*0.5-o.y,q.z-o.z);if(d<o.r)hitEnemy(q,o.dmg*2.2*(1-0.6*d/o.r),q.x-o.x,q.z-o.z,9,0.6,players[0]);}
  return null;
};
function pesRevienta(e,a,C){const j=a.mata;e.hp=0;ZA.estalla({x:e.x,y:e.y+(e.air||0)+1.1,z:e.z,r:C.radio,dmg:pesDano(e,C.explota)});killEnemy(e,players.includes(j)||j&&j.npc?j:players[0]);}
PES_ES.balon={
  nace(e,a,C){a.val=e.max*C.valvula;},
  ataca:(e,a,j,d,C)=>d<C.llega+0.6&&pesEmpieza(e,"silba",j),
  golpe(e,a,dmg,z,j,C){
    if(a.acc==="revienta"||a.acc==="cohete")return 0;
    if(z===1&&pesD(j.st,e)>C.desde&&(a.val-=dmg)<=0){a.mata=j;a.dir=pesHacia(e,j.st)+Math.PI+simRR(-0.7,0.7);e.prov=12;pesPoner(e,"cohete");return 0;}
    if(dmg*(z?C.debil:1)>=e.hp){a.mata=j;pesPoner(e,"revienta");return 0;}
    return dmg;
  }
};
PES_HACE.balon={
  silba(e,a,dt,C){ // se acerca despacio con los brazos abiertos
    const st=e.obj&&e.obj.st;if(st)a.dir=pesHacia(e,st);let v=0;
    if(st&&pesD(st,e)>C.r+0.5)v=pesCamina(e,st.x,st.z,C.vel*0.8,dt);else pesQuieta(e,dt,a.dir);
    if(a.t>=C.silba){const q=pesAlFrente(e,-e.g.rotation.y-Math.PI/2,C.llega,1.4).filter(j=>!habLibre(j))[0];pesPoner(e,q?"abraza":"recupera");a.preso=q||null;a.pica=0;}return v;
  },
  abraza(e,a,dt,C){
    const q=a.preso;pesQuieta(e,dt);if(!q||!pesSirve(q)||habLibre(q)||!q.npc&&!players.includes(q)||!q.npc&&q.st.dashT>0&&a.t<0.1){a.preso=null;pesPoner(e,"recupera");return 0;}
    if((a.pica-=dt)<=0){a.pica=0.5;if(!q.npc)pesAbre(q.st);hurt(pesDano(e,C.dano),q);}
    if(!q.npc){const s=q.st,c=Math.cos(e.g.rotation.y),w=Math.sin(e.g.rotation.y),d=C.r+0.35;if(!pointInBox(e.x-w*d,s.y+0.9,e.z-c*d,0.3)){s.x=e.x-w*d;s.z=e.z-c*d;}s.agT=0.12;
      if(s.zafa){s.zafa=false;a.forc=(a.forc||0)+1;}}
    if(a.t>=C.abraza||a.forc>=4){a.forc=0;a.preso=null;if(!q.npc){q.st.agT=0;pesPega(e,q,0.2,8,3);}pesPoner(e,"recupera");}return 0;
  },
  recupera(e,a,dt){pesQuieta(e,dt);if(a.t>=1)pesListo(e);return 0;},
  revienta(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.revienta)pesRevienta(e,a,C);return 0;},
  cohete(e,a,dt,C){ // sale disparado por la válvula, dando vueltas, y revienta en el aire
    const V=5+a.t*6,x=e.x+Math.cos(a.dir)*V*dt,z=e.z+Math.sin(a.dir)*V*dt;e.air=(e.air||0)+(4+a.t*7)*dt;a.dir+=Math.sin(a.t*5)*2.2*dt;
    if(!pointInBox(x,e.y+e.air+1,z,0.4)){e.x=clamp(x,WX0+4,WX1-4);e.z=clamp(z,WZ0+4,WZ1-4);}else if(a.t>0.25)a.t=C.vuela;
    e.g.rotation.y+=9*dt;if(a.t>=C.vuela)pesRevienta(e,a,C);return 0;
  }
};

/* ================= La Sirena ================= */
PES_ES.sirena={
  nace(e,a,C){ // en la azotea más cercana, si hay
    a.x=[0,0];if(e.y>9||simRnd()>C.techo)return;const L=[];
    for(const b of qBoxes(e.x-28,e.x+28,e.z-28,e.z+28)){const h=b.y1-e.y;if(b.tag==="f"||h<4.5||h>17||b.x1-b.x0<3||b.z1-b.z0<3)continue;
      const x=clamp(e.x,b.x0+1,b.x1-1),z=clamp(e.z,b.z0+1,b.z1-1);if(Math.hypot(x-e.x,z-e.z)<28&&pesAlto(x,z,99)<b.y1+0.1&&!pointInBox(x,b.y1+1.4,z,0.5))L.push([x,z,b.y1]);}
    if(!L.length)return;const q=L[simRnd()*L.length|0];e.x=q[0];e.z=q[1];e.y=groundYAt(e.x,e.z);e.air=q[2]-e.y;a.x[0]=1;e.home={x:e.x,z:e.z};pesPoner(e,"vigila");
  },
  lejos:(e,a,j,d,C)=>d<C.alcance&&pesEmpieza(e,"alza",j),
  busca(e,a,j,d){const g=pesHacia(e,j.st);return d<9?[e.x-Math.cos(g)*4,e.z-Math.sin(g)*4,0.8,g]:d<18?[e.x-Math.sin(g)*3,e.z+Math.cos(g)*3,0.35,g]:null;}, // guarda distancia
  golpe:(e,a,dmg,z,j,C)=>z&&(a.acc==="alza"||a.acc==="grita")?dmg*C.debil:z?dmg*1.4:dmg,zona:true
};
PES_HACE.sirena={
  vigila(e,a,dt,C){ // quieta en el borde, mirando de lado a lado
    const caza=pesSabe(e);e.state="chase";if(OBJ.seen&&a.pausa<=0&&OBJ.d<C.alcance){a.pausa=simRR(...C.pausa);pesEmpieza(e,"alza",OBJ.j);return 0;}
    ariEncara(e,caza?Math.atan2(e.lastZ-e.z,e.lastX-e.x):a.ang+Math.sin(performance.now()/2600+e.id)*1.1,1.2,dt);return 0;
  },
  alza(e,a,dt,C){if(e.obj)ariEncara(e,pesHacia(e,e.obj.st),2,dt);if(a.t>=C.alza){pesPoner(e,"grita");pesLlama(e.obj?e.obj.st.x:e.x,e.obj?e.obj.st.z:e.z,C.llama);}return 0;},
  grita(e,a,dt,C){
    if(!a.ya){a.ya=1;const y=e.y+(e.air||0);for(const j of pesBlancos(e.x,e.z,30)){const d=pesD(j.st,e);if(!j.npc)j.st.shake=Math.max(j.st.shake||0,0.9*(1-d/34));if(d<C.bota&&Math.abs(j.st.y-y)<4&&pesPega(e,j,C.dano,9,5))pesBota(j,0.7);}}
    if(a.t>=C.grita){a.pausa=simRR(...C.pausa);pesPoner(e,a.x[0]?"vigila":"anda");}return 0;
  }
};

/* ================= El de Arriba ================= */
const pesUltimo=L=>{ // el que va más solo
  if(L.length<2)return L[0];const x=L.reduce((s,j)=>s+j.st.x,0)/L.length,z=L.reduce((s,j)=>s+j.st.z,0)/L.length;return L.slice().sort((p,q)=>Math.hypot(q.st.x-x,q.st.z-z)-Math.hypot(p.st.x-x,p.st.z-z))[0];};
PES_ES.dearriba={
  nace(e,a){a.x=[0,0];const R=e.camp?e.camp.radius+6:5;for(let k=0;k<16;k++){const g=simRnd()*6.283,r=k?simRnd()*R:0,x=e.x+Math.cos(g)*r,z=e.z+Math.sin(g)*r,c=pesCielo(x,z,e.y);if(!c)continue;e.x=x;e.z=z;e.y=groundYAt(x,z,e.y);e.air=c-e.y-e.h;e.home={x,z};pesPoner(e,"techo");return;}},
  ataca:(e,a,j,d,C)=>d<C.llega&&pesEmpieza(e,"zarpa",j),
  lejos(e,a){if(a.enPiso>8&&pesCielo(e.x,e.z,e.y)){a.enPiso=0;pesPoner(e,"trepa");return true;}return false;},
  busca(e,a,j,d,C,dt){a.enPiso=(a.enPiso||0)+dt;return null;},
  golpe(e,a,dmg,z,j,C){if(a.preso&&j!==a.preso&&(a.suelta=(a.suelta||0)+dmg)>e.max*C.suelta)pesSuelta(e,a);else if(a.acc==="techo"||a.acc==="polvo"){a.dir=0;pesPoner(e,"cae");}return dmg;}
};
function pesSuelta(e,a){const q=a.preso;a.preso=null;a.x[0]=0;a.suelta=a.forc=0;if(q&&!q.npc){q.st.agT=0;q.st.zafa=false;q.st.vy=4;q.st.invuln=Math.max(q.st.invuln,0.8);}pesPoner(e,"aterriza");}
PES_HACE.dearriba={
  techo(e,a,dt,C){ // espera; si alguien anda cerca, se desliza por el cielo raso hasta quedarle encima
    e.state="techo";if(a.pausa>0)return 0;const L=pesBlancos(e.x,e.z,11).filter(j=>j.st.y<e.y+e.air&&j.st.y>e.y-1.5);if(!L.length)return 0;
    const j=pesUltimo(L),st=j.st,d=pesD(st,e);e.obj=j;if(d<1.1){pesPoner(e,"polvo");return 0;}
    const g=pesHacia(e,st),x=e.x+Math.cos(g)*C.anda*dt*1.6,z=e.z+Math.sin(g)*C.anda*dt*1.6,c=pesCielo(x,z,e.y);ariEncara(e,g,3,dt);
    if(c&&Math.abs(c-e.y-e.air-e.h)<0.5){e.x=x;e.z=z;e.air=c-e.y-e.h;return C.anda*1.6;}return 0;
  },
  polvo(e,a,dt,C){if(a.t>=C.polvo){a.air0=e.air;pesPoner(e,"cae");}return 0;},
  cae(e,a,dt,C){
    if(a.t-dt<=0.02)a.air0=e.air;const k=Math.min(1,a.t/C.cae);e.air=a.air0*(1-k*k);if(k<1)return 0;e.air=0;
    const L=pesBlancos(e.x,e.z,C.agarra).filter(j=>j.npc||!habLibre(j)&&j.st.dashT<=0&&j.st.y<e.y+1.5),q=L.length&&pesUltimo(L);
    if(q&&q.npc){pesPega(e,q,C.dano*3);pesPoner(e,"aterriza");}
    else if(q&&pesPega(e,q,C.dano)){a.preso=q;a.x[0]=q.id??1;a.forc=a.suelta=0;a.pica=C.muerde;q.st.zafa=false;
      const o=players.filter(j=>j!==q&&pesSirve(j)&&pesD(j.st,e)<40)[0];a.dir=o?Math.atan2(e.z-o.st.z,e.x-o.st.x):simRnd()*6.283;pesPoner(e,"arrastra");}
    else pesPoner(e,"aterriza");return 0;
  },
  arrastra(e,a,dt,C){
    const q=a.preso;if(!q||!players.includes(q)||!pesSirve(q)||habLibre(q)){if(q)q.st.agT=0;a.preso=null;a.x[0]=0;pesPoner(e,"aterriza");return 0;}
    const s=q.st,c=Math.cos(a.dir),w=Math.sin(a.dir),k=pesMueve(e,c*C.lleva,w*C.lleva,dt);if(k<0.4)a.dir+=2.2*dt*(e.id%2?1:-1); // de espaldas hacia lo oscuro
    ariEncara(e,a.dir+Math.PI,4,dt);s.x=e.x-c*0.75;s.z=e.z-w*0.75;s.y=e.y;s.vx=s.vy=s.vz=0;s.agT=0.12;
    if(s.zafa){s.zafa=false;a.forc+=(q.vocacion||q.prog.voc)==="atleta"?3:1;}
    if((a.pica-=dt)<=0){a.pica=C.muerde;pesAbre(s);muerde(pesDano(e,C.dano),q,"mordida");}
    if(a.forc>=C.forcejeo||a.t>=C.dura)pesSuelta(e,a);return C.lleva*k;
  },
  aterriza(e,a,dt,C){pesQuieta(e,dt);a.enPiso=0;if(a.t>=C.aterriza)pesListo(e);return 0;},
  zarpa(e,a,dt,C){if(a.t<0.6&&e.obj)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir);if(a.t>=C.zarpa&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,a.dir,C.llega+0.2,0.9))pesPega(e,j,C.dano*1.6,5);}if(a.t>=C.zarpa+0.35)pesListo(e);return 0;},
  trepa(e,a,dt){const c=pesCielo(e.x,e.z,e.y);if(!c){e.air=0;pesPoner(e,"anda");return 0;}e.air=Math.min(c-e.y-e.h,e.air+5*dt);if(e.air>=c-e.y-e.h-0.01){a.pausa=2.5;pesPoner(e,"techo");}return 1;}
};

/* ================= La Jauría ================= */
const pesManada=e=>{const l=e.owner||e;return enemies.filter(o=>o.jx==="jauria"&&(o===l||o.owner===l));};
PES_ES.jauria={
  nace(e,a,C){
    a.x=[e.owner?0:1,0];a.lug=simRnd()*6.283;if(e.owner)return; // el que manda trae a los demás
    e.max=e.hp=Math.round(e.max*1.9);const n=C.manada[0]+(simRnd()*(C.manada[1]-C.manada[0]+1)|0);
    for(let i=0;i<n;i++)for(let k=0;k<5;k++){const g=i/n*6.283+simRR(-0.3,0.3),o=spawnZombieAt("jauria",e.x+Math.cos(g)*simRR(1.3,2.4+k),e.z+Math.sin(g)*simRR(1.3,2.4+k),{lvl:e.lvl,owner:e,y:e.y});
      if(o){o.leash=e.leash;o.pes.lug=(i+1)/(n+1)*6.283;o.slotM=i+1;break;}}
    a.lug=0;
  },
  // cerco: uno amaga de frente (el de la cadena) y los demás se abren por los lados
  busca(e,a,j,d,C){
    if(d>C.cerco*2.2)return null;const l=e.owner&&enemies.includes(e.owner)?e.owner:e,g=Math.atan2(l.z-j.st.z,l.x-j.st.x)+a.lug,am=a.lug?0:Math.sin(performance.now()/420)*1.5;
    const R=C.cerco-am,x=j.st.x+Math.cos(g)*R,z=j.st.z+Math.sin(g)*R;return[x,z,Math.hypot(x-e.x,z-e.z)>1.5?1:0.45,pesHacia(e,j.st)];
  },
  lejos(e,a,j,d,C){ // solo el que manda da la señal
    if(e.owner&&enemies.includes(e.owner)||d>C.cerco*1.9)return false;
    for(const o of pesManada(e))if(o.hp>0&&(o.pes.acc==="anda"||o.pes.acc==="recupera")&&pesD(j.st,o)<C.cerco*2)pesEmpieza(o,"agacha",j);return true;
  },
  muere(e,a){if(e.owner)return;for(const o of enemies)if(o.owner===e){o.owner=null;o.pes.susto=1;pesPoner(o,"huye");}}
};
PES_HACE.jauria={
  agacha(e,a,dt,C){if(e.obj)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir);if(a.t>=C.agacha+(e.id%3)*0.05){if(e.obj)a.dir=ariAdelanta(e,e.obj.st,0.15);pesPoner(e,"salta");}return 0;},
  salta(e,a,dt,C){
    const V=C.saltaVel;pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);e.air=Math.sin(Math.min(1,a.t/C.salta)*Math.PI)*0.75;
    if(!a.ya)for(const j of pesBlancos(e.x,e.z,1.15)){if(Math.abs(j.st.y-e.y-e.air)>1.6)continue;a.ya=1;if(!pesMuerde(e,j,C))break;break;}
    if(a.t>=C.salta){e.air=0;pesPoner(e,"recupera");}return V;
  },
  recupera:pesEspera("recupera"),
  huye(e,a,dt,C){const q=players.reduce((b,j)=>!b||pesD(j.st,e)<pesD(b.st,e)?j:b,null),d=q?pesD(q.st,e):99;if(a.t>C.huye||d>48){removeEnemy(e);return 0;}
    const g=q?pesHacia(e,q.st)+Math.PI+(a.lug-3)*0.25:0;return pesCamina(e,e.x+Math.cos(g)*6,e.z+Math.sin(g)*6,C.vel*1.25,dt);}
};
// las mordidas de la manada llegan juntas: no las frena la invulnerabilidad corta entre golpes
function pesMuerde(e,j,C){
  const st=j.st,t=performance.now()/1000;if(!j.npc){if(st.dashT>0)return false;const M=st.mord||(st.mord=[]);while(M.length&&t-M[0]>C.bota)M.shift();if(M.length)pesAbre(st);M.push(t);}
  if(!pesPega(e,j,C.dano,2))return false;
  if(!j.npc&&st.mord.length>=3){st.mord.length=0;pesBota(j,0.8);}return true;
}

/* ================= Las Polillas del Apagón ================= */
const pesLuz=j=>!j.npc&&!(SIN_DIBUJO||j!==players[0]?j.sinLuz:!LINT.on); // ¿lleva la linterna prendida?
function pesVuela(e,x,z,vel,dt){if(Math.hypot(x-e.x,z-e.z)>1)[x,z]=pesRumbo(e,x,z,dt);const g=Math.atan2(z-e.z,x-e.x),d=Math.hypot(x-e.x,z-e.z),v=Math.min(vel,d/Math.max(dt,1e-3));
  const nx=e.x+Math.cos(g)*v*dt,nz=e.z+Math.sin(g)*v*dt;if(!pointInBox(nx,e.y+1.6,e.z,0.15))e.x=nx;if(!pointInBox(e.x,e.y+1.6,nz,0.15))e.z=nz;e.y=groundYAt(e.x,e.z,e.y);if(d>0.5)ariEncara(e,g,5,dt);return v;}
PES_ES.polillas={
  golpe(e,a,dmg,z,j,C,kb){ // una bala mata a pocas; algo que abarque las dispersa
    if(dmg>=C.dispersa||(kb||0)<=0.02){if(a.acc!=="dispersa"&&dmg>=C.dispersa)pesPoner(e,"dispersa");return dmg;}return dmg*C.bala;}
};
PES_HACE.polillas={
  anda(e,a,dt,C){
    e.state="chase";if((a.luzT=(a.luzT??0)-dt)<=0){a.luzT=simRR(2,3.5);a.foco=null;let b=45;for(const l of LS){if(l.in||l.y>14)continue;const d=Math.hypot(l.x-e.x,l.z-e.z)+Math.hypot(l.x-e.home.x,l.z-e.home.z)*0.5;if(d<b){b=d;a.foco=l;}}}
    const osc=pesNoche()>C.noche||pesCielo(e.x,e.z,e.y)>0;let j=null,bd=C.ver;
    if(osc&&a.pausa<=0)for(const q of players){const d=pesD(q.st,e);if(d<bd&&pesSirve(q)&&(pesLuz(q)||d<2)&&!tapado(e.x,e.y+1.6,e.z,q.st.x,q.st.y+1.2,q.st.z)){bd=d;j=q;}}
    if(j){e.obj=j;e.prov=3;const fl=a.ult==="forma"&&a.moneda;if(bd<(fl?10:5)){a.ult=fl?"junta":"forma";a.moneda=simRnd()<0.6;a.rep=0;pesEmpieza(e,a.ult,j);return 0;} // abrazo o flecha (pesadillas-ataques.js)
      return pesVuela(e,j.st.x,j.st.z,C.vel,dt);}
    const f=a.foco||e.home,g=performance.now()/2300+e.id;return pesVuela(e,f.x+Math.cos(g)*1.2,f.z+Math.sin(g)*1.2,C.anda,dt);
  },
  forma(e,a,dt,C){if(e.obj)ariEncara(e,pesHacia(e,e.obj.st),6,dt);if(a.t>=C.forma){a.pica=0;a.sin=0;pesPoner(e,"envuelve");}return 0;},
  envuelve(e,a,dt,C){
    const j=e.obj,st=j&&j.st;if(!st||!pesSirve(j)||a.t>C.envuelve||(a.sin=pesLuz(j)?0:(a.sin||0)+dt)>C.olvida){pesListo(e);return 0;}
    const v=pesVuela(e,st.x,st.z,C.vel*1.1,dt);if(pesD(st,e)<C.cerca&&Math.abs(st.y-e.y)<2.2&&(a.pica-=dt)<=0){a.pica=C.cada;const i=st.invuln;if(st.dashT<=0){pesAbre(st);muerde(pesDano(e,C.dano),j,"enjambre");st.invuln=Math.max(0,i);}}return v;
  },
  dispersa(e,a,dt,C){if(a.t>=C.suelta)pesListo(e);return 0;}
};

/* ================= El Manoteo ================= */
const PES_ROBO=new Map(); // en el PC del jugador: enemigo → [id, cuánto] de lo que se llevó
const PES_QUIERE=["medkit","cartucho","b9","c12","energy","scrap"];
ZA.robo=(e,o)=>{
  if(SIN_DIBUJO||enRed&&o.j!==red.id)return null;const b=enMano();if(!b)return null;
  const L=[...new Set([...PES_QUIERE,...Object.keys(CONFIG.municion)])].filter(id=>b.items[id]&&b.quantity(id)>0);if(!L.length)return null;
  const id=L[o.s%Math.min(3,L.length)],n=Math.min(b.quantity(id),CONFIG.municion[id]?12:1);b.soltar(id,n);
  const p=PES_ROBO.get(e.id);PES_ROBO.set(e.id,p&&p[0]===id?[id,p[1]+n]:[id,n]);toast("TE ROBÓ: "+b.items[id].name.toUpperCase()+(n>1?" ×"+n:""),"#ffad95");sfx("monedas",{v:1,en:e});return null;
};
// al morir devuelve lo robado y deja algo más
function pesDevuelve(e){const q=PES_ROBO.get(e.id),b=enMano();if(!q||!b)return;PES_ROBO.delete(e.id);recogido([...darBotin(b,{[q[0]]:q[1]}),...darBotin(b,{scrap:3})]);sfx("recoge");}
PES_ES.manoteo={
  nace(e,a){a.x=[0,0];},
  ataca:(e,a,j,d)=>d<6&&pesEmpieza(e,"tintinea",j),
  muere(e){if(!SIN_DIBUJO)pesDevuelve(e);}
};
// anda por encima de todo: trepa lo que tenga delante y baja corriendo. Devuelve la velocidad
function pesTrepaTodo(e,a,ang,vel,dt,C){
  const x=clamp(e.x+Math.cos(ang)*vel*dt,WX0+4,WX1-4),z=clamp(e.z+Math.sin(ang)*vel*dt,WZ0+4,WZ1-4),cur=e.y+e.air,alto=pesAlto(x+Math.cos(ang)*0.3,z+Math.sin(ang)*0.3,cur);
  const cielo=pesCielo(e.x,e.z,e.y);if(alto-e.y>C.altoMax||cielo&&alto>cielo-0.4){a.dir+=1.4;return 0;} // bajo techo no trepa el muro: saldría por el piso de arriba
  let y=cur;if(alto>cur+0.35){y=Math.min(alto,cur+C.sube*dt);a.x[1]=1;}else{e.x=x;e.z=z;a.x[1]=0;const p=pesAlto(x,z,cur);y=cur>p?Math.max(p,cur-9*dt):p;}
  e.y=cuerpoSuelo(e.x,e.z,y,cuerpoPie(e),0.05);e.air=Math.max(0,y-e.y);ariEncara(e,ang,9,dt);return vel; // el piso que tenga debajo: con el de la calle, huyendo de un piso alto aparecía abajo
}
PES_HACE.manoteo={
  tintinea(e,a,dt,C){const st=e.obj&&e.obj.st;if(!st){pesListo(e);return 0;}a.dir=pesHacia(e,st);const v=pesD(st,e)>2.6?pesCamina(e,st.x,st.z,C.vel*0.7,dt):pesQuieta(e,dt,a.dir);if(a.t>=C.tintinea){if(pesD(st,e)<4.5)pesPoner(e,"manotea");else pesListo(e);}return v;},
  manotea(e,a,dt,C){
    const V=C.lanza*(1-a.t/C.manotea*0.6);if(e.obj&&a.t<0.12)a.dir=pesHacia(e,e.obj.st);pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);ariEncara(e,a.dir,9,dt);
    if(!a.ya){const j=pesAlFrente(e,a.dir,C.llega,0.9)[0];if(j&&pesPega(e,j,C.dano)){a.ya=1;if(!j.npc){ZA.robo(e,{j:j.id??0,s:simRnd()*60|0});a.x[0]=1;}a.dir=pesHacia(e,j.st)+Math.PI+simRR(-0.6,0.6);pesPoner(e,"huye");return V;}}
    if(a.t>=C.manotea)pesListo(e);return V;
  },
  huye(e,a,dt,C){if(a.t>C.dura||distJugadores(e.x,e.z)>C.lejos){if(distJugadores(e.x,e.z)>25){removeEnemy(e);return 0;}e.y+=e.air;e.air=0;e.enSuelo=false;pesListo(e);return 0;}return pesTrepaTodo(e,a,a.dir,C.huye,dt,C);}
};
