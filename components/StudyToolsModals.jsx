'use client';

import { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Flame,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Timer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  STUDY_BADGES,
  getLevelInfo,
  resetStudyProgress,
} from '@/lib/gamification';

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

/**
 * Interactive Pomodoro Focus Room dialog with circular SVG progress ring,
 * duration presets, optional target note, and Web Audio chime toggle.
 */
export function FocusModal({
  open,
  onClose,
  presets,
  presetId,
  secondsLeft,
  totalSeconds,
  isRunning,
  focusGoal,
  soundEnabled,
  justCompleted,
  onSelectPreset,
  onToggleRun,
  onReset,
  onChangeGoal,
  onToggleSound,
}) {
  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const strokeOffset = circumference * (1 - Math.min(1, Math.max(0, progressRatio)));
  const isBreak = presetId === 'santai5';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="focus-dialog-title"
        className="studio-card w-full max-w-md overflow-hidden rounded-3xl p-5 sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
              <Timer className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="focus-dialog-title" className="font-heading text-base font-extrabold text-[var(--ink-primary)]">
                Ruang Fokus Belajar
              </h2>
              <p className="text-[11px] text-[var(--ink-muted)]">
                Timer tetap berjalan walau kamu berpindah halaman
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Ruang Fokus"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-paper)] text-[var(--ink-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Preset Durasi */}
        <div className="mb-5 grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-1">
          {presets.map((p) => {
            const active = p.id === presetId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPreset(p.id)}
                className={`rounded-lg px-2 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Cincin Progress SVG */}
        <div className="my-2 flex flex-col items-center">
          <div className="relative flex h-40 w-40 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 152 152" aria-hidden="true">
              <circle
                cx="76"
                cy="76"
                r={radius}
                fill="none"
                stroke="var(--border-paper)"
                strokeWidth="10"
              />
              <circle
                cx="76"
                cy="76"
                r={radius}
                fill="none"
                stroke={isBreak ? '#16a34a' : 'var(--accent)'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                className="transition-[stroke-dashoffset] duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-heading text-3xl font-extrabold tabular-nums tracking-tight text-[var(--ink-primary)]">
                {formatClock(secondsLeft)}
              </span>
              <span className="mt-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
                {isRunning
                  ? isBreak
                    ? 'Waktu istirahat'
                    : 'Sedang fokus'
                  : justCompleted
                    ? 'Sesi selesai!'
                    : isBreak
                      ? 'Siap istirahat'
                      : 'Siap belajar'}
              </span>
            </div>
          </div>

          {justCompleted && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--success-bg)] px-3 py-1 text-xs font-bold text-[var(--success-ink)]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBreak ? 'Istirahat selesai! Siap lanjut belajar.' : 'Sesi selesai! +30 EXP berhasil dicatat.'}</span>
            </p>
          )}
        </div>

        {/* Target sesi fokus */}
        <div className="mt-4 space-y-2">
          <label htmlFor="focus-goal-input" className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            Target Belajar Sesi Ini (Opsional)
          </label>
          <input
            id="focus-goal-input"
            type="text"
            maxLength={80}
            value={focusGoal}
            onChange={(e) => onChangeGoal(e.target.value)}
            placeholder="Misal: Ringkas IPA Bab Fotosintesis & jawab 5 kuis"
            className="h-10 w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        {/* Kontrol Play/Pause, Reset & Bell */}
        <div className="mt-5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Matikan suara pengingat' : 'Nyalakan suara pengingat'}
            title={soundEnabled ? 'Suara pengingat aktif' : 'Suara pengingat mati'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleRun}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                <span>Jeda Timer</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{secondsLeft < totalSeconds ? 'Lanjutkan Fokus' : 'Mulai Fokus'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            aria-label="Reset timer"
            title="Reset timer"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-center text-[11px] text-[var(--ink-muted)]">
          Selesaikan sesi Fokus 25m atau Kilat 15m untuk mendapat <strong className="text-[var(--ink-primary)]">+30 EXP</strong> &amp; lencana Master Fokus.
        </p>
      </div>
    </div>
  );
}

/**
 * Student Gamification & Progress Dialog: shows Level ring, EXP bar, Streak Freeze shield,
 * unlocked vs locked Study Badges, and recent study XP log.
 */
export function ProgressModal({ open, onClose, progress }) {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const levelInfo = getLevelInfo(progress.exp);
  const unlockedSet = new Set(progress.unlockedBadges || []);
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - levelInfo.progressPct / 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="progress-dialog-title"
        className="studio-card flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--stabilo)] text-[var(--stabilo-ink)]">
              <Award className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="progress-dialog-title" className="font-heading text-base font-extrabold text-[var(--ink-primary)]">
                Progres &amp; Lencana Belajarku
              </h2>
              <p className="text-[11px] text-[var(--ink-muted)]">
                Tersimpan otomatis di browser tanpa wajib login
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog progres"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-paper)] text-[var(--ink-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Ringkasan Level, Streak & Freeze */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="flex items-center gap-4 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4 sm:col-span-7">
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                  <circle cx="40" cy="40" r={radius} fill="none" stroke="var(--border-paper)" strokeWidth="7" />
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-heading text-lg font-extrabold text-[var(--ink-primary)]">
                    Lv.{levelInfo.level}
                  </span>
                </div>
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="font-heading text-sm font-extrabold text-[var(--ink-primary)]">
                  Total {levelInfo.totalExp} EXP
                </p>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all"
                    style={{ width: `${levelInfo.progressPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  {levelInfo.currentLevelExp} / {levelInfo.nextLevelExp} EXP menuju Level {levelInfo.level + 1}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-2 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4 sm:col-span-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-primary)]">
                  <Flame className="h-4 w-4 text-orange-500" aria-hidden="true" />
                  Streak Belajar
                </span>
                <span className="font-heading text-base font-extrabold text-[var(--ink-primary)]">
                  {progress.streakDays || 0} Hari
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-secondary)]">
                  <Shield className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  Streak Freeze
                </span>
                <span className="font-bold text-[var(--accent-ink)]">
                  {progress.freezeCount || 0} Aktif
                </span>
              </div>
            </div>
          </div>

          {/* Statistik Angka Cepat */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: 'Catatan Diolah', val: progress.stats?.notesGenerated || 0 },
              { label: 'Kuis Selesai', val: progress.stats?.quizzesCompleted || 0 },
              { label: 'Kartu Hafal', val: progress.stats?.cardsMastered || 0 },
              { label: 'Sesi Fokus', val: progress.stats?.focusSessions || 0 },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-3 text-center"
              >
                <p className="font-heading text-xl font-extrabold text-[var(--ink-primary)]">
                  {item.val}
                </p>
                <p className="text-[11px] font-medium text-[var(--ink-muted)]">{item.label}</p>
              </div>
            ))}
          </div>

          {/* 8 Lencana Pencapaian */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
                Lencana Prestasi ({unlockedSet.size}/{STUDY_BADGES.length})
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {STUDY_BADGES.map((badge) => {
                const unlocked = unlockedSet.has(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`flex items-start gap-3 rounded-xl border p-3 ${
                      unlocked
                        ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)]/55'
                        : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] opacity-70'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        unlocked
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--bg-muted)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {unlocked ? (
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Lock className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="font-heading text-xs font-bold text-[var(--ink-primary)]">
                        {badge.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[var(--ink-secondary)]">
                        {unlocked ? badge.desc : badge.requirement}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Aktivitas Terbaru + Reset */}
          {progress.recentLog?.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
                Aktivitas EXP Terbaru
              </h3>
              <ul className="space-y-1.5">
                {progress.recentLog.slice(0, 4).map((entry, idx) => (
                  <li
                    key={`${entry.date}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3 py-2 text-xs"
                  >
                    <span className="truncate text-[var(--ink-secondary)]">{entry.label}</span>
                    <span className="shrink-0 font-bold text-[var(--accent-ink)]">+{entry.exp} EXP</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-end border-t border-[var(--border-paper)] pt-3">
            {confirmReset ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[var(--ink-muted)]">Reset EXP &amp; lencana lokal?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetStudyProgress();
                    setConfirmReset(false);
                  }}
                  className="rounded-lg bg-red-600 px-3 py-1.5 font-bold text-white hover:bg-red-700"
                >
                  Ya, reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-[var(--border-paper)] px-2.5 py-1.5 font-semibold text-[var(--ink-secondary)]"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-[11px] font-medium text-[var(--ink-muted)] hover:text-red-600 hover:underline"
              >
                Reset progres lokal
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
