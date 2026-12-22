/* Metrorunners · js/config-gente.js — la gente del lore con cuerpo propio, por grupo: los runners que no volvieron, Los Topos y las tres comunidades armadas.
   id: [nombre, edad, quién es]. El id es el del cuerpo (modelos/trajes/p_<id>.js, lo hace tools/blender/npc/gente.py). En una patrulla nadie se repite: el que va en
   el puesto i lleva el cuerpo i del grupo, así que cada grupo necesita al menos seis (js/juego/humanos.js). Los de PM-01 están en CONFIG.oficios.
   Script clásico: va después de config.js. Se carga también en Node. */
"use strict";
CONFIG.gente={
  runners:{ // la cuadrilla de «El filtro» (js/juego/intro-cuadrilla.js)
    elisa:["Elisa Catalán",38,"Salía a buscar gente aunque no le tocara"],
    manuel:["Manuel Molina",51,"Mecánico: dejó andando el compresor"],
    marin:["Rubén Marín",44,"Médico: siempre salía al final"],
    ariel:["Ariel Villanueva",27,"Grafitero: pintó la flecha del portón"],
    giuliano:["Giuliano Donoso",33,"Cantaba por la radio al volver"]},
  topos:{ // las cuadrillas del túnel de la Línea 5
    segundo:["Segundo Maldonado",57,"Cuadrilla de vía: el que habla en la entrada"],
    jacqueline:["Jacqueline Soto",41,"Boletera"],
    nahuel:["Nahuel Curín",24,"Corre los recados por el ducto"],
    ivonne:["Ivonne Paredes",34,"Señalera"],
    boris:["Boris Cárcamo",47,"Exguardia de andén"],
    abelina:["Abelina Rojas",63,"La que cocina abajo"],
    rene:["René Astudillo",52,"Soldador de rieles"]},
  bomberos:{
    osvaldo:["Osvaldo Riquelme",58,"Capitán del cuartel"],
    yasna:["Yasna Carvajal",31,"Maquinista del carro"],
    benjamin:["Benjamín Toro",22,"Voluntario"],
    gladys:["Gladys Huenchumán",49,"Vecina que organiza las guardias"],
    wilner:["Wilner Joseph",35,"Mecánico de los carros"],
    tito:["Tito Lagos",66,"Bombero honorario"]},
  instituto:{
    marcela:["Marcela Fuentes",53,"Inspectora general"],
    cristobal:["Cristóbal Araya",38,"Profesor de educación física"],
    hernan:["Hernán Cayul",61,"Auxiliar"],
    antonia:["Antonia Vera",21,"Exalumna, volvió por su hermano"],
    bastian:["Bastián Vera",20,"El hermano de Antonia"],
    daniela:["Daniela Rossel",42,"Profesora de química"]},
  estadio:{
    ximena:["Ximena Bravo",45,"La que manda en las graderías"],
    maicol:["Maicol Retamal",27,"De la barra"],
    lucho:["Lucho Pizarro",62,"Canchero"],
    yerko:["Yerko Salinas",33,"Guardia, arquero suplente"],
    camila:["Camila Ñanco",29,"Arquera"],
    quispe:["Efraín Quispe",36,"Vendía en la puerta"]}
};
// cómo corre cada cuerpo: la carrera de una vocación (CONFIG.parkour). Los que no salen aquí, con la de siempre
for(const [voc,ids] of Object.entries({
  atleta:["elisa","benjamin","antonia","camila","cristobal","nahuel"],
  ingeniero:["manuel","boris","wilner","yerko","osvaldo","rene"],
  medica:["marin","yasna","daniela","ivonne","marcela"],
  grafitera:["ariel","bastian","maicol","jacqueline"],
  cantante:["giuliano","ximena","quispe"]
}))for(const id of ids)if(CONFIG.parkour[voc])CONFIG.parkour[id]=CONFIG.parkour[voc];
