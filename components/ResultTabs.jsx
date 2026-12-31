'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  HelpCircle,
  Layers,
  LayoutGrid,
  Share2,
} from 'lucide-react';
import Summary from '@/components/Summary';
import QuizCard from '@/components/QuizCard';
import QuizScore from '@/components/QuizScore';
import Flashcard from '@/components/Flashcard';
import { encodeSharePayload } from '@/lib/share';

const TABS = [
  { id: 'ringkasan', label: 'Ringkasan', icon: FileText },
  { id: 'kuis', label: 'Kuis', icon: HelpCircle },
  { id: 'flashcard', label: 'Flashcard', icon: Layers },
];

export default function ResultTabs({
  result,
  meta = {},
  canSave = false,
  isSaved = false,
  isSaving = false,
  saveError = '',
  onSave,
  onQuizComplete,
  shareNote = '',
}) {
  const [activeTab, setActiveTab] = useState('ringkasan');
  const [answers, setAnswers] = useState({});
  const [quizIndex, setQuizIndex] = useState(0);
  const [showAllQuiz, setShowAllQuiz] = useState(false);
  const [quizCompletedFired, setQuizCompletedFired] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  if (!result) return null;

  const ringkasan = result.ringkasan || [];
  const kuis = result.kuis || [];
  const flashcard = result.flashcard || [];

  const answeredCount = Object.keys(answers).length;
  const correctCount = kuis.reduce((acc, q, idx) => {
    return answers[idx] === q.jawaban ? acc + 1 : acc;
  }, 0);

  function handleSelectOption(questionIndex, optionIndex) {
    setAnswers((prev) => {
      if (prev[questionIndex] !== undefined) return prev;
      const next = { ...prev, [questionIndex]: optionIndex };
      const nextAnsweredCount = Object.keys(next).length;
      if (
        nextAnsweredCount === kuis.length &&
        !quizCompletedFired &&
        typeof onQuizComplete === 'function'
      ) {
        const finalCorrect = kuis.reduce(
          (acc, q, idx) => (next[idx] === q.jawaban ? acc + 1 : acc),
          0
        );
        setQuizCompletedFired(true);
        onQuizComplete(finalCorrect, kuis.length);
      }
      return next;
    });
  }

  function handleResetQuiz() {
    setAnswers({});
    setQuizIndex(0);
    setQuizCompletedFired(false);
  }

  function handleTabKeyDown(e, index) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = TABS[(index + 1) % TABS.length];
      setActiveTab(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = TABS[(index - 1 + TABS.length) % TABS.length];
      setActiveTab(prev.id);
    }
  }

  async function handleShareLink() {
    try {
      const token = encodeSharePayload({
        meta,
        catatan: shareNote.slice(0, 2000),
        result,
      });
      const shareUrl = `${window.location.origin}/belajar#share=${token}`;
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    } catch {
    }
  }

  return (
    <section aria-label="Hasil bahan belajar" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {meta.isSample && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--stabilo)] px-2.5 py-1 font-semibold text-[var(--stabilo-ink)]">
              <BookOpen className="h-3 w-3" aria-hidden="true" />
              Contoh bawaan
            </span>
          )}
          {meta.mapel && (
            <span className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 font-medium text-[var(--ink-secondary)]">
              {meta.mapel} · {meta.jenjang || 'SMP'}
            </span>
          )}
          {meta.mode === 'sederhana' && (
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 font-semibold text-[var(--accent-ink)]">
              Mode umur 10 tahun
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canSave && (
            isSaved ? (
              <Link
                href="/riwayat"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--success-border)] bg-[var(--success-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--success-ink)]"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tersimpan di Riwayat</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={onSave}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isSaving ? 'Menyimpan…' : 'Simpan ke riwayat'}</span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={handleShareLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)]"
          >
            {shareCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Tautan disalin!</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Bagikan tautan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {saveError && (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          {saveError}
        </p>
      )}

      <div
        role="tablist"
        aria-label="Jenis bahan belajar"
        className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-1.5"
      >
        {TABS.map((tab, idx) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const count =
            tab.id === 'ringkasan'
              ? ringkasan.length
              : tab.id === 'kuis'
                ? kuis.length
                : flashcard.length;

          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`panel-${tab.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-bold transition-colors sm:text-sm ${
                active
                  ? 'bg-[var(--bg-paper)] text-[var(--accent-ink)] shadow-xs ring-1 ring-[var(--border-paper)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
              <span
                aria-hidden="true"
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-muted)] text-[var(--ink-muted)]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="panel-ringkasan"
        role="tabpanel"
        aria-labelledby="tab-ringkasan"
        hidden={activeTab !== 'ringkasan'}
      >
        {activeTab === 'ringkasan' && <Summary points={ringkasan} />}
      </div>

      <div
        id="panel-kuis"
        role="tabpanel"
        aria-labelledby="tab-kuis"
        hidden={activeTab !== 'kuis'}
        className="space-y-3.5"
      >
        {activeTab === 'kuis' && (
          <>
            <QuizScore
              correctCount={correctCount}
              totalCount={kuis.length}
              answeredCount={answeredCount}
              onReset={handleResetQuiz}
            />

            {kuis.length > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3.5 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  {kuis.map((q, idx) => {
                    const ans = answers[idx];
                    const isAnswered = ans !== undefined && ans !== null;
                    const isRight = isAnswered && ans === q.jawaban;
                    const isCurrent = !showAllQuiz && idx === Math.min(quizIndex, kuis.length - 1);

                    let pillStyle =
                      'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]';
                    if (isAnswered) {
                      pillStyle = isRight
                        ? 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-ink)]'
                        : 'border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-ink)]';
                    } else if (isCurrent) {
                      pillStyle =
                        'border-[var(--accent)] bg-[var(--accent)] text-white';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setShowAllQuiz(false);
                          setQuizIndex(idx);
                        }}
                        aria-label={`Buka soal ${idx + 1}`}
                        aria-current={isCurrent ? 'step' : undefined}
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-bold transition-all ${pillStyle} ${
                          isCurrent && isAnswered ? 'ring-2 ring-[var(--accent)] ring-offset-1 ring-offset-[var(--bg-paper-alt)]' : ''
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setShowAllQuiz((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{showAllQuiz ? 'Mode per soal' : 'Lihat semua'}</span>
                </button>
              </div>
            )}

            {showAllQuiz ? (
              <div className="space-y-4">
                {kuis.map((item, idx) => (
                  <QuizCard
                    key={idx}
                    index={idx}
                    item={item}
                    selectedOption={answers[idx]}
                    onSelectOption={handleSelectOption}
                  />
                ))}
              </div>
            ) : (
              kuis.length > 0 && (() => {
                const safeIdx = Math.min(quizIndex, kuis.length - 1);
                return (
                  <div className="space-y-3">
                    <QuizCard
                      index={safeIdx}
                      item={kuis[safeIdx]}
                      selectedOption={answers[safeIdx]}
                      onSelectOption={handleSelectOption}
                    />

                    {kuis.length > 1 && (
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={safeIdx === 0}
                          onClick={() => setQuizIndex((prev) => Math.max(0, prev - 1))}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                          <span>Sebelumnya</span>
                        </button>

                        <span className="text-xs font-semibold text-[var(--ink-muted)]">
                          Soal {safeIdx + 1} dari {kuis.length}
                        </span>

                        <button
                          type="button"
                          disabled={safeIdx >= kuis.length - 1}
                          onClick={() =>
                            setQuizIndex((prev) => Math.min(kuis.length - 1, prev + 1))
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <span>Berikutnya</span>
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()
            )}
          </>
        )}
      </div>

      <div
        id="panel-flashcard"
        role="tabpanel"
        aria-labelledby="tab-flashcard"
        hidden={activeTab !== 'flashcard'}
      >
        {activeTab === 'flashcard' && <Flashcard cards={flashcard} />}
      </div>
    </section>
  );
}
