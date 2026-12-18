'use client';

import { SendForm } from '@/components/SendForm';

export default function SendPage() {
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Send SMS</h1>
          <p className="muted">Paste numbers or upload a CSV. Up to 20 transactional numbers go out instantly; bigger sends run as a campaign.</p>
        </div>
      </div>
      <div className="grid-2 grid-wide" style={{ alignItems: 'start' }}>
        <section className="card">
          <SendForm />
        </section>
        <aside className="card stack" style={{ gap: 12 }}>
          <h3>Tips</h3>
          <p className="small muted">One SMS holds 160 plain characters. Emoji and some symbols drop it to 70, so you may pay for more parts.</p>
          <p className="small muted">Numbers can be written any way: 0712 345 678, +254712345678 or 712345678. Duplicates are removed automatically.</p>
          <p className="small muted">Promotional messages should end with &ldquo;Reply STOP to opt out&rdquo;. They are held until 7 AM if sent at night.</p>
          <p className="small muted">Exporting from Excel? Use File › Save As › CSV, then upload it here.</p>
        </aside>
      </div>
    </>
  );
}
