:- encoding(utf8).
:- module(server, [
    start_server/0,
    start_server/1,
    stop_server/0,
    run_server/0
]).

:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_json)).
:- use_module(library(http/http_cors)).
:- use_module(library(http/http_files)).
:- use_module(library(http/http_header)).
:- use_module(library(settings)).

:- use_module(parser).
:- use_module(verifier).
:- use_module(engine).
:- use_module(catalog).

% habilita CORS globalmente 
:- set_setting(http:cors, [*]).

% rutas HTTP del servidor
:- http_handler(root(.),             handle_root,    []).
:- http_handler(root(historias),     handle_web,     [prefix]).
:- http_handler(root('api/health'),  handle_health,  []).
:- http_handler(root('api/stories'), handle_stories, []).
:- http_handler(root('api/analyze'), handle_analyze, []).
:- http_handler(root('api/advance'), handle_advance, []).
:- http_handler(root('api/hint'),    handle_hint,    []).

%  inicia el servidor en el puerto PORT o 8080 
start_server :-
    get_server_port(Port),
    start_server(Port).

%  inicia el servidor HTTP nativo de SWI-Prolog 
start_server(Port) :-
    http_server(http_dispatch, [port(Port)]),
    format('~n==============================================~n', []),
    format('  Logic Tale API (SWI-Prolog) activa~n', []),
    format('  API:      http://localhost:~w/api/health~n', [Port]),
    format('  Stories:  http://localhost:~w/api/stories~n', [Port]),
    format('  Web UI:   http://localhost:~w/historias/~n', [Port]),
    format('==============================================~n~n', []),
    flush_output.

%  detiene el servidor HTTP si esta activo.
stop_server :-
    get_server_port(Port),
    catch(http_stop_server(Port, []), _, true).

%  arranca el servidor y bloquea el hilo principal de forma pasiva hasta recibir 'quit'
run_server :-
    start_server,
    at_halt(stop_server),
    wait_for_shutdown.

wait_for_shutdown :-
    thread_get_message(Msg),
    (   Msg == quit
    ->  true
    ;   wait_for_shutdown
    ).

get_server_port(Port) :-
    (   getenv('PORT', PortAtom),
        atom_number(PortAtom, Port)
    ->  true
    ;   Port = 8080
    ).

% ============================================================================
% MANEJADORES DE RUTAS WEB Y API REST
% ============================================================================

handle_root(Request) :-
    http_redirect(moved, '/historias/', Request).

handle_web(Request) :-
    (   memberchk(path('/historias'), Request)
    ->  http_redirect(moved, '/historias/', Request)
    ;   find_web_dist(DistDir)
    ->  http_reply_from_files(DistDir, [indexes(['index.html'])], Request)
    ;   reply_json_dict(_{
            ok: false,
            message: "La interfaz compilada (web/dist) aun no existe. En desarrollo usa Vite en http://localhost:5173 o ejecuta 'npm run build' dentro de web/."
        }, [status(404)])
    ).

find_web_dist(Dir) :-
    (   exists_directory('web/dist')    -> Dir = 'web/dist'
    ;   exists_directory('../web/dist') -> Dir = '../web/dist'
    ;   fail
    ).

% GET /api/health
handle_health(Request) :-
    cors_enable(Request, [methods([get, options])]),
    (   memberchk(method(options), Request)
    ->  format('Content-type: text/plain~n~n')
    ;   reply_json_dict(_{
            ok: true,
            service: "logic-tale-api",
            engine: "SWI-Prolog"
        })
    ).

% GET /api/stories -> catalogo dinamico de stories/*.story
handle_stories(Request) :-
    cors_enable(Request, [methods([get, options])]),
    (   memberchk(method(options), Request)
    ->  format('Content-type: text/plain~n~n')
    ;   catch(
            (   list_stories(Stories),
                reply_json_dict(_{ok: true, stories: Stories})
            ),
            Error,
            reply_error(Error)
        )
    ).

% POST /api/analyze -> { "script": "..." }
handle_analyze(Request) :-
    cors_enable(Request, [methods([post, options])]),
    (   memberchk(method(options), Request)
    ->  format('Content-type: text/plain~n~n')
    ;   catch(
            process_analyze(Request),
            Error,
            reply_error(Error)
        )
    ).

process_analyze(Request) :-
    http_read_json_dict(Request, Body),
    (   get_dict(script, Body, Script)
    ->  with_mutex(story_kb, (
            parse_story(Script, ParseResult),
            (   ParseResult == ok
            ->  verify_story(Verification),
                start_game(InitialGame),
                Response = _{
                    ok: true,
                    verification: Verification,
                    game: InitialGame
                }
            ;   ParseResult = error(Msg),
                Response = _{
                    ok: false,
                    error: Msg
                }
            )
        )),
        reply_json_dict(Response)
    ;   reply_json_dict(_{
            ok: false,
            error: "Falta el campo 'script' en el cuerpo JSON."
        }, [status(400)])
    ).

% POST /api/advance -> { "scene": "...", "inventory": [...], "target": "...", ("script": "...") }
handle_advance(Request) :-
    cors_enable(Request, [methods([post, options])]),
    (   memberchk(method(options), Request)
    ->  format('Content-type: text/plain~n~n')
    ;   catch(
            process_advance(Request),
            Error,
            reply_error(Error)
        )
    ).

process_advance(Request) :-
    http_read_json_dict(Request, Body),
    (   get_dict(scene, Body, SceneRaw),
        get_dict(inventory, Body, InventoryRaw),
        get_dict(target, Body, TargetRaw)
    ->  to_atom_param(SceneRaw, Scene),
        to_atom_param(TargetRaw, Target),
        with_mutex(story_kb, (
            (   get_dict(script, Body, Script)
            ->  parse_story(Script, ParseRes)
            ;   ParseRes = ok
            ),
            (   ParseRes == ok
            ->  advance_game(Scene, InventoryRaw, Target, AdvResult),
                (   AdvResult = ok(NewGameState)
                ->  Response = _{ok: true, game: NewGameState}
                ;   AdvResult = error(Msg),
                    Response = _{ok: false, error: Msg}
                )
            ;   ParseRes = error(Msg),
                Response = _{ok: false, error: Msg}
            )
        )),
        reply_json_dict(Response)
    ;   reply_json_dict(_{
            ok: false,
            error: "Faltan campos requeridos ('scene', 'inventory', 'target')."
        }, [status(400)])
    ).

% POST /api/hint -> { "scene": "...", "inventory": [...], ("script": "...") }
handle_hint(Request) :-
    cors_enable(Request, [methods([post, options])]),
    (   memberchk(method(options), Request)
    ->  format('Content-type: text/plain~n~n')
    ;   catch(
            process_hint(Request),
            Error,
            reply_error(Error)
        )
    ).

process_hint(Request) :-
    http_read_json_dict(Request, Body),
    (   get_dict(scene, Body, SceneRaw),
        get_dict(inventory, Body, InventoryRaw)
    ->  to_atom_param(SceneRaw, Scene),
        with_mutex(story_kb, (
            (   get_dict(script, Body, Script)
            ->  parse_story(Script, ParseRes)
            ;   ParseRes = ok
            ),
            (   ParseRes == ok
            ->  compute_hint(Scene, InventoryRaw, Hint),
                Response = _{ok: true, hint: Hint}
            ;   ParseRes = error(Msg),
                Response = _{ok: false, error: Msg}
            )
        )),
        reply_json_dict(Response)
    ;   reply_json_dict(_{
            ok: false,
            error: "Faltan campos requeridos ('scene', 'inventory')."
        }, [status(400)])
    ).

to_atom_param(Val, Atom) :-
    (   atom(Val)   -> Atom = Val
    ;   string(Val) -> atom_string(Atom, Val)
    ).

reply_error(Error) :-
    message_to_string(Error, Msg),
    reply_json_dict(_{
        ok: false,
        error: Msg
    }, [status(400)]).