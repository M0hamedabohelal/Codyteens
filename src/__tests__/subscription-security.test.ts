import { describe, it, expect, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/subscription/route';
import { signSession, SESSION_COOKIE, SessionPayload } from '@/lib/session';
import { resetTestDbForTesting } from '@/lib/server/db';

describe('R-04: Subscription Privilege Escalation Prevention', () => {
  const secret = 'test-secret-key-at-least-32-characters-long!';
  process.env.SESSION_SECRET = secret;

  beforeEach(() => {
    resetTestDbForTesting();
  });

  const createStudentSessionToken = async (existingSubscription: 'none' | 'unit' | 'term' = 'none') => {
    const payload: SessionPayload = {
      id: 'student-test@example.com',
      email: 'test@example.com',
      role: 'student',
      name: 'Test Student',
      gradeId: 'grade-2',
      subscriptionType: existingSubscription,
      subscribedUnitIds: existingSubscription === 'unit' ? ['unit-1'] : [],
      exp: Math.floor(Date.now() / 1000) + 3600,
    };
    return await signSession(payload, secret);
  };

  it('rejects unauthenticated requests with 401', async () => {
    const req = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      body: JSON.stringify({ action: 'redeem', code: 'UNIT-ACCESS-2026', plan: 'term' }),
      headers: { 'Content-Type': 'application/json' },
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it('prevents privilege escalation: UNIT-ACCESS-2026 + plan: "term" results in "unit" subscription', async () => {
    const token = await createStudentSessionToken('none');
    const req = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      body: JSON.stringify({
        action: 'redeem',
        code: 'UNIT-ACCESS-2026',
        plan: 'term', // Attempted escalation!
        unitId: 'unit-2',
      }),
      headers: {
        'Content-Type': 'application/json',
        cookie: `${SESSION_COOKIE}=${token}`,
      },
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.user.subscriptionType).toBe('unit'); // MUST be 'unit', NOT 'term'!
    expect(body.user.subscribedUnitIds).toContain('unit-2');
  });

  it('term voucher CODY-TERM-2026 grants term subscription with all units', async () => {
    const token = await createStudentSessionToken('none');
    const req = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      body: JSON.stringify({
        action: 'redeem',
        code: 'CODY-TERM-2026',
      }),
      headers: {
        'Content-Type': 'application/json',
        cookie: `${SESSION_COOKIE}=${token}`,
      },
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.user.subscriptionType).toBe('term');
    expect(body.user.subscribedUnitIds).toEqual(['unit-1', 'unit-2', 'unit-3', 'unit-4']);
  });

  it('rate limits voucher redemption attempts even when X-Forwarded-For is rotated (P1-A)', async () => {
    const token = await createStudentSessionToken('none');

    // Make 5 failed attempts with rotated X-Forwarded-For headers
    for (let i = 1; i <= 5; i++) {
      const req = new NextRequest('http://localhost:3000/api/subscription', {
        method: 'POST',
        body: JSON.stringify({ action: 'redeem', code: `INVALID-CODE-${i}` }),
        headers: {
          'Content-Type': 'application/json',
          cookie: `${SESSION_COOKIE}=${token}`,
          'x-forwarded-for': `10.9.9.${i}`,
        },
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    }

    // Attempt 6 must be blocked with 429
    const blockedReq = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      body: JSON.stringify({ action: 'redeem', code: 'INVALID-CODE-6' }),
      headers: {
        'Content-Type': 'application/json',
        cookie: `${SESSION_COOKIE}=${token}`,
        'x-forwarded-for': '10.9.9.6',
      },
    });
    const blockedRes = await POST(blockedReq);
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.headers.get('Retry-After')).toBeTruthy();
  });

  it('rejects activating Grade 1 Term 2 unit (g1-unit-3) while Term 1 is active', async () => {
    const g1Payload: SessionPayload = {
      id: 'student-g1@example.com',
      email: 'g1@example.com',
      role: 'student',
      name: 'Grade 1 Student',
      gradeId: 'grade-1',
      subscriptionType: 'none',
      subscribedUnitIds: [],
      exp: Math.floor(Date.now() / 1000) + 3600,
    };
    const token = await signSession(g1Payload, secret);

    const req = new NextRequest('http://localhost:3000/api/subscription', {
      method: 'POST',
      body: JSON.stringify({
        action: 'redeem',
        code: 'UNIT-ACCESS-2026',
        unitId: 'g1-unit-3',
      }),
      headers: {
        'Content-Type': 'application/json',
        cookie: `${SESSION_COOKIE}=${token}`,
      },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe('term_locked');
  });
});
