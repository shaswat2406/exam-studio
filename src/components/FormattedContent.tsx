import React from 'react';
import katex from 'katex';
import { MatrixViewer } from './MatrixViewer';

interface FormattedContentProps {
  content: string;
  className?: string;
}

export const FormattedContent: React.FC<FormattedContentProps> = ({ content, className = '' }) => {
  if (!content) return null;

  // Regex to detect matrices:
  // e.g. [2,7,9; 4,5,6] or [[2, 7, 9], [4, 5, 6]]
  const matrixRegex = /(\[\s*[\d\w\s,\.\-]+;\s*[\d\w\s,\.\-]+(?:;[\d\w\s,\.\-]+)*\s*\]|\[\[\s*[\d\w\s,\.\-]+\](?:\s*,\s*\[\s*[\d\w\s,\.\-]+\])+\])/g;

  // Split content by matrices first
  const segments: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = matrixRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      const textBefore = content.substring(lastIndex, match.index);
      segments.push(renderTextWithMath(textBefore, `txt-${lastIndex}`));
    }

    const matrixRaw = match[0];
    segments.push(<MatrixViewer key={`matrix-${match.index}`} raw={matrixRaw} />);
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    segments.push(renderTextWithMath(content.substring(lastIndex), `txt-${lastIndex}`));
  }

  return <div className={`leading-relaxed ${className}`}>{segments}</div>;
};

function renderTextWithMath(text: string, keyPrefix: string): React.ReactNode {
  // Check for inline math $...$ or display math $$...$$
  const mathRegex = /(\$\$[\s\S]*?\$\$|\$[^\$]+?\$)/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let m: RegExpExecArray | null;

  while ((m = mathRegex.exec(text)) !== null) {
    if (m.index > lastIdx) {
      parts.push(
        <span key={`${keyPrefix}-p-${lastIdx}`} className="whitespace-pre-line">
          {renderInlineCode(text.substring(lastIdx, m.index))}
        </span>
      );
    }

    const mathExpr = m[0];
    const isDisplay = mathExpr.startsWith('$$');
    const cleanExpr = isDisplay ? mathExpr.slice(2, -2) : mathExpr.slice(1, -1);

    try {
      const html = katex.renderToString(cleanExpr, {
        throwOnError: false,
        displayMode: isDisplay,
      });
      parts.push(
        <span
          key={`${keyPrefix}-math-${m.index}`}
          className={isDisplay ? 'block my-2 text-center' : 'inline-block mx-0.5'}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    } catch {
      parts.push(<span key={`${keyPrefix}-math-err-${m.index}`}>{mathExpr}</span>);
    }

    lastIdx = m.index + mathExpr.length;
  }

  if (lastIdx < text.length) {
    parts.push(
      <span key={`${keyPrefix}-p-${lastIdx}`} className="whitespace-pre-line">
        {renderInlineCode(text.substring(lastIdx))}
      </span>
    );
  }

  return <React.Fragment key={keyPrefix}>{parts}</React.Fragment>;
}

function renderInlineCode(str: string): React.ReactNode {
  // Simple inline backtick code detection
  const codeRegex = /`([^`]+)`/g;
  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = codeRegex.exec(str)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(str.substring(lastIdx, match.index));
    }
    nodes.push(
      <code
        key={`code-${match.index}`}
        className="px-1.5 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-indigo-300 font-mono text-xs mx-0.5"
      >
        {match[1]}
      </code>
    );
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < str.length) {
    nodes.push(str.substring(lastIdx));
  }

  return nodes;
}
