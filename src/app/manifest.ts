import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Hujjatul Islam — حجة الإسلام — হুজ্জাতুল ইসলাম',
    short_name: 'Hujjatul Islam',
    description: 'Islamic knowledge in Bengali, Arabic and English',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF8F5',
    theme_color: '#064e3b',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
