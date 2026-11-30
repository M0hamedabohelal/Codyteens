'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Ticket,
  Plus,
  Download,
  Copy,
  Check,
  Power,
  Loader2,
  RefreshCw,
  CreditCard,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';

interface VoucherItem {
  code: string;
  plan: 'unit' | 'term';
  gradeId: string | null;
  unitIds: string[];
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  createdAt: number;
}

interface GatewayStatus {
  paymobEnabled: boolean;
  fawryEnabled: boolean;
  anyOnlineGatewayEnabled: boolean;
}

const ITEM_NAMES: Record<string, string> = Object.fromEntries(
  Object.values(GRADE_PRICING).flatMap(g => g.individualItems.map(i => [i.id, i.shortName]))
);

export const AdminVouchersPage: React.FC = () => {
  const [vouchers, setVouchers] = useState<VoucherItem[]>([]);
  const [gateway, setGateway] = useState<GatewayStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [togglingCode, setTogglingCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Batch generator state
  const [count, setCount] = useState('5');
  const [prefix, setPrefix] = useState('CODY');
  const [plan, setPlan] = useState<'term' | 'unit'>('term');
  const [gradeId, setGradeId] = useState<'all' | 'grade-1' | 'grade-2'>('grade-2');
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [maxUses, setMaxUses] = useState('1');
  const [recentCodes, setRecentCodes] = useState<string[]>([]);

  // Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled' | 'exhausted'>('all');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [vRes, gRes] = await Promise.all([
        fetch('/api/admin/vouchers', { credentials: 'same-origin', cache: 'no-store' }),
        fetch('/api/payments/orders', { credentials: 'same-origin', cache: 'no-store' }),
      ]);
      if (!vRes.ok) throw new Error('failed_vouchers');
      const vData = await vRes.json();
      setVouchers(vData.vouchers || []);
      if (gRes.ok) {
        setGateway(await gRes.json());
      }
    } catch {
      setError('تعذر تحميل قائمة أكواد الشحن.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const gradeItems = useMemo(() => {
    if (gradeId === 'all') {
      return Object.values(GRADE_PRICING).flatMap(g => g.individualItems);
    }
    return GRADE_PRICING[gradeId]?.individualItems || [];
  }, [gradeId]);

  const toggleSelectedUnit = (id: string) => {
    setSelectedUnits(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch('/api/admin/vouchers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          count: Number(count),
          prefix,
          plan,
          gradeId: gradeId === 'all' ? null : gradeId,
          unitIds: plan === 'unit' ? selectedUnits : [],
          maxUses: Number(maxUses),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'تعذر إنشاء الأكواد.');
        return;
      }

      const created: VoucherItem[] = data.vouchers || [];
      setRecentCodes(created.map(v => v.code));
      setVouchers(prev => [...created, ...prev]);
      setNotice(`تم توليد ${created.length} كود شحن عشوائي بنجاح.`);
    } catch {
      setError('حدث خطأ أثناء الاتصال بالخادم لتوليد الأكواد.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (voucher: VoucherItem) => {
    setTogglingCode(voucher.code);
    setError(null);
    try {
      const res = await fetch('/api/admin/vouchers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ code: voucher.code, isActive: !voucher.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'تعذر تحديث حالة الكود.');
        return;
      }
      setVouchers(prev => prev.map(v => (v.code === voucher.code ? data.voucher : v)));
    } catch {
      setError('تعذر الاتصال بالخادم لتعديل حالة الكود.');
    } finally {
      setTogglingCode(null);
    }
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const filteredVouchers = useMemo(() => {
    const q = search.trim().toUpperCase();
    return vouchers.filter(v => {
      if (q && !v.code.includes(q)) return false;
      if (statusFilter === 'active') return v.isActive && v.usedCount < v.maxUses;
      if (statusFilter === 'disabled') return !v.isActive;
      if (statusFilter === 'exhausted') return v.usedCount >= v.maxUses;
      return true;
    });
  }, [vouchers, search, statusFilter]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Gateway Readiness Banner */}
      <Card padding="md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
                جاهزية بوابات الدفع الإلكتروني (Paymob &amp; Fawry Webhooks)
                <Badge variant={gateway?.anyOnlineGatewayEnabled ? 'success' : 'neutral'} size="sm">
                  {gateway?.anyOnlineGatewayEnabled ? 'متصل' : 'أكواد الشحن مفعّلة'}
                </Badge>
              </h2>
              <p className="text-xs text-[var(--ink-muted)] mt-1">
                نقاط التحقق المشفّرة (<code dir="ltr">/api/webhooks/payments/paymob</code> و
                <code dir="ltr">/api/webhooks/payments/fawry</code>) مفعّلة وتتحقق من HMAC-SHA512 / SHA-256 فور ضبط مفاتيح البيئة.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs font-bold">
            <Badge variant={gateway?.paymobEnabled ? 'success' : 'warning'} size="sm">
              Paymob: {gateway?.paymobEnabled ? 'جاهز' : 'ينتظر PAYMOB_HMAC_SECRET'}
            </Badge>
            <Badge variant={gateway?.fawryEnabled ? 'success' : 'warning'} size="sm">
              Fawry: {gateway?.fawryEnabled ? 'جاهز' : 'ينتظر FAWRY_SECURITY_KEY'}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Batch Generator */}
      <Card padding="lg">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)]">توليد دفعة أكواد شحن جديدة</h3>
              <p className="text-xs text-[var(--ink-muted)]">
                أكواد عشوائية آمنة بتشفير Node crypto لطباعتها أو تسليمها للطلاب
              </p>
            </div>
          </div>
          <a
            href="/api/admin/vouchers?format=csv"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--bg-alt)] text-xs font-bold text-[var(--ink)] transition-colors"
          >
            <Download className="w-4 h-4" />
            تصدير CSV للطباعة
          </a>
        </div>

        <form onSubmit={handleCreateBatch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)] mb-1">عدد الأكواد (1–100)</label>
            <input
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={e => setCount(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-sm font-bold"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)] mb-1">البادئة</label>
            <input
              type="text"
              maxLength={8}
              value={prefix}
              onChange={e => setPrefix(e.target.value)}
              dir="ltr"
              className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-sm font-mono uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)] mb-1">الخطة</label>
            <select
              value={plan}
              onChange={e => setPlan(e.target.value === 'unit' ? 'unit' : 'term')}
              className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-sm font-bold"
            >
              <option value="term">ترم كامل</option>
              <option value="unit">وحدات محددة</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)] mb-1">الصف الدراسي</label>
            <select
              value={gradeId}
              onChange={e => {
                setGradeId(e.target.value as 'all' | 'grade-1' | 'grade-2');
                setSelectedUnits([]);
              }}
              className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-sm font-bold"
            >
              <option value="all">عام (أي صف)</option>
              <option value="grade-1">أولى ثانوي</option>
              <option value="grade-2">ثانية ثانوي</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)] mb-1">أقصى استخدامات للكود</label>
            <input
              type="number"
              min={1}
              max={10000}
              value={maxUses}
              onChange={e => setMaxUses(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-sm font-bold"
              required
            />
          </div>

          {plan === 'unit' && (
            <div className="sm:col-span-2 lg:col-span-5 pt-1">
              <span className="block text-xs font-bold text-[var(--ink-muted)] mb-2">
                حدد الوحدات أو المسارات المقفولة على الكود (تركها فارغة يتيح للطالب اختيار وحدته عند الشحن):
              </span>
              <div className="flex flex-wrap gap-2">
                {gradeItems.map(item => {
                  const active = selectedUnits.includes(item.id);
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => toggleSelectedUnit(item.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                          : 'bg-[var(--bg-alt)] text-[var(--ink)] border-[var(--line)]'
                      }`}
                    >
                      {item.shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="sm:col-span-2 lg:col-span-5 flex items-center justify-end gap-2 pt-2">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={submitting}
              icon={submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            >
              توليد الأكواد الآن
            </Button>
          </div>
        </form>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold">
            {error}
          </div>
        )}

        {notice && (
          <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                {notice}
              </span>
              {recentCodes.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleCopy(recentCodes.join('\n'))}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700 cursor-pointer"
                >
                  نسخ الدفعة كلها
                </button>
              )}
            </div>
            {recentCodes.length > 0 && (
              <div className="flex flex-wrap gap-1.5 font-mono text-[11px]" dir="ltr">
                {recentCodes.map(c => (
                  <span key={c} className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-emerald-300">
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Vouchers Registry Table */}
      <Card padding="lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-2.5" />
            <input
              type="text"
              placeholder="بحث بالكود..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pr-9 pl-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-xs font-bold"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {([
              ['all', 'الكل'],
              ['active', 'نشط'],
              ['disabled', 'معطّل'],
              ['exhausted', 'مكتمل الاستخدام'],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  statusFilter === val
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            ))}

            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              disabled={loading}
              icon={loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            >
              تحديث
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--ink-muted)]">
                <th className="py-2.5 px-3 font-bold">الكود</th>
                <th className="py-2.5 px-3 font-bold">الخطة والصف</th>
                <th className="py-2.5 px-3 font-bold">الاستخدام</th>
                <th className="py-2.5 px-3 font-bold">الحالة</th>
                <th className="py-2.5 px-3 font-bold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {filteredVouchers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--ink-muted)] font-semibold">
                    {loading ? 'جاري تحميل الأكواد...' : 'لا توجد أكواد مطابقة لعوامل التصفية الحالية.'}
                  </td>
                </tr>
              ) : (
                filteredVouchers.map(v => {
                  const exhausted = v.usedCount >= v.maxUses;
                  return (
                    <tr key={v.code} className="hover:bg-[var(--bg-alt)]/50">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[var(--ink)]" dir="ltr">
                            {v.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(v.code)}
                            className="p-1 rounded hover:bg-[var(--bg-alt)] text-[var(--ink-muted)] cursor-pointer"
                            title="نسخ الكود"
                          >
                            {copiedCode === v.code ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={v.plan === 'term' ? 'success' : 'purple'} size="sm">
                            {v.plan === 'term' ? 'ترم كامل' : 'وحدات'}
                          </Badge>
                          <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
                            {v.gradeId === 'grade-1'
                              ? 'أولى ثانوي'
                              : v.gradeId === 'grade-2'
                                ? 'ثانية ثانوي'
                                : 'كل الصفوف'}
                          </span>
                          {v.unitIds.map(id => (
                            <span
                              key={id}
                              className="px-1.5 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)] text-[10px] font-bold"
                            >
                              {ITEM_NAMES[id] || id}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold">
                        {v.usedCount} / {v.maxUses}
                      </td>
                      <td className="py-3 px-3">
                        {!v.isActive ? (
                          <Badge variant="danger" size="sm">معطّل</Badge>
                        ) : exhausted ? (
                          <Badge variant="warning" size="sm">مستنفَد</Badge>
                        ) : (
                          <Badge variant="success" size="sm">نشط</Badge>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          disabled={togglingCode === v.code}
                          onClick={() => handleToggleActive(v)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer ${
                            v.isActive
                              ? 'bg-rose-500/10 text-rose-600 hover:bg-rose-500/20'
                              : 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                          {v.isActive ? 'تعطيل فوري' : 'تفعيل'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
