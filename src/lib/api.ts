// Small fetch wrapper for the dashboard. All calls go to /api/* (proxied to the BulkConnect API).

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: unknown) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method: opts.method ?? (opts.body === undefined ? 'GET' : 'POST'),
    headers: opts.body === undefined ? undefined : { 'content-type': 'application/json' },
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    credentials: 'same-origin',
    cache: 'no-store',
  });
  const data = await res.json().catch(() => null);
  if (res.status === 401 && typeof window !== 'undefined' && !path.startsWith('/auth/')) {
    window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
  }
  if (!res.ok) {
    const err = data?.error ?? {};
    // Turn validation details into one readable sentence
    const detail = Array.isArray(err.details) && err.details[0]?.message ? err.details[0].message : null;
    throw new ApiError(res.status, err.code ?? 'ERROR', detail ?? err.message ?? 'Something went wrong. Please try again.', err.details);
  }
  return data as T;
}
