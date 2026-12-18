'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatKes } from '@/lib/format';
import { Logo } from './Logo';
import { IconCode, IconHome, IconList, IconLogout, IconMegaphone, IconSend, IconSettings, IconShield, IconWallet } from './Icons';

export interface Me {
  user: { name: string; email: string; role: string; is_admin: boolean };
  account: { id: string; name: string; price_per_sms_cents: number; sender_id: string };
  balance_cents: number;
  dev_mode: boolean;
}

const MeContext = createContext<{ me: Me | null; refreshMe: () => Promise<void> }>({ me: null, refreshMe: async () => {} });
export const useMe = () => useContext(MeContext);

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: IconHome },
  { href: '/send', label: 'Send SMS', icon: IconSend },
  { href: '/messages', label: 'Messages', icon: IconList },
  { href: '/campaigns', label: 'Campaigns', icon: IconMegaphone },
  { href: '/wallet', label: 'Wallet', icon: IconWallet },
  { href: '/developers', label: 'Developers', icon: IconCode },
  { href: '/settings', label: 'Settings', icon: IconSettings },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);

  const refreshMe = useCallback(async () => {
    setMe(await api<Me>('/app/me'));
  }, []);

  useEffect(() => {
    refreshMe().catch(() => {});
  }, [refreshMe]);

  async function logout() {
    await api('/auth/logout', { body: {} }).catch(() => {});
    router.replace('/login');
    router.refresh();
  }

  return (
    <MeContext.Provider value={{ me, refreshMe }}>
      <div className="shell">
        <aside className="sidebar">
          <Link href="/dashboard" aria-label="BulkConnect home" style={{ textDecoration: 'none' }}>
            <Logo size={30} />
          </Link>
          <nav className="nav" aria-label="Main">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} aria-current={pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined}>
                <Icon />
                {label}
              </Link>
            ))}
            {me?.user.is_admin && (
              <Link href="/admin" className="nav-admin" aria-current={pathname === '/admin' || pathname.startsWith('/admin/') ? 'page' : undefined}>
                <IconShield />
                Admin
              </Link>
            )}
          </nav>
          <div className="sidebar-footer" style={{ marginTop: 'auto' }}>
            <button className="btn btn-ghost btn-block" onClick={logout}>
              <IconLogout size={18} /> Log out
            </button>
          </div>
        </aside>
        <div className="main">
          <header className="topbar">
            <div>
              <div style={{ fontWeight: 600 }}>{me?.account.name ?? ' '}</div>
              <div className="small muted">{me ? `Sender ID: ${me.account.sender_id}` : ' '}</div>
            </div>
            <div className="row">
              <Link href="/wallet" className="balance-chip" aria-label="Wallet balance">
                <IconWallet size={18} />
                <span className="num">{me ? formatKes(me.balance_cents) : '…'}</span>
              </Link>
              <Link href="/send" className="btn btn-primary">
                <IconSend size={18} /> Send SMS
              </Link>
              <button className="btn btn-ghost mobile-only" onClick={logout} aria-label="Log out">
                <IconLogout size={18} />
              </button>
            </div>
          </header>
          <main className="content">{children}</main>
        </div>
      </div>
    </MeContext.Provider>
  );
}
