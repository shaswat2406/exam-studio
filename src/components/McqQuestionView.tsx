import React, { useState } from 'react';
import type { Question } from '../types/quiz';
import { CheckCircle2, XCircle, Lightbulb, Eye, EyeOff, Bookmark, BookmarkCheck } from 'lucide-react';
import { FormattedContent } from './FormattedContent';

interface McqQuestionViewProps {
  question: Question;
  selectedAnswer?: string;
  onSelectAnswer: (answer: string) => void;
  mode: 'practice' | 'exam';
  isMarkedForReview?: boolean;
  onToggleReview?: () => void;
}

export const McqQuestionView: React.FC<McqQuestionViewProps> = ({
  question,
  selectedAnswer,
  onSelectAnswer,
  mode,
  isMarkedForReview,
  onToggleReview,
}) => {
  const [showExplanation, setShowExplanation] = useState(mode === 'practice' && !!selectedAnswer);

  const options = question.options || [];
  const correctAnswerLetter = (question.correctAnswer || '').trim().toUpperCase().charAt(0);

  const getOptionLetter = (opt: string, index: number): string => {
    const match = opt.match(/^([A-Da-d1-4])[\.\)]/);
    if (match) return match[1].toUpperCase();
    return String.fromCharCode(65 + index); // A, B, C, D
  };

  const getOptionText = (opt: string): string => {
    return opt.replace(/^[A-Da-d1-4][\.\)]\s*/, '').trim();
  };

  const isOptionSelected = (letter: string) => selectedAnswer === letter;
  const isCorrect = selectedAnswer === correctAnswerLetter;

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      {/* Question Header Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl backdrop-blur-md">
        {/* Unit & Metadata Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
              {question.unit}
            </span>
            <span className="px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {question.difficulty}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onToggleReview && (
              <button
                type="button"
                onClick={onToggleReview}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition border ${
                  isMarkedForReview
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                    : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                {isMarkedForReview ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5 text-amber-400" />
                    Flagged for Review
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    Mark for Review
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Prompt */}
        <div className="text-lg sm:text-xl font-medium text-slate-100 leading-relaxed">
          <FormattedContent content={question.prompt} />
        </div>
      </div>

      {/* Options List */}
      <div className="grid grid-cols-1 gap-3.5">
        {options.map((opt, idx) => {
          const letter = getOptionLetter(opt, idx);
          const text = getOptionText(opt);
          const selected = isOptionSelected(letter);
          const isThisCorrect = letter === correctAnswerLetter;

          let cardStyle = 'bg-slate-900/60 border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/60 text-slate-200';
          let badgeStyle = 'bg-slate-800 text-slate-300 border-slate-700';

          if (mode === 'practice' && selectedAnswer) {
            if (isThisCorrect) {
              cardStyle = 'bg-emerald-950/40 border-emerald-500 text-emerald-100 shadow-md shadow-emerald-500/10';
              badgeStyle = 'bg-emerald-500 text-slate-950 font-bold border-emerald-400';
            } else if (selected) {
              cardStyle = 'bg-rose-950/40 border-rose-500 text-rose-100 shadow-md shadow-rose-500/10';
              badgeStyle = 'bg-rose-500 text-white font-bold border-rose-400';
            }
          } else if (selected) {
            cardStyle = 'bg-indigo-600/20 border-indigo-500 text-white shadow-md shadow-indigo-500/20';
            badgeStyle = 'bg-indigo-500 text-white font-bold border-indigo-400';
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                onSelectAnswer(letter);
                if (mode === 'practice') {
                  setShowExplanation(true);
                }
              }}
              className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-start gap-4 group cursor-pointer ${cardStyle}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-sm font-semibold border transition ${badgeStyle}`}
              >
                {letter}
              </div>
              <div className="flex-1 text-sm sm:text-base leading-snug pt-0.5">
                <FormattedContent content={text} />
              </div>
              {mode === 'practice' && selectedAnswer && (
                <div className="shrink-0 pt-0.5">
                  {isThisCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : selected ? (
                    <XCircle className="w-5 h-5 text-rose-400" />
                  ) : null}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Practice Mode Solution / Explanation Drawer */}
      {mode === 'practice' && (
        <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900/80 shadow-lg">
          <button
            type="button"
            onClick={() => setShowExplanation(!showExplanation)}
            className="w-full px-6 py-4 flex items-center justify-between text-sm font-semibold text-slate-200 hover:bg-slate-800/60 transition"
          >
            <span className="flex items-center gap-2.5 text-indigo-400">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              {showExplanation ? 'Hide Academic Solution & Reasoning' : 'Reveal Solution & Step-by-Step Explanation'}
            </span>
            {showExplanation ? <EyeOff className="w-4 h-4 text-slate-400" /> : <Eye className="w-4 h-4 text-slate-400" />}
          </button>

          {showExplanation && (
            <div className="p-6 border-t border-slate-800 bg-slate-950/70 space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Correct Option: ({correctAnswerLetter})
                </span>
                {selectedAnswer && (
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                    isCorrect ? 'bg-emerald-500/10 text-emerald-300' : 'bg-rose-500/10 text-rose-300'
                  }`}>
                    {isCorrect ? 'You answered correctly!' : `Your answer was (${selectedAnswer})`}
                  </span>
                )}
              </div>

              <div className="text-sm text-slate-300 leading-relaxed font-sans bg-slate-900/70 p-4 rounded-xl border border-slate-800">
                <FormattedContent content={question.explanation} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
