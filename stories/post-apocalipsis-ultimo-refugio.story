% ==========================================================
% ÚLTIMO REFUGIO
% Genero: post-apocalipsis
% 13 escenas | 3 finales
% Objetos: agua, mapa, radio
% Cada recurso abre una etapa del viaje
% ==========================================================

escena(inicio).
  texto('Despiertas entre las ruinas de un supermercado. El mundo se acabó hace años y tú eres uno de los pocos que quedan. Una vieja radio crepita con una señal lejana. Fuera ves una gasolinera, la entrada al metro y una escalera hacia la azotea.').
  opcion('Cruzar hasta la gasolinera', gasolinera).
  opcion('Bajar al metro', metro).
  opcion('Subir a la azotea', azotea).

escena(gasolinera).
  texto('Los surtidores están oxidados y el techo caído. Bajo el mostrador aparece una caja de botellas de agua, aún selladas. Es el mayor tesoro que has visto en meses.').
  obtiene(agua).
  opcion('Volver al supermercado', inicio).
  opcion('Mirar en el taller abandonado', taller_abandonado).

escena(taller_abandonado).
  texto('En el taller hay un coche volcado y un viejo mecánico momificado sobre una silla. Nada útil, salvo una nota: La señal viene del norte, del refugio de las montañas.').
  opcion('Volver a la gasolinera', gasolinera).

escena(metro).
  texto('Los túneles del metro huelen a moho y a miedo. Se oyen pasos al fondo. La estación vieja está a unos metros, oscura pero tranquila.').
  opcion('Subir al supermercado', inicio).
  opcion('Avanzar hasta la estación vieja', estacion_vieja).

escena(estacion_vieja).
  texto('En el mapa de la pared, alguien dibujó con rotulador una ruta al norte hasta una cruz roja entre montañas. Lo arrancas con cuidado y lo guardas en el bolsillo.').
  obtiene(mapa).
  opcion('Volver al túnel', metro).

escena(azotea).
  texto('Desde la azotea ves el desierto extenderse hasta el horizonte. Entre la maleza de antenas rotas hay una radio portátil que aún funciona. Puede captar la señal que has oído en sueños.').
  obtiene(radio).
  opcion('Bajar al supermercado', inicio).
  opcion('Salir al desierto', desierto).

escena(desierto).
  requiere(agua).
  texto('El sol quema sin piedad. Con agua para unos días te atreves a salir. Al norte ves una torre de radio caída, al este el humo de un campamento y al oeste solo arena sin fin.').
  opcion('Volver a las ruinas', azotea).
  opcion('Caminar hacia la torre de radio', torre_radio).
  opcion('Acercarte al campamento de humo', campamento_saqueadores).
  opcion('Seguir caminando sin rumbo hacia el oeste', final_sed).

escena(torre_radio).
  requiere(radio).
  texto('Sintonizas la radio en la base de la torre. Entre estática oyes una voz: Aquí el Refugio Oasis. Si nos escuchas, sigue el río seco hasta la roca partida. Hay comida, agua y gente. Repetimos: hay gente.').
  opcion('Volver al desierto', desierto).
  opcion('Seguir la ruta marcada hacia las montañas', compuerta_refugio).

escena(compuerta_refugio).
  requiere(mapa).
  texto('El mapa te guía sin errores hasta una compuerta oculta entre dos rocas. Golpeas tres veces, como decía la voz. Un ojo te mira por una mirilla, la cerradura chasquea y alguien susurra: Pasa, rápido.').
  opcion('Volver a la torre', torre_radio).
  opcion('Cruzar la compuerta', final_refugio).

escena(campamento_saqueadores).
  texto('Un grupo de saqueadores te rodea con armas improvisadas. El líder sonríe: Hay sitio para uno más si traes algo de valor. Tu mochila los convence y el fuego te parece muy acogedor.').
  opcion('Volver al desierto', desierto).
  opcion('Unirte a los saqueadores', final_saqueadores).

escena(final_refugio).
  texto('Detrás de la compuerta hay luces, risas y olor a sopa caliente. Por primera vez en años, alguien te ofrece una silla. Mientras comes, comprendes que el mundo se acabó, pero la gente sigue ahí.').
  final('El último refugio').

escena(final_saqueadores).
  texto('Aprendes las reglas del campamento: tomar lo que se pueda y no hacer preguntas. Sobrevives, pero cada noche, cuando suena la radio, finges no oír la voz que habla de un refugio.').
  final('Ley del desierto').

escena(final_sed).
  texto('El agua se acaba al tercer día. El horizonte se ondula y te sientas a la sombra de una roca. La radio sigue crepitando junto a ti, repitiendo una voz que ya no entiendes.').
  final('Sed').