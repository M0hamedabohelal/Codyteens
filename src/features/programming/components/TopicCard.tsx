import React from 'react';
import { Topic, ProgrammingLanguage } from '@/shared/types';
import { Card } from '@/shared/ui/Card';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import {
  Video,
  FileText,
  Lock,
  ArrowLeft,
  Clock
} from 'lucide-react';
import { LessonIcon } from '@/shared/icons/LessonIcon';

export interface TopicCardProps {
  topic: Topic;
  language: ProgrammingLanguage;
  isCompleted: boolean;
  isLocked: boolean;
  onSelectTopic: (topic: Topic) => void;
}

export const TopicCard: React.FC<TopicCardProps> = ({
  topic,
  isCompleted,
  isLocked,
  onSelectTopic
}) => {
  return (
    <Card
      padding="md"
      className={`border transition-all duration-300 ${
        isCompleted
          ? 'border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-slate-900'
          : !isLocked
          ? 'border-brand-primary/40 bg-white dark:bg-slate-900 ring-2 ring-brand-primary/10 shadow-soft'
          : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 opacity-75'
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Topic Info */}
        <div className="flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              isCompleted
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : !isLocked
                ? 'bg-[var(--primary)] text-white dark:text-slate-950 shadow-md shadow-[var(--primary)]/20'
                : 'bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
            }`}
          >
            {!isLocked ? (
              <LessonIcon className="w-7 h-7" />
            ) : (
              <Lock className="w-5 h-5" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-bold text-brand-primary">
                الموضوع {topic.topicNumber}
              </span>
              {!isCompleted && !isLocked && <Badge variant="primary" size="sm">متاح الآن</Badge>}
            </div>

            <h3 className="text-base sm:text-lg font-bold text-brand-navy">
              {topic.titleAr}
            </h3>

            {/* Sub-sections & Media Tags */}
            <div className="flex items-center gap-3.5 mt-3 text-xs text-textMuted flex-wrap">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {topic.durationMinutes} دقيقة
              </span>
              <span className="flex items-center gap-1">
                <Video className="w-3.5 h-3.5 text-brand-primary" />
                فيديو تطبيقي
              </span>
              <span className="flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-brand-purple" />
                ملخص برمجي
              </span>
            </div>
          </div>
        </div>

        {/* Action CTA: Topic */}
        <div className="shrink-0 w-full lg:w-48">
          {isCompleted ? (
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => onSelectTopic(topic)}
            >
              مراجعة الموضوع
            </Button>
          ) : isLocked ? (
            <Button
              variant="ghost"
              size="sm"
              disabled
              fullWidth
              icon={<Lock className="w-3.5 h-3.5" />}
              className="text-slate-400"
            >
              أكمل السابق أولاً
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              fullWidth
              icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
              iconPosition="end"
              onClick={() => onSelectTopic(topic)}
            >
              بدء دراسة الموضوع
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};

