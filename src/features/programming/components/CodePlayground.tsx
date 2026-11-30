import React, { useEffect, useRef, useState } from 'react';
import { Play, Copy, Check, Terminal, PanelBottom, PanelRight, RotateCcw } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import {
  type RunResult,
  runPythonInWorker,
  runJavaScriptInWorker,
} from '@/features/programming/lib/codeRunner';

export interface CodePlaygroundProps {
  initialCode?: string;
  language?: string;
  title?: string;
  className?: string;
  storageKey?: string;
}

const codeStorageKey = (storageKey: string, language: string) =>
  `codyteens_code_${storageKey}_${language}`;

/* ---------------- Component ---------------- */

export const CodePlayground: React.FC<CodePlaygroundProps> = ({
  initialCode = '',
  language = 'python',
  title,
  className = '',
  storageKey,
}) => {
  const [code, setCode] = useState<string>(() => {
    if (storageKey && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(codeStorageKey(storageKey, language));
        if (saved !== null) return saved;
      } catch {
        // ignore
      }
    }
    return initialCode;
  });
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [consolePosition, setConsolePosition] = useState<'bottom' | 'right'>('bottom');
  // Console share of the body (%) — adjustable by dragging the divider
  const [consoleSize, setConsoleSize] = useState(33);
  const [dragging, setDragging] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!storageKey || typeof window === 'undefined') return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(codeStorageKey(storageKey, language), code);
      } catch {
        // ignore quota errors
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [code, language, storageKey]);

  useEffect(() => () => {
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, []);

  const startDrag = (e: React.PointerEvent) => {
    e.preventDefault();
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* synthetic events have no valid pointerId */ }
    document.body.style.userSelect = 'none';
    document.body.style.cursor = consolePosition === 'bottom' ? 'row-resize' : 'col-resize';
    setDragging(true);
  };

  const onDrag = (e: React.PointerEvent) => {
    if (!dragging || !bodyRef.current) return;
    const rect = bodyRef.current.getBoundingClientRect();
    const raw = consolePosition === 'bottom'
      ? ((rect.bottom - e.clientY) / rect.height) * 100
      : ((rect.right - e.clientX) / rect.width) * 100;
    setConsoleSize(Math.min(75, Math.max(15, raw)));
  };

  const endDrag = (e: React.PointerEvent) => {
    try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch { /* noop */ }
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    setDragging(false);
  };
  const runToken = useRef(0);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setCode(initialCode);
    setOutput(null);
    if (storageKey && typeof window !== 'undefined') {
      try {
        localStorage.removeItem(codeStorageKey(storageKey, language));
      } catch {
        // ignore
      }
    }
  };

  const handleRun = async () => {
    const token = ++runToken.current;
    setIsRunning(true);

    if (language === 'python') {
      let result: RunResult;
      try {
        result = await runPythonInWorker(code);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        result = {
          lines: [`خطأ في تنفيذ كود Python: ${errorMsg || 'تعذر تحميل أو تشغيل مفسر Python'}`],
          ok: false,
          ms: 0
        };
      }
      if (token !== runToken.current) return;
      const body = result.lines.length > 0 ? result.lines.join('\n') : '(تم تشغيل الكود بنجاح دون مخرجات)';
      setOutput(body);
    } else {
      const result = await runJavaScriptInWorker(code);
      if (token !== runToken.current) return;
      const body = result.lines.length > 0 ? result.lines.join('\n') : '(تم تشغيل الكود بنجاح دون مخرجات)';
      setOutput(body);
    }

    setIsRunning(false);
  };

  return (
    <div className={`rounded-2xl border border-brand-border bg-slate-900 text-slate-100 overflow-hidden shadow-soft-lg flex flex-col h-full ${className}`}>
      {/* Editor Header */}
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 ml-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Console position switcher: below (default) or beside on the right */}
          <div className="flex items-center gap-0.5 bg-slate-800/60 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setConsolePosition('bottom')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                consolePosition === 'bottom' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Console في الأسفل"
              aria-label="Console في الأسفل"
            >
              <PanelBottom className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setConsolePosition('right')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                consolePosition === 'right' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Console على اليمين"
              aria-label="Console على اليمين"
            >
              <PanelRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleReset}
            title="استعادة الكود الافتراضي"
            className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'تم النسخ' : 'نسخ الكود'}</span>
          </button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleRun}
            disabled={isRunning}
            icon={<Play className="w-3.5 h-3.5 fill-white" />}
            className="py-1 px-3 text-xs bg-emerald-600 hover:bg-emerald-500"
          >
            {isRunning ? 'جاري التشغيل...' : 'تشغيل الكود'}
          </Button>
        </div>
      </div>

      {/* Editor + Console body — the console sits below (default) or beside on the right; drag the divider to resize */}
      <div
        ref={bodyRef}
        className={`flex-1 min-h-0 flex ${consolePosition === 'bottom' ? 'flex-col' : 'flex-row-reverse'} ${dragging ? 'select-none' : ''}`}
      >
        {/* Section 1: Code Editor (fills the remaining space, scrolls internally) */}
        <div className="relative min-h-0 min-w-0 bg-slate-900" style={{ flex: '1 1 0%' }}>
          <textarea
            value={code}
            onChange={e => setCode(e.target.value)}
            placeholder={language === 'python' ? '# اكتب كود Python هنا...' : '// اكتب كود JavaScript هنا...'}
            dir="ltr"
            className="absolute inset-0 w-full h-full bg-transparent text-emerald-300 placeholder:text-slate-500 font-mono text-xs sm:text-sm resize-none focus:outline-none border-none selection:bg-brand-primary/40 leading-6 p-4"
            spellCheck={false}
          />
        </div>

        {/* Drag handle: pull to make the console bigger or smaller */}
        <div
          onPointerDown={startDrag}
          onPointerMove={onDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          title="اسحب لتغيير حجم الـ Console"
          className={`group shrink-0 touch-none select-none bg-slate-950 transition-colors hover:bg-brand-cyan/20 flex items-center justify-center ${
            consolePosition === 'bottom'
              ? 'h-1.5 cursor-row-resize border-y border-slate-800'
              : 'w-1.5 cursor-col-resize border-s border-slate-800'
          } ${dragging ? 'bg-brand-cyan/30' : ''}`}
        >
          <span
            className={`rounded-full bg-slate-700 group-hover:bg-slate-500 ${
              consolePosition === 'bottom' ? 'w-10 h-0.5' : 'h-10 w-0.5'
            }`}
          />
        </div>

        {/* Section 2: Console */}
        <div className="min-h-0 min-w-0 bg-black/90 flex flex-col" style={{ flex: `0 0 ${consoleSize}%` }}>
          <div className="shrink-0 flex items-center gap-2 text-slate-400 px-4 py-2 border-b border-slate-800">
            <Terminal className="w-3.5 h-3.5 text-brand-cyan" />
            <span className="font-bold text-[11px] text-slate-300">Console</span>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 font-mono text-xs ide-dark-scroll">
            {output ? (
              <pre dir="ltr" className="text-slate-300 whitespace-pre-wrap leading-5">
                {output}
              </pre>
            ) : (
              <span dir="ltr" className="text-slate-600 select-none">
                $ _&nbsp;&nbsp;{isRunning ? 'جاري التشغيل...' : 'شغّل الكود لعرض المخرجات هنا'}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
