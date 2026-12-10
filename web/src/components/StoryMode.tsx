import { useMemo, useState } from 'react';
import {
  Backpack,
  ChevronDown,
  ChevronUp,
  Compass,
  Flag,
  Lightbulb,
  Lock,
  PenTool,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react';
import type {
  GameState,
  HintData,
  StoryCatalogItem,
  VerificationReport,
} from '../types/story';
import {
  formatItemName,
  formatStoryTitle,
  getGenreIcon,
  getItemEmoji,
} from '../utils/visuals';
import { SlimeMascot, type SlimeMood } from './SlimeMascot';

interface StoryModeProps {
  catalog: StoryCatalogItem[];
  selectedStory: StoryCatalogItem | null;
  onSelectStory: (story: StoryCatalogItem) => void;
  game: GameState | null;
  verification: VerificationReport | null;
  visitedScenes: string[];
  onChooseOption: (target: string) => void;
  onUndo: () => void;
  canUndo: boolean;
  onRestart: () => void;
  onAskHint: () => void;
  hint: HintData | null;
  isAskingHint: boolean;
  isLoadingStory: boolean;
  isAdvancing: boolean;
  onOpenStudio: () => void;
}

export function StoryMode({
  catalog,
  selectedStory,
  onSelectStory,
  game,
  verification,
  visitedScenes,
  onChooseOption,
  onUndo,
  canUndo,
  onRestart,
  onAskHint,
  hint,
  isAskingHint,
  isLoadingStory,
  isAdvancing,
  onOpenStudio,
}: StoryModeProps) {
  const [showCatalog, setShowCatalog] = useState(false);
  const [genreFilter, setGenreFilter] = useState<string>('todos');

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const s of catalog) {
      set.add(s.genre.toLowerCase());
    }
    return ['todos', ...Array.from(set)];
  }, [catalog]);

  const filteredStories = useMemo(() => {
    if (genreFilter === 'todos') return catalog;
    return catalog.filter((s) => s.genre.toLowerCase() === genreFilter);
  }, [catalog, genreFilter]);

  const totalScenes = verification?.stats?.total_scenes ?? 0;
  const progressPercent =
    totalScenes > 0 ? Math.min(100, Math.round((visitedScenes.length * 100) / totalScenes)) : 0;

  // Estado de animo y dialogo del Slime
  let slimeMood: SlimeMood = 'idle';
  let slimeMessage =
    '¡Hola! Soy Lumi, tu slime guía. Explora la historia o pídeme una pista si te atascas.';

  if (isAskingHint) {
    slimeMood = 'thinking';
    slimeMessage = 'Déjame consultar todos los caminos posibles en Prolog...';
  } else if (hint) {
    if (hint.status === 'trapped' || hint.status === 'error') {
      slimeMood = 'worried';
    } else if (hint.status === 'ending') {
      slimeMood = 'happy';
    } else {
      slimeMood = 'thinking';
    }
    slimeMessage = hint.message;
  } else if (game?.is_ending) {
    slimeMood = 'happy';
    slimeMessage = `¡Bravo! Alcanzaste el final "${game.ending_title}". ¿Probamos otra ruta o historia?`;
  } else if (game && game.newly_obtained.length > 0) {
    slimeMood = 'happy';
    slimeMessage = `¡Genial! Conseguiste ${game.newly_obtained
      .map((i) => `${getItemEmoji(i)} ${formatItemName(i)}`)
      .join(', ')}.`;
  } else if (game && game.options.length === 0) {
    slimeMood = 'worried';
    slimeMessage = '¡Oh no! Caímos en un callejón sin salida. Usa Deshacer o Reiniciar.';
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      {/* Tarjeta superior: historia actual + selector desplegable de catalogo */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-violet-500/20 dark:bg-[#17102f]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-2xl shadow-inner dark:bg-violet-500/20">
              {selectedStory
                ? getGenreIcon(selectedStory.genre, selectedStory.has_errors)
                : '📜'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
                  {selectedStory ? formatStoryTitle(selectedStory.title) : 'Cargando historia...'}
                </h2>
                {selectedStory && (
                  <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-bold capitalize text-violet-800 dark:bg-violet-500/25 dark:text-violet-200">
                    {selectedStory.genre}
                  </span>
                )}
                {selectedStory?.has_errors && (
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-500/25 dark:text-rose-200">
                    Demo con errores
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-300">
                {selectedStory?.description || 'Aventura interactiva verificada con SWI-Prolog.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCatalog((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-violet-700"
            >
              <Compass className="h-4 w-4" />
              Explorar historias ({catalog.length})
              {showCatalog ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <PenTool className="h-3.5 w-3.5" />
              Editar en Modo Crear
            </button>
          </div>
        </div>

        {/* Barra de exploracion */}
        {totalScenes > 0 && (
          <div className="mt-4 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-teal-400 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300">
              {visitedScenes.length}/{totalScenes} escenas descubiertas
            </span>
          </div>
        )}

        {/* Galeria desplegable de historias */}
        {showCatalog && (
          <div className="animate-fade-slide mt-5 border-t border-slate-200 pt-4 dark:border-violet-500/20">
            <div className="mb-3 flex flex-wrap gap-1.5">
              {genres.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenreFilter(g)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize transition ${
                    genreFilter === g
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredStories.map((story) => {
                const isSelected = selectedStory?.id === story.id;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => {
                      onSelectStory(story);
                      setShowCatalog(false);
                    }}
                    className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? 'border-violet-500 bg-violet-50/80 ring-2 ring-violet-400/40 dark:bg-violet-950/50'
                        : 'border-slate-200 bg-slate-50/70 hover:border-violet-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-violet-400/40 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-xl">{getGenreIcon(story.genre, story.has_errors)}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
                          story.has_errors
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/25 dark:text-rose-200'
                            : 'bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-200'
                        }`}
                      >
                        {story.has_errors ? 'Con errores' : story.genre}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                      {formatStoryTitle(story.title)}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                      {story.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Zona principal de lectura + mascota + decisiones */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Columna principal narrativa */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 lg:col-span-8 dark:border-violet-500/20 dark:bg-[#17102f]">
          {isLoadingStory || !game ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 text-center">
              <SlimeMascot mood="thinking" size="lg" />
              <p className="text-sm font-medium text-slate-500 dark:text-slate-300">
                Preparando escena en SWI-Prolog...
              </p>
            </div>
          ) : (
            <div key={game.scene} className="animate-fade-slide flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-900 dark:bg-violet-500/20 dark:text-violet-200">
                  Escena actual: <code className="font-mono">{game.scene}</code>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onUndo}
                    disabled={!canUndo || isAdvancing}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    Deshacer paso
                  </button>

                  <button
                    type="button"
                    onClick={onRestart}
                    disabled={isAdvancing}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reiniciar
                  </button>
                </div>
              </div>

              {/* Texto narrativo */}
              <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-violet-50/40 p-6 dark:border-violet-500/20 dark:from-[#120c28] dark:to-[#1a1138]">
                <p className="text-base leading-relaxed text-slate-800 sm:text-lg dark:text-slate-100">
                  {game.text || 'Esta escena no tiene narración.'}
                </p>

                {game.newly_obtained.length > 0 && (
                  <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-bold text-teal-800 dark:border-teal-500/30 dark:bg-teal-950/50 dark:text-teal-200">
                    <Sparkles className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                    <span>
                      ¡Nuevo objeto!{' '}
                      {game.newly_obtained
                        .map((item) => `${getItemEmoji(item)} ${formatItemName(item)}`)
                        .join(', ')}
                    </span>
                  </div>
                )}
              </div>

              {/* Decisiones o final */}
              {game.is_ending ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-500/30 dark:bg-emerald-950/35">
                  <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                    <Flag className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300">
                    Final alcanzado
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold text-emerald-950 dark:text-white">
                    {game.ending_title}
                  </h3>
                  <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={onRestart}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Jugar otra ruta
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCatalog(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 dark:border-emerald-500/30 dark:bg-white/10 dark:text-emerald-200"
                    >
                      <Compass className="h-4 w-4" />
                      Probar otra historia
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <p className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    ¿Qué decides hacer?
                  </p>

                  {game.options.length === 0 ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200">
                      Esta historia cayó en un callejón sin salida. Puedes deshacer el último paso o abrirla en Modo Crear para ver la anomalía.
                    </div>
                  ) : (
                    game.options.map((opt, idx) =>
                      opt.available ? (
                        <button
                          key={`${opt.target}-${idx}`}
                          type="button"
                          disabled={isAdvancing}
                          onClick={() => onChooseOption(opt.target)}
                          className="group flex w-full items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-3.5 text-left text-sm font-semibold text-white shadow-sm transition hover:from-violet-500 hover:to-purple-500 active:scale-[0.99] disabled:opacity-60"
                        >
                          <span>{opt.label}</span>
                          {opt.requires.length > 0 && (
                            <span className="shrink-0 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-medium">
                              {opt.requires
                                .map((r) => `${getItemEmoji(r)} ${formatItemName(r)}`)
                                .join(', ')}
                            </span>
                          )}
                        </button>
                      ) : (
                        <button
                          key={`${opt.target}-${idx}`}
                          type="button"
                          disabled
                          className="flex w-full cursor-not-allowed items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-100 px-5 py-3.5 text-left text-sm font-medium text-slate-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-500"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Lock className="h-4 w-4 shrink-0" />
                            {opt.label}
                          </span>
                          <span className="shrink-0 rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                            {opt.missing.length > 0
                              ? `necesitas ${opt.missing.map((r) => `${getItemEmoji(r)} ${formatItemName(r)}`).join(', ')}`
                              : 'destino inexistente'}
                          </span>
                        </button>
                      ),
                    )
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Columna derecha: Inventario visual + Mascota Slime */}
        <aside className="flex flex-col gap-5 lg:col-span-4">
          {/* Inventario */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-violet-500/20 dark:bg-[#17102f]">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              <Backpack className="h-4 w-4 text-amber-500" />
              Tu Inventario
            </div>

            {!game || game.inventory.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs italic text-slate-400 dark:border-white/10 dark:text-slate-500">
                Aún no llevas objetos. Explora las escenas para encontrar pistas o llaves.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {game.inventory.map((item) => (
                  <div
                    key={item}
                    className="animate-fade-slide inline-flex items-center gap-2 rounded-2xl border border-amber-300/70 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-950 shadow-xs dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-200"
                  >
                    <span className="text-base">{getItemEmoji(item)}</span>
                    <span className="capitalize">{formatItemName(item)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Mascota Slime + Pista inteligente */}
          <div className="rounded-3xl border border-purple-200 bg-gradient-to-br from-white to-purple-50/70 p-5 shadow-sm dark:border-purple-500/25 dark:from-[#17102f] dark:to-[#1f1442]">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-purple-800 uppercase dark:text-purple-300">
                Lumi · Tu guía lógico
              </span>
              <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-700 dark:bg-purple-500/25 dark:text-purple-200">
                Prolog AI
              </span>
            </div>

            <SlimeMascot mood={slimeMood} size="md" message={slimeMessage} />

            {game && !game.is_ending && (
              <button
                type="button"
                onClick={onAskHint}
                disabled={isAskingHint || isLoadingStory}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-purple-700 disabled:opacity-60"
              >
                <Lightbulb className="h-4 w-4 text-amber-300" />
                {isAskingHint ? 'Calculando ruta...' : 'Pedir pista a Lumi'}
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}