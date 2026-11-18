import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme, isDark } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`relative p-2.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-[#EEF4FF] dark:hover:bg-slate-700 text-[#475569] dark:text-amber-400 border border-[#DCE6FC] dark:border-slate-700 shadow-soft-sm transition-all cursor-pointer focus:outline-none group ${className}`}
      title={isDark ? 'التبديل إلى الوضع النهاري (Light Mode)' : 'التبديل إلى الوضع الليلي (Dark Mode)'}
      aria-label="تبديل الوضع الليلي والنهاري"
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-400 rotate-0 transition-transform duration-300 group-hover:rotate-45" />
      ) : (
        <Moon className="w-4 h-4 text-slate-600 dark:text-slate-300 transition-transform duration-300 group-hover:-rotate-12" />
      )}
    </button>
  );
};

