import { test, expect } from '@playwright/test';

const ADMIN_EMAIL = 'admin@codyteens.com';
const ADMIN_PASSWORD = 'E2eStrongAdminPassword!2026';

test.describe('CodyTeens Critical Production E2E Flows', () => {
  test('Flow 1: /api/health, student signup, and hydrated /dashboard transition', async ({ page, request }) => {
    const healthRes = await request.get('/api/health');
    expect(healthRes.status()).toBe(200);
    const healthJson = await healthRes.json();
    expect(healthJson.ok).toBe(true);
    expect(healthJson.db).toBe('connected');

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', err => pageErrors.push(String(err)));

    const uniqueEmail = `e2e_student_${Date.now()}@example.com`;
    await page.goto('/signup', { waitUntil: 'domcontentloaded' });
    await page.fill('#signup-name', 'يوسف أحمد محمد');
    await page.fill('#signup-email', uniqueEmail);
    await page.fill('#signup-student-phone', '01012345678');
    await page.fill('#signup-parent-phone', '01187654321');
    await page.getByRole('button', { name: 'الصف الثاني الثانوي' }).click();
    await page.fill('#signup-password', 'StrongStudent123!');
    await page.fill('#signup-confirm-password', 'StrongStudent123!');
    await page.getByRole('button', { name: 'إنشاء الحساب وبدء التعلم' }).click();

    await page.waitForURL('**/dashboard', { timeout: 15000 });
    await expect(page.getByText('يوسف')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('جاري التحقق من الجلسة...')).toHaveCount(0);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Flow 2: Admin voucher CRUD batch + /admin/vouchers UI + student redemption in CheckoutModal', async ({ browser, baseURL }) => {
    // 1. Admin creates voucher via API and inspects /admin/vouchers UI
    const adminCtx = await browser.newContext({ baseURL });
    const adminLoginRes = await adminCtx.request.post('/api/auth/session', {
      headers: { 'Content-Type': 'application/json' },
      data: { action: 'login', email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    expect(adminLoginRes.status()).toBe(200);

    const createVoucherRes = await adminCtx.request.post('/api/admin/vouchers', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        count: 1,
        prefix: 'E2EU2',
        plan: 'unit',
        gradeId: 'grade-2',
        unitIds: ['unit-2'],
        maxUses: 2,
      },
    });
    expect(createVoucherRes.status()).toBe(201);
    const createdVoucher = (await createVoucherRes.json()).vouchers[0];
    const generatedCode: string = createdVoucher.code;

    const adminPage = await adminCtx.newPage();
    await adminPage.goto('/admin/vouchers', { waitUntil: 'domcontentloaded' });
    await expect(adminPage.getByText(generatedCode)).toBeVisible({ timeout: 10000 });
    await expect(adminPage.getByRole('link', { name: /تصدير CSV/ })).toBeVisible();
    await adminCtx.close();

    // 2. Student signs up and redeems the generated code via /pricing CheckoutModal
    const studentCtx = await browser.newContext({ baseURL });
    const studentEmail = `redeemer_${Date.now()}@example.com`;
    const signupRes = await studentCtx.request.post('/api/auth/session', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        action: 'signup',
        name: 'عمر خالد علي',
        email: studentEmail,
        password: 'StudentPass123!',
        gradeId: 'grade-2',
        studentPhone: '01212345678',
        parentPhone: '01512345678',
      },
    });
    expect(signupRes.status()).toBe(200);

    const page = await studentCtx.newPage();
    await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
    // Open checkout from visible subscription CTA -> pick Code tab -> redeem voucher
    await page.getByRole('button', { name: /الاشتراك/ }).first().click();
    await page.getByRole('button', { name: 'كود السنتر' }).click();
    await page.locator('input[placeholder*="CW-2026"]').fill(generatedCode);
    await page.getByRole('button', { name: 'تفعيل الاشتراك بالكود فوراً' }).click();

    await expect(page.getByText('تم تفعيل اشتراكك بنجاح')).toBeVisible({ timeout: 10000 });

    const subRes = await studentCtx.request.get('/api/subscription');
    expect(subRes.status()).toBe(200);
    const subJson = await subRes.json();
    expect(subJson.subscriptionType).toBe('unit');
    expect(subJson.subscribedUnitIds).toContain('unit-2');
    await studentCtx.close();
  });

  test('Flow 3: Quiz submission on free preview passes, unpaid unit exam returns 403', async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ baseURL });
    const signupRes = await ctx.request.post('/api/auth/session', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        action: 'signup',
        name: 'ريم طارق حسن',
        email: `quiz_${Date.now()}@example.com`,
        password: 'StudentPass123!',
        gradeId: 'grade-2',
        studentPhone: '01099887766',
        parentPhone: '01199887766',
      },
    });
    expect(signupRes.status()).toBe(200);

    const page = await ctx.newPage();
    await page.goto('/curriculum/quiz/u1-l1', { waitUntil: 'domcontentloaded' });
    await page.locator('[role="radiogroup"]').waitFor({ state: 'visible', timeout: 10000 });

    // Answer all questions sequentially in UI and submit
    for (let step = 0; step < 10; step++) {
      await page.locator('[role="radio"]').first().click();
      const nextBtn = page.getByRole('button', { name: 'السؤال التالي' });
      if (await nextBtn.isVisible()) {
        await nextBtn.click();
      } else {
        await page.getByRole('button', { name: 'تسليم الإجابات' }).click();
        break;
      }
    }

    await page.getByRole('button', { name: 'نعم، تسليم الاختبار' }).click();
    await expect(page.getByText(/^\d+%$/).first()).toBeVisible({ timeout: 10000 });

    // Unpaid unit-3 exam must be denied server-side with 403
    const deniedRes = await ctx.request.post('/api/curriculum/quiz/evaluate', {
      headers: { 'Content-Type': 'application/json' },
      data: { quizId: 'unit-3', answers: {} },
    });
    expect(deniedRes.status()).toBe(403);
    await ctx.close();
  });

  test('Flow 4: Route-scoped CSP & opaque-origin code runner sandbox blocks internal APIs', async ({ page, request }) => {
    const homeRes = await request.get('/');
    const homeCsp = homeRes.headers()['content-security-policy'] || '';
    expect(homeCsp).toContain("worker-src 'self'");
    expect(homeCsp).not.toContain("'unsafe-eval'");
    expect(homeCsp).not.toContain("'wasm-unsafe-eval'");
    expect(homeCsp).not.toContain('cdn.jsdelivr.net');

    const loginRes = await request.get('/login');
    const loginCsp = loginRes.headers()['content-security-policy'] || '';
    expect(loginCsp).not.toContain("'unsafe-eval'");

    const playgroundRes = await request.get('/playground');
    const playgroundCsp = playgroundRes.headers()['content-security-policy'] || '';
    expect(playgroundCsp).toContain("'unsafe-eval'");
    expect(playgroundCsp).toContain("'wasm-unsafe-eval'");
    expect(playgroundCsp).toContain('cdn.jsdelivr.net');

    // Monitor network requests to prove sandboxed student code never hits /api/admin/data
    const apiAdminRequests: string[] = [];
    page.on('request', req => {
      if (req.url().includes('/api/admin')) apiAdminRequests.push(req.url());
    });

    // Soft-navigate from / -> /playground to verify SPA navigation keeps sandbox functional
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.locator('a[href="/playground"]').first().click();
    await page.waitForURL('**/playground', { timeout: 10000 });

    const runButton = page.getByRole('button', { name: 'تشغيل' });
    await runButton.waitFor({ state: 'visible', timeout: 10000 });

    // Switch to JavaScript tab inside UniversalCodeEditor
    await page.getByRole('button', { name: /JavaScript/i }).click();
    const editor = page.locator('textarea').first();
    await editor.fill(
      'console.log("origin=" + self.location.origin);\n' +
      'try {\n' +
      '  var x = new XMLHttpRequest();\n' +
      '  x.open("GET", "/api/admin/data", false);\n' +
      '  x.send();\n' +
      '  console.log("status=" + x.status);\n' +
      '} catch (e) {\n' +
      '  console.log("blocked=" + e.name);\n' +
      '}'
    );

    await runButton.click();
    await expect(page.getByText('origin=null')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/blocked=SyntaxError|blocked=SecurityError/)).toBeVisible({ timeout: 5000 });
    expect(apiAdminRequests).toEqual([]);
  });

  test('Flow 5: authenticated student clicking subscribe before hydration finishes never lands on /signup', async ({ browser, baseURL }) => {
    const studentCtx = await browser.newContext({ baseURL });
    const signupRes = await studentCtx.request.post('/api/auth/session', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        action: 'signup',
        name: 'ليلى عادل محمود',
        email: `race_${Date.now()}@example.com`,
        password: 'StudentPass123!',
        gradeId: 'grade-1',
        studentPhone: '01022334455',
        parentPhone: '01122334455',
      },
    });
    expect(signupRes.status()).toBe(200);

    const page = await studentCtx.newPage();
    let releaseSession!: () => void;
    const sessionGate = new Promise<void>(resolve => {
      releaseSession = resolve;
    });

    await page.route('**/api/auth/session', async route => {
      if (route.request().method() === 'GET') {
        await sessionGate;
      }
      await route.continue();
    });

    const sessionReqPromise = page.waitForRequest(
      req => req.url().includes('/api/auth/session') && req.method() === 'GET'
    );
    await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
    await sessionReqPromise;

    const subscribeBtn = page.getByRole('button', { name: /الاشتراك/ }).first();
    // While /api/auth/session is still in flight, subscribe CTA must be disabled and forced clicks must not leave /pricing
    await expect(subscribeBtn).toBeDisabled();
    await subscribeBtn.click({ force: true });
    await expect(page).toHaveURL(/\/pricing$/);
    await expect(page.getByRole('button', { name: 'كود السنتر' })).toHaveCount(0);

    releaseSession();
    await expect(subscribeBtn).toBeEnabled({ timeout: 10000 });
    await subscribeBtn.click();
    await expect(page).toHaveURL(/\/pricing$/);
    await expect(page.getByRole('button', { name: 'كود السنتر' })).toBeVisible({ timeout: 10000 });
    await studentCtx.close();

    // Verify guest behavior stays intact: unauthenticated visitor clicking subscribe still navigates to /signup?next=/pricing
    const guestCtx = await browser.newContext({ baseURL });
    const guestPage = await guestCtx.newPage();
    await guestPage.goto('/pricing', { waitUntil: 'domcontentloaded' });
    const guestSubscribeBtn = guestPage.getByRole('button', { name: /الاشتراك/ }).first();
    await expect(guestSubscribeBtn).toBeEnabled({ timeout: 10000 });
    await guestSubscribeBtn.click();
    await guestPage.waitForURL('**/signup?next=/pricing', { timeout: 10000 });
    await guestCtx.close();
  });

  test('Flow 6: Access Control locks/unlocks quiz & PDF access server-side and cleans up policy', async ({ browser, baseURL }) => {
    const adminCtx = await browser.newContext({ baseURL });
    const adminLoginRes = await adminCtx.request.post('/api/auth/session', {
      headers: { 'Content-Type': 'application/json' },
      data: { action: 'login', email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    expect(adminLoginRes.status()).toBe(200);

    // Admin UI smoke check for /admin/access
    const adminPage = await adminCtx.newPage();
    await adminPage.goto('/admin/access', { waitUntil: 'domcontentloaded' });
    await expect(adminPage.getByRole('heading', { name: 'التحكم في القفل والفتح والإتاحة المجانية' })).toBeVisible({ timeout: 10000 });

    const studentCtx = await browser.newContext({ baseURL });
    const signupRes = await studentCtx.request.post('/api/auth/session', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        action: 'signup',
        name: 'سلمى حسام الدين',
        email: `access_e2e_${Date.now()}@example.com`,
        password: 'StudentPass123!',
        gradeId: 'grade-2',
        studentPhone: '01033445566',
        parentPhone: '01133445566',
      },
    });
    expect(signupRes.status()).toBe(200);
    const { user: signedUpStudent } = await signupRes.json();

    // Admin grants manual unit-1 subscription to the student
    const grantRes = await adminCtx.request.patch('/api/admin/students', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        studentId: signedUpStudent.id,
        subscriptionType: 'unit',
        subscribedUnitIds: ['unit-1'],
      },
    });
    expect(grantRes.status()).toBe(200);

    try {
      // 1. Admin locks unit-1 with custom reason
      const lockRes = await adminCtx.request.put('/api/admin/access-control', {
        headers: { 'Content-Type': 'application/json' },
        data: {
          policy: {
            units: {
              'unit-1': { mode: 'locked', reason: 'صيانة الوحدة الأولى مؤقتاً' },
            },
            tracks: {},
            exams: {},
          },
        },
      });
      expect(lockRes.status()).toBe(200);

      // 2. Even subscribed student gets 403 admin_locked on unit-1 quiz and free-preview u1-l1 quiz
      const evalLockedUnitRes = await studentCtx.request.post('/api/curriculum/quiz/evaluate', {
        headers: { 'Content-Type': 'application/json' },
        data: { quizId: 'unit-1', answers: {} },
      });
      expect(evalLockedUnitRes.status()).toBe(403);
      const evalLockedJson = await evalLockedUnitRes.json();
      expect(evalLockedJson.error).toBe('admin_locked');
      expect(evalLockedJson.message).toBe('صيانة الوحدة الأولى مؤقتاً');

      // 3. Subscribed student gets 403 admin_locked on unit-1 PDF
      const pdfLockedRes = await studentCtx.request.get('/materials/unit-1-summary.pdf');
      expect(pdfLockedRes.status()).toBe(403);
      expect((await pdfLockedRes.json()).error).toBe('admin_locked');

      // 4. Student UI reflects the admin lock notice
      const studentPage = await studentCtx.newPage();
      await studentPage.goto('/curriculum/lesson/u1-l1', { waitUntil: 'domcontentloaded' });
      await expect(studentPage.getByText('صيانة الوحدة الأولى مؤقتاً')).toBeVisible({ timeout: 10000 });

      // 5. Admin opens unit-2 as free_preview -> student without unit-2 subscription gets quiz access
      const freeUnit2Res = await adminCtx.request.put('/api/admin/access-control', {
        headers: { 'Content-Type': 'application/json' },
        data: {
          policy: {
            units: { 'unit-2': { mode: 'free_preview' } },
            tracks: {},
            exams: {},
          },
        },
      });
      expect(freeUnit2Res.status()).toBe(200);

      const evalUnit2FreeRes = await studentCtx.request.post('/api/curriculum/quiz/evaluate', {
        headers: { 'Content-Type': 'application/json' },
        data: { quizId: 'unit-2', answers: {} },
      });
      expect(evalUnit2FreeRes.status()).toBe(200);

      // 6. Admin restores policy to defaults -> u1-l1 & material auth work, while unit-1 exam enforces lesson sequence (403 sequence_locked, not admin_locked)
      const restoreRes = await adminCtx.request.put('/api/admin/access-control', {
        headers: { 'Content-Type': 'application/json' },
        data: {
          policy: { units: {}, tracks: {}, exams: {} },
        },
      });
      expect(restoreRes.status()).toBe(200);

      const evalRestoredL1Res = await studentCtx.request.post('/api/curriculum/quiz/evaluate', {
        headers: { 'Content-Type': 'application/json' },
        data: { quizId: 'u1-l1', answers: {} },
      });
      expect(evalRestoredL1Res.status()).toBe(200);

      const evalRestoredUnitRes = await studentCtx.request.post('/api/curriculum/quiz/evaluate', {
        headers: { 'Content-Type': 'application/json' },
        data: { quizId: 'unit-1', answers: {} },
      });
      expect(evalRestoredUnitRes.status()).toBe(403);
      expect((await evalRestoredUnitRes.json()).error).toBe('sequence_locked');

      const pdfRestoredRes = await studentCtx.request.get('/materials/unit-1-summary.pdf');
      expect(pdfRestoredRes.status()).not.toBe(403);
    } finally {
      await adminCtx.request
        .put('/api/admin/access-control', {
          headers: { 'Content-Type': 'application/json' },
          data: { policy: { units: {}, tracks: {}, exams: {} } },
        })
        .catch(() => {});
      await studentCtx.close();
      await adminCtx.close();
    }
  });
});
