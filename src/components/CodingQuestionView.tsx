import React, { useState } from 'react';
import type { Question, TestExecutionResult } from '../types/quiz';
import { runPythonTestCases, runJavaScriptTestCases } from '../utils/codeRunner';
import { Play, CheckCircle2, XCircle, Eye, EyeOff, RotateCcw, Sparkles, Terminal, Code2, Clock } from 'lucide-react';
import confetti from 'canvas-confetti';
import Editor from '@monaco-editor/react';
import { FormattedContent } from './FormattedContent';

interface CodingQuestionViewProps {
  question: Question;
  userCode: string;
  onCodeChange: (code: string) => void;
  onSaveResults?: (results: TestExecutionResult[]) => void;
  initialResults?: TestExecutionResult[];
}

export const CodingQuestionView: React.FC<CodingQuestionViewProps> = ({
  question,
  userCode,
  onCodeChange,
  onSaveResults,
  initialResults,
}) => {
  const codeConfig = question.codeConfig!;
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'tests' | 'custom' | 'solution'>('tests');
  const [selectedTestCaseIdx, setSelectedTestCaseIdx] = useState(0);
  const [testResults, setTestResults] = useState<TestExecutionResult[]>(initialResults || []);
  const [showSolution, setShowSolution] = useState(false);
  const [customInput, setCustomInput] = useState(codeConfig.testCases[0]?.input || '');
  const [customOutput, setCustomOutput] = useState<string | null>(null);

  const handleRunTests = async () => {
    setIsRunning(true);
    try {
      let results: TestExecutionResult[] = [];
      if (codeConfig.language === 'python') {
        results = await runPythonTestCases(userCode, codeConfig.testCases, codeConfig.functionName);
      } else {
        results = await runJavaScriptTestCases(userCode, codeConfig.testCases, codeConfig.functionName);
      }

      setTestResults(results);
      onSaveResults?.(results);

      const allPassed = results.length > 0 && results.every((r) => r.passed);
      if (allPassed) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsRunning(false);
    }
  };

  const handleRunCustom = async () => {
    setIsRunning(true);
    try {
      const dummyCase = [{ id: 'custom', input: customInput, expectedOutput: '' }];
      let results: TestExecutionResult[] = [];
      if (codeConfig.language === 'python') {
        results = await runPythonTestCases(userCode, dummyCase, codeConfig.functionName);
      } else {
        results = await runJavaScriptTestCases(userCode, dummyCase, codeConfig.functionName);
      }
      setCustomOutput(results[0]?.actual || results[0]?.error || 'No output');
    } finally {
      setIsRunning(false);
    }
  };

  const allPassed = testResults.length > 0 && testResults.every((r) => r.passed);
  const passedCount = testResults.filter((r) => r.passed).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      {/* LEFT: Problem Description & Solution toggle */}
      <div className="lg:col-span-5 flex flex-col gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md overflow-y-auto max-h-[85vh]">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
            {question.unit}
          </span>
          <span className="px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
            {question.difficulty}
          </span>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-400" />
            {question.title}
          </h2>
          <div className="text-sm text-slate-300 leading-relaxed font-sans bg-slate-950/50 p-4 rounded-xl border border-slate-800/80">
            <FormattedContent content={question.prompt} />
          </div>
        </div>

        {/* Complexity Metadata */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400">Target Time</div>
            <div className="text-sm font-mono font-medium text-emerald-400">{codeConfig.timeComplexity || 'O(N)'}</div>
          </div>
          <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400">Target Space</div>
            <div className="text-sm font-mono font-medium text-cyan-400">{codeConfig.spaceComplexity || 'O(1)'}</div>
          </div>
        </div>

        {/* Show Solution Accordion */}
        <div className="mt-2 border border-slate-800 rounded-xl overflow-hidden bg-slate-950/60">
          <button
            type="button"
            onClick={() => setShowSolution(!showSolution)}
            className="w-full px-4 py-3 flex items-center justify-between text-sm font-semibold text-slate-200 hover:bg-slate-800/60 transition"
          >
            <span className="flex items-center gap-2 text-indigo-300">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              {showSolution ? 'Hide Verified Solution & Approach' : 'Show Solution & Detailed Approach'}
            </span>
            {showSolution ? <EyeOff className="w-4 h-4 text-slate-400" /> : <Eye className="w-4 h-4 text-slate-400" />}
          </button>

          {showSolution && (
            <div className="p-4 border-t border-slate-800 text-xs space-y-3 bg-slate-900/60">
              <div>
                <div className="font-semibold text-slate-300 mb-1">Algorithm Approach:</div>
                <div className="text-slate-300 leading-relaxed">
                  <FormattedContent content={question.explanation} />
                </div>
              </div>
              <div>
                <div className="font-semibold text-slate-300 mb-1">Optimal Solution ({codeConfig.language}):</div>
                <pre className="p-3 rounded-lg bg-slate-950 font-mono text-emerald-300 overflow-x-auto text-[11px] leading-relaxed border border-slate-800">
                  {codeConfig.solutionCode}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Professional Monaco Code Editor & Test Case Runner */}
      <div className="lg:col-span-7 flex flex-col gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md max-h-[85vh] flex-1">
        {/* Editor Controls Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1 text-xs font-mono rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold">
              <Terminal className="w-3.5 h-3.5" />
              {codeConfig.language.toUpperCase()}
            </span>
            {allPassed && (
              <span className="flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" /> All Tests Passed
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onCodeChange(codeConfig.starterCode)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition text-xs flex items-center gap-1"
              title="Reset to starter code"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
            <button
              type="button"
              disabled={isRunning}
              onClick={handleRunTests}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-indigo-500/25 transition disabled:opacity-50 cursor-pointer active:scale-95"
            >
              {isRunning ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Running Engine...
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Run Test Cases (Ctrl+Enter)
                </>
              )}
            </button>
          </div>
        </div>

        {/* Real Monaco Code Editor */}
        <div className="relative flex-1 min-h-[260px] rounded-xl overflow-hidden border border-slate-800 bg-[#1e1e1e] shadow-inner">
          <Editor
            height="100%"
            language={codeConfig.language || 'python'}
            theme="vs-dark"
            value={userCode}
            onChange={(val) => onCodeChange(val || '')}
            onMount={(editor, monaco) => {
              editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
                handleRunTests();
              });
            }}
            options={{
              fontSize: 13,
              fontFamily: "'Fira Code', 'Cascadia Code', Consolas, monospace",
              fontLigatures: true,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              lineNumbers: 'on',
              renderLineHighlight: 'all',
              tabSize: 4,
              insertSpaces: true,
              automaticLayout: true,
              roundedSelection: true,
              padding: { top: 12, bottom: 12 },
              wordWrap: 'on',
            }}
          />
        </div>

        {/* Test Case Execution & Results Panel */}
        <div className="flex flex-col bg-slate-950/80 rounded-xl border border-slate-800 p-4 space-y-3">
          {/* Tabs */}
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('tests')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                  activeTab === 'tests'
                    ? 'bg-slate-800 text-indigo-400'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Test Cases {testResults.length > 0 && `(${passedCount}/${testResults.length} Passed)`}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('custom')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                  activeTab === 'custom'
                    ? 'bg-slate-800 text-indigo-400'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Custom Input
              </button>
            </div>
            {testResults[selectedTestCaseIdx]?.executionTimeMs !== undefined && (
              <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                <Clock className="w-3 h-3 text-slate-500" />
                {testResults[selectedTestCaseIdx].executionTimeMs} ms
              </span>
            )}
          </div>

          {activeTab === 'tests' ? (
            <div className="space-y-3">
              {/* Test Case Selectors */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {codeConfig.testCases.map((tc, idx) => {
                  const res = testResults[idx];
                  const hasRun = res !== undefined;
                  const isPassed = res?.passed;

                  return (
                    <button
                      key={tc.id}
                      type="button"
                      onClick={() => setSelectedTestCaseIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition border ${
                        selectedTestCaseIdx === idx
                          ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/50'
                          : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {hasRun ? (
                        isPassed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-400" />
                        )
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-slate-600" />
                      )}
                      Case {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Selected Test Case Details */}
              {codeConfig.testCases[selectedTestCaseIdx] && (
                <div className="space-y-2 text-xs font-mono">
                  <div>
                    <div className="text-[11px] text-slate-400 font-sans mb-1">Input Argument(s):</div>
                    <div className="p-2.5 rounded-lg bg-slate-900 text-slate-200 border border-slate-800/80">
                      <FormattedContent content={codeConfig.testCases[selectedTestCaseIdx].input} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="text-[11px] text-slate-400 font-sans mb-1">Expected Output:</div>
                      <div className="p-2.5 rounded-lg bg-slate-900 text-emerald-300 border border-slate-800/80">
                        <FormattedContent content={codeConfig.testCases[selectedTestCaseIdx].expectedOutput} />
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400 font-sans mb-1">Actual Output:</div>
                      <div
                        className={`p-2.5 rounded-lg border ${
                          testResults[selectedTestCaseIdx]
                            ? testResults[selectedTestCaseIdx].passed
                              ? 'bg-emerald-950/30 text-emerald-300 border-emerald-800/50'
                              : 'bg-rose-950/30 text-rose-300 border-rose-800/50'
                            : 'bg-slate-900 text-slate-400 border-slate-800/80'
                        }`}
                      >
                        {testResults[selectedTestCaseIdx]
                          ? (testResults[selectedTestCaseIdx].actual !== undefined && testResults[selectedTestCaseIdx].actual !== ''
                              ? testResults[selectedTestCaseIdx].actual
                              : testResults[selectedTestCaseIdx].error || 'None (no return value)')
                          : 'Click "Run Test Cases"'}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Custom Test Arguments:</label>
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. [1, 2, 3], 3"
                />
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleRunCustom}
                  disabled={isRunning}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white transition font-medium"
                >
                  Execute with Custom Input
                </button>
              </div>
              {customOutput && (
                <div className="mt-2">
                  <div className="text-[11px] text-slate-400 mb-1">Result:</div>
                  <pre className="p-2.5 rounded-lg bg-slate-900 text-slate-200 border border-slate-800 font-mono text-xs overflow-x-auto">
                    {customOutput}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
