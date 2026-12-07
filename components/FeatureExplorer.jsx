'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Baby,
  Camera,
  CheckCircle2,
  FileText,
  Flame,
  HelpCircle,
  Layers,
  Repeat,
  Shield,
  Sparkles,
  Timer,
} from 'lucide-react';
import { useStudyTools } from '@/components/StudyToolsProvider';

const EXPLORER_ITEMS = [
  {
    id: 'ringkasan',
    icon: FileText,
    title: 'Ringkasan Stabilo Otomatis',
    badge: 'Fokus Inti',
    short: 'Catatan panjang dipadatkan jadi 3–5 poin penting ber-stabilo.',
    ctaHref: '/belajar?contoh=ipa-fotosintesis',
    ctaLabel: 'Coba di Ruang Belajar',
  },
  {
    id: 'scan',
    icon: Camera,
    title: 'Scan Foto Catatan, Soal & PDF',
    badge: 'OCR Vision',
    short: 'Unggah foto buku tulis, tangkapan layar soal, atau PDF langsung terbaca.',
    ctaHref: '/belajar',
    ctaLabel: 'Upload Foto / PDF',
  },
  {
    id: 'kuis',
    icon: HelpCircle,
    title: '5 Kuis & Pembahasan Instan',
    badge: 'Active Recall',
    short: 'Langsung uji pemahaman dengan pilihan ganda, skor, dan alasan jawaban.',
    ctaHref: '/belajar?contoh=ipa-fotosintesis',
    ctaLabel: 'Latihan Kuis Sekarang',
  },
  {
    id: 'flashcard',
    icon: Layers,
    title: 'Flashcard 3D Bolak-Balik',
    badge: 'Hafalan Cepat',
    short: 'Kartu istilah interaktif lengkap dengan mode acak & filter belum hafal.',
    ctaHref: '/belajar?contoh=ipa-fotosintesis',
    ctaLabel: 'Mainkan Flashcard 3D',
  },
  {
    id: 'fokus',
    icon: Timer,
    title: 'Timer Fokus, Streak & Lencana',
    badge: 'Gamifikasi',
    short: 'Belajar pakai timer Pomodoro 25 menit dan kumpulkan EXP serta lencana.',
    ctaAction: 'focus',
    ctaLabel: 'Buka Timer Fokus',
  },
  {
    id: 'sederhana',
    icon: Baby,
    title: 'Mode "Umur 10 Tahun"',
    badge: 'Anti Bingung',
    short: 'Ubah materi rumit SMA/SMP menjadi analogi sehari-hari yang gampang masuk.',
    ctaHref: '/tanya-ai',
    ctaLabel: 'Tanya Tutor AI',
  },
];

/**
 * Two-column interactive feature explorer on the home page with studio-window chrome
 * and live interactive mini-demos for every core capability.
 */
export default function FeatureExplorer() {
  const { openFocusModal, openProgressModal } = useStudyTools();
  const [activeId, setActiveId] = useState('ringkasan');

  const [showRawNote, setShowRawNote] = useState(false);
  const [miniQuizAnswer, setMiniQuizAnswer] = useState(null);
  const [miniFlipped, setMiniFlipped] = useState(false);
  const [simpleModePreview, setSimpleModePreview] = useState(true);

  const activeItem = EXPLORER_ITEMS.find((item) => item.id === activeId) || EXPLORER_ITEMS[0];

  return (
    <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
      {/* Kolom Kiri: Tab Fitur Interaktif */}
      <div className="space-y-2 lg:col-span-5" role="tablist" aria-label="Pilih fitur StudyBuddy AI">
        {EXPLORER_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(item.id)}
              className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                active
                  ? 'border-[var(--accent)] bg-[var(--bg-paper)] shadow-sm ring-1 ring-[var(--accent)]/25'
                  : 'border-[var(--border-paper)] bg-[var(--bg-paper)]/65 hover:border-[var(--accent)]/40 hover:bg-[var(--bg-paper)]'
              }`}
            >
              <span
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-heading text-sm font-bold text-[var(--ink-primary)]">
                    {item.title}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-[var(--stabilo)] text-[var(--stabilo-ink)]'
                        : 'bg-[var(--bg-paper-alt)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {item.badge}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {item.short}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Kolom Kanan: Jendela Studio Preview Langsung */}
      <div className="studio-card flex flex-col justify-between overflow-hidden rounded-3xl lg:col-span-7">
        {/* Studio Window Header Chrome */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-5 py-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className="font-heading text-xs font-bold text-[var(--ink-secondary)]">
            Pratinjau Live · {activeItem.title}
          </span>
          <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-ink)]">
            Interaktif
          </span>
        </div>

        {/* Isi Pratinjau (Tinggi konsisten tanpa ruang kosong berlebih) */}
        <div className="flex flex-1 flex-col justify-center p-5 sm:p-6">
          {activeId === 'ringkasan' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--ink-secondary)]">
                  {showRawNote ? 'Sebelum: Paragraf Catatan Panjang' : 'Sesudah: Ringkasan Stabilo Otomatis'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowRawNote((p) => !p)}
                  className="rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3 py-1.5 text-xs font-bold text-[var(--accent-ink)] hover:bg-[var(--bg-muted)]"
                >
                  {showRawNote ? 'Lihat Hasil Stabilo →' : '← Bandingkan Catatan Mentah'}
                </button>
              </div>

              {showRawNote ? (
                <div className="notebook-lined rounded-2xl border border-[var(--border-paper)] p-4 text-xs leading-8 text-[var(--ink-secondary)] sm:text-sm">
                  Fotosintesis terjadi pada organ daun terutama di dalam kloroplas yang mengandung pigmen hijau bernama klorofil. Tumbuhan mengambil air melalui xilem akar serta menyerap karbon dioksida melalui stomata daun untuk menghasilkan glukosa dan oksigen dengan bantuan energi cahaya matahari...
                </div>
              ) : (
                <ul className="space-y-2.5 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4 text-xs leading-relaxed text-[var(--ink-primary)] sm:text-sm">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-white">1</span>
                    <span><mark className="stabilo-mark">Fotosintesis</mark> mengubah cahaya matahari, air, &amp; CO₂ menjadi <mark className="stabilo-mark">glukosa</mark> di <mark className="stabilo-mark">kloroplas</mark>.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-white">2</span>
                    <span>Air naik melalui <mark className="stabilo-mark">xilem</mark>, sedangkan gas CO₂ masuk lewat <mark className="stabilo-mark">stomata</mark>.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-white">3</span>
                    <span><mark className="stabilo-mark">Reaksi terang</mark> di tilakoid menghasilkan oksigen &amp; ATP untuk reaksi gelap.</span>
                  </li>
                </ul>
              )}
            </div>
          )}

          {activeId === 'scan' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4">
                <div className="laser-scan-line" aria-hidden="true" />
                <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--ink-muted)]">
                  <span>foto_catatan.jpg</span>
                  <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-ink)]">
                    Memindai…
                  </span>
                </div>
                <div className="my-5 rounded-xl border border-dashed border-[var(--border-paper)] bg-[var(--bg-paper)] p-4 text-center font-mono text-sm font-bold text-[var(--ink-primary)]">
                  ∫ (3x² + 2) dx = ?
                </div>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  Mendukung JPG, PNG, WebP, TXT, MD, &amp; PDF (maks 3,5 MB)
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-paper-alt)] p-4">
                <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[var(--stabilo)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--stabilo-ink)]">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Hasil Pembacaan AI
                </span>
                <div className="my-3 space-y-2 text-xs leading-relaxed text-[var(--ink-primary)]">
                  <p className="font-bold">Langkah Penyelesaian:</p>
                  <p className="text-[var(--ink-secondary)]">1. Integral dari 3x² adalah x³</p>
                  <p className="text-[var(--ink-secondary)]">2. Integral dari 2 adalah 2x</p>
                  <p className="rounded-lg bg-[var(--bg-paper)] px-3 py-2 font-mono text-sm font-extrabold text-[var(--accent-ink)]">
                    Hasil: x³ + 2x + C
                  </p>
                </div>
                <span className="text-[11px] text-[var(--ink-muted)]">
                  Teks siap disalin ke Ruang Belajar / Tanya AI
                </span>
              </div>
            </div>
          )}

          {activeId === 'kuis' && (
            <div className="space-y-3 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-ink)]">
                  Coba Klik Jawabannya!
                </span>
                {miniQuizAnswer !== null && (
                  <button
                    type="button"
                    onClick={() => setMiniQuizAnswer(null)}
                    className="text-xs font-semibold text-[var(--accent-ink)] hover:underline"
                  >
                    Ulangi
                  </button>
                )}
              </div>
              <p className="font-heading text-sm font-bold text-[var(--ink-primary)]">
                Gas yang masuk lewat stomata sebagai bahan baku utama fotosintesis adalah…
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {['Karbon dioksida (CO₂)', 'Oksigen (O₂)', 'Nitrogen (N₂)', 'Metana (CH₄)'].map((opsi, idx) => {
                  const picked = miniQuizAnswer === idx;
                  const right = idx === 0;
                  let cls = 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:border-[var(--accent)]';
                  if (miniQuizAnswer !== null) {
                    if (right) cls = 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-ink)] font-bold';
                    else if (picked) cls = 'border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-ink)]';
                  }
                  return (
                    <button
                      key={opsi}
                      type="button"
                      onClick={() => setMiniQuizAnswer(idx)}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${cls}`}
                    >
                      {opsi}
                    </button>
                  );
                })}
              </div>
              {miniQuizAnswer !== null && (
                <p className="flex items-center gap-1.5 rounded-xl bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-secondary)]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Stomata (mulut daun) menyerap CO₂ dari udara lalu melepaskan O₂.</span>
                </p>
              )}
            </div>
          )}

          {activeId === 'flashcard' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setMiniFlipped((p) => !p)}
                className="flex min-h-[210px] w-full flex-col justify-between rounded-2xl border-2 border-dashed border-[var(--accent)]/45 bg-[var(--bg-paper-alt)] p-5 text-center transition-all hover:border-[var(--accent)]"
              >
                <span className="flex items-center justify-between text-xs font-semibold text-[var(--ink-muted)]">
                  <span>{miniFlipped ? 'JAWABAN / PENJELASAN' : 'ISTILAH PENTING'}</span>
                  <span className="inline-flex items-center gap-1 text-[var(--accent-ink)]">
                    <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                    Klik untuk balik kartu
                  </span>
                </span>
                <p className="font-heading text-lg font-extrabold text-[var(--ink-primary)] sm:text-xl">
                  {miniFlipped
                    ? 'Jaringan pembuluh tumbuhan yang mengangkut air & mineral dari akar ke daun.'
                    : 'Xilem'}
                </p>
                <span className="inline-flex justify-center">
                  <span className="rounded-full bg-[var(--stabilo)] px-3 py-0.5 text-[11px] font-bold text-[var(--stabilo-ink)]">
                    Kartu interaktif 3D + mode acak &amp; pelacakan hafal
                  </span>
                </span>
              </button>
            </div>
          )}

          {activeId === 'fokus' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4 text-center">
                <div className="relative flex h-28 w-28 items-center justify-center">
                  <svg className="h-full w-full -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
                    <circle cx="56" cy="56" r="46" fill="none" stroke="var(--border-paper)" strokeWidth="8" />
                    <circle
                      cx="56"
                      cy="56"
                      r="46"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={289}
                      strokeDashoffset={72}
                    />
                  </svg>
                  <span className="absolute font-heading text-xl font-extrabold tabular-nums text-[var(--ink-primary)]">
                    25:00
                  </span>
                </div>
                <p className="mt-2 font-heading text-xs font-bold text-[var(--ink-primary)]">
                  Timer Pomodoro Aktif Lintas Halaman
                </p>
                <button
                  type="button"
                  onClick={openFocusModal}
                  className="mt-2.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[var(--accent-hover)]"
                >
                  Coba Buka Timer
                </button>
              </div>

              <div className="flex flex-col justify-between gap-2.5 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-primary)]">
                    <Flame className="h-4 w-4 text-orange-500" aria-hidden="true" />
                    Streak &amp; EXP Nyata
                  </span>
                  <span className="rounded-md bg-[var(--stabilo)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--stabilo-ink)]">
                    +30 EXP/sesi
                  </span>
                </div>
                <div className="space-y-1.5 text-xs text-[var(--ink-secondary)]">
                  <p className="flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>8 Lencana Prestasi Pelajar</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Streak Freeze otomatis menjaga progres</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openProgressModal}
                  className="w-full rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]"
                >
                  Lihat Lencana &amp; Levelku
                </button>
              </div>
            </div>
          )}

          {activeId === 'sederhana' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--ink-secondary)]">
                  Topik Biologi SMA: Fungsi Mitokondria
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={simpleModePreview}
                  onClick={() => setSimpleModePreview((p) => !p)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                    simpleModePreview
                      ? 'border-[var(--stabilo-border)] bg-[var(--stabilo)] text-[var(--stabilo-ink)]'
                      : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)]'
                  }`}
                >
                  <Baby className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{simpleModePreview ? 'Mode Umur 10 Thn: AKTIF' : 'Mode Akademik Normal'}</span>
                </button>
              </div>

              <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-5 text-sm leading-relaxed text-[var(--ink-primary)]">
                {simpleModePreview ? (
                  <p>
                    Bayangkan <mark className="stabilo-mark">mitokondria</mark> itu seperti{' '}
                    <strong>&ldquo;pembangkit listrik mini&rdquo;</strong> di dalam tubuh kita. Makanan yang kamu makan diubah di sini menjadi energi supaya kamu kuat berlari, belajar, dan bermain!
                  </p>
                ) : (
                  <p>
                    <strong>Mitokondria</strong> merupakan organel bermembran ganda yang berperan menyintesis molekul Adenosin Trifosfat (ATP) melalui siklus Krebs dan rantai transpor elektron pada membran krista.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Aksi Studio Preview */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-5 py-3 text-xs">
          <span className="text-[var(--ink-muted)]">
            Langsung bisa dicoba gratis tanpa wajib daftar dulu
          </span>
          {activeItem.ctaAction === 'focus' ? (
            <button
              type="button"
              onClick={openFocusModal}
              className="inline-flex items-center gap-1.5 font-bold text-[var(--accent-ink)] hover:underline"
            >
              <span>{activeItem.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <Link
              href={activeItem.ctaHref}
              className="inline-flex items-center gap-1.5 font-bold text-[var(--accent-ink)] hover:underline"
            >
              <span>{activeItem.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
