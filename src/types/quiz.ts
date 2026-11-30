export type QuestionType = 'mcq' | 'coding' | 'short_answer';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
  description?: string;
}

export interface CodeConfig {
  language: 'python' | 'javascript';
  functionName?: string;
  starterCode: string;
  solutionCode: string;
  testCases: TestCase[];
  timeComplexity?: string;
  spaceComplexity?: string;
  hints?: string[];
}

export interface Question {
  id: string;
  unit: string; // e.g. "Unit 1", "Unit 2", "Unit 4"
  type: QuestionType;
  title: string;
  prompt: string;
  options?: string[]; // For MCQ (e.g. ["A) FIFO", "B) LRU", "C) Optimal", "D) LFU"])
  correctAnswer?: string; // "A", "B", "C", "D" or full option
  explanation: string;
  difficulty: Difficulty;
  codeConfig?: CodeConfig;
  tags?: string[];
}

export interface QuestionSet {
  id: string;
  title: string;
  subject: string;
  description?: string;
  createdAt: number;
  updatedAt: number;
  units: string[];
  questions: Question[];
}

export interface TestExecutionResult {
  testCaseId: string;
  passed: boolean;
  input: string;
  expected: string;
  actual: string;
  error?: string;
  executionTimeMs?: number;
  logs?: string[];
}

export interface ExamSessionState {
  setId: string;
  mode: 'practice' | 'exam';
  timeLimitMinutes?: number;
  startedAt: number;
  answers: Record<string, string>; // questionId -> selected option or user code
  codingOutputs?: Record<string, TestExecutionResult[]>;
  markedForReview: Record<string, boolean>;
  isSubmitted: boolean;
  score?: number;
  totalQuestions?: number;
  submittedAt?: number;
}
