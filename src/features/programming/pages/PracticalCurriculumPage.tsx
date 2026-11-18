import React from 'react';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { Card } from '@/shared/ui/Card';
import { Badge } from '@/shared/ui/Badge';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import { ProgressBar } from '@/shared/ui/ProgressBar';
import { Code2, Sparkles, Terminal, ArrowLeft, Layers, CheckCircle2 } from 'lucide-react';

export interface PracticalCurriculumPageProps {
  onNavigate: (path: string, param?: string) => void;
  onSelectLanguage: (languageId: string) => void;
}

export const PracticalCurriculumPage: React.FC<PracticalCurriculumPageProps> = ({
  onNavigate,
  onSelectLanguage
}) => {
  const { programmingLanguages } = useCurriculum();
  const { isTopicCompleted } = useProgress();
  const { isAuthenticated } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Breadcrumb */}
      <div className="space-y-4">
        <Breadcrumb
          items={[{ label: 'المسار العملي البرمجي', active: true }]}
          onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
        />
      </div>

      {/* Language Selection: 2 Major Programming Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-brand-navy">لغات البرمجة المتاحة</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {programmingLanguages.map(lang => {
            const isPython = lang.id === 'python';

            return (
              <Card
                key={lang.id}
                padding="md"
                hoverable
                onClick={() => onSelectLanguage(lang.id)}
                className="cursor-pointer transition-all duration-300 border-2 border-brand-border dark:border-slate-800 hover:border-brand-primary/40 bg-white dark:bg-slate-900 group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-mono font-bold text-lg shrink-0 ${
                        isPython
                          ? 'bg-brand-primary text-white shadow-md shadow-brand-primary/20'
                          : 'bg-brand-yellow text-slate-900 shadow-md shadow-amber-400/20'
                      }`}
                    >
                      {isPython ? 'Py' : 'JS'}
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-brand-navy group-hover:text-brand-primary transition-colors">
                        {lang.nameAr} ({lang.name})
                      </h3>
                      <span className="text-xs text-textMuted">{lang.badge}</span>
                    </div>
                  </div>

                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-brand-secondaryBg dark:bg-slate-800 text-brand-navy dark:text-slate-200 shrink-0">
                    {lang.topics.length} موضوعات
                  </span>
                </div>

                {/* Per-language progress bar */}
                <div className="mt-4">
                  <ProgressBar
                    value={(lang.topics.filter(t => isTopicCompleted(t.id)).length / lang.topics.length) * 100}
                    size="sm"
                    showLabel
                    label={`${lang.topics.filter(t => isTopicCompleted(t.id)).length}/${lang.topics.length} موضوع مكتمل`}
                    color={isPython ? 'primary' : 'yellow'}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
