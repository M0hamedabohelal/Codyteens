import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import {
  INDIVIDUAL_ITEMS,
  FULL_TERM_PLAN,
  getItemById,
  PricingItem
} from '../../data/pricingPlans';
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
  ExternalLink,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  ChevronDown,
  Layers,
  Crown
} from 'lucide-react';

export interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlan?: 'unit' | 'term';
  initialUnitId?: string;
  onSuccess?: (planTitle: string) => void;
  onNavigate?: (path: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  initialPlan = 'term',
  initialUnitId = 'unit-1',
  onSuccess,
  onNavigate
}) => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();

  const [selectedPlan, setSelectedPlan] = useState<'unit' | 'term'>(initialPlan);
  const [selectedUnit, setSelectedUnit] = useState<string>(initialUnitId);
  const [activeTab, setActiveTab] = useState<'wallets' | 'instapay' | 'code' | 'fawry'>('wallets');

  const [copiedType, setCopiedType] = useState<string | null>(null);

  // Voucher / Code State
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Sync initialPlan & initialUnitId when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedPlan(initialPlan);
      setSelectedUnit(initialUnitId);
      setIsSuccess(false);
      setVoucherError(null);
      setVoucherCode('');
      setCopiedType(null);
    }
  }, [isOpen, initialPlan, initialUnitId]);

  if (!isOpen) return null;

  const selectedItem: PricingItem = getItemById(selectedUnit);
  const currentPrice = selectedPlan === 'term' ? FULL_TERM_PLAN.price : selectedItem.price;
  const currentPlanTitle =
    selectedPlan === 'term'
      ? FULL_TERM_PLAN.name
      : `${selectedItem.shortName} (${selectedItem.price} ج.م)`;

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2500);
  };

  const handleVoucherRedeem = (e: React.FormEvent) => {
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

    // Valid demo vouchers for testing (T0.1)
    const VALID_TEST_VOUCHERS = ['STUDENT2026', 'MOTAFAWWEQ2026', 'CODEWAY-VIP', 'DEMO-2026', 'THANWEYA-2026'];

    setTimeout(() => {
      setVoucherLoading(false);

      if (!VALID_TEST_VOUCHERS.includes(cleanCode)) {
        setVoucherError('كود الشحن المدخل غير صالح أو منتهي الصلاحية. يرجى التحقق من الكود أو التواصل عبر واتساب لتفعيل الاشتراك.');
        return;
      }

      setIsSuccess(true);
      setSuccessMessage(`تم التحقق بنجاح من الكود الأكاديمي (${cleanCode})! تم تفعيل "${currentPlanTitle}" لحسابك.`);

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
        title: '🎉 تم تفعيل الاشتراك بنجاح!',
        message: `تم تفعيل ${currentPlanTitle} لحسابك بواسطة كود الشحن. جميع المواد والميزات متاحة الآن.`,
        type: 'achievement',
        link: selectedItem.category === 'practical' ? '/programming' : '/curriculum'
      });

      if (onSuccess) {
        onSuccess(currentPlanTitle);
      }
    }, 900);
  };

  const handleWhatsAppConfirm = () => {
    const studentName = user?.name || 'طالب';
    const message = encodeURIComponent(
      `السلام عليكم، أنا ${studentName}، قمت بتحويل مبلغ ${currentPrice} ج.م للاشتراك في "${currentPlanTitle}" عبر منصة CodeWay التعليمية، وأرفق لكم إيصال التحويل لتفعيل حسابي.`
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
          className="w-full max-w-xl transform overflow-hidden rounded-xl bg-white dark:bg-slate-900 text-right align-middle shadow-2xl transition-all border border-[#DCE6FC] dark:border-slate-800 animate-fade-in relative text-[#1C276A] dark:text-slate-100"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-[#DCE6FC] dark:border-slate-800 bg-[#F8FAFE] dark:bg-slate-900/60">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#EEF4FF] dark:bg-slate-800 text-[#2563EB] dark:text-sky-400 flex items-center justify-center font-bold">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#1C276A] dark:text-white leading-tight">
                  إتمام الاشتراك وتأكيد الدفع
                </h3>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-0.5">
                  طرق دفع آمنة وسهلة مع تفعيل فوري لحسابك
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#1C276A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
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
                  <h4 className="text-xl font-black text-[#1C276A] dark:text-white">
                    مبروك! تم تفعيل اشتراكك بنجاح
                  </h4>
                  <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                    {successMessage}
                  </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
                  <button
                    onClick={() => {
                      onClose();
                      if (onNavigate) {
                        onNavigate(selectedItem.category === 'practical' ? '/programming' : '/curriculum');
                      }
                    }}
                    className="px-6 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>الانتقال للمنهج الدراسي</span>
                    <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
                  </button>
                  <button
                    onClick={() => {
                      onClose();
                      if (onNavigate) onNavigate('/dashboard');
                    }}
                    className="px-5 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#1C276A] dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    لوحة التحكم
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* 1. Plan Selector Pills */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[#64748B] dark:text-slate-400">
                    الخطة المختارة:
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Full Term Plan Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedPlan('term')}
                      className={`relative p-3 rounded-xl border text-right transition-all cursor-pointer flex flex-col justify-between ${
                        selectedPlan === 'term'
                          ? 'border-[#2563EB] bg-[#EEF4FF] dark:bg-blue-950/30 text-[#1C276A] dark:text-white ring-2 ring-[#2563EB]/20'
                          : 'border-[#DCE6FC] dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/40 text-[#475569] dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-xs font-bold flex items-center gap-1">
                          <Crown className="w-3.5 h-3.5 text-[#2563EB] dark:text-sky-400" />
                          باقة الترم بالكامل
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-[#2563EB] text-white">
                          وفر 44%
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-black text-[#2563EB] dark:text-sky-400">
                          {FULL_TERM_PLAN.price}
                        </span>
                        <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400">ج.م / ترم كامل</span>
                      </div>
                    </button>

                    {/* Unit / Track Plan Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedPlan('unit')}
                      className={`p-3 rounded-xl border text-right transition-all cursor-pointer flex flex-col justify-between ${
                        selectedPlan === 'unit'
                          ? 'border-[#2563EB] bg-[#EEF4FF] dark:bg-blue-950/30 text-[#1C276A] dark:text-white ring-2 ring-[#2563EB]/20'
                          : 'border-[#DCE6FC] dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/40 text-[#475569] dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-xs font-bold flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5 text-slate-500" />
                          بالوحدة / المسار
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-black text-[#1C276A] dark:text-white">
                          {selectedItem.price}
                        </span>
                        <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400">
                          ج.م ({selectedItem.shortName.split(':')[0]})
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* If Unit Plan, show unit selector dropdown */}
                {selectedPlan === 'unit' && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-[#DCE6FC] dark:border-slate-800 space-y-2 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-[#1C276A] dark:text-slate-200">
                        اختر الوحدة أو لغة البرمجة لمعاينة السعر والتفعيل:
                      </label>
                      <span className="px-2 py-0.5 rounded text-[11px] font-black bg-[#2563EB] text-white">
                        {selectedItem.price} ج.م
                      </span>
                    </div>

                    <select
                      value={selectedUnit}
                      onChange={e => setSelectedUnit(e.target.value)}
                      className="w-full text-xs font-bold bg-white dark:bg-slate-900 border border-[#DCE6FC] dark:border-slate-700 rounded-lg p-2.5 text-[#1C276A] dark:text-white focus:outline-none focus:border-[#2563EB] cursor-pointer"
                    >
                      <optgroup label="📘 الوحدات الدراسية النظرية (75 ج.م للوحدة)">
                        {INDIVIDUAL_ITEMS.filter(u => u.category === 'theoretical').map(u => (
                          <option key={u.id} value={u.id}>
                            {u.name} — {u.price} ج.م
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="💻 مسارات البرمجة العملية التفاعلية (100 - 120 ج.م)">
                        {INDIVIDUAL_ITEMS.filter(u => u.category === 'practical').map(u => (
                          <option key={u.id} value={u.id}>
                            {u.name} — {u.price} ج.م
                          </option>
                        ))}
                      </optgroup>
                    </select>

                    <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed pr-1">
                      {selectedItem.description}
                    </p>
                  </div>
                )}

                {/* 2. Payment Method Navigation Tabs */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-[#64748B] dark:text-slate-400">
                      اختر وسيلة الدفع:
                    </label>
                    <span className="text-xs font-bold text-[#2563EB] dark:text-sky-400">
                      المبلغ المطلوب: <strong>{currentPrice} ج.م</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setActiveTab('wallets')}
                      className={`py-2 px-1 rounded-lg text-center transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1 ${
                        activeTab === 'wallets'
                          ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-sky-400 shadow-2xs'
                          : 'text-[#475569] dark:text-slate-400 hover:text-[#1C276A] dark:hover:text-white'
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
                          ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-sky-400 shadow-2xs'
                          : 'text-[#475569] dark:text-slate-400 hover:text-[#1C276A] dark:hover:text-white'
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
                          ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-sky-400 shadow-2xs'
                          : 'text-[#475569] dark:text-slate-400 hover:text-[#1C276A] dark:hover:text-white'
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
                          ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-sky-400 shadow-2xs'
                          : 'text-[#475569] dark:text-slate-400 hover:text-[#1C276A] dark:hover:text-white'
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5 shrink-0" />
                      <span>فوري / فيزا</span>
                    </button>
                  </div>
                </div>

                {/* 3. Tab Body */}
                <div className="p-4 rounded-xl border border-[#DCE6FC] dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-3.5">
                  {/* TAB 1: VODAFONE CASH & WALLETS */}
                  {activeTab === 'wallets' && (
                    <div className="space-y-3 animate-fade-in">
                      <div className="flex items-center justify-between bg-white dark:bg-slate-800 p-3 rounded-lg border border-[#DCE6FC] dark:border-slate-700">
                        <div>
                          <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                            رقم المحفظة الإلكترونية (فودافون كاش / أورنج / وي / اتصالات):
                          </p>
                          <p className="text-base sm:text-lg font-mono font-black text-[#1C276A] dark:text-white tracking-wider dir-ltr text-right mt-0.5">
                            010 2345 6789
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard('01023456789', 'wallet')}
                          className="px-3 py-1.5 rounded-lg bg-[#EEF4FF] dark:bg-slate-700 text-[#2563EB] dark:text-sky-400 hover:bg-[#DCE6FC] text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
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

                      <div className="space-y-1.5 text-xs text-[#475569] dark:text-slate-300 leading-relaxed pr-1">
                        <p className="flex items-start gap-1.5">
                          <span className="w-4 h-4 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            1
                          </span>
                          <span>حوّل مبلغ <strong>{currentPrice} ج.م</strong> إلى رقم المحفظة عبر خدمة تحويل الأموال.</span>
                        </p>
                        <p className="flex items-start gap-1.5">
                          <span className="w-4 h-4 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            2
                          </span>
                          <span>التقط لقطة شاشة (Screenshot) لرسالة تأكيد التحويل.</span>
                        </p>
                        <p className="flex items-start gap-1.5">
                          <span className="w-4 h-4 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            3
                          </span>
                          <span>اضغط على الزر بالأسفل لإرسال الإيصال على واتساب لتفعيل حسابك خلال 5 دقائق.</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleWhatsAppConfirm}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#12B76A] hover:bg-[#0E9355] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4 rtl:rotate-180" />
                        <span>إرسال إيصال التحويل عبر واتساب (تفعيل فوري)</span>
                      </button>
                    </div>
                  )}

                  {/* TAB 2: INSTAPAY */}
                  {activeTab === 'instapay' && (
                    <div className="space-y-3 animate-fade-in">
                      <div className="flex items-center justify-between bg-white dark:bg-slate-800 p-3 rounded-lg border border-[#DCE6FC] dark:border-slate-700">
                        <div>
                          <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                            عنوان الدفع اللحظي (InstaPay IPA):
                          </p>
                          <p className="text-base sm:text-lg font-mono font-black text-[#1C276A] dark:text-white tracking-wider dir-ltr text-right mt-0.5">
                            codeway@instapay
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard('codeway@instapay', 'instapay')}
                          className="px-3 py-1.5 rounded-lg bg-[#EEF4FF] dark:bg-slate-700 text-[#2563EB] dark:text-sky-400 hover:bg-[#DCE6FC] text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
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

                      <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed pr-1">
                        افتح تطبيق إنستاباي، اختر إرسال نقود بواسطة عنوان الدفع اللحظي، حوّل مبلغ{' '}
                        <strong>{currentPrice} ج.م</strong>، ثم أرسل الإشعار عبر واتساب للتفعيل المباشر.
                      </p>

                      <button
                        type="button"
                        onClick={handleWhatsAppConfirm}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#12B76A] hover:bg-[#0E9355] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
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
                        <label className="block text-xs font-bold text-[#1C276A] dark:text-slate-200">
                          أدخل كود الشحن المطبوع على كارت السنتر:
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={voucherCode}
                            onChange={e => setVoucherCode(e.target.value)}
                            placeholder="مثال: CW-2026-XXXX أو STUDENT2026"
                            className="w-full p-2.5 rounded-lg border border-[#DCE6FC] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono uppercase text-[#1C276A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] tracking-wider"
                          />
                        </div>
                        <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                          * يمكنك الحصول على كروت الشحن من السناتر والمكتبات المعتمدة، أو تجربة الكود: <code className="font-bold text-[#2563EB] bg-blue-50 dark:bg-slate-700 px-1 py-0.5 rounded">STUDENT2026</code>.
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
                        className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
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
                    <div className="space-y-3 animate-fade-in">
                      <div className="flex items-center justify-between bg-white dark:bg-slate-800 p-3 rounded-lg border border-[#DCE6FC] dark:border-slate-700">
                        <div>
                          <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                            رقم دفع فوري المرجعي (صالح 24 ساعة):
                          </p>
                          <p className="text-base sm:text-lg font-mono font-black text-[#1C276A] dark:text-white tracking-widest dir-ltr text-right mt-0.5">
                            984 215 673
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard('984215673', 'fawry')}
                          className="px-3 py-1.5 rounded-lg bg-[#EEF4FF] dark:bg-slate-700 text-[#2563EB] dark:text-sky-400 hover:bg-[#DCE6FC] text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          {copiedType === 'fawry' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span>تم النسخ!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>نسخ الكود</span>
                            </>
                          )}
                        </button>
                      </div>

                      <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed pr-1">
                        توجّه لأي ماكينة فوري، اختر خدمة <strong>(فوري باي - FawryPay)</strong> وأدخل الكود أعلاه، ثم سدد مبلغ <strong>{currentPrice} ج.م</strong> وسيتم تفعيل حسابك تلقائياً خلال دقائق.
                      </p>

                      <div className="pt-1 flex items-center justify-center gap-3 text-xs text-[#64748B] dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          دفع إلكتروني مشفّر وآمن 100%
                        </span>
                        <span>•</span>
                        <span>بطاقات ميزة، فيزا، ماستركارد</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Notes */}
                <div className="flex items-center justify-between text-[11px] text-[#64748B] dark:text-slate-400 pt-1">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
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
