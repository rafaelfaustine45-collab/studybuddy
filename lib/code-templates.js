export const CODE_LANGUAGES = [
  { id: 'web', label: 'Web (HTML/CSS/JS)', runnable: true },
  { id: 'js', label: 'JavaScript', runnable: true },
  { id: 'python', label: 'Python (AI Mentor)', runnable: false },
];

export const CODE_TEMPLATES = [
  {
    id: 'web-profil-rpl',
    label: 'Web — Kartu Profil Siswa RPL',
    language: 'web',
    html: `<div class="card">
  <span class="badge">XI RPL · StudyBuddy</span>
  <h1>Halo, Pelajar Hebat!</h1>
  <p id="status">Klik tombol di bawah untuk mulai belajar coding.</p>
  <button id="btn">Hitung Fokus: 0x</button>
</div>`,
    css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #f5f3ff;
  font-family: system-ui, sans-serif;
}
.card {
  width: 280px;
  padding: 24px;
  border-radius: 18px;
  background: #ffffff;
  border: 2px solid #6d28d9;
  box-shadow: 0 12px 24px -12px rgba(109, 40, 217, 0.25);
  text-align: center;
}
.badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  background: #dcf97e;
  color: #13294b;
  font-size: 11px;
  font-weight: 700;
}
h1 {
  margin: 12px 0 6px;
  font-size: 20px;
  color: #13294b;
}
p {
  font-size: 13px;
  color: #475569;
  margin-bottom: 16px;
}
button {
  width: 100%;
  padding: 10px 14px;
  border: 0;
  border-radius: 10px;
  background: #6d28d9;
  color: #ffffff;
  font-weight: 700;
  cursor: pointer;
}`,
    js: `let count = 0;
const btn = document.getElementById('btn');
const statusEl = document.getElementById('status');

btn.addEventListener('click', () => {
  count += 1;
  btn.textContent = 'Hitung Fokus: ' + count + 'x';
  statusEl.textContent = 'Mantap! Tombol sudah diklik ' + count + ' kali.';
  console.log('Tombol diklik ke-' + count);
});`,
    python: '',
  },
  {
    id: 'js-rapor',
    label: 'JS — Cek Rata-rata & Predikat Rapor',
    language: 'js',
    html: '',
    css: '',
    js: `// Latihan Array & Fungsi JavaScript (RPL / Informatika)
const nilaiMapel = [
  { mapel: 'Pemrograman Web', skor: 92 },
  { mapel: 'Basis Data SQL', skor: 88 },
  { mapel: 'Matematika', skor: 84 },
  { mapel: 'Bahasa Inggris', skor: 90 },
];

const total = nilaiMapel.reduce((acc, item) => acc + item.skor, 0);
const rataRata = total / nilaiMapel.length;

function tentukanPredikat(nilai) {
  if (nilai >= 90) return 'Sangat Baik (A)';
  if (nilai >= 80) return 'Baik (B)';
  if (nilai >= 70) return 'Cukup (C)';
  return 'Perlu Bimbingan (D)';
}

console.log('=== REKAP NILAI RAPOR ===');
for (const item of nilaiMapel) {
  console.log(item.mapel + ': ' + item.skor);
}
console.log('Rata-rata:', rataRata.toFixed(1));
console.log('Predikat :', tentukanPredikat(rataRata));`,
    python: '',
  },
  {
    id: 'js-pola-loop',
    label: 'JS — Algoritma Pola Segitiga Bintang',
    language: 'js',
    html: '',
    css: '',
    js: `// Latihan Perulangan Bersarang (Nested Loop)
const tinggi = 5;

console.log('Pola Segitiga Siku-siku:');
for (let baris = 1; baris <= tinggi; baris++) {
  let teks = '';
  for (let kolom = 1; kolom <= baris; kolom++) {
    teks += '* ';
  }
  console.log(teks);
}`,
    python: '',
  },
  {
    id: 'python-debug',
    label: 'Python — Latihan Cari Bug Nilai Lulus',
    language: 'python',
    html: '',
    css: '',
    js: '',
    python: `# Coba klik "Cari Bug & Fix (AI)" untuk menemukan 2 bug di kode ini!
def hitung_kelulusan(daftar_nilai):
    total = 0
    for n in daftar_nilai:
        total = total + n

    # Bug 1: pembagian salah pakai len + 1
    rata_rata = total / (len(daftar_nilai) + 1)

    # Bug 2: syarat lulus terbalik (< seharusnya >=)
    if rata_rata < 75:
        return f"Lulus dengan rata-rata {rata_rata:.1f}"
    return f"Remedial dengan rata-rata {rata_rata:.1f}"

nilai_siswa = [80, 85, 90]
print(hitung_kelulusan(nilai_siswa))`,
  },
];

/**
 * Builds an isolated srcdoc document for sandboxed browser preview & console capture.
 * Designed for `<iframe sandbox="allow-scripts">` (without allow-same-origin).
 */
export function buildSandboxSrcdoc({ mode = 'web', html = '', css = '', js = '', runId = 1 }) {
  const safeJs = String(js || '').replace(/<\/script/gi, '<\\/script');
  const safeCss = String(css || '').replace(/<\/style/gi, '<\\/style');
  const safeHtml = mode === 'web' ? String(html || '') : '';

  const runnerBridge = `
<script>
(function(){
  var RUN_ID = ${Number(runId) || 1};
  function formatVal(v) {
    if (typeof v === 'string') return v;
    if (v instanceof Error) return v.name + ': ' + v.message;
    try { return JSON.stringify(v); } catch(e) { return String(v); }
  }
  function sendLog(level, args) {
    try {
      var text = Array.prototype.slice.call(args).map(formatVal).join(' ');
      window.parent.postMessage({ source: 'studybuddy-sandbox', runId: RUN_ID, level: level, text: text }, '*');
    } catch(e) {}
  }
  ['log','info','warn','error'].forEach(function(fn){
    var orig = console[fn];
    console[fn] = function(){
      sendLog(fn, arguments);
      if (orig) try { orig.apply(console, arguments); } catch(e) {}
    };
  });
  window.addEventListener('error', function(ev){
    sendLog('error', [ev.message || 'Runtime error']);
  });
  window.addEventListener('unhandledrejection', function(ev){
    sendLog('error', ['Promise ditolak:', ev.reason]);
  });
})();
</script>`;

  if (mode === 'js') {
    return `<!doctype html>
<html>
<head><meta charset="utf-8"><style>body{margin:0;padding:16px;font-family:system-ui,sans-serif;color:#334155;background:#ffffff;font-size:13px;} .hint{padding:12px 14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;}</style></head>
<body>
  <div class="hint">Output <code>console.log(...)</code> JavaScript tampil di panel Konsol di bawah.</div>
  ${runnerBridge}
  <script>
  try {
    ${safeJs}
  } catch (err) {
    console.error(err);
  }
  </script>
</body>
</html>`;
  }

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>${safeCss}</style>
</head>
<body>
${safeHtml}
${runnerBridge}
<script>
try {
${safeJs}
} catch (err) {
  console.error(err);
}
</script>
</body>
</html>`;
}
