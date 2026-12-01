'use client';

import React from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  CreditCard,
  Send,
  Smartphone,
  Sparkles,
  Ticket,
} from 'lucide-react';

export type PaymentTab = 'wallets' | 'instapay' | 'code' | 'fawry';

interface PaymentMethodTabsProps {
  activeTab: PaymentTab;
  onSelectTab: (tab: PaymentTab) => void;
  currentPrice: number;
  copiedType: string | null;
  onCopy: (text: string, type: string) => void;
  onWhatsAppConfirm: () => void;
  voucherCode: string;
  onChangeVoucherCode: (value: string) => void;
  voucherLoading: boolean;
  voucherError: string | null;
  onRedeemVoucher: (e: React.FormEvent) => void;
}

export const PaymentMethodTabs: React.FC<PaymentMethodTabsProps> = ({
  activeTab,
  onSelectTab,
  currentPrice,
  copiedType,
  onCopy,
  onWhatsAppConfirm,
  voucherCode,
  onChangeVoucherCode,
  voucherLoading,
  voucherError,
  onRedeemVoucher,
}) => (
  <>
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
          onClick={() => onSelectTab('wallets')}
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
          onClick={() => onSelectTab('instapay')}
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
          onClick={() => onSelectTab('code')}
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
          onClick={() => onSelectTab('fawry')}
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

    <div className="p-4 rounded-xl border border-[var(--line)] bg-[var(--bg-alt)]/50 space-y-3.5">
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
              onClick={() => onCopy('01023456789', 'wallet')}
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
            onClick={onWhatsAppConfirm}
            className="w-full py-2.5 px-4 rounded-xl bg-[#12B76A] hover:bg-[#0E9355] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4 rtl:rotate-180" />
            <span>إرسال إيصال التحويل عبر واتساب (تفعيل فوري)</span>
          </button>
        </div>
      )}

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
              onClick={() => onCopy('codyteens@instapay', 'instapay')}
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
            onClick={onWhatsAppConfirm}
            className="w-full py-2.5 px-4 rounded-xl bg-[#12B76A] hover:bg-[#0E9355] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4 rtl:rotate-180" />
            <span>تأكيد التحويل عبر واتساب</span>
          </button>
        </div>
      )}

      {activeTab === 'code' && (
        <form onSubmit={onRedeemVoucher} className="space-y-3 animate-fade-in">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[var(--ink)]">
              أدخل كود الشحن المطبوع على كارت السنتر:
            </label>
            <div className="relative">
              <input
                type="text"
                value={voucherCode}
                onChange={e => onChangeVoucherCode(e.target.value)}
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
              onClick={() => onSelectTab('instapay')}
              className="px-3 py-1.5 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] font-bold hover:opacity-90 transition-colors cursor-pointer"
            >
              تحويل إنستاباي / محفظة
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('code')}
              className="px-3 py-1.5 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] font-bold hover:opacity-90 transition-colors cursor-pointer"
            >
              كود شحن السنتر
            </button>
          </div>
        </div>
      )}
    </div>
  </>
);
