import { getSiteUrl } from '@/lib/site-url';

export default function sitemap() {
  const baseUrl = getSiteUrl().origin;

  return ['/', '/tanya-ai', '/belajar', '/kode', '/contoh', '/tentang'].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: 'weekly',
    priority: route === '/' ? 1 : 0.8,
  }));
}
