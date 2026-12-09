import { Backpack, Flag, Lock, RotateCcw, Sparkles } from 'lucide-react';
import type { GameState } from '../types/story';

interface PlayPanelProps {
  game: GameState | null;
  onChooseOption: (target: string) => void;
  onRestart: () => void;
  isAdvancing: boolean;
}

export function PlayPanel({ game, onChooseOption, onRestart, isAdvancing }: PlayPanelProps) {
  if (!game) {
    return (
      <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center">
        <p className="text-sm font-medium text-slate-600">
          Presiona <span className="font-bold text-amber-600">Analizar y Jugar</span> para comenzar la historia.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Cabecera de escena actual */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-900">
          Escena: <code className="font-mono">{game.scene}</code>
        </span>

        <button
          type="button"
          onClick={onRestart}
          disabled={isAdvancing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-violet-700 disabled:opacity-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reiniciar partida
        </button>
      </div>

      {/* Narracion de la escena */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <p className="text-sm leading-relaxed text-slate-800 sm:text-base">
          {game.text || 'Esta escena no tiene texto descriptivo.'}
        </p>

        {game.newly_obtained.length > 0 && (
          <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-800">
            <Sparkles className="h-4 w-4 text-teal-600" />
            <span>
              Objeto obtenido:{' '}
              {game.newly_obtained.map((item) => item.replaceAll('_', ' ')).join(', ')}
            </span>
          </div>
        )}
      </div>

      {/* Inventario */}
      <div>
        <div className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
          <Backpack className="h-3.5 w-3.5" />
          Inventario
        </div>
        {game.inventory.length === 0 ? (
          <p className="text-xs italic text-slate-400">No llevas ningún objeto todavía.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {game.inventory.map((item) => (
              <span
                key={item}
                className="inline-flex items-center rounded-full bg-amber-400/90 px-3.5 py-1 text-xs font-bold text-slate-900 shadow-xs"
              >
                {item.replaceAll('_', ' ')}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Decisiones o Final alcanzado */}
      {game.is_ending ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Flag className="h-5 w-5" />
          </div>
          <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
            Final alcanzado
          </p>
          <h3 className="mt-1 text-lg font-bold text-emerald-950">{game.ending_title}</h3>
          <button
            type="button"
            onClick={onRestart}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <RotateCcw className="h-4 w-4" />
            Volver a jugar
          </button>
        </div>
      ) : (
        <div>
          <p className="mb-2.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
            Decisiones
          </p>

          {game.options.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900">
              Callejón sin salida: esta escena no tiene opciones disponibles ni está marcada como final.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {game.options.map((opt, idx) => {
                if (opt.available) {
                  return (
                    <button
                      key={`${opt.target}-${idx}`}
                      type="button"
                      disabled={isAdvancing}
                      onClick={() => onChooseOption(opt.target)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl bg-violet-600 px-4 py-3 text-left text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 active:scale-[0.99] disabled:opacity-60"
                    >
                      <span>{opt.label}</span>
                      {opt.requires.length > 0 && (
                        <span className="shrink-0 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-medium">
                          requiere {opt.requires.join(', ')}
                        </span>
                      )}
                    </button>
                  );
                }

                return (
                  <button
                    key={`${opt.target}-${idx}`}
                    type="button"
                    disabled
                    title={`Necesitas: ${opt.missing.join(', ')}`}
                    className="flex w-full cursor-not-allowed items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-left text-sm font-medium text-slate-400"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Lock className="h-4 w-4 shrink-0" />
                      {opt.label}
                    </span>
                    <span className="shrink-0 rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {opt.missing.length > 0
                        ? `requiere ${opt.missing.join(', ')}`
                        : 'destino inexistente'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}