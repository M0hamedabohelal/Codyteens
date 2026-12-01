export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import {
  getQuizDefinition,
  getQuizQuestions,
  type UserAuthContext,
} from '@/lib/server/quizCatalog';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { getUserProgress } from '@/lib/server/db';
import { getActiveSemester } from '@/lib/server/academicTermStore';
import { getAccessControlPolicy } from '@/lib/server/accessControlStore';
import { authorizeQuiz } from '@/lib/server/quizAuthorization';
import { prepareQuizOptionOrder } from '@/lib/server/quizOptionOrder';
import { consumeRateLimits } from '@/lib/server/db';
import { getClientIp, validateOrigin } from '@/lib/server/security';

export async function POST(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  let body: { quizId?: unknown; orderToken?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_payload' }, { status: 400 });
  }

  const quizId = typeof body.quizId === 'string' ? body.quizId.trim() : '';
  if (!quizId) {
    return NextResponse.json({ error: 'invalid_quiz_id' }, { status: 400 });
  }

  const prepareRateLimit = consumeRateLimits([
    { key: `quiz-prepare:ip:${getClientIp(request)}`, maxAttempts: 30, windowSeconds: 15 * 60 },
  ]);
  if (!prepareRateLimit.allowed) {
    const retryAfter = Math.max(1, prepareRateLimit.retryAfter || 60);
    return NextResponse.json(
      { error: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  const quiz = getQuizDefinition(quizId);
  const questions = getQuizQuestions(quizId);
  if (!quiz || questions.length !== quiz.questionIds.length) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  const auth = await resolveAuthenticatedSession(request);
  let userContext: UserAuthContext | null = null;
  if (auth?.kind === 'admin') {
    userContext = { id: auth.payload.id, email: auth.payload.email, role: 'admin' };
  } else if (auth?.kind === 'student') {
    userContext = {
      id: auth.user.id,
      email: auth.user.email,
      role: auth.user.role,
      subscription_type: auth.user.subscription_type,
      subscribed_unit_ids: auth.user.subscribed_unit_ids,
    };
  }

  const progress = auth?.kind === 'student' ? getUserProgress(auth.user.id) : null;
  const authorization = authorizeQuiz(
    userContext,
    quiz,
    getActiveSemester(),
    getAccessControlPolicy(),
    progress,
  );
  if (!authorization.allowed) {
    return NextResponse.json(
      { error: authorization.error || 'forbidden', message: authorization.message },
      { status: authorization.status },
    );
  }

  const userKey = userContext?.id || `anon:${getClientIp(request)}`;
  const reusableToken = typeof body.orderToken === 'string' ? body.orderToken : null;
  try {
    const prepared = prepareQuizOptionOrder(quiz.id, userKey, questions, reusableToken);
    return NextResponse.json(prepared, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'server_not_configured' }, { status: 500 });
  }
}
