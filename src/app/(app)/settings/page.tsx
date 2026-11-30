import type { Metadata } from 'next';
import { SettingsClient } from './SettingsClient';

export const metadata: Metadata = {
  title: 'إعدادات الحساب | منصة CodyTeens',
  description: 'إدارة بيانات الطالب، الصورة الشخصية، وتفضيلات الحساب.',
};

export default function AppSettingsPage() {
  return <SettingsClient />;
}
