import React, { useRef, useState } from 'react';
import { Play, Copy, Check, Terminal, RotateCcw } from 'lucide-react';
import { Button } from '@/shared/ui/Button';

export interface CodePlaygroundProps {
  initialCode?: string;
  language?: string;
  title?: string;
  className?: string;
}

/* ---------------- Python: sandboxed Web Worker with infinite-loop guard (T4-05 / D-14) ---------------- */

const PYTHON_TIMEOUT_MS = 6000;

interface RunResult {
  lines: string[];
  ok: boolean;
  ms: number;
}

const runPython = (code: string): Promise<RunResult> => {
  return new Promise(resolve => {
    const workerSource = `
      let pyodide = null;
      self.onmessage = async (e) => {
        const logs = [];
        try {
          if (!pyodide) {
            importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
            pyodide = await self.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" });
          }
          pyodide.setStdout({ batched: (s) => logs.push(s) });
          pyodide.setStderr({ batched: (s) => logs.push(s) });
          await pyodide.runPythonAsync(e.data);
          self.postMessage({ logs, done: true, ok: true });
        } catch (err) {
          const raw = String(err?.message || err).trim();
          const tail = raw.split('\\n').filter(Boolean).slice(-3).join('\\n');
          logs.push(tail);
          self.postMessage({ logs, done: true, ok: false });
        }
      };
    `;
    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const worker = new Worker(URL.createObjectURL(blob));
    const logs: string[] = [];
    const start = performance.now();

    const timeout = setTimeout(() => {
      worker.terminate();
      resolve({
        lines: [
          ...logs,
          'خطأ: تجاوز الحد الأقصى لوقت التشغيل (6 ثوانٍ). تأكد من عدم وجود حلقة لا نهائية (مثل: while True) في كود بايثون.'
        ],
        ok: false,
        ms: PYTHON_TIMEOUT_MS
      });
    }, PYTHON_TIMEOUT_MS);

    worker.onmessage = e => {
      if (Array.isArray(e.data.logs)) logs.push(...e.data.logs);
      if (e.data.done) {
        clearTimeout(timeout);
        worker.terminate();
        resolve({ lines: logs, ok: e.data.ok, ms: performance.now() - start });
      }
    };

    worker.onerror = () => {
      clearTimeout(timeout);
      worker.terminate();
      resolve({
        lines: [
          ...logs,
          'تعذر الاتصال ببيئة تشغيل بايثون السحابية أو حدث خطأ أثناء التحميل. يرجى التأكد من اتصالك بالإنترنت.'
        ],
        ok: false,
        ms: performance.now() - start
      });
    };

    worker.postMessage(code);
  });
};

/* ---------------- JavaScript: sandboxed Web Worker with infinite-loop guard ---------------- */

const JS_TIMEOUT_MS = 5000;

const runJavaScript = (code: string): Promise<RunResult> => {
  return new Promise(resolve => {
    const workerSource = `
      self.onmessage = (e) => {
        const logs = [];
        const fmt = (a) => {
          try { return typeof a === 'string' ? a : JSON.stringify(a); } catch (_) { return String(a); }
        };
        const push = (prefix, args) => logs.push((prefix ? prefix + ': ' : '') + args.map(fmt).join(' '));
        console.log = (...a) => push('', a);
        console.info = (...a) => push('info', a);
        console.warn = (...a) => push('warn', a);
        console.error = (...a) => push('error', a);
        try {
          new Function(e.data)();
          self.postMessage({ logs, done: true, ok: true });
        } catch (err) {
          logs.push(String(err));
          self.postMessage({ logs, done: true, ok: false });
        }
      };
    `;
    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const worker = new Worker(URL.createObjectURL(blob));
    const logs: string[] = [];
    const start = performance.now();

    const timeout = setTimeout(() => {
      worker.terminate();
      resolve({
        lines: [
          ...logs,
          `خطأ: تجاوز الحد الزمني للتشغيل (${JS_TIMEOUT_MS / 1000} ثوانٍ)، تحقق من وجود حلقة لا نهائية في الكود`
        ],
        ok: false,
        ms: JS_TIMEOUT_MS
      });
    }, JS_TIMEOUT_MS);

    worker.onmessage = e => {
      if (Array.isArray(e.data.logs)) logs.push(...e.data.logs);
      if (e.data.done) {
        clearTimeout(timeout);
        worker.terminate();
        resolve({ lines: logs, ok: e.data.ok, ms: performance.now() - start });
      }
    };
    worker.onerror = err => {
      clearTimeout(timeout);
      worker.terminate();
      resolve({ lines: [...logs, err.message || 'خطأ غير معروف'], ok: false, ms: performance.now() - start });
    };

    worker.postMessage(code);
  });
};

const DEFAULT_CONSOLE_OUTPUT: string | null = null;

/* ---------------- Component ---------------- */

export const CodePlayground: React.FC<CodePlaygroundProps> = ({
  initialCode = '',
  language = 'python',
  title,
  className = ''
}) => {
  const [code, setCode] = useState(initialCode);
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const runToken = useRef(0);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRun = async () => {
    const token = ++runToken.current;
    setIsRunning(true);

    if (language === 'python') {
      let result: RunResult;
      try {
        result = await runPython(code);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        result = {
          lines: [`خطأ في تنفيذ كود بايثون: ${errorMsg || 'تعذر تحميل أو تشغيل مفسر بايثون'}`],
          ok: false,
          ms: 0
        };
      }
      if (token !== runToken.current) return;
      const body = result.lines.length > 0 ? result.lines.join('\n') : '(تم تشغيل الكود بنجاح دون مخرجات)';
      setOutput(body);
    } else {
      const result = await runJavaScript(code);
      if (token !== runToken.current) return;
      const body = result.lines.length > 0 ? result.lines.join('\n') : '(تم تشغيل الكود بنجاح دون مخرجات)';
      setOutput(body);
    }

    setIsRunning(false);
  };

  const handleReset = () => {
    setCode(initialCode);
    setOutput(DEFAULT_CONSOLE_OUTPUT);
  };

  return (
    <div className={`rounded-2xl border border-brand-border bg-slate-900 text-slate-100 overflow-hidden shadow-soft-lg ${className}`}>
      {/* Editor Header */}
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 ml-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="إعادة ضبط الكود"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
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

      {/* Code Text Area with RTL Comments and LTR Code */}
      <div className="p-4 bg-slate-900 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed">
        <textarea
          value={code}
          onChange={e => setCode(e.target.value)}
          placeholder={language === 'python' ? '# اكتب كود بايثون هنا...' : '// اكتب كود جافاسكريبت هنا...'}
          rows={Math.max(8, code.split('\n').length + 1)}
          dir="ltr"
          className="w-full bg-transparent text-emerald-300 placeholder:text-slate-500 font-mono resize-none focus:outline-none border-none selection:bg-brand-primary/40 leading-6"
          spellCheck={false}
        />
      </div>

      {/* Terminal Output Area */}
      {output && (
        <div className="border-t border-slate-800 bg-black/90 p-4 font-mono text-xs animate-fade-in">
          <div className="flex items-center gap-2 text-slate-400 pb-2 mb-2 border-b border-slate-800">
            <Terminal className="w-3.5 h-3.5 text-brand-cyan" />
            <span className="font-bold text-[11px] text-slate-300">Console</span>
          </div>
          <pre dir="ltr" className="text-slate-300 whitespace-pre-wrap leading-5">
            {output}
          </pre>
        </div>
      )}
    </div>
  );
};
