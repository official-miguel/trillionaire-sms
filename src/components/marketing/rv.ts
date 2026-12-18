export type RevealType = 'up' | 'fade' | 'zoom' | 'right';

/** Props to spread on any element so it animates in when scrolled into view. Delay in ms (for staggering). */
export function rv(type: RevealType = 'up', delay = 0) {
  return { 'data-reveal': type, style: { '--d': `${delay}ms` } as React.CSSProperties };
}
