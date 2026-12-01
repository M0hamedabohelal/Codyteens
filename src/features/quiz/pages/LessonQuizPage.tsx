import { useAuth } from '@/features/auth';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { QuizEngine } from '@/features/quiz/components/QuizEngine';
import { ResultCard } from '@/features/quiz/components/ResultCard';
import { resolveAdminLockReason } from '@/lib/accessControl';
import { ExamResult, StudentProgress } from '@/shared/types';
import { Badge } from '@/shared/ui/Badge';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import { Button } from '@/shared/ui/Button';
import { LockedNotice } from '@/shared/ui/LockedNotice';
import { BookOpen } from 'lucide-react';
import React, { useState } from 'react';

export interface LessonQuizPageProps {
  lessonId: string;
  onNavigate: (path: string, param?: string) => void;
}

export const LessonQuizPage: React.FC<LessonQuizPageProps> = ({ lessonId, onNavigate }) => {
  const { getLessonById } = useCurriculum();
  const {
    isUnitTermLocked,
    isUnitAdminLocked = () => false,
    getUnitOverride = () => ({ mode: 'default' as const }),
    isLessonLocked,
    isLessonCompleted,
    applyServerProgress,
  } = useProgress();
  const { isAuthenticated } = useAuth();

  const [quizSubmittedResult, setQuizSubmittedResult] = useState<ExamResult | null>(null);

  const lessonData = getLessonById(lessonId);

  if (!lessonData) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-brand-navy">الدرس غير موجود</h2>
        <Button variant="primary" onClick={() => onNavigate('/curriculum')}>
          العودة للمنهج النظري
        </Button>
      </div>
    );
  }

  const { lesson, unit } = lessonData;
  const termLocked = isUnitTermLocked(unit.id);
  const adminLocked = isUnitAdminLocked(unit.id);
  const unitOverride = getUnitOverride(unit.id);
  const locked = isLessonLocked(lesson.id, unit.id);

  // Find next lesson if available
  const currentUnitLessons = unit.lessons;
  const currentLessonIndex = currentUnitLessons.findIndex((l) => l.id === lesson.id);
  const nextLessonInUnit =
    currentLessonIndex !== -1 && currentLessonIndex < currentUnitLessons.length - 1
      ? currentUnitLessons[currentLessonIndex + 1]
      : null;

  const handleQuizComplete = (result: ExamResult & { progress?: StudentProgress }) => {
    setQuizSubmittedResult(result);
    applyServerProgress(result.progress);
  };

  const handleNextStep = () => {
    if (nextLessonInUnit) {
      onNavigate(`/curriculum/lesson/${nextLessonInUnit.id}`);
    } else {
      // Last lesson in unit -> navigate to unit exam or curriculum
      onNavigate(`/curriculum/exam/${unit.id}`);
    }
  };

  if (locked) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LockedNotice
          variant={adminLocked || termLocked ? 'term' : 'sequence'}
          title={
            adminLocked
              ? `اختبار درس ${lesson.lessonNumber} مغلق مؤقتاً من الإدارة`
              : `اختبار درس ${lesson.lessonNumber}: ${lesson.title} مغلق حالياً`
          }
          reason={
            adminLocked
              ? resolveAdminLockReason(unitOverride)
              : termLocked
                ? 'هذا الاختبار ضمن محتوى الفصل الدراسي الثاني، وهو مغلق بالكامل حالياً أثناء الترم الأول.'
                : 'طبقاً لمنظومة التعلم المتسلسل، يجب إكمال ومذاكرة الدرس السابق واجتياز اختباره أولاً لفتح هذا الاختبار.'
          }
          recommendedAction="العودة للمنهج ومتابعة الدرس المتاح"
          onAction={() => onNavigate('/curriculum')}
        />
      </div>
    );
  }

  const title = `اختبار درس ${lesson.lessonNumber}: ${lesson.title}`;
  const subtitle = `الوحدة ${unit.unitNumber}: ${unit.title} • ${lesson.questions.length} أسئلة`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={[
          { label: 'المنهج النظري', onClick: () => onNavigate('/curriculum') },
          { label: unit.title, onClick: () => onNavigate('/curriculum') },
          { label: lesson.title, onClick: () => onNavigate(`/curriculum/lesson/${lesson.id}`) },
          { label: `اختبار درس ${lesson.lessonNumber}`, active: true },
        ]}
        onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
      />

      {quizSubmittedResult ? (
        <ResultCard
          result={quizSubmittedResult}
          questions={quizSubmittedResult.displayQuestions || lesson.questions}
          onRetry={() => setQuizSubmittedResult(null)}
          onContinue={handleNextStep}
          onReviewLesson={() => onNavigate(`/curriculum/lesson/${lesson.id}`)}
          continueLabel={
            nextLessonInUnit
              ? `الانتقال إلى الدرس التالي: ${nextLessonInUnit.title}`
              : `الانتقال إلى اختبار نهاية الوحدة ${unit.unitNumber}`
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="p-6 sm:p-8 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="purple" size="sm">
                  اختبار درس {lesson.lessonNumber}
                </Badge>
                <span className="text-xs text-textMuted">• الوحدة {unit.unitNumber}</span>
                {isLessonCompleted(lesson.id) && (
                  <Badge variant="success" size="sm">
                    تم اجتياز هذا الاختبار سابقاً ✓
                  </Badge>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-brand-navy">{title}</h1>
            </div>

            <Button
              variant="outline"
              size="sm"
              icon={<BookOpen className="w-4 h-4" />}
              onClick={() => onNavigate(`/curriculum/lesson/${lesson.id}`)}
              className="shrink-0 self-start md:self-center text-xs"
            >
              مراجعة شرح الدرس
            </Button>
          </div>

          {/* Quiz Engine */}
          <QuizEngine
            title={title}
            subtitle={subtitle}
            questions={lesson.questions}
            quizId={lesson.id}
            quizType="lesson"
            onComplete={handleQuizComplete}
          />
        </div>
      )}
    </div>
  );
};
