'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { AdminFrame, NotFound, actionLabel, describeAction, type AdminAction } from '@/components/AdminFrame';

export default function AdminAuditPage() {
  const [rows, setRows] = useState<AdminAction[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<{ status: number; text: string } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPage = useCallback(async (before?: string) => {
    const r = await api<{ actions: AdminAction[]; has_more: boolean }>(`/admin/actions${before ? `?before=${encodeURIComponent(before)}` : ''}`);
    setHasMore(r.has_more);
    return r.actions;
  }, []);

  useEffect(() => {
    fetchPage().then(setRows).catch((err) =>
      setError({ status: err instanceof ApiError ? err.status : 0, text: err instanceof Error ? err.message : 'Could not load' }));
  }, [fetchPage]);

  async function more() {
    const last = rows?.[rows.length - 1];
    if (!last) return;
    setLoadingMore(true);
    try {
      const next = await fetchPage(last.created_at);
      setRows([...(rows ?? []), ...next]);
    } finally {
      setLoadingMore(false);
    }
  }

  if (error?.status === 404) return <NotFound />;

  return (
    <AdminFrame title="Audit log" intro="Every change made in the admin panel: who did it, when, to which customer, and what it was before and after. Entries can't be edited or deleted.">
      <section className="card">
        {error && <div className="alert alert-error">{error.text}</div>}
        {!rows && !error && <div className="empty">Loading…</div>}
        {rows?.length === 0 && <div className="empty">No admin changes yet.</div>}
        {rows && rows.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>When</th><th>Customer</th><th>What</th><th>Details</th><th>Reason</th><th>By</th></tr></thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td className="small muted" style={{ whiteSpace: 'nowrap' }}>{formatDateTime(a.created_at)}</td>
                    <td><Link href={`/admin/customers/${a.account_id}`}>{a.account_name}</Link></td>
                    <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{actionLabel(a)}</td>
                    <td className="small">{describeAction(a)}</td>
                    <td className="small">{a.reason}</td>
                    <td className="small muted">{a.admin_email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {hasMore && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <button className="btn btn-ghost" onClick={more} disabled={loadingMore}>{loadingMore ? 'Loading…' : 'Show older'}</button>
          </div>
        )}
      </section>
    </AdminFrame>
  );
}
