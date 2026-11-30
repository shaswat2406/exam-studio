import { useState, useEffect } from 'react';
import type { QuestionSet, TestExecutionResult } from './types/quiz';
import { defaultQuestionSet } from './data/defaultBank';
import { Header } from './components/Header';
import { McqQuestionView } from './components/McqQuestionView';
import { CodingQuestionView } from './components/CodingQuestionView';
import { ExamNavigationPalette } from './components/ExamNavigationPalette';
import { ImportModal } from './components/ImportModal';
import { ExamSummaryModal } from './components/ExamSummaryModal';
import { ChevronLeft, ChevronRight, RotateCcw, PenTool, BookOpen } from 'lucide-react';

export function App() {
  const [questionSet, setQuestionSet] = useState<QuestionSet>(() => {
    const saved = localStorage.getItem('prepforge_current_set');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.id === 'set-cs-os-dsa' && parsed.questions.length < defaultQuestionSet.questions.length) {
          return defaultQuestionSet;
        }
        return parsed;
      } catch {
        // fallback
      }
    }
    return defaultQuestionSet;
  });

  const [mode, setMode] = useState<'practice' | 'exam'>('practice');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [testResults, setTestResults] = useState<Record<string, TestExecutionResult[]>>({});
  const [activeUnitFilter, setActiveUnitFilter] = useState('ALL');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [scratchpadText, setScratchpadText] = useState('');

  // Exam timer
  const [timeLeftSeconds, setTimeLimitSeconds] = useState(45 * 60);

  // Filtered questions based on active unit
  const filteredQuestions = questionSet.questions.filter((q) => {
    if (activeUnitFilter === 'ALL') return true;
    return q.unit === activeUnitFilter;
  });

  // Ensure currentIndex stays within bounds
  const currentQuestion = filteredQuestions[currentIndex] || filteredQuestions[0];

  // Save question set to localStorage
  useEffect(() => {
    localStorage.setItem('prepforge_current_set', JSON.stringify(questionSet));
  }, [questionSet]);

  // Exam timer tick
  useEffect(() => {
    if (mode !== 'exam') return;

    const interval = setInterval(() => {
      setTimeLimitSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsSummaryModalOpen(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [mode]);

  const handleSelectAnswer = (qId: string, answer: string) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: answer,
    }));
  };

  const handleToggleReview = (qId: string) => {
    setMarkedForReview((prev) => ({
      ...prev,
      [qId]: !prev[qId],
    }));
  };

  const handleImportNewSet = (newSet: QuestionSet) => {
    setQuestionSet(newSet);
    setCurrentIndex(0);
    setAnswers({});
    setMarkedForReview({});
    setTestResults({});
    setActiveUnitFilter('ALL');
  };

  const handleRetakeExam = () => {
    setAnswers({});
    setMarkedForReview({});
    setTestResults({});
    setCurrentIndex(0);
    setTimeLimitSeconds(45 * 60);
    setIsSummaryModalOpen(false);
    setMode('exam');
  };

  const handleNext = () => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation Bar */}
      <Header
        questionSet={questionSet}
        mode={mode}
        onToggleMode={(newMode) => {
          setMode(newMode);
          if (newMode === 'exam') {
            setTimeLimitSeconds(45 * 60);
          }
        }}
        onOpenImport={() => setIsImportModalOpen(true)}
        totalQuestions={questionSet.questions.length}
      />

      {/* Main Study Arena */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        {/* Banner with Units overview */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </span>
            <div>
              <div className="text-xs font-semibold text-slate-400">Target Preparation Units</div>
              <div className="text-xs sm:text-sm font-medium text-slate-200">
                {questionSet.units.join(' • ')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowScratchpad(!showScratchpad)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
                showScratchpad
                  ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                  : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              {showScratchpad ? 'Hide Scratchpad' : 'Open Scratchpad'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset your answers and test progress for this session?')) {
                  setAnswers({});
                  setMarkedForReview({});
                  setTestResults({});
                }
              }}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 border border-transparent hover:border-slate-700 transition"
              title="Reset progress"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scratchpad (Collapsible) */}
        {showScratchpad && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5 text-indigo-400" />
                Exam Rough Work / Scratchpad (Saved locally)
              </span>
              <button
                type="button"
                onClick={() => setScratchpadText('')}
                className="text-[11px] text-slate-500 hover:text-slate-300"
              >
                Clear
              </button>
            </div>
            <textarea
              value={scratchpadText}
              onChange={(e) => setScratchpadText(e.target.value)}
              placeholder="Jot down formulas, memory addresses, dry runs, algorithm notes..."
              rows={4}
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
            />
          </div>
        )}

        {/* Question + Palette Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Question Display Column */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {currentQuestion ? (
              currentQuestion.type === 'coding' ? (
                <CodingQuestionView
                  key={currentQuestion.id}
                  question={currentQuestion}
                  userCode={answers[currentQuestion.id] || currentQuestion.codeConfig?.starterCode || ''}
                  onCodeChange={(code) => handleSelectAnswer(currentQuestion.id, code)}
                  onSaveResults={(res) => {
                    setTestResults((prev) => ({
                      ...prev,
                      [currentQuestion.id]: res,
                    }));
                  }}
                  initialResults={testResults[currentQuestion.id]}
                />
              ) : (
                <McqQuestionView
                  key={currentQuestion.id}
                  question={currentQuestion}
                  selectedAnswer={answers[currentQuestion.id]}
                  onSelectAnswer={(ans) => handleSelectAnswer(currentQuestion.id, ans)}
                  mode={mode}
                  isMarkedForReview={markedForReview[currentQuestion.id]}
                  onToggleReview={() => handleToggleReview(currentQuestion.id)}
                />
              )
            ) : (
              <div className="p-12 text-center text-slate-400 bg-slate-900/60 rounded-3xl border border-slate-800">
                No questions found in this filter.
              </div>
            )}

            {/* Bottom Question Navigation Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900/80 hover:bg-slate-800 disabled:opacity-40 text-xs font-semibold text-slate-300 flex items-center gap-1.5 transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous Question
              </button>

              <span className="text-xs font-medium text-slate-400">
                Question <strong className="text-white">{currentIndex + 1}</strong> of{' '}
                <strong className="text-white">{filteredQuestions.length}</strong>
              </span>

              <button
                type="button"
                onClick={handleNext}
                disabled={currentIndex === filteredQuestions.length - 1}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-xs font-bold text-white flex items-center gap-1.5 transition cursor-pointer shadow-lg shadow-indigo-600/20"
              >
                Next Question
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Palette & Quick Navigation */}
          <div className="lg:col-span-4 sticky top-20">
            <ExamNavigationPalette
              questions={filteredQuestions}
              currentIndex={currentIndex}
              onSelectIndex={(idx) => setCurrentIndex(idx)}
              answers={answers}
              markedForReview={markedForReview}
              timeLeftSeconds={timeLeftSeconds}
              mode={mode}
              onSubmitExam={() => setIsSummaryModalOpen(true)}
              activeUnitFilter={activeUnitFilter}
              onFilterUnit={(u) => {
                setActiveUnitFilter(u);
                setCurrentIndex(0);
              }}
              units={questionSet.units}
            />
          </div>
        </div>
      </main>

      {/* Import Modal */}
      <ImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSet={handleImportNewSet}
      />

      {/* Exam Summary Modal */}
      <ExamSummaryModal
        isOpen={isSummaryModalOpen}
        onClose={() => setIsSummaryModalOpen(false)}
        questionSet={questionSet}
        answers={answers}
        onReviewMode={() => {
          setIsSummaryModalOpen(false);
          setMode('practice');
        }}
        onRetakeExam={handleRetakeExam}
      />
    </div>
  );
}

export default App;
