:- encoding(utf8).
:- module(verifier, [
    verify_story/1,             % -ReportDict
    reachable_states/1,         % -States
    valid_transition/3,         % +State, -Label, -NextState
    bfs_find_path/4             % +StartState, :GoalPred, -Steps, -EndState
]).

:- use_module(library(lists)).
:- use_module(parser).

:- meta_predicate bfs_find_path(+, 1, -, -).

%  <-- ejecuta la auditoria logica completa sobre la historia cargada en parser
%  --> devuelve un diccionario con anomalias, advertencias, estadisticas, rutas y grafo
verify_story(Report) :-
    reachable_states(Reachable),
    find_impossible_endings(Reachable, ImpossibleEndings),
    find_unreachable_scenes(Reachable, ImpossibleEndings, UnreachableScenes),
    find_dead_ends(DeadEnds),
    find_inevitable_loops(Reachable, InevitableLoops),
    find_broken_references(BrokenRefs),
    find_unused_items(UnusedItems),
    find_unobtainable_items(UnobtainableItems),
    find_narrative_warnings(Warnings),
    find_solution_routes(Reachable, Routes),
    compute_story_stats(
        Reachable,
        UnreachableScenes,
        ImpossibleEndings,
        DeadEnds,
        InevitableLoops,
        BrokenRefs,
        UnusedItems,
        UnobtainableItems,
        Warnings,
        Routes,
        Stats
    ),
    build_visual_graph(UnreachableScenes, ImpossibleEndings, DeadEnds, InevitableLoops, Graph),
    Report = _{
        unreachable_scenes: UnreachableScenes,
        impossible_endings: ImpossibleEndings,
        dead_ends: DeadEnds,
        inevitable_loops: InevitableLoops,
        broken_references: BrokenRefs,
        unused_items: UnusedItems,
        unobtainable_items: UnobtainableItems,
        warnings: Warnings,
        stats: Stats,
        solution_routes: Routes,
        graph: Graph
    }.

% ============================================================================
% ESPACIO DE ESTADOS Y TRANSICIONES: state(EscenaActual, InventarioOrdenado)
% ============================================================================

%  construye el estado inicial en 'inicio' con los objetos otorgados alli
initial_state(state(inicio, InitInv)) :-
    scene_inventory_after(inicio, [], InitInv).

%  agrega los objetos que otorga SceneId y mantiene el inventario ordenado y sin duplicados
scene_inventory_after(SceneId, InvIn, InvOut) :-
    findall(Item, scene_grants(SceneId, Item), Grants),
    append(InvIn, Grants, Combined),
    sort(Combined, InvOut).

%  true si SceneId existe y el inventario cumple todos sus requisitos
can_enter_scene(SceneId, Inventory) :-
    scene(SceneId),
    forall(scene_requires(SceneId, Req), memberchk(Req, Inventory)).

%  genera transiciones validas desde state(From, Inv) hacia state(To, NextInv)
valid_transition(state(From, Inv), Label, state(To, NextInv)) :-
    \+ scene_ending(From, _),
    scene_option(From, Label, To),
    can_enter_scene(To, Inv),
    scene_inventory_after(To, Inv, NextInv).

%  explora por BPA todos los estados alcanzables desde el inicio con poda de ciclos
reachable_states(Reachable) :-
    initial_state(Init),
    bfs_explore([Init], [Init], Reachable).

bfs_explore([], Visited, Visited) :- !.
bfs_explore([State|Queue], Visited, Reachable) :-
    findall(NextState, (
        valid_transition(State, _Label, NextState),
        \+ memberchk(NextState, Visited)
    ), RawNew),
    sort(RawNew, NewStates),
    append(Visited, NewStates, Visited1),
    append(Queue, NewStates, Queue1),
    bfs_explore(Queue1, Visited1, Reachable).

% ============================================================================
% BUSQUEDA GENERICA EN ANCHURA (METAPROGRAMACION CON call/2)
% ============================================================================

%  busca el camino mas corto desde StartState hasta el primer estado que
%  satisfaga el metapredicado GoalPred mediante call(GoalPred, State)
bfs_find_path(StartState, GoalPred, Steps, EndState) :-
    bfs_search([node(StartState, [])], [StartState], GoalPred, RevSteps, EndState),
    reverse(RevSteps, Steps).

% corte de detencion al hallar el primer estado objetivo en anchura (camino minimo)
bfs_search([node(State, RevSteps)|_], _, GoalPred, RevSteps, State) :-
    call(GoalPred, State),
    !.
bfs_search([node(State, RevSteps)|Queue], Visited, GoalPred, Steps, EndState) :-
    \+ call(GoalPred, State),
    State = state(From, _),
    findall(node(NextState, [step(From, Label, To)|RevSteps]), (
        valid_transition(State, Label, NextState),
        NextState = state(To, _),
        \+ memberchk(NextState, Visited)
    ), RawChildren),
    dedup_children(RawChildren, Visited, Children, NewVisited),
    append(Queue, Children, Queue1),
    bfs_search(Queue1, NewVisited, GoalPred, Steps, EndState).

dedup_children([], Visited, [], Visited).
dedup_children([node(S, Path)|Rest], Visited, Children, FinalVisited) :-
    (   memberchk(S, Visited)
    ->  dedup_children(Rest, Visited, Children, FinalVisited)
    ;   Children = [node(S, Path)|MoreChildren],
        dedup_children(Rest, [S|Visited], MoreChildren, FinalVisited)
    ).

% ============================================================================
% DETECCION DE LAS 4 ANOMALIAS LOGICAS (+ referencias rotas y analisis de objetos)
% ============================================================================

% 1. Escenas inalcanzables: declaradas, pero nunca visitadas desde inicio
find_unreachable_scenes(Reachable, ImpossibleEndings, Unreachable) :-
    findall(Item, (
        member(state(S, _), Reachable),
        scene_grants(S, Item)
    ), ObtainableRaw),
    sort(ObtainableRaw, ObtainableItems),
    findall(S, member(_{scene: S, title: _, message: _}, ImpossibleEndings), ImpIds),
    findall(S, (
        scene(S),
        \+ memberchk(S, ImpIds),
        \+ member(state(S, _), Reachable)
    ), RawIds),
    sort(RawIds, UniqueIds),
    findall(_{scene: S, message: Msg}, (
        member(S, UniqueIds),
        unreachable_reason(S, ObtainableItems, Msg)
    ), Unreachable).

unreachable_reason(S, ObtainableItems, Msg) :-
    findall(Req, (
        scene_requires(S, Req),
        \+ memberchk(Req, ObtainableItems)
    ), Missing),
    (   Missing \= []
    ->  atomic_list_concat(Missing, ', ', MissingStr),
        format(string(Msg), "Escena '~w' inalcanzable: exige '~w', que nunca se obtiene.", [S, MissingStr])
    ;   format(string(Msg), "Escena '~w' inalcanzable desde el inicio.", [S])
    ).

% 2. Finales imposibles: escenas marcadas como final que no son alcanzables
find_impossible_endings(Reachable, Impossible) :-
    findall(Item, (
        member(state(S, _), Reachable),
        scene_grants(S, Item)
    ), ObtainableItemsRaw),
    sort(ObtainableItemsRaw, ObtainableItems),
    findall(EndScene-Title, (
        scene_ending(EndScene, Title),
        \+ member(state(EndScene, _), Reachable)
    ), RawPairs),
    sort(RawPairs, UniquePairs),
    findall(_{scene: EndScene, title: Title, message: Msg}, (
        member(EndScene-Title, UniquePairs),
        impossible_ending_reason(EndScene, Title, ObtainableItems, Msg)
    ), Impossible).

impossible_ending_reason(EndScene, Title, ObtainableItems, Msg) :-
    findall(Req, (
        scene_requires(EndScene, Req),
        \+ memberchk(Req, ObtainableItems)
    ), MissingItems),
    (   MissingItems \= []
    ->  atomic_list_concat(MissingItems, ', ', MissingStr),
        format(string(Msg), "Final '~s' (~w) imposible: exige '~w', que nunca se obtiene.", [Title, EndScene, MissingStr])
    ;   format(string(Msg), "Final '~s' (~w) imposible: no existe ruta valida desde el inicio.", [Title, EndScene])
    ).

% 3. Callejones sin salida: escenas sin opciones y que no fueron marcadas como finales
find_dead_ends(DeadEnds) :-
    findall(S, (
        scene(S),
        \+ scene_ending(S, _),
        \+ scene_option(S, _, _)
    ), RawIds),
    sort(RawIds, UniqueIds),
    findall(_{scene: S, message: Msg}, (
        member(S, UniqueIds),
        format(string(Msg), "Callejon sin salida en escena '~w': no tiene opciones ni es final.", [S])
    ), DeadEnds).

% 4. Bucles inevitables: estados alcanzables (no finales) desde los que se entra en ciclo
%    y no existe ningun camino posible hacia ningun final.
find_inevitable_loops(Reachable, Loops) :-
    findall(S, (
        member(state(S, Inv), Reachable),
        \+ scene_ending(S, _),
        \+ \+ scene_option(S, _, _),
        \+ can_reach_any_ending(state(S, Inv)),
        can_cycle_from(state(S, Inv))
    ), RawLoopScenes),
    sort(RawLoopScenes, LoopScenes),
    findall(_{scene: S, message: Msg}, (
        member(S, LoopScenes),
        format(string(Msg), "Bucle inevitable en '~w': el jugador queda atrapado sin salida a un final.", [S])
    ), Loops).

%  usa BPP-RC (DFS) con poda de ciclos para comprobar si desde State se alcanza algun final
can_reach_any_ending(State) :-
    can_reach_ending_dfs(State, [State]).

% corte verde: valid_transition/3 falla si Scene es final, asi que ambas clausulas son excluyentes
can_reach_ending_dfs(state(Scene, _), _) :-
    scene_ending(Scene, _),
    !.
can_reach_ending_dfs(State, Visited) :-
    valid_transition(State, _, NextState),
    \+ memberchk(NextState, Visited),
    can_reach_ending_dfs(NextState, [NextState|Visited]).

%  true si desde State se puede llegar a un ciclo (revisitar algun estado del camino)
can_cycle_from(State) :-
    valid_transition(State, _, NextState),
    can_revisit_dfs(NextState, [State]).

% cortes verdes: ambas clausulas son mutuamente excluyentes por memberchk / \+ memberchk
can_revisit_dfs(Current, Visited) :-
    memberchk(Current, Visited),
    !.
can_revisit_dfs(Current, Visited) :-
    \+ memberchk(Current, Visited),
    valid_transition(Current, _, NextState),
    can_revisit_dfs(NextState, [Current|Visited]).

% opciones que apuntan a escenas no declaradas
find_broken_references(Broken) :-
    findall(_{from: From, label: Label, target: Target, message: Msg}, (
        scene_option(From, Label, Target),
        \+ scene(Target),
        format(string(Msg), "La opcion '~s' en '~w' apunta a la escena inexistente '~w'.", [Label, From, Target])
    ), Broken).

% objetos otorgados con obtiene(...) que ninguna escena requiere
find_unused_items(Unused) :-
    findall(Item-Scene, (
        scene_grants(Scene, Item),
        \+ scene_requires(_, Item)
    ), RawPairs),
    sort(RawPairs, UniquePairs),
    findall(_{item: Item, scene: Scene, message: Msg}, (
        member(Item-Scene, UniquePairs),
        format(string(Msg), "Objeto '~w' (obtenido en '~w') nunca es requerido en ninguna escena.", [Item, Scene])
    ), Unused).

% objetos requeridos con requiere(...) que ninguna escena otorga
find_unobtainable_items(Unobtainable) :-
    findall(Item-Scene, (
        scene_requires(Scene, Item),
        \+ scene_grants(_, Item)
    ), RawPairs),
    sort(RawPairs, UniquePairs),
    findall(_{item: Item, scene: Scene, message: Msg}, (
        member(Item-Scene, UniquePairs),
        format(string(Msg), "Objeto '~w' (requerido en '~w') no se otorga en ninguna escena del guion.", [Item, Scene])
    ), Unobtainable).

% advertencias narrativas (escenas sin texto o finales con opciones)
find_narrative_warnings(Warnings) :-
    findall(_{scene: S, message: Msg}, (
        scene(S),
        \+ scene_text(S, _),
        format(string(Msg), "La escena '~w' no tiene instruccion texto(...).", [S])
    ), MissingTexts),
    findall(_{scene: S, message: Msg}, (
        scene_ending(S, _),
        \+ \+ scene_option(S, _, _),
        format(string(Msg), "La escena final '~w' tambien tiene opciones declaradas (seran ignoradas al llegar).", [S])
    ), EndingWithOpts),
    append(MissingTexts, EndingWithOpts, Warnings).

% ============================================================================
% ESTADISTICAS Y PUNTUACION DE SALUD LOGICA
% ============================================================================

compute_story_stats(
    Reachable, Unreachable, Impossible, DeadEnds, Loops, Broken,
    UnusedItems, UnobtainableItems, Warnings, Routes, Stats
) :-
    findall(S, scene(S), AllScenes),
    length(AllScenes, TotalScenes),
    findall(S, member(state(S, _), Reachable), ReachRaw),
    sort(ReachRaw, UniqueReach),
    length(UniqueReach, ReachableCount),
    (   TotalScenes > 0
    ->  Coverage is round((ReachableCount * 100) / TotalScenes)
    ;   Coverage = 0
    ),
    findall(E, scene_ending(E, _), AllEndings),
    length(AllEndings, TotalEndings),
    length(Routes, ReachableEndings),
    findall(1, scene_option(_, _, _), Opts),
    length(Opts, TotalOptions),
    findall(Len, (member(R, Routes), length(R.steps, Len)), RouteLengths),
    (   RouteLengths \= []
    ->  min_list(RouteLengths, MinSteps)
    ;   MinSteps = 0
    ),
    length(Unreachable, NU),
    length(Impossible, NI),
    length(DeadEnds, ND),
    length(Loops, NL),
    length(Broken, NB),
    length(UnusedItems, NUnused),
    length(UnobtainableItems, NUnobt),
    length(Warnings, NWarn),
    Penalty is NU * 15 + NI * 20 + ND * 20 + NL * 20 + NB * 20 + NUnused * 5 + NUnobt * 10 + NWarn * 5,
    RawScore is 100 - Penalty,
    HealthScore is max(0, RawScore),
    Stats = _{
        total_scenes: TotalScenes,
        reachable_scenes: ReachableCount,
        coverage_percent: Coverage,
        total_endings: TotalEndings,
        reachable_endings: ReachableEndings,
        total_options: TotalOptions,
        min_steps: MinSteps,
        health_score: HealthScore
    }.

% ============================================================================
% RUTAS DE SOLUCION VALIDAS HACIA LOS FINALES
% ============================================================================

find_solution_routes(Reachable, Routes) :-
    initial_state(InitState),
    findall(EndScene-Title, (
        scene_ending(EndScene, Title),
        member(state(EndScene, _), Reachable)
    ), RawEndings),
    sort(RawEndings, UniqueEndings),
    findall(_{
        ending_scene: EndScene,
        ending_title: Title,
        scenes: ScenePath,
        steps: StepDicts,
        summary: Summary
    }, (
        member(EndScene-Title, UniqueEndings),
        shortest_path_to_ending(InitState, EndScene, Steps),
        extract_scene_path(InitState, Steps, ScenePath),
        steps_to_dicts(Steps, StepDicts),
        atomic_list_concat(ScenePath, ' > ', PathStr),
        format(string(Summary), "Ruta (~s): ~w", [Title, PathStr])
    ), Routes).

is_target_scene(EndScene, state(EndScene, _)).

shortest_path_to_ending(InitState, EndScene, Steps) :-
    bfs_find_path(InitState, is_target_scene(EndScene), Steps, _).

extract_scene_path(state(Start, _), Steps, [Start|Rest]) :-
    findall(To, member(step(_, _, To), Steps), Rest).

steps_to_dicts([], []).
steps_to_dicts([step(From, Label, To)|Rest], [_{from: From, label: Label, to: To}|Dicts]) :-
    steps_to_dicts(Rest, Dicts).

% ============================================================================
% ESTRUCTURA PARA EL MAPA VISUAL
% ============================================================================

build_visual_graph(Unreachable, Impossible, DeadEnds, Loops, _{nodes: Nodes, edges: Edges}) :-
    findall(S, member(_{scene: S, message: _}, Unreachable), UnreachIds),
    findall(S, member(_{scene: S, title: _, message: _}, Impossible), ImpIds),
    findall(S, member(_{scene: S, message: _}, DeadEnds), DeadIds),
    findall(S, member(_{scene: S, message: _}, Loops), LoopIds),
    findall(_{
        id: S,
        kind: Kind,
        requires: Reqs,
        grants: Grants,
        ending_title: EndTitle
    }, (
        scene(S),
        classify_node(S, UnreachIds, ImpIds, DeadIds, LoopIds, Kind),
        findall(R, scene_requires(S, R), Reqs),
        findall(G, scene_grants(S, G), Grants),
        ( scene_ending(S, EndTitle) -> true ; EndTitle = "" )
    ), Nodes),
    findall(_{
        from: From,
        to: To,
        label: Label,
        requires: Reqs,
        broken: IsBroken
    }, (
        scene_option(From, Label, To),
        findall(R, scene_requires(To, R), Reqs),
        ( scene(To) -> IsBroken = false ; IsBroken = true )
    ), Edges).

% Cortes verdes: todas las clausulas son mutuamente excluyentes declarativamente
classify_node(S, UnreachIds, _, _, _, unreachable) :-
    memberchk(S, UnreachIds),
    !.
classify_node(S, UnreachIds, ImpIds, _, _, impossible_ending) :-
    \+ memberchk(S, UnreachIds),
    memberchk(S, ImpIds),
    !.
classify_node(S, UnreachIds, ImpIds, DeadIds, _, dead_end) :-
    \+ memberchk(S, UnreachIds),
    \+ memberchk(S, ImpIds),
    memberchk(S, DeadIds),
    !.
classify_node(S, UnreachIds, ImpIds, DeadIds, LoopIds, loop) :-
    \+ memberchk(S, UnreachIds),
    \+ memberchk(S, ImpIds),
    \+ memberchk(S, DeadIds),
    memberchk(S, LoopIds),
    !.
classify_node(S, UnreachIds, ImpIds, DeadIds, LoopIds, ending) :-
    \+ memberchk(S, UnreachIds),
    \+ memberchk(S, ImpIds),
    \+ memberchk(S, DeadIds),
    \+ memberchk(S, LoopIds),
    scene_ending(S, _),
    !.
classify_node(inicio, UnreachIds, ImpIds, DeadIds, LoopIds, start) :-
    \+ memberchk(inicio, UnreachIds),
    \+ memberchk(inicio, ImpIds),
    \+ memberchk(inicio, DeadIds),
    \+ memberchk(inicio, LoopIds),
    \+ scene_ending(inicio, _),
    !.
classify_node(S, UnreachIds, ImpIds, DeadIds, LoopIds, normal) :-
    \+ memberchk(S, UnreachIds),
    \+ memberchk(S, ImpIds),
    \+ memberchk(S, DeadIds),
    \+ memberchk(S, LoopIds),
    \+ scene_ending(S, _),
    S \= inicio.