export interface PricingItem {
  id: string;
  category: 'theoretical' | 'practical';
  name: string;
  shortName: string;
  description: string;
  price: number;
  badge?: string;
  lessonsCount?: number;
}

export const INDIVIDUAL_ITEMS: PricingItem[] = [
  {
    id: 'unit-1',
    category: 'theoretical',
    name: 'الوحدة الأولى: أساسيات نظم المعلومات وتكنولوجيا الاتصالات',
    shortName: 'الوحدة 1: نظم المعلومات',
    description: 'شروحات نواتج التعلم الوزارية، ملخص كتيب المفاهيم PDF، وكويزات الدروس واختبار شامل.',
    price: 75,
    badge: 'منهج نظري',
    lessonsCount: 4
  },
  {
    id: 'unit-2',
    category: 'theoretical',
    name: 'الوحدة الثانية: التفكير الحاسوبي والخوارزميات (Flowcharts & Pseudocode)',
    shortName: 'الوحدة 2: الخوارزميات والتدفق',
    description: 'خرائط التدفق والرموز القياسية، بناء الكود الزائف، تتبع الأخطاء المنطقية، واختبار شامل.',
    price: 75,
    badge: 'منهج نظري',
    lessonsCount: 4
  },
  {
    id: 'unit-3',
    category: 'theoretical',
    name: 'الوحدة الثالثة: تصميم وإدارة قواعد البيانات العلائقية (Databases)',
    shortName: 'الوحدة 3: قواعد البيانات',
    description: 'الجداول والسجلات، المفاتيح الأساسية والروابط العلائقية، استعلامات SQL، ونزاهة البيانات.',
    price: 75,
    badge: 'منهج نظري',
    lessonsCount: 4
  },
  {
    id: 'unit-4',
    category: 'theoretical',
    name: 'الوحدة الرابعة: شبكات الحاسب وتطبيقات الإنترنت والذكاء الاصطناعي',
    shortName: 'الوحدة 4: الشبكات والـ AI',
    description: 'تصنيف الشبكات وبروتوكول TCP/IP، الحوسبة السحابية، وتطبيقات الذكاء الاصطناعي والمسؤولية الأخلاقية.',
    price: 75,
    badge: 'منهج نظري',
    lessonsCount: 4
  },
  {
    id: 'track-python',
    category: 'practical',
    name: 'المسار العملي: لغة Python التفاعلية (مع محرر الأكواد الحي)',
    shortName: 'مسار لغة Python العملي',
    description: '5 موضوعات برمجية تفاعلية، محرر كود بايثون متكامل في المتصفح، وتمارين تطبيقية فورية التصحيح.',
    price: 120,
    badge: 'برمجة عملية + محرر كود',
    lessonsCount: 5
  },
  {
    id: 'track-javascript',
    category: 'practical',
    name: 'المسار العملي: لغة JavaScript وتطوير الويب التفاعلي',
    shortName: 'مسار لغة JavaScript للويب',
    description: 'أساسيات جافاسكريبت الحديثة (ES6)، الدوال السهمية، التعامل مع عناصر صفحة الويب ومحرر الأكواد.',
    price: 100,
    badge: 'برمجة عملية + ويب',
    lessonsCount: 3
  }
];

export const FULL_TERM_PLAN = {
  id: 'term-full',
  name: 'باقة الترم بالكامل - VIP',
  price: 290,
  originalPrice: 520, // 75*4 + 120 + 100 = 520 EGP
  discountPercentage: '44%',
  badge: 'الأكثر توفيراً • وفر 44%'
};

export const getItemById = (id: string): PricingItem => {
  return INDIVIDUAL_ITEMS.find(item => item.id === id) || INDIVIDUAL_ITEMS[0];
};

