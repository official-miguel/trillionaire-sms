export type FaqItem = { q: string; a: React.ReactNode };

/** Accessible accordion using native <details>, so it works without JavaScript. */
export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="mk-faq">
      {items.map((item) => (
        <details key={item.q}>
          <summary>
            <span>{item.q}</span>
            <span className="mk-faq-icon" aria-hidden="true" />
          </summary>
          <div className="mk-faq-a">{item.a}</div>
        </details>
      ))}
    </div>
  );
}
