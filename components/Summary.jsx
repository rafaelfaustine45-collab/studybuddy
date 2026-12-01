'use client';

import { useState } from 'react';
import { Check, Copy, Highlighter, Printer } from 'lucide-react';

function renderHighlightedText(text) {
  const regex = /(\*\*[^*]+\*\*|==[^=]+==)/g;
  const parts = String(text || '').split(regex);

  return parts.map((part, idx) => {
    const isStar = part.startsWith('**') && part.endsWith('**') && part.length > 4;
    const isEqual = part.startsWith('==') && part.endsWith('==') && part.length > 4;
    if (isStar || isEqual) {
      const inner = part.slice(2, -2);
      return (
        <mark key={idx} className="stabilo-mark">
          {inner}
        </mark>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function toPlainSummary(points) {
  return points
    .map((p, i) => `${i + 1}. ${String(p).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/==([^=]+)==/g, '$1')}`)
    .join('\n');
}

export default function Summary({ points = [] }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(toPlainSummary(points));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika izin clipboard diblokir browser
    }
  }

  return (
    <div className="notebook-paper notebook-lined notebook-margin rounded-2xl p-4 sm:p-5 sm:pl-9">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-paper)] pb-3">
        <div className="flex items-center gap-2">
          <Highlighter className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <h2 className="font-heading text-base font-bold text-[var(--ink-primary)]">
            Ringkasan Inti ({points.length} poin)
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cetak</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Salin ringkasan</span>
              </>
            )}
          </button>
        </div>
      </div>

      <ol className="space-y-4">
        {points.map((point, index) => (
          <li
            key={index}
            className="flex items-start gap-3 text-[15px] leading-8 text-[var(--ink-primary)]"
          >
            <span
              aria-hidden="true"
              className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] font-heading text-xs font-bold text-[var(--accent-ink)]"
            >
              {index + 1}
            </span>
            <p className="flex-1">{renderHighlightedText(point)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
