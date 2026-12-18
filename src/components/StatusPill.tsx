const MAP: Record<string, { label: string; tone: string }> = {
  queued: { label: 'Queued', tone: 'pill-grey' },
  scheduled: { label: 'Scheduled', tone: 'pill-grey' },
  sending: { label: 'Sending', tone: 'pill-yellow' },
  submitted: { label: 'Sent', tone: 'pill-yellow' },
  delivered: { label: 'Delivered', tone: 'pill-green' },
  undelivered: { label: 'Not delivered', tone: 'pill-red' },
  rejected: { label: 'Rejected', tone: 'pill-red' },
  expired: { label: 'Expired', tone: 'pill-red' },
  failed: { label: 'Failed', tone: 'pill-red' },
  completed: { label: 'Completed', tone: 'pill-green' },
  active: { label: 'Active', tone: 'pill-green' },
  suspended: { label: 'Suspended', tone: 'pill-red' },
};

export function StatusPill({ status }: { status: string }) {
  const s = MAP[status] ?? { label: status, tone: 'pill-grey' };
  return <span className={`pill ${s.tone}`}>{s.label}</span>;
}
