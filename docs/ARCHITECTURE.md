# معمارية النظام وتدفق البيانات — CodyTeens

توثيق معماري موجز يشرح طبقات النظام، ومصدر المحتوى والبيانات، وتدفق الدفع والاشتراك والتصحيح.

## 1. الطبقات الرئيسية

1. **طبقة التوجيه والحماية (`src/proxy.ts` + `src/app/`)**:
   - تتحقق `src/proxy.ts` من التوقيع HMAC-SHA256 وصلاحية المشرف عبر `ADMIN_EMAILS` قبل الوصول لمسارات `/admin/*` وتفرض تسجيل الدخول لمسارات التعلم الخاصة.
   - واجهات API في `src/app/api/*` تعتمد التحقق الصارم من `Origin` (`validateOrigin`)، والتحقق من الجلسة الحية عبر `resolveAuthenticatedSession` (`session_version` + `password_changed_at` + إعادة فحص `ADMIN_EMAILS`).
2. **طبقة الأعمال والخادم (`src/lib/server/`)**:
   - `db.ts`: الاتصال بـ SQLite عبر `node:sqlite` (`WAL` + `busy_timeout`) وإدارة المستخدمين، القسائم، التقدم، محاولات الاختبارات، الطلبات، ومعدل المحاولات الذري.
   - `quizCatalog.ts` و `masterQuizBank.ts`: فهرس الاختبارات، التحقق من الصلاحية والتسلسل، والتصحيح الحصري على الخادم.
   - `payments/`: حساب الأسعار على الخادم، إنشاء الطلبات المربوطة بالمستخدم، والتحقق من تواقيع Paymob/Fawry.
3. **طبقة الميزات والواجهة (`src/features/` + `src/shared/` + `src/shell/`)**:
   - مزود `AuthContext` ومزود `ProgressContext` يقرآن الحقيقة من الخادم (`/api/auth/session` و `/api/progress`) ويستخدمان `localStorage` كذاكرة عرض غير موثوقة للأذونات.

## 2. تدفق الدفع والاشتراك وربط `merchant_order_id`

### أ) الشحن عبر كود السنتر (`/api/subscription`)
1. يرسل الطالب المسجل `POST /api/subscription` مع `{ action: 'redeem', code, unitId? }`.
2. يتحقق الخادم من `resolveAuthenticatedSession(request)` (يرفض الجلسات اليتيمة أو المبطلة فوراً).
3. داخل معاملة SQLite واحدة (`BEGIN IMMEDIATE TRANSACTION` في `redeemVoucherTransaction`):
   - يتأكد من وجود المستخدم والكود ونشاطه ومطابقة الصف الدراسي وعدم تكرار الاستخدام.
   - ينفذ تحديثاً شرطياً ذرياً:
     `UPDATE vouchers SET used_count = used_count + 1 WHERE code = ? AND used_count < max_uses AND is_active = 1`.
   - يسجل في `voucher_redemptions` ويحدث `users` و `progress`.
4. يُصدر الخادم كوكي جلسة محدثاً بالاستحقاقات الجديدة.

### ب) الدفع الإلكتروني عبر Paymob / Fawry (`merchant_order_id`)
1. **إنشاء الطلب (`POST /api/payments/orders`)**:
   - يتحقق من الطالب من قاعدة البيانات (`auth.user.id` و `auth.user.grade_id`) ويرفض أي محاولة من العميل لتمرير `merchant_order_id` أو `orderId` أو `userId` أو `amountPiasters`.
   - يحسب الخادم السعر بالقرش (`amount_piasters`) من `getMergedPricing()` ويولد معرف طلب عشوائياً حصرياً على الخادم بصيغة `ord_<UUID>` (`payment_orders.id`) بحالة ابتدائية `pending`.
   - هذا المعرف `ord_<UUID>` هو وحده الذي يُرسل للبوابة كـ `merchant_order_id` (Paymob) أو `merchantRefNumber` (Fawry)، وبالتالي لا يستطيع العميل تزويره لربط دفعة بطلب مستخدم آخر.
2. **معالجة الـ Webhook (`POST /api/webhooks/payments/[provider]`)**:
   - يحد معدل محاولات التوقيع الفاشلة (`webhook:sig-fail:*`) دون التأثير على الطلبات الموقعة الصحيحة.
   - يتحقق من توقيع HMAC-SHA512 (Paymob) أو SHA-256 (Fawry).
   - يرفض المعاملات المستردة أو الملغاة أو الخاطئة (`is_refunded`, `is_voided`, `error_occured`) ويتحقق من `currency === 'EGP'`.
   - يشترط وجود `merchant_order_id` بصيغة `ord_*`، وعند تفعيل `PAYMOB_VERIFY_VIA_API=true` يؤكد حالة المعاملة عبر Paymob API قبل المنح.
   - داخل معاملة ذرية (`fulfillPaymentWebhook`): يتحقق من عدم تكرار `event_id` في `payment_webhook_events`، ويشترط `status = 'pending'` عبر `UPDATE payment_orders SET status = 'paid' ... WHERE id = ? AND status = 'pending'` بحيث لا يُمنح الاشتراك مرتين حتى عند وصول حدث ثانٍ بمعرف حدث مختلف، ثم يحدث جدول `users` وجدول `progress` معاً.

## 3. أين يعيش المحتوى والتقييم؟

- **المحتوى النظري والعملي والأسئلة المعلنة للعرض**: في `src/features/curriculum/data/` و `src/features/programming/data/`.
- **مفاتيح الإجابات والتفسيرات والتصحيح**: حصراً على الخادم في `src/lib/server/masterQuizBank.ts` و `src/lib/server/quizCatalog.ts`.
- **تقدم الطالب ومحاولات الاختبارات**: في SQLite (`progress` و `quiz_attempts`).
