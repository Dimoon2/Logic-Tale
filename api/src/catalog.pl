:- encoding(utf8).
:- module(catalog, [
    list_stories/1          % -StoriesList
]).

:- use_module(library(filesex)).
:- use_module(library(readutil)).
:- use_module(library(lists)).

%! list_stories(-Stories) is det.
%  Escanea la carpeta stories/ y devuelve metadatos y guion de cada archivo .story.
list_stories(Stories) :-
    (   find_stories_dir(Dir)
    ->  directory_files(Dir, Entries),
        findall(Entry, (
            member(File, Entries),
            file_name_extension(Base, story, File),
            Base \= '',
            directory_file_path(Dir, File, FullPath),
            exists_file(FullPath),
            read_story_entry(Base, FullPath, Entry)
        ), RawStories),
        sort_catalog(RawStories, Stories)
    ;   Stories = []
    ).

find_stories_dir(Dir) :-
    (   exists_directory('stories')    -> Dir = 'stories'
    ;   exists_directory('../stories') -> Dir = '../stories'
    ;   fail
    ).

read_story_entry(Id, FilePath, Entry) :-
    read_file_to_string(FilePath, Script, [encoding(utf8)]),
    split_string(Script, "\n", "\r", Lines),
    extract_header_comments(Lines, Comments),
    parse_metadata(Id, Comments, Meta),
    Entry = _{
        id: Id,
        title: Meta.title,
        genre: Meta.genre,
        icon: Meta.icon,
        description: Meta.description,
        has_errors: Meta.has_errors,
        script: Script
    }.

extract_header_comments([], []).
extract_header_comments([Line|Rest], Comments) :-
    split_string(Line, "", " \t", [Trimmed]),
    (   Trimmed == ""
    ->  extract_header_comments(Rest, Comments)
    ;   sub_string(Trimmed, 0, 1, _, "%")
    ->  sub_string(Trimmed, 1, _, 0, RawContent),
        split_string(RawContent, "", " \t", [Content]),
        (   is_separator_line(Content)
        ->  extract_header_comments(Rest, Comments)
        ;   Comments = [Content|More],
            extract_header_comments(Rest, More)
        )
    ;   Comments = []
    ).

is_separator_line("") :- !.
is_separator_line(Str) :-
    string_codes(Str, Codes),
    forall(member(C, Codes), (C =:= 0'= ; C =:= 0'- ; C =:= 0'*)).

parse_metadata(Id, Comments, _{
    title: Title,
    genre: Genre,
    icon: Icon,
    description: Desc,
    has_errors: HasErrors
}) :-
    (   find_tag_value(Comments, "@titulo:", ExplicitTitle) -> Title = ExplicitTitle
    ;   first_non_tag_comment(Comments, FirstLine)        -> clean_title(FirstLine, Title)
    ;   atom_string(Id, Title)
    ),
    (   find_tag_value(Comments, "@genero:", ExplicitGenre) -> Genre = ExplicitGenre
    ;   find_tag_value(Comments, "genero:", ParsedGenre)  -> Genre = ParsedGenre
    ;   Genre = "aventura"
    ),
    (   detect_intentional_errors(Id, Comments, Title)
    ->  HasErrors = true
    ;   HasErrors = false
    ),
    (   find_tag_value(Comments, "@icono:", ExplicitIcon)
    ->  Icon = ExplicitIcon
    ;   infer_icon(Genre, HasErrors, Icon)
    ),
    (   find_tag_value(Comments, "@descripcion:", ExplicitDesc)
    ->  Desc = ExplicitDesc
    ;   build_description(Comments, Title, Desc)
    ).

find_tag_value([Line|Rest], TagPrefix, Value) :-
    string_lower(Line, LowerLine),
    string_lower(TagPrefix, LowerPrefix),
    (   sub_string(LowerLine, 0, Len, _, LowerPrefix)
    ->  sub_string(Line, Len, _, 0, RawVal),
        split_string(RawVal, "", " \t", [Value]),
        Value \= ""
    ;   find_tag_value(Rest, TagPrefix, Value)
    ).

first_non_tag_comment([Line|Rest], First) :-
    string_lower(Line, Lower),
    (   ( sub_string(Lower, 0, _, _, "@")
        ; sub_string(Lower, 0, _, _, "genero:")
        ; sub_string(Lower, 0, _, _, "objetos")
        )
    ->  first_non_tag_comment(Rest, First)
    ;   First = Line
    ).

clean_title(Raw, Clean) :-
    (   sub_string(Raw, Before, _, _, "(version con errores")
    ->  sub_string(Raw, 0, Before, _, Sub),
        split_string(Sub, "", " \t", [Clean])
    ;   Clean = Raw
    ).

build_description(Comments, Title, Desc) :-
    findall(Line, (
        member(Line, Comments),
        Line \= Title,
        string_lower(Line, Lower),
        \+ sub_string(Lower, 0, _, _, "@"),
        \+ sub_string(Lower, 0, _, _, "genero:"),
        \+ sub_string(Lower, 0, _, _, "objetos"),
        \+ sub_string(Lower, 0, _, _, "final correcto"),
        \+ sub_string(Lower, 0, _, _, "final secreto"),
        \+ sub_string(Lower, 0, _, _, "version con errores"),
        \+ sub_string(Lower, 0, _, _, "errores plantados"),
        \+ sub_string(Lower, 0, _, _, "unico final"),
        \+ sub_string(Lower, 0, _, _, "1)"),
        \+ sub_string(Lower, 0, _, _, "2)"),
        \+ sub_string(Lower, 0, _, _, "3)"),
        \+ sub_string(Lower, 0, _, _, "4)"),
        \+ sub_string(Lower, 0, _, _, "5)"),
        \+ sub_string(Lower, 0, _, _, "6)")
    ), ExtraLines),
    (   ExtraLines \= []
    ->  take_first(2, ExtraLines, Short),
        atomic_list_concat(Short, ' · ', DescAtom),
        atom_string(DescAtom, Desc)
    ;   Desc = "Historia interactiva lista para explorar y verificar."
    ).

take_first(0, _, []) :- !.
take_first(_, [], []) :- !.
take_first(N, [H|T], [H|R]) :-
    N1 is N - 1,
    take_first(N1, T, R).

detect_intentional_errors(Id, Comments, Title) :-
    atom_string(Id, IdStr),
    string_lower(IdStr, LId),
    string_lower(Title, LTitle),
    (   sub_string(LId, _, _, _, "broken")
    ;   sub_string(LId, _, _, _, "rota")
    ;   sub_string(LId, _, _, _, "rotas")
    ;   sub_string(LTitle, _, _, _, "rota")
    ;   member(C, Comments),
        string_lower(C, LC),
        sub_string(LC, _, _, _, "errores intencionales")
    ), !.

infer_icon(_, true, "error") :- !.
infer_icon(Genre, false, Icon) :-
    string_lower(Genre, G),
    (   sub_string(G, _, _, _, "pirat")    -> Icon = "piratas"
    ;   sub_string(G, _, _, _, "comedia")  -> Icon = "comedia"
    ;   sub_string(G, _, _, _, "cyber")    -> Icon = "cyberpunk"
    ;   sub_string(G, _, _, _, "horror")   -> Icon = "horror"
    ;   sub_string(G, _, _, _, "misterio") -> Icon = "misterio"
    ;   sub_string(G, _, _, _, "apocalip") -> Icon = "apocalipsis"
    ;   sub_string(G, _, _, _, "romance")  -> Icon = "romance"
    ;   sub_string(G, _, _, _, "ciencia")  -> Icon = "ciencia"
    ;   Icon = "historia"
    ).

sort_catalog(Raw, Sorted) :-
    map_list_to_pairs(catalog_sort_key, Raw, Pairs),
    keysort(Pairs, SortedPairs),
    pairs_values(SortedPairs, Sorted).

catalog_sort_key(Entry, key(ErrRank, Priority, Title)) :-
    ( Entry.has_errors == true -> ErrRank = 1 ; ErrRank = 0 ),
    ( Entry.id == 'valid-adventure' -> Priority = 0 ; Priority = 1 ),
    string_lower(Entry.title, Title).