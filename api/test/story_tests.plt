:- begin_tests(logic_tale).

:- use_module('../src/parser').
:- use_module('../src/verifier').
:- use_module('../src/engine').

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
    assertion(S == 1).

test(verify_broken_reference) :-
    parse_story("escena(inicio). opcion('Ir', fantasma).", ok),
    verify_story(R),
    length(R.broken_references, B),
    assertion(B == 1).

test(verify_safe_exploration_loop_is_allowed) :-
    parse_story("
        escena(inicio).
          opcion('Explorar', sala).
          opcion('Terminar', fin).
        escena(sala).
          opcion('Volver', inicio).
        escena(fin).
          final('Victoria').
    ", ok),
    verify_story(R),
    assertion(R.inevitable_loops == []),
    length(R.solution_routes, 1).

test(engine_locks_and_unlocks_by_inventory) :-
    parse_story("
        escena(inicio).
          opcion('Ir a sala', sala).
          opcion('Ir a tesoro', tesoro).
        escena(sala).
          obtiene(llave).
          opcion('Volver', inicio).
        escena(tesoro).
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

:- end_tests(logic_tale).