import React, { useEffect, useState } from 'react';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { VideoPlayer } from '@/shared/media/VideoPlayer';
import { PdfViewer } from '@/shared/media/PdfViewer';
import { UniversalCodeEditor } from '@/features/programming';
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
  RotateCcw,
  Clock,
  Code2,
  Sparkles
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
  const [splitPracticeMode, setSplitPracticeMode] = useState(false);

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
    <div className={`mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in transition-all duration-300 ${splitPracticeMode ? 'max-w-[1700px]' : 'max-w-5xl'}`}>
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
      <div className="p-6 sm:p-8 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] font-heading font-semibold text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
              الوحدة {unit.unitNumber}: {unit.title}
            </span>
            <span className="px-3 py-1 rounded-full bg-[var(--bg-alt)] text-[var(--ink-muted)] font-heading font-medium text-xs">
              الدرس {lesson.lessonNumber}
            </span>
            <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--bg-alt)] text-[var(--ink-muted)] font-mono text-xs">
              <Clock className="w-3.5 h-3.5" />
              {lesson.durationMinutes} دقيقة
            </span>
            {completed && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 font-heading font-semibold text-xs border border-emerald-500/20">
                <CheckCircle2 className="w-3.5 h-3.5" />
                تم اجتياز اختبار الدرس ({quizResult?.percentage || 100}%)
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-bold text-[var(--ink)] tracking-tight">
            {lesson.title}
          </h1>

          {lesson.description && (
            <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed max-w-3xl font-body">
              {lesson.description}
            </p>
          )}
        </div>

        {/* Quick Actions Anchor Pills */}
        <div className="flex items-center gap-2.5 shrink-0 self-start md:self-center flex-wrap">
          {/* Distinctive Split Screen Practice Button */}
          <button
            type="button"
            onClick={() => {
              setSplitPracticeMode(prev => !prev);
              const el = document.getElementById('video-section');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-heading font-bold transition-all shadow-md cursor-pointer select-none ${
              splitPracticeMode
                ? 'bg-[var(--accent)] text-white shadow-[var(--accent)]/30 ring-2 ring-[var(--accent)]/40'
                : 'bg-gradient-to-r from-[var(--primary)] via-emerald-600 to-teal-600 hover:opacity-95 text-white shadow-emerald-700/20'
            }`}
            title="التطبيق العملي بالكود بجانب الفيديو"
          >
            <Code2 className="w-4 h-4 animate-pulse" />
            <span>{splitPracticeMode ? 'إغلاق المحرر الجانبي' : '💻 التطبيق العملي بجانب الفيديو'}</span>
            <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-mono">LIVE</span>
          </button>

          <a
            href="#video-section"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors text-xs font-heading font-semibold cursor-pointer shadow-2xs"
          >
            <Play className="w-3.5 h-3.5 fill-current rtl:rotate-180" />
            <span>فيديو الشرح</span>
          </a>
          <a
            href="#summary-section"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bg-alt)] text-[var(--ink)] hover:bg-[var(--line)] transition-colors text-xs font-heading font-semibold cursor-pointer border border-[var(--line)]"
          >
            <FileText className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>ملخص PDF</span>
          </a>
        </div>
      </div>

      {/* Main Content Areas */}
      <div className="space-y-10">
        {/* 1. Video Section (with Split-Screen Live Coding Option) */}
        <section id="video-section" className="space-y-4 scroll-mt-24">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-lg sm:text-xl font-heading font-bold text-[var(--ink)] flex items-center gap-2">
              <Play className="w-5 h-5 text-[var(--primary)] fill-[var(--primary)] rtl:rotate-180" />
              <span>فيديو شرح الدرس التفاعلي</span>
            </h2>

            <div className="flex items-center gap-2.5">
              <span className="text-xs font-mono text-[var(--ink-muted)] hidden sm:inline">
                المدة: {lesson.durationMinutes} دقيقة
              </span>

              {/* Distinctive Button on Video Header */}
              <button
                type="button"
                onClick={() => setSplitPracticeMode(prev => !prev)}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-heading font-bold transition-all shadow-xs cursor-pointer select-none ${
                  splitPracticeMode
                    ? 'bg-[var(--accent)] text-white ring-2 ring-[var(--accent)]/30'
                    : 'bg-[var(--primary-soft)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white border border-[var(--primary)]/20'
                }`}
              >
                <Code2 className="w-4 h-4" />
                <span>{splitPracticeMode ? 'إلغاء التقسيم الجانبي' : 'فتح محرر الأكواد بجانب الفيديو 💻'}</span>
              </button>
            </div>
          </div>

          {/* Conditional Split-Screen vs Standard Video View */}
          {splitPracticeMode ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start animate-fade-in">
              {/* Right Side (in RTL): Explanation Video */}
              <div className="space-y-3">
                <VideoPlayer
                  title={lesson.title}
                  duration={lesson.videoDuration}
                  videoUrl={lesson.videoUrl}
                />
                <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--ink-muted)] flex items-center gap-2.5 shadow-2xs font-body">
                  <span className="text-base">💡</span>
                  <span>
                    شغّل الفيديو الآن وقم بتطبيق وتجربة الأكواد مباشرة على اليسار دون مغادرة الدرس!
                  </span>
                </div>
              </div>

              {/* Left Side (in RTL): Universal Live Code Editor */}
              <div className="space-y-2">
                <UniversalCodeEditor
                  initialLanguage="python"
                  lessonContext={lesson.title}
                  height="540px"
                  showLanguageSelector={true}
                />
              </div>
            </div>
          ) : (
            <VideoPlayer
              title={lesson.title}
              duration={lesson.videoDuration}
              videoUrl={lesson.videoUrl}
            />
          )}
        </section>

        {/* 2. Lesson Summary PDF Section */}
        <section id="summary-section" className="space-y-4 scroll-mt-24">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-heading font-bold text-[var(--ink)] flex items-center gap-2">
              <FileText className="w-5 h-5 text-[var(--accent)]" />
              <span>ملخص الدرس وكتيب المفاهيم</span>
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
        <div className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-all hover:border-[var(--primary)]/50">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[var(--primary)] text-white flex items-center justify-center shadow-lg shadow-[var(--primary)]/20 shrink-0">
              <QuizIcon className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-heading font-semibold bg-[var(--primary-soft)] text-[var(--primary)]">
                  الخطوة التالية
                </span>
                {completed && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-heading font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                    تم الاجتياز سابقاً ({quizResult?.percentage || 100}%) ✓
                  </span>
                )}
              </div>

              <h3 className="text-lg sm:text-xl font-heading font-bold text-[var(--ink)]">
                اختبار درس: {lesson.title}
              </h3>
              <p className="text-xs text-[var(--ink-muted)] font-body">
                أسئلة اختيار من متعدد تحاكي نموذج امتحان التابلت المدرسي لقياس نواتج التعلم
              </p>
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
              className="w-full sm:w-auto text-xs"
            >
              {completed ? 'إعادة اختبار الدرس' : 'ابدأ اختبار الدرس الآن'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
