'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Baby,
  Bug,
  Check,
  Code2,
  Copy,
  Eraser,
  MonitorPlay,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
} from 'lucide-react';
import ChatMessageContent from '@/components/ChatMessageContent';
import StudyBuddyLogo from '@/components/StudyBuddyLogo';
import SubjectSelect from '@/components/SubjectSelect';
import {
  CODE_LANGUAGES,
  CODE_TEMPLATES,
  buildSandboxSrcdoc,
} from '@/lib/code-templates';
import { recordStudyAction } from '@/lib/gamification';

const STORAGE_KEY = 'studybuddy-code-draft-v1';

const WEB_FILES = [
  { id: 'html', label: 'index.html' },
  { id: 'css', label: 'style.css' },
  { id: 'js', label: 'script.js' },
];

export default function CodeStudioWorkspace() {
  const defaultTemplate = CODE_TEMPLATES[0];

  const [language, setLanguage] = useState(defaultTemplate.language);
  const [templateId, setTemplateId] = useState(defaultTemplate.id);
  const [webFile, setWebFile] = useState('html');

  const [files, setFiles] = useState({
    html: defaultTemplate.html,
    css: defaultTemplate.css,
    js: defaultTemplate.js,
    python: CODE_TEMPLATES[3].python,
  });

  // Jalankan preview awal dengan template default
  const [runState, setRunState] = useState({
    runId: 1,
    srcdoc: buildSandboxSrcdoc({
      mode: defaultTemplate.language,
      html: defaultTemplate.html,
      css: defaultTemplate.css,
      js: defaultTemplate.js,
      runId: 1,
    }),
  });
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [rightTab, setRightTab] = useState('preview'); // 'preview' | 'ai'
  const [mobilePane, setMobilePane] = useState('editor'); // 'editor' | 'preview' | 'ai'

  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const [copied, setCopied] = useState(false);

  // State Mentor Coding AI
  const [aiMode, setAiMode] = useState('normal');
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const editorRef = useRef(null);
  const gutterRef = useRef(null);
  const iframeRef = useRef(null);
  const runIdRef = useRef(1);

  const activeFileKey = language === 'web' ? webFile : language;
  const activeCode = files[activeFileKey] || '';
  const isRunnable = language === 'web' || language === 'js';

  const lineCount = useMemo(() => Math.max(1, activeCode.split('\n').length), [activeCode]);

  // Pulihkan draf kode dari localStorage secara aman setelah hidrasi
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.files && typeof parsed.files === 'object') {
          const merged = { ...files, ...parsed.files };
          const restoredLang =
            parsed.language && CODE_LANGUAGES.some((l) => l.id === parsed.language)
              ? parsed.language
              : language;

          setFiles(merged);
          setLanguage(restoredLang);
          if (parsed.templateId) setTemplateId(parsed.templateId);

          if (restoredLang === 'python') {
            setRightTab('ai');
          } else {
            const nextId = runIdRef.current + 1;
            runIdRef.current = nextId;
            setRunState({
              runId: nextId,
              srcdoc: buildSandboxSrcdoc({
                mode: restoredLang,
                html: merged.html,
                css: merged.css,
                js: merged.js,
                runId: nextId,
              }),
            });
          }
        }
      } catch {
        // Abaikan draf rusak
      }
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Simpan draf otomatis ke localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ language, templateId, files })
      );
    } catch {
      // Abaikan jika penyimpanan penuh
    }
  }, [language, templateId, files]);

  // Terima log konsol secara aman dari iframe sandbox
  useEffect(() => {
    function onMessage(ev) {
      if (
        !ev.data ||
        ev.data.source !== 'studybuddy-sandbox' ||
        ev.data.runId !== runIdRef.current
      ) {
        return;
      }
      if (iframeRef.current && ev.source !== iframeRef.current.contentWindow) {
        return;
      }
      setConsoleLogs((prev) => [
        ...prev.slice(-49),
        { level: ev.data.level || 'log', text: String(ev.data.text || '') },
      ]);
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const handleRunCode = useCallback(
    (overrideLang, overrideFiles) => {
      const targetLang = overrideLang || language;
      const targetFiles = overrideFiles || files;
      if (targetLang !== 'web' && targetLang !== 'js') {
        setRightTab('ai');
        setMobilePane('ai');
        return;
      }
      const nextId = runIdRef.current + 1;
      runIdRef.current = nextId;
      setConsoleLogs([]);
      setRunState({
        runId: nextId,
        srcdoc: buildSandboxSrcdoc({
          mode: targetLang,
          html: targetFiles.html,
          css: targetFiles.css,
          js: targetFiles.js,
          runId: nextId,
        }),
      });
      setRightTab('preview');
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setMobilePane('preview');
      }
    },
    [language, files]
  );

  function handleLanguageChange(nextLang) {
    setLanguage(nextLang);
    if (nextLang === 'python') {
      setRightTab('ai');
      if (!files[nextLang]?.trim()) {
        const match = CODE_TEMPLATES.find((t) => t.language === nextLang);
        if (match) {
          setTemplateId(match.id);
          setFiles((prev) => ({ ...prev, [nextLang]: match[nextLang] || '' }));
        }
      }
    } else {
      handleRunCode(nextLang, files);
    }
  }

  function handleSelectTemplate(nextTemplateId) {
    const tpl = CODE_TEMPLATES.find((t) => t.id === nextTemplateId);
    if (!tpl) return;
    setTemplateId(tpl.id);
    setLanguage(tpl.language);
    setAiError('');
    setAiReply('');

    const nextFiles = {
      ...files,
      ...(tpl.language === 'web'
        ? { html: tpl.html, css: tpl.css, js: tpl.js }
        : { [tpl.language]: tpl[tpl.language] || '' }),
    };
    setFiles(nextFiles);

    if (tpl.language === 'web') {
      setWebFile('html');
      handleRunCode('web', nextFiles);
    } else if (tpl.language === 'js') {
      handleRunCode('js', nextFiles);
    } else {
      setRightTab('ai');
    }
  }

  function handleResetTemplate() {
    const tpl = CODE_TEMPLATES.find((t) => t.id === templateId) || CODE_TEMPLATES[0];
    handleSelectTemplate(tpl.id);
  }

  function updateCursorStats(el) {
    if (!el) return;
    const pos = el.selectionStart || 0;
    const slice = el.value.slice(0, pos);
    const lines = slice.split('\n');
    setCursorPos({
      line: lines.length,
      col: lines[lines.length - 1].length + 1,
    });
  }

  function handleEditorChange(e) {
    const val = e.target.value;
    setFiles((prev) => ({ ...prev, [activeFileKey]: val }));
    updateCursorStats(e.target);
  }

  function handleEditorKeyDown(e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = editorRef.current;
      if (!el) return;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const updated = `${activeCode.slice(0, start)}  ${activeCode.slice(end)}`;
      setFiles((prev) => ({ ...prev, [activeFileKey]: updated }));
      window.requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
        updateCursorStats(el);
      });
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRunCode();
    }
  }

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Abaikan jika clipboard ditolak
    }
  }

  function buildCombinedCodeForAi() {
    if (language === 'web') {
      return [
        '<!-- index.html -->',
        files.html,
        '',
        '/* style.css */',
        files.css,
        '',
        '// script.js',
        files.js,
      ].join('\n');
    }
    return activeCode;
  }

  async function askAiMentor(actionType, customPrompt = '') {
    const codeText = buildCombinedCodeForAi().trim();
    if (!codeText || aiLoading) return;

    setAiError('');
    setRightTab('ai');
    setMobilePane('ai');
    if (actionType === 'custom') setAiQuestion('');

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setAiError('Tidak ada koneksi internet untuk menghubungi Mentor AI.');
      return;
    }

    setAiLoading(true);
    try {
      const consoleSummary = consoleLogs
        .map((l) => `[${l.level}] ${l.text}`)
        .join('\n')
        .slice(0, 750);

      const res = await fetch('/api/code-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: codeText.slice(0, 8000),
          language,
          action: actionType,
          question: customPrompt,
          consoleOutput: consoleSummary,
          mode: aiMode,
        }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        setAiError(payload?.error?.pesan || 'Mentor coding AI gagal merespons.');
        return;
      }
      setAiReply(payload.reply || '');
      recordStudyAction('ask');
    } catch {
      setAiError('Gagal terhubung ke server StudyBuddy AI.');
    } finally {
      setAiLoading(false);
    }
  }

  const activeFileLabel =
    language === 'web'
      ? WEB_FILES.find((f) => f.id === webFile)?.label
      : language === 'js'
        ? 'main.js'
        : 'main.py';

  return (
    <div className="page-shell py-2.5 sm:py-3.5">
      <div className="flex flex-col gap-3 lg:h-[calc(100dvh-5.95rem)]">
        {/* Toolbar Studio Kode Atas */}
        <div className="studio-card flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 sm:px-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                <Code2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h1 className="font-heading text-sm font-extrabold text-[var(--ink-primary)] sm:text-base">
                  Lab Kode AI
                </h1>
              </div>
            </div>

            {/* Pemilih Bahasa */}
            <div
              role="group"
              aria-label="Pilih bahasa pemrograman"
              className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-0.5"
            >
              {CODE_LANGUAGES.map((lang) => {
                const active = language === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleLanguageChange(lang.id)}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-white shadow-xs'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SubjectSelect
              id="kode-template-select"
              ariaLabel="Pilih contoh template kode"
              value={templateId}
              options={CODE_TEMPLATES.map((t) => ({ value: t.id, label: t.label }))}
              onChange={handleSelectTemplate}
              align="right"
              buttonClassName="h-8 max-w-[200px] border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2.5 text-[11px] hover:bg-[var(--bg-muted)] sm:max-w-[240px]"
              menuWidthClassName="min-w-[260px]"
            />

            {isRunnable && (
              <button
                type="button"
                onClick={() => handleRunCode()}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Jalankan</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => askAiMentor('explain')}
              disabled={aiLoading}
              aria-label="Jelaskan kode dengan AI"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sm:hidden">Tanya AI</span>
              <span className="hidden sm:inline">Jelaskan AI</span>
            </button>
          </div>
        </div>

        {/* Toggle Pane Mobile (< lg) */}
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-1 lg:hidden">
          <button
            type="button"
            onClick={() => setMobilePane('editor')}
            className={`rounded-lg py-2 text-xs font-bold ${
              mobilePane === 'editor'
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            1. Editor
          </button>
          <button
            type="button"
            onClick={() => {
              setMobilePane('preview');
              setRightTab('preview');
            }}
            className={`rounded-lg py-2 text-xs font-bold ${
              mobilePane === 'preview'
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            2. Preview
          </button>
          <button
            type="button"
            onClick={() => {
              setMobilePane('ai');
              setRightTab('ai');
            }}
            className={`rounded-lg py-2 text-xs font-bold ${
              mobilePane === 'ai'
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            3. Mentor AI
          </button>
        </div>

        {/* AREA UTAMA 2 KOLOM: EDITOR + PREVIEW/AI */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
          {/* KOLOM KIRI: CODE EDITOR */}
          <section
            aria-label="Editor kode"
            className={`studio-card min-h-[420px] flex-col overflow-hidden rounded-2xl lg:col-span-6 lg:flex lg:min-h-0 ${
              mobilePane === 'editor' ? 'flex' : 'hidden'
            }`}
          >
            {/* Header File Tabs & Aksi File */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3 py-2">
              <div className="flex items-center gap-1">
                {language === 'web' ? (
                  WEB_FILES.map((file) => {
                    const active = webFile === file.id;
                    return (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => setWebFile(file.id)}
                        className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition-colors ${
                          active
                            ? 'bg-[var(--bg-paper)] text-[var(--accent-ink)] shadow-2xs ring-1 ring-[var(--border-paper)]'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {file.label}
                      </button>
                    );
                  })
                ) : (
                  <span className="rounded-lg bg-[var(--bg-paper)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--accent-ink)] ring-1 ring-[var(--border-paper)]">
                    {activeFileLabel}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1 text-[11px] font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]"
                >
                  {copied ? (
                    <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Disalin' : 'Salin'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetTemplate}
                  title="Kembalikan kode template awal"
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1 text-[11px] font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Area Penulisan Kode + Line Numbers */}
            <div className="relative flex min-h-0 flex-1 overflow-hidden bg-[#fafafc] dark:bg-[#0d1117]">
              <div
                ref={gutterRef}
                aria-hidden="true"
                className="w-11 shrink-0 select-none overflow-hidden border-r border-[var(--border-paper)] bg-[var(--bg-paper-alt)] py-3 pr-2 text-right font-mono text-xs leading-6 text-[var(--ink-muted)] dark:bg-[#111722]"
              >
                {Array.from({ length: lineCount }, (_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>

              <textarea
                ref={editorRef}
                aria-label={`Editor kode ${activeFileLabel}`}
                spellCheck={false}
                wrap="off"
                value={activeCode}
                onChange={handleEditorChange}
                onKeyDown={handleEditorKeyDown}
                onClick={(e) => updateCursorStats(e.target)}
                onKeyUp={(e) => updateCursorStats(e.target)}
                onScroll={() => {
                  if (gutterRef.current && editorRef.current) {
                    gutterRef.current.scrollTop = editorRef.current.scrollTop;
                  }
                }}
                placeholder="Tulis kodemu di sini..."
                className="min-h-[320px] flex-1 resize-none overflow-auto bg-transparent p-3 font-mono text-[13px] leading-6 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none dark:text-[#e6edf3]"
              />
            </div>

            {/* Status Bar Bawah Editor */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3.5 py-1.5 font-mono text-[11px] text-[var(--ink-muted)]">
              <span>
                Ln {cursorPos.line}, Col {cursorPos.col} · {lineCount} baris
              </span>
              <span className="hidden sm:inline">
                Tab = 2 spasi · Ctrl+Enter = Jalankan
              </span>
            </div>
          </section>

          {/* KOLOM KANAN: PREVIEW LIVE + KONSOL / MENTOR AI */}
          <section
            aria-label="Output dan Mentor AI Coding"
            className={`studio-card min-h-[420px] flex-col overflow-hidden rounded-2xl lg:col-span-6 lg:flex lg:min-h-0 ${
              mobilePane === 'preview' || mobilePane === 'ai' ? 'flex' : 'hidden'
            }`}
          >
            {/* Header Tab Kanan */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3.5 py-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setRightTab('preview')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                    rightTab === 'preview'
                      ? 'bg-[var(--bg-paper)] text-[var(--accent-ink)] shadow-2xs ring-1 ring-[var(--border-paper)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <MonitorPlay className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Preview &amp; Konsol</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRightTab('ai')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                    rightTab === 'ai'
                      ? 'bg-[var(--bg-paper)] text-[var(--accent-ink)] shadow-2xs ring-1 ring-[var(--border-paper)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mentor AI Coding</span>
                </button>
              </div>

              {rightTab === 'ai' && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={aiMode === 'sederhana'}
                  onClick={() =>
                    setAiMode((m) => (m === 'sederhana' ? 'normal' : 'sederhana'))
                  }
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                    aiMode === 'sederhana'
                      ? 'border-[var(--stabilo-border)] bg-[var(--stabilo)] text-[var(--stabilo-ink)]'
                      : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                  }`}
                >
                  <Baby className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mode 10 Thn</span>
                </button>
              )}
            </div>

            {/* ISI TAB PREVIEW & KONSOL */}
            {rightTab === 'preview' && (
              <div className="flex min-h-0 flex-1 flex-col">
                {isRunnable ? (
                  <>
                    <div
                      className={
                        language === 'js'
                          ? 'hidden'
                          : 'min-h-[200px] flex-1 bg-white'
                      }
                    >
                      <iframe
                        key={runState.runId}
                        ref={iframeRef}
                        title="Hasil preview kode sandbox"
                        sandbox="allow-scripts"
                        srcDoc={runState.srcdoc}
                        className="h-full w-full border-0"
                      />
                    </div>

                    {/* Panel Konsol Bawah (Penuh saat mode JavaScript, drawer saat mode Web) */}
                    <div
                      className={`flex flex-col bg-[var(--bg-paper-alt)] dark:bg-[#0d1117] ${
                        language === 'js'
                          ? 'min-h-0 flex-1'
                          : 'h-36 shrink-0 border-t border-[var(--border-paper)]'
                      }`}
                    >
                      <div className="flex items-center justify-between border-b border-[var(--border-paper)] px-3 py-1.5 text-[11px]">
                        <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[var(--ink-secondary)]">
                          <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                          Konsol Output ({consoleLogs.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => setConsoleLogs([])}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[var(--ink-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
                        >
                          <Eraser className="h-3 w-3" aria-hidden="true" />
                          <span>Bersihkan</span>
                        </button>
                      </div>

                      <div className="flex-1 space-y-1 overflow-y-auto px-3 py-2 font-mono text-xs">
                        {consoleLogs.length === 0 ? (
                          <p className="text-[var(--ink-muted)]">
                            Belum ada log. Klik Jalankan atau gunakan console.log(...).
                          </p>
                        ) : (
                          consoleLogs.map((entry, idx) => (
                            <div
                              key={idx}
                              className={
                                entry.level === 'error'
                                  ? 'text-red-600 dark:text-red-400'
                                  : entry.level === 'warn'
                                    ? 'text-amber-600 dark:text-amber-300'
                                    : 'text-[var(--ink-primary)]'
                              }
                            >
                              <span className="mr-1.5 select-none text-[var(--ink-muted)]">&gt;</span>
                              <span>{entry.text}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                    <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                      <Code2 className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h2 className="font-heading text-base font-extrabold text-[var(--ink-primary)]">
                      Mode Python Menggunakan AI Mentor
                    </h2>
                    <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--ink-secondary)]">
                      Eksekusi langsung di browser khusus untuk Web (HTML/CSS/JS) dan JavaScript. Untuk Python, gunakan Mentor AI agar langsung diperiksa bug, logika, serta perkiraan output-nya!
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => askAiMentor('explain')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--accent-hover)]"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Jelaskan &amp; Simulasikan (AI)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => askAiMentor('debug')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-4 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]"
                      >
                        <Bug className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        <span>Cari Bug &amp; Perbaiki</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ISI TAB MENTOR AI CODING */}
            {rightTab === 'ai' && (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex flex-wrap gap-1.5 border-b border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5">
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => askAiMentor('explain')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--ink-primary)] hover:border-[var(--accent)] disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Jelaskan Kode Ini</span>
                  </button>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => askAiMentor('debug')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--ink-primary)] hover:border-[var(--accent)] disabled:opacity-50"
                  >
                    <Bug className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                    <span>Cari Bug &amp; Fix</span>
                  </button>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => askAiMentor('quiz')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--ink-primary)] hover:border-[var(--accent)] disabled:opacity-50"
                  >
                    <Code2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Beri Tantangan</span>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {aiLoading ? (
                    <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4 text-xs font-medium text-[var(--ink-secondary)]">
                      <StudyBuddyLogo className="h-5 w-6 animate-pulse text-[var(--ink-primary)]" />
                      <span>Mentor Coding AI sedang memeriksa kodemu…</span>
                    </div>
                  ) : aiError ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-[var(--danger-border)]/50 bg-[var(--danger-bg)] p-3.5 text-xs font-medium text-[var(--danger-ink)]"
                    >
                      {aiError}
                    </div>
                  ) : aiReply ? (
                    <div className="space-y-3 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)]">
                          <StudyBuddyLogo className="h-4 w-5" />
                        </span>
                        <span className="font-heading text-xs font-extrabold text-[var(--ink-primary)]">
                          Analisis Mentor StudyBuddy AI
                        </span>
                      </div>
                      <ChatMessageContent text={aiReply} compact />
                    </div>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center py-6 text-center">
                      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-primary)]">
                        <StudyBuddyLogo className="h-6 w-8" />
                      </span>
                      <p className="font-heading text-sm font-bold text-[var(--ink-primary)]">
                        Mentor Coding Siap Membantu
                      </p>
                      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--ink-secondary)]">
                        Klik tombol di atas untuk membedah baris kode, menemukan error sintaks/logika, atau ketik pertanyaanmu di bawah.
                      </p>
                    </div>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    askAiMentor('custom', aiQuestion);
                  }}
                  className="flex gap-2 border-t border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-3"
                >
                  <input
                    type="text"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    disabled={aiLoading}
                    maxLength={350}
                    placeholder="Tanya soal kode ini (misal: kenapa loop-nya error?)..."
                    aria-label="Ketik pertanyaan tentang kode"
                    className="h-10 min-w-0 flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!aiQuestion.trim() || aiLoading}
                    aria-label="Kirim pertanyaan ke Mentor Coding"
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 text-xs font-bold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Tanya</span>
                  </button>
                </form>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
