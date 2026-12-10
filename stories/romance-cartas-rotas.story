% ==========================================================
% CARTAS ROTAS (version con errores INTENCIONALES)
% Genero: romance
% Sirve para demostrar el verificador logico.
% ==========================================================

escena(inicio).
  texto('Encuentras una carta de amor jamás entregada dentro de un libro viejo de la librería donde trabajas.').
  obtiene(carta).
  opcion('Rebuscar en la trastienda', trastienda).
  opcion('Salir a la calle bajo la lluvia', calle_lluvia).
  opcion('Sentarte en el banco del parque', banco_parque).
  opcion('Entrar al café de la esquina', cafe_esquina).
  opcion('Visitar la florería', floreria).
  opcion('Guardar la carta en su libro y olvidarla', final_paz).

escena(trastienda).
  texto('Solo hay cajas vacías y polvo. Ningún paraguas, ninguna pista.').
  opcion('Volver al mostrador', inicio).

escena(calle_lluvia).
  requiere(paraguas).
  texto('Abres el paraguas y sales a la lluvia. Se ve una casa antigua a lo lejos.').
  opcion('Volver a la librería', inicio).
  opcion('Ir a la casa antigua', casa_antigua).

escena(casa_antigua).
  requiere(direccion).
  texto('Una mujer mayor abre la puerta y llora al ver el sobre.').
  opcion('Entregarle la carta', final_reencuentro).

escena(final_reencuentro).
  texto('La mujer lee la carta y sonríe entre lágrimas. El amor llega con veinte años de retraso.').
  final('Veinte años después').

escena(banco_parque).
  texto('Te sientas bajo un olmo mojado. Escuchas la lluvia y te quedas pensando, sin saber a dónde ir.').

escena(cafe_esquina).
  texto('El café está lleno de gente que habla en voz baja. Una puerta lleva a la terraza.').
  opcion('Salir a la terraza', terraza).

escena(terraza).
  texto('La terraza es pequeña y solo tiene una puerta: la del café del que vienes.').
  opcion('Volver al café', cafe_esquina).

escena(jardin_secreto).
  texto('Un jardín escondido tras la librería, lleno de flores secas. Nadie ha entrado en años.').
  final('El jardín olvidado').

escena(final_paz).
  texto('Cierras el libro y dejas la carta descansar. Algunas historias no son tuyas.').
  final('Algunas cartas se quedan en paz').