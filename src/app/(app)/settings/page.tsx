'use client';

import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatKes, formatPhone } from '@/lib/format';
import { CopyButton } from '@/components/CopyButton';
import { useMe } from '@/components/Shell';

interface Settings {
  name: string;
  email: string;
  phone: string | null;
  webhook_url: string | null;
  webhook_secret: string | null;
  price_per_segment_cents: number;
  sender_id: string;
}

export default function SettingsPage() {
  const { refreshMe } = useMe();
  const [s, setS] = useState<Settings | null>(null);
  const [name, setName] = useState('');
  const [webhook, setWebhook] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Settings>('/app/settings').then((r) => {
      setS(r);
      setName(r.name);
      setWebhook(r.webhook_url ?? '');
    }).catch(() => {});
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      await api('/app/settings', { method: 'PUT', body: { name, webhook_url: webhook.trim() } });
      setNote({ ok: true, text: 'Saved.' });
      await refreshMe();
    } catch (err) {
      setNote({ ok: false, text: err instanceof ApiError ? err.message : 'Could not save.' });
    } finally {
      setBusy(false);
    }
  }

  async function rotate() {
    if (!window.confirm('Make a new webhook secret? Your app must use the new one to check signatures.')) return;
    const r = await api<{ webhook_secret: string }>('/app/settings/rotate-webhook-secret', { body: {} });
    setS((prev) => (prev ? { ...prev, webhook_secret: r.webhook_secret } : prev));
    setShowSecret(true);
  }

  if (!s) return <div className="card empty">Loading…</div>;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="muted">Your account details and how we talk to your app.</p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form className="card stack" onSubmit={save}>
          <h2>Account</h2>
          <div className="field">
            <label htmlFor="name">Business name</label>
            <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={100} required />
          </div>
          <div className="field">
            <span className="label">Email</span>
            <span>{s.email}</span>
          </div>
          <div className="field">
            <span className="label">Phone</span>
            <span>{s.phone ? formatPhone(s.phone) : '-'}</span>
          </div>

          <h2 style={{ marginTop: 8 }}>Webhook</h2>
          <div className="field">
            <label htmlFor="webhook">Delivery report URL <span className="muted">(optional)</span></label>
            <input id="webhook" className="input" type="url" placeholder="https://yourapp.co.ke/sms-status" value={webhook} onChange={(e) => setWebhook(e.target.value)} />
            <span className="hint">Leave empty if you only use the dashboard.</span>
          </div>
          {note && <div className={`alert ${note.ok ? 'alert-success' : 'alert-error'}`} role="status">{note.text}</div>}
          <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        </form>

        <div className="stack">
          <section className="card stack">
            <h2>Sender ID</h2>
            <p>Your messages show as <strong>{s.sender_id}</strong>.</p>
            <p className="small muted">
              Want your own name (like your shop name) to show instead? Custom sender IDs need approval from the networks, which
              takes a few days. Requesting one from here is coming soon.
            </p>
          </section>
          <section className="card stack">
            <h2>Pricing</h2>
            <p><span className="num" style={{ fontSize: 22, fontWeight: 700 }}>{formatKes(s.price_per_segment_cents)}</span> <span className="muted">per SMS, any network</span></p>
          </section>
          <section className="card stack">
            <h2>Webhook secret</h2>
            <p className="small muted">Use this to check the signature on the delivery reports we send you.</p>
            <div className="secret-box mono">
              <span style={{ flex: 1 }}>{showSecret ? s.webhook_secret : '••••••••••••••••••••••••'}</span>
              {showSecret && s.webhook_secret && <CopyButton text={s.webhook_secret} />}
            </div>
            <div className="row">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowSecret((v) => !v)}>{showSecret ? 'Hide' : 'Show'}</button>
              <button type="button" className="btn btn-danger btn-sm" onClick={rotate}>Make a new secret</button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
