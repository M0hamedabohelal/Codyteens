# معمارية النظام وتدفق البيانات — CodyTeens

توثيق معماري يشرح طبقات النظام، قواعد الفصل بين الخادم والعميل، مكان المحتوى والبيانات، وتدفق الدفع والاشتراك والتصحيح.

## 1. الطبقات الرئيسية وحدود الاستيراد (`architecture`)

1. **طبقة التوجيه والحماية (`src/proxy.ts` + `src/app/`)**:
   - تعمل `src/proxy.ts` (Next.js 16 Node proxy) على مسارات `/admin/*` ومسارات التعلم الخاصة، وتتحقق من توقيع الجلسة (`SESSION_SECRET`) وصلاحية المشرف (`ADMIN_EMAILS`).
   - مسارات الصفحات داخل `src/app/` نحيلة وتفوّض العرض والمنطق إلى صفحات الميزات (`src/features/*/pages/`).
   - واجهات API داخل `src/app/api/*` تطبق فحص المصدر (`validateOrigin`) وتستعمل `resolveAuthenticatedSession` للتحقق من `session_version` و`password_changed_at` وإعادة التحقق من `ADMIN_EMAILS`.
2. **طبقة الأعمال والخادم (`src/lib/server/`)**:
   - محظور استيراد أي ملف من `@/lib/server/*` داخل `src/features/`, `src/shell/`, `src/shared/` عبر قاعدة ESLint `no-restricted-imports`.
   - `db/`: حزمة مقسمة إلى وحدات صغيرة (`connection.ts`, `schema.ts`, `migrations/index.ts`, `users.ts`, `vouchers.ts`, `students.ts`, `progress.ts`, `rateLimit.ts`, `entitlements.ts`, `settings.ts`).
   - `accessControlStore.ts` و`academicTermStore.ts`: قراءة وكتابة إعدادات القفل/الفتح والفصل الدراسي في SQLite (مفصولة بالاسم عن دوال السياسة النقية للعميل في `src/lib/accessControl.ts` و`src/lib/academicTerm.ts`).
   - `quizCatalog.ts`, `quizAuthorization.ts`, `masterQuizBank.ts`: فهرس الاختبارات، فحص الصلاحيات والتسلسل على الخادم، والتصحيح الحصري.
   - `payments/`: تسعير الطلبات (`orders.ts`)، محوّلات البوابات والتحقق من التوقيع (`providers.ts`).
3. **طبقة الهيكل والتشغيل (`src/shell/`)**:
   - `providers.tsx`: نقطة توحيد المزودات (`RootProviders` للجذر، و`AppProviders` داخل `(app)/layout.tsx` لتحميل `CurriculumProvider` و`ProgressProvider` عند الحاجة فقط).
   - `guards.tsx` و`layouts/` لإدارة التنقل والقوائم.
4. **طبقة الميزات والمشتركات (`src/features/` + `src/shared/`)**:
   - كل ميزة (`auth`, `admin`, `billing`, `curriculum`, `dashboard`, `marketing`, `onboarding`, `programming`, `progress`, `quiz`, `settings`) تحتوي على `components/`, `model/`, `pages/`, و`data/` أو `lib/`.
   - الخدمات الخاصة بالميزة تعيش داخلها (مثل `src/features/admin/lib/adminControlService.ts`).

## 2. تدفق الدفع والاشتراك وربط `merchant_order_id`

### أ) الشحن عبر كود السنتر (`/api/subscription`)
1. يرسل الطالب المسجل `POST /api/subscription` مع `{ action: 'redeem', code, unitId? }`.
2. يتحقق الخادم من `resolveAuthenticatedSession(request)` ويرفض الجلسات اليتيمة أو المبطلة فوراً (`401`/`404`).
3. داخل معاملة SQLite فورية (`BEGIN IMMEDIATE TRANSACTION` في `redeemVoucherTransaction`):
   - يتأكد من وجود المستخدم والكود ونشاطه ومطابقة الصف الدراسي وعدم تكرار الاستخدام لنفس الطالب.
   - ينفذ تحديثاً شرطياً ذرياً:
     `UPDATE vouchers SET used_count = used_count + 1 WHERE code = ? AND used_count < max_uses AND is_active = 1`.
   - يسجل الاستبدال في `voucher_redemptions` ويحدث جدولي `users` و`progress`.
4. يُصدر الخادم كوكي جلسة محدثاً بالاستحقاقات الجديدة.

### ب) الدفع الإلكتروني عبر Paymob / Fawry (`merchant_order_id`)
1. **إنشاء الطلب (`POST /api/payments/orders`)**:
   - يتحقق من الطالب من قاعدة البيانات (`auth.user.id` و`auth.user.grade_id`) ويرفض أي محاولة من العميل لتمرير `merchant_order_id` أو `orderId` أو `userId` أو `amountPiasters`.
   - يحسب الخادم السعر بالقرش (`amount_piasters`) من `getMergedPricing()` ويولد معرف طلب عشوائياً حصرياً على الخادم بصيغة `ord_<UUID>` (`payment_orders.id`) بحالة ابتدائية `pending`.
   - هذا المعرف `ord_<UUID>` هو وحده الذي يُرسل للبوابة كـ `merchant_order_id` (Paymob) أو `merchantRefNumber` (Fawry).
2. **معالجة الـ Webhook (`POST /api/webhooks/payments/[provider]`)**:
   - يحد معدل محاولات التوقيع الفاشلة (`webhook:sig-fail:*`) دون التأثير على الطلبات الموقعة الصحيحة.
   - يتحقق من توقيع HMAC-SHA512 (Paymob) أو SHA-256 (Fawry).
   - يرفض المعاملات المستردة أو الملغاة أو الخاطئة (`is_refunded`, `is_voided`, `error_occured`) ويتحقق من `currency === 'EGP'`.
   - يشترط وجود `merchant_order_id` بصيغة `ord_*`، وعند تفعيل `PAYMOB_VERIFY_VIA_API=true` يؤكد حالة المعاملة عبر Paymob API قبل المنح.
   - داخل معاملة ذرية (`fulfillPaymentWebhook`): يتحقق من عدم تكرار `event_id` في `payment_webhook_events`، ويشترط `status = 'pending'` عبر `UPDATE payment_orders SET status = 'paid' ... WHERE id = ? AND status = 'pending'`، ثم يحدث جدولي `users` و`progress` معاً.

## 3. أين يعيش المحتوى والتقييم؟

- **المحتوى النظري**: مقسم حسب الصف والوحدة في `src/features/curriculum/data/grade-1/` و`src/features/curriculum/data/grade-2/` وتُجمع عبر `src/features/curriculum/data/mockCurriculum.ts`.
- **المسارات البرمجية**: مقسمة حسب المسار في `src/features/programming/data/tracks/` (`scratch`, `html`, `python`, `javascript`) وتُجمع عبر `src/features/programming/data/mockProgramming.ts`.
- **مفاتيح الإجابات والتفسيرات والتصحيح**: حصراً على الخادم في `src/lib/server/masterQuizBank.ts` و`src/lib/server/quizCatalog.ts`.
- **تقدم الطالب ومحاولات الاختبارات**: في SQLite (`progress` و`quiz_attempts`).
