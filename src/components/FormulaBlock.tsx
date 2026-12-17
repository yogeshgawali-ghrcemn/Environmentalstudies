import { useMemo } from 'react';
import katex from 'katex';

interface FormulaBlockProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export function FormulaBlock({ latex, displayMode = true, className = '' }: FormulaBlockProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  return (
    <div
      className={`overflow-x-auto py-1 text-slate-900 dark:text-slate-100 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
