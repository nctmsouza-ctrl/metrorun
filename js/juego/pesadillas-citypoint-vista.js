/* Metrorunners · js/juego/pesadillas-citypoint-vista.js — cómo se ven, se mueven y suenan las cuatro de City Point (reglas en pesadillas-citypoint.js).
   Usa el mismo dibujo en lote y la misma animación que las demás (pesadillas-vista.js y pesadillas-poses.js). El Ovillo lleva dos cuerpos en el mismo modelo,
   abierto y cerrado, y se cambia de uno a otro al cerrarse. El Pliegue va aparte, en pesadillas-pliegue-vista.js.
   Modelos: tools/blender/pesadillas/citypoint (LEEME.md). Solo navegador. Script clásico: va después de pesadillas-grandes-vista.js. */
"use strict";
{
const piel={comun:true,doble:false,grano:9,hondo:0.0014,mojado:0.35,herida:0};
Object.assign(PESP,{
  ovillo:{mancha:1,largoM:1.2,raiz:"raiz",pecho:"pe",zanc:0.95,apoya:0.62,sube:0.13,peso:0.7,L:[["shR","elR","wrR",0,[0.5,0.1,0.8]],["shL","elL","wrL",0.5,[-0.5,0.1,0.8]],["thR","knR","anR",0.56,[0.4,-0.2,-1]],["thL","knL","anL",0.06,[-0.4,-0.2,-1]]],
    radio:1.1,debil:[[1,"ca",[0,0.02,-0.08],0.19],[2,"pe",[0,-0.14,0.02],0.2]],grosor:{cuerpo:0.36,pe:0.34,cad:0.28,ca:0.13,sh:0.1,el:0.1,wr:0.07,th:0.1,kn:0.09,an:0.06,raiz:0.05,bola:0.05},piel:{...piel,pecho:[0,0.6,0,0.3,0]}},
  tabique:{mancha:1.6,largoM:0.75,raiz:"ba",pecho:"me",zanc:0.8,apoya:0.6,sube:0.1,peso:0.9,L:[],radio:1.8,debil:[[1,"me",[-0.328,0.1,0.21],0.24],[2,"ca",[0,0.05,-0.08],0.2]],grosor:{ba:0.34,me:0.34,al:0.34,ca:0.14,el:0.09,wr:0.06,pi:0.08},piel:{...piel,pecho:[0,1.1,0,0.3,0]}},
  recado:{mancha:0.32,largoM:1.5,raiz:"raiz",pecho:"raiz",zanc:0.6,apoya:0.6,sube:0.05,peso:0,L:[],radio:0.45,debil:[],grosor:{raiz:0.03,b:0.05,c:0.06,f:0.03,l:0.03,r:0.03,t:0.03,u:0.02},piel:{...piel,pecho:[0,0.1,0,0.1,0]}}
});
const G=Math.PI/180,_ps=ariSuave,mez=(a,b,q)=>a+(b-a)*q;
// hacia dónde queda quien está cerca: [giro, alto], con tope
function mira(e,m,ojo,tope){
  const s=pesMiraA(e,e.prov>0?26:7);let y=0,x=0;if(s){const dx=s.x-e.x,dz=s.z-e.z;y=clamp(giroCorto(Math.atan2(-dx,-dz)-e.g.rotation.y),-tope,tope);x=clamp(Math.atan2(s.y+1.5-e.y-ojo,Math.max(1,Math.hypot(dx,dz))),-0.5,0.7);}
  const w=m.mir||(m.mir=[0,0]);w[0]+=(y-w[0])*0.12;w[1]+=(x-w[1])*0.12;return w;
}

Object.assign(PES_POSE,{
  ovillo(e,a,m,g,t,u,k,f){
    const C=PES_T.ovillo,s=Math.sin(f),w=mira(e,m,0.75,0.9),re=Math.sin(t*1.5);let ci=a.x[0]?1:0;
    // pesado: el caparazón se balancea sobre los puños, la cabeza cuelga y mira de lado
    g("cuerpo",0.012*re,s*0.07*k,s*0.075*k);g("pe",0.02*re+0.03*k,-s*0.06*k,0);g("cad",0,-s*0.09*k,-s*0.05*k);m.o[1]=-0.02-0.03*Math.abs(Math.cos(f))*k+0.006*re;m.o[0]=s*0.03*k;
    g("cu",0.1+w[1]*0.3,w[0]*0.35,0.1*Math.sin(t*0.7));g("cu2",0.05,w[0]*0.3);g("ca",w[1]*0.5-0.04,w[0]*0.35,0.16*Math.sin(t*0.53)+0.05*s*k);
    for(const l of"RL")g("xd"+l,0.12+0.1*Math.sin(t*2+(l==="R"?0:2))*(1-k));
    switch(a.acc){
      case"manazo":{const q=_ps(u/(C.manazo*0.6)),v=_ps((u-C.manazo+0.1)/0.1),z=1-_ps((u-C.manazo-0.25)/0.3);g("cuerpo",0.3*q*(1-v)-0.12*v*z);g("cu",-0.2*q);m.o[1]+=0.1*q*(1-v)-0.06*v*z;m.o[2]=0.1*q*(1-v)-0.14*v*z;
        for(const [i,l] of [[0,1],[1,-1]])m.man[i]=[q*z,l*mez(0.42,0.2,v),mez(1.35,0.12,v),mez(-0.35,-1.35,v)];m.rap=v>0?40:14;break;}
      case"enrolla":{const q=_ps(u/(C.enrolla*0.5));ci=u>C.enrolla*0.62?1:0;g("cuerpo",-0.16*q);g("pe",-0.22*q);g("cu",-0.5*q);g("ca",-0.5*q);m.o[1]-=0.16*q;m.o[0]=0.012*Math.sin(t*46)*q;for(const [i,l] of [[0,1],[1,-1]])m.man[i]=[q,l*0.28,0.24,-0.34];m.rap=18;break;}
      case"rueda":ci=1;m.lib=1;m.o[1]=0;break;
      case"aturdido":{const q=1-_ps((u-C.aturdido+0.4)/0.4);m.o[1]-=0.13*q;g("cuerpo",0.16*q,0,Math.sin(t*2.4)*0.09*q);g("pe",0.14*q);g("cu",0.3*q,Math.sin(t*2.9)*0.25*q);g("ca",0.25*q,Math.sin(t*2.1)*0.3*q,Math.sin(t*3.3)*0.25*q);for(const [i,l] of [[0,1],[1,-1]])m.man[i]=[q,l*0.62,0.1,-0.42+0.05*Math.sin(t*3+i)];m.rap=10;break;}
    }
    m.cierra=ci;if(ci){m.lib=1;const vg=Math.min(1.6,Math.abs(m.va));m.rod=(m.rod||0);if(m.va>1&&performance.now()/1000-(m.rodT||0)>0.34){m.rodT=performance.now()/1000;pesOye(e,"rodar",0.35+0.4*Math.min(1,m.va/8));}}
    if(m.reb!==undefined&&m.reb!==a.x[1]){puff(e.x,e.y+0.4,e.z,16,0x8c8478,3,1.4,3,0.8);pesOye(e,"topon",1.3);const d=Math.hypot(st.x-e.x,st.z-e.z);if(d<9)st.shake=Math.max(st.shake||0,0.35*(1-d/9));}m.reb=a.x[1];
  },
  tabique(e,a,m,g,t,u,k,f){
    const C=PES_T.tabique,s=Math.sin(f),w=mira(e,m,1.6,0.75),re=Math.sin(t*1.1),q0=Math.max(0,Math.abs(s)-0.2);
    // avanza como quien mueve un ropero: una esquina y después la otra
    g("ba",-0.02*k,s*0.17*k,-Math.cos(f)*0.035*k);m.o[1]=0.035*Math.abs(Math.cos(f))*k;m.o[0]=Math.cos(f)*0.03*k;g("me",0.012*re,-s*0.04*k,0.01*Math.sin(t*0.7));g("al",0.02*re,-s*0.04*k,0);
    g("ca",0.05+w[1]*0.7+0.03*re,w[0],0.12*Math.sin(t*0.6)+0.05*s*k);
    for(const [l,i] of [["R",1],["L",-1]]){const p=Math.sin(t*0.9+(i>0?0:2.2));g("el"+l,-0.12-0.1*p-0.1*k*i*s,0,i*0.05*p);g("wr"+l,-0.15-0.12*p);g("xd"+l,-0.15-0.15*Math.sin(t*1.7+i));g("pi"+l,0.1*k*Math.max(0,i*s),i*s*0.3*k);}
    const caido=q=>{g("ba",-1.5*q);m.o[1]+=0.43*q;m.o[2]-=0.28*q;g("ca",0.75*q,0.25*q);for(const l of"RL"){g("el"+l,-0.35*q);g("wr"+l,0.5*q);}};
    switch(a.acc){
      case"empellon":{const T=C.empellon,q=_ps(u/(T*0.6)),v=_ps((u-T+0.1)/0.1),z=1-_ps((u-T-0.25)/0.3);g("ba",0.1*q*(1-v)-0.13*v*z);g("me",0.06*q-0.1*v*z);m.o[2]=0.18*q*(1-v)-0.3*v*z;for(const [l,i] of [["R",1],["L",-1]]){g("el"+l,(0.1*q*(1-v)-1.35*v)*z,0,-i*0.1*v*z);g("wr"+l,(0.3*q+0.5*v)*z);g("xd"+l,0.4*v*z);}g("ca",0.2*q);m.rap=v>0?36:12;break;}
      case"embiste":{const q=_ps(u/0.4);g("ba",0.12*q,Math.sin(t*19)*0.012*q,Math.sin(t*23)*0.012*q);m.o[2]=0.14*q;for(const l of"RL"){g("el"+l,-0.8*q);g("wr"+l,0.4*q);}g("ca",0.25*q);m.rap=12;break;}
      case"arrasa":g("ba",-0.1,Math.sin(t*13)*0.03,Math.sin(t*11)*0.03);for(const l of"RL"){g("el"+l,-1.15);g("wr"+l,0.6);}m.rap=16;if(t-(m.arr||0)>0.28){m.arr=t;pesOye(e,"arrastre",0.8);puff(e.x,e.y+0.1,e.z,4,0x8c8478,1.6,0.6,2,0.7);}break;
      case"tumba":{const q=_ps(u/(C.tumba*0.7)),v=clamp((u-C.tumba+0.22)/0.32,0,1),z=v*v;g("ba",0.13*q*(1-z),0,Math.sin(t*3.1)*0.03*q*(1-z));g("ca",-0.3*q*(1-z));for(const l of"RL")g("el"+l,-0.5*q*(1-z));caido(z);m.rap=z>0?46:10;break;}
      case"tumbado":caido(1);g("ca",0.08*Math.sin(t*2.2),0.2*Math.sin(t*1.3));for(const l of"RL"){g("el"+l,-0.1+0.1*Math.sin(t*2+(l==="R"?0:1)));g("xd"+l,0.2*Math.sin(t*4+(l==="R"?0:2)));}m.rap=30;if(m.golN!==a.n){m.golN=a.n;const c=-Math.sin(e.g.rotation.y),z=-Math.cos(e.g.rotation.y);for(let i=0;i<4;i++)puff(e.x+c*i*0.7,e.y+0.1,e.z+z*i*0.7,12,0x8c8478,3.4,0.9,2,1);const d=Math.hypot(st.x-e.x,st.z-e.z);if(d<16)st.shake=Math.max(st.shake||0,0.8*(1-d/16));}break;
      case"levanta":{const q=1-_ps(u/(C.levanta*0.85));caido(q);g("ba",0,0,Math.sin(t*9)*0.03*q);m.rap=16;break;}
      case"recupera":g("ba",0.05);break;
    }
    if(k>0.2&&a.acc==="anda"){const n=Math.floor(m.fase*2);if(m.pasN!==n){m.pasN=n;pesOye(e,"arrastre",0.7);}}
  },
  recado(e,a,m,g,t,u,k,f){
    const i=a.x[0]&3,C=PES_T.recado,s=Math.sin(f),w=mira(e,m,0.15,0.6);let al=0.08+0.05*Math.sin(t*1.3+i),v=1;
    m.o[1]=0.012*Math.max(0,s)*k;
    switch(a.acc){
      case"susurra":{const q=_ps(u/0.35);al=0.5*q;v=2.6;m.o[1]=0.02*q;m.o[2]=0.05*q;m.rap=14;break;}
      case"roza":al=0.3;v=3;m.rap=30;break;
      case"huye":al=-0.04;v=2;m.rap=18;break;
    }
    // la falda ondea de adelante hacia atrás; la cara se despega del piso para mirar
    g("b"+i,0.03*s*k,s*0.09*k,0.04*Math.cos(f)*k);g("c"+i,-al-0.12*k+w[1]*0.15,w[0]*0.7,0.12*Math.sin(t*0.9+i)*(1-k)+s*0.08*k);
    g("f"+i,0.14*Math.sin(t*2.4*v)*0.6+0.12*Math.sin(f+1.2)*k);g("l"+i,0,0.1*s*k,-0.1-0.12*Math.sin(t*2.1*v+1)-0.1*Math.sin(f)*k);g("r"+i,0,0.1*s*k,0.1+0.12*Math.sin(t*2.1*v+2)+0.1*Math.sin(f)*k);
    g("t"+i,0.03*Math.sin(f-1)*k,-Math.sin(f-1)*0.3*k-0.08*Math.sin(t*0.8),0);g("u"+i,0,-Math.sin(f-2)*0.42*k-0.1*Math.sin(t*0.8-1));
  }
});
const oculta=(o,s)=>o.scale.setScalar(Math.max(0.001,s));
Object.assign(PES_FORMA,{
  ovillo(a,m,h,c,e){
    const t=performance.now()/1000,dt=Math.min(0.1,t-(m.ciT||t));m.ciT=t;if(m.ci===undefined)m.ci=m.cierra||0;m.ci+=((m.cierra||0)-m.ci)*(1-Math.exp(-16*dt));
    const ab=1-_ps((m.ci-0.45)/0.35),bo=_ps((m.ci-0.2)/0.4);for(const b of["cuerpo","pe","cad"])oculta(h[b],b==="cuerpo"?ab:ab<0.01?0.001:1);
    oculta(h.bola,bo*(a.x[0]&&a.acc!=="rueda"?0.9:1));m.rodo=(m.rodo||0)-(m.vx*-Math.sin(e.g.rotation.y)+m.vz*-Math.cos(e.g.rotation.y))*dt/0.45;h.bola.rotation.set(m.rodo,0,0);h.bola.position.y=h.bola.userData.p.y-(a.x[0]&&a.acc!=="rueda"?0.04:0);
    h.raiz.rotation.set(0,0,0);if(bo>0.5){h.raiz.position.copy(h.raiz.userData.p);}
  },
  tabique(){},
  recado(a,m,h){for(let i=0;i<4;i++)oculta(h["b"+i],i===(a.x[0]&3)?1:0.001);}
});

/* ---- ruidos propios ---- madera, papel y hueso; nada agudo ni gritado */
const luego=(ms,f)=>audLuego(()=>{if(!paused)f();},ms);
Object.assign(PES_SFX,{
  doblez:v=>{_noiseBurst(0.07,1500,"bandpass",2,0.13*v,600);tone(120+Math.random()*50,70,0.06,"square",0.03*v);luego(45,()=>_noiseBurst(0.05,2300,"bandpass",3,0.06*v,1200));},
  estirada:v=>{for(let i=0;i<8;i++)luego(i*85,()=>{_noiseBurst(0.06,900+i*130,"bandpass",2,0.11*v,500);tone(95+i*7,70,0.05,"square",0.022*v);});_noiseBurst(0.9,420,"bandpass",1.4,0.05*v,900);},
  hoja:v=>{_noiseBurst(0.32,700,"lowpass",0.8,0.3*v,160);tone(82,38,0.3,"sine",0.16*v);},
  rodar:v=>{_noiseBurst(0.42,190,"lowpass",1,0.26*v,120);tone(56+Math.random()*10,44,0.36,"triangle",0.09*v);_noiseBurst(0.08,1100,"bandpass",2,0.05*v,500);},
  topon:v=>{_noiseBurst(0.22,520,"lowpass",1,0.34*v,120);tone(92,34,0.26,"sine",0.2*v);for(let i=0;i<4;i++)luego(60+i*45,()=>_noiseBurst(0.05,1400,"bandpass",2,0.05*v,700));},
  cierra:v=>{for(let i=0;i<9;i++)luego(i*62,()=>{_noiseBurst(0.05,1000+i*70,"bandpass",3,0.09*v,500);tone(150-i*7,80,0.045,"square",0.024*v);});},
  arrastre:v=>{_noiseBurst(0.38,320,"bandpass",1.2,0.17*v,210);tone(66+Math.random()*12,50,0.3,"sawtooth",0.035*v);},
  cruje2:v=>{for(let i=0;i<5;i++)luego(i*190+Math.random()*60,()=>{tone(74+Math.random()*26,52,0.2,"sawtooth",0.045*v);_noiseBurst(0.12,620,"bandpass",3,0.07*v,340);});},
  derrumbe:v=>{_noiseBurst(0.7,300,"lowpass",0.8,0.5*v,70);tone(60,26,0.6,"sine",0.3*v);for(let i=0;i<7;i++)luego(90+i*60,()=>_noiseBurst(0.06,800+Math.random()*900,"bandpass",2,0.06*v,400));},
  susurro:v=>{for(let i=0;i<5;i++)luego(i*165+Math.random()*50,()=>_noiseBurst(0.1+Math.random()*0.08,900+Math.random()*700,"bandpass",4,0.12*v,600+Math.random()*900));},
  roce:v=>{_noiseBurst(0.3,700,"bandpass",1.2,0.1*v,300);}
});
Object.assign(PES_SON,{
  ovillo:{manazo:[["grunido",0.9]],enrolla:[["cierra",1.5],["grunido",0.7]],rueda:[["rodar",1.2]],aturdido:[["topon",1.2],["grunido",0.5]]},
  tabique:{empellon:[["cruje2",1],["grunido",0.8]],embiste:[["cruje2",1.3],["ruge",0.6]],tumba:[["cruje2",1.8]],tumbado:[["derrumbe",1.5]],levanta:[["cruje2",1]]},
  recado:{susurra:[["susurro",1.6]],roza:[["roce",1.2]],huye:[["susurro",0.6]]}
});

/* ---- al motor ---- lo que se le ve decide si hay punto débil: el caparazón cerrado y el muro de frente no tienen */
const anima=(e,dt)=>{if(enRed)cpMide(e);pesAnima(e,dt);};
const frenteDe=(e,ox,oz)=>pesRel(e,ox,oz)[0];
const impacto=(e,z)=>{const a=e.pes,v=a.k==="ovillo"&&a.x[0]||a.k==="tabique"&&!z&&a.acc!=="tumbado";e.zm.gp=Math.min(a.k==="tabique"?0.4:1.2,(e.zm.gp||0)+(z?0.45:0.15));e.zm.gl=Math.random()*2-1;return v?"clang":"hit";};
const APUNTA={
  ovillo:(e,...r)=>e.pes.x[0]||frenteDe(e,r[0],r[2])<0.2?0:pesApunta(e,...r),
  tabique:(e,...r)=>{const z=pesApunta(e,...r),b=e.pes.acc==="tumbado"||e.pes.acc==="levanta",f=frenteDe(e,r[0],r[2])>0;return z===1?b||!f?1:0:z===2&&(f||b)?2:0;},
  recado:()=>0
};
// al morir se abre: nadie queda tirado como pelota ni con otra cara encima
// muerto cae entero, como un tabique: sus puntos se amarran todos con todos y no se arruga
function tabTieso(V){
  if(!V||V.tieso)return;V.tieso=1;const C=V.cae,n=V.n,I=V.nom.map((k,i)=>/^(ba|me|al|ca|el.|pi.)$/.test(k)?i:-1).filter(i=>i>=0);for(const [a,b] of C.L)if(b>=n&&/^(al|ca|pi.)$/.test(V.nom[a]))I.push(b);
  for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length;j++)C.L.push([I[i],I[j],1]);
  V.gr=Array.from(V.gr);V.gr[V.idx.ba]=0.1;V.gr[V.idx.me]=V.gr[V.idx.al]=0.27;V.nom.forEach((k,i)=>{if(/^el/.test(k))V.gr[i]=0.12;});
}
const cae={ovillo:e=>{const K=e.zm.K;if(K){for(const b of["cuerpo","pe","cad"])K.h[b].scale.setScalar(1);K.h.bola.scale.setScalar(0.001);}pesCae(e,0.6);},tabique:e=>{tabTieso(e.zm.K?.V);pesCae(e,0.45);},recado:e=>pesCae(e,0.5)};
for(const k in APUNTA)Object.assign(JEFX[k],{anima,impacto,apunta:APUNTA[k],cae:cae[k],caidos(){},probar:pesProbar});
}
