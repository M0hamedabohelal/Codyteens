import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'muted' | 'purple' | 'cyan' | 'danger';
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  className = ''
}) => {
  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5'
  };

  const variantClasses = {
    primary: 'bg-brand-primary/10 text-brand-primary border border-brand-primary/20',
    success: 'bg-emerald-50 text-brand-green border border-emerald-200/60 font-semibold',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200 font-semibold',
    muted: 'bg-slate-100 text-textMuted border border-slate-200',
    purple: 'bg-purple-50 text-brand-purple border border-purple-200/70',
    cyan: 'bg-sky-50 text-sky-700 border border-sky-200',
    danger: 'bg-rose-50 text-rose-600 border border-rose-200'
  };

  return (
    <span
      className={`inline-flex items-center rounded-lg font-medium select-none ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </span>
  );
};

