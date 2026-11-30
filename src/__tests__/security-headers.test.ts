import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { validateOrigin } from '@/lib/server/security';
import { GET as getSubscription, POST as postSubscription } from '@/app/api/subscription/route';
import { GET as getSession, POST as postSession } from '@/app/api/auth/session/route';
import { GET as getAdminData } from '@/app/api/admin/data/route';
import { POST as postAdminPricing } from '@/app/api/admin/pricing/route';
import { GET as getAdminTerm, POST as postAdminTerm } from '@/app/api/admin/term/route';
import { GET as getAdminStudents } from '@/app/api/admin/students/route';

describe('Server Fetch-Metadata & Origin Hardening (V5-03)', () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = 'test-secret-key-at-least-32-characters-long!';
    process.env.ADMIN_EMAILS = 'admin@codyteens.com';
    process.env.ADMIN_PASSWORD = 'StrongAdminPassword123!';
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it('rejects Sec-Fetch-Site: cross-site across all sensitive routes with 403', async () => {
    const crossSiteHeaders = {
      host: 'localhost:3000',
      'sec-fetch-site': 'cross-site',
      'sec-fetch-mode': 'cors',
    };

    const checks = [
      await getSubscription(new NextRequest('http://localhost:3000/api/subscription', { headers: crossSiteHeaders })),
      await postSubscription(new NextRequest('http://localhost:3000/api/subscription', { method: 'POST', headers: crossSiteHeaders })),
      await getSession(new NextRequest('http://localhost:3000/api/auth/session', { headers: crossSiteHeaders })),
      await postSession(new NextRequest('http://localhost:3000/api/auth/session', { method: 'POST', headers: crossSiteHeaders })),
      await getAdminData(new NextRequest('http://localhost:3000/api/admin/data', { headers: crossSiteHeaders })),
      await postAdminPricing(new NextRequest('http://localhost:3000/api/admin/pricing', { method: 'POST', headers: crossSiteHeaders })),
      await getAdminTerm(new NextRequest('http://localhost:3000/api/admin/term', { headers: crossSiteHeaders })),
      await postAdminTerm(new NextRequest('http://localhost:3000/api/admin/term', { method: 'POST', headers: crossSiteHeaders })),
      await getAdminStudents(new NextRequest('http://localhost:3000/api/admin/students', { headers: crossSiteHeaders })),
    ];

    for (const res of checks) {
      expect(res.status).toBe(403);
    }
  });

  it('rejects opaque Origin: null (from sandboxed iframe) and no-cors mode', () => {
    const nullOriginReq = new NextRequest('http://localhost:3000/api/admin/data', {
      headers: { host: 'localhost:3000', origin: 'null' },
    });
    expect(validateOrigin(nullOriginReq)).toBe(false);

    const noCorsReq = new NextRequest('http://localhost:3000/api/admin/data', {
      headers: { host: 'localhost:3000', 'sec-fetch-site': 'same-origin', 'sec-fetch-mode': 'no-cors' },
    });
    expect(validateOrigin(noCorsReq)).toBe(false);

    const mutatingNavigateReq = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      headers: { host: 'localhost:3000', 'sec-fetch-site': 'same-origin', 'sec-fetch-mode': 'navigate' },
    });
    expect(validateOrigin(mutatingNavigateReq)).toBe(false);

    const mutatingNoneSiteReq = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      headers: { host: 'localhost:3000', 'sec-fetch-site': 'none', 'sec-fetch-mode': 'cors' },
    });
    expect(validateOrigin(mutatingNoneSiteReq)).toBe(false);
  });

  it('allows legitimate same-origin fetch requests', () => {
    const validReq = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      headers: {
        host: 'localhost:3000',
        origin: 'http://localhost:3000',
        'sec-fetch-site': 'same-origin',
        'sec-fetch-mode': 'cors',
      },
    });
    expect(validateOrigin(validReq)).toBe(true);
  });
});
