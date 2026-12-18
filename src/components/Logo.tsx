// BulkConnect "beaded message stack" mark, redrawn from docs/brand/logo-sheet.png.
// Replace with the original SVG when available.
export function LogoMark({ size = 40, onDark = false }: { size?: number; onDark?: boolean }) {
  return (
    <svg width={size * 1.13} height={size} viewBox="0 0 130 115" aria-hidden="true">
      <rect x="34" y="0" width="94" height="54" rx="12" fill={onDark ? '#2c6b52' : '#A8D9C5'} />
      <rect x="17" y="20" width="94" height="54" rx="12" fill="#3E9E7A" />
      <rect x="0" y="42" width="108" height="56" rx="12" fill={onDark ? '#11875F' : '#0B7350'} />
      <path d="M22 94 L22 114 L44 94 Z" fill={onDark ? '#11875F' : '#0B7350'} />
      <circle cx="26" cy="70" r="7" fill="#D21034" />
      <circle cx="44" cy="70" r="7" fill="#FFFFFF" />
      <circle cx="62" cy="70" r="7" fill="#F2B705" />
      <circle cx="80" cy="70" r="7" fill="#D21034" />
    </svg>
  );
}

export function Logo({ size = 34, onDark = false }: { size?: number; onDark?: boolean }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <LogoMark size={size} onDark={onDark} />
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: size * 0.68, letterSpacing: '-0.02em', color: onDark ? '#fff' : 'var(--ink)' }}>
        Bulk<span style={{ color: onDark ? '#8fe3bd' : 'var(--green-700)' }}>Connect</span>
      </span>
    </span>
  );
}
