'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Award, Sparkles } from 'lucide-react';
import {
  DEFAULT_PROGRESS,
  readStoredProgress,
  recordStudyAction,
  subscribeProgress,
} from '@/lib/gamification';
import { FocusModal, ProgressModal } from '@/components/StudyToolsModals';

const StudyToolsContext = createContext(null);

export const FOCUS_PRESETS = [
  { id: 'fokus25', label: 'Fokus 25m', minutes: 25, seconds: 25 * 60 },
  { id: 'kilat15', label: 'Kilat 15m', minutes: 15, seconds: 15 * 60 },
  { id: 'santai5', label: 'Istirahat 5m', minutes: 5, seconds: 5 * 60 },
];

function playGentleChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const startAt = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.08, startAt + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + 0.48);
    });
  } catch {
    // Abaikan jika browser memblokir autoplay audio
  }
}

/**
 * Provides cross-page Pomodoro timer state, student EXP/streak state,
 * interactive modals, and non-blocking XP earned toasts.
 */
export function StudyToolsProvider({ children }) {
  const progress = useSyncExternalStore(
    subscribeProgress,
    readStoredProgress,
    () => DEFAULT_PROGRESS
  );

  const [focusOpen, setFocusOpen] = useState(false);
  const [progressOpen, setProgressOpen] = useState(false);

  const [presetId, setPresetId] = useState('fokus25');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [focusGoal, setFocusGoal] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [justCompleted, setJustCompleted] = useState(false);
  const endTimeRef = useRef(0);

  const [toast, setToast] = useState(null);

  const activePreset = useMemo(
    () => FOCUS_PRESETS.find((p) => p.id === presetId) || FOCUS_PRESETS[0],
    [presetId]
  );

  // Tampilkan notifikasi kecil saat mendapat EXP atau lencana baru
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let timer = null;
    function onXpToast(e) {
      setToast(e.detail || null);
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => setToast(null), 3200);
    }
    window.addEventListener('studybuddy-xp-toast', onXpToast);
    return () => {
      window.removeEventListener('studybuddy-xp-toast', onXpToast);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  // Jalankan timer berdasar waktu target agar akurat walau tab berpindah
  useEffect(() => {
    if (!isRunning) return undefined;

    endTimeRef.current = Date.now() + secondsLeft * 1000;
    const interval = window.setInterval(() => {
      const rem = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0) {
        window.clearInterval(interval);
        setIsRunning(false);
        setJustCompleted(true);
        if (soundEnabled) playGentleChime();
        if (presetId !== 'santai5') {
          recordStudyAction('focus', { minutes: activePreset.minutes });
        }
      }
    }, 500);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, presetId, soundEnabled, activePreset.minutes]);

  const selectPreset = useCallback((nextId) => {
    const found = FOCUS_PRESETS.find((p) => p.id === nextId) || FOCUS_PRESETS[0];
    setIsRunning(false);
    setJustCompleted(false);
    setPresetId(found.id);
    setSecondsLeft(found.seconds);
  }, []);

  const toggleRun = useCallback(() => {
    setJustCompleted(false);
    if (secondsLeft <= 0) {
      setSecondsLeft(activePreset.seconds);
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => !prev);
  }, [secondsLeft, activePreset.seconds]);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setJustCompleted(false);
    setSecondsLeft(activePreset.seconds);
  }, [activePreset.seconds]);

  const value = useMemo(
    () => ({
      progress,
      isTimerRunning: isRunning,
      secondsLeft,
      activePreset,
      openFocusModal: () => setFocusOpen(true),
      openProgressModal: () => setProgressOpen(true),
    }),
    [progress, isRunning, secondsLeft, activePreset]
  );

  return (
    <StudyToolsContext.Provider value={value}>
      {children}

      <FocusModal
        open={focusOpen}
        onClose={() => setFocusOpen(false)}
        presets={FOCUS_PRESETS}
        presetId={presetId}
        secondsLeft={secondsLeft}
        totalSeconds={activePreset.seconds}
        isRunning={isRunning}
        focusGoal={focusGoal}
        soundEnabled={soundEnabled}
        justCompleted={justCompleted}
        onSelectPreset={selectPreset}
        onToggleRun={toggleRun}
        onReset={resetTimer}
        onChangeGoal={setFocusGoal}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      <ProgressModal
        open={progressOpen}
        onClose={() => setProgressOpen(false)}
        progress={progress}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex max-w-xs items-center gap-2.5 rounded-2xl border border-[var(--accent)]/40 bg-[var(--bg-paper)] px-4 py-3 shadow-lg"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--stabilo)] text-[var(--stabilo-ink)]">
            {toast.badge ? (
              <Award className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="font-heading text-xs font-extrabold text-[var(--accent-ink)]">
              +{toast.exp} EXP {toast.badge ? `· Lencana: ${toast.badge.title}` : ''}
            </p>
            <p className="truncate text-[11px] text-[var(--ink-secondary)]">
              {toast.label}
            </p>
          </div>
        </div>
      )}
    </StudyToolsContext.Provider>
  );
}

export function useStudyTools() {
  const ctx = useContext(StudyToolsContext);
  if (!ctx) {
    throw new Error('useStudyTools harus dipanggil di dalam StudyToolsProvider');
  }
  return ctx;
}
