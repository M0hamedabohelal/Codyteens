import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  border?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverable = false,
  padding = 'md',
  border = true,
  className = '',
  ...props
}) => {
  const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8'
  };

  const borderClass = border ? 'border border-brand-border dark:border-slate-800' : '';
  const hoverClass = hoverable
    ? 'transition-all duration-300 hover:shadow-card-hover hover:-translate-y-0.5'
    : '';

  return (
    <div
      className={`bg-brand-surface dark:bg-slate-900 text-brand-navy dark:text-slate-100 rounded-xl shadow-soft ${borderClass} ${paddingClasses[padding]} ${hoverClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

