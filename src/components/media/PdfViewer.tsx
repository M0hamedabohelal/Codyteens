import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import {
  FileText,
  Download,
  Eye,
  ZoomIn,
  ZoomOut,
  ChevronRight,
  ChevronLeft,
  Printer,
  CheckCircle,
  Sparkles,
  BookMarked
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
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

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
    <Card padding="none" className={`border border-brand-border overflow-hidden ${className}`}>
      {/* Top Action Bar */}
      <div className="p-4 sm:p-5 bg-brand-surface dark:bg-slate-900 border-b border-brand-border dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-brand-purple flex items-center justify-center shrink-0 border border-purple-100 dark:border-purple-800">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-brand-purple">ملخص دراسي</span>
              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-textMuted px-2 py-0.5 rounded">معاينة تفاعلية</span>
            </div>
            <h4 className="text-sm sm:text-base font-bold text-brand-navy truncate max-w-md">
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
          >
            {showViewer ? 'إخفاء المعاينة' : 'عرض الملخص'}
          </Button>

          <Button
            variant="primary"
            size="sm"
            icon={<Download className="w-4 h-4" />}
            onClick={handleDownload}
          >
            تحميل الملخص
          </Button>
        </div>
      </div>

      {downloadNotice && (
        <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2 animate-fade-in">
          <Sparkles className="w-4 h-4 shrink-0 text-amber-500" />
          <span>{downloadNotice}</span>
        </div>
      )}

      {/* PDF Document Preview Canvas */}
      {showViewer && (
        <div className="bg-slate-100 dark:bg-slate-950 p-4 sm:p-6 flex flex-col items-center">
          {/* PDF Viewer Controls Toolbar */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-brand-border dark:border-slate-800 px-4 py-2 mb-4 flex items-center justify-between gap-4 w-full max-w-2xl text-xs text-textSecondary">
            {/* Page navigation */}
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="p-1 rounded-md hover:bg-slate-100 disabled:opacity-40 transition-colors"
                title="الصفحة السابقة"
              >
                <ChevronRight className="w-4 h-4 rtl:rotate-0" />
              </button>
              <span className="font-semibold text-brand-navy">
                صفحة {currentPage} من {pagesCount}
              </span>
              <button
                disabled={currentPage >= pagesCount}
                onClick={() => setCurrentPage(p => Math.min(pagesCount, p + 1))}
                className="p-1 rounded-md hover:bg-slate-100 disabled:opacity-40 transition-colors"
                title="الصفحة التالية"
              >
                <ChevronLeft className="w-4 h-4 rtl:rotate-0" />
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-2 border-r border-slate-200 pr-3">
              <button
                onClick={() => setZoomLevel(z => Math.max(80, z - 10))}
                className="p-1 rounded-md hover:bg-slate-100 transition-colors"
                title="تصغير"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono text-[11px] font-bold text-textMuted">{zoomLevel}%</span>
              <button
                onClick={() => setZoomLevel(z => Math.min(150, z + 10))}
                className="p-1 rounded-md hover:bg-slate-100 transition-colors"
                title="تكبير"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* Print */}
            <button
              onClick={handlePrint}
              className="p-1 rounded-md hover:bg-slate-100 text-slate-500 hover:text-brand-navy transition-colors hidden sm:block"
              title="طباعة الملخص"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>

          {/* Academic Document Sheet Simulation */}
          <div
            style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
            className="w-full max-w-2xl bg-white dark:bg-slate-900 shadow-soft-lg rounded-xl border border-slate-200 dark:border-slate-800 p-8 sm:p-12 min-h-[550px] transition-transform duration-200 select-none text-right"
          >
            {/* Sheet Header */}
            <div className="border-b-2 border-brand-primary/20 pb-4 mb-6 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-brand-primary tracking-wide uppercase">
                  جمهورية مصر العربية • وزارة التربية والتعليم
                </span>
                <h3 className="text-base font-black text-brand-navy dark:text-white mt-0.5">{title}</h3>
              </div>
              <div className="w-10 h-10 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold text-xs">
                {currentPage}
              </div>
            </div>

            {/* Document Content Simulation based on page */}
            <div className="space-y-4 text-xs sm:text-sm text-textSecondary dark:text-slate-300 leading-relaxed">
              <div className="p-3 bg-brand-secondaryBg dark:bg-slate-800/80 rounded-lg border-r-4 border-brand-primary flex items-start gap-2">
                <BookMarked className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                <p className="font-semibold text-brand-navy">
                  المفاهيم الجوهرية للدرس (القسم {currentPage} من المنهج المقرّر)
                </p>
              </div>

              <p>
                تم إعداد هذا الملخص التعليمي بواسطة نخبة من موجهي الحاسب الآلي وتكنولوجيا المعلومات لتغطية نواتج التعلم المستهدفة طبقاً لكتيب المفاهيم المعتمد للثانوية العامة.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-4">
                <div className="p-3 rounded-lg border border-brand-border bg-slate-50/50">
                  <h5 className="font-bold text-brand-navy text-xs mb-1">١. التعريفات والمصطلحات</h5>
                  <p className="text-xs text-textMuted">
                    البيانات (Data) هي المدخلات الرقمية الخام، بينما المعلومات (Information) هي المخرجات ذات الدلالة بعد إتمام دورة المعالجة.
                  </p>
                </div>
                <div className="p-3 rounded-lg border border-brand-border bg-slate-50/50">
                  <h5 className="font-bold text-brand-navy text-xs mb-1">٢. الأسئلة الشائعة</h5>
                  <p className="text-xs text-textMuted">
                    كيفية استنتاج ناتج خوارزمية البحث وتحديد كفاءة التنفيذ وتجنب الأخطاء التركيبية والمنطقية.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-brand-yellow shrink-0 mt-0.5" />
                <span>
                  <strong>تنبيه هام للاختبار:</strong> ركّز على جداول التتبع والتمييز الدقيق بين المعاملات المنطقية وحساب مساحة الذاكرة المخصصة.
                </span>
              </div>
            </div>

            {/* Sheet Footer */}
            <div className="mt-12 pt-4 border-t border-slate-200 flex items-center justify-between text-[11px] text-textMuted">
              <span>منصة المتفوق التعليمية • المحتوى متاح مجاناً للطلاب</span>
              <span>الصفحة {currentPage} من {pagesCount}</span>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

