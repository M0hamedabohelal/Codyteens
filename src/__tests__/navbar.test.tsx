import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const authState = {
  isAuthenticated: false,
  isAdmin: false,
  user: null as { id: string; name: string; email: string; role: string } | null,
  logout: vi.fn(),
};

vi.mock('next/navigation', () => ({
  usePathname: () => '/curriculum',
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) =>
    React.createElement('img', { src: String(props.src ?? ''), alt: String(props.alt ?? '') }),
}));

vi.mock('@/features/auth', () => ({
  useAuth: () => authState,
}));

vi.mock('@/shared/context', () => ({
  useTheme: () => ({ theme: 'light', toggleTheme: vi.fn(), isDark: false }),
  useNotifications: () => ({
    notifications: [],
    unreadCount: 0,
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
    deleteNotification: vi.fn(),
  }),
}));

import { Navbar } from '@/shell/layouts/Navbar';

describe('Navbar desktop and role navigation rendering', () => {
  beforeEach(() => {
    authState.isAuthenticated = false;
    authState.isAdmin = false;
    authState.user = null;
  });

  it('renders public desktop links including الأسعار for guest users', () => {
    const html = renderToStaticMarkup(<Navbar currentPath="/curriculum" />);

    expect(html).toContain('الرئيسية');
    expect(html).toContain('المنهج');
    expect(html).toContain('المسار العملي');
    expect(html).toContain('محرر الأكواد');
    expect(html).toContain('الأسعار');
    expect(html).not.toContain('الاختبارات');
    expect(html).not.toContain('الاشتراك');
  });

  it('renders authenticated desktop links including الاشتراك and الاختبارات', () => {
    authState.isAuthenticated = true;
    authState.user = { id: 'u1', name: 'طالب', email: 'student@codyteens.com', role: 'student' };

    const html = renderToStaticMarkup(<Navbar currentPath="/dashboard" />);

    expect(html).toContain('نظرة عامة');
    expect(html).toContain('المنهج');
    expect(html).toContain('المسار العملي');
    expect(html).toContain('محرر الأكواد');
    expect(html).toContain('الاختبارات');
    expect(html).toContain('الاشتراك');
    expect(html).not.toContain('الأسعار');
    expect(html).not.toContain('لوحة الإدارة');
  });

  it('renders لوحة الإدارة for authenticated admin users on app routes', () => {
    authState.isAuthenticated = true;
    authState.isAdmin = true;
    authState.user = { id: 'a1', name: 'مشرف', email: 'admin@codyteens.com', role: 'admin' };

    const html = renderToStaticMarkup(<Navbar currentPath="/dashboard" />);

    expect(html).toContain('لوحة الإدارة');
    expect(html).toContain('الاشتراك');
    expect(html).toContain('الاختبارات');
  });
});
