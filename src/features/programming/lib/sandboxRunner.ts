export interface RunResult {
  lines: string[];
  ok: boolean;
  ms: number;
}

const PYODIDE_INIT_TIMEOUT_MS = 25000;
const SANDBOX_RUNNER_PATH = '/sandbox/runner.html';

let sandboxIframe: HTMLIFrameElement | null = null;
let sandboxReady = false;
const sandboxReadyCallbacks: Array<{
  resolve: (f: HTMLIFrameElement) => void;
  reject: (e: Error) => void;
}> = [];
let nextRunId = 1;

export function allocateRunId(): number {
  return nextRunId++;
}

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
  const pending = sandboxReadyCallbacks.splice(0);
  pending.forEach((cb) => cb.reject(new Error('sandbox_disposed')));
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

    sandboxReadyCallbacks.push({ resolve, reject });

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
      iframe.src = SANDBOX_RUNNER_PATH;
      sandboxIframe = iframe;

      const onReadyMessage = (e: MessageEvent) => {
        if (e.source !== iframe.contentWindow) return;
        if (e.data && e.data.type === 'ready') {
          window.removeEventListener('message', onReadyMessage);
          sandboxReady = true;
          const cbs = sandboxReadyCallbacks.splice(0);
          cbs.forEach((cb) => cb.resolve(iframe));
        }
      };

      iframe.addEventListener(
        'error',
        () => {
          window.removeEventListener('message', onReadyMessage);
          destroySandboxIframe();
        },
        { once: true },
      );

      window.addEventListener('message', onReadyMessage);
      document.body.appendChild(iframe);
    }
  });
}

export function runInSandboxedIframe(
  lang: 'python' | 'javascript',
  code: string,
  timeoutMs: number,
): Promise<RunResult> {
  return new Promise((resolve) => {
    const start = performance.now();
    const runId = allocateRunId();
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
        finish({ lines: [timeoutMsg], ok: false, ms });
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
      .then((iframe) => {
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
