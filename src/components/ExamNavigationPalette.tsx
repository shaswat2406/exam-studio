import React from 'react';
import type { Question } from '../types/quiz';
import { Timer, Send, Filter, CheckCircle2, Bookmark, Circle } from 'lucide-react';

interface ExamNavigationPaletteProps {
  questions: Question[];
  currentIndex: number;
  onSelectIndex: (idx: number) => void;
  answers: Record<string, string>;
  markedForReview: Record<string, boolean>;
  timeLeftSeconds?: number;
  mode: 'practice' | 'exam';
  onSubmitExam?: () => void;
  activeUnitFilter: string;
  onFilterUnit: (unit: string) => void;
  units: string[];
}

export const ExamNavigationPalette: React.FC<ExamNavigationPaletteProps> = ({
  questions,
  currentIndex,
  onSelectIndex,
  answers,
  markedForReview,
  timeLeftSeconds,
  mode,
  onSubmitExam,
  activeUnitFilter,
  onFilterUnit,
  units,
}) => {
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(answers).length;
  const reviewCount = Object.values(markedForReview).filter(Boolean).length;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl backdrop-blur-md flex flex-col gap-4">
      {/* Exam Timer & Mode Badge */}
      {mode === 'exam' && timeLeftSeconds !== undefined && (
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
          <div className="flex items-center gap-2 text-slate-300">
            <Timer className={`w-4 h-4 ${timeLeftSeconds < 300 ? 'text-rose-400 animate-pulse' : 'text-indigo-400'}`} />
            <span className="text-xs font-semibold">Time Remaining</span>
          </div>
          <span
            className={`font-mono text-base font-bold ${
              timeLeftSeconds < 300 ? 'text-rose-400 animate-pulse' : 'text-slate-100'
            }`}
          >
            {formatTime(timeLeftSeconds)}
          </span>
        </div>
      )}

      {/* Stats summary */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
          <div className="text-emerald-400 font-bold text-sm">{answeredCount}</div>
          <div className="text-[10px] text-slate-400">Answered</div>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
          <div className="text-amber-400 font-bold text-sm">{reviewCount}</div>
          <div className="text-[10px] text-slate-400">Review</div>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
          <div className="text-slate-300 font-bold text-sm">{questions.length - answeredCount}</div>
          <div className="text-[10px] text-slate-400">Remaining</div>
        </div>
      </div>

      {/* Unit Filter Selector */}
      <div>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2">
          <Filter className="w-3.5 h-3.5 text-indigo-400" />
          <span>Filter by Unit:</span>
        </div>
        <select
          value={activeUnitFilter}
          onChange={(e) => onFilterUnit(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
        >
          <option value="ALL">All Units ({questions.length} questions)</option>
          {units.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
      </div>

      {/* Question Palette Grid */}
      <div>
        <div className="text-xs font-semibold text-slate-300 mb-2.5 flex items-center justify-between">
          <span>Question Grid</span>
          <span className="text-[11px] text-slate-500 font-normal">
            Q {currentIndex + 1} of {questions.length}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2 max-h-[300px] overflow-y-auto pr-1">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = !!answers[q.id];
            const isFlagged = !!markedForReview[q.id];

            let cellClass = 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700';

            if (isAnswered) {
              cellClass = 'bg-emerald-950/50 text-emerald-300 border-emerald-600/50';
            }
            if (isFlagged) {
              cellClass = 'bg-amber-950/50 text-amber-300 border-amber-500/60';
            }
            if (isCurrent) {
              cellClass += ' ring-2 ring-indigo-500 ring-offset-2 ring-offset-slate-900 border-indigo-400 text-white font-bold';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className={`h-9 rounded-xl border text-xs font-semibold flex items-center justify-center transition cursor-pointer relative ${cellClass}`}
              >
                {idx + 1}
                {isFlagged && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400 ring-1 ring-slate-900" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-x-3 gap-y-1.5 text-[10px] text-slate-400">
        <span className="flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Answered
        </span>
        <span className="flex items-center gap-1">
          <Bookmark className="w-3 h-3 text-amber-400" /> Review
        </span>
        <span className="flex items-center gap-1">
          <Circle className="w-3 h-3 text-slate-500" /> Unanswered
        </span>
      </div>

      {/* Submit Button for Exam Mode */}
      {mode === 'exam' && onSubmitExam && (
        <button
          type="button"
          onClick={onSubmitExam}
          className="w-full mt-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer active:scale-95 transition"
        >
          <Send className="w-3.5 h-3.5" />
          Submit Final Exam
        </button>
      )}
    </div>
  );
};
