import { useCallback, useEffect, useState } from 'react';
import { Gamepad2, GitFork, ShieldCheck } from 'lucide-react';
import { AuditPanel } from './components/AuditPanel';
import { PlayPanel } from './components/PlayPanel';
import { ScriptEditor } from './components/ScriptEditor';
import { VisualMap } from './components/VisualMap';
import { BROKEN_STORY_PRESET, VALID_STORY_PRESET } from './data/presets';
import { advanceGame, analyzeStory } from './services/api';
import type { GameState, VerificationReport } from './types/story';

type RightTab = 'play' | 'map' | 'audit';

export function App() {
  const [script, setScript] = useState<string>(VALID_STORY_PRESET);
  const [activeTab, setActiveTab] = useState<RightTab>('play');
  const [verification, setVerification] = useState<VerificationReport | null>(null);
  const [game, setGame] = useState<GameState | null>(null);
  const [initialGame, setInitialGame] = useState<GameState | null>(null);
  const [syntaxError, setSyntaxError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAdvancing, setIsAdvancing] = useState<boolean>(false);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [wakingStatus, setWakingStatus] = useState<string | null>(null);

  const handleWaking = useCallback((attempt: number, maxAttempts: number) => {
    setApiOnline(null);
    setWakingStatus(`Despertando motor Prolog (${attempt}/${maxAttempts})...`);
  }, []);

  const runAnalysis = useCallback(
    async (storyText: string) => {
      setIsLoading(true);
      setSyntaxError(null);
      setWakingStatus(null);
      try {
        const data = await analyzeStory(storyText, handleWaking);
        setApiOnline(true);
        if (data.ok && data.verification && data.game) {
          setVerification(data.verification);
          setGame(data.game);
          setInitialGame(data.game);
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

  useEffect(() => {
    runAnalysis(VALID_STORY_PRESET);
  }, [runAnalysis]);

  const handleLoadPreset = (preset: string, targetTab?: RightTab) => {
    setScript(preset);
    if (targetTab) setActiveTab(targetTab);
    runAnalysis(preset);
  };

  const handleChooseOption = async (target: string) => {
    if (!game) return;
    setIsAdvancing(true);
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
        setGame(res.game);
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

  const handleRestart = () => {
    if (initialGame) {
      setGame(initialGame);
    } else {
      runAnalysis(script);
    }
  };

  const anomalyCount = verification
    ? verification.unreachable_scenes.length +
      verification.impossible_endings.length +
      verification.dead_ends.length +
      verification.inevitable_loops.length +
      verification.broken_references.length
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-violet-50/40 to-slate-100">
      {/* Barra superior */}
      <header className="border-b border-violet-950/20 bg-[#251359] text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 font-mono text-sm font-black text-slate-950">
                LT
              </span>
              <h1 className="text-lg font-bold tracking-tight sm:text-xl">
                Logic Tale · Verificador Lógico de Tramas
              </h1>
            </div>
            <p className="mt-0.5 text-xs text-violet-200">
              Motor declarativo en SWI-Prolog (DCGs, espacio de estados e inventario)
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium">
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
                  ? 'SWI-Prolog conectado'
                  : apiOnline === false
                    ? 'SWI-Prolog desconectado'
                    : 'Conectando con Prolog...'}
            </span>
          </div>
        </div>
      </header>

      {/* Contenido principal en dos paneles */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ScriptEditor
            script={script}
            onChange={setScript}
            onAnalyze={() => runAnalysis(script)}
            onLoadValid={() => handleLoadPreset(VALID_STORY_PRESET, 'play')}
            onLoadBroken={() => handleLoadPreset(BROKEN_STORY_PRESET, 'audit')}
            isLoading={isLoading}
            loadingLabel={wakingStatus}
            syntaxError={syntaxError}
          />
        </div>

        <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          {/* Pestañas del panel derecho */}
          <div className="mb-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('play')}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'play'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-violet-700'
              }`}
            >
              <Gamepad2 className="h-4 w-4" />
              Jugar
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('map')}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'map'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-teal-700'
              }`}
            >
              <GitFork className="h-4 w-4" />
              Mapa Visual
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('audit')}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'audit'
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-rose-600'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Auditoría</span>
              {verification && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    activeTab === 'audit'
                      ? 'bg-white/25 text-white'
                      : anomalyCount > 0
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {anomalyCount}
                </span>
              )}
            </button>
          </div>

          {/* Contenido de la pestaña activa */}
          <div className="flex-1">
            {activeTab === 'play' && (
              <PlayPanel
                game={game}
                onChooseOption={handleChooseOption}
                onRestart={handleRestart}
                isAdvancing={isAdvancing}
              />
            )}

            {activeTab === 'map' && (
              <VisualMap graph={verification?.graph ?? null} currentScene={game?.scene ?? null} />
            )}

            {activeTab === 'audit' && <AuditPanel report={verification} />}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;