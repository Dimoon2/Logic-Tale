import type { AdvanceResponse, AnalyzeResponse } from '../types/story';

const DEFAULT_API_BASE =
  typeof window !== 'undefined' && window.location.port === '8080'
    ? ''
    : 'http://localhost:8080';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || DEFAULT_API_BASE;

export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    if (!res.ok) return false;
    const data = (await res.json()) as { ok?: boolean };
    return Boolean(data.ok);
  } catch {
    return false;
  }
}

export async function analyzeStory(script: string): Promise<AnalyzeResponse> {
  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ script }),
  });

  if (!res.ok) {
    throw new Error(`Error del servidor HTTP (${res.status})`);
  }

  return (await res.json()) as AnalyzeResponse;
}

export async function advanceGame(params: {
  scene: string;
  inventory: string[];
  target: string;
  script: string;
}): Promise<AdvanceResponse> {
  const res = await fetch(`${API_BASE}/api/advance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    throw new Error(`Error del servidor HTTP (${res.status})`);
  }

  return (await res.json()) as AdvanceResponse;
}