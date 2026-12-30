'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowUp,
  BookOpen,
  Check,
  Code2,
  Compass,
  Copy,
  Download,
  History,
  ImagePlus,
  Lightbulb,
  LogIn,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import ChatMessageContent from '@/components/ChatMessageContent';
import SnowfallBackground from '@/components/SnowfallBackground';
import StudyBuddyLogo from '@/components/StudyBuddyLogo';
import SubjectSelect from '@/components/SubjectSelect';
import { useApp } from '@/components/AppProvider';
import { ALLOWED_JENJANG, ALLOWED_MAPEL, validateNoteInput } from '@/lib/validation';
import { recordStudyAction } from '@/lib/gamification';

const STORAGE_KEY = 'studybuddy-free-chats-v1';
const STORAGE_EVENT = 'studybuddy-chats-change';
const EMPTY_SESSIONS = [];
let cachedRaw = null;
let cachedParsed = EMPTY_SESSIONS;

const CAPABILITY_LABELS = [
  {
    id: 'concept',
    icon: Lightbulb,
    title: 'Jelaskan Konsep',
    subtitle: 'Bahas materi sulit dengan bahasa santai atau mode sederhana.',
  },
  {
    id: 'photo',
    icon: ImagePlus,
    title: 'Foto Soal & PR',
    subtitle: 'Kirim foto soal atau catatan untuk dibimbing bertahap.',
  },
  {
    id: 'study',
    icon: BookOpen,
    title: 'Jadi Bahan Belajar',
    subtitle: 'Ubah penjelasan AI menjadi ringkasan, kuis, dan flashcard.',
  },
];

const SIDEBAR_NAV = [
  { href: '/belajar', label: 'Ruang Belajar', icon: Compass },
  { href: '/contoh', label: 'Contoh Materi', icon: BookOpen },
  { href: '/kode', label: 'Lab Kode AI', icon: Code2 },
  { href: '/riwayat', label: 'Riwayat Akun', icon: History },
];

function readSessions() {
  if (typeof window === 'undefined') return EMPTY_SESSIONS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = EMPTY_SESSIONS;
      return EMPTY_SESSIONS;
    }
    if (raw === cachedRaw) return cachedParsed;
    const parsed = JSON.parse(raw);
    cachedRaw = raw;
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_SESSIONS;
    return cachedParsed;
  } catch {
    return EMPTY_SESSIONS;
  }
}

function stripThumbnails(sessionsList, keepFirstSessions = 0) {
  return sessionsList.map((sess, sIdx) => {
    if (sIdx < keepFirstSessions || !Array.isArray(sess.messages)) {
      return sess;
    }
    return {
      ...sess,
      messages: sess.messages.map((m) => {
        if (!m?.thumbUrl) return m;
        const { thumbUrl: _dropped, ...rest } = m;
        return rest;
      }),
    };
  });
}

function writeSessions(nextSessions) {
  if (typeof window === 'undefined') return;
  const trimmed = nextSessions.slice(0, 20);
  const candidates = [
    trimmed,
    stripThumbnails(trimmed, 1),
    stripThumbnails(trimmed, 0),
  ];

  for (const variant of candidates) {
    try {
      const json = JSON.stringify(variant);
      window.localStorage.setItem(STORAGE_KEY, json);
      cachedRaw = json;
      cachedParsed = variant;
      window.dispatchEvent(new Event(STORAGE_EVENT));
      return;
    } catch {
      // Coba varian yang lebih ringan jika kuota localStorage penuh
    }
  }
}

function subscribeSessions(callback) {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function makeChatTitle(text) {
  const clean = String(text || '').trim().replace(/\s+/g, ' ');
  if (!clean) return 'Obrolan baru';
  return clean.length > 42 ? `${clean.slice(0, 42)}…` : clean;
}

function createSessionId() {
  return `chat-${Date.now()}`;
}

function getTimestamp() {
  return Date.now();
}

function parseImageDataUrl(dataUrl) {
  const match = String(dataUrl || '').match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64Data: match[2] };
}

function inferImageMime(file) {
  if (['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return file.type;
  }
  const lower = String(file.name || '').toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return '';
}

function resizeImageDataUrl(dataUrl, { maxWidth = 420, quality = 0.72, targetMime = 'image/jpeg' } = {}) {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      resolve('');
      return;
    }
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    const timer = window.setTimeout(() => finish(''), 2500);
    const img = new window.Image();
    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish('');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        finish(canvas.toDataURL(targetMime, quality));
      } catch {
        finish('');
      }
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      finish('');
    };
    img.onabort = () => {
      window.clearTimeout(timer);
      finish('');
    };
    img.src = dataUrl;
  });
}

async function createCompactThumb(dataUrl) {
  const compressed = await resizeImageDataUrl(dataUrl, {
    maxWidth: 420,
    quality: 0.72,
    targetMime: 'image/jpeg',
  });
  return compressed.length <= 120_000 ? compressed : '';
}

function groupSessionsByDate(list, nowMs) {
  if (!nowMs || list.length === 0) {
    return list.length ? [{ label: 'Riwayat', items: list }] : [];
  }

  const startOfToday = new Date(nowMs);
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();
  const yesterdayMs = todayMs - 86_400_000;
  const sevenDaysMs = todayMs - 7 * 86_400_000;

  const groups = {
    today: [],
    yesterday: [],
    week: [],
    older: [],
  };

  for (const item of list) {
    const ts = Number(item.updatedAt || 0);
    if (ts >= todayMs) groups.today.push(item);
    else if (ts >= yesterdayMs) groups.yesterday.push(item);
    else if (ts >= sevenDaysMs) groups.week.push(item);
    else groups.older.push(item);
  }

  return [
    { label: 'Hari ini', items: groups.today },
    { label: 'Kemarin', items: groups.yesterday },
    { label: '7 hari terakhir', items: groups.week },
    { label: 'Lebih lama', items: groups.older },
  ].filter((g) => g.items.length > 0);
}

export default function FreeChatWorkspace() {
  const router = useRouter();
  const { user, signInWithGoogle, signOut } = useApp();
  const sessions = useSyncExternalStore(
    subscribeSessions,
    readSessions,
    () => EMPTY_SESSIONS
  );

  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [mapel, setMapel] = useState('Umum');
  const [jenjang, setJenjang] = useState('SMP');
  const [mode, setMode] = useState('normal');

  const [input, setInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [attachedImage, setAttachedImage] = useState(null);
  const [imagePreviews, setImagePreviews] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(-1);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [exported, setExported] = useState(false);
  const [nowMs, setNowMs] = useState(0);

  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);
  const composerRef = useRef(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    return () => window.clearTimeout(timer);
  }, [sessions.length]);

  useEffect(() => {
    const el = composerRef.current;
    if (!el) return;
    el.style.height = '';
    if (input) {
      el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
    }
  }, [input]);

  const activeSession = selectedSessionId
    ? sessions.find((s) => s.id === selectedSessionId) || null
    : null;

  const messages = activeSession?.messages || [];

  useEffect(() => {
    if (messages.length > 0 || isLoading) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, isLoading]);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter((s) => {
      const titleMatch = String(s.title || '').toLowerCase().includes(q);
      const msgMatch = Array.isArray(s.messages)
        ? s.messages.some((m) => String(m?.text || '').toLowerCase().includes(q))
        : false;
      return titleMatch || msgMatch;
    });
  }, [sessions, searchQuery]);

  const groupedSessions = useMemo(
    () => groupSessionsByDate(filteredSessions, nowMs),
    [filteredSessions, nowMs]
  );

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Pelajar';
  const firstName = displayName.split(' ')[0] || 'Pelajar';
  const userEmail = user?.email || 'Mode Tamu (tersimpan di browser)';
  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture || '';

  function handleNewChat() {
    setSelectedSessionId('');
    setInput('');
    setAttachedImage(null);
    setError('');
    setMobileSidebarOpen(false);
    composerRef.current?.focus();
  }

  function handleSelectSession(id) {
    setSelectedSessionId(id);
    setError('');
    setMobileSidebarOpen(false);
  }

  function handleDeleteSession(id) {
    const next = sessions.filter((s) => s.id !== id);
    writeSessions(next);
    if (activeSession?.id === id) {
      setSelectedSessionId('');
    }
  }

  function handleExportChat() {
    if (!messages.length || typeof window === 'undefined') return;
    const lines = [
      `StudyBuddy AI — ${activeSession?.title || 'Obrolan'}`,
      `Mata Pelajaran: ${mapel} (${jenjang})`,
      '='.repeat(48),
      '',
      ...messages.map((m) => {
        const speaker = m.role === 'user' ? 'Kamu' : 'StudyBuddy AI';
        return `[${speaker}]\n${m.text}\n`;
      }),
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studybuddy-chat-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 2000);
  }

  async function handleImagePick(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');

    const mimeType = inferImageMime(file);
    if (!mimeType) {
      setError('Foto harus berformat JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('Ukuran foto awal maksimal 12 MB ya.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const rawDataUrl = String(reader.result || '');
      let finalDataUrl = rawDataUrl;
      let finalMime = mimeType;

      if (file.size > 1.8 * 1024 * 1024) {
        const resized = await resizeImageDataUrl(rawDataUrl, {
          maxWidth: 1600,
          quality: 0.85,
          targetMime: 'image/jpeg',
        });
        if (resized) {
          finalDataUrl = resized;
          finalMime = 'image/jpeg';
        }
      }

      const commaIdx = finalDataUrl.indexOf(',');
      if (commaIdx === -1) return;
      const base64Data = finalDataUrl.slice(commaIdx + 1);
      if (base64Data.length > 4_000_000) {
        setError('Resolusi foto terlalu besar. Coba potong atau perkecil ukurannya sedikit.');
        return;
      }

      const thumbUrl = await createCompactThumb(finalDataUrl);
      setAttachedImage({
        name: file.name,
        mimeType: finalMime,
        base64Data,
        previewUrl: finalDataUrl,
        thumbUrl,
      });
    };
    reader.onerror = () => {
      setError('Gagal membaca file foto dari perangkatmu.');
    };
    reader.readAsDataURL(file);
  }

  async function requestAssistantReply(sessionSnapshot, conversationMessages, imagePayload = null) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setError('Tidak ada koneksi internet. Periksa koneksimu lalu coba lagi.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: conversationMessages,
          mapel,
          jenjang,
          mode,
          image: imagePayload,
        }),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        setError(payload?.error?.pesan || 'AI gagal merespons. Coba lagi sebentar.');
        return;
      }

      const withReply = {
        ...sessionSnapshot,
        updatedAt: getTimestamp(),
        messages: [...conversationMessages, { role: 'assistant', text: payload.reply }],
      };
      writeSessions([
        withReply,
        ...readSessions().filter((s) => s.id !== sessionSnapshot.id),
      ]);
      recordStudyAction('ask');
    } catch {
      setError('Gagal terhubung ke server AI. Periksa koneksimu.');
    } finally {
      setIsLoading(false);
    }
  }

  async function sendMessage(overridePrompt = '') {
    const textToSend = (overridePrompt || input).trim();
    if ((!textToSend && !attachedImage) || isLoading) return;

    setError('');
    const currentImage = overridePrompt ? null : attachedImage;
    if (!overridePrompt) {
      setInput('');
      setAttachedImage(null);
    }

    const userMsg = {
      role: 'user',
      text: textToSend || 'Tolong bantu jelaskan atau kerjakan gambar ini.',
      hasImage: Boolean(currentImage),
      imageName: currentImage?.name || '',
      thumbUrl: currentImage?.thumbUrl || '',
    };

    const sessionId = activeSession?.id || createSessionId();
    const updatedMessages = [...messages, userMsg];
    if (currentImage?.previewUrl) {
      const msgKey = `${sessionId}:${updatedMessages.length - 1}`;
      setImagePreviews((prev) => ({ ...prev, [msgKey]: currentImage.previewUrl }));
    }
    const nextSession = {
      id: sessionId,
      title: activeSession?.title || makeChatTitle(userMsg.text),
      updatedAt: getTimestamp(),
      messages: updatedMessages,
    };

    const nextSessions = [
      nextSession,
      ...sessions.filter((s) => s.id !== sessionId),
    ];
    writeSessions(nextSessions);
    setSelectedSessionId(sessionId);

    const imagePayload = currentImage
      ? {
          mimeType: currentImage.mimeType,
          base64Data: currentImage.base64Data,
        }
      : null;

    await requestAssistantReply(nextSession, updatedMessages, imagePayload);
  }

  async function handleRetryLast() {
    if (!activeSession || !messages.length || isLoading) return;
    const last = messages[messages.length - 1];
    if (last.role !== 'user') return;

    setError('');
    const lastKey = `${activeSession.id}:${messages.length - 1}`;
    const sourceUrl = imagePreviews[lastKey] || last.thumbUrl || '';
    const imagePayload = last.hasImage ? parseImageDataUrl(sourceUrl) : null;
    await requestAssistantReply(activeSession, messages, imagePayload);
  }

  async function handleCopyReply(text, idx) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(-1), 2000);
    } catch {
      // Abaikan jika clipboard ditolak
    }
  }

  function handleSendToStudySpace(replyText) {
    try {
      window.sessionStorage.setItem(
        'studybuddy-draft-from-chat',
        JSON.stringify({
          catatan: replyText,
          mapel,
          jenjang,
          mode,
        })
      );
      router.push('/belajar?from=chat');
    } catch {
      router.push('/belajar');
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[var(--bg-paper-alt)]">
      {/* Header Sidebar */}
      <div className="flex items-center justify-between px-4 pb-3 pt-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-400 to-violet-600 text-white shadow-xs dark:from-zinc-700 dark:to-zinc-800">
            <StudyBuddyLogo className="h-4 w-5" />
          </span>
          <span className="font-heading text-sm font-extrabold tracking-tight text-[var(--ink-primary)]">
            StudyBuddy
          </span>
        </div>

        <button
          type="button"
          onClick={() => (isMobile ? setMobileSidebarOpen(false) : setSidebarOpen(false))}
          aria-label="Tutup bilah samping"
          className="rounded-lg p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
        >
          {isMobile ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Tombol Chat Baru + Kolom Cari */}
      <div className="space-y-2.5 px-3.5 pb-3">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Obrolan Baru</span>
        </button>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari obrolan..."
            aria-label="Cari riwayat obrolan"
            className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] py-2 pl-8 pr-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      {/* Pintasan Fitur */}
      <nav aria-label="Pintasan ruang belajar" className="space-y-0.5 px-2.5 pb-3">
        {SIDEBAR_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileSidebarOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
            >
              <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Daftar Riwayat Dikelompokkan Waktu */}
      <div className="min-h-0 flex-1 overflow-y-auto border-t border-[var(--border-paper)]/70 px-2.5 py-3">
        {groupedSessions.length === 0 ? (
          <p className="px-2.5 py-2 text-[11px] leading-relaxed text-[var(--ink-muted)]">
            {searchQuery.trim()
              ? 'Tidak ada obrolan yang cocok.'
              : 'Obrolanmu otomatis tersimpan di perangkat ini.'}
          </p>
        ) : (
          <div className="space-y-4">
            {groupedSessions.map((group) => (
              <div key={group.label}>
                <p className="mb-1 px-2.5 text-[10px] font-semibold tracking-wide text-[var(--ink-muted)]">
                  {group.label}
                </p>
                <ul className="space-y-0.5">
                  {group.items.map((s) => {
                    const isActive = activeSession?.id === s.id;
                    return (
                      <li
                        key={s.id}
                        className={`group flex items-center justify-between gap-1 rounded-xl px-2.5 py-1.5 text-xs transition-colors ${
                          isActive
                            ? 'bg-[var(--bg-paper)] font-semibold text-[var(--ink-primary)] shadow-2xs ring-1 ring-[var(--border-paper)]'
                            : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]/75'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectSession(s.id)}
                          className="min-w-0 flex-1 truncate text-left"
                        >
                          {s.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSession(s.id)}
                          aria-label={`Hapus obrolan ${s.title}`}
                          className="rounded p-1 text-[var(--ink-muted)] opacity-0 transition-opacity hover:bg-black/5 hover:text-red-600 group-hover:opacity-100 focus:opacity-100 dark:hover:bg-white/10"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Profil Pengguna di Bawah Sidebar */}
      <div className="border-t border-[var(--border-paper)]/80 p-3">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-paper)] px-2.5 py-2 shadow-2xs ring-1 ring-[var(--border-paper)]/80">
          <div className="flex min-w-0 items-center gap-2.5">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={displayName}
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-extrabold text-[var(--accent-ink)]">
                {displayName.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[var(--ink-primary)]">
                {displayName}
              </p>
              <p className="truncate text-[10px] text-[var(--ink-muted)]">
                {userEmail}
              </p>
            </div>
          </div>

          {user ? (
            <button
              type="button"
              onClick={signOut}
              title="Keluar akun"
              aria-label="Keluar akun"
              className="rounded-lg p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              title="Masuk dengan Google"
              aria-label="Masuk dengan Google"
              className="rounded-lg p-1.5 text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft)]"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const composerBox = (isEmptyState) => (
    <div className="relative w-full">
      {/* Tumpukan Salju Tipis Realistis di Atas Textbox */}
      {isEmptyState && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[7px] left-2 right-2 z-20 select-none overflow-visible"
        >
          <svg
            viewBox="0 0 600 18"
            preserveAspectRatio="none"
            className="h-[15px] w-full drop-shadow-[0_2px_3px_rgba(15,23,42,0.16)] dark:drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
          >
            <defs>
              <linearGradient id="snow-drift-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="68%" stopColor="#f1f5f9" />
                <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.92" />
              </linearGradient>
            </defs>
            {/* Lapisan salju tipis alami: terlihat jelas di mode siang & malam tanpa titik oval */}
            <path
              d="M4,8 C16,2 34,1 56,4 C74,6 88,3 110,5 C128,7 146,5 166,7 C185,9 208,6 226,8 C236,9 246,7 254,8 L18,12 C10,12 5,10 4,8 Z"
              fill="url(#snow-drift-grad)"
              strokeWidth="0.7"
              className="stroke-slate-300/80 dark:stroke-transparent"
            />
            <path
              d="M18,10 C32,12 54,15 68,11 C82,8 96,13 116,10 C138,8 162,12 184,9 C198,8 214,10 228,8 C206,7 180,6 150,7 C115,8 65,6 18,10 Z"
              fill="#e2e8f0"
              opacity="0.75"
            />
            <path
              d="M276,8 C294,6 312,6.5 328,7.5 C338,8 346,8.8 332,9.5 C312,10.2 290,9.5 276,8 Z"
              fill="url(#snow-drift-grad)"
              strokeWidth="0.6"
              className="stroke-slate-300/70 dark:stroke-transparent"
            />
            <path
              d="M372,8 C392,5 415,6 438,4 C462,2 484,5 508,3 C532,1 562,2 586,6 C593,7 596,9 594,10 C584,12 566,11 548,13 C530,15 516,10 496,11 C474,12 454,9 430,10 C408,11 388,9 372,8 Z"
              fill="url(#snow-drift-grad)"
              strokeWidth="0.7"
              className="stroke-slate-300/80 dark:stroke-transparent"
            />
          </svg>
        </div>
      )}

      {/* Kotak Composer Utama */}
      <div className="overflow-hidden rounded-2xl border border-violet-200/80 bg-[var(--bg-paper)] shadow-[0_10px_30px_-10px_rgba(109,40,217,0.14)] transition-shadow focus-within:border-[var(--accent)] focus-within:shadow-[0_12px_34px_-10px_rgba(109,40,217,0.22)] dark:border-[var(--border-paper)] dark:shadow-none dark:focus-within:shadow-none">
        {attachedImage && (
          <div className="px-4 pt-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-1.5 pr-2.5 text-xs">
              <Image
                src={attachedImage.previewUrl}
                alt={`Pratinjau ${attachedImage.name}`}
                width={36}
                height={36}
                unoptimized
                className="h-9 w-9 rounded-lg object-cover"
              />
              <span className="max-w-[180px] truncate font-medium text-[var(--ink-primary)]">
                {attachedImage.name}
              </span>
              <button
                type="button"
                onClick={() => setAttachedImage(null)}
                aria-label="Hapus lampiran foto"
                className="rounded p-1 text-[var(--ink-muted)] hover:text-red-500"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <div className="px-3 pt-4 pb-1.5 sm:px-4 sm:pt-4 sm:pb-2">
          <textarea
            ref={composerRef}
            rows={isEmptyState ? 2 : 1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder="Tanyakan materi sekolah atau tempel soal..."
            aria-label="Ketik pertanyaan atau pesan untuk StudyBuddy AI"
            className="max-h-40 min-h-[44px] w-full resize-none bg-transparent text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
        </div>

        {/* Baris Kontrol dalam Kotak Composer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 pb-2.5 pt-1 sm:px-3.5 sm:pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              role="switch"
              aria-checked={mode === 'sederhana'}
              onClick={() => setMode((m) => (m === 'sederhana' ? 'normal' : 'sederhana'))}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'sederhana'
                  ? 'border-violet-300 bg-violet-100/80 text-violet-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-600 dark:text-emerald-300" aria-hidden="true" />
              <span>Jelaskan Sederhana</span>
            </button>

            <div className="inline-flex rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-0.5">
              {ALLOWED_JENJANG.map((j) => (
                <button
                  key={j}
                  type="button"
                  onClick={() => setJenjang(j)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                    jenjang === j
                      ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-2xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {j}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImagePick}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              title="Unggah foto soal atau catatan"
              aria-label="Unggah foto soal"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)] disabled:opacity-50"
            >
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => sendMessage()}
              disabled={(!input.trim() && !attachedImage) || isLoading}
              aria-label="Kirim pesan"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-violet-600 text-white shadow-sm transition-all hover:from-violet-500 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-45 dark:from-zinc-100 dark:to-zinc-300 dark:text-zinc-900 dark:hover:from-white dark:hover:to-zinc-200"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div
      data-fullscreen-workspace={messages.length > 0 ? 'chatting' : 'empty'}
      className={`relative flex w-full flex-1 bg-[var(--bg-paper)] ${
        messages.length === 0
          ? 'min-h-0 lg:h-full lg:overflow-hidden'
          : 'min-h-0 flex-1 overflow-hidden'
      }`}
    >
      {/* SIDEBAR DESKTOP */}
      {sidebarOpen && (
        <aside
          aria-label="Daftar obrolan dan navigasi"
          className="hidden w-[268px] shrink-0 border-r border-[var(--border-paper)] xl:w-[284px] lg:block"
        >
          {sidebarContent(false)}
        </aside>
      )}

        {/* DRAWER SIDEBAR MOBILE */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
              onClick={() => setMobileSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 h-full w-[275px] max-w-[85vw] border-r border-[var(--border-paper)] bg-[var(--bg-paper-alt)] shadow-2xl">
              {sidebarContent(true)}
            </aside>
          </div>
        )}

        {/* KANVAS CHAT UTAMA */}
        <section
          aria-label="Ruang tanya AI bebas"
          className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--bg-paper)]"
        >
          <SnowfallBackground subtle={messages.length > 0} />

          {/* Top Bar Minimalis */}
          <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Buka bilah samping"
                  className="hidden rounded-lg p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)] lg:inline-flex"
                >
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Buka menu obrolan"
                className="inline-flex shrink-0 rounded-lg border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] lg:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="inline-flex min-w-0 items-center gap-1.5 rounded-xl border border-[var(--border-paper)]/80 bg-[var(--bg-paper-alt)] px-2 py-1">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-violet-400 to-violet-600 text-white dark:from-zinc-700 dark:to-zinc-800">
                  <StudyBuddyLogo className="h-3 w-3.5" />
                </span>
                <SubjectSelect
                  id="chat-mapel"
                  ariaLabel="Fokus mata pelajaran"
                  value={mapel}
                  options={ALLOWED_MAPEL.map((item) => ({
                    value: item,
                    label: item === 'Umum' ? 'StudyBuddy • Umum' : `StudyBuddy • ${item}`,
                  }))}
                  onChange={setMapel}
                  buttonClassName="h-6 max-w-[140px] sm:max-w-[230px] px-1 text-xs hover:text-[var(--accent-ink)]"
                  menuWidthClassName="min-w-[220px] sm:min-w-[240px]"
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportChat}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)] sm:px-3"
                >
                  {exported ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span className="hidden sm:inline">Tersimpan</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Ekspor chat</span>
                    </>
                  )}
                </button>
              )}

              <Link
                href="/belajar"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 sm:px-3"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sm:hidden">Belajar</span>
                <span className="hidden sm:inline">Ruang Belajar</span>
              </Link>
            </div>
          </header>

          {/* KONTEN UTAMA */}
          {messages.length === 0 ? (
            <div className="relative z-10 flex flex-1 flex-col overflow-y-auto px-3.5 pb-3 pt-4 sm:items-center sm:justify-center sm:px-8 sm:pb-5">
              <div className="my-auto flex w-full max-w-3xl flex-col items-center py-2 sm:my-0 sm:py-0">
                {/* Bola Bercahaya */}
                <div
                  aria-hidden="true"
                  className="ai-glow-orb mb-4 h-14 w-14 rounded-full sm:mb-5 sm:h-20 sm:w-20"
                />

                <p className="text-center font-heading text-base font-semibold text-violet-400 dark:text-[var(--ink-muted)] sm:text-xl">
                  Halo, {firstName}
                </p>
                <h1 className="mt-0.5 text-center font-heading text-xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
                  Mau belajar materi apa hari ini?
                </h1>

                {/* 3 Label Statis Fungsi StudyBuddy (di atas textbox) */}
                <div className="mt-5 grid w-full grid-cols-1 gap-2 sm:mt-6 sm:grid-cols-3 sm:gap-2.5">
                  {CAPABILITY_LABELS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 rounded-2xl border border-[var(--border-paper)]/85 bg-[var(--bg-paper-alt)]/75 p-3 text-left backdrop-blur-[2px] sm:block sm:p-3.5"
                      >
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-paper)] text-[var(--ink-muted)] ring-1 ring-[var(--border-paper)]/70 sm:mb-2 sm:mt-0">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--ink-primary)]">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Textbox di bagian bawah */}
              <div className="mt-3 w-full max-w-3xl shrink-0 sm:mt-5">
                {composerBox(true)}
                <p className="mt-2.5 text-center text-[11px] text-[var(--ink-muted)]">
                  Tanya AI Bebas untuk pelajar SMP &amp; SMA · Jangan kirim data pribadi seperti NIK atau kata sandi.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="relative z-10 flex-1 overflow-y-auto px-3 py-3.5 sm:px-6 sm:py-4">
                <div className="mx-auto max-w-3xl space-y-4 sm:space-y-5">
                  {messages.map((msg, idx) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={idx}
                        className={`flex items-start gap-2.5 sm:gap-3 ${
                          isUser ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        {!isUser && (
                          <span className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-violet-600 text-white shadow-2xs dark:from-zinc-700 dark:to-zinc-800 sm:flex">
                            <StudyBuddyLogo className="h-4 w-4.5" />
                          </span>
                        )}

                        <div
                          className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 sm:max-w-[82%] sm:px-4 sm:py-3 ${
                            isUser
                              ? 'bg-slate-900 text-white dark:bg-zinc-200 dark:text-zinc-900'
                              : 'border border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/70 text-[var(--ink-primary)]'
                          }`}
                        >
                          {msg.hasImage && msg.imageName && (
                            <div className="mb-2 space-y-1.5">
                              {(imagePreviews[`${activeSession?.id}:${idx}`] || msg.thumbUrl) && (
                                <Image
                                  src={imagePreviews[`${activeSession?.id}:${idx}`] || msg.thumbUrl}
                                  alt={`Lampiran ${msg.imageName}`}
                                  width={220}
                                  height={160}
                                  unoptimized
                                  className="max-h-40 w-auto rounded-xl object-cover"
                                />
                              )}
                              <p className="inline-flex items-center gap-1 rounded-md bg-black/15 px-2 py-0.5 text-[11px] font-medium">
                                <ImagePlus className="h-3 w-3" aria-hidden="true" />
                                <span>Foto: {msg.imageName}</span>
                              </p>
                            </div>
                          )}

                          {isUser ? (
                            <p className="whitespace-pre-wrap text-sm leading-relaxed">
                              {msg.text}
                            </p>
                          ) : (
                            <div className="space-y-2">
                              <ChatMessageContent text={msg.text} />
                              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                                {msg.text.trim().length >= 80 &&
                                  validateNoteInput(msg.text).valid && (
                                    <button
                                      type="button"
                                      onClick={() => handleSendToStudySpace(msg.text)}
                                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft)]"
                                    >
                                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                                      <span>Jadikan Ringkasan &amp; Kuis</span>
                                    </button>
                                  )}
                                <button
                                  type="button"
                                  onClick={() => handleCopyReply(msg.text, idx)}
                                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
                                >
                                  {copiedIdx === idx ? (
                                    <>
                                      <Check
                                        className="h-3 w-3 text-emerald-600"
                                        aria-hidden="true"
                                      />
                                      <span>Tersalin</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" aria-hidden="true" />
                                      <span>Salin</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        {isUser && (
                          <span className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-muted)] text-[var(--ink-primary)] sm:flex">
                            <User className="h-4 w-4" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {isLoading && (
                    <div className="flex items-start gap-2.5 sm:gap-3">
                      <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-violet-600 text-white dark:from-zinc-700 dark:to-zinc-800 sm:flex">
                        <StudyBuddyLogo className="h-4 w-4.5 animate-pulse" />
                      </span>
                      <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-4 py-3 text-xs font-medium text-[var(--ink-muted)]">
                        StudyBuddy AI sedang berpikir…
                      </div>
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--danger-border)]/50 bg-[var(--danger-bg)] px-4 py-3 text-xs font-medium text-[var(--danger-ink)]"
                    >
                      <span>{error}</span>
                      {messages.length > 0 && messages[messages.length - 1].role === 'user' && (
                        <button
                          type="button"
                          onClick={handleRetryLast}
                          className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-paper)] px-2.5 py-1 text-xs font-bold text-[var(--ink-primary)]"
                        >
                          <RefreshCw className="h-3 w-3" aria-hidden="true" />
                          <span>Coba lagi</span>
                        </button>
                      )}
                    </div>
                  )}

                  <div ref={bottomRef} />
                </div>
              </div>

              <div className="relative z-10 shrink-0 border-t border-[var(--border-paper)]/70 bg-[var(--bg-paper)]/90 px-2.5 pb-2.5 pt-2 backdrop-blur-xs sm:px-6 sm:pb-4 sm:pt-3">
                <div className="mx-auto max-w-3xl">
                  {composerBox(false)}
                </div>
              </div>
            </>
          )}
        </section>
    </div>
  );
}
