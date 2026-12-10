% ==========================================================
% NEON Y DEUDA
% Genero: cyberpunk
% 13 escenas | 3 finales
% Objetos: contacto_mercado_negro, credencial_falsa, chip_robado
% Tienes 24 horas: hackear, negociar o huir
% ==========================================================

escena(inicio).
  texto('Tu apartamento en el distrito 9 zumba con la lluvia acida. Un mensaje parpadea en tu implante: la corporacion Arasaki te reclama cuatro millones de creditos. Tienes 24 horas antes de que envien a los cobradores.').
  opcion('Salir al callejon neon', callejon_neon).

escena(callejon_neon).
  texto('El callejon es un rio de luces, humo de fideos y anuncios holograficos. A un lado, el mercado negro. Al otro, un bar de hackers. Al fondo, la torre de Arasaki y la estacion del tren magnetico.').
  opcion('Volver a tu apartamento', inicio).
  opcion('Entrar al mercado negro', mercado_negro).
  opcion('Pasar por el bar ciber', bar_ciber).
  opcion('Acercarte a la torre de Arasaki', torre_lobby).
  opcion('Ir a la estacion del tren magnetico', estacion_tren).

escena(mercado_negro).
  texto('Entre puestos de ojos ciberneticos y baterias robadas, una vendedora con la mitad del rostro de metal te desliza una tarjeta: es su contacto, alguien que puede conseguir cualquier cosa por un favor.').
  obtiene(contacto_mercado_negro).
  opcion('Volver al callejon', callejon_neon).
  opcion('Visitar al falsificador', taller_falsificador).

escena(taller_falsificador).
  requiere(contacto_mercado_negro).
  texto('Al ver la tarjeta del contacto, el falsificador no hace preguntas. En diez minutos imprime una credencial de empleado de Arasaki tan buena que hasta tu foto sonrie.').
  obtiene(credencial_falsa).
  opcion('Volver al mercado negro', mercado_negro).
  opcion('Volver al callejon', callejon_neon).

escena(bar_ciber).
  texto('Un hacker con luces en los dedos te cuenta: en el piso de servidores de la torre hay un chip con los registros de deudas de Arasaki. Quien lo inserte en la terminal correcta puede borrar cualquier cifra.').
  opcion('Volver al callejon', callejon_neon).
  opcion('Ir al mercado negro', mercado_negro).

escena(torre_lobby).
  requiere(credencial_falsa).
  texto('El lector de la entrada parpadea en verde y las puertas se abren. El lobby es de marmol blanco y de vigilantes que no te miran. Ves el ascensor a servidores y la oficina de cobranza.').
  opcion('Salir al callejon', callejon_neon).
  opcion('Subir al piso de servidores', piso_servidores).
  opcion('Pedir audiencia en cobranza', sala_negociacion).

escena(piso_servidores).
  texto('Hileras de torres negras brillan con luz azul. En una consola central, protegido por un cristal, esta el chip de registros. Con el contacto adecuado, el cristal se abre y te lo llevas en el bolsillo.').
  obtiene(chip_robado).
  opcion('Volver al lobby', torre_lobby).
  opcion('Usar la terminal de deuda', terminal_deuda).

escena(terminal_deuda).
  requiere(chip_robado).
  texto('La terminal acepta el chip con un zumbido. Cuatro millones de creditos aparecen en pantalla, esperando una orden. Una alarma silenciosa cuenta atras mientras decides.').
  opcion('Volver a los servidores', piso_servidores).
  opcion('Borrar la deuda y salir corriendo', final_hackeo).

escena(sala_negociacion).
  requiere(contacto_mercado_negro).
  texto('El gerente de cobranza te mira desde un escritorio enorme. Tu contacto del mercado negro garantiza tu pago a plazos, y eso lo hace dudar. Parece dispuesto a escuchar una oferta.').
  opcion('Volver al lobby', torre_lobby).
  opcion('Aceptar una reestructuracion de la deuda', final_negociacion).

escena(estacion_tren).
  texto('El tren magnetico a las afueras sale en diez minutos. Fuera de la ciudad no hay deudas, pero tampoco hay nada mas. Tu implante vibra: un cobrador ya esta en camino.').
  opcion('Volver al callejon', callejon_neon).
  opcion('Subir al tren y desaparecer', final_huida).

escena(final_hackeo).
  texto('La deuda desaparece y las sirenas aullan. Cruzas los pasillos entre luces rojas y escapas por una cornisa. Ya no debes nada, pero ahora Arasaki sabe tu cara y nunca dejara de buscarte.').
  final('Deuda borrada, vida marcada').

escena(final_negociacion).
  texto('Firmas con huella dactilar. Pagaras durante veinte anos, con intereses que te quitaran el sueno, pero conservas tu nombre, tu casa y tu implante. A veces, la libertad cuesta menos de lo que parece.').
  final('Deuda reestructurada').

escena(final_huida).
  texto('El tren se aleja y las luces de neon se hacen pequenas. Dejas atras tu casa, tu nombre y tu deuda. En una ciudad sin cobradores, tu empiezas de cero, siempre mirando por encima del hombro.').
  final('Una nueva vida lejos del neon').
