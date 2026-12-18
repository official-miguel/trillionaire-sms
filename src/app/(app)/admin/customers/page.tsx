'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatDateTime, formatInt, formatKes, formatPhone } from '@/lib/format';
import { AdminFrame, NotFound } from '@/components/AdminFrame';
import { StatusPill } from '@/components/StatusPill';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  price_per_segment_cents: number;
  created_at: string;
  balance_cents: number;
  sent_today: number;
  sent_30d: number;
}

export default function AdminCustomersPage() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [data, setData] = useState<{ customers: Customer[]; has_more: boolean } | null>(null);
  const [error, setError] = useState<{ status: number; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await api(`/admin/customers${query ? `?search=${encodeURIComponent(query)}` : ''}`));
      setError(null);
    } catch (err) {
      setError({ status: err instanceof ApiError ? err.status : 0, text: err instanceof Error ? err.message : 'Could not load' });
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  // search as you type, after a short pause
  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  if (error?.status === 404) return <NotFound />;

  return (
    <AdminFrame title="Customers" intro="Find a customer by business or person name, email or phone number.">
      <section className="card stack">
        <form className="row" role="search" onSubmit={(e) => { e.preventDefault(); setQuery(search.trim()); }}>
          <input className="input" style={{ flex: '1 1 260px' }} type="search" placeholder="Name, email or phone (e.g. 0712 345 678)"
            aria-label="Search customers" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        {error && <div className="alert alert-error">{error.text}</div>}
        {!data && !error && <div className="empty">Loading…</div>}
        {data?.customers.length === 0 && <div className="empty">No customers match “{query}”.</div>}
        {data && data.customers.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th style={{ textAlign: 'right' }}>Balance</th>
                  <th style={{ textAlign: 'right' }}>Price / SMS</th>
                  <th style={{ textAlign: 'right' }}>Sent today</th>
                  <th style={{ textAlign: 'right' }}>Sent 30 days</th>
                  <th>Status</th>
                  <th>Signed up</th>
                </tr>
              </thead>
              <tbody>
                {data.customers.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link href={`/admin/customers/${c.id}`} style={{ fontWeight: 600 }}>{c.name}</Link>
                      <div className="small muted">{c.email}{c.phone ? ` · ${formatPhone(c.phone)}` : ''}</div>
                    </td>
                    <td className="num" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{formatKes(c.balance_cents)}</td>
                    <td className="num" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{formatKes(c.price_per_segment_cents)}</td>
                    <td className="num" style={{ textAlign: 'right' }}>{formatInt(c.sent_today)}</td>
                    <td className="num" style={{ textAlign: 'right' }}>{formatInt(c.sent_30d)}</td>
                    <td><StatusPill status={c.status} /></td>
                    <td className="small muted" style={{ whiteSpace: 'nowrap' }}>{formatDateTime(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data?.has_more && <p className="small muted">Showing the newest 100. Search to narrow it down.</p>}
      </section>
    </AdminFrame>
  );
}
