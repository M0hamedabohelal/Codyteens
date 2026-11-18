import React from 'react';
import { useCurriculum } from '../context/CurriculumContext';
import { useProgress } from '../context/ProgressContext';
import { VideoPlayer } from '../components/media/VideoPlayer';
import { PdfViewer } from '../components/media/PdfViewer';
import { CodePlayground } from '../components/media/CodePlayground';
import { LockedNotice } from '../components/curriculum/LockedNotice';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import {
  Play,
  FileText,
  Terminal,
  Sparkles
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
  const { isTopicLocked, isTopicCompleted } = useProgress();

  const topicData = getTopicById(topicId);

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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={[
          { label: 'المسار العملي', onClick: () => onNavigate('/programming') },
          { label: language.nameAr, onClick: () => onNavigate('/programming') },
          { label: `${topic.titleAr} (${topic.title})`, active: true }
        ]}
        onHomeClick={() => onNavigate('/dashboard')}
      />

      {/* Topic Header Banner */}
      <div className="p-6 sm:p-8 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="purple" size="sm">{language.nameAr}</Badge>
            <span className="text-xs text-textMuted">• الموضوع {topic.topicNumber}</span>
            {completed && <Badge variant="success" size="sm">مكتمل بالكامل ✓</Badge>}
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-brand-navy">
            {topic.titleAr}
          </h1>
        </div>

        {/* Cumulative Questions Shortcut if completed */}
        {completed && topic.cumulativeQuestions && topic.cumulativeQuestions.length > 0 && (
          <Button
            variant="secondary"
            size="sm"
            icon={<Sparkles className="w-4 h-4 text-brand-purple" />}
            onClick={() => onStartCumulative(topic.id)}
            className="self-start md:self-center shrink-0 border border-brand-purple/20 bg-purple-50 dark:bg-purple-950/40 text-brand-purple dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/40"
          >
            حل الأسئلة التراكمية (1–{topic.topicNumber})
          </Button>
        )}
      </div>

      {/* Main Sections */}
      <div className="space-y-10">
        {/* 1. Video Explanation */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2">
              <Play className="w-5 h-5 text-brand-primary fill-brand-primary" />
              <span>فيديو الشرح</span>
            </h2>
          </div>

          <VideoPlayer
            title={`${topic.titleAr}: تطبيق عملي`}
            duration={topic.videoDuration}
            videoUrl={topic.videoUrl}
          />
        </section>

        {/* 3. Interactive Code Playground */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2">
              <Terminal className="w-5 h-5 text-brand-cyan" />
              <span>محرر الكود</span>
            </h2>
            <span className="text-xs text-brand-green font-semibold">بيئة تشغيل تفاعلية</span>
          </div>

          <CodePlayground
            initialCode=""
            language={topic.codeLanguage || 'python'}
          />
        </section>

        {/* 4. Learning Material PDF */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2">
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

