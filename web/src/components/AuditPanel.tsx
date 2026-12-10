import {
  AlertTriangle,
  CheckCircle2,
  Info,
  PackageX,
  Route,
  XCircle,
} from 'lucide-react';
import type { VerificationReport } from '../types/story';
import { SlimeMascot } from './SlimeMascot';

interface AuditPanelProps {
  report: VerificationReport | null;
}

export function AuditPanel({ report }: AuditPanelProps) {
  if (!report) {
    return (
      <div className="flex h-full min-h-[360px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center text-sm text-slate-500 dark:border-violet-500/25 dark:bg-white/[0.02] dark:text-slate-400">
        Ejecuta <span className="mx-1 font-bold text-amber-500">Analizar y Jugar</span> para ver las anomalías detectadas por Prolog y las rutas de solución.
      </div>
    );
  }

  const totalCritical =
    report.unreachable_scenes.length +
    report.impossible_endings.length +
    report.dead_ends.length +
    report.inevitable_loops.length +
    report.broken_references.length;

  const totalExtra =
    report.unused_items.length +
    report.unobtainable_items.length +
    report.warnings.length;

  const stats = report.stats;

  const slimeMood = totalCritical > 0 ? 'worried' : totalExtra > 0 ? 'thinking' : 'happy';
  const slimeText =
    totalCritical > 0
      ? `¡Cuidado! Encontré ${totalCritical} anomalía(s) estructural(es) en esta trama. Revisa las alertas abajo y el Mapa Visual.`
      : totalExtra > 0
        ? `La historia es jugable al 100%, aunque detecté ${totalExtra} detalle(s) de objetos o texto para pulir.`
        : `¡Trama perfecta (100/100)! Todas las escenas son alcanzables y todos los finales tienen ruta válida.`;

  return (
    <div className="animate-fade-slide flex flex-col gap-5">
      <SlimeMascot mood={slimeMood} size="sm" message={slimeText} />

      {/* Metricas principales */}
      <div className="grid grid-cols-2 gap-2.5 text-center sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-violet-500/20 dark:bg-[#120c28]">
          <p
            className={`text-lg font-extrabold ${
              stats.health_score >= 85
                ? 'text-emerald-600 dark:text-emerald-400'
                : stats.health_score >= 50
                  ? 'text-amber-500'
                  : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {stats.health_score}/100
          </p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Salud lógica</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-violet-500/20 dark:bg-[#120c28]">
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            {stats.reachable_scenes}/{stats.total_scenes}
          </p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Cobertura ({stats.coverage_percent}%)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-violet-500/20 dark:bg-[#120c28]">
          <p className={`text-lg font-bold ${totalCritical > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {totalCritical}
          </p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Anomalías</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-violet-500/20 dark:bg-[#120c28]">
          <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
            {stats.reachable_endings}/{stats.total_endings}
          </p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Finales válidos
          </p>
        </div>
      </div>

      {/* Anomalias principales */}
      {totalCritical === 0 ? (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>No se detectaron escenas inalcanzables, finales imposibles, callejones ni bucles inevitables.</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          <p className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Anomalías críticas detectadas por Prolog
          </p>

          {report.unreachable_scenes.map((item) => (
            <div
              key={`unreach-${item.scene}`}
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{item.message}</span>
            </div>
          ))}

          {report.impossible_endings.map((item) => (
            <div
              key={`imp-${item.scene}`}
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{item.message}</span>
            </div>
          ))}

          {report.broken_references.map((item, idx) => (
            <div
              key={`ref-${item.from}-${item.target}-${idx}`}
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{item.message}</span>
            </div>
          ))}

          {report.dead_ends.map((item) => (
            <div
              key={`dead-${item.scene}`}
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>{item.message}</span>
            </div>
          ))}

          {report.inevitable_loops.map((item) => (
            <div
              key={`loop-${item.scene}`}
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>{item.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Auditoria de objetos y advertencias */}
      {totalExtra > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Objetos y advertencias narrativas
          </p>

          {report.unobtainable_items.map((item) => (
            <div
              key={`unobt-${item.item}-${item.scene}`}
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs text-amber-900 dark:border-amber-500/25 dark:bg-amber-950/30 dark:text-amber-200"
            >
              <PackageX className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>{item.message}</span>
            </div>
          ))}

          {report.unused_items.map((item) => (
            <div
              key={`unused-${item.item}-${item.scene}`}
              className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/80 px-3.5 py-2 text-xs text-sky-900 dark:border-sky-500/25 dark:bg-sky-950/30 dark:text-sky-200"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
              <span>{item.message}</span>
            </div>
          ))}

          {report.warnings.map((w, idx) => (
            <div
              key={`warn-${w.scene}-${idx}`}
              className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/80 px-3.5 py-2 text-xs text-sky-900 dark:border-sky-500/25 dark:bg-sky-950/30 dark:text-sky-200"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
              <span>{w.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Rutas validas */}
      <div className="flex flex-col gap-2.5">
        <p className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
          Rutas de solución hacia finales válidos
        </p>

        {report.solution_routes.length === 0 ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-200">
            No existe ninguna ruta válida que alcance un final desde el inicio.
          </p>
        ) : (
          report.solution_routes.map((route) => (
            <div
              key={route.ending_scene}
              className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-500/25 dark:bg-emerald-950/30"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">
                <Route className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{route.summary}</span>
              </div>
              <ol className="mt-2 space-y-1 pl-6 text-[11px] text-emerald-800 list-decimal dark:text-emerald-300">
                {route.steps.map((step, i) => (
                  <li key={`${step.from}-${step.to}-${i}`}>
                    <code className="font-mono font-semibold">{step.from}</code> → &ldquo;{step.label}&rdquo; →{' '}
                    <code className="font-mono font-semibold">{step.to}</code>
                  </li>
                ))}
              </ol>
            </div>
          ))
        )}
      </div>
    </div>
  );
}