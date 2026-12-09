export const VALID_STORY_PRESET = `% Historia principal completa y jugable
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
  final('Travesia a salvo').`;

export const BROKEN_STORY_PRESET = `% Guion con errores logicos intencionales para demostrar el verificador
% Contiene: 1 escena inalcanzable, 1 final imposible, 1 callejon sin salida, 1 bucle inevitable y 1 ruta valida

escena(inicio).
  texto('Te encuentras en la entrada de un sendero bifurcado al anochecer.').
  opcion('Ir hacia la aldea segura', aldea).
  opcion('Entrar al bosque maldito', bosque_maldito).
  opcion('Bajar al pozo antiguo', pozo_sin_fondo).
  opcion('Abrir el santuario sellado', tesoro_imposible).

escena(aldea).
  texto('Llegas a las luces calidas de la aldea antes de que caiga la noche.').
  final('Refugio en la aldea').

% Anomalia 3: Callejon sin salida (sin opciones y no esta marcada como final)
escena(pozo_sin_fondo).
  texto('Desciendes por una cuerda rota y quedas atrapado en el fondo humedo.').

% Anomalia 4: Bucle inevitable (ciclo sin salida hacia ningun final)
escena(bosque_maldito).
  texto('La niebla espesa te desorienta entre arboles retorcidos.').
  opcion('Seguir el sendero de la izquierda', sendero_oscuro).

escena(sendero_oscuro).
  texto('Caminas durante horas y reconoces el mismo claro del bosque.').
  opcion('Volver hacia atras', bosque_maldito).

% Anomalia 2: Final imposible (exige un objeto que nunca se entrega)
escena(tesoro_imposible).
  requiere(llave_dorada).
  texto('Abres la puerta sagrada y encuentras la reliquia eterna.').
  final('El tesoro imposible').

% Anomalia 1: Escena inalcanzable (ninguna opcion llega desde inicio)
escena(isla_oculta).
  texto('Una isla misteriosa flotando en la niebla sin puentes ni botes.').
  opcion('Volver a la costa', aldea).`;