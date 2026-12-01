'use client';

import { useState } from 'react';
import { CheckCircle2, Flag, XCircle } from 'lucide-react';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function QuizCard({
  index,
  item,
  selectedOption,
  onSelectOption,
}) {
  const [reported, setReported] = useState(false);

  const hasAnswered = selectedOption !== undefined && selectedOption !== null;
  const isCorrect = hasAnswered && selectedOption === item.jawaban;

  return (
    <article
      aria-label={`Soal nomor ${index + 1}`}
      className="notebook-paper rounded-xl p-4 sm:p-5"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <span className="inline-flex items-center rounded-md bg-[var(--accent-soft)] px-2.5 py-0.5 font-heading text-xs font-bold text-[var(--accent-ink)]">
          Soal {index + 1}
        </span>

        {hasAnswered && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isCorrect
                ? 'bg-[var(--success-bg)] text-[var(--success-ink)]'
                : 'bg-[var(--danger-bg)] text-[var(--danger-ink)]'
            }`}
          >
            {isCorrect ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Benar</span>
              </>
            ) : (
              <>
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Kurang tepat</span>
              </>
            )}
          </span>
        )}
      </div>

      <h3 className="mb-3.5 text-[15px] font-semibold leading-snug text-[var(--ink-primary)]">
        {item.tanya}
      </h3>

      <div role="radiogroup" aria-label={`Pilihan jawaban soal ${index + 1}`} className="space-y-2">
        {item.opsi.map((opsiText, optIdx) => {
          const isSelected = selectedOption === optIdx;
          const isAnswer = item.jawaban === optIdx;

          let optionClass =
            'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/50';
          let badgeClass =
            'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]';

          if (hasAnswered) {
            if (isAnswer) {
              optionClass =
                'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-ink)] font-semibold';
              badgeClass =
                'border-[var(--success-border)] bg-[var(--success-border)] text-white';
            } else if (isSelected && !isAnswer) {
              optionClass =
                'border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-ink)]';
              badgeClass =
                'border-[var(--danger-border)] bg-[var(--danger-border)] text-white';
            } else {
              optionClass =
                'border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/60 text-[var(--ink-muted)] opacity-75';
            }
          }

          return (
            <button
              key={optIdx}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={hasAnswered}
              onClick={() => onSelectOption(index, optIdx)}
              className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition-colors disabled:cursor-default ${optionClass}`}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${badgeClass}`}
              >
                {OPTION_LABELS[optIdx]}
              </span>
              <span className="flex-1 leading-relaxed">{opsiText}</span>
            </button>
          );
        })}
      </div>

      {hasAnswered && (
        <div className="mt-3.5 space-y-2 border-t border-[var(--border-paper)] pt-3">
          <div className="rounded-lg bg-[var(--bg-paper-alt)] p-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
            <span className="font-bold text-[var(--ink-primary)]">Penjelasan: </span>
            {item.alasan}
          </div>

          <div className="flex justify-end">
            {reported ? (
              <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                Terima kasih, soal ini ditandai untuk dicek ulang.
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setReported(true)}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
              >
                <Flag className="h-3 w-3" aria-hidden="true" />
                <span>Laporkan soal</span>
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
