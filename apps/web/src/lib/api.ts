export interface PatternSummary {
  id: string;
  title: string;
  shareSlug: string | null;
  updatedAt: string;
}
export interface SavedPattern extends PatternSummary {
  text: string;
}
export interface SharedPattern {
  title: string;
  text: string;
  updatedAt: string;
  author: string;
}
export interface ImportResult {
  pattern: string;
  notes: string[];
  valid: boolean;
  errors: string[];
  attempts: number;
}
export interface AskReply {
  reply: string;
  result: ImportResult | null;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
  if (!res.ok) {
    const body: { error?: string } | null = await res.json().catch(() => null);
    throw new Error(body?.error ?? `Something went wrong (${res.status})`);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export const api = {
  listPatterns: () => request<PatternSummary[]>('/patterns'),
  getPattern: (id: string) => request<SavedPattern>(`/patterns/${id}`),
  createPattern: (data: { title: string; text: string }) =>
    request<SavedPattern>('/patterns', { method: 'POST', body: JSON.stringify(data) }),
  deletePattern: (id: string) => request<void>(`/patterns/${id}`, { method: 'DELETE' }),
  sharePattern: (id: string) => request<{ slug: string }>(`/patterns/${id}/share`, { method: 'POST' }),
  unsharePattern: (id: string) => request<void>(`/patterns/${id}/share`, { method: 'DELETE' }),
  getShared: (slug: string) => request<SharedPattern>(`/share/${slug}`),
  importPattern: (text: string) =>
    request<ImportResult>('/import', { method: 'POST', body: JSON.stringify({ text }) }),
  ask: (message: string, pattern: string) =>
    request<AskReply>('/chat', { method: 'POST', body: JSON.stringify({ message, pattern }) }),
  fixPattern: (pattern: string) =>
    request<ImportResult>('/fix', { method: 'POST', body: JSON.stringify({ pattern }) }),
};