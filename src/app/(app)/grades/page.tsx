import type { Metadata } from 'next';
import { GradesClient } from './GradesClient';

export const metadata: Metadata = {
  title: 'اختيار الصف الدراسي | منصة CodyTeens',
  description: 'اختر الصف الأول أو الثاني الثانوي لتخصيص المنهج الدراسي والاختبارات.',
};

export default function GradesPage() {
  return <GradesClient />;
}
