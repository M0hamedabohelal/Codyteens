import { runInSandboxedIframe, type RunResult } from './sandboxRunner';
import { runJavaScriptWorkerFallback, runPythonWorkerFallback } from './workerFallback';

export type { RunResult };

const PYTHON_TIMEOUT_MS = 6000;
const JS_TIMEOUT_MS = 5000;
const USE_WORKER_FALLBACK = process.env.NEXT_PUBLIC_RUNNER === 'worker';

export function runPythonInWorker(code: string, timeoutMs = PYTHON_TIMEOUT_MS): Promise<RunResult> {
  if (USE_WORKER_FALLBACK) {
    return runPythonWorkerFallback(code, timeoutMs);
  }
  return runInSandboxedIframe('python', code, timeoutMs);
}

export function runJavaScriptInWorker(
  code: string,
  timeoutMs = JS_TIMEOUT_MS
): Promise<RunResult> {
  if (USE_WORKER_FALLBACK) {
    return runJavaScriptWorkerFallback(code, timeoutMs);
  }
  return runInSandboxedIframe('javascript', code, timeoutMs);
}
