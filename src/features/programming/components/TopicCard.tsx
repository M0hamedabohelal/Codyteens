import React from 'react';
import { Topic, ProgrammingLanguage } from '@/shared/types';
import { Card } from '@/shared/ui/Card';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import {
  Video,
  FileText,
  Lock,
  Play,
  Clock,
  Code2,
  BookOpen
} from 'lucide-react';
import { LessonIcon } from '@/shared/icons/LessonIcon';

export interface TopicCardProps {
  topic: Topic;
  language: ProgrammingLanguage;
  isCompleted: boolean;
  isLocked: boolean;
  onSelectTopic: (topic: Topic) => void;
  onQuiz?: (topic: Topic) => void;
  onOpenPdf?: (topic: Topic) => void;
}

export const TopicCard: React.FC<TopicCardProps> = ({
  topic,
  isCompleted,
  isLocked,
  onSelectTopic,
  onQuiz,
  onOpenPdf
}) => {
  const hasRealVideo = Boolean(topic.videoUrl);
  const hasRealPdf = Boolean(
    topic.pdfUrl && (topic.pdfUrl.startsWith('http://') || topic.pdfUrl.startsWith('https://'))
  );
  return (
    <Card
      padding="md"
      hoverable={!isLocked}
      className={`transition-all duration-200 border ${
        isCompleted
          ? 'border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-slate-900'
          : isLocked
          ? 'opacity-70 bg-slate-50/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
          : 'border-brand-primary ring-2 ring-brand-primary/15 bg-white dark:bg-slate-900'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Topic Info */}
        <div className="flex items-start gap-3.5">
          {/* Status Indicator Icon */}
          <div className="shrink-0 mt-0.5">
            {isCompleted ? (
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 flex items-center justify-center">
                <LessonIcon className="w-5 h-5" />
              </div>
            ) : isLocked ? (
              <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500 flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center">
                <LessonIcon className="w-5 h-5" />
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-bold text-textMuted">
                الموضوع {topic.topicNumber}
              </span>
              {!isCompleted && !isLocked && <Badge variant="primary" size="sm">متاح الآن</Badge>}
            </div>

            <h4
              className={`text-sm sm:text-base font-bold transition-colors ${
                isLocked ? 'text-textMuted' : 'text-brand-navy hover:text-brand-primary'
              }`}
            >
              {topic.titleAr}
            </h4>

            {/* Media Indicators */}
            <div className="flex items-center gap-3 mt-2.5 text-xs text-textMuted flex-wrap">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {topic.durationMinutes} دقيقة
              </span>
              {hasRealVideo ? (
                <span className="flex items-center gap-1">
                  <Video className="w-3.5 h-3.5 text-brand-primary" />
                  فيديو تطبيقي
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Code2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                  تطبيق كود تفاعلي
                </span>
              )}
              {hasRealPdf ? (
                <span className="flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-brand-purple" />
                  ملخص PDF
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                  شرح وأمثلة تطبيقية
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons: pill row — Watch / PDF / Questions */}
        <div className="shrink-0 self-end sm:self-center w-full sm:w-auto">
          {isLocked ? (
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
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="primary"
                size="sm"
                icon={<Play className="w-3.5 h-3.5 fill-current" />}
                onClick={() => onSelectTopic(topic)}
                className="!rounded-full !px-4"
              >
                متابعة الدرس
              </Button>

              {hasRealPdf && onOpenPdf && (
                <Button
                  variant="outline"
                  size="sm"
                  icon={<FileText className="w-3.5 h-3.5 text-brand-primary" />}
                  onClick={() => onOpenPdf(topic)}
                  className="!rounded-full !px-4"
                >
                  ملف PDF
                </Button>
              )}

              {onQuiz && (
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Clock className="w-3.5 h-3.5 text-brand-primary" />}
                  onClick={() => onQuiz(topic)}
                  className="!rounded-full !px-4"
                >
                  حل الأسئلة
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
