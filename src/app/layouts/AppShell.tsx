import React, { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export interface AppShellProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: ReactNode;
  showFooter?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentPath,
  onNavigate,
  children,
  showFooter = false
}) => {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-brand-mainBg dark:bg-slate-950 text-brand-navy dark:text-slate-100 font-cairo transition-colors duration-200">
      <Navbar currentPath={currentPath} onNavigate={onNavigate} />
      <main className="flex-1">
        {children}
      </main>
      {showFooter && <Footer onNavigate={onNavigate} />}
    </div>
  );
};

export default AppShell;
