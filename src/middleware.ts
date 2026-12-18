import { NextResponse, type NextRequest } from 'next/server';

const APP_PATHS = ['/dashboard', '/send', '/messages', '/campaigns', '/wallet', '/developers', '/settings', '/admin'];

// Quick redirect based on whether a session cookie exists. The API still checks the session itself.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const loggedIn = req.cookies.has('bc_session');
  const inApp = APP_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'));

  if (inApp && !loggedIn) {
    const url = new URL('/login', req.url);
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  if ((pathname === '/login' || pathname === '/signup') && loggedIn) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/send/:path*', '/messages/:path*', '/campaigns/:path*', '/wallet/:path*', '/developers/:path*', '/settings/:path*', '/admin/:path*', '/login', '/signup'],
};
