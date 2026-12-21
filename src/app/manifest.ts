import type { MetadataRoute } from 'next';
import { SITE_NAME } from '@/lib/seo';

// บังคับสร้างไฟล์ manifest.webmanifest แบบ Static เพื่อรองรับ output: 'export'
export const dynamic = 'force-static';

// Web App Manifest สำหรับ PWA / Bookmark / Mobile Home Screen
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Data Analyst & BI Developer`,
    short_name: 'Sorasak',
    description:
      'Portfolio of Sorasak Sai-in — Data Analyst, BI Developer, Data Engineering & Applied Machine Learning.',
    start_url: '/en/',
    display: 'standalone',
    background_color: '#F8FAFC',
    theme_color: '#1D4ED8',
    icons: [
      {
        src: '/images/logo.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/images/logo.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
