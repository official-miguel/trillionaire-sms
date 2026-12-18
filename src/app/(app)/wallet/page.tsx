'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatDateTime, formatInt, formatKes } from '@/lib/format';
import { useMe } from '@/components/Shell';

interface Entry {
  id: string;
  amount_cents: number;
  balance_after_cents: number;
  kind: 'topup' | 'debit' | 'refund' | 'adjustment';
  ref_type: string | null;
  note: string | null;
  created_at: string;
}

const KIND_LABEL: Record<Entry['kind'], string> = {
  topup: 'M-Pesa top-up',
  debit: 'SMS sent',
  refund: 'Refund (failed SMS)',
  adjustment: 'Adjustment',
};

const PRESETS = [100, 500, 1000, 5000];

export default function WalletPage() {
  const { me, refreshMe } = useMe();
  const [data, setData] = useState<{ balance_cents: number; price_per_sms_cents: number; entries: Entry[] } | null>(null);
  const [amount, setAmount] = useState(500);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api<typeof data>('/app/wallet').then(setData).catch(() => {}), []);
  useEffect(() => {
    load();
  }, [load]);

  async function devTopUp() {
    setBusy(true);
    setNote(null);
    try {
      await api('/app/dev/topup', { body: { amount_kes: amount } });
      setNote({ ok: true, text: `Added ${formatKes(amount * 100)} test credit.` });
      await Promise.all([load(), refreshMe()]);
    } catch (err) {
      setNote({ ok: false, text: err instanceof ApiError ? err.message : 'Could not add credit.' });
    } finally {
      setBusy(false);
    }
  }

  const price = data?.price_per_sms_cents ?? me?.account.price_per_sms_cents ?? 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Wallet</h1>
          <p className="muted">You pay only for what you send. Credit never expires.</p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section className="stat stat-wallet" style={{ borderRadius: 'var(--radius-lg)', padding: 28 }}>
          <span className="stat-label">Current balance</span>
          <span className="stat-value" style={{ fontSize: 40 }}>{data ? formatKes(data.balance_cents) : '…'}</span>
          <span style={{ color: '#d7efe4' }}>
            ≈ {data && price ? formatInt(Math.floor(data.balance_cents / price)) : '…'} SMS at {formatKes(price)} each
          </span>
        </section>

        <section className="card stack">
          <h2>Top up with M-Pesa</h2>
          <div className="row">
            {PRESETS.map((p) => (
              <button key={p} type="button" className="btn btn-ghost btn-sm" aria-pressed={amount === p}
                style={amount === p ? { borderColor: 'var(--green-700)', color: 'var(--green-800)', background: 'var(--mint-100)' } : undefined}
                onClick={() => setAmount(p)}>
                KES {formatInt(p)}
              </button>
            ))}
          </div>
          <div className="field">
            <label htmlFor="amount">Amount (KES)</label>
            <input id="amount" className="input" type="number" min={10} max={100000} value={amount}
              onChange={(e) => setAmount(Math.max(0, Math.floor(Number(e.target.value) || 0)))} />
            <span className="hint">Buys about {price ? formatInt(Math.floor((amount * 100) / price)) : 0} SMS.</span>
          </div>
          <button className="btn btn-mpesa btn-block" disabled title="M-Pesa top-ups are the next thing we build">
            Pay with M-Pesa (coming next)
          </button>
          {me?.dev_mode && (
            <div className="alert alert-info stack" style={{ gap: 10 }}>
              <span><strong>Testing mode:</strong> add free test credit to try sending. This button does not exist on the live site.</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={devTopUp} disabled={busy || amount < 1}>
                {busy ? 'Adding…' : `Add ${formatKes(amount * 100)} test credit`}
              </button>
            </div>
          )}
          {note && <div className={`alert ${note.ok ? 'alert-success' : 'alert-error'}`} role="status">{note.text}</div>}
        </section>
      </div>

      <section className="card">
        <div className="card-header"><h2>History</h2></div>
        {data?.entries.length === 0 && <div className="empty">No transactions yet.</div>}
        {data && data.entries.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Date</th><th>Description</th><th style={{ textAlign: 'right' }}>Amount</th><th style={{ textAlign: 'right' }}>Balance</th></tr></thead>
              <tbody>
                {data.entries.map((e) => (
                  <tr key={e.id}>
                    <td className="small muted" style={{ whiteSpace: 'nowrap' }}>{formatDateTime(e.created_at)}</td>
                    <td>
                      {KIND_LABEL[e.kind]}
                      {e.ref_type === 'campaign' && <span className="muted"> · campaign</span>}
                      {e.note && <div className="small muted">{e.note}</div>}
                    </td>
                    <td className="num" style={{ textAlign: 'right', whiteSpace: 'nowrap', color: e.amount_cents < 0 ? 'var(--ink)' : 'var(--green-700)', fontWeight: 600 }}>
                      {e.amount_cents > 0 ? '+' : '−'}{formatKes(Math.abs(e.amount_cents))}
                    </td>
                    <td className="num muted" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{formatKes(e.balance_after_cents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
