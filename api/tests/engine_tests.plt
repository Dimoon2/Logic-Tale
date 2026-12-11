:- encoding(utf8).
:- use_module(library(plunit)).

:- begin_tests(engine_suite).

:- use_module('../src/parser').
:- use_module('../src/engine').

test(engine_start_grants_item_in_inicio) :-
    parse_story("
        escena(inicio).
          texto('Inicio').
          obtiene(mapa).
          final('Fin').
    ", ok),
    start_game(S0),
    assertion(S0.inventory == [mapa]),
    assertion(S0.newly_obtained == [mapa]),
    assertion(S0.is_ending == true).

test(engine_locks_and_unlocks_by_inventory) :-
    parse_story("
        escena(inicio).
          texto('Inicio').
          opcion('Ir a sala', sala).
          opcion('Ir a tesoro', tesoro).
        escena(sala).
          texto('Sala').
          obtiene(llave).
          opcion('Volver', inicio).
        escena(tesoro).
          texto('Tesoro').
          requiere(llave).
          final('Ganaste').
    ", ok),
    start_game(S0),
    advance_game(inicio, S0.inventory, tesoro, error(_)),
    advance_game(inicio, S0.inventory, sala, ok(S1)),
    assertion(S1.inventory == [llave]),
    assertion(S1.newly_obtained == [llave]),
    advance_game(sala, S1.inventory, inicio, ok(S2)),
    advance_game(inicio, S2.inventory, tesoro, ok(S3)),
    assertion(S3.is_ending == true).

test(engine_revisit_does_not_duplicate_inventory) :-
    parse_story("
        escena(inicio).
          texto('Inicio').
          opcion('Ir', sala).
        escena(sala).
          texto('Sala').
          obtiene(llave).
          opcion('Volver', inicio).
    ", ok),
    start_game(S0),
    advance_game(inicio, S0.inventory, sala, ok(S1)),
    advance_game(sala, S1.inventory, inicio, ok(S2)),
    advance_game(inicio, S2.inventory, sala, ok(S3)),
    assertion(S3.inventory == [llave]),
    assertion(S3.newly_obtained == []).

test(engine_advance_error_cases) :-
    parse_story("
        escena(inicio).
          texto('Inicio').
          opcion('Rota', fantasma).
        escena(otra).
          texto('Otra').
          final('Fin').
    ", ok),
    advance_game(inexistente, [], otra, error(_)),
    advance_game(inicio, [], otra, error(_)),
    advance_game(inicio, [], fantasma, error(_)).

test(engine_hint_ok_and_adapts_with_inventory) :-
    parse_story("
        escena(inicio).
          texto('Inicio').
          opcion('Buscar llave', sala).
          opcion('Abrir puerta', tesoro).
        escena(sala).
          texto('Sala').
          obtiene(llave).
          opcion('Volver', inicio).
        escena(tesoro).
          texto('Tesoro').
          requiere(llave).
          final('Victoria').
    ", ok),
    compute_hint(inicio, [], H1),
    assertion(H1.status == "ok"),
    assertion(H1.next_target == sala),
    compute_hint(inicio, [llave], H2),
    assertion(H2.status == "ok"),
    assertion(H2.next_target == tesoro),
    assertion(H2.steps_remaining == 1).

test(engine_hint_ending_trapped_and_error) :-
    parse_story("
        escena(inicio).
          texto('Inicio').
          opcion('Caer', pozo).
          opcion('Ganar', fin).
        escena(pozo).
          texto('Pozo sin salida').
        escena(fin).
          texto('Fin').
          final('Victoria').
    ", ok),
    compute_hint(fin, [], HEnd),
    assertion(HEnd.status == "ending"),
    compute_hint(pozo, [], HTrap),
    assertion(HTrap.status == "trapped"),
    compute_hint(no_existe, [], HErr),
    assertion(HErr.status == "error").

:- end_tests(engine_suite).