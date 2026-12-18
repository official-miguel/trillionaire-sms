'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatInt, formatKes } from '@/lib/format';
import { AdminFrame, NotFound } from '@/components/AdminFrame';
import { StatusPill } from '@/components/StatusPill';
import { IconRefresh } from '@/components/Icons';

interface QueueCounts { waiting?: number; active?: number; delayed?: number }
interface Overview {
  customers: { total: number; active: number; suspended: number; new_7d: number };
  messages_today: { total: number; counts: Record<string, number> };
  messages_7d: { total: number; counts: Record<string, number> };
  revenue_today_cents: number;
  revenue_today: { charged_cents: number; refunded_cents: number };
  provider_balance: { units: number | null; error: string | null };
  queues: { retry: QueueCounts; bulk: QueueCounts; webhooks: QueueCounts } | null;
  open_messages: number;
  stuck_messages: number;
  stuck_minutes: number;
}

const STATUS_ORDER = ['delivered', 'submitted', 'queued', 'sending', 'undelivered', 'rejected', 'expired', 'failed'];
const backlog = (q: QueueCounts) => (q.waiting ?? 0) + (q.active ?? 0) + (q.delayed ?? 0);

function StatusBreakdown({ counts }: { counts: Record<string, number> }) {
  const keys = [...STATUS_ORDER.filter((s) => counts[s]), ...Object.keys(counts).filter((s) => !STATUS_ORDER.includes(s))];
  if (!keys.length) return <span className="small muted">No messages.</span>;
  return (
    <div className="row" style={{ gap: 8 }}>
      {keys.map((s) => (
        <span key={s} className="row" style={{ gap: 4 }}><StatusPill status={s} /><span className="num small">{formatInt(counts[s] ?? 0)}</span></span>
      ))}
    </div>
  );
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<{ status: number; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api<Overview>('/admin/overview'));
      setError(null);
    } catch (err) {
      setError({ status: err instanceof ApiError ? err.status : 0, text: err instanceof Error ? err.message : 'Could not load' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 30_000);
    return () => clearInterval(t);
  }, [load]);

  if (error?.status === 404) return <NotFound />;

  return (
    <AdminFrame
      title="Overview"
      intro="How the whole platform is doing right now. Refreshes every 30 seconds."
      actions={<button className="btn btn-ghost" onClick={load} disabled={loading}><IconRefresh size={18} /> Refresh</button>}
    >
      {error && <div className="alert alert-error">{error.text}</div>}
      {!data && !error && <div className="empty">Loading…</div>}
      {data && (
        <>
          <div className="grid-3">
            <section className="stat stat-wallet">
              <span className="stat-label">Revenue today</span>
              <span className="stat-value">{formatKes(data.revenue_today_cents)}</span>
              <span className="small" style={{ color: '#d7efe4' }}>
                {formatKes(data.revenue_today.charged_cents)} charged − {formatKes(data.revenue_today.refunded_cents)} refunded
              </span>
            </section>
            <section className={`stat${data.provider_balance.units === null ? ' stat-alert' : ''}`}>
              <span className="stat-label">SMSMobivas balance</span>
              <span className="stat-value">{data.provider_balance.units === null ? 'Unknown' : formatInt(data.provider_balance.units)}</span>
              <span className="small muted">{data.provider_balance.error ? `Could not check: ${data.provider_balance.error}` : 'units left on your reseller account'}</span>
            </section>
            <Link href="/admin/customers" className="stat" style={{ textDecoration: 'none', color: 'inherit' }}>
              <span className="stat-label">Customers</span>
              <span className="stat-value">{formatInt(data.customers.total)}</span>
              <span className="small muted">
                {formatInt(data.customers.active)} active · {formatInt(data.customers.suspended)} suspended · {formatInt(data.customers.new_7d)} new this week
              </span>
            </Link>
          </div>

          <div className="grid-2">
            <section className="card stack" style={{ gap: 10 }}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <h2>Messages today</h2>
                <span className="stat-value" style={{ fontSize: 24 }}>{formatInt(data.messages_today.total)}</span>
              </div>
              <StatusBreakdown counts={data.messages_today.counts} />
            </section>
            <section className="card stack" style={{ gap: 10 }}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <h2>Last 7 days</h2>
                <span className="stat-value" style={{ fontSize: 24 }}>{formatInt(data.messages_7d.total)}</span>
              </div>
              <StatusBreakdown counts={data.messages_7d.counts} />
            </section>
          </div>

          <div className="grid-2">
            <section className={`stat${data.stuck_messages > 0 ? ' stat-alert' : ''}`}>
              <span className="stat-label">Stuck messages</span>
              <span className="stat-value">{formatInt(data.stuck_messages)}</span>
              <span className="small muted">
                Queued or sending for more than {data.stuck_minutes} minutes. The safety net retries or refunds these every 2 minutes.
                {' '}{formatInt(data.open_messages)} messages are still open (incl. waiting for a delivery report).
              </span>
            </section>
            <section className="stat">
              <span className="stat-label">Queue backlog</span>
              {data.queues ? (
                <>
                  <span className="stat-value">{formatInt(backlog(data.queues.bulk) + backlog(data.queues.retry))}</span>
                  <span className="small muted">
                    Bulk batches {formatInt(backlog(data.queues.bulk))} · retries {formatInt(backlog(data.queues.retry))} · customer webhooks {formatInt(backlog(data.queues.webhooks))}
                  </span>
                </>
              ) : (
                <span className="small" style={{ color: 'var(--red-ink)' }}>Could not reach Redis.</span>
              )}
            </section>
          </div>
        </>
      )}
    </AdminFrame>
  );
}
