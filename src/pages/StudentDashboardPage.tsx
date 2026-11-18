import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { useCurriculum } from '../context/CurriculumContext';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { ProgressBar } from '../components/common/ProgressBar';
import {
  Play,
  BookOpen,
  Code2,
  Award,
  Calendar,
  ArrowLeft,
  Sparkles,
  TrendingUp,
  FileCheck2,
  Clock,
  Layers,
  ChevronLeft
} from 'lucide-react';

export interface StudentDashboardPageProps {
  onNavigate: (path: string, param?: string) => void;
}

export const StudentDashboardPage: React.FC<StudentDashboardPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const {
    progress,
    getTheoreticalProgress,
    getPracticalProgress,
    getOverallProgress,
    recentResults
  } = useProgress();
  const { units, programmingLanguages } = useCurriculum();

  const theoPercent = getTheoreticalProgress();
  const pracPercent = getPracticalProgress();
  const overallPercent = getOverallProgress();

  const gradeName =
    progress.selectedGradeId === 'grade-1' ? 'الصف الأول الثانوي' : 'الصف الثاني الثانوي';

  const handleContinueLearning = () => {
    if (progress.lastActiveItem?.link) {
      onNavigate(progress.lastActiveItem.link);
    } else {
      onNavigate('/curriculum/lesson/u1-l1');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 animate-fade-in">
      {/* 1. Welcome & Greeting Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-brand-primary">
              الفصل الدراسي الأول • العام الحالي
            </span>
            <Badge variant="purple" size="sm">{gradeName}</Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-brand-navy">
            أهلاً، {user?.name || 'أحمد'}
          </h1>
        </div>

        {/* Overall Progress Badge Ring */}
        <div className="flex items-center gap-4 bg-brand-secondaryBg/70 dark:bg-slate-800/80 p-4 rounded-xl border border-brand-border dark:border-slate-700 shrink-0">
          <div className="w-14 h-14 rounded-xl bg-brand-primary text-white flex flex-col items-center justify-center font-black shadow-md shadow-brand-primary/20">
            <span className="text-lg leading-none">{overallPercent}%</span>
            <span className="text-[9px] font-normal opacity-90 mt-0.5">الإنجاز</span>
          </div>
          <div>
            <span className="text-xs font-bold text-brand-navy block">المستوى العام</span>
          </div>
        </div>
      </div>

      {/* 2. Continue Learning Hero Card */}
      <Card
        padding="lg"
        className="border-2 border-brand-primary/30 bg-gradient-to-r from-brand-primary/5 via-white dark:via-slate-900 to-brand-purple/5 shadow-soft"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-brand-primary text-white flex items-center justify-center shadow-lg shadow-brand-primary/25 shrink-0">
              <Play className="w-7 h-7 fill-white ml-0.5" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-brand-primary">
                  {progress.lastActiveItem ? 'آخر درس وصلت له' : 'نقطة الانطلاق'}
                </span>
                <span className="text-[10px] bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-md font-bold">
                  {progress.lastActiveItem ? 'جاهز للمتابعة' : 'ابدأ الآن'}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-brand-navy">
                {progress.lastActiveItem?.title || 'ابدأ مسارك التعليمي'}
              </h3>
              <p className="text-xs text-textSecondary">
                {progress.lastActiveItem?.subtitle || 'الوحدة الأولى • الدرس الأول: مدخل إلى تكنولوجيا المعلومات'}
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            icon={<ArrowLeft className="w-5 h-5 rtl:rotate-0" />}
            iconPosition="end"
            onClick={handleContinueLearning}
            className="shrink-0 self-stretch sm:self-center"
          >
            {progress.lastActiveItem ? 'متابعة الدرس' : 'ابدأ أول درس'}
          </Button>
        </div>
      </Card>

      {/* 3. Main Learning Paths (Dual Paths) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-brand-navy">المسارات التعليمية الرئيسية</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Path 1: Theoretical Curriculum */}
          <Card
            padding="lg"
            hoverable
            onClick={() => onNavigate('/curriculum')}
            className="border border-brand-border dark:border-slate-800 cursor-pointer bg-white dark:bg-slate-900 group"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-brand-navy group-hover:text-brand-primary transition-colors">
                      المنهج النظري
                    </h3>
                    <p className="text-xs text-textMuted">4 وحدات • شرح وفيديوهات وملخصات</p>
                  </div>
                </div>
                <Badge variant="primary" size="sm">المنهج الوزاري</Badge>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-textSecondary">التقدم في المنهج النظري</span>
                  <span className="text-brand-primary text-sm">{theoPercent}%</span>
                </div>
                <ProgressBar value={theoPercent} color="primary" size="md" />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-brand-border text-xs text-textSecondary">
                <span>تم إنجاز {progress.completedLessons.length} دروس واختبارات</span>
                <span className="text-brand-primary font-bold flex items-center gap-1 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                  <span>فتح المنهج</span>
                  <ChevronLeft className="w-4 h-4 rtl:rotate-0" />
                </span>
              </div>
            </div>
          </Card>

          {/* Path 2: Practical Programming */}
          <Card
            padding="lg"
            hoverable
            onClick={() => onNavigate('/programming')}
            className="border border-brand-border dark:border-slate-800 cursor-pointer bg-white dark:bg-slate-900 group"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-brand-purple flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Code2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-brand-navy group-hover:text-brand-purple transition-colors">
                      المسار العملي البرمجي
                    </h3>
                    <p className="text-xs text-textMuted">بايثون وجافاسكريبت • تشغيل كود فوري</p>
                  </div>
                </div>
                <Badge variant="purple" size="sm">تطبيق عملي</Badge>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-textSecondary">التقدم في المسار العملي</span>
                  <span className="text-brand-purple text-sm">{pracPercent}%</span>
                </div>
                <ProgressBar value={pracPercent} color="purple" size="md" />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-brand-border dark:border-slate-800 text-xs text-textSecondary">
                <span>تم إنجاز {progress.completedTopics.length} موضوعات برمجية</span>
                <span className="text-brand-purple font-bold flex items-center gap-1 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                  <span>فتح المسار</span>
                  <ChevronLeft className="w-4 h-4 rtl:rotate-0" />
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* 4. Recent Exam Results & Achievements */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-brand-navy">آخر نتائج الاختبارات والتقييمات</h2>
          <button
            onClick={() => onNavigate('/progress')}
            className="text-xs font-bold text-brand-primary hover:underline flex items-center gap-1"
          >
            <span>عرض التقرير الشامل</span>
            <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-0" />
          </button>
        </div>

        {recentResults.length === 0 ? (
          <Card padding="md" className="border border-brand-border dark:border-slate-800 text-center text-xs text-textMuted py-8">
            لم تسجل نتائج اختبارات بعد. ابدأ حل أسئلة نهاية الدروس لتظهر هنا!
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentResults.slice(0, 3).map((res, idx) => (
              <Card
                key={idx}
                padding="md"
                className="border border-brand-border dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-brand-navy line-clamp-1">
                    {res.title}
                  </span>
                  <Badge variant={res.passed ? 'success' : 'danger'} size="sm">
                    {res.percentage}%
                  </Badge>
                </div>

                <div className="flex items-center justify-end text-xs text-textMuted pt-2 border-t border-brand-border/60">
                  <span className="font-mono text-[11px]">{res.date.split(' ')[0]}</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

