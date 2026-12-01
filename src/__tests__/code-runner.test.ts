import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/programming/lib/sandboxRunner', () => ({
  runInSandboxedIframe: vi.fn(),
}));
vi.mock('@/features/programming/lib/workerFallback', () => ({
  runJavaScriptWorkerFallback: vi.fn(),
  runPythonWorkerFallback: vi.fn(),
}));

describe('code runner routing', () => {
  const originalRunner = process.env.NEXT_PUBLIC_RUNNER;

  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    delete process.env.NEXT_PUBLIC_RUNNER;
  });

  afterEach(() => {
    if (originalRunner === undefined) delete process.env.NEXT_PUBLIC_RUNNER;
    else process.env.NEXT_PUBLIC_RUNNER = originalRunner;
  });

  it('uses the sandboxed iframe by default for Python and JavaScript with their default timeouts', async () => {
    const sandbox = await import('@/features/programming/lib/sandboxRunner');
    const pythonResult = { lines: ['python'], ok: true, ms: 12 };
    const jsResult = { lines: ['javascript'], ok: true, ms: 8 };
    vi.mocked(sandbox.runInSandboxedIframe)
      .mockResolvedValueOnce(pythonResult)
      .mockResolvedValueOnce(jsResult);

    const runner = await import('@/features/programming/lib/codeRunner');
    await expect(runner.runPythonInWorker('print(1)')).resolves.toEqual(pythonResult);
    await expect(runner.runJavaScriptInWorker('console.log(1)')).resolves.toEqual(jsResult);

    expect(sandbox.runInSandboxedIframe).toHaveBeenNthCalledWith(1, 'python', 'print(1)', 6000);
    expect(sandbox.runInSandboxedIframe).toHaveBeenNthCalledWith(
      2,
      'javascript',
      'console.log(1)',
      5000,
    );
  });

  it('forwards an explicit timeout to the sandbox', async () => {
    const sandbox = await import('@/features/programming/lib/sandboxRunner');
    vi.mocked(sandbox.runInSandboxedIframe).mockResolvedValue({ lines: [], ok: true, ms: 1 });
    const runner = await import('@/features/programming/lib/codeRunner');

    await runner.runPythonInWorker('print(2)', 9000);
    expect(sandbox.runInSandboxedIframe).toHaveBeenCalledWith('python', 'print(2)', 9000);
  });

  it('routes Python and JavaScript to the worker fallback when configured', async () => {
    process.env.NEXT_PUBLIC_RUNNER = 'worker';
    const fallback = await import('@/features/programming/lib/workerFallback');
    const pythonResult = { lines: ['python worker'], ok: true, ms: 20 };
    const jsResult = { lines: ['js worker'], ok: true, ms: 10 };
    vi.mocked(fallback.runPythonWorkerFallback).mockResolvedValue(pythonResult);
    vi.mocked(fallback.runJavaScriptWorkerFallback).mockResolvedValue(jsResult);

    const sandbox = await import('@/features/programming/lib/sandboxRunner');
    const runner = await import('@/features/programming/lib/codeRunner');

    await expect(runner.runPythonInWorker('print(3)', 7000)).resolves.toEqual(pythonResult);
    await expect(runner.runJavaScriptInWorker('console.log(3)', 8000)).resolves.toEqual(jsResult);
    expect(fallback.runPythonWorkerFallback).toHaveBeenCalledWith('print(3)', 7000);
    expect(fallback.runJavaScriptWorkerFallback).toHaveBeenCalledWith('console.log(3)', 8000);
    expect(sandbox.runInSandboxedIframe).not.toHaveBeenCalled();
  });
});
