import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ALLOWED_MAPEL,
  MAX_WORDS,
  countSentences,
  countWords,
  normalizeOptions,
  stripHtml,
  stripHtmlPreserveNewlines,
  validateAndSanitizeStudyResult,
  validateNoteInput,
} from '../lib/validation.js';
import { checkRateLimit } from '../lib/rate-limit.js';
import { SAMPLE_NOTES } from '../lib/samples.js';
import { decodeSharePayload, encodeSharePayload } from '../lib/share.js';
import {
  normalizeMathText,
  parseChatBlocks,
  tokenizeInlineContent,
  tokenizeMathExpression,
} from '../lib/chat-format.js';
import {
  DEFAULT_PROGRESS,
  applyStudyAction,
  getLevelInfo,
} from '../lib/gamification.js';
import {
  CODE_TEMPLATES,
  buildSandboxSrcdoc,
} from '../lib/code-templates.js';

test('countWords menghitung jumlah kata secara akurat', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   \n\t  '), 0);
  assert.equal(countWords('Satu dua tiga'), 3);
  assert.equal(countWords('Fotosintesis terjadi di daun hijau.'), 5);
});

test('countSentences membedakan catatan terlalu pendek dan valid', () => {
  assert.equal(countSentences('Satu kalimat saja.'), 1);
  assert.equal(countSentences('Kalimat satu. Kalimat dua.'), 2);
  assert.equal(
    countSentences('Kalimat pertama jelas. Kalimat kedua juga jelas. Kalimat ketiga lengkap.'),
    3
  );
  // Angka ribuan dan penomoran daftar tidak memecah 1 kalimat menjadi beberapa kalimat
  assert.equal(countSentences('1. Batas maksimal adalah 3.000 kata di aplikasi ini'), 1);
  // Catatan berpoin 3 baris dihitung 3 poin
  assert.equal(
    countSentences('- Klorofil menyerap cahaya matahari\n- Xilem mengangkut air dari akar\n- Floem menyalurkan glukosa'),
    3
  );
});

test('validateNoteInput memenuhi aturan MVP & PRD Bagian 22', () => {
  const empty = validateNoteInput('   ');
  assert.equal(empty.valid, false);
  assert.equal(empty.kode, 'CATATAN_KOSONG');

  const short = validateNoteInput('Ini cuma satu kalimat saja.');
  assert.equal(short.valid, false);
  assert.equal(short.kode, 'CATATAN_TERLALU_PENDEK');

  const tooLongText = Array.from({ length: MAX_WORDS + 1 }, () => 'kata').join(' ');
  const tooLong = validateNoteInput(tooLongText);
  assert.equal(tooLong.valid, false);
  assert.equal(tooLong.kode, 'CATATAN_TERLALU_PANJANG');

  const valid = validateNoteInput(
    'Fotosintesis terjadi di daun. Klorofil menyerap cahaya matahari. Hasilnya berupa glukosa dan oksigen.'
  );
  assert.equal(valid.valid, true);
});

test('stripHtml menghapus tag HTML berbahaya namun menjaga simbol IPA/Matematika', () => {
  assert.equal(
    stripHtml('<script>alert(1)</script><b>Teks</b> penting'),
    'Teks penting'
  );
  assert.equal(stripHtml('Asam punya pH < 7 dan basa pH > 7'), 'Asam punya pH < 7 dan basa pH > 7');
  assert.equal(
    stripHtmlPreserveNewlines('Baris satu\n\n- **Poin** <i>dua</i>'),
    'Baris satu\n\n- **Poin** dua'
  );
});

test('validateAndSanitizeStudyResult memvalidasi skema AI dan menolak data cacat', () => {
  const validPayload = {
    ringkasan: ['Poin satu **penting**.', 'Poin dua jelas.', 'Poin tiga lengkap.'],
    kuis: [
      {
        tanya: 'Pertanyaan 1 <b>tebal</b>?',
        opsi: ['Opsi A', 'Opsi B', 'Opsi C', 'Opsi D'],
        jawaban: 0,
        alasan: 'Alasan satu.',
      },
      {
        tanya: 'Pertanyaan 2?',
        opsi: ['1', '2', '3', '4'],
        jawaban: 1,
        alasan: 'Alasan dua.',
      },
      {
        tanya: 'Pertanyaan 3?',
        opsi: ['X', 'Y', 'Z', 'W'],
        jawaban: 2,
        alasan: 'Alasan tiga.',
      },
    ],
    flashcard: [
      { depan: 'Istilah 1', belakang: 'Penjelasan 1' },
      { depan: 'Istilah 2', belakang: 'Penjelasan 2' },
      { depan: 'Istilah 3', belakang: 'Penjelasan 3' },
      { depan: 'Istilah 4', belakang: 'Penjelasan 4' },
    ],
  };

  const ok = validateAndSanitizeStudyResult(validPayload);
  assert.equal(ok.valid, true);
  assert.equal(ok.data.kuis[0].tanya, 'Pertanyaan 1 tebal?');

  const duplicateOption = structuredClone(validPayload);
  duplicateOption.kuis[0].opsi = ['Sama', 'sama', 'Beda 1', 'Beda 2'];
  assert.equal(validateAndSanitizeStudyResult(duplicateOption).valid, false);

  const badIndex = structuredClone(validPayload);
  badIndex.kuis[0].jawaban = 5;
  assert.equal(validateAndSanitizeStudyResult(badIndex).valid, false);

  const tooFewSummary = structuredClone(validPayload);
  tooFewSummary.ringkasan = ['Cuma satu', 'Cuma dua'];
  assert.equal(validateAndSanitizeStudyResult(tooFewSummary).valid, false);
});

test('normalizeOptions menormalkan mapel, jenjang, dan mode', () => {
  assert.deepEqual(normalizeOptions({}), {
    mapel: 'Umum',
    jenjang: 'SMP',
    mode: 'normal',
  });
  assert.deepEqual(
    normalizeOptions({ mapel: 'IPA', jenjang: 'SMA', mode: 'sederhana' }),
    { mapel: 'IPA', jenjang: 'SMA', mode: 'sederhana' }
  );
  assert.deepEqual(
    normalizeOptions({ mapel: 'IPA', jenjang: 'KULIAH', mode: 'aneh' }),
    { mapel: 'IPA', jenjang: 'SMP', mode: 'normal' }
  );
  assert.ok(ALLOWED_MAPEL.includes('RPL (Rekayasa Perangkat Lunak)'));
  assert.deepEqual(
    normalizeOptions({ mapel: 'RPL (Rekayasa Perangkat Lunak)', jenjang: 'SMA', mode: 'normal' }),
    { mapel: 'RPL (Rekayasa Perangkat Lunak)', jenjang: 'SMA', mode: 'normal' }
  );
});

test('checkRateLimit mengizinkan 10 permintaan/menit dan memblokir permintaan ke-11 (T15)', () => {
  const store = new Map();
  const baseTime = 1_700_000_000_000;

  for (let i = 0; i < 10; i += 1) {
    const res = checkRateLimit('203.0.113.10', baseTime + i * 1000, store);
    assert.equal(res.allowed, true);
  }

  const eleventh = checkRateLimit('203.0.113.10', baseTime + 10_000, store);
  assert.equal(eleventh.allowed, false);
  assert.ok(eleventh.retryAfterSeconds > 0);

  // Setelah jendela 60 detik lewat, permintaan kembali diizinkan
  const afterWindow = checkRateLimit('203.0.113.10', baseTime + 61_000, store);
  assert.equal(afterWindow.allowed, true);
});

test('semua SAMPLE_NOTES valid dan siap dipakai offline tanpa AI (T2)', () => {
  assert.ok(SAMPLE_NOTES.length >= 7);
  assert.ok(SAMPLE_NOTES.some((s) => s.id === 'rpl-basis-data'));
  for (const sample of SAMPLE_NOTES) {
    const noteCheck = validateNoteInput(sample.catatan);
    assert.equal(noteCheck.valid, true, `Sample ${sample.id} harus lolos validasi catatan`);

    const normalCheck = validateAndSanitizeStudyResult(sample.hasilNormal);
    assert.equal(normalCheck.valid, true, `Sample ${sample.id} hasilNormal tidak valid`);
    assert.equal(normalCheck.data.kuis.length, 5);
    assert.ok(normalCheck.data.flashcard.length >= 6);

    const simpleCheck = validateAndSanitizeStudyResult(sample.hasilSederhana);
    assert.equal(simpleCheck.valid, true, `Sample ${sample.id} hasilSederhana tidak valid`);
    assert.equal(simpleCheck.data.kuis.length, 5);
    assert.ok(simpleCheck.data.flashcard.length >= 6);

    assert.ok(Array.isArray(sample.tutorPresets) && sample.tutorPresets.length >= 2);
  }
});

test('encodeSharePayload dan decodeSharePayload menjaga teks UTF-8 dengan utuh', () => {
  const original = {
    meta: { mapel: 'IPA', jenjang: 'SMP', mode: 'normal' },
    result: SAMPLE_NOTES[0].hasilNormal,
  };
  const token = encodeSharePayload(original);
  const decoded = decodeSharePayload(token);
  assert.deepEqual(decoded, original);
  assert.equal(decodeSharePayload('token-rusak-%%%'), null);
});

test('parseChatBlocks mengenali tabel Markdown, blockquote, garis pemisah, dan blok rumus', () => {
  const sample = [
    '#### Jadwal Belajar',
    '',
    '| Hari | Mapel |',
    '| :--- | :--- |',
    '| Senin | IPA |',
    '| Selasa | Matematika |',
    '',
    '> Catatan penting hari ini.',
    '',
    '$$\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$',
    '',
    '---',
  ].join('\n');

  const blocks = parseChatBlocks(sample);
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'table');
  assert.deepEqual(blocks[1].headers, ['Hari', 'Mapel']);
  assert.deepEqual(blocks[1].rows, [
    ['Senin', 'IPA'],
    ['Selasa', 'Matematika'],
  ]);
  assert.equal(blocks[2].type, 'blockquote');
  assert.equal(blocks[3].type, 'mathblock');
  assert.equal(normalizeMathText(blocks[3].content), '(-b ± √(b^2 - 4ac))/(2a)');
  assert.equal(blocks[4].type, 'hr');
});

test('tokenizeInlineContent membedakan rumus matematika dan angka harga dolar', () => {
  const tokens = tokenizeInlineContent(
    'Persamaan $x^2 - 5x + 6 = 0$ bernilai $0$, beda dengan harga $10 dan $20 di toko.'
  );
  const mathTokens = tokens.filter((t) => t.type === 'math');
  assert.equal(mathTokens.length, 2);
  assert.equal(mathTokens[0].value, 'x^2 - 5x + 6 = 0');
  assert.equal(mathTokens[1].value, '0');
  assert.ok(tokens.some((t) => t.type === 'text' && t.value.includes('$10 dan $')));

  const mathParts = tokenizeMathExpression('x^2 + H_2O \\times \\sqrt{9}');
  assert.ok(mathParts.some((p) => p.type === 'sup' && p.value === '2'));
  assert.ok(mathParts.some((p) => p.type === 'sub' && p.value === '2'));
  assert.ok(mathParts.some((p) => p.type === 'text' && p.value.includes('× √(9)')));
});

test('getLevelInfo dan applyStudyAction menghitung EXP, streak, freeze, dan lencana', () => {
  assert.equal(getLevelInfo(0).level, 1);
  assert.equal(getLevelInfo(100).level, 2);
  assert.equal(getLevelInfo(240).level, 3);

  const day1 = applyStudyAction(DEFAULT_PROGRESS, 'generate', {}, '2026-12-01');
  assert.equal(day1.gainedExp, 25);
  assert.equal(day1.nextState.streakDays, 1);
  assert.ok(day1.newlyUnlocked.some((b) => b.id === 'langkah-pertama'));

  // Hari ke-2 lanjut streak + kuis skor sempurna
  const day2 = applyStudyAction(day1.nextState, 'quiz', { skor: 5, total: 5 }, '2026-12-02');
  assert.equal(day2.gainedExp, 35);
  assert.equal(day2.nextState.streakDays, 2);
  assert.ok(day2.newlyUnlocked.some((b) => b.id === 'juara-kuis'));

  // Melewati 1 hari (diff = 2) -> Streak Freeze otomatis aktif menjaga streak!
  const day4 = applyStudyAction(day2.nextState, 'focus', { minutes: 25 }, '2026-12-04');
  assert.equal(day4.usedFreeze, true);
  assert.equal(day4.nextState.streakDays, 3);
  assert.equal(day4.nextState.freezeCount, 0);
  assert.ok(day4.newlyUnlocked.some((b) => b.id === 'master-fokus'));
  assert.ok(day4.newlyUnlocked.some((b) => b.id === 'konsisten-3'));
});

test('CODE_TEMPLATES lengkap dan buildSandboxSrcdoc mengisolasi tag script secara aman', () => {
  assert.ok(CODE_TEMPLATES.length >= 4);
  assert.ok(CODE_TEMPLATES.some((t) => t.language === 'web'));
  assert.ok(CODE_TEMPLATES.some((t) => t.language === 'js'));
  assert.ok(CODE_TEMPLATES.some((t) => t.language === 'python'));

  const doc = buildSandboxSrcdoc({
    mode: 'web',
    html: '<h1>Hai</h1>',
    css: 'h1{color:red}</style>',
    js: 'console.log("</script>");',
    runId: 42,
  });
  assert.ok(doc.includes('RUN_ID = 42'));
  assert.ok(doc.includes('<\\/script>'));
  assert.ok(doc.includes('<\\/style>'));
  assert.ok(doc.includes('<h1>Hai</h1>'));
});
