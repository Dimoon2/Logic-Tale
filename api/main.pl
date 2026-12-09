% punto de entrada principal de HTTP de Logic Tale
% ejecutar con: swipl api/main.pl

:- use_module('src/server').

:- initialization(run_server, main).