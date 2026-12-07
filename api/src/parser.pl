:- module(parser, [
    parse_story/2,          % +Texto, -Resultado (ok | error(Mensaje))
    parse_story_file/2,     % +RutaArchivo, -Resultado
    clear_story/0,          % Limpia los hechos dinamicos en memoria
    scene/1,                % scene(IdEscena)
    scene_text/2,           % scene_text(IdEscena, TextoString)
    scene_option/3,         % scene_option(IdEscena, EtiquetaString, IdDestino)
    scene_requires/2,       % scene_requires(IdEscena, IdObjeto)
    scene_grants/2,         % scene_grants(IdEscena, IdObjeto)
    scene_ending/2          % scene_ending(IdEscena, TituloString)
]).

:- use_module(library(dcg/basics)).
:- use_module(library(readutil)).
:- use_module(library(lists)).

% Predicados dinamicos que conforman la base de conocimiento de la historia actual
:- dynamic scene/1.
:- dynamic scene_text/2.
:- dynamic scene_option/3.
:- dynamic scene_requires/2.
:- dynamic scene_grants/2.
:- dynamic scene_ending/2.

%! clear_story is det.
%  Elimina de memoria todos los hechos de la historia previamente cargada.
clear_story :-
    retractall(scene(_)),
    retractall(scene_text(_, _)),
    retractall(scene_option(_, _, _)),
    retractall(scene_requires(_, _)),
    retractall(scene_grants(_, _)),
    retractall(scene_ending(_, _)).

%! parse_story_file(+FilePath, -Result) is det.
%  Lee un archivo .story en UTF-8 y lo analiza con parse_story/2.
parse_story_file(FilePath, Result) :-
    (   exists_file(FilePath)
    ->  read_file_to_string(FilePath, Text, [encoding(utf8)]),
        parse_story(Text, Result)
    ;   format(string(Msg), "No se encontro el archivo: ~w", [FilePath]),
        Result = error(Msg)
    ).

%! parse_story(+Text, -Result) is det.
%  Analiza el texto completo del guion mediante DCG y carga los hechos dinamicos.
%  Result es 'ok' o 'error(Mensaje)'.
parse_story(Text, Result) :-
    clear_story,
    (   string(Text) -> Str = Text
    ;   atom(Text)   -> atom_string(Text, Str)
    ;   Result = error("El guion debe ser texto valido."), !
    ),
    string_codes(Str, Codes),
    phrase(statements(Stmts), Codes, Rest),
    phrase(skip_ws, Rest, FinalRest),
    (   FinalRest == []
    ->  validate_and_assert(Stmts, Result)
    ;   compute_error_location(Codes, FinalRest, Line, Snippet),
        format(string(Msg), "Error de sintaxis en la linea ~w cerca de: ~s", [Line, Snippet]),
        Result = error(Msg)
    ).

% ============================================================================
% GRAMATICA DCG DEL MINI-LENGUAJE
% ============================================================================

% Lista de instrucciones separadas por espacios o comentarios
statements([S|Ss]) -->
    skip_ws,
    statement(S),
    !,
    statements(Ss).
statements([]) -->
    skip_ws.

% Instrucciones permitidas (todas terminan en '.')
statement(stmt_scene(Id)) -->
    "escena", skip_ws, "(", skip_ws, identifier(Id), skip_ws, ")", skip_ws, ".".

statement(stmt_text(Text)) -->
    "texto", skip_ws, "(", skip_ws, quoted_string(Text), skip_ws, ")", skip_ws, ".".

statement(stmt_option(Label, Target)) -->
    "opcion", skip_ws, "(", skip_ws,
    quoted_string(Label), skip_ws, ",", skip_ws, identifier(Target),
    skip_ws, ")", skip_ws, ".".

statement(stmt_requires(Item)) -->
    "requiere", skip_ws, "(", skip_ws, identifier(Item), skip_ws, ")", skip_ws, ".".

statement(stmt_grants(Item)) -->
    "obtiene", skip_ws, "(", skip_ws, identifier(Item), skip_ws, ")", skip_ws, ".".

statement(stmt_ending(Title)) -->
    "final", skip_ws, "(", skip_ws, quoted_string(Title), skip_ws, ")", skip_ws, ".".

% Identificadores (atomos): inician con minuscula, seguidos de letras, digitos o '_'
identifier(Atom) -->
    [C], { is_ident_start(C) },
    ident_rest(Cs),
    { atom_codes(Atom, [C|Cs]) }.

ident_rest([C|Cs]) -->
    [C], { is_ident_char(C) },
    !,
    ident_rest(Cs).
ident_rest([]) --> [].

is_ident_start(C) :-
    C >= 0'a, C =< 0'z.

is_ident_char(C) :-
    (   C >= 0'a, C =< 0'z
    ;   C >= 0'A, C =< 0'Z
    ;   C >= 0'0, C =< 0'9
    ;   C =:= 0'_
    ).

% Cadenas entre comillas simples '...' o dobles "..." (soporta escapes \' y \")
quoted_string(Str) -->
    [Quote], { Quote =:= 0'\' ; Quote =:= 0'" },
    quoted_chars(Quote, Codes),
    { string_codes(Str, Codes) }.

quoted_chars(Quote, [C|Cs]) -->
    "\\", [C],
    !,
    quoted_chars(Quote, Cs).
quoted_chars(Quote, []) -->
    [Quote],
    !.
quoted_chars(Quote, [C|Cs]) -->
    [C],
    { C =\= 0'\n, C =\= 0'\r },
    quoted_chars(Quote, Cs).

% Espacios en blanco, saltos de linea y comentarios con '%'
skip_ws -->
    [C], { code_type(C, space) },
    !,
    skip_ws.
skip_ws -->
    "%",
    !,
    skip_line_comment,
    skip_ws.
skip_ws --> [].

skip_line_comment -->
    [C], { C =\= 0'\n },
    !,
    skip_line_comment.
skip_line_comment --> [].

% ============================================================================
% VALIDACION ESTRUCTURAL Y CARGA EN MEMORIA
% ============================================================================

validate_and_assert([], error("El guion esta vacio. Debes declarar al menos 'escena(inicio).'.")) :- !.
validate_and_assert(Stmts, Result) :-
    (   load_statements(Stmts, none, LoadResult)
    ->  (   LoadResult == ok
        ->  (   scene(inicio)
            ->  Result = ok
            ;   clear_story,
                Result = error("Falta la escena inicial obligatoria: escena(inicio).")
            )
        ;   clear_story,
            Result = LoadResult
        )
    ;   clear_story,
        Result = error("Error interno al cargar las instrucciones del guion.")
    ).

load_statements([], _, ok).
load_statements([stmt_scene(Id)|Rest], _, Result) :-
    !,
    (   scene(Id)
    ->  format(string(Msg), "La escena '~w' esta declarada mas de una vez.", [Id]),
        Result = error(Msg)
    ;   assertz(scene(Id)),
        load_statements(Rest, Id, Result)
    ).
load_statements([Stmt|_], none, error(Msg)) :-
    !,
    format(string(Msg), "La instruccion ~w aparece antes de declarar la primera escena.", [Stmt]).
load_statements([stmt_text(Text)|Rest], SceneId, Result) :-
    !,
    (   scene_text(SceneId, _)
    ->  format(string(Msg), "La escena '~w' tiene mas de una instruccion texto(...).", [SceneId]),
        Result = error(Msg)
    ;   assertz(scene_text(SceneId, Text)),
        load_statements(Rest, SceneId, Result)
    ).
load_statements([stmt_option(Label, Target)|Rest], SceneId, Result) :-
    !,
    assertz(scene_option(SceneId, Label, Target)),
    load_statements(Rest, SceneId, Result).
load_statements([stmt_requires(Item)|Rest], SceneId, Result) :-
    !,
    (   scene_requires(SceneId, Item)
    ->  true
    ;   assertz(scene_requires(SceneId, Item))
    ),
    load_statements(Rest, SceneId, Result).
load_statements([stmt_grants(Item)|Rest], SceneId, Result) :-
    !,
    (   scene_grants(SceneId, Item)
    ->  true
    ;   assertz(scene_grants(SceneId, Item))
    ),
    load_statements(Rest, SceneId, Result).
load_statements([stmt_ending(Title)|Rest], SceneId, Result) :-
    !,
    (   scene_ending(SceneId, _)
    ->  format(string(Msg), "La escena '~w' tiene mas de una instruccion final(...).", [SceneId]),
        Result = error(Msg)
    ;   assertz(scene_ending(SceneId, Title)),
        load_statements(Rest, SceneId, Result)
    ).

% Calcula la linea exacta y el fragmento de codigo donde fallo la DCG
compute_error_location(Codes, Rest, Line, Snippet) :-
    length(Codes, TotalLen),
    length(Rest, RestLen),
    PrefixLen is TotalLen - RestLen,
    length(Prefix, PrefixLen),
    append(Prefix, Rest, Codes),
    findall(1, member(0'\n, Prefix), Newlines),
    length(Newlines, N),
    Line is N + 1,
    take_until_newline(Rest, 60, SnippetCodes),
    string_codes(Snippet, SnippetCodes).

take_until_newline([], _, []) :- !.
take_until_newline(_, 0, []) :- !.
take_until_newline([C|_], _, []) :-
    ( C =:= 0'\n ; C =:= 0'\r ), !.
take_until_newline([C|Cs], Limit, [C|Out]) :-
    NextLimit is Limit - 1,
    take_until_newline(Cs, NextLimit, Out).