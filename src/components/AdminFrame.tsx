'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMe } from './Shell';
import { IconShield } from './Icons';
import { formatKes } from '@/lib/format';

const TABS = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/customers', label: 'Customers' },
  { href: '/admin/audit', label: 'Audit log' },
];

/** Wraps every admin page: owner-only notice + sub-navigation. Non-admins see "Page not found". */
export function AdminFrame({ title, intro, actions, children }: { title: string; intro?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode }) {
  const { me } = useMe();
  const pathname = usePathname();
  if (!me) return <div className="empty">Loading…</div>;
  if (!me.user.is_admin) return <NotFound />;
  return (
    <>
      <div className="page-head">
        <div className="stack" style={{ gap: 6 }}>
          <span className="admin-badge"><IconShield size={14} /> BulkConnect admin</span>
          <h1>{title}</h1>
          {intro && <p className="muted" style={{ margin: 0 }}>{intro}</p>}
        </div>
        {actions}
      </div>
      <nav className="subnav" aria-label="Admin">
        {TABS.map((t) => {
          const current = t.href === '/admin' ? pathname === '/admin' : pathname === t.href || pathname.startsWith(t.href + '/');
          return <Link key={t.href} href={t.href} aria-current={current ? 'page' : undefined}>{t.label}</Link>;
        })}
      </nav>
      {children}
    </>
  );
}

export function NotFound() {
  return (
    <div className="card empty">
      <h2>Page not found</h2>
      <p>This page doesn&apos;t exist. <Link href="/dashboard">Go to your overview</Link>.</p>
    </div>
  );
}

/** A fresh id for one admin action, so a double click or a retry after a network error can't apply it twice. */
export function newActionKey(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

export interface AdminAction {
  id: string;
  admin_email: string;
  account_id?: string;
  account_name?: string;
  action: 'credit' | 'debit' | 'price' | 'suspend' | 'reactivate';
  amount_cents: number | null;
  payment_ref: string | null;
  old_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  reason: string;
  created_at: string;
}

const ACTION_LABEL: Record<AdminAction['action'], string> = {
  credit: 'Added credit',
  debit: 'Removed credit',
  price: 'Changed price',
  suspend: 'Suspended',
  reactivate: 'Reactivated',
};

export const actionLabel = (a: AdminAction) => ACTION_LABEL[a.action] ?? a.action;

/** One plain sentence describing what changed, e.g. "KES 500.00 (M-Pesa QJK3H5XY2Z) · balance KES 0.00 → KES 500.00". */
export function describeAction(a: AdminAction): string {
  const n = (v: unknown) => Number(v ?? 0);
  switch (a.action) {
    case 'credit': {
      const how = a.new_value?.kind === 'bonus' ? 'free credit' : 'M-Pesa';
      return `${formatKes(n(a.amount_cents))} (${how}${a.payment_ref ? ' ' + a.payment_ref : ''}) · balance ${formatKes(n(a.old_value?.balance_cents))} → ${formatKes(n(a.new_value?.balance_cents))}`;
    }
    case 'debit':
      return `${formatKes(n(a.amount_cents))}${a.payment_ref ? ` (reverses M-Pesa ${a.payment_ref})` : ''} · balance ${formatKes(n(a.old_value?.balance_cents))} → ${formatKes(n(a.new_value?.balance_cents))}`;
    case 'price':
      return `${formatKes(n(a.old_value?.price_per_segment_cents))} → ${formatKes(n(a.new_value?.price_per_segment_cents))} per SMS`;
    default:
      return `${String(a.old_value?.status ?? '')} → ${String(a.new_value?.status ?? '')}`;
  }
}
