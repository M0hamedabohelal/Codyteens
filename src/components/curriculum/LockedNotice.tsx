import React from 'react';
import { Lock, ArrowRight } from 'lucide-react';
import { Button } from '../common/Button';

export interface LockedNoticeProps {
  title?: string;
  reason: string;
  recommendedAction?: string;
  onAction?: () => void;
  className?: string;
}

export const LockedNotice: React.FC<LockedNoticeProps> = ({
  title = 'المحتوى غير متاح حالياً',
  reason,
  recommendedAction,
  onAction,
  className = ''
}) => {
  return (
    <div
      className={`rounded-2xl border border-brand-border bg-brand-secondaryBg/40 p-6 sm:p-8 text-center flex flex-col items-center ${className}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-slate-200/80 text-slate-500 flex items-center justify-center mb-4 shadow-sm">
        <Lock className="w-6 h-6" />
      </div>
      <h4 className="text-base font-bold text-brand-navy mb-1.5">{title}</h4>
      <p className="text-sm text-textSecondary max-w-md mb-6 leading-relaxed">{reason}</p>
      {recommendedAction && onAction && (
        <Button variant="primary" size="sm" icon={<ArrowRight className="w-4 h-4 rtl:rotate-180" />} iconPosition="end" onClick={onAction}>
          {recommendedAction}
        </Button>
      )}
    </div>
  );
};

