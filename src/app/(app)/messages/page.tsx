'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { formatDateTime, formatKes, formatPhone } from '@/lib/format';
import { StatusPill } from '@/components/StatusPill';
import { IconRefresh } from '@/components/Icons';

interface Msg {
  id: string;
  to: string;
  sender_id: string;
  body: string;
  status: string;
  segments: number;
  cost_cents: number;
  error_message: string | null;
  created_at: string;
}

interface Page { messages: Msg[]; next_cursor: string | null }

const FILTERS = [
  ['all', 'All'],
  ['delivered', 'Delivered'],
  ['submitted', 'Sent'],
  ['queued', 'Queued'],
  ['undelivered', 'Not delivered'],
  ['failed', 'Failed'],
] as const;

function MessagesInner() {
  const params = useSearchParams();
  const campaignId = params.get('campaign');
  const [status, setStatus] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<Msg[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const build = useCallback(
    (before?: string) => {
      const q = new URLSearchParams({ status });
      if (query) q.set('search', query);
      if (campaignId) q.set('campaign_id', campaignId);
      if (before) q.set('before', before);
      return `/app/messages?${q}`;
    },
    [status, query, campaignId],
  );

  const load = useCallback(async () => {
    const r = await api<Page>(build());
    setRows(r.messages);
    setCursor(r.next_cursor);
  }, [build]);

  useEffect(() => {
    setRows(null);
    load().catch(() => setRows([]));
  }, [load]);

  async function more() {
    if (!rows?.length || !cursor) return;
    setLoadingMore(true);
    const r = await api<Page>(build(cursor ?? undefined)).finally(() => setLoadingMore(false));
    setRows([...rows, ...r.messages]);
    setCursor(r.next_cursor);
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Messages</h1>
          <p className="muted">{campaignId ? 'Messages in this campaign.' : 'Every message you have sent, newest first.'}</p>
        </div>
        <button className="btn btn-ghost" onClick={() => load()}>
          <IconRefresh size={18} /> Refresh
        </button>
      </div>

      <section className="card">
        <div className="card-header">
          <div className="segmented" role="group" aria-label="Filter by status" style={{ flexWrap: 'wrap' }}>
            {FILTERS.map(([value, label]) => (
              <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)}>{label}</button>
            ))}
          </div>
          <form className="row" onSubmit={(e) => { e.preventDefault(); setQuery(search.trim()); }}>
            <label htmlFor="search" className="sr-only" style={{ position: 'absolute', left: -9999 }}>Search by phone number</label>
            <input id="search" className="input" style={{ width: 220 }} placeholder="Search phone number" value={search} onChange={(e) => setSearch(e.target.value)} />
            <button className="btn btn-ghost">Search</button>
          </form>
        </div>

        {rows === null && <div className="empty">Loading…</div>}
        {rows?.length === 0 && <div className="empty">No messages match.</div>}
        {rows && rows.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>To</th><th>Message</th><th>Status</th><th>Parts</th><th>Cost</th><th>Sent</th></tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.id}>
                    <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{formatPhone(m.to)}</td>
                    <td>
                      <div className="truncate" title={m.body}>{m.body}</div>
                      {m.error_message && <div className="small" style={{ color: 'var(--red-ink)' }}>{m.error_message}</div>}
                    </td>
                    <td><StatusPill status={m.status} /></td>
                    <td className="num">{m.segments}</td>
                    <td className="num" style={{ whiteSpace: 'nowrap' }}>{formatKes(m.cost_cents)}</td>
                    <td className="small muted" style={{ whiteSpace: 'nowrap' }}>{formatDateTime(m.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {cursor && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <button className="btn btn-ghost" onClick={more} disabled={loadingMore}>{loadingMore ? 'Loading…' : 'Load more'}</button>
          </div>
        )}
      </section>
    </>
  );
}

export default function MessagesPage() {
  return (
    <Suspense>
      <MessagesInner />
    </Suspense>
  );
}
