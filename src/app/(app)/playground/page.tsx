import { Metadata } from 'next';
import { PlaygroundClient } from './PlaygroundClient';

export const metadata: Metadata = {
  title: 'محرر الأكواد أونلاين (Online IDE) | منصة CodyTeens التعليمية',
  description: 'محرر أكواد سحابي تفاعلي لطلاب المرحلة الثانوية لتشغيل بايثون وجافاسكريبت والويب وسي بلس بلس وقواعد البيانات SQL مباشرة في المتصفح والتابلت المدرسي.',
};

export default function PlaygroundPage() {
  return <PlaygroundClient />;
}
