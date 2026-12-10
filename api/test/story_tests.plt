:- encoding(utf8).

:- begin_tests(logic_tale).

:- use_module('../src/parser').
:- use_module('../src/verifier').
:- use_module('../src/engine').
:- use_module('../src/catalog').

test(parse_empty_story) :-
    parse_story("", error(_)).

test(parse_missing_inicio) :-
    parse_story("escena(otra). final('Fin').", error(_)).

test(parse_duplicate_scene) :-
    parse_story("escena(inicio). escena(inicio).", error(_)).

test(parse_syntax_error_reports_line) :-
    parse_story("escena(inicio).\n  texto('Hola')\n  final('Fin').", error(Msg)),
    assertion(sub_string(Msg, _, _, _, "linea 2")).

test(verify_valid_adventure_has_no_anomalies) :-
    parse_story_file('stories/valid-adventure.story', ok),
    verify_story(R),
    assertion(R.unreachable_scenes == []),
    assertion(R.impossible_endings == []),
    assertion(R.dead_ends == []),
    assertion(R.inevitable_loops == []),
    assertion(R.broken_references == []),
    assertion(R.unused_items == []),
    assertion(R.unobtainable_items == []),
    assertion(R.stats.health_score == 100),
    length(R.solution_routes, NumRoutes),
    assertion(NumRoutes == 2).

test(verify_broken_adventure_detects_all_anomalies) :-
    parse_story_file('stories/broken-adventure.story', ok),
    verify_story(R),
    length(R.unreachable_scenes, U),
    length(R.impossible_endings, I),
    length(R.dead_ends, D),
    length(R.inevitable_loops, L),
    length(R.solution_routes, S),
    assertion(U == 1),
    assertion(I == 1),
    assertion(D == 1),
    assertion(L == 2),
    assertion(S == 1),
    assertion(R.stats.health_score < 100).

test(verify_broken_reference) :-
    parse_story("escena(inicio). texto('a'). opcion('Ir', fantasma).", ok),
    verify_story(R),
    length(R.broken_references, B),
    assertion(B == 1).

test(verify_safe_exploration_loop_is_allowed) :-
    parse_story("
        escena(inicio).
          texto('Inicio').
          opcion('Explorar', sala).
          opcion('Terminar', fin).
        escena(sala).
          texto('Sala').
          opcion('Volver', inicio).
        escena(fin).
          texto('Fin').
          final('Victoria').
    ", ok),
    verify_story(R),
    assertion(R.inevitable_loops == []),
    length(R.solution_routes, 1).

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
    advance_game(sala, S1.inventory, inicio, ok(S2)),
    advance_game(inicio, S2.inventory, tesoro, ok(S3)),
    assertion(S3.is_ending == true).

test(verify_unused_and_unobtainable_items) :-
    parse_story("
        escena(inicio).
          texto('Inicio').
          obtiene(moneda_inutil).
          opcion('Puerta', puerta).
          opcion('Fin', fin).
        escena(puerta).
          texto('Puerta').
          requiere(llave_fantasma).
          final('Imposible').
        escena(fin).
          texto('Fin').
          final('Normal').
    ", ok),
    verify_story(R),
    length(R.unused_items, U),
    length(R.unobtainable_items, M),
    assertion(U == 1),
    assertion(M == 1).

test(engine_computes_smart_hint) :-
    parse_story_file('stories/valid-adventure.story', ok),
    compute_hint(inicio, [], Hint),
    assertion(Hint.status == "ok"),
    assertion(Hint.next_target == playa).

test(catalog_lists_stories_directory) :-
    list_stories(Stories),
    assertion(Stories \= []).

:- end_tests(logic_tale).