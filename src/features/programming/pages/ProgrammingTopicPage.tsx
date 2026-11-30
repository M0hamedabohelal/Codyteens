import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { VideoPlayer } from '@/shared/media/VideoPlayer';
import { PdfViewer } from '@/shared/media/PdfViewer';
import { LockedNotice } from '@/shared/ui/LockedNotice';

const CodePlayground = dynamic(
  () => import('@/features/programming/components/CodePlayground').then(m => m.CodePlayground),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] rounded-2xl bg-slate-900 border border-white/10 flex flex-col items-center justify-center gap-2 text-slate-300">
        <div className="w-6 h-6 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
        <span className="text-xs">جاري تحميل محرر الأكواد...</span>
      </div>
    ),
  }
);
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import {
  Play,
  FileText,
  Terminal,
  Sparkles,
  CheckCircle2,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';
import { QuizIcon } from '@/shared/icons/QuizIcon';
import { isValidPdfUrl } from '@/shared/lib';
import { resolveAdminLockReason } from '@/lib/accessControl';

export interface ProgrammingTopicPageProps {
  topicId: string;
  onNavigate: (path: string, param?: string) => void;
  onStartCumulative: (topicId: string) => void;
}

export const ProgrammingTopicPage: React.FC<ProgrammingTopicPageProps> = ({
  topicId,
  onNavigate,
  onStartCumulative
}) => {
  const { getTopicById } = useCurriculum();
  const {
    isTrackTermLocked,
    isTrackAdminLocked = () => false,
    getTrackOverride = () => ({ mode: 'default' as const }),
    isTopicLocked,
    isTopicCompleted,
    setLastActive,
    progress,
  } = useProgress();
  const { isAuthenticated } = useAuth();

  const topicData = getTopicById(topicId);
  const [ideOpen, setIdeOpen] = useState(false);
  const [hasOpenedIde, setHasOpenedIde] = useState(false);

  const handleIdeOpenChange = (open: boolean) => {
    if (open) setHasOpenedIde(true);
    setIdeOpen(open);
  };

  // Update last active topic for the student (T2-03 / D-09)
  useEffect(() => {
    if (topicData && !isTopicLocked(topicData.topic.id, topicData.language.id)) {
      setLastActive({
        type: 'topic',
        id: topicData.topic.id,
        title: topicData.topic.titleAr,
        subtitle: `${topicData.language.nameAr} • الموضوع ${topicData.topic.topicNumber}`,
        link: `/programming/topic/${topicData.topic.id}`
      });
    }
  }, [topicId]);

  if (!topicData) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-[var(--ink)]">الموضوع البرمجي غير موجود</h1>
        <Button variant="primary" onClick={() => onNavigate('/programming')}>
          العودة للمسار العملي
        </Button>
      </div>
    );
  }

  const { topic, language } = topicData;
  const termLocked = isTrackTermLocked(language.id);
  const adminLocked = isTrackAdminLocked(language.id);
  const trackOverride = getTrackOverride(language.id);
  const locked = isTopicLocked(topic.id, language.id);
  const completed = isTopicCompleted(topic.id);
  const quizResult = progress.examResults[topic.id];
  const sortedTopics = [...language.topics].sort((a, b) => a.order - b.order);
  const currentTopicIdx = sortedTopics.findIndex(t => t.id === topic.id);
  const prevTopic = currentTopicIdx > 0 ? sortedTopics[currentTopicIdx - 1] : null;
  const nextTopic = currentTopicIdx !== -1 && currentTopicIdx < sortedTopics.length - 1 ? sortedTopics[currentTopicIdx + 1] : null;
  const nextTopicLocked = nextTopic ? isTopicLocked(nextTopic.id, language.id) : true;

  if (locked) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LockedNotice
          variant={adminLocked || termLocked ? 'term' : 'sequence'}
          title={
            adminLocked
              ? `مسار ${language.nameAr} مغلق مؤقتاً من الإدارة`
              : `الموضوع ${topic.topicNumber}: ${topic.titleAr} مغلق`
          }
          reason={
            adminLocked
              ? resolveAdminLockReason(trackOverride)
              : termLocked
              ? 'هذا الموضوع ضمن مسار الفصل الدراسي الثاني للصف الأول الثانوي، وهو مغلق بالكامل حالياً أثناء الترم الأول.'
              : 'يجب استكمال الموضوع البرمجي السابق وحل أسئلة الفهم الخاصة به أولاً لفتح هذا الموضوع.'
          }
          recommendedAction={
            adminLocked
              ? 'العودة للمسار العملي'
              : prevTopic
              ? `الانتقال للموضوع ${prevTopic.topicNumber}`
              : 'العودة لمسار البرمجة'
          }
          onAction={() => onNavigate(!adminLocked && prevTopic ? `/programming/topic/${prevTopic.id}` : '/programming')}
          secondaryActionLabel={!adminLocked && prevTopic ? 'العودة لمسار البرمجة' : undefined}
          onSecondaryAction={!adminLocked && prevTopic ? () => onNavigate(`/programming/lang/${language.id}`) : undefined}
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={[
          { label: 'المسار العملي', onClick: () => onNavigate('/programming') },
          { label: language.nameAr, onClick: () => onNavigate('/programming') },
          { label: `${topic.titleAr} (${topic.title})`, active: true }
        ]}
        onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
      />

      {/* Topic Header Banner */}
      <div className="p-6 sm:p-8 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-nile-1 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="purple" size="sm">{language.nameAr}</Badge>
            <span className="text-xs text-[var(--ink-muted)]">• الموضوع {topic.topicNumber}</span>
            {completed && (
              <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3 h-3" />}>
                تم اجتياز الموضوع {quizResult ? `(${quizResult.percentage}%)` : '✓'}
              </Badge>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-[var(--ink)]">
            {topic.titleAr}
          </h1>
        </div>

        {/* Action Buttons: Cumulative (quiz moved to the page-bottom CTA) */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          {completed && topic.cumulativeQuestions && topic.cumulativeQuestions.length > 0 && (
            <Button
              variant="secondary"
              size="md"
              icon={<Sparkles className="w-4 h-4 text-brand-purple" />}
              onClick={() => onStartCumulative(topic.id)}
              className="border border-brand-purple/20 bg-purple-50 dark:bg-purple-950/40 text-brand-purple dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/40"
            >
              الأسئلة التراكمية (1–{topic.topicNumber})
            </Button>
          )}
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="space-y-10">
        {/* Interactive Theory & Concept Sections */}
        {(topic.description || (topic.contentSections && topic.contentSections.length > 0)) && (
          <section className="space-y-4">
            {topic.description && (
              <div className="p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-nile-1">
                <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-[1.85]">
                  {topic.description}
                </p>
              </div>
            )}

            {topic.contentSections && topic.contentSections.length > 0 && (
              <div className="space-y-4">
                {topic.contentSections.map((sec) => (
                  <div
                    key={sec.id}
                    className="p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-nile-1 space-y-3"
                  >
                    <h2 className="text-base sm:text-lg font-heading font-bold text-[var(--ink)]">
                      {sec.title}
                    </h2>
                    <p className="text-sm text-[var(--ink-muted)] leading-[1.8]">
                      {sec.body}
                    </p>
                    {sec.codeSnippet && (
                      <pre
                        dir="ltr"
                        className="p-4 rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs overflow-x-auto border border-slate-800"
                      >
                        {sec.codeSnippet}
                      </pre>
                    )}
                    {sec.tip && (
                      <div className="p-3 rounded-xl bg-[var(--primary-soft)]/50 border border-[var(--primary)]/20 text-xs text-[var(--ink)]">
                        <strong className="text-[var(--primary)]">ملاحظة: </strong>
                        {sec.tip}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Standalone Interactive Code Playground (when no video is attached) */}
        {!topic.videoUrl && (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h2 className="text-lg font-bold text-[var(--ink)] flex items-center gap-2">
                <Terminal className="w-5 h-5 text-[var(--primary)]" />
                <span>التطبيق العملي بالمتصفح</span>
              </h2>
              <button
                type="button"
                onClick={() => handleIdeOpenChange(!ideOpen)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  ideOpen
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm'
                    : 'bg-[var(--surface)] text-[var(--primary)] border-[var(--primary)]/40 hover:bg-[var(--primary-soft)]/40'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>{ideOpen ? 'إغلاق محرر الأكواد' : 'تجربة الكود في المحرر'}</span>
              </button>
            </div>

            {hasOpenedIde && ideOpen && (
              <div className="h-[440px]">
                <CodePlayground
                  initialCode={topic.codeSnippet || ''}
                  language={topic.codeLanguage || (language.id === 'javascript' ? 'javascript' : 'python')}
                  storageKey={`topic_${topic.id}`}
                />
              </div>
            )}
          </section>
        )}

        {/* 1. Video Explanation — only shown when real videoUrl exists (P0-D Honest Content) */}
        {topic.videoUrl ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-lg font-bold text-[var(--ink)] flex items-center gap-2">
              <Play className="w-5 h-5 text-[var(--primary)] fill-[var(--primary)]" />
              <span>فيديو الشرح</span>
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[var(--ink-muted)] font-mono">المدة: {topic.videoDuration}</span>
              <button
                type="button"
                onClick={() => handleIdeOpenChange(!ideOpen)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  ideOpen
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm'
                    : 'bg-transparent text-[var(--primary)] border-[var(--primary)]/30 hover:bg-[var(--primary-soft)]/50'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>{ideOpen ? 'إغلاق المحرر' : 'فتح محرر الأكواد'}</span>
              </button>
            </div>
          </div>

          <VideoPlayer
            title={`${topic.titleAr}: تطبيق عملي`}
            duration={topic.videoDuration}
            videoUrl={topic.videoUrl}
            ideOpen={ideOpen}
            onIdeOpenChange={handleIdeOpenChange}
            idePanel={
              hasOpenedIde ? (
                <CodePlayground
                  initialCode=""
                  language={topic.codeLanguage || (language.id === 'javascript' ? 'javascript' : 'python')}
                  storageKey={`topic_${topic.id}`}
                />
              ) : undefined
            }
          />
        </section>
        ) : null}

        {/* 4. Learning Material PDF — only shown when pdfUrl is a valid external or /materials/ URL */}
        {isValidPdfUrl(topic.pdfUrl) ? (
        <section id="pdf-section" className="space-y-3 scroll-mt-24">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--ink)] flex items-center gap-2">
              <FileText className="w-5 h-5 text-[var(--accent)]" />
              <span>دليل الموضوع البرمجي (PDF)</span>
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">{topic.pdfPages} صفحات</span>
          </div>

          <PdfViewer
            title={topic.pdfTitle}
            pdfUrl={topic.pdfUrl}
            pagesCount={topic.pdfPages}
            fileSize="2.8 MB"
          />
        </section>
        ) : null}

        {/* 5. Next Step CTA: Topic Quiz — same pattern as the theoretical curriculum lesson page */}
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
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-heading font-semibold bg-[var(--success)]/12 text-[var(--success)] border border-[var(--success)]/25">
                    تم الاجتياز سابقاً ({quizResult?.percentage || 100}%) ✓
                  </span>
                )}
              </div>

              <h2 className="text-lg sm:text-xl font-heading font-bold text-[var(--ink)]">
                اختبار الموضوع: {topic.titleAr}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-stretch sm:self-center">
            <Button
              variant="primary"
              size="md"
              icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
              iconPosition="end"
              onClick={() => onNavigate(`/programming/quiz/${topic.id}`)}
              className="w-full sm:w-auto text-xs"
            >
              {completed ? 'إعادة اختبار الموضوع' : 'ابدأ اختبار الموضوع الآن'}
            </Button>
          </div>
        </div>

        {/* Sequential Prev / Next Topic Navigation */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--line)]/70">
          {prevTopic ? (
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowRight className="w-4 h-4 rtl:rotate-0" />}
              onClick={() => onNavigate(`/programming/topic/${prevTopic.id}`)}
            >
              الموضوع السابق: {prevTopic.topicNumber}
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              icon={<ArrowRight className="w-4 h-4 rtl:rotate-0" />}
              onClick={() => onNavigate(`/programming/lang/${language.id}`)}
            >
              العودة لموضوعات {language.nameAr}
            </Button>
          )}

          {nextTopic && !nextTopicLocked && (
            <Button
              variant="secondary"
              size="sm"
              icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
              iconPosition="end"
              onClick={() => onNavigate(`/programming/topic/${nextTopic.id}`)}
            >
              الموضوع التالي: {nextTopic.topicNumber}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

