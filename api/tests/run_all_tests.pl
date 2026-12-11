:- encoding(utf8).
% Orquestador modular de pruebas para Logic Tale
% Ejecutar desde la raiz del repositorio con:
%   swipl -g run_tests -t halt api/test/run_all_tests.pl

:- use_module(library(plunit)).

:- load_files([
    'parser_tests.plt',
    'verifier_tests.plt',
    'engine_tests.plt',
    'catalog_tests.plt',
    'server_tests.plt'
], [if(changed)]).