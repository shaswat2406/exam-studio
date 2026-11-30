import React from 'react';
import { Sparkles, Upload, BookOpen, Clock, Layers } from 'lucide-react';
import type { QuestionSet } from '../types/quiz';

interface HeaderProps {
  questionSet: QuestionSet;
  mode: 'practice' | 'exam';
  onToggleMode: (newMode: 'practice' | 'exam') => void;
  onOpenImport: () => void;
  totalQuestions: number;
}

export const Header: React.FC<HeaderProps> = ({
  questionSet,
  mode,
  onToggleMode,
  onOpenImport,
  totalQuestions,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80 px-4 sm:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand & Active Question Set Info */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base sm:text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                PrepForge AI
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Exam & Coding Prep
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400 truncate max-w-[280px] sm:max-w-md">
              <span className="text-slate-200 font-medium truncate">{questionSet.title}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Layers className="w-3 h-3 text-slate-500" />
                {totalQuestions} Qs
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          {/* Mode Switcher */}
          <div className="p-1 rounded-2xl bg-slate-900 border border-slate-800 flex items-center">
            <button
              type="button"
              onClick={() => onToggleMode('practice')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                mode === 'practice'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Practice Mode
            </button>
            <button
              type="button"
              onClick={() => onToggleMode('exam')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                mode === 'exam'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Exam Mode
            </button>
          </div>

          {/* Import / Ingest Button */}
          <button
            type="button"
            onClick={onOpenImport}
            className="px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-semibold text-xs flex items-center gap-2 transition cursor-pointer shadow-sm hover:border-slate-600"
          >
            <Upload className="w-3.5 h-3.5 text-indigo-400" />
            <span>Add File / AI Dump</span>
          </button>
        </div>
      </div>
    </header>
  );
};
