/* Metrorunners · js/juego/intro-cine.js — las tomas de la cinemática de «El filtro» (64 s de escena; en el reloj, unos 87: CONFIG.intro.reloj). Tiempos en segundos de INT.t:
     -10,5 la bengala que cae entre los cinco y los runners que llegan (intro-prologo.js)
     -2,3  desde mis ojos: pasan corriendo, uno me salta por encima, y Elisa llega deslizándose y me sacude      7     la cámara sube: ellos dos, los cuatro disparando en círculo y los cinco jefes
     10,6  me bota el filtro muerto, se saca el suyo y me lo calza: vuelve el color      15,2  desde mis ojos, con su filtro      16,7  la jeringa · 18,45 la alza · 19,2 el mundo se congela y la cámara da la vuelta
     22    me entrega su radio, con Rubén al otro lado               27,2  se para entre ellos y yo           30,2  cada jefe mata a uno de los cuatro (intro-muertes.js)
     51,9  silencio: no queda ninguna luz                            52,1  Elisa prende una bengala y se los lleva      55,3  La Hora Punta la tapa: no se la ve morir     59,1  me paro, el título, y corro
   Las posturas de los dos están en intro-cuerpos.js; bengalas, relámpagos y cosas, en intro-luz.js; los otros cuatro, en intro-cuadrilla.js. Dónde está Elisa desde que se para
   lo dice introElias (intro.js): ellas van al mismo punto en todos los PC. Párpados y sordera, en intro-vista.js. Solo navegador. Script clásico: el orden de index.html importa. */
"use strict";
const INT_PARA=59.1,INT_PINCHA=CT.pincha,INT_CAE=INT_.caen.horapunta.t; // dejo de estar tendido (de ahí manda cineMeParo) · entra la aguja · la alcanzan
const introNom=i=>{const q=INT_RUNNER[introElenco().cuatro[i]][0];return q[0]+q.slice(1).toLowerCase();};
// quién habla va con el nombre delante; sin nombre es Elisa. Las voces, en voces.js (vozCine): si se cambia una frase, hay que grabarla de nuevo
const INT_CINE=[[-10.4,"RUBÉN: «Lo tengo en el dron. Ahí, en el suelo. ¿Lo ven?»"],[-7,"RUBÉN: «Hay cinco cosas enormes entre medio.»"],[-4.25,"ELISA: «Entonces corremos.»"],[-2.6,""],[-2.45,"MANUEL: «¡Ahí está! ¡Formen línea!»"],[-0.65,"ARIEL: «¡Son muchos! ¡Son muchos!»"],[1.5,"GIULIANO: «¡Dispara no más! ¡No los mirí!»"],[3.45,"¡Eh! ¡Eh, mírame! ¡Respira!"],[6.3,""],[7.4,"¡Está vivo! ¡Aguanten la línea!"],[10.2,"Tu filtro está muerto."],[12.6,"Toma el mío. A mí me queda aire para un rato."],[15.9,""],[16.3,"Adrenalina. Esto va a doler."],[19.1,""],[19.6,"Eso. Eso es. Quédate conmigo."],[22.5,()=>"RUBÉN: «Elisa, contesta. ¿Lo encontraste?»"],[24.65,"Toma mi radio. Él te mandó, que él te traiga."],[27.3,"Al metro. No pares por nada."],[29.17,"¡No los dejen pasar!"],[30.74,()=>"¡"+introNom(0)+", al costado!"],[32.1,"MANUEL: «¡Suéltame, mierda! ¡Suéltame!»"],[33.9,()=>"¡"+introNom(0)+"!"],[35.75,"MARÍN: «¡Aguante, Manuel! ¡Ya voy!»"],[37.6,()=>"¡"+introNom(1)+", no! ¡Vuelve!"],[39.5,"MARÍN: «¡No se acerquen! ¡No se acerquen!»"],[42.4,""],[43.2,()=>"¡"+introNom(2)+", atrás tuyo!"],[44.6,"ARIEL: «¡No, no, no! ¡Elisa!»"],[46.35,""],[46.75,"GIULIANO: «Llévatelo, Elisa.»"],[48.1,()=>introNom(3)+"..."],[48.7,""],[53,"¡ACÁ! ¡Mírenme a mí!"],[55.2,""],[56.1,"¡No mires! ¡CORRE!"],[57.9,""],[59.9,()=>"RUBÉN: «Elisa cayó. Escúchame, soy yo.»"],[61,""],[61.9,()=>"RUBÉN: «No la mirí. Corre. Yo te traigo.»"]];
// los gritos sueltos: [s de la escena, quién, cuál]. Suenan encima de lo que digan los demás y cortan lo que él venía diciendo
const INT_GRITOS=[[31.84,"MANUEL",1],[33.05,"MANUEL",2],[33.76,"MANUEL",3],[34.5,"MANUEL",4],[38.6,"MARÍN",1],[40.75,"MARÍN",2],[44.32,"ARIEL",1],[46.1,"ARIEL",2],[48.52,"GIULIANO",1],[48.9,"GIULIANO",2],[49.44,"GIULIANO",3],[55.52,"ELISA",1],[57.7,"ELISA",2]];
const INT_TOMAS=[30.2,37.3,42.9,47.6]; // cuándo parte la toma de cada uno de los cuatro
const introPitch=()=>FP?0:0.22,_iq=new THREE.Quaternion(),_ic=new THREE.Vector3(),_im=new THREE.Vector3(),_iv=new THREE.Vector3(),_iw=new THREE.Vector3();
/* ---- las tomas ---- {de: s en que parte, foco: "el" su cara, "yo", "mano", un número: ese de los cuatro, o m · abre: cuánto se desenfoca lo demás · negro: corte con un golpe de negro
   cam(t,k,E): pone _ic (dónde) y _im (a qué mira) en el escenario O y devuelve [campo, giro, temblor]. k: 0 a 1 en la toma */
const _cS=(v,f,l,y)=>cineS(INT.O,f,l,y,v),INT_OJOS=(f,l,y)=>{cineDe(CUERPO.head,0,0.13,-0.09,_ic);_cS(_im,f,l,y);};
const INT_PLANO=[
  {de:INT_.reloj.de,foco:"caida",abre:2.5,clave:[0.6,0.7,1.3],cam:introCaeCam}, // el dron de Rubén baja entre los cinco y me encuentra
  {de:-4.7,foco:"el",abre:4,clave:[-1.6,0.5,1.4],contra:[9,7,1.7,0xff5a28],cam:introCorrenCam}, // los cinco runners, de frente
  {de:INT_ABRE,foco:"el",abre:7,pov:1,cam(t){ // tendido: mis botas, la arena, y allá al fondo lo que viene. Ella entra corriendo
    const v=suave((t-2.3)/1.1),r=cineRemece(t);INT_OJOS(-6,0.2,2.6);_iv.setFromMatrixPosition(INT.g.el.K.head.matrixWorld);_im.lerp(_iv,(0.82+0.13*suave((t-3.1)/0.6))*v);_im.y+=0.1*v-0.03;return[lerp(74,58,suave(t/6)),0.13+0.05*Math.sin(t*0.8)+0.05*r,0.004+0.012*Math.abs(r)];}},
  {de:7,foco:"el",abre:3,negro:1,cam(t,k){ // de mi mano caída en la arena, hacia arriba y atrás
    const u=suave(k);_cS(_ic,lerp(2.1,6.6,u),lerp(-1.15,-2.4,u),lerp(0.24,2.7,u*u));_cS(_im,lerp(0.4,-7,u),lerp(0.3,0.2,u),lerp(0.6,3.1,u));return[lerp(38,54,u),0.02,0.006];}},
  {de:10.6,foco:"el",abre:9,negro:1,clave:[1.1,0.6,4],cam(t,k){const u=suave(k);_cS(_ic,2.42-0.1*u,-0.72,0.62+0.06*u);_cS(_im,1.12,0.34,0.72-0.05*u);return[37-3*u,-0.02,0.005];}},
  {de:12.65,foco:"el",abre:11,clave:[1.1,0.6,4],cam(t,k){const u=suave(k);_cS(_ic,1.72-0.1*u,-0.78+0.08*u,0.62);_cS(_im,1.27,0.32,0.74-0.13*u);return[38,0.03,0.005];}},
  {de:15.2,foco:"el",abre:8,pov:1,negro:1,cam(t){INT_OJOS(1.05,0.62,1.12);_iv.setFromMatrixPosition(INT.g.el.K.head.matrixWorld);_im.lerp(_iv,0.8);return[60-4*suave((t-15.2)/1.4),0.1+0.02*Math.sin(t*1.4),0.004];}},
  {de:16.7,foco:"mano",abre:12,clave:[0.7,0.35,1.1],cam(t,k){const u=suave(k);INT.g.jeringa.getWorldPosition(_im);if(t<17.3)_im.lerp(cineDe(INT.g.el.K.chest,0.014,0.111,-0.356),1-suave((t-16.9)/0.4));_ic.copy(_im).add(cineD(INT.O,0.13-0.06*u,-0.6+0.08*u,0.1));_im.y+=0.03;return[40,0.05,0.003];}}, // sus manos y la jeringa
  {de:18.45,foco:"el",abre:4,clave:[-0.9,0.1,3.4],cam(t,k){const u=suave((t-18.45)/0.6),b=suave((t-CT.pincha+0.13)/0.13);_cS(_ic,0.72,-0.95,0.3);_cS(_im,lerp(1.24,1.16,b),lerp(0.42,0.25,b),lerp(0.86,0.62,b));return[lerp(46,42,u),-0.1+0.05*b,0.004+0.03*b];}},
  {de:INT_.reloj.lentos[1][0],foco:"el",abre:1.4,clave:[-1.6,1.5,1],cam:introVuelta}, // el mundo se congela
  {de:19.42,foco:"yo",abre:7,cam(t,k){const u=suave(k);_cS(_ic,1.0-0.25*u,-1.75+0.3*u,0.34+0.1*u);_cS(_im,1.12,0.08,0.42+0.08*u);return[44-5*u,0.03,0.03*Math.max(0,1-(t-19.42)/1.1)+0.004];}},
  {de:22,foco:"el",abre:7,negro:1,clave:[1.1,0.6,3.4],cam(t,k){const u=suave(k);_cS(_ic,2.15-0.12*u,-0.62,0.98-0.05*u);_cS(_im,0.92,0.38,0.8);return[42-3*u,-0.02,0.004];}}, // por sobre mi hombro
  {de:24.35,foco:"mano",abre:13,cam(t,k){const u=suave(k);cineRadioDonde(INT.O,t);_im.copy(cineRadioDonde(INT.O,t));_cS(_ic,0.52+0.06*u,-0.42,0.86);return[36-3*u,0.05,0.003];}}, // la radio pasa de mano
  {de:26.2,foco:"el",abre:4,cam(t,k){const u=suave(k);_cS(_ic,2.7-0.2*u,-1.0+0.15*u,0.42);_cS(_im,-2,0.45,lerp(1.0,1.75,suave((t-27)/1.2)));return[lerp(46,56,u),0.02,0.006+0.02*suave((t-28)/0.4)];}}, // se para entre ellos y yo
  ...INT_MUERTE_TOMAS.map(q=>({de:INT_.caen[INT_JEFE_DE[q.i]].t+q.de,foco:q.i,jefe:q.i,abre:q.abre,clave:q.clave||[q.i%2?-1.5:1.5,0.9,5.2,14],cam:(t,k)=>q.cam(t-INT_.caen[INT_JEFE_DE[q.i]].t,k,introJefeDe(q.i))})),
  {de:51.85,foco:"yo",abre:1.5,cam(t){const u=(introT(t)-introT(51.85))/1.6;_cS(_ic,3.7-0.25*u,-1.5,0.72);_cS(_im,-6,0.35,1.75);return[50-3*u,0,0.004];}}, // no queda ninguna luz: solo ella
  {de:52.1,foco:"el",abre:6,cam(t,k){const E=INT.g.el.s,u=suave(k);_ic.set(E.x-INT.O.f[0]*(2.1+0.5*u)-INT.O.l[0]*0.75,0,E.z-INT.O.f[1]*(2.1+0.5*u)-INT.O.l[1]*0.75);_ic.y=groundYAt(_ic.x,_ic.z,INT.O.y+0.6)+1.0-0.1*u;_im.set(E.x,E.y+1.42,E.z);return[42,0.03,0.012];}}, // de frente: ella, la bengala y yo allá atrás
  {de:53.8,foco:"el",abre:4,cam(t,k){const E=INT.g.el.s,u=suave(k);_ic.set(E.x+INT.O.f[0]*2.7-INT.O.l[0]*0.9,0,E.z+INT.O.f[1]*2.7-INT.O.l[1]*0.9);_ic.y=groundYAt(_ic.x,_ic.z,INT.O.y+0.6)+0.4;_im.set(E.x-INT.O.f[0]*5,E.y+lerp(2.0,3.6,u),E.z-INT.O.f[1]*5);return[lerp(58,66,u),-0.04,0.024];}}, // corre hacia ellos y se le vienen encima
  {de:INT_CAE+0.1,foco:"beng",abre:7,cam(t,k){const B=INT.g.bengala.position,u=suave(k);_ic.copy(B).addScaledVector(_iv.set(INT.O.f[0],0,INT.O.f[1]),2.3+0.3*u).addScaledVector(_iw.set(INT.O.l[0],0,INT.O.l[1]),-0.7);_ic.y=B.y+0.2+0.05*u;_im.copy(B).addScaledVector(_iv,-2.5);_im.y+=0.75+0.35*u;return[lerp(46,40,u),0.05,0.02*(1-0.6*u)];}}, // la bengala rueda; detrás, el montón. A ella no se la ve
  {de:58.8,foco:"yo",abre:4,negro:1,cam(t,k){ // detrás de mí, a ras: me paro contra todos ellos; al darme vuelta la cámara gira y queda a mi espalda, lista para correr
    const u=suave((t-61.5)/2.2),a=Math.PI*u,r=lerp(2.5,4.1,u),y=lerp(0.42,2.0,u*u);_cS(_ic,Math.cos(a)*r+0.35*(1-u),-0.85*(1-u)-Math.sin(a)*r,y);_cS(_im,lerp(-2.2,7,suave((u-0.35)/0.65))*1,0,lerp(1.35,1.25,u));if(u>0&&u<1)_im.lerp(_cS(_iv,0,0,1.25),Math.sin(Math.PI*u)*0.85);return[lerp(50,cam.fov,u),0,0.006*(1-u)];}}
];
const INT_LEJOS={x:0,z:0,g:{rotation:{y:0}}},introJefeDe=i=>enemies.find(INT_ES[INT_JEFE_DE[i]])||Object.assign(INT_LEJOS,introLug(INT_JEFE_DE[i],6,0,0,_mw)); // en red puede faltar un instante
const introPlano=t=>{let i=0;while(i<INT_PLANO.length-1&&t>=INT_PLANO[i+1].de)i++;return i;};
// cuánto color le falta al mundo: sin aire casi no hay, y vuelve cuando ella me calza su filtro. El rojo de las bengalas no se va nunca
const introGris=t=>t<INT_ABRE?0.25:t<CT.clic?0.88:Math.max(0.88*(1-suave((t-CT.clic-0.15)/1.3)),introHielo()>=0?0.6:0,0.85*suave((t-51.15)/0.4)*(1-suave((t-52.6)/0.5)));
// sin bengalas no hay fuego que alumbre: solo la que ella prende
const introOscuro=t=>1-0.94*suave((t-INT_.caen.sudario.t-2.2)/0.7)*(1-suave((t-52.55)/0.3));
const introLuzEn=i=>typeof INT_PLANO[i].foco==="number"?introCuaDonde(INT_PLANO[i].foco,_iw):_im; // qué se alumbra: al que muere, aunque la cámara mire a otro lado
/* ---- la luz de cada toma ---- las cuatro bengalas del suelo y, según la toma, una luz de contra */
const INT_PRENDE=[-0.4,0.6,0.2,0.4]; // cuándo está cada una en el suelo: las tiran al pasar
const introMuere=i=>INT_.caen[INT_JEFE_DE[i]].t+INT_LUZ_FIN[INT_JEFE_DE[i]]+0.2; // y cuándo se consume: una con cada runner que cae. Cuando cae el cuarto no queda ninguna
const INT_SUELO=[[-2.6,-3.4],[-3.6,2.9],[1.9,3.6],[3.4,-2.7]]; // m hacia la huida y al costado
function introLuces(t,tm){
  const G=INT.g,O=INT.O,r0=introHielo()>=0?0.12:introRelampago(t), // también el relámpago queda detenido
    r=r0<0.08?0:r0,A=INT_LUCES,late=i=>0.82+0.18*Math.sin(t*29+i*7)*Math.sin(t*17+i*3);A.length=0;
  if(!G.suelo){G.suelo=INT_SUELO.map(()=>{const b=introBengala();scene.add(b);return b;});}
  G.suelo.forEach((b,i)=>{const p=cineS(O,INT_SUELO[i][0],INT_SUELO[i][1],0.05,_iv);const q=clamp((introMuere(i)-t)/0.5,0,1);b.visible=t>INT_PRENDE[i]&&q>0;if(!b.visible)return;b.position.copy(p);b.rotation.set(0,i*1.9,0);b.userData.luz.scale.setScalar(1.5*late(i)*q);introBengalaArde(p.x,p.y+0.05,p.z,0.8*q);});
  const c=[0,1,2,3].filter(i=>G.suelo[i].visible).sort((a,b)=>G.suelo[a].position.distanceToSquared(_im)-G.suelo[b].position.distanceToSquared(_im));
  const vuela=t<0.3,p=vuela?introCaida(t,_iw):c.length?G.suelo[c[0]].position:null;if(p)A.push(vuela?{x:p.x,y:p.y-0.7,z:p.z,col:0xffe0b0,k:(t<-4.7?clamp((p.y-O.y)*0.9,1.8,10):0.6)*late(3),d:34,decae:1.05}:{x:p.x,y:p.y+0.7,z:p.z,col:0xff2408,k:3.2*late(c[0])*clamp((introMuere(c[0])-t)/0.5,0,1),d:11});
  const bajo=y=>clamp((y-O.y-0.35)/2.3,0.12,1); // cerca del piso, menos: quemaría la arena
  // la que le da forma a lo que se mira: fuego de bengala, a un lado de la cámara y bajo
  const de=_iv.subVectors(_im,_ic).setY(0).normalize(),K=INT_PLANO[tm].clave||[1.1,0.5,1.9];const B=introLuzEn(tm),l=B===_im?0.9:1.3;A.push({x:B.x-de.x*l+de.z*K[0],y:B.y+K[1],z:B.z-de.z*l-de.x*K[0],col:0xff7038,k:1.5*K[2]*late(1)*introOscuro(t)*bajo(B.y+K[1])*(vuela?suave((t+6.2)/1.2):1),d:K[3]||7});
  const Je=INT_PLANO[tm].jefe!==undefined&&r<=0.03?introJefeDe(INT_PLANO[tm].jefe):null; // la bengala del suelo, que alumbra al jefe desde abajo
  // la de contra: un relámpago detrás de ellos, o el borde frío que despega a los dos del fondo
  const lj=r>0.03?16:3.4,Co=INT_PLANO[tm].contra;if(introHielo()>=0){cineS(O,-30,2,17,_iv);A.push({x:_iv.x,y:_iv.y,z:_iv.z,col:0xb8d0ff,k:2.7,d:90,decae:0.9});}else if(Je){const d=Math.hypot(_ic.x-Je.x,_ic.z-Je.z)||1,m=Math.min(3.4,d*0.6),x=(_ic.x-Je.x)/d,z=(_ic.z-Je.z)/d;A.push({x:Je.x+x*m-z*1.6,y:O.y+2.8,z:Je.z+z*m+x*1.6,col:0xff8a50,k:3.6*late(2)*introOscuro(t),d:20,decae:1});}else if(Co&&r<=0.03)A.push({x:_im.x+de.x*Co[0],y:_im.y+Co[1],z:_im.z+de.z*Co[0],col:Co[3],k:Co[2]*introOscuro(t)*bajo(_im.y+Co[1]),d:30,decae:1});else A.push({x:_im.x+de.x*lj,y:r>0.03?Math.max(_im.y+(vuela?30:11),O.y+13):_im.y+3.6,z:_im.z+de.z*lj,col:r>0.03?0xcfe0ff:0x9fb8d8,k:r>0.03?4.5*r*lerp(0.1,1,CINE_FX.on*CINE_FX.on):1,d:r>0.03?70:12,decae:1.1});
  introHalo();if(INT.arco){const q=INT.arco;A.length=Math.min(A.length,2);A.push({x:q.x-de.x*(q.col?0.4:1.8),y:q.y-0.3,z:q.z-de.z*(q.col?0.4:1.8),col:q.col||0x9fd4ff,k:9*q.k,d:26,decae:1.1});INT.arco=null;} // la corriente alumbra todo
  CINE_FX.rayo=r;introContraluz(t);
}
/* ---- lo que llevan en las manos ---- */
const _giraD=new THREE.Quaternion(),INT_FRENTE=[0,0.075,-0.185];
function introCosas(t,E,dt){
  const G=INT.g,F=G.filtro,Vj=G.viejo,J=G.jeringa,R=G.radio||(G.radio=introAparato()),K=E.K,pasa=s=>t>=s&&t-dt<s;if(R.parent!==scene)scene.add(R);
  // un filtro puesto en la cara de K: pegado a su máscara, con la tapa hacia afuera
  const puesto=(o,H,gira=0)=>{cineDe(H,...INT_FRENTE,o.position);H.getWorldQuaternion(o.quaternion);o.quaternion.multiply(_giraD.setFromAxisAngle(_iv.set(0,1,0),Math.PI));o.rotateZ(gira);};
  // en la mano: la tapa contra la palma
  const enMano=(o,s)=>cineLleva(o,K,s,[0.058,0.088,0.006],_giraD.setFromAxisAngle(_iv.set(0,1,0),s*Math.PI/2));
  F.visible=true;if(t<CT.suyo+0.75)puesto(F,K.head,0.9*suave((t-13.15)/0.35));else if(t<CT.clic)enMano(F,1);else puesto(F,CUERPO.head);if(INT_PLANO[introPlano(t)].pov&&t>CT.clic)F.visible=false;
  Vj.visible=t<14.5;if(t<11.55)puesto(Vj,CUERPO.head,-0.9*suave((t-11.25)/0.3));
  else if(t<CT.saca+0.3)enMano(Vj,1);
  else if(Vj.visible){const u=t-CT.saca-0.3;if(!Vj.v||Vj.t0!==1){Vj.t0=1;Vj.v=Vj.position.clone();}const p=cineD(INT.O,0.85,-0.5,0,_iv),y=groundYAt(Vj.v.x,Vj.v.z,INT.O.y+0.6)+0.06;Vj.position.copy(Vj.v).addScaledVector(p,2.3*Math.min(u,0.75));Vj.position.y=Math.max(y,Vj.v.y+1.2*u-4.9*u*u);Vj.rotateX(9*dt*Math.max(0,1-u));}
  if(t<CT.saca)Vj.t0=0;if(t<7)Vj.visible=false; // desde mis ojos, tapa todo
  // la jeringa, en el puño, con la aguja del lado del meñique
  J.visible=t>CT.jeringa+0.1&&t<CT.fuera+0.95;
  if(J.visible){
    const U=J.userData,c=suave((t-INT_PINCHA-0.12)/0.75);if(t<CT.fuera+0.45){cineLleva(J,K,1,CP_.puno);J.v=null;}
    else{if(!J.v){J.v=J.position.clone();J.u=0;}J.u+=dt;J.position.copy(J.v).addScaledVector(cineD(INT.O,0.6,0.6,0,_iv),1.8*J.u);J.position.y=J.v.y+0.6*J.u-4.9*J.u*J.u;J.rotateX(8*dt);}
    U.emb.position.z=0.075*c;U.liq.scale.y=Math.max(0.02,1-c);U.liq.position.z=0.01+0.05*c;
    if(t<CT.tapa+0.12){U.tapa.visible=true;U.tapa.position.set(0,0,0.112);U.tapa.rotation.set(Math.PI/2,0,0);}else U.tapa.visible=false;
    if(pasa(CT.tapa+0.12)){cineAguja(K,0.13);sfx("interact",{v:0.5});}
    if(pasa(CT.tapa+0.42)){const p=cineAguja(K,0.15);puff(p.x,p.y,p.z,5,0xe0b050,0.12,0.5,3,0.4);}
    if(pasa(INT_PINCHA)){const C=cineDe(CUERPO.chest,0,0.09,-0.14);puff(C.x,C.y,C.z,5,0x5a0c0c,0.14,0.8,3,0.4);st.shake=Math.max(st.shake||0,0.5);}
  }
  // la radio: en su correa, en su mano, en la mía
  R.visible=t<CT.suelto+2;const L=R.userData.luz;L.visible=t>CT.radio-0.2&&(Math.sin(t*9)>0||t>22.4&&t<24.2);
  if(t<CT.radio+0.2){cineDe(K.chest,-0.115,0.13,-0.165,R.position);K.chest.getWorldQuaternion(R.quaternion);R.rotateX(Math.PI/2);R.rotateZ(Math.PI);}
  else if(t<CT.entrega+0.45)cineLleva(R,K,1,CP_.puno);else cineLleva(R,CUERPO,1,CP_.puno);
  introCredCuelga(R,t);
}
/* ---- Elisa de pie ---- gestos sobre la animación de siempre */
function introGesto(t){
  const s=suave;
  if(t>=52.2&&t<INT_CAE)return{w:s((t-52.2)/0.3)*0.95,P:{hdRX:0.12}}; // la prende y la alza: que la sigan a ella
  if(t>=INT_CAE){const k=1-s((t-57.5)/1),a=Math.sin(t*13),b=Math.sin(t*10.3+1);return{w:s((t-INT_CAE)/0.2)*k,P:{shLX:1.5+0.6*a,elL:0.8-0.5*b,shRX:1.4-0.6*b,elR:0.8+0.5*a,shLZ:-0.3,shRZ:0.3,thLX:0.7+0.5*b,knL:0.9+0.5*a,thRX:0.6-0.5*a,knR:0.9-0.5*b}};}
  return null;
}
// el campo de la toma y desde qué distancia se dibuja: en mis ojos se salta mi propia máscara
const INT_CERCA=camera.near;
function introLente(fov,cerca){if(Math.abs(camera.fov-fov)>0.01||camera.near!==cerca){camera.fov=fov;camera.near=cerca;camera.updateProjectionMatrix();}}
function introMira(dt,antes=INT.t-dt,real=dt){ // dt: lo que avanzó la hora de la escena · real: lo que pasó de verdad
  const t=INT.t,pasa=s=>t>=s&&antes<s,G=introArma(),O=INT.O=cineEsc(IP.x,IP.z,INT_.despierta.giro),E=introCuerpo("el",introElenco().lider,2),fx=O.f[0],fz=O.f[1],i=introPlano(t),Pl=INT_PLANO[i],corte=INT.toma!==i;INT.toma=i;INT.g.el=E;
  CP_.giro=clamp(dt,0.004,0.1)*13; // tope de giro del codo en este cuadro
  CUERPO.gesto=null;for(const o of otros.values())o.K.gesto=null;
  /* ella: hasta que se para manda cineElisa; después, la animación de siempre */
  const cae=t>=INT_CAE,viene=t<CT.llega,donde=viene?introLlegaElla:introElias,q=donde(t),q2=donde(t+0.12),vel=t<CT.para+0.9&&!viene||cae?0:Math.hypot(q2.x-q.x,q2.z-q.z)/0.12,ellos=Math.atan2(fx,fz);
  if(t>CT.para&&!E.arma){E.arma=true;vestirArma(E.K,"pistol");}else if(t<CT.para&&E.arma){E.arma=false;}
  E.K.rea=null;E.K.tiende=cae;E.K.llevaT=0;E.K.gesto=introGesto(t);if(t>27.3&&t<51.9)E.s.aimT=0.2;
  introSuelta(E.K);if(E.K.gunM)E.K.gunM.scale.setScalar(t>27.7?1:1e-4);
  const mira=t>=52.1&&t<53.7?ellos+Math.PI*0.02:cae?E.s.face:ellos;if(t<CT.para)E.s.face=viene?Math.atan2(q.x-q2.x,q.z-q2.z):ellos;
  conPon(E,scene,q.x,groundYAt(q.x,q.z,O.y+0.6),q.z,viene?E.s.face:mira,dt,vel);
  /* yo y los demás */
  introSuelta(CUERPO);CUERPO.head.scale.setScalar(1);if(CUERPO.gunM)CUERPO.gunM.scale.setScalar(t<CT.suelto?1e-4:1);
  G.cara=cineDe(E.K.head,0,0.1,-0.1,G.cara);
  const wy=1-suave((t-CT.suelto)/0.75);cinePosa(CUERPO,cineYo(CUERPO,O,t),wy);cinePosa(CUERPO,cineYo(CUERPO,O,t),wy);
  let n=0;for(const o of otros.values()){n++;if(o.s.pm||!o.K.player.visible)continue;introSuelta(o.K);cinePosa(o.K,cineYo(o.K,cineEsc(o.s.x,o.s.z,INT_.despierta.giro),t,n),wy);}
  // tres pasadas: las manos van a puntos de su propio pecho (listo tras la primera) y la izquierda sigue a la derecha (lista tras la segunda)
  if(t>CT.llega-0.25&&t<CT.para+1.1){const w=suave((t-CT.llega+0.25)/0.3)*(1-suave((t-CT.para)/1.05)),h=Math.min(t,CT.para+0.4);for(let i=0;i<3;i++)cinePosa(E.K,cineElisa(E.K,O,h),w);}
  introCongela("elHielo",E.K,t);introCongela("yoHielo",CUERPO,t);
  if(t>52.15&&!cae){ // la prende contra el pecho y la alza con todo el brazo
    E.K.player.updateMatrixWorld(true);const u=suave((t-52.65)/0.35),v=suave((t-53)/0.3),Q=E.K.chest.getWorldQuaternion(new THREE.Quaternion()),en=(x,y,z)=>new THREE.Vector3(x,y,z).applyQuaternion(Q);
    const c=cineDe(E.K.chest,-0.02,0.1,-0.34).lerp(cineDe(E.K.chest,-0.34+0.12*Math.sin(t*8.5)*v,0.62,-0.08),u);cineBrazo(E.K,-1,{c,d:en(0.8*(1-u)-0.05,1.0*u+0.1,-0.25).normalize(),n:en(0.55*(1-u),-0.3*(1-u),0.2-1.2*u).normalize(),codo:[0.9,-0.35,-0.1],dedos:"puno"});
    const L=E.K.armL;G.brazoB=[L.sh,L.el,L.wr].map(o=>o.quaternion.clone());
  }else if(cae&&t<INT_CAE+0.3&&G.brazoB){const w=1-suave((t-INT_CAE)/0.3),L=E.K.armL;[L.sh,L.el,L.wr].forEach((o,i)=>o.quaternion.slerp(G.brazoB[i],w));} // el golpe le baja el brazo, no se lo cambia de sitio
  introCuadrilla(t,dt);introAgarres(t,dt);introTierraMueve(dt);introCosas(t,E,dt);introDronBusca(t,dt);introFaros(t);introBalas();introTitulo();
  // su bengala: la prende, la alza y, cuando la alcanzan, rueda sola por el suelo
  const B=G.bengala||(G.bengala=introBengala());if(B.parent!==scene)scene.add(B);B.visible=t>52.5;
  if(B.visible){
    if(!cae){B.cae=0;E.K.armL.wr.updateWorldMatrix(true,false);E.K.armL.wr.localToWorld(B.position.set(0.018,-0.094,-0.09));E.K.armL.wr.getWorldQuaternion(B.quaternion);B.rotateY(Math.PI);MANOS.pide(E.K,-1,"puno");}
    else{if(!B.cae){B.cae=1;B.v=B.position.clone();}const u=t-INT_CAE,y=groundYAt(B.v.x,B.v.z,O.y+0.6)+0.05,r=1-Math.exp(-u*1.7);B.position.set(B.v.x+fx*2.6*r-O.l[0]*0.5*r,Math.max(y,B.v.y+1.5*u-7*u*u),B.v.z+fz*2.6*r-O.l[1]*0.5*r);B.rotation.set(0,ellos+0.6+7*r,0);}
    const k=(0.85+0.25*Math.sin(t*37)*Math.sin(t*23))*(1-0.75*suave((t-57.5)/1.2));B.userData.luz.scale.setScalar(1.5*k);Object.assign(INT_LUZ,{on:true,x:B.position.x,y:B.position.y+0.3,z:B.position.z,k:clamp((t-52.5)/0.2,0,1)*k});
    introBengalaArde(B.position.x,B.position.y+0.1,B.position.z,1.4);if(pasa(52.55))sfx("chispa",{v:0.8});
  }else{INT_LUZ.on=false;B.cae=0;}
  const Ce=G.ceniza||(G.ceniza=introCeniza());if(Ce.parent!==scene)scene.add(Ce);Ce.visible=true;introCenizaMueve(Ce,dt,t);
  /* la cámara */
  const sig=INT_PLANO[i+1]?INT_PLANO[i+1].de:INT_.cine,[fov,gira,tiembla]=Pl.cam(t,clamp((t-Pl.de)/(sig-Pl.de),0,1),E);player.visible=true;
  _ic.x+=tiembla*(Math.sin(t*7.3)+0.6*Math.sin(t*17.1));_ic.y+=tiembla*(Math.sin(t*9.1)+0.6*Math.sin(t*21.7));_ic.z+=tiembla*Math.sin(t*8.2+2); // cámara en mano
  _ic.y=Math.max(_ic.y,groundYAt(_ic.x,_ic.z,O.y+0.6)+0.12);
  // al final la toma se funde con la cámara de juego, que updCamera ya dejó puesta: por detrás, o entrando a mis ojos si se juega en primera persona
  const fin=suave((t-62.7)/1.15);if(t>60.5){cam.yaw=INT_.despierta.giro;cam.pitch=introPitch();}if(fin>0){_iv.copy(camera.position);_iq.copy(camera.quaternion);}
  camera.position.copy(_ic);camera.lookAt(_im);camera.rotateZ(gira);const lente=lerp(fov,FP?78:fov,fin);
  if(fin>0){camera.position.lerp(_iv,fin);camera.quaternion.slerp(_iq,fin);if(FP&&fin>0.72){player.visible=false;for(const k of ["filtro","radio"])if(INT.g[k])INT.g[k].visible=false;}}introLente(lente,Pl.pov?0.04:INT_CERCA);camera.updateMatrixWorld();
  if(Pl.pov)CUERPO.head.scale.setScalar(1e-3); // desde mis ojos no se ve mi propia cabeza
  introLuces(t,i);
  /* el foco: en un corte salta de una; dentro de la toma se mueve suave */
  const ob=Pl.foco==="el"?E.K.head.getWorldPosition(_iv):Pl.foco==="yo"?CUERPO.chest.getWorldPosition(_iv):Pl.foco==="mano"?(t>22?G.radio:E.K.armR.wr).getWorldPosition(_iv):Pl.foco==="beng"?G.bengala.position:Pl.foco==="caida"?introCaida(t,_iv):Pl.foco===3&&t>INT_.caen.sudario.t+0.4&&G.fierros?.[3]?G.fierros[3].position:introCuaDonde(Pl.foco,_iv);
  const fd=Pl.foco!=="caida"&&!Pl.pov||t>2.6?camera.position.distanceTo(ob):Pl.foco==="caida"?camera.position.distanceTo(ob)*(t<-6?1.6:1):t<2.6?14:camera.position.distanceTo(ob),nub=Pl.pov&&t<7?2.2*Math.pow(1-clamp((t+1.4)/5,0,1),1.3):1; // al despertar todo cuesta enfocar
  CINE_FX.foco=corte?fd:lerp(CINE_FX.foco,fd,Math.min(1,6*real));const ab=t<7?Math.max(3,Pl.abre*nub):Pl.abre;CINE_FX.abre=corte?ab:lerp(CINE_FX.abre,ab,Math.min(1,4*real));CINE_FX.on=Math.min(1,INT.T*2)*(1-suave((t-62.2)/(INT_.cine-62.2)));
  if(fpArma.g)fpArma.g.visible=false;
  intMascara.style.opacity=Pl.pov?t>15?1:0.55:0;
  // abrir los ojos: negro, dos parpadeos y la vista que se aclara; un golpe de negro donde la toma lo pide
  let ojos=t<-10?suave((t+10.5)/0.5):t<INT_ABRE-0.12?1:t<-1.75?0:t<-1.25?0.4*suave((t+1.75)/0.5):t<-0.9?0.4*(1-suave((t+1.25)/0.35)):t<-0.3?suave((t+0.9)/0.55):t>=5.9&&t<6.25?1-Math.sin((t-5.9)/0.35*Math.PI):1;
  for(const q of INT_PLANO)if(q.negro)ojos=Math.min(ojos,clamp(Math.abs(t-q.de)/0.16,0,1));introOjos(ojos);
  CINE_FX.gris=introGris(t);CINE_FX.barre=corte||Pl.pov?0:1; // en un corte la cámara salta: ahí no se barre
  canvas.style.filter="";const sordo=introHielo()>=0?0.93:t>51.7&&t<52.5?0.85:t<INT_ABRE?0.02:0;introSordo(sordo||(t<INT_PINCHA?(t<7?1-0.3*clamp(t/7,0,1):Pl.pov?0.7:0.45):Math.max(0.01,0.75*(1-(t-INT_PINCHA)/0.6)))); // la adrenalina devuelve el oído de golpe
  if(t>60.9){if(!DRON.on)dronEntra(st,46,15);dronVuela(real,introVa_m(st.x,st.z),st);} // llega el dron: con el «Yo te traigo» ya está ahí
  updVoces();let f="";for(const [s,x] of INT_CINE)if(t>=s)f=typeof x==="function"?x():x;if(intDice.textContent!==f){intDice.textContent=f;intDice.classList.toggle("radio",f.startsWith("RUBÉN"));vozCine(f);}
  for(const [s,q,n] of INT_GRITOS)if(pasa(s))vozGrito(q,n);
  introSuena(t,real,pasa,E,cae);introPrologoSuena(t,pasa);
  const m=red.jugadores.length,v=INT.pidieron||0,s=INT.voto?enRed&&m>1?"SALTANDO · "+v+" DE "+m:"":INT.T>1?teclaVe("KeyE")+" · SALTAR LA ESCENA    MANTENER "+teclaVe("KeyE")+" · SALTAR TODO":"";if(intSalta.textContent!==s)intSalta.textContent=s;
}
/* ---- lo que se oye y lo que levanta polvo ---- */
function introSuena(t,dt,pasa,E,cae){
  if((INT.late-=dt)<=0){INT.late=t<INT_PINCHA?1.05:t<24?0.38:0.55;tone(58,38,0.16,"sine",t<INT_PINCHA?0.3:0.36);setTimeout(()=>tone(52,34,0.14,"sine",0.2),t<INT_PINCHA?210:120);} // el corazón se apura con la aguja
  for(const [s,f] of INT_RAYOS)if(pasa(s)){setTimeout(()=>{if(INT.fase===INT_F.cine){tone(70,24,1.6,"sine",0.2*f);_noiseBurst(1.8,420,"lowpass",0.6,0.16*f,90);}},s>54.5?90:420);}
  const e=E.s,p=E.K.player.position,O=INT.O;
  if(pasa(2.5)){sfx("step",{v:1,sprint:1});_noiseBurst(0.5,1400,"bandpass",0.7,0.14,300);}if(t>2.3&&t<3){const q=cineS(O,1.2,lerp(1.9,0.9,(t-2.3)/0.7),0.05,_iv);if(Math.random()<0.6)puff(q.x,q.y,q.z,2,0xb09a70,1.2,1.2,1.5,0.9);} // se desliza y levanta arena
  if(pasa(11.4)||pasa(13.2)){sfx("interact",{v:0.5});_noiseBurst(0.18,2600,"bandpass",2,0.05,1700);}if(pasa(13.5))_noiseBurst(0.35,3800,"bandpass",0.8,0.06,1500);
  if(pasa(CT.clic)){sfx("clava",{v:0.7});}for(const s of [15.35,17.6,20.2,21.6])if(pasa(s))_noiseBurst(0.95,850,"bandpass",0.8,0.11,380); // por fin entra aire
  if(pasa(INT_PINCHA)){sfx("clava",{v:1});flashK=0.9;_noiseBurst(0.9,500,"bandpass",0.7,0.16,2600);tone(44,30,0.9,"sine",0.3);}
  if(t>INT_PINCHA&&t<INT_PINCHA+0.7&&Math.random()<0.5*INT.lento){const q=cineS(O,0.2+Math.random()*0.2,(Math.random()-0.5)*0.5,0.05,_iv);puff(q.x,q.y,q.z,2,0xb09a70,1.4,1.4,3,0.6);} // los talones en la arena
  if(pasa(22.35)||pasa(59.7)||pasa(61.8))sfx("radio");if(pasa(24.6))sfx("interact",{v:0.4});
  if(pasa(8.3))sfx("grunido",{v:0.8});if(pasa(28.2)){sfx("ruge",{v:1});st.shake=Math.max(st.shake||0,0.4);}if(pasa(53.9))sfx("ruge",{v:0.9});
  if(t>28.7&&t<51.9&&(INT.tiro-=dt)<=0){INT.n=(INT.n||0)+1;INT.tiro=INT.n%5?0.24:0.7;const Q=introCaeEn(INT_JEFE_DE[Math.max(0,INT_TOMAS.filter(s=>t>s).length-1)]);HUV.disparo({x:e.x,y:p.y,agacha:false,z:e.z,g:{visible:true,rotation:{y:e.face}},zm:{K:E.K}},Q.x+(Math.random()-0.5)*3,p.y+3,Q.z+(Math.random()-0.5)*3,"pistol",false);E.K.patada=1;}
  if(pasa(INT_CAE)){sfx("plaf",{v:1});sfx("ruge",{v:1});flashK=0.4;st.shake=1;puff(e.x,p.y+0.4,e.z,34,0x8a7a5a,7,3,3,1.4);}
  if(t>INT_CAE+0.2&&t<58.1){if(Math.random()<0.4)puff(e.x+(Math.random()-0.5)*2.4,p.y+0.5,e.z+(Math.random()-0.5)*2.4,3,0x8a7a5a,2.4,1.6,2,1.1);if((INT.muerde=(INT.muerde||0)-dt)<=0){INT.muerde=0.26;if(Math.random()<0.6)sfx(Math.random()<0.5?"grunido":"cut",{v:0.6});}}
  if(pasa(58.2)){_noiseBurst(1.2,300,"lowpass",0.6,0.12,90);}if(pasa(61.5)){sfx("ruge",{v:1});INT.late=0.5;}
}
