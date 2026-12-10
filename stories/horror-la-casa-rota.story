% ==========================================================
% LA CASA ROTA (version con errores INTENCIONALES)
% Genero: horror
% Sirve para demostrar el verificador logico.
% ==========================================================

escena(inicio).
  texto('Heredas una casa abandonada. Al entrar, la puerta se cierra sola y las luces parpadean.').
  opcion('Entrar al vestíbulo', vestibulo).
  opcion('Ir a la cocina', cocina).

escena(vestibulo).
  texto('Un vestíbulo helado con cinco puertas. Una lleva al sótano, otra a un pasillo de espejos, otra al desván y otra a un jardín.').
  opcion('Volver al inicio', inicio).
  opcion('Entrar a la biblioteca', biblioteca).
  opcion('Bajar al sótano', sotano).
  opcion('Cruzar el pasillo de espejos', pasillo_espejos).
  opcion('Subir al desván', desvan).
  opcion('Salir al jardín trasero', jardin_trasero).
  opcion('Huir por la puerta principal', final_huida).

escena(cocina).
  texto('Encuentras una vela en un cajón.').
  obtiene(vela).
  opcion('Volver al vestíbulo', vestibulo).

escena(biblioteca).
  requiere(vela).
  texto('Con la vela ves un diario de tu abuela sobre un atril.').
  obtiene(diario).
  opcion('Volver al vestíbulo', vestibulo).

escena(sotano).
  requiere(llave_oxidada).
  texto('La puerta del sótano está cerrada con una llave oxidada. Del otro lado alguien respira.').
  opcion('Volver al vestíbulo', vestibulo).
  opcion('Acercarte al espíritu', final_liberacion).

escena(final_liberacion).
  requiere(medallon).
  texto('El medallón libera al espíritu. La casa guarda silencio por fin.').
  final('Descansa en paz').

escena(desvan).
  texto('El desván está lleno de polvo. La escalera se derrumba detrás de ti y ya no hay manera de volver ni de avanzar.').

escena(pasillo_espejos).
  texto('Cruzas un pasillo con espejos que no reflejan nada. Al final solo hay otra sala.').
  opcion('Avanzar a la sala de reflejos', sala_reflejos).

escena(sala_reflejos).
  texto('La sala es idéntica al pasillo. Los espejos te devuelven siempre la misma imagen. La única salida parece ser el pasillo del que vienes.').
  opcion('Volver al pasillo de espejos', pasillo_espejos).

escena(capilla_oculta).
  texto('Una capilla secreta bajo la casa, con un altar de piedra. Nadie sabe cómo llegar hasta ella.').
  final('La capilla olvidada').

escena(final_huida).
  texto('Sales corriendo de la casa y no vuelves jamás.').
  final('Una venta maldita').