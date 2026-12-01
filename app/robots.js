export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/tanya-ai', '/belajar', '/contoh', '/tentang'],
        disallow: ['/api/', '/auth/'],
      },
    ],
  };
}
