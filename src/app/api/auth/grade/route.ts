export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  getSessionSecret,
  signSession,
  toPublicUser,
  type SessionPayload,
} from '@/lib/session';
import { getUserById, updateStudentGrade } from '@/lib/server/db';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { validateOrigin } from '@/lib/server/security';
import { sessionCookieOptions } from '@/lib/server/authHandlers';

/**
 * PATCH /api/auth/grade — self-service grade change.
 *
 * Updates `users.grade_id` AND `progress.selected_grade_id` together in
 * one transaction (see updateStudentGrade). localStorage grade is display
 * only and never the source of truth.
 *
 * Policy: a grade change is allowed only before any subscription. Once the
 * student holds a subscription (unit or term — paid or voucher-granted),
 * entitlements are grade-specific, so changing grade would strand them;
 * after that only an admin can change the grade (admin students endpoint).
 */
export async function PATCH(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden', message: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json({ error: 'server_not_configured' }, { status: 500 });
  }

  const auth = await resolveAuthenticatedSession(request);
  if (!auth || auth.kind !== 'student') {
    return NextResponse.json(
      { error: 'unauthorized', message: 'يرجى تسجيل الدخول بحساب طالب لتغيير الصف.' },
      { status: 401 },
    );
  }

  let body: { gradeId?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const gradeId = body.gradeId;
  if (gradeId !== 'grade-1' && gradeId !== 'grade-2') {
    return NextResponse.json(
      { error: 'invalid_grade_id', message: 'الصف الدراسي غير صالح. الخيارات المتاحة: grade-1 أو grade-2.' },
      { status: 400 },
    );
  }

  const dbUser = getUserById(auth.user.id);
  if (!dbUser) {
    return NextResponse.json({ error: 'user_not_found' }, { status: 404 });
  }

  if (dbUser.subscription_type !== 'none') {
    return NextResponse.json(
      {
        error: 'grade_change_blocked',
        message:
          'لا يمكن تغيير الصف الدراسي بعد تفعيل اشتراك، لأن الاشتراك مرتبط بصف محدد. تواصل مع المشرف لتغيير الصف.',
      },
      { status: 403 },
    );
  }

  const updated = updateStudentGrade(dbUser.id, gradeId);
  if (!updated) {
    return NextResponse.json({ error: 'user_not_found' }, { status: 404 });
  }

  // Re-issue the session cookie so the new grade is authoritative
  // immediately (the client must not keep relying on localStorage).
  const payload: SessionPayload = {
    ...auth.payload,
    gradeId,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  };
  const token = await signSession(payload, secret);
  const response = NextResponse.json({ success: true, user: toPublicUser(payload) });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
