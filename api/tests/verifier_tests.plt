:- encoding(utf8).
:- use_module(library(plunit)).

:- begin_tests(verifier_suite).

:- use_module('../src/parser').
:- use_module('../src/verifier').

goal_is_scene(Target, state(Target, _)).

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
    assertion(R.stats.coverage_percent == 100),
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

test(verify_lasso_entry_into_inevitable_loop) :-
    parse_story("
        escena(inicio).
          texto('Inicio').
          opcion('Ir a antesala', antesala).
          opcion('Ir al final', fin).
        escena(antesala).
          texto('Antesala').
          opcion('Entrar al ciclo', ciclo_a).
        escena(ciclo_a).
          texto('Ciclo A').
          opcion('Seguir', ciclo_b).
        escena(ciclo_b).
          texto('Ciclo B').
          opcion('Volver', ciclo_a).
        escena(fin).
          texto('Fin').
          final('Salida').
    ", ok),
    verify_story(R),
    length(R.inevitable_loops, L),
    assertion(L == 3).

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

test(verify_narrative_warnings_missing_text_and_ending_with_options) :-
    parse_story("
        escena(inicio).
          opcion('Ir', fin).
        escena(fin).
          texto('Fin').
          opcion('Extra ignorada', inicio).
          final('Final').
    ", ok),
    verify_story(R),
    length(R.warnings, W),
    assertion(W == 2),
    assertion(\+ valid_transition(state(fin, []), _, _)).

test(verify_health_score_never_negative) :-
    parse_story("
        escena(inicio).
          opcion('A', a). opcion('B', b). opcion('C', c).
          opcion('D', d). opcion('E', e). opcion('F', f).
          opcion('Rota', no_existe).
        escena(a).
        escena(b).
        escena(c).
        escena(d).
        escena(e).
        escena(f).
        escena(inalcanzable). final('Imp').
    ", ok),
    verify_story(R),
    assertion(R.stats.health_score >= 0).

test(verify_meta_predicate_bfs_find_path) :-
    parse_story("
        escena(inicio).
          texto('Inicio').
          opcion('Paso 1', medio).
        escena(medio).
          texto('Medio').
          opcion('Paso 2', meta).
        escena(meta).
          texto('Meta').
          final('Fin').
    ", ok),
    once(bfs_find_path(state(inicio, []), goal_is_scene(meta), Steps, End)),
    assertion(End == state(meta, [])),
    length(Steps, Len),
    assertion(Len == 2),
    assertion(\+ bfs_find_path(state(inicio, []), goal_is_scene(inexistente), _, _)).

:- end_tests(verifier_suite).