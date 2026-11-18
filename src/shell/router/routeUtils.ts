/**
 * Route normalization and routing utility functions.
 */

export function normalizeRoute(rawHash: string): string {
  let clean = rawHash.replace(/^#/, '').trim();
  if (!clean || clean === '') return '/';
  if (clean.includes('?')) {
    clean = clean.split('?')[0];
  }
  if (!clean.startsWith('/')) {
    clean = '/' + clean;
  }
  return clean;
}

export type AdminTab = 'overview' | 'theoretical' | 'practical' | 'exams' | 'students';

export function getAdminTabFromRoute(route: string): AdminTab {
  if (route.startsWith('/admin/theoretical')) return 'theoretical';
  if (route.startsWith('/admin/practical')) return 'practical';
  if (route.startsWith('/admin/exams')) return 'exams';
  if (route.startsWith('/admin/students')) return 'students';
  return 'overview';
}

export function isKnownRoute(currentRoute: string): boolean {
  return (
    currentRoute === '/' ||
    currentRoute === '' ||
    currentRoute === '/landing' ||
    currentRoute === '/pricing' ||
    currentRoute === '/login' ||
    currentRoute === '/grades' ||
    currentRoute === '/dashboard' ||
    currentRoute === '/curriculum' ||
    currentRoute === '/programming' ||
    currentRoute === '/progress' ||
    currentRoute === '/settings' ||
    currentRoute === '/admin' ||
    currentRoute.startsWith('/admin/') ||
    currentRoute.startsWith('/curriculum/lesson/') ||
    currentRoute.startsWith('/curriculum/quiz/') ||
    currentRoute.startsWith('/curriculum/exam/') ||
    currentRoute.startsWith('/curriculum/cumulative/') ||
    currentRoute.startsWith('/programming/lang/') ||
    currentRoute.startsWith('/programming/topic/') ||
    currentRoute.startsWith('/programming/quiz/') ||
    currentRoute.startsWith('/programming/cumulative/')
  );
}

export function isPublicRoute(currentRoute: string): boolean {
  return (
    currentRoute === '/' ||
    currentRoute === '' ||
    currentRoute === '/landing' ||
    currentRoute === '/pricing' ||
    currentRoute === '/login'
  );
}
