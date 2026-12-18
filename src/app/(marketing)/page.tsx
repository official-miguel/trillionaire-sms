import type { Metadata } from 'next';
import Link from 'next/link';
import { IconCode, IconMegaphone, IconShield, IconWallet } from '@/components/Icons';
import { CostCalculator } from '@/components/marketing/CostCalculator';
import { Faq, type FaqItem } from '@/components/marketing/Faq';
import { IconArrow, IconBolt, IconChart, IconCheck, IconClock, IconTag, IconUsers } from '@/components/marketing/MkIcons';
import { CtaBand } from '@/components/marketing/CtaBand';
import { PhoneMock } from '@/components/marketing/PhoneMock';
import { priceLabel, site } from '@/components/marketing/site';
import { rv } from '@/components/marketing/rv';
import { Ticker } from '@/components/marketing/Ticker';
import { UseCaseShowcase } from '@/components/marketing/UseCaseShowcase';

export const metadata: Metadata = {
  title: { absolute: `${site.name}: Bulk SMS & OTP messaging in Kenya, from ${priceLabel} per SMS` },
  description: `Send bulk SMS, OTP codes and alerts to customers on Safaricom, Airtel and Telkom. Prepaid from ${priceLabel} per SMS, credit never expires, failed messages refunded. Simple dashboard and developer API.`,
  openGraph: {
    title: `${site.name}: Bulk SMS & OTP messaging in Kenya`,
    description: `Prepaid bulk SMS from ${priceLabel} per message. Dashboard for businesses, REST API for developers.`,
    type: 'website',
  },
};

const services = [
  {
    icon: <IconMegaphone size={22} />,
    title: 'Bulk SMS campaigns',
    text: 'Paste numbers or upload a CSV file, write your message and send to thousands at once. A live counter shows the exact cost before you press send.',
  },
  {
    icon: <IconBolt size={22} />,
    title: 'OTP & alerts fast lane',
    text: 'Login codes, payment confirmations and alerts skip the queue and go out straight away. In our tests the API answers in about 0.2 seconds.',
  },
  {
    icon: <IconCode size={22} />,
    title: 'Developer REST API',
    text: 'Send from your website, app or system with a simple JSON API and API keys. Get delivery updates pushed to you by signed webhooks.',
  },
  {
    icon: <IconChart size={22} />,
    title: 'Delivery reports',
    text: 'See every message and its status: sent, delivered or failed, with the reason. Follow campaigns as they go out.',
  },
  {
    icon: <IconWallet size={22} />,
    title: 'Prepaid wallet & refunds',
    text: 'Add credit once and use it whenever you like. It never expires, and any message that fails to send is refunded automatically.',
  },
  {
    icon: <IconTag size={22} />,
    title: 'Your own sender name',
    text: 'Want messages to arrive as your business name instead of a number? Ask us to register a custom sender ID for your account.',
  },
];

const reasons = [
  { icon: <IconCheck size={20} />, title: 'The price, before you send', text: 'Every message shows its parts and cost as you type. No surprises on your balance.' },
  { icon: <IconShield size={20} />, title: 'Refunds without asking', text: 'If a message can’t be sent, the money goes back to your wallet on its own.' },
  { icon: <IconWallet size={20} />, title: 'Credit that never expires', text: 'Top up KES 500 or KES 50,000. Use it this week or next year.' },
  { icon: <IconClock size={20} />, title: 'Rules built in', text: 'Promotional messages wait for 7 AM to 7 PM and opted-out numbers are skipped, so you stay on the right side of the rules.' },
  { icon: <IconBolt size={20} />, title: 'A fast lane for codes', text: 'OTPs never wait behind someone’s 50,000-message campaign.' },
  { icon: <IconUsers size={20} />, title: 'Made for small teams', text: 'No contracts, no setup fee, no sales call needed. Works on your phone too.' },
];

const faqs: FaqItem[] = [
  {
    q: 'How much does one SMS cost?',
    a: <p>From {priceLabel} per SMS on any network. One SMS holds up to 160 plain characters. Longer messages are split into parts (153 characters each) and each part is charged. Sending a lot? <Link href="/contact">Talk to us</Link> about volume pricing.</p>,
  },
  {
    q: 'How do I pay?',
    a: <p>You pay with M-Pesa. For now our team adds the credit to your account by hand after your payment arrives. Automatic M-Pesa top-ups straight from the dashboard are coming soon.</p>,
  },
  {
    q: 'Does my credit expire?',
    a: <p>No. Your balance stays in your wallet until you use it.</p>,
  },
  {
    q: 'What happens if a message fails?',
    a: <p>If a message can’t be sent (for example, the number is invalid), the cost is refunded to your wallet automatically. Each message’s status and reason are in your message history.</p>,
  },
  {
    q: 'Which networks do you deliver to?',
    a: <p>Safaricom, Airtel and Telkom numbers in Kenya, all at the same price.</p>,
  },
  {
    q: 'Can messages show my business name?',
    a: <p>Yes. Ask us to register a custom sender ID for your account. The networks approve each name, which usually takes a few working days, and there is a registration fee. <Link href="/contact">Contact us</Link> to start.</p>,
  },
  {
    q: 'Can I send promotions at night?',
    a: <p>Kenyan rules allow promotional SMS only between 7 AM and 7 PM. If you send a promotion outside those hours we hold it and send it at 7 AM. OTPs and alerts go out any time.</p>,
  },
  {
    q: 'I’m a developer. How do I connect?',
    a: <p>Create an account, make an API key in the dashboard and call <code>POST /v1/sms/send</code>. See the <Link href="/sms-api">developer page</Link> for examples.</p>,
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="mk-hero">
        <div className="mk-wrap mk-hero-grid">
          <div className="mk-hero-copy">
            <span className="mk-eyebrow" {...rv('up', 0)}>Bulk SMS · OTP codes · Developer API</span>
            <h1 {...rv('up', 100)}>Reach every customer’s phone <span className="mk-hl">in seconds</span></h1>
            <p className="mk-lead" {...rv('up', 200)}>
              Send offers, reminders and login codes by SMS from a simple dashboard or straight from your app. Prepaid, no contracts, and you see the price before you send.
            </p>
            <div className="mk-cta-row" {...rv('up', 300)}>
              <Link href="/signup" className="btn btn-primary mk-btn-lg mk-arrow-btn">Create free account <IconArrow size={18} /></Link>
              <Link href="/pricing" className="btn btn-ghost mk-btn-lg">See pricing</Link>
            </div>
            <ul className="mk-hero-facts" {...rv('up', 400)}>
              <li><strong className="num">from {priceLabel}</strong><span>per SMS</span></li>
              <li><strong className="num">~0.2 s</strong><span>OTP API reply</span></li>
              <li><strong className="num">KES 0</strong><span>setup fee</span></li>
            </ul>
          </div>
          <div className="mk-hero-phone" {...rv('zoom', 250)}><PhoneMock /></div>
        </div>
      </section>

      {/* Networks */}
      <section className="mk-networks" aria-label="Supported networks">
        <div className="mk-wrap mk-networks-inner">
          <p>Delivers to every major network in Kenya</p>
          <ul>
            <li>Safaricom</li>
            <li>Airtel</li>
            <li>Telkom</li>
          </ul>
        </div>
        <Ticker />
      </section>

      {/* Services */}
      <section className="mk-section" id="services">
        <div className="mk-wrap">
          <div className="mk-section-head" {...rv()}>
            <span className="mk-eyebrow">What you can do</span>
            <h2>Everything you need to text your customers</h2>
            <p>One account for marketing messages, one-time codes and system alerts.</p>
          </div>
          <div className="mk-cards">
            {services.map((s, i) => (
              <article className="mk-card" key={s.title} {...rv('up', (i % 3) * 120)}>
                <span className="mk-icon">{s.icon}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
          <div className="mk-soon" {...rv('fade', 100)}>
            <span className="pill pill-yellow">Coming soon</span>
            <p><strong>Automatic M-Pesa top-ups.</strong> Pay from your phone and see the credit in seconds. Until then, pay by M-Pesa and our team adds the credit for you.</p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mk-section mk-section-alt" id="how-it-works">
        <div className="mk-wrap">
          <div className="mk-section-head" {...rv()}>
            <span className="mk-eyebrow">How it works</span>
            <h2>Sending in three steps</h2>
          </div>
          <ol className="mk-steps">
            <li {...rv('up', 0)}>
              <span className="mk-step-n num">1</span>
              <h3>Create your account</h3>
              <p>Sign up with your name, email and phone number. It takes about two minutes and costs nothing.</p>
            </li>
            <li {...rv('up', 120)}>
              <span className="mk-step-n num">2</span>
              <h3>Add credit</h3>
              <p>Pay any amount by M-Pesa and it lands in your wallet. Your credit never expires.</p>
            </li>
            <li {...rv('up', 240)}>
              <span className="mk-step-n num">3</span>
              <h3>Send or connect</h3>
              <p>Paste numbers or upload a CSV and press send. Or create an API key and send from your own system.</p>
            </li>
          </ol>
        </div>
      </section>

      {/* Why us */}
      <section className="mk-section" id="why">
        <div className="mk-wrap mk-why">
          <div className="mk-section-head mk-left" {...rv()}>
            <span className="mk-eyebrow">Why {site.name}</span>
            <h2>Honest, simple SMS for businesses that count every shilling</h2>
            <p>We built the platform we wanted to use: clear prices, money back when things fail, and none of the paperwork.</p>
            <Link href="/signup" className="btn btn-primary">Try it free</Link>
          </div>
          <ul className="mk-reasons">
            {reasons.map((r, i) => (
              <li key={r.title} {...rv('up', (i % 2) * 120 + Math.floor(i / 2) * 60)}>
                <span className="mk-icon mk-icon-sm">{r.icon}</span>
                <div>
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Use cases */}
      <section className="mk-section mk-section-alt">
        <div className="mk-wrap">
          <div className="mk-section-head" {...rv()}>
            <span className="mk-eyebrow">Who it’s for</span>
            <h2>Built for Kenyan businesses of every size</h2>
            <p>Tap a business to see the kind of message it sends.</p>
          </div>
          <div {...rv('up', 100)}><UseCaseShowcase /></div>
        </div>
      </section>

      {/* Calculator */}
      <section className="mk-section" id="cost">
        <div className="mk-wrap">
          <div className="mk-section-head" {...rv()}>
            <span className="mk-eyebrow">Try it</span>
            <h2>What will your message cost?</h2>
            <p>Type your real message. We count the parts exactly the way we charge for them.</p>
          </div>
          <div {...rv('zoom', 100)}><CostCalculator /></div>
        </div>
      </section>

      {/* Developers */}
      <section className="mk-section mk-section-dark" id="developers">
        <div className="mk-wrap mk-dev">
          <div {...rv('right')}>
            <span className="mk-eyebrow mk-eyebrow-dark">For developers</span>
            <h2>Send your first SMS with one request</h2>
            <p>A clean JSON API, keys you control from the dashboard and signed webhooks for delivery reports.</p>
            <ul className="mk-checks">
              <li><IconCheck size={18} /> OTP fast lane: up to 20 numbers sent in the same request</li>
              <li><IconCheck size={18} /> Bulk and personalised sends, queued fairly</li>
              <li><IconCheck size={18} /> Idempotency keys, so a retry never charges twice</li>
              <li><IconCheck size={18} /> Balance and cost-estimate endpoints</li>
            </ul>
            <Link href="/sms-api" className="btn btn-mpesa mk-arrow-btn">Read the developer guide <IconArrow size={18} /></Link>
          </div>
          <pre {...rv('up', 200)} className="code-block mk-code" aria-label="Example API request">{`curl -X POST ${site.apiBaseUrl}/v1/sms/send \\
  -H "Authorization: Bearer $API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "to": "0712345678",
    "message": "Your code is 482913"
  }'`}</pre>
        </div>
      </section>

      {/* FAQ */}
      <section className="mk-section" id="faq">
        <div className="mk-wrap mk-narrow">
          <div className="mk-section-head" {...rv()}>
            <span className="mk-eyebrow">Questions</span>
            <h2>Questions people ask us</h2>
          </div>
          <div {...rv('up', 100)}><Faq items={faqs} /></div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
