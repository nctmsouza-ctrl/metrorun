/* Metrorunners · mundo/arquitectura-unidades.js — continuación de arquitectura.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- unidades de detalle: celdas de 48 m para casas, una propia para edificios grandes ---- */
let DUID=1;const DUS=[],DCELL=new Map(),ASTAT=aStore();
function duOf(cx,cz,hw,hd,own){let u;if(own){u={id:DUID++,x0:cx-hw,x1:cx+hw,z0:cz-hd,z1:cz+hd,blds:[],st:0};DUS.push(u);return u;}
  const k=Math.floor(cx/48)*100000+Math.floor(cz/48);
  u=DCELL.get(k);
  if(!u){
    u={id:DUID++,x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,blds:[],st:0};
    DCELL.set(k,u);
    DUS.push(u);
  }
  u.x0=Math.min(u.x0,cx-hw);u.x1=Math.max(u.x1,cx+hw);u.z0=Math.min(u.z0,cz-hd);u.z1=Math.max(u.z1,cz+hd);return u;}
function wsz(b){return (b.face==="n"||b.face==="s")?[b.W,b.D]:[b.D,b.W];}
// registra un edificio ya planificado: LOD + partes fijas + colisiones exteriores; el detalle queda pendiente
function regB(b){const [wx,wz]=wsz(b);
AS=ASTAT;
ACH="@"+Math.floor((b.cx+1200)/160)+"."+Math.floor((b.cz+800)/160);
setFr(b.cx,b.cz,b.W,b.D,b.face,0.15);
ACM=[1,1,1];
AIN=null;
  let u=null;if(!b.noDet){u=duOf(b.cx,b.cz,wx/2,wz/2,wx*wz>700||Math.max(wx,wz)>34);u.blds.push(b);}
  ACELL=u?u.id:-1;const R=aRand(b.seed*7+3);lodShell(b,R);
  ACELL=-1;staticParts(b,R);extCols(b);AGR=0;
  mmAdd(b.cx,b.cz,wx,wz);
  if(!b.noDet){const rec={x0:b.cx-wx/2,x1:b.cx+wx/2,z0:b.cz-wz/2,z1:b.cz+wz/2,y0:-1,y1:0.15+b.wtop,kind:b.kind||"casa"};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);}
  AS=null;
  ACH="";
  return b;
  }
const AQ_IN=40,AQ_OUT=62;let aqT=0,aqPX=1e9,aqPZ=1e9,AQCUR=null;const AQQ=[];
function duDist(u,x,z){return Math.hypot(Math.max(u.x0-x,0,x-u.x1),Math.max(u.z0-z,0,z-u.z1));}
function* duGen(u){for(const b of u.blds){yield* (b.gen||detB)(b);yield;}}
function stepDU(u,t0,budget){if(!u.gen){u.S=aStore();u.cols=[];u.lights=[];u.puertas=[];u.gen=duGen(u);}
  AS=u.S;ACOL=u.cols;ALIT=u.lights;PUACUM=u.puertas;ACELL=-1;ACH="";let done=false;
  while(performance.now()-t0<budget){if(u.gen.next().done){done=true;break;}}
  AS=null;ACOL=null;ALIT=null;PUACUM=null;if(!done)return false;
  if(u.rel)relUnidad(u); // el terreno está hundido (maipu-relieve.js)
  u.meshes=aflush(u.S,false);u.cer=null;duVer(u,duDist(u,st.x,st.z),duGrande());
  u.S=null;
  u.gen=null;
  for(const c of u.cols)gridAdd(c);
  for(const L of u.lights)LS.push(L);
  puertasArmar(u);
  u.st=2;
  setHid();
  return true;
  }
function freeDU(u){for(const m of u.meshes||[]){scene.remove(m);
m.geometry.dispose();
}u.meshes=null;
for(const c of u.cols||[])gridDel(c);
  puertasSoltar(u);
  if(u.lights&&u.lights.length){
    const S=new Set(u.lights);
    for(let i=LS.length-1;i>=0;i--)if(S.has(LS[i]))LS.splice(i,1);
  }
  u.cols=null;
  u.lights=null;
  u.st=0;
  setHid();
  }
// de lejos un interior no se dibuja: queda la fachada cerrada (la versión lejana); los edificios grandes además eligen el piso (cpVer, suVer…)
// edificio grande en que está el jugador: adentro, los interiores de los demás no se dibujan salvo pegados
function duGrande(){const x=st.x,z=st.z;for(const g of [typeof PUMAY!=="undefined"&&PUMAY&&PUMAY.u,typeof CITYPOINT!=="undefined"&&CITYPOINT&&CITYPOINT.u,typeof PAJARITOS!=="undefined"&&PAJARITOS&&PAJARITOS.u])if(g&&x>g.x0+4&&x<g.x1-4&&z>g.z0+4&&z<g.z1-4)return g;return null;}
function duVer(u,d,G){const c=d<(G&&(u.x0+u.x1)/2>G.x0&&(u.x0+u.x1)/2<G.x1&&(u.z0+u.z1)/2>G.z0&&(u.z0+u.z1)/2<G.z1||!G?CONFIG.mundo.radioInteriorVer:10)||typeof TORRE!=="undefined"&&u===TORRE.u,cambia=c!==u.cer;u.cer=c;const F=G?CONFIG.mundo.radioFinoMall:CONFIG.mundo.radioInterior;
  for(const m of u.meshes){if(!c)m.visible=false;else if(!m.userData.ch)m.visible=!m.userData.fino||d<F;else if(u.alto2)m.visible=+m.userData.ch[2]===(st.y>u.alto2-0.6?1:0)?!m.userData.fino||d<F:!m.userData.fino&&d<CONFIG.mundo.radioOtroPiso; // muebles por piso
    else if(cambia)m.visible=true;}if(cambia)setHid();}
// desde la calle, los fierros y plásticos de un edificio grande se ven solo de cerca
const deCalle=(u,m)=>!m.userData.fino||duDist(u,camera.position.x,camera.position.z)<CONFIG.mundo.radioInterior*0.6;
function setHid(){const a=HIDU.value;a.fill(-9);let i=0;for(const u of DUS)if(u.st===2&&u.cer&&i<24)a[i++]=u.id;}
let GFX=null,GFN=0;
function updArq(dt,force){if(!GFX&&++GFN>3){
  GFX=new THREE.ShaderMaterial({uniforms:GFU,vertexShader:GFAKE.vertexShader,fragmentShader:GFAKE.fragmentShader});
  scene.traverse(o=>{if(o.material===GFAKE)o.material=GFX;
  });
}
GFU.fogD.value=scene.fog.density;
const x=st.x,z=st.z;
aqT-=dt;
  // primer cuadro: partir desde la posición del jugador (antes aqPX=1e9 forzaba un "salto" y bloqueaba 400 ms)
  if(aqPX===1e9){aqPX=x;aqPZ=z;aqT=0;}const jump=Math.hypot(x-aqPX,z-aqPZ)>28;
  if(aqT<=0||jump||force){aqT=0.25;aqPX=x;aqPZ=z;let nb=0;const GR=duGrande();
    for(const u of DUS){const d=duDist(u,x,z);if(u.st===2){if(d>AQ_OUT)freeDU(u);else{nb++;duVer(u,d,GR);}}
      else if(u.st===1&&d>AQ_OUT){u.st=0;u.gen=null;u.S=null;const i=AQQ.indexOf(u);if(i>=0)AQQ.splice(i,1);if(AQCUR===u)AQCUR=null;}
      else if(u.st===0&&d<AQ_IN){u.st=1;AQQ.push(u);}}
    if(nb>=22){
      const B=DUS.filter(u=>u.st===2).sort((a,b)=>duDist(b,x,z)-duDist(a,x,z));
      for(let i=0;i<nb-20;i++)if(duDist(B[i],x,z)>AQ_IN)freeDU(B[i]);
    }
    AQQ.sort((a,b)=>duDist(a,x,z)-duDist(b,x,z));
    const cx=camera.position.x,cz=camera.position.z;
    // no se dibuja lo que la niebla ya tapa entero (a 2,3/densidad queda el 0,5 %: unos 400 m de día y 300 m de noche)
    const FR=2.05/Math.max(1e-4,scene.fog.density),LR=Math.min(FR,typeof activeDetailRadius==="function"?activeDetailRadius():CONFIG.mundo.radioDetallePC,duGrande()?CONFIG.mundo.radioDesdeMall:1e9);
    const DK=typeof distK==="function"?distK():1; // distancia de dibujo elegida en el panel
    for(const m of ALODM){
      const s=m.geometry.boundingSphere;
      m.visible=Math.hypot(s.center.x-cx,s.center.z-cz)-s.radius<Math.min(LR,m.userData.cerca?m.userData.cerca*DK:LR);
    }
    lejanasVer(cx,cz,LR,DK);
    for(const m of BATM){const s=m.geometry.boundingSphere;m.visible=Math.hypot(s.center.x-cx,s.center.z-cz)-s.radius<(m.userData.cerca?m.userData.cerca*DK:Math.min(FR,LR+60));}}
  torreVer();
  // 400 ms solo en teletransportes reales; con el menú de inicio abierto se aprovecha el tiempo ocioso (12 ms por cuadro)
  const t0=performance.now(),budget=(jump||force)?400:started?5:12;
  while((AQCUR||AQQ.length)&&performance.now()-t0<budget){const u=AQCUR||AQQ[0];if(!AQCUR){AQCUR=u;AQQ.shift();}
    if(DUS.reduce((n,q)=>n+(q.st===2),0)>=24){break;}
    if(stepDU(u,t0,budget))AQCUR=null;}}
/* ---- lados del edificio ---- */
const SDO={f:"-v",b:"+v",l:"-u",r:"+u"},SDI={f:"+v",b:"-v",l:"+u",r:"-u"};
function sideC(b,s){return s==="f"?0:s==="b"?b.D:s==="l"?0:b.W;}
function sideL(b,s){return (s==="f"||s==="b")?b.W:b.D;}
// punto (a: a lo largo, y, d: profundidad desde la cara exterior hacia adentro) → local
function asp(b,s,a,y,d){return s==="f"?[a,y,d]:s==="b"?[a,y,b.D-d]:s==="l"?[d,y,a]:[b.W-d,y,a];}
function sbx(k,b,s,a0,a1,y0,y1,d0,d1,col){
  const p=asp(b,s,a0,y0,d0),q=asp(b,s,a1,y1,d1);
  alb(k,Math.min(p[0],q[0]),y0,Math.min(p[2],q[2]),Math.max(p[0],q[0]),y1,Math.max(p[2],q[2]),
  col);
}
function sq(k,b,s,P,col){
  lq(k,asp(b,s,P[0][0],P[0][1],P[0][2]),asp(b,s,P[1][0],P[1][1],P[1][2]),asp(b,s,P[2][0],P[2][1],
  P[2][2]),asp(b,s,P[3][0],P[3][1],P[3][2]),col);
}
function opsOf(b,s){return b.op.filter(o=>o.s===s);}
function holesOf(b,s,doorsOnly){
  return opsOf(b,s).filter(o=>!doorsOnly||o.t[0]==="d"||o.t==="o"||o.t==="g").map(o=>({a0:o.a0,
  a1:o.a1,y0:o.Y0,y1:o.Y1}));
}
function roomOf(b,li,u,v){
  const lv=b.lv[li];
  if(!lv)return null;
  for(const r of lv.rooms)if(u>=r.u0&&u<=r.u1&&v>=r.v0&&v<=r.v1)return r;
  return null;
}
const AWHT=[1,1,1];
function propUV(c,r){const p=0.012;return [c/3+p,1-(r+1)/3+p,(c+1)/3-p,1-r/3-p];}
function sprop(b,s,cc,cr,a0,a1,y0,y1,d,em,atlas){
  const k=(atlas===2?"prop2":"prop")+(em==="s"?"s":em?"em":""),ord=(s==="f"||s==="r")?[a1,
  a0,a0,a1]:[a0,a1,a1,a0],ys=[y0,y0,y1,y1],P=i=>asp(b,s,ord[i],ys[i],d);
  lq(k,P(0),P(1),P(2),P(3),AWHT,null,propUV(cc,cr));}
// vidrio lejano con interior simulado
function glassFake(b,o,Y0,Y1,a0,a1,d=-0.012){const s=o.s,lv=b.lv[o.l],ac=(a0+a1)/2,ins=b.tk+0.4,pin=s==="f"?[ac,
ins]:s==="b"?[ac,b.D-ins]:s==="l"?[ins,ac]:[b.W-ins,ac];
  const rm=roomOf(b,o.l,pin[0],pin[1])||{u0:0,u1:b.W,v0:0,v1:b.D};
  const fb=s==="f"||s==="b",rw=fb?rm.u1-rm.u0:rm.v1-rm.v0,dep=Math.max(1.5,fb?rm.v1-rm.v0:rm.u1-rm.u0);
  const xr=a=>s==="f"?rm.u1-a:s==="b"?a-rm.u0:s==="l"?rm.v0:rm.v1-a,V=(a,y)=>[xr(a),y-lv.y,
  rw,lv.ch,dep,o.sd,o.lit?1:0,(a-a0)/(a1-a0),(y-Y0)/(Y1-Y0)];
  const ord=(s==="f"||s==="r")?[a1,a0,a0,a1]:[a0,a1,a1,a0],ys=[Y0,Y0,Y1,Y1],P=i=>asp(b,s,ord[i],ys[i],d);
  lq("gfake",P(0),P(1),P(2),P(3),AWHT,[V(ord[0],ys[0]),V(ord[1],ys[1]),V(ord[2],ys[2]),V(ord[3],ys[3])]);}
/* ---- versión lejana: muros llenos, vidrios con interior simulado, puertas cerradas ---- */
function lodShell(b,R){const E=b.ext;
  for(const s of "fblr"){const c=sideC(b,s),L=sideL(b,s);AGR=1;fq(E.mat,SDO[s],c,0,L,0,b.wtop,E.col);AGR=0;
    fq("conc",SDO[s],c+(s==="f"||s==="l"?-0.02:0.02),-0.02,L+0.02,0,0.45,E.pl);
    for(const o of opsOf(b,s)){
      if(o.t==="w"||o.t==="s"){if(o.br===2){
        if(_isHttp)sprop(b,s,1,0,o.a0-0.04,o.a1+0.04,o.Y0-0.02,o.Y1+0.02,-0.02,false,1);
        else sq("wood",b,s,[[o.a0,o.Y0,-0.015],[o.a1,o.Y0,-0.015],[o.a1,o.Y1,-0.015],[o.a0,
        o.Y1,-0.015]],C3(0x4a3a2a));
        continue;
      }
        if(o.br===1){
          sq("dark",b,s,[[o.a0,o.Y0,-0.012],[o.a1,o.Y0,-0.012],[o.a1,o.Y1,-0.012],[o.a0,o.Y1,
          -0.012]],C3(0x0c0c0e));
          continue;
        }
        glassFake(b,o,o.Y0,o.Y1,o.a0,o.a1);}
      else if(o.t==="o")sq("dark",b,s,[[o.a0,o.Y0,-0.012],[o.a1,o.Y0,-0.012],[o.a1,o.Y1,-0.012],[o.a0,o.Y1,-0.012]],C3(0x141416));
      else if(o.t==="g"){
        if(_isHttp)sprop(b,s,0,0,o.a0,o.a1,o.Y0,o.Y1,-0.02,false,1);
        else sq("zinc",b,s,[[o.a0,o.Y0,-0.012],[o.a1,o.Y0,-0.012],[o.a1,o.Y1,-0.012],[o.a0,
        o.Y1,-0.012]],C3(0x8a2420));
      }
      else sq(o.t==="d2"?"dark":"wood",b,s,[[o.a0,o.Y0,-0.012],[o.a1,o.Y0,-0.012],[o.a1,o.Y1,
      -0.012],[o.a0,o.Y1,-0.012]],o.t==="d2"?C3(0x1a2026):C3(o.dc||0x5a3a26));
      }}}
/* ---- versión cercana: vanos reales con jambas, marcos de aluminio, vidrio, alféizar, rejas, puertas abiertas ---- */
function detShell(b,R){const E=b.ext,tk=b.tk,IC=C3(0xeeebe4);
  for(const s of "fblr"){const c=sideC(b,s),L=sideL(b,s),H=holesOf(b,s),HD=holesOf(b,s,true),out=(s==="f"||s==="l")?-1:1;
    AGR=1;wallF(E.mat,SDO[s],c,0,L,0.45,b.wtop,H,E.col);AGR=0;
    wallF("conc",SDO[s],c+out*0.02,-0.02,L+0.02,0,0.45,H,E.pl);
    for(const o of opsOf(b,s)){const a0=o.a0,a1=o.a1,Y0=o.Y0,Y1=o.Y1,dw=o.t[0]==="d"||o.t==="o"||o.t==="g";
      // jambas y dintel (mitad exterior en material de fachada, mitad interior pintada)
      for(const [d0,d1,k,col] of [[0,0.09,E.mat,E.col],[0.09,tk,"pint",IC]]){
        sq(k,b,s,[[a0,Y0,d0],[a0,Y0,d1],[a0,Y1,d1],[a0,Y1,d0]],col);sq(k,b,s,[[a1,Y0,d0],[a1,Y0,d1],[a1,Y1,d1],[a1,Y1,d0]],col);
        sq(k,b,s,[[a0,Y1,d0],[a1,Y1,d0],[a1,Y1,d1],[a0,Y1,d1]],col);
        if(!dw)sq(k==="pint"?"wood":k,b,s,[[a0,Y0,d0],[a1,Y0,d0],[a1,Y0,d1],[a0,Y0,d1]],k==="pint"?C3(0xd8d2c8):col);
        }
      if(dw)sq("conc",b,s,[[a0,Y0,0],[a1,Y0,0],[a1,Y0,tk],[a0,Y0,tk]],C3(0x9a968e));
      if(o.t==="w"||o.t==="s")winAsm(b,o,R);else if(o.t==="d"||o.t==="d2")doorAsm(b,o,R);
      else if(o.t==="g"){
        sbx("zinc",b,s,a0,a1,Y1-1.1,Y1,0.05,0.1,C3(0x8a2420));
        sbx("met",b,s,a0,a1,Y1-1.1,Y1-1.05,0.04,0.11,C3(0x606060));
      }
      else if(o.t==="o"&&o.rail){
        sq("reja",b,s,[[a0,Y0,0.08],[a1,Y0,0.08],[a1,Y0+1.0,0.08],[a0,Y0+1.0,0.08]],C3(0x2a2c30));
        sbx("met",b,s,a0,a1,Y0+1.0,Y0+1.05,0.03,0.13,C3(0x2a2c30));
      }
      }}}
function winAsm(b,o,R){const s=o.s,a0=o.a0,a1=o.a1,Y0=o.Y0,Y1=o.Y1,fw=0.045,d0=0.07,d1=0.12,fc=o.fc||[0.74,0.75,0.77],W=a1-a0;
  if(Y0>0.4)sbx("conc",b,s,a0-0.05,a1+0.05,Y0-0.05,Y0,-0.05,d0,C3(0xbab6ae));   // alféizar prefabricado
  if(o.br===2){if(_isHttp)sprop(b,s,1,0,a0-0.05,a1+0.05,Y0-0.02,Y1+0.02,-0.025,false,1);
    else for(let k=0;k<3;k++){
      const y=Y0+(Y1-Y0)*(0.2+k*0.3);
      sbx("wood",b,s,a0-0.06,a1+0.06,y,y+0.18,-0.04,-0.01,C3(pk2(R,[0x6a5440,0x5a4634,0x7a6448])));
    }
    return;
    }
  sbx("met",b,s,a0,a1,Y1-fw,Y1,d0,d1,fc);
  sbx("met",b,s,a0,a1,Y0,Y0+fw,d0,d1,fc);
  sbx("met",b,s,a0,a0+fw,Y0,Y1,d0,d1,fc);
  sbx("met",b,s,a1-fw,a1,Y0,Y1,d0,d1,fc);
  const panes=o.t==="s"?Math.max(1,Math.round(W/1.4)):W>0.8?2:1;
  for(let i=1;i<panes;i++){const m=a0+W*i/panes;sbx("met",b,s,m-0.025,m+0.025,Y0,Y1,d0,d1,fc);}
  if(o.t==="s"&&Y1-Y0>2.2)sbx("met",b,s,a0,a1,Y1-0.55,Y1-0.5,d0,d1,fc);
  if(o.br!==1)for(let i=0;i<panes;i++){
    const p0=a0+W*i/panes+0.02,p1=a0+W*(i+1)/panes-0.02,dd=o.t==="s"?0.095:(i%2?0.105:0.085);
    sq("glass",b,s,[[p0,Y0+fw,dd],[p1,Y0+fw,dd],[p1,Y1-fw,dd],[p0,Y1-fw,dd]],AWHT);
  }
  else{
    sq("glass",b,s,[[a0+0.03,Y0+fw,0.095],[a0+W*0.4,Y0+fw,0.095],[a0+W*0.2,Y0+(Y1-Y0)*0.45,
    0.095],[a0+0.03,Y0+(Y1-Y0)*0.6,0.095]],AWHT);
  }
  if(o.rj){sq("reja",b,s,[[a0-0.06,Y0-0.04,-0.05],[a1+0.06,Y0-0.04,-0.05],[a1+0.06,Y1+0.04,
  -0.05],[a0-0.06,Y1+0.04,-0.05]],C3(o.rjc||0x24262a));
    for(const a of [a0-0.06,a1+0.06])sbx("met",b,s,a-0.015,a+0.015,Y0-0.04,Y1+0.04,-0.065,-0.035,C3(o.rjc||0x24262a));}}
function doorAsm(b,o,R){const s=o.s,a0=o.a0,a1=o.a1,Y0=o.Y0,Y1=o.Y1,fw=0.06,fc=C3(o.t==="d2"?0x3a3e44:0xe8e4dc);
  const mk=o.t==="d2"?"met":"lac"; // marco: aluminio o madera pintada
  sbx(mk,b,s,a0,a0+fw,Y0,Y1,0.04,0.14,fc);sbx(mk,b,s,a1-fw,a1,Y0,Y1,0.04,0.14,fc);sbx(mk,b,s,a0,a1,Y1-fw,Y1,0.04,0.14,fc);
  // la hoja es aparte (puertas.js): se abre, se cierra y se rompe. El ángulo sale del azar del edificio: gastarlo igual no mueve lo demás
  const leaves=o.t==="d2"?2:1,ang=[];
  for(let i=0;i<leaves;i++)ang.push(1.35+R()*0.15);
  puertaExterior(b,o,fw,(a1-a0-2*fw)/leaves,ang);}
