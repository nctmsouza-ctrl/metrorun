/* Metrorunners · js/juego/bestias-sonido.js — cómo suenan La Prometida y El Portón, y lo que se siente al lado: pisadas, golpes, aliento, rugidos y temblor de cámara.
   Hecho aquí mismo con ruido y tonos graves, encima de las grabaciones que haya (pisaGigante, escombro, muereGigante). Nada agudo. Se oyen de más lejos que cualquier otra criatura.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const BSO={oye:320,vol:.42,pisa:{zancuda:.55,porton:1.15},tono:{zancuda:[78,92,74,60],porton:[52,58,46,38]}, // m hasta donde se oyen · volumen general · peso de cada pisada · grito, segundo grito, rugido y muerte (Hz)
  dice:{mirada:"No te muevas",portazo:"Cruza por el hueco",inhala:"Corre hacia afuera",zarpazo:"Sal de la terraza",asoma:"Cuando baje la cara, dispárale",abrazo:"Adentro, a la sala",grito:"Salta las ondas"}}; // solo la primera vez que hace cada uno
const _bsDicho=new Set();
const besLej=(x,z)=>{const d=Math.hypot(st.x-x,st.z-z);return clamp(1.12-d/BSO.oye,0,1)**1.6;};
function besRuido(v,f0,f1,T,q=.8,tipo="lowpass"){
  if(!AC||!AUD_NOISE||AUD_MUTED||v<.004)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;s.buffer=AUD_NOISE;s.loop=true;f.type=tipo;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+T);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*BSO.vol,t+Math.min(T>.8?.18:.02,T*.3));g.gain.exponentialRampToValueAtTime(.0001,t+T);s.connect(f);f.connect(g);g.connect(audSale());s.start(t,Math.random());s.stop(t+T+.05);
}
function besTono(v,f0,f1,T,tipo="sine",sube=.02){
  if(!AC||AUD_MUTED||v<.004)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(14,f1),t+T);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*BSO.vol,t+sube);g.gain.exponentialRampToValueAtTime(.0001,t+T);o.connect(g);g.connect(audSale());o.start(t);o.stop(t+T+.05);
}
// varias gargantas a la vez, que se quiebran
function besVoz(T,f,v){
  for(const [k,a] of [[1,1],[1.51,.55],[2.02,.4],[.5,.9]]){if(!AC||AUD_MUTED)return;const o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),q=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;o.type="sawtooth";
    o.frequency.setValueAtTime(f*k*1.05,t);o.frequency.linearRampToValueAtTime(f*k*1.28,t+T*.3);o.frequency.exponentialRampToValueAtTime(f*k*.66,t+T);l.frequency.value=17+k*9;lg.gain.value=f*k*.07;l.connect(lg);lg.connect(o.frequency);
    q.type="lowpass";q.Q.value=3;q.frequency.setValueAtTime(260,t);q.frequency.linearRampToValueAtTime(900,t+T*.35);q.frequency.exponentialRampToValueAtTime(180,t+T);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*a*.5*BSO.vol,t+Math.min(.3,T*.25));g.gain.exponentialRampToValueAtTime(.0001,t+T);o.connect(q);q.connect(g);g.connect(audSale());o.start(t);l.start(t);o.stop(t+T+.05);l.stop(t+T+.05);}
  besRuido(v*1.2,900,240,T,2.2,"bandpass");
}
// d: {x,z} si pasa en otro lado; si no, suena donde está la cabeza
function besSuena(V,n,d){
  const b=V.b,x=d&&d.x!==undefined?d.x:b.x,z=d&&d.z!==undefined?d.z:b.z,l=besLej(x,z),Z=V.k==="zancuda",H=BSO.tono[V.k],en={x,z};if(l<=0)return;const R=(k,alc)=>ariRetumba(en,k,alc);
  audDesde(en,()=>{
    if(n==="grita"){besVoz(1.05,d.n>1?H[1]:H[0],1.1*l);R(.45,170);}
    else if(n==="ruge"){besVoz(2.4,H[2],1.5*l);R(.8,240);}
    else if(n==="vence"){besVoz(3.6,H[3],1.5*l);sfx("muereGigante",{v:l});R(.8,240);}
    else if(n==="nota"){besVoz(.9,H[3]*1.1,.6*l);}
    else if(n==="ronca"){besRuido(.9*l,150,420,2.6,2.2,"bandpass");besTono(.5*l,38,52,2.4,"triangle",1);}
    else if(n==="toma"||n==="abre")besRuido(.9*l,260,700,.9,1.4,"bandpass");
    else if(n==="traga"){besRuido(1.5*l,240,900,d.T,.9,"bandpass");besTono(.4*l,44,60,d.T,"triangle",.6);}
    else if(n==="sopla"){besRuido(2*l,1600,160,1,.7);R(.6,110);}
    else if(n==="tiembla"){besRuido(1.2*l,90,160,d.T,1);besTono(.8*l,34,48,d.T,"triangle",.4);R(.35,90);}
    else if(n==="silencio")besTono(.5*l,48,40,2.6,"sine",.6);
    else if(n==="teVio")besTono(1.1*l,160,60,.4,"sawtooth");
    else if(n==="huele")besRuido(.8*l,420,180,1.1,3,"bandpass");
    else if(n==="reza")besVoz(1.7,H[2]*.9,.4*l);
    else if(n==="pelo")besRuido(.5*l,3200,700,.1,1.2,"bandpass");
    else if(n==="rezo"){besRuido(1.1*l,700,120,.25);besTono(.6*l,95,40,.25);R(.14,40);}
    else if(n==="revienta"){besRuido(1.2*l,900,90,.4);R(.3,60);}
    else if(n==="cierra"){besTono(1.4*l,85,26,.7);besRuido(1.6*l,1800,80,.6);sfx("escombro",{v:l});R(.6,90);}
    else if(n==="rompe"){besTono(1.1*l,120,30,.8);besRuido(1.6*l,2600,120,.7);sfx("cruje",{v:l});}
    else if(n==="corta"){besRuido(1.2*l,1800,200,.5);besVoz(.7,H[1],.8*l);}
    else if(n==="tierra"){besTono(1.7*l,60,18,1.1);besRuido(1.8*l,900,50,1.2);sfx("escombro",{v:1.4*l});R(1.1,170);}
    else if(n==="mano"){besTono(1.5*l,70,24,.6);besRuido(1.6*l,1400,80,.55);sfx("pisada",{v:l,jefe:1});sfx("escombro",{v:.8*l});R(.75*(d.f||1),95);}
    else if(n==="pisa"){const f=BSO.pisa[V.k]*d.f;besTono(1.1*l*f,Z?62:48,20,.5);besRuido(.8*l*f,Z?800:500,60,.45);if(l>.5)sfx("pisada",{v:l*Math.min(1,f),jefe:1});R(.32*f,Z?70:105);}
    else if(n==="aire")besRuido(.8*l,240,620,.8,1.1,"bandpass");
  });
}
/* ---- lo que pasa ---- polvo, sonido y temblor juntos ---- */
function besPisa(V,P,f){besPolvo(P.pos.x,P.pos.z,V.k==="zancuda"?.55*f:1.5*f,P.pos.y);besSuena(V,"pisa",{x:P.pos.x,z:P.pos.z,f});}
function besPega(V,P,M){const f=M.peso||1;besPolvo(P.pos.x,P.pos.z,1.5*f,P.pos.y);besPolvo(P.pos.x,P.pos.z,f,P.pos.y);puff(P.pos.x,P.pos.y+.4,P.pos.z,16,0x6a6258,11,7,16,.8);besSuena(V,"mano",{x:P.pos.x,z:P.pos.z,f});}
// [nombre, ...] como sale de besEscribeE
function besSuceso(V,a,edad){
  const n=a[0];besDonde(V);
  if(n==="tierra"){const f=a[3]||1;for(let i=0;i<7;i++){const g=i/7*6.283;const x=a[1]+Math.sin(g)*14,z=a[2]+Math.cos(g)*14;besPolvo(x,z,f,besPi(x,z));}besSuena(V,"tierra",{x:a[1],z:a[2]});}
  else if(n==="ataque"){const x=BSO.dice[a[1]];if(x&&!_bsDicho.has(a[1])&&Math.hypot(st.x-V.b.x,st.z-V.b.z)<130){_bsDicho.add(a[1]);toast(x,"#e8dcc0");}}
  else if(n==="balas")besBalas(V);
  else if(edad<1.2)besSuena(V,n,{T:+a[1]||1});
}
// cada cierto daño suelta cargadores de los que ya la enfrentaron: a cada uno, del arma que lleva en la mano
function besBalas(V){
  const b=enMano();if(!b||st.inmovil||Math.hypot(st.x-V.b.x,st.z-V.b.z)>BEC.balasCerca)return;const [id,q]=jefeSuelta(b,BEC),n=id?b.add(id,q):0;if(n){recogido([MUNI[id].nombre+" ×"+n]);sfx("recoge");}
}
