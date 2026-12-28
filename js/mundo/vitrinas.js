/* Metrorunners · js/mundo/vitrinas.js — lo que se ve en una vitrina abandonada: afiches impresos que el sol destiñó y se despegan, vidrio con polvo y chorreos,
   y la película de polvo de los paneles pintados. Los afiches salen de una lámina que se dibuja una vez (8 diseños, palabras sueltas, nunca marcas) y van sobre
   mallas del edificio, así no suman dibujos por local. Lo usan arquitectura.js (materiales "afic" y "glass", y alisar) y maipu-pumay.js, maipu-citypoint.js. Script clásico. */
"use strict";
const AFIC={tex:null,COLS:4,FILAS:2,
  // [palabras por renglón, letra, fondo, tinta, dibujo]
  D:[[["OFERTA"],"anton","#b8322a","#f3e3b4","sol"],[["ULTIMOS","DIAS"],"archivo-black","#e2b93c","#7c1f1c","franjas"],[["ABIERTO"],"lobster","#2d5d63","#efe4c8","plato"],[["REMATE"],"alfa-slab-one","#e8dfca","#a32a26","sol"],
    [["NUEVO"],"righteous","#35507e","#f0d98c","aro"],[["SE","ARRIENDA"],"anton","#ece6d4","#26282c","tabla"],[["VUELVO","PRONTO"],"permanent-marker","#e9e2cf","#2c3550","nota"],[["LIQUIDACION"],"bebas-neue","#8d2f55","#f2dfc6","percha"]]};
function aficTextura(){
  if(AFIC.tex)return AFIC.tex;const A=384,L=512,cv=mkCanvas(A*AFIC.COLS,L*AFIC.FILAS),x=cv.getContext("2d"),R=aRand(4417),r=(a,b)=>a+(b-a)*R();
  AFIC.D.forEach(([P,f,fondo,tinta,dib],n)=>{
    x.save();x.translate(n%AFIC.COLS*A,(n/AFIC.COLS|0)*L);x.beginPath();x.rect(6,6,A-12,L-12);x.clip();x.fillStyle=fondo;x.fillRect(0,0,A,L);
    const cx=A/2,cy=L*0.62;x.fillStyle=x.strokeStyle=tinta;
    // la foto o el dibujo del aviso
    if(dib==="sol"){x.globalAlpha=0.32;for(let i=0;i<18;i++){const a=i/18*6.283;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*420,cy+Math.sin(a)*420);x.lineTo(cx+Math.cos(a+0.17)*420,cy+Math.sin(a+0.17)*420);x.fill();}x.globalAlpha=1;x.beginPath();for(let i=0;i<32;i++){const a=i/32*6.283,q=i%2?92:112;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q);}x.fill();x.fillStyle=fondo;x.font="900 110px sans-serif";x.textAlign="center";x.fillText("%",cx,cy+40);}
    else if(dib==="franjas"){x.globalAlpha=0.85;for(let i=-6;i<8;i++){x.beginPath();x.moveTo(i*70,L);x.lineTo(i*70+34,L);x.lineTo(i*70+154,L*0.56);x.lineTo(i*70+120,L*0.56);x.fill();}x.globalAlpha=1;}
    else if(dib==="plato"){x.globalAlpha=0.95;x.beginPath();x.ellipse(cx,cy+30,132,60,0,0,6.3);x.fill();x.fillStyle="#8a5a2c";x.beginPath();x.ellipse(cx,cy+8,96,44,0,Math.PI,0);x.fill();x.fillStyle="#5f7a34";x.fillRect(cx-98,cy+8,196,12);x.fillStyle="#a63a26";x.fillRect(cx-94,cy+19,188,11);x.fillStyle="#9a6a36";x.beginPath();x.ellipse(cx,cy+30,94,20,0,0,Math.PI);x.fill();x.globalAlpha=1;}
    else if(dib==="aro"){x.lineWidth=26;for(const q of [138,88,38]){x.globalAlpha=0.35+q/260;x.beginPath();x.arc(cx,cy,q,0,6.3);x.stroke();}x.globalAlpha=1;}
    else if(dib==="percha"){x.lineWidth=9;x.beginPath();x.arc(cx,cy-92,16,Math.PI,Math.PI*2.4);x.lineTo(cx,cy-58);x.stroke();x.beginPath();x.moveTo(cx-60,cy-40);x.lineTo(cx-128,cy+4);x.lineTo(cx-100,cy+44);x.lineTo(cx-68,cy+22);x.lineTo(cx-72,cy+130);x.lineTo(cx+72,cy+130);x.lineTo(cx+68,cy+22);x.lineTo(cx+100,cy+44);x.lineTo(cx+128,cy+4);x.lineTo(cx+60,cy-40);x.quadraticCurveTo(cx,cy-6,cx-60,cy-40);x.fill();}
    // renglones: mucho texto en los de arriendo y en la nota, poco en los demás
    const ren=dib==="tabla"||dib==="nota"?9:3;x.globalAlpha=0.75;for(let i=0;i<ren;i++)x.fillRect(40,(ren>4?L*0.52:L*0.87)+i*(ren>4?24:16),(A-80)*r(0.45,1),ren>4?(dib==="nota"?4:8):5);x.globalAlpha=1;
    // título, con las letras de los letreros
    P.forEach((w,k)=>{const F=[...(f==="lobster"?w[0]+w.slice(1).toLowerCase():w)].map(c=>letForma(f,c)).filter(Boolean),an=F.reduce((a,q)=>a+q.a+0.05,0),h=Math.min(P.length>1?88:112,(A-64)/an);let px=(A-an*h)/2;const py=(P.length>1?116:150)+k*104;
      x.fillStyle=tinta;for(const q of F){x.beginPath();for(const K of q.K){K.forEach((p,i)=>i?x.lineTo(px+p.x*h,py-p.y*h):x.moveTo(px+p.x*h,py-p.y*h));x.closePath();}x.fill("evenodd");px+=(q.a+0.05)*h;}});
    // años de sol: el rojo y el amarillo se van primero y queda azulado y pálido, más de un lado; dobleces, agua que escurrió y hongos
    const g=x.createLinearGradient(0,0,A*r(-0.5,1),L);g.addColorStop(0,"rgba(196,204,200,.62)");g.addColorStop(1,"rgba(188,188,170,.3)");x.fillStyle=g;x.fillRect(0,0,A,L);
    for(const v of [L*r(0.3,0.36),L*r(0.62,0.7)]){x.fillStyle="rgba(255,255,250,.35)";x.fillRect(0,v,A,2);x.fillStyle="rgba(40,34,26,.22)";x.fillRect(0,v+2,A,3);}
    for(let i=0;i<7;i++){const a=r(0,A),w=r(8,46),h=r(L*0.2,L),q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,"rgba(96,78,48,.34)");q.addColorStop(1,"rgba(96,78,48,0)");x.fillStyle=q;x.fillRect(a,0,w,h);}
    for(let i=0;i<260;i++){x.fillStyle=`rgba(58,48,34,${r(0.05,0.3).toFixed(2)})`;x.beginPath();x.arc(r(0,A),L-L*R()**2,r(0.6,3.4),0,6.3);x.fill();}
    x.restore();
    // lo que se rompió: bordes comidos y un pedazo arrancado, con el canto blanco del papel
    x.save();x.translate(n%AFIC.COLS*A,(n/AFIC.COLS|0)*L);const roto=[],esq=R()*4|0,ex=esq%2?A-6:6,ey=esq>1?L-6:6,q=r(70,190);
    roto.push([[ex,ey]].concat([...Array(9)].map((_,i)=>{const t=i/8*Math.PI/2,k=q*r(0.72,1.1);return [ex+(esq%2?-1:1)*Math.cos(t)*k,ey+(esq>1?-1:1)*Math.sin(t)*k*1.25];})));
    for(let i=0;i<5;i++){const v=R()<0.5,s=R()<0.5,t=r(0.1,0.9),w=r(10,34),d=r(12,60);roto.push(v?[[A*t-w,s?0:L],[A*t+w*r(-0.4,0.4),s?d:L-d],[A*t+w,s?0:L]]:[[s?0:A,L*t-w],[s?d:A-d,L*t+w*r(-0.4,0.4)],[s?0:A,L*t+w]]);}
    for(const b of [9,0]){x.globalCompositeOperation=b?"source-atop":"destination-out";x.fillStyle=x.strokeStyle="#d9d4c6";x.lineJoin="round";for(const P of roto){x.beginPath();P.forEach(p=>x.lineTo(p[0],p[1]));x.closePath();x.fill();if(b){x.lineWidth=b;x.stroke();}}}
    x.restore();});
  const t=AFIC.tex=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;return t;
}
const aficMaterial=()=>new THREE.MeshStandardMaterial({map:aficTextura(),vertexColors:true,alphaTest:0.45,roughness:0.82,envMapIntensity:0.2,side:THREE.DoubleSide});
/* un afiche de w × h; P(x, alto, cuánto sale) → punto. A algunos se les soltó una punta y cuelga hacia adentro */
function aficPone(sem,w,h,P,cual){
  if(SIN_DIBUJO)return;const R=aRand(sem),n=(cual==null?R()*8|0:cual)%8,c=n%AFIC.COLS,f=n/AFIC.COLS|0,u=v=>(c+0.01+0.98*v)/AFIC.COLS,t=v=>1-(f+0.99-0.98*v)/AFIC.FILAS,l=R()<0.5,suelta=R()<0.55?0.1+R()*0.22:0.015,gi=(R()-0.5)*0.09,to=0.78+R()*0.22;
  const M=(a,b)=>{const k=clamp(((l?1-a:a)+b-1.15)/0.85,0,1),x=(a-0.5)*w,y=(b-0.5)*h;return P(w/2+x-y*gi,h/2+y+x*gi-k*k*h*0.16*(suelta>0.05),k*k*suelta+0.004*Math.sin(a*5+sem));};
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const a=i/4,b=j/4;lq("afic",M(a,b),M(a+0.25,b),M(a+0.25,b+0.25),M(a,b+0.25),cmul(AWHT,to),null,[u(a),t(b),u(a+0.25),t(b+0.25)]);}
}
/* vidrio de local cerrado hace años: tiñe de oscuro lo de adentro, junta polvo abajo y en las puntas, y la lluvia dejó chorreos. Va por posición en el mundo; las
   vetas se apagan de lejos para que no hierva */
const VIDRIO_GL=`{vec3 q=vVidP;float l=length(vViewPosition),c=1.-smoothstep(9.,30.,l);vec2 e=vec2(q.x+q.z,q.y)+300.;float y=fract((q.y+.35)/3.7)*3.7;
float g=vrN(e*.55)*.6+vrN(e*1.9+7.)*.4,h=mix(.5,vrN(vec2(e.x*9.,e.y*.55)+31.)*.6+vrN(vec2(e.x*23.,e.y*1.3)+3.)*.4,c);
float p=smoothstep(.42,.85,g)*.4+(1.-smoothstep(.2,1.25,y+(g-.5)*.8))*.38;p*=.55+.9*smoothstep(.35,.7,h);p+=smoothstep(.62,.8,h)*.1*c;
diffuseColor=vec4(mix(diffuseColor.rgb,vec3(.4,.37,.31),clamp(p*1.6,0.,1.)),clamp(diffuseColor.a+p*.46,0.,.8));vidP=p;}`;
// el reflejo no se transparenta: multiplicado por la opacidad del vidrio no se veía y el paño parecía vacío. De frente es poco; de lado, casi un espejo
const VIDRIO_REFLEJO=`{float vf=.05+.8*pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.5),va=diffuseColor.a,vb=va+(1.-va)*vf*(1.-.7*clamp(vidP*2.,0.,1.));
outgoingLight=(totalDiffuse*va+totalSpecular+totalEmissiveRadiance)/max(vb,.02);diffuseColor.a=vb;}`;
function vidrioViejo(m){m.color.setHex(0x2b2c29);m.opacity=0.17; /* con 0,42 era un velo parejo que aplanaba lo de adentro: lo que ensucia son el polvo y los chorreos */ m.envMapIntensity=1.5;m.metalness=0;m.forceSinglePass=true; // son paños planos: de cada uno se ve una sola cara, y sin esto Three los dibuja dos veces
  m.onBeforeCompile=s=>{s.vertexShader="varying vec3 vVidP;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvVidP=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader="varying vec3 vVidP;\n"+VR_RUIDO+s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\nfloat vidP=0.;\n"+VIDRIO_GL).replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+vidP*1.6,.05,.9);").replace("#include <opaque_fragment>",VIDRIO_REFLEJO+"\n#include <opaque_fragment>");};
  m.customProgramCacheKey=()=>"vidrioViejo";return m;}
/* vinilo esmerilado de las vitrinas: deja pasar algo de lo de atrás, con rayas caladas que se abren hacia arriba, polvo que escurrió y pedazos que faltan. El alto del que parte viene en uv */
const VINILO_GL=`{float y=vVidP.y-vVinB,x=vVidP.x+vVidP.z,c=1.-smoothstep(7.,24.,length(vViewPosition));vec2 e=vec2(x,vVidP.y)+300.;
float h=vrN(vec2(e.x*7.,e.y*.7))*.6+vrN(vec2(e.x*21.,e.y*1.6)+3.)*.4,g=vrN(e*1.3)*.6+vrN(e*5.+7.)*.4,ry=fract(y/.062),ra=.08+.42*smoothstep(.15,.7,y);
float ca=mix(ra,smoothstep(1.-ra-.05,1.-ra+.05,ry),c),fa=smoothstep(.7,.74,vrN(e*4.3+40.)*.65+vrN(e*17.)*.35);
diffuseColor.rgb*=mix(1.08,.52,smoothstep(.3,.75,h))*mix(.42,1.,smoothstep(0.,.22+.2*g,y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.13,.09),.45*smoothstep(.5,.8,g));
diffuseColor.a=(.96-.2*g)*(1.-.85*ca)*(1.-.9*fa);}`;
function viniloMaterial(){const m=new THREE.MeshStandardMaterial({forceSinglePass:true,vertexColors:true,transparent:true,depthWrite:false,roughness:0.7,metalness:0,envMapIntensity:0.3,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{s.vertexShader="varying vec3 vVidP;varying float vVinB;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvVidP=(modelMatrix*vec4(position,1.)).xyz;vVinB=uv.x;");
    s.fragmentShader="varying vec3 vVidP;varying float vVinB;\n"+VR_RUIDO+s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n"+VINILO_GL);};
  m.customProgramCacheKey=()=>"vinilo";return m;}
// polvo pegado a lo pintado: en lo oscuro es lo único que cuenta los años (la mugre que solo oscurece no se ve). Usa acG y acS de acabado.js
const LACA_POLVO="{float po=.07+.36*smoothstep(.3,.72,acG)+acS*.2;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.275,.235),po*(1.-smoothstep(.1,.4,dot(diffuseColor.rgb,vec3(.333)))));}";
