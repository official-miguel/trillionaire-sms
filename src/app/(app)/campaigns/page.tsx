'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatDateTime, formatInt, formatKes } from '@/lib/format';
import { StatusPill } from '@/components/StatusPill';

interface Campaign {
  id: string;
  name: string | null;
  kind: string;
  total: number;
  cost_cents: number;
  status: string;
  scheduled_for: string | null;
  created_at: string;
  preview: string | null;
  counts: Record<string, number> | null;
}

export default function CampaignsPage() {
  const [rows, setRows] = useState<Campaign[] | null>(null);

  useEffect(() => {
    const load = () => api<{ campaigns: Campaign[] }>('/app/campaigns').then((r) => setRows(r.campaigns)).catch(() => setRows([]));
    load();
    const t = setInterval(load, 5000); // live progress
    return () => clearInterval(t);
  }, []);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Campaigns</h1>
          <p className="muted">Bulk sends and their delivery progress. Updates every few seconds.</p>
        </div>
        <Link href="/send" className="btn btn-primary">New campaign</Link>
      </div>

      {rows === null && <div className="card empty">Loading…</div>}
      {rows?.length === 0 && (
        <div className="card empty">
          <p>No campaigns yet.</p>
          <p className="small">Send to more than 20 numbers, or choose Promotional, and it shows up here.</p>
        </div>
      )}

      <div className="stack">
        {rows?.map((c) => {
          const n = c.counts ?? {};
          const delivered = n.delivered ?? 0;
          const failed = (n.undelivered ?? 0) + (n.failed ?? 0) + (n.rejected ?? 0) + (n.expired ?? 0);
          const pending = c.total - delivered - failed;
          const done = pending <= 0;
          const status = c.scheduled_for && new Date(c.scheduled_for) > new Date() ? 'scheduled' : done ? 'completed' : 'sending';
          return (
            <section key={c.id} className="card stack" style={{ gap: 12 }}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div>
                  <h3>{c.name || 'Untitled campaign'}</h3>
                  <p className="small muted">
                    {formatDateTime(c.created_at)} · {c.kind === 'promotional' ? 'Promotional' : 'Transactional'} · {formatKes(c.cost_cents)}
                  </p>
                </div>
                <StatusPill status={status} />
              </div>
              {c.preview && <p className="muted" style={{ fontSize: 14 }}>&ldquo;{c.preview}&rdquo;</p>}
              <div className="progress" aria-hidden="true">
                <div style={{ width: `${(delivered / c.total) * 100}%` }} />
              </div>
              <div className="row small" style={{ justifyContent: 'space-between' }}>
                <span>
                  <strong>{formatInt(delivered)}</strong> delivered · <strong>{formatInt(failed)}</strong> not delivered · <strong>{formatInt(Math.max(pending, 0))}</strong> pending
                  {' '}<span className="muted">of {formatInt(c.total)}</span>
                </span>
                {status === 'scheduled' && c.scheduled_for && <span className="muted">Starts {formatDateTime(c.scheduled_for)}</span>}
                <Link href={`/messages?campaign=${c.id}`}>View messages</Link>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
