import React, { useEffect, useState } from 'react';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { VideoPlayer } from '@/shared/media/VideoPlayer';
import { PdfViewer } from '@/shared/media/PdfViewer';
import { CodePlayground } from '@/features/programming/components/CodePlayground';
import { LockedNotice } from '@/shared/ui/LockedNotice';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import {
  Play,
  FileText,
  Terminal,
  Sparkles,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Copy,
  Check,
  Code2
} from 'lucide-react';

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
  const { isTopicLocked, isTopicCompleted, setLastActive, progress } = useProgress();
  const { isAuthenticated } = useAuth();
  const [copiedSectionId, setCopiedSectionId] = useState<string | null>(null);

  const topicData = getTopicById(topicId);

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
        <h2 className="text-xl font-bold text-brand-navy">الموضوع البرمجي غير موجود</h2>
        <Button variant="primary" onClick={() => onNavigate('/programming')}>
          العودة للمسار العملي
        </Button>
      </div>
    );
  }

  const { topic, language } = topicData;
  const locked = isTopicLocked(topic.id, language.id);
  const completed = isTopicCompleted(topic.id);
  const quizResult = progress.examResults[topic.id];

  if (locked) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LockedNotice
          title={`الموضوع ${topic.topicNumber}: ${topic.titleAr} مغلق`}
          reason="يجب استكمال الموضوع البرمجي السابق وحل أسئلة الفهم الخاصة به أولاً لفتح هذا الموضوع."
          recommendedAction="العودة لمسار البرمجة"
          onAction={() => onNavigate('/programming')}
        />
      </div>
    );
  }

  const handleCopyCode = (code: string, secId: string) => {
    navigator.clipboard.writeText(code);
    setCopiedSectionId(secId);
    setTimeout(() => setCopiedSectionId(null), 2000);
  };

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
      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="purple" size="sm">{language.nameAr}</Badge>
            <span className="text-xs text-textMuted">• الموضوع {topic.topicNumber}</span>
            {completed && (
              <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3 h-3" />}>
                تم اجتياز الموضوع {quizResult ? `(${quizResult.percentage}%)` : '✓'}
              </Badge>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-brand-navy dark:text-white">
            {topic.titleAr}
          </h1>

          <p className="text-xs sm:text-sm text-textSecondary dark:text-slate-300 max-w-2xl leading-relaxed">
            {topic.description}
          </p>
        </div>

        {/* Action Buttons: Topic Quiz & Cumulative */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <Button
            variant={completed ? 'outline' : 'primary'}
            size="md"
            icon={<HelpCircle className="w-4 h-4" />}
            onClick={() => onNavigate(`/programming/quiz/${topic.id}`)}
          >
            {completed ? 'إعادة اختبار الفهم' : `اختبار الفهم (${topic.questions?.length || 5} أسئلة)`}
          </Button>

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
        {/* 1. Video Explanation */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-navy dark:text-white flex items-center gap-2">
              <Play className="w-5 h-5 text-brand-primary fill-brand-primary" />
              <span>فيديو الشرح العملي</span>
            </h2>
            <span className="text-xs text-textMuted font-mono">المدة: {topic.videoDuration}</span>
          </div>

          <VideoPlayer
            title={`${topic.titleAr}: تطبيق عملي`}
            duration={topic.videoDuration}
            videoUrl={topic.videoUrl}
          />
        </section>

        {/* 2. Structured Learning Content (T4-04 / D-13) */}
        {topic.contentSections && topic.contentSections.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-brand-navy dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-brand-purple" />
                <span>الشرح النظري والمفاهيم البرمجية</span>
              </h2>
              <span className="text-xs text-textMuted">
                {topic.contentSections.length} أجزاء تفصيلية
              </span>
            </div>

            <div className="space-y-4">
              {topic.contentSections.map(sec => (
                <Card key={sec.id} padding="lg" className="border border-brand-border dark:border-slate-800 space-y-4 bg-white dark:bg-slate-900">
                  <h3 className="text-base sm:text-lg font-bold text-brand-navy dark:text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-brand-primary" />
                    <span>{sec.title}</span>
                  </h3>

                  <p className="text-sm text-textSecondary dark:text-slate-300 leading-relaxed">
                    {sec.body}
                  </p>

                  {sec.codeSnippet && (
                    <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950 font-mono text-xs text-left" dir="ltr">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1.5 font-bold text-slate-300">
                          <Code2 className="w-3.5 h-3.5 text-brand-primary" />
                          <span>{topic.codeLanguage || 'code'}</span>
                        </span>
                        <button
                          onClick={() => handleCopyCode(sec.codeSnippet!, sec.id)}
                          className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                        >
                          {copiedSectionId === sec.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">تم النسخ</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>نسخ الكود</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-4 text-slate-200 overflow-x-auto whitespace-pre">
                        <code>{sec.codeSnippet}</code>
                      </pre>
                    </div>
                  )}

                  {sec.tip && (
                    <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900/50 flex items-start gap-2.5 text-xs text-purple-900 dark:text-purple-200">
                      <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <span className="font-bold block text-purple-950 dark:text-purple-300">معلومة مهمة / نصيحة برمجية:</span>
                        <span>{sec.tip}</span>
                      </div>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* 3. Interactive Code Playground with Topic Starter Code (T4-04 / D-13) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-navy dark:text-white flex items-center gap-2">
              <Terminal className="w-5 h-5 text-brand-cyan" />
              <span>محرر الكود التفاعلي والتنفيذ الفوري</span>
            </h2>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              بيئة تشغيل تفاعلية
            </span>
          </div>

          <CodePlayground
            initialCode={topic.codeSnippet || `# مسار ${language.nameAr}: ${topic.titleAr}\n# اكتب كودك هنا وجرّب تشغيله مباشرة`}
            language={topic.codeLanguage || (language.id === 'javascript' ? 'javascript' : 'python')}
          />
        </section>

        {/* 4. Learning Material PDF */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-navy dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-purple" />
              <span>دليل الموضوع البرمجي (PDF)</span>
            </h2>
            <span className="text-xs text-textMuted">{topic.pdfPages} صفحات</span>
          </div>

          <PdfViewer
            title={topic.pdfTitle}
            pdfUrl={topic.pdfUrl}
            pagesCount={topic.pdfPages}
            fileSize="2.8 MB"
          />
        </section>
      </div>
    </div>
  );
};

