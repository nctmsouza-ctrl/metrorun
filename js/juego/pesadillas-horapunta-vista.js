/* Metrorunners · js/juego/pesadillas-horapunta-vista.js — cómo se ve, se mueve y suena La Hora Punta (reglas en pesadillas-horapunta.js).
   Además de la postura: la ola de gente que barre la calle, el viento que corre hacia ella, el brillo de sus tres luces y el temblor del suelo.
   Usa el dibujo en lote de pesadillas-vista.js. Solo navegador. Script clásico. */
"use strict";
PESP.horapunta={piel:{doble:false,grano:0.75,hondo:0.007,mojado:0.24,herida:0.7,rubor:"0.03,-0.05,-0.03",sangre:0x24090a,pecho:[0,6.4,1.2,2.6,0.07]},mancha:4.6,largoM:1,raiz:"base",pecho:"tr2",zanc:4,apoya:0.6,sube:0,peso:0,L:[["shL","elL","wrL",null,[-1,0.5,0.7]],["shR","elR","wrR",null,[1,0.5,0.7]]],
  debil:[[1,"lu0",[0,0,-0.05],0.42],[2,"lu1",[0,0,-0.05],0.42],[3,"lu2",[0,0,-0.05],0.46]],
  grosor:{base:0.9,tr0:1.5,tr1:1.4,tr2:1.3,tr3:1.1,cr1:0.7,cr2:1,cab:0.7,hal:0.1,man:0.4,pu:0.4,pe:0.3,pa:0.3,pi:0.2,lu0:0.3,lu1:0.3,lu2:0.3,sh:0.7,el:0.55,wr:0.45,de:0.25,f:0.5,g:0.5}};
for(const b of ["sh","el","wr","de","pu","pe","pa","pi"])for(const l of ["L","R"])PESP.horapunta.grosor[b+l]=PESP.horapunta.grosor[b];

// los brazos eran blancos y a rayas: van apagados y amoratados, y se aclaran hacia la mano
const HORA_BRAZO={sh:[0.72,0.68,0.72],el:[0.68,0.64,0.69],wr:[0.86,0.83,0.9],de:[1.05,1.03,1.1]},HORA_CUERPO=[0.8,0.83,0.9];
function horaTinte(K){horaHombro();const T=K.tinte=new Float32Array(K.V.n*4).fill(1);K.V.nom.forEach((b,i)=>{if(!/^(pu|hal|lu)/.test(b))T.set(HORA_CUERPO,i*4);});for(const h in HORA_BRAZO)for(const l of "LR"){const i=K.V.idx[h+l];if(i!==undefined)T.set(HORA_BRAZO[h],i*4);}}
PES_POSE.horapunta=(e,a,m,g0,t,u,k,f)=>{
  if(e.zm.K&&!e.zm.K.tinte)horaTinte(e.zm.K);
  let cae=0,lad=0;const g=(b,x=0,y=0,z=0)=>{if(b[0]==="t"||b[0]==="c"){cae+=x;lad+=z;}g0(b,x,y,z);}; // cuánto se inclina la cabeza: el pelo, que pesa, cuelga igual
  const C=PES_T.horapunta,tr=["tr0","tr1","tr2","tr3"],dobla=(v,w=v)=>{for(const b of tr)g(b,v);g("cr1",w);g("cr2",w);},tiemble=v=>{m.o[0]+=Math.sin(t*47)*v;g("tr2",0,0,Math.sin(t*39)*v*0.5);};
  // en reposo: marea lenta, la gente que se asoma y braceos sueltos
  tr.forEach((b,i)=>g(b,Math.sin(t*0.9-i*0.7)*0.03,Math.sin(t*0.5-i*0.5)*0.04,Math.sin(t*0.7-i*0.8)*(0.03+0.02*k)));g("cr1",Math.sin(t*0.9-3)*0.04);
  // duerme: la cabeza se mece como en un viaje largo, el pelo va atrasado y el halo tiembla
  const fu=horFuria(a)?1:0,bo=v=>g("man",-v),cab=(x,y=0,z=0)=>g("cr2",x+Math.sin(t*0.9-3.8)*0.05,y+Math.sin(t*0.43)*0.14,z+Math.sin(t*0.61)*0.09);cab(-0.04*fu);bo(0.03+0.1*fu+0.02*Math.sin(t*1.1));
  g("hal",Math.sin(t*0.8)*0.02,0,Math.sin(t*0.37)*0.06+fu*Math.sin(t*9)*0.012);
  ["L","R"].forEach((l,i)=>{const q=t*0.8+i*2;g("pe"+l,Math.sin(q)*0.04+0.1*k,0,Math.sin(q*0.7)*0.04);g("pa"+l,Math.sin(q-0.8)*0.07+0.06*k,0,Math.sin(q*0.7-0.7)*0.06);g("pi"+l,Math.sin(q-1.6)*0.1,0,Math.sin(q*0.7-1.4)*0.08);});
  const puerta=v=>{g("puL",0,v);g("puR",0,-v);};puerta(HOR_ABRE.includes(a.acc)?1.9:0.05+0.03*Math.sin(t*1.7)); // cerradas dejan una rendija con luz
  for(let i=0;i<10;i++){const q=t*(1.6+i*0.13)+i*2.1;g("g"+i,Math.sin(q)*0.22,Math.sin(q*0.7)*0.25,Math.sin(q*1.2)*0.18);}
  for(let i=0;i<6;i++){const q=(k>0.05?f*1.2:t*0.8)+i*1.05;g("fa"+i,Math.sin(q)*(0.05+0.1*k),Math.cos(q)*(0.05+0.16*k));}
  m.o[1]=Math.sin(t*0.9)*0.06+Math.abs(Math.sin(f))*0.12*k;
  let L=[0.35*k,-3.6,2.4+0.8*Math.sin(f),-3.2-1.2*Math.cos(f)],R=[0.35*k,3.6,2.4-0.8*Math.sin(f),-3.2+1.2*Math.cos(f)];
  switch(a.acc){
    case"sale":case"hunde":{const q=a.acc==="sale"?1-_ps((u-0.5)/(C.sale-1)):_ps(u/(C.hunde-0.6));m.o[1]=-15.5*q;if(a.acc==="sale"&&u<0.2)m.oc[1]=m.o[1];m.rap=20;tiemble(0.06);dobla(0.08*Math.sin(t*2));L=[1-q*0.4,-4.6,1.2+9*q,-2.6];R=[1-q*0.4,4.6,1.2+9*q,-2.6];break;} // se iza con los brazos
    case"trueno":{const q=_ps(u/(C.trueno*0.6)),w=_ps((u-C.trueno*0.8)/(C.trueno*0.2));dobla(0.11*q-0.05*w,0.2*q);cab(0.5*q);bo(0.5*q);m.o[2]+=0.9*q;m.o[1]+=0.5*q;tiemble(0.05*q);L=[q,-5.4,7.5+1.5*q,0.6];R=[q,5.4,7.5+1.5*q,0.6];for(let i=0;i<10;i++)g("g"+i,0.4*q);m.rap=8;break;}
    case"trueno2":{const q=_ps(u/(C.trueno2*0.6));dobla(0.1*q,0.18*q);cab(0.4*q);bo(0.5*q);m.o[2]+=0.7*q;tiemble(0.05*q);L=[q,-5,6.5+1.5*q,0.4];R=[q,5,6.5+1.5*q,0.4];m.rap=12;break;}
    case"ola":{const q=_ps(u/0.28);dobla(-0.15*q,-0.2*q);cab(-0.2*q);bo(0.55);m.o[2]-=1.5*q;m.o[1]-=1.1*q;L=[1,-3.9,1.5,-5.2];R=[1,3.9,1.5,-5.2];m.rap=13;break;}
    case"resaca":{const q=1-_ps((u-horResaca(e)+1)/1),r=Math.sin(t*2.3);dobla((-0.13+0.015*r)*q,-0.1*q);cab(-0.3*q,0,0.2*q);bo(0.12*q);m.o[2]-=1.4*q;m.o[1]-=(1.2+0.12*r)*q;L=[q,-3.7,1.4,-4.6];R=[q,3.7,1.4,-4.6];m.rap=7;break;}
    case"alza":case"manotazo":{const [l,p,q,h]=horLugar(a.x[0]),s=l?1:-1,w=a.acc==="alza"?_ps(u/(C.alza*0.7)):1,pega=a.acc==="manotazo";
      const M=pega?[1,q,h+1.9,-p+0.9]:[w,lerp(s*4,q,0.35),11.5,1.6];if(l)R=M;else L=M;
      g("tr1",pega?-0.17:0.07*w,-s*(pega?0.12:-0.16)*w);g("tr2",pega?-0.2:0.08*w,-s*(pega?0.1:-0.14)*w);g("tr3",pega?-0.1:0);m.o[2]-=pega?1.3:-0.4*w;m.o[1]-=pega?0.5:0;cab(pega?-0.2:0.2*w,-s*0.2);bo(pega?0.35:0.1);g("de"+(l?"R":"L"),pega?-0.35:0.55*w);m.rap=pega?30:8;if(!pega)tiemble(0.02*w);break;}
    case"vomita":{const q=_ps(u/0.6),w=_ps((u-C.vomita*0.6)/0.15);dobla(0.08*q-0.2*w,0.1);cab(0.3*q-0.5*w);bo(0.25*q+0.3*w);m.o[1]-=0.6*w;for(const b of tr)g(b,0,0,Math.sin(t*16)*0.02);L=[q,-4.4,2,-3];R=[q,4.4,2,-3];m.rap=12;break;}
    case"barre":{const l=horLugar(a.x[0])[0],s=l?1:-1,q=_ps(u/(C.barre*0.7)),w=_ps((u-C.barre+0.05)/0.3),M=[1,lerp(s*(3+4*q),-s*4.5,w),1.1,lerp(-1.5,-6.5,Math.sin(Math.PI*Math.min(1,w*0.8)))];if(l)R=M;else L=M;
      const y=s*(-0.22*q+0.5*w);g("tr1",-0.12,y*0.6);g("tr2",-0.16,y);g("tr3",-0.1,y*0.5);cab(-0.15,y*0.5);bo(0.2);m.o[1]-=0.9;m.rap=w>0?26:10;break;}
    case"palmas":{const n=u>C.palmas+0.2&&fu?1:0,v=u-n*0.7,q=n?1:_ps(v/(C.palmas*0.7)),w=_ps((v-C.palmas+0.08)/0.1),y=lerp(11.5,0.8,w);dobla(0.1*q-0.28*w,0.1);cab(0.35*q-0.6*w);bo(0.3*q);m.o[2]-=1.4*w;m.o[1]-=0.9*w;L=[q,-1.9,y,lerp(-1,-5.2,w)];R=[q,1.9,y,lerp(-1,-5.2,w)];m.rap=w>0||n?32:8;tiemble(0.03*q*(1-w));break;}
    case"despierta":{const q=_ps(u/0.9),w=_ps((u-C.despierta*0.45)/0.2),z=1-_ps((u-C.despierta+0.5)/0.5);dobla((0.14*q-0.2*w)*z,0.15*q*z);cab((0.6*q-0.35*w)*z,0,Math.sin(t*31)*0.04*w*z);bo((0.2*q+0.55*w)*z);tiemble(0.07*w*z);g("hal",0,0,Math.sin(t*23)*0.05*w*z);L=[z,-5.8,4+5*q-2*w,-1.5*w];R=[z,5.8,4+5*q-2*w,-1.5*w];for(let i=0;i<10;i++)g("g"+i,Math.sin(t*27+i)*0.4*w);m.rap=16;break;}
    case"sacude":{const q=_ps(u/C.sacude),w=1-_ps((u-C.sacude-0.1)/0.4);tr.forEach((b,i)=>g(b,0,Math.sin(t*(9+q*12)-i)*0.1*q*w,Math.sin(t*(11+q*12)-i*0.8)*0.08*q*w));for(let i=0;i<10;i++)g("g"+i,Math.sin(t*30+i)*0.4*q);L=[q,-5,6,-1];R=[q,5,6,-1];m.rap=24;break;}
  }
  // le rompieron una luz: se echa atrás gritando con los brazos abiertos, después se dobla y se agarra la cara con las dos manos. Las luces que quedan no se tapan
  if(m.dol&&(a.acc==="resaca"||a.acc==="despierta")){const d=performance.now()/1000-m.dol.t,s=m.dol.s;if(d>2.6||d<0)m.dol=null;else{
    const w=_ps(d/0.13)*(1-_ps((d-0.42)/0.4)),z=_ps((d-0.45)/0.4)*(1-_ps((d-1.9)/0.7)),v=Math.max(w,z),r=Math.sin(t*31)*0.05;
    for(const b of tr)g(b,0.1*w-0.02*z,s*0.09*w,-s*0.09*w+s*0.03*z);g("cr1",0.2*w-0.12*z);cab(0.6*w+0.06*z+r*w,s*0.35*w+r*z,-s*0.25*w);bo(0.75*w+0.5*z);g("hal",0,0,(r*3)*v);
    m.o[2]+=1.1*w+0.3*z;m.o[1]+=1.3*w-0.2*z;tiemble(0.09*v);for(let i=0;i<10;i++)g("g"+i,Math.sin(t*27+i)*0.4*v);m.rap=24;
    const X=(i,l)=>{const A=i?R:L,ab=[l*(6.4+(l===s?1:0)),8.2+(l===s?1.4:0),0.4],ca=[l*1.2-0.2,8.3,-3.9];return [Math.max(A[0],v),...[0,1,2].map(k=>lerp(lerp(A[k+1],ab[k],w),ca[k],z))];};L=X(0,-1);R=X(1,1);}}
  for(const l of ["L","R"]){g0("pe"+l,-cae*0.55,0,-lad*0.4);g0("pa"+l,-cae*0.3,0,-lad*0.3);}
  m.man[0]=L;m.man[1]=R;PESV.L.horapunta?.piel?.mueve(e,Math.sin(t*0.9));
};
PES_FORMA.horapunta=(a,m,h,c,e)=>{
  if(!m.bri)m.bri=[0,1,2].map(i=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:horaHalo(),color:0xffd394,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.3}));s.position.z=-0.45;horaPega(e,m,h,i).add(s);return s;});
  const ab=HOR_ABRE.includes(a.acc),t=performance.now()/1000;m.bk=(m.bk||0)+((ab?1:0.12)-(m.bk||0))*c;const roja=horFuria(a);
  for(let i=0;i<3;i++){const v=!!(a.x[1]&1<<i),o=h["lu"+i];if(!v&&o.scale.x>0.5&&m.yaL)horaRompe(e,o,i);if(m.roto&&m.roto[i])m.roto[i].visible=!v;o.scale.setScalar(v?1:0.001);m.bri[i].visible=v;m.bri[i].material.opacity=m.bk*(0.85+0.15*Math.sin(t*23+i*5)*Math.sin(t*3.1+i));m.bri[i].scale.setScalar(1.3+1.7*m.bk);m.bri[i].material.color.setHex(roja?0xff8a5a:0xffd394);}m.yaL=1;
};
let _hoH=null;const horaHalo=()=>{if(_hoH)return _hoH;const c=mkCanvas(64,64),x=c.getContext("2d"),d=x.createRadialGradient(32,32,1,32,32,31);d.addColorStop(0,"rgba(255,255,255,1)");d.addColorStop(0.25,"rgba(255,255,255,.4)");d.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=d;x.fillRect(0,0,64,64);return _hoH=new THREE.CanvasTexture(c);};
const _hoV=new THREE.Vector3(),_hoD=new THREE.Vector3();
// el cuerpo se dibuja en lote y sus huesos no están en la escena: lo que se les cuelga no se veía. Esto sí está, y sigue a la luz i (pesPegados, pesadillas-vista.js)
function horaPega(e,m,h,i){const L=m.pega||(m.pega=[]);if(!L[i]){const g=L[i]=new THREE.Group();g.matrixAutoUpdate=false;g.visible=false;scene.add(g);PESV.pegados.push({e,g,b:h["lu"+i]});}return L[i];}
// lo que queda de la luz: un hueco negro con el vidrio en puntas por el borde
let _hoR=null;function horaHueco(e,o,i){
  const m=e.zm,L=m.roto||(m.roto=[]);if(L[i])return;
  if(!_hoR){const X=[],C=[],p=(a,r,z,c)=>{X.push(Math.cos(a)*r,Math.sin(a)*r,z);C.push(...c);},ne=[0.012,0.011,0.01],vi=[0.42,0.44,0.4],n=17;
    for(let k=0;k<n;k++){const a=k/n*6.283,b=(k+1)/n*6.283,h=(a+b)/2+Math.sin(k*7.3)*0.12,d=0.13+0.16*Math.abs(Math.sin(k*3.7));p(0,0,0,ne);p(a,0.43,0,ne);p(b,0.43,0,ne);if(k%4!==2){p(a,0.43,-0.05,vi);p(b,0.43,-0.05,vi);p(h,0.43-d,-0.09,vi);}}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(X,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();_hoR=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));}
  const q=L[i]=_hoR.clone();q.position.z=-0.12;horaPega(e,m,m.K.h,i).add(q);
}
function horaRompe(e,o,i=0){horaHueco(e,o,i);e.zm.dol={t:performance.now()/1000,s:i===1?1:-1};o.updateWorldMatrix(true,false);_hoV.setFromMatrixPosition(o.matrixWorld);puff(_hoV.x,_hoV.y,_hoV.z,40,0xffd9a0,7,3,9,0.7);puff(_hoV.x,_hoV.y,_hoV.z,20,0x9fb0b4,5,3,11,1);_hoD.set(camera.position.x-_hoV.x,0,camera.position.z-_hoV.z).normalize();FXT.relampago(_hoV.x+_hoD.x,_hoV.y,_hoV.z+_hoD.z,0xffdca8,4,0.32);GOLPE.pedazos(_hoV,_hoD,26,0.17,2);pesOye(e,"luzrota",1.6);st.shake=Math.max(st.shake||0,0.35);}

/* ---- lo que hace el suelo ---- la luz de su frente que se cuela por el hueco cuando la ola se abre, la cresta de las palmas y lo que tiembla donde va a caer la mano (avisos-piso.js) ---- */
const HMA={luz:null};
const HMA_FS=`uniform float o,t;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),w=fract(p);w=w*w*(3.-2.*w);return mix(mix(h(i),h(i+vec2(1,0)),w.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),w.x),w.y);}
void main(){float q=abs(v.x*2.-1.),l=1.-v.y,g=n(vec2(v.x*7.,l*26.+t*5.))*.6+n(vec2(v.x*17.,l*60.+t*9.))*.4,a=smoothstep(1.,.58,q+(g-.5)*.22)*(.55+.55*g)*smoothstep(0.,.05,l)*smoothstep(1.,.55,l);gl_FragColor=vec4(vec3(1.,.80,.56)*a*o,1.);}`;
function horaMarcasArma(){
  const L=PES_T.horapunta,m=HMA.luz=new THREE.Mesh(new THREE.PlaneGeometry(L.pasillo*2,L.olaLargo).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{o:{value:0},t:{value:0}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:HMA_FS,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));
  m.visible=false;scene.add(m);
}
function horaMarcas(e,t){
  const a=e.pes,C=PES_T.horapunta,m=e.zm,va=a.acc==="trueno"||a.acc==="trueno2"||a.acc==="ola";
  if(va&&horVar(a)===2){const [x,z]=horMundo(e,C.olaLargo/2+2,0),l=HMA.luz,u=l.material.uniforms;l.visible=true;l.position.set(x,groundYAt(x,z,e.y)+0.07,z);l.rotation.y=e.g.rotation.y;u.t.value=t%500;u.o.value=0.26*Math.min(1,a.t/0.5)*(0.88+0.12*Math.sin(t*19));}
  if(m.senN!==a.n&&a.acc==="barre"){m.senN=a.n;const [x,z]=horMundo(e,0,0),[x1,z1]=horMundo(e,1,0);const S=avpMedia({x,z,y:e.y,r:C.barreLargo,a:Math.atan2(z1-z,x1-x),piel:"rasgo"}),n=a.n;ZA._.add({step(){const b=e.pes;if(!enemies.includes(e)||b.n!==n)return false;S.paso(b.t/C.barre);if(b.t<C.barre)return true;S.pega();return false;},end(){S.fin();}});}
  if(a.acc==="alza"&&a.t>=C.alza*0.7&&m.palmaN!==a.n){m.palmaN=a.n;const [,p,q,h]=horLugar(a.x[0]),[x,z]=horMundo(e,p,q),S=avpCirculo({x,z,y:e.y+h,r:C.palma,cae:1}),n=a.n;
    ZA._.add({step(){const b=e.pes,T=C.alza*0.3+C.pega,s=b.acc==="alza"?b.t-C.alza*0.7:b.acc==="manotazo"?C.alza*0.3+b.t:-1;if(!enemies.includes(e)||s<0||b.n>n+1)return false;S.paso(s/T);if(s<T)return true;S.pega();return false;},end(){S.fin();}});}
  if(a.acc!=="palmas")return;const [x,z]=horMundo(e,HOR_PALMA,0),y=groundYAt(x,z,e.y);
  for(let i=0;i<(horFuria(a)?2:1);i++){
    const r=horAnillo(C,a.t,i),d=Math.abs(Math.hypot(st.x-x,st.z-z)-r);if(r<0||r>C.anilloLargo)continue;
    if(m.palN!==a.n*2+i){m.palN=a.n*2+i;puff(x,y+0.3,z,50,0x6a6056,9,4,3,1.3);arieteOye("boom",x,z,1.7);st.shake=Math.max(st.shake||0,0.8*clamp(1.2-Math.hypot(st.x-x,st.z-z)/24,0,1));
      const S=avpOla({x,z,y,alto:C.anilloAlto}),n=a.n;ZA._.add({step(){const q=horAnillo(C,e.pes.t,i);if(!enemies.includes(e)||e.pes.n!==n||q>C.anilloLargo)return false;S.paso(Math.max(0.1,q),1-q/C.anilloLargo*0.6);return true;},end(){S.fin();}});}
    st.shake=Math.max(st.shake||0,0.3*clamp(1-d/5,0,1));
  }
}

/* ---- la ola: gente rodando una encima de otra ---- se calcula del tiempo de la acción, así todos la ven en el mismo lugar */
const HOLA={n:104,L:null};
function horaOlaArma(){
  HOLA.L=Array.from({length:HOLA.n},()=>new THREE.Matrix4());
  HVI.m=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2,0.28),new THREE.MeshBasicMaterial({color:0x6e6656,side:THREE.DoubleSide}),HVI.n);HVI.m.frustumCulled=false;for(let i=0;i<HVI.n;i++)HVI.m.setMatrixAt(i,_hoM);scene.add(HVI.m);
}
const _hoM=new THREE.Matrix4(),_hoQ=new THREE.Quaternion(),_hoE=new THREE.Euler(0,0,0,"YXZ"),_hoS=new THREE.Vector3(),_hoA=i=>(Math.sin(i*127.1)*43758.5%1+1)%1;
function horaOla(e,dt){
  const a=e.pes,C=PES_T.horapunta,[f,w]=horOla(C,a.t),r=e.g.rotation.y,fin=clamp((C.olaLargo+2-f)/5,0,1),na=Math.min(1,a.t/0.3)*fin,col=26,n4=HOLA.n/col;
  for(let i=0;i<HOLA.n;i++){
    const q=i%col,o=i/col|0,u=_hoA(i),lado=((q+0.5)/col*2-1)*w+(u-0.5)*0.5,atras=o*0.85+_hoA(i+50)*0.6,[x,z]=horMundo(e,f-0.3-atras,lado),cabe=horVar(a)!==2||Math.abs(lado)>C.pasillo+0.3;
    const alto=[0.25,1,1.15,0.45][o%4]*(0.8+0.3*Math.sin(a.t*9+i))*(0.55+0.45*Math.sqrt(Math.max(0,1-(lado/w)**2)));
    _hoE.set(-a.t*(5+u*4)-u*6,r+(u-0.5)*1.4,(_hoA(i+9)-0.5)*1.6);HOLA.L[i].compose(_hoV.set(x,groundYAt(x,z,e.y)+0.35+alto*na,z),_hoQ.setFromEuler(_hoE),_hoS.setScalar(cabe?1.25*na+0.001:0.001));
  }
  GENTE.ola=na>0.02?HOLA.L:[];
  for(let i=0;i<3;i++){const [x,z]=horMundo(e,f+0.4,(Math.random()*2-1)*w);puff(x,groundYAt(x,z,e.y)+0.3,z,2,0x6a6056,3,2.4,1,1);}
  const [p,q]=pesRel(e,st.x,st.z),c=Math.max(Math.abs(p-f),Math.abs(q)-w,0);st.shake=Math.max(st.shake||0,0.5*clamp(1-c/16,0,1)*na);
}
// cada cuadro, aunque ella quede a la espalda: ola, viento que corre hacia su boca, temblor y murmullo
function horaCuadro(dt){
  if(!started)return;if(!HOLA.L){horaOlaArma();horaMarcasArma();return;}let hay=false;HMA.luz.visible=false;
  for(const e of enemies){
    if(e.jx!=="horapunta"||e.g.visible===false||!(dt>0))continue;const a=e.pes,d=Math.hypot(st.x-e.x,st.z-e.z),m=e.zm,t=performance.now()/1000;
    horaMarcas(e,t);if(a.acc==="ola"){hay=true;horaOla(e,dt);}
    if(a.acc==="anda"&&t>(m.arrT||0)){m.arrT=t+11;pesOye(e,"arrullo",1);}
    if(a.acc==="trueno"||a.acc==="trueno2"||a.acc==="despierta"){st.shake=Math.max(st.shake||0,0.22*clamp(1.2-d/60,0,1)*Math.min(1,a.t));
      for(let i=0;i<3;i++){const g=e.g.rotation.y+(Math.random()-0.5)*1.3,r=7+Math.random()*20,x=e.x-Math.sin(g)*r,z=e.z-Math.cos(g)*r,y=groundYAt(x,z,e.y)+0.3+Math.random()*2.5;horaViento(x,y,z,e);}}
    if(a.acc==="sale"||a.acc==="hunde"){st.shake=Math.max(st.shake||0,0.3*clamp(1.2-d/70,0,1));for(let i=0;i<3;i++){const g=Math.random()*6.28,r=2+Math.random()*2.6;puff(e.x+Math.cos(g)*r,e.y+0.3,e.z+Math.sin(g)*r,3,Math.random()<0.5?0x5c544b:0x3b3631,4,4,2,1.6);}}
    if(a.acc==="manotazo"&&a.t>=PES_T.horapunta.pega&&m.golpeN!==a.n){m.golpeN=a.n;const [,p,q,h]=horLugar(a.x[0]),[x,z]=horMundo(e,p,q);puff(x,e.y+h+0.3,z,50,0x6a6056,9,4,3,1.3);arieteOye("boom",x,z,1.6);st.shake=Math.max(st.shake||0,0.8*clamp(1.2-Math.hypot(st.x-x,st.z-z)/22,0,1));}
    if(t>(m.murT||0)){m.murT=t+1.7;pesOye(e,"multitud",m.va>0.4?1:0.75);}
  }
  if(!hay)GENTE.ola=[];horaHojas(dt);
}
// papeles y polvo arrastrados por el viento del túnel
const HVI={n:90,i:0,m:null,L:[]};
function horaViento(x,y,z,e){HVI.L[HVI.i++%HVI.n]={x,y,z,ex:e.x,ey:e.y+6.5,ez:e.z,t:1.3,g:Math.random()*6};}
function horaHojas(dt){
  if(!HVI.L.length){HVI.m.visible=false;return;}
  let vivo=false;for(let i=0;i<HVI.n;i++){const h=HVI.L[i];if(!h||h.t<=0){HVI.m.setMatrixAt(i,_hoM.makeScale(0,0,0));continue;}vivo=true;h.t-=dt;h.g+=dt*9;const k=1-Math.exp(-(1.9-h.t)*1.9*dt);h.x+=(h.ex-h.x)*k;h.y+=(h.ey-h.y)*k;h.z+=(h.ez-h.z)*k;
    _hoE.set(h.g,h.g*0.7,h.g*1.3);HVI.m.setMatrixAt(i,_hoM.compose(_hoV.set(h.x,h.y,h.z),_hoQ.setFromEuler(_hoE),_hoS.setScalar(Math.min(1,h.t*3))));}
  HVI.m.instanceMatrix.needsUpdate=true;HVI.m.visible=vivo;
}

/* ---- sonido ---- */
Object.assign(PES_SFX,{
  tren:v=>{tone(38,52,2,"sawtooth",0.06*v);tone(76,98,2,"square",0.018*v);_noiseBurst(2,130,"lowpass",1,0.22*v,420);for(let i=0;i<10;i++)_pgT(i*(190-i*9),()=>{_noiseBurst(0.06,900,"bandpass",2,0.07*v,500);tone(120,70,0.06,"square",0.03*v);});},
  viento:v=>{_noiseBurst(2,350,"bandpass",1.4,0.16*v,1500);},
  rompe:v=>{_noiseBurst(2.4,900,"lowpass",0.8,0.26*v,160);tone(60,34,1.2,"sawtooth",0.07*v);for(let i=0;i<9;i++)_pgT(i*150,()=>{const p=260+Math.random()*380;tone(p,p*0.7,0.35,"sawtooth",0.014*v);});},
  multitud:v=>{_noiseBurst(1.6,520,"bandpass",1.3,0.028*v,420);for(let i=0;i<7;i++)_pgT(Math.random()*1500,()=>{const p=130+Math.random()*190;tone(p,p*(0.85+Math.random()*0.2),0.16+Math.random()*0.2,"triangle",0.011*v);});},
  fierros:v=>{tone(210,95,1.1,"sawtooth",0.03*v);tone(317,160,1,"square",0.012*v);_noiseBurst(1.1,600,"bandpass",4,0.07*v,1500);},
  clamor:v=>{for(let i=0;i<8;i++){const p=220+Math.random()*300;tone(p,p*1.5,0.9,"sawtooth",0.012*v);}_noiseBurst(1,1100,"bandpass",1.5,0.08*v,2100);},
  // arrullo: cuatro notas a boca cerrada · coro: el grito, como un órgano de voces que se cae
  arrullo:v=>{[220,262,247,196].forEach((p,i)=>_pgT(i*720,()=>{tone(p,p*0.985,0.95,"sine",0.03*v);tone(p*1.5,p*1.48,0.8,"triangle",0.008*v);}));},
  coro:v=>{[147,175,220,294,349].forEach((p,i)=>_pgT(i*60,()=>{tone(p,p*1.06,1.2,"sawtooth",0.02*v);_pgT(1100,()=>tone(p*1.06,p*0.7,1.3,"sawtooth",0.018*v));}));_noiseBurst(2.4,1300,"bandpass",1.2,0.1*v,500);},
  luzrota:v=>{_noiseBurst(0.3,5200,"highpass",1,0.16*v,2600);tone(1900,300,0.4,"triangle",0.04*v);_pgT(120,()=>PES_SFX.clamor(v));}
});
PES_SON.horapunta={trueno2:[["tren",1.7],["viento",1.2]],barre:[["fierros",1.7],["latigo",0.9]],palmas:[["fierros",1.7],["clamor",1]],despierta:[["coro",2.4],["fierros",1.4]],sale:[["tren",1.5],["clamor",1]],hunde:[["tren",1.2]],trueno:[["tren",2],["viento",1.8]],ola:[["rompe",2.2],["clamor",1.4]],resaca:[["multitud",2],["fierros",0.7]],alza:[["fierros",1.9],["clamor",0.8]],manotazo:[["latigo",1.5]],vomita:[["puertas",1.6],["multitud",1.6]],sacude:[["fierros",1.5],["clamor",1.6]]};
// a las luces solo se les puede dar con el hueco abierto o colgado de ella; las rotas ya no cuentan
function horaApunta(e,...r){const a=e.pes,z=pesApunta(e,...r);return z&&a.x[1]&1<<z-1&&(HOR_ABRE.includes(a.acc)||st.agT>0&&Math.hypot(st.x-e.x,st.z-e.z)<5)?z:0;}
Object.assign(JEFX.horapunta,{anima:pesAnima,apunta:horaApunta,cae:e=>pesCae(e,0.3),caidos:horaCuadro,probar:pesProbar,
  impacto:(e,z)=>{e.zm.gp=Math.min(0.2,(e.zm.gp||0)+(z?0.1:0.02));e.zm.gl=Math.random()*2-1;return z?"clang":"hit";}});
