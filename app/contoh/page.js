'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, FileText, HelpCircle, Layers, Sparkles } from 'lucide-react';
import { SAMPLE_NOTES } from '@/lib/samples';

export default function ContohPage() {
  const [jenjangFilter, setJenjangFilter] = useState('Semua');
  const [mapelFilter, setMapelFilter] = useState('Semua');

  const mapelOptions = useMemo(() => {
    const unique = Array.from(new Set(SAMPLE_NOTES.map((s) => s.mapel)));
    return ['Semua', ...unique];
  }, []);

  const filtered = useMemo(() => {
    return SAMPLE_NOTES.filter((item) => {
      const matchJenjang = jenjangFilter === 'Semua' || item.jenjang === jenjangFilter;
      const matchMapel = mapelFilter === 'Semua' || item.mapel === mapelFilter;
      return matchJenjang && matchMapel;
    });
  }, [jenjangFilter, mapelFilter]);

  return (
    <div className="page-shell space-y-5 py-6 sm:py-8">
      {/* Header halaman */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-ink)]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bank Materi Demo Offline</span>
          </div>
          <h1 className="font-heading text-2xl font-extrabold text-[var(--ink-primary)] sm:text-3xl">
            Contoh Materi Siap Belajar
          </h1>
          <p className="max-w-2xl text-sm text-[var(--ink-secondary)]">
            Pilih salah satu materi pelajaran di bawah untuk langsung melihat ringkasan ber-stabilo, 5 soal kuis, dan flashcard interaktif tanpa perlu menunggu API.
          </p>
        </div>

        <Link
          href="/belajar"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Tempel Catatan Sendiri</span>
        </Link>
      </div>

      {/* Filter Jenjang & Mapel */}
      <div className="studio-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-bold text-[var(--ink-muted)]">Jenjang:</span>
          {['Semua', 'SMP', 'SMA'].map((j) => (
            <button
              key={j}
              type="button"
              onClick={() => setJenjangFilter(j)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                jenjangFilter === j
                  ? 'bg-[var(--accent)] text-white'
                  : 'border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
              }`}
            >
              {j}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-bold text-[var(--ink-muted)]">Mapel:</span>
          {mapelOptions.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMapelFilter(m)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                mapelFilter === m
                  ? 'bg-[var(--stabilo)] text-[var(--stabilo-ink)]'
                  : 'border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Contoh */}
      {filtered.length === 0 ? (
        <div className="studio-card rounded-2xl p-8 text-center">
          <p className="font-heading text-base font-bold text-[var(--ink-primary)]">
            Belum ada contoh untuk kombinasi filter ini
          </p>
          <button
            type="button"
            onClick={() => {
              setJenjangFilter('Semua');
              setMapelFilter('Semua');
            }}
            className="mt-3 rounded-lg bg-[var(--accent-soft)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)]"
          >
            Tampilkan semua materi
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((sample) => (
            <article
              key={sample.id}
              className="studio-card flex flex-col justify-between rounded-2xl p-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="rounded-full bg-[var(--stabilo)] px-2.5 py-0.5 font-bold text-[var(--stabilo-ink)]">
                    {sample.mapel}
                  </span>
                  <span className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2.5 py-0.5 font-semibold text-[var(--ink-secondary)]">
                    Jenjang {sample.jenjang}
                  </span>
                </div>

                <h2 className="font-heading text-lg font-bold text-[var(--ink-primary)]">
                  {sample.judul}
                </h2>

                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {sample.ringkasSingkat}
                </p>

                <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-medium text-[var(--ink-muted)]">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-paper-alt)] px-2 py-1">
                    <FileText className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                    {sample.hasilNormal.ringkasan.length} poin
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-paper-alt)] px-2 py-1">
                    <HelpCircle className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                    {sample.hasilNormal.kuis.length} kuis
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-paper-alt)] px-2 py-1">
                    <Layers className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                    {sample.hasilNormal.flashcard.length} kartu
                  </span>
                </div>
              </div>

              <Link
                href={`/belajar?contoh=${sample.id}`}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                <span>Pelajari di Ruang Belajar</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
