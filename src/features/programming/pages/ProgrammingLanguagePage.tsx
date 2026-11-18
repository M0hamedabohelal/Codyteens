import React from 'react';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { TopicCard } from '@/features/programming/components/TopicCard';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import { ProgressBar } from '@/shared/ui/ProgressBar';
import { Terminal, Lock, Sparkles } from 'lucide-react';
import { QuizIcon } from '@/shared/icons/QuizIcon';

export interface ProgrammingLanguagePageProps {
  languageId: string;
  onNavigate: (path: string, param?: string) => void;
  onSelectTopic: (topicId: string) => void;
  onSelectCumulative: (topicId: string) => void;
}

export const ProgrammingLanguagePage: React.FC<ProgrammingLanguagePageProps> = ({
  languageId,
  onNavigate,
  onSelectTopic,
  onSelectCumulative
}) => {
  const { programmingLanguages } = useCurriculum();
  const {
    isTopicLocked,
    isTopicCompleted,
    isTopicCumulativeLocked,
    isTopicCumulativeCompleted
  } = useProgress();
  const { isAuthenticated } = useAuth();

  const language = programmingLanguages.find(l => l.id === languageId);

  if (!language) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-brand-navy">لغة البرمجة غير موجودة</h2>
        <Button variant="primary" onClick={() => onNavigate('/programming')}>
          العودة للمسار العملي
        </Button>
      </div>
    );
  }

  const completedCount = language.topics.filter(t => isTopicCompleted(t.id)).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Breadcrumb */}
      <div className="space-y-4">
        <Breadcrumb
          items={[
            { label: 'المسار العملي', onClick: () => onNavigate('/programming') },
            { label: language.nameAr, active: true }
          ]}
          onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
        />
      </div>

      {/* Language Header */}
      <div className="p-6 sm:p-8 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-black text-brand-navy">
              موضوعات مسار: {language.nameAr}
            </h1>
            <p className="text-xs sm:text-sm text-textSecondary">
              {language.topics.length} موضوعات متسلسلة • أكمل كل موضوع واجتز أسئلته لفتح التالي
            </p>
          </div>

          <div className="w-full md:w-96 shrink-0">
            <ProgressBar
              value={(completedCount / language.topics.length) * 100}
              size="md"
              showLabel
              label={`${completedCount}/${language.topics.length} موضوع مكتمل`}
              color={language.id === 'python' ? 'primary' : 'yellow'}
            />
          </div>
        </div>
      </div>

      {/* Topics List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-brand-navy flex items-center gap-2">
            <Terminal className="w-5 h-5 text-brand-purple" />
            <span>خطة التعلم المتسلسلة</span>
          </h2>
        </div>

        <div className="space-y-6">
          {language.topics.map(topic => {
            const completed = isTopicCompleted(topic.id);
            const locked = isTopicLocked(topic.id, language.id);
            const cumCompleted = isTopicCumulativeCompleted(topic.id);
            const cumLocked = isTopicCumulativeLocked(topic.id, language.id);

            return (
              <div key={topic.id} className="space-y-3">
                {/* Lesson (Topic) Card */}
                <TopicCard
                  topic={topic}
                  language={language}
                  isCompleted={completed}
                  isLocked={locked}
                  onSelectTopic={t => onSelectTopic(t.id)}
                />

                {/* Topic Comprehension Quiz Card (opens in a separate page) */}
                <Card
                  padding="md"
                  className={`border-r-4 transition-all duration-300 ${
                    completed
                      ? 'border-r-brand-green border-y border-l border-brand-border dark:border-slate-800 bg-white dark:bg-slate-900'
                      : locked
                      ? 'border-r-slate-300 dark:border-r-slate-700 border-y border-l border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 opacity-75'
                      : 'border-r-brand-purple border-y border-l border-brand-purple/30 bg-white dark:bg-slate-900 hover:border-brand-purple/60 hover:shadow-card-hover cursor-pointer'
                  }`}
                  onClick={!locked ? () => onNavigate(`/programming/quiz/${topic.id}`) : undefined}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          completed
                            ? 'bg-emerald-100 text-brand-green'
                            : locked
                            ? 'bg-slate-200 text-slate-400'
                            : 'bg-purple-50 text-brand-purple'
                        }`}
                      >
                        {locked ? (
                          <Lock className="w-4.5 h-4.5" />
                        ) : (
                          <QuizIcon className="w-6 h-6" />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-brand-navy">
                            اختبار فهم الموضوع {topic.topicNumber}: {topic.titleAr}
                          </h4>
                          {!completed && !locked && (
                            <Badge variant="primary" size="sm">متاح الآن</Badge>
                          )}
                        </div>
                        <p className="text-xs text-textMuted mt-0.5">
                          {topic.questions.length} أسئلة اختيار من متعدد • اجتز الاختبار لاعتماد إكمال الموضوع وفتح الموضوع التالي
                        </p>
                      </div>
                    </div>

                    <Button
                      variant={completed ? 'secondary' : 'primary'}
                      size="sm"
                      disabled={locked}
                      icon={locked ? <Lock className="w-3.5 h-3.5" /> : undefined}
                      onClick={e => {
                        e.stopPropagation();
                        if (!locked) onNavigate(`/programming/quiz/${topic.id}`);
                      }}
                      className="shrink-0 w-full sm:w-auto"
                    >
                      {completed ? 'مراجعة الاختبار' : locked ? 'أكمل الموضوع السابق أولاً' : 'ابدأ الاختبار'}
                    </Button>
                  </div>
                </Card>

                {/* Cumulative Questions Card (separate from the lesson) */}
                {topic.cumulativeQuestions && topic.cumulativeQuestions.length > 0 && (
                  <Card
                    padding="md"
                    className={`border-r-4 transition-all duration-300 ${
                      cumCompleted
                        ? 'border-r-brand-green border-y border-l border-brand-border dark:border-slate-800 bg-white dark:bg-slate-900'
                        : cumLocked
                        ? 'border-r-slate-300 dark:border-r-slate-700 border-y border-l border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 opacity-75'
                        : 'border-r-brand-purple border-y border-l border-brand-purple/30 bg-white dark:bg-slate-900 hover:border-brand-purple/60 hover:shadow-card-hover cursor-pointer'
                    }`}
                    onClick={!cumLocked ? () => onSelectCumulative(topic.id) : undefined}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            cumCompleted
                              ? 'bg-emerald-100 text-brand-green'
                              : cumLocked
                              ? 'bg-slate-200 text-slate-400'
                              : 'bg-purple-50 text-brand-purple'
                          }`}
                        >
                          {cumLocked ? (
                            <Lock className="w-4.5 h-4.5" />
                          ) : (
                            <Sparkles className="w-5 h-5" />
                          )}
                        </div>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-bold text-brand-navy">
                              الأسئلة التراكمية للمواضيع (1–{topic.topicNumber})
                            </h4>
                            {!cumCompleted && !cumLocked && (
                              <Badge variant="primary" size="sm">متاح الآن</Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <Button
                        variant={cumCompleted ? 'secondary' : 'primary'}
                        size="sm"
                        disabled={cumLocked}
                        icon={cumLocked ? <Lock className="w-3.5 h-3.5" /> : undefined}
                        onClick={e => {
                          e.stopPropagation();
                          if (!cumLocked) onSelectCumulative(topic.id);
                        }}
                        className="shrink-0 w-full sm:w-auto"
                      >
                        {cumCompleted ? 'مراجعة الأسئلة' : cumLocked ? 'أكمل الموضوع أولاً' : 'ابدأ الأسئلة'}
                      </Button>
                    </div>
                  </Card>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
