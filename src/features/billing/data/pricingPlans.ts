export interface PricingItem {
  id: string;
  gradeId?: string;
  category: 'theoretical' | 'practical';
  name: string;
  shortName: string;
  description: string;
  price: number;
  badge?: string;
  lessonsCount?: number;
}

export interface FullTermPlan {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  discountPercentage: string;
  badge: string;
  description: string;
}

export interface GradePricing {
  gradeId: string;
  gradeName: string;
  badge: string;
  perUnitPrice: number;
  fullTermPlan: FullTermPlan;
  individualItems: PricingItem[];
}

export const GRADE_PRICING: Record<string, GradePricing> = {
  'grade-1': {
    gradeId: 'grade-1',
    gradeName: 'الصف الأول الثانوي',
    badge: 'أولى ثانوي',
    perUnitPrice: 65,
    fullTermPlan: {
      id: 'term-full-grade-1',
      name: 'باقة الترم بالكامل - أولى ثانوي VIP',
      price: 240,
      originalPrice: 435, // 65*4 (260) + 80 + 95 = 435 EGP
      discountPercentage: '45%',
      badge: 'الأكثر توفيراً • وفر 45%',
      description: 'وصول شامل وغير محدود لكافة وحدات الصف الأول الثانوي الأربع ومسارات البرمجة وبنك الأسئلة.',
    },
    individualItems: [
      {
        id: 'g1-unit-1',
        gradeId: 'grade-1',
        category: 'theoretical',
        name: 'الوحدة الأولى: مدخل لتكنولوجيا المعلومات ونظم التشغيل والبرمجيات الحرة',
        shortName: 'الوحدة 1: نظم التشغيل والبرمجيات الحرة',
        description: 'شروحات نظم التشغيل، البرمجيات مفتوحة المصدر، الحوسبة السحابية، وكتيب المفاهيم وكويزات الدروس.',
        price: 65,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'g1-unit-2',
        gradeId: 'grade-1',
        category: 'theoretical',
        name: 'الوحدة الثانية: التفكير الخوارزمي وأساسيات حل المشكلات البرمجية',
        shortName: 'الوحدة 2: الخوارزميات وخرائط التدفق',
        description: 'مراحل حل المشكلات، رسم وتتبع خرائط التدفق البسيطة والمتفرعة والتكرارية، واختبار شامل.',
        price: 65,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'g1-unit-3',
        gradeId: 'grade-1',
        category: 'theoretical',
        name: 'الوحدة الثالثة: تصميم وتطوير صفحات الويب التفاعلية بلغة HTML',
        shortName: 'الوحدة 3: تصميم صفحات الويب HTML',
        description: 'وسوم HTML، تنسيق النصوص، إدراج الصور والوسائط والروابط، وتصميم استمارات ونماذج البيانات Forms.',
        price: 65,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'g1-unit-4',
        gradeId: 'grade-1',
        category: 'theoretical',
        name: 'الوحدة الرابعة: الأمن الرقمي والأخلاقيات السيبرانية ومستقبل التكنولوجيا',
        shortName: 'الوحدة 4: الأمن الرقمي والأخلاقيات',
        description: 'مفاهيم الأمان السيبراني، مكافحة التصيد، الملكية الفكرية، وأدوات الذكاء الاصطناعي في التعليم.',
        price: 65,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'track-scratch',
        gradeId: 'grade-1',
        category: 'practical',
        name: 'المسار العملي: الخوارزميات والبرمجة التفاعلية بالبلوكات',
        shortName: 'مسار البرمجة التفاعلية للمبتدئين',
        description: 'تمارين عملية مرئية، بناء المنطق البرمجي، التحكم في الشخصيات والحركات بدون أخطاء كتابية.',
        price: 80,
        badge: 'برمجة عملية + محاكاة',
        lessonsCount: 4,
      },
      {
        id: 'track-html',
        gradeId: 'grade-1',
        category: 'practical',
        name: 'المسار العملي: بناء صفحات الويب التفاعلية HTML5 المباشرة',
        shortName: 'مسار تطوير الويب وتصميم المواقع',
        description: 'محرر ويب مدمج داخل المتصفح، كتابة الأكواد ومعاينة الصفحة فورياً مع تصحيح ذكي للأخطاء.',
        price: 95,
        badge: 'برمجة عملية + محرر ويب',
        lessonsCount: 5,
      },
    ],
  },

  'grade-2': {
    gradeId: 'grade-2',
    gradeName: 'الصف الثاني الثانوي',
    badge: 'تانية ثانوي',
    perUnitPrice: 75,
    fullTermPlan: {
      id: 'term-full',
      name: 'باقة الترم بالكامل - تانية ثانوي VIP',
      price: 290,
      originalPrice: 520, // 75*4 + 120 + 100 = 520 EGP
      discountPercentage: '44%',
      badge: 'الأكثر طلباً • وفر 44%',
      description: 'وصول شامل لكافة وحدات الصف الثاني الثانوي ومسار Python العملي وجافاسكريبت والمراجعات النهائية.',
    },
    individualItems: [
      {
        id: 'unit-1',
        gradeId: 'grade-2',
        category: 'theoretical',
        name: 'الوحدة الأولى: أساسيات نظم المعلومات وتكنولوجيا الاتصالات',
        shortName: 'الوحدة 1: نظم المعلومات',
        description: 'شروحات نواتج التعلم الوزارية، ملخص كتيب المفاهيم PDF، وكويزات الدروس واختبار شامل.',
        price: 75,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'unit-2',
        gradeId: 'grade-2',
        category: 'theoretical',
        name: 'الوحدة الثانية: التفكير الحاسوبي والخوارزميات (Flowcharts & Pseudocode)',
        shortName: 'الوحدة 2: الخوارزميات والتدفق',
        description: 'خرائط التدفق والرموز القياسية، بناء الكود الزائف، تتبع الأخطاء المنطقية، واختبار شامل.',
        price: 75,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'unit-3',
        gradeId: 'grade-2',
        category: 'theoretical',
        name: 'الوحدة الثالثة: تصميم وإدارة قواعد البيانات العلائقية (Databases)',
        shortName: 'الوحدة 3: قواعد البيانات',
        description: 'الجداول والسجلات، المفاتيح الأساسية والروابط العلائقية، استعلامات SQL، ونزاهة البيانات.',
        price: 75,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'unit-4',
        gradeId: 'grade-2',
        category: 'theoretical',
        name: 'الوحدة الرابعة: شبكات الحاسب وتطبيقات الإنترنت والذكاء الاصطناعي',
        shortName: 'الوحدة 4: الشبكات والـ AI',
        description: 'تصنيف الشبكات وبروتوكول TCP/IP، الحوسبة السحابية، وتطبيقات الذكاء الاصطناعي والمسؤولية الأخلاقية.',
        price: 75,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'track-python',
        gradeId: 'grade-2',
        category: 'practical',
        name: 'المسار العملي: لغة Python التفاعلية (مع محرر الأكواد الحي)',
        shortName: 'مسار لغة Python العملي',
        description: '5 موضوعات برمجية تفاعلية، محرر كود بايثون متكامل في المتصفح، وتمارين تطبيقية فورية التصحيح.',
        price: 120,
        badge: 'برمجة عملية + محرر كود',
        lessonsCount: 5,
      },
      {
        id: 'track-javascript',
        gradeId: 'grade-2',
        category: 'practical',
        name: 'المسار العملي: لغة JavaScript وتطوير الويب التفاعلي',
        shortName: 'مسار لغة JavaScript للويب',
        description: 'أساسيات جافاسكريبت الحديثة (ES6)، الدوال السهمية، التعامل مع عناصر صفحة الويب ومحرر الأكواد.',
        price: 100,
        badge: 'برمجة عملية + ويب',
        lessonsCount: 3,
      },
    ],
  },

  'grade-3': {
    gradeId: 'grade-3',
    gradeName: 'الصف الثالث الثانوي',
    badge: 'تالتة ثانوي',
    perUnitPrice: 85,
    fullTermPlan: {
      id: 'term-full-grade-3',
      name: 'باقة الترم بالكامل - تالتة ثانوي VIP شهادة',
      price: 340,
      originalPrice: 590, // 85*4 (340) + 135 + 115 = 590 EGP
      discountPercentage: '42%',
      badge: 'باقة الشهادة الثانوية • وفر 42%',
      description: 'وصول شامل لكافة وحدات ونماذج امتحانات التابلت الاسترشادية ومراجعات ليلة الامتحان وهندسة البرمجيات.',
    },
    individualItems: [
      {
        id: 'g3-unit-1',
        gradeId: 'grade-3',
        category: 'theoretical',
        name: 'الوحدة الأولى: تحليل وتصميم النظم البرمجية وهندسة النظم',
        shortName: 'الوحدة 1: تحليل النظم SDLC',
        description: 'دورة حياة تطوير البرمجيات، مخططات تدفق البيانات DFD، وتصميم واجهات وتجربة المستخدم واختبار الجودة.',
        price: 85,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'g3-unit-2',
        gradeId: 'grade-3',
        category: 'theoretical',
        name: 'الوحدة الثانية: هياكل البيانات المتقدمة وإدارة الخوارزميات',
        shortName: 'الوحدة 2: هياكل البيانات والخوارزميات',
        description: 'المصفوفات، القوائم المتصلة، المكدسات والطوابير، خوارزميات البحث والفرز، وجداول التجزئة.',
        price: 85,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'g3-unit-3',
        gradeId: 'grade-3',
        category: 'theoretical',
        name: 'الوحدة الثالثة: أمن المعلومات، التشفير، والحوسبة السحابية',
        shortName: 'الوحدة 3: أمن المعلومات والتشفير',
        description: 'التشفير المتماثل وغير المتماثل، التوقيع الرقمي، شهادات SSL، وهندسة الحوسبة السحابية والـ APIs.',
        price: 85,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'g3-unit-4',
        gradeId: 'grade-3',
        category: 'theoretical',
        name: 'الوحدة الرابعة: المراجعة النهائية ونماذج امتحانات التابلت الوزارية',
        shortName: 'الوحدة 4: المراجعة ونماذج التابلت',
        description: 'كتيب المفاهيم الشامل، حل النماذج الاسترشادية الوزارية بنظام التابلت، وتوقعات ليلة الامتحان.',
        price: 85,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'track-python-adv',
        gradeId: 'grade-3',
        category: 'practical',
        name: 'المسار العملي: بايثون المتقدم وتطبيقات هياكل البيانات',
        shortName: 'مسار Python المتقدم',
        description: 'بناء هياكل البيانات عملياً في بايثون، كتابة خوارزميات البحث والفرز ومشاريع معالجة البيانات.',
        price: 135,
        badge: 'برمجة متقدمة + مشاريع',
        lessonsCount: 5,
      },
      {
        id: 'track-api-web',
        gradeId: 'grade-3',
        category: 'practical',
        name: 'المسار العملي: هندسة تطبيقات الويب وقواعد البيانات السحابية',
        shortName: 'مسار تطبيقات الويب والـ APIs',
        description: 'بناء واجهات برمجية RESTful، التعامل مع قواعد البيانات السحابية وتأمين اتصالات الأنظمة.',
        price: 115,
        badge: 'برمجة عملية + سحابة',
        lessonsCount: 4,
      },
    ],
  },
};

export const getPricingForGrade = (gradeId: string = 'grade-2'): GradePricing => {
  return GRADE_PRICING[gradeId] || GRADE_PRICING['grade-2'];
};

// Flattened list across all grades for global lookups
export const ALL_PRICING_ITEMS: PricingItem[] = Object.values(GRADE_PRICING).flatMap(
  g => g.individualItems
);

// Backward compatibility defaults (Grade 2)
export const INDIVIDUAL_ITEMS: PricingItem[] = GRADE_PRICING['grade-2'].individualItems;
export const FULL_TERM_PLAN: FullTermPlan = GRADE_PRICING['grade-2'].fullTermPlan;

export const getItemById = (id: string, gradeId?: string): PricingItem => {
  if (gradeId && GRADE_PRICING[gradeId]) {
    const item = GRADE_PRICING[gradeId].individualItems.find(i => i.id === id);
    if (item) return item;
  }
  const match = ALL_PRICING_ITEMS.find(item => item.id === id);
  return match || INDIVIDUAL_ITEMS[0];
};
