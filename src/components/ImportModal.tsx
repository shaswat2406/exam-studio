import React, { useState } from 'react';
import { UploadCloud, FileText, ClipboardCopy, Check, Sparkles, X, AlertCircle } from 'lucide-react';
import { extractTextFromFile } from '../utils/fileExtractor';
import { parseRawTextToQuestions, getChatGPTInstructionPrompt } from '../utils/aiParser';
import type { QuestionSet } from '../types/quiz';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSet: (newSet: QuestionSet) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ isOpen, onClose, onImportSet }) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'paste' | 'prompt'>('upload');
  const [rawText, setRawText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Prompt Generator State
  const [subject, setSubject] = useState('Operating Systems');
  const [units, setUnits] = useState('Unit 1 (Process Management), Unit 2 (CPU & Memory), Unit 4 (File Systems & Coding)');
  const [questionCount, setQuestionCount] = useState(50);
  const [includeCoding, setIncludeCoding] = useState(true);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const extractedText = await extractTextFromFile(file);
      const parsed = parseRawTextToQuestions(extractedText, {
        title: file.name.replace(/\.[^/.]+$/, ''),
        subject: 'Uploaded Syllabus Coursework',
      });

      if (parsed.questions.length === 0) {
        setErrorMsg('No questions could be recognized in this file. Try checking the format or paste the text directly.');
      } else {
        onImportSet(parsed);
        onClose();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error parsing file.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePasteImport = () => {
    if (!rawText.trim()) {
      setErrorMsg('Please paste your questions or ChatGPT response first.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const parsed = parseRawTextToQuestions(rawText, {
        title: 'Custom AI Ingested Questions',
        subject: 'Custom Exam Prep',
      });

      if (parsed.questions.length === 0) {
        setErrorMsg('Could not detect any questions. Make sure questions have numbers, options (A, B, C, D) or [Coding] tags.');
      } else {
        onImportSet(parsed);
        onClose();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error parsing pasted questions.');
    } finally {
      setIsProcessing(false);
    }
  };

  const generatedPrompt = getChatGPTInstructionPrompt({
    subject,
    units,
    count: questionCount,
    includeCoding,
  });

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(generatedPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Import Academic Questions</h3>
              <p className="text-xs text-slate-400">Add PDF, Text, or sync directly with ChatGPT / Gemini dumps</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 px-6 bg-slate-950/40">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'upload'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            Upload File (PDF / JSON / TXT)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('paste')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'paste'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            Paste AI Chat Dump
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('prompt')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'prompt'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            1-Click AI Prompt Builder
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-4">
              <label className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer bg-slate-950/50 hover:bg-slate-950 transition text-center group">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 group-hover:scale-110 flex items-center justify-center transition border border-indigo-500/20">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">Click or drag & drop syllabus / exam file</div>
                  <div className="text-xs text-slate-400 mt-1">Supports PDF (multi-page text), JSON, Markdown, and TXT</div>
                </div>
                <input
                  type="file"
                  accept=".pdf,.json,.txt,.md"
                  onChange={handleFileUpload}
                  disabled={isProcessing}
                  className="hidden"
                />
              </label>

              {isProcessing && (
                <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-indigo-300 flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin" />
                  Extracting text and building interactive questions...
                </div>
              )}
            </div>
          )}

          {activeTab === 'paste' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-400">
                Paste any raw response from ChatGPT, Gemini, or Claude. The parser automatically extracts unit headers, questions, options, solutions, and coding test cases.
              </div>
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={`Example:
Unit 1: Process Management
1. What causes a deadlock?
A) High memory
B) Circular Wait
Answer: B
Explanation: Circular wait is one of Coffman's conditions.

[Coding] Reverse String
Starter Code:
def reverse_str(s): pass
Test Cases:
Input: 'hello' -> Expected: 'olleh'
Solution:
def reverse_str(s): return s[::-1]`}
                rows={10}
                className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
              />
              <button
                type="button"
                onClick={handlePasteImport}
                disabled={isProcessing || !rawText.trim()}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs transition cursor-pointer shadow-lg shadow-indigo-600/30"
              >
                {isProcessing ? 'Parsing Questions...' : 'Transform into Interactive Question Bank'}
              </button>
            </div>
          )}

          {activeTab === 'prompt' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-400">
                Want ChatGPT or Gemini to generate 150 questions for specific units? Use this generator to create the prompt that guarantees perfectly formatted output:
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 font-semibold block mb-1">Subject / Course:</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 font-semibold block mb-1">Total Questions:</label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100"
                  >
                    <option value={30}>30 Questions (Quick Review)</option>
                    <option value={50}>50 Questions (Standard Unit Test)</option>
                    <option value={100}>100 Questions (Comprehensive Bank)</option>
                    <option value={150}>150 Questions (Full Semester Prep)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 font-semibold block mb-1">Units & Topics to cover:</label>
                <input
                  type="text"
                  value={units}
                  onChange={(e) => setUnits(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100"
                  placeholder="e.g. Unit 1, Unit 2, Unit 4"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="includeCodingToggle"
                  checked={includeCoding}
                  onChange={(e) => setIncludeCoding(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-indigo-500 focus:ring-0"
                />
                <label htmlFor="includeCodingToggle" className="text-xs text-slate-300 font-medium cursor-pointer">
                  Include interactive coding problems with runnable test cases
                </label>
              </div>

              {/* Ready Prompt Box */}
              <div className="relative mt-2">
                <textarea
                  readOnly
                  value={generatedPrompt}
                  rows={6}
                  className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 select-all"
                />
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md transition"
                >
                  {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
                  {copiedPrompt ? 'Copied to Clipboard!' : 'Copy Prompt'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
