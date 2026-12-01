import React, { useState } from 'react';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { QuizEngine } from '@/features/quiz/components/QuizEngine';
import { ResultCard } from '@/features/quiz/components/ResultCard';
import { LockedNotice } from '@/shared/ui/LockedNotice';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { ExamResult, StudentProgress } from '@/shared/types';
import { Award, CheckCircle2, Lock, ArrowLeft } from 'lucide-react';
import { resolveAdminLockReason } from '@/lib/accessControl';

export interface UnitExamPageProps {
  unitId?: string;
  cumulativeExamId?: string;
  onNavigate: (path: string, param?: string) => void;
}

export const UnitExamPage: React.FC<UnitExamPageProps> = ({
  unitId,
  cumulativeExamId,
  onNavigate
}) => {
  const { getUnitById, getCumulativeExamById } = useCurriculum();
  const {
    isUnitTermLocked,
    isExamTermLocked,
    isUnitAdminLocked = () => false,
    isExamAdminLocked = () => false,
    getUnitOverride = () => ({ mode: 'default' as const }),
    getExamOverride = () => ({ mode: 'default' as const }),
    isUnitExamLocked,
    isUnitExamCompleted,
    isCumulativeExamLocked,
    isCumulativeExamCompleted,
    applyServerProgress,
  } = useProgress();
  const { isAuthenticated } = useAuth();

  const [examResult, setExamResult] = useState<ExamResult | null>(null);

  const unit = unitId ? getUnitById(unitId) : undefined;
  const cumExam = cumulativeExamId ? getCumulativeExamById(cumulativeExamId) : undefined;

  const isCumulative = !!cumulativeExamId;
  const termLocked = isCumulative
    ? (cumulativeExamId ? isExamTermLocked(cumulativeExamId) : false)
    : (unitId ? isUnitTermLocked(unitId) : false);
  const adminLocked = isCumulative
    ? (cumulativeExamId ? isExamAdminLocked(cumulativeExamId) : false)
    : (unitId ? isUnitAdminLocked(unitId) : false);
  const overrideEntry = isCumulative
    ? (cumulativeExamId ? getExamOverride(cumulativeExamId) : undefined)
    : (unitId ? getUnitOverride(unitId) : undefined);
  const isLocked = isCumulative
    ? isCumulativeExamLocked(cumulativeExamId!)
    : unitId
    ? isUnitExamLocked(unitId)
    : false;

  const title = isCumulative
    ? cumExam?.title || 'اختبار تراكمي'
    : `اختبار الوحدة ${unit?.unitNumber}: ${unit?.title}`;

  const subtitle = isCumulative
    ? 'تقييم شامل يغطي الوحدات المكتملة'
    : `تقييم شامل لجميع دروس الوحدة ${unit?.unitNumber}`;

  const passingPercentage = isCumulative ? (cumExam?.passingScorePercentage || 70) : 60;
  const timeLimit = isCumulative ? (cumExam?.timeLimitMinutes || 20) : undefined;

  const questions = isCumulative ? cumExam?.questions || [] : unit?.examQuestions || [];
  const quizId = isCumulative ? cumulativeExamId! : unitId!;
  const quizType: ExamResult['type'] = isCumulative ? 'cumulative_exam' : 'unit_exam';

  const handleComplete = (result: ExamResult & { progress?: StudentProgress }) => {
    setExamResult(result);
    applyServerProgress(result.progress);
  };

  if (isLocked) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LockedNotice
          variant={adminLocked || termLocked ? 'term' : 'sequence'}
          title={adminLocked ? `${title} مغلق من الإدارة` : `${title} مغلق حالياً`}
          reason={
            adminLocked
              ? resolveAdminLockReason(overrideEntry)
              : termLocked
              ? 'هذا الامتحان ضمن محتوى الفصل الدراسي الثاني، وهو مغلق بالكامل حالياً أثناء الترم الأول.'
              : isCumulative
              ? 'يجب إكمال واجتياز اختبارات الوحدات السابقة المحددة لفتح هذا الاختبار التراكمي.'
              : 'يجب إكمال جميع الدروس الأربعة في هذه الوحدة أولاً لفتح اختبار الوحدة الشامل.'
          }
          recommendedAction="العودة للمنهج النظري"
          onAction={() => onNavigate('/curriculum')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      <Breadcrumb
        items={[
          { label: 'المنهج النظري', onClick: () => onNavigate('/curriculum') },
          { label: title, active: true }
        ]}
        onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
      />

      {examResult ? (
        <ResultCard
          result={examResult}
          questions={questions}
          onRetry={() => setExamResult(null)}
          onContinue={() => onNavigate('/curriculum')}
          onReviewLesson={() => onNavigate('/curriculum')}
          continueLabel="العودة إلى خريطة المنهج ومتابعة التعلم"
        />
      ) : (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="purple" size="md">
              {isCumulative ? 'اختبار تراكمي متعدد الوحدات' : 'اختبار نهاية الوحدة'}
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-black text-brand-navy">{title}</h1>
            <p className="text-xs sm:text-sm text-textSecondary max-w-lg mx-auto">
              {subtitle} • {questions.length} أسئلة اختبار اختيار من متعدد. نسبة النجاح المطلوبة {passingPercentage}%.
              {timeLimit && ` • المدة الزمنية: ${timeLimit} دقيقة.`}
            </p>
          </div>

          <QuizEngine
            title={title}
            subtitle={subtitle}
            questions={questions}
            quizId={quizId}
            quizType={quizType}
            passingScorePercentage={passingPercentage}
            timeLimitMinutes={timeLimit}
            onComplete={handleComplete}
            onCancel={() => onNavigate('/curriculum')}
          />
        </div>
      )}
    </div>
  );
};

