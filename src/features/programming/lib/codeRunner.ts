export interface RunResult {
  lines: string[];
  ok: boolean;
  ms: number;
}

const PYTHON_TIMEOUT_MS = 6000;
const JS_TIMEOUT_MS = 5000;

let sharedPythonWorker: Worker | null = null;
let pythonWorkerBusy = false;

function createPythonWorker(): Worker {
  const workerSource = `
    let pyodide = null;
    self.onmessage = async (e) => {
      const { id, code } = e.data || {};
      const logs = [];
      try {
        if (!pyodide) {
          importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
          pyodide = await self.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" });
        }
        pyodide.setStdout({ batched: (s) => logs.push(s) });
        pyodide.setStderr({ batched: (s) => logs.push(s) });
        await pyodide.runPythonAsync(code);
        self.postMessage({ id, logs, done: true, ok: true });
      } catch (err) {
        const raw = String(err && err.message ? err.message : err).trim();
        const tail = raw.split('\\n').filter(Boolean).slice(-3).join('\\n');
        logs.push(tail);
        self.postMessage({ id, logs, done: true, ok: false });
      }
    };
  `;
  const blobUrl = URL.createObjectURL(new Blob([workerSource], { type: 'application/javascript' }));
  const worker = new Worker(blobUrl);
  URL.revokeObjectURL(blobUrl);
  return worker;
}

function resetSharedPythonWorker() {
  if (sharedPythonWorker) {
    try {
      sharedPythonWorker.terminate();
    } catch {
      // ignore
    }
    sharedPythonWorker = null;
  }
  pythonWorkerBusy = false;
}

let nextRunId = 1;

/**
 * Runs Python via a persistent Pyodide Web Worker so Pyodide only downloads
 * and initializes once per session. Terminates and recreates the worker on timeout.
 */
export function runPythonInWorker(code: string, timeoutMs = PYTHON_TIMEOUT_MS): Promise<RunResult> {
  return new Promise(resolve => {
    if (typeof Worker === 'undefined') {
      resolve({
        lines: ['بيئة تشغيل المتصفح لا تدعم Web Workers.'],
        ok: false,
        ms: 0,
      });
      return;
    }

    // If a previous run is somehow still busy, recycle cleanly
    if (pythonWorkerBusy) {
      resetSharedPythonWorker();
    }

    if (!sharedPythonWorker) {
      sharedPythonWorker = createPythonWorker();
    }

    const worker = sharedPythonWorker;
    const runId = nextRunId++;
    const start = performance.now();
    pythonWorkerBusy = true;

    const cleanupListeners = () => {
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
    };

    const timeout = setTimeout(() => {
      cleanupListeners();
      resetSharedPythonWorker();
      resolve({
        lines: [
          'خطأ: تجاوز الحد الأقصى لوقت التشغيل (6 ثوانٍ). تأكد من عدم وجود حلقة لا نهائية (مثل: while True) في كود Python.',
        ],
        ok: false,
        ms: timeoutMs,
      });
    }, timeoutMs);

    const onMessage = (e: MessageEvent) => {
      const data = e.data || {};
      if (data.id !== runId) return;
      if (data.done) {
        clearTimeout(timeout);
        cleanupListeners();
        pythonWorkerBusy = false;
        resolve({
          lines: Array.isArray(data.logs) ? data.logs : [],
          ok: Boolean(data.ok),
          ms: Math.max(1, Math.round(performance.now() - start)),
        });
      }
    };

    const onError = () => {
      clearTimeout(timeout);
      cleanupListeners();
      resetSharedPythonWorker();
      resolve({
        lines: [
          'تعذر الاتصال ببيئة تشغيل Python السحابية أو حدث خطأ أثناء التحميل. يرجى التأكد من اتصالك بالإنترنت.',
        ],
        ok: false,
        ms: Math.max(1, Math.round(performance.now() - start)),
      });
    };

    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    worker.postMessage({ id: runId, code });
  });
}

/**
 * Runs JavaScript in an isolated Web Worker with an infinite-loop timeout guard.
 */
export function runJavaScriptInWorker(code: string, timeoutMs = JS_TIMEOUT_MS): Promise<RunResult> {
  return new Promise(resolve => {
    if (typeof Worker === 'undefined') {
      resolve({
        lines: ['بيئة تشغيل المتصفح لا تدعم Web Workers.'],
        ok: false,
        ms: 0,
      });
      return;
    }

    const workerSource = `
      self.onmessage = (e) => {
        const logs = [];
        const fmt = (a) => {
          try { return typeof a === 'string' ? a : JSON.stringify(a, null, 2); } catch (_) { return String(a); }
        };
        const push = (prefix, args) => logs.push((prefix ? prefix + ': ' : '') + args.map(fmt).join(' '));
        console.log = (...a) => push('', a);
        console.info = (...a) => push('info', a);
        console.warn = (...a) => push('warn', a);
        console.error = (...a) => push('error', a);
        try {
          const result = new Function(e.data)();
          if (result !== undefined) logs.push('=> ' + fmt(result));
          self.postMessage({ logs, done: true, ok: true });
        } catch (err) {
          logs.push(String(err));
          self.postMessage({ logs, done: true, ok: false });
        }
      };
    `;

    const blobUrl = URL.createObjectURL(new Blob([workerSource], { type: 'application/javascript' }));
    const worker = new Worker(blobUrl);
    URL.revokeObjectURL(blobUrl);

    const logs: string[] = [];
    const start = performance.now();

    const timeout = setTimeout(() => {
      worker.terminate();
      resolve({
        lines: [
          ...logs,
          `خطأ: تجاوز الحد الزمني للتشغيل (${timeoutMs / 1000} ثوانٍ)، تحقق من وجود حلقة لا نهائية في الكود`,
        ],
        ok: false,
        ms: timeoutMs,
      });
    }, timeoutMs);

    worker.onmessage = e => {
      if (Array.isArray(e.data?.logs)) logs.push(...e.data.logs);
      if (e.data?.done) {
        clearTimeout(timeout);
        worker.terminate();
        resolve({
          lines: logs,
          ok: Boolean(e.data.ok),
          ms: Math.max(1, Math.round(performance.now() - start)),
        });
      }
    };

    worker.onerror = err => {
      clearTimeout(timeout);
      worker.terminate();
      resolve({
        lines: [...logs, err.message || 'خطأ غير معروف'],
        ok: false,
        ms: Math.max(1, Math.round(performance.now() - start)),
      });
    };

    worker.postMessage(code);
  });
}
