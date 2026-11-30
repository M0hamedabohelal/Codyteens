import type { Metadata } from 'next';
import { ProgressClient } from './ProgressClient';

export const metadata: Metadata = {
  title: 'تقرير التقدم والاختبارات | منصة CodyTeens',
  description: 'إحصائيات الإنجاز ودرجات اختبارات الدروس والوحدات والامتحانات التراكمية.',
};

export default function ProgressPage() {
  return <ProgressClient />;
}
