'use client';

import { useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  LayoutGrid,
  Repeat,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { recordStudyAction } from '@/lib/gamification';

export default function Flashcard({ cards = [] }) {
  const [deck, setDeck] = useState(cards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [mastered, setMastered] = useState({});
  const [showAll, setShowAll] = useState(false);
  const [unmasteredOnly, setUnmasteredOnly] = useState(false);
  const rewardedCardsRef = useRef(new Set());

  if (!deck.length) {
    return null;
  }

  const masteredCount = deck.filter((card) => Boolean(mastered[card.depan])).length;
  const visibleDeck = unmasteredOnly
    ? deck.filter((card) => !mastered[card.depan])
    : deck;
  const safeIndex = visibleDeck.length
    ? Math.min(currentIndex, visibleDeck.length - 1)
    : 0;
  const currentCard = visibleDeck[safeIndex] || null;

  function goTo(nextIdx) {
    if (!visibleDeck.length) return;
    const wrapped = (nextIdx + visibleDeck.length) % visibleDeck.length;
    setCurrentIndex(wrapped);
    setIsFlipped(false);
  }

  function handleShuffle() {
    const copy = [...deck];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setDeck(copy);
    setCurrentIndex(0);
    setIsFlipped(false);
  }

  function handleResetMastery() {
    setMastered({});
    setUnmasteredOnly(false);
    setCurrentIndex(0);
    setIsFlipped(false);
  }

  function toggleMastered() {
    if (!currentCard) return;
    const key = currentCard.depan;
    const markingNow = !mastered[key];
    setMastered((prev) => ({ ...prev, [key]: markingNow }));
    if (markingNow && !rewardedCardsRef.current.has(key)) {
      rewardedCardsRef.current.add(key);
      recordStudyAction('flashcard');
    }
    setIsFlipped(false);
  }

  const isCurrentMastered = currentCard ? Boolean(mastered[currentCard.depan]) : false;

  return (
    <div className="space-y-4">
      {/* Kontrol atas */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-heading font-bold text-[var(--ink-primary)]">
            {visibleDeck.length > 0
              ? `Kartu ${safeIndex + 1} dari ${visibleDeck.length}`
              : '0 kartu tersisa'}
          </span>
          <span className="rounded-full bg-[var(--stabilo)] px-2.5 py-0.5 font-semibold text-[var(--stabilo-ink)]">
            Hafal: {masteredCount}/{deck.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setUnmasteredOnly((prev) => !prev);
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            aria-pressed={unmasteredOnly}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-medium transition-colors ${
              unmasteredOnly
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-ink)]'
                : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
            }`}
          >
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{unmasteredOnly ? 'Semua kartu' : 'Belum hafal'}</span>
          </button>

          {masteredCount > 0 && (
            <button
              type="button"
              onClick={handleResetMastery}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)]"
          >
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Acak</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            aria-pressed={showAll}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)]"
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showAll ? 'Mode kartu' : 'Lihat semua'}</span>
          </button>
        </div>
      </div>

      {visibleDeck.length === 0 ? (
        <div className="notebook-paper rounded-2xl p-6 text-center sm:p-8">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--success-bg)] text-[var(--success-ink)]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-heading text-lg font-bold text-[var(--ink-primary)]">
            Semua kartu di dek ini sudah kamu hafal!
          </h3>
          <p className="mt-1 text-xs text-[var(--ink-muted)] sm:text-sm">
            Kamu bisa menampilkan ulang semua kartu atau reset progres untuk latihan dari awal.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setUnmasteredOnly(false)}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]"
            >
              Tampilkan semua kartu
            </button>
            <button
              type="button"
              onClick={handleResetMastery}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--accent-hover)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ulangi dari awal</span>
            </button>
          </div>
        </div>
      ) : showAll ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {visibleDeck.map((card, idx) => (
            <div
              key={`${card.depan}-${idx}`}
              className="notebook-paper rounded-xl p-4"
            >
              <p className="mb-1.5 font-heading text-sm font-bold text-[var(--ink-primary)]">
                <span className="stabilo-mark">{card.depan}</span>
              </p>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                {card.belakang}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Kartu yang dapat dibalik dengan ketukan */}
          <div className="flashcard-perspective">
            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              aria-pressed={isFlipped}
              aria-label={
                isFlipped
                  ? `Penjelasan untuk ${currentCard.depan}: ${currentCard.belakang}. Ketuk untuk kembali ke istilah.`
                  : `Istilah: ${currentCard.depan}. Ketuk untuk melihat penjelasan.`
              }
              className="w-full cursor-pointer text-left focus-visible:rounded-2xl"
            >
              <div className={`flashcard-inner ${isFlipped ? 'is-flipped' : ''}`}>
                {/* Sisi Depan */}
                <div className="flashcard-face notebook-paper flex flex-col justify-between rounded-2xl p-6">
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-muted)]">
                    <span className="uppercase tracking-wider">Istilah</span>
                    <span className="inline-flex items-center gap-1 text-[var(--accent-ink)]">
                      <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                      Ketuk untuk balik
                    </span>
                  </div>

                  <div className="my-auto py-4 text-center">
                    <p className="font-heading text-xl font-bold text-[var(--ink-primary)] sm:text-2xl">
                      {currentCard.depan}
                    </p>
                  </div>

                  <div className="text-center text-[11px] text-[var(--ink-muted)]">
                    Coba ingat artinya sebelum membalik kartu
                  </div>
                </div>

                {/* Sisi Belakang */}
                <div className="flashcard-face flashcard-face-back notebook-paper flex flex-col justify-between rounded-2xl border-2 border-[var(--accent)]/40 bg-[var(--bg-paper-alt)] p-6">
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--accent-ink)]">
                    <span className="uppercase tracking-wider">Penjelasan</span>
                    <span className="inline-flex items-center gap-1">
                      <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                      Ketuk untuk kembali
                    </span>
                  </div>

                  <div className="my-auto py-3 text-center">
                    <p className="mb-2 font-heading text-sm font-bold text-[var(--ink-muted)]">
                      {currentCard.depan}
                    </p>
                    <p className="text-base font-medium leading-relaxed text-[var(--ink-primary)] sm:text-lg">
                      {currentCard.belakang}
                    </p>
                  </div>

                  <div className="text-center text-[11px] text-[var(--ink-muted)]">
                    Sudah ingat? Tandai hafal di bawah
                  </div>
                </div>
              </div>
            </button>
          </div>

          {/* Navigasi antar kartu */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => goTo(safeIndex - 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>

            <button
              type="button"
              onClick={toggleMastered}
              aria-pressed={isCurrentMastered}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                isCurrentMastered
                  ? 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-ink)]'
                  : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{isCurrentMastered ? 'Sudah hafal' : 'Tandai hafal'}</span>
            </button>

            <button
              type="button"
              onClick={() => goTo(safeIndex + 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)]"
            >
              <span>Berikutnya</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
