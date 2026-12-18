import type { Metadata } from 'next';
import Link from 'next/link';
import { IconChat, IconClock, IconMail, IconPhone, IconPin } from '@/components/marketing/MkIcons';
import { site } from '@/components/marketing/site';
import { rv } from '@/components/marketing/rv';

export const metadata: Metadata = {
  title: 'Contact us',
  description: `Talk to ${site.name} about bulk SMS, volume pricing, custom sender IDs or connecting our SMS API.`,
};

function Placeholder() {
  return <span className="mk-placeholder">To be added</span>;
}

export default function ContactPage() {
  const { phone, whatsapp, email, hours, location } = site.contact;

  return (
    <>
      <section className="mk-page-hero">
        <div className="mk-wrap mk-narrow mk-center" {...rv('up')}>
          <span className="mk-eyebrow">Contact</span>
          <h1>Talk to a real person</h1>
          <p className="mk-lead">Questions about pricing, sender IDs, top-ups or the API? Get in touch and we’ll help you get sending.</p>
        </div>
      </section>

      <section className="mk-section mk-pt0">
        <div className="mk-wrap mk-contact">
          <ul className="mk-contact-list" {...rv('up')}>
            <li>
              <span className="mk-icon"><IconPhone size={22} /></span>
              <div>
                <h2>Call us</h2>
                {phone ? <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a> : <Placeholder />}
              </div>
            </li>
            <li>
              <span className="mk-icon"><IconChat size={22} /></span>
              <div>
                <h2>WhatsApp</h2>
                {whatsapp ? <a href={`https://wa.me/${whatsapp}`} rel="noopener">Chat with us on WhatsApp</a> : <Placeholder />}
              </div>
            </li>
            <li>
              <span className="mk-icon"><IconMail size={22} /></span>
              <div>
                <h2>Email</h2>
                {email ? <a href={`mailto:${email}`}>{email}</a> : <Placeholder />}
              </div>
            </li>
            <li>
              <span className="mk-icon"><IconClock size={22} /></span>
              <div>
                <h2>Hours</h2>
                <p>{hours}</p>
              </div>
            </li>
            <li>
              <span className="mk-icon"><IconPin size={22} /></span>
              <div>
                <h2>Location</h2>
                <p>{location}</p>
              </div>
            </li>
          </ul>

          <aside className="mk-contact-side" {...rv('up', 150)}>
            <h2>Common requests</h2>
            <dl>
              <dt>Topping up</dt>
              <dd>Pay by M-Pesa and send us your M-Pesa confirmation code with the email you signed up with. We add the credit to your wallet. (Automatic top-ups are coming soon.)</dd>
              <dt>Custom sender ID</dt>
              <dd>Tell us the name you want (up to 11 letters or numbers) and what you’ll send. We handle the network registration.</dd>
              <dt>Volume pricing</dt>
              <dd>Tell us roughly how many messages you send per month and we’ll suggest a rate.</dd>
            </dl>
            <div className="mk-cta-row">
              <Link href="/signup" className="btn btn-primary">Create free account</Link>
              <Link href="/pricing" className="btn btn-ghost">See pricing</Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
