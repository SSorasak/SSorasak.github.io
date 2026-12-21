import type { Metadata } from 'next';
import { Inter, IBM_Plex_Sans_Thai, JetBrains_Mono } from 'next/font/google';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { ThemeProvider } from '@/components/ThemeProvider';
import { SITE_NAME, SITE_URL } from '@/lib/seo';
import './globals.css';

// โหลดฟอนต์หลักสำหรับภาษาอังกฤษ ภาษาไทย และฟอนต์ Monospace สำหรับโค้ดและตัวเลข Metrics
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-thai',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Data Analyst & BI Developer`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'Portfolio of Sorasak Sai-in — Data Analyst, BI Developer, Data Engineering & Applied Machine Learning (Statistics + CS Hybrid).',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const cfAnalyticsToken = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN;

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${ibmPlexSansThai.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen overflow-x-clip bg-surface font-sans text-ink antialiased selection:bg-primary/20 selection:text-ink">
        <ThemeProvider>{children}</ThemeProvider>

        {/* เปิดใช้งาน Cloudflare Web Analytics แบบไม่ใช้คุกกี้เมื่อกำหนด Token ใน Environment */}
        {cfAnalyticsToken && (
          <Script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: cfAnalyticsToken })}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
