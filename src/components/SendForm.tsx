'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { countValidKenyan, extractNumbers, formatDateTime, formatInt, formatKes } from '@/lib/format';
import { countSegments, MAX_SEGMENTS } from '@/lib/segments';
import { useMe } from './Shell';
import { IconSend, IconUpload } from './Icons';

type Kind = 'transactional' | 'promotional';

type Result =
  | { lane: 'fast'; costCents: number; messages: { status: string; to: string; error?: { message: string } }[]; invalid: string[] }
  | { lane: 'bulk'; campaignId: string; accepted: number; costCents: number; skippedOptOut: number; invalid: string[]; scheduledFor: string | null };

export function SendForm({ compact = false, onSent }: { compact?: boolean; onSent?: () => void }) {
  const { me, refreshMe } = useMe();
  const [recipients, setRecipients] = useState('');
  const [message, setMessage] = useState('');
  const [kind, setKind] = useState<Kind>('transactional');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; topUp?: boolean } | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const numbers = useMemo(() => extractNumbers(recipients), [recipients]);
  const counts = useMemo(() => countValidKenyan(numbers), [numbers]);
  const seg = useMemo(() => countSegments(message.trim()), [message]);
  const price = me?.account.price_per_sms_cents ?? 0;
  const cost = seg.segments * price * counts.valid;
  const isCampaign = counts.valid > 20 || kind === 'promotional';
  const tooLong = seg.segments > MAX_SEGMENTS;

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/\.(csv|txt)$/i.test(file.name)) {
      setError({ text: 'Please upload a .csv or .txt file. In Excel use File › Save As › CSV.' });
      return;
    }
    const found = extractNumbers(await file.text());
    setRecipients((prev) => (prev.trim() ? prev.trim() + '\n' : '') + found.join('\n'));
    setError(null);
    e.target.value = '';
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (counts.valid === 0) return setError({ text: 'Add at least one valid Kenyan mobile number, e.g. 0712 345 678.' });
    if (!message.trim()) return setError({ text: 'Type a message.' });
    setBusy(true);
    try {
      const r = await api<Result>('/app/send', { body: { to: numbers, message, type: kind, name: name || undefined } });
      setResult(r);
      const nothingSent = r.lane === 'fast' && r.messages.every((m) => m.status === 'failed');
      if (!nothingSent) {
        setRecipients('');
        setMessage('');
        setName('');
      }
      await refreshMe();
      onSent?.();
    } catch (err) {
      if (err instanceof ApiError && err.code === 'INSUFFICIENT_BALANCE') setError({ text: 'Not enough credit for this send.', topUp: true });
      else setError({ text: err instanceof ApiError ? err.message : 'Could not reach the server. Check your connection.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      {!compact && (
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="segmented" role="group" aria-label="Message type">
            <button type="button" aria-pressed={kind === 'transactional'} onClick={() => setKind('transactional')}>Transactional</button>
            <button type="button" aria-pressed={kind === 'promotional'} onClick={() => setKind('promotional')}>Promotional</button>
          </div>
          <span className="hint">
            {kind === 'transactional' ? 'Codes, receipts, reminders. Sent instantly, any time.' : 'Offers and marketing. Sent 7 AM to 7 PM only, opt-outs skipped.'}
          </span>
        </div>
      )}

      <div className="field">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <label htmlFor="recipients">Send to</label>
          {!compact && (
            <>
              <input ref={fileRef} type="file" accept=".csv,.txt,text/csv,text/plain" onChange={onFile} hidden />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()}>
                <IconUpload size={16} /> Upload CSV
              </button>
            </>
          )}
        </div>
        <textarea
          id="recipients"
          className="textarea"
          style={{ minHeight: compact ? 70 : 120 }}
          placeholder={'0712 345 678, 0722 000 111\nPaste numbers: one per line or separated by commas'}
          value={recipients}
          onChange={(e) => setRecipients(e.target.value)}
        />
        <span className="hint">
          {formatInt(counts.valid)} valid number{counts.valid === 1 ? '' : 's'}
          {counts.invalid > 0 && <span style={{ color: 'var(--red-ink)' }}> · {counts.invalid} not valid (will be skipped)</span>}
        </span>
      </div>

      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          className="textarea"
          style={{ minHeight: compact ? 90 : 140 }}
          placeholder={kind === 'promotional' ? 'Hi! Our December offer is here… Reply STOP to opt out.' : 'Your order #1234 is ready for pickup.'}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={1000}
        />
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="hint" style={tooLong ? { color: 'var(--red-ink)' } : undefined}>
            {seg.length} characters{seg.length > 0 && <> · {seg.segments === 1 ? '1 SMS' : `${seg.segments} SMS parts`} each</>}
            {seg.encoding === 'UCS2' && ' · contains emoji or special characters (70 per SMS)'}
            {tooLong && ` · maximum is ${MAX_SEGMENTS} parts`}
          </span>
          <span className="hint" style={{ fontWeight: 600, color: 'var(--ink)' }}>Cost: {formatKes(cost)}</span>
        </div>
      </div>

      {!compact && isCampaign && (
        <div className="field">
          <label htmlFor="cname">Campaign name <span className="muted">(optional)</span></label>
          <input id="cname" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="December offer" maxLength={100} />
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error.text} {error.topUp && <Link href="/wallet">Top up your wallet</Link>}
        </div>
      )}
      {result && <ResultNote result={result} />}

      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="hint">From: <strong>{me?.account.sender_id ?? '…'}</strong></span>
        <button className="btn btn-primary" disabled={busy || tooLong}>
          <IconSend size={18} />
          {busy ? 'Sending…' : counts.valid > 1 ? `Send to ${formatInt(counts.valid)} numbers` : 'Send now'}
        </button>
      </div>
    </form>
  );
}

function ResultNote({ result }: { result: Result }) {
  if (result.lane === 'fast') {
    const sent = result.messages.filter((m) => m.status !== 'failed').length;
    const failed = result.messages.filter((m) => m.status === 'failed');
    return (
      <div className={`alert ${failed.length && !sent ? 'alert-error' : 'alert-success'}`} role="status">
        {sent > 0 && <>Sent to {sent} number{sent === 1 ? '' : 's'} · {formatKes(result.costCents)}. </>}
        {failed.length > 0 && <>{failed.length} failed and {failed.length === 1 ? 'was' : 'were'} refunded: {failed[0]?.error?.message}. </>}
        <Link href="/messages">See delivery status</Link>
      </div>
    );
  }
  return (
    <div className="alert alert-success" role="status">
      Campaign accepted: {formatInt(result.accepted)} messages · {formatKes(result.costCents)}.
      {result.skippedOptOut > 0 && ` ${result.skippedOptOut} opted-out numbers skipped.`}
      {result.scheduledFor && ` Promotional messages wait until ${formatDateTime(result.scheduledFor)} (7 AM rule).`}{' '}
      <Link href="/campaigns">Track progress</Link>
    </div>
  );
}
