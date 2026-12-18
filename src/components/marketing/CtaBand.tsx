import Link from 'next/link';
import { rv } from './rv';

export function CtaBand() {
  return (
    <section className="mk-cta-band">
      <div className="mk-wrap mk-cta-inner" {...rv('up')}>
        <div>
          <h2>Ready to send your first message?</h2>
          <p>Create your free account in two minutes. You only pay for the messages you send.</p>
        </div>
        <div className="mk-cta-row">
          <Link href="/signup" className="btn btn-mpesa mk-btn-lg">Create free account</Link>
          <Link href="/contact" className="btn mk-btn-outline mk-btn-lg">Talk to us</Link>
        </div>
      </div>
    </section>
  );
}
