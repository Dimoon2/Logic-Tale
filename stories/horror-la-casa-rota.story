% ==========================================================
% LA CASA ROTA  (version con errores INTENCIONALES)
% Genero: horror
% Sirve para demostrar el verificador logico.
% Errores plantados:
%   1) Escena inalcanzable ........ capilla_oculta (nadie apunta a ella)
%   2) Final imposible ............ final_liberacion (exige medallon, que nunca se entrega)
%   3) Escena imposible de alcanzar  sotano (exige llave_oxidada, que nunca se entrega)
%   4) Callejon sin salida ........ desvan (sin opciones y sin final)
%   5) Bucle inevitable ........... pasillo_espejos <-> sala_reflejos
%   6) Referencia rota ............ vestibulo apunta a jardin_trasero (no declarada)
% Unico final alcanzable: final_huida
% ==========================================================

escena(inicio).
  texto('Heredas una casa abandonada. Al entrar, la puerta se cierra sola y las luces parpadean.').
  opcion('Entrar al vestibulo', vestibulo).
  opcion('Ir a la cocina', cocina).

escena(vestibulo).
  texto('Un vestibulo helado con cinco puertas. Una lleva al sotano, otra a un pasillo de espejos, otra al desvan y otra a un jardin.').
  opcion('Volver al inicio', inicio).
  opcion('Entrar a la biblioteca', biblioteca).
  opcion('Bajar al sotano', sotano).
  opcion('Cruzar el pasillo de espejos', pasillo_espejos).
  opcion('Subir al desvan', desvan).
  opcion('Salir al jardin trasero', jardin_trasero).
  opcion('Huir por la puerta principal', final_huida).

escena(cocina).
  texto('Encuentras una vela en un cajon.').
  obtiene(vela).
  opcion('Volver al vestibulo', vestibulo).

escena(biblioteca).
  requiere(vela).
  texto('Con la vela ves un diario de tu abuela sobre un atril.').
  obtiene(diario).
  opcion('Volver al vestibulo', vestibulo).

escena(sotano).
  requiere(llave_oxidada).
  texto('La puerta del sotano esta cerrada con una llave oxidada. Del otro lado alguien respira.').
  opcion('Volver al vestibulo', vestibulo).
  opcion('Acercarte al espiritu', final_liberacion).

escena(final_liberacion).
  requiere(medallon).
  texto('El medallon libera al espiritu. La casa guarda silencio por fin.').
  final('Descansa en paz').

escena(desvan).
  texto('El desvan esta lleno de polvo. La escalera se derrumba detras de ti y ya no hay manera de volver ni de avanzar.').

escena(pasillo_espejos).
  texto('Cruzas un pasillo con espejos que no reflejan nada. Al final solo hay otra sala.').
  opcion('Avanzar a la sala de reflejos', sala_reflejos).

escena(sala_reflejos).
  texto('La sala es identica al pasillo. Los espejos te devuelven siempre la misma imagen. La unica salida parece ser el pasillo del que vienes.').
  opcion('Volver al pasillo de espejos', pasillo_espejos).

escena(capilla_oculta).
  texto('Una capilla secreta bajo la casa, con un altar de piedra. Nadie sabe como llegar hasta ella.').
  final('La capilla olvidada').

escena(final_huida).
  texto('Sales corriendo de la casa y no vuelves jamas.').
  final('Una venta maldita').
