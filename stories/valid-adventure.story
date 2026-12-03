% Historia principal completa y jugable
% Incluye exploracion, recoleccion de objetos, requisitos y 2 finales validos

escena(inicio).
  texto('Despiertas frente a las ruinas de un antiguo faro. El viento agita la maleza y ves un sendero hacia la playa y una puerta entreabierta.').
  opcion('Explorar la playa rocosa', playa).
  opcion('Entrar a la planta baja del faro', vestibulo).

escena(playa).
  texto('Entre las rocas humedas encuentras una vieja llave de bronce brillando bajo la luna.').
  obtiene(llave_bronce).
  opcion('Regresar a la entrada del faro', inicio).
  opcion('Subir por el acantilado hacia el bosque', bosque).

escena(bosque).
  texto('Encuentras un refugio abandonado con un mapa nautico sobre la mesa.').
  obtiene(mapa_nautico).
  opcion('Seguir el camino hacia el puerto', puerto).
  opcion('Volver hacia la playa', playa).

escena(vestibulo).
  texto('El vestibulo esta oscuro. Hay una trampilla cerrada con candado y una escalera de caracol hacia la torre.').
  opcion('Subir a lo alto de la torre', torre).
  opcion('Abrir la trampilla con candado', sotano).
  opcion('Salir a la entrada del faro', inicio).

escena(torre).
  texto('Desde lo alto divisas las luces de un barco pesquero acercandose al puerto.').
  opcion('Bajar al vestibulo', vestibulo).

escena(sotano).
  requiere(llave_bronce).
  texto('La llave de bronce gira con dificultad. Dentro hallas el diario del farero y un cofre con monedas antiguas.').
  final('El secreto del faro').

escena(puerto).
  requiere(mapa_nautico).
  texto('Gracias al mapa nautico atraviesas los arrecifes sin peligro y abordas el barco hacia tierra firme.').
  final('Travesia a salvo').