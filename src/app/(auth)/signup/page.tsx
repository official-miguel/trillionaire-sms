'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api, ApiError } from '@/lib/api';

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await api('/auth/signup', {
        body: {
          name: f.get('name'),
          business_name: f.get('business_name') || undefined,
          email: f.get('email'),
          phone: f.get('phone'),
          password: f.get('password'),
        },
      });
      router.replace('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reach the server. Check your connection.');
      setBusy(false);
    }
  }

  return (
    <form className="auth-card" onSubmit={onSubmit}>
      <div className="stack" style={{ gap: 6 }}>
        <h1>Create your free account</h1>
        <p className="muted">No paperwork. You can send your first SMS in two minutes.</p>
      </div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="field">
        <label htmlFor="name">Your name</label>
        <input className="input" id="name" name="name" autoComplete="name" required minLength={2} />
      </div>
      <div className="field">
        <label htmlFor="business_name">Business or school name <span className="muted">(optional)</span></label>
        <input className="input" id="business_name" name="business_name" autoComplete="organization" />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="field">
        <label htmlFor="phone">Phone number</label>
        <input className="input" id="phone" name="phone" type="tel" autoComplete="tel" placeholder="0712 345 678" required />
        <span className="hint">We use this for M-Pesa top-ups and account alerts.</span>
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input className="input" id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
        <span className="hint">At least 8 characters.</span>
      </div>
      <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      <p className="muted" style={{ textAlign: 'center' }}>
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </form>
  );
}
