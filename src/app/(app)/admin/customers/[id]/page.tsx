'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatDateTime, formatInt, formatKes, formatPhone } from '@/lib/format';
import { AdminFrame, NotFound, actionLabel, describeAction, newActionKey, type AdminAction } from '@/components/AdminFrame';
import { StatusPill } from '@/components/StatusPill';

interface Detail {
  customer: {
    id: string; name: string; email: string; phone: string | null; status: 'active' | 'suspended';
    price_per_segment_cents: number; default_sender_id: string | null; webhook_url: string | null; created_at: string; balance_cents: number;
  };
  users: { id: string; name: string; email: string; phone: string | null; role: string; is_admin: boolean; created_at: string; last_login_at: string | null }[];
  ledger: { id: string; amount_cents: number; balance_after_cents: number; kind: string; ref_type: string | null; note: string | null; created_at: string }[];
  ledger_matches_balance: boolean;
  messages: { id: string; to: string; body: string; status: string; segments: number; cost_cents: number; error_message: string | null; created_at: string }[];
  campaigns: { id: string; name: string | null; kind: string; total: number; cost_cents: number; status: string; created_at: string }[];
  active_api_keys: number;
  sent_today: number;
  sent_30d: number;
  actions: AdminAction[];
}

const KIND_LABEL: Record<string, string> = { topup: 'Top-up', debit: 'SMS sent', refund: 'Refund', adjustment: 'Adjustment' };

/** "500" / "1,250.5" -> cents, or null. Mirrors the server rule. */
function toCents(v: string): number | null {
  const s = v.trim().replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const [w, f = ''] = s.split('.');
  const c = Number(w) * 100 + Number(f.padEnd(2, '0'));
  return c > 0 ? c : null;
}

/**
 * One admin action: fill in the form → "Review" → a confirm box that spells out exactly what will
 * happen → "Confirm". The request id is made when the confirm box opens and is reused if the same
 * confirm is sent again (double click, or retry after a network error), so it can only apply once.
 */
function ActionCard({ title, hint, problem, summary, confirmLabel, danger, onSubmit, children }: {
  title: string;
  hint?: string;
  problem: string | null; // why the form can't be reviewed yet
  summary: React.ReactNode;
  confirmLabel: string;
  danger?: boolean;
  onSubmit: (key: string) => Promise<string>; // resolves to a success message
  children: React.ReactNode;
}) {
  const [step, setStep] = useState<'form' | 'confirm'>('form');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [showProblem, setShowProblem] = useState(false);
  const key = useRef<string | null>(null);

  function review(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (problem) { setShowProblem(true); return; }
    key.current = newActionKey();
    setStep('confirm');
  }

  async function confirm() {
    if (busy || !key.current) return;
    setBusy(true);
    try {
      const text = await onSubmit(key.current);
      setMsg({ ok: true, text });
      key.current = null;
      setStep('form');
      setShowProblem(false);
    } catch (err) {
      if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
        // the server refused it, so nothing changed: back to the form with a fresh id next time
        setMsg({ ok: false, text: err.message });
        key.current = null;
        setStep('form');
      } else {
        // unknown outcome (network/server error): keep the same id, so pressing Confirm again is safe
        setMsg({ ok: false, text: 'No answer from the server. Press Confirm again; it will not be applied twice.' });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card stack">
      <div>
        <h2>{title}</h2>
        {hint && <p className="small muted" style={{ margin: '4px 0 0' }}>{hint}</p>}
      </div>
      {step === 'form' ? (
        <form className="stack" onSubmit={review} onChange={() => setMsg(null)}>
          {children}
          {showProblem && problem && <div className="error-text">{problem}</div>}
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} type="submit">Review</button>
        </form>
      ) : (
        <div className={`confirm-box${danger ? ' danger' : ''}`} role="alertdialog" aria-label={`Confirm: ${title}`}>
          {summary}
          <div className="row">
            <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={confirm} disabled={busy}>
              {busy ? 'Working…' : confirmLabel}
            </button>
            <button className="btn btn-ghost" onClick={() => { key.current = null; setStep('form'); }} disabled={busy}>Go back</button>
          </div>
        </div>
      )}
      {msg && <div className={`alert ${msg.ok ? 'alert-success' : 'alert-error'}`} role="status">{msg.text}</div>}
    </section>
  );
}

function ReasonField({ id, value, onChange, placeholder }: { id: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="field">
      <label htmlFor={id}>Reason (kept in the audit log)</label>
      <input id={id} className="input" value={value} maxLength={500} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

const reasonProblem = (r: string) => (r.trim().length < 3 ? 'Write a short reason (at least 3 characters).' : null);

export default function AdminCustomerPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<Detail | null>(null);
  const [error, setError] = useState<{ status: number; text: string } | null>(null);

  // form state
  const [creditKind, setCreditKind] = useState<'mpesa' | 'bonus'>('mpesa');
  const [creditAmount, setCreditAmount] = useState('');
  const [creditRef, setCreditRef] = useState('');
  const [creditReason, setCreditReason] = useState('');
  const [debitAmount, setDebitAmount] = useState('');
  const [debitReason, setDebitReason] = useState('');
  const [debitRef, setDebitRef] = useState('');
  const [price, setPrice] = useState('');
  const [priceReason, setPriceReason] = useState('');
  const [statusReason, setStatusReason] = useState('');

  const load = useCallback(async () => {
    try {
      setData(await api<Detail>(`/admin/customers/${id}`));
      setError(null);
    } catch (err) {
      setError({ status: err instanceof ApiError ? err.status : 0, text: err instanceof Error ? err.message : 'Could not load' });
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error?.status === 404) return <NotFound />;
  if (!data) {
    return <AdminFrame title="Customer">{error ? <div className="alert alert-error">{error.text}</div> : <div className="empty">Loading…</div>}</AdminFrame>;
  }

  const c = data.customer;
  const creditCents = toCents(creditAmount);
  const debitCents = toCents(debitAmount);
  const priceCents = toCents(price);
  const suspended = c.status === 'suspended';
  const ref = creditRef.replace(/\s+/g, '').toUpperCase();
  const reverseRef = debitRef.replace(/\s+/g, '').toUpperCase();

  return (
    <AdminFrame
      title={c.name}
      intro={<><Link href="/admin/customers">← All customers</Link> · {c.email}{c.phone ? ` · ${formatPhone(c.phone)}` : ''}</>}
      actions={<StatusPill status={c.status} />}
    >
      <div className="grid-3">
        <section className="stat stat-wallet">
          <span className="stat-label">Wallet balance</span>
          <span className="stat-value">{formatKes(c.balance_cents)}</span>
          <span className="small" style={{ color: '#d7efe4' }}>
            {data.ledger_matches_balance ? '✓ matches the ledger' : '⚠ does NOT match the ledger: tell your developer'}
          </span>
        </section>
        <section className="stat">
          <span className="stat-label">Price per SMS</span>
          <span className="stat-value">{formatKes(c.price_per_segment_cents)}</span>
          <span className="small muted">per 160-character part</span>
        </section>
        <section className="stat">
          <span className="stat-label">Messages sent</span>
          <span className="stat-value">{formatInt(data.sent_today)} <span className="small muted" style={{ fontSize: 15 }}>today</span></span>
          <span className="small muted">{formatInt(data.sent_30d)} in the last 30 days · {data.active_api_keys} active API key{data.active_api_keys === 1 ? '' : 's'}</span>
        </section>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <ActionCard
          title="Add credit"
          hint="After the customer pays you on M-Pesa, add the same amount here with the M-Pesa code."
          problem={!creditCents ? 'Enter the amount in KES (e.g. 500).' : creditKind === 'mpesa' && ref.length < 6 ? 'Enter the M-Pesa code from the payment SMS.' : reasonProblem(creditReason)}
          confirmLabel="Confirm and add credit"
          summary={
            <>
              <span className="big">Add {formatKes(creditCents ?? 0)} to {c.name}?</span>
              <span>
                {creditKind === 'mpesa' ? <>M-Pesa code <strong className="mono">{ref}</strong></> : <>Free credit{ref ? <> · ref <strong className="mono">{ref}</strong></> : null}</>}
                {' · '}balance goes from {formatKes(c.balance_cents)} to <strong>{formatKes(c.balance_cents + (creditCents ?? 0))}</strong>
              </span>
              <span className="small muted">Reason: {creditReason}</span>
            </>
          }
          onSubmit={async (key) => {
            const r = await api<{ already_done: boolean; balance_cents: number }>(`/admin/customers/${id}/credit`, {
              body: { amount_kes: creditAmount.replace(/,/g, '').trim(), kind: creditKind, payment_ref: ref || undefined, reason: creditReason, idempotency_key: key },
            });
            await load();
            setCreditAmount(''); setCreditRef(''); setCreditReason('');
            return r.already_done ? `Already added earlier; not added again. Balance: ${formatKes(r.balance_cents)}.` : `Added. New balance: ${formatKes(r.balance_cents)}.`;
          }}
        >
          <div className="segmented" role="group" aria-label="Type of credit">
            <button type="button" aria-pressed={creditKind === 'mpesa'} onClick={() => setCreditKind('mpesa')}>M-Pesa payment</button>
            <button type="button" aria-pressed={creditKind === 'bonus'} onClick={() => setCreditKind('bonus')}>Free credit</button>
          </div>
          <div className="field">
            <label htmlFor="credit-amount">Amount (KES)</label>
            <input id="credit-amount" className="input" inputMode="decimal" placeholder="e.g. 500" value={creditAmount} onChange={(e) => setCreditAmount(e.target.value)} />
            {creditCents !== null && <span className="hint">≈ {formatInt(Math.floor(creditCents / c.price_per_segment_cents))} SMS at this customer&apos;s price</span>}
          </div>
          <div className="field">
            <label htmlFor="credit-ref">{creditKind === 'mpesa' ? 'M-Pesa code' : 'Reference (optional)'}</label>
            <input id="credit-ref" className="input mono" placeholder="e.g. QJK3H5XY2Z" maxLength={40} value={creditRef} onChange={(e) => setCreditRef(e.target.value)} />
            {creditKind === 'mpesa' && <span className="hint">Each M-Pesa code can be credited only once on the whole platform, so a payment can&apos;t be credited twice or to two customers.</span>}
          </div>
          <ReasonField id="credit-reason" value={creditReason} onChange={setCreditReason} placeholder={creditKind === 'mpesa' ? 'e.g. Paid to till, confirmed on phone' : 'e.g. Welcome bonus'} />
        </ActionCard>

        <ActionCard
          title="Remove credit"
          hint="For corrections only. The balance can't go below zero. If an M-Pesa payment went to the wrong customer, enter its code below: that frees the code so you can credit the right customer."
          danger
          problem={!debitCents ? 'Enter the amount in KES.' : debitCents > c.balance_cents ? `The balance is only ${formatKes(c.balance_cents)}.` : reasonProblem(debitReason)}
          confirmLabel="Confirm and remove credit"
          summary={
            <>
              <span className="big">Remove {formatKes(debitCents ?? 0)} from {c.name}?</span>
              {reverseRef && <span>Reverses M-Pesa <strong className="mono">{reverseRef}</strong>; the code can then be credited to the right customer.</span>}
              <span>Balance goes from {formatKes(c.balance_cents)} to <strong>{formatKes(c.balance_cents - (debitCents ?? 0))}</strong></span>
              <span className="small muted">Reason: {debitReason}</span>
            </>
          }
          onSubmit={async (key) => {
            const r = await api<{ already_done: boolean; balance_cents: number }>(`/admin/customers/${id}/debit`, {
              body: { amount_kes: debitAmount.replace(/,/g, '').trim(), reverses_ref: reverseRef || undefined, reason: debitReason, idempotency_key: key },
            });
            await load();
            setDebitAmount(''); setDebitReason(''); setDebitRef('');
            return r.already_done ? 'Already removed earlier; not removed again.' : `Removed. New balance: ${formatKes(r.balance_cents)}.`;
          }}
        >
          <div className="field">
            <label htmlFor="debit-amount">Amount to remove (KES)</label>
            <input id="debit-amount" className="input" inputMode="decimal" placeholder="e.g. 100" value={debitAmount} onChange={(e) => setDebitAmount(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="debit-ref">M-Pesa code being reversed (optional)</label>
            <input id="debit-ref" className="input mono" placeholder="Only if this payment belongs to another customer" maxLength={40} value={debitRef} onChange={(e) => setDebitRef(e.target.value)} />
          </div>
          <ReasonField id="debit-reason" value={debitReason} onChange={setDebitReason} placeholder="e.g. Credited to wrong account" />
        </ActionCard>

        <ActionCard
          title="Change price per SMS"
          hint={`Currently ${formatKes(c.price_per_segment_cents)} per SMS part. Applies to messages sent from now on.`}
          problem={!priceCents ? 'Enter the new price in KES (e.g. 0.80).' : priceCents > 10_000 ? 'That price looks too high (max KES 100).' : priceCents === c.price_per_segment_cents ? 'That is already the price.' : reasonProblem(priceReason)}
          confirmLabel="Confirm new price"
          summary={
            <>
              <span className="big">Change {c.name}&apos;s price to {formatKes(priceCents ?? 0)} per SMS?</span>
              <span>Was {formatKes(c.price_per_segment_cents)}. Messages already sent are not re-priced.</span>
              <span className="small muted">Reason: {priceReason}</span>
            </>
          }
          onSubmit={async (key) => {
            await api(`/admin/customers/${id}/price`, { body: { price_kes: price.trim(), reason: priceReason, idempotency_key: key } });
            await load();
            setPrice(''); setPriceReason('');
            return 'Price changed.';
          }}
        >
          <div className="field">
            <label htmlFor="price">New price per SMS (KES)</label>
            <input id="price" className="input" inputMode="decimal" placeholder="e.g. 0.80" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
          <ReasonField id="price-reason" value={priceReason} onChange={setPriceReason} placeholder="e.g. Volume discount agreed" />
        </ActionCard>

        <ActionCard
          title={suspended ? 'Reactivate account' : 'Suspend account'}
          hint={suspended ? 'Lets this customer send messages again.' : 'Stops this customer from sending any new messages (dashboard and API). Their balance is kept.'}
          danger={!suspended}
          problem={reasonProblem(statusReason)}
          confirmLabel={suspended ? 'Confirm and reactivate' : 'Confirm and suspend'}
          summary={
            <>
              <span className="big">{suspended ? `Reactivate ${c.name}?` : `Suspend ${c.name}?`}</span>
              <span>{suspended ? 'They will be able to send again straight away.' : 'Their sends will be refused straight away until you reactivate them.'}</span>
              <span className="small muted">Reason: {statusReason}</span>
            </>
          }
          onSubmit={async (key) => {
            await api(`/admin/customers/${id}/status`, { body: { status: suspended ? 'active' : 'suspended', reason: statusReason, idempotency_key: key } });
            await load();
            setStatusReason('');
            return suspended ? 'Account reactivated.' : 'Account suspended.';
          }}
        >
          <ReasonField id="status-reason" value={statusReason} onChange={setStatusReason} placeholder={suspended ? 'e.g. Paid outstanding invoice' : 'e.g. Spam complaints'} />
        </ActionCard>
      </div>

      <section className="card">
        <div className="card-header"><h2>Admin changes to this customer</h2><Link href="/admin/audit" className="small">Full audit log</Link></div>
        {data.actions.length === 0 ? <div className="empty">No admin changes yet.</div> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>When</th><th>What</th><th>Details</th><th>Reason</th><th>By</th></tr></thead>
              <tbody>
                {data.actions.map((a) => (
                  <tr key={a.id}>
                    <td className="small muted" style={{ whiteSpace: 'nowrap' }}>{formatDateTime(a.created_at)}</td>
                    <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{actionLabel(a)}</td>
                    <td className="small">{describeAction(a)}</td>
                    <td className="small">{a.reason}</td>
                    <td className="small muted">{a.admin_email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section className="card">
          <div className="card-header"><h2>People</h2></div>
          <div className="stack" style={{ gap: 12 }}>
            {data.users.map((u) => (
              <div key={u.id}>
                <div style={{ fontWeight: 600 }}>{u.name} <span className="pill pill-grey">{u.role}</span>{u.is_admin && <span className="admin-badge" style={{ marginLeft: 6 }}>admin</span>}</div>
                <div className="small muted">{u.email}{u.phone ? ` · ${formatPhone(u.phone)}` : ''}</div>
                <div className="small muted">Joined {formatDateTime(u.created_at)} · last login {u.last_login_at ? formatDateTime(u.last_login_at) : 'never'}</div>
              </div>
            ))}
          </div>
        </section>
        <section className="card">
          <div className="card-header"><h2>Account</h2></div>
          <dl className="kv">
            <dt>Signed up</dt><dd>{formatDateTime(c.created_at)}</dd>
            <dt>Sender ID</dt><dd>{c.default_sender_id ?? 'Shared default'}</dd>
            <dt>Webhook</dt><dd>{c.webhook_url ?? 'Not set'}</dd>
            <dt>API keys</dt><dd>{data.active_api_keys} active</dd>
            <dt>Account id</dt><dd className="mono small">{c.id}</dd>
          </dl>
        </section>
      </div>

      <section className="card">
        <div className="card-header"><h2>Wallet history</h2><span className="small muted">latest 50</span></div>
        {data.ledger.length === 0 ? <div className="empty">No transactions yet.</div> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Date</th><th>Type</th><th>Note</th><th style={{ textAlign: 'right' }}>Amount</th><th style={{ textAlign: 'right' }}>Balance</th></tr></thead>
              <tbody>
                {data.ledger.map((e) => (
                  <tr key={e.id}>
                    <td className="small muted" style={{ whiteSpace: 'nowrap' }}>{formatDateTime(e.created_at)}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{KIND_LABEL[e.kind] ?? e.kind}{e.ref_type === 'admin' && <span className="muted small"> · admin</span>}</td>
                    <td className="small muted">{e.note ?? (e.ref_type === 'campaign' ? 'Campaign' : '')}</td>
                    <td className="num" style={{ textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 600, color: e.amount_cents < 0 ? 'var(--ink)' : 'var(--green-700)' }}>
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

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section className="card">
          <div className="card-header"><h2>Recent messages</h2></div>
          {data.messages.length === 0 ? <div className="empty">No messages yet.</div> : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>When</th><th>To</th><th>Message</th><th>Status</th></tr></thead>
                <tbody>
                  {data.messages.map((m) => (
                    <tr key={m.id}>
                      <td className="small muted" style={{ whiteSpace: 'nowrap' }}>{formatDateTime(m.created_at)}</td>
                      <td className="num" style={{ whiteSpace: 'nowrap' }}>{formatPhone(m.to)}</td>
                      <td className="truncate small" style={{ maxWidth: 200 }} title={m.body}>{m.body}</td>
                      <td><StatusPill status={m.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <section className="card">
          <div className="card-header"><h2>Recent campaigns</h2></div>
          {data.campaigns.length === 0 ? <div className="empty">No campaigns yet.</div> : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>When</th><th>Name</th><th style={{ textAlign: 'right' }}>Numbers</th><th style={{ textAlign: 'right' }}>Cost</th><th>Status</th></tr></thead>
                <tbody>
                  {data.campaigns.map((k) => (
                    <tr key={k.id}>
                      <td className="small muted" style={{ whiteSpace: 'nowrap' }}>{formatDateTime(k.created_at)}</td>
                      <td className="small">{k.name ?? <span className="muted">Untitled</span>}<div className="muted">{k.kind}</div></td>
                      <td className="num" style={{ textAlign: 'right' }}>{formatInt(k.total)}</td>
                      <td className="num" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{formatKes(k.cost_cents)}</td>
                      <td><StatusPill status={k.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AdminFrame>
  );
}
