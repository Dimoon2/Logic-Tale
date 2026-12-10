import { useEffect, useState } from 'react';
import { BookOpen, Check, Code2, Copy, PlusCircle, Sparkles, X } from 'lucide-react';
import { SlimeMascot } from './SlimeMascot';

interface SyntaxDrawerProps {
  open: boolean;
  onClose: () => void;
  onInsertSnippet: (snippet: string) => void;
}

type HelpTab = 'instructions' | 'syntax';

const COMMANDS = [
  {
    cmd: 'escena(id).',
    badge: 'Obligatoria',
    color: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200',
    desc: 'Declara una escena. Identificador en minúsculas. Toda historia debe empezar con escena(inicio).',
    example: 'escena(cueva).',
  },
  {
    cmd: "texto('...').",
    badge: 'Narración',
    color: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200',
    desc: 'Párrafo narrativo que leerá el jugador al entrar en esta escena.',
    example: "  texto('La cueva brilla con cristales azules.').",
  },
  {
    cmd: "opcion('Etiqueta', destino).",
    badge: 'Decisión',
    color: 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-200',
    desc: 'Crea un botón de decisión que conecta hacia otra escena declarada.',
    example: "  opcion('Cruzar el puente', puente).",
  },
  {
    cmd: 'obtiene(objeto).',
    badge: 'Inventario',
    color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
    desc: 'Entrega automáticamente el objeto al inventario al entrar en la escena.',
    example: '  obtiene(llave_dorada).',
  },
  {
    cmd: 'requiere(objeto).',
    badge: 'Condición',
    color: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200',
    desc: 'Bloquea las opciones hacia esta escena hasta que el jugador posea ese objeto.',
    example: '  requiere(llave_dorada).',
  },
  {
    cmd: "final('Título').",
    badge: 'Cierre',
    color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200',
    desc: 'Marca la escena como final válido. Sin esto, una escena sin opciones es un callejón sin salida.',
    example: "  final('El tesoro del dragón').",
  },
];

const TEMPLATE_SNIPPET = `
escena(nueva_escena).
  texto('Describe aqui lo que ocurre cuando el jugador llega a esta escena.').
  obtiene(objeto_ejemplo).
  opcion('Volver al inicio', inicio).`;

export function SyntaxDrawer({ open, onClose, onInsertSnippet }: SyntaxDrawerProps) {
  const [tab, setTab] = useState<HelpTab>('instructions');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  // Bloquea el scroll del fondo y cierra con Escape
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Ayuda del mini-lenguaje"
        className="animate-fade-slide relative z-10 flex h-[76vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-violet-500/25 dark:bg-[#140e29]"
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-violet-500/20">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            <h2 className="text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
              Guía del Estudio Creativo
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10"
            aria-label="Cerrar ventana"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Selector limpio de 2 secciones */}
        <div className="border-b border-slate-200 px-6 py-3 dark:border-violet-500/15">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-[#0d081d]">
            <button
              type="button"
              onClick={() => setTab('instructions')}
              className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                tab === 'instructions'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Instrucciones
            </button>

            <button
              type="button"
              onClick={() => setTab('syntax')}
              className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                tab === 'syntax'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Code2 className="h-4 w-4" />
              Sintaxis (6 comandos)
            </button>
          </div>
        </div>

        {/* Contenido segun pestana */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'instructions' ? (
            <div className="space-y-5">
              <SlimeMascot
                mood="happy"
                size="sm"
                message="¡Regla de oro! Todas las instrucciones terminan en punto (.) y puedes agregar comentarios usando %."
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-violet-500/20 dark:bg-white/[0.03]">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">
                    1
                  </span>
                  <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                    Declara el inicio
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Empieza siempre con <code className="font-code text-violet-600 dark:text-violet-300">escena(inicio).</code> y añade su texto descriptivo.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-violet-500/20 dark:bg-white/[0.03]">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                    2
                  </span>
                  <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                    Conecta y pon retos
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Enlaza escenas con <code className="font-code text-teal-600 dark:text-teal-300">opcion</code> y crea puzles combinando <code className="font-code">obtiene</code> y <code className="font-code">requiere</code>.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-violet-500/20 dark:bg-white/[0.03]">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    3
                  </span>
                  <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                    Cierra y verifica
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Marca cada desenlace con <code className="font-code text-emerald-600 dark:text-emerald-300">final</code> y pulsa <strong>Analizar y Jugar</strong>.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-200 bg-violet-50/70 p-4 dark:border-violet-500/25 dark:bg-violet-950/35">
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  ¿Quieres añadir una escena nueva rápido sin escribir desde cero?
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onInsertSnippet(TEMPLATE_SNIPPET);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-violet-700"
                >
                  <PlusCircle className="h-4 w-4" />
                  Insertar plantilla en el editor
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {COMMANDS.map((item) => (
                <div
                  key={item.cmd}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-violet-500/15 dark:bg-white/[0.03]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <code className="font-code text-xs font-bold text-slate-900 dark:text-violet-200">
                        {item.cmd}
                      </code>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${item.color}`}>
                        {item.badge}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[#160e36] px-3 py-2 font-code text-[11px] text-emerald-300">
                    <span className="truncate">{item.example}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.example, item.cmd)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/10 px-2 py-1 font-sans text-[10px] font-semibold text-white transition hover:bg-white/20"
                    >
                      {copiedCmd === item.cmd ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" /> Listo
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
          )}
        </div>
      </div>
    </div>
  );
}