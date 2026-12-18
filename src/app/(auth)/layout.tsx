import { Logo } from '@/components/Logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <Logo onDark size={38} />
        <div className="stack" style={{ gap: 20 }}>
          <div className="beads" aria-hidden="true">
            <span style={{ background: '#D21034' }} />
            <span style={{ background: '#FFFFFF' }} />
            <span style={{ background: '#F2B705' }} />
            <span style={{ background: '#D21034' }} />
          </div>
          <h2>Send SMS to all your customers in seconds</h2>
          <p style={{ color: '#d7efe4', fontSize: 17, maxWidth: 440 }}>
            Sign up, top up with M-Pesa and start sending right away. Developers can connect their apps with our API.
          </p>
        </div>
        <p style={{ color: '#bfe3d3', fontSize: 14 }}>Works on Safaricom, Airtel and Telkom · OTPs delivered instantly</p>
      </aside>
      <main className="auth-main">{children}</main>
    </div>
  );
}
