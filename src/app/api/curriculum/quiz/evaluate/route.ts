export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, getSessionSecret, verifySession } from '@/lib/session';
import { getUserById, getUserByEmail, checkRateLimit } from '@/lib/server/db';
import { validateOrigin, getClientIp } from '@/lib/server/security';
import { evaluateQuizSubmission } from '@/lib/server/masterQuizBank';
import { getQuizDefinition, authorizeQuiz, type UserAuthContext } from '@/lib/server/quizCatalog';
import { getActiveSemester } from '@/lib/server/academicTerm';
import { getAccessControlPolicy } from '@/lib/server/accessControl';

export async function POST(request: NextRequest) {
  // 1. CSRF Protection
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden', message: 'طلب غير مصرح به.' }, { status: 403 });
  }

  // 2. Parse request
  let body: {
    quizId?: string;
    answers?: Record<string, number>;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body', message: 'صيغة البيانات غير صحيحة.' }, { status: 400 });
  }

  const { quizId, answers } = body;
  if (!quizId || typeof quizId !== 'string' || !answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return NextResponse.json({ error: 'invalid_payload', message: 'معرف الاختبار أو الإجابات مفقودة أو غير صالحة.' }, { status: 400 });
  }

  const cleanQuizId = quizId.trim();

  // 3. Resolve Quiz Definition from server-side catalog
  const quiz = getQuizDefinition(cleanQuizId);
  if (!quiz) {
    return NextResponse.json({ error: 'not_found', message: 'الاختبار غير موجود.' }, { status: 404 });
  }

  // 4. Validate answer keys against quiz.questionIds strictly (Prevents P0-1 leakage)
  const answerKeys = Object.keys(answers);
  if (answerKeys.length > quiz.questionIds.length) {
    return NextResponse.json(
      { error: 'invalid_payload', message: 'عدد الإجابات أكبر من عدد أسئلة هذا الاختبار.' },
      { status: 400 }
    );
  }

  for (const qId of answerKeys) {
    if (!quiz.questionIds.includes(qId)) {
      return NextResponse.json(
        { error: 'invalid_answer_key', message: `مفتاح الإجابة (${qId}) غير صالح لهذا الاختبار.` },
        { status: 400 }
      );
    }
    const val = answers[qId];
    if (typeof val !== 'number' || !Number.isInteger(val) || val < 0 || val > 10) {
      return NextResponse.json(
        { error: 'invalid_payload', message: `قيمة الإجابة للسؤال (${qId}) غير صالحة.` },
        { status: 400 }
      );
    }
  }

  // 5. Entitlement & Authorization Check (Resolves P0-1, P1-2)
  const secret = getSessionSecret();
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = secret && token ? await verifySession(token, secret) : null;

  let userContext: UserAuthContext | null = null;
  if (session) {
    const dbUser = getUserById(session.id) || getUserByEmail(session.email);
    if (dbUser) {
      userContext = {
        id: dbUser.id,
        email: dbUser.email,
        role: dbUser.role,
        subscription_type: dbUser.subscription_type,
        subscribed_unit_ids: dbUser.subscribed_unit_ids,
      };
    } else if (session.role === 'admin') {
      userContext = {
        id: session.id,
        email: session.email,
        role: 'admin',
      };
    }
  }

  // 5b. Rate limit grading requests (per user + per IP) to prevent flooding (P3-10)
  const clientIp = getClientIp(request);
  const ipRateKey = `quiz-eval:ip:${clientIp}`;
  const userRateKey = userContext ? `quiz-eval:user:${userContext.id}` : null;
  const ipLimit = checkRateLimit(ipRateKey, 30, 15 * 60);
  const userLimit = userRateKey
    ? checkRateLimit(userRateKey, 30, 15 * 60)
    : { allowed: true, retryAfter: 0 };
  if (!ipLimit.allowed || !userLimit.allowed) {
    const retryAfter = Math.max(ipLimit.retryAfter || 60, userLimit.retryAfter || 60);
    return NextResponse.json(
      {
        error: 'rate_limited',
        message: `تم تجاوز الحد المسموح لطلبات التصحيح. يرجى الانتظار ${Math.ceil(
          retryAfter / 60
        )} دقيقة.`,
      },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } }
    );
  }

  const activeSemester = getActiveSemester();
  const accessPolicy = getAccessControlPolicy();
  const authResult = authorizeQuiz(userContext, quiz, activeSemester, accessPolicy);
  if (!authResult.allowed) {
    return NextResponse.json(
      { error: authResult.error || 'forbidden', message: authResult.message },
      { status: authResult.status }
    );
  }

  // 6. Secure Server-Side Grading
  const passingScorePercentage = quiz.kind === 'cumulative_exam' ? 70 : 60;
  const evaluation = evaluateQuizSubmission(answers, quiz.questionIds, passingScorePercentage);

  const now = new Date();
  const formattedDate = `${now.getFullYear()}-${(now.getMonth() + 1)
    .toString()
    .padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now
    .getHours()
    .toString()
    .padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

  return NextResponse.json({
    quizId: quiz.id,
    type: quiz.kind,
    score: evaluation.score,
    totalQuestions: evaluation.totalQuestions,
    percentage: evaluation.percentage,
    passed: evaluation.passed,
    passingScorePercentage: evaluation.passingScorePercentage,
    date: formattedDate,
    answers,
    explanations: evaluation.explanations,
  });
}
