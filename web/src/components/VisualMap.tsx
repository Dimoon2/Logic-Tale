import { useEffect, useMemo, useState } from 'react';
import dagre from '@dagrejs/dagre';
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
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

type SceneFlowNode = Node<SceneNodeData, 'sceneNode'>;

const NODE_WIDTH = 220;
const NODE_HEIGHT = 86;

const KIND_STYLES: Record<
  NodeKind | 'missing',
  { badge: string; label: string; border: string; bg: string }
> = {
  start: {
    badge: 'bg-violet-600 text-white',
    label: 'Inicio',
    border: 'border-violet-500',
    bg: 'bg-violet-50 dark:bg-violet-950/70',
  },
  ending: {
    badge: 'bg-emerald-600 text-white',
    label: 'Final válido',
    border: 'border-emerald-500',
    bg: 'bg-emerald-50 dark:bg-emerald-950/60',
  },
  unreachable: {
    badge: 'bg-rose-600 text-white',
    label: 'Inalcanzable',
    border: 'border-rose-500',
    bg: 'bg-rose-50 dark:bg-rose-950/60',
  },
  impossible_ending: {
    badge: 'bg-rose-600 text-white',
    label: 'Final imposible',
    border: 'border-rose-500',
    bg: 'bg-rose-50 dark:bg-rose-950/60',
  },
  dead_end: {
    badge: 'bg-amber-500 text-slate-950',
    label: 'Sin salida',
    border: 'border-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-950/60',
  },
  loop: {
    badge: 'bg-amber-500 text-slate-950',
    label: 'Bucle inevitable',
    border: 'border-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-950/60',
  },
  normal: {
    badge: 'bg-slate-600 text-white dark:bg-slate-700',
    label: 'Escena',
    border: 'border-slate-300 dark:border-violet-500/35',
    bg: 'bg-white dark:bg-[#1c1438]',
  },
  missing: {
    badge: 'bg-rose-600 text-white',
    label: 'No declarada',
    border: 'border-dashed border-rose-500',
    bg: 'bg-rose-50 dark:bg-rose-950/40',
  },
};

function SceneFlowNode({ data }: NodeProps<SceneFlowNode>) {
  const style = KIND_STYLES[data.kind];

  return (
    <div
      className={`w-[220px] rounded-xl border-2 px-3 py-2.5 shadow-sm transition ${style.border} ${style.bg} ${
        data.isCurrent ? 'ring-4 ring-amber-400/80 shadow-lg' : ''
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-violet-500 dark:!border-slate-900"
      />

      <div className="flex items-center justify-between gap-2">
        <span className="truncate font-mono text-xs font-bold text-slate-900 dark:text-white">
          {data.id}
        </span>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${style.badge}`}>
          {data.isCurrent ? 'Actual' : style.label}
        </span>
      </div>

      {data.ending_title && (
        <p className="mt-1 truncate text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
          🏁 {data.ending_title}
        </p>
      )}

      {(data.grants.length > 0 || data.requires.length > 0) && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {data.grants.map((item) => (
            <span
              key={`g-${item}`}
              className="rounded-md bg-teal-100 px-1.5 py-0.5 text-[10px] font-semibold text-teal-800 dark:bg-teal-900/50 dark:text-teal-200"
            >
              +{getItemEmoji(item)} {formatItemName(item)}
            </span>
          ))}
          {data.requires.map((item) => (
            <span
              key={`r-${item}`}
              className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-900/50 dark:text-amber-200"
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
): { nodes: SceneFlowNode[]; edges: Edge[] } {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: 'TB', nodesep: 45, ranksep: 85 });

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
    dagreGraph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }

  const flowEdges: Edge[] = graph.edges.map((edge, idx) => {
    dagreGraph.setEdge(edge.from, edge.to);
    const isFromCurrent = edge.from === currentScene;
    const reqSuffix = edge.requires.length > 0 ? ' 🔒' : '';

    return {
      id: `e-${edge.from}-${edge.to}-${idx}`,
      source: edge.from,
      target: edge.to,
      label: `${edge.label}${reqSuffix}`,
      animated: isFromCurrent && !edge.broken,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edge.broken ? '#e11d48' : isFromCurrent ? '#f59e0b' : '#7c3aed',
      },
      style: {
        stroke: edge.broken ? '#e11d48' : isFromCurrent ? '#f59e0b' : '#8b5cf6',
        strokeWidth: isFromCurrent ? 2.4 : 1.6,
        strokeDasharray: edge.broken ? '5 4' : undefined,
      },
      labelStyle: {
        fontSize: 10,
        fontWeight: 600,
        fill: '#475569',
      },
      labelBgStyle: {
        fill: '#ffffff',
        fillOpacity: 0.88,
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
  const [selectedNode, setSelectedNode] = useState<SceneNodeData | null>(null);

  const initial = useMemo(() => {
    if (!graph) return { nodes: [], edges: [] };
    return buildLayoutedElements(graph, currentScene);
  }, [graph, currentScene]);

  const [nodes, setNodes, onNodesChange] = useNodesState<SceneFlowNode>(initial.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initial.edges);

  useEffect(() => {
    setNodes(initial.nodes);
    setEdges(initial.edges);
    setSelectedNode(null);
  }, [initial, setNodes, setEdges]);

  if (!graph) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center text-sm text-slate-500 dark:border-violet-500/25 dark:bg-white/[0.02] dark:text-slate-400">
        Analiza un guion para generar su grafo interactivo.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="h-[460px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-violet-500/25 dark:bg-[#110b26]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          forceColorMode={isDark ? 'dark' : 'light'}
          fitView
          fitViewOptions={{ padding: 32 }}
          minZoom={0.25}
          maxZoom={1.8}
          nodesConnectable={false}
          onNodeClick={(_, node) => setSelectedNode(node.data)}
        >
          <Background gap={18} size={1} />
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
        </ReactFlow>
      </div>

      {selectedNode && (
        <div className="animate-fade-slide flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-200 bg-violet-50/80 px-4 py-2.5 text-xs dark:border-violet-500/30 dark:bg-violet-950/40">
          <div>
            <span className="font-bold text-violet-950 dark:text-violet-100">
              Escena seleccionada: <code className="font-mono">{selectedNode.id}</code>
            </span>
            {selectedNode.ending_title && (
              <span className="ml-2 text-emerald-700 dark:text-emerald-300">
                · Final: {selectedNode.ending_title}
              </span>
            )}
          </div>
          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Puedes arrastrar los nodos o usar la rueda del ratón para hacer zoom
          </span>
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
        {currentScene && (
          <span className="ml-auto font-semibold text-violet-900 dark:text-amber-300">
            Escena actual: <code className="font-mono">{currentScene}</code>
          </span>
        )}
      </div>
    </div>
  );
}