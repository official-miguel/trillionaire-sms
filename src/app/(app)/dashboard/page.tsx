'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatInt, formatKes, formatPhone, timeAgo } from '@/lib/format';
import { SendForm } from '@/components/SendForm';
import { StatusPill } from '@/components/StatusPill';
import { useMe } from '@/components/Shell';

interface Overview {
  balance_cents: number;
  price_per_sms_cents: number;
  today: { sent: number; counts: Record<string, number>; delivered_pct: number | null };
  yesterday_sent: number;
  recent: { id: string; to: string; body: string; status: string; created_at: string }[];
}

export default function DashboardPage() {
  const { me } = useMe();
  const [data, setData] = useState<Overview | null>(null);

  const load = useCallback(() => api<Overview>('/app/overview').then(setData).catch(() => {}), []);
  useEffect(() => {
    load();
    const t = setInterval(load, 10_000); // keep delivery status fresh
    return () => clearInterval(t);
  }, [load]);

  const firstName = me?.user.name.split(' ')[0];
  const smsLeft = data ? Math.floor(data.balance_cents / data.price_per_sms_cents) : 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{firstName ? `Habari, ${firstName}` : 'Overview'}</h1>
          <p className="muted">Here is what is happening with your messages today.</p>
        </div>
      </div>

      <div className="grid-3">
        <div className="stat stat-wallet">
          <span className="stat-label">Wallet balance</span>
          <span className="stat-value">{data ? formatKes(data.balance_cents) : '…'}</span>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="small" style={{ color: '#d7efe4' }}>≈ {formatInt(smsLeft)} SMS</span>
            <Link href="/wallet" className="btn btn-mpesa btn-sm">+ Top up</Link>
          </div>
        </div>
        <div className="stat">
          <span className="stat-label">Sent today</span>
          <span className="stat-value">{data ? formatInt(data.today.sent) : '…'}</span>
          <span className="small muted">Yesterday: {data ? formatInt(data.yesterday_sent) : '…'}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Delivered today</span>
          <span className="stat-value">{data?.today.delivered_pct != null ? `${data.today.delivered_pct}%` : '-'}</span>
          <div className="progress" aria-hidden="true"><div style={{ width: `${data?.today.delivered_pct ?? 0}%` }} /></div>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section className="card" aria-labelledby="qs">
          <div className="card-header">
            <h2 id="qs">Quick send</h2>
            <Link href="/send" className="small">More options</Link>
          </div>
          <SendForm compact onSent={load} />
        </section>

        <section className="card" aria-labelledby="recent">
          <div className="card-header">
            <h2 id="recent">Recent messages</h2>
            <Link href="/messages" className="small">See all</Link>
          </div>
          {data && data.recent.length === 0 && (
            <div className="empty">
              <p>No messages yet.</p>
              <p className="small">Send your first SMS with Quick send.</p>
            </div>
          )}
          <div className="stack" style={{ gap: 0 }}>
            {data?.recent.map((m) => (
              <div key={m.id} className="row" style={{ justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #eef5f1', flexWrap: 'nowrap' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600 }}>{formatPhone(m.to)}</div>
                  <div className="small muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 320 }}>{m.body}</div>
                </div>
                <div style={{ textAlign: 'right', flex: 'none' }}>
                  <StatusPill status={m.status} />
                  <div className="small muted" style={{ marginTop: 4 }}>{timeAgo(m.created_at)}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
