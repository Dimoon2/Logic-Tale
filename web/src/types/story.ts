export type NodeKind =
  | 'start'
  | 'ending'
  | 'unreachable'
  | 'impossible_ending'
  | 'dead_end'
  | 'loop'
  | 'normal';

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