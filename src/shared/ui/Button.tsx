import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'start' | 'end';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  iconPosition = 'start',
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none';

  const sizeClasses = {
    sm: 'text-xs px-3.5 py-1.5 gap-1.5',
    md: 'text-sm px-5 py-2.5 gap-2',
    lg: 'text-base px-6 py-3.5 gap-2.5 font-bold'
  };

  const variantClasses = {
    primary:
      'bg-brand-primary text-white hover:bg-brand-secondary focus:ring-brand-primary/50 shadow-sm hover:shadow-soft active:scale-[0.99]',
    secondary:
      'bg-brand-secondaryBg dark:bg-slate-800 text-brand-primary dark:text-cyan-400 hover:bg-brand-border/60 dark:hover:bg-slate-700 focus:ring-brand-primary/30',
    outline:
      'border border-brand-border dark:border-slate-700 text-textPrimary dark:text-slate-200 hover:bg-brand-secondaryBg dark:hover:bg-slate-800 hover:border-brand-primary/40 focus:ring-brand-primary/30',
    ghost:
      'text-textSecondary dark:text-slate-300 hover:bg-brand-secondaryBg dark:hover:bg-slate-800 hover:text-brand-primary focus:ring-brand-primary/30',
    danger:
      'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/70 border border-rose-200 dark:border-rose-900 focus:ring-rose-500/30',
    success:
      'bg-emerald-500 text-white hover:bg-emerald-600 focus:ring-emerald-500/40 shadow-sm'
  };

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${widthClass} ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && iconPosition === 'start' && <span className="shrink-0">{icon}</span>}
      {children}
      {icon && iconPosition === 'end' && <span className="shrink-0">{icon}</span>}
    </button>
  );
};

