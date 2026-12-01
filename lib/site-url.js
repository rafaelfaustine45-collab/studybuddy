const DEFAULT_SITE_URL = 'http://localhost:3000';

/**
 * Mengembalikan URL asal situs yang valid untuk metadata SEO dan sitemap.
 */
export function getSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL;
  try {
    return new URL(raw);
  } catch {
    return new URL(DEFAULT_SITE_URL);
  }
}
