'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Check,
  Copy,
  ImagePlus,
  MessageSquarePlus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import ChatMessageContent from '@/components/ChatMessageContent';
import StudyBuddyLogo from '@/components/StudyBuddyLogo';
import SubjectSelect from '@/components/SubjectSelect';
import { ALLOWED_JENJANG, ALLOWED_MAPEL, validateNoteInput } from '@/lib/validation';
import { recordStudyAction } from '@/lib/gamification';

const STORAGE_KEY = 'studybuddy-free-chats-v1';
const STORAGE_EVENT = 'studybuddy-chats-change';
const EMPTY_SESSIONS = [];
let cachedRaw = null;
let cachedParsed = EMPTY_SESSIONS;

const STARTER_PROMPTS = [
  {
    title: 'Jelaskan konsep sulit',
    prompt: 'Jelaskan Hukum Newton I, II, dan III pakai contoh kehidupan sehari-hari yang gampang diingat!',
  },
  {
    title: 'Bantu kerjakan soal PR',
    prompt: 'Bantu aku memahami cara menyelesaikan soal persamaan kuadrat x² - 5x + 6 = 0 langkah demi langkah.',
  },
  {
    title: 'Buat jadwal belajar',
    prompt: 'Minggu depan aku ada ulangan IPA, Matematika, dan Bahasa Indonesia. Buatkan jadwal belajar 5 hari yang santai tapi efektif.',
  },
  {
    title: 'Ngobrol & tanya bebas',
    prompt: 'Kenapa langit terlihat berwarna biru di siang hari dan jingga saat matahari terbenam?',
  },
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

export default function FreeChatWorkspace() {
  const router = useRouter();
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
  const [attachedImage, setAttachedImage] = useState(null);
  const [imagePreviews, setImagePreviews] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(-1);
  const [showMobileHistory, setShowMobileHistory] = useState(false);

  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);
  const composerRef = useRef(null);

  useEffect(() => {
    const el = composerRef.current;
    if (!el) return;
    el.style.height = '';
    if (input) {
      el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
    }
  }, [input]);

  // Buka halaman chat selalu dalam keadaan kosong baru; obrolan lama tetap ada di sidebar riwayat
  const activeSession = selectedSessionId
    ? sessions.find((s) => s.id === selectedSessionId) || null
    : null;

  const messages = activeSession?.messages || [];

  useEffect(() => {
    if (messages.length > 0 || isLoading) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, isLoading]);

  function handleNewChat() {
    setSelectedSessionId('');
    setInput('');
    setAttachedImage(null);
    setError('');
    setShowMobileHistory(false);
  }

  function handleSelectSession(id) {
    setSelectedSessionId(id);
    setError('');
    setShowMobileHistory(false);
  }

  function handleDeleteSession(id) {
    const next = sessions.filter((s) => s.id !== id);
    writeSessions(next);
    if (activeSession?.id === id) {
      setSelectedSessionId('');
    }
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

      // Kompres otomatis jika ukuran file > 1,8 MB agar cepat dan aman di server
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

  return (
    <div className="page-shell py-2.5 sm:py-3.5">
      <div className="grid grid-cols-1 gap-4 lg:h-[calc(100dvh-5.95rem)] lg:grid-cols-12 lg:gap-5">
        {/* SIDEBAR OBROLAN (Desktop) */}
        <aside
          aria-label="Daftar obrolan"
          className="hidden lg:col-span-3 lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:gap-3"
        >
          <button
            type="button"
            onClick={handleNewChat}
            className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            <span>Obrolan Baru</span>
          </button>

          <div className="studio-card flex min-h-0 flex-1 flex-col space-y-2 rounded-2xl p-3">
            <p className="shrink-0 px-2 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Riwayat Obrolan Lokal
            </p>
            {sessions.length === 0 ? (
              <p className="px-2 py-3 text-xs text-[var(--ink-muted)]">
                Obrolanmu otomatis tersimpan di browser ini.
              </p>
            ) : (
              <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto">
                {sessions.map((s) => {
                  const isActive = activeSession?.id === s.id;
                  return (
                    <li
                      key={s.id}
                      className={`group flex items-center justify-between gap-1 rounded-xl px-2.5 py-2 text-xs transition-colors ${
                        isActive
                          ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-ink)]'
                          : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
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
                        className="rounded p-1 text-[var(--ink-muted)] opacity-60 hover:bg-black/5 hover:text-red-600 group-hover:opacity-100 dark:hover:bg-white/10"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="studio-card shrink-0 rounded-2xl p-4 text-xs">
            <p className="font-heading font-bold text-[var(--ink-primary)]">
              Punya catatan panjang?
            </p>
            <p className="mt-1 text-[var(--ink-muted)]">
              Buat ringkasan stabilo, 5 kuis, dan flashcard sekaligus di Ruang Belajar.
            </p>
            <Link
              href="/belajar"
              className="mt-2.5 inline-flex items-center gap-1 font-bold text-[var(--accent-ink)] hover:underline"
            >
              <span>Buka Ruang Belajar</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </aside>

        {/* AREA CHAT UTAMA */}
        <section
          aria-label="Ruang tanya AI bebas"
          className="studio-card flex h-[calc(100dvh-5.75rem)] min-h-[460px] flex-col overflow-hidden rounded-2xl lg:col-span-9 lg:h-full"
        >
          {/* Header Chat + Pengaturan Gaya AI (2 baris rapi) */}
          <div className="space-y-2.5 border-b border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-4 py-3 sm:px-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-2xs">
                  <StudyBuddyLogo className="h-6 w-7" />
                </span>
                <div>
                  <h1 className="font-heading text-base font-extrabold text-[var(--ink-primary)] sm:text-lg">
                    Tanya AI Bebas
                  </h1>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Tanya PR, materi sekolah, atau ngobrol apa saja
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 lg:hidden">
                <button
                  type="button"
                  onClick={handleNewChat}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-[11px] font-bold text-white"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Baru</span>
                </button>

                {sessions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowMobileHistory((p) => !p)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--ink-secondary)]"
                  >
                    <span>Riwayat ({sessions.length})</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SubjectSelect
                id="chat-mapel"
                ariaLabel="Fokus mata pelajaran"
                value={mapel}
                options={ALLOWED_MAPEL.map((item) => ({
                  value: item,
                  label: item === 'Umum' ? 'Topik Bebas' : item,
                }))}
                onChange={setMapel}
                buttonClassName="h-8 max-w-[175px] sm:max-w-[240px] border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 text-[11px] hover:bg-[var(--bg-muted)]"
                menuWidthClassName="min-w-[245px]"
              />

              <div className="inline-flex rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] p-0.5">
                {ALLOWED_JENJANG.map((j) => (
                  <button
                    key={j}
                    type="button"
                    onClick={() => setJenjang(j)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      jenjang === j
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {j}
                  </button>
                ))}
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={mode === 'sederhana'}
                onClick={() =>
                  setMode((m) => (m === 'sederhana' ? 'normal' : 'sederhana'))
                }
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  mode === 'sederhana'
                    ? 'border-[var(--stabilo-border)] bg-[var(--stabilo)] text-[var(--stabilo-ink)]'
                    : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                }`}
              >
                Mode 10 Thn
              </button>
            </div>
          </div>

          {/* Drawer Riwayat Chat Mobile */}
          {showMobileHistory && sessions.length > 0 && (
            <div className="border-b border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-3 lg:hidden">
              <p className="mb-2 text-[11px] font-bold text-[var(--ink-muted)]">
                Pilih obrolan tersimpan:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectSession(s.id)}
                      className="max-w-[180px] truncate font-medium text-[var(--ink-primary)]"
                    >
                      {s.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSession(s.id)}
                      aria-label="Hapus"
                      className="text-[var(--ink-muted)] hover:text-red-500"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Area Pesan */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
            {messages.length === 0 ? (
              <div className="mx-auto flex max-w-3xl flex-col items-center justify-center py-4 text-center sm:py-6">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-primary)] shadow-xs">
                  <StudyBuddyLogo className="h-8 w-10" />
                </div>
                <h2 className="font-heading text-xl font-extrabold text-[var(--ink-primary)] sm:text-2xl">
                  Halo! Mau tanya atau ngobrol soal apa?
                </h2>
                <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                  Tanya apa saja seperti ChatGPT — mulai dari penjelasan materi sekolah, langkah mengerjakan PR, ide tugas, sampai obrolan ringan. Bisa juga kirim foto soal!
                </p>

                <div className="mt-6 grid w-full grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
                  {STARTER_PROMPTS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => sendMessage(item.prompt)}
                      className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-3.5 transition-all hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/35"
                    >
                      <p className="font-heading text-xs font-bold text-[var(--accent-ink)]">
                        {item.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-secondary)]">
                        {item.prompt}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={idx}
                    className={`flex items-start gap-2.5 ${
                      isUser ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {!isUser && (
                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-2xs">
                        <StudyBuddyLogo className="h-4 w-5" />
                      </span>
                    )}

                    <div
                      className={`max-w-[90%] rounded-2xl px-4 py-3 sm:max-w-[82%] ${
                        isUser
                          ? 'bg-[var(--accent)] text-white'
                          : 'border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-primary)]'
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
                            {msg.text.trim().length >= 80 && validateNoteInput(msg.text).valid && (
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
                                  <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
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
                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-muted)] text-[var(--ink-primary)]">
                        <User className="h-4 w-4" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                );
              })
            )}

            {isLoading && (
              <div className="flex items-start gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)]">
                  <StudyBuddyLogo className="h-4 w-5 animate-pulse" />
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

          {/* Input Composer Bawah */}
          <div className="border-t border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-3 sm:p-4">
            {attachedImage && (
              <div className="mb-2.5 inline-flex items-center gap-2.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-1.5 pr-2.5 text-xs">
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
            )}

            <div className="flex items-end gap-2">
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
                title="Lampirkan foto soal atau catatan"
                aria-label="Lampirkan foto soal"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)] disabled:opacity-50"
              >
                <ImagePlus className="h-5 w-5" aria-hidden="true" />
              </button>

              <textarea
                ref={composerRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                placeholder="Tanya apa saja di sini..."
                aria-label="Ketik pertanyaan atau pesan untuk StudyBuddy AI"
                className="max-h-36 min-h-[44px] flex-1 resize-none overflow-y-auto rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm leading-5 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
              />

              <button
                type="button"
                onClick={() => sendMessage()}
                disabled={(!input.trim() && !attachedImage) || isLoading}
                aria-label="Kirim pesan"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Kirim</span>
              </button>
            </div>

            <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
              <span className="hidden sm:inline">Enter untuk kirim, Shift+Enter baris baru · </span>
              Jangan kirim data pribadi seperti NIK atau kata sandi.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
