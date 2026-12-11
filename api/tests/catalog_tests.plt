:- encoding(utf8).
:- use_module(library(plunit)).

:- begin_tests(catalog_suite).

:- use_module(library(lists)).
:- use_module('../src/catalog').
:- use_module('../src/parser').
:- use_module('../src/verifier').

test(catalog_lists_stories_with_required_metadata) :-
    list_stories(Stories),
    length(Stories, Count),
    assertion(Count >= 2),
    forall(member(S, Stories), (
        assertion(string(S.title)),
        assertion(string(S.genre)),
        assertion(string(S.description)),
        assertion(string(S.script)),
        assertion((S.has_errors == true ; S.has_errors == false))
    )).

test(catalog_all_stories_parse_and_verify_consistently) :-
    list_stories(Stories),
    forall(member(S, Stories), (
        parse_story(S.script, ParseRes),
        assertion(ParseRes == ok),
        verify_story(R),
        (   S.has_errors == false
        ->  assertion(R.unreachable_scenes == []),
            assertion(R.impossible_endings == []),
            assertion(R.dead_ends == []),
            assertion(R.inevitable_loops == []),
            assertion(R.broken_references == []),
            assertion(R.stats.reachable_endings > 0)
        ;   assertion(R.stats.health_score < 100)
        )
    )).

:- end_tests(catalog_suite).