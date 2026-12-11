:- encoding(utf8).
:- use_module(library(plunit)).

:- begin_tests(parser_suite).

:- use_module('../src/parser').

test(parse_empty_story) :-
    parse_story("", error(_)).

test(parse_comments_only) :-
    parse_story("% comentario inicial\n  % otro comentario\n", error(_)).

test(parse_missing_inicio) :-
    parse_story("escena(otra). texto('Hola'). final('Fin').", error(_)).

test(parse_duplicate_scene) :-
    parse_story("escena(inicio). escena(inicio).", error(_)).

test(parse_directive_before_scene) :-
    parse_story("texto('Suelto'). escena(inicio).", error(_)).

test(parse_duplicate_text_in_scene) :-
    parse_story("escena(inicio). texto('Uno'). texto('Dos').", error(_)).

test(parse_duplicate_final_in_scene) :-
    parse_story("escena(inicio). final('Uno'). final('Dos').", error(_)).

test(parse_syntax_error_reports_exact_line) :-
    parse_story("escena(inicio).\n  texto('Hola')\n  final('Fin').", error(Msg)),
    assertion(sub_string(Msg, _, _, _, "linea 2")).

test(parse_double_quotes_escaped_quotes_and_utf8) :-
    parse_story(
        "escena(inicio).\n  % con tildes\n  texto(\"El niño dijo \\\"hola\\\" con énfasis.\").\n  final('Fin\\'s').",
        ok
    ),
    once(scene_text(inicio, Text)),
    assertion(sub_string(Text, _, _, _, "niño")),
    assertion(sub_string(Text, _, _, _, "énfasis")).

test(parse_nonexistent_file_returns_error) :-
    parse_story_file('stories/archivo_que_no_existe.story', error(_)).

test(clear_story_removes_all_facts) :-
    parse_story("escena(inicio). texto('Hola').", ok),
    assertion(scene(inicio)),
    clear_story,
    assertion(\+ scene(_)),
    assertion(\+ scene_text(_, _)).

:- end_tests(parser_suite).