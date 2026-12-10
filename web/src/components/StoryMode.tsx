import { useMemo, useState } from 'react';
import {
  Backpack,
  Compass,
  Flag,
  Footprints,
  Lightbulb,
  Lock,
  PenTool,
  RotateCcw,
  Sparkles,
  Undo2,
  X,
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
  hintsRemaining: number;
  maxHints: number;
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
  hintsRemaining,
  maxHints,
  isAskingHint,
  isLoadingStory,
  isAdvancing,
  onOpenStudio,
}: StoryModeProps) {
  const [catalogModalOpen, setCatalogModalOpen] = useState(false);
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

  // Primeras 4 historias validas (o disponibles) para acceso rapido en el sidebar
  const quickStories = useMemo(() => {
    const valid = catalog.filter((s) => !s.has_errors);
    const list = valid.length >= 4 ? valid : catalog;
    return list.slice(0, 4);
  }, [catalog]);

  const totalScenes = verification?.stats?.total_scenes ?? 0;
  const totalEndings = verification?.stats?.reachable_endings ?? 0;
  const progressPercent =
    totalScenes > 0 ? Math.min(100, Math.round((visitedScenes.length * 100) / totalScenes)) : 0;

  // Estado de animo y dialogo del Slime
  let slimeMood: SlimeMood = 'idle';
  let slimeMessage =
    '¡Hola! Soy Lumi, tu slime guía. Explora la historia o pídeme una pista si te atascas.';

  if (isAskingHint) {
    slimeMood = 'thinking';
    slimeMessage = 'Déjame consultar los caminos posibles en Prolog...';
  } else if (hint) {
    if (hint.status === 'trapped' || hint.status === 'error') {
      slimeMood = 'worried';
    } else if (hint.status === 'ending') {
      slimeMood = 'happy';
    } else {
      slimeMood = 'thinking';
    }
    slimeMessage = hint.message;
  } else if (hintsRemaining === 0 && game && !game.is_ending) {
    slimeMood = 'idle';
    slimeMessage =
      'Ya usaste tus 3 pistas en esta partida. ¡Confío en tu intuición, o puedes reiniciar!';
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
    <>
      <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-12">
        {/* COLUMNA PRINCIPAL (IZQUIERDA): LECTURA Y DECISIONES A PANTALLA COMPLETA */}
        <section className="flex flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-8 xl:col-span-9 dark:border-violet-500/20 dark:bg-[#17102f]">
          {/* Cabecera compacta de la historia activa */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-violet-500/20">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-2xl shadow-inner dark:bg-violet-500/20">
                {selectedStory
                  ? getGenreIcon(selectedStory.genre, selectedStory.has_errors)
                  : '📜'}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900 sm:text-2xl dark:text-white">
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

            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <PenTool className="h-3.5 w-3.5" />
              Editar en Modo Crear
            </button>
          </div>

          {/* Barra de progreso de exploracion */}
          {totalScenes > 0 && (
            <div className="mb-5 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-teal-400 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
                {visitedScenes.length}/{totalScenes} escenas · {totalEndings} finales posibles
              </span>
            </div>
          )}

          {/* Cuerpo narrativo y opciones */}
          {isLoadingStory || !game ? (
            <div className="flex flex-1 min-h-[380px] flex-col items-center justify-center gap-3 text-center">
              <SlimeMascot mood="thinking" size="lg" />
              <p className="text-sm font-medium text-slate-500 dark:text-slate-300">
                Preparando escena en SWI-Prolog...
              </p>
            </div>
          ) : (
            <div key={game.scene} className="animate-fade-slide flex flex-1 flex-col justify-between gap-6">
              <div className="flex flex-1 flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-900 dark:bg-violet-500/20 dark:text-violet-200">
                    Escena actual: <code className="font-mono">{game.scene}</code>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onUndo}
                      disabled={!canUndo || isAdvancing}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                      Deshacer paso
                    </button>

                    <button
                      type="button"
                      onClick={onRestart}
                      disabled={isAdvancing}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reiniciar
                    </button>
                  </div>
                </div>

                {/* Caja grande de narracion */}
                <div className="flex flex-1 flex-col justify-center rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-violet-50/40 p-6 sm:p-8 dark:border-violet-500/20 dark:from-[#120c28] dark:to-[#1b123b]">
                  <p className="text-lg leading-relaxed text-slate-800 sm:text-xl sm:leading-loose dark:text-slate-100">
                    {game.text || 'Esta escena no tiene narración.'}
                  </p>

                  {game.newly_obtained.length > 0 && (
                    <div className="mt-5 inline-flex w-fit flex-wrap items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-bold text-teal-800 dark:border-teal-500/30 dark:bg-teal-950/50 dark:text-teal-200">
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
              </div>

              {/* Decisiones o Final */}
              {game.is_ending ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-500/30 dark:bg-emerald-950/35">
                  <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                    <Flag className="h-6 w-6" />
                  </div>
                  <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300">
                    Final alcanzado
                  </p>
                  <h3 className="mt-1 text-2xl font-extrabold text-emerald-950 dark:text-white">
                    {game.ending_title}
                  </h3>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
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
                      onClick={() => setCatalogModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 dark:border-emerald-500/30 dark:bg-white/10 dark:text-emerald-200"
                    >
                      <Compass className="h-4 w-4" />
                      Explorar otra historia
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
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {game.options.map((opt, idx) =>
                        opt.available ? (
                          <button
                            key={`${opt.target}-${idx}`}
                            type="button"
                            disabled={isAdvancing}
                            onClick={() => onChooseOption(opt.target)}
                            className="flex w-full items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-3.5 text-left text-sm font-semibold text-white shadow-sm transition hover:from-violet-500 hover:to-purple-500 active:scale-[0.99] disabled:opacity-60"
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
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* SIDEBAR DERECHO: LUMI + INVENTARIO + HISTORIAS + DIARIO */}
        <aside className="flex flex-col gap-5 lg:col-span-4 xl:col-span-3">
          {/* 1. Mascota Lumi con maximo 3 pistas */}
          <div className="rounded-3xl border border-purple-200 bg-gradient-to-br from-white to-purple-50/70 p-5 shadow-sm dark:border-purple-500/25 dark:from-[#17102f] dark:to-[#1f1442]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-wider text-purple-800 uppercase dark:text-purple-300">
                Lumi · Tu guía lógico
              </span>
              <div className="flex items-center gap-1" title={`${hintsRemaining} de ${maxHints} pistas disponibles`}>
                {Array.from({ length: maxHints }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-2.5 w-2.5 rounded-full transition ${
                      idx < hintsRemaining
                        ? 'bg-amber-400 shadow-xs'
                        : 'bg-slate-300 dark:bg-white/15'
                    }`}
                  />
                ))}
              </div>
            </div>

            <SlimeMascot mood={slimeMood} size="md" message={slimeMessage} />

            {game && !game.is_ending && (
              <button
                type="button"
                onClick={onAskHint}
                disabled={isAskingHint || isLoadingStory || hintsRemaining <= 0}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Lightbulb className="h-4 w-4 text-amber-300" />
                {isAskingHint
                  ? 'Calculando ruta...'
                  : hintsRemaining > 0
                    ? `Pedir pista a Lumi (${hintsRemaining}/${maxHints})`
                    : 'Sin pistas disponibles (0/3)'}
              </button>
            )}
          </div>

          {/* 2. Tu Inventario */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-violet-500/20 dark:bg-[#17102f]">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              <Backpack className="h-4 w-4 text-amber-500" />
              Tu Inventario
            </div>

            {!game || game.inventory.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-3.5 text-center text-xs italic text-slate-400 dark:border-white/10 dark:text-slate-500">
                Aún no llevas objetos. Explora para encontrar pistas o llaves.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {game.inventory.map((item) => (
                  <div
                    key={item}
                    className="animate-fade-slide inline-flex items-center gap-2 rounded-2xl border border-amber-300/70 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 shadow-xs dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-200"
                  >
                    <span className="text-base">{getItemEmoji(item)}</span>
                    <span className="capitalize">{formatItemName(item)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Historias rapidas + Boton grande Explorar mas historias */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-violet-500/20 dark:bg-[#17102f]">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Historias recomendadas
              </span>
              <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-200">
                {catalog.length} disponibles
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {quickStories.map((story) => {
                const active = selectedStory?.id === story.id;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => onSelectStory(story)}
                    className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition ${
                      active
                        ? 'border-violet-500 bg-violet-50/90 ring-1 ring-violet-400 dark:bg-violet-950/60'
                        : 'border-slate-200 bg-slate-50/60 hover:border-violet-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.07]'
                    }`}
                  >
                    <span className="text-xl shrink-0">
                      {getGenreIcon(story.genre, story.has_errors)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {formatStoryTitle(story.title)}
                      </p>
                      <p className="truncate text-[10px] capitalize text-slate-500 dark:text-slate-400">
                        {story.genre}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setCatalogModalOpen(true)}
              className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-teal-500 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:from-violet-500 hover:to-teal-400"
            >
              <Compass className="h-4 w-4" />
              Explorar más historias ({catalog.length})
            </button>
          </div>

          {/* 4. Diario de viaje */}
          {visitedScenes.length > 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-violet-500/20 dark:bg-[#17102f]">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                <Footprints className="h-4 w-4 text-teal-500" />
                Diario de viaje
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {visitedScenes.map((sc, idx) => (
                  <span
                    key={sc}
                    className={`rounded-lg px-2 py-0.5 font-mono text-[11px] font-semibold ${
                      sc === game?.scene
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                    }`}
                  >
                    {idx + 1}. {sc}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Modal amplio para explorar todas las historias por genero */}
      {catalogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
            onClick={() => setCatalogModalOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Explorar catálogo de historias"
            className="animate-fade-slide relative z-10 flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-violet-500/25 dark:bg-[#140e29]"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-violet-500/20">
              <div className="flex items-center gap-2.5">
                <Compass className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                <h2 className="text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
                  Catálogo de Historias ({catalog.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCatalogModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-slate-200 px-6 py-3 dark:border-violet-500/15">
              <div className="flex flex-wrap gap-1.5">
                {genres.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGenreFilter(g)}
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize transition ${
                      genreFilter === g
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredStories.map((story) => {
                const isSelected = selectedStory?.id === story.id;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => {
                      onSelectStory(story);
                      setCatalogModalOpen(false);
                    }}
                    className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-violet-500 bg-violet-50/80 ring-2 ring-violet-400/40 dark:bg-violet-950/50'
                        : 'border-slate-200 bg-slate-50/70 hover:border-violet-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-violet-400/40 dark:hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-2xl">{getGenreIcon(story.genre, story.has_errors)}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${
                          story.has_errors
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/25 dark:text-rose-200'
                            : 'bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-200'
                        }`}
                      >
                        {story.has_errors ? 'Con errores' : story.genre}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                      {formatStoryTitle(story.title)}
                    </h3>
                    <p className="mt-1 line-clamp-3 text-xs text-slate-500 dark:text-slate-400">
                      {story.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}