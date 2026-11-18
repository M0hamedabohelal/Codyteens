'use client';

import React, { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export interface AppShellProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
  children: ReactNode;
  showFooter?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentPath: propCurrentPath,
  onNavigate: propOnNavigate,
  children,
  showFooter = false,
}) => {
  const router = useRouter();
  const pathname = usePathname();

  const currentPath = propCurrentPath ?? pathname ?? '/';
  const handleNavigate = propOnNavigate ?? ((path: string) => router.push(path));

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg)] text-[var(--ink)] font-body transition-colors duration-200">
      <Navbar currentPath={currentPath} onNavigate={handleNavigate} />
      <main className="flex-1">
        {children}
      </main>
      {showFooter && <Footer onNavigate={handleNavigate} />}
    </div>
  );
};

export default AppShell;
