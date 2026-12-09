import { useState, type KeyboardEvent } from 'react';
import { AlertCircle, BookOpen, Bug, ChevronDown, ChevronUp, Play, Sparkles } from 'lucide-react';

interface ScriptEditorProps {
  script: string;
  onChange: (value: string) => void;
  onAnalyze: () => void;
  onLoadValid: () => void;
  onLoadBroken: () => void;
  isLoading: boolean;
  loadingLabel?: string | null;
  syntaxError: string | null;
}

export function ScriptEditor({
  script,
  onChange,
  onAnalyze,
  onLoadValid,
  onLoadBroken,
  isLoading,
  loadingLabel,
  syntaxError,
}: ScriptEditorProps) {
  const [showHelp, setShowHelp] = useState(false);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = script.slice(0, start) + '  ' + script.slice(end);
      onChange(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-violet-600" />
          <h2 className="text-xs font-bold tracking-wider text-violet-900 uppercase">
            Editor de Guion
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowHelp((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-violet-700"
        >
          <BookOpen className="h-3.5 w-3.5" />
          Sintaxis
          {showHelp ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {showHelp && (
        <div className="mb-3 rounded-xl border border-violet-100 bg-violet-50/70 p-3 text-xs text-slate-700">
          <p className="mb-1.5 font-semibold text-violet-950">
            Instrucciones del mini-lenguaje (todas terminan en <code className="font-mono">.</code>):
          </p>
          <ul className="grid grid-cols-1 gap-1 font-mono text-[11px] text-slate-700 sm:grid-cols-2">
            <li><span className="font-semibold text-violet-700">escena(id).</span> — Declara escena</li>
            <li><span className="font-semibold text-violet-700">texto(&apos;...&apos;).</span> — Narración</li>
            <li><span className="font-semibold text-violet-700">opcion(&apos;Texto&apos;, id).</span> — Decisión</li>
            <li><span className="font-semibold text-violet-700">obtiene(obj).</span> — Da objeto</li>
            <li><span className="font-semibold text-violet-700">requiere(obj).</span> — Exige objeto</li>
            <li><span className="font-semibold text-violet-700">final(&apos;Título&apos;).</span> — Marca final</li>
          </ul>
        </div>
      )}

      <textarea
        value={script}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        aria-label="Editor de guion interactivo"
        placeholder="escena(inicio).&#10;  texto('Tu historia comienza aqui.').&#10;  final('Fin')."
        className="min-h-[380px] w-full flex-1 resize-y rounded-xl border border-slate-800 bg-[#1e1248] p-4 font-mono text-xs leading-relaxed text-violet-100 shadow-inner outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-400/30"
      />

      {syntaxError && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Error al analizar el guion</p>
            <p className="mt-0.5 font-mono text-[11px]">{syntaxError}</p>
          </div>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onLoadValid}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" />
          Válida
        </button>

        <button
          type="button"
          onClick={onLoadBroken}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-600 disabled:opacity-50"
        >
          <Bug className="h-4 w-4" />
          Con errores
        </button>
      </div>

      <button
        type="button"
        onClick={onAnalyze}
        disabled={isLoading}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-base font-bold text-slate-950 shadow-sm transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-wait disabled:opacity-60"
      >
        <Play className="h-4 w-4 fill-current" />
        {isLoading ? (loadingLabel || 'Analizando con Prolog...') : 'Analizar y Jugar'}
      </button>
    </section>
  );
}