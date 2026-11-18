import React from 'react';

export interface ProgressBarProps {
  value: number; // 0 to 100
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'green' | 'yellow' | 'purple' | 'cyan';
  showLabel?: boolean;
  label?: string;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  size = 'md',
  color = 'primary',
  showLabel = false,
  label,
  className = ''
}) => {
  const clampedValue = Math.min(100, Math.max(0, Math.round(value)));

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4'
  };

  const colorClasses = {
    primary: 'bg-brand-primary',
    green: 'bg-brand-green',
    yellow: 'bg-brand-yellow',
    purple: 'bg-brand-purple',
    cyan: 'bg-brand-cyan'
  };

  return (
    <div className={`w-full ${className}`}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between text-xs font-semibold mb-1.5 text-textSecondary">
          <span>{label || 'التقدم المُحرز'}</span>
          <span className="font-bold text-brand-navy">{clampedValue}%</span>
        </div>
      )}
      <div className={`w-full bg-brand-secondaryBg rounded-full overflow-hidden ${sizeClasses[size]}`}>
        <div
          className={`${sizeClasses[size]} ${colorClasses[color]} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    </div>
  );
};

