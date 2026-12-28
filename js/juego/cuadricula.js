/* Metrorunners · js/juego/cuadricula.js — reglas de la cuadrícula de la mochila: qué pieza va en qué casillas, giro, montones y orden.
   Solo cuentas: no sabe de pantalla, de peso ni de armas en la mano. Cuánto hay de cada cosa lo manda js/backpack.js; aquí solo se
   decide dónde va. Tamaños en CONFIG.inventario. Se carga también en Node. Script clásico: el orden de carga de index.html importa. */
"use strict";
// [[id,cantidad]…] guardadas en otra versión → las de hoy: lo que ya no existe se convierte o desaparece (CONFIG.cosasViejas)
const cosaDeHoy=id=>Object.hasOwn(CONFIG.cosasViejas,id)?CONFIG.cosasViejas[id]:id;
function cosasDeHoy(L){
  const m=new Map();
  for(const [id,n] of L||[]){const k=cosaDeHoy(id);if(k)m.set(k,(m.get(k)||0)+n);}
  return[...m];
}
// medida(id) -> [ancho, alto, cuántas unidades caben en un montón]
// bolsillo [ancho, alto]: casillas de la esquina de abajo a la derecha que se guardan aparte (no se pierden al morir); ordenar() no las toca
function crearCuadricula(ancho,alto,medida,bolsillo=[0,0]){
  const destino=new Map(),sale=[],fue=new Map(); // lo que eligió la persona, hasta que las cantidades cambien: dónde cae lo próximo de cada cosa y de qué montón se saca. fue: dónde estaba lo que se fue
  let piezas=[]; // {id,n,x,y,r}: r=1 girada · x=-1 no encontró lugar (solo pasa con partidas viejas o al cambiar de vocación)
  const lados=(id,r)=>{const m=medida(id);return r?[m[1],m[0]]:[m[0],m[1]];};
  const toca=(p,x,y,w,h)=>{const [a,b]=lados(p.id,p.r);return p.x>=0&&p.x<x+w&&p.x+a>x&&p.y<y+h&&p.y+b>y;};
  const dentro=(x,y,w,h)=>x>=0&&y>=0&&x+w<=ancho&&y+h<=alto;
  // primer lugar libre, de arriba a abajo; girada solo si derecha no cabe. El bolsillo se ocupa al final, cuando ya no queda otro lugar
  function hueco(L,id){
    for(const usa of bolsillo[0]>0?[false,true]:[true])for(const r of medida(id)[0]===medida(id)[1]?[0]:[0,1]){
      const [w,h]=lados(id,r);
      for(let y=0;y+h<=alto;y++)for(let x=0;x+w<=ancho;x++)if((usa||x+w<=ancho-bolsillo[0]||y+h<=alto-bolsillo[1])&&!L.some(p=>toca(p,x,y,w,h)))return{x,y,r};
    }
    return null;
  }
  // reparte n unidades en L: primero completa montones, después abre otros. Devuelve lo que no cupo
  function repartir(L,id,n){
    const pila=medida(id)[2];
    for(const p of L)if(n>0&&p.id===id&&p.x>=0){const k=Math.min(n,Math.max(0,pila-p.n));p.n+=k;n-=k;}
    while(n>0){const q=hueco(L,id);if(!q)break;const k=Math.min(n,pila);L.push({id,n:k,...q});n-=k;}
    return n;
  }
  // n unidades nuevas de id: primero a la casilla elegida; si así quedara algo sin lugar, se reparten como siempre
  function entrar(C,id,n){
    const d=destino.get(id),v=C.recuerda&&fue.get(id),antes=copia(piezas);destino.delete(id);
    if(d&&C.prueba(id,d.x,d.y,d.r)){
      const p={id,n:Math.min(n,medida(id)[2]),x:-1,y:-1,r:d.r};piezas.push(p);
      let resto=n-p.n;C.mover(piezas.indexOf(p),d.x,d.y,d.r);
      if(p.x<0){resto+=p.n;C.quitar(p);} // se juntó con otro montón y sobró
      if(!repartir(piezas,id,resto))return;
      piezas=antes;
    }else if(v&&!piezas.some(p=>p.id===id)&&C.prueba(id,v.x,v.y,v.r)==="libre"){const k=Math.min(n,medida(id)[2]);piezas.push({id,n:k,...v});n-=k;}
    const r=repartir(piezas,id,n);if(r)piezas.push({id,n:r,x:-1,y:-1,r:0});
  }
  const copia=L=>L.map(p=>({...p}));
  const enBolsillo=p=>bolsillo[0]>0&&p.x>=ancho-bolsillo[0]&&p.y>=alto-bolsillo[1];
  return{
    ancho,lados,enBolsillo,
    recuerda:false, // true: lo que se saca y vuelve a entrar queda donde estaba
    // lo próximo que entre de id va a esa casilla · lo próximo que salga, del montón p
    pide(id,x,y,r){destino.set(id,{x,y,r});},
    saca(p){sale.push(p);},
    olvida(){destino.clear();sale.length=0;},
    hueco:id=>hueco(piezas,id),
    get alto(){return alto;},
    // cambia el alto (mochila nueva): lo del bolsillo sigue en el bolsillo, y lo que ya no cabe se queda sin lugar hasta el próximo ajustar()
    set alto(n){
      const d=n-alto,B=piezas.filter(enBolsillo);if(!d)return;
      alto=n;
      for(const p of B)p.y+=d;
      for(const p of piezas)if(p.x>=0&&!B.includes(p)){const [w,h]=lados(p.id,p.r);if(!dentro(p.x,p.y,w,h)||B.some(q=>toca(q,p.x,p.y,w,h)))p.x=p.y=-1;}
    },
    get piezas(){return piezas;},
    quitar(p){piezas=piezas.filter(q=>q!==p);},
    get fuera(){return piezas.reduce((n,p)=>n+(p.x<0?1:0),0);},
    cabe(id,n){return n-repartir(copia(piezas),id,n);},
    // deja en la cuadrícula justo esas cantidades (Map id -> n) sin mover lo que ya tenía lugar
    ajustar(quiere){
      const hay=new Map();
      for(const p of piezas)hay.set(p.id,(hay.get(p.id)||0)+p.n);
      for(const [id,n] of hay){
        let sobra=n-(quiere.get(id)||0);
        if(sobra<=0)continue;
        // se gasta primero el montón elegido, luego lo que no tiene lugar y después el más chico
        const orden=p=>sale.includes(p)?0:p.x<0?1:2;
        for(const p of piezas.filter(p=>p.id===id).sort((a,b)=>orden(a)-orden(b)||a.n-b.n)){if(sobra<=0)break;const k=Math.min(sobra,p.n);p.n-=k;sobra-=k;if(!p.n&&p.x>=0)fue.set(id,{x:p.x,y:p.y,r:p.r});}
        for(let i=sale.length;i--;)if(sale[i].id===id)sale.splice(i,1);
      }
      piezas=piezas.filter(p=>p.n>0);
      for(const p of piezas.filter(p=>p.x<0)){piezas.splice(piezas.indexOf(p),1);const r=repartir(piezas,p.id,p.n);if(r)piezas.push({...p,n:r});}
      for(const [id,n] of quiere){
        const falta=n-(hay.get(id)||0);
        if(falta>0)entrar(this,id,falta);
      }
    },
    // qué pasaría al dejar la pieza i (o una nueva: su id) ahí: "libre", "junta" (mismo montón), "cambia" (trueque con la que estaba) o null
    prueba(i,x,y,r){
      const p=typeof i==="string"?{id:i,n:1}:piezas[i],[w,h]=lados(p.id,r);
      if(!dentro(x,y,w,h))return null;
      const T=piezas.filter(q=>q!==p&&toca(q,x,y,w,h));
      if(!T.length)return"libre";
      if(T.length>1)return null;
      if(T[0].id===p.id&&medida(p.id)[2]>1)return T[0].n<medida(p.id)[2]?"junta":null;
      const L=piezas.filter(q=>q!==p&&q!==T[0]).concat({...p,x,y,r});
      return hueco(L,T[0].id)?"cambia":null;
    },
    mover(i,x,y,r){
      const que=this.prueba(i,x,y,r),p=piezas[i];
      if(!que)return false;
      const [w,h]=lados(p.id,r),o=piezas.find(q=>q!==p&&toca(q,x,y,w,h)),antes={x:p.x,y:p.y};
      if(que==="junta"){const k=Math.min(p.n,medida(p.id)[2]-o.n);o.n+=k;p.n-=k;piezas=piezas.filter(q=>q.n>0);return true;}
      Object.assign(p,{x,y,r});
      if(que==="cambia"){
        // la que estaba se va al lugar que quedó libre, o al primero donde quepa
        const L=piezas.filter(q=>q!==o),[a,b]=lados(o.id,o.r);
        if(dentro(antes.x,antes.y,a,b)&&!L.some(q=>toca(q,antes.x,antes.y,a,b)))Object.assign(o,antes);
        else Object.assign(o,hueco(L,o.id));
      }
      return true;
    },
    // junta los montones y acomoda de la pieza más grande a la más chica. Si así cupiera menos que antes, no toca nada
    ordenar(){
      const suma=new Map(),L=copia(piezas.filter(enBolsillo));
      for(const p of piezas)if(!enBolsillo(p))suma.set(p.id,(suma.get(p.id)||0)+p.n);
      const area=id=>medida(id)[0]*medida(id)[1];
      let resto=0;const fuera=[];
      for(const id of [...suma.keys()].sort((a,b)=>area(b)-area(a)||medida(b)[0]-medida(a)[0]||(a<b?-1:1))){
        const r=repartir(L,id,suma.get(id));
        if(r){resto++;fuera.push({id,n:r,x:-1,y:-1,r:0});}
      }
      if(resto>this.fuera)return false;
      piezas=[...L,...fuera];
      return true;
    },
    exportar(){return piezas.map(p=>[p.id,p.n,p.x,p.y,p.r]);},
    // recupera los lugares guardados; lo que venga mal (fuera, encimado, desconocido) se descarta y ajustar() lo vuelve a poner
    cargar(D){
      piezas=[];
      for(const d of Array.isArray(D)?D:[]){
        if(!Array.isArray(d)||!medida(d[0]))continue;
        const [id,n,x,y]=d,r=d[4]?1:0,[w,h]=lados(id,r);
        if(![n,x,y].every(Number.isInteger)||n<1||n>medida(id)[2]||!dentro(x,y,w,h)||piezas.some(p=>toca(p,x,y,w,h)))continue;
        piezas.push({id,n,x,y,r});
      }
    }
  };
}
