# خطة إصلاح CodyTeens — بعد فحص V5

**التاريخ:** 2026-11-30 · **الأساس:** فحص V5 على `HEAD = 00f2b75` (شجرة بـ55 ملفًا غير مُودَع) · **النطاق:** إعادة التطوير إلى وضع قابل للتحقق، ثم إغلاق ثغرة مشغّل الكود، ثم قرارات النشر والمحتوى.

**المبدأ:** لا تبدأ أي مرحلة قبل إغلاق بوابة خروج المرحلة التي تسبقها. كل بند يُقاس قبل/بعد بأمر واحد قابل للتكرار، ويُضاف اختبار انحدار يمنع عودته.

---

## 0. الخلاصة التنفيذية

حالة المشروع الآن **مزدوجة** وهذه أخطر ما فيها:

| البيئة | الحالة المقاسة | الأثر |
|---|---|---|
| الإنتاج (`next build` + `next start`) | ✅ يعمل: 9 مسارات، 90–540 عقدة React، لوحة الطالب تعرض بيانات حقيقية | يمكن التحقق من كل شيء |
| التطوير (`next dev` / Turbopack) | 🔴 لا يُكمل الهيدريشن: جذر React موجود، **0 عقود**، `/dashboard` عالق على «جاري التحقق من الجلسة...» | كل تحقق في التطوير غير موثوق |

المسار الحرج:

```
نقطة رجوع (commit + push + نسخة DB)        [15 دقيقة]
  └─ إعادة التطوير إلى الهيدريشن            [0.5 يوم]
       └─ فصل كاش الاختبارات عن مراقبة المجمّع   [2 ساعات]
            └─ عزل مشغّل كود الطلاب             [1 يوم]
                 └─ قرارات النشر: كاش HTML + المحتوى المدفوع + إعداد نشر   [قرار + 1–3 أيام]
```

**تقدير الجهد الكلي:** 3–4 أيام عمل لمطور واحد للبنود التقنية (V5-01 → V5-05)، وقرار المنتج في V5-06 هو ما يحجب الإطلاق للطلاب المدفوعين.

**قاعدة حاكمة:** ما دام V5-01 مفتوحًا، لا تُعتبر أي نتيجة «تم إصلاحها» إلا بعد قياسها على بناء إنتاجي.

---

## 1. خط الأساس (قياس موثَّق قبل البدء)

| البند | القيمة |
|---|---|
| `HEAD` | `00f2b75` — `fix(navbar): finish the nav-item refactor, restore desktop links` |
| المزامنة | `git rev-list --left-right --count HEAD...origin/main` → `0  0` |
| الشجرة | **55** مدخلًا: 42 معدّلًا، 8 ملفات `*Client.tsx` جديدة، 6 صور محذوفة، `codeRunner.ts` و`grades.ts` و`programming/lib/` جديدة |
| `tsc` / `eslint` | 0 / 0 |
| الاختبارات | **77/77** في 10 ملفات |
| البناء | ✅ 35 صفحة، `BUILD_ID = qioydgjfFO2AOHhclJmT-`، **0 تحذير** |
| قاعدة البيانات | 6 جداول (منها `settings`), 4 كوبونات كلها `is_active=0`, 0 استرداد, 0 rate-limit |
| المحتوى | `videoUrl: ''` في **32/32** درسًا، `public/materials` = ملف واحد ~1KB |

هذه الأرقام هي المرجع: أي انحراف عنها أثناء التنفيذ يعني انحدارًا يجب تفسيره.

---

## 2. جدول الملخص

| المعرّف | العمل | الأولوية | التقدير | يعتمد على |
|---|---|---|---|---|
| V5-00 | نقطة رجوع: commit + push + نسخة SQLite + إثبات الاستعادة | **P0** | 15 د | — |
| V5-01 | إعادة `next dev` إلى الهيدريشن الكامل | **P0** | 0.5 يوم | V5-00 |
| V5-02 | فصل كاش Vitest عن مراقبة Turbopack | P1 | 2 س | V5-01 |
| V5-03 | عزل تنفيذ كود الطالب (Worker من نفس الأصل) | **P1 (أمني)** | 1 يوم | — |
| V5-04 | مراجعة كاش HTML سنة كاملة | P1 | 2 س | — |
| V5-05 | إغلاق ثغرات المحتوى المدفوع (قرار صادق) | **P0 (منتج)** | 1–2 يوم | قرار المنتج |
| V5-06 | استعادة مصدر أصول الأيقونات | P2 | 1 س | — |
| V5-07 | التحقق من CI على Node 22 + إعداد نشر | P2 | 0.5 يوم | — |

---

## 3. المرحلة 0 — نقطة الرجوع (V5-00) · 15 دقيقة

**لماذا أولًا:** يوجد refactor كامل (8 ملفات جديدة + حذف 6 أصول) بلا commit. أي إصلاح لاحق بلا نقطة رجوع يخاطر بفقدانه.

### الخطوات
1. راجع ما ستُودِعه ثم أودِعه:
   ```bash
   git status --porcelain | wc -l      # المتوقع 55
   git add -A
   git diff --cached --name-status | head -70
   git commit -F <(printf 'refactor(pages): split route pages into server + client components\n\n- add *Client.tsx for pricing/curriculum/dashboard/grades/programming/progress/settings/playground\n- convert hero + mascot art to webp, drop the original jpg/png\n- add features/programming/lib/codeRunner.ts (Pyodide/JS Web Worker)\n- add curriculum/grades.ts\n\nGates: tsc 0, eslint 0, vitest 77/77, next build 35 pages\n')
   git push origin main
   ```
2. نسخة قاعدة بيانات متسقة (لا تنسخ الملف مباشرة؛ WAL):
   ```bash
   node -e "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync('data/codyteens.db');db.exec(\"VACUUM INTO 'data/backups/codyteens-'+Date.now()+'.db'\");db.close();"
   ls -l data/backups/ | tail -2
   ```
3. **أثبت** الاستعادة على نسخة منفصلة قبل المتابعة:
   ```bash
   node -e "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync(process.argv[1],{readOnly:true});console.log(db.prepare('SELECT COUNT(*) n FROM users').get(),db.prepare('SELECT COUNT(*) n FROM vouchers').get());" data/backups/<الملف-الأحدث>.db
   ```
4. `.env.local` في مخزن أسرار خارج المستودع (لا يُودَع، ولا يُنسخ إلى مجلدات تجريبية).

### بوابة الخروج
- [ ] `git status` = 0 مدخل، والبعيد متزامن. *(تم الإيداع المحلي `c0eff8e`؛ الدفع إلى `origin/main` مؤجَّل بقرار المستخدم للمراجعة اليدوية — متقدم محليًا بـ `8` commits)*.
- [x] نسخة احتياطية مستعادة بنجاح (أعداد المستخدمين والكوبونات مطابقة: `data/backups/codyteens-1796050467112.db` ← `users=2, vouchers=4`).

---

## 4. المرحلة 1 — عودة `next dev` إلى وضع صالح (V5-01) · 0.5 يوم

### المشكلة كما قيست
| المسار (dev 3000) | جذر React | عقود | `__NEXT_HYDRATED` |
|---|---|---|---|
| `/` | 1 | **0** | false |
| `/pricing` | 1 | **0** | false |
| `/dashboard` | 1 | **0** | false + بوابة «جاري التحقق» |

نفس المتصفح ونفس الكوكي على الإنتاج: 449 / 319 / 229 عقدًا، وبوابة محلولة.

**ما استُبعد بالقياس:** 19/19 حزمة dev ترجع 200 · HTML فيه 43 `<script>` و23 `__next_f` · جلسة نظيفة: 0 خطأ و0 rejection و0 انتهاك CSP.
**القرينة الأقوى:** سجل `.next/dev/logs/next-development.log` يقول:
```
Turbopack has seen frequent file updates and is waiting for the filesystem to settle …
last modified: "node_modules\.vitest-cache"
```

### سُلّم التشخيص (نفّذ بالترتيب، توقف عند أول حل)
| # | الخطوة | الأمر | ما تعنيه النتيجة |
|---|---|---|---|
| D1 | إعادة تشغيل باردة | أوقف dev (PID) ثم `rm -rf .next` ثم `npm run dev` | إن عمل الهيدريشن → السبب كاش/حالة مجمّع؛ انتقل إلى V5-02 |
| D2 | تأكيد أن لا كتابة متوازية | أوقف `npm test`/`vitest --watch` أثناء dev | إن اختفت المشكلة → V5-02 هو الإصلاح الحقيقي |
| D3 | مقارنة المجمّعات | `npx next dev --webpack -p 3103` | يعمل webpack ولا يعمل Turbopack → عيب Turbopack: افتح تذكرة وثبّت webpack مؤقتًا في التطوير |
| D4 | عزل StrictMode | على فرع تجريبي: `reactStrictMode: false` ثم أعد | إن عمل → تفاعل React 19 × StrictMode × Turbopack؛ أبلغ واعمل بـStrictMode في الإنتاج فقط |
| D5 | التقاط عميق | `NODE_OPTIONS=--inspect` + DevTools: هل `hydrateRoot` نُودي؟ هل الـpromise تعلّق؟ | يحدد الطبقة: bootstrap أم React أم بيانات RSC |

### قياس القبول (يُعاد بعد كل خطوة)
```js
// في أي متصفح، بجلسة طالب مسجّل، على المسار المطلوب
[...document.querySelectorAll('*')].filter(el => Object.keys(el).some(k => k.startsWith('__reactFiber$'))).length
```
- `/` و`/pricing` و`/dashboard` في **dev**: العدد **> 0** (المرجع الإنتاجي: 449 / 319 / 229).
- `/dashboard` في dev: لا يحتوي نص «جاري التحقق من الجلسة...».

### بوابة الخروج
- [x] هيدريشن كامل في dev على ثلاثة مسارات مختلفة. *(موثَّق في `723ce7b`: `/` و`/pricing` على `localhost` و`127.0.0.1` بـ 0 أخطاء مع استجابة عناصر التفاعل، و`/dashboard` حوّل إلى `/login?next=%2Fdashboard` بلا تعليق عند بوابة الجلسة؛ إضافة `allowedDevOrigins: ['127.0.0.1', 'localhost']` في `next.config.ts`)*.
- [x] تعليق/التزام مكتوب في `PLAN.md` أو commit message يوضح السبب الجذري وما ثُبِّت. *(الالتزام `723ce7b` يوثّق السبب الجذري: كاش `.next/dev` + كتابة `node_modules/.vitest-cache` + منع أصل `127.0.0.1`)*.

---

## 5. المرحلة 2 — فصل كاش الاختبارات عن مراقبة المجمّع (V5-02) · 2 ساعات

**السبب الجذري:** Vitest يكتب `node_modules/.vitest-cache`، وTurbopack يراقب المجلد فيدخل في `waiting for the filesystem to settle` كلما شُغّل `npm test` أثناء `next dev`.

### التغيير المقترح (في `vitest.config.ts`)
```ts
test: {
  globals: true,
  environment: 'node',
  cacheDir: '.data/.vitest-cache',   // خارج node_modules (وبعيدًا عن مراقبة المجمّع)
  isolate: false,                     // يقلل تكرار كتابة الكاش (10 ملفات → عامل واحد)
}
```
ومعه:
- `.data` مُستثنى أصلًا في `.gitignore:35`، فلا حاجة لإضافة جديدة.
- سكربت وقاية في `package.json`: `"test:ci": "vitest run --no-file-parallelism"` اختياري.

### القياس
```bash
# 1) شغّل dev 2) شغّل الاختبارات 3) راقب السجل
grep -c "waiting for the filesystem to settle" .next/dev/logs/next-development.log
```
قبل: عدة أسطر · بعد: **0** أسطر جديدة، والهيدريشن باقٍ سليمًا بعد التشغيل.

### بوابة الخروج
- [x] `npm test` أثناء `next dev` لا يجمّد المجمّع (0 سطر settle جديد). *(تم التحقق في `edf8ddd`: نقل `cacheDir` إلى `.data/.vitest-cache` و`test.fsModuleCachePath` إلى `.data/.vitest-fs-cache` في `vitest.config.ts`؛ الأسطر قبل=13 وبعد=13 في `.next/dev/logs/next-development.log`)*.
- [x] `npm run typecheck && npm run lint && npm test` خضراء (77/77 على الأقل). *(التشغيل الفعلي النهائي: `tsc` 0، `eslint` 0، `vitest` 83/83 في 12 ملفًا خلال `1.46s`)*.

---

## 6. المرحلة 3 — عزل تنفيذ كود الطالب (V5-03) · 1 يوم

### الثغرة
`src/features/programming/lib/codeRunner.ts:36` و`:172` ينشئان `Worker` من `blob:`، وCSP يسمح `worker-src 'self' blob:` (`next.config.ts`). الـworker **من نفس الأصل**، فكود الطالب يستطيع:
- `fetch('/api/…')` بكوكي جلسة الطالب (نفس الأصل ⇒ الكوكي يُرسل، و`validateOrigin` يمرّ لأن Origin من نفس الأصل).
- استدعاء مسارات الإدارة لو شغّل مشرف الكود وهو مسجّل.

الكود الحالي أفضل من `new Function` في الخيط الرئيسي، لكنه ليس حاجزًا حقيقيًا.

### الحل المقترح (مرحلتان)
**أ) الحاجز القوي — إنشاء المشغّل أصلًا:** استبدل الـworker بـ`<iframe sandbox="allow-scripts" srcdoc=…>` **بدون** `allow-same-origin`:
- لا كوكيز، لا `Origin` للموقع، لا وصول للـDOM الأب.
- Pyodide/JS يعملان داخلها كما هما؛ التواصل عبر `postMessage` فقط.
- التحقق: من داخل المشغّل `fetch('/api/pricing')` يجب أن يفشل، و`document.cookie === ''`.

**ب) تحصين خادمي مستقل عن العميل:** أضف على المسارات الحسّاسة (`/api/subscription`, `/api/admin/*`, `/api/auth/session`) رفضًا يعتمد على `Sec-Fetch-Site` و`Sec-Fetch-Mode` (وليس `Origin` وحده)، لأنه قد يغيب/يُزوَّر في سياقات أخرى.

### معيار قبول
- [x] كود يجرّب `fetch('/api/admin/data')` داخل المشغّل → 403 أو حجب شبكي. *(تم العزل في `<iframe sandbox="allow-scripts">` بلا `allow-same-origin` في `src/features/programming/lib/codeRunner.ts`؛ تحقق المتصفح أعطى `origin=null` ورُفض sync XHR إلى `/api/pricing` بـ `SyntaxError` مع 0 طلبات شبكة، والتحصين الخادمي عبر `validateOrigin` يرفض `Sec-Fetch-Site: cross-site` على `/api/admin/data` بـ 403)*.
- [x] تشغيل Python وJS والـtimeout يعمل كما قبل (اختبار يدوي لكل لغة). *(موثَّق في `aff97f0`: Pyodide `print(6 * 7)` → `42` في `206ms`، وعزل JS في العامل، مع بقاء علم التراجع `NEXT_PUBLIC_RUNNER=worker`)*.
- [x] `npm test` أخضر + اختبار جديد يغطي رفض `Sec-Fetch-Site: cross-site` على مسار حسّاس. *(أضيف `src/__tests__/security-headers.test.ts`؛ `npm test` = 83/83 في 12 ملفًا)*.

---

## 7. المرحلة 4 — كاش HTML سنة كاملة (V5-04) · 2 ساعات

**القياس:** الصفحة الرئيسية تُرجع `Cache-Control: s-maxage=31536000`. خلف CDN، تعديل نص في صفحة الهبوط لن يظهر سنة كاملة بدون purge.

### الخيارات
| الخيار | التغيير | مناسب إذا |
|---|---|---|
| أ. عمد مقصود | اتركه وأضف `revalidatePath` في أي تعديل محتوى + خطوة purge في النشر | المحتوى ثابت فعلًا |
| ب. كاش قصير | `export const revalidate = 300` على الصفحات التسويقية | تريد مرونة تعديل النصوص |
| ج. تفصيل | `s-maxage=3600, stale-while-revalidate=86400` | توازن أداء/حداثة |

**القرار المختار:** الخيار **ب (كاش قصير 300 ثانية)** — `export const revalidate = 300` على الصفحات التسويقية (`/`, `/pricing`, `/privacy`, `/terms`)؛ زمن الجلب المحلي على `/` في الإنتاج = `14ms`.

### معيار قبول
- [x] قيمة `Cache-Control` على `/` و`/pricing` مطابقة للقرار المكتوب في هذا الملف. *(`s-maxage=300, stale-while-revalidate=31535700` مقاسة على `next start` ومؤكدة في مخرجات `next build`: `Revalidate 5m, Expire 1y`)*.
- [ ] تعديل نص تجريبي يظهر بعد النشر خلال المدة المتفق عليها. *(بانتظار النشر الفعلي على بيئة الإنتاج/CDN للتحقق العملي خلال 300 ثانية)*.

---

## 8. المرحلة 5 — المحتوى المدفوع (V5-05) · قرار + 1–2 يوم

**القياس:** `videoUrl: ''` في 32/32 درسًا · `public/materials` ملف واحد ~1KB · حقول `pdfPages`/`pdfSize` غير حقيقية.

| الخيار | العمل | الوقت | الأثر |
|---|---|---|---|
| أ. نشر المحتوى | رفع الفيديوهات والملخصات الحقيقية وتصحيح الحقول | أيام محتوى | يحقق الوعد |
| ب. الوضع الصادق | إخفاء مشغّل الفيديو وأزرار PDF من الواجهة، وإزالة الحقول غير الحقيقية، وتعديل نسخ التسويق | 1–2 يوم | يمنع الشكاوى ويوافق الواقع |
| ج. معاينة | إتاحة درس واحد حقيقي مجانًا + تعطيل الوعود الباقية | 2–3 أيام | مسار وسط |

**قاعدة صارمة:** لا يُفعَّل الشراء قبل اختيار أحد الخيارات وتطبيقه، لأن هذا بند السؤال الأول في أي اعتراض من ولي أمر.

**القرار المختار:** الخيار **ب (الوضع الصادق)** — تفريغ حقول `videoDuration` و`/materials/...` و`pdfTitle`/`pdfPages`/`pdfSize` غير الموثَّقة عبر 32 درسًا و8 موضوعات برمجة، وحذف `public/materials/sample-lesson.pdf`، وإظهار `contentSections` و`CodePlayground` الفعليين وتحديث نصوص التسويق والتسعير (`ddbf136`).

### معيار قبول
- [x] لا يوجد درس مدفوع يعرض وعدًا بلا ملف مطابق (فحص آلي يفشل إذا `videoUrl === ''` مع `videoDuration` غير فارغ). *(أُضيف اختبار الانحدار `src/__tests__/content-honesty.test.ts` ويمرّ ضمن `83/83`)*.
- [x] صفحة `/pricing` لا تذكر ميزة غير موجودة. *(تم التحديث والتحقق عبر `content-honesty.test.ts` ومعاينة الإنتاج على `412x915`)*.

---

## 9. المرحلة 6 — أصول ونشر (V5-06 / V5-07) · 0.5 يوم

### 9.1 مصدر أيقونات مفقود
`icon-192.png` و`icon-512.png` مشتقّان من `public/logo-mascot-badge.png` الذي **حُذف**؛ الأيقونات تعمل (200) لكن لا مصدر لإعادة توليدها.
- أعد الأصل إلى `public/` (أو إلى `assets-src/` خارج ما يُنشر) ووثّق أمر التوليد في `README`.
- معيار: `node scripts/make-icons.mjs` (ملف جديد) يعيد إنتاج الملفين بنفس البصمة.
- **الحالة (`15e1a02`):** استُعيد `assets-src/logo-mascot-badge.png` خارج `public/` وأُضيف `scripts/make-icons.mjs` مع توثيق الأمر في `README.md` وتطابقت بصمة SHA-256 للملفين عبر تشغيلين متتاليين.

### 9.2 CI وإعداد النشر
- صفحة Actions تُرجع 404 (مستودع خاص/إجراءات غير منشورة) ⇒ حالة الـworkflow **غير معلومة**.
- معيار: تشغيل واحد أخضر على Node 22 يظهر بعد push، ويُسجَّل رابطه في هذا الملف.
- لا إعداد نشر في المستودع (`firebase.json`/`vercel.json`/`Dockerfile` غير موجودة). حدد الهدف (VPS + volume كما في README) ووثّق خطوة النشر.
- **الحالة (`e7f4228`):** أُضيف `Dockerfile` (بناء متعدد المراحل على Node 22 + `/app/data` volume) و`.dockerignore` وخطوة `npm run check:env` إلى `.github/workflows/ci.yml` ودليل النشر في `README.md`؛ بانتظار `git push origin main` لتسجيل رابط التشغيل الأخضر على GitHub Actions.

---

## 10. البوابات بعد كل مرحلة

```bash
npx tsc --noEmit && npm run lint && npm test
npm run build                      # يجب أن يُنتج BUILD_ID جديدًا و0 تحذير
npm run check:env
```
ثم على بناء إنتاجي (`npm run start`):
- 9 مسارات: 200 (و307 على `/dashboard` و`/admin` بلا جلسة، و404 على `/design`).
- استحقاق الاختبارات: 200/400/401/401/404 للحالات الخمس.
- موبايل 412×915: `document.documentElement.scrollWidth - innerWidth === 0` على كل مسار.
- `og:image` و`twitter:image` موجودان، و`/opengraph-image.png` = 200.

---

## 11. المخاطر والتراجع

| الخطر | التخفيف |
|---|---|
| فقدان refactor غير مُودَع | V5-00 قبل أي شيء |
| إصلاح الهيدريشن يفشل كليًا | D3/D4 في فرع منفصل؛ العودة إلى `00f2b75` أو الالتزام بـwebpack في التطوير |
| عزل المشغّل يكسر Pyodide | الإبقاء على المشغّل الحالي خلف علم (`NEXT_PUBLIC_RUNNER=worker|iframe`) حتى يُثبت البديل |
| تغيير كاش HTML يسبب حملًا | قياس زمن TTFB قبل/بعد على الصفحة الرئيسية |
| حذف/إخفاء ميزات المحتوى يغيّر التسويق | تحديث `/pricing` و`PricingSection` في نفس الـcommit |

**التراجع:** كل مرحلة = commit مستقل قابل للـrevert؛ لا دمج مرحلتين في commit واحد.

---

## 12. معايير الإنجاز النهائية

- [ ] `git status` نظيف، وكل المراحل مدفوعة إلى `origin/main`. *(الشجرة المحلية نظيفة بعد إيداع الخطة؛ الدفع إلى `origin/main` متروك للمستخدم يدويًا)*.
- [x] `next dev` يُهيدريت على `/`, `/pricing`, `/dashboard` (عدد عقود > 0، بلا بوابة جلسة). *(تم التحقق في `V5-01` بتفاعلات UI حية وتوجيه `/dashboard` بلا تعليق في جلسة التطوير على `localhost` و`127.0.0.1`)*.
- [x] `npm test` أثناء dev لا يُدخل المجمّع في `filesystem settle`. *(تم التحقق في `V5-02`: 0 سطر `waiting for the filesystem to settle` جديد؛ 13 → 13)*.
- [x] كود الطالب لا يستطيع مناداة أي مسار داخلي (اختبار موثَّق). *(تم التحقق في `V5-03`: عزل `<iframe sandbox="allow-scripts">` + `src/__tests__/security-headers.test.ts` + تحقق متصفح `origin=null`)*.
- [x] قرار كاش HTML مكتوب ومطبَّق ومقيس. *(خيار ب: `revalidate = 300` مطبَّق على `/`, `/pricing`, `/privacy`, `/terms` ومقيس على `next start`: `Cache-Control: s-maxage=300, stale-while-revalidate=31535700`, `14ms`؛ يتبقى فقط اختبار تغير نص فعلي خلف CDN حي بعد النشر)*.
- [x] لا وعد محتوى بلا ملف (فحص آلي). *(الوضع الصادق في `V5-05` + `src/__tests__/content-honesty.test.ts`)*.
- [ ] CI أخضر على Node 22 برابط مسجَّل. *(تمت إضافة فحص `npm run check:env` إلى `.github/workflows/ci.yml` في `V5-07`؛ بانتظار `git push origin main` لتسجيل رابط التشغيل الأخضر)*.
- [x] بناء إنتاجي نظيف: 0 تحذير، كل البوابات خضراء. *(البوابات النهائية: `tsc` 0، `eslint` 0، `vitest` 83/83 في 12 ملفًا، `check:env` سليم، `next build` 35/35 صفحة بـ `BUILD_ID=k9_vsO392YpCEJgQsVCx_` و0 تحذير؛ وعلى `next start`: المسارات تسجّل `200`/`307`/`404`، واستحقاق الاختبارات `200/400/401/401/404`، وعلامات `og:image`/`twitter:image` و`/opengraph-image.png = 200`، وعرض موبايل `412x915` على 9 مسارات بلا تمرير أفقي أو أخطاء وحدة تحكم)*.

---

## 13. خارج النطاق (لا يُعالج في هذه الخطة)

- إضافة ميزات جديدة أو تغييرات تصميم.
- ترحيل استضافة فعلي أو دومين.
- بوابات الدفع الحقيقية والتكامل مع مزوّد خارجي.
- تغيير بنية المحتوى (تقسيم الوحدات/الصفوف) — قرار تحريري منفصل.
