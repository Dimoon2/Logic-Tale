import { useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from 'react';
import {
  AlertCircle,
  BookOpen,
  Download,
  Play,
  Upload,
} from 'lucide-react';
import type { StoryCatalogItem } from '../types/story';
import { formatStoryTitle, getGenreIcon } from '../utils/visuals';
import { SyntaxDrawer } from './SyntaxDrawer';

interface ScriptEditorProps {
  script: string;
  onChange: (value: string) => void;
  onAnalyze: () => void;
  catalog: StoryCatalogItem[];
  selectedStoryId: string;
  onSelectStory: (story: StoryCatalogItem) => void;
  isLoading: boolean;
  loadingLabel?: string | null;
  syntaxError: string | null;
}

const KEYWORDS = new Set(['escena', 'texto', 'opcion', 'requiere', 'obtiene', 'final']);

function highlightLine(line: string, lineIndex: number): ReactNode[] {
  const nodes: ReactNode[] = [];
  let i = 0;
  let tokenKey = 0;

  while (i < line.length) {
    const ch = line[i];

    // Comentario % hasta fin de linea
    if (ch === '%') {
      nodes.push(
        <span key={`${lineIndex}-${tokenKey++}`} className="italic text-slate-400/75">
          {line.slice(i)}
        </span>,
      );
      break;
    }

    // Cadena entre comillas '...' o "..."
    if (ch === '\'' || ch === '"') {
      const quote = ch;
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\' && j + 1 < line.length) {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      nodes.push(
        <span key={`${lineIndex}-${tokenKey++}`} className="text-emerald-300">
          {line.slice(i, j)}
        </span>,
      );
      i = j;
      continue;
    }

    // Palabra / identificador
    if (/[a-zA-Z_]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[a-zA-Z0-9_]/.test(line[j])) {
        j++;
      }
      const word = line.slice(i, j);
      const restTrimmed = line.slice(j).trimStart();
      if (KEYWORDS.has(word) && restTrimmed.startsWith('(')) {
        nodes.push(
          <span key={`${lineIndex}-${tokenKey++}`} className="font-bold text-fuchsia-300">
            {word}
          </span>,
        );
      } else {
        nodes.push(
          <span key={`${lineIndex}-${tokenKey++}`} className="text-amber-200">
            {word}
          </span>,
        );
      }
      i = j;
      continue;
    }

    // Puntuacion de sintaxis
    if ('(),.'.includes(ch)) {
      nodes.push(
        <span key={`${lineIndex}-${tokenKey++}`} className="text-sky-300">
          {ch}
        </span>,
      );
      i++;
      continue;
    }

    // Espacios u otros caracteres
    let j = i + 1;
    while (j < line.length && !'%\'"(),.'.includes(line[j]) && !/[a-zA-Z_]/.test(line[j])) {
      j++;
    }
    nodes.push(
      <span key={`${lineIndex}-${tokenKey++}`} className="text-violet-100">
        {line.slice(i, j)}
      </span>,
    );
    i = j;
  }

  return nodes.length > 0 ? nodes : [<span key={`${lineIndex}-empty`}> </span>];
}

export function ScriptEditor({
  script,
  onChange,
  onAnalyze,
  catalog,
  selectedStoryId,
  onSelectStory,
  isLoading,
  loadingLabel,
  syntaxError,
}: ScriptEditorProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const lines = useMemo(() => script.split('\n'), [script]);

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const { scrollTop, scrollLeft } = e.currentTarget;
    if (preRef.current) {
      preRef.current.scrollTop = scrollTop;
      preRef.current.scrollLeft = scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = scrollTop;
    }
  };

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

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    onChange(text);
    e.target.value = '';
  };

  const handleExportFile = () => {
    const blob = new Blob([script], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedStoryId || 'mi-historia'}.story`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleInsertSnippet = (snippet: string) => {
    const trimmed = script.trimEnd();
    onChange(trimmed ? `${trimmed}\n\n${snippet.trimStart()}` : snippet.trimStart());
  };

  return (
    <>
      <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-violet-500/20 dark:bg-[#17102f]">
        {/* Cabecera del editor */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-600 dark:bg-violet-400" />
            <h2 className="text-xs font-bold tracking-wider text-violet-950 uppercase dark:text-violet-200">
              Editor de Guion
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-500 dark:bg-white/10 dark:text-slate-300">
              {lines.length} líneas
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".story,.txt,.pl"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Importar archivo .story"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Upload className="h-3.5 w-3.5" />
              Importar
            </button>

            <button
              type="button"
              onClick={handleExportFile}
              title="Descargar guion como .story"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-violet-100 px-2.5 py-1.5 text-xs font-bold text-violet-800 transition hover:bg-violet-200 dark:bg-violet-500/25 dark:text-violet-200 dark:hover:bg-violet-500/35"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Sintaxis
            </button>
          </div>
        </div>

        {/* Selector de plantilla / historia del catalogo */}
        {catalog.length > 0 && (
          <div className="mb-3">
            <label
              htmlFor="studio-story-select"
              className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400"
            >
              Cargar historia de ejemplo (válidas y demos con errores):
            </label>
            <select
              id="studio-story-select"
              value={selectedStoryId}
              onChange={(e) => {
                const found = catalog.find((s) => s.id === e.target.value);
                if (found) onSelectStory(found);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-violet-500/25 dark:bg-[#110b26] dark:text-slate-100"
            >
              {catalog.map((item) => (
                <option key={item.id} value={item.id}>
                  {getGenreIcon(item.genre, item.has_errors)} {formatStoryTitle(item.title)} — [{item.genre}]
                  {item.has_errors ? ' (Demo con errores)' : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Area de codigo con numeros de linea y resaltado de sintaxis */}
        <div className="relative flex h-[390px] overflow-hidden rounded-xl border border-slate-800 bg-[#140c33] shadow-inner focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-400/30">
          {/* Numeros de linea */}
          <div
            ref={gutterRef}
            aria-hidden="true"
            className="w-10 shrink-0 overflow-hidden border-r border-white/10 bg-[#0f0827] py-4 pr-2 text-right font-mono text-xs leading-6 text-violet-300/45 select-none"
          >
            {lines.map((_, idx) => (
              <div key={idx}>{idx + 1}</div>
            ))}
          </div>

          {/* Contenedor superpuesto pre + textarea */}
          <div className="relative flex-1 overflow-hidden">
            <pre
              ref={preRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden p-4 font-mono text-xs leading-6 whitespace-pre"
            >
              {lines.map((line, idx) => (
                <div key={idx}>{highlightLine(line, idx)}</div>
              ))}
            </pre>

            <textarea
              value={script}
              onChange={(e) => onChange(e.target.value)}
              onScroll={handleScroll}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              aria-label="Editor de guion interactivo"
              placeholder="escena(inicio).&#10;  texto('Tu historia comienza aqui.').&#10;  final('Fin')."
              className="relative z-10 h-full w-full resize-none overflow-auto bg-transparent p-4 font-mono text-xs leading-6 whitespace-pre text-transparent caret-amber-300 outline-none selection:bg-violet-500/40"
            />
          </div>
        </div>

        {/* Error de sintaxis */}
        {syntaxError && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <div>
              <p className="font-semibold">Error al analizar el guion</p>
              <p className="mt-0.5 font-mono text-[11px]">{syntaxError}</p>
            </div>
          </div>
        )}

        {/* Boton principal de analisis */}
        <button
          type="button"
          onClick={onAnalyze}
          disabled={isLoading}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-sm transition hover:from-amber-300 hover:to-amber-400 active:scale-[0.99] disabled:cursor-wait disabled:opacity-60 sm:text-base"
        >
          <Play className="h-4 w-4 fill-current" />
          {isLoading ? (loadingLabel || 'Analizando con Prolog...') : 'Analizar y Jugar'}
        </button>
      </section>

      <SyntaxDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onInsertSnippet={handleInsertSnippet}
      />
    </>
  );
}