import { SiteFooter } from '@/components/marketing/SiteFooter';
import { RevealOnScroll } from '@/components/marketing/Reveal';
import { SiteHeader } from '@/components/marketing/SiteHeader';
import './marketing.css';

// Public website: home, pricing, developer info and contact. No login needed.
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mk">
      <a href="#main" className="mk-skip">Skip to content</a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <RevealOnScroll />
    </div>
  );
}
