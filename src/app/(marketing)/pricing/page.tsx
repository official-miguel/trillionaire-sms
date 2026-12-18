import type { Metadata } from 'next';
import Link from 'next/link';
import { CostCalculator } from '@/components/marketing/CostCalculator';
import { CtaBand } from '@/components/marketing/CtaBand';
import { Faq, type FaqItem } from '@/components/marketing/Faq';
import { IconCheck } from '@/components/marketing/MkIcons';
import { priceLabel, site } from '@/components/marketing/site';
import { rv } from '@/components/marketing/rv';

export const metadata: Metadata = {
  title: 'Pricing',
  description: `Simple prepaid SMS pricing in Kenya: from ${priceLabel} per SMS on Safaricom, Airtel and Telkom. No setup fee, no monthly fee, credit never expires.`,
};

const included = [
  'Dashboard for bulk SMS campaigns (paste numbers or upload CSV)',
  'OTP and alerts fast lane',
  'Developer API, API keys and signed delivery webhooks',
  'Delivery reports and full message history',
  'Automatic refunds for failed messages',
  'Quiet hours for promotions and opt-out handling',
  'Same price on Safaricom, Airtel and Telkom',
];

const faqs: FaqItem[] = [
  {
    q: 'What counts as one SMS?',
    a: <p>Up to 160 plain characters. Longer messages are split into parts of 153 characters, and each part is charged. Emoji and some special letters switch the message to a format that holds 70 characters per SMS (67 per part). Our calculator and the dashboard show the number of parts as you type.</p>,
  },
  {
    q: 'Are there any monthly or setup fees?',
    a: <p>No. Opening an account is free and there is no monthly fee. You only pay for the messages you send. The one optional extra is registering a custom sender ID with the networks, which has its own fee. Ask us for the current amount.</p>,
  },
  {
    q: 'How do I top up right now?',
    a: <p>Pay by M-Pesa and send us the M-Pesa confirmation code. Our team adds the credit to your account. Automatic top-ups from the dashboard are coming soon.</p>,
  },
  {
    q: 'Do you offer cheaper rates for large volumes?',
    a: <p>Yes. If you send tens of thousands of messages a month, <Link href="/contact">contact us</Link> and we’ll agree a rate for your account.</p>,
  },
];

export default function PricingPage() {
  return (
    <>
      <section className="mk-page-hero">
        <div className="mk-wrap mk-narrow mk-center" {...rv('up')}>
          <span className="mk-eyebrow">Pricing</span>
          <h1>One simple price. Pay only for what you send.</h1>
          <p className="mk-lead">No contracts, no monthly fee and no setup fee. Your credit never expires.</p>
        </div>
      </section>

      <section className="mk-section mk-pt0">
        <div className="mk-wrap mk-pricing">
          <article className="mk-price-card mk-price-main" {...rv('up', 0)}>
            <span className="pill pill-green">Pay as you go</span>
            <h2>Standard</h2>
            <p className="mk-price"><span className="mk-price-from">from</span> <span className="num">{priceLabel}</span> <span className="mk-price-unit">per SMS</span></p>
            <p className="muted">For shops, schools, saccos and developers. Start with any amount.</p>
            <ul className="mk-checks mk-checks-light">
              {included.map((i) => <li key={i}><IconCheck size={18} /> {i}</li>)}
            </ul>
            <Link href="/signup" className="btn btn-primary btn-block mk-btn-lg">Create free account</Link>
          </article>

          <article className="mk-price-card" {...rv('up', 150)}>
            <span className="pill pill-yellow">High volume</span>
            <h2>Volume pricing</h2>
            <p className="mk-price"><span className="num">Let’s talk</span></p>
            <p className="muted">Sending a lot every month? We’ll set a lower price per SMS for your account.</p>
            <ul className="mk-checks mk-checks-light">
              <li><IconCheck size={18} /> Everything in Standard</li>
              <li><IconCheck size={18} /> A rate agreed for your volume</li>
              <li><IconCheck size={18} /> Help registering your own sender ID</li>
            </ul>
            <Link href="/contact" className="btn btn-ghost btn-block mk-btn-lg">Contact us</Link>
          </article>
        </div>
        <div className="mk-wrap">
          <div className="mk-soon" {...rv('fade', 100)}>
            <span className="pill pill-yellow">Coming soon</span>
            <p><strong>Automatic M-Pesa top-ups.</strong> Today you pay by M-Pesa and our team adds the credit to your wallet.</p>
          </div>
        </div>
      </section>

      <section className="mk-section mk-section-alt" id="cost">
        <div className="mk-wrap">
          <div className="mk-section-head" {...rv()}>
            <span className="mk-eyebrow">Calculator</span>
            <h2>Work out your cost</h2>
            <p>Uses the standard price of {priceLabel} per SMS part.</p>
          </div>
          <div {...rv('zoom', 100)}><CostCalculator /></div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-wrap mk-narrow">
          <div className="mk-section-head" {...rv()}>
            <h2>Pricing questions</h2>
          </div>
          <div {...rv('up', 100)}><Faq items={faqs} /></div>
          <p className="muted mk-center mk-mt">Prices are in Kenya shillings. {site.name} may update prices; the price for your account is always shown in your dashboard before you send.</p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
