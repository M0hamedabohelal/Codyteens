import React, { useState, useRef, useEffect } from 'react';
import { Card, Button } from '@/shared/ui';
import {
  FileText,
  Download,
  Eye,
  ZoomIn,
  ZoomOut,
  ChevronRight,
  ChevronLeft,
  Printer,
  Sparkles,
  BookMarked,
  Moon,
  Sun,
  Maximize2,
  Minimize2
} from 'lucide-react';

export interface PdfViewerProps {
  title: string;
  pdfUrl?: string;
  pagesCount?: number;
  fileSize?: string;
  className?: string;
}

export const PdfViewer: React.FC<PdfViewerProps> = ({
  title,
  pdfUrl,
  pagesCount = 8,
  fileSize = '2.4 MB',
  className = ''
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [showViewer, setShowViewer] = useState(true);
  const [nightReading, setNightReading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    const el = viewerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      el.requestFullscreen?.();
    }
  };

  const handleDownload = () => {
    if (pdfUrl && (pdfUrl.startsWith('http://') || pdfUrl.startsWith('https://'))) {
      window.open(pdfUrl, '_blank');
    } else {
      setDownloadNotice('ملف PDF الأصلي المطبوع قيد الاعتماد من التوجيه — تصفح المفاهيم الأساسية عبر المعاينة التفاعلية أدناه.');
      setTimeout(() => setDownloadNotice(null), 5000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div ref={viewerRef} className={isFullscreen ? 'bg-[var(--bg)] p-4 overflow-y-auto h-screen' : ''}>
    <Card padding="none" className={`rounded-[24px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden shadow-xs ${className}`}>
      {/* Top Action Bar */}
      <div className="p-4 sm:p-5 bg-[var(--surface)] border-b border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0 border border-[var(--accent)]/20">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-heading font-semibold text-[var(--accent)]">ملخص دراسي</span>
              <span className="text-[10px] bg-[var(--bg-alt)] text-[var(--ink-muted)] px-2 py-0.5 rounded-full font-heading font-medium">معاينة تفاعلية</span>
            </div>
            <h4 className="text-sm sm:text-base font-heading font-bold text-[var(--ink)] truncate max-w-md">
              {title}
            </h4>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            icon={<Eye className="w-4 h-4" />}
            onClick={() => setShowViewer(!showViewer)}
            className="text-xs font-heading"
          >
            {showViewer ? 'إخفاء المعاينة' : 'عرض الملخص'}
          </Button>

          {pdfUrl && (pdfUrl.startsWith('http://') || pdfUrl.startsWith('https://')) ? (
            <Button
              variant="primary"
              size="sm"
              icon={<Download className="w-4 h-4" />}
              onClick={handleDownload}
              className="text-xs font-heading"
            >
              تحميل الملخص
            </Button>
          ) : (
            <span className="text-[11px] font-heading font-medium text-[var(--ink-muted)] bg-[var(--bg-alt)] px-3 py-1.5 rounded-lg border border-[var(--line)]">
              نسخة الطباعة قيد التجهيز
            </span>
          )}
        </div>
      </div>

      {downloadNotice && (
        <div className="p-3 bg-amber-500/10 border-b border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs flex items-center gap-2 animate-fade-in font-body">
          <Sparkles className="w-4 h-4 shrink-0 text-amber-500" />
          <span>{downloadNotice}</span>
        </div>
      )}

      {/* PDF Document Preview Canvas */}
      {showViewer && (
        <div className="bg-[var(--bg-alt)]/60 p-4 sm:p-6 flex flex-col items-center">
          {/* PDF Viewer Controls Toolbar */}
          <div className="bg-[var(--surface)] rounded-xl shadow-xs border border-[var(--line)] px-4 py-2 mb-4 flex items-center justify-between gap-4 w-full max-w-2xl text-xs text-[var(--ink-muted)] font-heading font-medium">
            {/* Page navigation */}
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="p-1 rounded-md hover:bg-[var(--bg-alt)] disabled:opacity-40 transition-colors cursor-pointer"
                title="الصفحة السابقة"
              >
                <ChevronRight className="w-4 h-4 rtl:rotate-0" />
              </button>
              <span className="font-semibold text-[var(--ink)]">
                صفحة {currentPage} من {pagesCount}
              </span>
              <button
                disabled={currentPage >= pagesCount}
                onClick={() => setCurrentPage(p => Math.min(pagesCount, p + 1))}
                className="p-1 rounded-md hover:bg-[var(--bg-alt)] disabled:opacity-40 transition-colors cursor-pointer"
                title="الصفحة التالية"
              >
                <ChevronLeft className="w-4 h-4 rtl:rotate-0" />
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-2 border-r border-[var(--line)] pr-3">
              <button
                onClick={() => setZoomLevel(z => Math.max(80, z - 10))}
                className="p-1 rounded-md hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
                title="تصغير"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono text-[11px] font-bold text-[var(--ink)]">{zoomLevel}%</span>
              <button
                onClick={() => setZoomLevel(z => Math.min(150, z + 10))}
                className="p-1 rounded-md hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
                title="تكبير"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* Night Reading & Fullscreen & Print */}
            <div className="flex items-center gap-1.5 border-r border-[var(--line)] pr-3">
              <button
                type="button"
                onClick={() => setNightReading(v => !v)}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  nightReading
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'hover:bg-[var(--bg-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
                title={nightReading ? 'الوضع العادي للقراءة' : 'وضع القراءة الليلي المريح للعين'}
                aria-label="تبديل وضع القراءة الليلي"
              >
                {nightReading ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                className="p-1.5 rounded-md hover:bg-[var(--bg-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                title={isFullscreen ? 'الخروج من وضع التركيز' : 'وضع التركيز (ملء الشاشة)'}
                aria-label={isFullscreen ? 'الخروج من وضع التركيز' : 'وضع التركيز'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="p-1.5 rounded-md hover:bg-[var(--bg-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors hidden sm:block cursor-pointer"
                title="طباعة الملخص"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Academic Document Sheet Simulation */}
          <div
            style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
            className={`w-full max-w-2xl shadow-lg rounded-[20px] border p-8 sm:p-12 min-h-[550px] transition-all duration-200 select-none text-right font-body ${
              nightReading
                ? 'bg-[#0E1713] text-[#EAE4D7] border-[#24352D]'
                : 'bg-[var(--surface)] border-[var(--line)]'
            }`}
          >
            {/* Sheet Header */}
            <div className="border-b-2 border-[var(--primary)]/20 pb-4 mb-6 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-heading font-semibold text-[var(--primary)] tracking-wide">
                  جمهورية مصر العربية • وزارة التربية والتعليم
                </span>
                <h3 className="text-base font-heading font-bold text-[var(--ink)] mt-0.5">{title}</h3>
              </div>
              <div className="w-10 h-10 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center font-bold text-xs font-mono">
                {currentPage}
              </div>
            </div>

            {/* Document Content Simulation based on page */}
            <div className="space-y-4 text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
              <div className="p-3.5 bg-[var(--primary-soft)]/50 rounded-xl border-r-4 border-[var(--primary)] flex items-start gap-2.5">
                <BookMarked className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
                <p className="font-heading font-bold text-[var(--primary)] text-xs sm:text-sm">
                  المفاهيم الجوهرية للدرس (القسم {currentPage} من المنهج المقرّر)
                </p>
              </div>

              <p className="text-[var(--ink-muted)] text-xs sm:text-sm leading-relaxed">
                تم إعداد هذا الملخص التعليمي بواسطة نخبة من موجهي الحاسب الآلي وتكنولوجيا المعلومات لتغطية نواتج التعلم المستهدفة طبقاً لكتيب المفاهيم المعتمد للثانوية العامة.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 my-4">
                <div className="p-3.5 rounded-xl border border-[var(--line)] bg-[var(--surface)]">
                  <h5 className="font-heading font-bold text-[var(--ink)] text-xs mb-1">١. التعريفات والمصطلحات</h5>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    البيانات (Data) هي المدخلات الرقمية الخام، بينما المعلومات (Information) هي المخرجات ذات الدلالة بعد إتمام دورة المعالجة.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl border border-[var(--line)] bg-[var(--surface)]">
                  <h5 className="font-heading font-bold text-[var(--ink)] text-xs mb-1">٢. نواتج التعلم المستهدفة</h5>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    فهم دورة حياة معالجة البيانات، والتمييز بين وحدات الإدخال والإخراج ووسائط التخزين الثانوية.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-amber-500/10 rounded-xl border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  <strong>تنبيه هام للاختبار:</strong> ركّز على جداول التتبع والتمييز الدقيق بين المعاملات المنطقية وحساب مساحة الذاكرة المخصصة.
                </span>
              </div>
            </div>

            {/* Sheet Footer */}
            <div className="mt-12 pt-4 border-t border-[var(--line)] flex items-center justify-between text-[11px] text-[var(--ink-muted)] font-mono">
              <span>منصة CodyTeens التعليمية • كتيب المفاهيم المعتمد</span>
              <span>الصفحة {currentPage} من {pagesCount}</span>
            </div>
          </div>
        </div>
      )}
    </Card>
    </div>
  );
};

