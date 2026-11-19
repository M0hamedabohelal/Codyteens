import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'accent' | 'success';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'start' | 'end';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  icon,
  iconPosition = 'start',
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-semibold rounded-[14px] transition-all duration-180 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none';

  const sizeClasses = {
    sm: 'text-xs px-3.5 py-1.5 h-9 gap-1.5',
    md: 'text-sm px-5 py-2.5 h-11 gap-2',
    lg: 'text-base px-6 py-3 h-13 gap-2.5',
  };

  const variantClasses = {
    primary:
      'bg-[var(--primary)] text-white dark:text-slate-950 font-bold hover:bg-[var(--primary-hover)] focus:ring-[var(--primary)]/30 shadow-xs active:scale-[0.99]',
    secondary:
      'bg-[var(--bg-alt)] text-[var(--ink)] border border-[var(--line)] hover:bg-[var(--line)]/50 focus:ring-[var(--primary)]/20 active:scale-[0.99]',
    outline:
      'border border-[var(--line)] bg-transparent text-[var(--ink)] hover:bg-[var(--bg-alt)] hover:border-[var(--ink-muted)] focus:ring-[var(--primary)]/20',
    ghost:
      'bg-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)] focus:ring-[var(--primary)]/20',
    danger:
      'bg-[var(--danger)] text-white hover:opacity-90 focus:ring-[var(--danger)]/30 shadow-xs',
    accent:
      'bg-[var(--accent)] text-white dark:text-slate-950 font-bold hover:opacity-90 focus:ring-[var(--accent)]/30 shadow-xs',
    success:
      'bg-[var(--success)] text-white hover:opacity-90 focus:ring-[var(--success)]/30 shadow-xs',
  };

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${widthClass} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : (
        icon && iconPosition === 'start' && <span className="shrink-0">{icon}</span>
      )}
      <span>{children}</span>
      {!loading && icon && iconPosition === 'end' && <span className="shrink-0">{icon}</span>}
    </button>
  );
};

export default Button;
