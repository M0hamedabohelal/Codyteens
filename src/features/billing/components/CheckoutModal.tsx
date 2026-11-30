'use client';

import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { useNotifications } from '@/shared/context';
import { useAuth } from '@/features/auth';
import { useOptionalProgress } from '@/features/progress';
import {
  PricingItem,
  PROGRAMMING_PRICING_ITEMS,
  PROGRAMMING_PRICING,
  ALL_PRICING_ITEMS,
} from '@/features/billing/data/pricingPlans';
import { usePricing } from '@/features/billing/model/PricingContext';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import {
  DEFAULT_ACCESS_CONTROL_POLICY,
  getTrackAccessOverride,
  getUnitAccessOverride,
  isUnitEffectiveTermLocked,
} from '@/lib/accessControl';
import {
  X,
  Smartphone,
  Send,
  Ticket,
  CreditCard,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Lock,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  Layers,
  Crown
} from 'lucide-react';

export interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlan?: 'unit' | 'term' | 'bundle' | 'term-1' | 'term-2';
  initialUnitId?: string;
  initialUnitIds?: string[];
  gradeId?: string;
  customTitle?: string;
  customPrice?: number;
  onSuccess?: (planTitle: string) => void;
  onNavigate?: (path: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  initialPlan = 'term',
  initialUnitId = 'unit-1',
  initialUnitIds,
  gradeId,
  customTitle,
  customPrice,
  onSuccess,
  onNavigate
}) => {
  const { user, updateUser, refreshSession } = useAuth();
  const { addNotification } = useNotifications();
  const progressCtx = useOptionalProgress();
  const setSubscription = progressCtx?.setSubscription;
  const {
    gradePricingFor,
    itemById,
    activeSemester,
    isTerm2Locked,
    accessPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
  } = usePricing();

  const activeGradeId = gradeId || user?.gradeId || 'grade-2';
  const gradePricing = gradePricingFor(activeGradeId);

  const isCheckoutItemDisabled = (item: { id: string; semesterId?: string }) => {
    const unitOverride = getUnitAccessOverride(accessPolicy, item.id);
    if (unitOverride.mode === 'locked') return true;
    return isUnitEffectiveTermLocked(
      { id: item.id, gradeId: activeGradeId, semesterId: item.semesterId },
      activeSemester,
      accessPolicy
    );
  };

  // Resolve the initial multi-selection: filter out locked Grade 1 Term 2 or admin-locked items
  const resolveInitialIds = (): string[] => {
    const wanted = initialUnitIds && initialUnitIds.length > 0 ? initialUnitIds : [initialUnitId];
    const valid = wanted.filter((id): id is string => {
      if (!id) return false;
      const gradeItem = gradePricing.individualItems.find(i => i.id === id);
      if (gradeItem) {
        return !isCheckoutItemDisabled(gradeItem);
      }
      return ALL_PRICING_ITEMS.some(i => i.id === id);
    });
    const fallbackItem = gradePricing.individualItems.find(
      i => !isCheckoutItemDisabled(i)
    );
    return valid.length > 0
      ? Array.from(new Set(valid))
      : [fallbackItem?.id || initialUnitId || 'unit-1'];
  };

  const isTermLike = initialPlan === 'term' || initialPlan === 'bundle' || initialPlan === 'term-1' || initialPlan === 'term-2';
  const [selectedPlan, setSelectedPlan] = useState<'unit' | 'term'>(isTermLike ? 'term' : 'unit');
  const [selectedUnits, setSelectedUnits] = useState<string[]>(resolveInitialIds);
  const [activeTab, setActiveTab] = useState<'wallets' | 'instapay' | 'code' | 'fawry'>('wallets');

  const [copiedType, setCopiedType] = useState<string | null>(null);

  // Voucher / Code State
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const initialUnitIdsKey = (initialUnitIds || []).join('|');
  const wasOpenRef = useRef(false);

  // Sync initialPlan & selection when modal opens without wiping out live/success state on parent re-renders
  useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      return;
    }
    if (wasOpenRef.current) {
      return;
    }
    wasOpenRef.current = true;
    setSelectedPlan(isTermLike ? 'term' : 'unit');
    setSelectedUnits(resolveInitialIds());
    setIsSuccess(false);
    setVoucherError(null);
    setVoucherCode('');
    setCopiedType(null);
  }, [isOpen, initialPlan, initialUnitId, initialUnitIdsKey, activeGradeId]);

  if (!isOpen) return null;

  const toggleUnit = (id: string) => {
    setSelectedUnits(prev =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter(x => x !== id) : prev) : [...prev, id]
    );
  };

  const selectedItems: PricingItem[] = (() => {
    const picks = selectedUnits
      .map(id => itemById(id, activeGradeId) || ALL_PRICING_ITEMS.find(i => i.id === id))
      .filter((i): i is PricingItem => !!i);
    return picks.length > 0 ? picks : [itemById(gradePricing.individualItems[0]?.id, activeGradeId) || gradePricing.individualItems[0]].filter(Boolean) as PricingItem[];
  })();
  const unitTotal = selectedItems.reduce((sum, i) => sum + i.price, 0);

  const getPlanInfo = () => {
    if (customPrice !== undefined && customTitle) {
      return { price: customPrice, title: customTitle };
    }
    if (initialPlan === 'term-1' && gradePricing.term1Plan) {
      return { price: gradePricing.term1Plan.price, title: gradePricing.term1Plan.name };
    }
    if (initialPlan === 'term-2' && gradePricing.term2Plan && !isTerm2Locked) {
      return { price: gradePricing.term2Plan.price, title: gradePricing.term2Plan.name };
    }
    if (initialPlan === 'term-2' && isTerm2Locked && gradePricing.term1Plan) {
      return { price: gradePricing.term1Plan.price, title: gradePricing.term1Plan.name };
    }
    if (initialPlan === 'bundle') {
      return { price: PROGRAMMING_PRICING.bundlePlan.price, title: PROGRAMMING_PRICING.bundlePlan.name };
    }
    return { price: gradePricing.fullTermPlan.price, title: gradePricing.fullTermPlan.name };
  };

  const planInfo = getPlanInfo();
  const currentPrice = selectedPlan === 'term' ? planInfo.price : unitTotal;
  const currentPlanTitle =
    selectedPlan === 'term'
      ? planInfo.title
      : `${selectedItems.map(i => i.shortName).join(' + ')} (${unitTotal} ج.م)`;

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2500);
  };

  const handleVoucherRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    setVoucherError(null);

    const cleanCode = voucherCode.trim().toUpperCase();
    if (!cleanCode) {
      setVoucherError('يرجى كتابة كود الشحن أو كود السنتر.');
      return;
    }

    if (cleanCode.length < 5) {
      setVoucherError('كود الشحن المدخل غير مكتمل (يجب أن يكون 5 خانات على الأقل).');
      return;
    }

    setVoucherLoading(true);

    try {
      const res = await fetch('/api/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          action: 'redeem',
          code: cleanCode,
          plan: selectedPlan,
          unitId: selectedItems[0]?.id,
          unitIds: selectedUnits,
        }),
      });

      const data = await res.json();
      setVoucherLoading(false);

      if (!res.ok) {
        setVoucherError(data.message || 'كود الشحن المدخل غير صالح أو منتهي الصلاحية.');
        return;
      }

      // Show confirmation immediately without blocking on background session refresh
      if (data.user) {
        updateUser(data.user);
      }
      if (setSubscription && data.user) {
        setSubscription(data.user.subscriptionType || 'term', data.user.subscribedUnitIds || []);
      }

      setSuccessMessage(`تم التحقق بنجاح من الكود الأكاديمي (${cleanCode})! تم تفعيل "${currentPlanTitle}" لحسابك.`);
      setIsSuccess(true);

      void refreshSession().catch(() => {});

      // Fire confetti celebration
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // ignore
      }

      // Add system notification
      addNotification({
        title: 'تم تفعيل الاشتراك بنجاح!',
        message: `تم تفعيل ${currentPlanTitle} لحسابك بواسطة كود الشحن. جميع المواد والميزات متاحة الآن.`,
        type: 'achievement',
        link: selectedItems[0]?.category === 'practical' ? '/programming' : '/curriculum'
      });

      if (onSuccess) {
        onSuccess(currentPlanTitle);
      }
    } catch {
      setVoucherLoading(false);
      setVoucherError('تعذر الاتصال بالخادم للتحقق من الكود. يرجى المحاولة مرة أخرى.');
    }
  };

  const handleWhatsAppConfirm = () => {
    // Notify student that order is pending confirmation (not activated before verification)
    addNotification({
      title: '⏳ تم تسجيل طلب التحويل',
      message: 'تم إرسال بيانات التحويل بنجاح. سيتم مراجعة الإيصال وتفعيل الحساب بعد التحقق من المشرف.',
      type: 'system'
    });

    const studentName = user?.name || 'طالب';
    const message = encodeURIComponent(
      `السلام عليكم، أنا ${studentName}، قمت بتحويل مبلغ ${currentPrice} ج.م للاشتراك في "${currentPlanTitle}" عبر منصة CodyTeens التعليمية، وأرفق لكم إيصال التحويل لتفعيل حسابي.`
    );
    const whatsappUrl = `https://wa.me/201023456789?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0F172A]/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-center">
        <div
          className="w-full max-w-xl transform overflow-hidden rounded-[24px] bg-[var(--surface)] text-right align-middle shadow-2xl transition-all border border-[var(--line)] animate-fade-in relative text-[var(--ink)]"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-[var(--line)] bg-[var(--bg-alt)]/60">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center font-bold">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold font-heading text-[var(--ink)] leading-tight">
                  إتمام الاشتراك وتأكيد الدفع
                </h3>
                <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                  طرق دفع سهلة مع تفعيل الحساب بعد مراجعة المشرف أو عبر كود السنتر
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-5 sm:p-6 space-y-5">
            {isSuccess ? (
              /* Success Celebration State */
              <div className="text-center py-6 space-y-4 animate-fade-in">
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-xl font-black text-[var(--ink)]">
                    مبروك! تم تفعيل اشتراكك بنجاح
                  </h4>
                  <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-md mx-auto leading-relaxed">
                    {successMessage}
                  </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
                  <button
                    onClick={() => {
                      onClose();
                      if (onNavigate) {
                        onNavigate(selectedItems[0]?.category === 'practical' ? '/programming' : '/curriculum');
                      }
                    }}
                    className="px-6 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>الانتقال للمنهج الدراسي</span>
                    <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
                  </button>
                  <button
                    onClick={() => {
                      onClose();
                      if (onNavigate) onNavigate('/dashboard');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[var(--bg-alt)] text-[var(--ink)] hover:bg-[var(--line)] font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    لوحة التحكم
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* 1. Plan Selector Pills */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[var(--ink-muted)]">
                    الخطة المختارة:
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Full Term Plan Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedPlan('term')}
                      className={`relative p-3 rounded-xl border text-right transition-all cursor-pointer flex flex-col justify-between ${
                        selectedPlan === 'term'
                          ? 'border-[var(--primary)] bg-[var(--primary-soft)]/50 text-[var(--ink)] ring-2 ring-[var(--primary)]/20'
                          : 'border-[var(--line)] hover:border-[var(--primary)]/40 bg-[var(--surface)] text-[var(--ink-muted)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-xs font-bold flex items-center gap-1">
                          <Crown className="w-3.5 h-3.5 text-[var(--primary)]" />
                          {!gradePricing.hasTerms
                            ? 'باقة المنهج كاملاً'
                            : initialPlan === 'term-1'
                            ? 'باقة الترم الأول'
                            : initialPlan === 'bundle'
                            ? 'الباقة البرمجية الشاملة'
                            : 'باقة العام كاملاً'}
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-[var(--primary)] text-white">
                          {gradePricing.fullTermPlan.discountPercentage ? `وفر ${gradePricing.fullTermPlan.discountPercentage}` : 'الأوفر'}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-black text-[var(--primary)]">
                          {planInfo.price}
                        </span>
                        <span className="text-[11px] font-bold text-[var(--ink-muted)]">
                          {!gradePricing.hasTerms
                            ? 'ج.م / المنهج كاملاً'
                            : initialPlan === 'term-1'
                            ? 'ج.م / الترم الأول'
                            : initialPlan === 'bundle'
                            ? 'ج.م / اشتراك شامل'
                            : 'ج.م / العام كاملاً'}
                        </span>
                      </div>
                    </button>

                    {/* Unit / Track Plan Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedPlan('unit')}
                      className={`p-3 rounded-xl border text-right transition-all cursor-pointer flex flex-col justify-between ${
                        selectedPlan === 'unit'
                          ? 'border-[var(--primary)] bg-[var(--primary-soft)]/50 text-[var(--ink)] ring-2 ring-[var(--primary)]/20'
                          : 'border-[var(--line)] hover:border-[var(--primary)]/40 bg-[var(--surface)] text-[var(--ink-muted)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-xs font-bold flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                          بالوحدة / المسار
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-black text-[var(--ink)]">
                          {selectedItems.length > 1 ? unitTotal : selectedItems[0]?.price}
                        </span>
                        <span className="text-[11px] font-bold text-[var(--ink-muted)]">
                          ج.م ({selectedItems.length > 1 ? `${selectedItems.length} عناصر مختارة` : selectedItems[0]?.shortName.split(':')[0]})
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* If Unit Plan, show multi-select checklist of units & programming tracks */}
                {selectedPlan === 'unit' && (
                  <div className="p-3.5 rounded-xl bg-[var(--bg-alt)]/60 border border-[var(--line)] space-y-2.5 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-[var(--ink)]">
                        اختر ما تريد تفعيله — يمكنك تحديد أكثر من عنصر:
                      </label>
                      <span className="px-2 py-0.5 rounded text-[11px] font-black bg-[var(--primary)] text-white">
                        {unitTotal} ج.م
                      </span>
                    </div>

                    <div className="space-y-1.5 max-h-56 overflow-y-auto pl-1">
                      <p className="text-[10px] font-bold text-[var(--ink-muted)] pt-1">
                        الوحدات الدراسية — {gradePricing.perUnitPrice} ج.م للوحدة:
                      </p>
                      {gradePricing.individualItems.filter(u => u.category === 'theoretical').map(u => {
                        const adminLocked = getUnitAccessOverride(accessPolicy, u.id).mode === 'locked';
                        const freePreview = getUnitAccessOverride(accessPolicy, u.id).mode === 'free_preview';
                        const termLocked = isUnitEffectiveTermLocked(
                          { id: u.id, gradeId: activeGradeId, semesterId: u.semesterId },
                          activeSemester,
                          accessPolicy
                        );
                        const disabled = adminLocked || termLocked;
                        const checked = !disabled && selectedUnits.includes(u.id);
                        return (
                          <button
                            key={u.id}
                            type="button"
                            disabled={disabled}
                            onClick={() => { if (!disabled) toggleUnit(u.id); }}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border text-right transition-all ${
                              disabled
                                ? 'border-dashed border-[var(--line)] bg-[var(--bg-alt)]/40 opacity-65 cursor-not-allowed'
                                : checked
                                ? 'border-[var(--primary)] bg-[var(--surface)] ring-1 ring-[var(--primary)]/20 cursor-pointer'
                                : 'border-[var(--line)] bg-transparent hover:border-[var(--primary)]/40 cursor-pointer'
                            }`}
                          >
                            {disabled ? (
                              <Lock className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                            ) : (
                              <span className={`w-4 h-4 rounded-md border-2 shrink-0 flex items-center justify-center transition-colors ${checked ? 'bg-[var(--primary)] border-[var(--primary)]' : 'border-[var(--line)] bg-transparent'}`}>
                                {checked && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
                              </span>
                            )}
                            <span className="text-xs text-[var(--ink)] truncate flex-1">{u.shortName}</span>
                            {adminLocked ? (
                              <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 shrink-0">مغلق من الإدارة</span>
                            ) : termLocked ? (
                              <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 shrink-0">مغلق — الترم الثاني</span>
                            ) : freePreview ? (
                              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">مفتوح مجاناً</span>
                            ) : (
                              <span className="text-xs font-bold text-[var(--primary)] shrink-0">{u.price} ج.م</span>
                            )}
                          </button>
                        );
                      })}

                      <p className="text-[10px] font-bold text-[var(--ink-muted)] pt-2">
                        مسارات لغات البرمجة (مستقلة):
                      </p>
                      {PROGRAMMING_PRICING_ITEMS.map(u => {
                        const trackMeta = PROGRAMMING_PRICING.tracks.find(t => t.id === u.id);
                        const langData = trackMeta
                          ? mockProgrammingLanguages.find(l => l.id === trackMeta.languageId)
                          : undefined;
                        const trackReady = (langData?.topics.length ?? 0) > 0;
                        const adminLocked = trackMeta
                          ? getTrackAccessOverride(accessPolicy, trackMeta.languageId).mode === 'locked'
                          : false;
                        const freePreview = trackMeta
                          ? getTrackAccessOverride(accessPolicy, trackMeta.languageId).mode === 'free_preview'
                          : false;
                        const disabled = !trackReady || adminLocked;
                        const checked = !disabled && selectedUnits.includes(u.id);
                        return (
                          <button
                            key={u.id}
                            type="button"
                            disabled={disabled}
                            onClick={() => { if (!disabled) toggleUnit(u.id); }}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border text-right transition-all ${
                              disabled
                                ? 'border-dashed border-[var(--line)] bg-[var(--bg-alt)]/40 opacity-65 cursor-not-allowed'
                                : checked
                                ? 'border-[var(--primary)] bg-[var(--surface)] ring-1 ring-[var(--primary)]/20 cursor-pointer'
                                : 'border-[var(--line)] bg-transparent hover:border-[var(--primary)]/40 cursor-pointer'
                            }`}
                          >
                            {disabled ? (
                              <Lock className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                            ) : (
                              <span className={`w-4 h-4 rounded-md border-2 shrink-0 flex items-center justify-center transition-colors ${checked ? 'bg-[var(--primary)] border-[var(--primary)]' : 'border-[var(--line)] bg-transparent'}`}>
                                {checked && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
                              </span>
                            )}
                            <span className="text-xs text-[var(--ink)] truncate flex-1">{u.shortName}</span>
                            {adminLocked ? (
                              <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 shrink-0">مغلق من الإدارة</span>
                            ) : !trackReady ? (
                              <span className="text-[10px] font-bold text-[var(--gold)] shrink-0">قريباً</span>
                            ) : freePreview ? (
                              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">مفتوح مجاناً</span>
                            ) : (
                              <span className="text-xs font-bold text-[var(--primary)] shrink-0">{u.price} ج.م</span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed pr-1">
                      {selectedItems.length === 1
                        ? selectedItems[0].description
                        : `تم اختيار ${selectedItems.length} عناصر بإجمالي ${unitTotal} ج.م — سيتم تفعيلها جميعاً بعد تأكيد الدفع.`}
                    </p>
                  </div>
                )}

                {/* 2. Payment Method Navigation Tabs */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-[var(--ink-muted)]">
                      اختر وسيلة الدفع:
                    </label>
                    <span className="text-xs font-bold text-[var(--primary)]">
                      المبلغ المطلوب: <strong>{currentPrice} ج.م</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-[var(--bg-alt)] text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setActiveTab('wallets')}
                      className={`py-2 px-1 rounded-lg text-center transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1 ${
                        activeTab === 'wallets'
                          ? 'bg-[var(--surface)] text-[var(--primary)] shadow-2xs'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5 shrink-0" />
                      <span>فودافون كاش</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('instapay')}
                      className={`py-2 px-1 rounded-lg text-center transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1 ${
                        activeTab === 'instapay'
                          ? 'bg-[var(--surface)] text-[var(--primary)] shadow-2xs'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <Send className="w-3.5 h-3.5 shrink-0" />
                      <span>إنستاباي</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('code')}
                      className={`py-2 px-1 rounded-lg text-center transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1 ${
                        activeTab === 'code'
                          ? 'bg-[var(--surface)] text-[var(--primary)] shadow-2xs'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <Ticket className="w-3.5 h-3.5 shrink-0" />
                      <span>كود السنتر</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('fawry')}
                      className={`py-2 px-1 rounded-lg text-center transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1 ${
                        activeTab === 'fawry'
                          ? 'bg-[var(--surface)] text-[var(--primary)] shadow-2xs'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5 shrink-0" />
                      <span>فوري / فيزا</span>
                      <span className="text-[9px] px-1 py-0.2 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold">قريباً</span>
                    </button>
                  </div>
                </div>

                {/* 3. Tab Body */}
                <div className="p-4 rounded-xl border border-[var(--line)] bg-[var(--bg-alt)]/50 space-y-3.5">
                  {/* TAB 1: VODAFONE CASH & WALLETS */}
                  {activeTab === 'wallets' && (
                    <div className="space-y-3 animate-fade-in">
                      <div className="flex items-center justify-between bg-[var(--surface)] p-3 rounded-lg border border-[var(--line)]">
                        <div>
                          <p className="text-[11px] text-[var(--ink-muted)]">
                            رقم المحفظة الإلكترونية (فودافون كاش / أورنج / وي / اتصالات):
                          </p>
                          <p className="text-base sm:text-lg font-mono font-black text-[var(--ink)] tracking-wider dir-ltr text-right mt-0.5">
                            010 2345 6789
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard('01023456789', 'wallet')}
                          className="px-3 py-1.5 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] hover:opacity-90 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          {copiedType === 'wallet' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span>تم النسخ!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>نسخ</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="space-y-1.5 text-xs text-[var(--ink-muted)] leading-relaxed pr-1">
                        <p className="flex items-start gap-1.5">
                          <span className="w-4 h-4 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            1
                          </span>
                          <span>حوّل مبلغ <strong className="text-[var(--ink)]">{currentPrice} ج.م</strong> إلى رقم المحفظة عبر خدمة تحويل الأموال.</span>
                        </p>
                        <p className="flex items-start gap-1.5">
                          <span className="w-4 h-4 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            2
                          </span>
                          <span>التقط لقطة شاشة (Screenshot) لرسالة تأكيد التحويل.</span>
                        </p>
                        <p className="flex items-start gap-1.5">
                          <span className="w-4 h-4 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            3
                          </span>
                          <span>اضغط على الزر بالأسفل لإرسال الإيصال على واتساب لتفعيل حسابك خلال 5 دقائق.</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleWhatsAppConfirm}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#12B76A] hover:bg-[#0E9355] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4 rtl:rotate-180" />
                        <span>إرسال إيصال التحويل عبر واتساب (تفعيل فوري)</span>
                      </button>
                    </div>
                  )}

                  {/* TAB 2: INSTAPAY */}
                  {activeTab === 'instapay' && (
                    <div className="space-y-3 animate-fade-in">
                      <div className="flex items-center justify-between bg-[var(--surface)] p-3 rounded-lg border border-[var(--line)]">
                        <div>
                          <p className="text-[11px] text-[var(--ink-muted)]">
                            عنوان الدفع اللحظي (InstaPay IPA):
                          </p>
                          <p className="text-base sm:text-lg font-mono font-black text-[var(--ink)] tracking-wider dir-ltr text-right mt-0.5">
                            codyteens@instapay
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard('codyteens@instapay', 'instapay')}
                          className="px-3 py-1.5 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] hover:opacity-90 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          {copiedType === 'instapay' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span>تم النسخ!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>نسخ المعرف</span>
                            </>
                          )}
                        </button>
                      </div>

                      <p className="text-xs text-[var(--ink-muted)] leading-relaxed pr-1">
                        افتح تطبيق إنستاباي، اختر إرسال نقود بواسطة عنوان الدفع اللحظي، حوّل مبلغ{' '}
                        <strong className="text-[var(--ink)]">{currentPrice} ج.م</strong>، ثم أرسل الإشعار عبر واتساب للتفعيل المباشر.
                      </p>

                      <button
                        type="button"
                        onClick={handleWhatsAppConfirm}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#12B76A] hover:bg-[#0E9355] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4 rtl:rotate-180" />
                        <span>تأكيد التحويل عبر واتساب</span>
                      </button>
                    </div>
                  )}

                  {/* TAB 3: CENTER / PREPAID CODE */}
                  {activeTab === 'code' && (
                    <form onSubmit={handleVoucherRedeem} className="space-y-3 animate-fade-in">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[var(--ink)]">
                          أدخل كود الشحن المطبوع على كارت السنتر:
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={voucherCode}
                            onChange={e => setVoucherCode(e.target.value)}
                            placeholder="مثال: CW-2026-XXXX أو STUDENT2026"
                            className="w-full p-2.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-sm font-mono uppercase text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none focus:border-[var(--primary)] tracking-wider"
                          />
                        </div>
                        <p className="text-[11px] text-[var(--ink-muted)]">
                          * يمكنك الحصول على كروت الشحن والأكواد الأكاديمية من السناتر والمكتبات المعتمدة، أو التواصل عبر واتساب لتأكيد تفعيل الاشتراك.
                        </p>
                      </div>

                      {voucherError && (
                        <div className="flex items-center gap-1.5 p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{voucherError}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={voucherLoading}
                        className="w-full py-2.5 px-4 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                      >
                        {voucherLoading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>جارٍ التحقق وتفعيل الكود...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            <span>تفعيل الاشتراك بالكود فوراً</span>
                          </>
                        )}
                      </button>
                    </form>
                  )}

                  {/* TAB 4: FAWRY & CARD */}
                  {activeTab === 'fawry' && (
                    <div className="space-y-3 animate-fade-in text-center p-5 bg-[var(--surface)] rounded-lg border border-[var(--line)]">
                      <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <h4 className="text-sm font-bold text-[var(--ink)]">
                        بوابات الدفع الإلكتروني (قيد الربط والتجهيز)
                      </h4>
                      <p className="text-xs text-[var(--ink-muted)] leading-relaxed max-w-md mx-auto">
                        يجري حالياً إنهاء الربط المصرفي الرسمي للبوابات الإلكترونية وماكينات فوري وبطاقات ميزة وفيزا. في هذه الأثناء، يمكنك تفعيل حسابك فوراً عبر:
                      </p>
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-1 text-xs">
                        <button
                          type="button"
                          onClick={() => setActiveTab('instapay')}
                          className="px-3 py-1.5 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] font-bold hover:opacity-90 transition-colors cursor-pointer"
                        >
                          تحويل إنستاباي / محفظة
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('code')}
                          className="px-3 py-1.5 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] font-bold hover:opacity-90 transition-colors cursor-pointer"
                        >
                          كود شحن السنتر
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Notes */}
                <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)] pt-1">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary)]" />
                    ضمان استرداد كامل خلال 48 ساعة في حال عدم الرضا
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="hover:underline cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
