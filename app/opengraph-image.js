import { ImageResponse } from 'next/og';
import { BRAND_LOGO_PATH } from '@/components/StudyBuddyLogo';

export const alt = 'StudyBuddy AI — Tempel catatanmu, langsung dapat bahan belajar';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#f6f5f0',
          padding: '60px 72px',
          color: '#13294b',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '52px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="64" height="52" viewBox="0 0 400 320" fill="#13294b">
              <path fillRule="evenodd" d={BRAND_LOGO_PATH} />
            </svg>
          </div>
          <div style={{ display: 'flex', fontSize: '30px', fontWeight: 800 }}>
            StudyBuddy AI
          </div>
          <div
            style={{
              display: 'flex',
              marginLeft: '8px',
              backgroundColor: '#dcf97e',
              color: '#13294b',
              padding: '6px 14px',
              borderRadius: '999px',
              fontSize: '20px',
              fontWeight: 700,
            }}
          >
            SMP & SMA
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: '60px',
              fontWeight: 800,
              lineHeight: 1.12,
            }}
          >
            <span>Tempel catatanmu,</span>
            <span style={{ color: '#6d28d9' }}>langsung dapat bahan belajar.</span>
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: '28px',
              color: '#395073',
              lineHeight: 1.35,
            }}
          >
            Ringkasan stabilo, 5 kuis latihan, flashcard 3D, dan Tanya AI Bebas.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px solid #e4e0d4',
            paddingTop: '24px',
            fontSize: '22px',
            color: '#647794',
          }}
        >
          <span>Gratis & aman tanpa wajib login</span>
          <span style={{ color: '#6d28d9', fontWeight: 700 }}>rafael.dev</span>
        </div>
      </div>
    ),
    size
  );
}
