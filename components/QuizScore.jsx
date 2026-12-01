'use client';

import { Award, RotateCcw } from 'lucide-react';

export default function QuizScore({
  correctCount,
  totalCount,
  answeredCount,
  onReset,
}) {
  const isFinished = totalCount > 0 && answeredCount === totalCount;
  const percentage = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  let feedback = 'Mantap, terus latih ingatanmu!';
  if (percentage === 100) {
    feedback = 'Sempurna! Kamu menguasai seluruh materi catatan ini.';
  } else if (percentage >= 80) {
    feedback = 'Hebat! Pemahamanmu sudah sangat kuat.';
  } else if (percentage >= 60) {
    feedback = 'Bagus! Cek lagi alasan pada soal yang masih keliru.';
  } else {
    feedback = 'Tidak apa-apa, baca ringkasan dan coba lagi dengan flashcard!';
  }

  return (
    <div
      aria-live="polite"
      className="flex flex-col gap-3 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--stabilo)] text-[var(--stabilo-ink)]">
          <Award className="h-5 w-5" aria-hidden="true" />
        </span>

        <div>
          {isFinished ? (
            <>
              <p className="font-heading text-base font-bold text-[var(--ink-primary)]">
                Skor kamu: {correctCount} / {totalCount} ({percentage}%)
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">{feedback}</p>
            </>
          ) : (
            <>
              <p className="font-heading text-sm font-bold text-[var(--ink-primary)]">
                Progres kuis: {answeredCount} dari {totalCount} soal dijawab
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                Skor sementara benar: {correctCount} soal. Pilih jawaban untuk langsung melihat pembahasannya.
              </p>
            </>
          )}
        </div>
      </div>

      {answeredCount > 0 && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-1.5 self-start rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)] sm:self-center"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ulangi kuis</span>
        </button>
      )}
    </div>
  );
}
