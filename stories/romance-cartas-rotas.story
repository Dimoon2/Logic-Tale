% ==========================================================
% CARTAS ROTAS  (version con errores INTENCIONALES)
% Genero: romance
% Sirve para demostrar el verificador logico.
% Errores plantados:
%   1) Escena imposible de alcanzar  calle_lluvia (exige paraguas, que nunca se entrega)
%   2) Final imposible ............ final_reencuentro (exige direccion, que nunca se entrega)
%   3) Callejon sin salida ........ banco_parque (sin opciones y sin final)
%   4) Bucle inevitable ........... cafe_esquina <-> terraza
%   5) Referencia rota ............ inicio apunta a floreria (no declarada)
%   6) Escena inalcanzable ........ jardin_secreto (nadie apunta a ella)
% Unico final alcanzable: final_paz
% ==========================================================

escena(inicio).
  texto('Encuentras una carta de amor jamas entregada dentro de un libro viejo de la libreria donde trabajas.').
  obtiene(carta).
  opcion('Rebuscar en la trastienda', trastienda).
  opcion('Salir a la calle bajo la lluvia', calle_lluvia).
  opcion('Sentarte en el banco del parque', banco_parque).
  opcion('Entrar al cafe de la esquina', cafe_esquina).
  opcion('Visitar la floreria', floreria).
  opcion('Guardar la carta en su libro y olvidarla', final_paz).

escena(trastienda).
  texto('Solo hay cajas vacias y polvo. Ningun paraguas, ninguna pista.').
  opcion('Volver al mostrador', inicio).

escena(calle_lluvia).
  requiere(paraguas).
  texto('Abres el paraguas y sales a la lluvia. Se ve una casa antigua a lo lejos.').
  opcion('Volver a la libreria', inicio).
  opcion('Ir a la casa antigua', casa_antigua).

escena(casa_antigua).
  requiere(direccion).
  texto('Una mujer mayor abre la puerta y llora al ver el sobre.').
  opcion('Entregarle la carta', final_reencuentro).

escena(final_reencuentro).
  texto('La mujer lee la carta y sonrie entre lagrimas. El amor llega con veinte anos de retraso.').
  final('Veinte anos despues').

escena(banco_parque).
  texto('Te sientas bajo un olmo mojado. Escuchas la lluvia y te quedas pensando, sin saber a donde ir.').

escena(cafe_esquina).
  texto('El cafe esta lleno de gente que habla en voz baja. Una puerta lleva a la terraza.').
  opcion('Salir a la terraza', terraza).

escena(terraza).
  texto('La terraza es pequena y solo tiene una puerta: la del cafe del que vienes.').
  opcion('Volver al cafe', cafe_esquina).

escena(jardin_secreto).
  texto('Un jardin escondido tras la libreria, lleno de flores secas. Nadie ha entrado en anos.').
  final('El jardin olvidado').

escena(final_paz).
  texto('Cierras el libro y dejas la carta descansar. Algunas historias no son tuyas.').
  final('Algunas cartas se quedan en paz').
