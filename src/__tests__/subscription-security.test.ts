import { describe, it, expect, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/subscription/route';
import { signSession, SESSION_COOKIE, SessionPayload } from '@/lib/session';

describe('R-04: Subscription Privilege Escalation Prevention', () => {
  const secret = 'test-secret-key-at-least-32-characters-long!';
  process.env.SESSION_SECRET = secret;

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
});
