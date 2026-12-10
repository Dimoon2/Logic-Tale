import type {
  AdvanceResponse,
  AnalyzeResponse,
  HintResponse,
  StoriesResponse,
} from '../types/story';

const DEFAULT_API_BASE =
  typeof window !== 'undefined' && window.location.port === '8080'
    ? ''
    : 'http://localhost:8080';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || DEFAULT_API_BASE;

const IS_LOCAL =
  API_BASE === '' ||
  API_BASE.includes('localhost') ||
  API_BASE.includes('127.0.0.1');

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export type WakingCallback = (attempt: number, maxAttempts: number) => void;

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  onWaking?: WakingCallback,
): Promise<Response> {
  const maxRetries = IS_LOCAL ? 0 : 4;
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(url, init);
      if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < maxRetries) {
        onWaking?.(attempt + 1, maxRetries);
        await sleep(2500);
        continue;
      }
      return res;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        onWaking?.(attempt + 1, maxRetries);
        await sleep(2500);
        continue;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('No se pudo conectar con el servidor SWI-Prolog.');
}

export async function fetchStories(onWaking?: WakingCallback): Promise<StoriesResponse> {
  const res = await fetchWithRetry(`${API_BASE}/api/stories`, { method: 'GET' }, onWaking);
  if (!res.ok) {
    throw new Error(`Error al obtener catalogo (${res.status})`);
  }
  return (await res.json()) as StoriesResponse;
}

export async function analyzeStory(
  script: string,
  onWaking?: WakingCallback,
): Promise<AnalyzeResponse> {
  const res = await fetchWithRetry(
    `${API_BASE}/api/analyze`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ script }),
    },
    onWaking,
  );

  if (!res.ok) {
    throw new Error(`Error del servidor HTTP (${res.status})`);
  }

  return (await res.json()) as AnalyzeResponse;
}

export async function advanceGame(
  params: {
    scene: string;
    inventory: string[];
    target: string;
    script: string;
  },
  onWaking?: WakingCallback,
): Promise<AdvanceResponse> {
  const res = await fetchWithRetry(
    `${API_BASE}/api/advance`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    },
    onWaking,
  );

  if (!res.ok) {
    throw new Error(`Error del servidor HTTP (${res.status})`);
  }

  return (await res.json()) as AdvanceResponse;
}

export async function requestHint(
  params: {
    scene: string;
    inventory: string[];
    script: string;
  },
  onWaking?: WakingCallback,
): Promise<HintResponse> {
  const res = await fetchWithRetry(
    `${API_BASE}/api/hint`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    },
    onWaking,
  );

  if (!res.ok) {
    throw new Error(`Error del servidor HTTP (${res.status})`);
  }

  return (await res.json()) as HintResponse;
}