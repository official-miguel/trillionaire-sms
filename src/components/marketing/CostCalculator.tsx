'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { countSegments, MAX_SEGMENTS } from '@/lib/segments';
import { site } from './site';

const kes = new Intl.NumberFormat('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const int = new Intl.NumberFormat('en-KE');

const SAMPLE = 'Hi! Our December sale starts Friday: 20% off everything in store. Show this SMS at the till.';

/** Type a real message and a number of people; see parts and cost, counted the same way the dashboard charges. */
export function CostCalculator() {
  const id = useId();
  const [message, setMessage] = useState(SAMPLE);
  const [people, setPeople] = useState('1000');

  const seg = countSegments(message);
  const parts = Math.max(seg.segments, message.length ? 1 : 0);
  const recipients = Math.max(0, Math.min(1_000_000, Math.floor(Number(people.replace(/[^\d]/g, '')) || 0)));
  const total = parts * recipients * site.pricePerSmsKes;
  const tooLong = parts > MAX_SEGMENTS;

  return (
    <div className="mk-calc">
      <div className="mk-calc-inputs">
        <div className="field">
          <label htmlFor={`${id}-msg`}>Your message</label>
          <textarea id={`${id}-msg`} className="textarea" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} />
          <span className="hint" aria-live="polite">
            {seg.length} characters · {parts === 1 ? '1 SMS part' : `${parts} SMS parts`}
            {seg.encoding === 'UCS2' && ' · emoji or special letters make each part shorter (70 characters)'}
          </span>
        </div>
        <div className="field">
          <label htmlFor={`${id}-people`}>How many people?</label>
          <input id={`${id}-people`} className="input" inputMode="numeric" value={people} onChange={(e) => setPeople(e.target.value)} />
        </div>
      </div>
      <div className="mk-calc-result" aria-live="polite">
        <span className="mk-calc-label">Estimated cost</span>
        <span className="mk-calc-total num">KES {kes.format(total)}</span>
        <span className="mk-calc-breakdown">
          {int.format(recipients)} {recipients === 1 ? 'person' : 'people'} × {parts} {parts === 1 ? 'part' : 'parts'} × KES {site.pricePerSmsKes.toFixed(2)}
        </span>
        {tooLong && <span className="mk-calc-warn">Messages can be up to {MAX_SEGMENTS} parts long. Try making it shorter.</span>}
        <Link href="/signup" className="btn btn-mpesa btn-block">Start sending</Link>
        <span className="mk-calc-note">Failed messages are refunded to your wallet automatically.</span>
      </div>
    </div>
  );
}
