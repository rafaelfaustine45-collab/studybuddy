'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Award,
  BookOpen,
  Check,
  Flame,
  History,
  LogIn,
  LogOut,
  Moon,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { useStudyTools } from '@/components/StudyToolsProvider';
import {
  DEFAULT_LOCAL_PROFILE,
  DEFAULT_PREFERENCES,
  getEffectiveProfile,
  readStoredPreferences,
  readStoredProfile,
  saveStoredPreferences,
  saveStoredProfile,
  splitFullName,
  subscribePreferences,
  subscribeProfile,
} from '@/lib/profile';
import {
  DEFAULT_PROGRESS,
  STUDY_BADGES,
  getLevelInfo,
  readStoredProgress,
  subscribeProgress,
} from '@/lib/gamification';

function resizeAvatarToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        try {
          const maxSide = 256;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas tidak tersedia'));
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error('Gagal memuat gambar'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Gagal membaca berkas'));
    reader.readAsDataURL(file);
  });
}

export default function AccountWorkspace() {
  const router = useRouter();
  const { theme, setTheme, user, authLoading, signInWithGoogle, signOut, setAuthNotice } = useApp();
  const { progress, soundEnabled, toggleSound } = useStudyTools();

  const localProfile = useSyncExternalStore(
    subscribeProfile,
    readStoredProfile,
    () => DEFAULT_LOCAL_PROFILE
  );
  const preferences = useSyncExternalStore(
    subscribePreferences,
    readStoredPreferences,
    () => DEFAULT_PREFERENCES
  );
  const liveProgress = useSyncExternalStore(
    subscribeProgress,
    readStoredProgress,
    () => DEFAULT_PROGRESS
  );

  const [activeSection, setActiveSection] = useState('profile');
  const [serverProfile, setServerProfile] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const [historySummary, setHistorySummary] = useState(null);
  const [confirmClearChats, setConfirmClearChats] = useState(false);
  const [confirmResetProgress, setConfirmResetProgress] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    fetch('/api/account')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload?.profile) return;
        setServerProfile(payload.profile);
      })
      .catch(() => null);

    fetch('/api/history')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload) return;
        const list = Array.isArray(payload.items) ? payload.items : [];
        const scored = list.filter((it) => it.skor_terakhir && it.skor_terakhir.total > 0);
        const avgPct = scored.length
          ? Math.round(
              scored.reduce(
                (sum, it) => sum + (it.skor_terakhir.skor / it.skor_terakhir.total) * 100,
                0
              ) / scored.length
            )
          : null;
        setHistorySummary({
          total: payload.total || list.length,
          maxItems: payload.maxItems || 50,
          avgPct,
          recent: list.slice(0, 3),
        });
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, [user]);

  const effective = useMemo(
    () => getEffectiveProfile(user, localProfile),
    [user, localProfile]
  );

  const baseNameParts = useMemo(() => {
    const sourceName =
      [localProfile.firstName, localProfile.lastName].filter(Boolean).join(' ') ||
      serverProfile?.nama ||
      effective.displayName;
    return splitFullName(sourceName);
  }, [localProfile.firstName, localProfile.lastName, serverProfile?.nama, effective.displayName]);

  const baseAvatar = useMemo(() => {
    if (localProfile.avatarRemoved) return '';
    return localProfile.avatarUrl || serverProfile?.foto_url || effective.avatarUrl || '';
  }, [localProfile.avatarRemoved, localProfile.avatarUrl, serverProfile?.foto_url, effective.avatarUrl]);

  const formFirstName = draft?.firstName ?? baseNameParts.firstName;
  const formLastName = draft?.lastName ?? baseNameParts.lastName;
  const formAvatar = draft !== null && 'avatarUrl' in draft ? draft.avatarUrl : baseAvatar;
  const formAvatarRemoved =
    draft !== null && 'avatarRemoved' in draft
      ? draft.avatarRemoved
      : localProfile.avatarRemoved;

  const isDirty = draft !== null;
  const currentProgress = liveProgress || progress;
  const levelInfo = getLevelInfo(currentProgress.exp);

  const accountSections = useMemo(
    () => [
      { id: 'profile', label: 'Profil', icon: User },
      { id: 'preferences', label: 'Preferensi', icon: SlidersHorizontal },
      { id: 'progress', label: 'Progres & Lencana', icon: Award },
    ],
    []
  );

  const workspaceSections = useMemo(() => {
    const list = [];
    if (user) {
      list.push({ id: 'history', label: 'Riwayat Materi', icon: History });
    }
    list.push({ id: 'privacy', label: 'Data & Privasi', icon: ShieldCheck });
    return list;
  }, [user]);

  const allSections = useMemo(
    () => [...accountSections, ...workspaceSections],
    [accountSections, workspaceSections]
  );

  const currentSection = allSections.some((s) => s.id === activeSection)
    ? activeSection
    : 'profile';

  function updateDraft(patch) {
    setStatusMsg(null);
    setDraft((prev) => ({
      firstName: prev?.firstName ?? baseNameParts.firstName,
      lastName: prev?.lastName ?? baseNameParts.lastName,
      avatarUrl: prev && 'avatarUrl' in prev ? prev.avatarUrl : baseAvatar,
      avatarRemoved:
        prev && 'avatarRemoved' in prev ? prev.avatarRemoved : localProfile.avatarRemoved,
      ...patch,
    }));
  }

  async function handleAvatarPick(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStatusMsg(null);

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setStatusMsg({ type: 'error', text: 'Foto harus berformat PNG, JPG, atau WebP.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setStatusMsg({ type: 'error', text: 'Ukuran file foto maksimal 5 MB.' });
      return;
    }

    try {
      const dataUrl = await resizeAvatarToDataUrl(file);
      updateDraft({ avatarUrl: dataUrl, avatarRemoved: false });
    } catch {
      setStatusMsg({ type: 'error', text: 'Gagal memproses foto profil.' });
    }
  }

  function handleRemoveAvatar() {
    updateDraft({ avatarUrl: '', avatarRemoved: true });
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    const first = formFirstName.trim();
    const last = formLastName.trim();
    const fullName = [first, last].filter(Boolean).join(' ');

    if (!fullName) {
      setStatusMsg({ type: 'error', text: 'Nama depan tidak boleh kosong.' });
      return;
    }

    setSaving(true);
    setStatusMsg(null);

    try {
      saveStoredProfile({
        firstName: first,
        lastName: last,
        avatarUrl: formAvatarRemoved ? '' : formAvatar,
        avatarRemoved: Boolean(formAvatarRemoved),
      });

      if (user) {
        const res = await fetch('/api/account', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nama: fullName,
            foto_url: formAvatarRemoved ? '' : formAvatar,
          }),
        });
        const payload = await res.json().catch(() => null);
        if (!res.ok) {
          setStatusMsg({
            type: 'error',
            text: payload?.error?.pesan || 'Gagal menyimpan profil ke akun.',
          });
          return;
        }
        setServerProfile((prev) => ({
          ...(prev || {}),
          nama: fullName,
          foto_url: formAvatarRemoved ? '' : formAvatar,
        }));
      }

      setDraft(null);
      setStatusMsg({ type: 'success', text: 'Perubahan profil berhasil disimpan.' });
    } catch {
      setStatusMsg({ type: 'error', text: 'Terjadi gangguan saat menyimpan profil.' });
    } finally {
      setSaving(false);
    }
  }

  function handleClearLocalChats() {
    try {
      window.localStorage.removeItem('studybuddy-free-chats-v1');
      window.dispatchEvent(new Event('studybuddy-chats-change'));
      setConfirmClearChats(false);
      setStatusMsg({ type: 'success', text: 'Riwayat obrolan lokal berhasil dibersihkan.' });
    } catch {
      setStatusMsg({ type: 'error', text: 'Gagal membersihkan obrolan lokal.' });
    }
  }

  function handleResetLocalProgress() {
    try {
      window.localStorage.removeItem('studybuddy-progress-v1');
      window.dispatchEvent(new Event('studybuddy-progress-change'));
      setConfirmResetProgress(false);
      setStatusMsg({ type: 'success', text: 'Progres EXP & lencana lokal berhasil direset.' });
    } catch {
      setStatusMsg({ type: 'error', text: 'Gagal mereset progres lokal.' });
    }
  }

  async function handleDeleteCloudAccount() {
    if (!user) return;
    setDeletingAccount(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/account', { method: 'DELETE' });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        setStatusMsg({
          type: 'error',
          text: payload?.error?.pesan || 'Gagal menghapus data akun.',
        });
        return;
      }
      await signOut();
      setAuthNotice('Seluruh data riwayat dan profil akunmu berhasil dihapus.');
      router.push('/');
    } catch {
      setStatusMsg({ type: 'error', text: 'Koneksi bermasalah saat menghapus akun.' });
    } finally {
      setDeletingAccount(false);
      setConfirmDeleteAccount(false);
    }
  }

  const sidebarAvatar = formAvatarRemoved ? '' : formAvatar;
  const sidebarName = [formFirstName, formLastName].filter(Boolean).join(' ') || effective.displayName;
  const sidebarInitial = sidebarName.charAt(0).toUpperCase() || 'P';

  return (
    <div
      data-fullscreen-workspace="empty"
      className="flex min-h-0 w-full flex-1 flex-col bg-[var(--bg-paper)] lg:h-full lg:overflow-hidden"
    >
      <div className="flex min-h-0 w-full flex-1 flex-col lg:flex-row">
        {/* HEADER MOBILE + TAB NAVIGASI HORIZONTAL */}
        <div className="border-b border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-4 pb-3 pt-4 lg:hidden">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {sidebarAvatar ? (
                <Image
                  src={sidebarAvatar}
                  alt={sidebarName}
                  width={40}
                  height={40}
                  unoptimized
                  className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-[var(--border-paper)]"
                />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-extrabold text-white">
                  {sidebarInitial}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate font-heading text-sm font-extrabold text-[var(--ink-primary)]">
                  {sidebarName}
                </p>
                <p className="truncate text-[11px] text-[var(--ink-muted)]">
                  {user ? user.email : 'Mode Tamu · Pengaturan Lokal'}
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--accent-ink)]">
              Lv.{levelInfo.level}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Menu pengaturan akun"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {allSections.map((sec) => {
              const Icon = sec.icon;
              const active = currentSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveSection(sec.id);
                    setStatusMsg(null);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-2xs ring-1 ring-[var(--border-paper)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SIDEBAR KIRI (Desktop) */}
          <aside
            aria-label="Menu akun"
            className="hidden w-[272px] shrink-0 border-r border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/75 p-5 xl:w-[290px] lg:flex lg:flex-col lg:overflow-y-auto"
          >
            <div className="mb-5 flex items-center gap-3 px-2 pt-1">
              {sidebarAvatar ? (
                <Image
                  src={sidebarAvatar}
                  alt={sidebarName}
                  width={38}
                  height={38}
                  unoptimized
                  className="h-9.5 w-9.5 shrink-0 rounded-full object-cover ring-1 ring-[var(--border-paper)]"
                />
              ) : (
                <span className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-extrabold text-white">
                  {sidebarInitial}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[var(--ink-primary)]">
                  {sidebarName}
                </p>
                <p className="truncate text-[11px] text-[var(--ink-muted)]">
                  {user ? 'Akun Google' : 'Mode Tamu'}
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <p className="mb-1.5 px-2.5 text-[11px] font-semibold text-[var(--ink-muted)]">
                  Akun Kamu
                </p>
                <nav className="space-y-0.5">
                  {accountSections.map((sec) => {
                    const Icon = sec.icon;
                    const active = currentSection === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => {
                          setActiveSection(sec.id);
                          setStatusMsg(null);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-2xs ring-1 ring-[var(--border-paper)]'
                            : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                        <span>{sec.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div>
                <p className="mb-1.5 px-2.5 text-[11px] font-semibold text-[var(--ink-muted)]">
                  Ruang Belajar
                </p>
                <nav className="space-y-0.5">
                  {workspaceSections.map((sec) => {
                    const Icon = sec.icon;
                    const active = currentSection === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => {
                          setActiveSection(sec.id);
                          setStatusMsg(null);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-2xs ring-1 ring-[var(--border-paper)]'
                            : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                        <span>{sec.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </aside>

          {/* KONTEN UTAMA KANAN */}
          <section className="flex min-w-0 flex-1 flex-col p-5 sm:p-8 lg:overflow-y-auto lg:p-10">
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col">
            <div className="mb-6 flex items-center justify-between gap-3 border-b border-[var(--border-paper)] pb-4">
              <h1 className="font-heading text-xl font-extrabold text-[var(--ink-primary)] sm:text-2xl">
                {allSections.find((s) => s.id === currentSection)?.label || 'Akun'}
              </h1>

              {!authLoading && !user && (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Masuk Google</span>
                </button>
              )}
            </div>

            {statusMsg && (
              <div
                role="status"
                className={`mb-5 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                  statusMsg.type === 'error'
                    ? 'border-[var(--danger-border)]/50 bg-[var(--danger-bg)] text-[var(--danger-ink)]'
                    : 'border-[var(--success-border)]/50 bg-[var(--success-bg)] text-[var(--success-ink)]'
                }`}
              >
                {statusMsg.type === 'success' && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                <span>{statusMsg.text}</span>
              </div>
            )}

            {/* TAB 1: PROFIL */}
            {currentSection === 'profile' && (
              <form onSubmit={handleSaveProfile} className="flex flex-1 flex-col justify-between gap-6">
                <div className="space-y-6">
                  {/* Foto Profil */}
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    {sidebarAvatar ? (
                      <Image
                        src={sidebarAvatar}
                        alt={sidebarName}
                        width={68}
                        height={68}
                        unoptimized
                        className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-[var(--border-paper)] sm:h-[68px] sm:w-[68px]"
                      />
                    ) : (
                      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xl font-extrabold text-white sm:h-[68px] sm:w-[68px]">
                        {sidebarInitial}
                      </span>
                    )}

                    <div className="space-y-2">
                      <p className="text-xs font-bold text-[var(--ink-primary)]">
                        Foto Profil
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleAvatarPick}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
                        >
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Unggah Foto</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveAvatar}
                          disabled={!sidebarAvatar}
                          className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          Hapus
                        </button>
                      </div>
                      <p className="text-[11px] text-[var(--ink-muted)]">
                        Mendukung PNG, JPG, dan WebP maksimal 5 MB.
                      </p>
                    </div>
                  </div>

                  {/* Nama Depan & Nama Belakang */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="akun-first-name"
                        className="mb-1.5 block text-xs font-bold text-[var(--ink-primary)]"
                      >
                        Nama Depan
                      </label>
                      <input
                        id="akun-first-name"
                        type="text"
                        maxLength={40}
                        value={formFirstName}
                        onChange={(e) => updateDraft({ firstName: e.target.value })}
                        placeholder="Masukkan nama depan"
                        className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/60 px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-paper)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="akun-last-name"
                        className="mb-1.5 block text-xs font-bold text-[var(--ink-primary)]"
                      >
                        Nama Belakang
                      </label>
                      <input
                        id="akun-last-name"
                        type="text"
                        maxLength={40}
                        value={formLastName}
                        onChange={(e) => updateDraft({ lastName: e.target.value })}
                        placeholder="Opsional"
                        className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/60 px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-paper)] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="akun-email"
                      className="mb-1.5 block text-xs font-bold text-[var(--ink-primary)]"
                    >
                      Email
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        id="akun-email"
                        type="text"
                        readOnly
                        value={user?.email || 'Mode Tamu (belum terhubung ke email)'}
                        className="w-full flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/60 px-3.5 py-2.5 text-sm text-[var(--ink-secondary)] focus:outline-none"
                      />
                      {user ? (
                        <span className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink-primary)]">
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                          <span>Terhubung Google</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={signInWithGoogle}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)]"
                        >
                          <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hubungkan Google</span>
                        </button>
                      )}
                    </div>
                    <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
                      Digunakan untuk masuk dan menyinkronkan riwayat materi belajarmu.
                    </p>
                  </div>

                  {/* Akses & Sesi */}
                  <div className="flex flex-col gap-3 border-t border-[var(--border-paper)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-bold text-[var(--ink-primary)]">
                        Autentikasi &amp; Sesi
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                        {user
                          ? 'Masuk menggunakan Google OAuth tanpa kata sandi terpisah.'
                          : 'Masuk dengan Google agar riwayat belajar tersimpan di akunmu.'}
                      </p>
                    </div>

                    {user ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await signOut();
                          router.push('/');
                        }}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)]"
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Keluar Akun</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={signInWithGoogle}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)]"
                      >
                        <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Masuk dengan Google</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Tombol Simpan / Batal */}
                <div className="flex flex-col-reverse gap-2 border-t border-[var(--border-paper)] pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={!isDirty || saving}
                    onClick={() => {
                      setDraft(null);
                      setStatusMsg(null);
                    }}
                    className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-5 py-2.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={!isDirty || saving}
                    className="rounded-xl bg-[var(--accent)] px-6 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 2: PREFERENSI */}
            {currentSection === 'preferences' && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold text-[var(--ink-primary)]">
                    Tema Tampilan
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    Pilih tampilan yang paling nyaman untuk membaca materi.
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                        theme !== 'dark'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                          : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
                      }`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-paper)] text-amber-500 ring-1 ring-[var(--border-paper)]">
                        <Sun className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[var(--ink-primary)]">Mode Siang</p>
                        <p className="text-[11px] text-[var(--ink-muted)]">Kertas cerah</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                        theme === 'dark'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                          : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
                      }`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-paper)] text-[var(--ink-primary)] ring-1 ring-[var(--border-paper)]">
                        <Moon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[var(--ink-primary)]">Mode Malam</p>
                        <p className="text-[11px] text-[var(--ink-muted)]">Nyaman di gelap</p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-paper)] pt-5 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-bold text-[var(--ink-primary)]">
                      Jenjang Belajar Default
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {['SMP', 'SMA'].map((j) => (
                        <button
                          key={j}
                          type="button"
                          onClick={() =>
                            saveStoredPreferences({ ...preferences, defaultJenjang: j })
                          }
                          className={`rounded-xl border py-2.5 text-xs font-bold transition-colors ${
                            preferences.defaultJenjang === j
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                              : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
                          }`}
                        >
                          {j}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-bold text-[var(--ink-primary)]">
                      Gaya Bahasa AI Default
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { value: 'normal', label: 'Normal' },
                        { value: 'sederhana', label: 'Mode 10 Thn' },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            saveStoredPreferences({ ...preferences, defaultMode: opt.value })
                          }
                          className={`rounded-xl border py-2.5 text-xs font-bold transition-colors ${
                            preferences.defaultMode === opt.value
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                              : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-[var(--border-paper)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold text-[var(--ink-primary)]">
                      Suara Alarm Timer Fokus
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      Bunyikan nada lembut saat sesi Pomodoro selesai.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={soundEnabled}
                    onClick={toggleSound}
                    className={`inline-flex items-center gap-2 self-start rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                      soundEnabled
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {soundEnabled ? (
                      <>
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                        <span>Aktif</span>
                      </>
                    ) : (
                      <>
                        <VolumeX className="h-4 w-4" aria-hidden="true" />
                        <span>Senyap</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: PROGRES & LENCANA */}
            {currentSection === 'progress' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-ink)]">
                        Level {levelInfo.level} · {levelInfo.title}
                      </p>
                      <p className="mt-1 font-heading text-xl font-extrabold text-[var(--ink-primary)]">
                        {currentProgress.exp} EXP
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-xl bg-[var(--stabilo)] px-3 py-1.5 text-xs font-extrabold text-[var(--stabilo-ink)]">
                        <Flame className="h-3.5 w-3.5 text-orange-600" aria-hidden="true" />
                        {currentProgress.streakDays || 0} Hari Streak
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all"
                      style={{ width: `${levelInfo.pct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
                    {levelInfo.remainingToNext > 0
                      ? `${levelInfo.remainingToNext} EXP lagi menuju Level ${levelInfo.level + 1}`
                      : 'Level puncak tercapai!'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: 'Catatan', value: currentProgress.stats.notesGenerated },
                    { label: 'Kuis Selesai', value: currentProgress.stats.quizzesCompleted },
                    { label: 'Kartu Hafal', value: currentProgress.stats.cardsMastered },
                    { label: 'Menit Fokus', value: currentProgress.stats.focusMinutes },
                  ].map((st) => (
                    <div
                      key={st.label}
                      className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/60 p-3.5"
                    >
                      <p className="font-heading text-xl font-extrabold text-[var(--ink-primary)]">
                        {st.value}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{st.label}</p>
                    </div>
                  ))}
                </div>

                <div>
                  <p className="mb-3 text-xs font-bold text-[var(--ink-primary)]">
                    Koleksi Lencana ({currentProgress.unlockedBadges.length}/{STUDY_BADGES.length})
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {STUDY_BADGES.map((badge) => {
                      const unlocked = currentProgress.unlockedBadges.includes(badge.id);
                      return (
                        <div
                          key={badge.id}
                          className={`flex items-start gap-3 rounded-2xl border p-3 ${
                            unlocked
                              ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)]/45'
                              : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/40 opacity-65'
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                              unlocked
                                ? 'bg-[var(--accent)] text-white'
                                : 'bg-[var(--bg-muted)] text-[var(--ink-muted)]'
                            }`}
                          >
                            <Award className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[var(--ink-primary)]">
                              {badge.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                              {badge.requirement}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: RIWAYAT MATERI (hanya saat login) */}
            {currentSection === 'history' && user && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                      Materi Tersimpan
                    </p>
                    <p className="mt-1 font-heading text-2xl font-extrabold text-[var(--ink-primary)]">
                      {historySummary ? `${historySummary.total} / ${historySummary.maxItems}` : '—'}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                      Rata-rata Skor Kuis
                    </p>
                    <p className="mt-1 font-heading text-2xl font-extrabold text-[var(--ink-primary)]">
                      {historySummary?.avgPct !== null && historySummary?.avgPct !== undefined
                        ? `${historySummary.avgPct}%`
                        : '—'}
                    </p>
                  </div>
                </div>

                {historySummary?.recent?.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[var(--ink-primary)]">
                      Terakhir Dipelajari
                    </p>
                    <div className="space-y-2">
                      {historySummary.recent.map((item) => (
                        <Link
                          key={item.id}
                          href={`/riwayat/${item.id}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/60 px-3.5 py-2.5 transition-colors hover:bg-[var(--bg-muted)]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[var(--ink-primary)]">
                              {item.judul}
                            </p>
                            <p className="text-[11px] text-[var(--ink-muted)]">
                              {item.mapel} · {item.jenjang}
                            </p>
                          </div>
                          <BookOpen className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Link
                    href="/riwayat"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    <History className="h-4 w-4" aria-hidden="true" />
                    <span>Buka Semua Riwayat</span>
                  </Link>
                  <Link
                    href="/belajar"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]"
                  >
                    <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Buat Bahan Belajar</span>
                  </Link>
                </div>
              </div>
            )}

            {/* TAB 5: DATA & PRIVASI */}
            {currentSection === 'privacy' && (
              <div className="space-y-5">
                <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold text-[var(--ink-primary)]">
                      Bersihkan Riwayat Tanya AI Lokal
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      Menghapus seluruh percakapan Tanya AI yang tersimpan di browser ini.
                    </p>
                  </div>
                  {confirmClearChats ? (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={handleClearLocalChats}
                        className="rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700"
                      >
                        Ya, Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearChats(false)}
                        className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-secondary)]"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearChats(true)}
                      className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] sm:self-auto"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Bersihkan Chat</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)]/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold text-[var(--ink-primary)]">
                      Reset Progres &amp; Lencana Lokal
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      Mengembalikan EXP, streak, dan koleksi lencana di browser ke awal.
                    </p>
                  </div>
                  {confirmResetProgress ? (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetLocalProgress}
                        className="rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700"
                      >
                        Ya, Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetProgress(false)}
                        className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-secondary)]"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmResetProgress(true)}
                      className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] sm:self-auto"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset Progres</span>
                    </button>
                  )}
                </div>

                {user && (
                  <div className="flex flex-col gap-3 rounded-2xl border border-[var(--danger-border)]/40 bg-[var(--danger-bg)]/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-bold text-[var(--danger-ink)]">
                        Hapus Akun &amp; Riwayat Cloud
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--danger-ink)]/85">
                        Menghapus permanen profil, materi tersimpan, dan skor kuis dari server.
                      </p>
                    </div>
                    {confirmDeleteAccount ? (
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          disabled={deletingAccount}
                          onClick={handleDeleteCloudAccount}
                          className="rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          {deletingAccount ? 'Menghapus...' : 'Hapus Permanen'}
                        </button>
                        <button
                          type="button"
                          disabled={deletingAccount}
                          onClick={() => setConfirmDeleteAccount(false)}
                          className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteAccount(true)}
                        className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[var(--danger-border)]/50 bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-bold text-[var(--danger-ink)] hover:bg-red-600 hover:text-white sm:self-auto"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus Akun</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            </div>
          </section>
        </div>
      </div>
  );
}
