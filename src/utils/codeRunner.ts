import type { TestCase, TestExecutionResult } from '../types/quiz';

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<any>;
    pyodide?: any;
  }
}

let pyodidePromise: Promise<any> | null = null;

async function getPyodideInstance(): Promise<any> {
  if (window.pyodide) {
    return window.pyodide;
  }
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      if (typeof window.loadPyodide !== 'function') {
        // Dynamically insert script tag if not yet loaded
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Failed to load Pyodide WebAssembly runtime from CDN'));
          document.head.appendChild(script);
        });
      }
      const py = await window.loadPyodide!({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
      });
      window.pyodide = py;
      return py;
    })();
  }
  return pyodidePromise;
}

/**
 * Execute Python code against test cases in the browser using WebAssembly Pyodide
 */
export async function runPythonTestCases(
  userCode: string,
  testCases: TestCase[],
  functionName?: string
): Promise<TestExecutionResult[]> {
  let pyodide: any;
  try {
    pyodide = await getPyodideInstance();
  } catch (err: any) {
    return testCases.map((tc) => ({
      testCaseId: tc.id,
      passed: false,
      input: tc.input,
      expected: tc.expectedOutput,
      actual: '',
      error: `Python Engine Error: ${err.message || 'Could not load Pyodide'}`,
    }));
  }

  const results: TestExecutionResult[] = [];

  for (const tc of testCases) {
    const startTime = performance.now();
    try {
      // Setup runner script that captures stdout and calls the target function or parses input
      const testHarness = `
import sys
import io
import json

_stdout_capture = io.StringIO()
_orig_stdout = sys.stdout
sys.stdout = _stdout_capture

_actual_result = None
_error_msg = None

try:
    # Execute user code
    _user_globals = {}
    exec("""${userCode.replace(/\\/g, '\\\\').replace(/"""/g, '\\"\\"\\"')}""", _user_globals)
    
    # Try calling function if functionName is specified or deduced
    func_name = "${functionName || ''}"
    if not func_name:
        for k, v in _user_globals.items():
            if callable(v) and not k.startswith('_'):
                func_name = k
                break

    raw_input = """${tc.input.replace(/\\/g, '\\\\').replace(/"""/g, '\\"\\"\\"')}"""
    
    if func_name and func_name in _user_globals:
        target_fn = _user_globals[func_name]
        # Try evaluating input as python literals or pass as string
        try:
            parsed_args = eval(f"({raw_input},)")
            if len(parsed_args) == 1 and not raw_input.strip().endswith(','):
                # single argument
                _actual_result = target_fn(parsed_args[0])
            else:
                _actual_result = target_fn(*parsed_args)
        except Exception:
            try:
                _actual_result = target_fn(raw_input)
            except Exception as e_call:
                _error_msg = str(e_call)
    else:
        # If no explicit function, stdout is the answer
        pass

except Exception as e:
    _error_msg = str(e)
finally:
    sys.stdout = _orig_stdout

_captured_stdout = _stdout_capture.getvalue()
`;

      await pyodide.runPythonAsync(testHarness);
      const errorMsg = pyodide.globals.get('_error_msg');
      const capturedStdout = pyodide.globals.get('_captured_stdout') || '';
      const actualResult = pyodide.globals.get('_actual_result');

      let actualStr = '';
      if (actualResult !== undefined && actualResult !== null) {
        if (typeof actualResult === 'object' && actualResult.toJs) {
          actualStr = JSON.stringify(actualResult.toJs());
        } else {
          actualStr = String(actualResult);
        }
      } else {
        actualStr = capturedStdout.trim();
      }

      const expectedClean = tc.expectedOutput.trim();
      const actualClean = actualStr.trim();
      const passed = !errorMsg && (
        actualClean === expectedClean ||
        normalizeOutput(actualClean) === normalizeOutput(expectedClean)
      );

      results.push({
        testCaseId: tc.id,
        passed,
        input: tc.input,
        expected: tc.expectedOutput,
        actual: actualStr,
        error: errorMsg || undefined,
        executionTimeMs: Math.round(performance.now() - startTime),
        logs: capturedStdout ? [capturedStdout] : [],
      });
    } catch (err: any) {
      results.push({
        testCaseId: tc.id,
        passed: false,
        input: tc.input,
        expected: tc.expectedOutput,
        actual: '',
        error: err.message || String(err),
        executionTimeMs: Math.round(performance.now() - startTime),
      });
    }
  }

  return results;
}

/**
 * Execute JavaScript code against test cases in the browser
 */
export async function runJavaScriptTestCases(
  userCode: string,
  testCases: TestCase[],
  functionName?: string
): Promise<TestExecutionResult[]> {
  const results: TestExecutionResult[] = [];

  for (const tc of testCases) {
    const startTime = performance.now();
    const logs: string[] = [];

    try {
      // Intercept console.log
      const capturedConsole = {
        log: (...args: any[]) => {
          logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' '));
        },
      };

      // Wrap code
      const wrapped = `
        const console = capturedConsole;
        ${userCode}
        
        let targetFn = null;
        if ("${functionName || ''}" && typeof ${functionName || 'null'} === 'function') {
          targetFn = ${functionName};
        } else {
          // Look for first defined function
          const definedFns = Object.keys(this).filter(k => typeof this[k] === 'function');
          if (definedFns.length > 0) targetFn = this[definedFns[definedFns.length - 1]];
        }
        
        let parsedArgs = null;
        try {
          parsedArgs = [${tc.input}];
        } catch {
          parsedArgs = [${JSON.stringify(tc.input)}];
        }

        if (targetFn) {
          return targetFn(...parsedArgs);
        }
        return undefined;
      `;

      const fn = new Function('capturedConsole', wrapped);
      const rawResult = fn(capturedConsole);

      let actualStr = '';
      if (rawResult !== undefined) {
        actualStr = typeof rawResult === 'object' ? JSON.stringify(rawResult) : String(rawResult);
      } else if (logs.length > 0) {
        actualStr = logs.join('\n');
      }

      const expectedClean = tc.expectedOutput.trim();
      const actualClean = actualStr.trim();
      const passed =
        actualClean === expectedClean ||
        normalizeOutput(actualClean) === normalizeOutput(expectedClean);

      results.push({
        testCaseId: tc.id,
        passed,
        input: tc.input,
        expected: tc.expectedOutput,
        actual: actualStr,
        executionTimeMs: Math.round(performance.now() - startTime),
        logs,
      });
    } catch (err: any) {
      results.push({
        testCaseId: tc.id,
        passed: false,
        input: tc.input,
        expected: tc.expectedOutput,
        actual: '',
        error: err.message || String(err),
        executionTimeMs: Math.round(performance.now() - startTime),
        logs,
      });
    }
  }

  return results;
}

function normalizeOutput(str: string): string {
  try {
    const parsed = JSON.parse(str);
    return JSON.stringify(parsed);
  } catch {
    return str.replace(/\s+/g, ' ').trim().toLowerCase();
  }
}
