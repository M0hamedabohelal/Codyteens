import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  border?: boolean;
  selected?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverable = false,
  padding = 'md',
  border = true,
  selected = false,
  className = '',
  ...props
}) => {
  const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const borderClass = border
    ? selected
      ? 'border-2 border-[var(--primary)]'
      : 'border border-[var(--line)]'
    : '';

  const hoverClass = hoverable
    ? 'transition-all duration-180 hover:shadow-md hover:-translate-y-0.5 cursor-pointer'
    : 'shadow-xs';

  return (
    <div
      className={`bg-[var(--surface)] text-[var(--ink)] rounded-[24px] ${borderClass} ${paddingClasses[padding]} ${hoverClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
