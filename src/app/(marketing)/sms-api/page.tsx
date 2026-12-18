import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand } from '@/components/marketing/CtaBand';
import { IconBolt, IconKey, IconWebhook } from '@/components/marketing/MkIcons';
import { IconRefresh, IconWallet } from '@/components/Icons';
import { site } from '@/components/marketing/site';
import { rv } from '@/components/marketing/rv';

// Lives at /sms-api because /developers is the logged-in API keys page.
export const metadata: Metadata = {
  title: 'SMS API for developers',
  description: 'A simple REST API to send SMS and OTP codes in Kenya: JSON requests, API keys, signed delivery-report webhooks, idempotent retries and a fast lane for one-time codes.',
};

const endpoints = [
  { method: 'POST', path: '/v1/sms/send', text: 'Send one message to one or more numbers. Transactional sends to 20 numbers or fewer go out in the same request.' },
  { method: 'POST', path: '/v1/sms/bulk', text: 'Send a different message to each number (personalised campaign). Queued and sent fairly.' },
  { method: 'GET', path: '/v1/sms/{id}', text: 'Status, parts and cost of one message.' },
  { method: 'GET', path: '/v1/campaigns/{id}', text: 'Progress of a bulk send.' },
  { method: 'GET', path: '/v1/balance', text: 'Your wallet balance, price per SMS and how many SMS that buys.' },
  { method: 'POST', path: '/v1/sms/estimate', text: 'Parts and cost of a message before you send it.' },
];

const sendExample = `curl -X POST ${site.apiBaseUrl}/v1/sms/send \\
  -H "Authorization: Bearer $API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: login-7f3a9c" \\
  -d '{
    "to": "0712345678",
    "message": "Your login code is 482913",
    "type": "transactional",
    "client_ref": "user-1042"
  }'`;

const jsExample = `const res = await fetch("${site.apiBaseUrl}/v1/sms/send", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.SMS_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    to: ["0712345678", "0733123456"],
    message: "Your order has shipped. Thank you!",
  }),
});
const data = await res.json(); // { lane, cost_cents, balance_cents, messages, ... }`;

const bulkExample = `POST /v1/sms/bulk
{
  "type": "promotional",
  "name": "December offer",
  "messages": [
    { "to": "0712345678", "message": "Hi Achieng, 20% off this Friday!" },
    { "to": "0722987654", "message": "Hi Brian, 20% off this Friday!" }
  ]
}`;

const verifyExample = `// Header: X-BulkConnect-Signature: t=1734500000,v1=<hex>
import { createHmac, timingSafeEqual } from "node:crypto";

function verify(rawBody, header, secret) {
  const { t, v1 } = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  const expected = createHmac("sha256", secret).update(\`\${t}.\${rawBody}\`).digest("hex");
  return timingSafeEqual(Buffer.from(expected), Buffer.from(v1));
}`;

const features = [
  { icon: <IconBolt size={22} />, title: 'OTP fast lane', text: 'Transactional sends to up to 20 numbers are charged and handed to the network inside your request. In our tests the full reply took about 0.2 s.' },
  { icon: <IconKey size={22} />, title: 'API keys you control', text: 'Create and revoke keys in the dashboard. Keys are stored hashed, so only you ever see the full key.' },
  { icon: <IconWebhook size={22} />, title: 'Signed webhooks', text: 'Delivery reports are pushed to your URL, signed with HMAC-SHA256 so you can check they came from us. Failed deliveries are retried.' },
  { icon: <IconRefresh size={22} />, title: 'Safe retries', text: 'Send an Idempotency-Key header and a repeated request returns the first result. You are never charged twice.' },
  { icon: <IconWallet size={22} />, title: 'Automatic refunds', text: 'Invalid numbers and failed sends are refunded to your wallet straight away.' },
];

export default function SmsApiPage() {
  return (
    <>
      <section className="mk-page-hero">
        <div className="mk-wrap mk-narrow mk-center" {...rv('up')}>
          <span className="mk-eyebrow">For developers</span>
          <h1>An SMS API that stays out of your way</h1>
          <p className="mk-lead">Send OTPs, alerts and campaigns from any language with plain HTTPS and JSON. Create a free account to get your API key.</p>
          <div className="mk-cta-row mk-center-row">
            <Link href="/signup" className="btn btn-primary mk-btn-lg">Get an API key</Link>
            <a href="#quick-start" className="btn btn-ghost mk-btn-lg">Quick start</a>
          </div>
        </div>
      </section>

      <section className="mk-section mk-pt0">
        <div className="mk-wrap">
          <div className="mk-cards">
            {features.map((f, i) => (
              <article className="mk-card" key={f.title} {...rv('up', (i % 3) * 120)}>
                <span className="mk-icon">{f.icon}</span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mk-section mk-section-alt" id="quick-start">
        <div className="mk-wrap mk-docs">
          <div className="mk-section-head mk-left" {...rv()}>
            <span className="mk-eyebrow">Quick start</span>
            <h2>Three steps to your first message</h2>
          </div>
          <ol className="mk-doc-steps">
            <li>
              <h3>Create an account and add credit</h3>
              <p><Link href="/signup">Sign up</Link> for free, then add credit to your wallet.</p>
            </li>
            <li>
              <h3>Make an API key</h3>
              <p>In the dashboard, open <strong>Developers</strong> and create a key. Send it in the <code>Authorization: Bearer</code> header. Keep it on your server, never in a mobile app or web page.</p>
            </li>
            <li>
              <h3>Send a message</h3>
              <p>Numbers can be written as <code>0712345678</code>, <code>712345678</code> or <code>254712345678</code>.</p>
              <pre className="code-block" aria-label="curl example">{sendExample}</pre>
            </li>
          </ol>

          <h3 className="mk-doc-h">The same in JavaScript</h3>
          <pre className="code-block" aria-label="JavaScript example">{jsExample}</pre>

          <h3 className="mk-doc-h">Personalised bulk send</h3>
          <pre className="code-block" aria-label="Bulk send example">{bulkExample}</pre>
          <p className="muted small">Promotional messages are only sent between 7 AM and 7 PM (EAT); anything sent outside those hours waits until 7 AM. Numbers on your opt-out list are skipped and not charged.</p>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-wrap mk-docs">
          <div className="mk-section-head mk-left" {...rv()}>
            <span className="mk-eyebrow">Reference</span>
            <h2>Endpoints</h2>
          </div>
          <div className="table-wrap" {...rv('fade', 100)}>
            <table className="table mk-endpoints">
              <thead>
                <tr><th scope="col">Method</th><th scope="col">Path</th><th scope="col">What it does</th></tr>
              </thead>
              <tbody>
                {endpoints.map((e) => (
                  <tr key={e.path}>
                    <td><span className={`mk-method mk-method-${e.method.toLowerCase()}`}>{e.method}</span></td>
                    <td className="mono">{e.path}</td>
                    <td>{e.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="mk-doc-h" id="webhooks">Delivery-report webhooks</h3>
          <p>Add your webhook URL in the dashboard. Each time a message’s status changes we POST JSON to it with an <code>X-BulkConnect-Signature</code> header. Check it like this:</p>
          <pre className="code-block" aria-label="Webhook signature check">{verifyExample}</pre>
          <p className="muted small">Answer with any 2xx status. Anything else is retried with increasing delays.</p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
