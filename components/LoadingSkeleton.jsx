export default function LoadingSkeleton() {
  return (
    <section
      aria-label="Memuat bahan belajar"
      aria-busy="true"
      className="space-y-4"
    >
      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-ink)]">
        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-[var(--accent)]" />
        <span>Sedang menyusun ringkasan, kuis, dan flashcard…</span>
      </div>

      {/* Kerangka Tab */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-1.5">
        <div className="h-10 animate-pulse rounded-lg bg-[var(--bg-muted)]" />
        <div className="h-10 animate-pulse rounded-lg bg-[var(--bg-muted)]/70" />
        <div className="h-10 animate-pulse rounded-lg bg-[var(--bg-muted)]/70" />
      </div>

      {/* Kerangka Kertas Catatan */}
      <div className="notebook-paper notebook-margin space-y-4 rounded-xl p-5 sm:pl-12">
        <div className="h-5 w-44 animate-pulse rounded bg-[var(--bg-muted)]" />
        <div className="space-y-3">
          <div className="h-4 w-full animate-pulse rounded bg-[var(--bg-muted)]" />
          <div className="h-4 w-11/12 animate-pulse rounded bg-[var(--bg-muted)]" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--bg-muted)]" />
          <div className="h-4 w-full animate-pulse rounded bg-[var(--bg-muted)]" />
          <div className="h-4 w-9/12 animate-pulse rounded bg-[var(--bg-muted)]" />
        </div>
      </div>
    </section>
  );
}
