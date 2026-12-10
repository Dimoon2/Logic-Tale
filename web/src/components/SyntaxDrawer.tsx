import { useEffect, useState } from 'react';
import { Check, Copy, PlusCircle, Sparkles, X } from 'lucide-react';
import { SlimeMascot } from './SlimeMascot';

interface SyntaxDrawerProps {
  open: boolean;
  onClose: () => void;
  onInsertSnippet: (snippet: string) => void;
}

const COMMANDS = [
  {
    cmd: 'escena(id).',
    badge: 'Obligatoria',
    color: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200',
    desc: 'Declara una nueva escena. El identificador va en minúsculas (ej. inicio, cueva_norte). Toda historia debe tener escena(inicio).',
    example: 'escena(cueva).',
  },
  {
    cmd: "texto('...').",
    badge: 'Narración',
    color: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200',
    desc: 'Texto narrativo que leerá el jugador al entrar en esta escena.',
    example: "  texto('La cueva esta iluminada por cristales azules.').",
  },
  {
    cmd: "opcion('Etiqueta', destino).",
    badge: 'Decisión',
    color: 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-200',
    desc: 'Crea un botón de decisión que lleva a otra escena declarada.',
    example: "  opcion('Cruzar el puente', puente).",
  },
  {
    cmd: 'obtiene(objeto).',
    badge: 'Inventario',
    color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
    desc: 'Entrega automáticamente un objeto al inventario del jugador al llegar a esta escena.',
    example: '  obtiene(llave_dorada).',
  },
  {
    cmd: 'requiere(objeto).',
    badge: 'Condición',
    color: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200',
    desc: 'Bloquea cualquier botón hacia esta escena hasta que el jugador tenga el objeto en su inventario.',
    example: '  requiere(llave_dorada).',
  },
  {
    cmd: "final('Título').",
    badge: 'Cierre',
    color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200',
    desc: 'Marca la escena como un final válido de la historia. Sin esto, una escena sin opciones será un callejón sin salida.',
    example: "  final('El tesoro del dragon').",
  },
];

const TEMPLATE_SNIPPET = `
escena(nueva_escena).
  texto('Describe aqui lo que ocurre cuando el jugador llega a esta escena.').
  obtiene(objeto_ejemplo).
  opcion('Volver al inicio', inicio).`;

export function SyntaxDrawer({ open, onClose, onInsertSnippet }: SyntaxDrawerProps) {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Fondo oscurecido */}
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Panel lateral */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Guía de sintaxis del mini-lenguaje"
        className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl dark:border-violet-500/20 dark:bg-[#140e29]"
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-violet-500/20">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Guía de Sintaxis e Instrucciones
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Cerrar guía"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <SlimeMascot
            mood="happy"
            size="sm"
            message="¡Recuerda! Todas las instrucciones terminan en punto (.) y puedes escribir comentarios usando % al inicio de la línea."
          />

          {/* Pasos rapidos */}
          <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4 dark:border-violet-500/25 dark:bg-violet-950/35">
            <h3 className="text-xs font-bold tracking-wider text-violet-900 uppercase dark:text-violet-200">
              Cómo escribir tu historia en 3 pasos
            </h3>
            <ol className="mt-2.5 space-y-1.5 pl-4 text-xs text-slate-700 list-decimal dark:text-slate-300">
              <li>
                Empieza siempre con <code className="font-mono font-semibold text-violet-700 dark:text-violet-300">escena(inicio).</code> y su descripción.
              </li>
              <li>
                Conecta escenas con <code className="font-mono font-semibold text-violet-700 dark:text-violet-300">opcion(&apos;Texto&apos;, destino).</code> y agrega puzles con <code className="font-mono font-semibold text-violet-700 dark:text-violet-300">obtiene</code> / <code className="font-mono font-semibold text-violet-700 dark:text-violet-300">requiere</code>.
              </li>
              <li>
                Cierra cada rama con <code className="font-mono font-semibold text-violet-700 dark:text-violet-300">final(&apos;Título&apos;).</code> y presiona <strong>Analizar y Jugar</strong> para que Prolog audite la trama.
              </li>
            </ol>

            <button
              type="button"
              onClick={() => {
                onInsertSnippet(TEMPLATE_SNIPPET);
                onClose();
              }}
              className="mt-3.5 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-violet-700"
            >
              <PlusCircle className="h-4 w-4" />
              Insertar plantilla de escena en el editor
            </button>
          </div>

          {/* Lista de comandos */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Diccionario de instrucciones
            </h3>

            {COMMANDS.map((item) => (
              <div
                key={item.cmd}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-violet-500/15 dark:bg-white/[0.03]"
              >
                <div className="flex items-center justify-between gap-2">
                  <code className="font-mono text-xs font-bold text-slate-900 dark:text-violet-200">
                    {item.cmd}
                  </code>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${item.color}`}>
                    {item.badge}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.desc}
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-[#160e36] px-3 py-2 font-mono text-[11px] text-emerald-300">
                  <span className="truncate">{item.example}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.example, item.cmd)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-sans font-semibold text-white transition hover:bg-white/20"
                  >
                    {copiedCmd === item.cmd ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copiar
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}