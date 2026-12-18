'use client';

import { useEffect, useRef, useState } from 'react';

const cases = [
  { title: 'Shops & dukas', text: 'Offers, new stock and loyalty rewards.', sender: 'MAMA DUKA', msg: 'Fresh stock is in! Show this SMS for 10% off cooking oil and unga until Sunday.' },
  { title: 'Schools', text: 'Fee reminders, results and closing dates for parents.', sender: 'GREENHILL SCH', msg: 'Dear parent, Term 1 closes on Friday 4 April at 12 noon. Fee balance: KES 3,500. Thank you.' },
  { title: 'Saccos & chamas', text: 'Contribution alerts, meeting notices and statements.', sender: 'UMOJA SACCO', msg: 'Hi Wanjiku, we have received your contribution of KES 2,000. Your savings are now KES 48,500.' },
  { title: 'Clinics & salons', text: 'Appointment reminders that cut no-shows.', sender: 'AFYA CLINIC', msg: 'Reminder: your appointment with Dr. Otieno is tomorrow at 10:30 AM. Reply or call to reschedule.' },
  { title: 'Apps & fintech', text: 'Sign-up codes, login codes and payment alerts.', sender: 'PESAAPP', msg: 'Your login code is 482 913. It expires in 5 minutes. Never share this code with anyone.' },
  { title: 'Churches & events', text: 'Service times, event updates and thank-you notes.', sender: 'GRACE CHURCH', msg: 'Join us this Sunday for the family service at 9 AM. Children’s church runs at the same time.' },
];

/** Tabs on the left, a phone on the right showing an example message for the chosen business. Rotates on its own until touched. */
export function UseCaseShowcase() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const tabsRef = useRef<HTMLDivElement>(null);

  // On phones the tabs are a sideways row: keep the chosen one in view (scrolls the row only, not the page).
  useEffect(() => {
    const row = tabsRef.current;
    const btn = row?.children[active] as HTMLElement | undefined;
    if (row && btn && row.scrollWidth > row.clientWidth) row.scrollTo({ left: btn.offsetLeft - 18, behavior: 'smooth' });
  }, [active]);

  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setActive((a) => (a + 1) % cases.length), 4500);
    return () => clearInterval(t);
  }, [auto]);

  const c = cases[active];

  return (
    <div className="mk-show">
      <div className="mk-show-tabs" ref={tabsRef} role="tablist" aria-label="Example messages by type of business">
        {cases.map((u, i) => (
          <button
            key={u.title}
            type="button"
            role="tab"
            id={`mk-tab-${i}`}
            aria-selected={i === active}
            aria-controls="mk-show-panel"
            className="mk-show-tab"
            onClick={() => { setActive(i); setAuto(false); }}
          >
            <span className="mk-show-tab-title">{u.title}</span>
            <span className="mk-show-tab-text">{u.text}</span>
            {i === active && auto && <span className="mk-show-progress" aria-hidden="true" />}
          </button>
        ))}
      </div>

      <div className="mk-show-phone" id="mk-show-panel" role="tabpanel" aria-labelledby={`mk-tab-${active}`} aria-live="polite">
        <div className="mk-phone mk-phone-sm">
          <div className="mk-phone-notch" aria-hidden="true" />
          <div className="mk-phone-screen">
            <div className="mk-phone-top" key={`top-${active}`}>
              <span className="mk-phone-avatar">{c.sender.slice(0, 2)}</span>
              <div>
                <strong>{c.sender}</strong>
                <span>Text message · now</span>
              </div>
            </div>
            <div className="mk-bubble mk-bubble-swap" key={`msg-${active}`}>
              {c.msg}
              <span className="mk-bubble-meta">Delivered</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
