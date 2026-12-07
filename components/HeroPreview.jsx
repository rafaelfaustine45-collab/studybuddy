'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  HelpCircle,
  Layers,
  Repeat,
  Sparkles,
} from 'lucide-react';

export default function HeroPreview() {
  const [tab, setTab] = useState('ringkasan');
  const [quizChoice, setQuizChoice] = useState(null);
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="studio-card relative overflow-hidden rounded-3xl">
      {/* Bar jendela studio atas */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <span className="text-[11px] font-bold text-[var(--ink-secondary)]">
          Pratinjau Interaktif · IPA SMP
        </span>
        <span className="rounded-full bg-[var(--stabilo)] px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--stabilo-ink)]">
          Siap &lt; 6 detik
        </span>
      </div>

      <div className="p-4 sm:p-5">
      {/* Sub-header materi */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="font-heading text-xs font-bold text-[var(--ink-primary)]">
              Materi: Fotosintesis pada Tumbuhan
            </p>
            <p className="text-[11px] text-[var(--ink-muted)]">
              Klik tab di bawah untuk mencoba langsung
            </p>
          </div>
        </div>
      </div>

      {/* Tab Mini */}
      <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-paper-alt)] p-1 text-xs">
        <button
          type="button"
          onClick={() => setTab('ringkasan')}
          className={`flex items-center justify-center gap-1 rounded-lg py-2 font-bold transition-colors ${
            tab === 'ringkasan'
              ? 'bg-[var(--bg-paper)] text-[var(--accent-ink)] shadow-xs'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
          }`}
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ringkasan</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('kuis')}
          className={`flex items-center justify-center gap-1 rounded-lg py-2 font-bold transition-colors ${
            tab === 'kuis'
              ? 'bg-[var(--bg-paper)] text-[var(--accent-ink)] shadow-xs'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
          }`}
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kuis</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('flashcard')}
          className={`flex items-center justify-center gap-1 rounded-lg py-2 font-bold transition-colors ${
            tab === 'flashcard'
              ? 'bg-[var(--bg-paper)] text-[var(--accent-ink)] shadow-xs'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
          }`}
        >
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Flashcard</span>
        </button>
      </div>

      {/* Konten Demo */}
      <div className="min-h-[210px] rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4">
        {tab === 'ringkasan' && (
          <ul className="space-y-2.5 text-xs leading-relaxed text-[var(--ink-primary)] sm:text-[13px]">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[10px] font-bold text-[var(--accent-ink)]">
                1
              </span>
              <span>
                <mark className="stabilo-mark">Fotosintesis</mark> mengubah energi matahari menjadi{' '}
                <mark className="stabilo-mark">glukosa</mark> di dalam kloroplas.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[10px] font-bold text-[var(--accent-ink)]">
                2
              </span>
              <span>
                Air diserap akar lewat <mark className="stabilo-mark">xilem</mark>, sedangkan CO2 masuk melalui{' '}
                <mark className="stabilo-mark">stomata</mark>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[10px] font-bold text-[var(--accent-ink)]">
                3
              </span>
              <span>
                <mark className="stabilo-mark">Reaksi terang</mark> di tilakoid menghasilkan oksigen &amp; ATP untuk reaksi gelap di stroma.
              </span>
            </li>
          </ul>
        )}

        {tab === 'kuis' && (
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-[var(--ink-primary)]">
              Organel sel tempat berlangsungnya fotosintesis adalah…
            </p>
            <div className="grid grid-cols-2 gap-2">
              {['Kloroplas', 'Mitokondria', 'Ribosom', 'Vakuola'].map((opt, idx) => {
                const picked = quizChoice === idx;
                const correct = idx === 0;
                let cls =
                  'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:border-[var(--accent)]';
                if (quizChoice !== null) {
                  if (correct) {
                    cls = 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-ink)] font-bold';
                  } else if (picked) {
                    cls = 'border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-ink)]';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setQuizChoice(idx)}
                    className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {quizChoice !== null && (
              <p className="flex items-center gap-1.5 rounded-lg bg-[var(--bg-paper)] p-2 text-[11px] text-[var(--ink-secondary)]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>Kloroplas berisi klorofil yang menyerap energi cahaya matahari.</span>
              </p>
            )}
          </div>
        )}

        {tab === 'flashcard' && (
          <button
            type="button"
            onClick={() => setFlipped((prev) => !prev)}
            className="flex h-[178px] w-full flex-col justify-between rounded-xl border-2 border-dashed border-[var(--accent)]/40 bg-[var(--bg-paper)] p-4 text-center transition-colors hover:border-[var(--accent)]"
          >
            <span className="flex items-center justify-between text-[11px] font-semibold text-[var(--ink-muted)]">
              <span>{flipped ? 'PENJELASAN' : 'ISTILAH'}</span>
              <span className="inline-flex items-center gap-1 text-[var(--accent-ink)]">
                <Repeat className="h-3 w-3" aria-hidden="true" />
                Ketuk untuk balik
              </span>
            </span>
            <p className="font-heading text-base font-bold text-[var(--ink-primary)]">
              {flipped
                ? 'Mulut daun tempat masuknya gas CO2 dan keluarnya oksigen saat fotosintesis.'
                : 'Stomata'}
            </p>
            <span className="text-[11px] text-[var(--ink-muted)]">
              Kartu 2 dari 7
            </span>
          </button>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <span className="text-[var(--ink-muted)]">Coba pakai catatanmu sendiri</span>
        <Link
          href="/belajar?contoh=ipa-fotosintesis"
          className="inline-flex items-center gap-1 font-bold text-[var(--accent-ink)] hover:underline"
        >
          <span>Buka versi penuh</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
      </div>
    </div>
  );
}
