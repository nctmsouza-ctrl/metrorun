/* Metrorunners · js/config-gente.js — la gente del lore con cuerpo propio, por grupo: los runners que no volvieron, Los Topos y las tres comunidades armadas.
   id: [nombre, edad, quién es]. El id es el del cuerpo (modelos/trajes/p_<id>.js, lo hace tools/blender/npc/gente.py). En una patrulla o una guardia nadie se repite: cada
   puesto lleva el cuerpo que sigue en la lista del grupo, así que cada comunidad necesita al menos ocho (js/juego/humanos.js). Los de PM-01 están en CONFIG.oficios.
   Script clásico: va después de config.js. Se carga también en Node. */
"use strict";
CONFIG.gente={
  vecinos:{ // los que viven en PM-01
    eladio:["Eladio Fuenzalida",76,"Manejó micros; cuida la compuerta de oído"],
    norma:["Norma Huerta",63,"Tuvo el quiosco de la boca del metro"],
    sonia:["Sonia Llanquileo",52,"Costurera"],
    moises:["Moisés Aravena",41,"Panadero"],
    herminia:["Herminia Catril",81,"La más vieja de la estación"],
    cristian:["Cristián Sandoval",35,"Iba a salir esa noche"],
    renata:["Renata Ibarra",12,"Quiere salir"],
    isidora:["Isidora Aravena",9,"Hija de Moisés"],
    amaro:["Amaro Fuenzalida",7,"Nieto de Eladio"],
    julieta:["Julieta Ibarra",5,"Hermana de Renata"]},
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
    tito:["Tito Lagos",66,"Bombero honorario"],
    soledad:["Soledad Paillal",44,"La de la ambulancia"],
    rodrigo:["Rodrigo Tapia",40,"Rescate en altura"],
    mireya:["Mireya Vargas",57,"La cocina del cuartel"],
    kevin:["Kevin Muñoz",24,"Aspirante"]},
  instituto:{
    marcela:["Marcela Fuentes",53,"Inspectora general"],
    cristobal:["Cristóbal Araya",38,"Profesor de educación física"],
    hernan:["Hernán Cayul",61,"Auxiliar"],
    antonia:["Antonia Vera",21,"Exalumna, volvió por su hermano"],
    bastian:["Bastián Vera",20,"El hermano de Antonia"],
    daniela:["Daniela Rossel",42,"Profesora de química"],
    patricio:["Patricio Lillo",45,"Profesor de música"],
    rosalba:["Rosalba Quilodrán",36,"La del comedor"],
    yulimar:["Yulimar Rondón",30,"Profesora de biología"],
    oscar:["Óscar Nilo",67,"Portero"]},
  estadio:{
    ximena:["Ximena Bravo",45,"La que manda en las graderías"],
    maicol:["Maicol Retamal",27,"De la barra"],
    lucho:["Lucho Pizarro",62,"Canchero"],
    yerko:["Yerko Salinas",33,"Guardia, arquero suplente"],
    camila:["Camila Ñanco",29,"Arquera"],
    quispe:["Efraín Quispe",36,"Vendía en la puerta"],
    nelson:["Nelson Pavez",50,"Utilero"],
    deyanira:["Deyanira Cuesta",34,"Kinesióloga del club"],
    franco:["Franco Ibacache",23,"De la juvenil"],
    ruth:["Ruth Alarcón",55,"Boletera del estadio"]}
};
// cómo corre cada cuerpo: la carrera de una vocación (CONFIG.parkour). Los que no salen aquí, con la de siempre
for(const [voc,ids] of Object.entries({
  atleta:["elisa","benjamin","antonia","camila","cristobal","nahuel","rodrigo","franco"],
  ingeniero:["manuel","boris","wilner","yerko","osvaldo","rene","nelson","kevin"],
  medica:["marin","yasna","daniela","ivonne","marcela","soledad","deyanira"],
  grafitera:["ariel","bastian","maicol","jacqueline","yulimar"],
  cantante:["giuliano","ximena","quispe","patricio"]
}))for(const id of ids)if(CONFIG.parkour[voc])CONFIG.parkour[id]=CONFIG.parkour[voc];
