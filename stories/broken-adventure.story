% Guion con errores logicos intencionales para demostrar el verificador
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
  opcion('Volver a la costa', aldea).