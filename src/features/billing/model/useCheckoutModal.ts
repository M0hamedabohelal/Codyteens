'use client';

import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { useNotifications } from '@/shared/context';
import { useAuth } from '@/features/auth';
import { useOptionalProgress } from '@/features/progress';
import {
  ALL_PRICING_ITEMS,
  PricingItem,
  PROGRAMMING_PRICING,
} from '@/features/billing/data/pricingPlans';
import { usePricing } from '@/features/billing/model/PricingContext';
import {
  DEFAULT_ACCESS_CONTROL_POLICY,
  getUnitAccessOverride,
  isUnitEffectiveTermLocked,
} from '@/lib/accessControl';
import { PaymentTab } from '@/features/billing/components/checkout/PaymentMethodTabs';
import { useOnlineOrder } from '@/features/billing/model/useOnlineOrder';

interface UseCheckoutModalArgs {
  isOpen: boolean;
  initialPlan?: 'unit' | 'term' | 'bundle' | 'term-1' | 'term-2';
  initialUnitId?: string;
  initialUnitIds?: string[];
  gradeId?: string;
  customTitle?: string;
  customPrice?: number;
  onSuccess?: (planTitle: string) => void;
}

export function useCheckoutModal({
  isOpen,
  initialPlan = 'term',
  initialUnitId = 'unit-1',
  initialUnitIds,
  gradeId,
  customTitle,
  customPrice,
  onSuccess,
}: UseCheckoutModalArgs) {
  const { user, updateUser, refreshSession } = useAuth();
  const { addNotification } = useNotifications();
  const progressCtx = useOptionalProgress();
  const refreshProgress = progressCtx?.refreshProgress;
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
      accessPolicy,
    );
  };

  const resolveInitialIds = (): string[] => {
    const wanted = initialUnitIds && initialUnitIds.length > 0 ? initialUnitIds : [initialUnitId];
    const valid = wanted.filter((id): id is string => {
      if (!id) return false;
      const gradeItem = gradePricing.individualItems.find((i) => i.id === id);
      if (gradeItem) {
        return !isCheckoutItemDisabled(gradeItem);
      }
      return ALL_PRICING_ITEMS.some((i) => i.id === id);
    });
    const fallbackItem = gradePricing.individualItems.find((i) => !isCheckoutItemDisabled(i));
    return valid.length > 0
      ? Array.from(new Set(valid))
      : [fallbackItem?.id || initialUnitId || 'unit-1'];
  };

  const isTermLike =
    initialPlan === 'term' ||
    initialPlan === 'bundle' ||
    initialPlan === 'term-1' ||
    initialPlan === 'term-2';

  const [selectedPlan, setSelectedPlan] = useState<'unit' | 'term'>(isTermLike ? 'term' : 'unit');
  const [selectedUnits, setSelectedUnits] = useState<string[]>(resolveInitialIds);
  const [activeTab, setActiveTab] = useState<PaymentTab>('wallets');
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const onlineOrder = useOnlineOrder(isOpen);

  const initialUnitIdsKey = (initialUnitIds || []).join('|');
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      return;
    }
    if (wasOpenRef.current) return;
    wasOpenRef.current = true;
    setSelectedPlan(isTermLike ? 'term' : 'unit');
    setSelectedUnits(resolveInitialIds());
    setIsSuccess(false);
    setVoucherError(null);
    setVoucherCode('');
    setCopiedType(null);
  }, [isOpen, initialPlan, initialUnitId, initialUnitIdsKey, activeGradeId]);

  const toggleUnit = (id: string) => {
    setSelectedUnits((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id],
    );
  };

  const selectedItems: PricingItem[] = (() => {
    const picks = selectedUnits
      .map((id) => itemById(id, activeGradeId) || ALL_PRICING_ITEMS.find((i) => i.id === id))
      .filter((i): i is PricingItem => !!i);
    return picks.length > 0
      ? picks
      : ([
          itemById(gradePricing.individualItems[0]?.id, activeGradeId) ||
            gradePricing.individualItems[0],
        ].filter(Boolean) as PricingItem[]);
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
      return {
        price: PROGRAMMING_PRICING.bundlePlan.price,
        title: PROGRAMMING_PRICING.bundlePlan.name,
      };
    }
    return { price: gradePricing.fullTermPlan.price, title: gradePricing.fullTermPlan.name };
  };

  const planInfo = getPlanInfo();
  const currentPrice = selectedPlan === 'term' ? planInfo.price : unitTotal;
  const currentPlanTitle =
    selectedPlan === 'term'
      ? planInfo.title
      : `${selectedItems.map((i) => i.shortName).join(' + ')} (${unitTotal} ج.م)`;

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

      if (data.user) {
        updateUser(data.user);
      }

      setSuccessMessage(
        `تم التحقق بنجاح من الكود الأكاديمي (${cleanCode})! تم تفعيل "${currentPlanTitle}" لحسابك.`,
      );
      setIsSuccess(true);
      void refreshSession()
        .then(() => refreshProgress?.())
        .catch(() => {});

      try {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      } catch {
        // ignore
      }

      addNotification({
        title: 'تم تفعيل الاشتراك بنجاح!',
        message: `تم تفعيل ${currentPlanTitle} لحسابك بواسطة كود الشحن. جميع المواد والميزات متاحة الآن.`,
        type: 'achievement',
        link: selectedItems[0]?.category === 'practical' ? '/programming' : '/curriculum',
      });

      if (onSuccess) onSuccess(currentPlanTitle);
    } catch {
      setVoucherLoading(false);
      setVoucherError('تعذر الاتصال بالخادم للتحقق من الكود. يرجى المحاولة مرة أخرى.');
    }
  };

  const handleWhatsAppConfirm = () => {
    addNotification({
      title: '⏳ تم تسجيل طلب التحويل',
      message:
        'تم إرسال بيانات التحويل بنجاح. سيتم مراجعة الإيصال وتفعيل الحساب بعد التحقق من المشرف.',
      type: 'system',
    });

    const studentName = user?.name || 'طالب';
    const message = encodeURIComponent(
      `السلام عليكم، أنا ${studentName}، قمت بتحويل مبلغ ${currentPrice} ج.م للاشتراك في "${currentPlanTitle}" عبر منصة CodyTeens التعليمية، وأرفق لكم إيصال التحويل لتفعيل حسابي.`,
    );
    window.open(`https://wa.me/201023456789?text=${message}`, '_blank');
  };

  const handleCreateOnlineOrder = async () => {
    const order = await onlineOrder.createOrder({
      plan: selectedPlan,
      unitIds: selectedUnits,
    });
    if (order) {
      addNotification({
        title: 'تم إنشاء طلب الدفع الإلكتروني',
        message: `مرجع الطلب ${order.id} بمبلغ ${order.amountPiasters / 100} ج.م بانتظار تأكيد البوابة.`,
        type: 'system',
      });
    }
  };

  const handleRefreshAfterOrder = () => {
    void refreshSession()
      .then(() => refreshProgress?.())
      .catch(() => {});
  };

  return {
    activeGradeId,
    gradePricing,
    activeSemester,
    accessPolicy,
    selectedPlan,
    setSelectedPlan,
    selectedUnits,
    toggleUnit,
    selectedItems,
    unitTotal,
    planInfo,
    currentPrice,
    activeTab,
    setActiveTab,
    copiedType,
    copyToClipboard,
    voucherCode,
    setVoucherCode,
    voucherLoading,
    voucherError,
    isSuccess,
    successMessage,
    handleVoucherRedeem,
    handleWhatsAppConfirm,
    onlineOrder,
    handleCreateOnlineOrder,
    handleRefreshAfterOrder,
  };
}
