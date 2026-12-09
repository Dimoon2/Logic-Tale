import { AlertTriangle, CheckCircle2, Route, XCircle } from 'lucide-react';
import type { VerificationReport } from '../types/story';

interface AuditPanelProps {
  report: VerificationReport | null;
}

export function AuditPanel({ report }: AuditPanelProps) {
  if (!report) {
    return (
      <div className="flex h-full min-h-[360px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center text-sm text-slate-500">
        Ejecuta <span className="mx-1 font-bold text-amber-600">Analizar y Jugar</span> para ver las anomalías detectadas por Prolog y las rutas de solución.
      </div>
    );
  }

  const totalAnomalies =
    report.unreachable_scenes.length +
    report.impossible_endings.length +
    report.dead_ends.length +
    report.inevitable_loops.length +
    report.broken_references.length;

  return (
    <div className="flex flex-col gap-5">
      {/* Resumen rapido */}
      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-lg font-bold text-slate-900">{report.graph.nodes.length}</p>
          <p className="text-[11px] font-medium text-slate-500">Escenas</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className={`text-lg font-bold ${totalAnomalies > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {totalAnomalies}
          </p>
          <p className="text-[11px] font-medium text-slate-500">Anomalías</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-lg font-bold text-emerald-600">{report.solution_routes.length}</p>
          <p className="text-[11px] font-medium text-slate-500">Rutas válidas</p>
        </div>
      </div>

      {/* Estado general */}
      {totalAnomalies === 0 ? (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>¡Historia lógicamente consistente! No se detectaron errores estructurales ni bucles inevitables.</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
            Advertencias detectadas por Prolog
          </p>

          {report.unreachable_scenes.map((item) => (
            <div
              key={`unreach-${item.scene}`}
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
            >
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{item.message}</span>
            </div>
          ))}

          {report.impossible_endings.map((item) => (
            <div
              key={`imp-${item.scene}`}
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
            >
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{item.message}</span>
            </div>
          ))}

          {report.broken_references.map((item, idx) => (
            <div
              key={`ref-${item.from}-${item.target}-${idx}`}
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
            >
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{item.message}</span>
            </div>
          ))}

          {report.dead_ends.map((item) => (
            <div
              key={`dead-${item.scene}`}
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{item.message}</span>
            </div>
          ))}

          {report.inevitable_loops.map((item) => (
            <div
              key={`loop-${item.scene}`}
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{item.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Rutas validas */}
      <div className="flex flex-col gap-2.5">
        <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
          Rutas de solución hacia finales válidos
        </p>

        {report.solution_routes.length === 0 ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-800">
            No existe ninguna ruta válida que alcance un final desde el inicio.
          </p>
        ) : (
          report.solution_routes.map((route) => (
            <div
              key={route.ending_scene}
              className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                <Route className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{route.summary}</span>
              </div>
              <ol className="mt-2 space-y-1 pl-6 text-[11px] text-emerald-800 list-decimal">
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