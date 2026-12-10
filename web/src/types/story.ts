export type NodeKind =
  | 'start'
  | 'ending'
  | 'unreachable'
  | 'impossible_ending'
  | 'dead_end'
  | 'loop'
  | 'normal';

export interface StoryCatalogItem {
  id: string;
  title: string;
  genre: string;
  icon: string;
  description: string;
  has_errors: boolean;
  script: string;
}

export interface GraphNode {
  id: string;
  kind: NodeKind;
  requires: string[];
  grants: string[];
  ending_title: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  label: string;
  requires: string[];
  broken: boolean;
}

export interface SceneAnomaly {
  scene: string;
  message: string;
}

export interface ImpossibleEndingAnomaly {
  scene: string;
  title: string;
  message: string;
}

export interface BrokenReferenceAnomaly {
  from: string;
  label: string;
  target: string;
  message: string;
}

export interface ItemAnomaly {
  item: string;
  scene: string;
  message: string;
}

export interface NarrativeWarning {
  scene: string;
  message: string;
}

export interface StoryStats {
  total_scenes: number;
  reachable_scenes: number;
  coverage_percent: number;
  total_endings: number;
  reachable_endings: number;
  total_options: number;
  min_steps: number;
  health_score: number;
}

export interface RouteStep {
  from: string;
  label: string;
  to: string;
}

export interface SolutionRoute {
  ending_scene: string;
  ending_title: string;
  scenes: string[];
  steps: RouteStep[];
  summary: string;
}

export interface VerificationReport {
  unreachable_scenes: SceneAnomaly[];
  impossible_endings: ImpossibleEndingAnomaly[];
  dead_ends: SceneAnomaly[];
  inevitable_loops: SceneAnomaly[];
  broken_references: BrokenReferenceAnomaly[];
  unused_items: ItemAnomaly[];
  unobtainable_items: ItemAnomaly[];
  warnings: NarrativeWarning[];
  stats: StoryStats;
  solution_routes: SolutionRoute[];
  graph: {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
}

export interface GameOption {
  label: string;
  target: string;
  requires: string[];
  missing: string[];
  available: boolean;
}

export interface GameState {
  scene: string;
  text: string;
  inventory: string[];
  newly_obtained: string[];
  is_ending: boolean;
  ending_title: string;
  options: GameOption[];
}

export interface AnalyzeResponse {
  ok: boolean;
  error?: string;
  verification?: VerificationReport;
  game?: GameState;
}

export interface AdvanceResponse {
  ok: boolean;
  error?: string;
  game?: GameState;
}

export interface StoriesResponse {
  ok: boolean;
  stories?: StoryCatalogItem[];
  error?: string;
}

export interface HintData {
  status: 'ok' | 'ending' | 'trapped' | 'error';
  next_target?: string;
  option_label?: string;
  steps_remaining?: number;
  ending_scene?: string;
  ending_title?: string;
  message: string;
}

export interface HintResponse {
  ok: boolean;
  hint?: HintData;
  error?: string;
}