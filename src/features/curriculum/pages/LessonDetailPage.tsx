import React, { useEffect } from 'react';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { VideoPlayer } from '@/shared/media/VideoPlayer';
import { PdfViewer } from '@/shared/media/PdfViewer';
import { LockedNotice } from '@/shared/ui/LockedNotice';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import {
  CheckCircle2,
  Lock,
  ArrowLeft,
  FileText,
  Play,
  RotateCcw
} from 'lucide-react';
import { QuizIcon } from '@/shared/icons/QuizIcon';

export interface LessonDetailPageProps {
  lessonId: string;
  initialSection?: 'video' | 'pdf';
  onNavigate: (path: string, param?: string) => void;
}

export const LessonDetailPage: React.FC<LessonDetailPageProps> = ({
  lessonId,
  initialSection,
  onNavigate
}) => {
  const { getLessonById } = useCurriculum();
  const { isLessonLocked, isLessonCompleted, progress, setLastActive } = useProgress();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const shouldScrollToPdf =
      initialSection === 'pdf' ||
      window.location.hash.includes('section=pdf') ||
      sessionStorage.getItem('scroll_to_section') === 'summary-section';

    if (shouldScrollToPdf) {
      sessionStorage.removeItem('scroll_to_section');
      const timer = setTimeout(() => {
        const el = document.getElementById('summary-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [lessonId, initialSection]);

  const lessonData = getLessonById(lessonId);

  // Update lastActiveItem when student visits an unlocked lesson (T2-03 / D-09)
  useEffect(() => {
    if (lessonData && !isLessonLocked(lessonData.lesson.id, lessonData.unit.id)) {
      setLastActive({
        type: 'lesson',
        id: lessonData.lesson.id,
        title: lessonData.lesson.title,
        subtitle: `${lessonData.unit.title} • الدرس ${lessonData.lesson.lessonNumber}`,
        link: `/curriculum/lesson/${lessonData.lesson.id}`
      });
    }
  }, [lessonId]);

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
  const locked = isLessonLocked(lesson.id, unit.id);
  const completed = isLessonCompleted(lesson.id);
  const quizResult = progress.examResults[lesson.id];

  if (locked) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LockedNotice
          title={`الدرس ${lesson.lessonNumber}: ${lesson.title} مغلق حالياً`}
          reason="طبقاً لمنظومة التعلم المتسلسل، يجب إكمال الدرس السابق واجتياز أسئلة الفهم الخاصة به أولاً لفتح هذا الدرس."
          recommendedAction="العودة للمنهج ومتابعة الدرس المتاح"
          onAction={() => onNavigate('/curriculum')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={[
          { label: 'المنهج النظري', onClick: () => onNavigate('/curriculum') },
          { label: unit.title, onClick: () => onNavigate('/curriculum') },
          { label: `الدرس ${lesson.lessonNumber}: ${lesson.title}`, active: true }
        ]}
        onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
      />

      {/* Lesson Header Banner */}
      <div className="p-6 sm:p-8 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-brand-primary">الوحدة {unit.unitNumber}</span>
            <span className="text-xs text-textMuted">• الدرس {lesson.lessonNumber}</span>
            {completed && <Badge variant="success" size="sm">تم اجتياز اختبار الدرس بنجاح ✓</Badge>}
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-brand-navy">
            {lesson.title}
          </h1>
        </div>

      </div>

      {/* Main Content Areas */}
      <div className="space-y-10">
        {/* 1. Video Section */}
        <section id="video-section" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2">
              <Play className="w-5 h-5 text-brand-primary fill-brand-primary" />
              <span>فيديو شرح الدرس التفاعلي</span>
            </h2>
            <span className="text-xs text-textMuted">المدة: {lesson.durationMinutes} دقيقة</span>
          </div>

          <VideoPlayer
            title={lesson.title}
            duration={lesson.videoDuration}
            videoUrl={lesson.videoUrl}
          />
        </section>

        {/* 2. Lesson Summary PDF Section */}
        <section id="summary-section" className="space-y-3 scroll-mt-24">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-purple" />
              <span>ملخص الدرس</span>
            </h2>
          </div>

          <PdfViewer
            title={lesson.pdfTitle}
            pdfUrl={lesson.pdfUrl}
            pagesCount={lesson.pdfPages}
            fileSize={lesson.pdfSize}
          />
        </section>

        {/* 3. Next Step CTA: Go to Lesson Quiz Card / Page */}
        <Card
          padding="lg"
          className="border-2 border-brand-purple/30 bg-gradient-to-r from-purple-50/60 via-white dark:via-slate-900 to-brand-primary/5 shadow-soft"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-purple text-white flex items-center justify-center shadow-lg shadow-brand-purple/20 shrink-0">
                <QuizIcon className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="purple" size="sm">الخطوة التالية</Badge>
                  {completed && (
                    <Badge variant="success" size="sm">
                      تم الاجتياز سابقاً ({quizResult?.percentage || 100}%) ✓
                    </Badge>
                  )}
                </div>

                <h3 className="text-lg sm:text-xl font-black text-brand-navy">
                  اختبار درس: {lesson.title}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 self-stretch sm:self-center">
              <Button
                variant="outline"
                size="md"
                onClick={() => onNavigate('/curriculum')}
                className="w-full sm:w-auto text-xs"
              >
                العودة للمنهج
              </Button>

              <Button
                variant="primary"
                size="md"
                icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
                iconPosition="end"
                onClick={() => onNavigate(`/curriculum/quiz/${lesson.id}`)}
                className="w-full sm:w-auto text-xs bg-brand-purple hover:bg-brand-purple/90 border-transparent shadow-md shadow-brand-purple/20"
              >
                {completed ? 'إعادة اختبار الدرس' : 'ابدأ اختبار الدرس الآن'}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
