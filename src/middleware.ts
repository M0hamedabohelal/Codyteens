import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, getSessionSecret, verifySession } from '@/lib/session';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // A missing secret makes every session invalid (fail closed).
  const secret = getSessionSecret();
  const session = secret
    ? await verifySession(request.cookies.get(SESSION_COOKIE)?.value, secret)
    : null;

  // 1. Admin routes - require a validly signed session whose role is admin.
  if (pathname.startsWith('/admin')) {
    if (!session || session.role !== 'admin') {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      loginUrl.searchParams.set('error', 'admin_required');
      return NextResponse.redirect(loginUrl);
    }
  }

  // 2. Private student & paid learning content routes
  const isProtectedLearningRoute =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/progress') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/curriculum/lesson') ||
    pathname.startsWith('/curriculum/quiz') ||
    pathname.startsWith('/curriculum/exam') ||
    pathname.startsWith('/curriculum/cumulative') ||
    pathname.startsWith('/programming/topic') ||
    pathname.startsWith('/programming/quiz') ||
    pathname.startsWith('/programming/cumulative');

  if (isProtectedLearningRoute && !session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/admin',
    '/dashboard/:path*',
    '/progress/:path*',
    '/settings/:path*',
    '/curriculum/lesson/:path*',
    '/curriculum/quiz/:path*',
    '/curriculum/exam/:path*',
    '/curriculum/cumulative/:path*',
    '/programming/topic/:path*',
    '/programming/quiz/:path*',
    '/programming/cumulative/:path*',
  ],
};
