% ==========================================================
% CARTAS BAJO LA LLUVIA
% Genero: romance
% 11 escenas | 3 finales
% Objetos: carta, paraguas, direccion, flor_seca
% Final secreto: "Veinte años después" (requiere direccion y flor_seca)
% ==========================================================

escena(inicio).
  texto('Llueve sin parar sobre la librería Aurora, donde trabajas. Al abrir un viejo libro de poemas cae un sobre amarillento, sellado y jamás entregado. Lleva fecha de hace veinte años y un nombre: Inés Valverde.').
  obtiene(carta).
  opcion('Rebuscar en la trastienda', trastienda).
  opcion('Pedir ayuda al taller de restauración de al lado', taller).

escena(trastienda).
  texto('Entre cajas polvorientas encuentras un paraguas de lunares que nadie reclamó nunca. Parece pedirte que lo uses.').
  obtiene(paraguas).
  opcion('Volver al mostrador', inicio).
  opcion('Ir al taller de al lado', taller).

escena(taller).
  texto('Darío, el restaurador de libros, examina el sobre con una lupa. Reconoce el matasellos y te anota una dirección en la calle del Olmo. Sonríe un poco más de la cuenta al despedirte.').
  obtiene(direccion).
  opcion('Volver a la librería', inicio).
  opcion('Salir a la calle', calle_lluvia).

escena(calle_lluvia).
  requiere(paraguas).
  texto('Abres el paraguas de lunares y la ciudad se vuelve una acuarela gris. Desde aquí llegan el parque, la florería, el café de la esquina y la calle del Olmo.').
  opcion('Cruzar el parque', parque).
  opcion('Entrar a la florería', floreria).
  opcion('Buscar la casa de la calle del Olmo', casa_antigua).
  opcion('Volver al taller de Darío', taller).
  opcion('Regresar a la librería y devolver la carta a su libro', final_paz).

escena(parque).
  texto('Bajo un olmo mojado hay un banco con iniciales talladas: una I y una J dentro de un corazón torcido. Alguien lo cuidó durante años.').
  opcion('Volver a la calle', calle_lluvia).
  opcion('Seguir hasta la florería', floreria).

escena(floreria).
  texto('La florista guarda una flor seca prensada entre dos cristales. Dice que la reservó para quien algún día viniera con un sobre amarillento. Te la entrega sin cobrarte.').
  obtiene(flor_seca).
  opcion('Volver a la calle', calle_lluvia).
  opcion('Pasar por el parque', parque).
  opcion('Entrar al café de la esquina', cafe_esquina).

escena(cafe_esquina).
  texto('Darío está allí, empapado, con dos tazas humeantes sobre la mesa. Confiesa que te vio pasar con el paraguas de lunares y no pudo evitar seguirte. La carta de otros te hizo mirar a tu alrededor de verdad.').
  opcion('Sentarte con Darío y olvidar la carta por un rato', final_nuevo_amor).
  opcion('Volver a la lluvia', calle_lluvia).

escena(casa_antigua).
  requiere(direccion).
  texto('Una mujer mayor abre la puerta. Es Inés. Lee su nombre en el sobre y se le humedecen los ojos: jamás recibió esa carta. Dice que si tienes la flor que describe el texto, subas con ella al mirador.').
  opcion('Volver a la calle', calle_lluvia).
  opcion('Acompañar a Inés hasta el mirador', mirador).

escena(mirador).
  requiere(flor_seca).
  texto('Bajo el alero del mirador espera un hombre de cabello blanco con un libro de poemas igual al tuyo. Mira la flor seca y luego a Inés. Veinte años de silencio caben en un solo abrazo, y la lluvia, por fin, escampa.').
  final('Veinte años después').

escena(final_nuevo_amor).
  texto('Hablan hasta que cierran el café. Darío te presta su bufanda y tú le prestas el paraguas de lunares. La carta vuelve al libro, pero esa tarde empieza otra historia.').
  final('Un café y un comienzo').

escena(final_paz).
  texto('Cierras el libro con cuidado y lo devuelves a su estante. Algunas cartas pertenecen al pasado, y tú decides dejarlas descansar. Sales a respirar la lluvia con el corazón en calma.').
  final('Algunas cartas se quedan en paz').