import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

interface SessionData {
  id: string;
  email: string;
  role: 'student' | 'admin';
  gradeId?: string;
}

function parseSession(cookieValue?: string): SessionData | null {
  if (!cookieValue) return null;
  try {
    const decoded = decodeURIComponent(cookieValue);
    const parsed = JSON.parse(decoded);
    if (parsed && (parsed.role === 'student' || parsed.role === 'admin')) {
      return parsed;
    }
  } catch {
    try {
      const json = atob(cookieValue);
      const parsed = JSON.parse(json);
      if (parsed && (parsed.role === 'student' || parsed.role === 'admin')) {
        return parsed;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('codeway_session')?.value;
  const session = parseSession(sessionCookie);

  // 1. Admin route protection - Strictly enforced on the server
  if (pathname.startsWith('/admin')) {
    if (!session || session.role !== 'admin') {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      loginUrl.searchParams.set('error', 'admin_required');
      return NextResponse.redirect(loginUrl);
    }
  }

  // 2. Private student routes protection (dashboard, progress, settings)
  const isPrivateStudentRoute =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/progress') ||
    pathname.startsWith('/settings');

  if (isPrivateStudentRoute && !session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/dashboard/:path*',
    '/progress/:path*',
    '/settings/:path*',
  ],
};
