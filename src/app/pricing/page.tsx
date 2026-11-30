import type { Metadata } from 'next';
import { PricingClient } from './PricingClient';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'الباقات والأسعار | منصة CodyTeens',
  description:
    'باقات مرنة للمنهج الثانوي ومسارات تعليم لغات البرمجة العملية للصفين الأول والثاني الثانوي — ادفع بالوحدة أو اشترك في المنهج كاملاً.',
};

export default function PricingPage() {
  return <PricingClient />;
}
