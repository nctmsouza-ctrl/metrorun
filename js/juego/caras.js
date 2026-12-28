/* Metrorunners · js/juego/caras.js — que nadie comparta la cara: facciones, piel de cerca y pelo con hebras para cada persona de CONFIG.caras.
   - caraPone corre los puntos de la cabeza según sus facciones (la máscara, los lentes y las correas se corren con ella). Guarda en cvCara dónde estaba cada punto en la
     cabeza de modelado (w: 1 si es la piel de la cabeza, 2 si es pelo): ahí se dibujan ojos (piel-ojos.js), cejas, labios, barba y arrugas, así todo sigue a la cara aunque cambie de forma.
   - CARA_F es lo que se dibuja encima de la piel, sin imágenes.
   - Al hablar (K.habla, voces.js) CARA_V2 baja la mandíbula y junta o estira los labios en la malla, y CARA_F dibuja el hueco con dientes y lengua donde la boca se abrió.
   - peloPone cambia el pelo macizo del modelo, que parecía de cera, por un casco alisado y cientos de mechones finos con hebras recortadas. De lejos no se dibujan.
   Cabeza de modelado (tools/blender/base_humana.py): x derecha, y arriba (ojos 1,4735; nariz 1,447; mentón 1,367), z adelante. Solo dibujo. Script clásico; va después de piel-ojos.js. */
"use strict";
// del cuerpo ya vestido a la cabeza de modelado: la contextura agranda la cabeza desde el cuello y el torso ensanchado la baja
const caraLugar=id=>{const F=CONFIG.ojos.forma,c=CONFIG.contextura[id]?.cab||1,s=CARA_EJE.y-F.alto[esGente(id)?"gente":esSobreviviente(id)?"sobreviviente":"pm"];
  return {c,x:F.x/CARA_EJE.x*c,y:y=>F.cuello+(y-F.cuello)/c+s,vuelve:h=>F.cuello+(h-s-F.cuello)*c};};
const CARA_EJE={x:0.034,y:1.4735};
const _camp=(v,c,s)=>Math.exp(-(v-c)*(v-c)/(2*s*s));

/* ---- facciones ---- */
// cuánto se corre un punto (x, h, d) de la cabeza de modelado, en metros. Todo va con caída suave: lo que llevan puesto se mueve junto con la piel
function caraMueve(C,x,h,d,o){
  const mm=0.001,s=x<0?-1:1,a=Math.abs(x),b=_ctxS(1.335,1.365,h),f=_ctxS(0,0.05,d),zb=C.sexo==="f"?1.412:1.418;let X=0,Y=0,Z=0;
  const lado=_ctxS(0.012,0.055,a);
  X+=s*lado*mm*(C.mand*_camp(h,1.385,0.022)*(1-0.3*f)+C.pom*_camp(h,1.448,0.016)*(0.4+0.6*_ctxS(-0.01,0.04,d)));
  Z+=mm*C.ment*_camp(h,1.372,0.014)*_camp(x,0,0.026)*f;
  // nariz: ancho de las aletas, punta y caballete
  const na=_ctxS(0.055,0.082,d);
  X+=x*(C.nA-1)*_camp(h,1.441,0.012)*(a<0.024?1:_ctxS(0.04,0.024,a))*na;
  Z+=mm*na*(C.nL*_camp(h,1.446,0.0115)*_camp(x,0,0.0105)+C.nP*_camp(h,1.468,0.009)*_camp(x,0,0.0075));
  Z+=mm*C.lab*_camp(h,zb,0.0075)*_camp(x,0,0.017)*na;Y+=mm*C.lab*0.55*(h>zb?1:-1)*_ctxS(0,0.003,Math.abs(h-zb))*_camp(h,zb,0.0085)*_camp(x,0,0.018)*na;
  Y-=mm*C.largo*_ctxS(1.452,1.385,h);
  // ojos: separación, tamaño y caída de la punta de afuera, y el arco de la ceja
  const ux=a-0.034,uy=h-1.4735,k=Math.exp(-(ux*ux/0.00072+uy*uy/0.00030))*f;
  X+=s*k*(mm*C.oS+ux*(C.oT-1)*1.5);Y+=k*(uy*(C.oT-1)*1.5-mm*C.oC*clamp(ux/0.016,-1,1));
  Z+=mm*(C.sexo==="m"?1.1:-0.4)*_camp(h,1.494,0.007)*_ctxS(0.055,0.012,a)*f;
  o[0]=X*b;o[1]=Y*b;o[2]=Z*b;return o;
}
// lo llama trajes.js con la malla ya vestida, antes de que nadie más la use
function caraPone(g,id){
  const C=CONFIG.caras.de[id],P=g.attributes.position,n=P.count,N=g.attributes.normal,o=[0,0,0],L=caraLugar(id),q=new Float32Array(n*4),piel=CARAS_TABLA[id]?.[0],H=g.userData.huesos,si=g.attributes.skinIndex.array,A=P.array;if(!C)return;
  const cab=H.map(h=>/^(head|hair|neck|chest)$/.test(h));
  const nue=g.userData.cabeza?.desde??n;if(nue<n)q.set(g.attributes.cvCara.array); // la cabeza nueva ya trae su lugar
  for(let i=0;i<n;i++){const x=A[i*3]/L.x,h=L.y(A[i*3+1]),d=-A[i*3+2]/L.x;if(i<nue){q[i*4]=x;q[i*4+1]=h;q[i*4+2]=d;q[i*4+3]=i<piel?1:0;}
    if(h<1.335||Math.abs(x)>0.16||!cab[si[i*4]])continue;caraMueve(C,x,h,d,o);const e=L.x,X=o[0],Y=o[1],Z=o[2];A[i*3]+=X*e;A[i*3+1]+=Y*L.c;A[i*3+2]-=Z*e;
    const a=N.getX(i),b=N.getY(i),c=-N.getZ(i),t=0.0005,gira=(q,w,r)=>((q-X)*a+(w-Y)*b+(r-Z)*c)/t; // la luz también cambia: la normal gira con la pendiente del corrimiento
    const gx=gira(...caraMueve(C,x+t,h,d,o)),gy=gira(...caraMueve(C,x,h+t,d,o)),gz=gira(...caraMueve(C,x,h,d+t,o)),u=a-gx,v=b-gy,w=c-gz,l=Math.hypot(u,v,w)||1;N.setXYZ(i,u/l,v/l,-w/l);}
  g.setAttribute("cvCara",new THREE.BufferAttribute(q,4));P.needsUpdate=N.needsUpdate=true;
}

/* ---- piel de cerca ---- */
// cuánto está abierta la boca viaja en bindMatrixInverse[3].w (ojosMalla, piel-ojos.js): 1 cerrada; si no, 1 + abertura de 0 a 63 + redondez en la parte decimal
const CARA_V="attribute vec4 cvCara;varying vec4 caP,caH;uniform vec4 caB;\n",CARA_V2=`#include <begin_vertex>
 caH=vec4(cvCara.xy,0.,1.); // punto ya movido de la cabeza de modelado · m que baja la mandíbula · veces el ancho de la boca
 #ifdef USE_SKINNING
 {float v=bindMatrixInverse[3].w-1.;
 if(v>0.&&cvCara.w>.9&&cvCara.w<2.5){float J=floor(v+.001)/63.*${"_ABRE_"},R=fract(v+.001)*2.-1.,s=1.-.27*max(R,0.)+.09*max(-R,0.);vec3 p=cvCara.xyz;float a=abs(p.x),u=p.x/(.0245*s),l=caB.y+.0011*(p.x*p.x/.00036),
  le=sqrt(max(0.,1.-u*u)),ba=smoothstep(l+.001,l-.004,p.y),fr=smoothstep(.0,.05,p.z)*smoothstep(1.343,1.370,p.y),me=1.-smoothstep(.018,.066,a),
  y=-J*ba*fr*mix(le,me,smoothstep(l-.004,l-.022,p.y))+.14*J*le*exp(-pow((p.y-l-.005)/.005,2.))*(1.-ba),q=exp(-pow((p.y-l)/.012,2.))*fr,x=p.x*(s-1.)*q*smoothstep(.055,.026,a),
  z=-.32*J*ba*fr*me+.0045*max(R,0.)*q*exp(-pow(a/.017,2.))-.0012*max(-R,0.)*q;
  transformed+=vec3(x,y,-z);caH=vec4(p.x+x,p.y+y,J,s);}}
 #endif`.replace("_ABRE_",CONFIG.habla.abre.toFixed(4)),CARA_F=`varying vec4 caP,caH;uniform vec4 caA,caB,caD;uniform vec3 caC; // A: grosor y arco de cejas, años (0 a 1), barba · B: pecas, altura de la boca, labios, semilla · D: tinte de los labios · C: color del pelo de la cara
float caPx=0.;
float caR(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float caN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(caR(i),caR(i+vec2(1.,0.)),f.x),mix(caR(i+vec2(0.,1.)),caR(i+1.),f.x),f.y);}
float caG(float v,float s){return exp(-v*v/(2.*s*s));}
float caLinea(vec2 p){return caB.y+.0011*(p.x*p.x/.00036)-.0007*caG(p.x,.0035);} // por dónde se juntan los labios
// relieve de la cara (m): lo que una cabeza lisa no trae
float caAlto(vec2 p){float a=abs(p.x),e=caA.z,h=0.,t=caB.w*7.;
 float fr=smoothstep(.052,.03,a)*smoothstep(1.505,1.512,p.y),on=p.y+.0018*sin(a*85.+t)+.0012*(caN(vec2(p.x*60.,t))-.5);
 h-=(.00005+.0006*e)*fr*(caG(on-1.514,.0011)+.9*caG(on-1.5235,.0012)+.7*caG(on-1.533,.0012));                        // frente
 h-=(.0002+.0006*e)*(caG(a-.0055-.0012*sin(p.y*300.),.0010))*smoothstep(1.484,1.49,p.y)*smoothstep(1.505,1.498,p.y);   // entrecejo
 float s=.0165+(1.449-p.y)*.5;h-=(.00035+.0010*e)*caG(a-s,.0021)*smoothstep(1.452,1.443,p.y)*smoothstep(1.402,1.415,p.y);  // junto a la boca
 vec2 q=vec2(a-.034,p.y-1.4735);float r=length(q*vec2(1.,1.45));h-=(.0002+.0007*e)*caG(r-.0185,.0016)*smoothstep(.002,-.006,q.y);h+=.0008*e*caG(r-.0145,.0028)*smoothstep(0.,-.005,q.y); // ojeras y bolsas
 h-=.00045*caG(r-.0135,.0011)*smoothstep(.002,.006,q.y);                                                                 // pliegue del párpado
 float w=atan(q.y,q.x);h-=.0006*e*smoothstep(.017,.021,q.x)*smoothstep(.034,.026,q.x)*pow(.5+.5*cos(w*13.+.6),6.)*smoothstep(1.,.7,abs(w)); // patas de gallo
 float l=caLinea(p),b=smoothstep(.026,.021,a);h-=.0011*b*caG(p.y-l,.0016);h-=.00013*b*caB.z*smoothstep(.0085,.005,abs(p.y-l))*pow(.5+.5*sin(p.x*2600.+2.*sin(p.y*700.)),3.); // boca
 h-=.0004*caG(a,.0022)*smoothstep(l+.007,l+.009,p.y)*smoothstep(l+.019,l+.016,p.y);h-=.0006*caG(p.y-l+.0125,.0024)*smoothstep(.02,.008,a); // surco bajo la nariz y sobre el mentón
 return h*${"_REL_"}+.00010*(caN(p*650.)-.5)+.00007*(caN(p*1500.)-.5);}
// pelos cortos en la dirección g: cuántos se ven aquí (0 a 1)
float caPelos(vec2 p,vec2 g,float fino){vec2 u=vec2(dot(p,vec2(-g.y,g.x)),dot(p,g))*fino;u.x+=.35*sin(u.y*.6+caN(u*.13)*6.);return caN(vec2(u.x,u.y*.11));}
// un pelo por casilla a lo largo de u: x, distancia a su centro (en casillas); y, su número al azar. La dirección va en u, nunca girando el punto: así salían remolinos de huella digital
vec2 caHebra(float u,float f,float n){float k=u*f+n*7.31,i=floor(k),r=caR(vec2(i,n));return vec2(abs(k-i-.5+.5*(caR(vec2(i,n+4.))-.5)),r);}
// raíces de barba: un pelo corto por casilla, corrido al azar
float caRaiz(vec2 p,vec2 g,float f){vec2 u=vec2(dot(p,vec2(-g.y,g.x)),dot(p,g)*.42)*f,i=floor(u);float s=0.;for(int k=0;k<2;k++){vec2 j=i+vec2(float(k),0.);vec2 q=u-j-vec2(caR(j),.25+.5*caR(j+5.));q.x+=q.y*(caR(j+9.)-.5)*.6;s=max(s,smoothstep(.20,.08,abs(q.x))*smoothstep(.45,.25,abs(q.y))*step(.25,caR(j+3.)));}return s;}
void caPiel(inout vec3 c,inout float ru,inout vec3 n,inout float gr,vec3 b,mat3 M){
#ifdef CABEZA
 const bool nu=true;if(caP.w>3.5)return;
#else
 const bool nu=false;
#endif
 if((caP.w<.9||caP.w>1.5)&&!nu||caP.z<.0||caP.y<1.345||caP.y>1.6)return;vec2 p=caP.xy;float a=abs(p.x),fr=smoothstep(.0,.05,caP.z),px=caPx,de=1.-smoothstep(.0012,.004,px),lj=1.-smoothstep(.004,.010,px);
 if(lj<=0.)return;
 // las rayas pintadas en el modelo (cejas, arrugas de lápiz) se borran: aquí van dibujadas de verdad
 float cl=dot(c,vec3(.3,.59,.11)),bl=dot(b,vec3(.3,.59,.11)),za=smoothstep(.045,.06,caP.z)*(1.-smoothstep(1.545,1.555,p.y));if(!nu)c=mix(c,b*1.12,za*smoothstep(.93,.72,cl/max(bl,.001))*step(1.38,p.y));
 // sangre y grasa por zonas
 float man=caN(p*55.+caB.w*40.)*.6+caN(p*140.)*.4;c*=mix(vec3(1.),mix(vec3(.90,.84,.82),vec3(1.07,1.05,1.02),man),(nu?.35:.8)*fr);
 c*=mix(vec3(1.),vec3(.80,.70,.72),fr*(nu?.12:.30+.35*caA.z)*exp(-pow(length((vec2(a,p.y)-vec2(.031,1.4615))/vec2(.017,.0075)),2.)));
 vec2 pq=vec2(atan(p.x,caP.z+.02)*.095,p.y)*300.,pi=floor(pq);float pa=caR(pi+caB.w),pr=length(fract(pq)-.3-.4*vec2(caR(pi+7.),caR(pi+13.))),pe=smoothstep(.10+.24*pa,.04,pr)*step(1.-.75*caB.x*smoothstep(.25,.75,caN(p*70.+3.)),caR(pi+21.))*smoothstep(1.53,1.48,p.y)*smoothstep(1.405,1.43,p.y);c*=mix(vec3(1.),vec3(.82,.70,.63),pe*de*(.4+.6*pa));
 float T=max(caG(a,.013)*smoothstep(1.425,1.45,p.y),caG(p.y-1.52,.012)*smoothstep(.04,.01,a));ru=mix(ru,${"_BRI_"}-.12*T+.10*(man-.5),fr*.9);if(nu)ru+=.13;gr*=mix(1.,.30+.45*T,fr)*(nu?.6:1.);
 // boca. pb: el punto como estaría con la boca cerrada; hu: cuánto de este punto es el hueco
 vec2 pb=p;float hu=0.,ym=0.,O=0.,U=0.;if(caH.z>.0002&&a<.05&&!nu){float X=caH.x/caH.w,e=sqrt(max(0.,1.-X*X/.00060025)),L=caLinea(vec2(X,0.));O=caH.z*e;U=.13*O;ym=caH.y-L;float yq=ym>U?ym-U:ym<-O?ym+O:0.;
  hu=smoothstep(-px*.5,px*.5,U-ym)*smoothstep(-px*.5,px*.5,ym+O)*smoothstep(.0006,.0016,O)*smoothstep(.05,.06,caP.z);pb=mix(p,vec2(X,L+yq),smoothstep(.022,.013,abs(yq))*smoothstep(.04,.03,a));}
 float l=caLinea(pb),u=pb.x/.0245,ar=max(0.,1.-u*u),up=(.0052+.0022*caB.z)*pow(ar,.62)*(1.-.22*caG(pb.x,.0028))*(nu?1.4:1.),lo=(.0068+.0026*caB.z)*pow(ar,.55),y=pb.y-l,la=step(.0,ar)*smoothstep(up+.0009,up-.0009,y)*smoothstep(-lo-.0012,-lo+.0012,y)*smoothstep(.055,.066,caP.z);
 c=nu?mix(c,c*(y>0.?vec3(.95,.76,.74):vec3(1.05,.88,.86)),la*caD.a*caD.a):mix(c,b*caD.rgb*(y>0.?.86:1.04),la*caD.a);if(nu&&caD.a<.5)c=mix(c,b*vec3(.80,.60,.58)*clamp(dot(c,vec3(.3,.6,.1))/max(dot(b,vec3(.3,.6,.1)),.01)+.12,.5,1.25),la*.62);ru=mix(ru,.50,la*.7);if(!nu)ru=mix(ru,1.,caG(y,.0014)*la);else trE*=1.-.4*la;if(!nu)c*=1.-.58*caG(y,.0009+px*.3)*smoothstep(1.05,.92,abs(u))*fr;
 if(nu){float co=smoothstep(1.,.0,length(vec2((abs(pb.x)-.0238)/.0050,(y+.0006+.10*max(0.,abs(pb.x)-.0238))/.0019)))*smoothstep(.035,.050,caP.z);c*=mix(vec3(1.),vec3(.62,.47,.45),co);ru=mix(ru,1.,co);trE*=1.-co;} // la comisura es un pliegue: abierta miraba hacia arriba y quedaba como un triángulo claro
 // barba: raíces cortas; tupida en el bigote y el mentón, rala en la mejilla
 if(caA.w>.01){vec2 pe=vec2(atan(p.x,max(caP.z+.02,.001))*.075,p.y);float ml=1.4-.30*(a-.03),su=.034*smoothstep(.055,.012,caP.z)+.0035*sin(pe.x*310.+sin(p.y*420.)),zo=smoothstep(1.453,1.417,p.y-.12*max(0.,a-.045)-su)*smoothstep(1.352,1.368,p.y)*smoothstep(.003,.034,caP.z);zo*=1.-la;zo*=mix(.55,1.,max(smoothstep(.034,.018,a),smoothstep(1.405,1.385,p.y)));zo*=1.-.85*caG(a-.0,.006)*caG(y+.0125,.004);
  zo*=1.-smoothstep(1.428,1.448,p.y-su*smoothstep(.045,.06,a));float k=caA.w*zo;vec2 g=normalize(vec2(-sign(p.x)*.3,-1.)); // pe: la piel desenrollada alrededor de la cabeza; de frente, en la mejilla los pelos salían estirados
  if(nu){float so=max(caRaiz(pe,g,1500.),caRaiz(pe+.0071,normalize(g+vec2(.3,0.)),1900.))*(1.-smoothstep(.0002,.0007,px));c=mix(c,caC*.5+c*.35,k*.55);c=mix(c,caC*.55,so*min(1.,k*1.25));} // sombra de la barba afeitada y cada raíz
  else{float so=caPelos(p,g,2300.);c=mix(c,mix(c,caC,.42),k*.75);c=mix(c,caC*(.7+.6*so),de*k*smoothstep(1.-.62*k,1.12-.62*k,so+.12));}ru=mix(ru,.85,k*.7);gr*=1.-.7*k;}
 // cejas: pelos que nacen parados junto a la nariz y se acuestan hacia la sien
 float v=(a-.0105)/.0455,ce=1.4985+.0115*v-(.0085+.0016*caA.y)*v*v+.0022*caA.y*v,th=.0040*(nu?pow(caA.x,.6):caA.x)*(1.-.60*v)*smoothstep(-.12,.02,v)*(nu?1.28*(.45+.55*smoothstep(1.1,.7,v)):smoothstep(1.04,.8,v));
 if(v>-.06&&v<1.04&&caP.z>.03){float di=(p.y-ce)/max(th,1e-5);vec2 g=normalize(vec2(sign(p.x)*mix(.35,1.,smoothstep(0.,.35,v)),mix(1.,-.12,smoothstep(0.,.55,v))-.35*di));
  float bo=0.;
  if(nu){float dy=p.y-ce,sh=mix(.30,2.1,smoothstep(.02,.75,v)),co=0.,e=px*2300.; // cada pelo sale de abajo y se acuesta hacia la sien; en el borde de arriba bajan un poco
   for(int k=0;k<3;k++){float n=float(k);vec2 h=caHebra(a-dy*sh*(1.+.25*(n-1.)),2300.,n+caB.w*9.);float hi=mix(.35,1.35,h.y),lo=-mix(.45,1.45,fract(h.y*7.7)),t=clamp((di-lo)/(hi-lo),0.,1.),w=.36*(1.-.75*t)*step(lo,di)*step(di,hi);co=max(co,smoothstep(w+e*.5+.02,w-e*.5-.02,h.x)*step(.01,w));}
   float en=smoothstep(-.07,.26,v+.10*(caN(p*1400.)-.5)+.03*di)*(1.-.7*smoothstep(.70,1.04,v)),bl=(1.-smoothstep(.2,1.25,abs(di)))*en;bo=mix(co*en,bl*.58,smoothstep(.75,1.7,e));c=mix(c,mix(c,caC,.45),bl*.55);c=mix(c,caC*(.55+.35*caN(p*2500.)),bo*.84);bo=max(bo,bl*.5);}
  else{  float pl=caPelos(p,g,1250.);bo=(1.-smoothstep(.25,1.4,abs(di)+.35*(caN(p*900.)-.5)))*smoothstep(-.06,.14,v+.10*(caN(p*1100.)-.5));c=mix(c,mix(c,caC,.5),bo*.65);c=mix(c,caC*(.6+.8*pl),bo*.94*mix(.62,smoothstep(.26,.50,pl),de));}
  ru=mix(ru,.85,bo);gr*=1.-bo;
#ifdef CABEZA
 trE*=1.-.93*bo;cabPe*=1.-bo;
#endif
 }
 // relieve y boca pintada: solo en la cabeza vieja. La nueva los trae en la malla y en la foto, y de lejos la vieja no los muestra
#ifndef CABEZA
 if(de>.0){float e=.0003,h=caAlto(pb);vec2 gd=vec2(caAlto(pb+vec2(e,0.))-h,caAlto(pb+vec2(0.,e))-h)/e;float k=fr*de*smoothstep(.028,.05,caP.z)*(nu?.25:1.);n=normalize(n-M*vec3(gd*k,0.));c*=1.-clamp(-h*180.,0.,.30)*k*(nu?.4:1.);}
 // adentro: oscuro al fondo, los dientes de arriba, apenas los de abajo, y la lengua
 if(hu>0.){float x=caH.x,ho=O+U,al=smoothstep(.0,.0016,ym+O)*smoothstep(.0,.0009,U-ym);vec3 d=vec3(.045,.013,.011);
  d=mix(d,vec3(.30,.095,.085)*(.55+.45*caG(x,.007)),smoothstep(.45,.15,(ym+O)/max(ho,1e-4)+.35*u*u)*smoothstep(.004,.009,ho));
  float di=abs(fract(x/.0078+.5)-.5)*2.,co=mix(1.,smoothstep(1.,.86,di),de),ta=.0068-.0012*smoothstep(.004,.02,abs(x))-.0008*caG(di-1.,.25);vec3 ma=vec3(.60,.53,.43)*(1.-.75*u*u)*mix(.55,1.,co);
  d=mix(d,ma*(.45+.55*smoothstep(0.,.0022,U-ym)),smoothstep(ta,ta-.0007-px*.5,U-ym+.0008)*smoothstep(1.02,.8,abs(u)));d=mix(d,ma*.62,smoothstep(.0021,.0014,ym+O)*smoothstep(.005,.008,ho)*smoothstep(.8,.6,abs(u)));
  c=mix(c,d*(.5+.5*al),hu);ru=mix(ru,.42,hu);gr*=1.-hu;}
#endif
}
`.replace("_REL_",CONFIG.caras.piel.relieve.toFixed(2)).replace("_BRI_",CONFIG.caras.piel.brillo.toFixed(2));
// lo que cambia de una cara a otra
function caraDe(id){
  const C=CONFIG.caras.de[id];if(!C)return null;const p=ojosRgb(OJOS_TABLA.piel[id]),l=0.3*p.x+0.59*p.y+0.11*p.z,V=(...a)=>({value:new THREE.Vector4(...a)}),e=clamp((C.edad-26)/40,0,1),pelo=ojosRgb(C.vello);
  const f=C.sexo==="f",t=l<0.35?[1.02,0.62,0.66]:[1.0,0.66,0.63];
  return {caA:V(C.cG,C.cA,e,C.barba),caB:V(C.pecas,f?1.412:1.418,clamp(0.5+C.lab*0.3,0,1.3),(C.edad*0.37+C.nA*3.1)%1),caD:V(...t,f?0.8:0.34),caC:{value:pelo}};
}

/* ---- pelo ---- */
// partes de la cabeza de g con pelo: por cada una, sus puntos, y además los de lo que va encima (gorros, capuchas, correas)
function peloPartes(g,id,todo){
  const T=CARAS_TABLA[id]?.[1];if(!T||!T.length&&!todo)return null;
  const P=g.attributes.position.array,n=P.length/3,H=g.userData.huesos,si=g.attributes.skinIndex.array,cab=H.map(h=>h==="head"||h==="hair"),I=g.index.array,r=new Int32Array(n).fill(-1),R=i=>{while(r[i]!==i)i=r[i]=r[r[i]];return i;},ig=new Map();
  for(let i=0;i<n;i++)if(cab[si[i*4]]){const k=Math.round(P[i*3]*1e5)+","+Math.round(P[i*3+1]*1e5)+","+Math.round(P[i*3+2]*1e5),q=ig.get(k);if(q===undefined){ig.set(k,i);r[i]=i;}else r[i]=q;}
  for(let i=0;i<I.length;i+=3){if(r[I[i]]<0)continue;const a=R(I[i]);for(let k=1;k<3;k++)if(r[I[i+k]]>=0)r[R(I[i+k])]=a;}
  const es=new Map(T.map(i=>[R(i),[]])),encima=[];
  for(let i=0;i<n;i++){if(r[i]<0)continue;const L=es.get(R(i));if(L)L.push(i);else encima.push(i);}
  return {partes:[...es.values()],encima,ig};
}
// alisa el casco de pelo del modelo (sus mechones gruesos parecían de cera) y lo hunde un poco: las hebras van encima
function peloAlisa(g,V,ig,veces,hunde,centro){
  const P=g.attributes.position,N=g.attributes.normal,A=P.array,I=g.index.array,k=i=>ig.get(Math.round(A[i*3]*1e5)+","+Math.round(A[i*3+1]*1e5)+","+Math.round(A[i*3+2]*1e5)),es=new Map();
  for(const i of V){const q=k(i);if(!es.has(q))es.set(q,{v:[],ve:new Set(),p:new THREE.Vector3().fromBufferAttribute(P,i),n:new THREE.Vector3(),q:new THREE.Vector3()});es.get(q).v.push(i);}
  const de=new Map();for(const [q,o] of es)for(const i of o.v)de.set(i,o);
  const T=[];for(let i=0;i<I.length;i+=3){const a=de.get(I[i]),b=de.get(I[i+1]),c=de.get(I[i+2]);if(!a||!b||!c)continue;T.push([a,b,c]);a.ve.add(b).add(c);b.ve.add(a).add(c);c.ve.add(a).add(b);}
  const O=[...es.values()];
  for(let t=0;t<veces;t++){for(const o of O){o.q.set(0,0,0);for(const e of o.ve)o.q.add(e.p);o.q.divideScalar(o.ve.size||1);}for(const o of O)if(o.ve.size)o.p.lerp(o.q,0.55);}
  const u=new THREE.Vector3(),w=new THREE.Vector3();for(const [a,b,c] of T){u.subVectors(b.p,a.p);w.subVectors(c.p,a.p);u.cross(w);a.n.add(u);b.n.add(u);c.n.add(u);}
  for(const o of O){if(o.n.lengthSq()<1e-20)o.n.set(0,1,0);o.n.normalize();o.fuera=!centro||o.q.subVectors(o.p,centro).normalize().dot(o.n)>0.15;o.p.addScaledVector(o.n,-hunde);for(const i of o.v){P.setXYZ(i,o.p.x,o.p.y,o.p.z);N.setXYZ(i,o.n.x,o.n.y,o.n.z);}}
  P.needsUpdate=N.needsUpdate=true;return {O:O.filter(o=>o.fuera),T:T.filter(t=>t[0].fuera&&t[1].fuera&&t[2].fuera)};
}
// cuatro recortes de hebras, uno al lado del otro: blanco con transparencia. Raíz arriba, puntas abiertas abajo. Siempre salen iguales
function peloHebras(){
  if(peloHebras.t)return peloHebras.t;const W=512,H=256,c=document.createElement("canvas"),x=c.getContext("2d");c.width=W;c.height=H;let s=11;const az=()=>(s=s*16807%2147483647)/2147483647;x.lineCap="round";
  for(let m=0;m<4;m++)for(let i=0;i<58;i++){const r0=Math.pow(az(),1.6)*0.3,u=(i+az())/58,x0=m*128+10+u*108,l=H*(0.62+0.38*az())*(1-0.35*Math.pow(Math.abs(u*2-1),2)),dx=(az()-0.5)*16+(u-0.5)*10,g=130+az()*125|0;
    for(let k=0;k<12;k++){const a=r0+(1-r0)*k/12,b=r0+(1-r0)*(k+1)/12;x.strokeStyle=`rgba(${g},${g},${g},${Math.min(1,(a-r0)*7+0.2)})`;x.lineWidth=2.3*(1-0.7*b);x.beginPath();x.moveTo(x0+dx*a*a,a*l);x.lineTo(x0+dx*b*b,b*l+1);x.stroke();}}
  const D=x.getImageData(0,0,W,H).data,o=new Uint8Array(W*H*4);for(let i=0;i<W*H;i++){const a=D[i*4+3];o[i*4]=o[i*4+1]=o[i*4+2]=a?D[i*4]:180;o[i*4+3]=a;}
  const t=peloHebras.t=new THREE.DataTexture(o,W,H);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;t.needsUpdate=true;return t;
}
function peloMat(){
  if(peloMat.m)return peloMat.m;const m=peloMat.m=new THREE.MeshStandardMaterial({map:peloHebras(),vertexColors:true,alphaTest:0.36,side:THREE.DoubleSide,roughness:0.7,metalness:0,envMapIntensity:0.25});
  // las dos caras se iluminan igual, cada hebra se ladea un poco y de lejos no se adelgazan hasta desaparecer
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_begin>",THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : ?- ?1\.0/,"1.0")+"\nnormal=normalize(normal+vec3(diffuseColor.r/max(vColor.r,.004)-.75,0.,0.)*.55);")
    .replace("vec3 totalDiffuse =","reflectedLight.directSpecular*=.12+1.1*diffuseColor.rgb;reflectedLight.indirectSpecular*=.3;\nvec3 totalDiffuse =")
    .replace("#include <alphatest_fragment>","{vec2 d=fwidth(vMapUv*vec2(512.,256.));diffuseColor.a*=1.+.28*max(0.,log2(max(d.x,d.y)));}\n#include <alphatest_fragment>");};
  m.customProgramCacheKey=()=>"pelo";return m;
}
// bigote con la cabeza nueva: cada hebra nace en la piel, entre la nariz y el labio, baja abriéndose hacia la comisura y no atraviesa la boca. Reemplaza al bulto del modelo
function bigoteNace(g,id,color){
  const u=g.userData.cabeza,D=CABEZA.d,B=CONFIG.caras.bigote,P=g.attributes.position.array,C=g.attributes.cvCara.array,I=g.index.array,v=(x,y,z)=>new THREE.Vector3(x,y,z),lin=x=>1.4207+3.06*x*x;
  let s=71;const az=()=>(s=s*16807%2147483647)/2147483647,W=0.0015,cara=new Map(),k=(x,y)=>Math.round(x/W)*1000+Math.round(y/W);
  // lo más salido de la cara en cada casilla: por encima de eso va el pelo
  const T=[],a=v(),b=v(),c=v();let S=0;const ar=[];
  for(let t=0;t<I.length;t+=3){const L=[I[t],I[t+1],I[t+2]];if(L.some(i=>i<u.desde||i>=u.desde+D.nv||D.tipo[i-u.desde]))continue;const q=L.map(i=>C[i*4]),h=L.map(i=>C[i*4+1]);if(L.some(i=>C[i*4+2]<0.05)||Math.min(...h)>1.455||Math.max(...h)<1.39||Math.abs(q[0])>0.055)continue;
    a.fromArray(P,L[0]*3);b.fromArray(P,L[1]*3);c.fromArray(P,L[2]*3);const n=Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/W*1.5);
    for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const e=i/n,f=j/n,o=1-e-f,z=a.z*o+b.z*e+c.z*f,y=(h[0]*o+h[1]*e+h[2]*f);if(y>1.442)continue;const m=k(a.x*o+b.x*e+c.x*f,a.y*o+b.y*e+c.y*f);if(!(cara.get(m)<z))cara.set(m,z);}
    T.push({p:[a.clone(),b.clone(),c.clone()],q,h});S+=b.clone().sub(a).cross(c.clone().sub(a)).length()/2;ar.push(S);}
  const alto=(x,y)=>{let z=0,n=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const h=cara.get(k(x+i*W,y+j*W));if(h!==undefined){z+=h;n++;}}return n?z/n:null;};
  const pos=[],nor=[],uv=[],col=[],ski=[],ix=[],hu=g.userData.huesos.indexOf("head"),{x:cR,y:cG,z:cB}=ojosRgb(color),PA=4,lleno=peloLleno();let hechas=0;
  for(let m=0;m<B.hebras*60&&hechas<B.hebras;m++){
    const q=az()*S;let i=0,hi=ar.length-1;while(i<hi){const e=i+hi>>1;ar[e]<q?i=e+1:hi=e;}const t=T[i];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const o=1-e-f,x=t.q[0]*o+t.q[1]*e+t.q[2]*f,y=t.h[0]*o+t.h[1]*e+t.h[2]*f,A=Math.abs(x),li=lin(x),up=0.0066*Math.pow(Math.max(0,1-(x/0.0245)**2),0.6);
    if(A>B.medio||y<li+up-(A>0.0245?(A-0.0245)*0.9:0)||y>1.4405-Math.max(0,A-0.013)*0.42||A<0.0004)continue;
    const p=t.p[0].clone().multiplyScalar(o).addScaledVector(t.p[1],e).addScaledVector(t.p[2],f),sx=x<0===p.x<0?Math.sign(p.x):-Math.sign(p.x),lar=B.largo[0]+az()*(B.largo[1]-B.largo[0]),an=B.ancho*(0.7+0.6*az()),ab=0.22*Math.min(1,A/0.010)+A*32+(az()-0.5)*B.suelta+Math.sin(x*B.mechon)*0.13,capa=az(),dir=v(sx*ab,-1,0).normalize(),fila=[];
    for(let j=0;j<=PA;j++){const w=j/PA,z=alto(p.x,p.y),lev=B.alza*(0.25+capa)*Math.sin(Math.min(1,w*1.6)*1.571);const r=p.clone();if(z!==null)r.z=z-lev-(j?0.0003:-0.0004);else if(fila.length)r.z=fila[fila.length-1].z+0.0008;fila.push(r);p.x+=dir.x*lar/PA;p.y+=dir.y*lar/PA;dir.x+=sx*Math.min(0.05,A*6);dir.normalize();}
    const i0=pos.length/3,va=0.7+az()*0.42,l=v(-dir.y,dir.x,0).normalize();
    fila.forEach((r,j)=>{const w=j/PA,a2=an*(1-0.7*w*w);for(const z of [-1,1]){pos.push(r.x+l.x*a2/2*z,r.y+l.y*a2/2*z,r.z+Math.abs(l.x)*0);const N=v(r.x*14+l.x*z*0.25,0.32-w*0.35,-1).normalize();nor.push(N.x,N.y,N.z);uv.push(lleno[0],lleno[1]);const so=va*(0.78+0.22*w)*(0.5+0.5*capa),so2=so*(1+B.sombra*_ctxS(1.424,1.437,y-w*lar)*Math.max(0,1-A/0.02));col.push(cR*so2,cG*so2,cB*so2*0.96);ski.push(hu,0,0,0);}if(j){const q=i0+j*2;ix.push(q-2,q-1,q,q-1,q+1,q);}});hechas++;
  }
  return {pos,nor,uv,col,ski,ix};
}
// el bigote del modelo era un bulto pegado a la cara: se aplana contra el labio nuevo, para que nazca de la piel
function bigotePega(g,O){
  const u=g.userData.cabeza;if(!u)return;const P=g.attributes.position.array,S=[];for(let i=0;i<CABEZA.d.nv;i++){const j=(u.desde+i)*3;if(!CABEZA.d.tipo[i]&&P[j+2]<-0.05)S.push(j);}
  for(const o of O){const p=o.p,C=[];let fr=0,z=0,t=0;for(const j of S){const q=(P[j]-p.x)**2+(P[j+1]-p.y)**2;if(q<1.6e-4){C.push([q,P[j+2]]);fr=Math.min(fr,P[j+2]);}}if(!C.length)continue;for(const [q,h] of C)if(h<fr+0.012){const w=1/(q+1e-6)**2;z+=h*w;t+=w;}
    t=(z/=t)-p.z;if(t>0){p.z=z-0.002*Math.min(1,t/0.002)-0.45*t;for(const i of o.v)P[i*3+2]=p.z;}} // lo de atrás queda bajo la piel
}
function peloArma(g,{pos,nor,uv,col,ski,ix}){
  if(!ix.length)return;const G=new THREE.BufferGeometry(),n=pos.length/3,sw=new Float32Array(n*4);for(let i=0;i<n;i++)sw[i*4]=1;
  G.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));G.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));G.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));G.setAttribute("color",new THREE.Float32BufferAttribute(col,3));
  G.setAttribute("skinIndex",new THREE.Float32BufferAttribute(ski,4));G.setAttribute("skinWeight",new THREE.BufferAttribute(sw,4));G.setIndex(ix);G.computeBoundingSphere();g.userData.pelo=G;
}
/* la trenza del modelo viejo caía por un hombro hasta el pecho, en nudos sueltos. Con el corte nuevo quedaban ahí sin salir de ninguna parte (Camila, Ivonne y Yasna).
   El primer nudo cuelga a la vez de cabeza y cuello, al lado de la nuca; los demás vienen seguidos en la lista de puntos y por el mismo hombro. Suma sus puntos a fuera */
function trenzaVieja(g,fuera){
  const u=g.userData.cabeza;if(!u)return;const P=g.attributes.position.array,H=g.userData.huesos,si=g.attributes.skinIndex.array,R=_trajePartes(g),M=new Map();
  const I=g.index.array,n0=fuera.size;for(let v=0;v<3;v++)for(let t=0;t<I.length;t+=3){const T=[I[t],I[t+1],I[t+2]];if(T[0]<u.desde&&T.some(i=>fuera.has(i))&&T.every(i=>Math.abs(P[i*3])>0.05&&P[i*3+1]<1.36))T.forEach(i=>fuera.add(i));} // lo que colgaba del pelo ya quitado
  for(const i of new Set(g.index.array)){
    if(i>=u.desde||fuera.has(i))continue;const k=R(i),h=H[si[i*4]];let o=M.get(k);if(!o)M.set(k,o={v:[],a:i,b:i,x0:9,x1:-9,y0:9,y1:-9,z1:-9,h:new Set()});
    o.v.push(i);o.a=Math.min(o.a,i);o.b=Math.max(o.b,i);o.x0=Math.min(o.x0,P[i*3]);o.x1=Math.max(o.x1,P[i*3]);o.y0=Math.min(o.y0,P[i*3+1]);o.y1=Math.max(o.y1,P[i*3+1]);o.z1=Math.max(o.z1,P[i*3+2]);o.h.add(h);
  }
  const L=[...M.values()].filter(o=>o.v.length<600&&(o.x0>0.05||o.x1<-0.05)&&Math.abs(o.x0+o.x1)<0.3&&o.y1<1.36&&o.y0>1.02&&o.z1<0.06&&[...o.h].every(h=>h==="head"||h==="neck"||h==="chest")).sort((a,b)=>a.a-b.a);
  const colgaba=fuera.size>n0,s=L.findIndex(o=>(colgaba||o.h.has("head"))&&o.h.has("neck")&&(o.y0>1.3||colgaba&&o.v.length<350));if(s<0)return;
  let fin=L[s].b;const lado=Math.sign(L[s].x0),va=[L[s]];
  for(const o of L.slice(s+1)){if(o.a>fin+60||Math.sign(o.x0)!==lado)break;va.push(o);fin=Math.max(fin,o.b);}
  if(va.length>2)for(const o of va)for(const i of o.v)fuera.add(i);
}
// arma los mechones de la persona id sobre su malla g. Deja la malla nueva en g.userData.pelo
function* peloPone(g,id){ // por tramos, como gorroFino
  const Q=peloPartes(g,id),bi=V=>{let y=0,z=0;for(const i of V){y+=g.attributes.position.array[i*3+1];z+=g.attributes.position.array[i*3+2];}return z/V.length<-0.06&&V.length<400&&caraLugar(id).y(y/V.length)<1.45;};
  if(corteDe(id)){const c=new Set();const nb=Q&&g.userData.cabeza?Q.partes.findIndex(bi):-1;for(const V of Q?Q.partes:[])if(nb>=0||!bi(V))for(const i of V){c.add(i);g.attributes.cvCara.setW(i,2);}yield;trenzaVieja(g,c);yield;if((yield* cortePone(g,id,Q||peloPartes(g,id,true),c))&&Q){if(nb>=0){peloArma(g,bigoteNace(g,id,CARAS_TABLA[id][2][nb]));return;}Q.partes=Q.partes.filter(bi);}}
  else if(g.userData.cabeza){const q=Q||peloPartes(g,id,true);if(q)corteGorro(g,q.encima,corteCentro(id),g.userData.cabeza);} // sin corte (pelados): igual hay que calzar el gorro
  if(!Q||!Q.partes.length)return;const F=CONFIG.caras.pelo,L=caraLugar(id),A=g.attributes.position.array,si=g.attributes.skinIndex.array;
  let s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&0x7fffffff||1;const az=()=>(s=s*16807%2147483647)/2147483647;
  const centro=new THREE.Vector3(0,L.vuelve(1.485),0.012),cor=new THREE.Vector3(0.006,L.vuelve(1.6),0.04),v=(x,y,z)=>new THREE.Vector3(x,y,z);
  // lo que tapa: distancia al centro de la cabeza de lo que va encima, por casillas de dirección
  const NA=48,NB=24,tapa=new Float32Array(NA*NB),cas=p=>{const x=p.x-centro.x,y=p.y-centro.y,z=p.z-centro.z,r=Math.hypot(x,y,z)||1e-6;return [clamp((Math.atan2(x,z)/6.2832+0.5)*NA|0,0,NA-1)+clamp((Math.asin(clamp(y/r,-1,1))/3.1416+0.5)*NB|0,0,NB-1)*NA,r];};
  const t=v();for(const i of Q.encima){t.fromArray(A,i*3);const [k,r]=cas(t),a=k%NA,b=k/NA|0;for(let j=-1;j<2;j++)for(let e=-1;e<2;e++){const y=b+j;if(y<0||y>=NB)continue;const q=(a+e+NA)%NA+y*NA;tapa[q]=Math.max(tapa[q],r);}}
  const pos=[],nor=[],uv=[],col=[],ski=[],ix=[],total=Q.partes.reduce((a,V)=>a+V.length,0);
  for(const [iV,V] of Q.partes.entries()){yield;
    for(const i of V)g.attributes.cvCara.setW(i,2);
    let cy=0,cz=0;for(const i of V){cy+=A[i*3+1];cz+=A[i*3+2];}cy=L.y(cy/V.length);cz/=V.length;
    const bigote=cz<-0.06&&V.length<400&&cy<1.45,cuelga=!bigote&&cy<1.42,{O,T}=peloAlisa(g,V,Q.ig,bigote?1:F.alisa,bigote?0.0006:F.hunde,bigote||cuelga?null:centro);
    if(bigote)bigotePega(g,O);else cabezaRaices(g,T);
    // superficie: por área, para que las hebras queden parejas
    const ar=[];let S=0;const u=v(),w=v();for(const [a,b,c] of T){S+=u.subVectors(b.p,a.p).cross(w.subVectors(c.p,a.p)).length()/2;ar.push(S);}
    const red=new Map(),cl=(x,y,z)=>(Math.floor(x*50)+500)*1e6+(Math.floor(y*50)+500)*1e3+Math.floor(z*50)+500;for(const o of O){const k=cl(o.p.x,o.p.y,o.p.z);(red.get(k)||red.set(k,[]).get(k)).push(o);} // casillas de 2 cm: buscar en todas costaba un tirón al cargar
    const busca=(L,p,r)=>{for(const o of L){const q=o.p.distanceToSquared(p);if(q<r.d){r.d=q;r.m=o;}}},cerca=p=>{const r={d:1e9,m:null};for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const L=red.get(cl(p.x+x*.02,p.y+y*.02,p.z+z*.02));if(L)busca(L,p,r);}if(!r.m)busca(O,p,r);return r.m;},hues=si[V[0]*4],n=Math.round(F.mechones*Math.min(1.1,V.length/total*1.05)*(bigote?0.9:1));
    const {x:cR,y:cG,z:cB}=ojosRgb(CARAS_TABLA[id][2][iV]);
    for(let m=0;m<n;m++){
      const q=az()*S;let k=0,hi=ar.length-1;while(k<hi){const e=k+hi>>1;ar[e]<q?k=e+1:hi=e;}const [a,b,c]=T[k];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}
      const p=a.p.clone().multiplyScalar(1-e-f).addScaledVector(b.p,e).addScaledVector(c.p,f),lar=(F.largo[0]+az()*(F.largo[1]-F.largo[0]))*(bigote?0.5:1),an=(F.ancho[0]+az()*(F.ancho[1]-F.ancho[0]))*(bigote?0.6:1),PA=4,giro=(az()-0.5)*(bigote?0.5:0.55),capa=az(),fila=[];
      let dir=null,ok=!(cerca(p).n.y<-0.55);
      for(let j=0;ok&&j<=PA;j++){
        const o=cerca(p),fuera=o.p.distanceTo(p)>0.012,N=o.n,d=bigote?v(p.x<0?-1:1,-0.55,0.25):cuelga?v(0,-1,0):v(p.x-cor.x,p.y-cor.y-0.02,p.z-cor.z);d.addScaledVector(N,-d.dot(N)).normalize();
        d.addScaledVector(v().crossVectors(N,d),giro).normalize();if(dir)d.lerp(dir,fuera?0.92:0.45).normalize();dir=d;
        const base=p.clone();if(!fuera)base.addScaledVector(N,o.p.clone().sub(p).dot(N)+F.alza*(0.35+capa*1.3)*(1+j/PA));
        const [ca,r]=cas(base);if(tapa[ca]>r+0.002&&!bigote){ok=j>1;break;}
        fila.push([base,N.clone(),v().crossVectors(d,N).normalize()]);p.copy(fuera?base:base.clone().addScaledVector(N,-F.alza)).addScaledVector(d,lar/PA);if(fuera)p.addScaledVector(N,-0.0004);
      }
      if(!ok||fila.length<3)continue;
      const i0=pos.length/3,re=(az()*4|0)/4,va=0.72+az()*0.5,nf=fila.length;
      fila.forEach(([b,N,l],j)=>{const y=j/(nf-1),an2=an*(1-0.3*y);for(const z of [-1,1]){pos.push(b.x+l.x*an2/2*z,b.y+l.y*an2/2*z,b.z+l.z*an2/2*z);const x=v().copy(N).addScaledVector(l,z*0.35).normalize();nor.push(x.x,x.y,x.z);uv.push(re+(z>0?0.245:0.005),y*0.98+0.01);
        const so=va*(0.62+0.5*y),pi=0.007*so;col.push(cR*so+pi,cG*so+pi*0.86,cB*so+pi*0.72);ski.push(hues,0,0,0);}if(j){const q=i0+j*2;ix.push(q-2,q-1,q,q-1,q+1,q);}});
    }
  }
  peloArma(g,{pos,nor,uv,col,ski,ix});
}
// cuelga los mechones del cuerpo K, con los mismos huesos de su malla m; se van cuando m pasa a su versión liviana
function peloViste(K,m){
  const {pelo,corte,lentes}=m.geometry.userData,L=m.geometry.userData.lodG,ver=m.onBeforeRender,hs=cabezaViste(K,m);if(!pelo&&!corte&&!hs.length)return;
  const cuelga=(G,mat,som)=>{const h=new THREE.SkinnedMesh(G,mat);h.bind(m.skeleton,m.bindMatrix);h.frustumCulled=false;h.castShadow=som;h.receiveShadow=true;h.userData.pelo=true;m.add(h);hs.push(h);};
  if(corte)cuelga(corte.g,corteMat(corte.n),true);if(pelo)cuelga(pelo,peloMat(),false);if(lentes)cuelga(lentes,lentesMat(),false);if(L&&L.indexOf(m.geometry)>0)for(const h of hs)h.visible=false;
  if(L)m.onBeforeRender=(...a)=>{ver.apply(m,a);const v=L.indexOf(m.geometry)<1;for(const h of hs)h.visible=v;};
}
