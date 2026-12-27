/* Metrorunners · js/juego/pesadillas-grandes-vista.js — cómo se ve, se mueve y suena La Camilla (reglas en pesadillas-grandes.js).
   Usa el mismo dibujo en lote y la misma animación que las demás (pesadillas-vista.js y pesadillas-poses.js); aquí van sus extremidades, posturas, voces,
   las sondas que se estiran y la vista borrosa después del pinchazo. Solo navegador. Script clásico. */
"use strict";
const _pgL=n=>[0,1,2,3,4,5].map(i=>["f"+i,"t"+i,"m"+i,i%2?0.5:0,[i<3?n:-n,1,0]]);
Object.assign(PESP,{
  camilla:{mancha:1.5,largoM:1.8,raiz:"cuerpo",pecho:"pcF",zanc:1.7,apoya:0.55,sube:0.28,peso:0.5,L:[..._pgL(0.6),["shR","elR","wrR",null,[0.6,-0.6,0.4]],["shL","elL","wrL",null,[-0.6,-0.6,0.4]]],
    debil:[[1,"caF",[0,0.16,-0.06],0.27],[2,"caV",[0,0.18,0.26],0.27],[3,"caM",[0,0.16,-0.26],0.27],[4,"bo0",[0,-0.3,0],0.2],[5,"bo1",[0,-0.3,0],0.2]],
    grosor:{cuerpo:0.3,peF:0.3,pcF:0.25,caF:0.16,peV:0.28,caV:0.16,peM:0.28,caM:0.16,f:0.06,t:0.05,m:0.06}}
});

Object.assign(PES_POSE,{
  camilla(e,a,m,g,t,u,k,f){
    const C=PES_T.camilla,q=a.x[0],s=Math.sin(f),h=Math.abs(Math.sin(f)),caza=e.prov>0,fe=q===0?1:0,vi=q===1?1:0,mi=q===2?1:0;m.lat=0;
    // quien manda levanta la cabeza; los otros dos se dejan llevar
    g("peF",fe?0.06:-0.2);g("pcF",fe?0.1:-0.32,fe?Math.sin(t*2.6)*0.22:0,fe?s*0.14:0.1);g("caF",fe?0.06:-0.35,Math.sin(t*1.7)*(fe?0.45:0.1),fe?Math.sin(t*2.6)*0.3:0.35);camBocas(g,t,a,fe,vi,mi);
    g("peV",vi?-0.24:0.03);g("caV",vi?-0.55+Math.sin(t*1.2)*0.1:0.16,vi?Math.sin(t*0.9)*0.4:0.2);for(const [b,l] of [["svL",-1],["svR",1]])if(vi)g(b,-0.5-0.12*Math.sin(t*1.6+l),l*0.4);
    g("peM",mi?0.24:-0.02);g("caM",mi?0.42:-0.2,mi?Math.sin(t*31)*0.07:0.15,mi?Math.sin(t*27)*0.05:0);
    for(let i=0;i<4;i++){g("sa"+i,0.12+Math.sin(t*1.9+i)*0.12+0.2*k,0,Math.sin(t*1.4+i*2)*0.1);g("sb"+i,Math.sin(t*2.1+i)*0.14);g("sc"+i,Math.sin(t*2.4+i*1.3)*0.18);}
    g("por",0,0,Math.sin(f+0.6)*0.05*k+Math.sin(t*1.5)*0.015);for(const b of ["bo0","bo1"])g(b,Math.sin(f*1+t)*0.1*k,0,Math.sin(t*2.3+(b==="bo1"?1:0))*(0.05+0.2*k));
    let R=[fe,0.62,2.05,-0.5],L=[fe,-0.62,2.05,-0.5];
    if(fe){ // anda a saltitos, balanceándose y braceando como quien vuelve a caminar
      m.o[1]=0.2*h*k+0.04*Math.sin(t*4)*(1-k);m.o[0]=Math.sin(f)*0.12*k;g("cuerpo",Math.cos(f*2)*0.05*k,0,s*0.1*k+Math.sin(t*2.6)*0.03);R=[1,0.72,2.25+0.3*Math.sin(f),-0.35-0.2*Math.cos(f)];L=[1,-0.72,2.25-0.3*Math.sin(f),-0.35+0.2*Math.cos(f)];
    }else if(vi){m.o[1]=-0.16;g("cuerpo",0.07+Math.sin(f)*0.015*k,0,s*0.03*k);} // se echa hacia atrás, a tirones
    else{m.o[1]=-0.07;m.o[0]=Math.sin(t*38)*0.012;g("cuerpo",-0.04,Math.sin(t*3)*0.04,s*0.05*k);}
    const V=camBlanco(e,a),sonda=(x,y,z,r)=>{for(let i=0;i<4;i++){const j=r?Math.sin(t*(38+i*3)+i)*r:0;g("sa"+i,x+j,0,z*(i%2?-1:1));g("sb"+i,y-j);g("sc"+i,(i%2?-0.5:-0.75)+j);}};
    switch(a.acc){
      case"tensa":{const w=_ps(u/(C.tensa*0.6));sonda(2.3*w,0.35*w,0.28*w,0.05*w);m.o[1]-=0.12*w;m.o[2]+=0.14*w;g("cuerpo",0.06*w);m.lat=0.35*w;m.rap=14;break;}
      case"lanza":case"jala":{for(let i=0;i<4;i++){g("sa"+i,1.28+0.06*(i%2),0,V[0]+(i%2?-0.05:0.05));g("sb"+i,-0.23);g("sc"+i,-0.91);}m.lat=a.acc==="lanza"?_ps(u/(C.lanza*0.6))*(1-_ps((u-C.lanza-0.1)/0.3))*V[1]:V[1];m.o[2]-=a.acc==="lanza"?0.2:-0.2;m.rap=40;break;}
      case"pincha":{const w=_ps((u-C.pincha*0.4)/0.1);for(let i=0;i<4;i++){g("sa"+i,lerp(2.2,1.3,w),0,V[0]);g("sb"+i,-0.23);g("sc"+i,-0.91);}m.lat=w*Math.min(0.9,V[1]);m.rap=34;break;}
      case"brinca":{const w=_ps(u/0.35),b=Math.abs(Math.sin(u*11));m.o[1]=-0.34*w+0.16*b*w;g("caF",0.3*w,0,Math.sin(t*12)*0.15);R=[1,0.5+0.16*b,2.7+0.15*b,-0.3];L=[1,-0.5-0.16*b,2.7+0.15*b,-0.3];g("cuerpo",0.06*w,0,Math.sin(u*11)*0.07);m.rap=18;break;}
      case"disputa":{ // cada uno tira para su lado; el que gana se levanta y los otros ceden
        const w=_ps(u/0.2)*(1-_ps((u-C.disputa+0.3)/0.3)),n=Math.floor(u/0.36),l=n%2?1:-1,z=Math.sin(Math.min(1,(u/0.36%1)*1.6)*Math.PI);
        m.o[2]+=l*0.34*z*w;m.o[0]+=Math.sin(n*2.3)*0.16*z*w;m.o[1]+=0.06*z*w;g("cuerpo",l*0.07*z*w,Math.sin(n*1.7)*0.17*z*w,l*0.06*z*w);
        g("peF",0.1*w);g("pcF",-0.12*w,l*0.35*w);g("caF",-0.1*w,(l>0?0:2.2)*w*0.5+Math.sin(t*15)*0.16*w,Math.sin(t*9)*0.15);g("peV",-0.2*w);g("caV",-0.5*w,Math.sin(t*13+1)*0.35*w);g("peM",0.2*w);g("caM",0.35*w,Math.sin(t*14+2)*0.35*w);for(const [b,q2] of [["svL",-1],["svR",1]])g(b,-0.6*w-0.3*z*w,q2*0.3*w);
        R=[w,0.55,2.0+0.35*z,l>0?-1.05:0.6];L=[w,-0.55,2.0+0.35*z,l>0?-1.05:0.6];m.rap=20;break;}
      case"estrena":{ // se mira una pierna, después la otra, se las toca, zapatea y pega un salto
        const v=_ps(u/0.35),w1=v*(1-_ps((u-1.25)/0.3)),w2=_ps((u-1.4)/0.3)*(1-_ps((u-2.6)/0.3)),z=_ps((u-2.8)/0.25)*(1-_ps((u-4.45)/0.15)),sa=clamp((u-4.65)/0.6,0,1),j=Math.sin(sa*Math.PI),mi2=Math.max(w1,w2);
        g("peF",-0.12*mi2);g("pcF",-0.22*mi2,(w2-w1)*0.35);g("caF",-0.42*mi2+0.3*(z+j),(w2-w1)*0.45,0.16*Math.sin(u*9)*z);
        const gira=Math.sin(u*9)*0.16;if(w1>0.02)m.man[0]=[w1,1.12+gira,0.95,-1.75];if(w2>0.02)m.man[3]=[w2,-1.12+gira,0.95,-1.75];
        R=[1,lerp(0.72,0.86,w1),2.2-0.2*w1+0.5*(z+j),-0.4-0.5*w1];L=[1,-lerp(0.72,0.86,w2),2.2-0.2*w2+0.5*(z+j),-0.4-0.5*w2];
        if(z>0.05){const n=Math.floor(u*7);for(let i=0;i<6;i++)if(((i%3)+(i<3?0:1)+n)%2){const l=i<3?1:-1;m.man[i]=[z,l*1.28,0.16+0.36*Math.sin((u*7%1)*Math.PI),-[1.2,-0.05,-1.3][i%3]];}m.o[1]+=0.1*Math.abs(Math.sin(u*7*Math.PI))*z;m.o[0]+=Math.sin(u*11)*0.1*z;g("cuerpo",0,0,Math.sin(u*11)*0.06*z);if(m.tacN!==n){m.tacN=n;pesOye(e,"taco",1);}}
        if(sa>0&&sa<1){m.lib=1;m.o[1]=0.75*j;if(m.riN!==a.n){m.riN=a.n;pesOye(e,"risa",1.5);}}else if(u>=5.25)m.o[1]=-0.22*(1-_ps((u-5.25)/0.3));m.rap=mi2>0.1?9:24;break;}
      case"gira":m.lib=1;m.o[1]=0.4*Math.sin(Math.min(1,u/C.gira)*Math.PI);R=[1,1,2.5,0];L=[1,-1,2.5,0];for(let i=0;i<6;i++){const l=i<3?1:-1,w=Math.sin(u*16+i*1.05);m.man[i]=[1,l*(2.05+0.3*w),1.15+0.5*w,(i%3-1)*1.35];}g("caF",0.4);m.rap=26;break;
      case"chilla":{const w=_ps(u/0.25);g("peM",0.2*w);g("caM",0.35*w,Math.sin(t*44)*0.12*w);m.o[2]+=0.25*w;m.o[1]-=0.1*w;g("cuerpo",0.12*w);m.rap=20;break;}
      case"espanto":g("cuerpo",-0.06,0,Math.sin(t*9)*0.07);g("caM",0.1,Math.sin(t*20)*0.3);m.o[1]+=0.06*Math.abs(Math.sin(f*2));m.rap=18;break;
      case"choca":{const w=1-_ps((u-C.choca+0.4)/0.4);m.o[1]=-0.3*w;g("cuerpo",-0.1*w,0,0.15*w*Math.sin(t*1.9+1));for(const b of ["caF","caM"])g(b,-0.4*w,Math.sin(t*3)*0.2);g("caV",0.3*w);break;}
      case"recupera":m.o[1]-=0.1;break;
    }
    m.man[6]=R;m.man[7]=L;camVoz(e,a,m,k,t);
  }
});
// hacia quién van las sondas: [ángulo, cuánto se estiran]
function camBlanco(e,a){
  const id=(a.x[1]>>2)-1;let s=null;if(id>=0){const j=players.find(j=>(j.id??0)===id);s=j?j.st:null;if(!s&&enRed)s=st;}else s=(e.obj&&e.obj.st)||st;if(!s)return[0,4];
  const [p,q]=pesRel(e,s.x,s.z),d=Math.hypot(p-2,q);return[clamp(Math.atan2(q,Math.max(0.5,p-1.6)),-0.6,0.6),clamp((d-0.55)/0.95,0.4,9)];
}

/* ---- lo que cambia de tamaño o se abre ---- */
const PES_FORMA={
  camilla(a,m,h,c){
    m.latc=(m.latc||0)+((m.lat||0)-(m.latc||0))*c;const L=1+m.latc;for(let i=0;i<4;i++)for(const b of ["sb","sc"]){const o=h[b+i];o.position.copy(o.userData.p).multiplyScalar(L);}
    for(let i=0;i<2;i++){const v=a.x[1]&1<<i,o=h["bo"+i];if(!v&&o.scale.x>0.5&&m.ya)camRevienta(o);o.scale.set(v?1:0.5,v?1:0.28,v?1:0.4);}m.ya=1;
  }
};
const _pgV=new THREE.Vector3();
function camRevienta(o){o.updateWorldMatrix(true,false);_pgV.setFromMatrixPosition(o.matrixWorld);puff(_pgV.x,_pgV.y-0.3,_pgV.z,26,0xa9b58c,3,1.5,9,0.7);sfxEn("plaf",{x:_pgV.x,y:_pgV.y,z:_pgV.z},45);}

/* ---- voces y ruidos propios ---- */
const _pgT=(ms,f)=>audLuego(()=>{if(!paused)f();},ms);
const PES_SFX={
  puertas:v=>{_noiseBurst(0.85,1800,"bandpass",1.2,0.1*v,600);_pgT(620,()=>{tone(130,70,0.12,"square",0.05*v);_noiseBurst(0.12,900,"lowpass",1,0.12*v,300);});},
  cadena:v=>{for(let i=0;i<7;i++)_pgT(i*130,()=>tone(900+Math.random()*900,500,0.06,"triangle",0.03*v));_noiseBurst(1,420,"bandpass",2,0.04*v,900);},
  risa:v=>{let p=330+Math.random()*60;for(let i=0;i<6;i++)_pgT(i*115+(i>3?90:0),()=>{const q=p*(1+0.12*Math.sin(i*2));tone(q,q*0.72,0.085,"sawtooth",0.028*v);_noiseBurst(0.08,1300,"bandpass",2,0.035*v,800);});}, // entrecortada
  tararea:v=>{[0,4,7,4,5,2,0].forEach((n,i)=>_pgT(i*235,()=>{const q=196*2**(n/12);tone(q,q*0.985,0.22,"triangle",0.035*v);tone(q*2.01,q*1.98,0.2,"sine",0.01*v);}));},
  taco:v=>{tone(165+Math.random()*50,90,0.05,"square",0.03*v);_noiseBurst(0.04,1900,"bandpass",2,0.07*v,900);},
  jadeo:v=>{for(let i=0;i<4;i++)_pgT(i*210,()=>_noiseBurst(0.13,i%2?1500:900,"bandpass",1.6,0.05*v,i%2?900:1400));},
  queja:v=>{tone(168,122,0.9,"sawtooth",0.024*v);tone(340,240,0.85,"triangle",0.016*v);_noiseBurst(0.9,700,"bandpass",2,0.03*v,420);_pgT(1000,()=>tone(150,104,0.6,"sawtooth",0.02*v));},
  alarido:v=>{tone(240,150,0.9,"sawtooth",0.03*v);tone(122,92,1,"sawtooth",0.026*v);_noiseBurst(0.9,520,"bandpass",2,0.05*v,320);}, // antes era un chillido agudo de mujer; Matías lo pidió fuera (2026-12-22): ahora es un quejido ronco
  sollozo:v=>{for(let i=0;i<3;i++)_pgT(i*190,()=>{tone(510,430,0.12,"triangle",0.022*v);_noiseBurst(0.1,1900,"bandpass",2,0.02*v,1300);});},
  ruedas:v=>{tone(1250+Math.random()*350,900,0.13,"triangle",0.012*v);tone(310+Math.random()*80,180,0.05,"square",0.016*v);_noiseBurst(0.07,2600,"bandpass",3,0.03*v,1500);},
  sondas:v=>{tone(190,520,1,"triangle",0.03*v);_noiseBurst(1,900,"bandpass",5,0.05*v,2600);},
  latigo:v=>{_noiseBurst(0.22,1200,"bandpass",2,0.16*v,4200);tone(700,140,0.16,"triangle",0.04*v);}
};
const _pesOye=pesOye;pesOye=function(e,k,v=1,o){const f=PES_SFX[k];if(!f)return _pesOye(e,k,v,o);const C=PES_T[e.pes.k],g=C.seVe?170:C.grande?95:60,q=v*clamp(1.12-Math.hypot(st.x-e.x,st.z-e.z,st.y-e.y)/g,0,1);if(q>0.03)audDesde(e,()=>f(q));};
Object.assign(PES_SON,{
  camilla:{disputa:[["queja",1.4],["sollozo",1.4],["jadeo",1.2],["cadena",0.7]],estrena:[["tararea",1]],tensa:[["sondas",1.3]],lanza:[["latigo",1.4]],jala:[["plastico",1]],pincha:[["inhalan",0.5]],brinca:[["risa",1.6]],gira:[["risa",1.4],["ruedas",1.5]],chilla:[["alarido",1.9]],espanto:[["ruedas",1.6]],choca:[["martillazo",1],["ruedas",1.6]]}
});
// tres bocas y cuatro manos que no paran: el feliz tararea o se ríe, el viejo mastica el aire y el asustado castañetea
function camBocas(g,t,a,fe,vi,mi){
  const c=a.acc,ri=c==="brinca"||c==="gira"||c==="estrena"?1:0,to=c==="disputa"?1:0,ja=fe?0.05+0.1*Math.max(0,Math.sin(t*6.5))*Math.max(0,Math.sin(t*0.8))+ri*(0.16+0.14*Math.abs(Math.sin(t*11))):0.03;
  g("x_m0",-(ja+to*0.3));g("x_m1",0.05+0.07*Math.sin(t*2.3)*Math.sin(t*0.7)+(vi?0.16:0)+to*0.3);g("x_m2",-(0.03+(mi?0.05*Math.abs(Math.sin(t*24)):0.02)+(c==="chilla"?0.45:0)+to*0.28));
  g("x_c1",0.03*Math.sin(t*1.1),0.1*Math.sin(t*0.63));g("x_c2",0.04*Math.sin(t*1.5),(mi?0.02*Math.sin(t*33):0.08*Math.sin(t*0.5)));
  for(const [l,q] of [["R",0],["L",1.9]]){const d=fe?0.15+0.16*Math.sin(t*5+q)-ri*0.2:0.35+0.08*Math.sin(t*1.3+q),v=(vi?0.35:0.1)+0.14*Math.sin(t*2.6+q);g("xd"+l,-d);g("xe"+l,-d*1.2);g("xp"+l,-d*0.4);g("xf"+l,v);g("xg"+l,v);g("xh"+l,v*0.3);}
}
function camVoz(e,a,m,k,t){
  if(k>0.15&&t-(m.son||0)>0.3){m.son=t;pesOye(e,"ruedas",0.8);}
  if(t<(m.voz||0)||a.acc!=="anda")return;m.voz=t+2.2+Math.random()*2.6;pesOye(e,[["tararea","risa","jadeo"],["queja"],["sollozo"]][a.x[0]][Math.random()*(a.x[0]?1:3)|0],1);
}

/* ---- después del pinchazo: borroso y lento un rato ---- */
let _mareo=0;
function camMareo(dt){
  const q=clamp((st.marT||0)/1.2,0,1);_mareo+=(q-_mareo)*Math.min(1,dt*6);const s=renderer.domElement.style;
  if(_mareo<0.02){if(s.filter)s.filter="";return;}const t=performance.now()/1000;s.filter="blur("+(_mareo*(2.4+1.4*Math.sin(t*2.3))).toFixed(1)+"px) saturate("+(1-0.45*_mareo).toFixed(2)+")";
}
function pesGrandeImpacto(e,z){
  const a=e.pes;e.zm.gp=Math.min(0.5,(e.zm.gp||0)+(z?0.25:0.08));e.zm.gl=Math.random()*2-1;
  if(z>3){pesOye(e,"valvula",0.4);return"plaf";}return"hit";
}
Object.assign(JEFX.camilla,{anima:pesAnima,impacto:pesGrandeImpacto,apunta:pesApunta,cae:e=>pesCae(e,0.35),caidos:camMareo,probar:pesProbar});
