/* Metrorunners · js/mundo/duelo-arena.js — Techos de Pajaritos, la arena del duelo 1v1: cinco edificios abiertos de 3 a 7 pisos unidos por
   tablones, andamios y dos cables (la tirolesa de siempre), con la calle abajo. Está lejos del mapa (CONFIG.duelo.arena) y se arma recién al
   entrar a un duelo: el coop no la carga ni la cuenta en redHuella. La arma igual el servidor, solo con sus choques.
   Medidas: piso 3 m (se llega con doble salto), andamio 1,5 m (salto simple). Script clásico: el orden de carga de index.html importa. */
"use strict";
const ARENA={
  ya:false,x:CONFIG.duelo.arena.x,z:CONFIG.duelo.arena.z,mx:32,mz:28, // mx, mz: media calle, hasta las fachadas del borde
  // desde aquí, coordenadas respecto del centro
  edificios:[ // x, z, ancho, fondo, pisos, fachada
    [-20,-14,14,16,7,"p0"],[19,-14,14,16,4,"c0"],[0,0,14,20,5,"g1"],[-20,15,14,14,3,"s0"],[19,15,14,14,6,"p1"]],
  tablones:[ // [x0, z0, x1, z1, altura]: a lo largo de x o de z. Donde tocan un edificio se abre un vano
    [-13,-7.5,-7,-7.5,9],[-13,-7.5,-7,-7.5,15],[7,-7.5,12,-7.5,6],[7,-7.5,12,-7.5,12],[-13,9,-7,9,3],[-13,9,-7,9,9],[7,9,12,9,12],[7,9,12,9,15],
    [-18.8,-6,-18.8,-1,6],[-18.8,-6,-18.8,-1,9],[-18.8,-6,-18.8,-1,12],[-18.8,3,-18.8,8,6],[-18.8,3,-18.8,8,9],
    [20.2,-6,20.2,-1,6],[20.2,-6,20.2,-1,12],[20.2,3,20.2,8,6],[20.2,3,20.2,8,12],[20.2,3,20.2,8,15]],
  andamios:[[-20,1,12],[19,1,15]],                     // x, z, último nivel
  cables:[[-14,21,-14,13,12,-14],[13,18,15,-14,9,15]], // de azotea a azotea
  partida:[[-16,9,19],[23,12,-19]],                    // opuestos; se turnan cada ronda
  armas:[{id:"cerrojo",mun:{b308:10},x:-18,y:21,z:-15},{id:"bombeo",mun:{c12:12},x:1,y:6,z:0},{id:"medkit",x:21,y:3,z:-14},{id:"medkit",x:-18,y:3,z:15}],
  focos:[[0,-18],[0,18]]
};
const arenaDentro=(x,z,m=0)=>Math.abs(x-ARENA.x)<ARENA.mx+8+m&&Math.abs(z-ARENA.z)<ARENA.mz+8+m;
function dueloArena(){
  if(ARENA.ya)return;
  ARENA.ya=true;
  const X=ARENA.x,Z=ARENA.z,k=roofKey,PISO=k(0x5a5c60),CANTO=k(0x3a3d42),MADERA=k(0x6a4c32),MADERA2=k(0x54402c),FIERRO=k(0x5a3a28),GRIS=k(0x70747a);
  const caja=(x,y,z,w,h,d,key,techo)=>stack(X+x,y,Z+z,w,h,d,key,techo); // se ve y choca
  const ve=(x,y,z,w,h,d,key)=>flat(X+x,y,Z+z,w,h,d,key);               // solo se ve
  const tramo=(x0,x1,y,z0,z1,h,key,techo)=>{if(x1-x0>0.02&&z1-z0>0.02)caja((x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0,key,techo);};
  // calle y borde: fachadas altas por las que no se sale
  const {mx,mz}=ARENA,AS=k(0x2b2e33);
  addBox(X,-1,Z,2*mx+14,1,2*mz+14,"f");
  topq(X,0,Z,2*mx+14,2*mz+14,AS);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){const w=(2*mx+12)/5;ve(-mx-6+w*(i+0.5),0,s*(mz+3),w,[27,33,24,36,30][(i+s+5)%5],6,"w|"+["p0","g1","c0","p1","g0"][(i+s+5)%5]);}
    for(let i=0;i<4;i++){const d=2*mz/4;ve(s*(mx+3),0,-mz+d*(i+0.5),6,[30,24,36,27][(i+s+4)%4],d,"w|"+["p1","s0","g0","c0"][(i+s+4)%4]);}
    addBox(X,0,Z+s*(mz+3),2*mx+12,95,6,"b");addBox(X+s*(mx+3),0,Z,6,95,2*mz,"b");
  }
  for(let x=-mx+3;x<mx;x+=6)for(const z of [-25,25])topq(X+x,0.012,Z+z,2.6,0.16,k(0x9a968a)); // líneas de la calzada
  /* ---- edificios ---- */
  // un lado de un piso. eje "x": la pared corre en x. vanos: [centro, medio ancho, antepecho, dintel]
  function pared(eje,a0,a1,c,y,alto,vanos,key){
    const p=(u0,u1,y0,h)=>eje==="x"?tramo(u0,u1,y0,c-0.15,c+0.15,h,key,CANTO):tramo(c-0.15,c+0.15,y0,u0,u1,h,key,CANTO);
    let u=a0;
    for(const [m,r,bajo,sobre] of vanos.sort((a,b)=>a[0]-b[0])){
      p(u,m-r,y,alto);
      if(bajo)p(m-r,m+r,y,bajo);
      if(sobre<alto)p(m-r,m+r,y+sobre,alto-sobre);
      u=m+r;
    }
    p(u,a1,y,alto);
  }
  ARENA.edificios.forEach(([cx,cz,w,d,pisos,est],n)=>{
    const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,ex0=x0+2.5,ex1=ex0+1.4,ez0=cz-2,ez1=cz+2; // ex, ez: la escala
    INTR.push({x0:X+x0,x1:X+x1,z0:Z+z0,z1:Z+z1,y0:-1,y1:pisos*3-0.3,kind:"shop"}); // adentro no llueve
    for(let f=0;f<=pisos;f++){
      const y=f*3,azotea=f===pisos;
      if(f){ // losa con el hueco de la escala
        tramo(x0,ex0,y-0.25,z0,z1,0.25,PISO);tramo(ex1,x1,y-0.25,z0,z1,0.25,PISO);
        tramo(ex0,ex1,y-0.25,z0,ez0,0.25,PISO);tramo(ex0,ex1,y-0.25,ez1,z1,0.25,PISO);
      }
      if(!azotea)for(let i=0;i<8;i++)caja((ex0+ex1)/2,y+0.375*(i+1)-0.18,ez0+0.25+i*0.5,1.4,0.18,0.5,CANTO);
      for(const [eje,a0,a1,c] of [["x",x0,x1,z0],["x",x0,x1,z1],["z",z0+0.15,z1-0.15,x0],["z",z0+0.15,z1-0.15,x1]]){
        const V=[],m=(a0+a1)/2,q=(a1-a0)/4;
        for(const [tx0,tz0,tx1,tz1,ty] of ARENA.tablones){ // vano para cada tablón que llega a esta pared
          const largoX=tz0===tz1;if(ty!==y||largoX===(eje==="x"))continue;
          const u=largoX?tz0:tx0;
          if((largoX?[tx0,tx1]:[tz0,tz1]).includes(c)&&u>a0&&u<a1)V.push([u,0.85,0,9]);
        }
        if(azotea){pared(eje,a0,a1,c,y,0.55,V,GRIS);continue;}
        for(const v of f?[[m-q,1,0.95,2.2],[m+q,1,0.95,2.2]]:[[m,1.1,0,2.4]])if(!V.some(t=>Math.abs(t[0]-v[0])<t[1]+v[1]+0.2))V.push(v);
        pared(eje,a0,a1,c,y,2.75,V,"w|"+est);
      }
      if(!azotea){ // algo con qué cubrirse adentro
        const s=(f+n)%2?1:-1;
        caja(cx+3.6,y,cz+s*3.4,1.6,1.1,0.8,MADERA2,MADERA);caja(cx+1.2,y,cz-s*4.6,0.5,2.75,0.5,GRIS);
        if((f+n)%3===0)lightAt(0xd8b27a,X+cx+1,y+2.3,Z+cz,0.6);
      }
    }
  });
  // azoteas: equipos de aire, estanque y cajas para cubrirse. La del rifle (7 pisos) queda pelada al centro
  for(const [x,y,z,w,h,d] of [[-24,21,-20,2.2,1.3,1.6],[15,12,-19,1.6,1.3,2.4],[23,12,-11,2.4,1.1,1.4],[2.5,15,-4,2.4,1.3,1.6],[3,15,5.5,1.6,1.3,2.6],[-17,9,12,2.4,1.2,1.4],[-24,9,20,1.6,1.3,2],[22,18,19,2.2,1.3,1.6],[15,18,11,1.5,1.1,1.5]]){
    caja(x,y,z,w,h,d,GRIS);ve(x,y+h,z,w*0.7,0.12,d*0.7,CANTO);
  }
  caja(-1.5,15,7.5,2.2,2.4,2.2,FIERRO);
  /* ---- tablones y andamios ---- */
  for(const [x0,z0,x1,z1,y] of ARENA.tablones){
    const alLargo=z0===z1,cx=(x0+x1)/2,cz=(z0+z1)/2;
    caja(cx,y-0.14,cz,alLargo?x1-x0:1,0.14,alLargo?1:z1-z0,MADERA);
    for(const s of [-1,1])alLargo?ve(cx+s*(x1-x0)*0.3,y,cz,0.16,0.04,1,MADERA2):ve(cx,y,cz+s*(z1-z0)*0.3,1,0.04,0.16,MADERA2);
  }
  for(const [cx,cz,tope] of ARENA.andamios){
    for(let y=1.5;y<=tope;y+=1.5)caja(cx+(y%3?-1.7:1.7),y-0.12,cz,2,0.12,4,MADERA);
    for(const x of [-2.75,0,2.75])for(const z of [-2.05,2.05]){ve(cx+x,0,cz+z,0.09,tope+1,0.09,FIERRO);}
    for(let y=3;y<=tope;y+=3)ve(cx-2.75,y+0.9,cz,0.05,0.05,4.1,FIERRO);
    lightAt(0xc8d8e0,X+cx,tope-1,Z+cz,0.8);
  }
  /* ---- calle ---- */
  for(const [x,z,w,h,d,c] of [[-9.8,-17,2.4,2.6,6,0x4a5a64],[10,17,2.4,2.6,6,0x6a3a30],[-29,-2,2.4,2.6,6,0x55605a],[29,4,2.4,2.6,6,0x4a5a64]])caja(x,0,z,w,h,d,k(c));
  for(const [x,z,w,d] of [[-4,-13,3,0.6],[5,13,3,0.6],[-10,0,0.6,3],[10,2,0.6,3],[-29,17,3,0.6],[28,-20,3,0.6]])caja(x,0,z,w,0.9,d,GRIS);
  fire(X-3,0,Z-21,0.7,true);fire(X+4,0,Z+22,0.7,true);
  for(const [x,z] of [[-10,-24],[10,24],[-29,9],[29,-9]]){ve(x,0,z,0.14,6,0.14,FIERRO);ve(x,6,z,0.7,0.12,0.4,"e|"+hx(0xd8c08a));lightAt(0xd8b27a,X+x,5.6,Z+z,0.9);}
  flushBatches();
}
