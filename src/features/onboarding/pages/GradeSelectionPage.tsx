import React from 'react';
import { useAuth } from '@/features/auth';
import { useProgress } from '@/features/progress';
import { mockGrades } from '@/features/curriculum/data/mockCurriculum';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import {
  GraduationCap,
  ArrowLeft,
  BookOpen,
  Code2,
  CheckCircle2,
  Sparkles,
  School
} from 'lucide-react';

export interface GradeSelectionPageProps {
  onNavigate: (path: string) => void;
}

export const GradeSelectionPage: React.FC<GradeSelectionPageProps> = ({ onNavigate }) => {
  const { setGrade, user } = useAuth();
  const { progress, setSelectedGradeId } = useProgress();

  const handleSelectGrade = (gradeId: string) => {
    setGrade(gradeId);
    setSelectedGradeId(gradeId);
    if (user?.email) {
      const emailLower = user.email.toLowerCase().trim();
      localStorage.setItem(`egypt_edu_grade_selected_${emailLower}`, 'true');
      localStorage.setItem(`egypt_edu_grade_${emailLower}`, gradeId);
    }
    localStorage.setItem('egypt_edu_grade_selected', 'true');
    setTimeout(() => {
      onNavigate('/dashboard');
    }, 100);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 animate-fade-in text-center space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary" size="md">
          تخصيص المنهج
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-black text-brand-navy">
          اختار صفك الدراسي
        </h1>
        <p className="text-sm sm:text-base text-textSecondary max-w-lg mx-auto">
          اختر المرحلة الدراسية لتخصيص محتوى المنهج النظري والمسارات التطبيقية ونماذج الامتحانات المناسبة لصفك.
        </p>
      </div>

      {/* Grade Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-right">
        {mockGrades.map((grade, index) => {
          const isCurrentSelected = (user?.gradeId || progress.selectedGradeId) === grade.id;
          const isFirst = index === 0;

          return (
            <Card
              key={grade.id}
              padding="lg"
              hoverable
              onClick={() => handleSelectGrade(grade.id)}
              className={`cursor-pointer transition-all duration-300 relative border-2 ${
                isCurrentSelected
                  ? 'border-brand-primary ring-4 ring-brand-primary/10 shadow-soft-lg bg-white dark:bg-slate-900'
                  : 'border-brand-border dark:border-slate-800 hover:border-brand-primary/50 bg-white dark:bg-slate-900'
              }`}
            >
              {isCurrentSelected && (
                <div className="absolute top-4 left-4">
                  <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3 h-3" />}>
                    الصف المحدد حالياً
                  </Badge>
                </div>
              )}

              <div className="space-y-5">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shrink-0 shadow-sm ${
                      index === 0
                        ? 'bg-brand-primary text-white shadow-brand-primary/20'
                        : index === 1
                        ? 'bg-brand-purple text-white shadow-brand-purple/20'
                        : 'bg-emerald-600 text-white shadow-emerald-600/20'
                    }`}
                  >
                    {index + 1}
                  </div>

                  <div>
                    <span className="text-xs font-bold text-textMuted block">
                      المرحلة الثانوية العامة
                    </span>
                    <h3 className="text-xl font-black text-brand-navy mt-0.5">
                      {grade.name}
                    </h3>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-textSecondary leading-relaxed">
                  {grade.description}
                </p>

                {/* Topics preview */}
                <div className="p-3.5 rounded-xl bg-brand-secondaryBg/60 border border-brand-border space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-brand-navy">
                    <BookOpen className="w-3.5 h-3.5 text-brand-primary" />
                    <span>المنهج النظري: 4 وحدات (16 درساً واختبارات معتمدة)</span>
                  </div>
                  <div className="flex items-center gap-2 font-semibold text-brand-navy">
                    <Code2 className="w-3.5 h-3.5 text-brand-purple" />
                    <span>المسار البرمجي: Python وتطبيقات عملية مع بيئة تشغيل فورية</span>
                  </div>
                </div>

                <Button
                  variant={isCurrentSelected ? 'primary' : 'secondary'}
                  size="md"
                  fullWidth
                  icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
                  iconPosition="end"
                  onClick={e => {
                    e.stopPropagation();
                    handleSelectGrade(grade.id);
                  }}
                >
                  {isCurrentSelected ? 'محدد حالياً (الدخول للمقرر)' : `الدخول لمقرر ${grade.name}`}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="text-xs text-textMuted pt-4">
        <span>يمكنك التبديل بين الصفوف الدراسية في أي وقت من القائمة العلوية للحساب.</span>
      </div>
    </div>
  );
};

