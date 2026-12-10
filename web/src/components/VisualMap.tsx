import { useEffect, useMemo, useState } from 'react';
import dagre from '@dagrejs/dagre';
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Panel,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import { Eye, EyeOff } from 'lucide-react';
import type { GraphNode, NodeKind, VerificationReport } from '../types/story';
import { formatItemName, getItemEmoji } from '../utils/visuals';

interface VisualMapProps {
  graph: VerificationReport['graph'] | null;
  currentScene: string | null;
  isDark: boolean;
}

interface SceneNodeData extends Record<string, unknown> {
  id: string;
  kind: NodeKind | 'missing';
  requires: string[];
  grants: string[];
  ending_title: string;
  isCurrent: boolean;
}

interface EdgeInspectorData {
  from: string;
  to: string;
  label: string;
  requires: string[];
  broken: boolean;
}

type SceneFlowNode = Node<SceneNodeData, 'sceneNode'>;

const NODE_WIDTH = 250;
const NODE_HEIGHT = 112;

const KIND_STYLES: Record<
  NodeKind | 'missing',
  { badge: string; label: string; border: string; bg: string }
> = {
  start: {
    badge: 'bg-violet-600 text-white',
    label: 'Inicio',
    border: 'border-violet-500',
    bg: 'bg-violet-50 dark:bg-violet-950/85',
  },
  ending: {
    badge: 'bg-emerald-600 text-white',
    label: 'Final',
    border: 'border-emerald-500',
    bg: 'bg-emerald-50 dark:bg-emerald-950/80',
  },
  unreachable: {
    badge: 'bg-rose-600 text-white',
    label: 'Inalcanzable',
    border: 'border-rose-500',
    bg: 'bg-rose-50 dark:bg-rose-950/80',
  },
  impossible_ending: {
    badge: 'bg-rose-600 text-white',
    label: 'Imposible',
    border: 'border-rose-500',
    bg: 'bg-rose-50 dark:bg-rose-950/80',
  },
  dead_end: {
    badge: 'bg-amber-500 text-slate-950',
    label: 'Sin salida',
    border: 'border-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-950/80',
  },
  loop: {
    badge: 'bg-amber-500 text-slate-950',
    label: 'Bucle',
    border: 'border-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-950/80',
  },
  normal: {
    badge: 'bg-slate-600 text-white dark:bg-slate-700',
    label: 'Escena',
    border: 'border-slate-300 dark:border-violet-500/40',
    bg: 'bg-white dark:bg-[#1c1438]',
  },
  missing: {
    badge: 'bg-rose-600 text-white',
    label: 'No existe',
    border: 'border-dashed border-rose-500',
    bg: 'bg-rose-50 dark:bg-rose-950/50',
  },
};

function SceneFlowNode({ data }: NodeProps<SceneFlowNode>) {
  const style = KIND_STYLES[data.kind];

  return (
    <div
      className={`w-[250px] rounded-xl border-2 px-3 py-2.5 shadow-sm transition ${style.border} ${style.bg} ${
        data.isCurrent ? 'ring-4 ring-amber-400/85 shadow-lg' : ''
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-violet-500 dark:!border-slate-900"
      />

      <div className="flex items-start justify-between gap-2">
        <span className="min-w-0 flex-1 break-words font-code text-xs font-bold leading-snug text-slate-900 dark:text-white">
          {data.id}
        </span>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${style.badge}`}>
          {data.isCurrent ? 'Actual' : style.label}
        </span>
      </div>

      {data.ending_title && (
        <p className="mt-1.5 text-[11px] font-semibold leading-snug text-emerald-700 dark:text-emerald-300">
          🏁 {data.ending_title}
        </p>
      )}

      {(data.grants.length > 0 || data.requires.length > 0) && (
        <div className="mt-2 flex flex-wrap gap-1">
          {data.grants.map((item) => (
            <span
              key={`g-${item}`}
              className="rounded-md bg-teal-100 px-1.5 py-0.5 text-[10px] font-semibold text-teal-800 dark:bg-teal-900/60 dark:text-teal-200"
            >
              +{getItemEmoji(item)} {formatItemName(item)}
            </span>
          ))}
          {data.requires.map((item) => (
            <span
              key={`r-${item}`}
              className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-900/60 dark:text-amber-200"
            >
              🔒 {formatItemName(item)}
            </span>
          ))}
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-violet-500 dark:!border-slate-900"
      />
    </div>
  );
}

const nodeTypes = { sceneNode: SceneFlowNode };

function buildLayoutedElements(
  graph: VerificationReport['graph'],
  currentScene: string | null,
  isDark: boolean,
  showEdgeLabels: boolean,
): { nodes: SceneFlowNode[]; edges: Edge[] } {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({
    rankdir: 'TB',
    nodesep: showEdgeLabels ? 110 : 75,
    ranksep: showEdgeLabels ? 145 : 105,
    marginx: 32,
    marginy: 32,
  });

  const allNodes: SceneFlowNode[] = graph.nodes.map((node: GraphNode) => ({
    id: node.id,
    type: 'sceneNode',
    position: { x: 0, y: 0 },
    data: {
      id: node.id,
      kind: node.kind,
      requires: node.requires,
      grants: node.grants,
      ending_title: node.ending_title,
      isCurrent: node.id === currentScene,
    },
  }));

  const declaredIds = new Set(graph.nodes.map((n) => n.id));
  const missingIds = new Set<string>();

  for (const edge of graph.edges) {
    if (edge.broken && !declaredIds.has(edge.to) && !missingIds.has(edge.to)) {
      missingIds.add(edge.to);
      allNodes.push({
        id: edge.to,
        type: 'sceneNode',
        position: { x: 0, y: 0 },
        data: {
          id: edge.to,
          kind: 'missing',
          requires: [],
          grants: [],
          ending_title: '',
          isCurrent: false,
        },
      });
    }
  }

  for (const node of allNodes) {
    const extraHeight =
      (node.data.grants.length + node.data.requires.length > 0 ? 24 : 0) +
      (node.data.ending_title ? 18 : 0);
    dagreGraph.setNode(node.id, {
      width: NODE_WIDTH,
      height: NODE_HEIGHT + extraHeight,
    });
  }

  const flowEdges: Edge[] = graph.edges.map((edge, idx) => {
    dagreGraph.setEdge(edge.from, edge.to);
    const isFromCurrent = edge.from === currentScene;
    const reqBadge = edge.requires.length > 0 ? '🔒' : '';
    const fullLabel = showEdgeLabels
      ? `${edge.label}${reqBadge ? ` ${reqBadge}` : ''}`
      : reqBadge || undefined;

    return {
      id: `e-${edge.from}-${edge.to}-${idx}`,
      source: edge.from,
      target: edge.to,
      type: 'smoothstep',
      label: fullLabel,
      animated: isFromCurrent && !edge.broken,
      data: {
        from: edge.from,
        to: edge.to,
        label: edge.label,
        requires: edge.requires,
        broken: edge.broken,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edge.broken ? '#e11d48' : isFromCurrent ? '#f59e0b' : '#8b5cf6',
      },
      style: {
        stroke: edge.broken
          ? '#e11d48'
          : isFromCurrent
            ? '#f59e0b'
            : isDark
              ? '#7c3aed'
              : '#a78bfa',
        strokeWidth: isFromCurrent ? 2.5 : 1.5,
        strokeDasharray: edge.broken ? '5 4' : undefined,
        opacity: isFromCurrent || edge.broken ? 1 : 0.72,
      },
      labelStyle: {
        fontSize: 10,
        fontWeight: 600,
        fill: isDark ? '#e2e8f0' : '#334155',
      },
      labelBgStyle: {
        fill: isDark ? '#1a1236' : '#ffffff',
        fillOpacity: 0.94,
      },
      labelBgPadding: [6, 3],
      labelBgBorderRadius: 6,
    };
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = allNodes.map((node) => {
    const pos = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges: flowEdges };
}

export function VisualMap({ graph, currentScene, isDark }: VisualMapProps) {
  const [showEdgeLabels, setShowEdgeLabels] = useState(false);
  const [selectedNode, setSelectedNode] = useState<SceneNodeData | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<EdgeInspectorData | null>(null);

  const initial = useMemo(() => {
    if (!graph) return { nodes: [], edges: [] };
    return buildLayoutedElements(graph, currentScene, isDark, showEdgeLabels);
  }, [graph, currentScene, isDark, showEdgeLabels]);

  const [nodes, setNodes, onNodesChange] = useNodesState<SceneFlowNode>(initial.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initial.edges);

  useEffect(() => {
    setNodes(initial.nodes);
    setEdges(initial.edges);
    setSelectedNode(null);
    setSelectedEdge(null);
  }, [initial, setNodes, setEdges]);

  if (!graph) {
    return (
      <div className="flex flex-1 min-h-[460px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center text-sm text-slate-500 dark:border-violet-500/25 dark:bg-white/[0.02] dark:text-slate-400">
        Analiza un guion para generar su grafo interactivo.
      </div>
    );
  }

  const outgoingFromSelected = selectedNode
    ? graph.edges.filter((e) => e.from === selectedNode.id)
    : [];

  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="h-[520px] w-full flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 lg:min-h-[calc(100vh-260px)] dark:border-violet-500/25 dark:bg-[#110b26]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          forceColorMode={isDark ? 'dark' : 'light'}
          fitView
          fitViewOptions={{ padding: 36 }}
          minZoom={0.2}
          maxZoom={1.8}
          nodesConnectable={false}
          onNodeClick={(_, node) => {
            setSelectedEdge(null);
            setSelectedNode(node.data);
          }}
          onEdgeClick={(_, edge) => {
            setSelectedNode(null);
            if (edge.data) {
              setSelectedEdge(edge.data as unknown as EdgeInspectorData);
            }
          }}
        >
          <Background gap={20} size={1} />
          <Controls showInteractive={false} />
          <MiniMap
            pannable
            zoomable
            nodeColor={(n) => {
              const kind = (n.data as SceneNodeData).kind;
              if (kind === 'start') return '#7c3aed';
              if (kind === 'ending') return '#10b981';
              if (kind === 'unreachable' || kind === 'impossible_ending' || kind === 'missing')
                return '#e11d48';
              if (kind === 'dead_end' || kind === 'loop') return '#f59e0b';
              return '#64748b';
            }}
          />
          <Panel position="top-right">
            <button
              type="button"
              onClick={() => setShowEdgeLabels((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm backdrop-blur-xs transition hover:bg-slate-100 dark:border-violet-500/30 dark:bg-[#17102f]/95 dark:text-slate-200 dark:hover:bg-violet-900/50"
            >
              {showEdgeLabels ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showEdgeLabels ? 'Modo limpio' : 'Ver textos en flechas'}
            </button>
          </Panel>
        </ReactFlow>
      </div>

      {/* Inspector sin recortes al hacer clic en nodo o flecha */}
      {selectedNode && (
        <div className="animate-fade-slide rounded-xl border border-violet-200 bg-violet-50/80 px-4 py-3 text-xs dark:border-violet-500/30 dark:bg-violet-950/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-violet-950 dark:text-violet-100">
              Escena: <code className="font-code">{selectedNode.id}</code>
              {selectedNode.ending_title && (
                <span className="ml-2 text-emerald-700 dark:text-emerald-300">
                  · Final: {selectedNode.ending_title}
                </span>
              )}
            </span>
          </div>

          {outgoingFromSelected.length > 0 && (
            <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
              {outgoingFromSelected.map((e, i) => (
                <li key={`${e.to}-${i}`}>
                  → <strong>{e.label}</strong> (<code className="font-code">{e.to}</code>)
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {selectedEdge && (
        <div className="animate-fade-slide rounded-xl border border-teal-200 bg-teal-50/80 px-4 py-3 text-xs dark:border-teal-500/30 dark:bg-teal-950/40">
          <p className="font-bold text-teal-950 dark:text-teal-100">
            Decisión: &ldquo;{selectedEdge.label}&rdquo;
          </p>
          <p className="mt-1 text-slate-700 dark:text-slate-300">
            Conecta <code className="font-code">{selectedEdge.from}</code> →{' '}
            <code className="font-code">{selectedEdge.to}</code>
            {selectedEdge.requires.length > 0 && (
              <span className="ml-2 font-semibold text-amber-600 dark:text-amber-300">
                (Requiere: {selectedEdge.requires.map(formatItemName).join(', ')})
              </span>
            )}
          </p>
        </div>
      )}

      {/* Leyenda */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600 dark:border-violet-500/20 dark:bg-[#17102f] dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-violet-600" /> Inicio
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-emerald-500" /> Final válido
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-rose-500" /> Error / Inalcanzable
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-amber-400" /> Callejón / Bucle
        </span>
        <span className="ml-auto text-[11px] text-slate-400 dark:text-slate-400">
          Haz clic en cualquier nodo o flecha para ver el texto completo
        </span>
      </div>
    </div>
  );
}