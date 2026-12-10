% ==========================================================
% EL MAPA DE LA CALAVERA ROJA
% Genero: piratas / aventura
% 13 escenas | 3 finales
% Objetos: fragmento_proa, fragmento_mastil, fragmento_popa
% Para llegar a la isla hacen falta los tres fragmentos
% ==========================================================

escena(inicio).
  texto('Puerto Tortuga huele a ron, sal y mala suerte. Se dice que el mapa de la Calavera Roja fue partido en tres y repartido entre tres bribones. Tu tienes una tripulacion, un barco y muchas ganas de hacerte rico.').
  opcion('Entrar a la taberna El Cuervo Ebrio', taberna).
  opcion('Pasear por el mercado del puerto', mercado).
  opcion('Ir al muelle donde espera tu barco', muelle).

escena(taberna).
  texto('Mara la Tuerta te reta a una partida de cartas. Pierdes el primer oro, pero ganas el segundo juego con una escalera imposible. Ella suspira y te entrega el primer trozo del mapa, el de la proa.').
  obtiene(fragmento_proa).
  opcion('Salir al puerto', inicio).
  opcion('Seguir al callejon trasero', callejon).

escena(mercado).
  texto('Ezequiel, el mercader de loros que no hablan, te vende por unas monedas lo que dice ser una brujula sin norte. Dentro del estuche encuentras el segundo trozo del mapa, el del mastil.').
  obtiene(fragmento_mastil).
  opcion('Volver al puerto', inicio).
  opcion('Meterte por el callejon', callejon).

escena(callejon).
  texto('Garfio, el espadachin con un ancla por mano, te cierra el paso. Tras un duelo corto y sucio cae derrotado, y entre sus ropas aparece el tercer trozo del mapa, el de la popa.').
  obtiene(fragmento_popa).
  opcion('Volver a la taberna', taberna).
  opcion('Volver al mercado', mercado).

escena(muelle).
  texto('Tu barco, la Sirena Negra, cabecea en el agua. Tu tripulacion te mira con sospecha: sin un mapa no zarpara.').
  opcion('Volver al puerto', inicio).
  opcion('Subir a bordo y fijar rumbo', barco).

escena(barco).
  requiere(fragmento_proa).
  texto('Con el primer trozo del mapa en la mano, el contramaestre asiente a regandientes. La Sirena Negra suelta amarras y el puerto se encoge en el horizonte.').
  opcion('Volver al muelle', muelle).
  opcion('Adentrarte en mar abierto', mar_abierto).

escena(mar_abierto).
  requiere(fragmento_mastil).
  texto('El mar se pone bravo. Con dos trozos del mapa trazas un rumbo parcial. Tu tripulacion murmura en cubierta: quieren ver el mapa completo antes de seguir.').
  opcion('Volver al barco', barco).
  opcion('Confiar en tu tripulacion y mostrarles todo el mapa', final_traicion).
  opcion('Cerrar las cartas y continuar hacia la isla', isla).

escena(isla).
  requiere(fragmento_popa).
  texto('Los tres trozos encajan y la isla de la Calavera Roja aparece entre la bruma, con una gran roca en forma de craneo. Una playa de arena negra te espera, y a lo lejos, una cueva.').
  opcion('Volver al barco', mar_abierto).
  opcion('Entrar a la cueva de la calavera', cueva).

escena(cueva).
  texto('En el centro de la cueva brilla un cofre enorme, demasiado a la vista. Pero en la pared, medio oculto por raices, ves un pasadizo estrecho que baja a lo mas hondo.').
  opcion('Salir de la cueva', isla).
  opcion('Abrir el cofre sin pensarlo', final_trampa).
  opcion('Tomar el pasadizo secreto', camara_oculta).

escena(camara_oculta).
  texto('Al final del pasadizo hay una camara tallada en roca viva, con montones de oro, joyas y una brujula de plata. Alguien dejo una nota: Quien desconfio del premio fue el unico en merecerlo.').
  opcion('Volver a la cueva', cueva).
  opcion('Tomar el tesoro verdadero', final_tesoro).

escena(final_tesoro).
  texto('Cargas el tesoro hasta la Sirena Negra. Tu tripulacion estalla en vitores y el viento hincha las velas. Seras leyenda en todos los puertos del Caribe.').
  final('El tesoro de la Calavera Roja').

escena(final_traicion).
  texto('Extiendes el mapa en cubierta. Los ojos de tu tripulacion brillan de codicia. Esa noche, mientras duermes, te sueltan en un bote con el mapa ya copiado y un bote sin remos.').
  final('Traicion a bordo').

escena(final_trampa).
  texto('Al levantar la tapa, el suelo se abre y el cofre estalla en una nube de humo. Alguien diseno el cofre para atrapar codiciosos, y tu fuiste el primero en llegar.').
  final('El tesoro era una trampa').
