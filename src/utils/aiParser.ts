import type { Question, QuestionSet, TestCase, QuestionType } from '../types/quiz';

/**
 * Parse any raw text (ChatGPT copy-paste, PDF extracted text, Markdown, JSON)
 * into a structured QuestionSet.
 */
export function parseRawTextToQuestions(
  rawText: string,
  meta?: { title?: string; subject?: string }
): QuestionSet {
  const trimmed = rawText.trim();

  // 1. Try parsing directly as JSON
  try {
    const jsonMatch = trimmed.match(/\[\s*\{[\s\S]*\}\s*\]/) || trimmed.match(/\{\s*"questions"[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const questionsList: any[] = Array.isArray(parsed) ? parsed : parsed.questions || [];
      if (questionsList.length > 0) {
        return normalizeParsedJson(questionsList, meta);
      }
    }
  } catch {
    // Continue with heuristic text parsing
  }

  // 2. Multi-unit Text & Regex Extraction
  return parseHeuristicText(trimmed, meta);
}

function normalizeParsedJson(
  list: any[],
  meta?: { title?: string; subject?: string }
): QuestionSet {
  const unitsSet = new Set<string>();
  const questions: Question[] = list.map((item, idx) => {
    const unit = item.unit || item.module || item.chapter || 'Unit 1';
    unitsSet.add(unit);

    const type: QuestionType = item.type === 'coding' || item.codeConfig
      ? 'coding'
      : item.options && item.options.length > 0
      ? 'mcq'
      : 'short_answer';

    return {
      id: item.id || `q-${idx + 1}-${Date.now()}`,
      unit,
      type,
      title: item.title || `Question ${idx + 1}`,
      prompt: item.prompt || item.question || item.problem || '',
      options: item.options || undefined,
      correctAnswer: item.correctAnswer || item.answer || item.correct || '',
      explanation: item.explanation || item.solution || item.rationale || 'Refer to unit study notes.',
      difficulty: item.difficulty || 'medium',
      codeConfig: item.codeConfig || (item.starterCode ? {
        language: item.language || 'python',
        starterCode: item.starterCode,
        solutionCode: item.solutionCode || '',
        testCases: item.testCases || [],
        timeComplexity: item.timeComplexity,
        spaceComplexity: item.spaceComplexity,
      } : undefined),
      tags: item.tags || [unit],
    };
  });

  return {
    id: `set-${Date.now()}`,
    title: meta?.title || 'Imported AI Question Bank',
    subject: meta?.subject || 'Academics & CS',
    description: `Contains ${questions.length} questions across ${unitsSet.size} units.`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    units: Array.from(unitsSet),
    questions,
  };
}

function parseHeuristicText(
  text: string,
  meta?: { title?: string; subject?: string }
): QuestionSet {
  const lines = text.split('\n');
  const questions: Question[] = [];
  const unitsSet = new Set<string>();

  let currentUnit = 'Unit 1';
  unitsSet.add(currentUnit);

  let currentBlock: string[] = [];

  const flushBlock = () => {
    if (currentBlock.length === 0) return;
    const blockText = currentBlock.join('\n').trim();
    if (blockText.length > 15) {
      const q = parseSingleQuestionBlock(blockText, currentUnit, questions.length + 1);
      if (q) {
        questions.push(q);
      }
    }
    currentBlock = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();

    // Check for Unit / Module headers
    const unitMatch = trimmedLine.match(/^(?:#+\s*)?(?:Unit|Module|Chapter|Section)\s*([0-9IVX]+)[:\-\s]*(.*)/i);
    if (unitMatch) {
      flushBlock();
      currentUnit = `Unit ${unitMatch[1]}` + (unitMatch[2] ? `: ${unitMatch[2].replace(/[#*]/g, '').trim()}` : '');
      unitsSet.add(currentUnit);
      continue;
    }

    // Check for question beginnings:
    // e.g. "1.", "Q1.", "Question 1:", "Problem 1:", "150)"
    const isQuestionStart =
      /^(?:Q(?:uestion)?\s*\d+|Problem\s*\d+|\d+[\.\)])\s+/i.test(trimmedLine) ||
      /^#{1,4}\s*(?:Q(?:uestion)?|\d+[\.\)])/i.test(trimmedLine) ||
      /^\[Coding(?: Problem)?\]/i.test(trimmedLine);

    if (isQuestionStart && currentBlock.length > 0) {
      flushBlock();
    }

    currentBlock.push(line);
  }

  flushBlock();

  // If standard splitting failed to find numbered items, try splitting by double newlines
  if (questions.length === 0 && text.length > 50) {
    const blocks = text.split(/\n\s*\n\s*\n?/);
    for (const b of blocks) {
      const q = parseSingleQuestionBlock(b.trim(), 'Unit 1', questions.length + 1);
      if (q) questions.push(q);
    }
  }

  return {
    id: `set-${Date.now()}`,
    title: meta?.title || (questions.length > 0 ? `AI Study Set (${questions.length} Questions)` : 'Custom AI Question Bank'),
    subject: meta?.subject || 'Computer Science & Engineering',
    description: `Auto-parsed from document. Contains ${questions.length} questions across ${unitsSet.size} unit(s).`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    units: Array.from(unitsSet),
    questions,
  };
}

function parseSingleQuestionBlock(block: string, unit: string, index: number): Question | null {
  const isCoding =
    /\[Coding\]/i.test(block) ||
    /def\s+\w+\s*\(/.test(block) ||
    /function\s+\w+\s*\(/.test(block) ||
    /Test Cases?:/i.test(block) ||
    /Starter Code:/i.test(block);

  if (isCoding) {
    return parseCodingQuestionBlock(block, unit, index);
  }

  return parseMcqQuestionBlock(block, unit, index);
}

function parseMcqQuestionBlock(block: string, unit: string, index: number): Question {
  const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);

  let prompt = '';
  const options: string[] = [];
  let correctAnswer = '';
  let explanation = '';
  let inExplanation = false;

  const optionRegex = /^[A-Da-d1-4][\.\)]\s*(.*)/;
  const answerRegex = /^(?:Correct\s+)?(?:Answer|Ans|Correct\s+Option|Key)[:\s]+([A-Da-d1-4]|\w+)(.*)/i;
  const explanationRegex = /^(?:Explanation|Solution|Rationale|Why)[:\s]+(.*)/i;

  for (const line of lines) {
    const expMatch = line.match(explanationRegex);
    if (expMatch) {
      inExplanation = true;
      explanation = expMatch[1] || '';
      continue;
    }

    if (inExplanation) {
      explanation += ' ' + line;
      continue;
    }

    const ansMatch = line.match(answerRegex);
    if (ansMatch) {
      correctAnswer = ansMatch[1].toUpperCase();
      if (ansMatch[2]) {
        explanation = (explanation ? explanation + ' ' : '') + ansMatch[2].trim();
      }
      continue;
    }

    const optMatch = line.match(optionRegex);
    if (optMatch) {
      options.push(line);
      continue;
    }

    if (options.length === 0) {
      // Still in question prompt
      const cleaned = line.replace(/^(?:Q(?:uestion)?\s*\d+[:\.]?|\d+[\.\)]|#{1,4})\s*/i, '');
      prompt = (prompt ? prompt + ' ' : '') + cleaned;
    }
  }

  if (!prompt && lines.length > 0) {
    prompt = lines[0];
  }

  // Fallback defaults
  if (options.length === 0) {
    // Treat as conceptual / short answer
    return {
      id: `q-${index}-${Date.now()}`,
      unit,
      type: 'short_answer',
      title: `Question ${index}`,
      prompt: prompt || `Conceptual Question ${index}`,
      correctAnswer: correctAnswer || 'See detailed solution below.',
      explanation: explanation || 'Refer to your syllabus study material for this unit.',
      difficulty: 'medium',
      tags: [unit],
    };
  }

  // Clean answer key to match option letter
  let normalizedAnswer = correctAnswer.charAt(0);
  if (!['A', 'B', 'C', 'D'].includes(normalizedAnswer)) {
    // If answer matched "1", map to "A", etc.
    const digitMap: Record<string, string> = { '1': 'A', '2': 'B', '3': 'C', '4': 'D' };
    normalizedAnswer = digitMap[normalizedAnswer] || 'A';
  }

  return {
    id: `q-${index}-${Date.now()}`,
    unit,
    type: 'mcq',
    title: `Question ${index}`,
    prompt: prompt || `Unit Exam Question ${index}`,
    options: options.slice(0, 5),
    correctAnswer: normalizedAnswer,
    explanation: explanation || `The correct option is ${normalizedAnswer}.`,
    difficulty: 'medium',
    tags: [unit],
  };
}

function parseCodingQuestionBlock(block: string, unit: string, index: number): Question {
  const lines = block.split('\n');
  let prompt = '';
  let starterCode = '';
  let solutionCode = '';
  let explanation = '';
  const testCases: TestCase[] = [];

  let state: 'prompt' | 'starter' | 'solution' | 'testcase' | 'explanation' = 'prompt';

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (/^(?:Starter Code|Initial Code|Template)[:\s]*/i.test(line)) {
      state = 'starter';
      continue;
    }
    if (/^(?:Solution|Optimal Solution|Solution Code)[:\s]*/i.test(line)) {
      state = 'solution';
      continue;
    }
    if (/^(?:Test Cases?|Examples?)[:\s]*/i.test(line)) {
      state = 'testcase';
      continue;
    }
    if (/^(?:Explanation|Approach|Complexity)[:\s]*/i.test(line)) {
      state = 'explanation';
      continue;
    }

    if (state === 'prompt') {
      prompt += (prompt ? '\n' : '') + rawLine;
    } else if (state === 'starter') {
      starterCode += (starterCode ? '\n' : '') + rawLine;
    } else if (state === 'solution') {
      solutionCode += (solutionCode ? '\n' : '') + rawLine;
    } else if (state === 'explanation') {
      explanation += (explanation ? '\n' : '') + rawLine;
    } else if (state === 'testcase') {
      // Parse e.g. "Input: [1,2,3], Expected: [3,2,1]" or "Input: 5 -> 25"
      const tcMatch = line.match(/Input:\s*([^\-]+?)(?:->|,?\s*Expected:|\s*Output:)\s*(.*)/i);
      if (tcMatch) {
        testCases.push({
          id: `tc-${testCases.length + 1}`,
          input: tcMatch[1].trim(),
          expectedOutput: tcMatch[2].trim(),
          description: `Test Case ${testCases.length + 1}`,
        });
      }
    }
  }

  // Deduce function name if any
  const funcMatch = (starterCode || solutionCode || prompt).match(/def\s+([a-zA-Z0-9_]+)\s*\(/);
  const functionName = funcMatch ? funcMatch[1] : 'solve';

  if (!starterCode) {
    starterCode = `def ${functionName}(*args):\n    # Write your solution here\n    pass\n`;
  }
  if (!solutionCode) {
    solutionCode = `# Reference Solution\ndef ${functionName}(*args):\n    return args[0] if args else None\n`;
  }
  if (testCases.length === 0) {
    testCases.push(
      { id: 'tc-1', input: '5', expectedOutput: '5', description: 'Sample Case 1' },
      { id: 'tc-2', input: '10', expectedOutput: '10', description: 'Sample Case 2' }
    );
  }

  return {
    id: `q-code-${index}-${Date.now()}`,
    unit,
    type: 'coding',
    title: `Coding Challenge: ${functionName}`,
    prompt: prompt.replace(/\[Coding(?: Problem)?\]/gi, '').trim() || 'Solve the algorithmic problem below.',
    explanation: explanation || 'Analyze the constraints, edge cases, and time/space complexity.',
    difficulty: 'medium',
    codeConfig: {
      language: 'python',
      functionName,
      starterCode: starterCode.replace(/^```[a-z]*|```$/gm, '').trim(),
      solutionCode: solutionCode.replace(/^```[a-z]*|```$/gm, '').trim(),
      testCases,
      timeComplexity: 'O(N)',
      spaceComplexity: 'O(1)',
    },
    tags: [unit, 'Coding'],
  };
}

/**
 * Generates ready-to-copy prompts that students can feed into ChatGPT/Gemini
 * to guarantee 100% flawless question formatting for any units or syllabus!
 */
export function getChatGPTInstructionPrompt(params: {
  units: string;
  count: number;
  subject: string;
  includeCoding: boolean;
}): string {
  return `Act as an expert university professor creating an exam prep bank for ${params.subject}.
Please generate exactly ${params.count} high-yield questions for: ${params.units}.
${params.includeCoding ? 'Include both standard conceptual MCQs and 2-3 interactive Python coding problems with test cases.' : 'Include conceptual, analytical, and applied multiple choice questions.'}

Format each question strictly according to this template so my study app can parse them directly:

Unit X: [Unit Name]
Q1. [Question Prompt here]
A) [Option 1]
B) [Option 2]
C) [Option 3]
D) [Option 4]
Answer: [A/B/C/D]
Explanation: [Detailed step-by-step reasoning explaining why the answer is correct and why other options are wrong]

${params.includeCoding ? `For coding questions, use this exact format:
Unit X: [Unit Name]
[Coding] [Problem Title]
[Detailed problem statement and constraints]
Starter Code:
def function_name(arg):
    pass
Test Cases:
Input: [test input 1] -> Expected: [expected output 1]
Input: [test input 2] -> Expected: [expected output 2]
Solution:
def function_name(arg):
    # optimal solution
Explanation: [Time complexity O(..), Space complexity O(..), and approach explanation]
` : ''}

Generate all ${params.count} questions directly without conversational filler.`;
}
