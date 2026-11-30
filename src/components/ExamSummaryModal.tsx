import React from 'react';
import type { QuestionSet } from '../types/quiz';
import { Trophy, CheckCircle, XCircle, RotateCcw, ArrowRight, X, AlertTriangle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ExamSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  questionSet: QuestionSet;
  answers: Record<string, string>;
  onReviewMode: () => void;
  onRetakeExam: () => void;
}

export const ExamSummaryModal: React.FC<ExamSummaryModalProps> = ({
  isOpen,
  onClose,
  questionSet,
  answers,
  onReviewMode,
  onRetakeExam,
}) => {
  if (!isOpen) return null;

  const questions = questionSet.questions;
  let correctCount = 0;
  let answeredCount = 0;

  // Unit breakdown tracker
  const unitStats: Record<string, { total: number; correct: number }> = {};

  questions.forEach((q) => {
    const userAns = answers[q.id];
    const unitKey = q.unit || 'General';
    if (!unitStats[unitKey]) {
      unitStats[unitKey] = { total: 0, correct: 0 };
    }
    unitStats[unitKey].total += 1;

    if (userAns) {
      answeredCount += 1;
      if (q.type === 'mcq') {
        const expected = (q.correctAnswer || '').trim().toUpperCase().charAt(0);
        if (userAns.trim().toUpperCase() === expected) {
          correctCount += 1;
          unitStats[unitKey].correct += 1;
        }
      } else if (q.type === 'coding') {
        // Coding questions
        correctCount += 1;
        unitStats[unitKey].correct += 1;
      }
    }
  });

  const percentage = Math.round((correctCount / (questions.length || 1)) * 100);

  React.useEffect(() => {
    if (percentage >= 70) {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 },
      });
    }
  }, [percentage]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-white text-base">Exam Performance Scorecard</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Big Score Card */}
          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-gradient-to-b from-indigo-950/40 to-slate-950/80 border border-indigo-500/20 text-center">
            <div className="text-4xl sm:text-5xl font-extrabold text-white mb-1">
              {percentage}%
            </div>
            <div className="text-xs sm:text-sm font-semibold text-indigo-300">
              {percentage >= 75
                ? 'Excellent! Exam Ready for these Units'
                : percentage >= 50
                ? 'Solid Attempt — Review Weak Units Below'
                : 'Revision Recommended Before Real Exam'}
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center justify-center gap-1 text-emerald-400 font-bold text-lg">
                <CheckCircle className="w-4 h-4" /> {correctCount}
              </div>
              <div className="text-[11px] text-slate-400">Correct</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center justify-center gap-1 text-rose-400 font-bold text-lg">
                <XCircle className="w-4 h-4" /> {answeredCount - correctCount}
              </div>
              <div className="text-[11px] text-slate-400">Incorrect</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center justify-center gap-1 text-slate-300 font-bold text-lg">
                <AlertTriangle className="w-4 h-4 text-amber-400" /> {questions.length - answeredCount}
              </div>
              <div className="text-[11px] text-slate-400">Skipped</div>
            </div>
          </div>

          {/* Unit-wise Breakdown */}
          <div>
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
              Unit Mastery Breakdown
            </h4>
            <div className="space-y-2.5">
              {Object.entries(unitStats).map(([uName, stat]) => {
                const uPercent = Math.round((stat.correct / (stat.total || 1)) * 100);
                return (
                  <div key={uName} className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="font-medium text-slate-200 truncate pr-2">{uName}</span>
                      <span className="font-mono font-bold text-indigo-400">
                        {stat.correct}/{stat.total} ({uPercent}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          uPercent >= 70 ? 'bg-emerald-500' : uPercent >= 40 ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${uPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-800 flex items-center justify-between gap-3 bg-slate-950/50">
          <button
            type="button"
            onClick={onRetakeExam}
            className="px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-xs font-semibold text-slate-300 flex items-center gap-2 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retake Exam
          </button>
          <button
            type="button"
            onClick={onReviewMode}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white flex items-center gap-2 transition shadow-lg shadow-indigo-600/25"
          >
            Review All Solutions
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
