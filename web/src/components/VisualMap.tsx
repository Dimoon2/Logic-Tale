import { useEffect, useId, useMemo, useState } from 'react';
import mermaid from 'mermaid';
import type { GraphNode, VerificationReport } from '../types/story';

interface VisualMapProps {
  graph: VerificationReport['graph'] | null;
  currentScene: string | null;
}

mermaid.initialize({
  startOnLoad: false,
  securityLevel: 'loose',
  theme: 'base',
  themeVariables: {
    fontFamily: 'ui-sans-serif, system-ui, sans-serif',
    lineColor: '#64748b',
  },
});

function sanitizeText(text: string): string {
  return text.replaceAll('"', "'").replaceAll('\n', ' ').trim();
}

function formatNodeShape(node: GraphNode): string {
  const safeId = `sc_${node.id}`;
  const labelParts = [node.id];
  if (node.grants.length > 0) {
    labelParts.push(`+ ${node.grants.join(', ')}`);
  }
  if (node.requires.length > 0) {
    labelParts.push(`req: ${node.requires.join(', ')}`);
  }
  const label = sanitizeText(labelParts.join(' | '));

  if (node.kind === 'ending' || node.kind === 'impossible_ending') {
    return `  ${safeId}(("${label}"))`;
  }
  return `  ${safeId}["${label}"]`;
}

export function VisualMap({ graph, currentScene }: VisualMapProps) {
  const uniqueId = useId().replaceAll(':', '_');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);

  const mermaidDefinition = useMemo(() => {
    if (!graph || graph.nodes.length === 0) return '';

    const lines: string[] = ['flowchart TD'];

    for (const node of graph.nodes) {
      lines.push(formatNodeShape(node));
    }

    const brokenTargets = new Set<string>();
    for (const edge of graph.edges) {
      const fromId = `sc_${edge.from}`;
      const toId = edge.broken ? `broken_${edge.to}` : `sc_${edge.to}`;
      if (edge.broken && !brokenTargets.has(edge.to)) {
        brokenTargets.add(edge.to);
        lines.push(`  ${toId}[/"? ${sanitizeText(edge.to)}"/]`);
      }
      const reqSuffix = edge.requires.length > 0 ? ` [${edge.requires.join(', ')}]` : '';
      const edgeLabel = sanitizeText(`${edge.label}${reqSuffix}`);
      const arrow = edge.broken ? '-.->' : '-->';
      lines.push(`  ${fromId} ${arrow}|"${edgeLabel}"| ${toId}`);
    }

    // Estilos semanticos
    lines.push('  classDef start fill:#6d28d9,stroke:#4c1d95,color:#ffffff,stroke-width:2px;');
    lines.push('  classDef ending fill:#059669,stroke:#065f46,color:#ffffff,stroke-width:2px;');
    lines.push('  classDef errorNode fill:#e11d48,stroke:#9f1239,color:#ffffff,stroke-width:2px;');
    lines.push('  classDef warnNode fill:#f59e0b,stroke:#92400e,color:#1e1b4b,stroke-width:2px;');
    lines.push('  classDef normal fill:#f8fafc,stroke:#64748b,color:#1e293b,stroke-width:1.5px;');
    lines.push('  classDef broken fill:#fff1f2,stroke:#e11d48,color:#9f1239,stroke-dasharray: 4 4;');

    for (const node of graph.nodes) {
      const safeId = `sc_${node.id}`;
      if (node.kind === 'start') lines.push(`  class ${safeId} start;`);
      else if (node.kind === 'ending') lines.push(`  class ${safeId} ending;`);
      else if (node.kind === 'unreachable' || node.kind === 'impossible_ending')
        lines.push(`  class ${safeId} errorNode;`);
      else if (node.kind === 'dead_end' || node.kind === 'loop')
        lines.push(`  class ${safeId} warnNode;`);
      else lines.push(`  class ${safeId} normal;`);
    }

    for (const target of brokenTargets) {
      lines.push(`  class broken_${target} broken;`);
    }

    if (currentScene && graph.nodes.some((n) => n.id === currentScene)) {
      lines.push(`  style sc_${currentScene} stroke:#f59e0b,stroke-width:4px;`);
    }

    return lines.join('\n');
  }, [graph, currentScene]);

  useEffect(() => {
    let cancelled = false;
    if (!mermaidDefinition) {
      setSvgMarkup('');
      return;
    }

    (async () => {
      try {
        const { svg } = await mermaid.render(`mermaid_${uniqueId}`, mermaidDefinition);
        if (!cancelled) {
          setSvgMarkup(svg);
          setRenderError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setRenderError(err instanceof Error ? err.message : 'No se pudo generar el mapa.');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [mermaidDefinition, uniqueId]);

  if (!graph) {
    return (
      <div className="flex h-full min-h-[360px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center text-sm text-slate-500">
        Analiza un guion para generar su grafo dirigido automáticamente con Mermaid.js.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-4">
        {renderError ? (
          <p className="text-xs text-rose-600">{renderError}</p>
        ) : (
          <div
            className="flex min-h-[300px] items-center justify-center [&_svg]:max-w-full"
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
        )}
      </div>

      {/* Leyenda */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-violet-700" /> Inicio
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-emerald-600" /> Final válido
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-rose-600" /> Inalcanzable / Imposible
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-amber-500" /> Callejón / Bucle
        </span>
        {currentScene && (
          <span className="ml-auto font-semibold text-violet-900">
            Escena actual: <code className="font-mono">{currentScene}</code>
          </span>
        )}
      </div>
    </div>
  );
}