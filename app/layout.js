import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google';
import Script from 'next/script';
import { AppProvider } from '@/components/AppProvider';
import { StudyToolsProvider } from '@/components/StudyToolsProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getSiteUrl } from '@/lib/site-url';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-heading',
  display: 'swap',
});

const instrument = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: 'StudyBuddy AI — Tempel catatanmu, langsung dapat bahan belajar',
    template: '%s',
  },
  description:
    'Platform belajar AI untuk pelajar SMP & SMA. Ubah catatan pelajaran menjadi ringkasan stabilo, kuis otomatis, flashcard, dan tanya tutor AI dalam hitungan detik.',
  openGraph: {
    title: 'StudyBuddy AI — Belajar Aktif dari Catatanmu',
    description:
      'Ubah foto atau teks catatan sekolah menjadi ringkasan stabilo, 5 kuis latihan, flashcard 3D, dan chat AI bebas dalam hitungan detik.',
    type: 'website',
    locale: 'id_ID',
    siteName: 'StudyBuddy AI',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'StudyBuddy AI — Belajar Aktif dari Catatanmu',
    description:
      'Platform belajar AI untuk pelajar SMP & SMA Indonesia. Tanpa wajib login untuk mencoba.',
  },
};

export const viewport = {
  colorScheme: 'light',
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('studybuddy-theme');var d=t==='dark';document.documentElement.setAttribute('data-theme',d?'dark':'light');document.documentElement.classList.toggle('dark',d);var m=document.querySelector('meta[name="color-scheme"]');if(m){m.setAttribute('content',d?'dark only':'light only');}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${bricolage.variable} ${instrument.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <Script id="studybuddy-theme-init" strategy="beforeInteractive">
          {THEME_INIT_SCRIPT}
        </Script>
        <AppProvider>
          <StudyToolsProvider>
            <Header />
            <main className="flex min-h-0 w-full flex-1 flex-col">{children}</main>
            <Footer />
          </StudyToolsProvider>
        </AppProvider>
      </body>
    </html>
  );
}
