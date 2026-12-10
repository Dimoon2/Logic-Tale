% ==========================================================
% LA CASA DE LOS VALDÉS
% Genero: horror
% 15 escenas | 3 finales
% Objetos: vela, llave_oxidada, medallon, diario
% Final secreto: "Descansa en paz" (requiere diario y medallon)
% ==========================================================

escena(inicio).
  texto('Heredas la casa de tu abuela Elvira, una mansión en las afueras. El notario te dio una sola noche para decidir si la vendes. Al cruzar el umbral las luces parpadean y la puerta se cierra sola a tus espaldas.').
  opcion('Avanzar hacia el vestíbulo', vestibulo).

escena(vestibulo).
  texto('El vestíbulo huele a humedad y a flores marchitas. Hay una puerta a la cocina, un salón con chimenea, una escalera que cruje, una puerta baja que desciende al sótano y, detrás de ti, la salida.').
  opcion('Ir a la cocina', cocina).
  opcion('Entrar al salón', salon).
  opcion('Subir la escalera', escalera).
  opcion('Bajar hacia la puerta del sótano', puerta_sotano).
  opcion('Intentar salir por la puerta principal', final_huida).

escena(cocina).
  texto('En un cajón encuentras una vela gruesa y una caja de cerillas. Todo lo demás está cubierto de telarañas.').
  obtiene(vela).
  opcion('Volver al vestíbulo', vestibulo).
  opcion('Mirar en la despensa', despensa).

escena(despensa).
  texto('Tras unos frascos de conserva cuelga de un clavo una llave oxidada con una E grabada. En el fondo, algo se mueve entre las sombras.').
  obtiene(llave_oxidada).
  opcion('Salir de la despensa', cocina).

escena(salon).
  texto('Un retrato de tu abuela te sigue con la mirada. La chimenea está fría, pero un susurro repite tu nombre una y otra vez.').
  opcion('Volver al vestíbulo', vestibulo).
  opcion('Entrar a la biblioteca', biblioteca).

escena(biblioteca).
  requiere(vela).
  texto('A la luz de la vela ves estantes hasta el techo. Sobre un atril descansa el diario de tu abuela, abierto en una página marcada: Ritual para liberar a quien no descansa.').
  obtiene(diario).
  opcion('Volver al salón', salon).
  opcion('Subir al pasillo superior', pasillo).

escena(escalera).
  texto('Los escalones gimen bajo tus pies. Arriba, una sombra cruza el pasillo y desaparece tras una puerta.').
  opcion('Bajar al vestíbulo', vestibulo).
  opcion('Llegar al pasillo superior', pasillo).

escena(pasillo).
  texto('El pasillo tiene un espejo que no refleja nada y dos puertas: una lleva a la biblioteca, la otra al dormitorio de tu abuela y está cerrada con llave.').
  opcion('Bajar por la escalera', escalera).
  opcion('Entrar a la biblioteca', biblioteca).
  opcion('Abrir el dormitorio de tu abuela', dormitorio).

escena(dormitorio).
  requiere(llave_oxidada).
  texto('La llave gira con un chasquido. La cama sigue hecha, como si esperara a alguien. En la mesilla, un medallón de plata late tibio como si tuviera corazón.').
  obtiene(medallon).
  opcion('Volver al pasillo', pasillo).

escena(puerta_sotano).
  requiere(vela).
  texto('Con la llama temblando bajas hasta una puerta de hierro. Del otro lado llega una respiración lenta, casi paciente.').
  opcion('Subir de nuevo al vestíbulo', vestibulo).
  opcion('Empujar la puerta y entrar al sótano', sotano).

escena(sotano).
  texto('Un círculo de sal medio borrado rodea una figura pálida: el espíritu atado a la casa. Te mira con ojos vacíos y extiende una mano helada hacia ti.').
  opcion('Retroceder y subir corriendo', puerta_sotano).
  opcion('Prepararte para el ritual del diario', ritual).
  opcion('Acercarte con las manos vacías y tomar su mano', final_atrapado).

escena(ritual).
  requiere(diario).
  texto('Recitas las palabras del diario. El aire se espesa y la figura tiembla, esperando algo más: un objeto de la familia que sirva de ancla para su alma.').
  opcion('Retroceder al círculo de sal', sotano).
  opcion('Ofrecer el ancla para liberarla', final_liberacion).

escena(final_liberacion).
  requiere(medallon).
  texto('El medallón se enciende en tu mano. La figura sonríe, por primera vez como tu abuela, y se deshace en luz. La casa suspira y por fin guarda silencio. Al amanecer, no quieres venderla.').
  final('Descansa en paz').

escena(final_atrapado).
  texto('Sus dedos se cierran sobre los tuyos. Sientes que el frío sube por tu brazo. La puerta del sótano se cierra y la casa ya tiene a alguien nuevo que no puede irse.').
  final('Atrapado en los Valdés').

escena(final_huida).
  texto('Fuerzas la puerta y sales al jardín sin mirar atrás. Vendes la casa al día siguiente por una miseria. Pero el nuevo dueño nunca dura más de una noche, y a ti, a veces, también te susurran el nombre.').
  final('Una venta maldita').