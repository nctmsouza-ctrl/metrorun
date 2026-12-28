/* Metrorunners · js/mundo/arquitectura.js — edificios a escala real: materiales, acumulador de geometría, LOD y unidades de detalle.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= ARQUITECTURA v0.30 · edificios a escala real, con interiores ================= */
// Metros reales: personaje 1,7 m · piso terminado +0,30 sobre la calzada · casas 2,70 m piso a piso (cielo 2,45)
// · blocks 2,60 · edificios 3,6–4,6. Cada edificio tiene una versión lejana barata (LOD, ventanas con interior
// simulado en shader) y una versión cercana completa (vanos reales, marcos, vidrio, interiores, muebles, escaleras)
// que se construye por partes cuando el jugador se acerca y se libera al alejarse.
function aRand(s){
  s=(s|0)||7;
  return function(){
    s=s+0x6D2B79F5|0;
    let t=Math.imul(s^s>>>15,1|s);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return((t^t>>>14)>>>0)/4294967296;
  };
}
const C3=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const cmul=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
const pk2=(R,a)=>a[(R()*a.length)|0];
function tnoise(S,cells,oct,R){const out=new Float32Array(S*S);let amp=1,tot=0;
  for(let o=0;o<oct;o++){const c=cells<<o;if(c>S)break;const g=new Float32Array(c*c);for(let i=0;i<c*c;i++)g[i]=R();
    for(let y=0;y<S;y++){const fy=y/S*c,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),r0=y0*c,r1=((y0+1)%c)*c;
      for(let x=0;x<S;x++){const fx=x/S*c,x0=fx|0,tx=fx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%c;
        const a=g[r0+x0]+(g[r0+x1]-g[r0+x0])*sx,b=g[r1+x0]+(g[r1+x1]-g[r1+x0])*sx;out[y*S+x]+=amp*(a+(b-a)*sy);}}
    tot+=amp;amp*=0.5;}
  for(let i=0;i<S*S;i++)out[i]/=tot;return out;}
// juego de texturas: color + normal (desde altura) + rugosidad, todas repetibles
const ANS={pint:0.32,stuc:0.72,wood:0.45,parq:0.78,cer:0.68,cerb:0.82,shopfl:0.65,wlat:0.85,azu:0.78,fab:0.55,conc:0.88,brick:1.05,teja:0.95,zinc:0.75,memb:0.55,met:0.42};
function mkTS(S,nStr,fn){if(SIN_DIBUJO)return {}; // su azar (aRand) es propio: saltarla no mueve el mapa
const al=new Uint8ClampedArray(S*S*4),hh=new Float32Array(S*S),ro=new Float32Array(S*S).fill(0.8);
for(let i=0;i<S*S;i++)al[i*4+3]=255;
fn(S,al,hh,ro);
  const nd=new Uint8ClampedArray(S*S*4),rd=new Uint8ClampedArray(S*S*4);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,l=hh[y*S+(x+S-1)%S],r=hh[y*S+(x+1)%S],
  u=hh[((y+S-1)%S)*S+x],d=hh[((y+1)%S)*S+x];
    const nx=(l-r)*nStr,ny=(d-u)*nStr,L=Math.sqrt(nx*nx+ny*ny+1);
    nd[i*4]=(nx/L*0.5+0.5)*255;
    nd[i*4+1]=(ny/L*0.5+0.5)*255;
    nd[i*4+2]=(1/L*0.5+0.5)*255;
    nd[i*4+3]=255;
    const g=ro[i]*255;rd[i*4]=rd[i*4+1]=rd[i*4+2]=g;rd[i*4+3]=255;}
  // textura de datos directa (antes: canvas + putImageData + CanvasTexture, que copia todo dos veces más)
  const T=a=>{const t=new THREE.DataTexture(new Uint8Array(a.buffer),S,S,THREE.RGBAFormat);t.flipY=true;t.needsUpdate=true;
    t.onUpdate=()=>{t.image={data:null,width:S,height:S};
    t.onUpdate=null;
    };
    return smoothT(t);
    }; // ya está en la GPU: soltar la copia en RAM
  return {map:T(al),normalMap:T(nd),roughnessMap:T(rd)};}
const ATX={},ATS={};
(function(){const R=aRand(9091),C=(al,i,r,g,b)=>{al[i*4]=r;al[i*4+1]=g;al[i*4+2]=b;};
  // revoque/estuco pintable (2 m)
  ATS.stuc=2.0;ATX.stuc=mkTS(512,5,(S,al,hh,ro)=>{const n1=tnoise(S,6,5,R),n2=tnoise(S,48,3,R);
    for(let i=0;i<S*S;i++){
      const w=R(),v=0.86+(n1[i]-0.5)*0.16+(n2[i]-0.5)*0.12+(w-0.5)*0.05;
      C(al,i,236*v,232*v,224*v);
      hh[i]=n2[i]*0.6+w*0.25+n1[i]*0.15;
      ro[i]=0.86+w*0.1;
    }
    });
  // ladrillo fiscal (29×7 cm, cantería 1 cm, aparejo trabado) — 1,2 m
  ATS.brick=1.2;
  ATX.brick=mkTS(512,6,(S,al,hh,ro)=>{const n1=tnoise(S,16,4,R),n2=tnoise(S,64,2,R),BR=[];
  for(let k=0;k<64;k++)BR.push([R(),R(),R()]);
    for(let y=0;y<S;y++){const row=y>>5,yy=y&31;
    for(let x=0;x<S;x++){const i=y*S+x,xo=(x+(row&1)*64)%S,col=xo>>7,xx=xo&127,b=BR[(row*4+col)&63],
    w=R();
      if(yy<4||xx<4){const v=0.6+n2[i]*0.14+(w-0.5)*0.08;C(al,i,182*v,177*v,168*v);hh[i]=0.12+n2[i]*0.1;ro[i]=0.96;}
      else{const ed=Math.min(yy-4,31-yy,xx-4,127-xx),bev=Math.min(1,ed/3),burn=b[2]<0.12?0.62:1,
      v=(0.78+b[0]*0.22+(n1[i]-0.5)*0.22+(w-0.5)*0.08)*burn;
        C(al,i,(176+b[1]*26)*v,(84+b[1]*22)*v,(56+b[0]*14)*v);hh[i]=0.55+0.4*bev+n2[i]*0.15;ro[i]=0.82+w*0.1;}}}});
  // hormigón a la vista con juntas de moldaje y perforaciones de amarras (2,4 m)
  ATS.conc=2.4;ATX.conc=mkTS(512,5,(S,al,hh,ro)=>{const n1=tnoise(S,5,5,R),n2=tnoise(S,64,2,R),pt=[R(),R(),R(),R()];
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,pi=((y>>8)*2+(x>>8))&3,w=R(),seam=(y&255)<2||(x&255)<2,
    hx_=(x&127)-64,hy_=(y&127)-64,hole=hx_*hx_+hy_*hy_<10;
      let v=0.7+(n1[i]-0.5)*0.2+(n2[i]-0.5)*0.1+(w-0.5)*0.06+(pt[pi]-0.5)*0.05;if(seam)v*=0.78;if(hole)v*=0.45;
      C(al,i,200*v,198*v,192*v);hh[i]=seam?0.2:hole?0:0.7+n2[i]*0.2+w*0.1;ro[i]=0.88+w*0.08;}});
  // zinc acanalado galvanizado con óxido (1 m, 13 ondas)
  ATS.zinc=1.0;ATX.zinc=mkTS(256,9,(S,al,hh,ro)=>{const n1=tnoise(S,4,5,R),n2=tnoise(S,32,3,R);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,s=Math.sin(x/S*Math.PI*2*13),w=R(),
    rust=Math.max(0,Math.min(1,(n1[i]-0.56)*5+(n2[i]-0.5)*0.8)),v=0.72+(n2[i]-0.5)*0.15+w*0.04;
      C(al,i,168*v*(1-rust)+118*rust*(0.8+n2[i]*0.4),172*v*(1-rust)+62*rust,176*v*(1-rust)+34*rust);
      hh[i]=0.5+0.5*s;
      ro[i]=0.45+rust*0.5+w*0.05;
      }});
  // teja colonial de arcilla (1 m)
  ATS.teja=1.0;ATX.teja=mkTS(512,7,(S,al,hh,ro)=>{const n1=tnoise(S,8,4,R),T=[];for(let k=0;k<64;k++)T.push(R());
    for(let y=0;y<S;y++){const row=y>>7,yy=y&127;
    for(let x=0;x<S;x++){const i=y*S+x,xo=(x+(row&1)*64)%S,col=xo>>7,xx=xo&127,t=T[(row*4+col)&63],
    w=R(),arc=Math.sin(xx/128*Math.PI),sh=yy>118?0.55:1;
      const v=(0.72+t*0.25+(n1[i]-0.5)*0.25+(w-0.5)*0.06)*sh*(0.75+0.25*arc),moss=Math.max(0,(n1[i]-0.62)*3);
      C(al,i,168*v*(1-moss)+70*moss,78*v*(1-moss)+80*moss,48*v*(1-moss)+40*moss);hh[i]=arc*0.8+yy/128*0.2;ro[i]=0.7+w*0.15;}}});
  // membrana asfáltica con gravilla (2 m)
  ATS.memb=2.0;
  ATX.memb=mkTS(512,4,(S,al,hh,ro)=>{const n1=tnoise(S,6,4,R);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),g=w>0.9?1.6:w<0.1?0.6:1,seam=(y&255)<5;
    const v=(0.3+(n1[i]-0.5)*0.12)*g*(seam?1.15:1);C(al,i,190*v,188*v,184*v);hh[i]=(seam?0.8:0.3)+w*0.3;ro[i]=0.95;}});
  // piso flotante de madera (tablas biseladas con veta y barniz satinado) — 1,6 m
  ATS.parq=1.6;ATX.parq=mkTS(512,5.5,(S,al,hh,ro)=>{const nw=tnoise(S,4,4,R),nf=tnoise(S,64,2,R),PL=[];
    for(let k=0;k<8;k++)PL.push([R(),R()*512|0,R()]);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,pc=x>>6,xx=x&63,p=PL[pc],yy=(y+p[1])%S,w=R();
      const gr=0.5+0.5*Math.sin(xx*0.62+nw[i]*20+p[2]*9+Math.sin(y*0.025+pc)*2.2);
      const fib=(nf[i]-0.5)*0.12,v=(0.68+p[0]*0.32)*(0.80+0.20*gr)+fib+(w-0.5)*0.035;
      const edge=Math.min(xx,63-xx,yy,511-yy);
      if(xx<2||yy<2){C(al,i,34,22,15);hh[i]=0;ro[i]=0.92;}
      else{const bev=Math.min(1,(edge-1)/3);C(al,i,176*v,118*v,70*v);hh[i]=0.45+0.42*bev+gr*0.1+fib*0.4;ro[i]=0.30+gr*0.18+(1-bev)*0.3;}
    }});
  // cerámica de baño y cocina 30×30 (esmaltada con junta marcada y ligero contraste) — 1,2 m
  ATS.cerb=1.2;ATX.cerb=mkTS(256,6,(S,al,hh,ro)=>{const n1=tnoise(S,12,3,R),TT=[];for(let k=0;k<16;k++)TT.push(R());
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,tx=x>>6,ty=y>>6,xx=x&63,yy=y&63,alt=(tx+ty)&1,t=TT[(ty*4+tx)&15],w=R();
      if(xx<3||yy<3){C(al,i,128,132,134);hh[i]=0.05;ro[i]=0.92;}
      else{const ed=Math.min(xx-3,63-xx,yy-3,63-yy),bev=Math.min(1,ed/3),m=0.88+t*0.07+(n1[i]-0.5)*0.08;
        if(alt)C(al,i,186*m,198*m,204*m);else C(al,i,236*m,236*m,230*m);
        hh[i]=0.55+0.4*bev;ro[i]=0.14+w*0.06+(1-bev)*0.25;}
    }});
  // terrazo / baldosa comercial pulida para tiendas, lobbies y oficinas — 1,8 m
  ATS.shopfl=1.8;ATX.shopfl=mkTS(256,5,(S,al,hh,ro)=>{const n1=tnoise(S,10,4,R),n2=tnoise(S,48,2,R),TT=[];for(let k=0;k<16;k++)TT.push(R());
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,xx=x&63,yy=y&63,t=TT[((y>>6)*4+(x>>6))&15],w=R();
      if(xx<2||yy<2){C(al,i,112,114,118);hh[i]=0.08;ro[i]=0.88;}
      else{const chip=n2[i]>0.74?0.78:n2[i]<0.22?1.08:1,m=(0.82+t*0.1+(n1[i]-0.5)*0.1)*chip;
        C(al,i,208*m,206*m,200*m);hh[i]=0.72+(chip!==1?0.08:0);ro[i]=0.22+w*0.08;}
    }});
  // revestimiento de listones de madera vertical / zócalo residencial — 1,0 m
  ATS.wlat=1.0;ATX.wlat=mkTS(256,6,(S,al,hh,ro)=>{const nw=tnoise(S,4,3,R),SL=[];for(let k=0;k<8;k++)SL.push([R(),R()]);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,sc=x>>5,xx=x&31,p=SL[sc],w=R();
      const gr=0.5+0.5*Math.sin(xx*0.45+nw[i]*14+p[1]*8),v=(0.74+p[0]*0.26)*(0.86+0.14*gr)+(w-0.5)*0.03;
      if(xx<3){C(al,i,44,30,22);hh[i]=0.05;ro[i]=0.92;}
      else{const bev=Math.min(1,Math.min(xx-3,31-xx)/3);C(al,i,182*v,136*v,92*v);hh[i]=0.45+0.45*bev+gr*0.08;ro[i]=0.40+gr*0.16;}
    }});
  // cerámica de piso 40×40 (1,6 m)
  ATS.cer=1.6;ATX.cer=mkTS(512,5,(S,al,hh,ro)=>{const n1=tnoise(S,8,5,R),n2=tnoise(S,32,3,R),TT=[];for(let k=0;k<16;k++)TT.push(R());
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,xx=x&127,yy=y&127,t=TT[((y>>7)*4+(x>>7))&15],w=R();
      if(xx<3||yy<3){C(al,i,150,146,138);
      hh[i]=0.1;
      ro[i]=0.9;
      }else{
        const m=0.86+t*0.1+(n1[i]-0.5)*0.12+(n2[i]-0.5)*0.08;
        C(al,i,222*m,212*m,196*m);
        hh[i]=0.6+0.3*Math.min(1,Math.min(xx-3,127-xx,yy-3,127-yy)/3);
        ro[i]=0.3+w*0.08;
      }
      }});
  // azulejo de baño 15×15 (0,6 m)
  ATS.azu=0.6;ATX.azu=mkTS(256,5,(S,al,hh,ro)=>{const TT=[];for(let k=0;k<16;k++)TT.push(R());
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,xx=x&63,yy=y&63,t=TT[((y>>6)*4+(x>>6))&15],w=R();
      if(xx<2||yy<2){C(al,i,188,190,188);
      hh[i]=0.1;
      ro[i]=0.8;
      }else{
        const m=0.93+t*0.05+(w-0.5)*0.02;
        C(al,i,236*m,240*m,242*m);
        hh[i]=0.6+0.4*Math.min(1,Math.min(xx-2,63-xx,yy-2,63-yy)/3);
        ro[i]=0.12;
      }
      }});
  // pintura interior (1,5 m)
  ATS.pint=1.5;
  ATX.pint=mkTS(256,2,(S,al,hh,ro)=>{
    const n1=tnoise(S,24,3,R);
    for(let i=0;i<S*S;i++){
      const w=R(),v=0.95+(n1[i]-0.5)*0.05+(w-0.5)*0.02;
      C(al,i,240*v,238*v,233*v);
      hh[i]=n1[i]*0.5+w*0.2;
      ro[i]=0.9;
    }
  });
  // (madera y tela se definen en "MUEBLES v2"; aquí se generaban dos veces y la primera se tiraba)
  // metal cepillado / aluminio (0,5 m)
  ATS.met=0.5;
  ATX.met=mkTS(128,1.5,(S,al,hh,ro)=>{
    const st=[];
    for(let y=0;y<S;y++)st.push(R());
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){
      const i=y*S+x,w=R(),v=0.9+(st[y]-0.5)*0.08+(w-0.5)*0.03;
      C(al,i,230*v,232*v,236*v);
      hh[i]=st[y]*0.3;
      ro[i]=0.38+st[y]*0.15;
    }
  });
  // reja de fierro (barrotes cada 12,5 cm, pletinas cada 50 cm) — con transparencia
  ATS.reja=1.0;
  ATX.reja=mkTS(256,0,(S,al,hh,ro)=>{
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){
      const i=y*S+x;
      C(al,i,200,200,200);
      if(!((x%32)<4||(y%128)<6))al[i*4+3]=0;
      ro[i]=0.5;
    }
  });
  // panderetas y rejas de la calle: parten del hormigón y del metal, y edificios-fotos.js les pone su foto y su desgaste
  ATS.pand=ATS.conc;ATX.pand=ATX.conc;ATS.fierro=ATS.met;ATX.fierro=ATX.met;
})();
/* ---- materiales ---- */
const HID_N=48,HIDU={value:new Float32Array(HID_N).fill(-9)};   // unidades de detalle construidas → su LOD se oculta
const AQM={},AROUGH={porc:0.12,dark:0.45};
function hideify(m){m.defines=Object.assign({},m.defines||{},{AQLOD:""});const q=Object.hasOwn(m,"onBeforeCompile")&&m.onBeforeCompile; // lo que el material ya traía (vidrio viejo, vinilo) se conserva
  m.onBeforeCompile=(s,r)=>{if(q)q(s,r);
    s.uniforms.uHid=HIDU;
    s.vertexShader="attribute float aCell;\nuniform float uHid["+HID_N+"];\n"+s.vertexShader.replace("#include <project_vertex>",
    "#include <project_vertex>\n for(int i=0;i<"+HID_N+";i++){if(abs(uHid[i]-aCell)<0.5)gl_Position=vec4(0.,0.,2.,1.);}");
    if(acabadoVa(m))acabadoSombrea(s,true);
  };
  return m;
  }
const GFU={camPos:{value:camera.position},fogC:{value:scene.fog.color},fogD:{value:scene.fog.density},uHid:HIDU,uMaipu:{value:new THREE.Vector4()}}; // uMaipu: once segundos de luz (x, z, radio, fuerza; linea-piezas.js)
// vidrio lejano: "interior mapping" (piso, cielo, muros, mueble, cortinas, luz encendida o apagada) + reflejo
const GFAKE=new THREE.ShaderMaterial({uniforms:GFU,
 vertexShader:`attribute float aCell;attribute vec4 aR;attribute vec3 aS;attribute vec2 aW;uniform float uHid[${HID_N}];
varying vec3 vWp;varying vec3 vN;varying vec4 vR;varying vec3 vS;varying vec2 vW;
void main(){vec4 w=modelMatrix*vec4(position,1.);vWp=w.xyz;vN=normal;vR=aR;vS=aS;vW=aW;gl_Position=projectionMatrix*viewMatrix*w;
for(int i=0;i<${HID_N};i++){if(abs(uHid[i]-aCell)<0.5)gl_Position=vec4(0.,0.,2.,1.);}}`,
 fragmentShader:`uniform vec4 uMaipu;uniform vec3 camPos;uniform vec3 fogC;uniform float fogD;
${THREE.LUZ_GLSL+NIEBLA_GLSL}
varying vec3 vWp;varying vec3 vN;varying vec4 vR;varying vec3 vS;varying vec2 vW;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
${VIDRIO_ROTO_ON?VIDRIO_ROTO_FN:""}
void main(){vec3 fg=pow(max(fogC,vec3(0.)),vec3(.4545));vec3 V=normalize(vWp-camPos);vec3 n=normalize(vN);if(dot(V,n)>0.)n=-n;vec3 t=vec3(n.z,0.,-n.x);
 vec3 d=vec3(dot(V,t),V.y,-dot(V,n));d.z=max(d.z,0.03);
 float W=vR.z,H=vR.w,D=vS.x,sd=floor(vS.y*16.+.5)/16.,lit=max(uMaipu.w<0.?0.:vS.z,uMaipu.w>.5&&h1(sd*23.)<.82?step(distance(vWp.xz,uMaipu.xy)+h1(sd*29.)*24.,uMaipu.z):0.);vec3 p=vec3(vR.x,vR.y,0.);
 float tx=d.x>=0.?(W-p.x)/max(d.x,1e-4):-p.x/min(d.x,-1e-4);
 float ty=d.y>=0.?(H-p.y)/max(d.y,1e-4):-p.y/min(d.y,-1e-4);
 float tz=(D-p.z)/d.z;float tm=min(min(tx,ty),tz);vec3 h=p+d*tm;
 vec3 wc=mix(vec3(.62,.58,.52),vec3(.5,.56,.6),h1(sd*7.1));vec3 c;
 if(tm==tz){c=wc;vec2 q=h.xy;float px=W*(.25+.5*h1(sd*3.));if(abs(q.x-px)<.35&&abs(q.y-1.55)<.25)c=mix(vec3(.25,.3,.35),vec3(.45,.3,.2),h1(sd*4.));
   float dx=W*(.15+.7*h1(sd*5.));if(h1(sd*6.)>.5&&abs(q.x-dx)<.45&&q.y<2.05)c=vec3(.32,.24,.17);}
 else if(tm==ty){c=d.y>0.?vec3(.8,.79,.76):mix(vec3(.42,.3,.2),vec3(.55,.52,.48),h1(sd*5.));}
 else c=wc*.9;
 vec3 iv=1./(d+sign(d)*1e-5+vec3(1e-6));
 {vec3 b0=vec3(W*(.1+.3*h1(sd*8.)),0.,D-.95),b1=vec3(b0.x+min(W*.6,2.),.8,D-.05);vec3 t0=(b0-p)*iv,t1=(b1-p)*iv,mn=min(t0,t1),mx=max(t0,t1);
  float a=max(max(mn.x,mn.y),mn.z),b=min(min(mx.x,mx.y),mx.z);if(b>a&&a>0.&&a<tm){c=mix(vec3(.3,.22,.18),vec3(.2,.24,.3),h1(sd*9.));h=p+d*a;}}
 float dep=clamp(h.z/D,0.,1.);
 vec3 L=lit>.5?vec3(1.05,.78,.5)*(1.1-.45*dep)*(.7+.3*clamp(1.-distance(h.xy,vec2(W*.5,H))/(H*1.4),0.,1.)):vec3(.07,.085,.11)*(1.-.4*dep)+fg*1.15*exp(-dep*2.1)*(.55+.45*smoothstep(0.,1.,h.y/H));
 c*=L;
 // por hoja de la ventana: cortina asoleada, persiana chueca, cartón pegado o vidrio quebrado
 vec3 dl=fg*1.5+vec3(.03,.035,.045);float pn=floor(vR.x/1.12),ph=h1(sd*3.7+pn*1.7),px2=fract(vR.x/1.12);vec2 gl=vWp.xy+vWp.zz*vec2(1.,0.)+200.;
 float cu=h1(sd*13.);if(cu>.3){float e=min(vW.x,1.-vW.x),cw=.1+.25*h1(sd*17.)+.03*sin(vW.y*9.+sd);if(e<cw&&vW.y>.12*h1(sd*31.))c=(lit>.5?vec3(.85,.55,.32):mix(vec3(.62,.55,.45),mix(vec3(.5,.3,.25),vec3(.32,.4,.42),h1(sd*37.)),h1(sd*41.))*dl*.75)*(.72+.28*sin(vR.x*34.+sin(vW.y*5.)*1.5))*(.6+.4*vW.y);}
 if(cu<.36&&ph<.55){float inc=(h1(sd+pn)-.5)*.35*step(.3,ph),y=vW.y+(px2-.5)*inc,ba=.15+.75*h1(sd*2.3+pn);if(y>ba){float la=fract(vR.y*19.+(px2-.5)*inc*22.);c=(lit>.5?vec3(.75,.6,.42):vec3(.66,.63,.55)*dl*.72)*mix(.72,(.5+.5*smoothstep(.0,.55,la))*(1.-.6*step(.86,la)),smoothstep(30.,14.,length(vWp-camPos)));}}
 else if(ph>.86){vec2 q=vec2(px2,vW.y);float bo=smoothstep(.0,.015,q.y-.12-.1*n2(gl*2.))*step(q.y,.9);c=mix(c,vec3(.45,.33,.21)*dl*(.62+.3*n2(gl*vec2(2.,9.)))*(1.-.35*step(.96,fract(q.y*2.3+.1))),bo*step(.06,px2)*step(px2,.94));}
 // vidrio: polvo que se lavó en chorreos, reflejo de las nubes y, en algunas hojas, el hoyo de una piedra con sus grietas
 float su=smoothstep(.3,.75,n2(gl*vec2(5.,.7))*.6+n2(gl*1.3)*.4)*.3+.24*(1.-smoothstep(0.,.35,vW.y));vec3 rf=reflect(V,n);float nu=n2(rf.xz/(abs(rf.y)+.22)*1.6+7.)*.65+n2(rf.xz/(abs(rf.y)+.22)*4.1)*.35;
 vec3 ci=mix(fg*.55,fg*(1.+1.1*smoothstep(.3,.75,nu)),smoothstep(-.02,.14,rf.y+.05*n2(rf.xz*9.)));float fr=.13+.62*pow(1.-clamp(-dot(V,n),0.,1.),5.);
 float rot=0.;${VIDRIO_ROTO_ON?VIDRIO_ROTO_GL:`float gi=0.;if(h1(sd*5.3+pn*2.9)>.8){vec2 q=vec2(px2*1.12,vR.y)-vec2(.3+.5*h1(pn+sd*2.),.9+.6*h1(pn*3.+sd));float an=atan(q.y,q.x),rr=length(q),bo=.16+.2*h1(sd+pn*5.)+.1*sin(floor(an*2.6)*7.)+.05*sin(an*11.);rot=step(rr,bo);float gk=abs(fract(an*1.9+sd+.06*sin(rr*21.))-.5)*rr;c=mix(c,dl*.9,(1.-rot)*(1.-smoothstep(.0,.012,gk))*smoothstep(1.1,.3,rr)*.75);c=mix(c,dl,smoothstep(.02,.0,abs(rr-bo))*.6);}`}
 c=mix(c,ci,clamp(fr*(1.+gi*1.3)+gi*.07,0.,1.)*(1.-rot));c=mix(c,vec3(.55,.5,.41)*dl*.8,su*(1.-rot));
 // el vidrio va metido en el vano: sombra del dintel arriba y de los costados
 c*=mix(.3,1.,smoothstep(.02,.34,(1.-vW.y)*H))*mix(.5,1.,smoothstep(0.,.16,min(vW.x,1.-vW.x)*W));
 float dist=length(vWp-camPos);c=nieMundo(cvLin(c),fogC,1.-exp(-fogD*fogD*dist*dist),fogD,vec4(vWp.xz,camPos.xz));gl_FragColor=vec4(c,1.);}`});
// todos los edificios llevan texturas de fotos y desgaste (edificios-fotos.js)
function amat(k,lod){const key=k+(lod?"#":"");let m=AQM[key];if(m)return m;
  if(k==="gfake")return GFX||GFAKE;
  if(k==="lamp")m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  else if(k==="glass")
    m=new THREE.MeshStandardMaterial({
    color:0xa8c0cc,roughness:0.06,metalness:0.2,transparent:true,opacity:0.2,depthWrite:false,
    side:THREE.DoubleSide
  }),vidrioViejo(m);
  else if(k==="afic")m=aficMaterial();
  else if(k==="env")m=envMaterial();
  else if(k==="vin")m=viniloMaterial();
  else if(k==="bas")return mndMaterial();
  else if(k==="mugre")m=matMuro();
  else if(k==="prop")m=new THREE.MeshStandardMaterial({map:TX_PROPS,alphaTest:0.4,roughness:0.65,
  metalness:0.15,side:THREE.DoubleSide});
  else if(k==="propem")
    m=new THREE.MeshStandardMaterial({
    map:TX_PROPS,emissive:0xffffff,emissiveMap:TX_PROPS,emissiveIntensity:0.55,alphaTest:0.4,
    roughness:0.4,side:THREE.DoubleSide
  });
  else if(k==="prop2")
    m=new THREE.MeshStandardMaterial({map:TX_PROPS2,alphaTest:0.4,roughness:0.75,metalness:0.08,
  side:THREE.DoubleSide});
  else if(k==="prop2em")
    m=new THREE.MeshStandardMaterial({
    map:TX_PROPS2,emissive:0xffffff,emissiveMap:TX_PROPS2,emissiveIntensity:0.55,alphaTest:0.4,
    roughness:0.4,side:THREE.DoubleSide
  });
  else if(k==="prop2s")
    m=new THREE.MeshStandardMaterial({
    map:TX_PROPS2,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
    roughness:0.85,side:THREE.DoubleSide
  });
  else{const T=ATX[k],nm=T&&T.normalMap;
  const hiGloss=k==="azu"||k==="cerb"||k==="shopfl"||k==="marmol"||k==="porc"||k==="cromo"||k==="espejo";
  const midGloss=k==="parq"||k==="cer"||k==="wood"||k==="wlat"||k==="met"||k==="lac";
  m=new THREE.MeshStandardMaterial({
    vertexColors:true,side:THREE.DoubleSide,roughness:nm?1:(AROUGH[k]||0.6),
    metalness:k==="zinc"?0.25:k==="met"?0.35:k==="cromo"?0.55:0,
    envMapIntensity:hiGloss?0.42:midGloss?0.28:0.16
  });
    if(T){
      m.map=T.map;
      if(k!=="reja"&&nm){
        m.normalMap=T.normalMap;
        m.roughnessMap=T.roughnessMap;
        const ns=ANS[k]!=null?ANS[k]:0.5;
        m.normalScale=new THREE.Vector2(ns,ns);
      }
    }
    if(k==="reja"){m.alphaTest=0.5;m.roughness=0.5;}if(k==="hoja")m.alphaTest=0.5;}
  if(lod)hideify(m);if(typeof edificioFoto==="function")edificioFoto(m,k);if(k==="liso"||k==="lisof")alisar(m);if(m.alphaTest>0)m.alphaToCoverage=true;return AQM[key]=m;}

/* ---- acumulador de geometría (lotes por material) ---- */
let AS=null,ACELL=-1,ACH="",ACM=[1,1,1],AGR=0,AY0=0,AIN=null,AU0=0,AV0=0,ACOL=null,ALIT=null;
function aStore(){return {B:{}};}
// los materiales sin textura se dibujan juntos: su aspereza, brillo y metal van en el UV, que no usan. "lisof": los que de lejos no se dibujan. La luz ("lamp"), solo en interiores
const ALISO={lac:0,dark:0,espejo:0,porc:0,lamp:0,plas:1,goma:1,cromo:1};
function alisoDe(k){if(!(k in ALISO)||ATX[k])return null;const fijo=AS===ASTAT;if(k==="lamp"&&fijo)return null;
  return {k:ALISO[k]||k==="porc"&&!fijo?"lisof":"liso",m:k==="lamp"?[1,-2]:[AROUGH[k]||0.6,(k==="porc"||k==="cromo"||k==="espejo"?42:k==="lac"?28:16)+(k==="cromo"?0.55:0)]};}
function alisar(m){const q=Object.hasOwn(m,"onBeforeCompile")&&m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(q)q(s,r);const R=(a,b)=>{if(!s.fragmentShader.includes(a))console.warn("alisar: falta "+a);s.fragmentShader=s.fragmentShader.replace(a,b);};
    s.vertexShader="varying vec2 vLiso;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n vLiso=uv;");
    s.fragmentShader="varying vec2 vLiso;\n"+s.fragmentShader;R("#include <envmap_common_pars_fragment>","#include <envmap_common_pars_fragment>\n#define envMapIntensity (floor(vLiso.y+.01)*.01)");
    acabadoSombrea(s,true);R("#include <color_fragment>","#include <color_fragment>\nif(vLiso.y>-1.){"+CLARO_VIEJO+"}");R("#include <roughnessmap_fragment>","if(vLiso.y>-1.)"+LACA_POLVO+"\nfloat roughnessFactor=vLiso.x;");R("#include <metalnessmap_fragment>","float metalnessFactor=max(0.,fract(vLiso.y+.01)-.01);");
    R("#include <opaque_fragment>","#include <opaque_fragment>\nif(vLiso.y<-1.)gl_FragColor.rgb=diffuseColor.rgb;");};return m;}
let ALI=null; // aspereza y brillo del material que se está agregando
function abat(k,ext){const li=alisoDe(k);ALI=li&&li.m;if(li)k=li.k;
  const key=k+ACH;
  let B=AS.B[key];
  if(!B)
    B=AS.B[key]={
    k,ch:ACH,p:new GA(Float32Array),n:new GA(Float32Array),uv:new GA(Float32Array),c:new GA(Float32Array),
    ce:new GA(Float32Array),x:ext?[]:null,i:new GA(Uint32Array),nv:0
  };
  return B;
}
function aq(k,a,b,c,d,col,X,uvr){if(SIN_DIBUJO)return;
  const B=abat(k,!!X),i=B.nv;
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const L=Math.hypot(nx,ny,nz);if(L<1e-10)return;nx/=L;ny/=L;nz/=L;
  let tx=1,tz=0;if(Math.abs(ny)<0.999){const l=Math.hypot(nz,nx);tx=nz/l;tz=-nx/l;}
  const bx=ny*tz,by=nz*tx-nx*tz,bz=-ny*tx,ts=ATS[k]||1,lamp=k==="lamp";
  const m0=lamp?1:ACM[0],m1=lamp?1:ACM[1],m2=lamp?1:ACM[2];
  for(let q=0;q<4;q++){const p=q===0?a:q===1?b:q===2?c:d,px=p[0]-AU0,pz=p[2]-AV0;B.p.p3(p[0],p[1],p[2]);B.n.p3(nx,ny,nz);
    const uu=uvr?(q===0||q===3?uvr[0]:uvr[2]):(px*tx+pz*tz)/ts,vv=uvr?(q<2?uvr[1]:uvr[3]):(px*bx+p[1]*by+pz*bz)/ts;if(ALI)B.uv.p2(ALI[0],ALI[1]);else B.uv.p2(uu,vv);
    let f=1;
    if(!lamp){
      if(AGR)f*=1-0.3*Math.exp(-Math.max(0,p[1]-AY0)*1.6);
      if(AIN){
        const t=Math.max(0,Math.min(1,(p[1]-AIN[0])/(AIN[1]-AIN[0])));
        f*=AIN[2]+(AIN[3]-AIN[2])*t;
      }
    }
    B.c.p3(col[0]*f*m0,col[1]*f*m1,col[2]*f*m2);B.ce.p1(ACELL);}
  if(X)for(let j=0;j<4;j++)for(const v of X[j])B.x.push(v);
  B.i.p3(i,i+1,i+2);B.i.p3(i,i+2,i+3);B.nv+=4;}
function abx(k,x0,y0,z0,x1,y1,z1,col,skip){skip=skip||0;
  if(!(skip&1))aq(k,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col);
  if(!(skip&2))aq(k,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col);
  if(!(skip&4))aq(k,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],col);
  if(!(skip&8))aq(k,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col);
  if(!(skip&16))aq(k,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col);
  if(!(skip&32))aq(k,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col);}
/* ---- marco local del edificio: u a lo largo de la fachada, v hacia el fondo, frente en v=0 ---- */
let FO=[0,0],FE=[1,0],FF=[0,1],FY=0;
const FRM={n:[-1,0,0,-1],s:[1,0,0,1],e:[0,1,-1,0],w:[0,-1,1,0]};
function setFr(cx,cz,W,D,face,y0){
  const m=FRM[face];
  FE=[m[0],m[1]];
  FF=[m[2],m[3]];
  FO=[cx-m[0]*W/2-m[2]*D/2,cz-m[1]*W/2-m[3]*D/2];
  FY=y0;
  AY0=y0;
  AU0=Math.floor(FO[0]/16)*16;
  AV0=Math.floor(FO[1]/16)*16;
}
function WP(u,y,v){return [FO[0]+FE[0]*u+FF[0]*v,FY+y,FO[1]+FE[1]*u+FF[1]*v];}
function lq(k,a,b,c,d,col,X,uvr){aq(k,WP(a[0],a[1],a[2]),WP(b[0],b[1],b[2]),WP(c[0],c[1],c[2]),WP(d[0],d[1],d[2]),col,X,uvr);}
// marco girado (edificios que no siguen los ejes, maipu-oriente-base.js): la caja se dibuja cara por cara y su choque va por tramos
const girado=()=>Math.abs(FE[0]*FE[1])>1e-6;
function alb(k,u0,y0,v0,u1,y1,v1,col,skip){
  if(girado())return albGir(k,u0,y0,v0,u1,y1,v1,col,skip|0);
  const a=WP(u0,y0,v0),b=WP(u1,y1,v1);
  abx(k,Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[1],
  b[1]),Math.max(a[2],b[2]),col,skip);
}
function fq(k,s,c,a0,a1,y0,y1,col){
  if(s==="+v")lq(k,[a0,y0,c],[a1,y0,c],[a1,y1,c],[a0,y1,c],col);else if(s==="-v")lq(k,[a1,y0,c],[a0,y0,c],[a0,y1,c],[a1,y1,c],col);
  else if(s==="+u")lq(k,[c,y0,a1],[c,y0,a0],[c,y1,a0],[c,y1,a1],col);else lq(k,[c,y0,a0],[c,y0,a1],[c,y1,a1],[c,y1,a0],col);}
function hq(k,u0,v0,u1,v1,y,up,col){
  if(up)lq(k,[u0,y,v1],[u1,y,v1],[u1,y,v0],[u0,y,v0],col);
  else lq(k,[u0,y,v0],[u1,y,v0],[u1,y,v1],[u0,y,v1],col);
}
// caja rotada en el plano (u,v)
function lrb(k,cu,y0,cv,w,h,d,ang,col){const c=Math.cos(ang),s=Math.sin(ang),hw=w/2,hd=d/2,
y1=y0+h,P=(x,y,z)=>WP(cu+c*x-s*z,y,cv+s*x+c*z);
  const A=P(-hw,y0,-hd),B=P(hw,y0,-hd),C=P(hw,y0,hd),D=P(-hw,y0,hd),A2=P(-hw,y1,-hd),B2=P(hw,y1,-hd),C2=P(hw,y1,hd),D2=P(-hw,y1,hd);
  aq(k,D,C,C2,D2,col);aq(k,B,A,A2,B2,col);aq(k,C,B,B2,C2,col);aq(k,A,D,D2,A2,col);aq(k,D2,C2,B2,A2,col);
  if(y0>0.18)aq(k,A,B,C,D,col);}
// barra entre dos puntos locales (pasamanos, postes)
function aseg(k,P,Q,s,col){const p=WP(P[0],P[1],P[2]),q=WP(Q[0],Q[1],Q[2]),dx=q[0]-p[0],dy=q[1]-p[1],
dz=q[2]-p[2],L=Math.hypot(dx,dy,dz);
if(L<1e-4)return;
  const d=[dx/L,dy/L,dz/L];let h=[d[2],0,-d[0]],hl=Math.hypot(h[0],h[2]);if(hl<1e-4){h=[1,0,0];hl=1;}h=[h[0]/hl,0,h[2]/hl];
  const up=[h[1]*d[2]-h[2]*d[1],h[2]*d[0]-h[0]*d[2],h[0]*d[1]-h[1]*d[0]],a=s/2,C=(o,su,sh)=>[o[0]+up[0]*su*a+h[0]*sh*a,
  o[1]+up[1]*su*a+h[1]*sh*a,o[2]+up[2]*su*a+h[2]*sh*a],K=[[1,1],[1,-1],[-1,-1],[-1,1]];
  for(let i=0;i<4;i++){const c0=K[i],c1=K[(i+1)%4];aq(k,C(p,c0[0],c0[1]),C(p,c1[0],c1[1]),C(q,c1[0],c1[1]),C(q,c0[0],c0[1]),col);}}
function acylL(k,cu,y0,cv,r,h,n,col,cap){for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832,
p0=[cu+Math.cos(a0)*r,cv+Math.sin(a0)*r],p1=[cu+Math.cos(a1)*r,cv+Math.sin(a1)*r];
  lq(k,[p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y0+h,p1[1]],[p0[0],y0+h,p0[1]],col);
  if(cap)lq(k,[cu,y0+h,cv],[cu,y0+h,cv],[p1[0],y0+h,p1[1]],[p0[0],y0+h,p0[1]],col);
  }}
/* ---- intervalos y rectángulos con huecos ---- */
function ivMinus(iv,a,b){
  const o=[];
  for(const [p,q] of iv){
    if(b<=p||a>=q){o.push([p,q]);
    continue;
    }if(a>p)o.push([p,a]);
    if(b<q)o.push([b,q]);
  }
  return o;
}
function rectMinus(a0,a1,y0,y1,H){const xs=[a0,a1];
for(const h of H){
  if(h.a1<=a0||h.a0>=a1||h.y1<=y0||h.y0>=y1)continue;
  xs.push(Math.max(a0,h.a0),Math.min(a1,h.a1));
}
  xs.sort((p,q)=>p-q);const out=[];
  for(let i=0;i<xs.length-1;i++){
    const s0=xs[i],s1=xs[i+1];
    if(s1-s0<1e-3)continue;
    const m=(s0+s1)/2;
    let iv=[[y0,y1]];
    for(const h of H)if(h.a0<m&&h.a1>m)iv=ivMinus(iv,h.y0,h.y1);
    for(const [p,q] of iv)if(q-p>1e-3)out.push([s0,s1,p,q]);
  }
  out.sort((A,B)=>A[2]-B[2]||A[3]-B[3]||A[0]-B[0]);
  const M=[];
  for(const r of out){
    const l=M[M.length-1];
    if(l&&Math.abs(l[2]-r[2])<1e-4&&Math.abs(l[3]-r[3])<1e-4&&Math.abs(l[1]-r[0])<1e-4)l[1]=r[1];
    else M.push(r.slice());
  }
  return M;
  }
function wallF(k,s,c,a0,a1,y0,y1,H,col){for(const r of rectMinus(a0,a1,y0,y1,H))fq(k,s,c,r[0],r[1],r[2],r[3],col);}
function floorF(k,u0,v0,u1,v1,y,up,H,col){
  for(const r of rectMinus(u0,u1,v0,v1,H.map(h=>({a0:h.u0,a1:h.u1,y0:h.v0,y1:h.v1}))))hq(k,
  r[0],r[2],r[1],r[3],y,up,col);
}
/* ---- colisiones y luces ---- */
function acolW(x0,y0,z0,x1,y1,z1){
  const b={x0,x1,y0,y1,z0,z1,tag:"b",_q:0};
  if(ACOL)ACOL.push(b);
  else{boxes.push(b);
  if(gridOn)gridAdd(b);
  }return b;
}
function acol(u0,y0,v0,u1,y1,v1){
  if(girado())return acolGir(u0,y0,v0,u1,y1,v1);
  const a=WP(u0,y0,v0),b=WP(u1,y1,v1);
  return acolW(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),
  Math.max(a[1],b[1]),Math.max(a[2],b[2]));
}
function alit(col,u,y,v,k){const p=WP(u,y,v),L={x:p[0],y:p[1],z:p[2],col,k:k||0.5,in:1};if(ALIT)ALIT.push(L);else LS.push(L);return L;}
function gridDel(b){const ix0=Math.floor(b.x0/GC),ix1=Math.floor(b.x1/GC),iz0=Math.floor(b.z0/GC),iz1=Math.floor(b.z1/GC);
  if((ix1-ix0+1)*(iz1-iz0+1)>300){const i=BIGB.indexOf(b);if(i>=0)BIGB.splice(i,1);return;}
  for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){
    const a=GRID.get((ix+2000)*4096+(iz+2000));
    if(!a)continue;
    const i=a.indexOf(b);
    if(i>=0)a.splice(i,1);
  }
  }
/* ---- volcado a mallas ---- */
const ALODM=[],A_FINO=new Set(["bas","met","fierro","lisof","fab","azu","caj"]); // detalle fino de los edificios: no se dibuja pasado CONFIG.mundo.radioMenudo
// las mallas de S, de a una: con yield puede seguir en otro cuadro. No entran a la escena
function* aMallas(S,lod,out){for(const key in S.B){const B=S.B[key];if(!B.nv)continue;const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.BufferAttribute(B.p.f32(),3));
    g.setAttribute("normal",new THREE.BufferAttribute(B.n.f32(),3));
    g.setAttribute("uv",new THREE.BufferAttribute(B.uv.f32(),2));
    g.setAttribute("color",new THREE.BufferAttribute(B.c.f32(),3));
    if(lod||B.k==="gfake")g.setAttribute("aCell",new THREE.BufferAttribute(B.ce.f32(),1));
    if(B.x){const n=B.nv,r=new Float32Array(n*4),s=new Float32Array(n*3),w=new Float32Array(n*2),
    X=B.x;
    for(let j=0;j<n;j++){
      for(let q=0;q<4;q++)r[j*4+q]=X[j*9+q];
      for(let q=0;q<3;q++)s[j*3+q]=X[j*9+4+q];
      w[j*2]=X[j*9+7];
      w[j*2+1]=X[j*9+8];
    }
      g.setAttribute("aR",new THREE.BufferAttribute(r,4));
      g.setAttribute("aS",new THREE.BufferAttribute(s,3));
      g.setAttribute("aW",new THREE.BufferAttribute(w,2));
      }
    g.setIndex(B.i.idx(B.nv));g.computeBoundingSphere();
    const m=new THREE.Mesh(g,amat(B.k,lod));m.userData.ch=B.ch;m.userData.fino=A_FINO.has(B.k);if(lod&&A_FINO.has(B.k))m.userData.cerca=CONFIG.mundo.radioMenudo;if(B.k==="glass"||B.k==="prop2s")m.renderOrder=2;if(B.k==="mugre"||B.k==="vin")m.renderOrder=1;
    if(B.k!=="gfake"&&B.k!=="lamp"&&B.k!=="glass"&&B.k!=="vin"&&B.k!=="propem"&&B.k!=="prop2em"){
      m.receiveShadow=true;
      m.castShadow=!!lod&&B.k!=="prop"&&B.k!=="prop2"&&B.k!=="prop2s"&&B.k!=="mugre"&&B.k!=="hoja";
    }
    m.matrixAutoUpdate=false;m.updateMatrix();out.push(m);yield;}
  S.B={};}
function aflush(S,lod){const out=[];for(const _ of aMallas(S,lod,out));for(const m of out)scene.add(m);return out;}
// junta los lotes chicos de edificios (menos los de la torre de Pajaritos, @tv, que se apagan por piso) que comparten material: cada lote cuesta una llamada de dibujo por pocos triángulos
function juntarChicos(L,max,lado){const G=new Map(),out=[];L=L.flatMap(m=>{const c=m.userData.ch||"",fi=m.userData.fino&&/^@(or|su)/.test(c);if(!fi&&(/^@tv/.test(c)||m.geometry.index.count<CONFIG.mundo.edificioPesado*3||!m.geometry.attributes.position))return [m];const q=fi?partirLote(m,2500,90):partirLote(m,CONFIG.mundo.edificioPesado,200);if(q.length>1){scene.remove(m);for(const h of q){h.matrixAutoUpdate=false;h.updateMatrix();scene.add(h);}}return q;});
  for(const m of L){const c=m.geometry.boundingSphere.center,t=m.geometry.index.count/3;
    if(/^@tv/.test(m.userData.ch||"")||t>max||m.geometry.index.count<m.geometry.attributes.position.count){out.push(m);continue;}const k=m.material.uuid+"|"+Object.keys(m.geometry.attributes).join()+"|"+(q=>Math.floor(c.x/q)+"."+Math.floor(c.z/q))(lado/2)+"|"+(m.userData.cerca||0);let l=G.get(k);if(!l)G.set(k,l=[]);l.push(m);}
  for(const l of G.values()){if(l.length<2){out.push(l[0]);continue;}const g=new THREE.BufferGeometry(),n=l.reduce((s,m)=>s+m.geometry.attributes.position.count,0);
    for(const a in l[0].geometry.attributes){const s=l[0].geometry.attributes[a].itemSize,v=new Float32Array(n*s);let o=0;for(const m of l){v.set(m.geometry.attributes[a].array,o);o+=m.geometry.attributes[a].array.length;}g.setAttribute(a,new THREE.BufferAttribute(v,s));}
    const I=new Uint32Array(l.reduce((s,m)=>s+m.geometry.index.count,0));let o=0,b=0;for(const m of l){const q=m.geometry.index.array;for(let i=0;i<q.length;i++)I[o++]=q[i]+b;b+=m.geometry.attributes.position.count;scene.remove(m);m.geometry.dispose();}
    g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();const m=l[0];m.geometry=g;scene.add(m);out.push(m);}
  return out;}
