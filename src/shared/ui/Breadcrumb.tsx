import React from 'react';
import { ChevronLeft, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
  active?: boolean;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
  onHomeClick?: () => void;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, className = '', onHomeClick }) => {
  return (
    <nav aria-label="مسار التنقل" className={`flex items-center text-xs sm:text-sm text-textMuted py-2 overflow-x-auto ${className}`}>
      {onHomeClick && (
        <button
          type="button"
          onClick={onHomeClick}
          className="flex items-center gap-1.5 text-textSecondary hover:text-brand-primary transition-colors shrink-0 cursor-pointer select-none"
        >
          <Home className="w-4 h-4" />
          <span>الرئيسية</span>
        </button>
      )}

      {items.map((item, index) => (
        <div key={index} className="flex items-center shrink-0">
          {(onHomeClick || index > 0) && (
            <ChevronLeft className="w-3.5 h-3.5 mx-2 text-slate-400 rotate-0 rtl:rotate-0" />
          )}
          {item.active || !item.onClick ? (
            <span className="font-semibold text-brand-navy truncate max-w-[200px] sm:max-w-none">
              {item.label}
            </span>
          ) : (
            <button
              type="button"
              onClick={item.onClick}
              className="text-textSecondary hover:text-brand-primary hover:underline transition-colors truncate max-w-[160px] sm:max-w-none cursor-pointer select-none"
            >
              {item.label}
            </button>
          )}
        </div>
      ))}
    </nav>
  );
};

