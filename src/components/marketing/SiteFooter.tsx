import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { site } from './site';

export function SiteFooter() {
  return (
    <footer className="mk-footer">
      <div className="mk-wrap mk-footer-grid">
        <div className="mk-footer-about">
          <Logo size={30} onDark />
          <p>{site.tagline}. Prepaid, no contracts, and you only pay for what you send.</p>
          <div className="beads" aria-hidden="true">
            <span style={{ background: '#D21034' }} />
            <span style={{ background: '#FFFFFF' }} />
            <span style={{ background: '#F2B705' }} />
            <span style={{ background: '#D21034' }} />
          </div>
        </div>
        <div>
          <h2 className="mk-footer-h">Product</h2>
          <ul>
            <li><Link href="/#services">Bulk SMS campaigns</Link></li>
            <li><Link href="/#services">OTP &amp; alerts</Link></li>
            <li><Link href="/sms-api">Developer API</Link></li>
            <li><Link href="/pricing">Pricing</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mk-footer-h">Get started</h2>
          <ul>
            <li><Link href="/signup">Create free account</Link></li>
            <li><Link href="/login">Log in</Link></li>
            <li><Link href="/#faq">Questions &amp; answers</Link></li>
            <li><Link href="/contact">Contact us</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mk-footer-h">Networks</h2>
          <ul className="mk-footer-plain">
            <li>Safaricom</li>
            <li>Airtel</li>
            <li>Telkom</li>
          </ul>
        </div>
      </div>
      <div className="mk-wrap mk-footer-bottom">
        <p>© {new Date().getFullYear()} {site.name}. Made in Kenya.</p>
        <p>Prices in Kenya shillings (KES).</p>
      </div>
    </footer>
  );
}
