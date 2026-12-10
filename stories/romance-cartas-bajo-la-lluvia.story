% ==========================================================
% CARTAS BAJO LA LLUVIA
% Genero: romance
% 11 escenas | 3 finales
% Objetos: carta, paraguas, direccion, flor_seca
% Final secreto: "Veinte anos despues" (requiere direccion y flor_seca)
% ==========================================================

escena(inicio).
  texto('Llueve sin parar sobre la libreria Aurora, donde trabajas. Al abrir un viejo libro de poemas cae un sobre amarillento, sellado y jamas entregado. Lleva fecha de hace veinte anos y un nombre: Ines Valverde.').
  obtiene(carta).
  opcion('Rebuscar en la trastienda', trastienda).
  opcion('Pedir ayuda al taller de restauracion de al lado', taller).

escena(trastienda).
  texto('Entre cajas polvorientas encuentras un paraguas de lunares que nadie reclamo nunca. Parece pedirte que lo uses.').
  obtiene(paraguas).
  opcion('Volver al mostrador', inicio).
  opcion('Ir al taller de al lado', taller).

escena(taller).
  texto('Dario, el restaurador de libros, examina el sobre con una lupa. Reconoce el matasellos y te anota una direccion en la calle del Olmo. Sonrie un poco mas de la cuenta al despedirte.').
  obtiene(direccion).
  opcion('Volver a la libreria', inicio).
  opcion('Salir a la calle', calle_lluvia).

escena(calle_lluvia).
  requiere(paraguas).
  texto('Abres el paraguas de lunares y la ciudad se vuelve una acuarela gris. Desde aqui llegan el parque, la floreria, el cafe de la esquina y la calle del Olmo.').
  opcion('Cruzar el parque', parque).
  opcion('Entrar a la floreria', floreria).
  opcion('Buscar la casa de la calle del Olmo', casa_antigua).
  opcion('Volver al taller de Dario', taller).
  opcion('Regresar a la libreria y devolver la carta a su libro', final_paz).

escena(parque).
  texto('Bajo un olmo mojado hay un banco con iniciales talladas: una I y una J dentro de un corazon torcido. Alguien lo cuido durante anos.').
  opcion('Volver a la calle', calle_lluvia).
  opcion('Seguir hasta la floreria', floreria).

escena(floreria).
  texto('La florista guarda una flor seca prensada entre dos cristales. Dice que la reservo para quien algun dia viniera con un sobre amarillento. Te la entrega sin cobrarte.').
  obtiene(flor_seca).
  opcion('Volver a la calle', calle_lluvia).
  opcion('Pasar por el parque', parque).
  opcion('Entrar al cafe de la esquina', cafe_esquina).

escena(cafe_esquina).
  texto('Dario esta alli, empapado, con dos tazas humeantes sobre la mesa. Confiesa que te vio pasar con el paraguas de lunares y no pudo evitar seguirte. La carta de otros te hizo mirar a tu alrededor de verdad.').
  opcion('Sentarte con Dario y olvidar la carta por un rato', final_nuevo_amor).
  opcion('Volver a la lluvia', calle_lluvia).

escena(casa_antigua).
  requiere(direccion).
  texto('Una mujer mayor abre la puerta. Es Ines. Lee su nombre en el sobre y se le humedecen los ojos: jamas recibio esa carta. Dice que si tienes la flor que describe el texto, subas con ella al mirador.').
  opcion('Volver a la calle', calle_lluvia).
  opcion('Acompanar a Ines hasta el mirador', mirador).

escena(mirador).
  requiere(flor_seca).
  texto('Bajo el alero del mirador espera un hombre de cabello blanco con un libro de poemas igual al tuyo. Mira la flor seca y luego a Ines. Veinte anos de silencio caben en un solo abrazo, y la lluvia, por fin, escampa.').
  final('Veinte anos despues').

escena(final_nuevo_amor).
  texto('Hablan hasta que cierran el cafe. Dario te presta su bufanda y tu le prestas el paraguas de lunares. La carta vuelve al libro, pero esa tarde empieza otra historia.').
  final('Un cafe y un comienzo').

escena(final_paz).
  texto('Cierras el libro con cuidado y lo devuelves a su estante. Algunas cartas pertenecen al pasado, y tu decides dejarlas descansar. Sales a respirar la lluvia con el corazon en calma.').
  final('Algunas cartas se quedan en paz').
