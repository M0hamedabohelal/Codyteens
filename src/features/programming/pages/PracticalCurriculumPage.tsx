import React from 'react';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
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

      {/* Playground Quick Launch Hero Card */}
      <div className="p-6 sm:p-7 rounded-[26px] bg-[var(--surface)] border border-[var(--line)] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5 transition-all">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-heading font-bold text-[var(--primary)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              المعمل البرمجي التفاعلي 2.0
            </span>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 font-bold border border-emerald-500/20">
              بايثون • جافاسكريبت • ويب • C++ • SQL
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-heading font-bold text-[var(--ink)] leading-snug">
            تريد تجربة وكتابة كود حر دون التقيد بدرس معين؟
          </h3>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            افتح محرر الأكواد الشامل واكتب وشغّل أشهر لغات البرمجة مباشرة داخل المتصفح مع كونسول ومخرجات فورية.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={<Terminal className="w-4 h-4" />}
          onClick={() => onNavigate('/playground')}
          className="shrink-0 text-xs sm:text-sm font-bold whitespace-nowrap px-6 py-3 rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
        >
          فتح محرر الأكواد 🚀
        </Button>
      </div>

      {/* Language Selection: 2 Major Programming Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--ink)]">لغات البرمجة المتاحة</h2>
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
                className="cursor-pointer transition-all duration-300 border border-[var(--line)] hover:border-[var(--primary)]/60 bg-[var(--surface)] group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-mono font-black text-lg shrink-0 transition-transform group-hover:scale-105 shadow-xs ${
                        isPython
                          ? 'bg-[#3776AB]/15 text-[#3776AB] border border-[#3776AB]/30 dark:bg-[#3776AB]/25 dark:text-[#64B5F6] dark:border-[#3776AB]/50'
                          : 'bg-[#F7DF1E]/20 text-[#856404] border border-[#F7DF1E]/40 dark:bg-[#F7DF1E]/20 dark:text-[#FFD54F] dark:border-[#F7DF1E]/30'
                      }`}
                    >
                      {isPython ? 'Py' : 'JS'}
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[var(--ink)] group-hover:text-[var(--primary)] transition-colors">
                        {lang.nameAr} ({lang.name})
                      </h3>
                      <span className="text-xs text-[var(--ink-muted)]">{lang.badge}</span>
                    </div>
                  </div>

                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[var(--bg-alt)] text-[var(--ink)] border border-[var(--line)] shrink-0">
                    {lang.topics.length} موضوعات
                  </span>
                </div>

                {/* Per-language progress bar with dedicated comfortable footer spacing */}
                <div className="mt-5 pt-3.5 border-t border-[var(--line)]/60">
                  <ProgressBar
                    value={(lang.topics.filter(t => isTopicCompleted(t.id)).length / lang.topics.length) * 100}
                    size="md"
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
