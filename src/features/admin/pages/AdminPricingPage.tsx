'use client';

/**
 * Admin pricing editor: sets the subscription prices shown to students.
 * Changes persist server-side (.data/store.json) and immediately feed the
 * public pricing page, checkout, and homepage section through /api/pricing.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Save, CheckCircle2, Wallet, Loader2, Tag } from 'lucide-react';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { GRADE_PRICING, type GradePricing } from '@/features/billing/data/pricingPlans';
import { usePricing } from '@/features/billing/model/PricingContext';

interface DraftGrade {
  perUnitPrice: string;
  termPrice: string;
  itemPrices: Record<string, string>;
}

const toDraft = (pricing: GradePricing): DraftGrade => ({
  perUnitPrice: String(pricing.perUnitPrice),
  termPrice: String(pricing.fullTermPlan.price),
  itemPrices: Object.fromEntries(
    pricing.individualItems
      .filter((i) => i.category !== 'theoretical')
      .map((i) => [i.id, String(i.price)]),
  ),
});

export const AdminPricingPage: React.FC = () => {
  const { pricing, refresh } = usePricing();
  const [drafts, setDrafts] = useState<Record<string, DraftGrade>>({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDrafts(Object.fromEntries(Object.entries(pricing).map(([id, p]) => [id, toDraft(p)])));
  }, [pricing]);

  const gradeIds = useMemo(() => Object.keys(GRADE_PRICING), []);

  const updateField = (gradeId: string, field: 'perUnitPrice' | 'termPrice', value: string) => {
    setDrafts((prev) => ({ ...prev, [gradeId]: { ...prev[gradeId], [field]: value } }));
  };

  const updateItem = (gradeId: string, itemId: string, value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [gradeId]: {
        ...prev[gradeId],
        itemPrices: { ...prev[gradeId]?.itemPrices, [itemId]: value },
      },
    }));
  };

  // Live preview of what students will see: original price = sum of items, discount derived from it
  const previewTerm = (gradeId: string) => {
    const draft = drafts[gradeId];
    const base = pricing[gradeId];
    if (!draft || !base) return null;
    const perUnit = Number(draft.perUnitPrice);
    const itemsSum = base.individualItems.reduce((sum, item) => {
      if (item.category === 'theoretical')
        return sum + (Number.isFinite(perUnit) ? perUnit : item.price);
      return sum + (Number(draft.itemPrices[item.id]) || 0);
    }, 0);
    const term = Number(draft.termPrice);
    const discount =
      itemsSum > 0 && Number.isFinite(term)
        ? Math.max(0, Math.round((1 - term / itemsSum) * 100))
        : 0;
    return { itemsSum, discount, term };
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const body: Record<
        string,
        { perUnitPrice: number; termPrice: number; itemPrices: Record<string, number> }
      > = {};
      for (const [gradeId, draft] of Object.entries(drafts)) {
        const perUnit = Number(draft.perUnitPrice);
        const term = Number(draft.termPrice);
        if (!Number.isFinite(perUnit) || perUnit < 0 || !Number.isFinite(term) || term < 0) {
          throw new Error('يرجى إدخال أسعار صحيحة (أرقام موجبة) لجميع الحقول.');
        }
        const itemPrices: Record<string, number> = {};
        for (const [itemId, raw] of Object.entries(draft.itemPrices)) {
          const price = Number(raw);
          if (!Number.isFinite(price) || price < 0) {
            throw new Error(`سعر غير صالح في أحد المسارات العملية (${itemId}).`);
          }
          itemPrices[itemId] = price;
        }
        body[gradeId] = { perUnitPrice: perUnit, termPrice: term, itemPrices };
      }

      const res = await fetch('/api/admin/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'تعذر حفظ الأسعار. حاول مرة أخرى.');
      }
      await refresh();
      setNotice('تم حفظ الأسعار بنجاح — ظهرت فوراً على صفحة الاشتراكات وصفحة الدفع.');
      setTimeout(() => setNotice(null), 5000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ غير متوقع.');
      setTimeout(() => setError(null), 6000);
    } finally {
      setSaving(false);
    }
  };

  const gradeLabel = (gradeId: string) =>
    gradeId === 'grade-1' ? 'الصف الأول الثانوي' : 'الصف الثاني الثانوي';

  return (
    <div className="space-y-6 animate-fade-in">
      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft">
        <div className="space-y-1">
          <Badge variant="purple" size="sm">
            إدارة الاشتراكات
          </Badge>
          <h1 className="text-2xl font-black text-brand-navy dark:text-white flex items-center gap-2">
            <Wallet className="w-6 h-6 text-brand-primary" />
            أسعار الاشتراكات
          </h1>
          <p className="text-xs sm:text-sm text-textSecondary">
            حدد سعر الوحدة الدراسية والمسارات العملية وباقة الترم الكامل لكل صف — تُطبق فوراً على كل
            صفحات المنصة.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={handleSave}
          disabled={saving || Object.keys(drafts).length === 0}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'جاري الحفظ...' : 'حفظ الأسعار'}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {gradeIds.map((gradeId) => {
          const draft = drafts[gradeId];
          const gradePricing = pricing[gradeId];
          const preview = previewTerm(gradeId);
          if (!draft || !gradePricing) return null;
          const practicalItems = gradePricing.individualItems.filter(
            (i) => i.category !== 'theoretical',
          );
          const hasTerms = gradePricing.hasTerms;

          return (
            <Card
              key={gradeId}
              padding="lg"
              className="border border-brand-border dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-brand-border dark:border-slate-800">
                <h3 className="text-base font-bold text-brand-navy dark:text-white">
                  {gradeLabel(gradeId)}
                </h3>
                {preview && (
                  <Badge variant="success" size="sm">
                    {hasTerms ? 'العام كاملاً' : 'المنهج كاملاً'} ={' '}
                    {Number.isFinite(preview.term) ? preview.term : '—'} ج.م (وفر {preview.discount}
                    %)
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-navy dark:text-white mb-1.5">
                    سعر الوحدة الدراسية (ج.م)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={draft.perUnitPrice}
                    onChange={(e) => updateField(gradeId, 'perUnitPrice', e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-brand-border dark:border-slate-700 text-sm text-brand-navy dark:text-white bg-white dark:bg-slate-800 font-mono"
                    dir="ltr"
                  />
                  <p className="text-[11px] text-textMuted mt-1">
                    يُطبق على جميع الوحدات النظرية بالتساوي
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-navy dark:text-white mb-1.5">
                    {hasTerms
                      ? 'سعر باقة العام كاملاً — الترمين (ج.م)'
                      : 'سعر باقة المنهج كاملاً (ج.م)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={draft.termPrice}
                    onChange={(e) => updateField(gradeId, 'termPrice', e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-brand-border dark:border-slate-700 text-sm text-brand-navy dark:text-white bg-white dark:bg-slate-800 font-mono"
                    dir="ltr"
                  />
                  <p className="text-[11px] text-textMuted mt-1">
                    القيمة قبل الخصم ({preview?.itemsSum ?? 0} ج.م) = مجموع الوحدات
                  </p>
                </div>
              </div>

              {practicalItems.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-brand-navy dark:text-white flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-brand-purple" />
                    المسارات العملية (لكل مسار سعر مستقل)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {practicalItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-brand-border dark:border-slate-700"
                      >
                        <span className="text-xs font-bold text-brand-navy dark:text-white block mb-1.5">
                          {item.name}
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={draft.itemPrices[item.id] ?? ''}
                          onChange={(e) => updateItem(gradeId, item.id, e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-brand-border dark:border-slate-600 text-xs text-brand-navy dark:text-white bg-white dark:bg-slate-800 font-mono"
                          dir="ltr"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};
