import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';
import { isValidPdfUrl } from '@/shared/lib/media';
import { LockedNotice } from '@/shared/ui/feedback/LockedNotice';
import { Footer } from '@/shell/layouts/Footer';
import { RootProviders } from '@/shell/providers';
import { CheckoutModal } from '@/features/billing/components/checkout/CheckoutModal';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) =>
    React.createElement('img', { src: String(props.src ?? ''), alt: String(props.alt ?? '') }),
}));

describe('Design & UX improvements', () => {
  it('accepts external HTTP(S) URLs and /materials/ paths in isValidPdfUrl', () => {
    expect(isValidPdfUrl('https://cdn.example.com/guide.pdf')).toBe(true);
    expect(isValidPdfUrl('http://localhost:3000/file.pdf')).toBe(true);
    expect(isValidPdfUrl('/materials/u1-l1.pdf')).toBe(true);
    expect(isValidPdfUrl('/materials/')).toBe(false);
    expect(isValidPdfUrl('')).toBe(false);
    expect(isValidPdfUrl(null)).toBe(false);
    expect(isValidPdfUrl('javascript:alert(1)')).toBe(false);
  });

  it('renders subscription and sequence LockedNotice variants with primary and secondary actions', () => {
    const html = renderToStaticMarkup(
      <LockedNotice
        variant="subscription"
        title="درس مقفل بالاشتراك"
        reason="فعّل باقة الوحدة للوصول"
        recommendedAction="عرض باقات الاشتراك"
        onAction={vi.fn()}
        secondaryActionLabel="العودة للمنهج النظري"
        onSecondaryAction={vi.fn()}
      />,
    );

    expect(html).toContain('عرض باقات الاشتراك');
    expect(html).toContain('العودة للمنهج النظري');
    expect(html).toContain('<h2');
    expect(html).not.toContain('<h4');
  });

  it('uses h2 headings inside Footer instead of skipped h4 levels', () => {
    const html = renderToStaticMarkup(<Footer onNavigate={vi.fn()} />);

    expect(html).toContain('<h2');
    expect(html).not.toContain('<h4');
    expect(html).toContain('مسارات التعلم');
    expect(html).toContain('الدعم والخدمات');
  });

  it('renders CheckoutModal inside RootProviders without CurriculumProvider', () => {
    const html = renderToStaticMarkup(
      <RootProviders>
        <CheckoutModal isOpen={true} onClose={vi.fn()} initialPlan="unit" gradeId="grade-2" />
      </RootProviders>,
    );

    expect(html).toContain('إتمام الاشتراك وتأكيد الدفع');
    expect(html).toContain('قريباً');
  });
});
