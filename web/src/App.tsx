import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  BookOpen,
  Gamepad2,
  GitFork,
  Moon,
  PenTool,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { AuditPanel } from './components/AuditPanel';
import { PlayPanel } from './components/PlayPanel';
import { ScriptEditor } from './components/ScriptEditor';
import { StoryMode } from './components/StoryMode';
import { VisualMap } from './components/VisualMap';
import { BROKEN_STORY_PRESET, VALID_STORY_PRESET } from './data/presets';
import { advanceGame, analyzeStory, fetchStories, requestHint } from './services/api';
import type {
  GameState,
  HintData,
  StoryCatalogItem,
  VerificationReport,
} from './types/story';

type AppMode = 'story' | 'create';
type CreateTab = 'play' | 'map' | 'audit';

const MAX_HINTS = 3;
const DEFAULT_STORY_ID = 'misterio-expreso-de-medianoche';

const FALLBACK_CATALOG: StoryCatalogItem[] = [
  {
    id: 'valid-adventure',
    title: 'El Faro de la Niebla',
    genre: 'aventura / misterio',
    icon: '📜',
    description: 'Historia principal completa con objetos, requisitos y 2 finales válidos.',
    has_errors: false,
    script: VALID_STORY_PRESET,
  },
  {
    id: 'broken-adventure',
    title: 'El Sendero Maldito (Demo Errores)',
    genre: 'aventura',
    icon: '🧪',
    description: 'Historia con errores intencionales para demostrar el verificador.',
    has_errors: true,
    script: BROKEN_STORY_PRESET,
  },
];

export function App() {
  const [mode, setMode] = useState<AppMode>('story');
  const [createTab, setCreateTab] = useState<CreateTab>('play');

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem('logic-tale-theme');
    return saved ? saved === 'dark' : true;
  });

  const [catalog, setCatalog] = useState<StoryCatalogItem[]>(FALLBACK_CATALOG);
  const [selectedStoryId, setSelectedStoryId] = useState<string>(DEFAULT_STORY_ID);
  const [script, setScript] = useState<string>(VALID_STORY_PRESET);

  const [verification, setVerification] = useState<VerificationReport | null>(null);
  const [game, setGame] = useState<GameState | null>(null);
  const [initialGame, setInitialGame] = useState<GameState | null>(null);
  const [history, setHistory] = useState<GameState[]>([]);
  const [visitedScenes, setVisitedScenes] = useState<string[]>([]);

  const [hint, setHint] = useState<HintData | null>(null);
  const [hintsRemaining, setHintsRemaining] = useState<number>(MAX_HINTS);
  const [isAskingHint, setIsAskingHint] = useState<boolean>(false);

  const [syntaxError, setSyntaxError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAdvancing, setIsAdvancing] = useState<boolean>(false);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [wakingStatus, setWakingStatus] = useState<string | null>(null);

  // Control del ancho ajustable del editor a la derecha en Modo Crear
  const studioContainerRef = useRef<HTMLDivElement>(null);
  const [editorWidth, setEditorWidth] = useState<number>(500);
  const [isResizingEditor, setIsResizingEditor] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('logic-tale-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    if (!isResizingEditor) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (!studioContainerRef.current) return;
      const rect = studioContainerRef.current.getBoundingClientRect();
      const nextWidth = rect.right - e.clientX;
      const maxWidth = Math.max(360, rect.width * 0.65);
      const clamped = Math.min(Math.max(nextWidth, 340), maxWidth);
      setEditorWidth(Math.round(clamped));
    };

    const handlePointerUp = () => {
      setIsResizingEditor(false);
    };

    document.body.style.cursor = 'col-resize';
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      document.body.style.cursor = '';
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isResizingEditor]);

  const handleWaking = useCallback((attempt: number, maxAttempts: number) => {
    setApiOnline(null);
    setWakingStatus(`Despertando motor Prolog (${attempt}/${maxAttempts})...`);
  }, []);

  const runAnalysis = useCallback(
    async (storyText: string) => {
      setIsLoading(true);
      setSyntaxError(null);
      setWakingStatus(null);
      setHint(null);
      setHintsRemaining(MAX_HINTS);
      try {
        const data = await analyzeStory(storyText, handleWaking);
        setApiOnline(true);
        if (data.ok && data.verification && data.game) {
          setVerification(data.verification);
          setGame(data.game);
          setInitialGame(data.game);
          setHistory([]);
          setVisitedScenes([data.game.scene]);
        } else {
          setSyntaxError(data.error || 'No se pudo analizar el guion.');
        }
      } catch (err) {
        setApiOnline(false);
        setSyntaxError(
          err instanceof Error
            ? `${err.message}. Asegúrate de que el servidor SWI-Prolog esté ejecutándose.`
            : 'No se pudo conectar con el servidor SWI-Prolog.',
        );
      } finally {
        setIsLoading(false);
        setWakingStatus(null);
      }
    },
    [handleWaking],
  );

  // Carga inicial: prioriza Asesinato en el Expreso de Medianoche
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const catRes = await fetchStories(handleWaking);
        if (mounted && catRes.ok && catRes.stories && catRes.stories.length > 0) {
          setCatalog(catRes.stories);
          const defaultStory =
            catRes.stories.find((s) => s.id === DEFAULT_STORY_ID) ||
            catRes.stories.find((s) => s.title.toLowerCase().includes('expreso de medianoche')) ||
            catRes.stories.find((s) => !s.has_errors) ||
            catRes.stories[0];

          setSelectedStoryId(defaultStory.id);
          setScript(defaultStory.script);
          await runAnalysis(defaultStory.script);
          return;
        }
      } catch {
        // Respaldo offline si el servidor no responde
      }
      if (mounted) {
        setSelectedStoryId('valid-adventure');
        await runAnalysis(VALID_STORY_PRESET);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [handleWaking, runAnalysis]);

  const handleSelectStory = (story: StoryCatalogItem) => {
    setSelectedStoryId(story.id);
    setScript(story.script);
    if (mode === 'create' && story.has_errors) {
      setCreateTab('audit');
    }
    runAnalysis(story.script);
  };

  const handleChooseOption = async (target: string) => {
    if (!game) return;
    setIsAdvancing(true);
    setHint(null);
    try {
      const res = await advanceGame(
        {
          scene: game.scene,
          inventory: game.inventory,
          target,
          script,
        },
        handleWaking,
      );
      setApiOnline(true);
      if (res.ok && res.game) {
        const nextGame = res.game;
        setHistory((prev) => [...prev, game]);
        setGame(nextGame);
        setVisitedScenes((prev) =>
          prev.includes(nextGame.scene) ? prev : [...prev, nextGame.scene],
        );
      } else if (res.error) {
        setSyntaxError(res.error);
      }
    } catch {
      setApiOnline(false);
      setSyntaxError('Se perdió la conexión con el motor SWI-Prolog.');
    } finally {
      setIsAdvancing(false);
      setWakingStatus(null);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prevGame = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setGame(prevGame);
    setHint(null);
  };

  const handleRestart = () => {
    setHint(null);
    setHintsRemaining(MAX_HINTS);
    setHistory([]);
    if (initialGame) {
      setGame(initialGame);
      setVisitedScenes([initialGame.scene]);
    } else {
      runAnalysis(script);
    }
  };

  const handleAskHint = async () => {
    if (!game || hintsRemaining <= 0) return;
    setIsAskingHint(true);
    try {
      const res = await requestHint(
        {
          scene: game.scene,
          inventory: game.inventory,
          script,
        },
        handleWaking,
      );
      if (res.ok && res.hint) {
        setHint(res.hint);
        setHintsRemaining((prev) => Math.max(0, prev - 1));
      }
    } catch {
      setHint({
        status: 'error',
        message: 'No pude consultar a Prolog ahora mismo. Revisa la conexión.',
      });
    } finally {
      setIsAskingHint(false);
      setWakingStatus(null);
    }
  };

  const selectedStory = catalog.find((s) => s.id === selectedStoryId) ?? null;

  const anomalyCount = verification
    ? verification.unreachable_scenes.length +
      verification.impossible_endings.length +
      verification.dead_ends.length +
      verification.inevitable_loops.length +
      verification.broken_references.length
    : 0;

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-100 via-violet-50/40 to-slate-100 transition-colors dark:from-[#0c071b] dark:via-[#120b28] dark:to-[#0c071b]">
      {/* Barra superior a pantalla completa */}
      <header className="sticky top-0 z-30 border-b border-violet-950/20 bg-[#251359]/95 text-white shadow-sm backdrop-blur-md dark:border-violet-500/20 dark:bg-[#130b2b]/95">
        <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img
              src="./favicon.svg"
              alt="Mascota Slime de Logic Tale"
              className="h-9 w-9 rounded-xl bg-white/10 p-1 shadow-xs"
            />
            <div>
              <h1 className="text-base font-extrabold tracking-tight sm:text-lg">
                Logic Tale
              </h1>
              <p className="text-[11px] text-violet-200/90">
                Historias interactivas y verificador lógico en SWI-Prolog
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Switch entre Modo Historia y Modo Crear */}
            <div className="flex rounded-xl bg-white/10 p-1">
              <button
                type="button"
                onClick={() => setMode('story')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mode === 'story'
                    ? 'bg-amber-400 text-slate-950 shadow-xs'
                    : 'text-violet-100 hover:bg-white/10'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Modo Historia
              </button>

              <button
                type="button"
                onClick={() => setMode('create')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mode === 'create'
                    ? 'bg-amber-400 text-slate-950 shadow-xs'
                    : 'text-violet-100 hover:bg-white/10'
                }`}
              >
                <PenTool className="h-3.5 w-3.5" />
                Modo Crear
              </button>
            </div>

            {/* Boton modo oscuro */}
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={isDark ? 'Modo claro' : 'Modo oscuro'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-violet-100 transition hover:bg-white/20"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Estado de conexion con Prolog */}
            <div className="hidden items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium sm:inline-flex">
              <span
                className={`h-2 w-2 rounded-full ${
                  apiOnline === true
                    ? 'bg-emerald-400'
                    : apiOnline === false
                      ? 'bg-rose-400'
                      : 'animate-pulse bg-amber-300'
                }`}
              />
              <span>
                {wakingStatus
                  ? wakingStatus
                  : apiOnline === true
                    ? 'Prolog activo'
                    : apiOnline === false
                      ? 'Sin conexión'
                      : 'Conectando...'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido principal a pantalla completa */}
      <main className="flex w-full flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8">
        {mode === 'story' ? (
          <StoryMode
            catalog={catalog}
            selectedStory={selectedStory}
            onSelectStory={handleSelectStory}
            game={game}
            verification={verification}
            visitedScenes={visitedScenes}
            onChooseOption={handleChooseOption}
            onUndo={handleUndo}
            canUndo={history.length > 0}
            onRestart={handleRestart}
            onAskHint={handleAskHint}
            hint={hint}
            hintsRemaining={hintsRemaining}
            maxHints={MAX_HINTS}
            isAskingHint={isAskingHint}
            isLoadingStory={isLoading}
            isAdvancing={isAdvancing}
            onOpenStudio={() => setMode('create')}
          />
        ) : (
          <div
            ref={studioContainerRef}
            style={{ '--editor-w': `${editorWidth}px` } as CSSProperties}
            className={`flex flex-1 flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-0 ${
              isResizingEditor ? 'select-none' : ''
            }`}
          >
            {/* IZQUIERDA: Panel de Jugar / Mapa Visual / Auditoria */}
            <section className="flex min-w-0 flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-violet-500/20 dark:bg-[#17102f]">
              <div className="mb-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1.5 dark:bg-[#110b26]">
                <button
                  type="button"
                  onClick={() => setCreateTab('play')}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm ${
                    createTab === 'play'
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-violet-700 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <Gamepad2 className="h-4 w-4" />
                  Jugar
                </button>

                <button
                  type="button"
                  onClick={() => setCreateTab('map')}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm ${
                    createTab === 'map'
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-teal-700 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <GitFork className="h-4 w-4" />
                  Mapa Visual
                </button>

                <button
                  type="button"
                  onClick={() => setCreateTab('audit')}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm ${
                    createTab === 'audit'
                      ? 'bg-rose-500 text-white shadow-xs'
                      : 'text-slate-600 hover:text-rose-600 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Auditoría</span>
                  {verification && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                        createTab === 'audit'
                          ? 'bg-white/25 text-white'
                          : anomalyCount > 0
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/30 dark:text-rose-200'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/30 dark:text-emerald-200'
                      }`}
                    >
                      {anomalyCount}
                    </span>
                  )}
                </button>
              </div>

              <div className="flex flex-1 flex-col">
                {createTab === 'play' && (
                  <PlayPanel
                    game={game}
                    onChooseOption={handleChooseOption}
                    onUndo={handleUndo}
                    canUndo={history.length > 0}
                    onRestart={handleRestart}
                    isAdvancing={isAdvancing}
                  />
                )}

                {createTab === 'map' && (
                  <VisualMap
                    graph={verification?.graph ?? null}
                    currentScene={game?.scene ?? null}
                    isDark={isDark}
                  />
                )}

                {createTab === 'audit' && <AuditPanel report={verification} />}
              </div>
            </section>

            {/* Divisor vertical arrastrable (solo desktop) */}
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Ajustar ancho del editor de guion"
              title="Arrastra para ajustar el ancho del editor"
              onPointerDown={(e) => {
                e.preventDefault();
                setIsResizingEditor(true);
              }}
              className="group hidden w-4 shrink-0 cursor-col-resize items-center justify-center lg:flex"
            >
              <div
                className={`h-16 w-1 rounded-full transition-colors ${
                  isResizingEditor
                    ? 'bg-violet-500'
                    : 'bg-slate-300 group-hover:bg-violet-400 dark:bg-white/15 dark:group-hover:bg-violet-400'
                }`}
              />
            </div>

            {/* DERECHA: Editor de Guion con ancho ajustable */}
            <div className="flex w-full flex-col lg:w-[var(--editor-w)] lg:min-w-[340px] lg:max-w-[65%] lg:shrink-0">
              <ScriptEditor
                script={script}
                onChange={setScript}
                onAnalyze={() => runAnalysis(script)}
                catalog={catalog}
                selectedStoryId={selectedStoryId}
                onSelectStory={handleSelectStory}
                isLoading={isLoading}
                loadingLabel={wakingStatus}
                syntaxError={syntaxError}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;