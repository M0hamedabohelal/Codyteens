export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, getSessionSecret, verifySession } from '@/lib/session';
import { getUserById, getUserByEmail } from '@/lib/server/db';
import { validateOrigin } from '@/lib/server/security';
import { evaluateQuizSubmission } from '@/lib/server/masterQuizBank';

export async function POST(request: NextRequest) {
  // 1. CSRF Protection
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  // 2. Parse request
  let body: {
    quizId?: string;
    quizType?: string;
    unitId?: string;
    answers?: Record<string, number>;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body', message: 'صيغة البيانات غير صحيحة.' }, { status: 400 });
  }

  const { quizId, quizType, unitId, answers } = body;
  if (!quizId || !answers || typeof answers !== 'object') {
    return NextResponse.json({ error: 'invalid_payload', message: 'معرف الاختبار أو الإجابات مفقودة.' }, { status: 400 });
  }

  // 3. Entitlement / Access Check (Resolves P0-B)
  // Unit 1 Lesson 1 (g1-u1-l1, u1-l1) is the free demo preview
  const isFreePreview = quizId === 'u1-l1' || quizId === 'g1-u1-l1';

  if (!isFreePreview) {
    const secret = getSessionSecret();
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = secret && token ? await verifySession(token, secret) : null;

    if (!session) {
      return NextResponse.json(
        { error: 'unauthorized', message: 'يرجى تسجيل الدخول للوصول إلى هذا الاختبار.' },
        { status: 401 }
      );
    }

    if (session.role !== 'admin') {
      const user = getUserById(session.id) || getUserByEmail(session.email);
      const subType = user?.subscription_type || session.subscriptionType || 'none';
      let userUnits: string[] = [];
      try {
        userUnits = JSON.parse(user?.subscribed_unit_ids || '[]');
      } catch {
        userUnits = session.subscribedUnitIds || [];
      }

      const hasTerm = subType === 'term';
      const hasUnit = unitId ? userUnits.includes(unitId) : false;

      // Cumulative exams require term subscription
      if (quizType === 'cumulative' && !hasTerm) {
        return NextResponse.json(
          { error: 'subscription_required', message: 'الامتحانات التراكمية تتطلب اشتراك الترم الكامل.' },
          { status: 403 }
        );
      }

      // Unit exams and paid lessons require either term or unit subscription
      if (unitId && !hasTerm && !hasUnit) {
        return NextResponse.json(
          { error: 'subscription_required', message: 'هذا المحتوى يتطلب اشتراكاً سارياً بالوحدة أو الترم.' },
          { status: 403 }
        );
      }
    }
  }

  // 4. Server-Side Grading (Answers evaluated securely on server)
  const evaluation = evaluateQuizSubmission(answers);

  const now = new Date();
  const formattedDate = `${now.getFullYear()}-${(now.getMonth() + 1)
    .toString()
    .padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now
    .getHours()
    .toString()
    .padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

  return NextResponse.json({
    quizId,
    type: quizType || 'lesson',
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
