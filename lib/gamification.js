export const PROGRESS_STORAGE_KEY = 'studybuddy-progress-v1';
export const PROGRESS_EVENT = 'studybuddy-progress-change';

export const EXP_REWARDS = {
  GENERATE_NOTE: 25,
  COMPLETE_QUIZ: 20,
  PERFECT_QUIZ_BONUS: 15,
  MASTER_CARD: 5,
  ASK_AI: 10,
  COMPLETE_FOCUS: 30,
};

export const STUDY_BADGES = [
  {
    id: 'langkah-pertama',
    title: 'Langkah Pertama',
    desc: 'Mulai sesi belajar aktif pertamamu di StudyBuddy.',
    requirement: 'Buat 1 catatan atau tanya AI sekali',
    check: (s) => s.notesGenerated + s.questionsAsked >= 1,
  },
  {
    id: 'pengolah-catatan',
    title: 'Pengolah Catatan',
    desc: 'Mengubah beberapa catatan menjadi ringkasan & kuis.',
    requirement: 'Buat 3 paket belajar dari catatan',
    check: (s) => s.notesGenerated >= 3,
  },
  {
    id: 'juara-kuis',
    title: 'Skor Sempurna',
    desc: 'Menjawab benar 100% soal dalam satu set kuis.',
    requirement: 'Raih nilai 100% pada kuis',
    check: (s) => s.perfectQuizzes >= 1,
  },
  {
    id: 'hafal-kilat',
    title: 'Hafal Kilat',
    desc: 'Aktif mengulang istilah penting di Flashcard 3D.',
    requirement: 'Tandai 5 kartu flashcard sebagai hafal',
    check: (s) => s.cardsMastered >= 5,
  },
  {
    id: 'master-fokus',
    title: 'Master Fokus',
    desc: 'Menuntaskan sesi belajar bebas distraksi dengan timer.',
    requirement: 'Selesaikan 1 sesi Timer Fokus Pomodoro',
    check: (s) => s.focusSessions >= 1,
  },
  {
    id: 'penanya-kritis',
    title: 'Penanya Aktif',
    desc: 'Rajin menggali konsep lewat Tutor Mini atau Tanya AI.',
    requirement: 'Ajukan 5 pertanyaan ke StudyBuddy AI',
    check: (s) => s.questionsAsked >= 5,
  },
  {
    id: 'konsisten-3',
    title: 'Streak 3 Hari',
    desc: 'Menjaga kebiasaan belajar selama 3 hari beruntun.',
    requirement: 'Capai streak harian minimal 3 hari',
    check: (_s, state) => state.bestStreak >= 3,
  },
  {
    id: 'serba-bisa',
    title: 'Pelajar Serba Bisa',
    desc: 'Memanfaatkan seluruh metode: Catatan, Kuis, Flashcard, Chat & Fokus.',
    requirement: 'Coba semua fitur utama StudyBuddy',
    check: (s) =>
      s.notesGenerated >= 1 &&
      s.quizzesCompleted >= 1 &&
      s.cardsMastered >= 1 &&
      s.questionsAsked >= 1 &&
      s.focusSessions >= 1,
  },
];

export const DEFAULT_PROGRESS = {
  exp: 0,
  streakDays: 0,
  bestStreak: 0,
  freezeCount: 1,
  lastActiveDate: '',
  stats: {
    notesGenerated: 0,
    quizzesCompleted: 0,
    perfectQuizzes: 0,
    cardsMastered: 0,
    questionsAsked: 0,
    focusSessions: 0,
    focusMinutes: 0,
  },
  unlockedBadges: [],
  recentLog: [],
};

/**
 * Returns local calendar date in YYYY-MM-DD format.
 */
export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function dayDiff(fromDateStr, toDateStr) {
  if (!fromDateStr || !toDateStr) return null;
  const [y1, m1, d1] = fromDateStr.split('-').map(Number);
  const [y2, m2, d2] = toDateStr.split('-').map(Number);
  if (!y1 || !m1 || !d1 || !y2 || !m2 || !d2) return null;
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / 86_400_000);
}

/**
 * Computes progressive student level and XP progress inside the current level.
 */
export function getLevelInfo(totalExp = 0) {
  const safeExp = Math.max(0, Math.floor(Number(totalExp) || 0));
  let level = 1;
  let remaining = safeExp;
  let requirement = 100;

  while (remaining >= requirement) {
    remaining -= requirement;
    level += 1;
    requirement = 100 + (level - 1) * 40;
  }

  return {
    level,
    totalExp: safeExp,
    currentLevelExp: remaining,
    nextLevelExp: requirement,
    progressPct: Math.min(100, Math.round((remaining / requirement) * 100)),
  };
}

/**
 * Applies a learning action to a progress snapshot and returns updated state + earned metadata.
 */
export function applyStudyAction(prevState, actionType, payload = {}, dateStr = getLocalDateKey()) {
  const base = {
    ...DEFAULT_PROGRESS,
    ...(prevState || {}),
    stats: {
      ...DEFAULT_PROGRESS.stats,
      ...(prevState?.stats || {}),
    },
    unlockedBadges: Array.isArray(prevState?.unlockedBadges) ? [...prevState.unlockedBadges] : [],
    recentLog: Array.isArray(prevState?.recentLog) ? [...prevState.recentLog] : [],
  };

  let gainedExp = 0;
  let label = '';
  const stats = { ...base.stats };

  if (actionType === 'generate') {
    gainedExp = EXP_REWARDS.GENERATE_NOTE;
    label = 'Membuat paket belajar dari catatan';
    stats.notesGenerated += 1;
  } else if (actionType === 'quiz') {
    const score = Number(payload.skor || 0);
    const total = Number(payload.total || 0);
    const isPerfect = total > 0 && score === total;
    gainedExp = EXP_REWARDS.COMPLETE_QUIZ + (isPerfect ? EXP_REWARDS.PERFECT_QUIZ_BONUS : 0);
    label = isPerfect
      ? `Menyelesaikan kuis skor sempurna (${score}/${total})`
      : `Menyelesaikan kuis (${score}/${total})`;
    stats.quizzesCompleted += 1;
    if (isPerfect) stats.perfectQuizzes += 1;
  } else if (actionType === 'flashcard') {
    gainedExp = EXP_REWARDS.MASTER_CARD;
    label = 'Menguasai kartu flashcard';
    stats.cardsMastered += 1;
  } else if (actionType === 'ask') {
    gainedExp = EXP_REWARDS.ASK_AI;
    label = 'Bertanya ke StudyBuddy AI';
    stats.questionsAsked += 1;
  } else if (actionType === 'focus') {
    const minutes = Math.max(1, Math.round(Number(payload.minutes || 25)));
    gainedExp = EXP_REWARDS.COMPLETE_FOCUS;
    label = `Menyelesaikan sesi Fokus ${minutes} menit`;
    stats.focusSessions += 1;
    stats.focusMinutes += minutes;
  } else {
    return { nextState: base, gainedExp: 0, newlyUnlocked: [], usedFreeze: false, label: '' };
  }

  let streakDays = base.streakDays || 0;
  let freezeCount = typeof base.freezeCount === 'number' ? base.freezeCount : 1;
  let usedFreeze = false;

  if (!base.lastActiveDate) {
    streakDays = 1;
  } else {
    const diff = dayDiff(base.lastActiveDate, dateStr);
    if (diff === 1) {
      streakDays += 1;
      if (streakDays % 3 === 0 && freezeCount < 2) {
        freezeCount += 1;
      }
    } else if (diff === 2 && freezeCount > 0) {
      freezeCount -= 1;
      streakDays += 1;
      usedFreeze = true;
    } else if (diff !== null && diff > 1) {
      streakDays = 1;
    }
  }

  const bestStreak = Math.max(base.bestStreak || 0, streakDays);
  const nextCandidate = {
    exp: (base.exp || 0) + gainedExp,
    streakDays,
    bestStreak,
    freezeCount,
    lastActiveDate: dateStr,
    stats,
    unlockedBadges: [...base.unlockedBadges],
    recentLog: [
      { label, exp: gainedExp, date: dateStr },
      ...base.recentLog,
    ].slice(0, 8),
  };

  const newlyUnlocked = [];
  for (const badge of STUDY_BADGES) {
    if (!nextCandidate.unlockedBadges.includes(badge.id) && badge.check(stats, nextCandidate)) {
      nextCandidate.unlockedBadges.push(badge.id);
      newlyUnlocked.push(badge);
    }
  }

  return {
    nextState: nextCandidate,
    gainedExp,
    newlyUnlocked,
    usedFreeze,
    label,
  };
}

let cachedRawProgress = null;
let cachedParsedProgress = DEFAULT_PROGRESS;

export function readStoredProgress() {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      cachedRawProgress = null;
      cachedParsedProgress = DEFAULT_PROGRESS;
      return DEFAULT_PROGRESS;
    }
    if (raw === cachedRawProgress) return cachedParsedProgress;
    const parsed = JSON.parse(raw);
    cachedRawProgress = raw;
    cachedParsedProgress = {
      ...DEFAULT_PROGRESS,
      ...parsed,
      stats: { ...DEFAULT_PROGRESS.stats, ...(parsed?.stats || {}) },
      unlockedBadges: Array.isArray(parsed?.unlockedBadges) ? parsed.unlockedBadges : [],
      recentLog: Array.isArray(parsed?.recentLog) ? parsed.recentLog : [],
    };
    return cachedParsedProgress;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function writeStoredProgress(nextState) {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(nextState);
    cachedRawProgress = serialized;
    cachedParsedProgress = nextState;
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  } catch {
    // Abaikan jika localStorage penuh/dibatasi
  }
}

export function recordStudyAction(actionType, payload = {}) {
  const current = readStoredProgress();
  const outcome = applyStudyAction(current, actionType, payload);
  if (outcome.gainedExp > 0) {
    writeStoredProgress(outcome.nextState);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('studybuddy-xp-toast', {
          detail: {
            exp: outcome.gainedExp,
            label: outcome.label,
            badge: outcome.newlyUnlocked[0] || null,
            usedFreeze: outcome.usedFreeze,
          },
        })
      );
    }
  }
  return outcome;
}

export function resetStudyProgress() {
  writeStoredProgress(DEFAULT_PROGRESS);
}

export function subscribeProgress(callback) {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e) => {
    if (e.key === PROGRESS_STORAGE_KEY) callback();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(PROGRESS_EVENT, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(PROGRESS_EVENT, callback);
  };
}
