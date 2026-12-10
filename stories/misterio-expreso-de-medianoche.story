% ==========================================================
% ASESINATO EN EL EXPRESO DE MEDIANOCHE
% Genero: misterio
% 13 escenas | 3 finales
% Objetos (pistas): huella, panuelo_iniciales, billete_falso, testimonio_camarero
% Final correcto: "El culpable al descubierto" (requiere las 4 pistas)
% ==========================================================

escena(inicio).
  texto('El Expreso de Medianoche avanza entre la niebla. Un grito te sacó del sueño: el banquero Ambrosio Ferrer yace muerto en su compartimento. Eres el único detective a bordo y el tren no parará hasta la próxima estación.').
  opcion('Examinar el compartimento de la víctima', compartimento_victima).
  opcion('Salir al pasillo del vagón', pasillo).

escena(compartimento_victima).
  texto('La ventana está entreabierta y en el cristal ves una huella parcial, hecha con un guante manchado de tinta. Nadie más ha entrado desde el crimen.').
  obtiene(huella).
  opcion('Salir al pasillo', pasillo).

escena(pasillo).
  texto('El pasillo está lleno de miradas nerviosas. Ves el vagón comedor, el compartimento de la condesa, el vagón de equipaje y, al fondo, el salón donde podrías reunir a los sospechosos.').
  opcion('Volver al compartimento de la víctima', compartimento_victima).
  opcion('Ir al vagón comedor', vagon_comedor).
  opcion('Llamar a la puerta de la condesa', compartimento_condesa).
  opcion('Entrar al vagón de equipaje', vagon_equipaje).
  opcion('Reunir a todos en el salón', salon_deduccion).
  opcion('Acusar al mayor Hargrove sin más pruebas', final_error).
  opcion('Esperar a que el tren llegue a la estación', estacion_nocturna).

escena(vagon_comedor).
  texto('El camarero seca copas con las manos temblando. Confiesa que vio a alguien salir del compartimento de la víctima con un guante manchado y que, poco antes, discutieron por dinero.').
  obtiene(testimonio_camarero).
  opcion('Volver al pasillo', pasillo).

escena(compartimento_condesa).
  texto('La condesa está pálida. Entre los cojines ves un pañuelo de seda bordado con las iniciales E.V. Ella jura que no es suyo y se aparta con prisa.').
  obtiene(panuelo_iniciales).
  opcion('Volver al pasillo', pasillo).

escena(vagon_equipaje).
  texto('Detrás de un baúl del banquero hay un billete de primera clase que parece auténtico, pero la tinta se corre con el dedo. Alguien viajaba con una identidad falsa.').
  obtiene(billete_falso).
  opcion('Volver al pasillo', pasillo).

escena(salon_deduccion).
  requiere(huella).
  texto('Los sospechosos se sientan en silencio. Muestras la huella del cristal: el guante manchado de tinta. Alguien carraspea. Ahora debes demostrar de quién es.').
  opcion('Volver al pasillo', pasillo).
  opcion('Mostrar el pañuelo de seda', mesa_pruebas).

escena(mesa_pruebas).
  requiere(panuelo_iniciales).
  texto('Las iniciales E.V. cruzan el salón como un rayo. Dos personas se miran. Una de ellas se tensa: solo una usa tinta en los guantes por su oficio.').
  opcion('Volver a la huella', salon_deduccion).
  opcion('Exponer el billete falso', careo).

escena(careo).
  requiere(billete_falso).
  texto('Dejas el billete sobre la mesa. El nombre falso coincide con las iniciales del pañuelo: Eduardo Valcarce, el secretario del banquero. Se le quiebra la voz. Solo falta una prueba para cerrar el caso.').
  opcion('Volver a las pruebas', mesa_pruebas).
  opcion('Citar el testimonio del camarero', final_culpable).

escena(final_culpable).
  requiere(testimonio_camarero).
  texto('El camarero confirma que vio salir al secretario con el guante manchado. Eduardo Valcarce se derrumba y confiesa: Ferrer iba a denunciar su desfalco. Cuando el tren llega a la estación, la policía espera en el andén.').
  final('El culpable al descubierto').

escena(final_error).
  texto('Señalas al mayor Hargrove ante todos. El hombre se queda mudo y la policía lo detiene al llegar. Semanas después se demuestra su inocencia, pero el verdadero asesino ya está muy lejos.').
  final('La acusación equivocada').

escena(estacion_nocturna).
  texto('El tren se detiene en un andén desierto. Los pasajeros empiezan a bajar con prisa, maletas en mano. Entre la niebla, nadie vigila a quien se aleja demasiado rápido.').
  opcion('Volver al tren y seguir investigando', pasillo).
  opcion('Dejar que todos bajen sin hacer nada', final_escapa).

escena(final_escapa).
  texto('El tren reanuda su marcha vacío de sospechosos. Alguien, entre la niebla, sonríe y desaparece. El caso se archiva y tu nombre queda manchado por no haber hecho nada.').
  final('El asesino escapa').