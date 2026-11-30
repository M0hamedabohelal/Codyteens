export interface RunResult {
  lines: string[];
  ok: boolean;
  ms: number;
}

const PYTHON_TIMEOUT_MS = 6000;
const PYODIDE_INIT_TIMEOUT_MS = 25000;
const JS_TIMEOUT_MS = 5000;
const USE_WORKER_FALLBACK = process.env.NEXT_PUBLIC_RUNNER === 'worker';

/* -------------------------------------------------------------------------- */
/* Primary Runner: Opaque-origin <iframe sandbox="allow-scripts" srcdoc>      */
/* No allow-same-origin => origin is "null", no cookies, no DOM/API access.   */
/* -------------------------------------------------------------------------- */

const SANDBOX_SRCDOC = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
<script>
(function () {
  var pyWorker = null;
  var pyodideInstance = null;
  var pyodidePromise = null;

  function reply(id, logs, ok) {
    window.parent.postMessage({ type: 'result', id: id, logs: logs, ok: ok }, '*');
  }

  function makeBlobWorker(source) {
    var blobUrl = URL.createObjectURL(new Blob([source], { type: 'application/javascript' }));
    var w = new Worker(blobUrl);
    URL.revokeObjectURL(blobUrl);
    return w;
  }

  function runJsDirect(id, code) {
    var logs = [];
    var fmt = function (a) {
      try { return typeof a === 'string' ? a : JSON.stringify(a, null, 2); } catch (_) { return String(a); }
    };
    var push = function (prefix, args) {
      logs.push((prefix ? prefix + ': ' : '') + Array.prototype.slice.call(args).map(fmt).join(' '));
    };
    var origLog = console.log, origInfo = console.info, origWarn = console.warn, origErr = console.error;
    console.log = function () { push('', arguments); };
    console.info = function () { push('info', arguments); };
    console.warn = function () { push('warn', arguments); };
    console.error = function () { push('error', arguments); };
    try {
      var res = (new Function(code))();
      if (res !== undefined) logs.push('=> ' + fmt(res));
      reply(id, logs, true);
    } catch (err) {
      logs.push(String(err));
      reply(id, logs, false);
    } finally {
      console.log = origLog;
      console.info = origInfo;
      console.warn = origWarn;
      console.error = origErr;
    }
  }

  function ensurePyodideDirect() {
    if (pyodideInstance) return Promise.resolve(pyodideInstance);
    if (pyodidePromise) return pyodidePromise;
    pyodidePromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
      s.onload = function () {
        self.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' })
          .then(function (inst) { pyodideInstance = inst; resolve(inst); })
          .catch(reject);
      };
      s.onerror = function () { reject(new Error('network_error')); };
      document.head.appendChild(s);
    });
    return pyodidePromise;
  }

  function runPythonDirect(id, code) {
    var logs = [];
    ensurePyodideDirect()
      .then(function (py) {
        window.parent.postMessage({ type: 'exec-start', id: id }, '*');
        py.setStdout({ batched: function (s) { logs.push(s); } });
        py.setStderr({ batched: function (s) { logs.push(s); } });
        return py.runPythonAsync(code);
      })
      .then(function () {
        reply(id, logs, true);
      })
      .catch(function (err) {
        var raw = String(err && err.message ? err.message : err).trim();
        if (raw === 'network_error' || raw.indexOf('loadPyodide') !== -1) {
          reply(id, ['تعذر الاتصال ببيئة تشغيل Python السحابية أو حدث خطأ أثناء التحميل. يرجى التأكد من اتصالك بالإنترنت.'], false);
          return;
        }
        var tail = raw.split('\\n').filter(Boolean).slice(-3).join('\\n');
        logs.push(tail);
        reply(id, logs, false);
      });
  }

  function runJs(id, code) {
    try {
      var src = [
        'self.onmessage = function(ev) {',
        '  var logs = [];',
        '  var fmt = function(a){ try{ return typeof a==="string"?a:JSON.stringify(a,null,2); }catch(_){ return String(a); } };',
        '  var push = function(p,a){ logs.push((p?p+": ":"")+Array.prototype.slice.call(a).map(fmt).join(" ")); };',
        '  console.log = function(){ push("", arguments); };',
        '  console.info = function(){ push("info", arguments); };',
        '  console.warn = function(){ push("warn", arguments); };',
        '  console.error = function(){ push("error", arguments); };',
        '  try {',
        '    var r = (new Function(ev.data))();',
        '    if (r !== undefined) logs.push("=> " + fmt(r));',
        '    self.postMessage({ logs: logs, ok: true });',
        '  } catch (err) {',
        '    logs.push(String(err));',
        '    self.postMessage({ logs: logs, ok: false });',
        '  }',
        '};'
      ].join('\\n');
      var w = makeBlobWorker(src);
      w.onmessage = function (ev) {
        w.terminate();
        reply(id, ev.data && ev.data.logs ? ev.data.logs : [], Boolean(ev.data && ev.data.ok));
      };
      w.onerror = function (err) {
        w.terminate();
        reply(id, [err && err.message ? err.message : 'خطأ غير معروف'], false);
      };
      w.postMessage(code);
    } catch (_) {
      runJsDirect(id, code);
    }
  }

  function ensurePyWorker() {
    if (pyWorker) return pyWorker;
    var src = [
      'var pyodide = null;',
      'self.onmessage = async function(ev) {',
      '  var d = ev.data || {};',
      '  var logs = [];',
      '  try {',
      '    if (!pyodide) {',
      '      try {',
      '        importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");',
      '        pyodide = await self.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" });',
      '      } catch (loadErr) {',
      '        self.postMessage({ type: "result", id: d.id, logs: ["تعذر الاتصال ببيئة تشغيل Python السحابية أو حدث خطأ أثناء التحميل. يرجى التأكد من اتصالك بالإنترنت."], ok: false });',
      '        return;',
      '      }',
      '    }',
      '    self.postMessage({ type: "exec-start", id: d.id });',
      '    pyodide.setStdout({ batched: function(s){ logs.push(s); } });',
      '    pyodide.setStderr({ batched: function(s){ logs.push(s); } });',
      '    await pyodide.runPythonAsync(d.code);',
      '    self.postMessage({ type: "result", id: d.id, logs: logs, ok: true });',
      '  } catch (err) {',
      '    var raw = String(err && err.message ? err.message : err).trim();',
      '    var tail = raw.split("\\\\n").filter(Boolean).slice(-3).join("\\\\n");',
      '    logs.push(tail);',
      '    self.postMessage({ type: "result", id: d.id, logs: logs, ok: false });',
      '  }',
      '};'
    ].join('\\n');
    pyWorker = makeBlobWorker(src);
    pyWorker.onmessage = function (ev) {
      var d = ev.data || {};
      if (d.type === 'exec-start') {
        window.parent.postMessage({ type: 'exec-start', id: d.id }, '*');
        return;
      }
      reply(d.id, Array.isArray(d.logs) ? d.logs : [], Boolean(d.ok));
    };
    pyWorker.onerror = function () {
      try { pyWorker.terminate(); } catch (_) {}
      pyWorker = null;
    };
    return pyWorker;
  }

  function runPython(id, code) {
    try {
      var w = ensurePyWorker();
      w.addEventListener('error', function onErr() {
        w.removeEventListener('error', onErr);
        reply(id, ['تعذر الاتصال ببيئة تشغيل Python السحابية أو حدث خطأ أثناء التحميل. يرجى التأكد من اتصالك بالإنترنت.'], false);
      }, { once: true });
      w.postMessage({ id: id, code: code });
    } catch (_) {
      runPythonDirect(id, code);
    }
  }

  window.addEventListener('message', function (e) {
    if (e.source !== window.parent) return;
    var msg = e.data || {};
    if (msg.type === 'run') {
      if (msg.lang === 'python') runPython(msg.id, msg.code || '');
      else runJs(msg.id, msg.code || '');
    }
  });

  window.parent.postMessage({ type: 'ready' }, '*');
})();
<\/script>
</body>
</html>`;

let sandboxIframe: HTMLIFrameElement | null = null;
let sandboxReady = false;
let sandboxReadyCallbacks: Array<() => void> = [];
let nextRunId = 1;

function destroySandboxIframe() {
  if (sandboxIframe) {
    try {
      sandboxIframe.remove();
    } catch {
      // ignore
    }
    sandboxIframe = null;
  }
  sandboxReady = false;
  sandboxReadyCallbacks = [];
}

function ensureSandboxIframe(): Promise<HTMLIFrameElement> {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('no_dom'));
      return;
    }

    if (sandboxIframe && sandboxIframe.isConnected && sandboxReady) {
      resolve(sandboxIframe);
      return;
    }

    if (!sandboxIframe || !sandboxIframe.isConnected) {
      sandboxReady = false;
      const iframe = document.createElement('iframe');
      iframe.setAttribute('sandbox', 'allow-scripts');
      iframe.setAttribute('aria-hidden', 'true');
      iframe.tabIndex = -1;
      iframe.style.display = 'none';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.srcdoc = SANDBOX_SRCDOC;
      sandboxIframe = iframe;

      const onReadyMessage = (e: MessageEvent) => {
        if (e.source !== iframe.contentWindow) return;
        if (e.data && e.data.type === 'ready') {
          window.removeEventListener('message', onReadyMessage);
          sandboxReady = true;
          const cbs = sandboxReadyCallbacks.splice(0);
          cbs.forEach(cb => cb());
        }
      };

      window.addEventListener('message', onReadyMessage);
      document.body.appendChild(iframe);
    }

    sandboxReadyCallbacks.push(() => {
      if (sandboxIframe) resolve(sandboxIframe);
      else reject(new Error('sandbox_disposed'));
    });
  });
}

function runInSandboxedIframe(
  lang: 'python' | 'javascript',
  code: string,
  timeoutMs: number
): Promise<RunResult> {
  return new Promise(resolve => {
    const start = performance.now();
    const runId = nextRunId++;
    let settled = false;
    let execStarted = lang !== 'python';
    let timer: ReturnType<typeof setTimeout> | null = null;

    const finish = (res: RunResult) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      resolve(res);
    };

    const armTimer = (ms: number, isInitPhase: boolean) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        destroySandboxIframe();
        const timeoutMsg = isInitPhase
          ? 'تعذر الاتصال ببيئة تشغيل Python السحابية خلال المهلة المحددة.'
          : lang === 'python'
          ? 'خطأ: تجاوز الحد الأقصى لوقت التشغيل (6 ثوانٍ). تأكد من عدم وجود حلقة لا نهائية (مثل: while True) في كود Python.'
          : `خطأ: تجاوز الحد الزمني للتشغيل (${timeoutMs / 1000} ثوانٍ)، تحقق من وجود حلقة لا نهائية في الكود`;
        finish({
          lines: [timeoutMsg],
          ok: false,
          ms,
        });
      }, ms);
    };

    const onMessage = (e: MessageEvent) => {
      if (!sandboxIframe || e.source !== sandboxIframe.contentWindow) return;
      const data = e.data;
      if (!data || data.id !== runId) return;
      if (data.type === 'exec-start' && !execStarted) {
        execStarted = true;
        armTimer(timeoutMs, false);
        return;
      }
      if (data.type !== 'result') return;
      finish({
        lines: Array.isArray(data.logs) ? data.logs : [],
        ok: Boolean(data.ok),
        ms: Math.max(1, Math.round(performance.now() - start)),
      });
    };

    window.addEventListener('message', onMessage);
    armTimer(execStarted ? timeoutMs : PYODIDE_INIT_TIMEOUT_MS, !execStarted);

    ensureSandboxIframe()
      .then(iframe => {
        if (settled) return;
        iframe.contentWindow?.postMessage({ type: 'run', id: runId, lang, code }, '*');
      })
      .catch(() => {
        finish({
          lines: ['تعذر تهيئة بيئة التشغيل المعزولة في المتصفح.'],
          ok: false,
          ms: 0,
        });
      });
  });
}

/* -------------------------------------------------------------------------- */
/* Legacy Worker Fallback (enabled only when NEXT_PUBLIC_RUNNER=worker)       */
/* -------------------------------------------------------------------------- */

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

function runPythonWorkerFallback(code: string, timeoutMs: number): Promise<RunResult> {
  return new Promise(resolve => {
    if (typeof Worker === 'undefined') {
      resolve({
        lines: ['بيئة تشغيل المتصفح لا تدعم Web Workers.'],
        ok: false,
        ms: 0,
      });
      return;
    }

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
      if (data.id !== runId || !data.done) return;
      clearTimeout(timeout);
      cleanupListeners();
      pythonWorkerBusy = false;
      resolve({
        lines: Array.isArray(data.logs) ? data.logs : [],
        ok: Boolean(data.ok),
        ms: Math.max(1, Math.round(performance.now() - start)),
      });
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

function runJavaScriptWorkerFallback(code: string, timeoutMs: number): Promise<RunResult> {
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

/* -------------------------------------------------------------------------- */
/* Public Runner API                                                          */
/* -------------------------------------------------------------------------- */

export function runPythonInWorker(code: string, timeoutMs = PYTHON_TIMEOUT_MS): Promise<RunResult> {
  if (USE_WORKER_FALLBACK) {
    return runPythonWorkerFallback(code, timeoutMs);
  }
  return runInSandboxedIframe('python', code, timeoutMs);
}

export function runJavaScriptInWorker(code: string, timeoutMs = JS_TIMEOUT_MS): Promise<RunResult> {
  if (USE_WORKER_FALLBACK) {
    return runJavaScriptWorkerFallback(code, timeoutMs);
  }
  return runInSandboxedIframe('javascript', code, timeoutMs);
}
