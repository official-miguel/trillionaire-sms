// Endless scrolling strip of the kinds of messages people send. Pauses on hover; stops for reduced motion.
const items = ['Order updates', 'Login codes', 'Fee reminders', 'Payment alerts', 'Flash sales', 'Appointment reminders', 'Meeting notices', 'Delivery updates', 'Event invites', 'Account alerts'];

export function Ticker() {
  const row = (hidden: boolean) => (
    <ul className="mk-ticker-row" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <li key={t}><span className="mk-ticker-dot" aria-hidden="true" />{t}</li>
      ))}
    </ul>
  );
  return (
    <div className="mk-ticker" aria-label="What people send">
      <div className="mk-ticker-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
