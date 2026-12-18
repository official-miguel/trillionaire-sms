'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatDateTime, timeAgo } from '@/lib/format';
import { CopyButton } from '@/components/CopyButton';

interface Key { id: string; name: string; prefix: string; created_at: string; last_used_at: string | null }

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function DevelopersPage() {
  const [keys, setKeys] = useState<Key[] | null>(null);
  const [name, setName] = useState('');
  const [newKey, setNewKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api<{ keys: Key[] }>('/app/api-keys').then((r) => setKeys(r.keys)).catch(() => setKeys([])), []);
  useEffect(() => {
    load();
  }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ key: string }>('/app/api-keys', { body: { name: name.trim() || 'My app' } });
      setNewKey(r.key);
      setName('');
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create the key.');
    } finally {
      setBusy(false);
    }
  }

  async function revoke(k: Key) {
    if (!window.confirm(`Revoke "${k.name}"? Apps using this key will stop working immediately.`)) return;
    await api(`/app/api-keys/${k.id}`, { method: 'DELETE' });
    await load();
  }

  const example = `curl -X POST ${API_BASE}/v1/sms/send \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"to": "0712345678", "message": "Your code is 482913"}'`;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Developers</h1>
          <p className="muted">Connect your website or app to BulkConnect and send SMS from your own code.</p>
        </div>
      </div>

      <section className="card stack">
        <div className="card-header" style={{ marginBottom: 0 }}>
          <h2>API keys</h2>
        </div>

        {newKey && (
          <div className="alert alert-success stack" style={{ gap: 10 }} role="status">
            <strong>Copy your new key now. For your safety we will not show it again.</strong>
            <div className="secret-box mono">
              <span style={{ flex: 1 }}>{newKey}</span>
              <CopyButton text={newKey} />
            </div>
            <button type="button" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setNewKey(null)}>I have saved it</button>
          </div>
        )}

        <form className="row" onSubmit={create}>
          <label htmlFor="keyname" style={{ position: 'absolute', left: -9999 }}>Key name</label>
          <input id="keyname" className="input" style={{ maxWidth: 280 }} placeholder="Key name, e.g. Shop website" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create key'}</button>
        </form>
        {error && <div className="alert alert-error" role="alert">{error}</div>}

        {keys?.length === 0 && <div className="empty">No API keys yet. Create one to connect your app.</div>}
        {keys && keys.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Name</th><th>Key</th><th>Created</th><th>Last used</th><th /></tr></thead>
              <tbody>
                {keys.map((k) => (
                  <tr key={k.id}>
                    <td style={{ fontWeight: 600 }}>{k.name}</td>
                    <td className="mono">{k.prefix}…</td>
                    <td className="small muted">{formatDateTime(k.created_at)}</td>
                    <td className="small muted">{k.last_used_at ? timeAgo(k.last_used_at) : 'Never'}</td>
                    <td style={{ textAlign: 'right' }}><button className="btn btn-danger btn-sm" onClick={() => revoke(k)}>Revoke</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section className="card stack">
          <h2>Send your first SMS from code</h2>
          <div className="code-block">{example}</div>
          <p className="small muted">
            Up to 20 numbers go out instantly (best for OTPs). Use <span className="mono">POST /v1/sms/bulk</span> for large lists.
            Add an <span className="mono">Idempotency-Key</span> header so a retry never sends twice.
          </p>
        </section>
        <section className="card stack">
          <h2>Delivery reports</h2>
          <p className="muted small">
            We POST every status change (delivered, failed…) to your webhook URL. Each request is signed with your secret in the
            <span className="mono"> x-bulkconnect-signature</span> header so you can check it really came from us.
          </p>
          <Link href="/settings" className="btn btn-ghost" style={{ alignSelf: 'flex-start' }}>Set webhook URL</Link>
        </section>
      </div>
    </>
  );
}
