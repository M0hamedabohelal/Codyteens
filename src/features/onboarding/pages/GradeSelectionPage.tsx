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
  Calendar,
  Layers,
  CheckCircle2,
  Sparkles,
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 animate-fade-in text-center space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary" size="md">
          تخصيص المنهج الدراسي
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-black text-brand-navy">
          اختار صفك الدراسي
        </h1>
        <p className="text-sm sm:text-base text-textSecondary max-w-xl mx-auto">
          اختر مرحلتك الدراسية للوصول الفوري إلى المنهج المخصص لك — الصف الأول بنظام الفصلين الدراسيين، أو الصف الثاني بمقرر العام الشامل بالوحدات.
        </p>
      </div>

      {/* Grade Cards Grid (2 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-right max-w-4xl mx-auto">
        {mockGrades.map((grade, index) => {
          const isCurrentSelected = (user?.gradeId || progress.selectedGradeId) === grade.id;
          const isGrade1 = grade.id === 'grade-1';

          return (
            <Card
              key={grade.id}
              padding="lg"
              hoverable
              onClick={() => handleSelectGrade(grade.id)}
              className={`cursor-pointer transition-all duration-300 relative border-2 flex flex-col justify-between ${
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
                      isGrade1
                        ? 'bg-brand-primary text-white shadow-brand-primary/20'
                        : 'bg-brand-purple text-white shadow-brand-purple/20'
                    }`}
                  >
                    {isGrade1 ? '1' : '2'}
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

                {/* Structure badge */}
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      isGrade1
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                        : 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                    }`}
                  >
                    {isGrade1 ? (
                      <>
                        <Calendar className="w-3.5 h-3.5" />
                        نظام الفصلين الدراسيين (ترمين: ترم أول + ترم ثانٍ)
                      </>
                    ) : (
                      <>
                        <Layers className="w-3.5 h-3.5" />
                        مقرر العام كاملاً (على بعضه بالوحدات فقط)
                      </>
                    )}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-textSecondary leading-relaxed">
                  {isGrade1
                    ? 'منهج مخصص وموزع بالتساوي على فصلين دراسيين: الترم الأول يغطي الوحدتين 1 و 2، والترم الثاني يغطي الوحدتين 3 و 4 مع اختبارات كل ترم.'
                    : 'منهج متكامل على بعضه بالوحدات المباشرة: 4 وحدات متسلسلة لقواعد البيانات والشبكات والذكاء الاصطناعي مع امتحانات تراكمية.'}
                </p>

                {/* Topics preview */}
                <div className="p-3.5 rounded-xl bg-brand-secondaryBg/60 border border-brand-border space-y-2 text-xs">
                  {isGrade1 ? (
                    <>
                      <div className="flex items-center gap-2 font-semibold text-brand-navy">
                        <BookOpen className="w-3.5 h-3.5 text-brand-primary" />
                        <span>الترم الأول: الوحدة 1 (نظم التشغيل) + الوحدة 2 (الخوارزميات)</span>
                      </div>
                      <div className="flex items-center gap-2 font-semibold text-brand-navy">
                        <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                        <span>الترم الثاني: الوحدة 3 (تصميم HTML) + الوحدة 4 (الأمن الرقمي)</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 font-semibold text-brand-navy">
                        <Layers className="w-3.5 h-3.5 text-brand-purple" />
                        <span>مقسم بالوحدات فقط: 4 وحدات دراسية متصلة على مدار العام</span>
                      </div>
                      <div className="flex items-center gap-2 font-semibold text-brand-navy">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>الامتحانات التراكمية: تقييم شامل بعد الوحدات واختبارات نهائية</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="pt-4">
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
        <span>يمكنك التبديل بين الصفين الدراسيين في أي وقت من القائمة العلوية أو من داخل صفحة المنهج.</span>
      </div>
    </div>
  );
};
