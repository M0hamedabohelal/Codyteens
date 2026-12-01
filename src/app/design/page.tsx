'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Button,
  Card,
  Badge,
  Input,
  Select,
  Tabs,
  Table,
  Skeleton,
  Switch,
  Avatar,
  Accordion,
} from '@/shared/ui';
import { useTheme } from '@/shared/context';
import {
  Sun,
  Moon,
  Sparkles,
  BookOpen,
  Code2,
  Trophy,
  Check,
  ArrowRight,
} from 'lucide-react';

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('buttons');
  const [switchChecked, setSwitchChecked] = useState(true);
  const [inputText, setInputText] = useState('');
  const [selectValue, setSelectValue] = useState('python');

  const tabs = [
    { id: 'buttons', label: 'الأزرار (Buttons)' },
    { id: 'inputs', label: 'الحقول (Inputs & Select)' },
    { id: 'cards', label: 'البطاقات والوسوم (Cards & Badges)' },
    { id: 'tables', label: 'الجداول (Tables)' },
    { id: 'misc', label: 'متفرقات (Skeleton, Switch, Avatar)' },
  ];

  const tableColumns = [
    { key: 'name', header: 'المادة / المفهوم' },
    { key: 'code', header: 'اللغة' },
    { key: 'status', header: 'الحالة', render: (r: { status: string }) => <Badge variant="success">{r.status}</Badge> },
    { key: 'progress', header: 'النسبة' },
  ];

  const tableData = [
    { id: '1', name: 'أساسيات البرمجة والهياكل', code: 'Python', status: 'مكتمل', progress: '100%' },
    { id: '2', name: 'الجمل الشرطية والمنطقية', code: 'Python', status: 'مكتمل', progress: '100%' },
    { id: '3', name: 'حلقات التكرار (For / While)', code: 'Python', status: 'قيد التعلم', progress: '65%' },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-[1200px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 mb-8 border-b border-[var(--line)]">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link href="/" className="text-xs text-[var(--primary)] hover:underline inline-flex items-center gap-1">
                <ArrowRight className="w-3.5 h-3.5" /> العودة للرئيسية
              </Link>
              <span className="text-xs text-[var(--ink-muted)]">•</span>
              <span className="text-xs text-[var(--ink-muted)]">معرض نظام التصميم (Nile Modern)</span>
            </div>
            <h1 className="text-3xl font-bold font-heading text-[var(--ink)]">
              نظام تصميم «نيل مودرن»
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mt-1">
              لوحة فحص واختبار جميع مكوّنات الواجهة، الألوان، والحالات التفاعلية.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              icon={theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[var(--primary)]" />}
              onClick={toggleTheme}
            >
              الوضع: {theme === 'dark' ? 'داكن' : 'فاتح'}
            </Button>
          </div>
        </div>

        {/* Color Palette Tokens */}
        <section className="mb-12">
          <h2 className="text-lg font-bold font-heading mb-4 text-[var(--ink)]">
            لوحة الألوان الأساسية (Tokens)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--line)] text-center">
              <div className="h-8 rounded-lg bg-[var(--bg)] border border-[var(--line)] mb-2" />
              <span className="text-xs font-semibold block text-[var(--ink)]">bg</span>
              <span className="text-[10px] text-[var(--ink-muted)] font-mono">#FAF6EF</span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-center">
              <div className="h-8 rounded-lg bg-[var(--surface)] border border-[var(--line)] mb-2" />
              <span className="text-xs font-semibold block text-[var(--ink)]">surface</span>
              <span className="text-[10px] text-[var(--ink-muted)] font-mono">#FFFFFF</span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-center">
              <div className="h-8 rounded-lg bg-[var(--primary)] mb-2" />
              <span className="text-xs font-semibold block text-[var(--ink)]">primary</span>
              <span className="text-[10px] text-[var(--ink-muted)] font-mono">#0E5E4E</span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-center">
              <div className="h-8 rounded-lg bg-[var(--accent)] mb-2" />
              <span className="text-xs font-semibold block text-[var(--ink)]">accent</span>
              <span className="text-[10px] text-[var(--ink-muted)] font-mono">#C96442</span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-center">
              <div className="h-8 rounded-lg bg-amber-500 mb-2" />
              <span className="text-xs font-semibold block text-[var(--ink)]">gold</span>
              <span className="text-[10px] text-[var(--ink-muted)] font-mono">#C98F2B</span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-center">
              <div className="h-8 rounded-lg bg-[var(--line)] mb-2" />
              <span className="text-xs font-semibold block text-[var(--ink)]">line</span>
              <span className="text-[10px] text-[var(--ink-muted)] font-mono">#E5DED2</span>
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} className="mb-8" />

        {/* Tab 1: Buttons */}
        {activeTab === 'buttons' && (
          <section className="space-y-8">
            <Card padding="lg">
              <h3 className="text-base font-bold font-heading mb-4 text-[var(--ink)]">
                أنواع الأزرار (Button Variants)
              </h3>
              <div className="flex flex-wrap gap-3 items-center">
                <Button variant="primary">زر رئيسي (Primary)</Button>
                <Button variant="secondary">زر ثانوي (Secondary)</Button>
                <Button variant="outline">إطار (Outline)</Button>
                <Button variant="ghost">شفاف (Ghost)</Button>
                <Button variant="danger">تنبيه / خطأ (Danger)</Button>
                <Button variant="accent">طيني (Accent)</Button>
                <Button variant="primary" loading>جاري التحميل...</Button>
                <Button variant="primary" disabled>معطّل (Disabled)</Button>
              </div>
            </Card>

            <Card padding="lg">
              <h3 className="text-base font-bold font-heading mb-4 text-[var(--ink)]">
                مقاسات الأزرار (Sizes)
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">صغير (sm - 36px)</Button>
                <Button size="md">متوسط (md - 44px)</Button>
                <Button size="lg">كبير (lg - 52px)</Button>
              </div>
            </Card>
          </section>
        )}

        {/* Tab 2: Inputs */}
        {activeTab === 'inputs' && (
          <section className="space-y-6">
            <Card padding="lg" className="max-w-2xl">
              <h3 className="text-base font-bold font-heading mb-6 text-[var(--ink)]">
                حقول الإدخال والاختيار (Inputs & Select)
              </h3>
              <div className="space-y-5">
                <Input
                  label="الاسم الكامل"
                  placeholder="أحمد مصطفى"
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  helperText="الاسم كما يظهر في شهادات التقدير"
                />

                <Input
                  label="البريد الإلكتروني مع خطأ"
                  placeholder="example@domain.com"
                  defaultValue="invalid-email"
                  error="يرجى إدخال عنوان بريد إلكتروني صالح."
                />

                <Select
                  label="المسار العملي المفضل"
                  options={[
                    { value: 'python', label: 'لغة Python (Python) — المنهج الأساسي' },
                    { value: 'js', label: 'لغة JavaScript (JavaScript)' },
                    { value: 'cpp', label: 'لغة C++ (C++)' },
                  ]}
                  value={selectValue}
                  onChange={e => setSelectValue(e.target.value)}
                  helperText="يمكنك تغيير المسار في أي وقت من لوحة التحكم"
                />
              </div>
            </Card>
          </section>
        )}

        {/* Tab 3: Cards & Badges */}
        {activeTab === 'cards' && (
          <section className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card hoverable padding="lg">
                <div className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mb-4">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h4 className="font-bold font-heading text-lg mb-2">بطاقة تفاعلية (Hoverable)</h4>
                <p className="text-sm text-[var(--ink-muted)]">
                  نصف قطر 24px وظل ناعم يرتفع قليلاً عند تمرير المؤشر.
                </p>
              </Card>

              <Card selected padding="lg">
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mb-4">
                  <Code2 className="w-5 h-5" />
                </div>
                <h4 className="font-bold font-heading text-lg mb-2">بطاقة مختارة (Selected)</h4>
                <p className="text-sm text-[var(--ink-muted)]">
                  حد نيلي 2px يوضح أن هذا العنصر محدد حالياً.
                </p>
              </Card>

              <Card padding="lg">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-[var(--gold)] flex items-center justify-center mb-4">
                  <Trophy className="w-5 h-5" />
                </div>
                <h4 className="font-bold font-heading text-lg mb-2">بطاقة عادية (Static)</h4>
                <p className="text-sm text-[var(--ink-muted)]">
                  سطح ناصع بحدود رقيقة تناسب القراءة والعرض الهادئ.
                </p>
              </Card>
            </div>

            <Card padding="lg">
              <h3 className="text-base font-bold font-heading mb-4 text-[var(--ink)]">
                الوسوم (Badges)
              </h3>
              <div className="flex flex-wrap gap-2.5 items-center">
                <Badge variant="neutral">وسم محايد</Badge>
                <Badge variant="primary" icon={<Check className="w-3 h-3" />}>معتمد وزارياً</Badge>
                <Badge variant="accent">محتوى حصري</Badge>
                <Badge variant="gold" icon={<Sparkles className="w-3 h-3" />}>VIP</Badge>
                <Badge variant="success">تم الإكمال بنجاح</Badge>
                <Badge variant="danger">انتهت الصلاحية</Badge>
              </div>
            </Card>
          </section>
        )}

        {/* Tab 4: Tables */}
        {activeTab === 'tables' && (
          <section className="space-y-6">
            <h3 className="text-base font-bold font-heading mb-2 text-[var(--ink)]">
              الجداول القياسية (Standard Table)
            </h3>
            <Table columns={tableColumns} data={tableData} />
          </section>
        )}

        {/* Tab 5: Misc */}
        {activeTab === 'misc' && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card padding="lg">
              <h3 className="text-base font-bold font-heading mb-4 text-[var(--ink)]">
                الصور الرمزية (Avatars)
              </h3>
              <div className="flex items-center gap-4">
                <Avatar name="أحمد مصطفى" size="sm" />
                <Avatar name="أحمد مصطفى" size="md" />
                <Avatar name="أحمد مصطفى" size="lg" />
              </div>
            </Card>

            <Card padding="lg">
              <h3 className="text-base font-bold font-heading mb-4 text-[var(--ink)]">
                المفاتيح التبديلية (Switch)
              </h3>
              <div className="space-y-3">
                <Switch
                  checked={switchChecked}
                  onChange={setSwitchChecked}
                  label="تفعيل الإشعارات الصوتية للاختبارات"
                />
                <Switch
                  checked={false}
                  onChange={() => {}}
                  disabled
                  label="مفتاح معطل (Disabled)"
                />
              </div>
            </Card>

            <Card padding="lg" className="md:col-span-2">
              <h3 className="text-base font-bold font-heading mb-4 text-[var(--ink)]">
                أشرطة التحميل والهياكل (Skeletons)
              </h3>
              <div className="space-y-3 max-w-md">
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="text" width="100%" />
                <Skeleton variant="rectangular" height={48} />
              </div>
            </Card>
          </section>
        )}
      </div>
    </div>
  );
}
