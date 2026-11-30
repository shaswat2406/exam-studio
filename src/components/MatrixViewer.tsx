import React from 'react';
import katex from 'katex';

interface MatrixViewerProps {
  raw: string; // e.g. "[2,7,9; 4,5,6]" or "[[2, 7, 9], [4, 5, 6]]"
}

export const MatrixViewer: React.FC<MatrixViewerProps> = ({ raw }) => {
  // Parse rows and columns
  const parseMatrix = (str: string): string[][] | null => {
    try {
      const clean = str.trim();
      // Format 1: [2, 7, 9; 4, 5, 6]
      if (clean.startsWith('[') && clean.endsWith(']') && clean.includes(';')) {
        const inner = clean.slice(1, -1).trim();
        const rowStrs = inner.split(';');
        return rowStrs.map((r) =>
          r.split(',').map((c) => c.trim()).filter(Boolean)
        );
      }

      // Format 2: [[2, 7, 9], [4, 5, 6]]
      if (clean.startsWith('[[') && clean.endsWith(']]')) {
        const rows = clean
          .slice(1, -1)
          .split(/\],\s*\[/)
          .map((r) => r.replace(/[\[\]]/g, '').split(',').map((c) => c.trim()).filter(Boolean));
        return rows;
      }

      return null;
    } catch {
      return null;
    }
  };

  const matrix = parseMatrix(raw);
  if (!matrix || matrix.length === 0 || matrix[0].length === 0) {
    return <code className="px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300 font-mono text-xs">{raw}</code>;
  }

  const numRows = matrix.length;
  const numCols = matrix[0].length;

  // Generate KaTeX LaTeX string
  let latex = '\\begin{bmatrix}';
  latex += matrix.map((row) => row.join(' & ')).join(' \\\\ ');
  latex += '\\end{bmatrix}';

  let katexHtml = '';
  try {
    katexHtml = katex.renderToString(latex, {
      throwOnError: false,
      displayMode: true,
    });
  } catch {
    katexHtml = '';
  }

  return (
    <div className="my-3 inline-flex flex-col items-center bg-slate-950/80 border border-indigo-500/30 rounded-2xl p-4 shadow-lg backdrop-blur-sm">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
          {numRows} × {numCols} Matrix
        </span>
      </div>

      {/* KaTeX Math Render */}
      {katexHtml ? (
        <div
          className="text-lg text-slate-100 font-serif overflow-x-auto py-1"
          dangerouslySetInnerHTML={{ __html: katexHtml }}
        />
      ) : (
        /* Visual Fallback Matrix Bracket Grid */
        <div className="flex items-center gap-1 font-mono text-xs">
          <span className="text-3xl text-indigo-400 font-light select-none">[</span>
          <div className="grid gap-1.5 p-1" style={{ gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))` }}>
            {matrix.map((row, rIdx) =>
              row.map((val, cIdx) => (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-center font-semibold text-indigo-200 min-w-[32px]"
                >
                  {val}
                </div>
              ))
            )}
          </div>
          <span className="text-3xl text-indigo-400 font-light select-none">]</span>
        </div>
      )}
    </div>
  );
};
