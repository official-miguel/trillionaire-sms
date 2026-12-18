'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Watches every [data-reveal] element on the page and adds .is-in when it scrolls into view.
 * Mounted once in the marketing layout. Without JavaScript (or if this fails) everything stays visible:
 * see the failsafe in marketing.css.
 */
export function RevealOnScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.querySelector('.mk');
    root?.classList.add('mk-ready');
    const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)'));
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
