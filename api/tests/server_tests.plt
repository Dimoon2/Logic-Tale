:- encoding(utf8).
:- use_module(library(plunit)).

:- begin_tests(server_suite, [
    setup(start_test_server),
    cleanup(stop_test_server)
]).

:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_open)).
:- use_module(library(http/http_json)).
:- use_module(library(http/json)).
:- use_module('../src/server').

test_port(18081).

start_test_server :-
    test_port(Port),
    server:start_server(Port).

stop_test_server :-
    test_port(Port),
    catch(http_stop_server(Port, []), _, true).

http_get_json(Path, Code, Reply) :-
    test_port(Port),
    format(atom(URL), 'http://127.0.0.1:~w~w', [Port, Path]),
    setup_call_cleanup(
        http_open(URL, In, [status_code(Code)]),
        json_read_dict(In, Reply),
        close(In)
    ).

http_post_json(Path, BodyDict, Code, Reply) :-
    test_port(Port),
    format(atom(URL), 'http://127.0.0.1:~w~w', [Port, Path]),
    setup_call_cleanup(
        http_open(URL, In, [
            method(post),
            post(json(BodyDict)),
            status_code(Code)
        ]),
        json_read_dict(In, Reply),
        close(In)
    ).

test(server_health_endpoint) :-
    http_get_json('/api/health', Code, Reply),
    assertion(Code == 200),
    assertion(Reply.ok == true),
    assertion(Reply.engine == "SWI-Prolog").

test(server_stories_endpoint) :-
    http_get_json('/api/stories', Code, Reply),
    assertion(Code == 200),
    assertion(Reply.ok == true),
    assertion(Reply.stories \= []).

test(server_analyze_valid_syntax_error_and_bad_request) :-
    http_post_json('/api/analyze', _{
        script: "escena(inicio). texto('Hola'). final('Fin')."
    }, C1, R1),
    assertion(C1 == 200),
    assertion(R1.ok == true),
    assertion(R1.game.scene == "inicio"),
    assertion(R1.verification.stats.health_score == 100),

    http_post_json('/api/analyze', _{
        script: "escena(inicio). texto('Sin punto')"
    }, C2, R2),
    assertion(C2 == 200),
    assertion(R2.ok == false),
    assertion(string(R2.error)),

    http_post_json('/api/analyze', _{otro: 123}, C3, R3),
    assertion(C3 == 400),
    assertion(R3.ok == false).

test(server_advance_and_hint_flow) :-
    Script = "
        escena(inicio).
          texto('Inicio').
          opcion('Ir a sala', sala).
          opcion('Abrir tesoro', tesoro).
        escena(sala).
          texto('Sala').
          obtiene(llave).
          opcion('Volver', inicio).
        escena(tesoro).
          texto('Tesoro').
          requiere(llave).
          final('Ganaste').
    ",
    http_post_json('/api/analyze', _{script: Script}, C0, R0),
    assertion(C0 == 200),
    assertion(R0.ok == true),

    http_post_json('/api/hint', _{
        scene: "inicio",
        inventory: [],
        script: Script
    }, CH, RH),
    assertion(CH == 200),
    assertion(RH.ok == true),
    assertion(RH.hint.status == "ok"),
    assertion(RH.hint.next_target == "sala"),

    http_post_json('/api/advance', _{
        scene: "inicio",
        inventory: [],
        target: "tesoro",
        script: Script
    }, CB, RB),
    assertion(CB == 200),
    assertion(RB.ok == false),

    http_post_json('/api/advance', _{
        scene: "inicio",
        inventory: [],
        target: "sala",
        script: Script
    }, CA, RA),
    assertion(CA == 200),
    assertion(RA.ok == true),
    assertion(RA.game.scene == "sala"),
    assertion(RA.game.inventory == ["llave"]).

test(server_cors_preflight_options) :-
    test_port(Port),
    format(atom(URL), 'http://127.0.0.1:~w/api/analyze', [Port]),
    setup_call_cleanup(
        http_open(URL, In, [
            method(options),
            request_header('Origin'='http://localhost:5173'),
            request_header('Access-Control-Request-Method'='POST'),
            header(access_control_allow_origin, AllowOrigin),
            status_code(Code)
        ]),
        read_string(In, _, _),
        close(In)
    ),
    assertion(Code == 200),
    assertion(AllowOrigin == '*').

:- end_tests(server_suite).