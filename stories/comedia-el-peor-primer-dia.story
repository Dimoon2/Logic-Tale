% ==========================================================
% EL PEOR PRIMER DÍA DE TRABAJO
% Genero: comedia
% 12 escenas | 3 finales
% Objetos: gafete, cafe, informe
% ==========================================================

escena(inicio).
  texto('Es tu primer día en Sinergia Global S.A. La recepcionista te mira, suspira y dice: Ah, eres el nuevo. Qué lástima. Frente a ti hay una cocina diminuta, una sala de impresoras con luces sospechosas y un ascensor que huele a pescado.').
  opcion('Ir a la cocina de la oficina', cocina_oficina).
  opcion('Mirar la sala de impresoras', sala_impresoras).
  opcion('Subir en el ascensor', ascensor).

escena(cocina_oficina).
  texto('La cafetera te escupe un café humeante y una nota que dice: No toques esto. Lo tocaste. Ahora tienes un vaso enorme que ya se tambalea en tu mano.').
  obtiene(cafe).
  opcion('Volver a recepción', inicio).
  opcion('Buscar tu cubículo', cubiculo).

escena(cubiculo).
  texto('Tu cubículo tiene una silla rota y una planta que parece rencorosa. Debajo del escritorio hay un gafete pegado con cinta, con el nombre de otra persona, que dice ACCESO TOTAL.').
  obtiene(gafete).
  opcion('Ir a la cocina', cocina_oficina).
  opcion('Pasar a la sala de impresoras', sala_impresoras).

escena(sala_impresoras).
  texto('La impresora maldita cobra vida. Escupe doscientas páginas con tu nombre repetido, un gráfico de pastel con ojos y el título INFORME FINAL DE LA SINERGIA. No sabes qué es, pero parece importante.').
  obtiene(informe).
  opcion('Volver al cubículo', cubiculo).
  opcion('Volver a recepción', inicio).

escena(ascensor).
  texto('El ascensor suena con una música de saxofón. Tiene tres botones: Azotea, Pasillo Ejecutivo y uno cubierto de cinta que dice NO.').
  opcion('Volver a recepción', inicio).
  opcion('Subir a la azotea', azotea).
  opcion('Ir al pasillo ejecutivo', pasillo_ejecutivo).

escena(azotea).
  texto('Desde la azotea ves toda la ciudad. Un empleado fuma mirando el horizonte y te dice: Yo también llegué aquí con ilusiones. Junto a ti hay una antena enorme y un megáfono olvidado.').
  opcion('Bajar al ascensor', ascensor).
  opcion('Tomar el megáfono y gritar Renuncio con todas tus fuerzas', final_renuncia).

escena(pasillo_ejecutivo).
  requiere(gafete).
  texto('El gafete de acceso total abre la puerta con un pitido victorioso. La alfombra es tan gruesa que se come tus pasos. Al fondo hay una sala de juntas y la oficina del jefe, del que nadie ha visto la cara.').
  opcion('Volver al ascensor', ascensor).
  opcion('Entrar a la oficina del jefe', oficina_jefe).
  opcion('Entrar a la sala de juntas', sala_juntas).

escena(oficina_jefe).
  texto('La oficina del jefe tiene un sillón de cuero gigantesco, un cuadro de un halcón y ningún jefe. Parece que nadie ha entrado en meses. Se oye gente acercándose por el pasillo.').
  opcion('Salir al pasillo ejecutivo', pasillo_ejecutivo).
  opcion('Sentarte un segundo en el sillón del jefe con tu café', final_nuevo_jefe).

escena(sala_juntas).
  requiere(informe).
  texto('Los ejecutivos esperan en silencio. Levantas el informe de doscientas páginas y todos asienten con solemnidad. Alguien susurra: Visión. Otro anota: Disruptivo. Nadie sabe qué dice, pero les encanta.').
  opcion('Volver al pasillo ejecutivo', pasillo_ejecutivo).
  opcion('Presentar el informe con total seguridad', final_ascenso).

escena(final_ascenso).
  texto('Aplausos. Una ejecutiva te estrecha la mano y anuncia: Queda nombrado Director de Sinergia Estratégica, con oficina propia, estacionamiento y un sueldo que no entiendes. Tu primer día acaba con una promoción que nadie puede explicar.').
  final('Ascenso absurdo').

escena(final_renuncia).
  texto('Tu grito resuena por toda la ciudad. Desde abajo, la gente te aplaude. Los empleados del edificio salen a la calle uno por uno. Duraste exactamente cuatro horas, y ya eres leyenda en internet.').
  final('Renuncia épica').

escena(final_nuevo_jefe).
  texto('Justo cuando te sientas, entra todo el consejo de administración. Un hombre dice: El nuevo jefe, por fin. Tú intentas explicar, pero con el café en la mano y el sillón tan cómodo nadie te cree. Desde ese día, diriges la empresa sin saber cómo.').
  final('El nuevo jefe sin querer').