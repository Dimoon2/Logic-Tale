:- encoding(utf8).

:- module(engine, [
    start_game/1,           % -GameStateDict
    evaluate_scene/3,       % +SceneId, +InventoryIn, -GameStateDict
    advance_game/4,         % +CurrentScene, +InventoryIn, +TargetScene, -Result
    compute_hint/3          % +CurrentScene, +InventoryIn, -HintDict
]).

:- use_module(library(lists)).
:- use_module(parser).
:- use_module(verifier).

%  inicia una nueva partida desde la escena 'inicio' con inventario vacio
start_game(GameState) :-
    evaluate_scene(inicio, [], GameState).

%  calcula el estado jugable de SceneId: aplica objetos obtenidos, verifica
%  si es un final y determina que opciones estan disponibles o bloqueadas.
evaluate_scene(SceneId, InventoryIn, GameState) :-
    scene(SceneId),
    normalize_inventory(InventoryIn, CleanInv),
    findall(Item, (
        scene_grants(SceneId, Item),
        \+ memberchk(Item, CleanInv)
    ), NewlyObtained),
    append(CleanInv, NewlyObtained, Combined),
    sort(Combined, UpdatedInv),
    ( scene_text(SceneId, Text) -> true ; Text = "" ),
    (   scene_ending(SceneId, EndingTitle)
    ->  IsEnding = true
    ;   IsEnding = false, EndingTitle = ""
    ),
    (   IsEnding == true
    ->  Options = []
    ;   collect_options(SceneId, UpdatedInv, Options)
    ),
    GameState = _{
        scene: SceneId,
        text: Text,
        inventory: UpdatedInv,
        newly_obtained: NewlyObtained,
        is_ending: IsEnding,
        ending_title: EndingTitle,
        options: Options
    }.

%  valida si desde CurrentScene con InventoryIn se puede avanzar a TargetScene
%  devuelve ok(NewGameState) o error(Mensaje)
advance_game(CurrentScene, InventoryIn, TargetScene, Result) :-
    (   \+ scene(CurrentScene)
    ->  Result = error("La escena actual no existe en la historia cargada.")
    ;   \+ scene_option(CurrentScene, _, TargetScene)
    ->  Result = error("La opcion seleccionada no pertenece a la escena actual.")
    ;   \+ scene(TargetScene)
    ->  format(string(Msg), "La escena destino '~w' no existe en el guion.", [TargetScene]),
        Result = error(Msg)
    ;   normalize_inventory(InventoryIn, CleanInv),
        findall(Req, (
            scene_requires(TargetScene, Req),
            \+ memberchk(Req, CleanInv)
        ), Missing),
        (   Missing \= []
        ->  atomic_list_concat(Missing, ', ', MissingStr),
            format(string(Msg), "No puedes entrar a '~w': falta '~w'.", [TargetScene, MissingStr]),
            Result = error(Msg)
        ;   evaluate_scene(TargetScene, CleanInv, NewState),
            Result = ok(NewState)
        )
    ).

%  calcula mediante BFS desde el estado actual la siguiente mejor decision
%  para alcanzar el final valido mas cercano
compute_hint(CurrentScene, InventoryIn, Hint) :-
    (   \+ scene(CurrentScene)
    ->  Hint = _{
            status: "error",
            message: "La escena actual no existe en la historia."
        }
    ;   scene_ending(CurrentScene, Title)
    ->  format(string(Msg), "Ya alcanzaste el final '~s'. Puedes reiniciar o explorar otra ruta.", [Title]),
        Hint = _{
            status: "ending",
            message: Msg
        }
    ;   normalize_inventory(InventoryIn, CleanInv),
        findall(Item, scene_grants(CurrentScene, Item), CurrentGrants),
        append(CleanInv, CurrentGrants, CombInv),
        sort(CombInv, EffectiveInv),
        StartState = state(CurrentScene, EffectiveInv),
        (   bfs_next_ending([hnode(StartState, [])], [StartState], Steps, EndScene, EndTitle),
            Steps = [hstep(Label, NextTarget)|_]
        ->  length(Steps, StepsRemaining),
            format(string(Msg),
                "Prueba elegir \"~s\" (estas a ~w paso(s) de \"~s\").",
                [Label, StepsRemaining, EndTitle]),
            Hint = _{
                status: "ok",
                next_target: NextTarget,
                option_label: Label,
                steps_remaining: StepsRemaining,
                ending_scene: EndScene,
                ending_title: EndTitle,
                message: Msg
            }
        ;   Hint = _{
                status: "trapped",
                message: "Desde aqui ya no hay ningun camino hacia un final valido. Prueba deshacer un paso o reiniciar."
            }
        )
    ).

bfs_next_ending([hnode(state(Scene, _), RevSteps)|_], _, Steps, Scene, Title) :-
    scene_ending(Scene, Title),
    RevSteps \= [],
    !,
    reverse(RevSteps, Steps).
bfs_next_ending([hnode(State, RevSteps)|Queue], Visited, Steps, EndScene, EndTitle) :-
    findall(hnode(NextState, [hstep(Label, To)|RevSteps]), (
        valid_transition(State, Label, NextState),
        NextState = state(To, _),
        \+ memberchk(NextState, Visited)
    ), RawChildren),
    dedup_hint_children(RawChildren, Visited, Children, NewVisited),
    append(Queue, Children, Queue1),
    bfs_next_ending(Queue1, NewVisited, Steps, EndScene, EndTitle).

dedup_hint_children([], Visited, [], Visited).
dedup_hint_children([hnode(S, Path)|Rest], Visited, Children, FinalVisited) :-
    (   memberchk(S, Visited)
    ->  dedup_hint_children(Rest, Visited, Children, FinalVisited)
    ;   Children = [hnode(S, Path)|MoreChildren],
        dedup_hint_children(Rest, [S|Visited], MoreChildren, FinalVisited)
    ).

% recopila las opciones de una escena 
collect_options(SceneId, Inventory, Options) :-
    findall(_{
        label: Label,
        target: Target,
        requires: Reqs,
        missing: Missing,
        available: Available
    }, (
        scene_option(SceneId, Label, Target),
        findall(R, scene_requires(Target, R), Reqs),
        findall(R, (member(R, Reqs), \+ memberchk(R, Inventory)), Missing),
        (   scene(Target), Missing == []
        ->  Available = true
        ;   Available = false
        )
    ), Options).

% normaliza la lista de inventario a atomos ordenados y unicos
normalize_inventory(ListIn, SortedAtoms) :-
    maplist(to_atom_safe, ListIn, Atoms),
    sort(Atoms, SortedAtoms).

to_atom_safe(X, X) :- atom(X), !.
to_atom_safe(X, A) :- string(X), !, atom_string(A, X).