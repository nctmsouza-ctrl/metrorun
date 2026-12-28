/* Metrorunners · js/mundo/vidrio-roto.js — el hoyo de una piedra en una ventana lejana (GFAKE, arquitectura.js): boca de puntas rectas, grietas finas que salen de cada punta, algunas unidas
   por quiebres cortos, y pedazos que quedaron apenas girados y reflejan distinto. Antes las grietas eran líneas blancas gruesas y onduladas. Va antes de arquitectura.js. Script clásico. */
"use strict";
const VIDRIO_ROTO_ON=CONFIG.mundo.vidrioRoto||typeof location!=="undefined"&&/[?&]vidrio\b/.test(location.search);
// rumbo de la grieta k (de n) y a qué distancia del golpe parte
const VIDRIO_ROTO_FN=`vec3 gkP(float k,float n,float s){float m=mod(k,n),a=(k+.62*(h1(m*3.1+s)-.5))/n*6.28318;return vec3(cos(a),sin(a),.09+.2*h1(m*5.7+s*2.)*h1(s+4.)+.035*h1(m*9.3+s));}
float gkL(float d,float g,float f){return (1.-smoothstep(g,g+f,d))*clamp(g*2.5/f,.12,1.);}`;
// q: metros desde el golpe. Deja rot (1 en el hoyo) y gi (cuánto cambia el reflejo del pedazo), y pinta sobre c
const VIDRIO_ROTO_GL=`float gi=0.;if(h1(sd*5.3+pn*2.9)>.8){float s=h1(sd*3.3+pn*7.1)*40.;vec2 q=vec2(px2*1.12,vR.y)-vec2(.3+.5*h1(pn+sd*2.),.9+.6*h1(pn*3.+sd));
 float rr=length(q),n=8.+floor(h1(s)*6.),u=(atan(q.y,q.x)+6.28318)/6.28318*n,k=floor(u);k-=step(u,k+.62*(h1(mod(k,n)*3.1+s)-.5));k+=step(k+1.+.62*(h1(mod(k+1.,n)*3.1+s)-.5),u);
 vec3 A=gkP(k,n,s),B=gkP(k+1.,n,s);vec2 a=A.xy*A.z,b=B.xy*B.z,e=normalize(b-a),nr=vec2(e.y,-e.x);float ed=dot(q-a,nr),fw=clamp(length(vWp-camPos)*.0011,.0008,.03);rot=step(ed,0.);
 float ma=mod(k,n),mb=mod(k+1.,n),la=A.z+.12+1.1*h1(ma*7.7+s)*h1(ma*2.3+s),lb=B.z+.12+1.1*h1(mb*7.7+s)*h1(mb*2.3+s);
 float da=abs(q.x*A.y-q.y*A.x),db=abs(q.x*B.y-q.y*B.x),g=gkL(da,.0012,fw)*step(rr,la)*(.25+.75*h1(ma*4.1+s))+gkL(db,.0012,fw)*step(rr,lb)*(.25+.75*h1(mb*4.1+s));
 float rc=1.25+1.1*h1(ma*6.1+s),fc=step(.45,h1(ma*8.3+s))*step(A.z*rc,la)*step(B.z*rc,lb);vec2 a2=a*rc,e2=normalize(b*rc-a2);float d2=dot(q-a2,vec2(e2.y,-e2.x));
 g+=gkL(abs(d2),.001,fw)*fc*.55;gi=(h1(ma*1.9+s+step(0.,d2)*fc*3.)-.5)*step(rr,min(la,lb));g*=1.-rot;
 c=mix(c,dl*.8,clamp(g,0.,1.)*.5);c=mix(c,dl*vec3(.62,.78,.72),gkL(abs(ed),.0025,fw)*(.3+.45*h1(ma*3.7+s)));}
`;
