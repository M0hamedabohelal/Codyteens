import React from 'react';
import type { Metadata } from 'next';
import {
  MarketingNavbar,
  HeroSection,
  StepsSection,
  TracksSection,
  BenefitsSection,
  PricingSection,
  FaqSection,
  FinalCtaSection,
  MarketingFooter,
} from '@/features/marketing';

export const metadata: Metadata = {
  title: 'CodeWay — منصة المتفوق | الحاسب الآلي والبرمجة للثانوية العامة',
  description:
    'من الفهم إلى التفوق خطوة واحدة كل يوم. شرح معتمد لوزارة التربية والتعليم، تدريب عملي بكتابة الكود ومحاكاة حقيقية لامتحانات التابلت.',
  openGraph: {
    title: 'CodeWay — منصة المتفوق',
    description: 'شرح مبسط، تطبيق عملي بالكود، واختبارات تفاعلية تقيس تقدمك بصدق.',
    type: 'website',
    locale: 'ar_EG',
  },
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body flex flex-col selection:bg-[var(--primary)] selection:text-white">
      <MarketingNavbar />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <StepsSection />
        <TracksSection />
        <BenefitsSection />
        <PricingSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <MarketingFooter />
    </div>
  );
}
