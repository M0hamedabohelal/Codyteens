'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { AdminOverviewPage } from '@/features/admin/pages/AdminOverviewPage';
import { AdminTab } from '@/features/admin/components/AdminLayout';

export default function OverviewPage() {
  const router = useRouter();

  const handleTabChange = (tab: AdminTab) => {
    const routes: Record<AdminTab, string> = {
      overview: '/admin',
      theoretical: '/admin/theoretical',
      practical: '/admin/practical',
      exams: '/admin/exams',
      students: '/admin/students',
      pricing: '/admin/pricing',
    };
    router.push(routes[tab]);
  };

  return <AdminOverviewPage onTabChange={handleTabChange} />;
}
